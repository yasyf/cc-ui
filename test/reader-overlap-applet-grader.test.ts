import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  finalizeFirstActivationMeasurement,
  guardRequiredScreenRuns,
  installEventListeners,
  normalizeSpace,
  readEventLog,
  removeEventListeners,
  runViewportCasesConcurrently,
  type FirstActivationEffectReason,
  type FirstActivationEffectResult,
  type FirstActivationMeasurement,
  type ViewportRect,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  baselineLineMatches,
  gradeReaderOverlapApplet,
  type OverlapInputAxis,
  type OverlapOptionStatus,
  type OverlapPictureExpectation,
  type OverlapScenarioStepExpectation,
  type OverlapTableRowExpectation,
  type ReaderOverlapGradeReport,
  type ReaderOverlapGradingSpec,
} from "./reader-overlap-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "tie-decoy" | "wrong-package-b-pick";

interface OverlapAuthorChannel {
  id: string;
  label: string;
  readers: number;
}

interface OverlapAuthorOption {
  id: string;
  label: string;
  channels: [OverlapAuthorChannel, OverlapAuthorChannel];
  shared_input_id: "overlap_a" | "overlap_b" | null;
  default_shared: number;
  fixed_shared: boolean;
  summary: string;
}

interface ReaderOverlapAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  outreach: {
    one_package_only: boolean;
    equal_cost_options: boolean;
    count_shared_once: boolean;
    independent_overlaps: boolean;
    tie_breaker: string | null;
    base_overlap_a: number;
    base_overlap_b: number;
  };
  options: OverlapAuthorOption[];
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

interface GradingOptionDef {
  label: string;
  ch1Label: string;
  ch1Readers: number;
  ch2Label: string;
  ch2Readers: number;
  sharedSource: "x" | "y" | "fixed";
  fixedShared: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const formatInt = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

function buildReaderOverlapAppletHtml(decision: ReaderOverlapAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const inputA = decision.changeable_inputs.find((c) => c.id === "overlap_a");
  const inputB = decision.changeable_inputs.find((c) => c.id === "overlap_b");
  const optA = decision.options.find((o) => o.shared_input_id === "overlap_a");
  const optB = decision.options.find((o) => o.shared_input_id === "overlap_b");
  const optC = decision.options.find((o) => o.fixed_shared);

  if (
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !inputA ||
    !inputB ||
    !optA ||
    !optB ||
    !optC ||
    decision.options.length !== 3
  ) {
    throw new Error("invented-reader-overlap author input is missing required options or overlap controls");
  }

  const baseX = inputA.base;
  const [minX, maxX] = inputA.range;
  const baseY = inputB.base;
  const [minY, maxY] = inputB.range;

  const evalAuthorOption = (opt: OverlapAuthorOption, overlapA: number, overlapB: number) => {
    const [ch1, ch2] = opt.channels;
    const shared =
      opt.shared_input_id === "overlap_a"
        ? overlapA
        : opt.shared_input_id === "overlap_b"
          ? overlapB
          : opt.default_shared;
    const firstOnly = ch1.readers - shared;
    const secondOnly = ch2.readers - shared;
    const rawTotal = ch1.readers + ch2.readers;
    const uniqueReaders = firstOnly + shared + secondOnly;
    return { opt, ch1, ch2, shared, firstOnly, secondOnly, rawTotal, uniqueReaders };
  };

  const rankAuthorPair = (overlapA: number, overlapB: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorOption(opt, overlapA, overlapB));
    const ordered = [...evaluated].sort((a, b) => b.uniqueReaders - a.uniqueReaders);
    const best = ordered[0];
    if (!best) throw new Error("invented-reader-overlap author input has no options");
    const winners = evaluated.filter((e) => e.uniqueReaders === best.uniqueReaders);
    return { evaluated, ordered, best, winners };
  };

  const baseRank = rankAuthorPair(baseX, baseY);
  const recBase = baseRank.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseRank.best;
  const rawOrdered = [...baseRank.evaluated].sort((a, b) => b.rawTotal - a.rawTotal);
  const rawLeader = rawOrdered[0];
  const rawSecond = rawOrdered[1];
  const rawThird = rawOrdered[2];
  if (!recBase || !rawLeader || !rawSecond || !rawThird) {
    throw new Error("invented-reader-overlap author input failed baseline ranking");
  }

