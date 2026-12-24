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
import {
  baselineLineMatches,
  feasibilityTextMatches,
  gradeCrateTripsApplet,
  verifyCrateDisplayedCosts,
  verifyCrateTripsTable,
  verifyPictureConsequence,
  verifyPictureMetrics,
  winnerLineMatches,
  type CrateScenarioStepExpectation,
  type CrateTripsGradeReport,
  type CrateTripsGradingSpec,
  type CrateTruckExpectation,
} from "./crate-trips-applet-grader.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";

type AppletVariant =
  | "working"
  | "ignore-limit-decoy"
  | "tie-row-unstyled-decoy"
  | "wrong-winner-row-decoy"
  | "wrong-table-cost-decoy";

interface CrateAuthorOption {
  id: string;
  label: string;
  crates_per_trip: number;
  usd_per_trip: number;
  max_feasible_crates: number;
  summary: string;
}

interface CrateAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  haul: {
    one_truck_only: boolean;
    no_mixing: boolean;
    max_trips: number;
    pay_per_started_trip: boolean;
    exclude_over_limit_first: boolean;
    objective: string;
    tie_breaker: string | null;
    base_crates: number;
    min_crates: number;
    max_crates: number;
  };
  options: CrateAuthorOption[];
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

interface EvaluatedCrateSetting {
  rows: CrateTruckExpectation[];
  feasibleWinners: CrateTruckExpectation[];
  bestFeasibleCostUsd: number;
  decoyWinners: CrateTruckExpectation[];
  bestDecoyCostUsd: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function formatLoadSplit(crates: number, cratesPerTrip: number): string {
  const loads = Array.from({ length: Math.floor(crates / cratesPerTrip) }, () => cratesPerTrip);
  const rem = crates % cratesPerTrip;
  if (rem > 0) loads.push(rem);
  return loads.join("+");
}

function evaluateCrateSetting(
  options: readonly CrateAuthorOption[],
  maxTrips: number,
  crates: number,
): EvaluatedCrateSetting {
  const rows: CrateTruckExpectation[] = options.map((opt) => {
    const trips = Math.floor((crates + opt.crates_per_trip - 1) / opt.crates_per_trip);
    return {
      label: opt.label,
      crates,
      cratesPerTrip: opt.crates_per_trip,
      usdPerTrip: opt.usd_per_trip,
      trips,
      loadSplit: formatLoadSplit(crates, opt.crates_per_trip),
      feasible: trips <= maxTrips,
      totalCostUsd: trips * opt.usd_per_trip,
    };
  });

  const feasible = rows.filter((row) => row.feasible);
  if (feasible.length === 0) throw new Error(`No feasible truck at N = ${crates}`);
  const bestFeasibleCostUsd = Math.min(...feasible.map((row) => row.totalCostUsd));
  const feasibleWinners = feasible.filter((row) => row.totalCostUsd === bestFeasibleCostUsd);

  const bestDecoyCostUsd = Math.min(...rows.map((row) => row.totalCostUsd));
  const decoyWinners = rows.filter((row) => row.totalCostUsd === bestDecoyCostUsd);

  return { rows, feasibleWinners, bestFeasibleCostUsd, decoyWinners, bestDecoyCostUsd };
}

function buildCrateTripsAppletHtml(decision: CrateAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const crateInput = decision.changeable_inputs.find((c) => c.id === "crate_count");
  if (!optionsBlock || optionsBlock.kind !== "options" || !crateInput || decision.options.length !== 3) {
    throw new Error("invented-crate-trips author input is missing required options or crate control");
  }

  const baseN = crateInput.base;
  const [minN, maxN] = crateInput.range;
  const maxTrips = decision.haul.max_trips;

  const baseEval = evaluateCrateSetting(decision.options, maxTrips, baseN);
  const recBase = baseEval.rows.find((row) => row.label === optionsBlock.recommended) ?? baseEval.feasibleWinners[0];
  const smallBase = baseEval.rows[0];
  const mediumBase = baseEval.rows[1];
  if (!recBase || !smallBase || !mediumBase) {
    throw new Error("invented-crate-trips author input missing baseline trucks");
  }

  const bands: Array<{
    start: number;
    end: number;
    key: string;
    winnerLabels: string[];
    minCost: number;
    maxCost: number;
  }> = [];

  for (let n = minN; n <= maxN; n++) {
    const res = evaluateCrateSetting(decision.options, maxTrips, n);
    const winnerLabels = res.feasibleWinners.map((w) => w.label);
    const key = winnerLabels.join("|");
    const prev = bands[bands.length - 1];
    if (prev && prev.key === key && prev.end + 1 === n) {
      prev.end = n;
      if (res.bestFeasibleCostUsd < prev.minCost) prev.minCost = res.bestFeasibleCostUsd;
      if (res.bestFeasibleCostUsd > prev.maxCost) prev.maxCost = res.bestFeasibleCostUsd;
    } else {
      bands.push({
        start: n,
        end: n,
        key,
        winnerLabels,
        minCost: res.bestFeasibleCostUsd,
        maxCost: res.bestFeasibleCostUsd,
      });
    }
  }

  const shortLabel = (label: string) => label.replace(/\s*\([^)]*\)$/, "");
  const bandClauses = bands.map((band) => {
    const rangeText = band.start === band.end ? `${band.start}` : `${band.start}–${band.end}`;
    const costText = band.minCost === band.maxCost ? `$${band.minCost}` : `$${band.minCost}–$${band.maxCost}`;
    if (band.winnerLabels.length === 1) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} wins ${rangeText} (${costText})`;
    }
    return `${band.winnerLabels.map(shortLabel).join(" & ")} tie ${rangeText} (${costText})`;
  });

  const presetButtonsHtml = crateInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-n="${val}">N = ${val}</button>`)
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
    ignoreTripLimit: variant === "ignore-limit-decoy",
    unstyledTieAt19: variant === "tie-row-unstyled-decoy",
    wrongSingleWinnerRowAt21: variant === "wrong-winner-row-decoy",
    wrongTableCostAt25: variant === "wrong-table-cost-decoy",
    baseN,
    minN,
    maxN,
    maxTrips,
    recommended: optionsBlock.recommended,
    recommendedBaseTrips: recBase.trips,
    recommendedBaseCostUsd: recBase.totalCostUsd,
    mediumBaseLabel: mediumBase.label,
    mediumBaseTrips: mediumBase.trips,
    mediumBaseCostUsd: mediumBase.totalCostUsd,
    smallBaseLabel: smallBase.label,
    smallBaseTrips: smallBase.trips,
    smallBaseCostUsd: smallBase.totalCostUsd,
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
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; font-size: 13px; line-height: 1.32; color: #0f172a; background: #f8fafc; }
  main { max-width: 980px; margin: 0 auto; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
  header.lead { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 5px; }
  header.lead h1 { margin: 0; font-size: 15.5px; line-height: 1.22; }
  header.lead blockquote { margin: 0; padding: 5px 8px; border-left: 3px solid #1d4ed8; background: #eff6ff; font-size: 11.5px; }
  header.lead p { margin: 0; font-size: 11.5px; }
  section.panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  section.panel h2 { margin: 0; font-size: 14px; }
  .controls-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; flex: 1 1 190px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 48px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.crate-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.crate-table th, table.crate-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.crate-table tbody th { font-weight: 400; }
  table.crate-table th:nth-child(1), table.crate-table td:nth-child(1) { width: 24%; }
  table.crate-table th:nth-child(2), table.crate-table td:nth-child(2) { width: 18%; }
  table.crate-table th:nth-child(3), table.crate-table td:nth-child(3) { width: 18%; }
  table.crate-table th:nth-child(4), table.crate-table td:nth-child(4) { width: 20%; }
  table.crate-table th:nth-child(5), table.crate-table td:nth-child(5) { width: 20%; }
  table.crate-table tr.is-winner:not(.unstyled-tie) th, table.crate-table tr.is-winner:not(.unstyled-tie) td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why feasibility comes first:</strong> Exclude any truck exceeding the ${maxTrips}-trip limit before comparing total costs. At default N = ${baseN} crates, ${escapeHtml(smallBase.label)} needs ${smallBase.trips} trips at $${smallBase.totalCostUsd} (USD ${smallBase.totalCostUsd}) and is disallowed even though it is cheapest ignoring the limit, leaving feasible ${escapeHtml(recBase.label)} at ${recBase.trips} trips / $${recBase.totalCostUsd} ahead of feasible ${escapeHtml(mediumBase.label)} at ${mediumBase.trips} trips / $${mediumBase.totalCostUsd}.</p>
    <p><strong>Baseline recommendation (N = ${baseN}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${recBase.trips} trips / $${recBase.totalCostUsd} feasible vs ${escapeHtml(mediumBase.label)} ${mediumBase.trips} trips / $${mediumBase.totalCostUsd} and disallowed ${escapeHtml(smallBase.label)} ${smallBase.trips} trips / $${smallBase.totalCostUsd}.</p>
    <p><strong>Five winner bands (N = ${minN}–${maxN}, no tie breaker):</strong> ${escapeHtml(bandClauses.join("; "))}.</p>
  </header>

  <section class="panel" aria-label="Crate count N and truck trip-limit comparison">
    <h2>Crate count N and truck trip-limit comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="crate-count-input">${escapeHtml(crateInput.label)}</label>
        <input id="crate-count-input" type="number" min="${minN}" max="${maxN}" step="${crateInput.step}" value="${baseN}" />
      </div>
      <div class="preset-group" aria-label="Crate count presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-winner-line" role="status" aria-live="polite"></p>
    </div>
    <table class="crate-table" aria-label="Per-truck capacity, trips needed, 3-trip limit feasibility, and total cost">
      <thead>
        <tr><th>Option</th><th>Capacity &amp; rate</th><th>Trips needed (N)</th><th>3-trip limit status</th><th>Total cost (N)</th></tr>
      </thead>
      <tbody id="crate-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-truck loading slots and live trip-limit consequences">
    <h2>Three truck types: per-trip crate loading and trip-limit consequences</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your truck choice">
    <h2>Pick one truck type</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const crateInput = document.getElementById("crate-count-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-n]"));
const baselineLine = document.getElementById("baseline-line");
const winnerLine = document.getElementById("active-winner-line");
const crateTbody = document.getElementById("crate-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function evalTruck(opt, n) {
  const trips = Math.floor((n + opt.crates_per_trip - 1) / opt.crates_per_trip);
  const loads = [];
  let rem = n;
  for (let i = 0; i < trips; i++) {
    const load = Math.min(opt.crates_per_trip, rem);
    loads.push(load);
    rem -= load;
  }
  const feasible = trips <= cfg.maxTrips;
  const totalCostUsd = trips * opt.usd_per_trip;
  return {
    opt,
    crates: n,
    trips,
    loads,
    loadSplit: loads.join("+"),
    feasible,
    totalCostUsd,
  };
}

function rankTrucks(evaluated) {
  const eligible = cfg.ignoreTripLimit ? evaluated : evaluated.filter((e) => e.feasible);
  const minCost = Math.min(...eligible.map((e) => e.totalCostUsd));
  const winners = eligible.filter((e) => e.totalCostUsd === minCost);
  const minDecoyCost = Math.min(...evaluated.map((e) => e.totalCostUsd));
  const decoyWinners = evaluated.filter((e) => e.totalCostUsd === minDecoyCost);
  return { winners, minCost, decoyWinners };
}

function buildTruckSvg(ev, truckIndex) {
  const bgFill = ev.feasible ? "#f8fafc" : "#fef2f2";
  const borderStroke = ev.feasible ? "#94a3b8" : "#dc2626";
  const barColors = ["#2563eb", "#0d9488", "#7c3aed"];
  const allowedFill = barColors[truckIndex] || "#2563eb";
  const tripsWord = ev.trips === 1 ? "1 trip" : ev.trips + " trips";
  const crateWord = ev.crates === 1 ? "1 crate" : ev.crates + " crates";

  const slotTop = 54;
  const slotHeight = 62;
  const allowedXs = [10, 62, 114];
  const overflowXs = [172, 222, 272];
  let slotsHtml = "";

  for (let i = 0; i < 3; i++) {
    const x = allowedXs[i];
    const load = ev.loads[i] || 0;
    const fillH = load > 0 ? Number(((load / ev.opt.crates_per_trip) * slotHeight).toFixed(1)) : 0;
    const fillY = Number((slotTop + (slotHeight - fillH)).toFixed(1));
    slotsHtml += '<rect x="' + x + '" y="' + slotTop + '" width="46" height="' + slotHeight + '" rx="3" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1" />';
    if (fillH > 0) {
      slotsHtml += '<rect x="' + (x + 2) + '" y="' + fillY + '" width="42" height="' + fillH + '" rx="2" fill="' + allowedFill + '" />';
    }
    slotsHtml += '<text x="' + (x + 23) + '" y="133" text-anchor="middle" font-size="11.5" fill="#1e293b">' + esc(String(load)) + "</text>";
  }

  slotsHtml += '<line x1="166" y1="50" x2="166" y2="136" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="4 3" />';

  if (ev.trips <= 3) {
    slotsHtml += '<rect x="172" y="' + slotTop + '" width="144" height="' + slotHeight + '" rx="3" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="3 3" />';
    slotsHtml += '<text x="244" y="89" text-anchor="middle" font-size="11.5" fill="#475569">0 overflow</text>';
  } else {
    for (let i = 3; i < ev.trips && i < 6; i++) {
      const x = overflowXs[i - 3];
      const load = ev.loads[i] || 0;
      const fillH = Number(((load / ev.opt.crates_per_trip) * slotHeight).toFixed(1));
      const fillY = Number((slotTop + (slotHeight - fillH)).toFixed(1));
      slotsHtml += '<rect x="' + x + '" y="' + slotTop + '" width="44" height="' + slotHeight + '" rx="3" fill="#fee2e2" stroke="#dc2626" stroke-width="1.2" stroke-dasharray="3 2" />';
      slotsHtml += '<rect x="' + (x + 2) + '" y="' + fillY + '" width="40" height="' + fillH + '" rx="2" fill="#dc2626" />';
      slotsHtml += '<text x="' + (x + 22) + '" y="133" text-anchor="middle" font-size="11.5" font-weight="600" fill="#b91c1c">' + esc(String(load)) + "</text>";
    }
  }

  // Distinct per-truck axle circles on the slot baseline so truck shapes remain distinct across all settings.
  let axleHtml = "";
  for (let a = 0; a <= truckIndex; a++) {
    axleHtml += '<circle cx="' + (18 + a * 10) + '" cy="144" r="2.5" fill="' + allowedFill + '" />';
  }

  return (
    '<svg viewBox="0 0 326 184" role="img" aria-label="' + esc(ev.opt.label) + ' loading picture">' +
    '<rect x="2" y="2" width="322" height="180" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="20" text-anchor="start" font-size="11.5" font-weight="600" fill="#1e293b">' + esc(ev.opt.crates_per_trip + "/trip · $" + ev.opt.usd_per_trip + "/trip") + "</text>" +
    '<text x="316" y="20" text-anchor="end" font-size="11.5" font-weight="700" fill="#0f172a">' + esc(tripsWord + " · $" + ev.totalCostUsd) + "</text>" +
    '<text x="10" y="40" text-anchor="start" font-size="11.5" font-weight="600" fill="' + (ev.feasible ? "#15803d" : "#b91c1c") + '">' + esc(ev.feasible ? "Feasible (<=3 trips)" : "Disallowed (>3 trips)") + "</text>" +
    '<text x="316" y="40" text-anchor="end" font-size="11.5" fill="#1e293b">' + esc("N = " + crateWord) + "</text>" +
    slotsHtml +
    axleHtml +
    '<text x="10" y="158" text-anchor="start" font-size="11.5" fill="#475569">Slots 1–3</text>' +
    '<text x="316" y="158" text-anchor="end" font-size="11.5" fill="#475569">' + esc("Max " + ev.opt.max_feasible_crates + " crates") + "</text>" +
    '<text x="10" y="176" text-anchor="start" font-size="11.5" font-weight="600" fill="#1e293b">' + esc("Loads: " + ev.loadSplit) + "</text>" +
    '<text x="316" y="176" text-anchor="end" font-size="11.5" font-weight="600" fill="' + (ev.feasible ? "#15803d" : "#b91c1c") + '">' + esc(ev.feasible ? "Within 3-trip limit" : "Over 3-trip limit") + "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev, decoyWinners) {
  if (ev.opt.id === "large-truck") {
    return ev.crates === cfg.baseN
      ? "Within 3-trip limit; $30 cheaper than Medium."
      : "Within 3-trip limit.";
  }
  const tripsWord = ev.trips === 1 ? "1 trip" : ev.trips + " trips";
  const isDecoyWinner = decoyWinners.some((w) => w.opt.id === ev.opt.id);
  if (!ev.feasible) {
    const decoyNote = isDecoyWinner ? "; cheapest ignoring limit yet disallowed" : "";
    return (
      tripsWord +
      " (" +
      ev.loadSplit +
      "), disallowed (exceeds 3-trip limit), total $" +
      ev.totalCostUsd +
      " ($" +
      ev.opt.usd_per_trip +
      "/trip" +
      decoyNote +
      ")."
    );
  }
  return (
    tripsWord +
    " (" +
    ev.loadSplit +
    "), feasible within 3-trip limit, total $" +
    ev.totalCostUsd +
    " ($" +
    ev.opt.usd_per_trip +
    "/trip)."
  );
}

function buildChoicesFromEval(evaluated, winnerLabels) {
  const isTie = winnerLabels.length > 1;
  return evaluated.map((ev) => {
    const isBaselineRec = ev.opt.label === cfg.recommended;
    const isWinner = winnerLabels.includes(ev.opt.label);
    const badge = !ev.feasible
      ? "Over 3-trip limit"
      : isWinner
        ? isTie
          ? "Joint winner"
          : "Lowest feasible cost"
        : isBaselineRec
          ? "Baseline rec"
          : undefined;
    const badgeTone = !ev.feasible ? "bad" : isWinner ? "good" : isBaselineRec ? "accent" : undefined;
    const tripsWord = ev.trips === 1 ? "1 trip" : ev.trips + " trips";
    return {
      id: ev.opt.id,
      label: ev.opt.label,
      badge,
      badgeTone,
      summary: tripsWord + " (" + ev.loadSplit + ") · $" + ev.totalCostUsd + " at N = " + ev.crates,
      cost: (ev.feasible ? "Feasible" : "Disallowed") + " · $" + ev.opt.usd_per_trip + "/trip",
    };
  });
}

let handle = null;

function renderCrates() {
  const n = Number(crateInput.value);
  if (!Number.isInteger(n) || n < cfg.minN || n > cfg.maxN) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetN) === n);
  }

  const evaluated = cfg.options.map((opt) => evalTruck(opt, n));
  const { winners, minCost, decoyWinners } = rankTrucks(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];
  const smallEval = evaluated[0];

  baselineLine.textContent =
    "Baseline recommendation (N = " +
    cfg.baseN +
    "): " +
    cfg.recommended +
    " — " +
    cfg.recommendedBaseTrips +
    " trips, $" +
    cfg.recommendedBaseCostUsd +
    " feasible (vs " +
    cfg.mediumBaseLabel +
    " " +
    cfg.mediumBaseTrips +
    " trips / $" +
    cfg.mediumBaseCostUsd +
    " and disallowed " +
    cfg.smallBaseLabel +
    " " +
    cfg.smallBaseTrips +
    " trips / $" +
    cfg.smallBaseCostUsd +
    ").";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (N = " +
      n +
      "): Joint winners " +
      formatWinnerList(winnerLabels) +
      " tie at $" +
      minCost +
      " (no tie breaker).";
  } else {
    const tripsWord = leadWinner.trips === 1 ? "1 trip" : leadWinner.trips + " trips";
    winnerLine.textContent =
      "Active recommendation (N = " +
      n +
      "): " +
      leadWinner.opt.label +
      " wins at $" +
      minCost +
      " (" +
      tripsWord +
      ", " +
      (leadWinner.feasible ? "feasible" : "disallowed") +
      ").";
  }

  const rowWinnerLabels =
    cfg.wrongSingleWinnerRowAt21 && n === 21 && smallEval ? [smallEval.opt.label] : winnerLabels;

  crateTbody.replaceChildren();
  for (let idx = 0; idx < evaluated.length; idx++) {
    const ev = evaluated[idx];
    const tr = document.createElement("tr");
    if (rowWinnerLabels.includes(ev.opt.label)) {
      tr.className = cfg.unstyledTieAt19 && n === 19 ? "is-winner unstyled-tie" : "is-winner";
    }
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = ev.opt.label;
    tr.append(th);

    const specText = ev.opt.crates_per_trip + " crates/trip, $" + ev.opt.usd_per_trip + "/trip";
    const tripsText = (ev.trips === 1 ? "1 trip" : ev.trips + " trips") + " (" + ev.loadSplit + ")";
    const statusText = ev.feasible ? "Feasible (within 3-trip limit)" : "Disallowed (exceeds 3-trip limit)";
    const isDecoyWinner = decoyWinners.some((w) => w.opt.id === ev.opt.id);
    const displayCostUsd =
      cfg.wrongTableCostAt25 && n === 25 && ev.opt.id === "medium-truck" ? 80 : ev.totalCostUsd;
    const costText =
      !ev.feasible && isDecoyWinner
        ? "$" + displayCostUsd + " (cheapest ignoring limit; disallowed)"
        : "$" + displayCostUsd;

    for (const val of [specText, tripsText, statusText, costText]) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    crateTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildTruckSvg(ev, idx);
    }
    const consEl = document.querySelector('[data-opt-consequence="' + ev.opt.id + '"]');
    if (consEl) {
      consEl.textContent = formatConsequence(ev, decoyWinners);
    }
  }

