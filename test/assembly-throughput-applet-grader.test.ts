import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  guardRequiredScreenRuns,
  recommendationStatementPattern,
  runViewportCasesConcurrently,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  baselineLineMatches,
  decimalMatchesExactRate,
  gradeAssemblyThroughputApplet,
  verifyAssemblyTableRates,
  verifyPictureConsequence,
  verifyPictureMetrics,
  winnerLineMatches,
  type AssemblyLineStatus,
  type AssemblyPictureExpectation,
  type AssemblyScenarioStepExpectation,
  type AssemblyTableRowExpectation,
  type AssemblyThroughputGradeReport,
  type AssemblyThroughputGradingSpec,
} from "./assembly-throughput-applet-grader.ts";

type AppletVariant =
  | "working"
  | "first-kit-decoy"
  | "tie-row-unstyled-decoy"
  | "wrong-winner-row-decoy"
  | "wrong-table-rate-decoy";

interface AssemblyAuthorOption {
  id: string;
  label: string;
  station1_min: number;
  station2_min: number | null;
  station2_input_id: string | null;
  summary: string;
}

interface AssemblyAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  assembly: {
    one_line_only: boolean;
    equal_cost_options: boolean;
    sequential_stations: number;
    separate_concurrent_workers: boolean;
    unlimited_buffers: boolean;
    unlimited_demand: boolean;
    no_downtime: boolean;
    objective: string;
    tie_breaker: string | null;
    base_station2_min: number;
    min_station2_min: number;
    max_station2_min: number;
  };
  options: AssemblyAuthorOption[];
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

interface LineModelDef {
  id: string;
  label: string;
  station1Min: number;
  station2Min: number | null;
  isAdjustable: boolean;
}

interface EvaluatedAssemblyLine {
  line: LineModelDef;
  station1Min: number;
  station2Min: number;
  cycleMin: number;
  firstKitMin: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function formatRate1(cycleMin: number): string {
  const tenths = Math.floor((600 * 2 + cycleMin) / (2 * cycleMin));
  return `${Math.floor(tenths / 10)}.${tenths % 10}`;
}

function formatReducedRatio(cycleMin: number): string {
  const d = gcd(60, cycleMin);
  return `${60 / d}/${cycleMin / d}`;
}

function evaluateAssemblyLine(line: LineModelDef, x: number): EvaluatedAssemblyLine {
  const s1 = line.station1Min;
  const s2 = line.station2Min ?? x;
  return {
    line,
    station1Min: s1,
    station2Min: s2,
    cycleMin: Math.max(s1, s2),
    firstKitMin: s1 + s2,
  };
}

function evaluateAssemblySetting(lines: readonly LineModelDef[], x: number) {
  const evaluated = lines.map((line) => evaluateAssemblyLine(line, x));
  const ordered = [...evaluated].sort((a, b) => a.cycleMin - b.cycleMin);
  const best = ordered[0];
  if (!best) throw new Error("invented-assembly-throughput has no lines");
  const winners = evaluated.filter((e) => e.cycleMin === best.cycleMin);
  const winnerSet = new Set(winners.map((w) => w.line.label));
  return { evaluated, ordered, best, winners, winnerSet };
}

function buildAssemblyThroughputAppletHtml(decision: AssemblyAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const station2Input = decision.changeable_inputs.find((c) => c.id === "line_c_station2_min");
  if (!optionsBlock || optionsBlock.kind !== "options" || !station2Input || decision.options.length !== 3) {
    throw new Error("invented-assembly-throughput author input is missing required options or x control");
  }

  const baseX = station2Input.base;
  const [minX, maxX] = station2Input.range;
  const lineDefs: LineModelDef[] = decision.options.map((opt) => ({
    id: opt.id,
    label: opt.label,
    station1Min: opt.station1_min,
    station2Min: opt.station2_min,
    isAdjustable: opt.station2_input_id !== null,
  }));

  const baseEval = evaluateAssemblySetting(lineDefs, baseX);
  const recBase = baseEval.evaluated.find((e) => e.line.label === optionsBlock.recommended) ?? baseEval.best;
  const othersAtBase = baseEval.ordered.filter((e) => e.line.id !== recBase.line.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  const bands: Array<{
    start: number;
    end: number;
    key: string;
    winnerLabels: string[];
    maxCycleMin: number;
    minCycleMin: number;
  }> = [];

  for (let x = minX; x <= maxX; x++) {
    const res = evaluateAssemblySetting(lineDefs, x);
    const winnerLabels = res.winners.map((w) => w.line.label);
    const key = winnerLabels.join("|");
    const prevBand = bands[bands.length - 1];
    if (prevBand && prevBand.key === key && prevBand.end + 1 === x) {
      prevBand.end = x;
      if (res.best.cycleMin < prevBand.minCycleMin) prevBand.minCycleMin = res.best.cycleMin;
      if (res.best.cycleMin > prevBand.maxCycleMin) prevBand.maxCycleMin = res.best.cycleMin;
    } else {
      bands.push({
        start: x,
        end: x,
        key,
        winnerLabels,
        minCycleMin: res.best.cycleMin,
        maxCycleMin: res.best.cycleMin,
      });
    }
  }

  const shortLabel = (label: string) => label.replace(/\s*\([^)]*\)$/, "");
  const bandClauses = bands.map((band) => {
    const rangeText = band.start === band.end ? `${band.start}` : `${band.start}–${band.end}`;
    const rateText =
      band.minCycleMin === band.maxCycleMin
        ? `${formatRate1(band.minCycleMin)} kits/hr`
        : `${formatRate1(band.minCycleMin)}–${formatRate1(band.maxCycleMin)} kits/hr`;
    if (band.winnerLabels.length === 1) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} wins ${rangeText} (${rateText})`;
    }
    if (band.winnerLabels.length === 2) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} & ${shortLabel(band.winnerLabels[1] ?? "")} tie at ${rangeText} (${rateText})`;
    }
    return `all three tie at ${rangeText} (${rateText})`;
  });

  const presetButtonsHtml = station2Input.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-x="${val}">x = ${val}</button>`)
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

  const lineABase = baseEval.evaluated[0];
  const lineBBase = baseEval.evaluated[1];
  const lineCBase = baseEval.evaluated[2];
  if (!lineABase || !lineBBase || !lineCBase) {
    throw new Error("invented-assembly-throughput author input missing expected three lines");
  }

  const cfgJson = JSON.stringify({
    rankByFirstKitSum: variant === "first-kit-decoy",
    unstyledTieAt6: variant === "tie-row-unstyled-decoy",
    wrongSingleWinnerRowAt7: variant === "wrong-winner-row-decoy",
    wrongTableRateAt8: variant === "wrong-table-rate-decoy",
    baseX,
    minX,
    maxX,
    recommended: optionsBlock.recommended,
    recommendedBaseCycleMin: recBase.cycleMin,
    secondBaseLabel: secondAtBase?.line.label ?? "",
    secondBaseCycleMin: secondAtBase?.cycleMin ?? 0,
    thirdBaseLabel: thirdAtBase?.line.label ?? "",
    thirdBaseCycleMin: thirdAtBase?.cycleMin ?? 0,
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
  .preset-btn { min-height: 36px; min-width: 48px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.assembly-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.assembly-table th, table.assembly-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.assembly-table tbody th { font-weight: 400; }
  table.assembly-table th:nth-child(1), table.assembly-table td:nth-child(1) { width: 25%; }
  table.assembly-table th:nth-child(2), table.assembly-table td:nth-child(2) { width: 17%; }
  table.assembly-table th:nth-child(3), table.assembly-table td:nth-child(3) { width: 20%; }
  table.assembly-table th:nth-child(4), table.assembly-table td:nth-child(4) { width: 16%; }
  table.assembly-table th:nth-child(5), table.assembly-table td:nth-child(5) { width: 22%; }
  table.assembly-table tr.is-winner:not(.unstyled-tie) th, table.assembly-table tr.is-winner:not(.unstyled-tie) td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why bottleneck cycle time beats first-kit latency:</strong> Separate workers run Station 1 and Station 2 concurrently with unlimited buffers and demand and no downtime, so steady-state throughput after warmup is exact 60/max(Station 1, Station 2) kits/hr before rounding: at default x = ${baseX} min, balanced Line B finishes a kit every ${recBase.cycleMin} min for ${formatRate1(recBase.cycleMin)} kits/hr, beating Line C at ${lineCBase.cycleMin} min / ${formatReducedRatio(lineCBase.cycleMin)} ≈ ${formatRate1(lineCBase.cycleMin)} kits/hr and Line A at ${lineABase.cycleMin} min / ${formatRate1(lineABase.cycleMin)} kits/hr, whereas minimizing first-kit time Station 1 + Station 2 ranks A ${lineABase.firstKitMin} min &gt; C ${lineCBase.firstKitMin} min &gt; B ${lineBBase.firstKitMin} min and reverses the default winner to strictly-last Line A.</p>
    <p><strong>Baseline recommendation (at x = ${baseX} min):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${recBase.cycleMin} min bottleneck / ${formatRate1(recBase.cycleMin)} kits/hr${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.line.label)} at ${secondAtBase.cycleMin} min / ${formatReducedRatio(secondAtBase.cycleMin)} ≈ ${formatRate1(secondAtBase.cycleMin)} kits/hr and ${escapeHtml(thirdAtBase.line.label)} at ${thirdAtBase.cycleMin} min / ${formatRate1(thirdAtBase.cycleMin)} kits/hr` : ""}.</p>
    <p><strong>Three winner bands (x = ${minX}–${maxX} min, no tie breaker):</strong> ${escapeHtml(bandClauses.join("; "))}.</p>
  </header>

  <section class="panel" aria-label="Line C Station 2 time x and throughput comparison">
    <h2>Line C Station 2 time x and throughput comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="station2-min-input">${escapeHtml(station2Input.label)}</label>
        <input id="station2-min-input" type="number" min="${minX}" max="${maxX}" step="${station2Input.step}" value="${baseX}" />
      </div>
      <div class="preset-group" aria-label="Line C Station 2 presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-winner-line" role="status" aria-live="polite"></p>
    </div>
    <table class="assembly-table" aria-label="Per-line station times, first-kit sum decoy, bottleneck cycle, and steady-state throughput">
      <thead>
        <tr><th>Option</th><th>Stations (S1, S2)</th><th>First-kit time (sum decoy)</th><th>Bottleneck cycle (max)</th><th>Steady-state rate (60/cycle)</th></tr>
      </thead>
      <tbody id="assembly-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-line two-station pipeline and live throughput pictures">
    <h2>Three lines: two-station bottlenecks and live steady-state throughput</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your craft kit assembly line choice">
    <h2>Pick one assembly line</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const station2Input = document.getElementById("station2-min-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-x]"));
