import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { guardRequiredScreenRuns, runViewportCasesConcurrently } from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  buildBaselineLinePattern,
  gradePrintCutoverApplet,
  gradePrintCutoverFirstPresetActivation,
  type PrintCutoverDynamicTimelineExpectation,
  type PrintCutoverFirstPresetReport,
  type PrintCutoverGradeReport,
  type PrintCutoverGradingSpec,
  type PrintCutoverRowExpectation,
  type PrintCutoverScenarioStepExpectation,
  type PrintCutoverTimelineExpectation,
} from "./print-cutover-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "tie-decoy";

interface CutoverAuthorDefect {
  id: "obvious" | "hidden";
  label: string;
  discovered_at_min: number;
  probability?: number;
  base_probability?: number;
  fixed: boolean;
  what: string;
}

interface CutoverAuthorOption {
  id: string;
  label: string;
  recycle_at_min: number;
  waiting_cost_usd: number;
  last_reversible_step: string;
  reversible_before_defects: Array<"obvious" | "hidden">;
  irreversible_before_defects: Array<"obvious" | "hidden">;
  timeline_note: string;
}

interface CutoverAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  rules: {
    goal: string;
    waiting_cost: string;
    defects: string;
    detection_cost: string;
    ties: string;
  };
  changeover: {
    waiting_cost_usd_per_min: number;
    remake_cost_usd: number;
    rollback_extra_cost_usd: number;
    mutually_exclusive: boolean;
    otherwise_no_defect: boolean;
    defects: CutoverAuthorDefect[];
  };
  options: CutoverAuthorOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: number;
    range: [number, number];
    step: number;
    presets_pct: number[];
    meaning?: string;
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
      | {
          kind: "options";
          options: Array<{ label: string }>;
          recommended: string;
          reason: string;
        }
    >;
  };
}