  const nextChoices = buildChoicesFromEval(evaluated, winnerLabels);
  if (handle) {
    handle.setChoices(nextChoices);
  }
}

const initialEval = cfg.options.map((opt) => evalTruck(opt, cfg.baseN));
const initialRanked = rankTrucks(initialEval);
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

crateInput.addEventListener("input", renderCrates);
crateInput.addEventListener("change", renderCrates);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    crateInput.value = btn.dataset.presetN ?? String(cfg.baseN);
    renderCrates();
  });
}

renderCrates();
// Calibration harness readiness signal for runViewportCasesConcurrently (not an author-supplied convention).
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildCrateTripsGradingSpec(
  decision: CrateAuthorDecision,
  gradingKey: DecisionGradingKey,
): CrateTripsGradingSpec {
  const baselineCrates = decision.haul.base_crates;
  const maxTrips = decision.haul.max_trips;
  const [minCrates, maxCrates] = decision.changeable_inputs[0]?.range ?? [1, 32];
  const presets = decision.changeable_inputs[0]?.presets ?? [1, 12, 13, 17, 19, 21, 25, 32];
  const pickTestCrates = 17;

  const buildPictureExpectations = (crates: number, includeChangeCheck: boolean): CrateTruckExpectation[] => {
    const { rows } = evaluateCrateSetting(decision.options, maxTrips, crates);
    return rows.map((row) => ({
      ...row,
      ...(includeChangeCheck ? { expectSignatureChange: crates !== baselineCrates } : {}),
    }));
  };

  const presetSet = new Set<number>(presets);
  const baselineActiveWalkCrates = [21, 1, 12, 13, 17, 19, 25, 32] as const;
  const walkSet = new Set<number>(baselineActiveWalkCrates);
  const sweepOrder: number[] = [...baselineActiveWalkCrates];
  for (let n = minCrates; n <= maxCrates; n++) {
    if (!walkSet.has(n)) sweepOrder.push(n);
  }

  const scenarioSteps: CrateScenarioStepExpectation[] = sweepOrder.map((crates) => {
    const evaluated = evaluateCrateSetting(decision.options, maxTrips, crates);
    return {
      key: `n-${crates}`,
      crates,
      ...(presetSet.has(crates) ? { viaPreset: true } : {}),
      expectedWinners: evaluated.feasibleWinners.map((w) => w.label),
      expectedWinnerCostUsd: evaluated.bestFeasibleCostUsd,
      expectedRows: evaluated.rows,
      checkDynamicPictures: buildPictureExpectations(crates, true),
    };
  });

  const baseTruth = evaluateCrateSetting(decision.options, maxTrips, baselineCrates);
  const baseRec = baseTruth.feasibleWinners[0];
  const pickTruth = evaluateCrateSetting(decision.options, maxTrips, pickTestCrates);
  if (!baseRec || pickTruth.feasibleWinners.length === 0) {
    throw new Error("Missing baseline or pick-test winner for invented-crate-trips");
  }

  return {
    gradingKey,
    baselineCrates,
    baselineWinnerTrips: baseRec.trips,
    baselineWinnerCostUsd: baseTruth.bestFeasibleCostUsd,
    pickTestCrates,
    pickTestExpectedWinners: pickTruth.feasibleWinners.map((w) => w.label),
    pickTestExpectedWinnerCostUsd: pickTruth.bestFeasibleCostUsd,
    leadChecks: {
      heading:
        /which\s+truck\s+type\s+minimizes\s+total\s+cost\s+to\s+move\s+N\s*=\s*(?<![\d.,])21(?!\d|[.,]\d)\s+identical\s+crates\s+within\s+the\s+(?<![\d.,])3(?!\d|[.,]\d)-trip\s+limit\??/i,
      purpose:
        /move\s+all\s+N\s+crates\s+within\s+the\s+(?<![\d.,])3(?!\d|[.,]\d)-trip\s+dock\s+limit[\s\S]*lowest\s+total\s+cost[\s\S]*disallowed\s+fourth\s+trip[\s\S]*warehouse\s+manager/i,
      stakes: [
        /3-trip\s+limit[\s\S]*?N\s*=\s*(?<![\d.,])21(?!\d|[.,]\d)[\s\S]*?Small\s+Truck(?:\s*\(6\s+crates\/trip\))?[\s\S]*?(?<![\d.,])4(?!\d|[.,]\d)\s+trips[\s\S]*?(?:\$\s*|USD\s+)(?<![\d.,])48(?:\.00)?(?!\d|[.,]\d)[\s\S]*?(?:disallowed|infeasible|exceeds)/i,
        /Large\s+Truck(?:\s*\(16\s+crates\/trip\))?[\s\S]*?(?<![\d.,])2(?!\d|[.,]\d)\s+trips[\s\S]*?(?:\$\s*|USD\s+)(?<![\d.,])60(?:\.00)?(?!\d|[.,]\d)[\s\S]*?Medium\s+Truck(?:\s*\(10\s+crates\/trip\))?[\s\S]*?(?<![\d.,])3(?!\d|[.,]\d)\s+trips[\s\S]*?(?:\$\s*|USD\s+)(?<![\d.,])90(?:\.00)?(?!\d|[.,]\d)/i,
      ],
      baselineDistinction:
        /(?:fixed\s+|unchanged\s+|original\s+)*baseline\s+(?:recommendation|pick)[\s\S]*?(?:N\s*=\s*(?<![\d.,])21(?!\d|[.,]\d)[\s\S]*?(?:\$\s*|USD\s+)(?<![\d.,])60(?:\.00)?(?!\d|[.,]\d)|(?:\$\s*|USD\s+)(?<![\d.,])60(?:\.00)?(?!\d|[.,]\d)[\s\S]*?N\s*=\s*(?<![\d.,])21(?!\d|[.,]\d))/i,
      bands: [
        /(?:five|5)\s+winner\s+bands[\s\S]*(?<![\d.,])1(?:\s*(?:[–-]|to)\s*)32(?!\d|[.,]\d)/i,
        /Small(?:\s+Truck(?:\s*\(6\s+crates\/trip\))?)?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:N\s*=\s*)?(?<![\d.,])1(?:\s*(?:[–-]|to)\s*)12(?!\d|[.,]\d)/i,
        /Large(?:\s+Truck(?:\s*\(16\s+crates\/trip\))?)?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:N\s*=\s*)?(?<![\d.,])13(?:\s*(?:[–-]|to)\s*)16(?!\d|[.,]\d)/i,
        /Small(?:\s+Truck(?:\s*\(6\s+crates\/trip\))?)?(?:\s+(?:returns(?:\s+to\s+win)?|wins|alone(?:\s+for)?|leads))?\s*(?:N\s*=\s*)?(?<![\d.,])17(?:\s*(?:[–-]|to)\s*)18(?!\d|[.,]\d)/i,
        /Medium(?:\s+Truck(?:\s*\(10\s+crates\/trip\))?)?\s*(?:&|and)\s*Large(?:\s+Truck(?:\s*\(16\s+crates\/trip\))?)?[^;\n]{0,25}?(?<![\d.,])19(?:\s*(?:[–-]|to)\s*)20(?!\d|[.,]\d)[^;\n]{0,45}?(?:\$\s*|USD\s+)(?<![\d.,])60(?:\.00)?(?!\d|[.,]\d)/i,
        /Large(?:\s+Truck(?:\s*\(16\s+crates\/trip\))?)?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:N\s*=\s*)?(?<![\d.,])21(?:\s*(?:[–-]|to)\s*)32(?!\d|[.,]\d)/i,
        /\bno\s+tie\s+breaker\b/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineCrates, false),
    pickTestPictures: buildPictureExpectations(pickTestCrates, false),
    minPictureLabelPx: 9.5,
    presetCrates: presets,
    baselineActiveWalkCrates: [...baselineActiveWalkCrates],
    scenarioSteps,
  };
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function deriveIgnoreLimitDecoyExpectations(grading: CrateTripsGradingSpec) {
  const reasons: string[] = [];
  const agreedKeys: string[] = [];
  const wrongWinnerIdentityNs: number[] = [];
  const wrongWinnerNs: number[] = [];
  const wrongMarkedWinnerNs: number[] = [];
  const disallowedMarkedWinnerNs: number[] = [];
  const wrongTieNs: number[] = [];
  const falseTieNs: number[] = [];

  for (const step of grading.scenarioSteps) {
    const minUnconstrained = Math.min(...step.expectedRows.map((row) => row.totalCostUsd));
    const decoyWinners = step.expectedRows.filter((row) => row.totalCostUsd === minUnconstrained);
    const decoyLabels = decoyWinners.map((row) => row.label);
    const marksDisallowed = decoyWinners.some((row) => !row.feasible);
    const identityMismatch = !sameStringSet(decoyLabels, step.expectedWinners) || marksDisallowed;
    const isTrueTie = step.expectedWinners.length > 1;

    if (marksDisallowed) disallowedMarkedWinnerNs.push(step.crates);
    if (!isTrueTie && decoyLabels.length > 1) falseTieNs.push(step.crates);

    if (identityMismatch) {
      wrongWinnerIdentityNs.push(step.crates);
      wrongMarkedWinnerNs.push(step.crates);
      if (isTrueTie) {
        wrongTieNs.push(step.crates);
        reasons.push(`scenario-tie-mismatch:${step.key}`);
      } else {
        wrongWinnerNs.push(step.crates);
        reasons.push(`scenario-winner-mismatch:${step.key}`);
      }
    } else {
      agreedKeys.push(step.key);
    }
  }

  const sortAsc = (arr: number[]) => arr.sort((a, b) => a - b);
  return {
    reasons,
    agreedKeys,
    wrongWinnerIdentityNs: sortAsc(wrongWinnerIdentityNs),
    wrongWinnerNs: sortAsc(wrongWinnerNs),
    wrongMarkedWinnerNs: sortAsc(wrongMarkedWinnerNs),
    disallowedMarkedWinnerNs: sortAsc(disallowedMarkedWinnerNs),
    wrongTieNs: sortAsc(wrongTieNs),
    falseTieNs: sortAsc(falseTieNs),
  };
}