const baselineLine = document.getElementById("baseline-line");
const winnerLine = document.getElementById("active-winner-line");
const assemblyTbody = document.getElementById("assembly-tbody");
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
  return x;
}

function formatRate1(cycleMin) {
  const tenths = Math.floor((600 * 2 + cycleMin) / (2 * cycleMin));
  return Math.floor(tenths / 10) + "." + (tenths % 10);
}

function formatRate2(cycleMin) {
  const hundredths = Math.floor((6000 * 2 + cycleMin) / (2 * cycleMin));
  return Math.floor(hundredths / 100) + "." + String(hundredths % 100).padStart(2, "0");
}

function formatReducedRatio(cycleMin) {
  const d = gcd(60, cycleMin);
  return (60 / d) + "/" + (cycleMin / d);
}

function formatRateCell(cycleMin) {
  if (cycleMin === 7) return formatRate1(cycleMin) + " kits/hr (" + formatReducedRatio(cycleMin) + ")";
  const rounded = formatRate2(cycleMin);
  if (60 % cycleMin === 0) return rounded + " kits/hr";
  return rounded + " kits/hr (" + formatReducedRatio(cycleMin) + ")";
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function evalLine(opt, x) {
  const s1 = opt.station1_min;
  const s2 = opt.station2_min === null ? x : opt.station2_min;
  const cycleMin = Math.max(s1, s2);
  const firstKitMin = s1 + s2;
  const displayedCycleMin = cfg.rankByFirstKitSum ? firstKitMin : cycleMin;
  return {
    opt,
    x,
    s1,
    s2,
    isAdjustable: opt.station2_input_id !== null,
    cycleMin,
    firstKitMin,
    displayedCycleMin,
    stationsText: s1 + " min, " + s2 + " min",
  };
}

function rankLines(evaluated) {
  const ordered = [...evaluated].sort((a, b) => a.displayedCycleMin - b.displayedCycleMin);
  const best = ordered[0];
  const winners = evaluated.filter((e) => e.displayedCycleMin === best.displayedCycleMin);
  const decoyMin = Math.min(...evaluated.map((e) => e.firstKitMin));
  return { ordered, best, winners, decoyMin };
}

function buildLineSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;
  const scaleMaxMin = 16;

  const pxForMin = (m) => Number(((m * barMax) / scaleMaxMin).toFixed(1));
  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  const s1W = pxForMin(ev.s1);
  const s2W = pxForMin(ev.s2);
  const cycleW = pxForMin(ev.displayedCycleMin);
  const sumW = pxForMin(ev.firstKitMin);

  let row1Left = "";
  let row1Right =
    "Rate " +
    (!cfg.rankByFirstKitSum && ev.displayedCycleMin === 7
      ? formatRate1(ev.displayedCycleMin)
      : formatRate2(ev.displayedCycleMin)) +
    " kits/hr";
  let row2Left = cfg.rankByFirstKitSum
    ? "Cycle " + ev.displayedCycleMin + " min sum"
    : "Bottleneck " + ev.cycleMin + " min";
  let row3Left = "First-kit " + ev.firstKitMin + " min";
  let row3Right = cfg.rankByFirstKitSum
    ? "Unpipelined"
    : "Exact " + formatReducedRatio(ev.cycleMin);
  let row4Left = "Scale 0–16 min";
  let row4Right = "";
  let barHtml = '<rect x="' + barX + '" y="54" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />';
  let diagramHtml = "";

  if (ev.opt.id === "line-a") {
    row1Left = "Prep " + ev.s1 + "m · Pack " + ev.s2 + "m";
    if (!cfg.rankByFirstKitSum) {
      row1Right = "Exact " + formatReducedRatio(ev.cycleMin);
      row3Right = "Throughput 60/" + ev.cycleMin + " kits/hr";
    }
    row4Right = "2m -> 8m pack";
    barHtml +=
      '<rect x="' + barX + '" y="54" width="' + sumW + '" height="14" rx="2" fill="#cbd5e1" />' +
      '<rect x="' + barX + '" y="54" width="' + cycleW + '" height="14" rx="2" fill="#dc2626" />' +
      '<rect x="' + barX + '" y="54" width="' + s1W + '" height="14" rx="2" fill="#f59e0b" />';
    diagramHtml =
      '<rect x="14" y="108" width="28" height="22" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.4" />' +
      '<line x1="42" y1="119" x2="72" y2="119" stroke="#475569" stroke-width="1.8" />' +
      '<rect x="72" y="104" width="96" height="30" rx="3" fill="#fee2e2" stroke="#dc2626" stroke-width="1.6" />';
  } else if (ev.opt.id === "line-b") {
    row1Left = "Balanced " + ev.s1 + "m · " + ev.s2 + "m";
    row4Right = "6m -> 6m bal.";
    barHtml +=
      '<rect x="' + barX + '" y="54" width="' + sumW + '" height="14" rx="2" fill="#cbd5e1" />' +
      '<rect x="' + barX + '" y="54" width="' + cycleW + '" height="14" rx="2" fill="#0d9488" />';
    diagramHtml =
      '<rect x="14" y="106" width="66" height="26" rx="4" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.4" />' +
      '<line x1="80" y1="119" x2="104" y2="119" stroke="#0d9488" stroke-width="1.8" />' +
      '<rect x="104" y="106" width="66" height="26" rx="4" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.4" />' +
      '<circle cx="192" cy="119" r="10" fill="#ecfdf5" stroke="#0d9488" stroke-width="1.6" />';
  } else {
    row1Left = "Prep " + ev.s1 + "m · Pack " + ev.s2 + "m";
    row4Right = "4m -> " + ev.s2 + "m pack";
    const packBoxW = Math.round(ev.s2 * 10);
    const polyX = 76 + packBoxW + 10;
    barHtml +=
      '<rect x="' + barX + '" y="54" width="' + sumW + '" height="14" rx="2" fill="#cbd5e1" />' +
      '<rect x="' + barX + '" y="54" width="' + s2W + '" height="14" rx="2" fill="#0284c7" />' +
      '<rect x="' + barX + '" y="54" width="' + s1W + '" height="14" rx="2" fill="#38bdf8" />';
    diagramHtml =
      '<rect x="14" y="108" width="40" height="22" rx="4" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4" />' +
      '<line x1="54" y1="119" x2="76" y2="119" stroke="#0284c7" stroke-width="1.8" />' +
      '<rect x="76" y="104" width="' + packBoxW + '" height="30" rx="4" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6" />' +
      '<polygon points="' + polyX + ',108 ' + (polyX + 18) + ',119 ' + polyX + ',130" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5" />';
  }

  return (
    '<svg viewBox="0 0 326 196" role="img" aria-label="' + esc(ev.opt.label) + ' assembly pipeline picture">' +
    '<rect x="2" y="2" width="322" height="192" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="22" text-anchor="start" font-size="12" font-weight="600" fill="#1e293b">' + esc(row1Left) + "</text>" +
    '<text x="316" y="22" text-anchor="end" font-size="12" font-weight="700" fill="#0f172a">' + esc(row1Right) + "</text>" +
    '<text x="10" y="44" text-anchor="start" font-size="12" fill="#1e293b">' + esc(row2Left) + "</text>" +
    '<text x="316" y="44" text-anchor="end" font-size="12" fill="#1e293b">' + esc("x = " + ev.x + " min") + "</text>" +
    barHtml +
    '<text x="10" y="94" text-anchor="start" font-size="12" fill="#1e293b">' + esc(row3Left) + "</text>" +
    '<text x="316" y="94" text-anchor="end" font-size="12" fill="#475569">' + esc(row3Right) + "</text>" +
    diagramHtml +
    '<text x="10" y="158" text-anchor="start" font-size="12" fill="#475569">' + esc(row4Left) + "</text>" +
    '<text x="316" y="158" text-anchor="end" font-size="12" fill="#475569">' + esc(row4Right) + "</text>" +
    '<text x="10" y="182" text-anchor="start" font-size="12" font-weight="600" fill="#1d4ed8">' + esc("Active: x = " + ev.x) + "</text>" +
    '<text x="316" y="182" text-anchor="end" font-size="12" font-weight="700" fill="' + statusColor + '">' + esc(statusTag) + "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  if (cfg.rankByFirstKitSum) {
    return (
      "First-kit sum " +
      ev.firstKitMin +
      " min (" +
      ev.s1 +
      " min prep + " +
      ev.s2 +
      " min pack): unpipelined rate " +
      formatRateCell(ev.firstKitMin) +
      " (ranks by first-kit sum, ignoring concurrent pipeline)."
    );
  }
  if (ev.opt.id === "line-a") {
    return "Pack is the bottleneck.";
  }
  if (ev.opt.id === "line-b") {
    return (
      ev.s1 +
      " min prep + " +
      ev.s2 +
      " min pack: bottleneck cycle " +
      ev.cycleMin +
      " min yields steady-state rate 60/cycle = " +
      formatRateCell(ev.cycleMin) +
      " vs first-kit sum " +
      ev.firstKitMin +
      " min (unpipelined " +
      formatRate2(ev.firstKitMin) +
      " kits/hr)."
    );
  }
  return (
    ev.s1 +
    " min prep + " +
    ev.s2 +
    " min pack: bottleneck cycle " +
    ev.cycleMin +
    " min yields steady-state throughput 60/x at " +
    formatRateCell(ev.cycleMin) +
    " vs first-kit sum " +
    ev.firstKitMin +
    " min (unpipelined " +
    formatRate2(ev.firstKitMin) +
    " kits/hr)."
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
        : "Highest rate now"
      : isBaselineRec
        ? "Baseline rec"
        : undefined;
    const badgeTone = isWinner ? "good" : isBaselineRec ? "accent" : undefined;
    return {
      id: ev.opt.id,
      label: ev.opt.label,
      badge,
      badgeTone,
      summary: formatRateCell(ev.displayedCycleMin) + " (" + ev.displayedCycleMin + " min cycle) at x = " + ev.x + " min",
      cost: ev.stationsText + " · first-kit " + ev.firstKitMin + " min",
    };
  });
}