  const othersAtBase = baseRank.ordered.filter((e) => e.opt.id !== recBase.opt.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  let totalPairs = 0;
  let rawMatches = 0;
  let rawStrictlyWrong = 0;
  let rawIncompleteTies = 0;
  let tripleTie: { x: number; y: number; unique: number } | null = null;

  for (let x = minX; x <= maxX; x++) {
    for (let y = minY; y <= maxY; y++) {
      totalPairs += 1;
      const res = rankAuthorPair(x, y);
      if (res.winners.length === 3 && tripleTie === null) {
        tripleTie = { x, y, unique: res.best.uniqueReaders };
      }
      if (res.winners.length === 1 && res.winners[0]?.opt.id === rawLeader.opt.id) {
        rawMatches += 1;
      } else if (res.winners.some((w) => w.opt.id === rawLeader.opt.id)) {
        rawIncompleteTies += 1;
      } else {
        rawStrictlyWrong += 1;
      }
    }
  }

  const rawFailures = rawStrictlyWrong + rawIncompleteTies;
  const rawA = optA.channels[0].readers + optA.channels[1].readers;
  const rawB = optB.channels[0].readers + optB.channels[1].readers;
  const fixedC = optC.channels[0].readers + optC.channels[1].readers - optC.default_shared;
  const tieX = tripleTie?.x ?? rawA - fixedC;
  const tieY = tripleTie?.y ?? rawB - fixedC;
  const abOffset = rawA - rawB;
  const tripleUnique = tripleTie?.unique ?? fixedC;

  const flipSummaryText =
    `Package A wins X <= ${tieX - 1} and X < Y + ${abOffset}; ` +
    `Package B wins Y <= ${tieY - 1} and X > Y + ${abOffset}; ` +
    `Package C wins X >= ${tieX + 1} and Y >= ${tieY + 1}; ` +
    `two-way ties A & B (X = Y + ${abOffset}, Y <= ${tieY - 1}), ` +
    `A & C (X = ${tieX}, Y >= ${tieY + 1}), ` +
    `B & C (Y = ${tieY}, X >= ${tieX + 1}); ` +
    `three-way tie at X = ${tieX}, Y = ${tieY} (all ${tripleUnique}).`;

  const presetAButtonsHtml = inputA.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-x="${val}">X = ${val}</button>`)
    .join("");
  const presetBButtonsHtml = inputB.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-y="${val}">Y = ${val}</button>`)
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
    rankByRawTotals: variant === "decoy",
    capWinnersAtTwo: variant === "tie-decoy",
    wrongPackageBPick: variant === "wrong-package-b-pick",
    baseX,
    minX,
    maxX,
    baseY,
    minY,
    maxY,
    fixedPackageCShared: optC.default_shared,
    recommended: optionsBlock.recommended,
    recommendedBaseUnique: recBase.uniqueReaders,
    recommendedBaseFirstOnly: recBase.firstOnly,
    recommendedBaseShared: recBase.shared,
    recommendedBaseSecondOnly: recBase.secondOnly,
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
  .controls-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @media (min-width: 720px) { .controls-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .control-block { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 44px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.overlap-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.overlap-table th, table.overlap-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.overlap-table th:nth-child(1), table.overlap-table td:nth-child(1) { width: 26%; }
  table.overlap-table th:nth-child(2), table.overlap-table td:nth-child(2) { width: 22%; }
  table.overlap-table th:nth-child(3), table.overlap-table td:nth-child(3) { width: 17%; }
  table.overlap-table th:nth-child(4), table.overlap-table td:nth-child(4) { width: 21%; }
  table.overlap-table th:nth-child(5), table.overlap-table td:nth-child(5) { width: 14%; }
  table.overlap-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why raw totals mislead:</strong> Adding channels without subtracting shared readers always picks ${escapeHtml(rawLeader.opt.label)} (${rawLeader.rawTotal} vs ${rawSecond.rawTotal} and ${rawThird.rawTotal}), matching distinct reach on only ${formatInt(rawMatches)} of ${formatInt(totalPairs)} (X, Y) pairs (failing ${formatInt(rawFailures)}: ${formatInt(rawStrictlyWrong)} strictly wrong plus ${formatInt(rawIncompleteTies)} ties). At X = ${baseX}, Y = ${baseY}, ${escapeHtml(rawLeader.opt.label)} drops to last at ${rawLeader.uniqueReaders} distinct readers.</p>
    <p><strong>Baseline recommendation (at X = ${baseX}, Y = ${baseY}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${recBase.uniqueReaders} distinct readers (${recBase.firstOnly} / ${recBase.shared} / ${recBase.secondOnly})${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.opt.label)} at ${secondAtBase.uniqueReaders} and ${escapeHtml(thirdAtBase.opt.label)} at ${thirdAtBase.uniqueReaders}` : ""}, kept visibly separate from the active recommendation as X and Y change.</p>
    <p><strong>Flips and ties (no tie breaker):</strong> ${escapeHtml(flipSummaryText)}</p>
  </header>

  <section class="panel" aria-label="Shared reader overlaps X and Y comparison">
    <h2>Shared reader overlaps X and Y comparison</h2>
    <div class="summary-box">
      <p id="active-winner-line"></p>
    </div>
    <div class="controls-grid">
      <div class="control-block">
        <div class="field">
          <label for="overlap-a-input">${escapeHtml(inputA.label)}</label>
          <input id="overlap-a-input" type="number" min="${minX}" max="${maxX}" step="${inputA.step}" value="${baseX}" />
        </div>
        <div class="preset-group" aria-label="Package A shared presets">
          ${presetAButtonsHtml}
        </div>
      </div>
      <div class="control-block">
        <div class="field">
          <label for="overlap-b-input">${escapeHtml(inputB.label)}</label>
          <input id="overlap-b-input" type="number" min="${minY}" max="${maxY}" step="${inputB.step}" value="${baseY}" />
        </div>
        <div class="preset-group" aria-label="Package B shared presets">
          ${presetBButtonsHtml}
        </div>
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-inputs-line"></p>
    </div>
    <table class="overlap-table" aria-label="Per-package channels, raw total, first-only shared second-only breakdown, and distinct readers">
      <thead>
        <tr><th>Option</th><th>Channels</th><th>Raw (decoy)</th><th>1st / shared / 2nd</th><th>Distinct</th></tr>
      </thead>
      <tbody id="overlap-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-package overlap pictures">
    <h2>Three packages: first-only, shared (counted once), second-only, and distinct reach</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your outreach choice">
    <h2>Pick one outreach package</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const overlapAInput = document.getElementById("overlap-a-input");
const overlapBInput = document.getElementById("overlap-b-input");
const presetXButtons = Array.from(document.querySelectorAll("[data-preset-x]"));
const presetYButtons = Array.from(document.querySelectorAll("[data-preset-y]"));
const baselineLine = document.getElementById("baseline-line");
const activeInputsLine = document.getElementById("active-inputs-line");
const winnerLine = document.getElementById("active-winner-line");
const overlapTbody = document.getElementById("overlap-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function evalPackage(opt, overlapA, overlapB) {
  const ch1 = opt.channels[0];
  const ch2 = opt.channels[1];
  const shared =
    opt.shared_input_id === "overlap_a"
      ? overlapA
      : opt.shared_input_id === "overlap_b"
        ? overlapB
        : opt.default_shared;
  const firstOnly = ch1.readers - shared;
  const secondOnly = ch2.readers - shared;
  const rawTotal = ch1.readers + ch2.readers;
  const uniqueReaders = firstOnly + shared + secondOnly;
  return { opt, ch1, ch2, shared, firstOnly, secondOnly, rawTotal, uniqueReaders };
}

function rankPackages(evaluated) {
  if (cfg.rankByRawTotals) {
    const ordered = [...evaluated].sort((a, b) => b.rawTotal - a.rawTotal);
    const best = ordered[0];
    const winners = evaluated.filter((e) => e.rawTotal === best.rawTotal);
    return { ordered, winners };
  }
  const ordered = [...evaluated].sort((a, b) => b.uniqueReaders - a.uniqueReaders);
  const best = ordered[0];
  const bestPackages = evaluated.filter((e) => e.uniqueReaders === best.uniqueReaders);
  const winners = cfg.capWinnersAtTwo ? bestPackages.slice(0, 2) : bestPackages;
  return { ordered, winners };
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function buildOverlapSvg(ev, overlapA, overlapB, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;
  const scaleMax = 120;

  const firstW = Number(((ev.firstOnly * barMax) / scaleMax).toFixed(1));
  const sharedW = Number(((ev.shared * barMax) / scaleMax).toFixed(1));
  const secondW = Number(((ev.secondOnly * barMax) / scaleMax).toFixed(1));
  const uniqueW = Number(((ev.uniqueReaders * barMax) / scaleMax).toFixed(1));
  const rawMarkerX = Number((barX + (ev.rawTotal * barMax) / scaleMax).toFixed(1));

  let segments = '<rect x="' + barX + '" y="44" width="' + barMax + '" height="16" rx="2" fill="#e2e8f0" />';
  let cursor = barX;
  if (ev.firstOnly > 0) {
    segments += '<rect x="' + Number(cursor.toFixed(1)) + '" y="44" width="' + firstW + '" height="16" rx="2" fill="#2563eb" />';
    cursor += firstW;
  }
  if (ev.shared > 0) {
    segments += '<rect x="' + Number(cursor.toFixed(1)) + '" y="44" width="' + sharedW + '" height="16" rx="2" fill="#7c3aed" />';
    cursor += sharedW;
  }
  if (ev.secondOnly > 0) {
    segments += '<rect x="' + Number(cursor.toFixed(1)) + '" y="44" width="' + secondW + '" height="16" rx="2" fill="#0d9488" />';
  }
  segments += '<rect x="' + barX + '" y="44" width="' + uniqueW + '" height="16" rx="2" fill="none" stroke="#0f172a" stroke-width="1" />';

  const uniqueBarFill = isWinner ? "#15803d" : "#475569";
  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";
  const inputTag =
    ev.opt.shared_input_id === "overlap_a"
      ? "Input X = " + overlapA + " (" + cfg.minX + "–" + cfg.maxX + ")"
      : ev.opt.shared_input_id === "overlap_b"
        ? "Input Y = " + overlapB + " (" + cfg.minY + "–" + cfg.maxY + ")"
        : "Shared " + ev.shared + " (fixed)";

  return (
    '<svg viewBox="0 0 326 180" role="img" aria-label="' + esc(ev.opt.label) + ' overlap picture">' +
    '<rect x="2" y="2" width="322" height="176" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc(ev.ch1.label + " " + ev.ch1.readers + " + " + ev.ch2.label + " " + ev.ch2.readers) +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("Unique " + ev.uniqueReaders) +
    "</text>" +
    '<text x="10" y="36" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc(ev.firstOnly + " first-only · " + ev.shared + " shared · " + ev.secondOnly + " second-only") +
    "</text>" +
    segments +
    '<text x="10" y="78" text-anchor="start" font-size="10.5" fill="#475569">Blue 1st · Purple shared · Teal 2nd</text>' +
    '<text x="10" y="98" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Unique " + ev.uniqueReaders + " (shared once)") +
    "</text>" +
    '<text x="316" y="98" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Raw " + ev.rawTotal + " (+" + ev.shared + " dup)") +
    "</text>" +
    '<rect x="' + barX + '" y="106" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
    '<rect x="' + barX + '" y="106" width="' + uniqueW + '" height="14" rx="2" fill="' + uniqueBarFill + '" />' +
    '<line x1="' + rawMarkerX + '" y1="103" x2="' + rawMarkerX + '" y2="123" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" />' +
    '<text x="10" y="138" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc(inputTag) +
    "</text>" +
    '<text x="316" y="138" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Active: X = " + overlapA + ", Y = " + overlapB) +
    "</text>" +
    '<text x="10" y="160" text-anchor="start" font-size="10.5" fill="#475569">0–120 scale · red = raw total</text>' +
    '<text x="316" y="160" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  return (
    ev.ch1.label +
    " (" +
    ev.ch1.readers +
    ") + " +
    ev.ch2.label +
    " (" +
    ev.ch2.readers +
    ") = " +
    ev.rawTotal +
    " raw total (+" +
    ev.shared +
    " double-counted): " +
    ev.firstOnly +
    " first-only, " +
    ev.shared +
    " shared (counted once), " +
    ev.secondOnly +
    " second-only = " +
    ev.uniqueReaders +
    " distinct readers."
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
        : "Most distinct"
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
        ev.uniqueReaders +
        " distinct (" +
        ev.firstOnly +
        " / " +
        ev.shared +
        " / " +
        ev.secondOnly +
        ")",
      cost: ev.ch1.label + " " + ev.ch1.readers + " + " + ev.ch2.label + " " + ev.ch2.readers + " (raw " + ev.rawTotal + ")",
    };
  });
}

let handle = null;

function renderOverlaps() {
  const overlapA = Number(overlapAInput.value);
  const overlapB = Number(overlapBInput.value);
  if (
    !Number.isInteger(overlapA) ||
    overlapA < cfg.minX ||
    overlapA > cfg.maxX ||
    !Number.isInteger(overlapB) ||
    overlapB < cfg.minY ||
    overlapB > cfg.maxY
  ) {
    return;
  }

  for (const btn of presetXButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetX) === overlapA);
  }
  for (const btn of presetYButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetY) === overlapB);
  }

  const evaluated = cfg.options.map((opt) => evalPackage(opt, overlapA, overlapB));
  const { winners } = rankPackages(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (X = " +
    cfg.baseX +
    ", Y = " +
    cfg.baseY +
    "): " +
    cfg.recommended +
    " — " +
    cfg.recommendedBaseUnique +
    " distinct readers (" +
    cfg.recommendedBaseFirstOnly +
    " first-only, " +
    cfg.recommendedBaseShared +
    " shared, " +
    cfg.recommendedBaseSecondOnly +
    " second-only).";

  activeInputsLine.textContent =
    "Active overlaps: X = " +
    overlapA +
    " shared (Package A), Y = " +
    overlapB +
    " shared (Package B), Package C fixed at " +
    cfg.fixedPackageCShared +
    " shared.";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (X = " +
      overlapA +
      ", Y = " +
      overlapB +
      "): Exact tie " +
      (winners.length === 2 ? "between " : "among ") +
      formatWinnerList(winnerLabels) +
      " at " +
      leadWinner.uniqueReaders +
      " distinct readers (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (X = " +
      overlapA +
      ", Y = " +
      overlapB +
      "): " +
      leadWinner.opt.label +
      " wins at " +
      leadWinner.uniqueReaders +
      " distinct readers (" +
      leadWinner.firstOnly +
      " first-only, " +
      leadWinner.shared +
      " shared, " +
      leadWinner.secondOnly +
      " second-only).";
  }

  overlapTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (winnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      ev.ch1.label + " " + ev.ch1.readers + " + " + ev.ch2.label + " " + ev.ch2.readers,
      ev.rawTotal + " (+" + ev.shared + ")",
      ev.firstOnly + " / " + ev.shared + " / " + ev.secondOnly,
      String(ev.uniqueReaders),
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    overlapTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildOverlapSvg(ev, overlapA, overlapB, winnerLabels);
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

const initialEval = cfg.options.map((opt) => evalPackage(opt, cfg.baseX, cfg.baseY));
const initialRanked = rankPackages(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  commitOnOptionEnter: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongPackageBPick && choice.id === "package-b") {
      const packageC = cfg.options.find((o) => o.id === "package-c");
      if (packageC) {
        handle.setRecordState({ status: "recorded", id: packageC.id, label: packageC.label });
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

overlapAInput.addEventListener("input", renderOverlaps);
overlapAInput.addEventListener("change", renderOverlaps);
overlapBInput.addEventListener("input", renderOverlaps);
overlapBInput.addEventListener("change", renderOverlaps);

for (const btn of presetXButtons) {
  btn.addEventListener("click", () => {
    overlapAInput.value = btn.dataset.presetX ?? String(cfg.baseX);
    renderOverlaps();
  });
}
for (const btn of presetYButtons) {
  btn.addEventListener("click", () => {
    overlapBInput.value = btn.dataset.presetY ?? String(cfg.baseY);
    renderOverlaps();
  });
}

renderOverlaps();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildReaderOverlapGradingSpec(gradingKey: DecisionGradingKey): ReaderOverlapGradingSpec {
  const options: readonly GradingOptionDef[] = [
    {
      label: "Package A (Newsletter & Posters)",
      ch1Label: "Newsletter",
      ch1Readers: 60,
      ch2Label: "Posters",
      ch2Readers: 50,
      sharedSource: "x",
      fixedShared: 35,
    },
    {
      label: "Package B (Radio & Flyers)",
      ch1Label: "Radio",
      ch1Readers: 55,
      ch2Label: "Flyers",
      ch2Readers: 45,
      sharedSource: "y",
      fixedShared: 10,
    },
    {
      label: "Package C (Podcast & Bookmarks)",
      ch1Label: "Podcast",
      ch1Readers: 45,
      ch2Label: "Bookmarks",
      ch2Readers: 40,
      sharedSource: "fixed",
      fixedShared: 5,
    },
  ];

  const baselineOverlapA = 35;
  const baselineOverlapB = 10;

  const computePackage = (opt: GradingOptionDef, overlapA: number, overlapB: number) => {
    const shared = opt.sharedSource === "x" ? overlapA : opt.sharedSource === "y" ? overlapB : opt.fixedShared;
    const firstOnly = opt.ch1Readers - shared;
    const secondOnly = opt.ch2Readers - shared;
    const rawTotal = opt.ch1Readers + opt.ch2Readers;
    const uniqueReaders = firstOnly + shared + secondOnly;
    return {
      label: opt.label,
      overlapA,
      overlapB,
      ch1Label: opt.ch1Label,
      ch1Readers: opt.ch1Readers,
      ch2Label: opt.ch2Label,
      ch2Readers: opt.ch2Readers,
      firstOnly,
      shared,
      secondOnly,
      rawTotal,
      uniqueReaders,
      sharedSource: opt.sharedSource,
    };
  };

  const rankTruth = (overlapA: number, overlapB: number) => {
    const evaluated = options.map((opt) => computePackage(opt, overlapA, overlapB));
    const ordered = [...evaluated].sort((a, b) => b.uniqueReaders - a.uniqueReaders);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.uniqueReaders === best.uniqueReaders);
    const winnerSet = new Set(winners.map((w) => w.label));
    return { evaluated, best, winners, winnerSet };
  };

  const optionStatus = (label: string, winnerSet: ReadonlySet<string>): OverlapOptionStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (overlapA: number, overlapB: number, includeChangeCheck: boolean): OverlapPictureExpectation[] => {
    const { evaluated, winnerSet } = rankTruth(overlapA, overlapB);
    return evaluated.map((ev) => ({
      label: ev.label,
      overlapA: ev.overlapA,
      overlapB: ev.overlapB,
      ch1Label: ev.ch1Label,
      ch1Readers: ev.ch1Readers,
      ch2Label: ev.ch2Label,
      ch2Readers: ev.ch2Readers,
      firstOnly: ev.firstOnly,
      shared: ev.shared,
      secondOnly: ev.secondOnly,
      rawTotal: ev.rawTotal,
      uniqueReaders: ev.uniqueReaders,
      status: optionStatus(ev.label, winnerSet),
      ...(includeChangeCheck
        ? {
            expectSignatureChange:
              ev.sharedSource === "x"
                ? overlapA !== baselineOverlapA
                : ev.sharedSource === "y"
                  ? overlapB !== baselineOverlapB
                  : false,
          }
        : {}),
    }));
  };

  const makeScenario = (params: {
    key: string;
    overlapA: number;
    overlapB: number;
    change: OverlapInputAxis;
    viaPreset?: boolean;
    isCorner?: boolean;
    withDynamicPictures?: boolean;
  }): OverlapScenarioStepExpectation => {
    const { evaluated, best, winners } = rankTruth(params.overlapA, params.overlapB);
    const expectedRows: OverlapTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      ch1Label: ev.ch1Label,
      ch1Readers: ev.ch1Readers,
      ch2Label: ev.ch2Label,
      ch2Readers: ev.ch2Readers,
      rawTotal: ev.rawTotal,
      shared: ev.shared,
      firstOnly: ev.firstOnly,
      secondOnly: ev.secondOnly,
      uniqueReaders: ev.uniqueReaders,
    }));

    return {
      key: params.key,
      overlapA: params.overlapA,
      overlapB: params.overlapB,
      change: params.change,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      ...(params.isCorner ? { isCorner: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerUnique: best.uniqueReaders,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.overlapA, params.overlapB, true) }
        : {}),
    };
  };

  const scenarioSteps: OverlapScenarioStepExpectation[] = [
    makeScenario({ key: "default-35-10", overlapA: 35, overlapB: 10, change: "none" }),
    makeScenario({ key: "walk-15-10", overlapA: 15, overlapB: 10, change: "x" }),
    makeScenario({ key: "walk-15-25", overlapA: 15, overlapB: 25, change: "y" }),
    makeScenario({ key: "walk-35-25", overlapA: 35, overlapB: 25, change: "x", viaPreset: true }),
    makeScenario({ key: "bc-neighbor-35-21", overlapA: 35, overlapB: 21, change: "y" }),
    makeScenario({ key: "bc-tie-35-20", overlapA: 35, overlapB: 20, change: "y", viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "bc-neighbor-35-19", overlapA: 35, overlapB: 19, change: "y" }),
    makeScenario({ key: "triple-neighbor-30-19", overlapA: 30, overlapB: 19, change: "x", viaPreset: true }),
    makeScenario({ key: "triple-neighbor-29-19", overlapA: 29, overlapB: 19, change: "x" }),
    makeScenario({ key: "triple-neighbor-29-20", overlapA: 29, overlapB: 20, change: "y", viaPreset: true }),
    makeScenario({ key: "triple-tie-30-20", overlapA: 30, overlapB: 20, change: "x", viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "triple-neighbor-31-20", overlapA: 31, overlapB: 20, change: "x" }),
    makeScenario({ key: "triple-neighbor-31-21", overlapA: 31, overlapB: 21, change: "y" }),
    makeScenario({ key: "triple-neighbor-30-21", overlapA: 30, overlapB: 21, change: "x", viaPreset: true }),
    makeScenario({ key: "ac-tie-30-30", overlapA: 30, overlapB: 30, change: "y", viaPreset: true }),
    makeScenario({ key: "ac-neighbor-29-30", overlapA: 29, overlapB: 30, change: "x" }),
    makeScenario({ key: "ac-neighbor-31-30", overlapA: 31, overlapB: 30, change: "x" }),
    makeScenario({ key: "bridge-50-30", overlapA: 50, overlapB: 30, change: "x", viaPreset: true }),
    makeScenario({ key: "corner-50-45", overlapA: 50, overlapB: 45, change: "y", viaPreset: true, isCorner: true, withDynamicPictures: true }),
    makeScenario({ key: "corner-0-45", overlapA: 0, overlapB: 45, change: "x", viaPreset: true, isCorner: true }),
    makeScenario({ key: "corner-0-0", overlapA: 0, overlapB: 0, change: "y", viaPreset: true, isCorner: true }),
    makeScenario({ key: "corner-50-0", overlapA: 50, overlapB: 0, change: "x", viaPreset: true, isCorner: true }),
    makeScenario({ key: "bridge-20-0", overlapA: 20, overlapB: 0, change: "x", viaPreset: true }),
    makeScenario({ key: "ab-tie-20-10", overlapA: 20, overlapB: 10, change: "y", viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "ab-neighbor-19-10", overlapA: 19, overlapB: 10, change: "x" }),
    makeScenario({ key: "ab-neighbor-21-10", overlapA: 21, overlapB: 10, change: "x" }),
  ];

  return {
    gradingKey,
    baselineOverlapA,
    baselineOverlapB,
    baselineUniqueReaders: 90,
    fixedPackageCShared: 5,
    pickTestOverlapA: 40,
    pickTestOverlapB: 25,
    leadChecks: {
      heading:
        /which\s+equal-cost\s+festival\s+outreach\s+package\s+reaches\s+the\s+most\s+distinct\s+readers[\s\S]*X\s*=\s*35(?!\d|[.,]\d)[\s\S]*Y\s*=\s*10(?!\d|[.,]\d)/i,
      purpose:
        /reach\s+the\s+most\s+distinct\s+readers[\s\S]*one\s+outreach\s+package[\s\S]*count\s+anyone\s+who\s+sees\s+both\s+channels\s+once,\s*not\s+twice[\s\S]*festival\s+publicity\s+lead/i,
      stakes: [
        /raw\s+totals\s+mislead[\s\S]*Package\s+A\s*\(Newsletter\s*&\s*Posters\)[\s\S]*(?<![\d.,])110(?!\d|[.,]\d)[\s\S]*(?<![\d.,])100(?!\d|[.,]\d)[\s\S]*(?<![\d.,])85(?!\d|[.,]\d)[\s\S]*(?<![\d.,])1,?170\s+of\s+2,?346(?!\d|[.,]\d)[\s\S]*(?<![\d.,])1,?176(?!\d|[.,]\d)[\s\S]*(?<![\d.,])1,?130(?!\d|[.,]\d)[\s\S]*(?<![\d.,])46(?!\d|[.,]\d)/i,
        /X\s*=\s*35,\s*Y\s*=\s*10(?!\d|[.,]\d)[\s\S]*Package\s+A\s*\(Newsletter\s*&\s*Posters\)[\s\S]*last[\s\S]*(?<![\d.,])75\s+distinct\s+readers/i,
        /Package\s+B\s*\(Radio\s*&\s*Flyers\)[\s\S]*(?<![\d.,])90\s+distinct\s+readers[\s\S]*Package\s+C\s*\(Podcast\s*&\s*Bookmarks\)[\s\S]*(?<![\d.,])80(?!\d|[.,]\d)[\s\S]*Package\s+A\s*\(Newsletter\s*&\s*Posters\)[\s\S]*(?<![\d.,])75(?!\d|[.,]\d)/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*X\s*=\s*35,\s*Y\s*=\s*10(?!\d|[.,]\d)[\s\S]*(?<![\d.,])90\s+distinct\s+readers[\s\S]*separate\s+from\s+the\s+active\s+recommendation/i,
      flipCaveat: [
        /two-way\s+ties[\s\S]*X\s*=\s*Y\s*\+\s*10(?!\d|[.,]\d)[\s\S]*X\s*=\s*30(?!\d|[.,]\d)[\s\S]*Y\s*=\s*20(?!\d|[.,]\d)/i,
        /Package\s+C\s+wins\s+X\s*>=\s*31\s+and\s+Y\s*>=\s*21(?!\d|[.,]\d)/i,
        /three-way\s+tie[\s\S]*X\s*=\s*30,\s*Y\s*=\s*20(?!\d|[.,]\d)[\s\S]*(?<![\d.,])80(?!\d|[.,]\d)/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineOverlapA, baselineOverlapB, false),
    minPictureLabelPx: 9.5,
    presetOverlapA: [0, 20, 30, 35, 50],
    presetOverlapB: [0, 10, 20, 30, 45],
    scenarioSteps,
  };
}

function formatVariantSummary(name: string, report: ReaderOverlapGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | scenarios=${report.scenarios.passed}(indep=${report.scenarios.independentInputsOk},corners=${report.scenarios.cornersOk},tie2=${report.scenarios.twoWayTiesOk},tie3=${report.scenarios.tripleTieOk},flip=${report.scenarios.flipOk},dyn=${report.scenarios.dynamicPicturesOk}) | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepXY=${report.digits.bothInputsPreservedOk}) | choices=${report.choices.passed}(undoXY=${report.choices.bothInputsPreservedAfterUndoOk}) | reasons=${reasons}`;
}

interface FirstNumericEditMeasurement extends FirstActivationMeasurement {
  viewport: { width: number; height: number };
  controlUsable: boolean;
  controlRect: ViewportRect | null;
  controlInView: boolean;
  inputABefore: string;
  inputAAfter: string;
  inputBBefore: string;
  inputBAfter: string;
  consequenceRectBefore: ViewportRect | null;
  consequenceInViewBefore: boolean;
  consequenceInViewAfter: boolean;
  answerRecorded: boolean;
}

const formatViewportRect = (r: ViewportRect | null): string =>
  r ? `l=${r.left},r=${r.right},t=${r.top},b=${r.bottom},w=${r.width},h=${r.height}` : "none";

function formatExpectedSingleWinnerLine(step: OverlapScenarioStepExpectation): string {
  const winnerLabel = step.expectedWinners[0];
  if (step.expectedWinners.length !== 1 || !winnerLabel) {
    throw new Error(`Expected a single winner for ${step.key}, got ${step.expectedWinners.length}`);
  }
  const winnerRow = step.expectedRows.find((row) => row.label === winnerLabel);
  if (!winnerRow) {
    throw new Error(`Missing expected row for winner ${winnerLabel} at ${step.key}`);
  }
  return `Active recommendation (X = ${step.overlapA}, Y = ${step.overlapB}): ${winnerRow.label} wins at ${winnerRow.uniqueReaders} distinct readers (${winnerRow.firstOnly} first-only, ${winnerRow.shared} shared, ${winnerRow.secondOnly} second-only).`;
}

async function readElementViewportBox(locator: Locator): Promise<{ rect: ViewportRect; inView: boolean } | null> {
  if ((await locator.count()) !== 1 || !(await locator.isVisible())) return null;
  return locator.evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) <= 0 || r.width <= 0 || r.height <= 0) {
      return null;
    }
    const n = (v: number) => Math.round(v * 10) / 10;
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    return {
      rect: { left: n(r.left), right: n(r.right), top: n(r.top), bottom: n(r.bottom), width: n(r.width), height: n(r.height) },
      inView: r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 1,
    };
  });
}

