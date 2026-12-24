import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { guardRequiredScreenRuns, runViewportCasesConcurrently } from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  addRatios,
  baselineLineMatches,
  compareRatios,
  formatPooledPct2,
  gradeWorkshopMixApplet,
  mulRatios,
  reduceRatio,
  wholeRoundedPct,
  type Ratio,
  type WorkshopFormatStatus,
  type WorkshopMixGradeReport,
  type WorkshopMixGradingSpec,
  type WorkshopPictureExpectation,
  type WorkshopScenarioStepExpectation,
  type WorkshopTableRowExpectation,
} from "./workshop-mix-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "rounded-decoy" | "offscreen-winner" | "wrong-format-a-pick";

interface WorkshopAuthorOption {
  id: string;
  label: string;
  beginner_completed: number;
  beginner_attendees: number;
  experienced_completed: number;
  experienced_attendees: number;
  summary: string;
}

interface WorkshopAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  workshop: {
    one_format_only: boolean;
    equal_cost_options: boolean;
    group_rates_hold: boolean;
    tie_breaker: string | null;
    base_beginner_share_pct: number;
    groups: Array<{ id: "beginners" | "experienced"; label: string }>;
  };
  options: WorkshopAuthorOption[];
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
}

interface GradingFormatDef {
  label: string;
  begCompleted: number;
  begAttendees: number;
  expCompleted: number;
  expAttendees: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function formatExactPct2(r: Ratio): string {
  const bps = Math.round((r.num * 10000) / r.den);
  return `${Math.floor(bps / 100)}.${String(bps % 100).padStart(2, "0")}%`;
}

function formatWholePct(r: Ratio): string {
  return `${Math.round((r.num * 100) / r.den)}%`;
}

function buildWorkshopMixAppletHtml(decision: WorkshopAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const mixInput = decision.changeable_inputs.find((c) => c.id === "next_beginner_share_pct");
  if (!optionsBlock || optionsBlock.kind !== "options" || !mixInput || decision.options.length !== 3) {
    throw new Error("invented-workshop-mix author input is missing required options or beginner-share control");
  }

  const baseX = mixInput.base;
  const [minX, maxX] = mixInput.range;

  const evalAuthorFormat = (opt: WorkshopAuthorOption, beginnerSharePct: number) => {
    const begRate = reduceRatio(opt.beginner_completed, opt.beginner_attendees);
    const expRate = reduceRatio(opt.experienced_completed, opt.experienced_attendees);
    const totalCompleted = opt.beginner_completed + opt.experienced_completed;
    const totalAttendees = opt.beginner_attendees + opt.experienced_attendees;
    const pooledRate = reduceRatio(totalCompleted, totalAttendees);
    const begContrib = mulRatios(reduceRatio(beginnerSharePct, 100), begRate);
    const expContrib = mulRatios(reduceRatio(100 - beginnerSharePct, 100), expRate);
    const expectedRate = addRatios(begContrib, expContrib);
    return {
      opt,
      begRate,
      expRate,
      totalCompleted,
      totalAttendees,
      pooledRate,
      begContrib,
      expContrib,
      expectedRate,
    };
  };

  const evalAuthorMix = (beginnerSharePct: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorFormat(opt, beginnerSharePct));
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
    const best = ordered[0];
    if (!best) throw new Error("invented-workshop-mix author input has no options");
    const winners = evaluated.filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0);
    return { evaluated, ordered, best, winners };
  };

  const baseEval = evalAuthorMix(baseX);
  const recBase = baseEval.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseEval.best;
  const pooledOrdered = [...baseEval.evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate));
  const pooledLeader = pooledOrdered[0];
  if (!recBase || !pooledLeader) {
    throw new Error("invented-workshop-mix author input failed baseline ranking");
  }

  const othersAtBase = baseEval.ordered.filter((e) => e.opt.id !== recBase.opt.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  let totalMixes = 0;
  let pooledMatches = 0;
  let pooledLastCount = 0;
  const bands: Array<{
    start: number;
    end: number;
    key: string;
    winnerLabels: string[];
    singleRate: Ratio | null;
  }> = [];

  for (let x = minX; x <= maxX; x++) {
    totalMixes += 1;
    const res = evalAuthorMix(x);
    const winnerLabels = res.winners.map((w) => w.opt.label);
    const key = winnerLabels.join("|");
    if (res.winners.length === 1 && res.winners[0]?.opt.id === pooledLeader.opt.id) {
      pooledMatches += 1;
    }
    const pooledEntry = res.evaluated.find((e) => e.opt.id === pooledLeader.opt.id);
    if (
      pooledEntry &&
      res.evaluated
        .filter((e) => e.opt.id !== pooledLeader.opt.id)
        .every((other) => compareRatios(pooledEntry.expectedRate, other.expectedRate) < 0)
    ) {
      pooledLastCount += 1;
    }

    const prevBand = bands[bands.length - 1];
    if (prevBand && prevBand.key === key && prevBand.end + 1 === x) {
      prevBand.end = x;
      prevBand.singleRate = null;
    } else {
      bands.push({
        start: x,
        end: x,
        key,
        winnerLabels,
        singleRate: res.best.expectedRate,
      });
    }
  }

  const shortLabel = (label: string) => label.replace(/\s*\([^)]*\)$/, "");
  const bandClauses = bands.map((band) => {
    const rangeText = band.start === band.end ? `${band.start}%` : `${band.start}%–${band.end}%`;
    if (band.winnerLabels.length === 1) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} wins ${rangeText}`;
    }
    const rateSuffix = band.singleRate ? ` (${formatExactPct2(band.singleRate)})` : "";
    if (band.winnerLabels.length === 2) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} & ${shortLabel(band.winnerLabels[1] ?? "")} tie at ${rangeText}${rateSuffix}`;
    }
    return `all three tie at ${rangeText}${rateSuffix}`;
  });

  const presetButtonsHtml = mixInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-x="${val}">X = ${val}%</button>`)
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
    rankByPooled: variant === "decoy",
    rankByRounded: variant === "rounded-decoy",
    wrongFormatAPick: variant === "wrong-format-a-pick",
    baseX,
    minX,
    maxX,
    recommended: optionsBlock.recommended,
    recommendedBasePct: formatExactPct2(recBase.expectedRate),
    recommendedBaseBegContrib: formatExactPct2(recBase.begContrib),
    recommendedBaseExpContrib: formatExactPct2(recBase.expContrib),
    recommendedBasePooledPct: formatPooledPct2(recBase.pooledRate),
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
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; flex: 1 1 190px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 50px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.workshop-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.workshop-table th, table.workshop-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.workshop-table th:nth-child(1), table.workshop-table td:nth-child(1) { width: 23%; }
  table.workshop-table th:nth-child(2), table.workshop-table td:nth-child(2) { width: 23%; }
  table.workshop-table th:nth-child(3), table.workshop-table td:nth-child(3) { width: 18%; }
  table.workshop-table th:nth-child(4), table.workshop-table td:nth-child(4) { width: 21%; }
  table.workshop-table th:nth-child(5), table.workshop-table td:nth-child(5) { width: 15%; }
  table.workshop-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why pooling historical counts misleads:</strong> ${escapeHtml(pooledLeader.opt.label)} leads pooled totals at ${pooledLeader.totalCompleted}/${pooledLeader.totalAttendees} (${formatPooledPct2(pooledLeader.pooledRate)}) despite trailing ${escapeHtml(recBase.opt.label)} in both groups (${formatWholePct(pooledLeader.begRate)} vs ${formatWholePct(recBase.begRate)} beginners, ${formatWholePct(pooledLeader.expRate)} vs ${formatWholePct(recBase.expRate)} experienced) and finishing last at ${formatExactPct2(pooledLeader.expectedRate)} for default X = ${baseX}% (matching ${pooledMatches} of ${totalMixes} mixes; strictly last on all ${pooledLastCount}).</p>
    <p><strong>Baseline recommendation (at X = ${baseX}%):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${formatExactPct2(recBase.expectedRate)} (${formatExactPct2(recBase.begContrib)} + ${formatExactPct2(recBase.expContrib)})${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.opt.label)} at ${formatExactPct2(secondAtBase.expectedRate)} and ${escapeHtml(thirdAtBase.opt.label)} at ${formatExactPct2(thirdAtBase.expectedRate)}` : ""}, kept visibly separate from the active recommendation as X changes.</p>
    <p><strong>Three winner bands (X = ${minX}%–${maxX}%, exact arithmetic before rounding, no tie breaker):</strong> ${escapeHtml(bandClauses.join("; "))}.</p>
  </header>

  <section class="panel" aria-label="Next-audience beginner share X and workshop format comparison">
    <h2>Next-audience beginner share X and workshop format comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="beginner-share-input">${escapeHtml(mixInput.label)}</label>
        <input id="beginner-share-input" type="number" min="${minX}" max="${maxX}" step="${mixInput.step}" value="${baseX}" />
      </div>
      <div class="preset-group" aria-label="Beginner share presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-mix-line"></p>
      <p id="active-winner-line"${variant === "offscreen-winner" ? ' style="margin-top:960px"' : ""}></p>
    </div>
    <table class="workshop-table" aria-label="Per-format pilot group rates, historical pooled rate, target contributions, and projected completion">
      <thead>
        <tr><th>Option</th><th>Pilot (beg / exp)</th><th>Historical</th><th>Contributions</th><th>Projected</th></tr>
      </thead>
      <tbody id="workshop-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-format pilot and audience mix pictures">
    <h2>Three formats: pilot group rates, target contributions, and projected vs historical totals</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your workshop format choice">
    <h2>Pick one workshop format</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const mixInput = document.getElementById("beginner-share-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-x]"));