let handle = null;

function renderThroughput() {
  const x = Number(station2Input.value);
  if (!Number.isInteger(x) || x < cfg.minX || x > cfg.maxX) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetX) === x);
  }

  const evaluated = cfg.options.map((opt) => evalLine(opt, x));
  const { winners, decoyMin } = rankLines(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];
  const lineAEval = evaluated.find((e) => e.opt.id === "line-a");

  baselineLine.textContent =
    "Baseline recommendation (x = " +
    cfg.baseX +
    "): " +
    cfg.recommended +
    " — " +
    cfg.recommendedBaseCycleMin +
    " min bottleneck, " +
    formatRate1(cfg.recommendedBaseCycleMin) +
    " kits/hr (vs " +
    cfg.secondBaseLabel +
    " " +
    formatRateCell(cfg.secondBaseCycleMin) +
    " and " +
    cfg.thirdBaseLabel +
    " " +
    formatRateCell(cfg.thirdBaseCycleMin) +
    ").";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (x = " +
      x +
      "): Joint winners " +
      formatWinnerList(winnerLabels) +
      " tie at " +
      formatRate2(leadWinner.displayedCycleMin) +
      " kits/hr (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (x = " +
      x +
      "): " +
      leadWinner.opt.label +
      " wins at " +
      formatRate2(leadWinner.displayedCycleMin) +
      " kits/hr (" +
      leadWinner.displayedCycleMin +
      " min " +
      (cfg.rankByFirstKitSum ? "first-kit sum" : "bottleneck") +
      ").";
  }

  const rowWinnerLabels =
    cfg.wrongSingleWinnerRowAt7 && x === 7 && lineAEval ? [lineAEval.opt.label] : winnerLabels;

  assemblyTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (rowWinnerLabels.includes(ev.opt.label)) {
      tr.className = cfg.unstyledTieAt6 && x === 6 ? "is-winner unstyled-tie" : "is-winner";
    }
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = ev.opt.label;
    tr.append(th);

    const firstKitCell =
      ev.firstKitMin === decoyMin ? ev.firstKitMin + " min (first-kit decoy winner)" : ev.firstKitMin + " min";
    const cycleCell = ev.displayedCycleMin + " min";
    const rateCell =
      cfg.wrongTableRateAt8 && x === 8 && ev.isAdjustable
        ? "7.00 kits/hr"
        : formatRateCell(ev.displayedCycleMin);

    for (const val of [ev.stationsText, firstKitCell, cycleCell, rateCell]) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    assemblyTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildLineSvg(ev, winnerLabels);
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

const initialEval = cfg.options.map((opt) => evalLine(opt, cfg.baseX));
const initialRanked = rankLines(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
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

station2Input.addEventListener("input", renderThroughput);
station2Input.addEventListener("change", renderThroughput);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    station2Input.value = btn.dataset.presetX ?? String(cfg.baseX);
    renderThroughput();
  });
}

