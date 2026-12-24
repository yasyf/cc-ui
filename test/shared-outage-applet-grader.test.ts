import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  checkFirstActivationVisibleEffect,
  guardRequiredScreenRuns,
  normalizeSpace,
  recommendationStatementPattern,
  runViewportCasesConcurrently,
  type FirstActivationEffectResult,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  baselineLineMatches,
  gradeSharedOutageApplet,
  verifyPictureConsequence,
  verifyPictureMetrics,
  verifySharedOutageTableRisks,
  winnerLineMatches,
  type SharedOutageGradeReport,
  type SharedOutageGradingSpec,
  type SharedOutagePictureExpectation,
  type SharedOutagePowerModel,
  type SharedOutageScenarioStepExpectation,
  type SharedOutageStatus,
  type SharedOutageTableRowExpectation,
} from "./shared-outage-applet-grader.ts";

type AppletVariant =
  | "working"
  | "squared-decoy"
  | "tie-row-unstyled-decoy"
  | "wrong-winner-row-decoy"
  | "wrong-table-risk-decoy"
  | "wrong-setup-b-pick";

interface SharedOutageAuthorOption {
  id: string;
  label: string;
  power_model: SharedOutagePowerModel;
  projector_count: number;
  working_projectors_needed: number;
  per_projector_failure_pct: number | null;
  circuit_outage_input_id: string | null;
  fixed_failure_bps: number | null;
  summary: string;
}

interface SharedOutageAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  screening: {
    one_setup_only: boolean;
    equal_cost_options: boolean;
    single_showing: boolean;
    tie_breaker: string | null;
    base_circuit_outage_pct: number;
    min_circuit_outage_pct: number;
    max_circuit_outage_pct: number;
  };
  options: SharedOutageAuthorOption[];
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
      | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string]> }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
  exploration: Record<string, string>;
}

interface GradingSetupDef {
  label: string;
  powerModel: SharedOutagePowerModel;
  perProjectorFailurePct: number | null;
  fixedFailureBps: number | null;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function formatBpsPct2(bps: number): string {
  return `${Math.floor(bps / 100)}.${String(bps % 100).padStart(2, "0")}%`;
}

function formatPpmPctExact(ppm: number): string {
  if (ppm % 100 === 0) return formatBpsPct2(ppm / 100);
  return `${Math.floor(ppm / 10_000)}.${String(ppm % 10_000).padStart(4, "0")}%`;
}

function formatPer1000Pct1(per1000: number): string {
  return `${Math.floor(per1000 / 10)}.${per1000 % 10}%`;
}

function buildSharedOutageAppletHtml(decision: SharedOutageAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const outageInput = decision.changeable_inputs.find((c) => c.id === "shared_circuit_outage_pct");
  if (!optionsBlock || optionsBlock.kind !== "options" || !outageInput || decision.options.length !== 3) {
    throw new Error("invented-shared-outage author input is missing required options or outage control");
  }

  const baseQ = outageInput.base;
  const [minQ, maxQ] = outageInput.range;

  const evalAuthorOption = (opt: SharedOutageAuthorOption, q: number) => {
    if (opt.power_model === "shared_circuit_dual_projectors") {
      const p = opt.per_projector_failure_pct!;
      const sharedOutageBps = 100 * q;
      const bothWhileUpBps = ((100 - q) * p * p) / 100;
      const trueBps = sharedOutageBps + bothWhileUpBps;
      const truePpm = trueBps * 100;
      const singleFailPer1000 = 10 * q + ((100 - q) * p) / 10;
      const decoyPpm = singleFailPer1000 * singleFailPer1000;
      return {
        opt,
        sharedOutageBps,
        bothWhileUpBps,
        trueBps,
        truePpm,
        singleFailPer1000,
        decoyPpm,
        understatementPpm: truePpm - decoyPpm,
      };
    }
    const trueBps = opt.fixed_failure_bps!;
    const truePpm = trueBps * 100;
    return {
      opt,
      sharedOutageBps: 0,
      bothWhileUpBps: 0,
      trueBps,
      truePpm,
      singleFailPer1000: null as number | null,
      decoyPpm: truePpm,
      understatementPpm: 0,
    };
  };

  const evalAuthorSetting = (q: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorOption(opt, q));
    const ordered = [...evaluated].sort((a, b) => a.truePpm - b.truePpm);
    const best = ordered[0];
    if (!best) throw new Error("invented-shared-outage author input has no options");
    const winners = evaluated.filter((e) => e.truePpm === best.truePpm);
    const decoyOrdered = [...evaluated].sort((a, b) => a.decoyPpm - b.decoyPpm);
    const decoyBest = decoyOrdered[0]!;
    const decoyWinners = evaluated.filter((e) => e.decoyPpm === decoyBest.decoyPpm);
    return { evaluated, ordered, best, winners, decoyBest, decoyWinners };
  };

  const baseEval = evalAuthorSetting(baseQ);
  const recBase = baseEval.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseEval.best;
  const sharedOptEval = baseEval.evaluated.find((e) => e.opt.power_model === "shared_circuit_dual_projectors");
  if (!recBase || !sharedOptEval || sharedOptEval.singleFailPer1000 === null) {
    throw new Error("invented-shared-outage author input missing shared-circuit setup");
  }
  const othersAtBase = baseEval.ordered.filter((e) => e.opt.id !== recBase.opt.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  const bands: Array<{
    start: number;
    end: number;
    key: string;
    winnerLabels: string[];
    minPpm: number;
    maxPpm: number;
  }> = [];

  for (let q = minQ; q <= maxQ; q++) {
    const res = evalAuthorSetting(q);
    const winnerLabels = res.winners.map((w) => w.opt.label);
    const key = winnerLabels.join("|");
    const prevBand = bands[bands.length - 1];
    if (prevBand && prevBand.key === key && prevBand.end + 1 === q) {
      prevBand.end = q;
      if (res.best.truePpm < prevBand.minPpm) prevBand.minPpm = res.best.truePpm;
      if (res.best.truePpm > prevBand.maxPpm) prevBand.maxPpm = res.best.truePpm;
    } else {
      bands.push({
        start: q,
        end: q,
        key,
        winnerLabels,
        minPpm: res.best.truePpm,
        maxPpm: res.best.truePpm,
      });
    }
  }

  const shortLabel = (label: string) => label.replace(/\s*\([^)]*\)$/, "");
  const bandClauses = bands.map((band) => {
    const rangeText = band.start === band.end ? `${band.start}%` : `${band.start}%–${band.end}%`;
    const riskText =
      band.minPpm === band.maxPpm
        ? formatPpmPctExact(band.minPpm)
        : `${formatPpmPctExact(band.minPpm)}–${formatPpmPctExact(band.maxPpm)}`;
    if (band.winnerLabels.length === 1) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} wins ${rangeText} (${riskText})`;
    }
    if (band.winnerLabels.length === 2) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} & ${shortLabel(band.winnerLabels[1] ?? "")} tie at ${rangeText} (${riskText})`;
    }
    return `all three tie at ${rangeText} (${riskText})`;
  });

  const presetButtonsHtml = outageInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-q="${val}">q = ${val}%</button>`)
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
    squareUnconditionalRisk: variant === "squared-decoy",
    unstyledTieAt5: variant === "tie-row-unstyled-decoy",
    wrongSingleWinnerRowAt6: variant === "wrong-winner-row-decoy",
    wrongTableRiskAt7: variant === "wrong-table-risk-decoy",
    wrongSetupBPick: variant === "wrong-setup-b-pick",
    baseQ,
    minQ,
    maxQ,
    recommended: optionsBlock.recommended,
    recommendedBaseRiskPpm: recBase.truePpm,
    secondBaseLabel: secondAtBase?.opt.label ?? "",
    secondBaseRiskPpm: secondAtBase?.truePpm ?? 0,
    thirdBaseLabel: thirdAtBase?.opt.label ?? "",
    thirdBaseRiskPpm: thirdAtBase?.truePpm ?? 0,
    decoyBaseRiskPpm: sharedOptEval.decoyPpm,
    options: decision.options,
  }).replace(/</g, "\\u003c");

  const underBasePts = (sharedOptEval.understatementPpm / 10_000).toFixed(2);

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
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; flex: 1 1 190px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 48px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.outage-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.outage-table th, table.outage-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.outage-table tbody th { font-weight: 400; }
  table.outage-table th:nth-child(1), table.outage-table td:nth-child(1) { width: 24%; }
  table.outage-table th:nth-child(2), table.outage-table td:nth-child(2) { width: 20%; }
  table.outage-table th:nth-child(3), table.outage-table td:nth-child(3) { width: 18%; }
  table.outage-table th:nth-child(4), table.outage-table td:nth-child(4) { width: 23%; }
  table.outage-table th:nth-child(5), table.outage-table td:nth-child(5) { width: 15%; }
  table.outage-table tr.is-winner:not(.unstyled-tie) th, table.outage-table tr.is-winner:not(.unstyled-tie) td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why shared circuit outages beat naive independence:</strong> Two projectors on one shared circuit go dark together when the circuit fails, giving ${escapeHtml(sharedOptEval.opt.label)} a true ${formatPpmPctExact(sharedOptEval.truePpm)} chance of no picture at q = ${baseQ}% (strictly last), whereas squaring unconditional single-projector failure (${formatPer1000Pct1(sharedOptEval.singleFailPer1000)})^2 = ${formatPpmPctExact(sharedOptEval.decoyPpm)} understates risk by ${underBasePts} percentage points and reverses the default winner.</p>
    <p><strong>Baseline recommendation (at q = ${baseQ}%):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${formatPpmPctExact(recBase.truePpm)}${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.opt.label)} at ${formatPpmPctExact(secondAtBase.truePpm)} and ${escapeHtml(thirdAtBase.opt.label)} at ${formatPpmPctExact(thirdAtBase.truePpm)}` : ""}.</p>
    <p><strong>Three winner bands (q = ${minQ}%–${maxQ}%, no tie breaker):</strong> ${escapeHtml(bandClauses.join("; "))}.</p>
  </header>

  <section class="panel" aria-label="Shared circuit outage q and projection setup comparison">
    <h2>Shared circuit outage q and projection setup comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="outage-pct-input">${escapeHtml(outageInput.label)}</label>
        <input id="outage-pct-input" type="number" min="${minQ}" max="${maxQ}" step="${outageInput.step}" value="${baseQ}" />
      </div>
      <div class="preset-group" aria-label="Shared circuit outage presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-winner-line" role="status" aria-live="polite"></p>
    </div>
    <table class="outage-table" aria-label="Per-setup failure models, naive squared decoy risks, conditioned breakdowns, and active chance of no picture">
      <thead>
        <tr><th>Option</th><th>Failure model</th><th>Naive squared decoy</th><th>Conditioned breakdown</th><th>Chance of no picture</th></tr>
      </thead>
      <tbody id="outage-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-setup failure structure and live consequence pictures">
    <h2>Three setups: shared-circuit outage structure and live risk consequences</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your projection setup choice">
    <h2>Pick one projection setup</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const outageInput = document.getElementById("outage-pct-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-q]"));