async function readVisibleConsequenceBox(page: Page, consequence: Locator, expectedText: string) {
  const matches = page.getByText(expectedText);
  const [count, matchingCount] = await Promise.all([consequence.count(), matches.count()]);
  const text = count === 1 && (await consequence.isVisible()) ? normalizeSpace(await consequence.innerText()) : "";
  const box = await readElementViewportBox(consequence);
  let inViewMatchRect: ViewportRect | null = null;
  for (let i = 0; i < matchingCount; i += 1) {
    const matchBox = await readElementViewportBox(matches.nth(i));
    if (matchBox?.inView) {
      inViewMatchRect = matchBox.rect;
      break;
    }
  }
  return { text, box, matchingCount, inViewMatchRect };
}

async function measureFirstOverlapA15Edit(
  page: Page,
  baselineOverlapA: number,
  baselineOverlapB: number,
  targetOverlapA: number,
  targetOverlapB: number,
  expectedBefore: string,
  expectedAfter: string,
): Promise<FirstNumericEditMeasurement> {
  const startedAt = performance.now();
  const overlapAInput = page.locator("#overlap-a-input");
  const overlapBInput = page.locator("#overlap-b-input");
  const winnerLine = page.locator("#active-winner-line");
  const readScroll = () =>
    page.evaluate(() => [Math.round(window.scrollX * 10) / 10, Math.round(window.scrollY * 10) / 10] as const);

  await installEventListeners(page);
  try {
    const [viewport, scrollBefore, controlCount, controlBCount, controlBox, beforeConseq, beforeEvents] =
      await Promise.all([
        page.evaluate(() => ({ width: document.documentElement.clientWidth, height: document.documentElement.clientHeight })),
        readScroll(),
        overlapAInput.count(),
        overlapBInput.count(),
        readElementViewportBox(overlapAInput),
        readVisibleConsequenceBox(page, winnerLine, expectedAfter),
        readEventLog(page),
      ]);
    const controlUsable = controlCount === 1 && (await overlapAInput.isVisible()) && (await overlapAInput.isEnabled());
    const [inputABefore, inputBBefore] = await Promise.all([
      controlCount === 1 ? overlapAInput.inputValue() : Promise.resolve(""),
      controlBCount === 1 ? overlapBInput.inputValue() : Promise.resolve(""),
    ]);
    const controlRect = controlBox?.rect ?? null;
    const controlInView = Boolean(controlBox?.inView);

    const reasons: string[] = [];
    if (scrollBefore[0] !== 0 || scrollBefore[1] !== 0) reasons.push("initial-scroll-nonzero");
    if (!controlUsable) reasons.push("control-unusable");
    else if (!controlInView) reasons.push("control-out-of-view");
    if (beforeConseq.text.includes(expectedAfter)) reasons.push("initial-consequence-already-matches");

    let effect: FirstActivationEffectResult;
    let scrollAfter = scrollBefore;
    let inputAAfter = inputABefore;
    let inputBAfter = inputBBefore;
    let afterConseq = beforeConseq;

    if (beforeConseq.inViewMatchRect) {
      effect = { passed: false, reason: "consequence-already-visible", consequenceRect: beforeConseq.inViewMatchRect };
    } else if (controlUsable && controlInView) {
      // Direct fill without harness scroll; does not claim native soft keyboard coverage.
      await overlapAInput.fill(String(targetOverlapA));
      await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
      [scrollAfter, inputAAfter, inputBAfter, afterConseq] = await Promise.all([
        readScroll(),
        overlapAInput.inputValue(),
        controlBCount === 1 ? overlapBInput.inputValue() : Promise.resolve(""),
        readVisibleConsequenceBox(page, winnerLine, expectedAfter),
      ]);
      const reason: FirstActivationEffectReason | null =
        afterConseq.text !== expectedAfter || !afterConseq.box
          ? "consequence-missing"
          : afterConseq.box.inView
            ? null
            : "consequence-out-of-view";
      effect = { passed: reason === null, reason, consequenceRect: afterConseq.box?.rect ?? null };
    } else {
      effect = { passed: false, reason: "consequence-missing", consequenceRect: beforeConseq.box?.rect ?? null };
    }

    if (scrollAfter[0] !== 0 || scrollAfter[1] !== 0) reasons.push("scrolled-on-activation");
    if (afterConseq.text === beforeConseq.text || !afterConseq.text.includes(expectedAfter)) {
      reasons.push("consequence-text-mismatch");
    }
    if (!effect.passed) reasons.push(effect.reason ?? "first-activation-failed");

    const [afterEvents, statusCount] = await Promise.all([readEventLog(page), page.getByRole("status").count()]);
    const answerRecorded =
      afterEvents.picks.length !== beforeEvents.picks.length ||
      afterEvents.undos.length !== beforeEvents.undos.length ||
      statusCount !== 0;

    const baseMeasured: FirstActivationMeasurement = {
      beforeConsequence: beforeConseq.text,
      afterConsequence: afterConseq.text,
      scrollBefore,
      scrollAfter,
      effect,
      trustedPointerTypes: [],
      elapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      reasons,
      passed: reasons.length === 0 && effect.passed,
    };
    const finalized = await finalizeFirstActivationMeasurement(page, baseMeasured, {
      expectedBefore,
      expectedAfter,
      recordedByEvents: answerRecorded,
      extraReasons: [
        ...(inputABefore !== String(baselineOverlapA) ? [`initial-overlap-a-mismatch:${inputABefore}`] : []),
        ...(inputBBefore !== String(baselineOverlapB) ? [`initial-overlap-b-mismatch:${inputBBefore}`] : []),
        ...(inputAAfter !== String(targetOverlapA) ? [`after-overlap-a-mismatch:${inputAAfter}`] : []),
        ...(inputBAfter !== String(targetOverlapB) ? [`after-overlap-b-mismatch:${inputBAfter}`] : []),
        ...(beforeConseq.matchingCount !== 0 && effect.reason !== "consequence-already-visible"
          ? ["consequence-not-unique-before"]
          : []),
        ...(afterConseq.matchingCount > 1 ? ["consequence-not-unique-after"] : []),
      ],
    });
    return {
      ...finalized,
      viewport,
      controlUsable,
      controlRect,
      controlInView,
      inputABefore,
      inputAAfter,
      inputBBefore,
      inputBAfter,
      consequenceRectBefore: beforeConseq.box?.rect ?? null,
      consequenceInViewBefore: Boolean(beforeConseq.box?.inView),
      consequenceInViewAfter: Boolean(afterConseq.box?.inView),
      answerRecorded,
    };
  } finally {
    await removeEventListeners(page);
    await page.evaluate(
      ({ baseX, baseY }) => {
        const inputA = document.getElementById("overlap-a-input");
        const inputB = document.getElementById("overlap-b-input");
        if (inputB instanceof HTMLInputElement) inputB.value = String(baseY);
        if (inputA instanceof HTMLInputElement) {
          inputA.value = String(baseX);
          inputA.dispatchEvent(new Event("input", { bubbles: true }));
        }
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        window.scrollTo(0, 0);
      },
      { baseX: baselineOverlapA, baseY: baselineOverlapB },
    );
  }
}

