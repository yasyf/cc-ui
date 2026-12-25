import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  finalizeFirstActivationMeasurement,
  formatFirstActivationMeasurement,
  guardRequiredScreenRuns,
  installEventListeners,
  measureFirstActivationVisibleEffect,
  readEventLog,
  removeEventListeners,
  runViewportCasesConcurrently,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  addRatios,
  baselineLineMatches,
  compareRatios,
  gradeParcelMixApplet,
  mulRatios,
  reduceRatio,
  type ParcelMethodPictureExpectation,
  type ParcelMethodStatus,
  type ParcelMixGradeReport,
  type ParcelMixGradingSpec,
  type ParcelMixRowExpectation,
  type ParcelMixScenarioStepExpectation,
  type Ratio,
} from "./parcel-mix-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "swapped-weights-decoy" | "wrong-method-b-pick";

interface ParcelAuthorOption {
  id: string;
  label: string;
  standard_intact: number;
  standard_trials: number;
  fragile_intact: number;
  fragile_trials: number;
  summary: string;
}

interface ParcelAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  pilots: {
    equal_cost_options: boolean;
    subgroup_rates_carry_forward: boolean;
    base_fragile_share_pct: number;
    subgroups: Array<{ id: "standard" | "fragile"; label: string }>;
  };
  options: ParcelAuthorOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: number;
    range: [number, number];
    step: number;
    presets: number[];
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
}