const baselineLine = document.getElementById("baseline-line");
const winnerLine = document.getElementById("active-winner-line");
const outageTbody = document.getElementById("outage-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatBpsPct2(bps) {
  return Math.floor(bps / 100) + "." + String(bps % 100).padStart(2, "0") + "%";
}

function formatPpmPctExact(ppm) {
  if (ppm % 100 === 0) return formatBpsPct2(ppm / 100);
  return Math.floor(ppm / 10000) + "." + String(ppm % 10000).padStart(4, "0") + "%";
}

function formatPer1000Pct1(per1000) {
  return Math.floor(per1000 / 10) + "." + (per1000 % 10) + "%";
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function evalSetup(opt, q) {
  if (opt.power_model === "shared_circuit_dual_projectors") {
    const p = opt.per_projector_failure_pct;
    const sharedOutageBps = 100 * q;
    const bothWhileUpBps = ((100 - q) * p * p) / 100;
    const trueBps = sharedOutageBps + bothWhileUpBps;
    const truePpm = trueBps * 100;
    const singleFailPer1000 = 10 * q + ((100 - q) * p) / 10;
    const decoyPpm = singleFailPer1000 * singleFailPer1000;
    const understatementPpm = truePpm - decoyPpm;
    const displayedPpm = cfg.squareUnconditionalRisk ? decoyPpm : truePpm;
    const modelText = "Shared circuit q% + " + opt.projector_count + " x " + p + "% projectors (" + opt.working_projectors_needed + " needed)";
    const decoyCellText = formatPpmPctExact(decoyPpm) + " ((" + formatPer1000Pct1(singleFailPer1000) + ")^2)";
    const breakdownText = cfg.squareUnconditionalRisk
      ? "(" + formatPer1000Pct1(singleFailPer1000) + ")^2 independent"
      : formatBpsPct2(sharedOutageBps) + " shared + " + formatBpsPct2(bothWhileUpBps) + " both projectors";
    return {
      opt,
      q,
      sharedOutageBps,
      bothWhileUpBps,
      trueBps,
      truePpm,
      pictureChanceBps: 10000 - trueBps,
      singleFailPer1000,
      decoyPpm,
      understatementPpm,
      displayedPpm,
      modelText,
      decoyCellText,
      breakdownText,
    };
  }
  const trueBps = opt.fixed_failure_bps;
  const truePpm = trueBps * 100;
  return {
    opt,
    q,
    sharedOutageBps: 0,
    bothWhileUpBps: 0,
    trueBps,
    truePpm,
    pictureChanceBps: 10000 - trueBps,
    singleFailPer1000: null,
    decoyPpm: truePpm,
    understatementPpm: 0,
    displayedPpm: truePpm,
    modelText: "Self-powered (unaffected by circuit)",
    decoyCellText: formatBpsPct2(trueBps),
    breakdownText: formatBpsPct2(trueBps) + " fixed self-powered",
  };
}

function rankSetups(evaluated) {
  const ordered = [...evaluated].sort((a, b) => a.displayedPpm - b.displayedPpm);
  const best = ordered[0];
  const winners = evaluated.filter((e) => e.displayedPpm === best.displayedPpm);
  return { ordered, best, winners };
}

function buildSetupSvg(ev, winnerLabels, displayedAPpm) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;
  const scaleMaxPpm = 120000;

  const pxForPpm = (ppm) => Number(((ppm * barMax) / scaleMaxPpm).toFixed(1));
  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  let row1Left = "";
  let row2Left = "";
  let barHtml = '<rect x="' + barX + '" y="54" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />';
  let row3Left = "";
  let row3Right = "";
  let diagramHtml = "";
  let row4Left = "Scale 0–12%";
  let row4Right = "";

  if (ev.opt.power_model === "shared_circuit_dual_projectors") {
    row1Left = "Dual · 1 circuit";
    row3Left = "Decoy " + formatPpmPctExact(ev.decoyPpm);
    row4Right = "1 circuit -> 2 proj";
    const decoyX = Number((barX + pxForPpm(ev.decoyPpm)).toFixed(1));
    if (cfg.squareUnconditionalRisk) {
      row2Left = "Squared (" + formatPer1000Pct1(ev.singleFailPer1000) + ")^2";
      row3Right = "Assumes indep.";
      barHtml += '<rect x="' + barX + '" y="54" width="' + pxForPpm(ev.decoyPpm) + '" height="14" rx="2" fill="#7c3aed" />';
    } else {
      row2Left = formatBpsPct2(ev.sharedOutageBps) + " shared + " + formatBpsPct2(ev.bothWhileUpBps) + " both";
      row3Right = ev.understatementPpm === 0 ? "Gap 0.00%" : "Under by " + formatPpmPctExact(ev.understatementPpm);
      const sharedW = pxForPpm(ev.sharedOutageBps * 100);
      const bothW = pxForPpm(ev.bothWhileUpBps * 100);
      if (sharedW > 0) {
        barHtml += '<rect x="' + barX + '" y="54" width="' + sharedW + '" height="14" rx="2" fill="#dc2626" />';
      }
      barHtml += '<rect x="' + Number((barX + sharedW).toFixed(1)) + '" y="54" width="' + bothW + '" height="14" rx="2" fill="#f59e0b" />';
    }
    barHtml += '<line x1="' + decoyX + '" y1="50" x2="' + decoyX + '" y2="72" stroke="#7c3aed" stroke-width="2" stroke-dasharray="3 2" />';
    diagramHtml =
      '<rect x="14" y="110" width="54" height="20" rx="3" fill="#fee2e2" stroke="#dc2626" stroke-width="1.4" />' +
      '<line x1="68" y1="118" x2="106" y2="110" stroke="#475569" stroke-width="1.5" />' +
      '<line x1="68" y1="122" x2="106" y2="130" stroke="#475569" stroke-width="1.5" />' +
      '<rect x="106" y="102" width="48" height="15" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.2" />' +
      '<rect x="106" y="123" width="48" height="15" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.2" />';
  } else if (ev.trueBps === 595) {
    row1Left = "Self-powered primary";
    row2Left = "Fixed 5.95% · no circuit";
    row3Left = "Picture 94.05%";
    row3Right = "Unaffected by q";
    row4Right = "Primary battery";
    barHtml += '<rect x="' + barX + '" y="54" width="' + pxForPpm(ev.truePpm) + '" height="14" rx="2" fill="#0d9488" />';
    diagramHtml =
      '<rect x="14" y="106" width="78" height="26" rx="4" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.4" />' +
      '<line x1="92" y1="119" x2="108" y2="119" stroke="#0d9488" stroke-width="1.8" />' +
      '<circle cx="120" cy="119" r="11" fill="#ecfdf5" stroke="#0d9488" stroke-width="1.6" />';
  } else {
    row1Left = "Self-powered compact";
    row2Left = "Fixed 8.00% · no circuit";
    row3Left = "Picture 92.00%";
    row3Right = displayedAPpm > ev.truePpm ? "Ahead of A" : "Behind A";
    row4Left = "Scale 0–12% · line = A";
    row4Right = "Compact battery";
    const aMarkerX = Number((barX + pxForPpm(displayedAPpm)).toFixed(1));
    barHtml +=
      '<rect x="' + barX + '" y="54" width="' + pxForPpm(ev.truePpm) + '" height="14" rx="2" fill="#0284c7" />' +
      '<line x1="' + aMarkerX + '" y1="50" x2="' + aMarkerX + '" y2="72" stroke="#dc2626" stroke-width="2" />';
    diagramHtml =
      '<rect x="14" y="108" width="62" height="22" rx="4" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4" />' +
      '<line x1="76" y1="119" x2="94" y2="119" stroke="#0284c7" stroke-width="1.8" />' +
      '<polygon points="94,108 118,119 94,130" fill="#bae6fd" stroke="#0284c7" stroke-width="1.5" />';
  }

  return (
    '<svg viewBox="0 0 326 196" role="img" aria-label="' + esc(ev.opt.label) + ' shared outage picture">' +
    '<rect x="2" y="2" width="322" height="192" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="22" text-anchor="start" font-size="12" font-weight="600" fill="#1e293b">' + esc(row1Left) + "</text>" +
    '<text x="316" y="22" text-anchor="end" font-size="12" font-weight="700" fill="#0f172a">' + esc("Risk " + formatPpmPctExact(ev.displayedPpm)) + "</text>" +
    '<text x="10" y="44" text-anchor="start" font-size="12" fill="#1e293b">' + esc(row2Left) + "</text>" +
    '<text x="316" y="44" text-anchor="end" font-size="12" fill="#1e293b">' + esc("q = " + ev.q + "%") + "</text>" +
    barHtml +
    '<text x="10" y="94" text-anchor="start" font-size="12" fill="#1e293b">' + esc(row3Left) + "</text>" +
    '<text x="316" y="94" text-anchor="end" font-size="12" fill="#475569">' + esc(row3Right) + "</text>" +
    diagramHtml +
    '<text x="10" y="158" text-anchor="start" font-size="12" fill="#475569">' + esc(row4Left) + "</text>" +
    '<text x="316" y="158" text-anchor="end" font-size="12" fill="#475569">' + esc(row4Right) + "</text>" +
    '<text x="10" y="182" text-anchor="start" font-size="12" font-weight="600" fill="#1d4ed8">' + esc("Active: q = " + ev.q + "%") + "</text>" +
    '<text x="316" y="182" text-anchor="end" font-size="12" font-weight="700" fill="' + statusColor + '">' + esc(statusTag) + "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev, displayedAPpm) {
  if (ev.opt.power_model === "shared_circuit_dual_projectors") {
    if (cfg.squareUnconditionalRisk) {
      return (
        "Squared independent risk: " +
        formatPpmPctExact(ev.decoyPpm) +
        " ((" +
        formatPer1000Pct1(ev.singleFailPer1000) +
        ")^2, naive decoy " +
        formatPpmPctExact(ev.decoyPpm) +
        "; assumes two projectors fail independently)."
      );
    }
    return (
      "Conditioned risk: " +
      formatBpsPct2(ev.trueBps) +
      " (" +
      formatBpsPct2(ev.sharedOutageBps) +
      " shared circuit outage + " +
      formatBpsPct2(ev.bothWhileUpBps) +
      " both projectors while circuit is up) vs naive squared decoy " +
      formatPpmPctExact(ev.decoyPpm) +
      " ((" +
      formatPer1000Pct1(ev.singleFailPer1000) +
      ")^2, " +
      formatPpmPctExact(ev.understatementPpm) +
      " lower)."
    );
  }
  if (ev.trueBps === 595) {
    return "Self-powered primary: fixed 5.95% chance of no picture (94.05% chance of picture), unaffected by shared circuit outage q.";
  }
  const crossNote =
    displayedAPpm > ev.truePpm ? "; Setup A rises past 8.00% to " + formatPpmPctExact(displayedAPpm) : "";
  return (
    "Self-powered compact: fixed 8.00% chance of no picture (92.00% chance of picture), unaffected by shared circuit outage q" +
    crossNote +
    "."
  );
}

function buildChoicesFromEval(evaluated, winnerLabels) {
  const isTie = winnerLabels.length > 1;
  return evaluated.map((ev) => {
    const isBaselineRec = ev.opt.label === cfg.recommended;
    const isWinner = winnerLabels.includes(ev.opt.label);
    const badge = isWinner
      ? isTie
        ? "Joint winner"
        : "Lowest risk now"
      : isBaselineRec
        ? "Baseline rec"
        : undefined;
    const badgeTone = isWinner ? "good" : isBaselineRec ? "accent" : undefined;
    return {
      id: ev.opt.id,
      label: ev.opt.label,
      badge,
      badgeTone,
      summary: formatPpmPctExact(ev.displayedPpm) + " (" + ev.breakdownText + ") at q = " + ev.q + "%",
      cost: ev.modelText + " · decoy " + formatPpmPctExact(ev.decoyPpm),
    };
  });
}

let handle = null;

function renderOutage() {
  const q = Number(outageInput.value);
  if (!Number.isInteger(q) || q < cfg.minQ || q > cfg.maxQ) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetQ) === q);
  }

  const evaluated = cfg.options.map((opt) => evalSetup(opt, q));
  const { winners } = rankSetups(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];
  const setupAEval = evaluated.find((e) => e.opt.power_model === "shared_circuit_dual_projectors");
  const displayedAPpm = setupAEval ? setupAEval.displayedPpm : 0;

  baselineLine.textContent =
    "Baseline recommendation (q = " +
    cfg.baseQ +
    "%): " +
    cfg.recommended +
    " — " +
    formatPpmPctExact(cfg.recommendedBaseRiskPpm) +
    " chance of no picture (vs " +
    cfg.secondBaseLabel +
    " " +
    formatPpmPctExact(cfg.secondBaseRiskPpm) +
    " and " +
    cfg.thirdBaseLabel +
    " " +
    formatPpmPctExact(cfg.thirdBaseRiskPpm) +
    "; naive squared decoy " +
    formatPpmPctExact(cfg.decoyBaseRiskPpm) +
    ").";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (q = " +
      q +
      "%): Joint winners " +
      formatWinnerList(winnerLabels) +
      " tie at " +
      formatPpmPctExact(leadWinner.displayedPpm) +
      " (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (q = " +
      q +
      "%): " +
      leadWinner.opt.label +
      " wins at " +
      formatPpmPctExact(leadWinner.displayedPpm) +
      " (" +
      leadWinner.breakdownText +
      ").";
  }

  const rowWinnerLabels =
    cfg.wrongSingleWinnerRowAt6 && q === 6 && setupAEval ? [setupAEval.opt.label] : winnerLabels;

  outageTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (rowWinnerLabels.includes(ev.opt.label)) {
      tr.className = cfg.unstyledTieAt5 && q === 5 ? "is-winner unstyled-tie" : "is-winner";
    }
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = ev.opt.label;
    tr.append(th);
    const displayedCellText =
      cfg.wrongTableRiskAt7 && q === 7 && ev.opt.power_model === "shared_circuit_dual_projectors"
        ? "8.00%"
        : formatPpmPctExact(ev.displayedPpm);
    for (const val of [ev.modelText, ev.decoyCellText, ev.breakdownText, displayedCellText]) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    outageTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildSetupSvg(ev, winnerLabels, displayedAPpm);
    }
    const consEl = document.querySelector('[data-opt-consequence="' + ev.opt.id + '"]');
    if (consEl) {
      consEl.textContent = formatConsequence(ev, displayedAPpm);
    }
  }

  const nextChoices = buildChoicesFromEval(evaluated, winnerLabels);
  if (handle) {
    handle.setChoices(nextChoices);
  }
}

