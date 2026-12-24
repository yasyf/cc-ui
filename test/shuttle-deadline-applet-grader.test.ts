import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { guardRequiredScreenRuns, runViewportCasesConcurrently } from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  baselineLineMatches,
  gradeShuttleDeadlineApplet,
  type ShuttleDeadlineGradeReport,
  type ShuttleDeadlineGradingSpec,
  type ShuttleOptionStatus,
  type ShuttleOutcomeExpectation,
  type ShuttlePictureExpectation,
  type ShuttleScenarioStepExpectation,
  type ShuttleTableRowExpectation,
} from "./shuttle-deadline-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "strict-decoy" | "wrong-shuttle-c-pick";

interface ShuttleAuthorOutcome {
  minutes: number;
  probability_pct: number;
}

interface ShuttleAuthorOption {
  id: string;
  label: string;
  outcomes: ShuttleAuthorOutcome[];
  summary: string;
}

interface ShuttleDeadlineAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  trip: {
    one_shuttle_only: boolean;
    equal_cost_options: boolean;
    inclusive_deadline: boolean;
    tie_breaker: string | null;
    base_deadline_min: number;
  };
  options: ShuttleAuthorOption[];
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
  outcomes: readonly ShuttleOutcomeExpectation[];
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function buildShuttleDeadlineAppletHtml(
  decision: ShuttleDeadlineAuthorDecision,
  variant: AppletVariant,
): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const deadlineInput = decision.changeable_inputs.find((c) => c.id === "deadline_min");
  if (!optionsBlock || optionsBlock.kind !== "options" || !deadlineInput || decision.options.length !== 3) {
    throw new Error("invented-shuttle-deadline author input is missing required options or deadline control");
  }

  const baseD = deadlineInput.base;
  const [minD, maxD] = deadlineInput.range;

  const evalAuthorShuttle = (opt: ShuttleAuthorOption, deadlineMin: number) => {
    const totalPct = opt.outcomes.reduce((sum, o) => sum + o.probability_pct, 0);
    const meanMin = opt.outcomes.reduce((sum, o) => sum + o.minutes * o.probability_pct, 0) / 100;
    const onTimePct = opt.outcomes
      .filter((o) => o.minutes <= deadlineMin)
      .reduce((sum, o) => sum + o.probability_pct, 0);
    const latePct = totalPct - onTimePct;
    return { opt, deadlineMin, meanMin, onTimePct, latePct };
  };

  const rankAuthorDeadline = (deadlineMin: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorShuttle(opt, deadlineMin));
    const ordered = [...evaluated].sort((a, b) => b.onTimePct - a.onTimePct);
    const best = ordered[0];
    if (!best) throw new Error("invented-shuttle-deadline author input has no options");
    const winners = evaluated.filter((e) => e.onTimePct === best.onTimePct);
    return { evaluated, ordered, best, winners };
  };

  const baseRank = rankAuthorDeadline(baseD);
  const recBase = baseRank.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseRank.best;
  const meanOrdered = [...baseRank.evaluated].sort((a, b) => a.meanMin - b.meanMin);
  const meanLeader = meanOrdered[0];
  const meanSecond = meanOrdered[1];
  const meanThird = meanOrdered[2];
  if (!recBase || !meanLeader || !meanSecond || !meanThird) {
    throw new Error("invented-shuttle-deadline author input failed baseline ranking");
  }

  const othersAtBase = baseRank.ordered.filter((e) => e.opt.id !== recBase.opt.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  let totalDeadlines = 0;
  let meanMatches = 0;
  let meanStrictlyWrong = 0;
  let meanIncompleteTies = 0;
  const bands: Array<{
    start: number;
    end: number;
    key: string;
    winnerLabels: string[];
    bestPct: number;
    otherPcts: number[];
  }> = [];

  for (let d = minD; d <= maxD; d++) {
    totalDeadlines += 1;
    const res = rankAuthorDeadline(d);
    const winnerLabels = res.winners.map((w) => w.opt.label);
    const key = winnerLabels.join("|");
    if (res.winners.length === 1 && res.winners[0]?.opt.id === meanLeader.opt.id) {
      meanMatches += 1;
    } else if (res.winners.some((w) => w.opt.id === meanLeader.opt.id)) {
      meanIncompleteTies += 1;
    } else {
      meanStrictlyWrong += 1;
    }

    const prevBand = bands[bands.length - 1];
    if (prevBand && prevBand.key === key && prevBand.end + 1 === d) {
      prevBand.end = d;
    } else {
      const otherPcts = res.ordered
        .filter((e) => e.onTimePct < res.best.onTimePct)
        .map((e) => e.onTimePct);
      bands.push({
        start: d,
        end: d,
        key,
        winnerLabels,
        bestPct: res.best.onTimePct,
        otherPcts,
      });
    }
  }

  const meanFailures = meanStrictlyWrong + meanIncompleteTies;
  const shortLabel = (label: string) => label.replace(/\s*\([^)]*\)$/, "");
  const bandClauses = bands.map((band) => {
    const rangeText = band.start === band.end ? String(band.start) : `${band.start}–${band.end}`;
    const otherText = band.otherPcts.length > 0 ? ` vs ${band.otherPcts.map((p) => `${p}%`).join(", ")}` : "";
    if (band.winnerLabels.length === 1) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} wins ${rangeText} (${band.bestPct}%${otherText})`;
    }
    if (band.winnerLabels.length === 2) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} & ${shortLabel(band.winnerLabels[1] ?? "")} tie ${rangeText} (${band.bestPct}%${otherText})`;
    }
    return `all three tie at ${rangeText} (${band.bestPct}%)`;
  });

  const presetButtonsHtml = deadlineInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-d="${val}">D = ${val}</button>`)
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
    rankByShortestMean: variant === "decoy",
    strictDeadline: variant === "strict-decoy",
    wrongShuttleCPick: variant === "wrong-shuttle-c-pick",
    baseD,
    minD,
    maxD,
    recommended: optionsBlock.recommended,
    recommendedBaseOnTimePct: recBase.onTimePct,
    recommendedBaseLatePct: recBase.latePct,
    recommendedBaseMeanMin: recBase.meanMin,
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
  .preset-btn { min-height: 36px; min-width: 44px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.shuttle-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.shuttle-table th, table.shuttle-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.shuttle-table th:nth-child(1), table.shuttle-table td:nth-child(1) { width: 28%; }
  table.shuttle-table th:nth-child(2), table.shuttle-table td:nth-child(2) { width: 26%; }
  table.shuttle-table th:nth-child(3), table.shuttle-table td:nth-child(3) { width: 13%; }
  table.shuttle-table th:nth-child(4), table.shuttle-table td:nth-child(4) { width: 21%; }
  table.shuttle-table th:nth-child(5), table.shuttle-table td:nth-child(5) { width: 12%; }
  table.shuttle-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why shortest mean misleads:</strong> Fastest average always picks ${escapeHtml(meanLeader.opt.label)} (${meanLeader.meanMin} min vs ${meanSecond.meanMin} and ${meanThird.meanMin} min), matching on-time odds on only ${meanMatches} of ${totalDeadlines} deadlines (failing ${meanFailures}: ${meanStrictlyWrong} strictly wrong plus ${meanIncompleteTies} ties). At D = ${baseD}, ${escapeHtml(meanLeader.opt.label)} finishes last at ${meanLeader.onTimePct}% on-time / ${meanLeader.latePct}% late.</p>
    <p><strong>Baseline recommendation (at D = ${baseD} min):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${recBase.onTimePct}% on-time / ${recBase.latePct}% late${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.opt.label)} at ${secondAtBase.onTimePct}% / ${secondAtBase.latePct}% and ${escapeHtml(thirdAtBase.opt.label)} at ${thirdAtBase.onTimePct}% / ${thirdAtBase.latePct}%` : ""}, kept visibly separate from the active recommendation as D changes.</p>
    <p><strong>Five deadline bands (D = ${minD}–${maxD}, no tie breaker):</strong> ${escapeHtml(bandClauses.join("; "))}.</p>
  </header>

  <section class="panel" aria-label="Arrival deadline D and shuttle on-time comparison">
    <h2>Arrival deadline D and shuttle on-time comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="deadline-min-input">${escapeHtml(deadlineInput.label)}</label>
        <input id="deadline-min-input" type="number" min="${minD}" max="${maxD}" step="${deadlineInput.step}" value="${baseD}" />
      </div>
      <div class="preset-group" aria-label="Arrival deadline presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-deadline-line"></p>
      <p id="active-winner-line"></p>
    </div>
    <table class="shuttle-table" aria-label="Per-shuttle travel-time outcomes, mean travel time, on-time and late split, and on-time chance">
      <thead>
        <tr><th>Option</th><th>Outcomes</th><th>Mean (decoy)</th><th>On-time / late</th><th>On-time</th></tr>
      </thead>
      <tbody id="shuttle-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-shuttle arrival reliability pictures">
    <h2>Three shuttles: travel times relative to inclusive deadline D, mean time, and on-time chance</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your shuttle choice">
    <h2>Pick one shuttle</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const deadlineInput = document.getElementById("deadline-min-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-d]"));