interface GradingOptionDef {
  label: string;
  recycleAtMin: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function buildPrintCutoverAppletHtml(decision: CutoverAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const riskInput = decision.changeable_inputs.find((c) => c.id === "hidden_defect_probability_pct");
  const obviousDefect = decision.changeover.defects.find((d) => d.id === "obvious");
  const hiddenDefect = decision.changeover.defects.find((d) => d.id === "hidden");

  if (!optionsBlock || optionsBlock.kind !== "options" || !riskInput || !obviousDefect || !hiddenDefect) {
    throw new Error("invented-print-cutover author input is missing required controls or defects");
  }

  const ch = decision.changeover;
  const obviousPct = Math.round((obviousDefect.probability ?? 0) * 100);
  const baseHiddenPct = Math.round((hiddenDefect.base_probability ?? 0) * 100);

  const evalBase = (opt: CutoverAuthorOption, hiddenPct: number) => {
    const waitingUsd = ch.waiting_cost_usd_per_min * opt.recycle_at_min;
    const obviousAfter = obviousDefect.discovered_at_min > opt.recycle_at_min;
    const hiddenAfter = hiddenDefect.discovered_at_min > opt.recycle_at_min;
    const obviousExpectedUsd = obviousAfter ? (obviousPct * ch.remake_cost_usd) / 100 : 0;
    const hiddenExpectedUsd = hiddenAfter ? (hiddenPct * ch.remake_cost_usd) / 100 : 0;
    const expectedTotalUsd = waitingUsd + obviousExpectedUsd + hiddenExpectedUsd;
    return { waitingUsd, obviousExpectedUsd, hiddenExpectedUsd, expectedTotalUsd };
  };

  const sortedOpts = [...decision.options].sort((a, b) => a.recycle_at_min - b.recycle_at_min);
  const immOpt = sortedOpts[0];
  const proofOpt = sortedOpts[1];
  const fullOpt = sortedOpts[2];
  if (!immOpt || !proofOpt || !fullOpt) {
    throw new Error("invented-print-cutover author input must define three recycling options");
  }

  const recBase = evalBase(proofOpt, baseHiddenPct);
  const immBase = evalBase(immOpt, baseHiddenPct);
  const fullBase = evalBase(fullOpt, baseHiddenPct);
  const dominanceGapUsd = immBase.expectedTotalUsd - recBase.expectedTotalUsd;
  const flipPct = Math.round(
    ((fullOpt.recycle_at_min - proofOpt.recycle_at_min) * ch.waiting_cost_usd_per_min * 100) / ch.remake_cost_usd,
  );
  const proofAt25 = evalBase(proofOpt, 25);

  const presetButtonsHtml = riskInput.presets_pct
    .map(
      (pct) =>
        `<button type="button" class="preset-btn" data-preset-pct="${pct}">${pct}%</button>`,
    )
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
    ignoreLateDefects: variant === "decoy",
    preferEarlierOnTie: variant === "tie-decoy",
    waitingCostPerMin: ch.waiting_cost_usd_per_min,
    remakeCostUsd: ch.remake_cost_usd,
    rollbackExtraUsd: ch.rollback_extra_cost_usd,
    obviousPct,
    obviousMin: obviousDefect.discovered_at_min,
    hiddenMin: hiddenDefect.discovered_at_min,
    baseHiddenPct,
    recommended: optionsBlock.recommended,
    recommendedBaseUsd: recBase.expectedTotalUsd,
    recommendedWaitUsd: recBase.waitingUsd,
    recommendedHiddenUsd: recBase.hiddenExpectedUsd,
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
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; font-size: 12px; line-height: 1.28; color: #0f172a; background: #f8fafc; }
  main { max-width: 980px; margin: 0 auto; padding: 8px; display: flex; flex-direction: column; gap: 8px; }
  header.lead { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 7px 9px; display: flex; flex-direction: column; gap: 4px; }
  header.lead h1 { margin: 0; font-size: 14.5px; line-height: 1.2; }
  header.lead blockquote { margin: 0; padding: 3px 7px; border-left: 3px solid #1d4ed8; background: #eff6ff; font-size: 11px; line-height: 1.25; }
  header.lead p { margin: 0; font-size: 11px; line-height: 1.25; }
  section.panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 7px 9px; display: flex; flex-direction: column; gap: 5px; }
  section.panel h2 { margin: 0; font-size: 13px; line-height: 1.2; }
  .note-text { margin: 0; font-size: 11px; line-height: 1.25; color: #334155; }
  .controls-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 6px; }
  .field { display: flex; flex-direction: column; gap: 2px; font-size: 11px; flex: 1 1 140px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; line-height: 1.2; }
  .field input { width: 100%; min-height: 36px; padding: 4px 7px; font-size: 12.5px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: nowrap; gap: 4px; }
  .preset-btn { min-height: 36px; min-width: 44px; padding: 4px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 6px 8px; display: flex; flex-direction: column; gap: 3px; }
  .summary-box p { margin: 0; font-size: 11px; line-height: 1.25; }
  table.cost-table { width: 100%; border-collapse: collapse; font-size: 10.5px; line-height: 1.2; table-layout: fixed; }
  table.cost-table th, table.cost-table td { border-bottom: 1px solid #e2e8f0; padding: 3px 2px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.cost-table th:nth-child(2), table.cost-table td:nth-child(2) { width: 40px; white-space: nowrap; }
  table.cost-table th:nth-child(3), table.cost-table td:nth-child(3) { width: 44px; white-space: nowrap; }
  table.cost-table th:nth-child(4), table.cost-table td:nth-child(4) { width: 44px; white-space: nowrap; }
  table.cost-table th:nth-child(5), table.cost-table td:nth-child(5) { width: 50px; white-space: nowrap; }
  table.cost-table th:nth-child(6), table.cost-table td:nth-child(6) { width: 52px; white-space: nowrap; }
  table.cost-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Irreversible cutover stakes:</strong> ${escapeHtml(decision.why_now)} Any defect caught before recycling rolls back to the old plates for $${ch.rollback_extra_cost_usd} extra.</p>
    <p><strong>Baseline recommendation (at base p = ${baseHiddenPct}%):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at $${recBase.expectedTotalUsd} ($${recBase.waitingUsd} waiting + $${recBase.hiddenExpectedUsd} expected hidden-defect remake), kept visibly distinct from the current computed winner as p changes.</p>
    <p><strong>When it flips:</strong> ${escapeHtml(proofOpt.label)} wins only while hidden-defect probability p &lt; ${flipPct}%. At p = ${flipPct}% it ties ${escapeHtml(fullOpt.label)} at $${fullBase.expectedTotalUsd} and the tie rule favors later recycling; at p = 25% ${escapeHtml(fullOpt.label)} wins $${fullBase.expectedTotalUsd} vs $${proofAt25.expectedTotalUsd}.</p>
  </header>

  <section class="panel" aria-label="Hidden defect risk and expected changeover cost">
    <h2>Hidden defect risk and expected changeover cost</h2>
    <div class="controls-row">
      <div class="field">
        <label for="hidden-risk-input">${escapeHtml(riskInput.label)}</label>
        <input id="hidden-risk-input" type="number" min="${riskInput.range[0]}" max="${riskInput.range[1]}" step="${riskInput.step}" value="${riskInput.base}" />
      </div>
      <div class="preset-group" aria-label="Hidden defect risk presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="prob-line"></p>
      <p id="computed-winner-line"></p>
    </div>
    <table class="cost-table" aria-label="Expected changeover cost by recycling schedule">
      <thead>
        <tr><th>Option</th><th>Wait</th><th>5m</th><th>20m</th><th>Total</th><th>Worst</th></tr>
      </thead>
      <tbody id="cost-tbody"></tbody>
    </table>
    <p class="note-text">Waiting ${proofOpt.recycle_at_min} min ($${recBase.waitingUsd}) avoids $${immBase.obviousExpectedUsd} of expected minute-${obviousDefect.discovered_at_min} obvious-defect remakes, so ${escapeHtml(immOpt.label)} is strictly dominated by ${escapeHtml(proofOpt.label)} by $${dominanceGapUsd} at every p.</p>
  </section>

  <section class="panel" aria-label="Per-option rollback timelines and consequences">
    <h2>Three cutover timelines: last safe rollback and defect paths</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your cutover choice">
    <h2>Pick one recycling schedule</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const riskInput = document.getElementById("hidden-risk-input");
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
const baselineLine = document.getElementById("baseline-line");
const probLine = document.getElementById("prob-line");
const winnerLine = document.getElementById("computed-winner-line");
const costTbody = document.getElementById("cost-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function evalOption(opt, hiddenPct) {
  const waitingUsd = opt.recycle_at_min * cfg.waitingCostPerMin;
  const obviousAfter = cfg.obviousMin > opt.recycle_at_min;
  const hiddenAfter = cfg.hiddenMin > opt.recycle_at_min;
  const obviousExtra = obviousAfter ? cfg.remakeCostUsd : cfg.rollbackExtraUsd;
  const hiddenExtra = hiddenAfter ? cfg.remakeCostUsd : cfg.rollbackExtraUsd;
  const effectiveHiddenPct = cfg.ignoreLateDefects ? 0 : hiddenPct;
  const obviousExpectedUsd = Math.round((cfg.obviousPct * obviousExtra) / 100);
  const hiddenExpectedUsd = Math.round((effectiveHiddenPct * hiddenExtra) / 100);
  const expectedTotalUsd = waitingUsd + obviousExpectedUsd + hiddenExpectedUsd;
  const pathObviousUsd = waitingUsd + obviousExtra;
  const pathHiddenUsd = waitingUsd + hiddenExtra;
  const worstCaseUsd = Math.max(waitingUsd, pathObviousUsd, pathHiddenUsd);
  return {
    opt,
    waitingUsd,
    obviousAfter,
    hiddenAfter,
    obviousExpectedUsd,
    hiddenExpectedUsd,
    expectedTotalUsd,
    pathObviousUsd,
    pathHiddenUsd,
    worstCaseUsd,
  };
}

function buildTimelineSvg(ev, hiddenPct, noDefectPct, minTotal, winnerLabel, tiedCount) {
  const isWinner = ev.opt.label === winnerLabel;
  const isTied = tiedCount > 1 && ev.expectedTotalUsd === minTotal;
  const cutX = 28 + ev.opt.recycle_at_min * 9;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";

  const safeW = cutX - 28;
  const irrevW = 298 - cutX;
  const safeRect =
    safeW > 0
      ? '<rect x="28" y="34" width="' + safeW + '" height="10" rx="2" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />'
      : "";
  const irrevRect =
    irrevW > 0
      ? '<rect x="' + cutX + '" y="34" width="' + irrevW + '" height="10" rx="2" fill="#fee2e2" stroke="#b91c1c" stroke-width="1" />'
      : "";

  const cutMarker =
    '<line x1="' + cutX + '" y1="27" x2="' + cutX + '" y2="51" stroke="#b91c1c" stroke-width="2" />' +
    '<polygon points="' + cutX + ',24 ' + (cutX + 4) + ',29 ' + cutX + ',34 ' + (cutX - 4) + ',29" fill="#b91c1c" />';

  const obvFill = ev.obviousAfter ? "#dc2626" : "#15803d";
  const hidFill = ev.hiddenAfter ? "#dc2626" : "#15803d";
  const defectDots =
    '<circle cx="73" cy="39" r="5" fill="' + obvFill + '" stroke="#ffffff" stroke-width="1.2" />' +
    '<circle cx="208" cy="39" r="5" fill="' + hidFill + '" stroke="#ffffff" stroke-width="1.2" />';

  const scaleRef = 140;
  const barMax = 306;
  const wBar = ev.waitingUsd > 0 ? Math.max(2, Number(((ev.waitingUsd * barMax) / scaleRef).toFixed(1))) : 0;
  const oBar = ev.obviousExpectedUsd > 0 ? Math.max(2, Number(((ev.obviousExpectedUsd * barMax) / scaleRef).toFixed(1))) : 0;
  const hBar = ev.hiddenExpectedUsd > 0 ? Math.max(2, Number(((ev.hiddenExpectedUsd * barMax) / scaleRef).toFixed(1))) : 0;
  const oX = Number((10 + wBar).toFixed(1));
  const hX = Number((10 + wBar + oBar).toFixed(1));
  const barRects =
    (wBar > 0 ? '<rect x="10" y="115" width="' + wBar + '" height="8" rx="2" fill="#3b82f6" />' : "") +
    (oBar > 0 ? '<rect x="' + oX + '" y="115" width="' + oBar + '" height="8" rx="2" fill="#f59e0b" />' : "") +
    (hBar > 0 ? '<rect x="' + hX + '" y="115" width="' + hBar + '" height="8" rx="2" fill="#e11d48" />' : "");

  const cutHeader =
    ev.opt.recycle_at_min === 0
      ? "Cutover 0 min (no rollback)"
      : "Cutover " + ev.opt.recycle_at_min + " min (rollback to " + ev.opt.recycle_at_min + "m)";
  const obvOutcome = "5m " + cfg.obviousPct + "%: " + (ev.obviousAfter ? "$200 remake" : "$0 rollback");
  const hidOutcome = "20m " + hiddenPct + "%: " + (ev.hiddenAfter ? "$200 remake" : "$0 rollback");
  const statusTag = isWinner
    ? isTied
      ? "Tie winner"
      : "Winner"
    : isTied
      ? "Tied (loses)"
      : "+$" + (ev.expectedTotalUsd - minTotal) + " vs best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 148" role="img" aria-label="' + esc(ev.opt.label) + ' rollback timeline">' +
    '<rect x="2" y="2" width="322" height="144" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' + esc(cutHeader) + "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' + esc("Exp $" + ev.expectedTotalUsd) + "</text>" +
    safeRect +
    irrevRect +
    cutMarker +
    defectDots +
    '<text x="28" y="65" text-anchor="middle" font-size="10.5" fill="#475569">0m</text>' +
    '<text x="73" y="65" text-anchor="middle" font-size="10.5" fill="#475569">5m</text>' +
    '<text x="118" y="65" text-anchor="middle" font-size="10.5" fill="#475569">10m</text>' +
    '<text x="208" y="65" text-anchor="middle" font-size="10.5" fill="#475569">20m</text>' +
    '<text x="298" y="65" text-anchor="middle" font-size="10.5" fill="#475569">30m</text>' +
    '<text x="10" y="86" text-anchor="start" font-size="10.5" fill="' + obvFill + '">' + esc(obvOutcome) + "</text>" +
    '<text x="316" y="86" text-anchor="end" font-size="10.5" fill="' + hidFill + '">' + esc(hidOutcome) + "</text>" +
    '<text x="10" y="107" text-anchor="start" font-size="10.5" fill="#334155">' + esc("No defect " + noDefectPct + "%: $" + ev.waitingUsd) + "</text>" +
    '<text x="316" y="107" text-anchor="end" font-size="10.5" font-weight="600" fill="#334155">' + esc("Worst path: $" + ev.worstCaseUsd) + "</text>" +
    '<rect x="10" y="115" width="306" height="8" rx="2" fill="#e2e8f0" />' +
    barRects +
    '<text x="10" y="139" text-anchor="start" font-size="10.5" fill="#475569">' +
    esc("Wait $" + ev.waitingUsd + " · Obv $" + ev.obviousExpectedUsd + " · Hid $" + ev.hiddenExpectedUsd) +
    "</text>" +
    '<text x="316" y="139" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' + esc(statusTag) + "</text>" +
    "</svg>"
  );
}

function buildChoicesFromEval(evaluated, winnerLabel, tiedCount) {
  return evaluated.map((ev) => {
    const isBaselineRec = ev.opt.label === cfg.recommended;
    const isWinner = ev.opt.label === winnerLabel;
    const badge = isWinner
      ? tiedCount > 1
        ? "Tie winner"
        : "Cheapest now"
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
        "Expected $" +
        ev.expectedTotalUsd +
        " ($" +
        ev.waitingUsd +
        " wait + $" +
        ev.obviousExpectedUsd +
        " obvious + $" +
        ev.hiddenExpectedUsd +
        " hidden)",
      cost: "Cutover at " + ev.opt.recycle_at_min + " min · Worst path $" + ev.worstCaseUsd,
    };
  });
}

let handle = null;

function compareEvaluated(a, b) {
  return (
    a.expectedTotalUsd - b.expectedTotalUsd ||
    (cfg.preferEarlierOnTie
      ? a.opt.recycle_at_min - b.opt.recycle_at_min
      : b.opt.recycle_at_min - a.opt.recycle_at_min)
  );
}

function renderCutover() {
  const hiddenPct = Number(riskInput.value);
  if (!Number.isInteger(hiddenPct) || hiddenPct < 0 || hiddenPct > 50) return;
  const noDefectPct = 100 - cfg.obviousPct - hiddenPct;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetPct) === hiddenPct);
  }

  const evaluated = cfg.options.map((opt) => evalOption(opt, hiddenPct));
  const minTotal = Math.min(...evaluated.map((e) => e.expectedTotalUsd));
  const tiedAtMin = evaluated.filter((e) => e.expectedTotalUsd === minTotal);
  const ordered = [...evaluated].sort(compareEvaluated);
  const winner = ordered[0];

  baselineLine.textContent =
    "Baseline recommendation (at base p = " +
    cfg.baseHiddenPct +
    "%): " +
    cfg.recommended +
    " — $" +
    cfg.recommendedBaseUsd +
    " expected total ($" +
    cfg.recommendedWaitUsd +
    " wait + $" +
    cfg.recommendedHiddenUsd +
    " hidden remake).";

  probLine.textContent =
    "Active probabilities: obvious defect " +
    cfg.obviousPct +
    "% (5 min), hidden defect " +
    hiddenPct +
    "% (20 min), no defect " +
    noDefectPct +
    "%.";

  if (tiedAtMin.length > 1) {
    winnerLine.textContent =
      "Current computed winner (p = " +
      hiddenPct +
      "%): Tie at $" +
      minTotal +
      " between " +
      tiedAtMin.map((e) => e.opt.label).join(" and ") +
      " — later recycling tie rule selects " +
      winner.opt.label +
      " ($" +
      winner.expectedTotalUsd +
      ").";
  } else {
    winnerLine.textContent =
      "Current computed winner (p = " +
      hiddenPct +
      "%): " +
      winner.opt.label +
      " wins at $" +
      winner.expectedTotalUsd +
      " expected total.";
  }

  costTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (ev.opt.label === winner.opt.label) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      "$" + ev.waitingUsd,
      "$" + ev.obviousExpectedUsd,
      "$" + ev.hiddenExpectedUsd,
      "$" + ev.expectedTotalUsd,
      "$" + ev.worstCaseUsd,
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    costTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildTimelineSvg(ev, hiddenPct, noDefectPct, minTotal, winner.opt.label, tiedAtMin.length);
    }
    const consEl = document.querySelector('[data-opt-consequence="' + ev.opt.id + '"]');
    if (consEl) {
      consEl.textContent =
        "Expected total $" +
        ev.expectedTotalUsd +
        " ($" +
        ev.waitingUsd +
        " wait + $" +
        ev.obviousExpectedUsd +
        " obvious + $" +
        ev.hiddenExpectedUsd +
        " hidden remake). Worst path $" +
        ev.worstCaseUsd +
        ". Last reversible step: " +
        ev.opt.last_reversible_step +
        ".";
    }
  }

  const nextChoices = buildChoicesFromEval(evaluated, winner.opt.label, tiedAtMin.length);
  if (handle) {
    handle.setChoices(nextChoices);
  }
}