function formatFirstNumericEditMeasurement(tag: string, viewportLabel: string, m: FirstNumericEditMeasurement): string {
  return `[${tag}] ${viewportLabel} | ${m.passed ? "PASS" : "FAIL"} | method=direct-fill(no-soft-keyboard) | vp=${m.viewport.width}x${m.viewport.height} | inputs=X:${m.inputABefore}->${m.inputAAfter},Y:${m.inputBBefore}->${m.inputBAfter} | control=${formatViewportRect(m.controlRect)}(usable=${m.controlUsable},inView=${m.controlInView}) | consequence=${JSON.stringify(m.beforeConsequence)}->${JSON.stringify(m.afterConsequence)} | boundsBefore=${formatViewportRect(m.consequenceRectBefore)}(inView=${m.consequenceInViewBefore}) | boundsAfter=${formatViewportRect(m.effect.consequenceRect)}(inView=${m.consequenceInViewAfter}) | scroll=${m.scrollBefore.join(",")}->${m.scrollAfter.join(",")} | recorded=${m.answerRecorded} | reason=${m.reasons.join(",") || "none"} | elapsed=${m.elapsedMs}ms`;
}

describe("invented-reader-overlap whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working reader-overlap applet and rejects matched raw-total, three-way-tie, and wrong Package B confirmation decoys for exact errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-reader-overlap").decision as unknown as ReaderOverlapAuthorDecision;
      const grading = buildReaderOverlapGradingSpec(loadDecisionGrading("invented-reader-overlap"));
      const baselineStep = grading.scenarioSteps.find(
        (step) =>
          step.key === "default-35-10" &&
          step.overlapA === grading.baselineOverlapA &&
          step.overlapB === grading.baselineOverlapB,
      );
      const firstChangingStep = grading.scenarioSteps.find((step) => step.change !== "none");
      if (
        !baselineStep ||
        !firstChangingStep ||
        firstChangingStep.key !== "walk-15-10" ||
        firstChangingStep.change !== "x" ||
        firstChangingStep.viaPreset ||
        firstChangingStep.overlapA === baselineStep.overlapA ||
        firstChangingStep.overlapB !== baselineStep.overlapB
      ) {
        throw new Error(
          "invented-reader-overlap grading spec is missing its default-35-10 baseline or walk-15-10 first numeric edit step",
        );
      }
      const expectedDefaultWinnerLine = formatExpectedSingleWinnerLine(baselineStep);
      const expectedWalk1510WinnerLine = formatExpectedSingleWinnerLine(firstChangingStep);
      if (expectedDefaultWinnerLine === expectedWalk1510WinnerLine) {
        throw new Error("Expected walk-15-10 to change the active recommendation from default-35-10");
      }
      const originalSinglePickTarget = "Package C (Podcast & Bookmarks)";
      const singleTargetGrading: ReaderOverlapGradingSpec = {
        ...grading,
        pickTargetLabels: [originalSinglePickTarget],
      };
      const singleTargetVariants = new Set<AppletVariant>(["decoy", "tie-decoy"]);

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildReaderOverlapAppletHtml(authorDecision, "working"),
        decoy: buildReaderOverlapAppletHtml(authorDecision, "decoy"),
        "tie-decoy": buildReaderOverlapAppletHtml(authorDecision, "tie-decoy"),
        "wrong-package-b-pick": buildReaderOverlapAppletHtml(authorDecision, "wrong-package-b-pick"),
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
        "picture:metrics-mismatch:Package A (Newsletter & Posters)",
        "picture:metrics-mismatch:Package B (Radio & Flyers)",
        "scenario-winner-mismatch:default-35-10",
        "scenario-winner-mismatch:walk-35-25",
        "scenario-winner-mismatch:bc-neighbor-35-21",
        "scenario-tie-mismatch:bc-tie-35-20",
        "scenario-picture-mismatch:bc-tie-35-20:Package A (Newsletter & Posters)",
        "scenario-picture-mismatch:bc-tie-35-20:Package B (Radio & Flyers)",
        "scenario-picture-mismatch:bc-tie-35-20:Package C (Podcast & Bookmarks)",
        "scenario-winner-mismatch:bc-neighbor-35-19",
        "scenario-winner-mismatch:triple-neighbor-30-19",
        "scenario-tie-mismatch:triple-neighbor-29-19",
        "scenario-tie-mismatch:triple-tie-30-20",
        "scenario-picture-mismatch:triple-tie-30-20:Package A (Newsletter & Posters)",
        "scenario-picture-mismatch:triple-tie-30-20:Package B (Radio & Flyers)",
        "scenario-picture-mismatch:triple-tie-30-20:Package C (Podcast & Bookmarks)",
        "scenario-tie-mismatch:triple-neighbor-31-20",
        "scenario-winner-mismatch:triple-neighbor-31-21",
        "scenario-tie-mismatch:triple-neighbor-30-21",
        "scenario-tie-mismatch:ac-tie-30-30",
        "scenario-winner-mismatch:ac-neighbor-31-30",
        "scenario-winner-mismatch:bridge-50-30",
        "scenario-winner-mismatch:corner-50-45",
        "scenario-picture-mismatch:corner-50-45:Package A (Newsletter & Posters)",
        "scenario-picture-mismatch:corner-50-45:Package C (Podcast & Bookmarks)",
        "scenario-winner-mismatch:corner-50-0",
        "scenario-winner-mismatch:bridge-20-0",
        "scenario-tie-mismatch:ab-tie-20-10",
        "scenario-picture-mismatch:ab-tie-20-10:Package A (Newsletter & Posters)",
        "scenario-picture-mismatch:ab-tie-20-10:Package B (Radio & Flyers)",
        "scenario-winner-mismatch:ab-neighbor-21-10",
      ];

      const expectedTieDecoyReasons = [
        "scenario-tie-mismatch:triple-tie-30-20",
        "scenario-picture-mismatch:triple-tie-30-20:Package C (Podcast & Bookmarks)",
      ];
      const expectedTieAgreedKeys = grading.scenarioSteps
        .filter((step) => step.key !== "triple-tie-30-20")
        .map((step) => step.key);
      const expectedTwoWayTieKeys = grading.scenarioSteps
        .filter((step) => step.expectedWinners.length === 2)
        .map((step) => step.key);
      const expectedWrongPackageBPickReasons = ["confirmation-mismatch:Package B (Radio & Flyers)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = ["working", "decoy", "tie-decoy", "wrong-package-b-pick"];
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          `${base}/working`,
          `${base}/decoy`,
          `${base}/tie-decoy`,
          `${base}/wrong-package-b-pick`,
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
            const firstOverlapA15Edit =
              variant === "working" &&
              vp?.width === 390 &&
              vp?.height === 844 &&
              (await page.evaluate(() => navigator.maxTouchPoints > 0))
                ? await measureFirstOverlapA15Edit(
                    page,
                    grading.baselineOverlapA,
                    grading.baselineOverlapB,
                    firstChangingStep.overlapA,
                    firstChangingStep.overlapB,
                    expectedDefaultWinnerLine,
                    expectedWalk1510WinnerLine,
                  )
                : null;
            const report = await gradeReaderOverlapApplet(
              page,
              singleTargetVariants.has(variant) ? singleTargetGrading : grading,
            );
            return { report, firstOverlapA15Edit };
          },
        });

        const checkedRuns = guardRequiredScreenRuns(runsByViewport, "reader-overlap-applet-grader");
        const summarizeTie = (tieDecoy: ReaderOverlapGradeReport | undefined) => ({
          tieFailedKeys: tieDecoy ? tieDecoy.scenarios.steps.filter((step) => !step.ok).map((step) => step.key) : [],
          tiePicFailKeys: tieDecoy
            ? tieDecoy.scenarios.steps.filter((step) => !step.dynamicPicturesOk).map((step) => step.key)
            : [],
          tieAgreedKeys: tieDecoy ? tieDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key) : [],
          tieTwoWayAgreedKeys: tieDecoy
            ? tieDecoy.scenarios.steps
                .filter((step) => expectedTwoWayTieKeys.includes(step.key) && step.ok && step.tieOk)
                .map((step) => step.key)
            : [],
        });

        for (const { viewport, results } of checkedRuns) {
          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = runFor("working");
          const { tieFailedKeys, tiePicFailKeys, tieAgreedKeys, tieTwoWayAgreedKeys } = summarizeTie(
            runFor("tie-decoy")?.report,
          );

          console.log(
            [
              `[reader-overlap-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
              `  tie-decoy failed=[${tieFailedKeys.join(",")}] dynPic=[${tiePicFailKeys.join(",")}] twoWayTies=${tieTwoWayAgreedKeys.length}/${expectedTwoWayTieKeys.length} sampledAgreed=${tieAgreedKeys.length}/${grading.scenarioSteps.length}`,
            ].join("\n"),
          );
          if (workingRun?.firstOverlapA15Edit) {
            console.log(
              formatFirstNumericEditMeasurement(
                "reader-overlap-first-edit",
                viewport.label,
                workingRun.firstOverlapA15Edit,
              ),
            );
          }
        }

        for (const { results } of checkedRuns) {
          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const working = runFor("working")?.report;
          const decoy = runFor("decoy")?.report;
          const tieDecoy = runFor("tie-decoy")?.report;
          const wrongPackageBPick = runFor("wrong-package-b-pick")?.report;
          const { tieFailedKeys, tiePicFailKeys, tieAgreedKeys, tieTwoWayAgreedKeys } = summarizeTie(tieDecoy);

          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(tieDecoy).toBeDefined();
          expect(wrongPackageBPick).toBeDefined();
          if (!working || !decoy || !tieDecoy || !wrongPackageBPick) continue;

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.scenarios.steps).toHaveLength(26);
          expect(working.scenarios.independentInputsOk).toBe(true);
          expect(working.scenarios.cornersOk).toBe(true);
          expect(working.scenarios.twoWayTiesOk).toBe(true);
          expect(working.scenarios.tripleTieOk).toBe(true);
          expect(working.choices.steps).toHaveLength(3);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.bothInputsPreservedAfterUndoOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.scenarios.independentInputsOk).toBe(true);
          expect(decoy.scenarios.cornersOk).toBe(false);
          expect(decoy.scenarios.twoWayTiesOk).toBe(false);
          expect(decoy.scenarios.tripleTieOk).toBe(false);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(1);
          expect(decoy.choices.passed).toBe(true);
          expect(decoy.reasons).toEqual(expectedDecoyReasons);

          const tieTripleStep = tieDecoy.scenarios.steps.find((step) => step.key === "triple-tie-30-20");
          expect(tieDecoy.passed).toBe(false);
          expect(tieDecoy.hasHorizontalOverflow).toBe(false);
          expect(tieDecoy.lead.passed).toBe(true);
          expect(tieDecoy.pictures.optionCount).toBe(3);
          expect(tieDecoy.pictures.distinctPictureCount).toBe(3);
          expect(tieDecoy.pictures.geometryOk).toBe(true);
          expect(tieDecoy.pictures.metricsOk).toBe(true);
          expect(tieDecoy.pictures.passed).toBe(true);
          expect(tieDecoy.scenarios.controlsReady).toBe(true);
          expect(tieDecoy.scenarios.steps).toHaveLength(26);
          expect(tieDecoy.scenarios.independentInputsOk).toBe(true);
          expect(tieDecoy.scenarios.cornersOk).toBe(true);
          expect(tieDecoy.scenarios.twoWayTiesOk).toBe(true);
          expect(tieDecoy.scenarios.tripleTieOk).toBe(false);
          expect(tieDecoy.scenarios.flipOk).toBe(true);
          expect(tieDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(tieDecoy.scenarios.passed).toBe(false);
          expect(tieTripleStep?.overlapA).toBe(30);
          expect(tieTripleStep?.overlapB).toBe(20);
          expect(tieTripleStep?.otherPreservedOk).toBe(true);
          expect(tieTripleStep?.baselineDistinctOk).toBe(true);
          expect(tieTripleStep?.activeInputsLineOk).toBe(true);
          expect(tieTripleStep?.winnerOk).toBe(false);
          expect(tieTripleStep?.tieOk).toBe(false);
          expect(tieTripleStep?.tableOk).toBe(true);
          expect(tieTripleStep?.dynamicPicturesOk).toBe(false);
          expect(tieTripleStep?.ok).toBe(false);
          expect(tieFailedKeys).toEqual(["triple-tie-30-20"]);
          expect(tiePicFailKeys).toEqual(["triple-tie-30-20"]);
          expect(tieTwoWayAgreedKeys).toEqual(expectedTwoWayTieKeys);
          expect(tieTwoWayAgreedKeys).toHaveLength(6);
          expect(tieAgreedKeys).toEqual(expectedTieAgreedKeys);
          expect(tieAgreedKeys).toHaveLength(25);
          expect(tieDecoy.digits.passed).toBe(true);
          expect(tieDecoy.choices.steps).toHaveLength(1);
          expect(tieDecoy.choices.steps[0]?.eventMatched).toBe(true);
          expect(tieDecoy.choices.steps[0]?.confirmationMatched).toBe(true);
          expect(tieDecoy.choices.bothInputsPreservedAfterUndoOk).toBe(true);
          expect(tieDecoy.choices.passed).toBe(true);
          expect(tieDecoy.reasons).toEqual(expectedTieDecoyReasons);

          expect(wrongPackageBPick.passed).toBe(false);
          expect(wrongPackageBPick.hasHorizontalOverflow).toBe(false);
          expect(wrongPackageBPick.lead.passed).toBe(true);
          expect(wrongPackageBPick.pictures.passed).toBe(true);
          expect(wrongPackageBPick.scenarios.passed).toBe(true);
          expect(wrongPackageBPick.digits.passed).toBe(true);
          expect(wrongPackageBPick.choices.passed).toBe(false);
          expect(wrongPackageBPick.choices.bothInputsPreservedAfterUndoOk).toBe(true);
          expect(wrongPackageBPick.choices.steps).toHaveLength(3);
          expect(wrongPackageBPick.choices.steps[0]?.eventMatched).toBe(true);
          expect(wrongPackageBPick.choices.steps[0]?.confirmationMatched).toBe(false);
          expect(wrongPackageBPick.choices.steps[0]?.undoOk).toBe(true);
          expect(wrongPackageBPick.choices.steps[0]?.ok).toBe(false);
          expect(wrongPackageBPick.choices.steps[1]?.ok).toBe(true);
          expect(wrongPackageBPick.choices.steps[2]?.ok).toBe(true);
          expect(wrongPackageBPick.reasons).toEqual(expectedWrongPackageBPickReasons);
        }

        const phoneFirstEdit =
          checkedRuns
            .find(({ viewport }) => viewport.width === 390 && viewport.height === 844 && viewport.hasTouch)
            ?.results.find((entry) => entry.item === "working")?.report.firstOverlapA15Edit ?? null;

        expect(phoneFirstEdit).not.toBeNull();
        if (phoneFirstEdit) {
          expect(phoneFirstEdit.controlUsable).toBe(true);
          expect(phoneFirstEdit.controlRect).not.toBeNull();
          expect(phoneFirstEdit.controlInView).toBe(true);
          expect(phoneFirstEdit.inputABefore).toBe(String(grading.baselineOverlapA));
          expect(phoneFirstEdit.inputBBefore).toBe(String(grading.baselineOverlapB));
          expect(phoneFirstEdit.inputAAfter).toBe(String(firstChangingStep.overlapA));
          expect(phoneFirstEdit.inputBAfter).toBe(String(firstChangingStep.overlapB));
          expect(phoneFirstEdit.beforeConsequence).toBe(expectedDefaultWinnerLine);
          expect(phoneFirstEdit.afterConsequence).toBe(expectedWalk1510WinnerLine);
          expect(phoneFirstEdit.scrollBefore).toEqual([0, 0]);
          expect(phoneFirstEdit.scrollAfter).toEqual([0, 0]);
          expect(phoneFirstEdit.effect.reason).toBeNull();
          expect(phoneFirstEdit.effect.consequenceRect).not.toBeNull();
          expect(phoneFirstEdit.effect.passed).toBe(true);
          expect(phoneFirstEdit.consequenceInViewAfter).toBe(true);
          expect(phoneFirstEdit.answerRecorded).toBe(false);
          expect(phoneFirstEdit.reasons).toEqual([]);
          expect(phoneFirstEdit.passed).toBe(true);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("reader-overlap", () => {
  const grading = buildReaderOverlapGradingSpec(loadDecisionGrading("invented-reader-overlap"));
  const headingText =
    "Which equal-cost festival outreach package reaches the most distinct readers when shared overlap is X = 35 for Package A and Y = 10 for Package B?";
  const stakes0Text =
    "Why raw totals mislead: Adding channels without subtracting shared readers always picks Package A (Newsletter & Posters) (110 vs 100 and 85), matching distinct reach on only 1,170 of 2,346 (X, Y) pairs (failing 1,176: 1,130 strictly wrong plus 46 ties).";
  const stakes1Text =
    "At X = 35, Y = 10, Package A (Newsletter & Posters) drops to last at 75 distinct readers.";
  const baselineLead =
    "Baseline recommendation (at X = 35, Y = 10): Package B (Radio & Flyers) is recommended at 90 distinct readers (50 / 10 / 30) ahead of Package C (Podcast & Bookmarks) at 80 and Package A (Newsletter & Posters) at 75, kept visibly separate from the active recommendation as X and Y change.";
  const flip0Text = "two-way ties A & B (X = Y + 10, Y <= 19), A & C (X = 30, Y >= 21), B & C (Y = 20, X >= 31)";
  const flip1Text = "Package C wins X >= 31 and Y >= 21.";
  const flip2Text = "three-way tie at X = 30, Y = 20 (all 80).";
  const baselineLineText =
    "Baseline recommendation (X = 35, Y = 10): Package B (Radio & Flyers) — 90 distinct readers (50 first-only, 10 shared, 30 second-only).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const f0 = patternAt(grading.leadChecks.flipCaveat, 0, "flipCaveat");
  const f1 = patternAt(grading.leadChecks.flipCaveat, 1, "flipCaveat");
  const f2 = patternAt(grading.leadChecks.flipCaveat, 2, "flipCaveat");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(
      text,
      grading.baselineOverlapA,
      grading.baselineOverlapB,
      grading.gradingKey.truth.recommended,
      grading.baselineUniqueReaders,
    );
  return [
    { label: "heading", token: "X = 35", nearMiss: "X = 350", check: grading.leadChecks.heading, validText: headingText },
    { label: "heading", token: "Y = 10", nearMiss: "Y = 100", check: grading.leadChecks.heading, validText: headingText },
    { label: "stakes[0]", token: "110", nearMiss: "1110", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "100", nearMiss: "1100", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "85", nearMiss: "185", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "1,170 of 2,346", nearMiss: "11,170 of 2,346", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "1,170 of 2,346", nearMiss: "1,170 of 2,3460", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "1,176", nearMiss: "11,176", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "1,130", nearMiss: "11,130", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "46", nearMiss: "146", check: s0, validText: stakes0Text, mutateFrom: "plus 46 ties", mutateTo: "plus 146 ties" },
    { label: "stakes[1]", token: "Y = 10", nearMiss: "Y = 100", check: s1, validText: stakes1Text },
    { label: "stakes[1]", token: "75 distinct readers", nearMiss: "175 distinct readers", check: s1, validText: stakes1Text },
    { label: "stakes[2]", token: "90 distinct readers", nearMiss: "190 distinct readers", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "80", nearMiss: "180", check: s2, validText: baselineLead, mutateFrom: "at 80", mutateTo: "at 180" },
    { label: "stakes[2]", token: "75", nearMiss: "175", check: s2, validText: baselineLead, mutateFrom: "at 75,", mutateTo: "at 175," },
    { label: "baselineDistinction", token: "Y = 10", nearMiss: "Y = 100", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "90 distinct readers", nearMiss: "190 distinct readers", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "flipCaveat[0]", token: "+ 10", nearMiss: "+ 100", check: f0, validText: flip0Text },
    { label: "flipCaveat[0]", token: "X = 30", nearMiss: "X = 300", check: f0, validText: flip0Text },
    { label: "flipCaveat[0]", token: "Y = 20", nearMiss: "Y = 200", check: f0, validText: flip0Text },
    { label: "flipCaveat[1]", token: "Y >= 21", nearMiss: "Y >= 210", check: f1, validText: flip1Text },
    { label: "flipCaveat[2]", token: "Y = 20", nearMiss: "Y = 200", check: f2, validText: flip2Text },
    { label: "flipCaveat[2]", token: "80", nearMiss: "180", check: f2, validText: flip2Text },
    { label: "baselineLineMatches", token: "90 distinct readers", nearMiss: "1.90 distinct readers", check: checkBaselineLine, validText: baselineLineText },
    { label: "baselineLineMatches", token: "90 distinct readers", nearMiss: "v90 distinct readers", check: checkBaselineLine, validText: baselineLineText },
  ];
});