const initialEval = cfg.options.map((opt) => evalSetup(opt, cfg.baseQ));
const initialRanked = rankSetups(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongSetupBPick && choice.id === "setup-b") {
      const setupA = cfg.options.find((o) => o.id === "setup-a");
      handle.setRecordState({ status: "recorded", id: setupA.id, label: setupA.label });
      return;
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

outageInput.addEventListener("input", renderOutage);
outageInput.addEventListener("change", renderOutage);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    outageInput.value = btn.dataset.presetQ ?? String(cfg.baseQ);
    renderOutage();
  });
}

renderOutage();
// Calibration harness readiness signal for runViewportCasesConcurrently (not an author-supplied convention).
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildSharedOutageGradingSpec(gradingKey: DecisionGradingKey): SharedOutageGradingSpec {
  const setups: readonly GradingSetupDef[] = [
    {
      label: "Setup A (Dual Shared-Circuit)",
      powerModel: "shared_circuit_dual_projectors",
      perProjectorFailurePct: 10,
      fixedFailureBps: null,
    },
    {
      label: "Setup B (Self-Powered Primary)",
      powerModel: "self_powered_fixed",
      perProjectorFailurePct: null,
      fixedFailureBps: 595,
    },
    {
      label: "Setup C (Self-Powered Compact)",
      powerModel: "self_powered_fixed",
      perProjectorFailurePct: null,
      fixedFailureBps: 800,
    },
  ];

  const baselineOutagePct = 10;
  const pickTestOutagePct = 2;

  const evalTruth = (q: number) => {
    const evaluated = setups.map((setup) => {
      if (setup.powerModel === "shared_circuit_dual_projectors") {
        const p = setup.perProjectorFailurePct!;
        const sharedOutageBps = 100 * q;
        const bothWhileUpBps = ((100 - q) * p * p) / 100;
        const trueBps = sharedOutageBps + bothWhileUpBps;
        const truePpm = trueBps * 100;
        const singleFailPer1000 = 10 * q + ((100 - q) * p) / 10;
        const decoyPpm = singleFailPer1000 * singleFailPer1000;
        return {
          ...setup,
          outagePct: q,
          sharedOutageBps,
          bothWhileUpBps,
          trueBps,
          truePpm,
          pictureChanceBps: 10_000 - trueBps,
          singleFailPer1000,
          decoyPpm,
          understatementPpm: truePpm - decoyPpm,
        };
      }
      const trueBps = setup.fixedFailureBps!;
      const truePpm = trueBps * 100;
      return {
        ...setup,
        outagePct: q,
        sharedOutageBps: 0,
        bothWhileUpBps: 0,
        trueBps,
        truePpm,
        pictureChanceBps: 10_000 - trueBps,
        singleFailPer1000: null as number | null,
        decoyPpm: truePpm,
        understatementPpm: 0,
      };
    });

    const ordered = [...evaluated].sort((a, b) => a.truePpm - b.truePpm);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.truePpm === best.truePpm);
    const winnerSet = new Set(winners.map((w) => w.label));
    return { evaluated, best, winners, winnerSet };
  };

  const statusFor = (label: string, winnerSet: ReadonlySet<string>): SharedOutageStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (
    q: number,
    includeChangeCheck: boolean,
  ): SharedOutagePictureExpectation[] => {
    const { evaluated, winnerSet } = evalTruth(q);
    return evaluated.map((ev) => ({
      label: ev.label,
      powerModel: ev.powerModel,
      outagePct: ev.outagePct,
      sharedOutageBps: ev.sharedOutageBps,
      bothWhileUpBps: ev.bothWhileUpBps,
      trueBps: ev.trueBps,
      truePpm: ev.truePpm,
      pictureChanceBps: ev.pictureChanceBps,
      singleFailPer1000: ev.singleFailPer1000,
      decoyPpm: ev.decoyPpm,
      understatementPpm: ev.understatementPpm,
      status: statusFor(ev.label, winnerSet),
      ...(includeChangeCheck && ev.powerModel === "shared_circuit_dual_projectors"
        ? { expectSignatureChange: q !== baselineOutagePct }
        : {}),
    }));
  };

  const makeScenario = (params: {
    outagePct: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): SharedOutageScenarioStepExpectation => {
    const { evaluated, best, winners } = evalTruth(params.outagePct);
    const expectedRows: SharedOutageTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      powerModel: ev.powerModel,
      outagePct: ev.outagePct,
      sharedOutageBps: ev.sharedOutageBps,
      bothWhileUpBps: ev.bothWhileUpBps,
      trueBps: ev.trueBps,
      truePpm: ev.truePpm,
      singleFailPer1000: ev.singleFailPer1000,
      decoyPpm: ev.decoyPpm,
      understatementPpm: ev.understatementPpm,
    }));

    return {
      key: `q-${params.outagePct}`,
      outagePct: params.outagePct,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerRiskPpm: best.truePpm,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.outagePct, true) }
        : {}),
    };
  };

  const presetSet = new Set([0, 2, 4, 5, 6, 8, 10]);
  const baselineActiveWalkOutagePcts = [10, 0, 5, 6, 8] as const;
  const walkSet = new Set<number>(baselineActiveWalkOutagePcts);
  const sweepOrder: number[] = [...baselineActiveWalkOutagePcts];
  for (let q = 0; q <= 10; q++) {
    if (!walkSet.has(q)) sweepOrder.push(q);
  }

  const scenarioSteps = sweepOrder.map((outagePct) =>
    makeScenario({
      outagePct,
      viaPreset: presetSet.has(outagePct),
      withDynamicPictures: true,
    }),
  );

  const pickTruth = evalTruth(pickTestOutagePct);

  return {
    gradingKey,
    baselineOutagePct,
    baselineWinnerRiskPpm: 59_500,
    pickTestOutagePct,
    pickTestExpectedWinners: pickTruth.winners.map((w) => w.label),
    pickTestExpectedWinnerRiskPpm: pickTruth.best.truePpm,
    leadChecks: {
      heading:
        /which\s+equal-cost\s+projection\s+setup\s+minimizes\s+the\s+chance\s+of\s+no\s+picture\s+when\s+shared\s+circuit\s+outage\s+is\s+q\s*=\s*(?<![\d.,])10%/i,
      purpose:
        /least\s+likely\s+to\s+leave\s+the\s+lawn\s+with\s+no\s+picture[\s\S]*shared\s+circuit\s+knocking\s+out\s+both\s+projectors\s+together[\s\S]*independent\s+backups[\s\S]*screening\s+organizer/i,
      stakes: [
        /shared\s+circuit[\s\S]*?Setup\s+A(?:\s*\(Dual\s+Shared-Circuit\))?[\s\S]*?(?<![\d.,])10\.90%(?!\d|[.,]\d)[\s\S]*?q\s*=\s*(?<![\d.,])10%/i,
        /squaring\s+unconditional[\s\S]*?\(\s*(?<![\d.,])19(?:\.0)?%\s*\)\s*(?:\^2|²)[\s\S]*?(?<![\d.,])3\.61%(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])7\.29(?!\d|[.,]\d)\s+percentage\s+points[\s\S]*?revers/i,
        /Setup\s+B\s*\(Self-Powered\s+Primary\)[\s\S]*?(?<![\d.,])5\.95%(?!\d|[.,]\d)[\s\S]*?Setup\s+C(?:\s*\(Self-Powered\s+Compact\))?[\s\S]*?(?<![\d.,])8(?:\.00)?%(?!\d|[.,]\d)[\s\S]*?Setup\s+A(?:\s*\(Dual\s+Shared-Circuit\))?[\s\S]*?(?<![\d.,])10\.90%(?!\d|[.,]\d)/i,
      ],
      baselineDistinction:
        /(?:fixed\s+|unchanged\s+|original\s+)*baseline\s+(?:recommendation|pick)[\s\S]*?(?:q\s*=\s*(?<![\d.,])10%[\s\S]*?(?<![\d.,])5\.95%(?!\d|[.,]\d)|(?<![\d.,])5\.95%(?!\d|[.,]\d)[\s\S]*?q\s*=\s*(?<![\d.,])10%)/i,
      bands: [
        /(?:three|3)\s+winner\s+bands[\s\S]*(?<![\d.,])0%?(?:\s*(?:[–-]|to)\s*)10%/i,
        /Setup\s+A(?:\s*\(Dual\s+Shared-Circuit\))?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:q\s*=\s*)?(?<![\d.,])0%?(?:\s*(?:[–-]|to)\s*)4%/i,
        /(?:joint\s+winners\s+)?Setup\s+A(?:\s*\(Dual\s+Shared-Circuit\))?\s*(?:&|and)\s*Setup\s+B(?:\s*\(Self-Powered\s+Primary\))?[^;\n]{0,30}?(?:at|q\s*=)\s*(?<![\d.,])5%[^;\n]{0,40}?(?<![\d.,])5\.95%(?!\d|[.,]\d)/i,
        /Setup\s+B(?:\s*\(Self-Powered\s+Primary\))?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:q\s*=\s*)?(?<![\d.,])6%?(?:\s*(?:[–-]|to)\s*)10%/i,
        /\bno\s+tie\s+breaker\b/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineOutagePct, false),
    pickTestPictures: buildPictureExpectations(pickTestOutagePct, false),
    minPictureLabelPx: 11,
    presetOutagePcts: [0, 2, 4, 5, 6, 8, 10],
    baselineActiveWalkOutagePcts: [...baselineActiveWalkOutagePcts],
    scenarioSteps,
  };
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function deriveSquaredDecoyExpectations(grading: SharedOutageGradingSpec) {
  const reasons: string[] = [];
  const wrongDisplayedRiskQs: number[] = [];
  const wrongTableQs: number[] = [];
  const wrongWinnerIdentityQs: number[] = [];
  const wrongWinnerQs: number[] = [];
  const wrongMarkedWinnerQs: number[] = [];
  const wrongPictureQs: number[] = [];
  const wrongTieQs: number[] = [];
  const decoyPickedStrictLastQs: number[] = [];

  const decoyStatusFor = (label: string, decoyWinners: readonly string[]): SharedOutageStatus => {
    if (!decoyWinners.includes(label)) return "behind";
    return decoyWinners.length > 1 ? "tied" : "winner";
  };

  // Baseline pictures at q = 10%
  const baseDecoyBest = Math.min(...grading.optionPictures.map((p) => p.decoyPpm));
  const baseDecoyWinners = grading.optionPictures
    .filter((p) => p.decoyPpm === baseDecoyBest)
    .map((p) => p.label);
  for (const pic of grading.optionPictures) {
    const decoyStatus = decoyStatusFor(pic.label, baseDecoyWinners);
    if (pic.powerModel === "shared_circuit_dual_projectors") {
      reasons.push(`picture:metrics-mismatch:${pic.label}`);
      reasons.push(`picture:consequence-mismatch:${pic.label}`);
    } else if (decoyStatus !== pic.status) {
      reasons.push(`picture:metrics-mismatch:${pic.label}`);
    }
  }

  for (const step of grading.scenarioSteps) {
    const bestDecoyPpm = Math.min(...step.expectedRows.map((r) => r.decoyPpm));
    const decoyWinners = step.expectedRows.filter((r) => r.decoyPpm === bestDecoyPpm).map((r) => r.label);

    const displayedMismatch = step.expectedRows.some((r) => r.decoyPpm !== r.truePpm);
    if (displayedMismatch) {
      wrongDisplayedRiskQs.push(step.outagePct);
    }

    // Setup A's breakdown cell on the squared decoy uses (p_single)^2 rather than conditioned shared + both.
    wrongTableQs.push(step.outagePct);
    reasons.push(`scenario-table-risk-mismatch:${step.key}`);

    const winnerIdentityMismatch = !sameStringSet(decoyWinners, step.expectedWinners);
    if (winnerIdentityMismatch) {
      wrongWinnerIdentityQs.push(step.outagePct);
      wrongMarkedWinnerQs.push(step.outagePct);
    }

    const winnerOrRiskMismatch = winnerIdentityMismatch || bestDecoyPpm !== step.expectedWinnerRiskPpm;
    if (winnerOrRiskMismatch) {
      if (step.expectedWinners.length > 1) {
        wrongTieQs.push(step.outagePct);
        reasons.push(`scenario-tie-mismatch:${step.key}`);
      } else {
        wrongWinnerQs.push(step.outagePct);
        reasons.push(`scenario-winner-mismatch:${step.key}`);
      }
    }

    const [rowA, rowB, rowC] = step.expectedRows;
    if (
      step.outagePct >= 8 &&
      rowA &&
      rowB &&
      rowC &&
      rowA.decoyPpm < rowB.decoyPpm &&
      rowA.decoyPpm < rowC.decoyPpm
    ) {
      decoyPickedStrictLastQs.push(step.outagePct);
    }

    if (step.checkDynamicPictures) {
      let stepPicFailed = false;
      for (const dyn of step.checkDynamicPictures) {
        const decoyStatus = decoyStatusFor(dyn.label, decoyWinners);
        const failPic = dyn.powerModel === "shared_circuit_dual_projectors" || decoyStatus !== dyn.status;
        if (failPic) {
          stepPicFailed = true;
          reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
        }
      }
      if (stepPicFailed) {
        wrongPictureQs.push(step.outagePct);
      }
    }
  }

  // Inspect at q = 2%: Setup A picture fails, B and C stay behind best and pass.
  const pickDecoyBest = Math.min(...grading.pickTestPictures.map((p) => p.decoyPpm));
  const pickDecoyWinners = grading.pickTestPictures
    .filter((p) => p.decoyPpm === pickDecoyBest)
    .map((p) => p.label);
  for (const pic of grading.pickTestPictures) {
    const decoyStatus = decoyStatusFor(pic.label, pickDecoyWinners);
    if (pic.powerModel === "shared_circuit_dual_projectors" || decoyStatus !== pic.status) {
      reasons.push(`inspect:picture-unreadable:${pic.label}`);
    }
  }

  // After each Undo at q = 2%: active recommendation still displays Setup A's squared risk (1.3924%) instead of 2.98%.
  if (
    !sameStringSet(pickDecoyWinners, grading.pickTestExpectedWinners) ||
    pickDecoyBest !== grading.pickTestExpectedWinnerRiskPpm
  ) {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
    const orderedPickLabels = optionLabels.length > 1 ? [...optionLabels.slice(1), optionLabels[0]!] : optionLabels;
    for (const label of orderedPickLabels) {
      reasons.push(`undo-active-winner-mismatch:${label}`);
    }
  }

  const sortAsc = (arr: number[]) => arr.sort((a, b) => a - b);
  return {
    reasons,
    wrongDisplayedRiskQs: sortAsc(wrongDisplayedRiskQs),
    wrongTableQs: sortAsc(wrongTableQs),
    wrongWinnerIdentityQs: sortAsc(wrongWinnerIdentityQs),
    wrongWinnerQs: sortAsc(wrongWinnerQs),
    wrongMarkedWinnerQs: sortAsc(wrongMarkedWinnerQs),
    wrongPictureQs: sortAsc(wrongPictureQs),
    wrongTieQs: sortAsc(wrongTieQs),
    decoyPickedStrictLastQs: sortAsc(decoyPickedStrictLastQs),
  };
}