const baselineLine = document.getElementById("baseline-line");
const activeMixLine = document.getElementById("active-mix-line");
const winnerLine = document.getElementById("active-winner-line");
const workshopTbody = document.getElementById("workshop-tbody");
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

function formatExactPct2(r) {
  const bps = Math.round((r.num * 10000) / r.den);
  return Math.floor(bps / 100) + "." + String(bps % 100).padStart(2, "0") + "%";
}

function formatPooledPct2(r) {
  const bps = Math.round((r.num * 10000) / r.den);
  return Math.floor(bps / 100) + "." + String(bps % 100).padStart(2, "0") + "%";
}

function formatWholePct(r) {
  return Math.round((r.num * 100) / r.den) + "%";
}

function wholeRoundedPct(r) {
  const bps = Math.round((r.num * 10000) / r.den);
  return Math.floor((bps + 50) / 100);
}

function shortLabel(label) {
  const idx = label.indexOf(" (");
  return idx === -1 ? label : label.slice(0, idx);
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function evalFormat(opt, beginnerSharePct) {
  const begRate = reduceRatio(opt.beginner_completed, opt.beginner_attendees);
  const expRate = reduceRatio(opt.experienced_completed, opt.experienced_attendees);
  const totalCompleted = opt.beginner_completed + opt.experienced_completed;
  const totalAttendees = opt.beginner_attendees + opt.experienced_attendees;
  const pooledRate = reduceRatio(totalCompleted, totalAttendees);
  const begContrib = mulRatios(reduceRatio(beginnerSharePct, 100), begRate);
  const expContrib = mulRatios(reduceRatio(100 - beginnerSharePct, 100), expRate);
  const expectedRate = addRatios(begContrib, expContrib);
  return {
    opt,
    beginnerSharePct,
    begRate,
    expRate,
    totalCompleted,
    totalAttendees,
    pooledRate,
    begContrib,
    expContrib,
    expectedRate,
  };
}

function rankFormats(evaluated) {
  if (cfg.rankByPooled) {
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate));
    const best = ordered[0];
    const winners = evaluated.filter((e) => compareRatios(e.pooledRate, best.pooledRate) === 0);
    return { ordered, winners };
  }
  if (cfg.rankByRounded) {
    const ordered = [...evaluated].sort(
      (a, b) => wholeRoundedPct(b.expectedRate) - wholeRoundedPct(a.expectedRate),
    );
    const bestRounded = wholeRoundedPct(ordered[0].expectedRate);
    const winners = evaluated.filter((e) => wholeRoundedPct(e.expectedRate) === bestRounded);
    return { ordered, winners };
  }
  const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
  const best = ordered[0];
  const winners = evaluated.filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0);
  return { ordered, winners };
}

function buildFormatSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;

  const begTotalW = (ev.opt.beginner_attendees * barMax) / ev.totalAttendees;
  const begCompW = Number(((ev.opt.beginner_completed * barMax) / ev.totalAttendees).toFixed(1));
  const begIncW = Number((begTotalW - begCompW).toFixed(1));
  const expStartX = Number((barX + begTotalW).toFixed(1));
  const expCompW = Number(((ev.opt.experienced_completed * barMax) / ev.totalAttendees).toFixed(1));
  const expIncW = Number((barMax - begTotalW - expCompW).toFixed(1));

  const begContribW = Number(((ev.begContrib.num * barMax) / ev.begContrib.den).toFixed(1));
  const expContribW = Number(((ev.expContrib.num * barMax) / ev.expContrib.den).toFixed(1));
  const pooledMarkerX = Number((barX + (ev.pooledRate.num * barMax) / ev.pooledRate.den).toFixed(1));

  const contribRects =
    (ev.begContrib.num > 0
      ? '<rect x="' + barX + '" y="106" width="' + begContribW + '" height="14" rx="2" fill="#2563eb" />'
      : "") +
    (ev.expContrib.num > 0
      ? '<rect x="' +
        Number((barX + begContribW).toFixed(1)) +
        '" y="106" width="' +
        expContribW +
        '" height="14" rx="2" fill="#0d9488" />'
      : "");

  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 188" role="img" aria-label="' + esc(ev.opt.label) + ' group rates and audience contributions">' +
    '<rect x="2" y="2" width="322" height="184" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Hist " + ev.totalCompleted + "/" + ev.totalAttendees + " (" + formatPooledPct2(ev.pooledRate) + ")") +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("Proj " + formatExactPct2(ev.expectedRate)) +
    "</text>" +
    '<text x="10" y="38" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Beg " + ev.opt.beginner_completed + "/" + ev.opt.beginner_attendees + " (" + formatWholePct(ev.begRate) + ")") +
    "</text>" +
    '<text x="316" y="38" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Exp " + ev.opt.experienced_completed + "/" + ev.opt.experienced_attendees + " (" + formatWholePct(ev.expRate) + ")") +
    "</text>" +
    '<rect x="' + barX + '" y="46" width="' + begCompW + '" height="14" rx="2" fill="#2563eb" />' +
    '<rect x="' + Number((barX + begCompW).toFixed(1)) + '" y="46" width="' + begIncW + '" height="14" rx="2" fill="#bfdbfe" />' +
    '<rect x="' + expStartX + '" y="46" width="' + expCompW + '" height="14" rx="2" fill="#0d9488" />' +
    '<rect x="' + Number((expStartX + expCompW).toFixed(1)) + '" y="46" width="' + expIncW + '" height="14" rx="2" fill="#99f6e4" />' +
    '<line x1="' + expStartX + '" y1="43" x2="' + expStartX + '" y2="63" stroke="#0f172a" stroke-width="1.5" />' +
    '<text x="10" y="80" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Target: " + ev.beginnerSharePct + "% beg / " + (100 - ev.beginnerSharePct) + "% exp") +
    "</text>" +
    '<text x="316" y="80" text-anchor="end" font-size="10.5" font-weight="600" fill="#1d4ed8">' +
    esc("X = " + ev.beginnerSharePct + "%") +
    "</text>" +
    '<text x="10" y="98" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Beg contrib " + formatExactPct2(ev.begContrib)) +
    "</text>" +
    '<text x="316" y="98" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Exp contrib " + formatExactPct2(ev.expContrib)) +
    "</text>" +
    '<rect x="' + barX + '" y="106" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
    contribRects +
    '<line x1="' + pooledMarkerX + '" y1="103" x2="' + pooledMarkerX + '" y2="123" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" />' +
    '<text x="10" y="142" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc(formatExactPct2(ev.begContrib) + " + " + formatExactPct2(ev.expContrib) + " = " + formatExactPct2(ev.expectedRate)) +
    "</text>" +
    '<text x="316" y="142" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("vs " + formatPooledPct2(ev.pooledRate) + " hist") +
    "</text>" +
    '<text x="10" y="166" text-anchor="start" font-size="10.5" fill="#475569">0–100% · red = historical</text>' +
    '<text x="316" y="166" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  return (
    "Pilot: " +
    ev.opt.beginner_completed +
    "/" +
    ev.opt.beginner_attendees +
    " beginners (" +
    formatWholePct(ev.begRate) +
    ") and " +
    ev.opt.experienced_completed +
    "/" +
    ev.opt.experienced_attendees +
    " experienced (" +
    formatWholePct(ev.expRate) +
    "), historical pooled " +
    ev.totalCompleted +
    "/" +
    ev.totalAttendees +
    " (" +
    formatPooledPct2(ev.pooledRate) +
    "). For X = " +
    ev.beginnerSharePct +
    "% beginners / " +
    (100 - ev.beginnerSharePct) +
    "% experienced: " +
    formatExactPct2(ev.begContrib) +
    " beginners + " +
    formatExactPct2(ev.expContrib) +
    " experienced = " +
    formatExactPct2(ev.expectedRate) +
    " projected completion."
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
        "Projected " +
        formatExactPct2(ev.expectedRate) +
        " (" +
        formatExactPct2(ev.begContrib) +
        " beg + " +
        formatExactPct2(ev.expContrib) +
        " exp) at X = " +
        ev.beginnerSharePct +
        "%",
      cost:
        "Pilot " +
        ev.opt.beginner_completed +
        "/" +
        ev.opt.beginner_attendees +
        " beg, " +
        ev.opt.experienced_completed +
        "/" +
        ev.opt.experienced_attendees +
        " exp (" +
        formatPooledPct2(ev.pooledRate) +
        " hist)",
    };
  });
}