const baselineLine = document.getElementById("baseline-line");
const activeDeadlineLine = document.getElementById("active-deadline-line");
const winnerLine = document.getElementById("active-winner-line");
const shuttleTbody = document.getElementById("shuttle-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function isOutcomeOnTime(minutes, deadlineMin) {
  return cfg.strictDeadline ? minutes < deadlineMin : minutes <= deadlineMin;
}

function evalShuttle(opt, deadlineMin) {
  const totalPct = opt.outcomes.reduce((sum, o) => sum + o.probability_pct, 0);
  const meanMin = opt.outcomes.reduce((sum, o) => sum + o.minutes * o.probability_pct, 0) / 100;
  const onTimePct = opt.outcomes
    .filter((o) => isOutcomeOnTime(o.minutes, deadlineMin))
    .reduce((sum, o) => sum + o.probability_pct, 0);
  const latePct = totalPct - onTimePct;
  return { opt, deadlineMin, meanMin, onTimePct, latePct };
}

function rankShuttles(evaluated) {
  if (cfg.rankByShortestMean) {
    const ordered = [...evaluated].sort((a, b) => a.meanMin - b.meanMin);
    const best = ordered[0];
    const winners = evaluated.filter((e) => e.meanMin === best.meanMin);
    return { ordered, winners };
  }
  const ordered = [...evaluated].sort((a, b) => b.onTimePct - a.onTimePct);
  const best = ordered[0];
  const winners = evaluated.filter((e) => e.onTimePct === best.onTimePct);
  return { ordered, winners };
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function buildShuttleSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;
  const timeMax = 40;

  const deadlineW = Number(((ev.deadlineMin * barMax) / timeMax).toFixed(1));
  const deadlineX = Number((barX + deadlineW).toFixed(1));
  const meanX = Number((barX + (ev.meanMin * barMax) / timeMax).toFixed(1));
  const onTimeW = Number(((ev.onTimePct * barMax) / 100).toFixed(1));
  const lateW = Number(((ev.latePct * barMax) / 100).toFixed(1));

  const outcomesHeader = ev.opt.outcomes.map((o) => o.minutes + " min (" + o.probability_pct + "%)").join(" · ");
  const outcomesSplit = ev.opt.outcomes
    .map(
      (o) =>
        o.minutes + "m " + o.probability_pct + "% " + (isOutcomeOnTime(o.minutes, ev.deadlineMin) ? "on-time" : "late"),
    )
    .join(" · ");

  const outcomeCircles = ev.opt.outcomes
    .map((o) => {
      const cx = Number((barX + (o.minutes * barMax) / timeMax).toFixed(1));
      const r = Number((4 + (o.probability_pct / 100) * 5).toFixed(1));
      const fill = isOutcomeOnTime(o.minutes, ev.deadlineMin) ? "#15803d" : "#dc2626";
      return '<circle cx="' + cx + '" cy="57" r="' + r + '" fill="' + fill + '" stroke="#0f172a" stroke-width="1" />';
    })
    .join("");

  const onTimeFill = isWinner ? "#15803d" : "#2563eb";
  let probBars = '<rect x="' + barX + '" y="114" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />';
  if (ev.onTimePct > 0) {
    probBars += '<rect x="' + barX + '" y="114" width="' + onTimeW + '" height="14" rx="2" fill="' + onTimeFill + '" />';
  }
  if (ev.latePct > 0) {
    probBars +=
      '<rect x="' +
      Number((barX + onTimeW).toFixed(1)) +
      '" y="114" width="' +
      lateW +
      '" height="14" rx="2" fill="#f87171" />';
  }

  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 186" role="img" aria-label="' + esc(ev.opt.label) + ' reliability picture">' +
    '<rect x="2" y="2" width="322" height="182" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc(outcomesHeader) +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("On-time " + ev.onTimePct + "%") +
    "</text>" +
    '<text x="10" y="36" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc(outcomesSplit) +
    "</text>" +
    '<text x="316" y="36" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Mean " + ev.meanMin + "m") +
    "</text>" +
    '<rect x="' + barX + '" y="50" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
    '<rect x="' + barX + '" y="50" width="' + deadlineW + '" height="14" rx="2" fill="#dbeafe" />' +
    '<line x1="' + meanX + '" y1="45" x2="' + meanX + '" y2="69" stroke="#d97706" stroke-width="1.5" stroke-dasharray="3 2" />' +
    '<line x1="' + deadlineX + '" y1="43" x2="' + deadlineX + '" y2="71" stroke="#1d4ed8" stroke-width="2" />' +
    outcomeCircles +
    '<text x="10" y="86" text-anchor="start" font-size="10.5" fill="#475569">' +
    esc("0–40 min · green <= D · red > D") +
    "</text>" +
    '<text x="316" y="86" text-anchor="end" font-size="10.5" font-weight="600" fill="#1d4ed8">' +
    esc("Deadline D = " + ev.deadlineMin + "m") +
    "</text>" +
    '<text x="10" y="106" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("On-time " + ev.onTimePct + "% (<= " + ev.deadlineMin + "m)") +
    "</text>" +
    '<text x="316" y="106" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Late " + ev.latePct + "% (> " + ev.deadlineMin + "m)") +
    "</text>" +
    probBars +
    '<text x="10" y="146" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Mean " + ev.meanMin + " min (decoy)") +
    "</text>" +
    '<text x="316" y="146" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Active: D = " + ev.deadlineMin + " min") +
    "</text>" +
    '<text x="10" y="168" text-anchor="start" font-size="10.5" fill="#475569">Blue line = D · amber = mean</text>' +
    '<text x="316" y="168" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  const parts = ev.opt.outcomes.map(
    (o) =>
      o.minutes +
      " min (" +
      o.probability_pct +
      "%, " +
      (isOutcomeOnTime(o.minutes, ev.deadlineMin) ? "on-time" : "late") +
      ")",
  );
  return (
    "Outcomes: " +
    parts.join(", ") +
    ". Mean " +
    ev.meanMin +
    " min (decoy); at inclusive D = " +
    ev.deadlineMin +
    " min: " +
    ev.onTimePct +
    "% on-time, " +
    ev.latePct +
    "% late."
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
        : "Best odds now"
      : isBaselineRec
        ? "Baseline rec"
        : undefined;
    const badgeTone = isWinner ? "good" : isBaselineRec ? "accent" : undefined;
    return {
      id: ev.opt.id,
      label: ev.opt.label,
      badge,
      badgeTone,
      summary: ev.onTimePct + "% on-time / " + ev.latePct + "% late at D = " + ev.deadlineMin + " min",
      cost:
        ev.opt.outcomes.map((o) => o.minutes + "m (" + o.probability_pct + "%)").join(", ") +
        " · mean " +
        ev.meanMin +
        " min",
    };
  });
}