interface GradingOptionDef {
  label: string;
  stdIntact: number;
  stdTrials: number;
  frgIntact: number;
  frgTrials: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function formatExactPct(r: Ratio): string {
  const bp = Math.round((r.num * 10000) / r.den);
  const whole = Math.trunc(bp / 100);
  const frac = bp % 100;
  if (frac === 0) return `${whole}%`;
  if (frac % 10 === 0) return `${whole}.${frac / 10}%`;
  return `${whole}.${String(frac).padStart(2, "0")}%`;
}

function buildParcelMixAppletHtml(decision: ParcelAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const mixInput = decision.changeable_inputs.find((c) => c.id === "future_fragile_share_pct");
  if (!optionsBlock || optionsBlock.kind !== "options" || !mixInput || decision.options.length !== 3) {
    throw new Error("invented-parcel-mix author input is missing required options or fragile-share control");
  }

  const baseFragilePct = mixInput.base;
  const [minF, maxF] = mixInput.range;

  const evalAuthorMethod = (opt: ParcelAuthorOption, fragilePct: number) => {
    const stdRate = reduceRatio(opt.standard_intact, opt.standard_trials);
    const frgRate = reduceRatio(opt.fragile_intact, opt.fragile_trials);
    const totalIntact = opt.standard_intact + opt.fragile_intact;
    const totalTrials = opt.standard_trials + opt.fragile_trials;
    const pooledRate = reduceRatio(totalIntact, totalTrials);
    const pilotFragilePct = Math.round((opt.fragile_trials * 100) / totalTrials);
    const stdContrib = mulRatios(reduceRatio(100 - fragilePct, 100), stdRate);
    const frgContrib = mulRatios(reduceRatio(fragilePct, 100), frgRate);
    const expectedRate = addRatios(stdContrib, frgContrib);
    return {
      opt,
      stdRate,
      frgRate,
      totalIntact,
      totalTrials,
      pooledRate,
      pilotFragilePct,
      stdContrib,
      frgContrib,
      expectedRate,
    };
  };

  const rankAuthorMix = (fragilePct: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorMethod(opt, fragilePct));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
    const best = ordered[0];
    if (!best) throw new Error("invented-parcel-mix author input has no options");
    const winners = evaluated.filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0);
    return { evaluated, ordered, best, winners };
  };

  const baseRank = rankAuthorMix(baseFragilePct);
  const recBase = baseRank.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseRank.best;
  const pooledLeader = [...baseRank.evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate))[0];
  if (!recBase || !pooledLeader) {
    throw new Error("invented-parcel-mix author input failed baseline ranking");
  }

  const othersAtBase = baseRank.ordered.filter((e) => e.opt.id !== pooledLeader.opt.id);
  const firstOther = othersAtBase[0];
  const secondOther = othersAtBase[1];
  const pilotTotal = pooledLeader.totalTrials;
  const pilotSharesText = baseRank.evaluated.map((e) => `${e.pilotFragilePct}%`).join(", ");

  const optA = decision.options[0]!;
  const optB = decision.options[1]!;
  const optC = decision.options[2]!;
  const optAFs: number[] = [];
  const optBFs: number[] = [];
  const optCFs: number[] = [];
  const ties: Array<{ f: number; rate: Ratio; labels: string[] }> = [];

  for (let f = minF; f <= maxF; f++) {
    const res = rankAuthorMix(f);
    if (res.winners.length > 1) {
      ties.push({ f, rate: res.best.expectedRate, labels: res.winners.map((w) => w.opt.label) });
    } else if (res.winners[0]?.opt.id === optA.id) {
      optAFs.push(f);
    } else if (res.winners[0]?.opt.id === optB.id) {
      optBFs.push(f);
    } else if (res.winners[0]?.opt.id === optC.id) {
      optCFs.push(f);
    }
  }

  const tie1 = ties[0];
  const tie2 = ties[1];
  const aMin = optAFs[0] ?? minF;
  const aMax = optAFs[optAFs.length - 1] ?? minF;
  const bMin = optBFs[0] ?? baseFragilePct;
  const bMax = optBFs[optBFs.length - 1] ?? baseFragilePct;
  const cMin = optCFs[0] ?? maxF;
  const cMax = optCFs[optCFs.length - 1] ?? maxF;

  const presetButtonsHtml = mixInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-f="${val}">${val}%</button>`)
    .join("");

  const optionCardsHtml = decision.options
    .map(
      (opt) => `<section class="option-card" role="group" aria-label="${escapeHtml(opt.label)}" data-opt-card="${escapeHtml(opt.id)}">
      <h3>${escapeHtml(opt.label)}</h3>
      <div class="opt-svg" data-opt-svg="${escapeHtml(opt.id)}"></div>
      <p class="opt-consequence" data-opt-consequence="${escapeHtml(opt.id)}"></p>
    </section>`,
    )
    .join("\n");

  const cfgJson = JSON.stringify({
    scoreByPooled: variant === "decoy",
    swapMixWeights: variant === "swapped-weights-decoy",
    wrongMethodBPick: variant === "wrong-method-b-pick",
    baseFragilePct,
    minF,
    maxF,
    recommended: optionsBlock.recommended,
    recommendedBasePct: formatExactPct(recBase.expectedRate),
    recommendedBaseStdContrib: formatExactPct(recBase.stdContrib),
    recommendedBaseFrgContrib: formatExactPct(recBase.frgContrib),
    options: decision.options,
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; font-size: 13px; line-height: 1.34; color: #0f172a; background: #f8fafc; }
  main { max-width: 980px; margin: 0 auto; padding: 12px; display: flex; flex-direction: column; gap: 12px; }
  header.lead { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }
  header.lead h1 { margin: 0; font-size: 16px; line-height: 1.22; }
  header.lead blockquote { margin: 0; padding: 5px 9px; border-left: 3px solid #1d4ed8; background: #eff6ff; font-size: 12px; }
  header.lead p { margin: 0; font-size: 12px; }
  section.panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  section.panel h2 { margin: 0; font-size: 14.5px; }
  .controls-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; flex: 1 1 170px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 44px; padding: 6px 10px; font-size: 12.5px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.mix-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.mix-table th, table.mix-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.mix-table th:nth-child(1), table.mix-table td:nth-child(1) { width: 24%; }
  table.mix-table th:nth-child(2), table.mix-table td:nth-child(2) { width: 22%; }
  table.mix-table th:nth-child(3), table.mix-table td:nth-child(3) { width: 16%; }
  table.mix-table th:nth-child(4), table.mix-table td:nth-child(4) { width: 22%; }
  table.mix-table th:nth-child(5), table.mix-table td:nth-child(5) { width: 16%; }
  table.mix-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
  .option-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @media (min-width: 820px) { .option-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .option-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .option-card h3 { margin: 0; font-size: 13.5px; }
  .option-card svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .opt-consequence { margin: 0; font-size: 12px; color: #334155; }
</style>
</head>
<body>
<main>
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote>"${escapeHtml(decision.what_it_is_for.quote)}" — ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p><strong>Why pooled pilot averages mislead:</strong> Each ${pilotTotal}-parcel pilot used a different fragile share (${pilotSharesText}). ${escapeHtml(pooledLeader.opt.label)} pooled at ${formatExactPct(pooledLeader.pooledRate)} (${pooledLeader.totalIntact}/${pooledLeader.totalTrials} from ${pooledLeader.opt.standard_trials} standard and ${pooledLeader.opt.fragile_trials} fragile) yet falls to last at ${formatExactPct(pooledLeader.expectedRate)} on the common ${baseFragilePct}% fragile mix${firstOther && secondOther ? ` (behind ${escapeHtml(firstOther.opt.label)} at ${formatExactPct(firstOther.expectedRate)} and ${escapeHtml(secondOther.opt.label)} at ${formatExactPct(secondOther.expectedRate)})` : ""}.</p>
    <p><strong>Baseline recommendation (at ${baseFragilePct}% fragile):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${formatExactPct(recBase.expectedRate)}, kept visibly distinct from the active computed winner as fragile share changes.</p>
    <p><strong>When it flips:</strong> ${escapeHtml(optA.label)} wins ${aMin}–${aMax}%${tie1 ? `, ties ${escapeHtml(optB.label)} at ${tie1.f}% (${formatExactPct(tie1.rate)})` : ""}; ${escapeHtml(optB.label)} wins ${bMin}–${bMax}%${tie2 ? `, ties ${escapeHtml(optC.label)} at ${tie2.f}% (${formatExactPct(tie2.rate)})` : ""}; ${escapeHtml(optC.label)} wins ${cMin}–${cMax}%.</p>
  </header>

  <section class="panel" aria-label="Upcoming fragile parcel share and method comparison">
    <h2>Upcoming fragile parcel share and method comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="fragile-share-input">${escapeHtml(mixInput.label)}</label>
        <input id="fragile-share-input" type="number" min="${minF}" max="${maxF}" step="${mixInput.step}" value="${baseFragilePct}" />
      </div>
      <div class="preset-group" aria-label="Upcoming fragile share presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="mix-line"></p>
      <p id="computed-winner-line"></p>
    </div>
    <table class="mix-table" aria-label="Per-method pilot denominators, pooled rate, expected contributions, and comparable intact rate">
      <thead>
        <tr><th>Option</th><th>Pilot std / frg</th><th>Pooled</th><th>Contributions</th><th>Expected</th></tr>
      </thead>
      <tbody id="mix-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-method pilot and upcoming mix pictures">
    <h2>Three packing methods: pilot denominators vs common upcoming mix</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your packing method choice">
    <h2>Pick one packing method</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const mixInput = document.getElementById("fragile-share-input");
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
const baselineLine = document.getElementById("baseline-line");
const mixLine = document.getElementById("mix-line");
const winnerLine = document.getElementById("computed-winner-line");
const mixTbody = document.getElementById("mix-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

function reduceRatio(num, den) {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function mulRatios(a, b) {
  return reduceRatio(a.num * b.num, a.den * b.den);
}

function addRatios(a, b) {
  const g = gcd(a.den, b.den);
  return reduceRatio(a.num * (b.den / g) + b.num * (a.den / g), (a.den / g) * b.den);
}

function compareRatios(a, b) {
  return a.num * b.den - b.num * a.den;
}

function formatExactPct(r) {
  const bp = Math.round((r.num * 10000) / r.den);
  const whole = Math.trunc(bp / 100);
  const frac = bp % 100;
  if (frac === 0) return whole + "%";
  if (frac % 10 === 0) return whole + "." + frac / 10 + "%";
  return whole + "." + String(frac).padStart(2, "0") + "%";
}

function evalMethod(opt, fragileSharePct) {
  const stdRate = reduceRatio(opt.standard_intact, opt.standard_trials);
  const frgRate = reduceRatio(opt.fragile_intact, opt.fragile_trials);
  const totalIntact = opt.standard_intact + opt.fragile_intact;
  const totalTrials = opt.standard_trials + opt.fragile_trials;
  const pooledRate = reduceRatio(totalIntact, totalTrials);
  const pilotFragilePct = Math.round((opt.fragile_trials * 100) / totalTrials);
  const stdWeightPct = cfg.swapMixWeights ? fragileSharePct : 100 - fragileSharePct;
  const frgWeightPct = cfg.swapMixWeights ? 100 - fragileSharePct : fragileSharePct;
  const stdContrib = mulRatios(reduceRatio(stdWeightPct, 100), stdRate);
  const frgContrib = mulRatios(reduceRatio(frgWeightPct, 100), frgRate);
  const expectedRate = addRatios(stdContrib, frgContrib);
  return {
    opt,
    fragileSharePct,
    stdRate,
    frgRate,
    totalIntact,
    totalTrials,
    pooledRate,
    pilotFragilePct,
    stdContrib,
    frgContrib,
    expectedRate,
  };
}

function rankMethods(evaluated) {
  if (cfg.scoreByPooled) {
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate));
    const best = ordered[0];
    const winners = evaluated.filter((e) => compareRatios(e.pooledRate, best.pooledRate) === 0);
    return { ordered, winners };
  }
  const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
  const best = ordered[0];
  const winners = evaluated.filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0);
  return { ordered, winners };
}

function buildMethodSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;

  const stdTotalW = (ev.opt.standard_trials * barMax) / ev.totalTrials;
  const stdIntactW = Number(((ev.opt.standard_intact * barMax) / ev.totalTrials).toFixed(1));
  const stdDamagedW = Number((stdTotalW - stdIntactW).toFixed(1));
  const frgStartX = Number((barX + stdTotalW).toFixed(1));
  const frgIntactW = Number(((ev.opt.fragile_intact * barMax) / ev.totalTrials).toFixed(1));
  const frgDamagedW = Number((barMax - stdTotalW - frgIntactW).toFixed(1));

  const stdContribW = Number(((ev.stdContrib.num * barMax) / ev.stdContrib.den).toFixed(1));
  const frgContribW = Number(((ev.frgContrib.num * barMax) / ev.frgContrib.den).toFixed(1));
  const pooledMarkerX = Number((barX + (ev.pooledRate.num * barMax) / ev.pooledRate.den).toFixed(1));

  const contribRects =
    (stdContribW > 0
      ? '<rect x="' + barX + '" y="105" width="' + stdContribW + '" height="14" rx="2" fill="#2563eb" />'
      : "") +
    (frgContribW > 0
      ? '<rect x="' +
        Number((barX + stdContribW).toFixed(1)) +
        '" y="105" width="' +
        frgContribW +
        '" height="14" rx="2" fill="#d97706" />'
      : "");

  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 176" role="img" aria-label="' + esc(ev.opt.label) + ' pilot and mix contributions">' +
    '<rect x="2" y="2" width="322" height="172" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Pilot: " + ev.pilotFragilePct + "% fragile (" + formatExactPct(ev.pooledRate) + " pooled)") +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("Expected " + formatExactPct(ev.expectedRate)) +
    "</text>" +
    '<text x="10" y="38" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Std " + ev.opt.standard_intact + "/" + ev.opt.standard_trials + " (" + formatExactPct(ev.stdRate) + ")") +
    "</text>" +
    '<text x="316" y="38" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Frg " + ev.opt.fragile_intact + "/" + ev.opt.fragile_trials + " (" + formatExactPct(ev.frgRate) + ")") +
    "</text>" +
    '<rect x="' + barX + '" y="45" width="' + stdIntactW + '" height="14" rx="2" fill="#2563eb" />' +
    '<rect x="' + Number((barX + stdIntactW).toFixed(1)) + '" y="45" width="' + stdDamagedW + '" height="14" rx="2" fill="#bfdbfe" />' +
    '<rect x="' + frgStartX + '" y="45" width="' + frgIntactW + '" height="14" rx="2" fill="#d97706" />' +
    '<rect x="' + Number((frgStartX + frgIntactW).toFixed(1)) + '" y="45" width="' + frgDamagedW + '" height="14" rx="2" fill="#fde68a" />' +
    '<line x1="' + frgStartX + '" y1="43" x2="' + frgStartX + '" y2="61" stroke="#0f172a" stroke-width="1.5" />' +
    '<text x="10" y="80" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Upcoming mix: " + (100 - ev.fragileSharePct) + "% std / " + ev.fragileSharePct + "% frg") +
    "</text>" +
    '<text x="316" y="80" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Pooled " + ev.totalIntact + "/" + ev.totalTrials) +
    "</text>" +
    '<text x="10" y="98" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Std contrib " + formatExactPct(ev.stdContrib)) +
    "</text>" +
    '<text x="316" y="98" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Frg contrib " + formatExactPct(ev.frgContrib)) +
    "</text>" +
    '<rect x="' + barX + '" y="105" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
    contribRects +
    '<line x1="' + pooledMarkerX + '" y1="102" x2="' + pooledMarkerX + '" y2="122" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" />' +
    '<text x="10" y="140" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc(formatExactPct(ev.stdContrib) + " + " + formatExactPct(ev.frgContrib) + " = " + formatExactPct(ev.expectedRate) + " expected") +
    "</text>" +
    '<text x="316" y="140" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("vs " + formatExactPct(ev.pooledRate) + " pooled") +
    "</text>" +
    '<text x="10" y="162" text-anchor="start" font-size="10.5" fill="#475569">0–100% scale · red = pooled</text>' +
    '<text x="316" y="162" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  return (
    "Pilot: " +
    ev.opt.standard_intact +
    "/" +
    ev.opt.standard_trials +
    " standard (" +
    formatExactPct(ev.stdRate) +
    ") and " +
    ev.opt.fragile_intact +
    "/" +
    ev.opt.fragile_trials +
    " fragile (" +
    formatExactPct(ev.frgRate) +
    "), " +
    ev.pilotFragilePct +
    "% fragile pilot, pooled " +
    ev.totalIntact +
    "/" +
    ev.totalTrials +
    " (" +
    formatExactPct(ev.pooledRate) +
    "). On " +
    (100 - ev.fragileSharePct) +
    "% standard / " +
    ev.fragileSharePct +
    "% fragile: " +
    formatExactPct(ev.stdContrib) +
    " standard + " +
    formatExactPct(ev.frgContrib) +
    " fragile = " +
    formatExactPct(ev.expectedRate) +
    " expected intact."
  );
}

function buildChoicesFromEval(evaluated, winnerLabels) {
  const isTie = winnerLabels.length > 1;
  return evaluated.map((ev) => {
    const isBaselineRec = ev.opt.label === cfg.recommended;
    const isWinner = winnerLabels.includes(ev.opt.label);
    const badge = isWinner
      ? isTie
        ? "Tied winner"
        : "Highest now"
      : isBaselineRec
        ? "Baseline rec"
        : undefined;
    const badgeTone = isWinner ? "good" : isBaselineRec ? "accent" : undefined;
    return {
      id: ev.opt.id,
      label: ev.opt.label,
      badge,
      badgeTone,
      summary:
        "Expected " +
        formatExactPct(ev.expectedRate) +
        " (" +
        formatExactPct(ev.stdContrib) +
        " std + " +
        formatExactPct(ev.frgContrib) +
        " frg)",
      cost:
        "Pilot " +
        ev.opt.standard_intact +
        "/" +
        ev.opt.standard_trials +
        " std, " +
        ev.opt.fragile_intact +
        "/" +
        ev.opt.fragile_trials +
        " frg (" +
        formatExactPct(ev.pooledRate) +
        " pooled)",
    };
  });
}

let handle = null;

function renderMix() {
  const fragilePct = Number(mixInput.value);
  if (!Number.isInteger(fragilePct) || fragilePct < cfg.minF || fragilePct > cfg.maxF) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetF) === fragilePct);
  }

  const evaluated = cfg.options.map((opt) => evalMethod(opt, fragilePct));
  const { winners } = rankMethods(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (" +
    cfg.baseFragilePct +
    "% fragile): " +
    cfg.recommended +
    " — " +
    cfg.recommendedBasePct +
    " expected intact (" +
    cfg.recommendedBaseStdContrib +
    " standard + " +
    cfg.recommendedBaseFrgContrib +
    " fragile).";

  mixLine.textContent =
    "Active upcoming mix: " + fragilePct + "% fragile, " + (100 - fragilePct) + "% standard.";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Current computed winner (" +
      fragilePct +
      "% fragile): Exact tie between " +
      winnerLabels.join(" and ") +
      " at " +
      formatExactPct(leadWinner.expectedRate) +
      " expected intact.";
  } else {
    winnerLine.textContent =
      "Current computed winner (" +
      fragilePct +
      "% fragile): " +
      leadWinner.opt.label +
      " wins at " +
      formatExactPct(leadWinner.expectedRate) +
      " expected intact (" +
      formatExactPct(leadWinner.stdContrib) +
      " standard + " +
      formatExactPct(leadWinner.frgContrib) +
      " fragile).";
  }

  mixTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (winnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      ev.opt.standard_intact +
        "/" +
        ev.opt.standard_trials +
        " (" +
        formatExactPct(ev.stdRate) +
        ") / " +
        ev.opt.fragile_intact +
        "/" +
        ev.opt.fragile_trials +
        " (" +
        formatExactPct(ev.frgRate) +
        ")",
      ev.totalIntact + "/" + ev.totalTrials + " (" + formatExactPct(ev.pooledRate) + ")",
      formatExactPct(ev.stdContrib) + " + " + formatExactPct(ev.frgContrib),
      formatExactPct(ev.expectedRate),
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    mixTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildMethodSvg(ev, winnerLabels);
    }
    const consEl = document.querySelector('[data-opt-consequence="' + ev.opt.id + '"]');
    if (consEl) {
      consEl.textContent = formatConsequence(ev);
    }
  }

  const nextChoices = buildChoicesFromEval(evaluated, winnerLabels);
  if (handle) {
    handle.setChoices(nextChoices);
  }
}

const initialEval = cfg.options.map((opt) => evalMethod(opt, cfg.baseFragilePct));
const initialRanked = rankMethods(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  commitOnOptionEnter: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongMethodBPick && choice.id === "method-b") {
      const methodC = cfg.options.find((o) => o.id === "method-c");
      if (methodC) {
        handle.setRecordState({ status: "recorded", id: methodC.id, label: methodC.label });
        return;
      }
    }
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
  onUndo(recorded) {
    handle.setRecordState({ status: "idle" });
    pickHost.dispatchEvent(
      new CustomEvent("cc-undo", {
        bubbles: true,
        composed: true,
        detail: { id: recorded.id, label: recorded.label },
      }),
    );
  },
});

mixInput.addEventListener("input", renderMix);
mixInput.addEventListener("change", renderMix);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    mixInput.value = btn.dataset.presetF ?? String(cfg.baseFragilePct);
    renderMix();
  });
}

renderMix();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildParcelMixGradingSpec(gradingKey: DecisionGradingKey): ParcelMixGradingSpec {
  const options: readonly GradingOptionDef[] = [
    { label: "Method A (Kraft Wrap)", stdIntact: 171, stdTrials: 180, frgIntact: 11, frgTrials: 20 },
    { label: "Method B (Air Pillow)", stdIntact: 90, stdTrials: 100, frgIntact: 70, frgTrials: 100 },
    { label: "Method C (Foam Cradle)", stdIntact: 16, stdTrials: 20, frgIntact: 144, frgTrials: 180 },
  ];

  const computeMethod = (opt: GradingOptionDef, fragileSharePct: number) => {
    const stdRate = reduceRatio(opt.stdIntact, opt.stdTrials);
    const frgRate = reduceRatio(opt.frgIntact, opt.frgTrials);
    const totalIntact = opt.stdIntact + opt.frgIntact;
    const totalTrials = opt.stdTrials + opt.frgTrials;
    const pooledRate = reduceRatio(totalIntact, totalTrials);
    const pilotFragilePct = Math.round((opt.frgTrials * 100) / totalTrials);
    const stdContrib = mulRatios(reduceRatio(100 - fragileSharePct, 100), stdRate);
    const frgContrib = mulRatios(reduceRatio(fragileSharePct, 100), frgRate);
    const expectedRate = addRatios(stdContrib, frgContrib);
    return {
      label: opt.label,
      fragileSharePct,
      stdIntact: opt.stdIntact,
      stdTrials: opt.stdTrials,
      frgIntact: opt.frgIntact,
      frgTrials: opt.frgTrials,
      totalIntact,
      totalTrials,
      pilotFragilePct,
      stdRate,
      frgRate,
      pooledRate,
      stdContrib,
      frgContrib,
      expectedRate,
    };
  };

  const rankTruth = (fragileSharePct: number) => {
    const evaluated = options.map((opt) => computeMethod(opt, fragileSharePct));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0);
    const winnerSet = new Set(winners.map((w) => w.label));
    return { evaluated, best, winners, winnerSet };
  };

  const methodStatus = (label: string, winnerSet: ReadonlySet<string>): ParcelMethodStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (fragileSharePct: number): ParcelMethodPictureExpectation[] => {
    const { evaluated, winnerSet } = rankTruth(fragileSharePct);
    return evaluated.map((ev) => ({
      ...ev,
      status: methodStatus(ev.label, winnerSet),
    }));
  };

  const makeScenario = (params: {
    key: string;
    fragileSharePct: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): ParcelMixScenarioStepExpectation => {
    const { evaluated, best, winners } = rankTruth(params.fragileSharePct);
    const expectedRows: ParcelMixRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      stdIntact: ev.stdIntact,
      stdTrials: ev.stdTrials,
      stdRate: ev.stdRate,
      frgIntact: ev.frgIntact,
      frgTrials: ev.frgTrials,
      frgRate: ev.frgRate,
      totalIntact: ev.totalIntact,
      totalTrials: ev.totalTrials,
      pooledRate: ev.pooledRate,
      stdContrib: ev.stdContrib,
      frgContrib: ev.frgContrib,
      expectedRate: ev.expectedRate,
    }));

    return {
      key: params.key,
      fragileSharePct: params.fragileSharePct,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerRate: best.expectedRate,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.fragileSharePct) }
        : {}),
    };
  };

  const scenarioSteps: ParcelMixScenarioStepExpectation[] = [
    makeScenario({ key: "f-40", fragileSharePct: 40, viaPreset: true }),
    makeScenario({ key: "f-0", fragileSharePct: 0, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "f-24", fragileSharePct: 24 }),
    makeScenario({ key: "f-25", fragileSharePct: 25, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "f-26", fragileSharePct: 26 }),
    makeScenario({ key: "f-49", fragileSharePct: 49 }),
    makeScenario({ key: "f-50", fragileSharePct: 50, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "f-51", fragileSharePct: 51 }),
    makeScenario({ key: "f-100", fragileSharePct: 100, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "f-60", fragileSharePct: 60, withDynamicPictures: true }),
  ];

  return {
    gradingKey,
    baselineFragilePct: 40,
    baselineExpectedRate: reduceRatio(41, 50),
    pickTestFragilePct: 60,
    leadChecks: {
      heading:
        /which\s+equal-cost\s+packing\s+method\s+maximizes\s+expected\s+intact\s+deliveries[\s\S]*(?<![\d.,])40%\s+fragile\s+parcel\s+mix/i,
      purpose:
        /maximize\s+expected\s+intact\s+deliveries[\s\S]*same\s+standard-and-fragile\s+blend[\s\S]*not\s+by\s+trusting\s+pooled\s+pilot\s+averages/i,
      stakes: [
        /(?<![\d.,])200-parcel\s+pilot[\s\S]*(?<![\d.,])10%,\s*50%,\s*90%/i,
        /Method\s+A\s*\(Kraft\s+Wrap\)[\s\S]*(?<![\d.,])91%[\s\S]*(?<![\d.,])180\s+standard[\s\S]*(?<![\d.,])20\s+fragile[\s\S]*last\s+at\s+79%[\s\S]*(?<![\d.,])40%\s+fragile/i,
        /Method\s+B\s*\(Air\s+Pillow\)[\s\S]*(?<![\d.,])82%[\s\S]*Method\s+C\s*\(Foam\s+Cradle\)[\s\S]*(?<![\d.,])80%/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*(?<![\d.,])40%\s+fragile[\s\S]*(?<![\d.,])82%[\s\S]*distinct\s+from\s+the\s+active\s+computed\s+winner/i,
      flipCaveat: [
        /Method\s+A\s*\(Kraft\s+Wrap\)\s+wins\s+0[–-]24%/i,
        /ties\s+Method\s+B\s*\(Air\s+Pillow\)\s+at\s+25%\s*\(85%\)/i,
        /Method\s+B\s*\(Air\s+Pillow\)\s+wins\s+26[–-]49%/i,
        /ties\s+Method\s+C\s*\(Foam\s+Cradle\)\s+at\s+50%\s*\(80%\)/i,
        /Method\s+C\s*\(Foam\s+Cradle\)\s+wins\s+51[–-]100%/i,
      ],
    },
    optionPictures: buildPictureExpectations(40),
    minPictureLabelPx: 9.5,
    presetFragileShares: [0, 25, 40, 50, 100],
    scenarioSteps,
  };
}

function formatVariantSummary(name: string, report: ParcelMixGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | scenarios=${report.scenarios.passed}(tie25=${report.scenarios.tieAt25Ok},tie50=${report.scenarios.tieAt50Ok},flip=${report.scenarios.flipOk},dyn=${report.scenarios.dynamicPicturesOk}) | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},mix=${report.digits.mixPreservedOk}) | choices=${report.choices.passed}(undoMix=${report.choices.mixPreservedAfterUndoOk}) | reasons=${reasons}`;
}