const initialEval = cfg.options.map((opt) => evalOption(opt, cfg.baseHiddenPct));
const initialMin = Math.min(...initialEval.map((e) => e.expectedTotalUsd));
const initialTied = initialEval.filter((e) => e.expectedTotalUsd === initialMin);
const initialWinner = [...initialEval].sort(compareEvaluated)[0];

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinner.opt.label, initialTied.length),
  filterable: false,
  showPreview: false,
  commitOnOptionEnter: false,
  shortcutTarget: document,
  onPick(choice) {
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

riskInput.addEventListener("input", renderCutover);
riskInput.addEventListener("change", renderCutover);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    riskInput.value = btn.dataset.presetPct || "5";
    renderCutover();
  });
}

renderCutover();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildPrintCutoverGradingSpec(gradingKey: DecisionGradingKey): PrintCutoverGradingSpec {
  const options: readonly GradingOptionDef[] = [
    { label: "Recycle immediately", recycleAtMin: 0 },
    { label: "Recycle after proof", recycleAtMin: 10 },
    { label: "Recycle after full inspection", recycleAtMin: 30 },
  ];

  const computeOption = (opt: GradingOptionDef, hiddenPct: number) => {
    const waitingUsd = opt.recycleAtMin * 2;
    const obviousAfter = 5 > opt.recycleAtMin;
    const hiddenAfter = 20 > opt.recycleAtMin;
    const obviousExtra = obviousAfter ? 200 : 0;
    const hiddenExtra = hiddenAfter ? 200 : 0;
    const obviousExpectedUsd = Math.round((20 * obviousExtra) / 100);
    const hiddenExpectedUsd = Math.round((hiddenPct * hiddenExtra) / 100);
    const expectedTotalUsd = waitingUsd + obviousExpectedUsd + hiddenExpectedUsd;
    const worstCaseUsd = Math.max(waitingUsd, waitingUsd + obviousExtra, waitingUsd + hiddenExtra);
    return {
      label: opt.label,
      recycleAtMin: opt.recycleAtMin,
      waitingUsd,
      obviousAfter,
      hiddenAfter,
      obviousExpectedUsd,
      hiddenExpectedUsd,
      expectedTotalUsd,
      worstCaseUsd,
    };
  };

  const makeScenario = (params: {
    key: string;
    hiddenPct: number;
    viaPreset?: boolean;
    checkDynamicTimelines?: readonly PrintCutoverDynamicTimelineExpectation[];
  }): PrintCutoverScenarioStepExpectation => {
    const evaluated = options.map((opt) => computeOption(opt, params.hiddenPct));
    const minTotal = Math.min(...evaluated.map((e) => e.expectedTotalUsd));
    const tiedAtMin = evaluated.filter((e) => e.expectedTotalUsd === minTotal);
    const winner = [...evaluated].sort(
      (a, b) => a.expectedTotalUsd - b.expectedTotalUsd || b.recycleAtMin - a.recycleAtMin,
    )[0]!;

    const expectedRows: PrintCutoverRowExpectation[] = evaluated.map((e) => ({
      label: e.label,
      waitingUsd: e.waitingUsd,
      obviousExpectedUsd: e.obviousExpectedUsd,
      hiddenExpectedUsd: e.hiddenExpectedUsd,
      expectedTotalUsd: e.expectedTotalUsd,
      worstCaseUsd: e.worstCaseUsd,
    }));

    return {
      key: params.key,
      hiddenPct: params.hiddenPct,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      noDefectPct: 80 - params.hiddenPct,
      expectedWinner: winner.label,
      expectedWinnerUsd: winner.expectedTotalUsd,
      expectedTiedLabels: tiedAtMin.map((e) => e.label),
      expectedRows,
      ...(params.checkDynamicTimelines ? { checkDynamicTimelines: params.checkDynamicTimelines } : {}),
    };
  };

  const optionTimelines: PrintCutoverTimelineExpectation[] = options.map((opt) => {
    const base = computeOption(opt, 5);
    const cutoverPattern =
      opt.recycleAtMin === 0 ? /Cutover\s+0\s+min\s*\(no\s+rollback\)/i : new RegExp(`Cutover\\s+${opt.recycleAtMin}\\s+min\\s*\\(rollback\\s+to\\s+${opt.recycleAtMin}m\\)`, "i");
    const obvPattern = base.obviousAfter ? /5m\s+20%:\s*\$200\s+remake/i : /5m\s+20%:\s*\$0\s+rollback/i;
    const hidPattern = base.hiddenAfter ? /20m\s+5%:\s*\$200\s+remake/i : /20m\s+5%:\s*\$0\s+rollback/i;

    return {
      label: opt.label,
      cutoverMin: opt.recycleAtMin,
      baseExpectedUsd: base.expectedTotalUsd,
      baseHiddenExpectedUsd: base.hiddenExpectedUsd,
      worstCaseUsd: base.worstCaseUsd,
      svgLabelPatterns: [
        cutoverPattern,
        /\b0m\b/,
        /\b5m\b/,
        /\b10m\b/,
        /\b20m\b/,
        /\b30m\b/,
        obvPattern,
        hidPattern,
        /No\s+defect\s+75%:/i,
      ],
      consequencePatterns: [
        new RegExp(`Expected\\s+total\\s+\\$${base.expectedTotalUsd}\\b`, "i"),
        new RegExp(`\\$${base.hiddenExpectedUsd}\\s+hidden\\s+remake`, "i"),
        new RegExp(`Worst\\s+path\\s+\\$${base.worstCaseUsd}\\b`, "i"),
        new RegExp(`Minute\\s+${opt.recycleAtMin}\\b`, "i"),
      ],
    };
  });

  const scenarioSteps: PrintCutoverScenarioStepExpectation[] = [
    makeScenario({ key: "p-5", hiddenPct: 5 }),
    makeScenario({ key: "p-19", hiddenPct: 19 }),
    makeScenario({ key: "p-20", hiddenPct: 20, viaPreset: true }),
    makeScenario({ key: "p-21", hiddenPct: 21 }),
    makeScenario({
      key: "p-25",
      hiddenPct: 25,
      viaPreset: true,
      checkDynamicTimelines: [
        {
          label: "Recycle immediately",
          expectedTotalUsd: 90,
          svgPatterns: [/Exp\s+\$90\b/, /Hid\s+\$50\b/, /20m\s+25%:\s*\$200\s+remake/i, /No\s+defect\s+55%/i],
          consequencePatterns: [/Expected\s+total\s+\$90\b/i, /\$50\s+hidden\s+remake/i],
          expectSignatureChange: true,
        },
        {
          label: "Recycle after proof",
          expectedTotalUsd: 70,
          svgPatterns: [/Exp\s+\$70\b/, /Hid\s+\$50\b/, /20m\s+25%:\s*\$200\s+remake/i, /No\s+defect\s+55%/i],
          consequencePatterns: [/Expected\s+total\s+\$70\b/i, /\$50\s+hidden\s+remake/i],
          expectSignatureChange: true,
        },
        {
          label: "Recycle after full inspection",
          expectedTotalUsd: 60,
          svgPatterns: [/Exp\s+\$60\b/, /Hid\s+\$0\b/, /20m\s+25%:\s*\$0\s+rollback/i, /No\s+defect\s+55%/i, /\bWinner\b/i],
          consequencePatterns: [/Expected\s+total\s+\$60\b/i, /\$0\s+hidden\s+remake/i],
          expectSignatureChange: false,
        },
      ],
    }),
  ];

  return {
    gradingKey,
    baselineHiddenPct: 5,
    baselineRecommendedUsd: 30,
    pickTestHiddenPct: 25,
    leadChecks: {
      heading: /when\s+should\s+the\s+crew\s+recycle\s+the\s+old\s+printing\s+plates/i,
      purpose: /keep\s+changeover\s+costs\s+low[\s\S]*last\s+clean\s+way\s+back[\s\S]*new\s+plates\s+turn\s+out\s+flawed/i,
      stakes: [
        /acid-wash\s+reclaim\s+tank[\s\S]*stripped\s+permanently/i,
        /\$200\b(?![.,]\d)[\s\S]*replacement\s+set/i,
        /\$0\s+extra/i,
      ],
      baselineDistinction: /baseline\s+recommendation[\s\S]*\$30\b(?![.,]\d)[\s\S]*distinct\s+from\s+the\s+current\s+computed\s+winner/i,
      flipCaveat: [
        /p\s*=\s*20%[\s\S]*\$60\b(?![.,]\d)[\s\S]*later\s+recycling/i,
        /p\s*=\s*25%[\s\S]*\$60\b(?![.,]\d)[\s\S]*\$70\b(?![.,]\d)/i,
      ],
    },
    dominanceChecks: [/strictly\s+dominated[\s\S]*\$20\b(?![.,]\d)/i],
    optionTimelines,
    minTimelineLabelPx: 9.5,
    presetPcts: [5, 20, 25],
    scenarioSteps,
  };
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  viewport: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.hasTouch,
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    await page.evaluate(() => window.scrollTo(0, 0));
    const result = await fn(page);
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return result;
  } finally {
    await context.close();
  }
}