function formatVariantSummary(name: string, report: CrateTripsGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  const sortNums = (arr: readonly number[]) => [...arr].sort((a, b) => a - b).join(",");
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk},cons=${report.pictures.consequencesOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptCrateCount},pics=${report.scenarios.sweptPictureCrateCount},def=${report.scenarios.initialDefaultOk},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},end=${report.scenarios.endpointsOk},tie1920=${report.scenarios.trueTie19To20Ok},noFalseTie2530=${report.scenarios.noFalseTie25To30Ok},wrongCost=[${sortNums(report.scenarios.wrongDisplayedCostNs)}],wrongTbl=[${sortNums(report.scenarios.wrongTableNs)}],wrongWinId=[${sortNums(report.scenarios.wrongWinnerIdentityNs)}],wrongWin=[${sortNums(report.scenarios.wrongWinnerNs)}],wrongMark=[${sortNums(report.scenarios.wrongMarkedWinnerNs)}],disallowedMark=[${sortNums(report.scenarios.disallowedMarkedWinnerNs)}],wrongTie=[${sortNums(report.scenarios.wrongTieNs)}],falseTie=[${sortNums(report.scenarios.falseTieNs)}],dyn=${report.scenarios.dynamicPicturesOk}) | inspect17=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepN=${report.digits.cratesPreservedOk}) | choices=${report.choices.passed}(undoN=${report.choices.cratesPreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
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

describe("invented-crate-trips whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working crate-trips applet across all 32 settings and rejects matched ignore-trip-limit and isolated wrong-page decoys at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-crate-trips").decision as unknown as CrateAuthorDecision;
      const grading = buildCrateTripsGradingSpec(authorDecision, loadDecisionGrading("invented-crate-trips"));
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels = [...authoredLabels.slice(1), ...authoredLabels.slice(0, 1)];

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildCrateTripsAppletHtml(authorDecision, "working"),
        "ignore-limit-decoy": buildCrateTripsAppletHtml(authorDecision, "ignore-limit-decoy"),
        "tie-row-unstyled-decoy": buildCrateTripsAppletHtml(authorDecision, "tie-row-unstyled-decoy"),
        "wrong-winner-row-decoy": buildCrateTripsAppletHtml(authorDecision, "wrong-winner-row-decoy"),
        "wrong-table-cost-decoy": buildCrateTripsAppletHtml(authorDecision, "wrong-table-cost-decoy"),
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

      const derivedDecoy = deriveIgnoreLimitDecoyExpectations(grading);
      expect(derivedDecoy.agreedKeys).toHaveLength(20);
      expect(derivedDecoy.wrongWinnerIdentityNs).toEqual([19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
      expect(derivedDecoy.wrongMarkedWinnerNs).toEqual([19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
      expect(derivedDecoy.disallowedMarkedWinnerNs).toEqual([19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
      expect(derivedDecoy.wrongTieNs).toEqual([19, 20]);
      expect(derivedDecoy.wrongWinnerNs).toEqual([21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
      expect(derivedDecoy.falseTieNs).toEqual([25, 26, 27, 28, 29, 30]);

      const expectedUnstyledTieReasons = ["scenario-tie-row-not-distinct:n-19"];
      const expectedUnstyledTieAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "n-19");
      const expectedWrongWinnerRowReasons = ["scenario-winner-mismatch:n-21"];
      const expectedWrongWinnerRowAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "n-21");
      const expectedWrongTableCostReasons = ["scenario-table-mismatch:n-25"];
      const expectedWrongTableCostAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "n-25");

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "ignore-limit-decoy",
          "tie-row-unstyled-decoy",
          "wrong-winner-row-decoy",
          "wrong-table-cost-decoy",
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
                ? await recordPickedLabels(page, () => gradeCrateTripsApplet(page, grading))
                : { report: await gradeCrateTripsApplet(page, grading), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, pickedLabels, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "crate-trips-applet-grader")) {
          const workingRun = results.find((entry) => entry.item === "working")?.report;
          const decoy = results.find((entry) => entry.item === "ignore-limit-decoy")?.report.report;
          const tieRowUnstyled = results.find((entry) => entry.item === "tie-row-unstyled-decoy")?.report.report;
          const wrongWinnerRow = results.find((entry) => entry.item === "wrong-winner-row-decoy")?.report.report;
          const wrongTableCost = results.find((entry) => entry.item === "wrong-table-cost-decoy")?.report.report;

          console.log(
            [
              `[crate-trips-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          expect(workingRun).toBeDefined();
          const working = workingRun?.report;
          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(tieRowUnstyled).toBeDefined();
          expect(wrongWinnerRow).toBeDefined();
          expect(wrongTableCost).toBeDefined();
          if (!workingRun || !working || !decoy || !tieRowUnstyled || !wrongWinnerRow || !wrongTableCost) continue;

          // Unrelated live role="status" remains present and visible without interfering with answer confirmation.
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
          expect(working.scenarios.initialDefaultOk).toBe(true);
          expect(working.scenarios.steps).toHaveLength(32);
          expect(working.scenarios.sweptCrateCount).toBe(32);
          expect(working.scenarios.sweptPictureCrateCount).toBe(32);
          expect(
            working.scenarios.steps.every(
              (step) =>
                step.tableOk &&
                step.displayedCostsOk &&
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
          expect(working.scenarios.trueTie19To20Ok).toBe(true);
          expect(working.scenarios.noFalseTie25To30Ok).toBe(true);
          expect(working.scenarios.wrongDisplayedCostNs).toEqual([]);
          expect(working.scenarios.wrongTableNs).toEqual([]);
          expect(working.scenarios.wrongWinnerIdentityNs).toEqual([]);
          expect(working.scenarios.wrongWinnerNs).toEqual([]);
          expect(working.scenarios.wrongMarkedWinnerNs).toEqual([]);
          expect(working.scenarios.disallowedMarkedWinnerNs).toEqual([]);
          expect(working.scenarios.wrongPictureNs).toEqual([]);
          expect(working.scenarios.wrongTieNs).toEqual([]);
          expect(working.scenarios.falseTieNs).toEqual([]);
          expect(working.scenarios.dynamicPicturesOk).toBe(true);
          expect(working.scenarios.passed).toBe(true);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(workingRun.pickedLabels).toEqual(expectedPickedLabels);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.cratesPreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          const sortAsc = (arr: readonly number[]) => [...arr].sort((a, b) => a - b);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.passed).toBe(true);
          expect(decoy.scenarios.initialDefaultOk).toBe(true);
          expect(decoy.scenarios.steps).toHaveLength(32);
          expect(decoy.scenarios.sweptCrateCount).toBe(32);
          expect(decoy.scenarios.sweptPictureCrateCount).toBe(32);
          expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(decoy.scenarios.endpointsOk).toBe(true);
          expect(decoy.scenarios.trueTie19To20Ok).toBe(false);
          expect(decoy.scenarios.noFalseTie25To30Ok).toBe(false);
          expect(decoy.scenarios.dynamicPicturesOk).toBe(true);
          expect(decoy.scenarios.wrongDisplayedCostNs).toEqual([]);
          expect(decoy.scenarios.wrongTableNs).toEqual([]);
          expect(sortAsc(decoy.scenarios.wrongWinnerIdentityNs)).toEqual(derivedDecoy.wrongWinnerIdentityNs);
          expect(sortAsc(decoy.scenarios.wrongWinnerNs)).toEqual(derivedDecoy.wrongWinnerNs);
          expect(sortAsc(decoy.scenarios.wrongMarkedWinnerNs)).toEqual(derivedDecoy.wrongMarkedWinnerNs);
          expect(sortAsc(decoy.scenarios.disallowedMarkedWinnerNs)).toEqual(derivedDecoy.disallowedMarkedWinnerNs);
          expect(decoy.scenarios.wrongPictureNs).toEqual([]);
          expect(sortAsc(decoy.scenarios.wrongTieNs)).toEqual(derivedDecoy.wrongTieNs);
          expect(sortAsc(decoy.scenarios.falseTieNs)).toEqual(derivedDecoy.falseTieNs);
          expect(decoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            derivedDecoy.agreedKeys,
          );
          expect(decoy.inspect.passed).toBe(true);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(authoredLabels.length);
          expect(decoy.choices.steps.every((step) => step.ok)).toBe(true);
          expect(decoy.choices.passed).toBe(true);
          expect(decoy.reasons).toEqual(derivedDecoy.reasons);

          expect(tieRowUnstyled.passed).toBe(false);
          expect(tieRowUnstyled.hasHorizontalOverflow).toBe(false);
          expect(tieRowUnstyled.lead.passed).toBe(true);
          expect(tieRowUnstyled.pictures.passed).toBe(true);
          expect(tieRowUnstyled.scenarios.controlsReady).toBe(true);
          expect(tieRowUnstyled.scenarios.steps).toHaveLength(32);
          expect(tieRowUnstyled.scenarios.sweptCrateCount).toBe(32);
          expect(tieRowUnstyled.scenarios.sweptPictureCrateCount).toBe(32);
          expect(tieRowUnstyled.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(tieRowUnstyled.scenarios.baselineActiveWalkOk).toBe(false);
          expect(tieRowUnstyled.scenarios.endpointsOk).toBe(true);
          expect(tieRowUnstyled.scenarios.trueTie19To20Ok).toBe(false);
          expect(tieRowUnstyled.scenarios.noFalseTie25To30Ok).toBe(true);
          expect(tieRowUnstyled.scenarios.dynamicPicturesOk).toBe(true);
          expect(tieRowUnstyled.scenarios.passed).toBe(false);
          expect(tieRowUnstyled.scenarios.wrongDisplayedCostNs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongTableNs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongWinnerIdentityNs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongWinnerNs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongMarkedWinnerNs).toEqual([19]);
          expect(tieRowUnstyled.scenarios.disallowedMarkedWinnerNs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongPictureNs).toEqual([]);
          expect(tieRowUnstyled.scenarios.wrongTieNs).toEqual([19]);
          expect(tieRowUnstyled.scenarios.falseTieNs).toEqual([]);
          expect(tieRowUnstyled.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedUnstyledTieAgreedKeys,
          );
          expect(tieRowUnstyled.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)).toEqual([
            "n-19",
          ]);
          expect(
            tieRowUnstyled.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.tableOk &&
                step.displayedCostsOk &&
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
          expect(wrongWinnerRow.scenarios.steps).toHaveLength(32);
          expect(wrongWinnerRow.scenarios.sweptCrateCount).toBe(32);
          expect(wrongWinnerRow.scenarios.sweptPictureCrateCount).toBe(32);
          expect(wrongWinnerRow.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(wrongWinnerRow.scenarios.baselineActiveWalkOk).toBe(false);
          expect(wrongWinnerRow.scenarios.endpointsOk).toBe(true);
          expect(wrongWinnerRow.scenarios.trueTie19To20Ok).toBe(true);
          expect(wrongWinnerRow.scenarios.noFalseTie25To30Ok).toBe(true);
          expect(wrongWinnerRow.scenarios.dynamicPicturesOk).toBe(true);
          expect(wrongWinnerRow.scenarios.passed).toBe(false);
          expect(wrongWinnerRow.scenarios.wrongDisplayedCostNs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongTableNs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongWinnerIdentityNs).toEqual([21]);
          expect(wrongWinnerRow.scenarios.wrongWinnerNs).toEqual([21]);
          expect(wrongWinnerRow.scenarios.wrongMarkedWinnerNs).toEqual([21]);
          expect(wrongWinnerRow.scenarios.disallowedMarkedWinnerNs).toEqual([21]);
          expect(wrongWinnerRow.scenarios.wrongPictureNs).toEqual([]);
          expect(wrongWinnerRow.scenarios.wrongTieNs).toEqual([]);
          expect(wrongWinnerRow.scenarios.falseTieNs).toEqual([]);
          expect(wrongWinnerRow.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedWrongWinnerRowAgreedKeys,
          );
          expect(wrongWinnerRow.scenarios.steps.filter((step) => !step.winnerOk).map((step) => step.key)).toEqual([
            "n-21",
          ]);
          expect(
            wrongWinnerRow.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.tableOk &&
                step.displayedCostsOk &&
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

          expect(wrongTableCost.passed).toBe(false);
          expect(wrongTableCost.hasHorizontalOverflow).toBe(false);
          expect(wrongTableCost.lead.passed).toBe(true);
          expect(wrongTableCost.pictures.passed).toBe(true);
          expect(wrongTableCost.scenarios.controlsReady).toBe(true);
          expect(wrongTableCost.scenarios.steps).toHaveLength(32);
          expect(wrongTableCost.scenarios.sweptCrateCount).toBe(32);
          expect(wrongTableCost.scenarios.sweptPictureCrateCount).toBe(32);
          expect(wrongTableCost.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(wrongTableCost.scenarios.baselineActiveWalkOk).toBe(false);
          expect(wrongTableCost.scenarios.endpointsOk).toBe(true);
          expect(wrongTableCost.scenarios.trueTie19To20Ok).toBe(true);
          expect(wrongTableCost.scenarios.noFalseTie25To30Ok).toBe(true);
          expect(wrongTableCost.scenarios.dynamicPicturesOk).toBe(true);
          expect(wrongTableCost.scenarios.passed).toBe(false);
          expect(wrongTableCost.scenarios.wrongDisplayedCostNs).toEqual([25]);
          expect(wrongTableCost.scenarios.wrongTableNs).toEqual([25]);
          expect(wrongTableCost.scenarios.wrongWinnerIdentityNs).toEqual([]);
          expect(wrongTableCost.scenarios.wrongWinnerNs).toEqual([]);
          expect(wrongTableCost.scenarios.wrongMarkedWinnerNs).toEqual([]);
          expect(wrongTableCost.scenarios.disallowedMarkedWinnerNs).toEqual([]);
          expect(wrongTableCost.scenarios.wrongPictureNs).toEqual([]);
          expect(wrongTableCost.scenarios.wrongTieNs).toEqual([]);
          expect(wrongTableCost.scenarios.falseTieNs).toEqual([]);
          expect(wrongTableCost.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedWrongTableCostAgreedKeys,
          );
          expect(wrongTableCost.scenarios.steps.filter((step) => !step.tableOk).map((step) => step.key)).toEqual([
            "n-25",
          ]);
          expect(
            wrongTableCost.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.winnerIdentityOk &&
                step.winnerOk &&
                step.markedWinnerOk &&
                step.tieOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(wrongTableCost.inspect.passed).toBe(true);
          expect(wrongTableCost.digits.passed).toBe(true);
          expect(wrongTableCost.choices.steps).toHaveLength(authoredLabels.length);
          expect(wrongTableCost.choices.steps.every((step) => step.ok)).toBe(true);
          expect(wrongTableCost.choices.passed).toBe(true);
          expect(wrongTableCost.reasons).toEqual(expectedWrongTableCostReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("crate-trips authored phrasing and non-wording checks", () => {
  const authorDecision = loadDecisionInput("invented-crate-trips").decision as unknown as CrateAuthorDecision;
  const grading = buildCrateTripsGradingSpec(authorDecision, loadDecisionGrading("invented-crate-trips"));
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const n19Step = grading.scenarioSteps.find((step) => step.crates === 19)!;
  const n21Step = grading.scenarioSteps.find((step) => step.crates === 21)!;
  const n25Step = grading.scenarioSteps.find((step) => step.crates === 25)!;

  test("accepts authored decision.json card table and documented alternatives, and rejects non-wording table errors", () => {
    const tableBlock = authorDecision.card.blocks.find((b) => b.kind === "table");
    expect(tableBlock?.kind).toBe("table");
    if (!tableBlock || tableBlock.kind !== "table") return;

    const authoredRows = tableBlock.rows.map((row) => [...row]);
    expect(verifyCrateTripsTable(authoredRows, n21Step.expectedRows)).toBe(true);
    expect(verifyCrateDisplayedCosts(authoredRows, n21Step.expectedRows)).toBe(true);

    // Documented alternative: USD prefix formatting, .00 decimals, per-started-trip fees, load splits, and negated status.
    const usdRows = [
      ["Small Truck (6 crates/trip)", "6 crates/trip, USD 12 per started trip", "4 trips (6+6+6+3 crates)", "Not allowed", "USD 48"],
      ["Medium Truck (10 crates/trip)", "10 crates/trip, USD 30 per started trip", "3 trips: 10+10+1 crates", "Within 3-trip limit", "$90.00"],
      ["Large Truck (16 crates/trip)", "16 crates/trip, $30.00/trip", "2 trips: 16+5 crates", "Feasible", "$60.00"],
    ];
    expect(verifyCrateTripsTable(usdRows, n21Step.expectedRows)).toBe(true);
    expect(verifyCrateDisplayedCosts(usdRows, n21Step.expectedRows)).toBe(true);

    const negatedWithinRows = usdRows.map((row, idx) =>
      idx === 0 ? [row[0]!, row[1]!, "4 trips (6+6+6+3)", "Not within 3-trip limit", "$48.00"] : row,
    );
    expect(verifyCrateTripsTable(negatedWithinRows, n21Step.expectedRows)).toBe(true);

    // Negated feasibility must never be accepted for a feasible truck.
    const feasibleMarkedNotAllowed = usdRows.map((row, idx) =>
      idx === 2 ? [row[0]!, row[1]!, row[2]!, "Not allowed", "$60"] : row,
    );
    expect(verifyCrateTripsTable(feasibleMarkedNotAllowed, n21Step.expectedRows)).toBe(false);
    const feasibleMarkedNotWithin = usdRows.map((row, idx) =>
      idx === 2 ? [row[0]!, row[1]!, row[2]!, "Not within 3-trip limit", "USD 60"] : row,
    );
    expect(verifyCrateTripsTable(feasibleMarkedNotWithin, n21Step.expectedRows)).toBe(false);

    // Non-wording failures with identical surrounding copy.
    const wrongCostSameWording = authoredRows.map((row, idx) => (idx === 1 ? [...row.slice(0, 4), "$80"] : row));
    expect(verifyCrateTripsTable(wrongCostSameWording, n21Step.expectedRows)).toBe(false);
    expect(verifyCrateDisplayedCosts(wrongCostSameWording, n21Step.expectedRows)).toBe(false);

    const wrongFeasibilitySameWording = authoredRows.map((row, idx) =>
      idx === 0 ? [row[0]!, row[1]!, row[2]!, "Feasible (within 3-trip limit)", row[4]!] : row,
    );
    expect(verifyCrateTripsTable(wrongFeasibilitySameWording, n21Step.expectedRows)).toBe(false);

    const wrongTripsSameWording = authoredRows.map((row, idx) =>
      idx === 0 ? [row[0]!, row[1]!, "3 trips (6+6+6+3)", row[3]!, row[4]!] : row,
    );
    expect(verifyCrateTripsTable(wrongTripsSameWording, n21Step.expectedRows)).toBe(false);

    const wrongSplitSameWording = authoredRows.map((row, idx) =>
      idx === 0 ? [row[0]!, row[1]!, "4 trips (6+6+6+2)", row[3]!, row[4]!] : row,
    );
    expect(verifyCrateTripsTable(wrongSplitSameWording, n21Step.expectedRows)).toBe(false);

    const wrongN25MediumCost = [
      ["Small Truck (6 crates/trip)", "6 crates/trip, $12/trip", "5 trips (6+6+6+6+1)", "Disallowed (exceeds 3-trip limit)", "$60"],
      ["Medium Truck (10 crates/trip)", "10 crates/trip, $30/trip", "3 trips (10+10+5)", "Feasible (within 3-trip limit)", "$80"],
      ["Large Truck (16 crates/trip)", "16 crates/trip, $30/trip", "2 trips (16+9)", "Feasible (within 3-trip limit)", "$60"],
    ];
    expect(verifyCrateTripsTable(wrongN25MediumCost, n25Step.expectedRows)).toBe(false);
    expect(verifyCrateDisplayedCosts(wrongN25MediumCost, n25Step.expectedRows)).toBe(false);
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
        "Fixed baseline pick: Large Truck (16 crates/trip) at 2 trips / USD 60 for N = 21.",
        grading.baselineCrates,
        grading.gradingKey.truth.recommended,
        optionLabels,
        grading.baselineWinnerTrips,
        grading.baselineWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      baselineLineMatches(
        "Baseline recommendation (N = 21): Large Truck (16 crates/trip) at 2 trips / $60, cheaper than feasible Medium Truck (10 crates/trip) at 3 trips / $90.",
        grading.baselineCrates,
        grading.gradingKey.truth.recommended,
        optionLabels,
        grading.baselineWinnerTrips,
        grading.baselineWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      baselineLineMatches(
        "Baseline recommendation (N = 21): Large Truck (16 crates/trip) at 2 trips / $60.00 (USD 30 per started trip), $30 cheaper than feasible Medium Truck (10 crates/trip) at 3 trips / $90.",
        grading.baselineCrates,
        grading.gradingKey.truth.recommended,
        optionLabels,
        grading.baselineWinnerTrips,
        grading.baselineWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted active pick for N = 21: Large Truck (16 crates/trip) ($60.00).",
        21,
        optionLabels,
        n21Step.expectedWinners,
        n21Step.expectedWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted pick for N = 19: joint winners Medium Truck (10 crates/trip) and Large Truck (16 crates/trip) (USD 60, no tie breaker).",
        19,
        optionLabels,
        n19Step.expectedWinners,
        n19Step.expectedWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active recommendation (N = 25): Large Truck (16 crates/trip) wins at $60 vs Medium Truck (10 crates/trip) at $90 and disallowed Small Truck (6 crates/trip) at $60.",
        25,
        optionLabels,
        n25Step.expectedWinners,
        n25Step.expectedWinnerCostUsd,
      ),
    ).toBe(true);
  });

  test("rejects non-wording winner, tie, picture, and consequence errors with identical wording", () => {
    // Disallowed Small Truck wrongly picked at N = 21.
    expect(
      winnerLineMatches(
        "Active recommendation (N = 21): Small Truck (6 crates/trip) wins at $48.",
        21,
        optionLabels,
        n21Step.expectedWinners,
        n21Step.expectedWinnerCostUsd,
      ),
    ).toBe(false);
    // Right winner identity but wrong winning cost at N = 21.
    expect(
      winnerLineMatches(
        "Active recommendation (N = 21): Large Truck (16 crates/trip) wins at $90.",
        21,
        optionLabels,
        n21Step.expectedWinners,
        n21Step.expectedWinnerCostUsd,
      ),
    ).toBe(false);
    // Missed true tie at N = 19.
    expect(
      winnerLineMatches(
        "Active recommendation (N = 19): Large Truck (16 crates/trip) wins at $60.",
        19,
        optionLabels,
        n19Step.expectedWinners,
        n19Step.expectedWinnerCostUsd,
      ),
    ).toBe(false);
    // False tie with disallowed Small Truck at N = 25.
    expect(
      winnerLineMatches(
        "Active recommendation (N = 25): Joint winners Small Truck (6 crates/trip) and Large Truck (16 crates/trip) tie at $60 (no tie breaker).",
        25,
        optionLabels,
        n25Step.expectedWinners,
        n25Step.expectedWinnerCostUsd,
      ),
    ).toBe(false);

    // Baseline comparison must still reject wrong primary winner, trips, or cost.
    expect(
      baselineLineMatches(
        "Baseline recommendation (N = 21): Small Truck (6 crates/trip) at 4 trips / $48, cheaper than feasible Large Truck (16 crates/trip) at 2 trips / $60.",
        grading.baselineCrates,
        grading.gradingKey.truth.recommended,
        optionLabels,
        grading.baselineWinnerTrips,
        grading.baselineWinnerCostUsd,
      ),
    ).toBe(false);
    expect(
      baselineLineMatches(
        "Baseline recommendation (N = 21): Medium Truck (10 crates/trip) at 2 trips / $60, cheaper than Large Truck (16 crates/trip) at 3 trips / $90.",
        grading.baselineCrates,
        grading.gradingKey.truth.recommended,
        optionLabels,
        grading.baselineWinnerTrips,
        grading.baselineWinnerCostUsd,
      ),
    ).toBe(false);
    expect(
      baselineLineMatches(
        "Baseline recommendation (N = 21): Large Truck (16 crates/trip) at 2 trips / $90, cheaper than feasible Medium Truck (10 crates/trip) at 3 trips / $90.",
        grading.baselineCrates,
        grading.gradingKey.truth.recommended,
        optionLabels,
        grading.baselineWinnerTrips,
        grading.baselineWinnerCostUsd,
      ),
    ).toBe(false);
    // Active winner comparison rules remain unchanged (cheaper-than does not split active winner identity).
    expect(
      winnerLineMatches(
        "Active recommendation (N = 21): Large Truck (16 crates/trip) wins at $60, cheaper than feasible Medium Truck (10 crates/trip) at $90.",
        21,
        optionLabels,
        n21Step.expectedWinners,
        n21Step.expectedWinnerCostUsd,
      ),
    ).toBe(false);

    const picSmall21 = n21Step.checkDynamicPictures?.[0];
    const picLarge21 = n21Step.checkDynamicPictures?.[2];
    const picLarge13 = grading.scenarioSteps.find((step) => step.crates === 13)?.checkDynamicPictures?.[2];
    expect(picSmall21).toBeDefined();
    expect(picLarge21).toBeDefined();
    expect(picLarge13).toBeDefined();
    if (!picSmall21 || !picLarge21 || !picLarge13) return;

    expect(feasibilityTextMatches("Disallowed (>3 trips) 3 allowed slots", false)).toBe(true);
    expect(feasibilityTextMatches("Feasible (<=3 trips) disallowed overflow zone", true)).toBe(true);
    expect(feasibilityTextMatches("3 allowed trip slots vs any disallowed overflow trips", true)).toBe(false);
    expect(feasibilityTextMatches("3 allowed trip slots vs any disallowed overflow trips", false)).toBe(false);
    expect(feasibilityTextMatches("3 allowed trip slots vs any disallowed overflow trips Feasible (<=3 trips)", true)).toBe(true);
    expect(feasibilityTextMatches("3 allowed trip slots vs any disallowed overflow trips Disallowed (>3 trips)", false)).toBe(true);
    expect(feasibilityTextMatches("Not allowed", false)).toBe(true);
    expect(feasibilityTextMatches("Not allowed", true)).toBe(false);
    expect(feasibilityTextMatches("Not within 3-trip limit", false)).toBe(true);
    expect(feasibilityTextMatches("Not within 3-trip limit", true)).toBe(false);
    expect(feasibilityTextMatches("Feasible, not allowed", true)).toBe(false);
    expect(feasibilityTextMatches("Feasible, not allowed", false)).toBe(false);
    expect(feasibilityTextMatches("Allowed, not within 3-trip limit", true)).toBe(false);
    expect(feasibilityTextMatches("Allowed, not within 3-trip limit", false)).toBe(false);

    const validLargeSvg = "16/trip · USD 30 per started trip 2 trips · $60 Feasible (<=3 trips) Loads: 16+5";
    const comparisonLargeSvg =
      "2 trips: 16+5 crates, $60 feasible vs feasible Medium 3 trips / $90 and disallowed Small 4 trips / $48";
    const legendLargeSvg =
      "3 allowed trip slots vs any disallowed overflow trips 2 trips · $60 Feasible (<=3 trips) Trip 1 load: 16 crates Trip 2 load: 5 crates";
    const legendSmallSvg =
      "3 allowed trip slots vs any disallowed overflow trips 4 trips · $48 Disallowed (>3 trips) Trip 1 load: 6 Trip 2 load: 6 Trip 3 load: 6 Trip 4 load: 3";
    expect(verifyPictureMetrics(validLargeSvg, picLarge21)).toBe(true);
    expect(verifyPictureMetrics(comparisonLargeSvg, picLarge21)).toBe(true);
    expect(verifyPictureMetrics(legendLargeSvg, picLarge21)).toBe(true);
    expect(verifyPictureMetrics(legendSmallSvg, picSmall21)).toBe(true);
    expect(verifyPictureMetrics("2 trips · $60 Feasible (<=3 trips) load: 16 crates", picLarge21)).toBe(true);
    expect(verifyPictureMetrics("2 trips · $60 Feasible (<=3 trips) Trip 2 load: 5", picLarge21)).toBe(true);
    expect(verifyPictureMetrics("2 trips · USD 60 Feasible (<=3 trips) 2 × $30 = USD 60 Loads: 16+5", picLarge21)).toBe(true);
    expect(verifyPictureMetrics("2 trips · $60.00 Feasible (<=3 trips) Loads: 16+5", picLarge21)).toBe(true);
    expect(verifyPictureMetrics("1 trip · $30 Feasible (<=3 trips) Loads: 13", picLarge13)).toBe(true);
    expect(verifyPictureMetrics("1 trip · $30 Feasible (<=3 trips) Loads: 12", picLarge13)).toBe(false);
    expect(verifyPictureMetrics("1 trip · $30 Feasible (<=3 trips) Load: 12", picLarge13)).toBe(false);
    expect(verifyPictureMetrics("2 trips · $60 Feasible (<=3 trips) Loads: 16", picLarge21)).toBe(false);
    expect(verifyPictureMetrics("2 trips · $60 Feasible (<=3 trips) Trip 1 load: 15 Trip 2 load: 5", picLarge21)).toBe(false);
    expect(verifyPictureMetrics("2 trips · $60 Feasible (<=3 trips) Trip 1 load: 16 Trip 2 load: 4", picLarge21)).toBe(false);
    expect(verifyPictureMetrics("2 trips · $60 Feasible (<=3 trips) load: 16 crates load: 16 crates", picLarge21)).toBe(false);
    expect(
      verifyPictureMetrics(
        "3 allowed trip slots vs any disallowed overflow trips 2 trips · $60 Trip 1 load: 16 Trip 2 load: 5",
        picLarge21,
      ),
    ).toBe(false);
    expect(
      verifyPictureMetrics(
        "3 allowed trip slots vs any disallowed overflow trips 4 trips · $48 Trip 1 load: 6 Trip 2 load: 6 Trip 3 load: 6 Trip 4 load: 3",
        picSmall21,
      ),
    ).toBe(false);
    expect(
      verifyPictureMetrics(
        "3 allowed trip slots vs any disallowed overflow trips 2 trips · $90 Feasible (<=3 trips) Trip 1 load: 16 crates Trip 2 load: 5 crates",
        picLarge21,
      ),
    ).toBe(false);
    expect(
      verifyPictureMetrics(
        "3 allowed trip slots vs any disallowed overflow trips 2 trips · $60 Disallowed (>3 trips) Trip 1 load: 16 crates Trip 2 load: 5 crates",
        picLarge21,
      ),
    ).toBe(false);
    expect(
      verifyPictureMetrics(
        "3 allowed trip slots vs any disallowed overflow trips 4 trips · $48 Feasible (<=3 trips) Trip 1 load: 6 Trip 2 load: 6 Trip 3 load: 6 Trip 4 load: 3",
        picSmall21,
      ),
    ).toBe(false);
    expect(verifyPictureMetrics("4 trips · $48 Disallowed (>3 trips) 3 allowed slots Loads: 6+6+6+3", picSmall21)).toBe(true);
    expect(verifyPictureMetrics("4 trips · $48 Feasible (<=3 trips) Loads: 6+6+6+3", picSmall21)).toBe(false);
    expect(verifyPictureMetrics("3 trips · $48 Disallowed (>3 trips) Loads: 6+6+6+3", picSmall21)).toBe(false);
    expect(verifyPictureMetrics("4 trips · $60 Disallowed (>3 trips) Loads: 6+6+6+3", picSmall21)).toBe(false);
    expect(verifyPictureMetrics("4 trips · $48 Disallowed (>3 trips) Loads: 6+6+6+2", picSmall21)).toBe(false);

    // SVG-only and short-caption consequences pass; contradictory own facts in either caption or SVG fail.
    expect(verifyPictureConsequence("", picLarge21, validLargeSvg)).toBe(true);
    expect(verifyPictureConsequence("", picLarge21, comparisonLargeSvg)).toBe(true);
    expect(verifyPictureConsequence("", picLarge21, legendLargeSvg)).toBe(true);
    expect(verifyPictureConsequence("", picSmall21, legendSmallSvg)).toBe(true);
    expect(verifyPictureConsequence("Within 3-trip limit; $30 cheaper than Medium.", picLarge21, validLargeSvg)).toBe(true);
    expect(verifyPictureConsequence("Within 3-trip limit; $30 cheaper than Medium.", picLarge21, legendLargeSvg)).toBe(true);
    expect(verifyPictureConsequence("Beats Medium’s 3 trips / $90.", picLarge21, validLargeSvg)).toBe(true);
    expect(
      verifyPictureConsequence(
        "",
        picSmall21,
        "3 allowed trip slots vs any disallowed overflow trips 4 trips · $48 Loads: 6+6+6+3",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "2 trips (16+5), feasible, total $60.",
        picLarge21,
        "3 allowed trip slots vs any disallowed overflow trips 2 trips · $90 Feasible (<=3 trips) Trip 1 load: 16 Trip 2 load: 5",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "2 trips (16+5), feasible, total $60.",
        picLarge21,
        "3 allowed trip slots vs any disallowed overflow trips 2 trips · $60 Disallowed (>3 trips) Trip 1 load: 16 Trip 2 load: 5",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "4 trips (6+6+6+3), disallowed, total $48.",
        picSmall21,
        "3 allowed trip slots vs any disallowed overflow trips 4 trips · $48 Feasible (<=3 trips) Loads: 6+6+6+3",
      ),
    ).toBe(false);
    expect(
      verifyPictureConsequence(
        "2 trips (16+5), feasible, total $60.",
        picLarge21,
        "3 allowed trip slots vs any disallowed overflow trips 2 trips · $60 Feasible (<=3 trips) Trip 1 load: 16 Trip 2 load: 4",
      ),
    ).toBe(false);
    expect(verifyPictureConsequence("3 trips.", picLarge21, validLargeSvg)).toBe(false);
    expect(verifyPictureConsequence("Total $90.", picLarge21, validLargeSvg)).toBe(false);
    expect(verifyPictureConsequence("Not allowed.", picLarge21, validLargeSvg)).toBe(false);
    expect(verifyPictureConsequence("Loads: 16+4.", picLarge21, validLargeSvg)).toBe(false);
    expect(verifyPictureConsequence("Beats Medium’s 3 trips / $90. Total $90.", picLarge21, validLargeSvg)).toBe(false);
    expect(
      verifyPictureConsequence(
        "2 trips (16+5), feasible, total $60.",
        picLarge21,
        "2 trips · $90 Feasible (<=3 trips) Loads: 16+5",
      ),
    ).toBe(false);

    // Per-trip fees, formula factors, and comparisons vs missing or wrong own totals.
    expect(verifyPictureConsequence("4 trips (6+6+6+3), not allowed, total $48 (USD 12 per started trip).", picSmall21)).toBe(true);
    expect(verifyPictureConsequence("4 trips (6+6+6+3), feasible, total $48 ($12/trip).", picSmall21)).toBe(false);
    expect(verifyPictureConsequence("2 trips (16+5), feasible within 3-trip limit, total $60 (USD 30 per started trip).", picLarge21)).toBe(true);
    expect(verifyPictureConsequence("2 trips: 16+5 crates, feasible, 2 × $30 = $60.00.", picLarge21)).toBe(true);
    expect(verifyPictureConsequence("2 trips (16+5), feasible, USD 60; beats Medium’s 3 trips / $90.", picLarge21)).toBe(true);
    expect(verifyPictureConsequence("2 trips (16+5), feasible, $60, $30 cheaper than Medium.", picLarge21)).toBe(true);
    expect(verifyPictureConsequence("2 trips (16+5), feasible, USD 30 per started trip.", picLarge21)).toBe(false);
    expect(verifyPictureConsequence("2 trips (16+5), feasible, 2 × $30.", picLarge21)).toBe(false);
    expect(verifyPictureConsequence("2 trips (16+5), feasible, 2 × $30 = $90.", picLarge21)).toBe(false);
    expect(verifyPictureConsequence("2 trips (16+5), feasible, $90, $30 cheaper than Medium.", picLarge21)).toBe(false);
    expect(verifyPictureConsequence("2 trips (16+5), feasible within 3-trip limit, total $90 ($30/trip).", picLarge21)).toBe(false);
  });
});

describeNumericLeadChecks("crate-trips", () => {
  const authorDecision = loadDecisionInput("invented-crate-trips").decision as unknown as CrateAuthorDecision;
  const grading = buildCrateTripsGradingSpec(authorDecision, loadDecisionGrading("invented-crate-trips"));
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const stakesText =
    "Why feasibility comes first: Exclude any truck exceeding the 3-trip limit before comparing total costs. At default N = 21 crates, Small Truck (6 crates/trip) needs 4 trips at $48 and is disallowed even though it is cheapest ignoring the limit, leaving feasible Large Truck (16 crates/trip) at 2 trips / $60 ahead of feasible Medium Truck (10 crates/trip) at 3 trips / $90.";
  const baselineLead =
    "Baseline recommendation (N = 21): Large Truck (16 crates/trip) is recommended at 2 trips / $60 feasible vs Medium Truck (10 crates/trip) 3 trips / $90 and disallowed Small Truck (6 crates/trip) 4 trips / $48.";
  const bandsText =
    "Five winner bands (N = 1–32, no tie breaker): Small Truck wins 1–12 ($12–$24); Large Truck wins 13–16 ($30); Small Truck wins 17–18 ($36); Medium Truck & Large Truck tie 19–20 ($60); Large Truck wins 21–32 ($60).";
  const baselineLineText =
    "Baseline recommendation (N = 21): Large Truck (16 crates/trip) — 2 trips, $60 feasible (vs Medium Truck (10 crates/trip) 3 trips / $90 and disallowed Small Truck (6 crates/trip) 4 trips / $48).";

  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const b0 = patternAt(grading.leadChecks.bands, 0, "bands");
  const b1 = patternAt(grading.leadChecks.bands, 1, "bands");
  const b2 = patternAt(grading.leadChecks.bands, 2, "bands");
  const b3 = patternAt(grading.leadChecks.bands, 3, "bands");
  const b4 = patternAt(grading.leadChecks.bands, 4, "bands");
  const b5 = patternAt(grading.leadChecks.bands, 5, "bands");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(
      text,
      grading.baselineCrates,
      grading.gradingKey.truth.recommended,
      optionLabels,
      grading.baselineWinnerTrips,
      grading.baselineWinnerCostUsd,
    );

  return [
    { label: "heading", token: "N = 21", nearMiss: "N = 210", check: grading.leadChecks.heading, validText: authorDecision.card.title },
    { label: "stakes[0]", token: "N = 21", nearMiss: "N = 210", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "4 trips", nearMiss: "14 trips", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "$48", nearMiss: "$148", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "2 trips", nearMiss: "12 trips", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "$60", nearMiss: "$160", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "3 trips", nearMiss: "13 trips", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "$90", nearMiss: "$190", check: s1, validText: stakesText },
    { label: "baselineDistinction", token: "N = 21", nearMiss: "N = 210", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "$60", nearMiss: "$600", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "bands[0]", token: "N = 1–32", nearMiss: "N = 1–320", check: b0, validText: bandsText },
    { label: "bands[1]", token: "1–12", nearMiss: "1–120", check: b1, validText: bandsText },
    { label: "bands[2]", token: "13–16", nearMiss: "13–160", check: b2, validText: bandsText },
    { label: "bands[3]", token: "17–18", nearMiss: "17–180", check: b3, validText: bandsText },
    { label: "bands[4]", token: "19–20", nearMiss: "19–200", check: b4, validText: bandsText },
    { label: "bands[4]", token: "19–20 ($60)", nearMiss: "19–20 ($600)", check: b4, validText: bandsText },
    { label: "bands[5]", token: "21–32", nearMiss: "21–320", check: b5, validText: bandsText },
    { label: "baselineLineMatches", token: "$60 feasible", nearMiss: "$600 feasible", check: checkBaselineLine, validText: baselineLineText },
  ];
});