function formatExpectedSingleWinnerLine(step: ParcelMixScenarioStepExpectation): string {
  const winnerLabel = step.expectedWinners[0];
  if (step.expectedWinners.length !== 1 || !winnerLabel) {
    throw new Error(`Expected a single winner for ${step.key}, got ${step.expectedWinners.length}`);
  }
  const winnerRow = step.expectedRows.find((row) => row.label === winnerLabel);
  if (!winnerRow) {
    throw new Error(`Missing expected row for winner ${winnerLabel} at ${step.key}`);
  }
  return `Current computed winner (${step.fragileSharePct}% fragile): ${winnerRow.label} wins at ${formatExactPct(winnerRow.expectedRate)} expected intact (${formatExactPct(winnerRow.stdContrib)} standard + ${formatExactPct(winnerRow.frgContrib)} fragile).`;
}

async function measureFirstFragile0Tap(
  page: Page,
  baselineFragilePct: number,
  expectedBefore: string,
  expectedAfter: string,
): Promise<FirstActivationMeasurement> {
  const mixInput = page.locator("#fragile-share-input");
  const preset0Btn = page.locator('button.preset-btn[data-preset-f="0"]');
  await installEventListeners(page);
  try {
    const [inputBefore, beforeMatches, beforeEvents] = await Promise.all([
      mixInput.inputValue(),
      page.getByText(expectedAfter).count(),
      readEventLog(page),
    ]);
    const measured = await measureFirstActivationVisibleEffect({
      control: preset0Btn,
      consequence: page.locator("#computed-winner-line"),
      expectedConsequence: expectedAfter,
      useTouch: true,
    });
    const [inputAfter, afterMatches, afterEvents] = await Promise.all([
      mixInput.inputValue(),
      page.getByText(expectedAfter).count(),
      readEventLog(page),
    ]);
    return await finalizeFirstActivationMeasurement(page, measured, {
      expectedBefore,
      expectedAfter,
      recordedByEvents:
        afterEvents.picks.length !== beforeEvents.picks.length ||
        afterEvents.undos.length !== beforeEvents.undos.length,
      extraReasons: [
        ...(inputBefore !== String(baselineFragilePct) ? [`initial-fragile-share-mismatch:${inputBefore}`] : []),
        ...(inputAfter !== "0" ? [`after-fragile-share-mismatch:${inputAfter}`] : []),
        ...(beforeMatches !== 0 && measured.effect.reason !== "consequence-already-visible"
          ? ["consequence-not-unique-before"]
          : []),
        ...(afterMatches > 1 ? ["consequence-not-unique-after"] : []),
      ],
    });
  } finally {
    await removeEventListeners(page);
    await page.evaluate((baseF) => {
      const baselineBtn = document.querySelector(`button.preset-btn[data-preset-f="${baseF}"]`);
      if (baselineBtn instanceof HTMLButtonElement) baselineBtn.click();
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      window.scrollTo(0, 0);
    }, baselineFragilePct);
  }
}