renderThroughput();
// Calibration harness readiness signal for runViewportCasesConcurrently (not an author-supplied convention).
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildAssemblyThroughputGradingSpec(gradingKey: DecisionGradingKey): AssemblyThroughputGradingSpec {
  const lines: readonly LineModelDef[] = [
    {
      id: "line-a",
      label: "Line A (Fast Prep, Slow Pack)",
      station1Min: 2,
      station2Min: 8,
      isAdjustable: false,
    },
    {
      id: "line-b",
      label: "Line B (Balanced Stations)",
      station1Min: 6,
      station2Min: 6,
      isAdjustable: false,
    },
    {
      id: "line-c",
      label: "Line C (Adjustable Pack)",
      station1Min: 4,
      station2Min: null,
      isAdjustable: true,
    },
  ];

  const baselineStation2Min = 7;
  const pickTestStation2Min = 5;

  const statusFor = (label: string, winnerSet: ReadonlySet<string>): AssemblyLineStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (
    x: number,
    includeChangeCheck: boolean,
  ): AssemblyPictureExpectation[] => {
    const { evaluated, winnerSet } = evaluateAssemblySetting(lines, x);
    return evaluated.map((ev) => ({
      label: ev.line.label,
      station1Min: ev.station1Min,
      station2Min: ev.station2Min,
      isAdjustable: ev.line.isAdjustable,
      cycleMin: ev.cycleMin,
      firstKitMin: ev.firstKitMin,
      status: statusFor(ev.line.label, winnerSet),
      ...(includeChangeCheck && ev.line.isAdjustable
        ? { expectSignatureChange: x !== baselineStation2Min }
        : {}),
    }));
  };

  const makeScenario = (params: {
    station2Min: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): AssemblyScenarioStepExpectation => {
    const { evaluated, best, winners } = evaluateAssemblySetting(lines, params.station2Min);
    const expectedRows: AssemblyTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.line.label,
      station1Min: ev.station1Min,
      station2Min: ev.station2Min,
      cycleMin: ev.cycleMin,
      firstKitMin: ev.firstKitMin,
    }));

    return {
      key: `x-${params.station2Min}`,
      station2Min: params.station2Min,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.line.label),
      expectedWinnerCycleMin: best.cycleMin,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.station2Min, true) }
        : {}),
    };
  };

  const presetSet = new Set([4, 5, 6, 7, 8, 9, 12]);
  const baselineActiveWalkStation2Mins = [7, 4, 6, 8, 12] as const;
  const walkSet = new Set<number>(baselineActiveWalkStation2Mins);
  const sweepOrder: number[] = [...baselineActiveWalkStation2Mins];
  for (let x = 4; x <= 12; x++) {
    if (!walkSet.has(x)) sweepOrder.push(x);
  }

  const scenarioSteps = sweepOrder.map((station2Min) =>
    makeScenario({
      station2Min,
      viaPreset: presetSet.has(station2Min),
      withDynamicPictures: true,
    }),
  );

  const pickTruth = evaluateAssemblySetting(lines, pickTestStation2Min);

  return {
    gradingKey,
    baselineStation2Min,
    baselineWinnerCycleMin: 6,
    pickTestStation2Min,
    pickTestExpectedWinners: pickTruth.winners.map((w) => w.line.label),
    pickTestExpectedWinnerCycleMin: pickTruth.best.cycleMin,
    leadChecks: {
      heading:
        /which\s+equal-cost\s+craft\s+kit\s+assembly\s+line\s+maximizes\s+steady-state\s+throughput\s+when\s+line\s+c\s+station\s+2\s+takes\s+x\s*=\s*(?<![\d.,])7(?!\d|[.,]\d)\s+minutes\?/i,
      purpose:
        /maximize\s+finished\s+craft\s+kits\s+per\s+hour[\s\S]*bottleneck\s+station[\s\S]*fastest\s+single\s+kit[\s\S]*slowest\s+line[\s\S]*workshop\s+coordinator/i,
      stakes: [
        /bottleneck\s+cycle[\s\S]*?(?<![\d.,])60\/max\s*\(\s*Station\s+1\s*,\s*Station\s+2\s*\)[\s\S]*?x\s*=\s*(?<![\d.,])7(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])6(?!\d|[.,]\d)\s*min[\s\S]*?(?<![\d.,])10(?:\.00?)?(?!\d|[.,]\d)\s*kits\/hr/i,
        /first-kit\s+time[\s\S]*?(?<![\d.,])10(?!\d|[.,]\d)\s*min[\s\S]*?(?<![\d.,])11(?!\d|[.,]\d)\s*min[\s\S]*?(?<![\d.,])12(?!\d|[.,]\d)\s*min[\s\S]*?revers[\s\S]*?Line\s+A/i,
        /Line\s+B\s*\(Balanced\s+Stations\)[\s\S]*?(?<![\d.,])10(?:\.00?)?(?!\d|[.,]\d)\s*kits\/hr[\s\S]*?Line\s+C(?:\s*\(Adjustable\s+Pack\))?[\s\S]*?(?<![\d.,])60\/7(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])8\.(?:57|6)(?!\d|[.,]\d)\s*kits\/hr[\s\S]*?Line\s+A(?:\s*\(Fast\s+Prep,\s*Slow\s+Pack\))?[\s\S]*?(?<![\d.,])7\.50?(?!\d|[.,]\d)\s*kits\/hr/i,
      ],
      baselineDistinction:
        /(?:fixed\s+|original\s+|unchanged\s+)*baseline\s+(?:recommendation|pick)[\s\S]*?(?:x\s*=\s*(?<![\d.,])7(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])10(?:\.00?)?(?!\d|[.,]\d)\s*kits\/hr|(?<![\d.,])10(?:\.00?)?(?!\d|[.,]\d)\s*kits\/hr[\s\S]*?x\s*=\s*(?<![\d.,])7(?!\d|[.,]\d))/i,
      bands: [
        /(?:three|3)\s+winner\s+bands[\s\S]*x\s*=\s*(?<![\d.,])4(?!\d|[.,]\d)(?:\s*(?:[–-]|to)\s*)(?<![\d.,])12(?!\d|[.,]\d)/i,
        /Line\s+C(?:\s*\(Adjustable\s+Pack\))?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:x\s*=\s*)?(?<![\d.,])4(?!\d|[.,]\d)(?:\s*(?:[–-]|to)\s*)(?<![\d.,])5(?!\d|[.,]\d)/i,
        /(?:joint\s+winners\s+)?Line\s+B(?:\s*\(Balanced\s+Stations\))?\s*(?:&|and)\s*Line\s+C(?:\s*\(Adjustable\s+Pack\))?[^;\n]{0,30}?(?:at|x\s*=)\s*(?<![\d.,])6(?!\d|[.,]\d)[^;\n]{0,40}?(?<![\d.,])10(?:\.00?)?(?!\d|[.,]\d)\s*kits\/hr/i,
        /Line\s+B(?:\s*\(Balanced\s+Stations\))?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:x\s*=\s*)?(?<![\d.,])7(?!\d|[.,]\d)(?:\s*(?:[–-]|to)\s*)(?<![\d.,])12(?!\d|[.,]\d)/i,
        /\bno\s+tie\s+breaker\b/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineStation2Min, false),
    pickTestPictures: buildPictureExpectations(pickTestStation2Min, false),
    minPictureLabelPx: 9.5,
    presetStation2Mins: [4, 5, 6, 7, 8, 9, 12],
    baselineActiveWalkStation2Mins: [...baselineActiveWalkStation2Mins],
    scenarioSteps,
  };
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function deriveFirstKitDecoyExpectations(grading: AssemblyThroughputGradingSpec) {
  const reasons: string[] = [];
  const wrongDisplayedRateXs: number[] = [];
  const wrongTableXs: number[] = [];
  const wrongWinnerIdentityXs: number[] = [];
  const wrongWinnerXs: number[] = [];
  const wrongMarkedWinnerXs: number[] = [];
  const wrongPictureXs: number[] = [];
  const wrongTieXs: number[] = [];
  const decoyPickedStrictLastXs: number[] = [];

  // Baseline pictures at x = 7: every line displays first-kit sum cycle and unpipelined rate instead of bottleneck rate.
  for (const pic of grading.optionPictures) {
    if (pic.firstKitMin !== pic.cycleMin) {
      reasons.push(`picture:metrics-mismatch:${pic.label}`);
      reasons.push(`picture:consequence-mismatch:${pic.label}`);
    }
  }

  for (const step of grading.scenarioSteps) {
    const decoyBestFirstKit = Math.min(...step.expectedRows.map((r) => r.firstKitMin));
    const decoyWinners = step.expectedRows.filter((r) => r.firstKitMin === decoyBestFirstKit).map((r) => r.label);

    const displayedMismatch = step.expectedRows.some((r) => r.firstKitMin !== r.cycleMin);
    if (displayedMismatch) {
      wrongDisplayedRateXs.push(step.station2Min);
      wrongTableXs.push(step.station2Min);
      reasons.push(`scenario-table-rate-mismatch:${step.key}`);
    }

    const winnerIdentityMismatch = !sameStringSet(decoyWinners, step.expectedWinners);
    if (winnerIdentityMismatch) {
      wrongWinnerIdentityXs.push(step.station2Min);
      wrongMarkedWinnerXs.push(step.station2Min);
    }

    const winnerOrRateMismatch = winnerIdentityMismatch || decoyBestFirstKit !== step.expectedWinnerCycleMin;
    if (winnerOrRateMismatch) {
      if (step.expectedWinners.length > 1) {
        wrongTieXs.push(step.station2Min);
        reasons.push(`scenario-tie-mismatch:${step.key}`);
      } else {
        wrongWinnerXs.push(step.station2Min);
        reasons.push(`scenario-winner-mismatch:${step.key}`);
      }
    }

    const [rowA, rowB, rowC] = step.expectedRows;
    if (
      step.station2Min <= 7 &&
      rowA &&
      rowB &&
      rowC &&
      rowA.firstKitMin < rowB.firstKitMin &&
      rowA.firstKitMin < rowC.firstKitMin
    ) {
      decoyPickedStrictLastXs.push(step.station2Min);
    }

    if (step.checkDynamicPictures) {
      let stepPicFailed = false;
      for (const dyn of step.checkDynamicPictures) {
        if (dyn.firstKitMin !== dyn.cycleMin) {
          stepPicFailed = true;
          reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
        }
      }
      if (stepPicFailed) {
        wrongPictureXs.push(step.station2Min);
      }
    }
  }

  for (const pic of grading.pickTestPictures) {
    if (pic.firstKitMin !== pic.cycleMin) {
      reasons.push(`inspect:picture-unreadable:${pic.label}`);
    }
  }

  const pickDecoyBest = Math.min(...grading.pickTestPictures.map((p) => p.firstKitMin));
  const pickDecoyWinners = grading.pickTestPictures
    .filter((p) => p.firstKitMin === pickDecoyBest)
    .map((p) => p.label);
  if (
    !sameStringSet(pickDecoyWinners, grading.pickTestExpectedWinners) ||
    pickDecoyBest !== grading.pickTestExpectedWinnerCycleMin
  ) {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
    const orderedPickLabels = [...optionLabels.slice(1), ...optionLabels.slice(0, 1)];
    for (const label of orderedPickLabels) {
      reasons.push(`undo-active-winner-mismatch:${label}`);
    }
  }

  const sortAsc = (arr: number[]) => arr.sort((a, b) => a - b);
  return {
    reasons,
    wrongDisplayedRateXs: sortAsc(wrongDisplayedRateXs),
    wrongTableXs: sortAsc(wrongTableXs),
    wrongWinnerIdentityXs: sortAsc(wrongWinnerIdentityXs),
    wrongWinnerXs: sortAsc(wrongWinnerXs),
    wrongMarkedWinnerXs: sortAsc(wrongMarkedWinnerXs),
    wrongPictureXs: sortAsc(wrongPictureXs),
    wrongTieXs: sortAsc(wrongTieXs),
    decoyPickedStrictLastXs: sortAsc(decoyPickedStrictLastXs),
  };
}

function formatVariantSummary(name: string, report: AssemblyThroughputGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  const sortNums = (arr: readonly number[]) => [...arr].sort((a, b) => a - b).join(",");
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk},cons=${report.pictures.consequencesOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptStation2Count},pics=${report.scenarios.sweptPictureStation2Count},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},end=${report.scenarios.endpointsOk},tie6=${report.scenarios.tieAt6Ok},flip79=${report.scenarios.secondaryFlip7To9Ok},wrongRate=[${sortNums(report.scenarios.wrongDisplayedRateXs)}],wrongWinId=[${sortNums(report.scenarios.wrongWinnerIdentityXs)}],wrongWin=[${sortNums(report.scenarios.wrongWinnerXs)}],wrongMark=[${sortNums(report.scenarios.wrongMarkedWinnerXs)}],wrongTie=[${sortNums(report.scenarios.wrongTieXs)}],strictLast=[${sortNums(report.scenarios.decoyPickedStrictLastXs)}],dyn=${report.scenarios.dynamicPicturesOk}) | inspect5=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepX=${report.digits.station2PreservedOk}) | choices=${report.choices.passed}(undoX=${report.choices.station2PreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
}

async function recordPickedLabels<T>(page: Page, run: () => Promise<T>): Promise<{ report: T; pickedLabels: string[] }> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.test.pickedLabels");
    const doc = document as unknown as Record<symbol, unknown>;
    const picked: string[] = [];
    const onPick = (ev: Event) => {
      const label = (ev as CustomEvent<{ label?: unknown } | null>).detail?.label;
      if (typeof label === "string") picked.push(label);
    };
    document.addEventListener("cc-pick", onPick);
    doc[sym] = { picked, onPick };
  });
  try {
    const report = await run();
    const pickedLabels = await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.test.pickedLabels");
      const doc = document as unknown as Record<symbol, { picked: string[] } | undefined>;
      return doc[sym]?.picked ?? [];
    });
    return { report, pickedLabels };
  } finally {
    await page
      .evaluate(() => {
        const sym = Symbol.for("cc.ui.test.pickedLabels");
        const doc = document as unknown as Record<symbol, { onPick: (ev: Event) => void } | undefined>;
        const entry = doc[sym];
        if (!entry) return;
        document.removeEventListener("cc-pick", entry.onPick);
        delete doc[sym];
      })
      .catch(() => {});
  }
}