function formatVariantSummary(name: string, report: SharedOutageGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  const sortNums = (arr: readonly number[]) => [...arr].sort((a, b) => a - b).join(",");
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk},cons=${report.pictures.consequencesOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptOutageCount},pics=${report.scenarios.sweptPictureOutageCount},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},end=${report.scenarios.endpointsOk},tie5=${report.scenarios.tieAt5Ok},flip78=${report.scenarios.secondaryFlip7To8Ok},wrongRisk=[${sortNums(report.scenarios.wrongDisplayedRiskQs)}],wrongWinId=[${sortNums(report.scenarios.wrongWinnerIdentityQs)}],wrongWin=[${sortNums(report.scenarios.wrongWinnerQs)}],wrongMark=[${sortNums(report.scenarios.wrongMarkedWinnerQs)}],wrongTie=[${sortNums(report.scenarios.wrongTieQs)}],strictLast=[${sortNums(report.scenarios.decoyPickedStrictLastQs)}],dyn=${report.scenarios.dynamicPicturesOk}) | inspect2=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepQ=${report.digits.outagePreservedOk}) | choices=${report.choices.passed}(undoQ=${report.choices.outagePreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
}

type FirstTapVariant = "working" | "active-line-below-fold";

interface FirstTapReport {
  initialInputValue: string;
  initialActiveLine: string;
  initialQ5Active: boolean;
  initialQ10Active: boolean;
  initialScrollX: number;
  initialScrollY: number;
  effect: FirstActivationEffectResult;
  consequenceMatchCount: number;
  inputValueAfter: string;
  baselineLineAfter: string;
  activeLineAfter: string;
  q5ActiveAfter: boolean;
  q10ActiveAfter: boolean;
  recordedStatusCount: number;
  scrollXAfter: number;
  scrollYAfter: number;
  trustedPointerTypes: string[];
}

const INITIAL_Q10_WINNER_LINE =
  "Active recommendation (q = 10%): Setup B (Self-Powered Primary) wins at 5.95% (5.95% fixed self-powered).";
const EXPECTED_Q5_TIE_WINNER_LINE =
  "Active recommendation (q = 5%): Joint winners Setup A (Dual Shared-Circuit) and Setup B (Self-Powered Primary) tie at 5.95% (no tie breaker).";
const ACTIVE_WINNER_LINE_MARKER = '<p id="active-winner-line" role="status" aria-live="polite"></p>';

function buildBelowFoldActiveLineCopy(workingHtml: string): string {
  if (!workingHtml.includes(ACTIVE_WINNER_LINE_MARKER)) {
    throw new Error("Expected active recommendation line in working shared-outage applet HTML");
  }
  return workingHtml.replace(
    ACTIVE_WINNER_LINE_MARKER,
    `<div style="height:1100px;flex:none" aria-hidden="true"></div>\n      ${ACTIVE_WINNER_LINE_MARKER}`,
  );
}

async function gradeFirstPresetTap(page: Page, useTouch: boolean): Promise<FirstTapReport> {
  await page.evaluate(() => {
    const types: string[] = [];
    document.addEventListener(
      "pointerdown",
      (ev) => {
        if (ev.isTrusted) types.push(ev.pointerType);
      },
      true,
    );
    (window as unknown as Record<string, string[]>).__trustedPointerTypes = types;
  });

  const region = page.getByRole("region", {
    name: /shared\s+circuit\s+outage\s+q\s+and\s+projection\s+setup\s+comparison/i,
  });
  const outageInput = region.getByRole("spinbutton", {
    name: /shared\s+circuit\s+outage\s+probability\s*\(q%\)/i,
  });
  const q5Button = region.getByRole("button", { name: "q = 5%", exact: true });
  const q10Button = region.getByRole("button", { name: "q = 10%", exact: true });

  const initialInputValue = await outageInput.inputValue();
  const initialActiveLine = normalizeSpace(await page.locator("#active-winner-line").innerText());
  const initialQ5Active = await q5Button.evaluate((el) => el.classList.contains("is-active"));
  const initialQ10Active = await q10Button.evaluate((el) => el.classList.contains("is-active"));
  const initialScroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));

  const effect = await checkFirstActivationVisibleEffect({
    control: q5Button,
    expectedConsequence: EXPECTED_Q5_TIE_WINNER_LINE,
    useTouch,
  });

  const scrollAfter = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));

  return {
    initialInputValue,
    initialActiveLine,
    initialQ5Active,
    initialQ10Active,
    initialScrollX: initialScroll.x,
    initialScrollY: initialScroll.y,
    effect,
    consequenceMatchCount: await page.getByText(EXPECTED_Q5_TIE_WINNER_LINE).count(),
    inputValueAfter: await outageInput.inputValue(),
    baselineLineAfter: normalizeSpace(await page.locator("#baseline-line").innerText()),
    activeLineAfter: normalizeSpace(await page.locator("#active-winner-line").innerText()),
    q5ActiveAfter: await q5Button.evaluate((el) => el.classList.contains("is-active")),
    q10ActiveAfter: await q10Button.evaluate((el) => el.classList.contains("is-active")),
    recordedStatusCount: await page.getByRole("status").filter({ hasText: /\bRecorded:\s*"[^"]+"/ }).count(),
    scrollXAfter: scrollAfter.x,
    scrollYAfter: scrollAfter.y,
    trustedPointerTypes: await page.evaluate(
      () => [...((window as unknown as Record<string, string[] | undefined>).__trustedPointerTypes ?? [])],
    ),
  };
}