let handle = null;

function renderDeadline() {
  const deadlineMin = Number(deadlineInput.value);
  if (!Number.isInteger(deadlineMin) || deadlineMin < cfg.minD || deadlineMin > cfg.maxD) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetD) === deadlineMin);
  }

  const evaluated = cfg.options.map((opt) => evalShuttle(opt, deadlineMin));
  const { winners } = rankShuttles(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (D = " +
    cfg.baseD +
    " min): " +
    cfg.recommended +
    " — " +
    cfg.recommendedBaseOnTimePct +
    "% on-time / " +
    cfg.recommendedBaseLatePct +
    "% late (mean " +
    cfg.recommendedBaseMeanMin +
    " min).";

  activeDeadlineLine.textContent =
    "Active deadline: D = " + deadlineMin + " min (inclusive, minutes <= " + deadlineMin + ").";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (D = " +
      deadlineMin +
      " min): Exact tie " +
      (winners.length === 2 ? "between " : "among ") +
      formatWinnerList(winnerLabels) +
      " at " +
      leadWinner.onTimePct +
      "% on-time / " +
      leadWinner.latePct +
      "% late (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (D = " +
      deadlineMin +
      " min): " +
      leadWinner.opt.label +
      " wins at " +
      leadWinner.onTimePct +
      "% on-time / " +
      leadWinner.latePct +
      "% late (mean " +
      leadWinner.meanMin +
      " min).";
  }

  shuttleTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (winnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      ev.opt.outcomes.map((o) => o.minutes + " min (" + o.probability_pct + "%)").join(", "),
      ev.meanMin + " min",
      ev.onTimePct + "% on-time / " + ev.latePct + "% late",
      ev.onTimePct + "%",
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    shuttleTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildShuttleSvg(ev, winnerLabels);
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

const initialEval = cfg.options.map((opt) => evalShuttle(opt, cfg.baseD));
const initialRanked = rankShuttles(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongShuttleCPick && choice.id === "shuttle-c") {
      const shuttleB = cfg.options.find((o) => o.id === "shuttle-b");
      if (shuttleB) {
        handle.setRecordState({ status: "recorded", id: shuttleB.id, label: shuttleB.label });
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

deadlineInput.addEventListener("input", renderDeadline);
deadlineInput.addEventListener("change", renderDeadline);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    deadlineInput.value = btn.dataset.presetD ?? String(cfg.baseD);
    renderDeadline();
  });
}

renderDeadline();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildShuttleDeadlineGradingSpec(gradingKey: DecisionGradingKey): ShuttleDeadlineGradingSpec {
  const options: readonly GradingOptionDef[] = [
    {
      label: "Shuttle A (Express Loop)",
      outcomes: [
        { minutes: 10, probabilityPct: 60 },
        { minutes: 30, probabilityPct: 40 },
      ],
    },
    {
      label: "Shuttle B (Parkway Line)",
      outcomes: [
        { minutes: 15, probabilityPct: 80 },
        { minutes: 35, probabilityPct: 20 },
      ],
    },
    {
      label: "Shuttle C (Direct Tram)",
      outcomes: [{ minutes: 20, probabilityPct: 100 }],
    },
  ];

  const baselineDeadlineMin = 20;
  const pickTestDeadlineMin = 17;

  const computeShuttle = (opt: GradingOptionDef, deadlineMin: number) => {
    const meanMin = opt.outcomes.reduce((sum, o) => sum + o.minutes * o.probabilityPct, 0) / 100;
    const onTimePct = opt.outcomes
      .filter((o) => o.minutes <= deadlineMin)
      .reduce((sum, o) => sum + o.probabilityPct, 0);
    const latePct = 100 - onTimePct;
    return {
      label: opt.label,
      deadlineMin,
      outcomes: opt.outcomes,
      meanMin,
      onTimePct,
      latePct,
    };
  };

  const rankTruth = (deadlineMin: number) => {
    const evaluated = options.map((opt) => computeShuttle(opt, deadlineMin));
    const ordered = [...evaluated].sort((a, b) => b.onTimePct - a.onTimePct);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.onTimePct === best.onTimePct);
    const winnerSet = new Set(winners.map((w) => w.label));
    return { evaluated, best, winners, winnerSet };
  };

  const optionStatus = (label: string, winnerSet: ReadonlySet<string>): ShuttleOptionStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (
    deadlineMin: number,
    includeChangeCheck: boolean,
  ): ShuttlePictureExpectation[] => {
    const { evaluated, winnerSet } = rankTruth(deadlineMin);
    return evaluated.map((ev) => ({
      label: ev.label,
      deadlineMin: ev.deadlineMin,
      outcomes: ev.outcomes,
      meanMin: ev.meanMin,
      onTimePct: ev.onTimePct,
      latePct: ev.latePct,
      status: optionStatus(ev.label, winnerSet),
      ...(includeChangeCheck ? { expectSignatureChange: deadlineMin !== baselineDeadlineMin } : {}),
    }));
  };

  const makeScenario = (params: {
    deadlineMin: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): ShuttleScenarioStepExpectation => {
    const { evaluated, best, winners } = rankTruth(params.deadlineMin);
    const expectedRows: ShuttleTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      outcomes: ev.outcomes,
      meanMin: ev.meanMin,
      onTimePct: ev.onTimePct,
      latePct: ev.latePct,
    }));

    return {
      key: `d-${params.deadlineMin}`,
      deadlineMin: params.deadlineMin,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerOnTimePct: best.onTimePct,
      expectedWinnerLatePct: best.latePct,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.deadlineMin, true) }
        : {}),
    };
  };

  const presetSet = new Set([10, 15, 20, 30, 35]);
  const dynamicPicSet = new Set([12, 15, 17, 30, 32, 35]);
  const baselineActiveWalkDeadlines = [20, 12, 17, 32, 35] as const;
  const walkSet = new Set<number>(baselineActiveWalkDeadlines);
  const sweepOrder: number[] = [...baselineActiveWalkDeadlines];
  for (let d = 10; d <= 35; d++) {
    if (!walkSet.has(d)) sweepOrder.push(d);
  }

  const scenarioSteps = sweepOrder.map((deadlineMin) =>
    makeScenario({
      deadlineMin,
      viaPreset: presetSet.has(deadlineMin),
      withDynamicPictures: dynamicPicSet.has(deadlineMin),
    }),
  );

  const pickRank = rankTruth(pickTestDeadlineMin);

  return {
    gradingKey,
    baselineDeadlineMin,
    baselineOnTimePct: 100,
    baselineLatePct: 0,
    pickTestDeadlineMin,
    pickTestExpectedWinners: pickRank.winners.map((w) => w.label),
    pickTestExpectedOnTimePct: pickRank.best.onTimePct,
    pickTestExpectedLatePct: pickRank.best.latePct,
    leadChecks: {
      heading:
        /which\s+equal-cost\s+museum\s+shuttle\s+maximizes\s+the\s+chance\s+of\s+arriving\s+within\s+D\s*=\s*20\s+minutes/i,
      purpose:
        /pick\s+the\s+shuttle\s+most\s+likely\s+to\s+get\s+me\s+to\s+the\s+museum\s+by\s+my\s+entry\s+deadline[\s\S]*shortest\s+average\s+ride[\s\S]*museum\s+visitor/i,
      stakes: [
        /shortest\s+mean\s+misleads[\s\S]*Shuttle\s+A\s*\(Express\s+Loop\)[\s\S]*(?<![\d.,])18\s+min[\s\S]*(?<![\d.,])19(?!\d|[.,]\d)[\s\S]*(?<![\d.,])20\s+min[\s\S]*(?<![\d.,])5\s+of\s+26(?!\d|[.,]\d)[\s\S]*(?<![\d.,])21(?!\d|[.,]\d)[\s\S]*(?<![\d.,])15\s+strictly\s+wrong[\s\S]*(?<![\d.,])6\s+ties/i,
        /D\s*=\s*20(?!\d|[.,]\d)[\s\S]*Shuttle\s+A\s*\(Express\s+Loop\)[\s\S]*last[\s\S]*(?<![\d.,])60%\s+on-time\s*\/\s*40%\s+late/i,
        /Shuttle\s+C\s*\(Direct\s+Tram\)[\s\S]*(?<![\d.,])100%\s+on-time\s*\/\s*0%\s+late[\s\S]*Shuttle\s+B\s*\(Parkway\s+Line\)[\s\S]*(?<![\d.,])80%[\s\S]*(?<![\d.,])20%[\s\S]*Shuttle\s+A\s*\(Express\s+Loop\)[\s\S]*(?<![\d.,])60%[\s\S]*(?<![\d.,])40%/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*D\s*=\s*20\s+min[\s\S]*(?<![\d.,])100%\s+on-time\s*\/\s*0%\s+late[\s\S]*separate\s+from\s+the\s+active\s+recommendation/i,
      bands: [
        /five\s+deadline\s+bands[\s\S]*no\s+tie\s+breaker/i,
        /Shuttle\s+A\s+wins\s+10[–-]14\s*\(60%\s+vs\s+0%,\s*0%\)/i,
        /Shuttle\s+B\s+wins\s+15[–-]19\s*\(80%\s+vs\s+60%,\s*0%\)/i,
        /Shuttle\s+C\s+wins\s+20[–-]29\s*\(100%\s+vs\s+80%,\s*60%\)/i,
        /Shuttle\s+A\s*&\s*Shuttle\s+C\s+tie\s+30[–-]34\s*\(100%\s+vs\s+80%\)/i,
        /all\s+three\s+tie\s+at\s+35\s*\(100%\)/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineDeadlineMin, false),
    pickTestPictures: buildPictureExpectations(pickTestDeadlineMin, false),
    minPictureLabelPx: 9.5,
    presetDeadlines: [10, 15, 20, 30, 35],
    baselineActiveWalkDeadlines: [...baselineActiveWalkDeadlines],
    scenarioSteps,
  };
}

function formatVariantSummary(name: string, report: ShuttleDeadlineGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptDeadlineCount},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},wrong=${report.scenarios.strictWrongDeadlines.length},ties=${report.scenarios.incompleteTieDeadlines.length},dyn=${report.scenarios.dynamicPicturesOk}) | inspect17=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepD=${report.digits.deadlinePreservedOk}) | choices=${report.choices.passed}(undoD=${report.choices.deadlinePreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
}

describe("invented-shuttle-deadline whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working shuttle-deadline applet and rejects matched shortest-mean, strict-deadline, and wrong Shuttle C confirmation decoys for exact errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-shuttle-deadline")
        .decision as unknown as ShuttleDeadlineAuthorDecision;
      const grading = buildShuttleDeadlineGradingSpec(loadDecisionGrading("invented-shuttle-deadline"));
      const originalSinglePickTarget = "Shuttle B (Parkway Line)";
      const singleTargetGrading: ShuttleDeadlineGradingSpec = {
        ...grading,
        pickTargetLabels: [originalSinglePickTarget],
      };
      const singleTargetVariants = new Set<AppletVariant>(["decoy", "strict-decoy"]);

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildShuttleDeadlineAppletHtml(authorDecision, "working"),
        decoy: buildShuttleDeadlineAppletHtml(authorDecision, "decoy"),
        "strict-decoy": buildShuttleDeadlineAppletHtml(authorDecision, "strict-decoy"),
        "wrong-shuttle-c-pick": buildShuttleDeadlineAppletHtml(authorDecision, "wrong-shuttle-c-pick"),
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
        "picture:metrics-mismatch:Shuttle A (Express Loop)",
        "picture:metrics-mismatch:Shuttle C (Direct Tram)",
        "scenario-winner-mismatch:d-20",
        "scenario-winner-mismatch:d-17",
        "scenario-picture-mismatch:d-17:Shuttle A (Express Loop)",
        "scenario-picture-mismatch:d-17:Shuttle B (Parkway Line)",
        "scenario-tie-mismatch:d-32",
        "scenario-picture-mismatch:d-32:Shuttle A (Express Loop)",
        "scenario-picture-mismatch:d-32:Shuttle C (Direct Tram)",
        "scenario-tie-mismatch:d-35",
        "scenario-picture-mismatch:d-35:Shuttle A (Express Loop)",
        "scenario-picture-mismatch:d-35:Shuttle B (Parkway Line)",
        "scenario-picture-mismatch:d-35:Shuttle C (Direct Tram)",
        "scenario-winner-mismatch:d-15",
        "scenario-picture-mismatch:d-15:Shuttle A (Express Loop)",
        "scenario-picture-mismatch:d-15:Shuttle B (Parkway Line)",
        "scenario-winner-mismatch:d-16",
        "scenario-winner-mismatch:d-18",
        "scenario-winner-mismatch:d-19",
        "scenario-winner-mismatch:d-21",
        "scenario-winner-mismatch:d-22",
        "scenario-winner-mismatch:d-23",
        "scenario-winner-mismatch:d-24",
        "scenario-winner-mismatch:d-25",
        "scenario-winner-mismatch:d-26",
        "scenario-winner-mismatch:d-27",
        "scenario-winner-mismatch:d-28",
        "scenario-winner-mismatch:d-29",
        "scenario-tie-mismatch:d-30",
        "scenario-picture-mismatch:d-30:Shuttle A (Express Loop)",
        "scenario-picture-mismatch:d-30:Shuttle C (Direct Tram)",
        "scenario-tie-mismatch:d-31",
        "scenario-tie-mismatch:d-33",
        "scenario-tie-mismatch:d-34",
        "undo-active-winner-mismatch:Shuttle B (Parkway Line)",
      ];

      const expectedStrictDecoyReasons = [
        "picture:metrics-mismatch:Shuttle B (Parkway Line)",
        "picture:metrics-mismatch:Shuttle C (Direct Tram)",
        "scenario-winner-mismatch:d-20",
        "scenario-table-mismatch:d-20",
        "scenario-tie-mismatch:d-35",
        "scenario-table-mismatch:d-35",
        "scenario-picture-mismatch:d-35:Shuttle B (Parkway Line)",
        "scenario-winner-mismatch:d-10",
        "scenario-table-mismatch:d-10",
        "scenario-winner-mismatch:d-15",
        "scenario-table-mismatch:d-15",
        "scenario-picture-mismatch:d-15:Shuttle A (Express Loop)",
        "scenario-picture-mismatch:d-15:Shuttle B (Parkway Line)",
        "scenario-tie-mismatch:d-30",
        "scenario-table-mismatch:d-30",
        "scenario-picture-mismatch:d-30:Shuttle A (Express Loop)",
        "scenario-picture-mismatch:d-30:Shuttle C (Direct Tram)",
      ];
      const expectedStrictAffectedDeadlines = [10, 15, 20, 30, 35];
      const expectedStrictAgreedDeadlines = Array.from({ length: 26 }, (_, i) => i + 10).filter(
        (d) => !expectedStrictAffectedDeadlines.includes(d),
      );
      const expectedWrongShuttleCPickReasons = ["confirmation-mismatch:Shuttle C (Direct Tram)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = ["working", "decoy", "strict-decoy", "wrong-shuttle-c-pick"];
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          `${base}/working`,
          `${base}/decoy`,
          `${base}/strict-decoy`,
          `${base}/wrong-shuttle-c-pick`,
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
            gradeShuttleDeadlineApplet(page, singleTargetVariants.has(variant) ? singleTargetGrading : grading),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "shuttle-deadline-applet-grader")) {
          const working = results.find((entry) => entry.item === "working")?.report;
          const decoy = results.find((entry) => entry.item === "decoy")?.report;
          const strictDecoy = results.find((entry) => entry.item === "strict-decoy")?.report;
          const wrongShuttleCPick = results.find((entry) => entry.item === "wrong-shuttle-c-pick")?.report;
          const strictWrong = strictDecoy
            ? [...strictDecoy.scenarios.strictWrongDeadlines].sort((a, b) => a - b)
            : [];
          const strictTies = strictDecoy
            ? [...strictDecoy.scenarios.incompleteTieDeadlines].sort((a, b) => a - b)
            : [];
          const strictTableFails = strictDecoy
            ? strictDecoy.scenarios.steps
                .filter((step) => !step.tableOk)
                .map((step) => step.deadlineMin)
                .sort((a, b) => a - b)
            : [];
          const strictPicFails = strictDecoy
            ? strictDecoy.scenarios.steps
                .filter((step) => !step.dynamicPicturesOk)
                .map((step) => step.deadlineMin)
                .sort((a, b) => a - b)
            : [];
          const strictAgreed = strictDecoy
            ? strictDecoy.scenarios.steps
                .filter((step) => step.ok)
                .map((step) => step.deadlineMin)
                .sort((a, b) => a - b)
            : [];

          console.log(
            [
              `[shuttle-deadline-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report)),
              `  strict-decoy wrong=[${strictWrong.join(",")}] ties=[${strictTies.join(",")}] table=[${strictTableFails.join(",")}] dynPic=[${strictPicFails.join(",")}] agreed=${strictAgreed.length}`,
            ].join("\n"),
          );

          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(strictDecoy).toBeDefined();
          expect(wrongShuttleCPick).toBeDefined();
          if (!working || !decoy || !strictDecoy || !wrongShuttleCPick) continue;

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.scenarios.steps).toHaveLength(26);
          expect(working.scenarios.sweptDeadlineCount).toBe(26);
          expect(working.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(working.scenarios.baselineActiveWalkOk).toBe(true);
          expect(working.scenarios.bandSwitchesOk).toBe(true);
          expect(working.scenarios.tie30To34Ok).toBe(true);
          expect(working.scenarios.tie35Ok).toBe(true);
          expect(working.scenarios.strictWrongDeadlines).toEqual([]);
          expect(working.scenarios.incompleteTieDeadlines).toEqual([]);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(3);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.deadlinePreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.scenarios.sweptDeadlineCount).toBe(26);
          expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(decoy.scenarios.bandSwitchesOk).toBe(false);
          expect(decoy.scenarios.tie30To34Ok).toBe(false);
          expect(decoy.scenarios.tie35Ok).toBe(false);
          expect([...decoy.scenarios.strictWrongDeadlines].sort((a, b) => a - b)).toEqual([
            15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
          ]);
          expect([...decoy.scenarios.incompleteTieDeadlines].sort((a, b) => a - b)).toEqual([
            30, 31, 32, 33, 34, 35,
          ]);
          expect(decoy.inspect.passed).toBe(true);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(1);
          expect(decoy.choices.steps[0]?.eventMatched).toBe(true);
          expect(decoy.choices.steps[0]?.confirmationMatched).toBe(true);
          expect(decoy.choices.deadlinePreservedAfterUndoOk).toBe(true);
          expect(decoy.choices.activeRecommendationAfterUndoOk).toBe(false);
          expect(decoy.choices.passed).toBe(false);
          expect(decoy.reasons).toEqual(expectedDecoyReasons);

          expect(strictDecoy.passed).toBe(false);
          expect(strictDecoy.hasHorizontalOverflow).toBe(false);
          expect(strictDecoy.lead.passed).toBe(true);
          expect(strictDecoy.pictures.geometryOk).toBe(true);
          expect(strictDecoy.pictures.distinctPictureCount).toBe(3);
          expect(strictDecoy.pictures.metricsOk).toBe(false);
          expect(strictDecoy.pictures.passed).toBe(false);
          expect(strictDecoy.scenarios.sweptDeadlineCount).toBe(26);
          expect(strictDecoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(strictDecoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(strictDecoy.scenarios.bandSwitchesOk).toBe(false);
          expect(strictDecoy.scenarios.tie30To34Ok).toBe(false);
          expect(strictDecoy.scenarios.tie35Ok).toBe(false);
          expect(strictDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(strictWrong).toEqual([10, 15, 20]);
          expect(strictTies).toEqual([30, 35]);
          expect(strictTableFails).toEqual(expectedStrictAffectedDeadlines);
          expect(strictPicFails).toEqual([15, 30, 35]);
          expect(strictAgreed).toEqual(expectedStrictAgreedDeadlines);
          expect(strictAgreed).toHaveLength(21);
          expect(strictDecoy.inspect.passed).toBe(true);
          expect(strictDecoy.inspect.inspectedCount).toBe(3);
          expect(strictDecoy.digits.passed).toBe(true);
          expect(strictDecoy.choices.steps).toHaveLength(1);
          expect(strictDecoy.choices.passed).toBe(true);
          expect(strictDecoy.choices.deadlinePreservedAfterUndoOk).toBe(true);
          expect(strictDecoy.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(strictDecoy.reasons).toEqual(expectedStrictDecoyReasons);

          expect(wrongShuttleCPick.passed).toBe(false);
          expect(wrongShuttleCPick.hasHorizontalOverflow).toBe(false);
          expect(wrongShuttleCPick.lead.passed).toBe(true);
          expect(wrongShuttleCPick.pictures.passed).toBe(true);
          expect(wrongShuttleCPick.scenarios.passed).toBe(true);
          expect(wrongShuttleCPick.inspect.passed).toBe(true);
          expect(wrongShuttleCPick.digits.passed).toBe(true);
          expect(wrongShuttleCPick.choices.passed).toBe(false);
          expect(wrongShuttleCPick.choices.deadlinePreservedAfterUndoOk).toBe(true);
          expect(wrongShuttleCPick.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(wrongShuttleCPick.choices.steps).toHaveLength(3);
          expect(wrongShuttleCPick.choices.steps[0]?.ok).toBe(true);
          expect(wrongShuttleCPick.choices.steps[1]?.eventMatched).toBe(true);
          expect(wrongShuttleCPick.choices.steps[1]?.confirmationMatched).toBe(false);
          expect(wrongShuttleCPick.choices.steps[1]?.undoOk).toBe(true);
          expect(wrongShuttleCPick.choices.steps[1]?.ok).toBe(false);
          expect(wrongShuttleCPick.choices.steps[2]?.ok).toBe(true);
          expect(wrongShuttleCPick.reasons).toEqual(expectedWrongShuttleCPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("shuttle-deadline", () => {
  const grading = buildShuttleDeadlineGradingSpec(loadDecisionGrading("invented-shuttle-deadline"));
  const stakesText =
    "Why shortest mean misleads: Fastest average always picks Shuttle A (Express Loop) (18 min vs 19 and 20 min), matching on-time odds on only 5 of 26 deadlines (failing 21: 15 strictly wrong plus 6 ties). At D = 20, Shuttle A (Express Loop) finishes last at 60% on-time / 40% late.";
  const baselineLead =
    "Baseline recommendation (at D = 20 min): Shuttle C (Direct Tram) is recommended at 100% on-time / 0% late ahead of Shuttle B (Parkway Line) at 80% / 20% and Shuttle A (Express Loop) at 60% / 40%, kept visibly separate from the active recommendation as D changes.";
  const baselineLineText =
    "Baseline recommendation (D = 20 min): Shuttle C (Direct Tram) — 100% on-time / 0% late (mean 20 min).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(
      text,
      grading.baselineDeadlineMin,
      grading.gradingKey.truth.recommended,
      grading.baselineOnTimePct,
      grading.baselineLatePct,
    );
  return [
    { label: "stakes[0]", token: "18 min", nearMiss: "118 min", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "19", nearMiss: "119", check: s0, validText: stakesText, mutateFrom: "vs 19 and", mutateTo: "vs 119 and" },
    { label: "stakes[0]", token: "20 min", nearMiss: "120 min", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "5 of 26", nearMiss: "15 of 26", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "5 of 26", nearMiss: "5 of 260", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "21", nearMiss: "121", check: s0, validText: stakesText, mutateFrom: "failing 21:", mutateTo: "failing 121:" },
    { label: "stakes[0]", token: "15 strictly wrong", nearMiss: "115 strictly wrong", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "6 ties", nearMiss: "16 ties", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "D = 20", nearMiss: "D = 200", check: s1, validText: stakesText, mutateFrom: "D = 20,", mutateTo: "D = 200," },
    { label: "stakes[1]", token: "60% on-time", nearMiss: "160% on-time", check: s1, validText: stakesText },
    { label: "stakes[2]", token: "100%", nearMiss: "1100%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "80%", nearMiss: "180%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "20%", nearMiss: "120%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "60%", nearMiss: "160%", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "40%", nearMiss: "140%", check: s2, validText: baselineLead },
    { label: "baselineDistinction", token: "100%", nearMiss: "1100%", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineLineMatches", token: "100%", nearMiss: "1.100%", check: checkBaselineLine, validText: baselineLineText },
    { label: "baselineLineMatches", token: "100%", nearMiss: "v100%", check: checkBaselineLine, validText: baselineLineText },
  ];
});