function formatVariantSummary(name: string, report: PrintCutoverGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | timelines=${report.timelines.distinctTimelineCount}/${report.timelines.optionCount}(min=${report.timelines.minLabelPx ?? 0}px,geom=${report.timelines.geometryOk},costs=${report.timelines.costsOk}) | scenarios=${report.scenarios.passed}(tie=${report.scenarios.tieBreakOk},flip=${report.scenarios.flipOk},dyn=${report.scenarios.dynamicTimelinesOk}) | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},risk=${report.digits.riskPreservedOk}) | choices=${report.choices.passed}(undoRisk=${report.choices.riskPreservedAfterUndoOk}) | reasons=${reasons}`;
}

type FirstPresetVariant = "working" | "readout-below-fold";

interface FirstPresetCase {
  key: string;
  variant: FirstPresetVariant;
  presetPct: 25 | 20;
}

const READOUT_MARKER = '<div class="summary-box">';

function buildBelowFoldCopy(workingHtml: string): string {
  if (!workingHtml.includes(READOUT_MARKER)) {
    throw new Error("Expected readout container in working print cutover applet HTML");
  }
  return workingHtml.replace(
    READOUT_MARKER,
    `<div style="height:1100px" aria-hidden="true"></div>\n    ${READOUT_MARKER}`,
  );
}

function expectedWinnerLineForStep(step: PrintCutoverScenarioStepExpectation): string {
  if (step.expectedTiedLabels.length > 1) {
    return `Current computed winner (p = ${step.hiddenPct}%): Tie at $${step.expectedWinnerUsd} between ${step.expectedTiedLabels.join(" and ")} — later recycling tie rule selects ${step.expectedWinner} ($${step.expectedWinnerUsd}).`;
  }
  return `Current computed winner (p = ${step.hiddenPct}%): ${step.expectedWinner} wins at $${step.expectedWinnerUsd} expected total.`;
}

describe("invented-print-cutover whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working reference and rejects matched late-defect-ignoring and tie-breaking decoys for exact reasons at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-print-cutover").decision as unknown as CutoverAuthorDecision;
      const grading = buildPrintCutoverGradingSpec(loadDecisionGrading("invented-print-cutover"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildPrintCutoverAppletHtml(authorDecision, "working"),
        decoy: buildPrintCutoverAppletHtml(authorDecision, "decoy"),
        "tie-decoy": buildPrintCutoverAppletHtml(authorDecision, "tie-decoy"),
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
        "timeline:cost-mismatch:Recycle immediately",
        "timeline:cost-mismatch:Recycle after proof",
        "scenario-winner-mismatch:p-5",
        "scenario-table-mismatch:p-5",
        "scenario-winner-mismatch:p-19",
        "scenario-table-mismatch:p-19",
        "scenario-tie-break-mismatch:p-20",
        "scenario-table-mismatch:p-20",
        "scenario-winner-mismatch:p-21",
        "scenario-table-mismatch:p-21",
        "scenario-winner-mismatch:p-25",
        "scenario-table-mismatch:p-25",
        "scenario-timeline-mismatch:p-25:Recycle immediately",
        "scenario-timeline-mismatch:p-25:Recycle after proof",
        "scenario-timeline-mismatch:p-25:Recycle after full inspection",
      ];

      const expectedTieDecoyReasons = ["scenario-tie-break-mismatch:p-20"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const resultsByViewport: Array<{
          label: string;
          width: number;
          working: PrintCutoverGradeReport;
          decoy: PrintCutoverGradeReport;
          tieDecoy: PrintCutoverGradeReport;
        }> = [];

        for (const vp of viewports) {
          const working = await withReadyPage(browser, `${base}/working`, vp, (page) =>
            gradePrintCutoverApplet(page, grading),
          );
          const decoy = await withReadyPage(browser, `${base}/decoy`, vp, (page) =>
            gradePrintCutoverApplet(page, grading),
          );
          const tieDecoy = await withReadyPage(browser, `${base}/tie-decoy`, vp, (page) =>
            gradePrintCutoverApplet(page, grading),
          );
          resultsByViewport.push({ label: vp.label, width: vp.width, working, decoy, tieDecoy });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[print-cutover-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy),
              formatVariantSummary("tie-decoy", res.tieDecoy),
            ].join("\n"),
          );
        }

        for (const res of resultsByViewport) {
          // Working reference passes every check at both 390 touch and 1280 desktop
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.timelines.optionCount).toBe(3);
          expect(res.working.timelines.distinctTimelineCount).toBe(3);
          expect(res.working.scenarios.steps).toHaveLength(5);
          expect(res.working.choices.steps).toHaveLength(3);

          // Matched decoy ignoring late defects passes layout, lead, timeline geometry, digits, and Pick/Undo,
          // while failing specifically on late-defect costs, p = 20% tie-break, winner flips, and dynamic timelines.
          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.timelines.distinctTimelineCount).toBe(3);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);

          // Matched tie-breaking decoy keeps all costs, lead, timelines, flips, digits, and Pick/Undo intact,
          // while failing solely on the reversed p = 20% tie rule where both options cost $60.
          expect(res.tieDecoy.passed).toBe(false);
          expect(res.tieDecoy.lead.passed).toBe(true);
          expect(res.tieDecoy.timelines.passed).toBe(true);
          expect(res.tieDecoy.scenarios.tieBreakOk).toBe(false);
          expect(res.tieDecoy.scenarios.flipOk).toBe(true);
          expect(res.tieDecoy.scenarios.dynamicTimelinesOk).toBe(true);
          expect(res.tieDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual([
            "p-5",
            "p-19",
            "p-21",
            "p-25",
          ]);
          const tieStep20 = res.tieDecoy.scenarios.steps.find((step) => step.key === "p-20");
          expect(tieStep20?.tableOk).toBe(true);
          expect(tieStep20?.tieRuleOk).toBe(false);
          expect(res.tieDecoy.digits.passed).toBe(true);
          expect(res.tieDecoy.choices.passed).toBe(true);
          expect(res.tieDecoy.reasons).toEqual(expectedTieDecoyReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  test(
    "shows the changed winner on screen after one 25% or 20% preset activation without scrolling and rejects a below-fold readout at 390 touch and 1280 pointer",
    async () => {
      const authorDecision = loadDecisionInput("invented-print-cutover").decision as unknown as CutoverAuthorDecision;
      const grading = buildPrintCutoverGradingSpec(loadDecisionGrading("invented-print-cutover"));
      const stepFor = (pct: number): PrintCutoverScenarioStepExpectation => {
        const match = grading.scenarioSteps.find((step) => step.hiddenPct === pct);
        if (!match) throw new Error(`Missing print-cutover scenario step for ${pct}%`);
        return match;
      };
      const step5 = stepFor(5);
      const step20 = stepFor(20);
      const step25 = stepFor(25);
      const expectedConsequenceByPct: Record<25 | 20, string> = {
        25: expectedWinnerLineForStep(step25),
        20: expectedWinnerLineForStep(step20),
      };

      const workingHtml = buildPrintCutoverAppletHtml(authorDecision, "working");
      const htmlByVariant: Record<FirstPresetVariant, string> = {
        working: workingHtml,
        "readout-below-fold": buildBelowFoldCopy(workingHtml),
      };
      const cases: readonly FirstPresetCase[] = [
        { key: "working:25%", variant: "working", presetPct: 25 },
        { key: "working:20%", variant: "working", presetPct: 20 },
        { key: "readout-below-fold:25%", variant: "readout-below-fold", presetPct: 25 },
        { key: "readout-below-fold:20%", variant: "readout-below-fold", presetPct: 20 },
      ];

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          const variant = path.slice(1);
          if (Object.hasOwn(htmlByVariant, variant)) {
            return new Response(htmlByVariant[variant as FirstPresetVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          `${base}/working`,
          `${base}/readout-below-fold`,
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
          caseUrl: (item) => `${base}/${item.variant}`,
          caseName: (item) => item.key,
          grade: (page, item) =>
            gradePrintCutoverFirstPresetActivation(page, grading, {
              presetPct: item.presetPct,
              expectedConsequence: expectedConsequenceByPct[item.presetPct],
            }),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "print-cutover-first-tap")) {
          console.log(
            [
              `[print-cutover-first-tap] ${viewport.label}`,
              ...results.map(({ item, report }) => {
                const rect = report.effect.consequenceRect;
                const box = rect ? `top=${rect.top},bottom=${rect.bottom}` : "rect=none";
                const reasonText = report.reasons.length > 0 ? report.reasons.join(",") : "none";
                return `  ${item.key}: ${report.passed ? "PASS" : "FAIL"} | reason=${reasonText} | ${box} | rowsInView=${report.comparisonRowsInView} | scrollY=${report.scrollYAfter} | pointers=${report.trustedPointerTypes.join(",")}`;
              }),
            ].join("\n"),
          );

          const reportFor = (key: string): PrintCutoverFirstPresetReport => {
            const match = results.find((entry) => entry.item.key === key);
            if (!match) throw new Error(`Missing first-tap report for ${key}`);
            return match.report;
          };

          const expectedPointers = viewport.hasTouch ? ["touch"] : ["mouse"];
          const initialWinnerExpected = expectedWinnerLineForStep(step5);

          for (const presetPct of [25, 20] as const) {
            const working = reportFor(`working:${presetPct}%`);
            expect(working.initialInputValue).toBe("5");
            expect(working.initialWinnerLine).toBe(initialWinnerExpected);
            expect(working.initialScrollX).toBe(0);
            expect(working.initialScrollY).toBe(0);
            expect(working.passed).toBe(true);
            expect(working.reasons).toEqual([]);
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
            expect(working.comparisonRowsInView).toBe(true);
            expect(working.inputValueAfter).toBe(String(presetPct));
            expect(working.winnerLineAfter).toBe(expectedConsequenceByPct[presetPct]);
            expect(working.baselineOk).toBe(true);
            expect(working.probabilitiesOk).toBe(true);
            expect(working.winnerOk).toBe(true);
            expect(working.tieRuleOk).toBe(true);
            expect(working.tableOk).toBe(true);
            expect(working.noRecordOk).toBe(true);
            expect(working.scrollXAfter).toBe(0);
            expect(working.scrollYAfter).toBe(0);
            expect(working.trustedPointerTypes).toEqual(expectedPointers);

            const belowFold = reportFor(`readout-below-fold:${presetPct}%`);
            expect(belowFold.initialInputValue).toBe("5");
            expect(belowFold.initialWinnerLine).toBe(initialWinnerExpected);
            expect(belowFold.initialScrollX).toBe(0);
            expect(belowFold.initialScrollY).toBe(0);
            expect(belowFold.passed).toBe(false);
            expect(belowFold.effect.passed).toBe(false);
            expect(belowFold.effect.reason).toBe("consequence-out-of-view");
            expect(belowFold.effect.consequenceRect).not.toBeNull();
            expect(belowFold.effect.consequenceRect?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
            expect(belowFold.comparisonRowsInView).toBe(false);
            expect(belowFold.inputSyncedOk).toBe(true);
            expect(belowFold.baselineOk).toBe(true);
            expect(belowFold.probabilitiesOk).toBe(true);
            expect(belowFold.winnerOk).toBe(true);
            expect(belowFold.tieRuleOk).toBe(true);
            expect(belowFold.tableOk).toBe(true);
            expect(belowFold.noRecordOk).toBe(true);
            expect(belowFold.scrollXAfter).toBe(0);
            expect(belowFold.scrollYAfter).toBe(0);
            expect(belowFold.trustedPointerTypes).toEqual(expectedPointers);
            expect(belowFold.reasons).toEqual(["consequence-out-of-view"]);
          }
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});

describeNumericLeadChecks("print-cutover", () => {
  const grading = buildPrintCutoverGradingSpec(loadDecisionGrading("invented-print-cutover"));
  const stakes1Text = "Stripping the old plates forces a $200 replacement set.";
  const baselineLead =
    "Baseline recommendation (at base p = 5%): Recycle after proof run (15 min) is recommended at $30 ($20 waiting + $10 expected hidden-defect remake), kept visibly distinct from the current computed winner as p changes.";
  const flip0Text =
    "At p = 20% it ties Keep until full run finishes (30 min) at $60 and the tie rule favors later recycling.";
  const flip1Text = "At p = 25% Keep until full run finishes (30 min) wins $60 vs $70.";
  const dominanceText =
    "Recycle at changeover (0 min) is strictly dominated by Recycle after proof run (15 min) by $20 at every p.";
  const baselineLineText =
    "Baseline recommendation (at base p = 5%): Recycle after proof run (15 min) — $30 expected total ($20 wait + $10 hidden remake).";
  const baselineLinePat = buildBaselineLinePattern(grading);
  const f1 = patternAt(grading.leadChecks.flipCaveat, 1, "flipCaveat");
  return [
    { label: "stakes[1]", token: "$200", nearMiss: "$200.50", check: patternAt(grading.leadChecks.stakes, 1, "stakes"), validText: stakes1Text },
    { label: "stakes[1]", token: "$200", nearMiss: "$200k", check: patternAt(grading.leadChecks.stakes, 1, "stakes"), validText: stakes1Text },
    { label: "baselineDistinction", token: "$30", nearMiss: "$30.50", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "$30", nearMiss: "$30k", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "flipCaveat[0]", token: "$60", nearMiss: "$60.50", check: patternAt(grading.leadChecks.flipCaveat, 0, "flipCaveat"), validText: flip0Text },
    { label: "flipCaveat[0]", token: "$60", nearMiss: "$60k", check: patternAt(grading.leadChecks.flipCaveat, 0, "flipCaveat"), validText: flip0Text },
    { label: "flipCaveat[1]", token: "$60", nearMiss: "$60.50", check: f1, validText: flip1Text },
    { label: "flipCaveat[1]", token: "$60", nearMiss: "$60k", check: f1, validText: flip1Text },
    { label: "flipCaveat[1]", token: "$70", nearMiss: "$70.50", check: f1, validText: flip1Text },
    { label: "flipCaveat[1]", token: "$70", nearMiss: "$70k", check: f1, validText: flip1Text },
    { label: "dominanceChecks[0]", token: "$20", nearMiss: "$20.50", check: patternAt(grading.dominanceChecks, 0, "dominanceChecks"), validText: dominanceText },
    { label: "dominanceChecks[0]", token: "$20", nearMiss: "$20k", check: patternAt(grading.dominanceChecks, 0, "dominanceChecks"), validText: dominanceText },
    { label: "baselineLinePattern", token: "$30", nearMiss: "$30.50", check: baselineLinePat, validText: baselineLineText },
    { label: "baselineLinePattern", token: "$30", nearMiss: "$30k", check: baselineLinePat, validText: baselineLineText },
  ];
});