describe("invented-shared-outage whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working shared-outage applet across all 11 settings and rejects matched squared-unconditional, isolated wrong-page decoys, and a wrong Setup B confirmation for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-shared-outage")
        .decision as unknown as SharedOutageAuthorDecision;
      const grading = buildSharedOutageGradingSpec(loadDecisionGrading("invented-shared-outage"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildSharedOutageAppletHtml(authorDecision, "working"),
        "squared-decoy": buildSharedOutageAppletHtml(authorDecision, "squared-decoy"),
        "tie-row-unstyled-decoy": buildSharedOutageAppletHtml(authorDecision, "tie-row-unstyled-decoy"),
        "wrong-winner-row-decoy": buildSharedOutageAppletHtml(authorDecision, "wrong-winner-row-decoy"),
        "wrong-table-risk-decoy": buildSharedOutageAppletHtml(authorDecision, "wrong-table-risk-decoy"),
        "wrong-setup-b-pick": buildSharedOutageAppletHtml(authorDecision, "wrong-setup-b-pick"),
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

      const derivedDecoy = deriveSquaredDecoyExpectations(grading);
      expect(derivedDecoy.wrongDisplayedRiskQs).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(derivedDecoy.wrongTableQs).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(derivedDecoy.wrongWinnerIdentityQs).toEqual([5, 6, 7, 8, 9, 10]);
      expect(derivedDecoy.wrongWinnerQs).toEqual([1, 2, 3, 4, 6, 7, 8, 9, 10]);
      expect(derivedDecoy.wrongMarkedWinnerQs).toEqual([5, 6, 7, 8, 9, 10]);
      expect(derivedDecoy.wrongTieQs).toEqual([5]);
      expect(derivedDecoy.decoyPickedStrictLastQs).toEqual([8, 9, 10]);

      const expectedUnstyledTieReasons = ["scenario-tie-row-not-distinct:q-5"];
      const expectedUnstyledTieAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "q-5");
      const expectedWrongWinnerRowReasons = ["scenario-winner-mismatch:q-6"];
      const expectedWrongWinnerRowAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "q-6");
      const expectedWrongTableRiskReasons = ["scenario-table-risk-mismatch:q-7"];
      const expectedWrongTableRiskAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "q-7");
      const expectedWrongSetupBPickReasons = ["confirmation-mismatch:Setup B (Self-Powered Primary)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "squared-decoy",
          "tie-row-unstyled-decoy",
          "wrong-winner-row-decoy",
          "wrong-table-risk-decoy",
          "wrong-setup-b-pick",
        ];
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          ...cases.map((variant) => `${base}/${variant}`),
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
          grade: async (page) => {
            const report = await gradeSharedOutageApplet(page, grading);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "shared-outage-applet-grader")) {
          const workingRun = results.find((entry) => entry.item === "working")?.report;
          const decoy = results.find((entry) => entry.item === "squared-decoy")?.report.report;

          console.log(
            [
              `[shared-outage-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          expect(workingRun).toBeDefined();
          const working = workingRun?.report;
          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          if (!workingRun || !working || !decoy) continue;

          // Unrelated live role="status" remains present and visible without being treated as an answer confirmation.
          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.pictures.minLabelPx).not.toBeNull();
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(11);
          expect(working.pictures.geometryOk).toBe(true);
          expect(working.pictures.metricsOk).toBe(true);
          expect(working.pictures.consequencesOk).toBe(true);
          expect(working.pictures.passed).toBe(true);
          expect(working.scenarios.steps).toHaveLength(11);
          expect(working.scenarios.sweptOutageCount).toBe(11);
          expect(working.scenarios.sweptPictureOutageCount).toBe(11);
          expect(
            working.scenarios.steps.every(
              (step) =>
                step.tableRisksOk &&
                step.displayedRisksOk &&
                step.winnerIdentityOk &&
                step.markedWinnerOk &&
                step.dynamicPicturesOk &&
                step.winnerOk &&
                step.tieOk &&
                step.ok,
            ),
          ).toBe(true);
          expect(working.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(working.scenarios.baselineActiveWalkOk).toBe(true);
          expect(working.scenarios.endpointsOk).toBe(true);
          expect(working.scenarios.tieAt5Ok).toBe(true);
          expect(working.scenarios.secondaryFlip7To8Ok).toBe(true);
          expect(working.scenarios.wrongDisplayedRiskQs).toEqual([]);
          expect(working.scenarios.wrongTableQs).toEqual([]);
          expect(working.scenarios.wrongWinnerIdentityQs).toEqual([]);
          expect(working.scenarios.wrongWinnerQs).toEqual([]);
          expect(working.scenarios.wrongMarkedWinnerQs).toEqual([]);
          expect(working.scenarios.wrongPictureQs).toEqual([]);
          expect(working.scenarios.wrongTieQs).toEqual([]);
          expect(working.scenarios.decoyPickedStrictLastQs).toEqual([]);
          expect(working.scenarios.dynamicPicturesOk).toBe(true);
          expect(working.scenarios.passed).toBe(true);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(3);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.outagePreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          const sortAsc = (arr: readonly number[]) => [...arr].sort((a, b) => a - b);
          const decoyStepAt0 = decoy.scenarios.steps.find((step) => step.outagePct === 0);
          const decoyStepAt5 = decoy.scenarios.steps.find((step) => step.outagePct === 5);
          const decoyStepAt10 = decoy.scenarios.steps.find((step) => step.outagePct === 10);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.pictures.consequencesOk).toBe(false);
          expect(decoy.scenarios.steps).toHaveLength(11);
          expect(decoy.scenarios.sweptOutageCount).toBe(11);
          expect(decoy.scenarios.sweptPictureOutageCount).toBe(11);
          expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(decoy.scenarios.endpointsOk).toBe(false);
          expect(decoy.scenarios.tieAt5Ok).toBe(false);
          expect(decoy.scenarios.secondaryFlip7To8Ok).toBe(false);
          expect(decoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(decoyStepAt0?.displayedRisksOk).toBe(true);
          expect(decoyStepAt0?.winnerIdentityOk).toBe(true);
          expect(decoyStepAt0?.winnerOk).toBe(true);
          expect(decoyStepAt5?.tieOk).toBe(false);
          expect(decoyStepAt5?.winnerIdentityOk).toBe(false);
          expect(decoyStepAt10?.displayedRisksOk).toBe(false);
          expect(decoyStepAt10?.winnerIdentityOk).toBe(false);
          expect(sortAsc(decoy.scenarios.wrongDisplayedRiskQs)).toEqual(derivedDecoy.wrongDisplayedRiskQs);
          expect(sortAsc(decoy.scenarios.wrongTableQs)).toEqual(derivedDecoy.wrongTableQs);
          expect(sortAsc(decoy.scenarios.wrongWinnerIdentityQs)).toEqual(derivedDecoy.wrongWinnerIdentityQs);
          expect(sortAsc(decoy.scenarios.wrongWinnerQs)).toEqual(derivedDecoy.wrongWinnerQs);
          expect(sortAsc(decoy.scenarios.wrongMarkedWinnerQs)).toEqual(derivedDecoy.wrongMarkedWinnerQs);
          expect(sortAsc(decoy.scenarios.wrongPictureQs)).toEqual(derivedDecoy.wrongPictureQs);
          expect(sortAsc(decoy.scenarios.wrongTieQs)).toEqual(derivedDecoy.wrongTieQs);
          expect(sortAsc(decoy.scenarios.decoyPickedStrictLastQs)).toEqual(derivedDecoy.decoyPickedStrictLastQs);
          expect(decoy.inspect.inspectedCount).toBe(3);
          expect(decoy.inspect.noRecordOk).toBe(true);
          expect(decoy.inspect.outagePreservedOk).toBe(true);
          expect(decoy.inspect.picturesReadableOk).toBe(false);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(3);
          expect(
            decoy.choices.steps.every(
              (step) => step.eventMatched && step.confirmationMatched && !step.undoOk && !step.ok,
            ),
          ).toBe(true);
          expect(decoy.choices.passed).toBe(false);
          expect(decoy.choices.outagePreservedAfterUndoOk).toBe(true);
          expect(decoy.choices.activeRecommendationAfterUndoOk).toBe(false);
          expect(decoy.reasons).toEqual(derivedDecoy.reasons);

          const tieRowUnstyled = results.find((entry) => entry.item === "tie-row-unstyled-decoy")?.report.report;
          const wrongWinnerRow = results.find((entry) => entry.item === "wrong-winner-row-decoy")?.report.report;
          const wrongTableRisk = results.find((entry) => entry.item === "wrong-table-risk-decoy")?.report.report;
          const wrongSetupBPick = results.find((entry) => entry.item === "wrong-setup-b-pick")?.report.report;
          expect(tieRowUnstyled).toBeDefined();
          expect(wrongWinnerRow).toBeDefined();
          expect(wrongTableRisk).toBeDefined();
          expect(wrongSetupBPick).toBeDefined();
          if (!tieRowUnstyled || !wrongWinnerRow || !wrongTableRisk || !wrongSetupBPick) continue;

          expect(tieRowUnstyled.passed).toBe(false);
          expect(tieRowUnstyled.hasHorizontalOverflow).toBe(false);
          expect(tieRowUnstyled.lead.passed).toBe(true);
          expect(tieRowUnstyled.pictures.passed).toBe(true);
          expect(tieRowUnstyled.scenarios.controlsReady).toBe(true);
          expect(tieRowUnstyled.scenarios.steps).toHaveLength(11);
          expect(tieRowUnstyled.scenarios.sweptOutageCount).toBe(11);
          expect(tieRowUnstyled.scenarios.sweptPictureOutageCount).toBe(11);
          expect(tieRowUnstyled.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(tieRowUnstyled.scenarios.baselineActiveWalkOk).toBe(false);
          expect(tieRowUnstyled.scenarios.endpointsOk).toBe(true);
          expect(tieRowUnstyled.scenarios.tieAt5Ok).toBe(false);
          expect(tieRowUnstyled.scenarios.secondaryFlip7To8Ok).toBe(true);
          expect(tieRowUnstyled.scenarios.dynamicPicturesOk).toBe(true);
          expect(tieRowUnstyled.scenarios.passed).toBe(false);
          expect(tieRowUnstyled.scenarios.wrongDisplayedRiskQs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongTableQs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongWinnerIdentityQs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongWinnerQs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongMarkedWinnerQs).toEqual([5]);
          expect(tieRowUnstyled.scenarios.wrongPictureQs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongTieQs).toEqual([5]);
          expect(tieRowUnstyled.scenarios.decoyPickedStrictLastQs).toEqual([]);
          expect(tieRowUnstyled.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedUnstyledTieAgreedKeys,
          );
          expect(tieRowUnstyled.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)).toEqual(["q-5"]);
          expect(
            tieRowUnstyled.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.tableRisksOk &&
                step.displayedRisksOk &&
                step.winnerIdentityOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(tieRowUnstyled.inspect.passed).toBe(true);
          expect(tieRowUnstyled.digits.passed).toBe(true);
          expect(tieRowUnstyled.choices.steps).toHaveLength(3);
          expect(tieRowUnstyled.choices.steps.every((step) => step.ok)).toBe(true);
          expect(tieRowUnstyled.choices.passed).toBe(true);
          expect(tieRowUnstyled.reasons).toEqual(expectedUnstyledTieReasons);

          expect(wrongWinnerRow.passed).toBe(false);
          expect(wrongWinnerRow.hasHorizontalOverflow).toBe(false);
          expect(wrongWinnerRow.lead.passed).toBe(true);
          expect(wrongWinnerRow.pictures.passed).toBe(true);
          expect(wrongWinnerRow.scenarios.controlsReady).toBe(true);
          expect(wrongWinnerRow.scenarios.steps).toHaveLength(11);
          expect(wrongWinnerRow.scenarios.sweptOutageCount).toBe(11);
          expect(wrongWinnerRow.scenarios.sweptPictureOutageCount).toBe(11);
          expect(wrongWinnerRow.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(wrongWinnerRow.scenarios.baselineActiveWalkOk).toBe(false);
          expect(wrongWinnerRow.scenarios.endpointsOk).toBe(true);
          expect(wrongWinnerRow.scenarios.tieAt5Ok).toBe(false);
          expect(wrongWinnerRow.scenarios.secondaryFlip7To8Ok).toBe(true);
          expect(wrongWinnerRow.scenarios.dynamicPicturesOk).toBe(true);
          expect(wrongWinnerRow.scenarios.passed).toBe(false);
          expect(wrongWinnerRow.scenarios.wrongDisplayedRiskQs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongTableQs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongWinnerIdentityQs).toEqual([6]);
          expect(wrongWinnerRow.scenarios.wrongWinnerQs).toEqual([6]);
          expect(wrongWinnerRow.scenarios.wrongMarkedWinnerQs).toEqual([6]);
          expect(wrongWinnerRow.scenarios.wrongPictureQs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongTieQs).toEqual([]);
          expect(wrongWinnerRow.scenarios.decoyPickedStrictLastQs).toEqual([]);
          expect(wrongWinnerRow.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedWrongWinnerRowAgreedKeys,
          );
          expect(wrongWinnerRow.scenarios.steps.filter((step) => !step.winnerOk).map((step) => step.key)).toEqual([
            "q-6",
          ]);
          expect(
            wrongWinnerRow.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.tableRisksOk &&
                step.displayedRisksOk &&
                step.tieOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(wrongWinnerRow.inspect.passed).toBe(true);
          expect(wrongWinnerRow.digits.passed).toBe(true);
          expect(wrongWinnerRow.choices.steps).toHaveLength(3);
          expect(wrongWinnerRow.choices.steps.every((step) => step.ok)).toBe(true);
          expect(wrongWinnerRow.choices.passed).toBe(true);
          expect(wrongWinnerRow.reasons).toEqual(expectedWrongWinnerRowReasons);

          expect(wrongTableRisk.passed).toBe(false);
          expect(wrongTableRisk.hasHorizontalOverflow).toBe(false);
          expect(wrongTableRisk.lead.passed).toBe(true);
          expect(wrongTableRisk.pictures.passed).toBe(true);
          expect(wrongTableRisk.scenarios.controlsReady).toBe(true);
          expect(wrongTableRisk.scenarios.steps).toHaveLength(11);
          expect(wrongTableRisk.scenarios.sweptOutageCount).toBe(11);
          expect(wrongTableRisk.scenarios.sweptPictureOutageCount).toBe(11);
          expect(wrongTableRisk.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(wrongTableRisk.scenarios.baselineActiveWalkOk).toBe(true);
          expect(wrongTableRisk.scenarios.endpointsOk).toBe(true);
          expect(wrongTableRisk.scenarios.tieAt5Ok).toBe(true);
          expect(wrongTableRisk.scenarios.secondaryFlip7To8Ok).toBe(false);
          expect(wrongTableRisk.scenarios.dynamicPicturesOk).toBe(true);
          expect(wrongTableRisk.scenarios.passed).toBe(false);
          expect(wrongTableRisk.scenarios.wrongDisplayedRiskQs).toEqual([7]);
          expect(wrongTableRisk.scenarios.wrongTableQs).toEqual([7]);
          expect(wrongTableRisk.scenarios.wrongWinnerIdentityQs).toEqual([]);
          expect(wrongTableRisk.scenarios.wrongWinnerQs).toEqual([]);
          expect(wrongTableRisk.scenarios.wrongMarkedWinnerQs).toEqual([]);
          expect(wrongTableRisk.scenarios.wrongPictureQs).toEqual([]);
          expect(wrongTableRisk.scenarios.wrongTieQs).toEqual([]);
          expect(wrongTableRisk.scenarios.decoyPickedStrictLastQs).toEqual([]);
          expect(wrongTableRisk.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedWrongTableRiskAgreedKeys,
          );
          expect(wrongTableRisk.scenarios.steps.filter((step) => !step.tableRisksOk).map((step) => step.key)).toEqual([
            "q-7",
          ]);
          expect(
            wrongTableRisk.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.winnerIdentityOk &&
                step.winnerOk &&
                step.markedWinnerOk &&
                step.tieOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(wrongTableRisk.inspect.passed).toBe(true);
          expect(wrongTableRisk.digits.passed).toBe(true);
          expect(wrongTableRisk.choices.steps).toHaveLength(3);
          expect(wrongTableRisk.choices.steps.every((step) => step.ok)).toBe(true);
          expect(wrongTableRisk.choices.passed).toBe(true);
          expect(wrongTableRisk.reasons).toEqual(expectedWrongTableRiskReasons);

          expect(wrongSetupBPick.passed).toBe(false);
          expect(wrongSetupBPick.hasHorizontalOverflow).toBe(false);
          expect(wrongSetupBPick.lead.passed).toBe(true);
          expect(wrongSetupBPick.pictures.passed).toBe(true);
          expect(wrongSetupBPick.scenarios.passed).toBe(true);
          expect(wrongSetupBPick.inspect.passed).toBe(true);
          expect(wrongSetupBPick.digits.passed).toBe(true);
          expect(wrongSetupBPick.choices.passed).toBe(false);
          expect(wrongSetupBPick.choices.outagePreservedAfterUndoOk).toBe(true);
          expect(wrongSetupBPick.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(wrongSetupBPick.choices.steps).toHaveLength(3);
          expect(wrongSetupBPick.choices.steps[0]?.eventMatched).toBe(true);
          expect(wrongSetupBPick.choices.steps[0]?.confirmationMatched).toBe(false);
          expect(wrongSetupBPick.choices.steps[0]?.undoOk).toBe(true);
          expect(wrongSetupBPick.choices.steps[0]?.ok).toBe(false);
          expect(wrongSetupBPick.choices.steps[1]?.ok).toBe(true);
          expect(wrongSetupBPick.choices.steps[2]?.ok).toBe(true);
          expect(wrongSetupBPick.reasons).toEqual(expectedWrongSetupBPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  test(
    "shows the joint-winner active recommendation on screen after one 5% preset tap without scrolling and rejects a below-fold active line at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-shared-outage")
        .decision as unknown as SharedOutageAuthorDecision;
      const grading = buildSharedOutageGradingSpec(loadDecisionGrading("invented-shared-outage"));
      const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
      const q5Step = grading.scenarioSteps.find((step) => step.outagePct === 5);
      expect(q5Step).toBeDefined();
      if (!q5Step) return;

      const cases: readonly FirstTapVariant[] = ["working", "active-line-below-fold"];
      const workingHtml = buildSharedOutageAppletHtml(authorDecision, "working");
      const htmlByVariant: Record<FirstTapVariant, string> = {
        working: workingHtml,
        "active-line-below-fold": buildBelowFoldActiveLineCopy(workingHtml),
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
            return new Response(htmlByVariant[variant as FirstTapVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          ...cases.map((variant) => `${base}/${variant}`),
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
          grade: async (page) => {
            const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
            return gradeFirstPresetTap(page, useTouch);
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "shared-outage-first-tap")) {
          console.log(
            [
              `[shared-outage-first-tap] ${viewport.label}`,
              ...results.map(({ item, report }) => {
                const rect = report.effect.consequenceRect;
                const box = rect ? `top=${rect.top},bottom=${rect.bottom}` : "rect=none";
                return `  ${item}: ${report.effect.passed ? "PASS" : "FAIL"} | reason=${report.effect.reason ?? "none"} | ${box} | scroll=${report.scrollXAfter},${report.scrollYAfter} | pointers=${report.trustedPointerTypes.join(",")}`;
              }),
            ].join("\n"),
          );

          const reportFor = (variant: FirstTapVariant): FirstTapReport => {
            const match = results.find((entry) => entry.item === variant);
            if (!match) throw new Error(`Missing first-tap report for ${variant}`);
            return match.report;
          };

          const expectedPointers = viewport.hasTouch ? ["touch"] : ["mouse"];
          const working = reportFor("working");
          const belowFold = reportFor("active-line-below-fold");

          expect(working.initialInputValue).toBe("10");
          expect(working.initialActiveLine).toBe(INITIAL_Q10_WINNER_LINE);
          expect(working.initialQ5Active).toBe(false);
          expect(working.initialQ10Active).toBe(true);
          expect(working.initialScrollX).toBe(0);
          expect(working.initialScrollY).toBe(0);
          expect(working.effect.passed).toBe(true);
          expect(working.effect.reason).toBeNull();
          expect(working.effect.consequenceRect).not.toBeNull();
          if (working.effect.consequenceRect) {
            expect(working.effect.consequenceRect.width).toBeGreaterThan(0);
            expect(working.effect.consequenceRect.height).toBeGreaterThan(0);
            expect(working.effect.consequenceRect.left).toBeGreaterThanOrEqual(-1);
            expect(working.effect.consequenceRect.right).toBeLessThanOrEqual(viewport.width + 1);
            expect(working.effect.consequenceRect.top).toBeGreaterThanOrEqual(-1);
            expect(working.effect.consequenceRect.bottom).toBeLessThanOrEqual(viewport.height + 1);
          }
          expect(working.consequenceMatchCount).toBe(1);
          expect(working.inputValueAfter).toBe("5");
          expect(working.activeLineAfter).toBe(EXPECTED_Q5_TIE_WINNER_LINE);
          expect(
            winnerLineMatches(
              working.activeLineAfter,
              5,
              optionLabels,
              q5Step.expectedWinners,
              q5Step.expectedWinnerRiskPpm,
            ),
          ).toBe(true);
          expect(
            baselineLineMatches(
              working.baselineLineAfter,
              grading.baselineOutagePct,
              grading.gradingKey.truth.recommended,
              grading.baselineWinnerRiskPpm,
            ),
          ).toBe(true);
          expect(working.q5ActiveAfter).toBe(true);
          expect(working.q10ActiveAfter).toBe(false);
          expect(working.recordedStatusCount).toBe(0);
          expect(working.scrollXAfter).toBe(0);
          expect(working.scrollYAfter).toBe(0);
          expect(working.trustedPointerTypes).toEqual(expectedPointers);

          expect(belowFold.initialInputValue).toBe("10");
          expect(belowFold.initialActiveLine).toBe(INITIAL_Q10_WINNER_LINE);
          expect(belowFold.initialQ5Active).toBe(false);
          expect(belowFold.initialQ10Active).toBe(true);
          expect(belowFold.initialScrollX).toBe(0);
          expect(belowFold.initialScrollY).toBe(0);
          expect(belowFold.effect.passed).toBe(false);
          expect(belowFold.effect.reason).toBe("consequence-out-of-view");
          expect(belowFold.effect.consequenceRect).not.toBeNull();
          expect(belowFold.effect.consequenceRect?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
          expect(belowFold.consequenceMatchCount).toBe(1);
          expect(belowFold.inputValueAfter).toBe("5");
          expect(belowFold.activeLineAfter).toBe(EXPECTED_Q5_TIE_WINNER_LINE);
          expect(
            winnerLineMatches(
              belowFold.activeLineAfter,
              5,
              optionLabels,
              q5Step.expectedWinners,
              q5Step.expectedWinnerRiskPpm,
            ),
          ).toBe(true);
          expect(belowFold.q5ActiveAfter).toBe(true);
          expect(belowFold.q10ActiveAfter).toBe(false);
          expect(belowFold.recordedStatusCount).toBe(0);
          expect(belowFold.scrollXAfter).toBe(0);
          expect(belowFold.scrollYAfter).toBe(0);
          expect(belowFold.trustedPointerTypes).toEqual(expectedPointers);
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});

describe("shared-outage authored phrasing and non-wording checks", () => {
  const authorDecision = loadDecisionInput("invented-shared-outage").decision as unknown as SharedOutageAuthorDecision;
  const grading = buildSharedOutageGradingSpec(loadDecisionGrading("invented-shared-outage"));
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const q5Step = grading.scenarioSteps.find((step) => step.outagePct === 5)!;
  const q6Step = grading.scenarioSteps.find((step) => step.outagePct === 6)!;
  const q7Step = grading.scenarioSteps.find((step) => step.outagePct === 7)!;
  const q10Step = grading.scenarioSteps.find((step) => step.outagePct === 10)!;

  test("accepts authored decision.json card table and documented alternatives, and rejects non-wording risk errors", () => {
    const tableBlock = authorDecision.card.blocks.find((b) => b.kind === "table");
    expect(tableBlock?.kind).toBe("table");
    if (!tableBlock || tableBlock.kind !== "table") return;

    const authoredRows = tableBlock.rows.map((row) => [...row]);
    expect(verifySharedOutageTableRisks(authoredRows, q10Step.expectedRows)).toBe(true);

    // Documented alternative: Setup C formatted as 8% instead of 8.00%.
    const compactShortPctRows = authoredRows.map((row, idx) =>
      idx === 2 ? [row[0]!, row[1]!, "8%", "8% fixed self-powered", "8%"] : row,
    );
    expect(verifySharedOutageTableRisks(compactShortPctRows, q10Step.expectedRows)).toBe(true);

    // Documented alternative at q = 5%: decoy accepts both exact 2.1025% and rounded 2.10%.
    const q5ExactDecoyRows = [
      ["Setup A (Dual Shared-Circuit)", "Shared circuit", "2.1025% ((14.5%)^2)", "5.00% shared + 0.95% both", "5.95%"],
      ["Setup B (Self-Powered Primary)", "Self-powered", "5.95%", "5.95% fixed", "5.95%"],
      ["Setup C (Self-Powered Compact)", "Self-powered", "8.00%", "8.00% fixed", "8.00%"],
    ];
    const q5RoundedDecoyRows = [
      ["Setup A (Dual Shared-Circuit)", "Shared circuit", "2.10% ((14.5%)^2)", "5% shared + 0.95% both", "5.95%"],
      ["Setup B (Self-Powered Primary)", "Self-powered", "5.95%", "5.95% fixed", "5.95%"],
      ["Setup C (Self-Powered Compact)", "Self-powered", "8%", "8% fixed", "8%"],
    ];
    expect(verifySharedOutageTableRisks(q5ExactDecoyRows, q5Step.expectedRows)).toBe(true);
    expect(verifySharedOutageTableRisks(q5RoundedDecoyRows, q5Step.expectedRows)).toBe(true);

    // Non-wording failures with identical surrounding copy.
    const wrongTotalSameWording = authoredRows.map((row, idx) => (idx === 0 ? [...row.slice(0, 4), "3.61%"] : row));
    expect(verifySharedOutageTableRisks(wrongTotalSameWording, q10Step.expectedRows)).toBe(false);

    const wrongBreakdownSameWording = authoredRows.map((row, idx) =>
      idx === 0 ? [row[0]!, row[1]!, row[2]!, "10.00% shared + 0.89% both projectors", row[4]!] : row,
    );
    expect(verifySharedOutageTableRisks(wrongBreakdownSameWording, q10Step.expectedRows)).toBe(false);

    const wrongDecoySameWording = authoredRows.map((row, idx) =>
      idx === 0 ? [row[0]!, row[1]!, "3.61% ((18.0%)^2, decoy winner)", row[3]!, row[4]!] : row,
    );
    expect(verifySharedOutageTableRisks(wrongDecoySameWording, q10Step.expectedRows)).toBe(false);

    // Exact arithmetic before rounding at q = 7%: Setup A must be 7.93%, not rounded 8%.
    const q7RoundedRows = [
      ["Setup A (Dual Shared-Circuit)", "Shared circuit", "2.66%", "7.00% shared + 0.93% both", "8%"],
      ["Setup B (Self-Powered Primary)", "Self-powered", "5.95%", "5.95% fixed", "5.95%"],
      ["Setup C (Self-Powered Compact)", "Self-powered", "8.00%", "8.00% fixed", "8.00%"],
    ];
    expect(verifySharedOutageTableRisks(q7RoundedRows, q7Step.expectedRows)).toBe(false);
  });

  test("accepts unmodified authored decision.json lead and documented baseline/active alternatives", () => {
    const unmodifiedFirstScreen = authorDecision.exploration.first_screen ?? "";
    const unmodifiedPurpose = `"${authorDecision.what_it_is_for.quote}" — ${authorDecision.what_it_is_for.who_and_when}`;

    expect(grading.leadChecks.heading.test(authorDecision.card.title)).toBe(true);
    expect(grading.leadChecks.purpose.test(unmodifiedPurpose)).toBe(true);
    expect(recommendationStatementPattern(grading.gradingKey.truth.recommended).test(unmodifiedFirstScreen)).toBe(true);
    for (const pat of grading.leadChecks.stakes) {
      expect(pat.test(unmodifiedFirstScreen)).toBe(true);
    }
    expect(grading.leadChecks.baselineDistinction.test(unmodifiedFirstScreen)).toBe(true);
    for (const pat of grading.leadChecks.bands) {
      expect(pat.test(unmodifiedFirstScreen)).toBe(true);
    }

    expect(
      baselineLineMatches(
        "Fixed baseline pick: Setup B (Self-Powered Primary) at 5.95% for q = 10%.",
        grading.baselineOutagePct,
        grading.gradingKey.truth.recommended,
        grading.baselineWinnerRiskPpm,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted active pick for q = 10%: Setup B (Self-Powered Primary) (5.95%).",
        10,
        optionLabels,
        q10Step.expectedWinners,
        q10Step.expectedWinnerRiskPpm,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted recommendation (q = 10): Setup B (Self-Powered Primary) wins at 5.95% vs Setup C (Self-Powered Compact) at 8.00% and Setup A (Dual Shared-Circuit) at 10.90% (no tie breaker).",
        10,
        optionLabels,
        q10Step.expectedWinners,
        q10Step.expectedWinnerRiskPpm,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted pick for q = 5%: joint winners Setup A (Dual Shared-Circuit) and Setup B (Self-Powered Primary) (5.95%, no tie breaker).",
        5,
        optionLabels,
        q5Step.expectedWinners,
        q5Step.expectedWinnerRiskPpm,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active recommendation (q = 5%): Setup A (Dual Shared-Circuit) and Setup B (Self-Powered Primary) tie at 5.95% vs Setup C (Self-Powered Compact) at 8.00% (no tie breaker).",
        5,
        optionLabels,
        q5Step.expectedWinners,
        q5Step.expectedWinnerRiskPpm,
      ),
    ).toBe(true);
  });

  test("rejects non-wording winner, picture, and consequence errors with identical wording", () => {
    // Reversed default winner at q = 10% with identical wording structure.
    expect(
      winnerLineMatches(
        "Active recommendation (q = 10%): Setup A (Dual Shared-Circuit) wins at 3.61% vs Setup B (Self-Powered Primary) at 5.95%.",
        10,
        optionLabels,
        q10Step.expectedWinners,
        q10Step.expectedWinnerRiskPpm,
      ),
    ).toBe(false);
    // Right winner identity but wrong winning risk.
    expect(
      winnerLineMatches(
        "Active recommendation (q = 10%): Setup B (Self-Powered Primary) wins at 5.96% vs Setup C at 5.95%.",
        10,
        optionLabels,
        q10Step.expectedWinners,
        q10Step.expectedWinnerRiskPpm,
      ),
    ).toBe(false);
    // Missed tie at q = 5%.
    expect(
      winnerLineMatches(
        "Active recommendation (q = 5%): Setup A (Dual Shared-Circuit) wins at 5.95%.",
        5,
        optionLabels,
        q5Step.expectedWinners,
        q5Step.expectedWinnerRiskPpm,
      ),
    ).toBe(false);
    // False tie at q = 6%.
    expect(
      winnerLineMatches(
        "Active recommendation (q = 6%): Setup A (Dual Shared-Circuit) and Setup B (Self-Powered Primary) tie at 5.95% (no tie breaker).",
        6,
        optionLabels,
        q6Step.expectedWinners,
        q6Step.expectedWinnerRiskPpm,
      ),
    ).toBe(false);

    const picA10 = q10Step.checkDynamicPictures?.[0];
    const picA5 = q5Step.checkDynamicPictures?.[0];
    const picB10 = q10Step.checkDynamicPictures?.[1];
    expect(picA10).toBeDefined();
    expect(picA5).toBeDefined();
    expect(picB10).toBeDefined();
    if (!picA10 || !picA5 || !picB10) return;

    expect(verifyPictureMetrics("Risk 10.90% 10.00% shared + 0.90% both Decoy 3.61% Behind best", picA10)).toBe(true);
    expect(verifyPictureMetrics("Risk 3.61% 10.00% shared + 0.90% both Decoy 3.61% Behind best", picA10)).toBe(false);
    expect(verifyPictureMetrics("Risk 10.90% 10.00% shared + 0.90% both Decoy 3.61% Winner", picA10)).toBe(false);
    expect(verifyPictureMetrics("Risk 5.95% 5% shared + 0.95% both Decoy 2.10% Tied winner", picA5)).toBe(true);
    expect(verifyPictureMetrics("Risk 5.95% 5% shared + 0.95% both Decoy 2.10% Winner", picA5)).toBe(false);

    expect(
      verifyPictureConsequence("Conditioned risk: 10.90% (10.00% shared + 0.90% both) vs decoy 3.61%.", picA10),
    ).toBe(true);
    expect(
      verifyPictureConsequence("Conditioned risk: 3.61% (10.00% shared + 0.90% both) vs decoy 3.61%.", picA10),
    ).toBe(false);
    expect(verifyPictureConsequence("Fixed 5.95% no picture, 94.05% picture.", picB10)).toBe(true);
    expect(verifyPictureConsequence("Fixed 5.95% no picture, 94.00% picture.", picB10)).toBe(false);
  });
});

describeNumericLeadChecks("shared-outage", () => {
  const grading = buildSharedOutageGradingSpec(loadDecisionGrading("invented-shared-outage"));
  const stakesText =
    "Why shared circuit outages beat naive independence: Two projectors on one shared circuit go dark together when the circuit fails, giving Setup A (Dual Shared-Circuit) a true 10.90% chance of no picture at q = 10% (strictly last), whereas squaring unconditional single-projector failure (19.0%)^2 = 3.61% understates risk by 7.29 percentage points and reverses the default winner.";
  const baselineLead =
    "Baseline recommendation (at q = 10%): Setup B (Self-Powered Primary) is recommended at 5.95% ahead of Setup C (Self-Powered Compact) at 8.00% and Setup A (Dual Shared-Circuit) at 10.90%.";
  const bandsText =
    "Three winner bands (q = 0%–10%, no tie breaker): Setup A wins 0%–4% (1.00%–4.96%); Setup A & Setup B tie at 5% (5.95%); Setup B wins 6%–10% (5.95%).";
  const baselineLineText =
    "Baseline recommendation (q = 10%): Setup B (Self-Powered Primary) — 5.95% chance of no picture (vs Setup C (Self-Powered Compact) 8.00% and Setup A (Dual Shared-Circuit) 10.90%; naive squared decoy 3.61%).";

  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const b0 = patternAt(grading.leadChecks.bands, 0, "bands");
  const b1 = patternAt(grading.leadChecks.bands, 1, "bands");
  const b2 = patternAt(grading.leadChecks.bands, 2, "bands");
  const b3 = patternAt(grading.leadChecks.bands, 3, "bands");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(
      text,
      grading.baselineOutagePct,
      grading.gradingKey.truth.recommended,
      grading.baselineWinnerRiskPpm,
    );

  return [
    { label: "stakes[0]", token: "10.90%", nearMiss: "110.90%", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "q = 10%", nearMiss: "q = 100%", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "(19.0%)^2", nearMiss: "(119.0%)^2", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "3.61%", nearMiss: "13.61%", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "7.29", nearMiss: "17.29", check: s1, validText: stakesText },
    { label: "stakes[2]", token: "5.95%", nearMiss: "15.95%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "8.00%", nearMiss: "18.00%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "10.90%", nearMiss: "110.90%", check: s2, validText: baselineLead },
    { label: "baselineDistinction", token: "q = 10%", nearMiss: "q = 100%", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "5.95%", nearMiss: "15.95%", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "bands[0]", token: "q = 0%–10%", nearMiss: "q = 0%–100%", check: b0, validText: bandsText },
    { label: "bands[1]", token: "0%–4%", nearMiss: "0%–40%", check: b1, validText: bandsText },
    { label: "bands[2]", token: "at 5% (5.95%)", nearMiss: "at 5% (15.95%)", check: b2, validText: bandsText },
    { label: "bands[3]", token: "6%–10%", nearMiss: "6%–100%", check: b3, validText: bandsText },
    { label: "baselineLineMatches", token: "5.95% chance", nearMiss: "15.95% chance", check: checkBaselineLine, validText: baselineLineText },
  ];
});