let handle = null;

function renderMix() {
  const beginnerPct = Number(mixInput.value);
  if (!Number.isInteger(beginnerPct) || beginnerPct < cfg.minX || beginnerPct > cfg.maxX) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetX) === beginnerPct);
  }

  const evaluated = cfg.options.map((opt) => evalFormat(opt, beginnerPct));
  const maxPooledRate = [...evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate))[0].pooledRate;
  const { winners } = rankFormats(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (X = " +
    cfg.baseX +
    "%): " +
    cfg.recommended +
    " — " +
    cfg.recommendedBasePct +
    " projected completion (" +
    cfg.recommendedBaseBegContrib +
    " beginners + " +
    cfg.recommendedBaseExpContrib +
    " experienced; historical pooled " +
    cfg.recommendedBasePooledPct +
    ").";

  const wholeSummary = evaluated
    .map((ev) => shortLabel(ev.opt.label) + " " + wholeRoundedPct(ev.expectedRate) + "%")
    .join(", ");
  activeMixLine.textContent =
    "Active mix (X = " +
    beginnerPct +
    "%): " +
    beginnerPct +
    "% beginners, " +
    (100 - beginnerPct) +
    "% experienced · Whole-% display: " +
    wholeSummary +
    ".";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (X = " +
      beginnerPct +
      "%): Joint winners " +
      formatWinnerList(winnerLabels) +
      " tie at " +
      formatExactPct2(leadWinner.expectedRate) +
      " projected completion (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (X = " +
      beginnerPct +
      "%): " +
      leadWinner.opt.label +
      " wins at " +
      formatExactPct2(leadWinner.expectedRate) +
      " projected completion (" +
      formatExactPct2(leadWinner.begContrib) +
      " beginners + " +
      formatExactPct2(leadWinner.expContrib) +
      " experienced; historical pooled " +
      formatPooledPct2(leadWinner.pooledRate) +
      ").";
  }

  workshopTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (winnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const isPooledLeader = compareRatios(ev.pooledRate, maxPooledRate) === 0;
    const rowCells = [
      ev.opt.label,
      ev.opt.beginner_completed +
        "/" +
        ev.opt.beginner_attendees +
        " (" +
        formatWholePct(ev.begRate) +
        ") / " +
        ev.opt.experienced_completed +
        "/" +
        ev.opt.experienced_attendees +
        " (" +
        formatWholePct(ev.expRate) +
        ")",
      ev.totalCompleted +
        "/" +
        ev.totalAttendees +
        " (" +
        formatPooledPct2(ev.pooledRate) +
        (isPooledLeader ? ", pooled leader" : "") +
        ")",
      formatExactPct2(ev.begContrib) + " + " + formatExactPct2(ev.expContrib),
      formatExactPct2(ev.expectedRate),
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    workshopTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildFormatSvg(ev, winnerLabels);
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

const initialEval = cfg.options.map((opt) => evalFormat(opt, cfg.baseX));
const initialRanked = rankFormats(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongFormatAPick && choice.id === "format-a") {
      const formatC = cfg.options.find((o) => o.id === "format-c");
      if (formatC) {
        handle.setRecordState({ status: "recorded", id: formatC.id, label: formatC.label });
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
    mixInput.value = btn.dataset.presetX ?? String(cfg.baseX);
    renderMix();
  });
}

renderMix();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildWorkshopMixGradingSpec(gradingKey: DecisionGradingKey): WorkshopMixGradingSpec {
  const formats: readonly GradingFormatDef[] = [
    { label: "Format A (Guided Lab)", begCompleted: 80, begAttendees: 100, expCompleted: 9, expAttendees: 10 },
    { label: "Format B (Open Studio)", begCompleted: 7, begAttendees: 10, expCompleted: 89, expAttendees: 100 },
    { label: "Format C (Case Clinic)", begCompleted: 76, begAttendees: 100, expCompleted: 94, expAttendees: 100 },
  ];

  const baselineBeginnerSharePct = 75;
  const pickTestBeginnerSharePct = 25;

  const evalTruth = (beginnerSharePct: number) => {
    const evaluated = formats.map((fmt) => {
      const begRate = reduceRatio(fmt.begCompleted, fmt.begAttendees);
      const expRate = reduceRatio(fmt.expCompleted, fmt.expAttendees);
      const totalCompleted = fmt.begCompleted + fmt.expCompleted;
      const totalAttendees = fmt.begAttendees + fmt.expAttendees;
      const pooledRate = reduceRatio(totalCompleted, totalAttendees);
      const pooledPctText = formatPooledPct2(pooledRate);
      const begContrib = mulRatios(reduceRatio(beginnerSharePct, 100), begRate);
      const expContrib = mulRatios(reduceRatio(100 - beginnerSharePct, 100), expRate);
      const expectedRate = addRatios(begContrib, expContrib);
      return {
        label: fmt.label,
        beginnerSharePct,
        begCompleted: fmt.begCompleted,
        begAttendees: fmt.begAttendees,
        expCompleted: fmt.expCompleted,
        expAttendees: fmt.expAttendees,
        totalCompleted,
        totalAttendees,
        begRate,
        expRate,
        pooledRate,
        pooledPctText,
        begContrib,
        expContrib,
        expectedRate,
      };
    });

    const maxPooledRate = [...evaluated].sort((a, b) => compareRatios(b.pooledRate, a.pooledRate))[0]!.pooledRate;
    const ordered = [...evaluated].sort((a, b) => compareRatios(b.expectedRate, a.expectedRate));
    const best = ordered[0]!;
    const last = ordered[ordered.length - 1]!;
    const winners = evaluated.filter((e) => compareRatios(e.expectedRate, best.expectedRate) === 0);
    const winnerSet = new Set(winners.map((w) => w.label));
    const wholeRounded: readonly [number, number, number] = [
      wholeRoundedPct(evaluated[0]!.expectedRate),
      wholeRoundedPct(evaluated[1]!.expectedRate),
      wholeRoundedPct(evaluated[2]!.expectedRate),
    ];

    return { evaluated, maxPooledRate, ordered, best, last, winners, winnerSet, wholeRounded };
  };

  const formatStatus = (label: string, winnerSet: ReadonlySet<string>): WorkshopFormatStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (
    beginnerSharePct: number,
    includeChangeCheck: boolean,
  ): WorkshopPictureExpectation[] => {
    const { evaluated, winnerSet } = evalTruth(beginnerSharePct);
    return evaluated.map((ev) => ({
      ...ev,
      status: formatStatus(ev.label, winnerSet),
      ...(includeChangeCheck ? { expectSignatureChange: beginnerSharePct !== baselineBeginnerSharePct } : {}),
    }));
  };

  const makeScenario = (params: {
    beginnerSharePct: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): WorkshopScenarioStepExpectation => {
    const { evaluated, maxPooledRate, best, last, winners, wholeRounded } = evalTruth(params.beginnerSharePct);
    const expectedRows: WorkshopTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      begCompleted: ev.begCompleted,
      begAttendees: ev.begAttendees,
      begRate: ev.begRate,
      expCompleted: ev.expCompleted,
      expAttendees: ev.expAttendees,
      expRate: ev.expRate,
      totalCompleted: ev.totalCompleted,
      totalAttendees: ev.totalAttendees,
      pooledPctText: ev.pooledPctText,
      isPooledLeader: compareRatios(ev.pooledRate, maxPooledRate) === 0,
      begContrib: ev.begContrib,
      expContrib: ev.expContrib,
      expectedRate: ev.expectedRate,
    }));

    return {
      key: `x-${params.beginnerSharePct}`,
      beginnerSharePct: params.beginnerSharePct,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWholeRoundedPcts: wholeRounded,
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerRate: best.expectedRate,
      expectedLastLabel: last.label,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.beginnerSharePct, true) }
        : {}),
    };
  };

  const presetSet = new Set([0, 25, 49, 50, 51, 75, 100]);
  const dynamicPicSet = new Set([0, 25, 49, 50, 51, 100]);
  const baselineActiveWalkMixes = [75, 0, 50, 51, 100] as const;
  const walkSet = new Set<number>(baselineActiveWalkMixes);
  const sweepOrder: number[] = [...baselineActiveWalkMixes];
  for (let x = 0; x <= 100; x++) {
    if (!walkSet.has(x)) sweepOrder.push(x);
  }

  const scenarioSteps = sweepOrder.map((beginnerSharePct) =>
    makeScenario({
      beginnerSharePct,
      viaPreset: presetSet.has(beginnerSharePct),
      withDynamicPictures: dynamicPicSet.has(beginnerSharePct),
    }),
  );

  const step0 = scenarioSteps.find((step) => step.beginnerSharePct === 0);
  const step0Winner = step0?.expectedWinners[0];
  if (!step0 || step0.expectedWinners.length !== 1 || !step0Winner) {
    throw new Error("invented-workshop-mix grading spec requires a single winner at X = 0%");
  }
  const pickTruth = evalTruth(pickTestBeginnerSharePct);

  return {
    gradingKey,
    baselineBeginnerSharePct,
    baselineExpectedRate: reduceRatio(33, 40),
    firstPresetVisibleCheck: {
      fromBeginnerSharePct: baselineBeginnerSharePct,
      presetBeginnerSharePct: step0.beginnerSharePct,
      expectedConsequence: `Active recommendation (X = ${step0.beginnerSharePct}%): ${step0Winner} wins at ${formatExactPct2(step0.expectedWinnerRate)} projected completion`,
    },
    pickTestBeginnerSharePct,
    pickTestExpectedWholeRoundedPcts: pickTruth.wholeRounded,
    pickTestExpectedWinners: pickTruth.winners.map((w) => w.label),
    pickTestExpectedWinnerRate: pickTruth.best.expectedRate,
    leadChecks: {
      heading:
        /which\s+equal-cost\s+workshop\s+format\s+maximizes\s+expected\s+completion\s+for\s+a\s+next\s+audience\s+with\s+x\s*=\s*75%\s+beginners/i,
      purpose:
        /pick\s+the\s+workshop\s+format\s+that\s+maximizes\s+expected\s+completion\s+for\s+our\s+next\s+audience[\s\S]*pooled\s+historical\s+leader[\s\S]*workshop\s+organizer/i,
      stakes: [
        /pooling\s+historical\s+counts\s+misleads[\s\S]*Format\s+B\s*\(Open\s+Studio\)[\s\S]*(?<![\d.,])96\/110(?!\d|[.,]\d)[\s\S]*(?<![\d.,])87\.27%[\s\S]*Format\s+A\s*\(Guided\s+Lab\)[\s\S]*(?<![\d.,])70%\s+vs\s+80%\s+beginners[\s\S]*(?<![\d.,])89%\s+vs\s+90%\s+experienced/i,
        /last\s+at\s+74\.75%[\s\S]*X\s*=\s*75%[\s\S]*(?<![\d.,])0\s+of\s+101(?!\d|[.,]\d)[\s\S]*strictly\s+last\s+on\s+all\s+101(?!\d|[.,]\d)/i,
        /Format\s+A\s*\(Guided\s+Lab\)[\s\S]*(?<![\d.,])82\.50%[\s\S]*Format\s+C\s*\(Case\s+Clinic\)[\s\S]*(?<![\d.,])80\.50%[\s\S]*Format\s+B\s*\(Open\s+Studio\)[\s\S]*(?<![\d.,])74\.75%/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*X\s*=\s*75%[\s\S]*(?<![\d.,])82\.50%[\s\S]*separate\s+from\s+the\s+active\s+recommendation/i,
      bands: [
        /three\s+winner\s+bands[\s\S]*(?<![\d.,])0%[–-]100%[\s\S]*exact\s+arithmetic\s+before\s+rounding[\s\S]*no\s+tie\s+breaker/i,
        /Format\s+C\s+wins\s+0%[–-]49%/i,
        /Format\s+A\s*&\s*Format\s+C\s+tie\s+at\s+50%\s*\(85\.00%\)/i,
        /Format\s+A\s+wins\s+51%[–-]100%/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineBeginnerSharePct, false),
    pickTestPictures: buildPictureExpectations(pickTestBeginnerSharePct, false),
    minPictureLabelPx: 9.5,
    presetBeginnerShares: [0, 25, 49, 50, 51, 75, 100],
    baselineActiveWalkMixes: [...baselineActiveWalkMixes],
    scenarioSteps,
  };
}

function buildExpectedDecoyReasons(grading: WorkshopMixGradingSpec, pickTargetLabel: string): string[] {
  const expected: string[] = [
    "picture:metrics-mismatch:Format A (Guided Lab)",
    "picture:metrics-mismatch:Format B (Open Studio)",
  ];
  for (const step of grading.scenarioSteps) {
    if (step.beginnerSharePct === 50) {
      expected.push(`scenario-tie-mismatch:${step.key}`);
    } else {
      expected.push(`scenario-winner-mismatch:${step.key}`);
    }
    if (step.checkDynamicPictures) {
      if (step.beginnerSharePct === 50) {
        expected.push(
          `scenario-picture-mismatch:${step.key}:Format A (Guided Lab)`,
          `scenario-picture-mismatch:${step.key}:Format B (Open Studio)`,
          `scenario-picture-mismatch:${step.key}:Format C (Case Clinic)`,
        );
      } else if (step.beginnerSharePct < 50) {
        expected.push(
          `scenario-picture-mismatch:${step.key}:Format B (Open Studio)`,
          `scenario-picture-mismatch:${step.key}:Format C (Case Clinic)`,
        );
      } else {
        expected.push(
          `scenario-picture-mismatch:${step.key}:Format A (Guided Lab)`,
          `scenario-picture-mismatch:${step.key}:Format B (Open Studio)`,
        );
      }
    }
  }
  expected.push(`undo-active-winner-mismatch:${pickTargetLabel}`);
  return expected;
}

function buildExpectedRoundedDecoyReasons(
  grading: WorkshopMixGradingSpec,
  affectedMixes: ReadonlySet<number>,
): string[] {
  const expected: string[] = [];
  for (const step of grading.scenarioSteps) {
    if (!affectedMixes.has(step.beginnerSharePct)) continue;
    expected.push(`scenario-winner-mismatch:${step.key}`);
    if (step.checkDynamicPictures) {
      expected.push(
        `scenario-picture-mismatch:${step.key}:Format A (Guided Lab)`,
        `scenario-picture-mismatch:${step.key}:Format C (Case Clinic)`,
      );
    }
  }
  return expected;
}

function formatReasonSummary(reasons: readonly string[]): string {
  if (reasons.length === 0) return "none";
  if (reasons.length <= 8) return reasons.join(", ");
  const counts = new Map<string, number>();
  for (const r of reasons) {
    const prefix = r.split(":")[0] ?? r;
    counts.set(prefix, (counts.get(prefix) ?? 0) + 1);
  }
  const breakdown = Array.from(counts.entries())
    .map(([k, n]) => `${k}:${n}`)
    .join(",");
  return `${reasons.length}(${breakdown})`;
}

function formatVariantSummary(name: string, report: WorkshopMixGradeReport): string {
  const reasons = formatReasonSummary(report.reasons);
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptMixCount},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},firstVis=${report.scenarios.firstPresetVisibleOk},end=${report.scenarios.endpointsOk},r49=${report.scenarios.falseRoundedTie49Ok},t50=${report.scenarios.trueTie50Ok},r51=${report.scenarios.falseRoundedTie51Ok},wrong=${report.scenarios.strictWrongMixes.length},ties=${report.scenarios.wrongTieMixes.length},lastB=${report.scenarios.strictlyLastRecommendedMixes.length},dyn=${report.scenarios.dynamicPicturesOk}) | inspect25=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepX=${report.digits.mixPreservedOk}) | choices=${report.choices.passed}(undoX=${report.choices.mixPreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
}

describe("invented-workshop-mix whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working workshop-mix applet and rejects pooled-rate, rounded-ranking, offscreen-winner, and wrong Format A confirmation variants for exact errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-workshop-mix")
        .decision as unknown as WorkshopAuthorDecision;
      const grading = buildWorkshopMixGradingSpec(loadDecisionGrading("invented-workshop-mix"));
      const originalSinglePickTarget = "Format C (Case Clinic)";
      const singleTargetGrading: WorkshopMixGradingSpec = {
        ...grading,
        pickTargetLabels: [originalSinglePickTarget],
      };
      const singleTargetVariants = new Set<AppletVariant>(["decoy", "rounded-decoy", "offscreen-winner"]);

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildWorkshopMixAppletHtml(authorDecision, "working"),
        decoy: buildWorkshopMixAppletHtml(authorDecision, "decoy"),
        "rounded-decoy": buildWorkshopMixAppletHtml(authorDecision, "rounded-decoy"),
        "offscreen-winner": buildWorkshopMixAppletHtml(authorDecision, "offscreen-winner"),
        "wrong-format-a-pick": buildWorkshopMixAppletHtml(authorDecision, "wrong-format-a-pick"),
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

      const all101Mixes = Array.from({ length: 101 }, (_, i) => i);
      const nonTieMixes = all101Mixes.filter((x) => x !== 50);
      const expectedDecoyReasons = buildExpectedDecoyReasons(singleTargetGrading, originalSinglePickTarget);
      const expectedRoundedFalseTieMixes: readonly number[] = [42, 43, 44, 45, 48, 49, 51, 52, 56, 57, 58];
      const expectedRoundedDecoyReasons = buildExpectedRoundedDecoyReasons(
        singleTargetGrading,
        new Set(expectedRoundedFalseTieMixes),
      );
      const expectedWrongFormatAPickReasons = ["confirmation-mismatch:Format A (Guided Lab)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "decoy",
          "rounded-decoy",
          "offscreen-winner",
          "wrong-format-a-pick",
        ];
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          `${base}/working`,
          `${base}/decoy`,
          `${base}/rounded-decoy`,
          `${base}/offscreen-winner`,
          `${base}/wrong-format-a-pick`,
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
          grade: (page, variant) =>
            gradeWorkshopMixApplet(page, singleTargetVariants.has(variant) ? singleTargetGrading : grading),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "workshop-mix-applet-grader")) {
          const working = results.find((entry) => entry.item === "working")?.report;
          const decoy = results.find((entry) => entry.item === "decoy")?.report;
          const roundedDecoy = results.find((entry) => entry.item === "rounded-decoy")?.report;
          const offscreenWinner = results.find((entry) => entry.item === "offscreen-winner")?.report;
          const wrongFormatAPick = results.find((entry) => entry.item === "wrong-format-a-pick")?.report;
          const roundedFalseTieMixes = roundedDecoy
            ? [...roundedDecoy.scenarios.strictWrongMixes].sort((a, b) => a - b)
            : [];

          console.log(
            [
              `[workshop-mix-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report)),
              `  rounded-decoy falseTies=[${roundedFalseTieMixes.join(",")}]`,
            ].join("\n"),
          );

          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(roundedDecoy).toBeDefined();
          expect(offscreenWinner).toBeDefined();
          expect(wrongFormatAPick).toBeDefined();
          if (!working || !decoy || !roundedDecoy || !offscreenWinner || !wrongFormatAPick) continue;

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.scenarios.steps).toHaveLength(101);
          expect(working.scenarios.sweptMixCount).toBe(101);
          expect(working.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(working.scenarios.baselineActiveWalkOk).toBe(true);
          expect(working.scenarios.firstPresetVisibleOk).toBe(true);
          expect(working.scenarios.endpointsOk).toBe(true);
          expect(working.scenarios.falseRoundedTie49Ok).toBe(true);
          expect(working.scenarios.trueTie50Ok).toBe(true);
          expect(working.scenarios.falseRoundedTie51Ok).toBe(true);
          expect(working.scenarios.bandSwitchesOk).toBe(true);
          expect(working.scenarios.strictWrongMixes).toEqual([]);
          expect(working.scenarios.wrongTieMixes).toEqual([]);
          expect(working.scenarios.strictlyLastRecommendedMixes).toEqual([]);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(3);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.mixPreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.scenarios.sweptMixCount).toBe(101);
          expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(decoy.scenarios.firstPresetVisibleOk).toBe(false);
          expect(decoy.scenarios.endpointsOk).toBe(false);
          expect(decoy.scenarios.falseRoundedTie49Ok).toBe(false);
          expect(decoy.scenarios.trueTie50Ok).toBe(false);
          expect(decoy.scenarios.falseRoundedTie51Ok).toBe(false);
          expect(decoy.scenarios.bandSwitchesOk).toBe(false);
          expect([...decoy.scenarios.strictWrongMixes].sort((a, b) => a - b)).toEqual(nonTieMixes);
          expect([...decoy.scenarios.wrongTieMixes].sort((a, b) => a - b)).toEqual([50]);
          expect([...decoy.scenarios.strictlyLastRecommendedMixes].sort((a, b) => a - b)).toEqual(all101Mixes);
          expect(decoy.inspect.passed).toBe(true);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(1);
          expect(decoy.choices.steps[0]?.eventMatched).toBe(true);
          expect(decoy.choices.steps[0]?.confirmationMatched).toBe(true);
          expect(decoy.choices.mixPreservedAfterUndoOk).toBe(true);
          expect(decoy.choices.activeRecommendationAfterUndoOk).toBe(false);
          expect(decoy.choices.passed).toBe(false);
          expect(decoy.reasons).toEqual(expectedDecoyReasons);

          const roundedStep49 = roundedDecoy.scenarios.steps.find((step) => step.beginnerSharePct === 49);
          const roundedStep50 = roundedDecoy.scenarios.steps.find((step) => step.beginnerSharePct === 50);
          const roundedStep51 = roundedDecoy.scenarios.steps.find((step) => step.beginnerSharePct === 51);
          expect(roundedDecoy.passed).toBe(false);
          expect(roundedDecoy.hasHorizontalOverflow).toBe(false);
          expect(roundedDecoy.lead.passed).toBe(true);
          expect(roundedDecoy.pictures.geometryOk).toBe(true);
          expect(roundedDecoy.pictures.distinctPictureCount).toBe(3);
          expect(roundedDecoy.pictures.metricsOk).toBe(true);
          expect(roundedDecoy.pictures.passed).toBe(true);
          expect(roundedDecoy.scenarios.sweptMixCount).toBe(101);
          expect(roundedDecoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(roundedDecoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(roundedDecoy.scenarios.firstPresetVisibleOk).toBe(true);
          expect(roundedDecoy.scenarios.endpointsOk).toBe(true);
          expect(roundedDecoy.scenarios.falseRoundedTie49Ok).toBe(false);
          expect(roundedDecoy.scenarios.trueTie50Ok).toBe(true);
          expect(roundedDecoy.scenarios.falseRoundedTie51Ok).toBe(false);
          expect(roundedDecoy.scenarios.bandSwitchesOk).toBe(false);
          expect(roundedDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(roundedStep49?.winnerOk).toBe(false);
          expect(roundedStep49?.dynamicPicturesOk).toBe(false);
          expect(roundedStep49?.tableOk).toBe(true);
          expect(roundedStep50?.ok).toBe(true);
          expect(roundedStep50?.tieOk).toBe(true);
          expect(roundedStep50?.dynamicPicturesOk).toBe(true);
          expect(roundedStep51?.winnerOk).toBe(false);
          expect(roundedStep51?.dynamicPicturesOk).toBe(false);
          expect(roundedStep51?.tableOk).toBe(true);
          expect(roundedFalseTieMixes).toEqual([...expectedRoundedFalseTieMixes]);
          expect(roundedDecoy.scenarios.wrongTieMixes).toEqual([]);
          expect(roundedDecoy.scenarios.strictlyLastRecommendedMixes).toEqual([]);
          expect(roundedDecoy.inspect.passed).toBe(true);
          expect(roundedDecoy.digits.passed).toBe(true);
          expect(roundedDecoy.choices.steps).toHaveLength(1);
          expect(roundedDecoy.choices.passed).toBe(true);
          expect(roundedDecoy.choices.mixPreservedAfterUndoOk).toBe(true);
          expect(roundedDecoy.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(roundedDecoy.reasons).toEqual(expectedRoundedDecoyReasons);

          expect(offscreenWinner.passed).toBe(false);
          expect(offscreenWinner.reasons).toEqual(["scenarios:consequence-out-of-view"]);
          expect(offscreenWinner.hasHorizontalOverflow).toBe(false);
          expect(offscreenWinner.lead.passed).toBe(true);
          expect(offscreenWinner.pictures.passed).toBe(true);
          expect(offscreenWinner.scenarios.passed).toBe(false);
          expect(offscreenWinner.scenarios.firstPresetVisibleOk).toBe(false);
          expect(offscreenWinner.scenarios.sweptMixCount).toBe(101);
          expect(offscreenWinner.scenarios.steps.every((step) => step.ok)).toBe(true);
          expect(offscreenWinner.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(offscreenWinner.scenarios.baselineActiveWalkOk).toBe(true);
          expect(offscreenWinner.scenarios.endpointsOk).toBe(true);
          expect(offscreenWinner.scenarios.falseRoundedTie49Ok).toBe(true);
          expect(offscreenWinner.scenarios.trueTie50Ok).toBe(true);
          expect(offscreenWinner.scenarios.falseRoundedTie51Ok).toBe(true);
          expect(offscreenWinner.scenarios.bandSwitchesOk).toBe(true);
          expect(offscreenWinner.scenarios.dynamicPicturesOk).toBe(true);
          expect(offscreenWinner.scenarios.strictWrongMixes).toEqual([]);
          expect(offscreenWinner.scenarios.wrongTieMixes).toEqual([]);
          expect(offscreenWinner.scenarios.strictlyLastRecommendedMixes).toEqual([]);
          expect(offscreenWinner.inspect.passed).toBe(true);
          expect(offscreenWinner.digits.passed).toBe(true);
          expect(offscreenWinner.choices.steps).toHaveLength(1);
          expect(offscreenWinner.choices.passed).toBe(true);

          expect(wrongFormatAPick.passed).toBe(false);
          expect(wrongFormatAPick.hasHorizontalOverflow).toBe(false);
          expect(wrongFormatAPick.lead.passed).toBe(true);
          expect(wrongFormatAPick.pictures.passed).toBe(true);
          expect(wrongFormatAPick.scenarios.passed).toBe(true);
          expect(wrongFormatAPick.inspect.passed).toBe(true);
          expect(wrongFormatAPick.digits.passed).toBe(true);
          expect(wrongFormatAPick.choices.passed).toBe(false);
          expect(wrongFormatAPick.choices.mixPreservedAfterUndoOk).toBe(true);
          expect(wrongFormatAPick.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(wrongFormatAPick.choices.steps).toHaveLength(3);
          expect(wrongFormatAPick.choices.steps[0]?.ok).toBe(true);
          expect(wrongFormatAPick.choices.steps[1]?.ok).toBe(true);
          expect(wrongFormatAPick.choices.steps[2]?.eventMatched).toBe(true);
          expect(wrongFormatAPick.choices.steps[2]?.confirmationMatched).toBe(false);
          expect(wrongFormatAPick.choices.steps[2]?.undoOk).toBe(true);
          expect(wrongFormatAPick.choices.steps[2]?.ok).toBe(false);
          expect(wrongFormatAPick.reasons).toEqual(expectedWrongFormatAPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("workshop-mix", () => {
  const grading = buildWorkshopMixGradingSpec(loadDecisionGrading("invented-workshop-mix"));
  const stakesText =
    "Why pooling historical counts misleads: Format B (Open Studio) leads pooled totals at 96/110 (87.27%) despite trailing Format A (Guided Lab) in both groups (70% vs 80% beginners, 89% vs 90% experienced) and finishing last at 74.75% for default X = 75% (matching 0 of 101 mixes; strictly last on all 101).";
  const baselineLead =
    "Baseline recommendation (at X = 75%): Format A (Guided Lab) is recommended at 82.50% (60.00% + 22.50%) ahead of Format C (Case Clinic) at 80.50% and Format B (Open Studio) at 74.75%, kept visibly separate from the active recommendation as X changes.";
  const bandsText =
    "Three winner bands (X = 0%–100%, exact arithmetic before rounding, no tie breaker): Format C wins 0%–49%; Format A & Format C tie at 50% (85.00%); Format A wins 51%–100%.";
  const baselineLineText =
    "Baseline recommendation (X = 75%): Format A (Guided Lab) — 82.50% projected completion (60.00% beginners + 22.50% experienced; historical pooled 84.00%).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const b0 = patternAt(grading.leadChecks.bands, 0, "bands");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(text, grading.baselineBeginnerSharePct, grading.gradingKey.truth.recommended, grading.baselineExpectedRate);
  return [
    { label: "stakes[0]", token: "96/110", nearMiss: "196/110", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "96/110", nearMiss: "96/1100", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "87.27%", nearMiss: "187.27%", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "70%", nearMiss: "170%", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "89%", nearMiss: "189%", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "0 of 101", nearMiss: "10 of 101", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "0 of 101", nearMiss: "0 of 1010", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "all 101", nearMiss: "all 1010", check: s1, validText: stakesText },
    { label: "stakes[2]", token: "82.50%", nearMiss: "182.50%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "80.50%", nearMiss: "180.50%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "74.75%", nearMiss: "174.75%", check: s2, validText: baselineLead },
    { label: "baselineDistinction", token: "82.50%", nearMiss: "182.50%", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "bands[0]", token: "0%–100%", nearMiss: "10%–100%", check: b0, validText: bandsText },
    { label: "baselineLineMatches", token: "82.50%", nearMiss: "1,082.50%", check: checkBaselineLine, validText: baselineLineText },
  ];
});