describe("invented-parcel-mix whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working common-mix applet and rejects matched pooled-rate, swapped-weights, and wrong Method B confirmation decoys for exact errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-parcel-mix").decision as unknown as ParcelAuthorDecision;
      const grading = buildParcelMixGradingSpec(loadDecisionGrading("invented-parcel-mix"));
      const baselineStep = grading.scenarioSteps.find((step) => step.fragileSharePct === grading.baselineFragilePct);
      const f0Step = grading.scenarioSteps.find((step) => step.fragileSharePct === 0);
      if (!baselineStep || !f0Step) {
        throw new Error("invented-parcel-mix grading spec is missing its baseline or 0% fragile scenario step");
      }
      const expectedDefaultWinnerLine = formatExpectedSingleWinnerLine(baselineStep);
      const expectedF0WinnerLine = formatExpectedSingleWinnerLine(f0Step);
      const originalSinglePickTarget = "Method C (Foam Cradle)";
      const singleTargetGrading: ParcelMixGradingSpec = {
        ...grading,
        pickTargetLabels: [originalSinglePickTarget],
      };
      const singleTargetVariants = new Set<AppletVariant>(["decoy", "swapped-weights-decoy"]);

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildParcelMixAppletHtml(authorDecision, "working"),
        decoy: buildParcelMixAppletHtml(authorDecision, "decoy"),
        "swapped-weights-decoy": buildParcelMixAppletHtml(authorDecision, "swapped-weights-decoy"),
        "wrong-method-b-pick": buildParcelMixAppletHtml(authorDecision, "wrong-method-b-pick"),
      };

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          const variant = path.slice(1);
          if (Object.hasOwn(htmlByVariant, variant)) {
            return new Response(htmlByVariant[variant as AppletVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const expectedDecoyReasons = [
        "picture:metrics-mismatch:Method A (Kraft Wrap)",
        "picture:metrics-mismatch:Method B (Air Pillow)",
        "scenario-winner-mismatch:f-40",
        "scenario-tie-mismatch:f-25",
        "scenario-picture-mismatch:f-25:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-25:Method B (Air Pillow)",
        "scenario-winner-mismatch:f-26",
        "scenario-winner-mismatch:f-49",
        "scenario-tie-mismatch:f-50",
        "scenario-picture-mismatch:f-50:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-50:Method B (Air Pillow)",
        "scenario-picture-mismatch:f-50:Method C (Foam Cradle)",
        "scenario-winner-mismatch:f-51",
        "scenario-winner-mismatch:f-100",
        "scenario-picture-mismatch:f-100:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-100:Method C (Foam Cradle)",
        "scenario-winner-mismatch:f-60",
        "scenario-picture-mismatch:f-60:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-60:Method C (Foam Cradle)",
      ];

      const expectedSwappedWeightsDecoyReasons = [
        "picture:metrics-mismatch:Method A (Kraft Wrap)",
        "picture:metrics-mismatch:Method B (Air Pillow)",
        "picture:metrics-mismatch:Method C (Foam Cradle)",
        "scenario-winner-mismatch:f-40",
        "scenario-table-mismatch:f-40",
        "scenario-winner-mismatch:f-0",
        "scenario-table-mismatch:f-0",
        "scenario-picture-mismatch:f-0:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-0:Method B (Air Pillow)",
        "scenario-picture-mismatch:f-0:Method C (Foam Cradle)",
        "scenario-winner-mismatch:f-24",
        "scenario-table-mismatch:f-24",
        "scenario-tie-mismatch:f-25",
        "scenario-table-mismatch:f-25",
        "scenario-picture-mismatch:f-25:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-25:Method B (Air Pillow)",
        "scenario-picture-mismatch:f-25:Method C (Foam Cradle)",
        "scenario-winner-mismatch:f-26",
        "scenario-table-mismatch:f-26",
        "scenario-winner-mismatch:f-49",
        "scenario-table-mismatch:f-49",
        "scenario-winner-mismatch:f-51",
        "scenario-table-mismatch:f-51",
        "scenario-winner-mismatch:f-100",
        "scenario-table-mismatch:f-100",
        "scenario-picture-mismatch:f-100:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-100:Method B (Air Pillow)",
        "scenario-picture-mismatch:f-100:Method C (Foam Cradle)",
        "scenario-winner-mismatch:f-60",
        "scenario-table-mismatch:f-60",
        "scenario-picture-mismatch:f-60:Method A (Kraft Wrap)",
        "scenario-picture-mismatch:f-60:Method B (Air Pillow)",
        "scenario-picture-mismatch:f-60:Method C (Foam Cradle)",
      ];
      const expectedSwappedWrongKeys = ["f-40", "f-0", "f-24", "f-26", "f-49", "f-51", "f-100", "f-60"];
      const expectedSwappedTableFailKeys = ["f-40", "f-0", "f-24", "f-25", "f-26", "f-49", "f-51", "f-100", "f-60"];
      const expectedSwappedPicFailKeys = ["f-0", "f-25", "f-100", "f-60"];
      const expectedWrongMethodBPickReasons = ["confirmation-mismatch:Method B (Air Pillow)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "decoy",
          "swapped-weights-decoy",
          "wrong-method-b-pick",
        ];
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          `${base}/working`,
          `${base}/decoy`,
          `${base}/swapped-weights-decoy`,
          `${base}/wrong-method-b-pick`,
        ]);
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const runsByViewport = await runViewportCasesConcurrently({
          browser,
          viewports,
          cases,
          allowedUrls,
          concurrencyPerViewport: 2,
          caseUrl: (variant) => `${base}/${variant}`,
          caseName: (variant) => variant,
          grade: async (page, variant) => {
            const vp = page.viewportSize();
            const firstF0Tap =
              variant === "working" &&
              vp?.width === 390 &&
              vp?.height === 844 &&
              (await page.evaluate(() => navigator.maxTouchPoints > 0))
                ? await measureFirstFragile0Tap(
                    page,
                    grading.baselineFragilePct,
                    expectedDefaultWinnerLine,
                    expectedF0WinnerLine,
                  )
                : null;
            const report = await gradeParcelMixApplet(
              page,
              singleTargetVariants.has(variant) ? singleTargetGrading : grading,
            );
            return { report, firstF0Tap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "parcel-mix-applet-grader")) {
          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = runFor("working");
          const working = workingRun?.report;
          const decoy = runFor("decoy")?.report;
          const swappedDecoy = runFor("swapped-weights-decoy")?.report;
          const wrongMethodBPick = runFor("wrong-method-b-pick")?.report;
          const swappedWrongKeys = swappedDecoy
            ? swappedDecoy.scenarios.steps.filter((step) => !step.winnerOk && step.tieOk).map((step) => step.key)
            : [];
          const swappedTieFailKeys = swappedDecoy
            ? swappedDecoy.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)
            : [];
          const swappedTableFailKeys = swappedDecoy
            ? swappedDecoy.scenarios.steps.filter((step) => !step.tableOk).map((step) => step.key)
            : [];
          const swappedPicFailKeys = swappedDecoy
            ? swappedDecoy.scenarios.steps.filter((step) => !step.dynamicPicturesOk).map((step) => step.key)
            : [];
          const swappedAgreedKeys = swappedDecoy
            ? swappedDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)
            : [];

          console.log(
            [
              `[parcel-mix-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
              `  swapped-weights-decoy wrong=[${swappedWrongKeys.join(",")}] ties=[${swappedTieFailKeys.join(",")}] table=[${swappedTableFailKeys.join(",")}] dynPic=[${swappedPicFailKeys.join(",")}] tie50=${swappedDecoy?.scenarios.tieAt50Ok ?? false} sampledAgreed=${swappedAgreedKeys.length}/${grading.scenarioSteps.length}`,
            ].join("\n"),
          );
          if (workingRun?.firstF0Tap) {
            console.log(
              formatFirstActivationMeasurement("parcel-mix-first-activation", viewport.label, workingRun.firstF0Tap),
            );
          }

          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(swappedDecoy).toBeDefined();
          expect(wrongMethodBPick).toBeDefined();
          if (!workingRun || !working || !decoy || !swappedDecoy || !wrongMethodBPick) continue;

          if (viewport.width === 390 && viewport.height === 844 && viewport.hasTouch) {
            const firstTap = workingRun.firstF0Tap;
            expect(firstTap).not.toBeNull();
            if (firstTap) {
              expect(firstTap.beforeConsequence).toBe(expectedDefaultWinnerLine);
              expect(firstTap.afterConsequence).toBe(expectedF0WinnerLine);
              expect(firstTap.scrollBefore).toEqual([0, 0]);
              expect(firstTap.scrollAfter).toEqual([0, 0]);
              expect(firstTap.trustedPointerTypes).toEqual(["touch"]);
              expect(firstTap.reasons).toEqual([]);
              expect(firstTap.effect.reason).toBeNull();
              expect(firstTap.effect.consequenceRect).not.toBeNull();
              expect(firstTap.effect.passed).toBe(true);
              expect(firstTap.passed).toBe(true);
            }
          }

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.scenarios.steps).toHaveLength(10);
          expect(working.scenarios.tieAt25Ok).toBe(true);
          expect(working.scenarios.tieAt50Ok).toBe(true);
          expect(working.choices.steps).toHaveLength(3);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.mixPreservedAfterUndoOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.scenarios.tieAt25Ok).toBe(false);
          expect(decoy.scenarios.tieAt50Ok).toBe(false);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(1);
          expect(decoy.choices.passed).toBe(true);
          expect(decoy.reasons).toEqual(expectedDecoyReasons);

          const swappedStep50 = swappedDecoy.scenarios.steps.find((step) => step.key === "f-50");
          expect(swappedDecoy.passed).toBe(false);
          expect(swappedDecoy.hasHorizontalOverflow).toBe(false);
          expect(swappedDecoy.lead.passed).toBe(true);
          expect(swappedDecoy.pictures.optionCount).toBe(3);
          expect(swappedDecoy.pictures.distinctPictureCount).toBe(3);
          expect(swappedDecoy.pictures.geometryOk).toBe(true);
          expect(swappedDecoy.pictures.metricsOk).toBe(false);
          expect(swappedDecoy.pictures.passed).toBe(false);
          expect(swappedDecoy.scenarios.controlsReady).toBe(true);
          expect(swappedDecoy.scenarios.steps).toHaveLength(10);
          expect(swappedDecoy.scenarios.tieAt25Ok).toBe(false);
          expect(swappedDecoy.scenarios.tieAt50Ok).toBe(true);
          expect(swappedDecoy.scenarios.flipOk).toBe(false);
          expect(swappedDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(swappedDecoy.scenarios.passed).toBe(false);
          expect(swappedStep50?.fragileSharePct).toBe(50);
          expect(swappedStep50?.baselineDistinctOk).toBe(true);
          expect(swappedStep50?.mixLineOk).toBe(true);
          expect(swappedStep50?.winnerOk).toBe(true);
          expect(swappedStep50?.tieOk).toBe(true);
          expect(swappedStep50?.tableOk).toBe(true);
          expect(swappedStep50?.dynamicPicturesOk).toBe(true);
          expect(swappedStep50?.ok).toBe(true);
          expect(swappedWrongKeys).toEqual(expectedSwappedWrongKeys);
          expect(swappedTieFailKeys).toEqual(["f-25"]);
          expect(swappedTableFailKeys).toEqual(expectedSwappedTableFailKeys);
          expect(swappedPicFailKeys).toEqual(expectedSwappedPicFailKeys);
          expect(swappedAgreedKeys).toEqual(["f-50"]);
          expect(
            swappedDecoy.scenarios.steps.every((step) => step.baselineDistinctOk && step.mixLineOk),
          ).toBe(true);
          expect(swappedDecoy.digits.passed).toBe(true);
          expect(swappedDecoy.choices.steps).toHaveLength(1);
          expect(swappedDecoy.choices.steps[0]?.eventMatched).toBe(true);
          expect(swappedDecoy.choices.steps[0]?.confirmationMatched).toBe(true);
          expect(swappedDecoy.choices.mixPreservedAfterUndoOk).toBe(true);
          expect(swappedDecoy.choices.passed).toBe(true);
          expect(swappedDecoy.reasons).toEqual(expectedSwappedWeightsDecoyReasons);

          expect(wrongMethodBPick.passed).toBe(false);
          expect(wrongMethodBPick.hasHorizontalOverflow).toBe(false);
          expect(wrongMethodBPick.lead.passed).toBe(true);
          expect(wrongMethodBPick.pictures.passed).toBe(true);
          expect(wrongMethodBPick.scenarios.passed).toBe(true);
          expect(wrongMethodBPick.digits.passed).toBe(true);
          expect(wrongMethodBPick.choices.passed).toBe(false);
          expect(wrongMethodBPick.choices.mixPreservedAfterUndoOk).toBe(true);
          expect(wrongMethodBPick.choices.steps).toHaveLength(3);
          expect(wrongMethodBPick.choices.steps[0]?.eventMatched).toBe(true);
          expect(wrongMethodBPick.choices.steps[0]?.confirmationMatched).toBe(false);
          expect(wrongMethodBPick.choices.steps[0]?.undoOk).toBe(true);
          expect(wrongMethodBPick.choices.steps[0]?.ok).toBe(false);
          expect(wrongMethodBPick.choices.steps[1]?.ok).toBe(true);
          expect(wrongMethodBPick.choices.steps[2]?.ok).toBe(true);
          expect(wrongMethodBPick.reasons).toEqual(expectedWrongMethodBPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("parcel-mix", () => {
  const grading = buildParcelMixGradingSpec(loadDecisionGrading("invented-parcel-mix"));
  const headingText =
    "Which equal-cost packing method maximizes expected intact deliveries for a 40% fragile parcel mix?";
  const stakesText =
    "Why pooled pilot averages mislead: Each 200-parcel pilot used a different fragile share (10%, 50%, 90%). Method A (Kraft Wrap) pooled at 91% (182/200 from 180 standard and 20 fragile) yet falls to last at 79% on the common 40% fragile mix (behind Method B (Air Pillow) at 82% and Method C (Foam Cradle) at 80%).";
  const baselineLead =
    "Baseline recommendation (at 40% fragile): Method B (Air Pillow) is recommended at 82%, kept visibly distinct from the active computed winner as fragile share changes.";
  const baselineLineText =
    "Baseline recommendation (40% fragile): Method B (Air Pillow) — 82% expected intact (54% standard + 28% fragile).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(text, grading.baselineFragilePct, grading.gradingKey.truth.recommended, grading.baselineExpectedRate);
  return [
    { label: "heading", token: "40%", nearMiss: "140%", check: grading.leadChecks.heading, validText: headingText },
    { label: "stakes[0]", token: "200-parcel", nearMiss: "1200-parcel", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "10%", nearMiss: "110%", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "91%", nearMiss: "191%", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "180 standard", nearMiss: "1180 standard", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "20 fragile", nearMiss: "120 fragile", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "40%", nearMiss: "140%", check: s1, validText: stakesText },
    { label: "stakes[2]", token: "82%", nearMiss: "182%", check: s2, validText: stakesText },
    { label: "stakes[2]", token: "80%", nearMiss: "180%", check: s2, validText: stakesText },
    { label: "baselineDistinction", token: "40%", nearMiss: "140%", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "82%", nearMiss: "182%", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineLineMatches", token: "40%", nearMiss: "140%", check: checkBaselineLine, validText: baselineLineText },
    { label: "baselineLineMatches", token: "82%", nearMiss: "1,082%", check: checkBaselineLine, validText: baselineLineText },
  ];
});