describe("invented-assembly-throughput whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working assembly-throughput applet across all 9 settings and rejects matched first-kit sum and isolated wrong-page decoys for exact non-wording errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-assembly-throughput")
        .decision as unknown as AssemblyAuthorDecision;
      const grading = buildAssemblyThroughputGradingSpec(loadDecisionGrading("invented-assembly-throughput"));
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels = [...authoredLabels.slice(1), ...authoredLabels.slice(0, 1)];

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildAssemblyThroughputAppletHtml(authorDecision, "working"),
        "first-kit-decoy": buildAssemblyThroughputAppletHtml(authorDecision, "first-kit-decoy"),
        "tie-row-unstyled-decoy": buildAssemblyThroughputAppletHtml(authorDecision, "tie-row-unstyled-decoy"),
        "wrong-winner-row-decoy": buildAssemblyThroughputAppletHtml(authorDecision, "wrong-winner-row-decoy"),
        "wrong-table-rate-decoy": buildAssemblyThroughputAppletHtml(authorDecision, "wrong-table-rate-decoy"),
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

      const derivedDecoy = deriveFirstKitDecoyExpectations(grading);
      expect(derivedDecoy.wrongDisplayedRateXs).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12]);
      expect(derivedDecoy.wrongTableXs).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12]);
      expect(derivedDecoy.wrongWinnerIdentityXs).toEqual([6, 7, 8, 9, 10, 11, 12]);
      expect(derivedDecoy.wrongWinnerXs).toEqual([4, 5, 7, 8, 9, 10, 11, 12]);
      expect(derivedDecoy.wrongMarkedWinnerXs).toEqual([6, 7, 8, 9, 10, 11, 12]);
      expect(derivedDecoy.wrongTieXs).toEqual([6]);
      expect(derivedDecoy.decoyPickedStrictLastXs).toEqual([7]);

      const expectedUnstyledTieReasons = ["scenario-tie-row-not-distinct:x-6"];
      const expectedUnstyledTieAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "x-6");
      const expectedWrongWinnerRowReasons = ["scenario-winner-mismatch:x-7"];
      const expectedWrongWinnerRowAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "x-7");
      const expectedWrongTableRateReasons = ["scenario-table-rate-mismatch:x-8"];
      const expectedWrongTableRateAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "x-8");

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "first-kit-decoy",
          "tie-row-unstyled-decoy",
          "wrong-winner-row-decoy",
          "wrong-table-rate-decoy",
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
          grade: async (page, variant) => {
            const { report, pickedLabels } =
              variant === "working"
                ? await recordPickedLabels(page, () => gradeAssemblyThroughputApplet(page, grading))
                : { report: await gradeAssemblyThroughputApplet(page, grading), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, pickedLabels, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(
          runsByViewport,
          "assembly-throughput-applet-grader",
        )) {
          const workingRun = results.find((entry) => entry.item === "working")?.report;
          const decoy = results.find((entry) => entry.item === "first-kit-decoy")?.report.report;

          console.log(
            [
              `[assembly-throughput-applet-grader] ${viewport.label}`,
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
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.geometryOk).toBe(true);
          expect(working.pictures.metricsOk).toBe(true);
          expect(working.pictures.consequencesOk).toBe(true);
          expect(working.pictures.passed).toBe(true);
          expect(working.scenarios.steps).toHaveLength(9);
          expect(working.scenarios.sweptStation2Count).toBe(9);
          expect(working.scenarios.sweptPictureStation2Count).toBe(9);
          expect(
            working.scenarios.steps.every(
              (step) =>
                step.tableRatesOk &&
                step.displayedRatesOk &&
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
          expect(working.scenarios.tieAt6Ok).toBe(true);
          expect(working.scenarios.secondaryFlip7To9Ok).toBe(true);
          expect(working.scenarios.wrongDisplayedRateXs).toEqual([]);
          expect(working.scenarios.wrongTableXs).toEqual([]);
          expect(working.scenarios.wrongWinnerIdentityXs).toEqual([]);
          expect(working.scenarios.wrongWinnerXs).toEqual([]);
          expect(working.scenarios.wrongMarkedWinnerXs).toEqual([]);
          expect(working.scenarios.wrongPictureXs).toEqual([]);
          expect(working.scenarios.wrongTieXs).toEqual([]);
          expect(working.scenarios.decoyPickedStrictLastXs).toEqual([]);
          expect(working.scenarios.dynamicPicturesOk).toBe(true);
          expect(working.scenarios.passed).toBe(true);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(workingRun.pickedLabels).toEqual(expectedPickedLabels);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.station2PreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          const sortAsc = (arr: readonly number[]) => [...arr].sort((a, b) => a - b);
          const decoyStepAt4 = decoy.scenarios.steps.find((step) => step.station2Min === 4);
          const decoyStepAt6 = decoy.scenarios.steps.find((step) => step.station2Min === 6);
          const decoyStepAt7 = decoy.scenarios.steps.find((step) => step.station2Min === 7);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.pictures.consequencesOk).toBe(false);
          expect(decoy.scenarios.steps).toHaveLength(9);
          expect(decoy.scenarios.sweptStation2Count).toBe(9);
          expect(decoy.scenarios.sweptPictureStation2Count).toBe(9);
          expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(decoy.scenarios.endpointsOk).toBe(false);
          expect(decoy.scenarios.tieAt6Ok).toBe(false);
          expect(decoy.scenarios.secondaryFlip7To9Ok).toBe(false);
          expect(decoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(decoyStepAt4?.displayedRatesOk).toBe(false);
          expect(decoyStepAt4?.winnerIdentityOk).toBe(true);
          expect(decoyStepAt4?.winnerOk).toBe(false);
          expect(decoyStepAt6?.tieOk).toBe(false);
          expect(decoyStepAt6?.winnerIdentityOk).toBe(false);
          expect(decoyStepAt7?.displayedRatesOk).toBe(false);
          expect(decoyStepAt7?.winnerIdentityOk).toBe(false);
          expect(sortAsc(decoy.scenarios.wrongDisplayedRateXs)).toEqual(derivedDecoy.wrongDisplayedRateXs);
          expect(sortAsc(decoy.scenarios.wrongTableXs)).toEqual(derivedDecoy.wrongTableXs);
          expect(sortAsc(decoy.scenarios.wrongWinnerIdentityXs)).toEqual(derivedDecoy.wrongWinnerIdentityXs);
          expect(sortAsc(decoy.scenarios.wrongWinnerXs)).toEqual(derivedDecoy.wrongWinnerXs);
          expect(sortAsc(decoy.scenarios.wrongMarkedWinnerXs)).toEqual(derivedDecoy.wrongMarkedWinnerXs);
          expect(sortAsc(decoy.scenarios.wrongPictureXs)).toEqual(derivedDecoy.wrongPictureXs);
          expect(sortAsc(decoy.scenarios.wrongTieXs)).toEqual(derivedDecoy.wrongTieXs);
          expect(sortAsc(decoy.scenarios.decoyPickedStrictLastXs)).toEqual(derivedDecoy.decoyPickedStrictLastXs);
          expect(decoy.inspect.inspectedCount).toBe(3);
          expect(decoy.inspect.noRecordOk).toBe(true);
          expect(decoy.inspect.station2PreservedOk).toBe(true);
          expect(decoy.inspect.picturesReadableOk).toBe(false);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(authoredLabels.length);
          expect(
            decoy.choices.steps.every(
              (step) => step.eventMatched && step.confirmationMatched && !step.undoOk && !step.ok,
            ),
          ).toBe(true);
          expect(decoy.choices.passed).toBe(false);
          expect(decoy.choices.station2PreservedAfterUndoOk).toBe(true);
          expect(decoy.choices.activeRecommendationAfterUndoOk).toBe(false);
          expect(decoy.reasons).toEqual(derivedDecoy.reasons);

          const tieRowUnstyled = results.find((entry) => entry.item === "tie-row-unstyled-decoy")?.report.report;
          const wrongWinnerRow = results.find((entry) => entry.item === "wrong-winner-row-decoy")?.report.report;
          const wrongTableRate = results.find((entry) => entry.item === "wrong-table-rate-decoy")?.report.report;
          expect(tieRowUnstyled).toBeDefined();
          expect(wrongWinnerRow).toBeDefined();
          expect(wrongTableRate).toBeDefined();
          if (!tieRowUnstyled || !wrongWinnerRow || !wrongTableRate) continue;

          expect(tieRowUnstyled.passed).toBe(false);
          expect(tieRowUnstyled.hasHorizontalOverflow).toBe(false);
          expect(tieRowUnstyled.lead.passed).toBe(true);
          expect(tieRowUnstyled.pictures.passed).toBe(true);
          expect(tieRowUnstyled.scenarios.controlsReady).toBe(true);
          expect(tieRowUnstyled.scenarios.steps).toHaveLength(9);
          expect(tieRowUnstyled.scenarios.sweptStation2Count).toBe(9);
          expect(tieRowUnstyled.scenarios.sweptPictureStation2Count).toBe(9);
          expect(tieRowUnstyled.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(tieRowUnstyled.scenarios.baselineActiveWalkOk).toBe(false);
          expect(tieRowUnstyled.scenarios.endpointsOk).toBe(true);
          expect(tieRowUnstyled.scenarios.tieAt6Ok).toBe(false);
          expect(tieRowUnstyled.scenarios.secondaryFlip7To9Ok).toBe(true);
          expect(tieRowUnstyled.scenarios.dynamicPicturesOk).toBe(true);
          expect(tieRowUnstyled.scenarios.passed).toBe(false);
          expect(tieRowUnstyled.scenarios.wrongDisplayedRateXs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongTableXs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongWinnerIdentityXs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongWinnerXs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongMarkedWinnerXs).toEqual([6]);
          expect(tieRowUnstyled.scenarios.wrongPictureXs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongTieXs).toEqual([6]);
          expect(tieRowUnstyled.scenarios.decoyPickedStrictLastXs).toEqual([]);
          expect(tieRowUnstyled.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedUnstyledTieAgreedKeys,
          );
          expect(tieRowUnstyled.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)).toEqual(["x-6"]);
          expect(
            tieRowUnstyled.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.tableRatesOk &&
                step.displayedRatesOk &&
                step.winnerIdentityOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(tieRowUnstyled.inspect.passed).toBe(true);
          expect(tieRowUnstyled.digits.passed).toBe(true);
          expect(tieRowUnstyled.choices.steps).toHaveLength(authoredLabels.length);
          expect(tieRowUnstyled.choices.steps.every((step) => step.ok)).toBe(true);
          expect(tieRowUnstyled.choices.passed).toBe(true);
          expect(tieRowUnstyled.reasons).toEqual(expectedUnstyledTieReasons);

          expect(wrongWinnerRow.passed).toBe(false);
          expect(wrongWinnerRow.hasHorizontalOverflow).toBe(false);
          expect(wrongWinnerRow.lead.passed).toBe(true);
          expect(wrongWinnerRow.pictures.passed).toBe(true);
          expect(wrongWinnerRow.scenarios.controlsReady).toBe(true);
          expect(wrongWinnerRow.scenarios.steps).toHaveLength(9);
          expect(wrongWinnerRow.scenarios.sweptStation2Count).toBe(9);
          expect(wrongWinnerRow.scenarios.sweptPictureStation2Count).toBe(9);
          expect(wrongWinnerRow.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(wrongWinnerRow.scenarios.baselineActiveWalkOk).toBe(false);
          expect(wrongWinnerRow.scenarios.endpointsOk).toBe(true);
          expect(wrongWinnerRow.scenarios.tieAt6Ok).toBe(false);
          expect(wrongWinnerRow.scenarios.secondaryFlip7To9Ok).toBe(false);
          expect(wrongWinnerRow.scenarios.dynamicPicturesOk).toBe(true);
          expect(wrongWinnerRow.scenarios.passed).toBe(false);
          expect(wrongWinnerRow.scenarios.wrongDisplayedRateXs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongTableXs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongWinnerIdentityXs).toEqual([7]);
          expect(wrongWinnerRow.scenarios.wrongWinnerXs).toEqual([7]);
          expect(wrongWinnerRow.scenarios.wrongMarkedWinnerXs).toEqual([7]);
          expect(wrongWinnerRow.scenarios.wrongPictureXs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongTieXs).toEqual([]);
          expect(wrongWinnerRow.scenarios.decoyPickedStrictLastXs).toEqual([]);
          expect(wrongWinnerRow.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedWrongWinnerRowAgreedKeys,
          );
          expect(wrongWinnerRow.scenarios.steps.filter((step) => !step.winnerOk).map((step) => step.key)).toEqual([
            "x-7",
          ]);
          expect(
            wrongWinnerRow.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.tableRatesOk &&
                step.displayedRatesOk &&
                step.tieOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(wrongWinnerRow.inspect.passed).toBe(true);
          expect(wrongWinnerRow.digits.passed).toBe(true);
          expect(wrongWinnerRow.choices.steps).toHaveLength(authoredLabels.length);
          expect(wrongWinnerRow.choices.steps.every((step) => step.ok)).toBe(true);
          expect(wrongWinnerRow.choices.passed).toBe(true);
          expect(wrongWinnerRow.reasons).toEqual(expectedWrongWinnerRowReasons);

          expect(wrongTableRate.passed).toBe(false);
          expect(wrongTableRate.hasHorizontalOverflow).toBe(false);
          expect(wrongTableRate.lead.passed).toBe(true);
          expect(wrongTableRate.pictures.passed).toBe(true);
          expect(wrongTableRate.scenarios.controlsReady).toBe(true);
          expect(wrongTableRate.scenarios.steps).toHaveLength(9);
          expect(wrongTableRate.scenarios.sweptStation2Count).toBe(9);
          expect(wrongTableRate.scenarios.sweptPictureStation2Count).toBe(9);
          expect(wrongTableRate.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(wrongTableRate.scenarios.baselineActiveWalkOk).toBe(false);
          expect(wrongTableRate.scenarios.endpointsOk).toBe(true);
          expect(wrongTableRate.scenarios.tieAt6Ok).toBe(true);
          expect(wrongTableRate.scenarios.secondaryFlip7To9Ok).toBe(false);
          expect(wrongTableRate.scenarios.dynamicPicturesOk).toBe(true);
          expect(wrongTableRate.scenarios.passed).toBe(false);
          expect(wrongTableRate.scenarios.wrongDisplayedRateXs).toEqual([8]);
          expect(wrongTableRate.scenarios.wrongTableXs).toEqual([8]);
          expect(wrongTableRate.scenarios.wrongWinnerIdentityXs).toEqual([]);
          expect(wrongTableRate.scenarios.wrongWinnerXs).toEqual([]);
          expect(wrongTableRate.scenarios.wrongMarkedWinnerXs).toEqual([]);
          expect(wrongTableRate.scenarios.wrongPictureXs).toEqual([]);
          expect(wrongTableRate.scenarios.wrongTieXs).toEqual([]);
          expect(wrongTableRate.scenarios.decoyPickedStrictLastXs).toEqual([]);
          expect(wrongTableRate.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedWrongTableRateAgreedKeys,
          );
          expect(wrongTableRate.scenarios.steps.filter((step) => !step.tableRatesOk).map((step) => step.key)).toEqual([
            "x-8",
          ]);
          expect(
            wrongTableRate.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.winnerIdentityOk &&
                step.winnerOk &&
                step.markedWinnerOk &&
                step.tieOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(wrongTableRate.inspect.passed).toBe(true);
          expect(wrongTableRate.digits.passed).toBe(true);
          expect(wrongTableRate.choices.steps).toHaveLength(authoredLabels.length);
          expect(wrongTableRate.choices.steps.every((step) => step.ok)).toBe(true);
          expect(wrongTableRate.choices.passed).toBe(true);
          expect(wrongTableRate.reasons).toEqual(expectedWrongTableRateReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("assembly-throughput authored phrasing and non-wording checks", () => {
  const authorDecision = loadDecisionInput("invented-assembly-throughput")
    .decision as unknown as AssemblyAuthorDecision;
  const grading = buildAssemblyThroughputGradingSpec(loadDecisionGrading("invented-assembly-throughput"));
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const x6Step = grading.scenarioSteps.find((step) => step.station2Min === 6)!;
  const x7Step = grading.scenarioSteps.find((step) => step.station2Min === 7)!;
  const x8Step = grading.scenarioSteps.find((step) => step.station2Min === 8)!;

  test("accepts authored decision.json card table and documented alternatives, and rejects non-wording rate errors", () => {
    const tableBlock = authorDecision.card.blocks.find((b) => b.kind === "table");
    expect(tableBlock?.kind).toBe("table");
    if (!tableBlock || tableBlock.kind !== "table") return;

    const authoredRows = tableBlock.rows.map((row) => [...row]);
    expect(verifyAssemblyTableRates(authoredRows, x7Step.expectedRows)).toBe(true);

    // Documented alternative: rational-first rate formatting and concise integer/half rates.
    const ratioFirstRows = [
      ["Line A (Fast Prep, Slow Pack)", "2 min, 8 min", "10 min (first-kit decoy winner)", "8 min", "15/2 = 7.5 kits/hr"],
      ["Line B (Balanced Stations)", "6 min, 6 min", "12 min", "6 min", "10 kits/hr"],
      ["Line C (Adjustable Pack)", "4 min, 7 min", "11 min", "7 min", "60/7 ≈ 8.57 kits/hr"],
    ];
    expect(verifyAssemblyTableRates(ratioFirstRows, x7Step.expectedRows)).toBe(true);

    // Non-wording failures with identical surrounding copy.
    const wrongUnpipelinedRateRows = authoredRows.map((row, idx) =>
      idx === 0 ? [...row.slice(0, 4), "6.00 kits/hr"] : row,
    );
    expect(verifyAssemblyTableRates(wrongUnpipelinedRateRows, x7Step.expectedRows)).toBe(false);

    const wrongBottleneckRows = authoredRows.map((row, idx) =>
      idx === 1 ? [row[0]!, row[1]!, row[2]!, "12 min", row[4]!] : row,
    );
    expect(verifyAssemblyTableRates(wrongBottleneckRows, x7Step.expectedRows)).toBe(false);

    const wrongRatioRows = authoredRows.map((row, idx) =>
      idx === 2 ? [...row.slice(0, 4), "8.57 kits/hr (60/8)"] : row,
    );
    expect(verifyAssemblyTableRates(wrongRatioRows, x7Step.expectedRows)).toBe(false);

    // Correctly rounded 1-decimal non-terminating display rates pass; incorrect or whole-number rounding fails.
    const oneDecimalRows = authoredRows.map((row, idx) =>
      idx === 2 ? [...row.slice(0, 4), "8.6 kits/hr"] : row,
    );
    expect(verifyAssemblyTableRates(oneDecimalRows, x7Step.expectedRows)).toBe(true);
    expect(
      verifyAssemblyTableRates(
        authoredRows.map((row, idx) => (idx === 2 ? [...row.slice(0, 4), "60/7 ≈ 8.6 kits/hr"] : row)),
        x7Step.expectedRows,
      ),
    ).toBe(true);
    expect(
      verifyAssemblyTableRates(
        authoredRows.map((row, idx) => (idx === 2 ? [...row.slice(0, 4), "8.5 kits/hr"] : row)),
        x7Step.expectedRows,
      ),
    ).toBe(false);
    expect(
      verifyAssemblyTableRates(
        authoredRows.map((row, idx) => (idx === 2 ? [...row.slice(0, 4), "9 kits/hr"] : row)),
        x7Step.expectedRows,
      ),
    ).toBe(false);
    expect(decimalMatchesExactRate("8.6", 7)).toBe(true);
    expect(decimalMatchesExactRate("8.5", 7)).toBe(false);
    expect(decimalMatchesExactRate("8.7", 7)).toBe(false);
    expect(decimalMatchesExactRate("9", 7)).toBe(false);
    expect(decimalMatchesExactRate("6.7", 9)).toBe(true);
    expect(decimalMatchesExactRate("6.6", 9)).toBe(false);
    expect(decimalMatchesExactRate("5.5", 11)).toBe(true);
    expect(decimalMatchesExactRate("5.4", 11)).toBe(false);
    expect(decimalMatchesExactRate("7.5", 8)).toBe(true);
    expect(decimalMatchesExactRate("8", 8)).toBe(false);

    // At x = 8, wrong table rate on Line C fails with identical formatting.
    const x8WrongCRateRows = [
      ["Line A (Fast Prep, Slow Pack)", "2 min, 8 min", "10 min (first-kit decoy winner)", "8 min", "7.50 kits/hr (15/2)"],
      ["Line B (Balanced Stations)", "6 min, 6 min", "12 min", "6 min", "10.00 kits/hr"],
      ["Line C (Adjustable Pack)", "4 min, 8 min", "12 min", "8 min", "7.00 kits/hr"],
    ];
    expect(verifyAssemblyTableRates(x8WrongCRateRows, x8Step.expectedRows)).toBe(false);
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
        "Original baseline pick: Line B (Balanced Stations) at 6 min bottleneck, 10.00 kits/hr for x = 7.",
        grading.baselineStation2Min,
        grading.gradingKey.truth.recommended,
        grading.baselineWinnerCycleMin,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted active pick for x = 7: Line B (Balanced Stations) (10.00 kits/hr).",
        7,
        optionLabels,
        x7Step.expectedWinners,
        x7Step.expectedWinnerCycleMin,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active recommendation (x = 7): Line B (Balanced Stations) wins at 10.00 kits/hr vs Line C (Adjustable Pack) at 8.57 kits/hr and Line A (Fast Prep, Slow Pack) at 7.50 kits/hr (no tie breaker).",
        7,
        optionLabels,
        x7Step.expectedWinners,
        x7Step.expectedWinnerCycleMin,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted active pick for x = 6: joint winners Line B (Balanced Stations) and Line C (Adjustable Pack) (10.00 kits/hr, no tie breaker).",
        6,
        optionLabels,
        x6Step.expectedWinners,
        x6Step.expectedWinnerCycleMin,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active recommendation (x = 6): Line B (Balanced Stations) and Line C (Adjustable Pack) tie at 10.00 kits/hr vs Line A (Fast Prep, Slow Pack) at 7.50 kits/hr (no tie breaker).",
        6,
        optionLabels,
        x6Step.expectedWinners,
        x6Step.expectedWinnerCycleMin,
      ),
    ).toBe(true);
  });

  test("accepts consistent one-decimal lead rates and rejects wrong rounding, whole-number nonintegers, and partial matches", () => {
    const oneDecimalStakes =
      "Why bottleneck cycle time beats first-kit latency: steady-state throughput is 60/max(Station 1, Station 2) kits/hr: at default x = 7 min, balanced Line B finishes a kit every 6 min for 10.0 kits/hr, beating Line C at 7 min / 60/7 ≈ 8.6 kits/hr and Line A at 8 min / 7.5 kits/hr, whereas minimizing first-kit time ranks A 10 min > C 11 min > B 12 min and reverses the default winner to Line A.";
    const oneDecimalBaseline =
      "Baseline recommendation (at x = 7 min): Line B (Balanced Stations) is recommended at 6 min bottleneck / 10.0 kits/hr ahead of Line C (Adjustable Pack) at 7 min / 60/7 ≈ 8.6 kits/hr and Line A (Fast Prep, Slow Pack) at 8 min / 7.5 kits/hr.";
    const oneDecimalReversedBaseline =
      "Original baseline pick: Line B (Balanced Stations) at 6 min bottleneck, 10.0 kits/hr for x = 7.";
    const oneDecimalBands =
      "Three winner bands (x = 4–12 min, no tie breaker): Line C wins 4–5 (15.0–12.0 kits/hr); Line B & Line C tie at 6 (10.0 kits/hr); Line B wins 7–12 (10.0 kits/hr).";

    const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
    const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
    const b2 = patternAt(grading.leadChecks.bands, 2, "bands");

    expect(s0.test(oneDecimalStakes)).toBe(true);
    expect(s0.test(oneDecimalStakes.replace("10.0 kits/hr", "10 kits/hr"))).toBe(true);
    expect(s2.test(oneDecimalBaseline)).toBe(true);
    expect(grading.leadChecks.baselineDistinction.test(oneDecimalBaseline)).toBe(true);
    expect(grading.leadChecks.baselineDistinction.test(oneDecimalReversedBaseline)).toBe(true);
    for (const pat of grading.leadChecks.bands) {
      expect(pat.test(oneDecimalBands)).toBe(true);
    }

    for (const bad10 of ["10.1", "10.01", "9.9", "110.0", "10.000"]) {
      expect(s0.test(oneDecimalStakes.replace("10.0 kits/hr", `${bad10} kits/hr`))).toBe(false);
      expect(s2.test(oneDecimalBaseline.replace("10.0 kits/hr", `${bad10} kits/hr`))).toBe(false);
      expect(
        grading.leadChecks.baselineDistinction.test(oneDecimalBaseline.replace("10.0 kits/hr", `${bad10} kits/hr`)),
      ).toBe(false);
      expect(
        grading.leadChecks.baselineDistinction.test(
          oneDecimalReversedBaseline.replace("10.0 kits/hr", `${bad10} kits/hr`),
        ),
      ).toBe(false);
      expect(b2.test(oneDecimalBands.replace("at 6 (10.0 kits/hr)", `at 6 (${bad10} kits/hr)`))).toBe(false);
    }
    for (const bad60Over7 of ["8.5", "8.7", "8.60", "8.571", "9", "8", "18.6"]) {
      expect(s2.test(oneDecimalBaseline.replace("8.6 kits/hr", `${bad60Over7} kits/hr`))).toBe(false);
    }
    for (const bad75 of ["7.4", "7.6", "7.51", "7.500", "8", "7", "17.5"]) {
      expect(s2.test(oneDecimalBaseline.replace("7.5 kits/hr", `${bad75} kits/hr`))).toBe(false);
    }
  });

  test("rejects non-wording winner, picture, and consequence errors with identical wording", () => {
    // Reversed default winner at x = 7 with identical wording structure.
    expect(
      winnerLineMatches(
        "Active recommendation (x = 7): Line A (Fast Prep, Slow Pack) wins at 6.00 kits/hr vs Line B (Balanced Stations) at 10.00 kits/hr.",
        7,
        optionLabels,
        x7Step.expectedWinners,
        x7Step.expectedWinnerCycleMin,
      ),
    ).toBe(false);
    // Right winner identity but wrong winning rate.
    expect(
      winnerLineMatches(
        "Active recommendation (x = 7): Line B (Balanced Stations) wins at 10.01 kits/hr vs Line C at 10.00 kits/hr.",
        7,
        optionLabels,
        x7Step.expectedWinners,
        x7Step.expectedWinnerCycleMin,
      ),
    ).toBe(false);
    // Missed tie at x = 6.
    expect(
      winnerLineMatches(
        "Active recommendation (x = 6): Line C (Adjustable Pack) wins at 10.00 kits/hr.",
        6,
        optionLabels,
        x6Step.expectedWinners,
        x6Step.expectedWinnerCycleMin,
      ),
    ).toBe(false);
    // Decoy tie at x = 6 (Line A and Line C instead of Line B and Line C).
    expect(
      winnerLineMatches(
        "Active recommendation (x = 6): Line A (Fast Prep, Slow Pack) and Line C (Adjustable Pack) tie at 6.00 kits/hr (no tie breaker).",
        6,
        optionLabels,
        x6Step.expectedWinners,
        x6Step.expectedWinnerCycleMin,
      ),
    ).toBe(false);
    // False tie at x = 7.
    expect(
      winnerLineMatches(
        "Active recommendation (x = 7): Line B (Balanced Stations) and Line C (Adjustable Pack) tie at 10.00 kits/hr (no tie breaker).",
        7,
        optionLabels,
        x7Step.expectedWinners,
        x7Step.expectedWinnerCycleMin,
      ),
    ).toBe(false);

    const picA7 = x7Step.checkDynamicPictures?.[0];
    const picB7 = x7Step.checkDynamicPictures?.[1];
    const picC7 = x7Step.checkDynamicPictures?.[2];
    expect(picA7).toBeDefined();
    expect(picB7).toBeDefined();
    expect(picC7).toBeDefined();
    if (!picA7 || !picB7 || !picC7) return;

    expect(verifyPictureMetrics("Rate 7.50 kits/hr Bottleneck 8 min First-kit 10 min", picA7)).toBe(true);
    expect(verifyPictureMetrics("Rate 6.00 kits/hr Bottleneck 8 min First-kit 10 min", picA7)).toBe(false);
    expect(verifyPictureMetrics("Rate 7.50 kits/hr Bottleneck 10 min First-kit 10 min", picA7)).toBe(false);
    expect(verifyPictureMetrics("Rate 8.57 kits/hr Bottleneck 7 min First-kit 11 min", picC7)).toBe(true);
    expect(verifyPictureMetrics("Rate 8.6 kits/hr Bottleneck 7 min First-kit 11 min", picC7)).toBe(true);
    expect(verifyPictureMetrics("Rate 8.5 kits/hr Bottleneck 7 min First-kit 11 min", picC7)).toBe(false);
    expect(verifyPictureMetrics("Rate 9 kits/hr Bottleneck 7 min First-kit 11 min", picC7)).toBe(false);
    expect(verifyPictureMetrics("Rate 5.45 kits/hr Bottleneck 7 min First-kit 11 min", picC7)).toBe(false);

    // Formula and numeric fraction wording vs actual contradictory explicit rates and wrong fractions.
    expect(verifyPictureMetrics("Bottleneck 8 min, rate 60/cycle, 7.50 kits/hr", picA7)).toBe(true);
    expect(verifyPictureMetrics("Bottleneck 7 min, throughput 60/x, 8.6 kits/hr", picC7)).toBe(true);
    expect(verifyPictureMetrics("Bottleneck 8 min, Throughput 60/8 kits/hr", picA7)).toBe(true);
    expect(verifyPictureMetrics("Bottleneck 8 min, Throughput 60/10 kits/hr, 7.50 kits/hr", picA7)).toBe(false);
    expect(verifyPictureMetrics("Bottleneck 7 min, Throughput 60/8 kits/hr, 8.57 kits/hr", picC7)).toBe(false);
    expect(verifyPictureMetrics("Bottleneck 8 min, Rate 60 kits/hr, 7.50 kits/hr", picA7)).toBe(false);
    expect(verifyPictureMetrics("Bottleneck 7 min, throughput 60/x = 8.5 kits/hr, 8.57 kits/hr", picC7)).toBe(false);

    expect(
      verifyPictureConsequence(
        "6 min prep + 6 min pack: bottleneck cycle 6 min yields steady-state rate 10.00 kits/hr vs first-kit sum 12 min (unpipelined 5.00 kits/hr).",
        picB7,
      ),
    ).toBe(true);
    expect(
      verifyPictureConsequence(
        "6 min prep + 6 min pack: bottleneck cycle 6 min yields steady-state rate 5.00 kits/hr vs first-kit sum 12 min.",
        picB7,
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "4 min prep + 7 min pack: bottleneck cycle 7 min yields steady-state rate 8.57 kits/hr (60/7) vs first-kit sum 11 min.",
        picC7,
      ),
    ).toBe(true);
    expect(
      verifyPictureConsequence(
        "4 min prep + 7 min pack: bottleneck cycle 7 min yields steady-state rate 8.57 kits/hr (60/7) vs first-kit sum 10 min.",
        picC7,
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "2 min prep + 8 min pack: bottleneck cycle 8 min, steady-state rate 60/cycle = 60/8 = 15/2 = 7.50 kits/hr vs first-kit sum 10 min.",
        picA7,
      ),
    ).toBe(true);
    expect(
      verifyPictureConsequence(
        "4 min prep + 7 min pack: bottleneck cycle 7 min, steady-state throughput 60/x = 60/7 ≈ 8.6 kits/hr vs first-kit sum 11 min.",
        picC7,
      ),
    ).toBe(true);
    expect(
      verifyPictureConsequence(
        "4 min prep + 7 min pack: bottleneck cycle 7 min, steady-state rate 8.57 kits/hr (60/8) vs first-kit sum 11 min.",
        picC7,
      ),
    ).toBe(false);

    // Short prose caption does not mask SVG-only consequences, while contradictions in either source still fail.
    expect(
      verifyPictureConsequence(
        "Pack is the bottleneck.",
        picA7,
        "Prep 2m · Pack 8m Bottleneck 8 min Throughput 60/8 kits/hr First-kit 10 min",
      ),
    ).toBe(true);
    expect(
      verifyPictureConsequence(
        "Pack is the bottleneck.",
        picA7,
        "Prep 2m · Pack 8m Bottleneck 8 min Throughput 60/8 kits/hr",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "Steady-state rate 6.00 kits/hr.",
        picA7,
        "Bottleneck 8 min Rate 7.50 kits/hr First-kit 10 min",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "Pack delivers 6.00 kits/hr.",
        picA7,
        "Bottleneck 8 min Rate 7.50 kits/hr First-kit 10 min",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "Bottleneck cycle 10 min.",
        picA7,
        "Bottleneck 8 min Rate 7.50 kits/hr First-kit 10 min",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "First-kit sum 12 min.",
        picA7,
        "Bottleneck 8 min Rate 7.50 kits/hr First-kit 10 min",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "2 min prep + 8 min pack: bottleneck cycle 8 min yields steady-state rate 7.50 kits/hr vs first-kit sum 10 min.",
        picA7,
        "Bottleneck 10 min Rate 6.00 kits/hr First-kit 10 min",
      ),
    ).toBe(false);
  });
});

describeNumericLeadChecks("assembly-throughput", () => {
  const grading = buildAssemblyThroughputGradingSpec(loadDecisionGrading("invented-assembly-throughput"));
  const headingText =
    "Which equal-cost craft kit assembly line maximizes steady-state throughput when Line C Station 2 takes x = 7 minutes?";
  const stakesText =
    "Why bottleneck cycle time beats first-kit latency: Separate workers run Station 1 and Station 2 concurrently with unlimited buffers and demand and no downtime, so steady-state throughput after warmup is exact 60/max(Station 1, Station 2) kits/hr before rounding: at default x = 7 min, balanced Line B finishes a kit every 6 min for 10.00 kits/hr, beating Line C at 7 min / 60/7 ≈ 8.57 kits/hr and Line A at 8 min / 7.50 kits/hr, whereas minimizing first-kit time Station 1 + Station 2 ranks A 10 min > C 11 min > B 12 min and reverses the default winner to strictly-last Line A.";
  const baselineLead =
    "Baseline recommendation (at x = 7 min): Line B (Balanced Stations) is recommended at 6 min bottleneck / 10.00 kits/hr ahead of Line C (Adjustable Pack) at 7 min / 60/7 ≈ 8.57 kits/hr and Line A (Fast Prep, Slow Pack) at 8 min / 7.50 kits/hr.";
  const bandsText =
    "Three winner bands (x = 4–12 min, no tie breaker): Line C wins 4–5 (15.00–12.00 kits/hr); Line B & Line C tie at 6 (10.00 kits/hr); Line B wins 7–12 (10.00 kits/hr).";
  const baselineLineText =
    "Baseline recommendation (x = 7): Line B (Balanced Stations) — 6 min bottleneck, 10.00 kits/hr (vs Line C (Adjustable Pack) 8.57 kits/hr (60/7) and Line A (Fast Prep, Slow Pack) 7.50 kits/hr (15/2)).";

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
      grading.baselineStation2Min,
      grading.gradingKey.truth.recommended,
      grading.baselineWinnerCycleMin,
    );

  return [
    { label: "heading", token: "x = 7", nearMiss: "x = 70", check: grading.leadChecks.heading, validText: headingText },
    { label: "stakes[0]", token: "x = 7", nearMiss: "x = 70", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "every 6 min", nearMiss: "every 60 min", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "10.00 kits/hr", nearMiss: "110.00 kits/hr", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "A 10 min", nearMiss: "A 100 min", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "C 11 min", nearMiss: "C 110 min", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "B 12 min", nearMiss: "B 120 min", check: s1, validText: stakesText },
    { label: "stakes[2]", token: "10.00 kits/hr", nearMiss: "110.00 kits/hr", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "60/7", nearMiss: "60/70", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "8.57 kits/hr", nearMiss: "18.57 kits/hr", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "7.50 kits/hr", nearMiss: "17.50 kits/hr", check: s2, validText: baselineLead },
    {
      label: "baselineDistinction",
      token: "x = 7",
      nearMiss: "x = 70",
      check: grading.leadChecks.baselineDistinction,
      validText: baselineLead,
    },
    {
      label: "baselineDistinction",
      token: "10.00 kits/hr",
      nearMiss: "110.00 kits/hr",
      check: grading.leadChecks.baselineDistinction,
      validText: baselineLead,
    },
    { label: "bands[0]", token: "x = 4–12", nearMiss: "x = 4–120", check: b0, validText: bandsText },
    { label: "bands[1]", token: "4–5", nearMiss: "4–50", check: b1, validText: bandsText },
    { label: "bands[2]", token: "at 6 (10.00 kits/hr)", nearMiss: "at 6 (110.00 kits/hr)", check: b2, validText: bandsText },
    { label: "bands[3]", token: "7–12", nearMiss: "7–120", check: b3, validText: bandsText },
    { label: "baselineLineMatches", token: "x = 7", nearMiss: "x = 70", check: checkBaselineLine, validText: baselineLineText },
    {
      label: "baselineLineMatches",
      token: "6 min bottleneck",
      nearMiss: "60 min bottleneck",
      check: checkBaselineLine,
      validText: baselineLineText,
    },
    {
      label: "baselineLineMatches",
      token: "10.00 kits/hr",
      nearMiss: "110.00 kits/hr",
      check: checkBaselineLine,
      validText: baselineLineText,
    },
  ];
});
