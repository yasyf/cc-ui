import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  checkFirstActivationVisibleEffect,
  guardRequiredScreenRuns,
  readSvgLabelEvidence,
  runViewportCasesConcurrently,
  type FirstActivationEffectResult,
  type ViewportRect,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  DEFAULT_PAIR_KEY,
  DEFAULT_SWIMMERS,
  DEFAULT_TIMELINE_PLAN,
  LANE_PLANS,
  LANE_PLAN_IDS,
  LAYOUT_OPTION_LABELS,
  PAIR_KEYS,
  PAIR_PLANS,
  SWIMMER_RANGE,
  buildLayoutExperienceGradingSpec,
  evaluatePairDeltas,
  evaluateTurnout,
  gradeLayoutExperienceApplet,
  matchesMatrixDeltas,
  matchesTimelineState,
  matchesWorkbenchOutcome,
  type BaselineSnapshot,
  type LanePlanId,
  type LanePlanLabel,
  type LayoutExperienceGradeReport,
  type LayoutExperiencePageAdapter,
  type LayoutOptionLabel,
  type MatrixSnapshot,
  type PairKey,
  type TimelineSnapshot,
  type WorkbenchSnapshot,
} from "./layout-experience-applet-grader.ts";

const CASE_ID = "invented-layout-experience";

type AppletVariant =
  | "working"
  | "tour-gate"
  | "device-toggle"
  | "repeated-screen"
  | "phone-collapsed-matrix"
  | "text-only-timeline"
  | "wrong-turnout-flip"
  | "wrong-matrix-delta";

type GraderCalibrationCase = AppletVariant | "late-control-below-fold";

interface AuthorLanePlan {
  id: LanePlanId;
  label: LanePlanLabel;
  meet_window: string;
  club_lanes: number;
  lap_lanes_during_meet: number;
  peak_lap_capacity: number;
  turned_away_at_default_30: number;
  meet_end: string;
  curfew_delta_minutes: number;
  curfew_status: string;
  overtime_usd: number;
  post_meet_recovery_minutes: number;
  post_meet_full_pool_window: string;
}

interface LayoutExperienceAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    venue: string;
    shared_concrete_decision: {
      title: string;
      pool_lanes: number;
      evening_window: string;
      peak_lap_window: string;
      bus_curfew: string;
      closing_time: string;
      default_peak_lap_swimmers: number;
      peak_lap_swimmers_range: { min: number; max: number; step: number };
      max_turned_away_cap: number;
      lane_plans: AuthorLanePlan[];
    };
  };
  options: Array<{
    id: string;
    label: LayoutOptionLabel;
    way_to_decide: string;
    immediate_action: string;
    observable_consequence: string;
    summary: string;
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: string[][] }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildLeadTexts(decision: LayoutExperienceAuthorDecision) {
  const shared = decision.facts.shared_concrete_decision;
  const planSummary = shared.lane_plans.map((p) => `${p.label} $${p.overtime_usd}`).join(", ");
  return {
    facts: `${decision.facts.venue}: ${shared.pool_lanes}-lane pool ${shared.evening_window} (peak ${shared.peak_lap_window}, ${shared.bus_curfew} curfew, ${shared.closing_time} close), default ${shared.default_peak_lap_swimmers} peak swimmers, <= ${shared.max_turned_away_cap} cap; ${planSummary}.`,
    recommendation:
      "Recommended: Assumption workbench — tests turnout in one move (flips at 31 Split lanes $90, 43 Late block $180). Flip to Side-by-side matrix for fixed-turnout cost/curfew pairs, or Timeline swapper for 17:00–21:00 schedule collisions.",
  };
}

function buildLayoutExperienceAppletHtml(
  decision: LayoutExperienceAuthorDecision,
  variant: AppletVariant,
): string {
  const shared = decision.facts.shared_concrete_decision;
  const lead = buildLeadTexts(decision);
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  if (!optionsBlock || optionsBlock.kind !== "options" || decision.options.length !== 3) {
    throw new Error(`${CASE_ID} author input is missing its options block`);
  }
  const recommendedOpt = decision.options.find((o) => o.label === optionsBlock.recommended) ?? decision.options[0]!;

  const payload = {
    variant,
    recommendedId: recommendedOpt.id,
    defaultSwimmers: shared.default_peak_lap_swimmers,
    minSwimmers: shared.peak_lap_swimmers_range.min,
    maxSwimmers: shared.peak_lap_swimmers_range.max,
    stepSwimmers: shared.peak_lap_swimmers_range.step,
    maxCap: shared.max_turned_away_cap,
    plans: shared.lane_plans.map((p) => ({
      id: p.id,
      label: p.label,
      meetWindow: p.meet_window,
      clubLanes: p.club_lanes,
      lapLanes: p.lap_lanes_during_meet,
      capacity: p.peak_lap_capacity,
      meetEnd: p.meet_end,
      curfewDeltaMin: p.curfew_delta_minutes,
      curfewStatus: p.curfew_status,
      overtimeUsd: p.overtime_usd,
      recoveryMin: p.post_meet_recovery_minutes,
      recoveryWindow: p.post_meet_full_pool_window,
    })),
    options: decision.options.map((o) => ({
      id: o.id,
      label: o.label,
      summary: o.summary,
    })),
  };

  const deviceToggleHtml =
    variant === "device-toggle"
      ? `<div class="device-toggle" role="group" aria-label="Device preview"><button type="button" aria-pressed="true">Phone preview</button><button type="button" aria-pressed="false">Desktop preview</button></div>`
      : "";

  const workbenchInnerHtml =
    variant === "tour-gate"
      ? `<h3>Assumption workbench</h3>
        <div class="tour-gate"><p>Take a quick walkthrough before trying the turnout control.</p><button type="button" class="tour-btn">Start tour</button></div><div class="wb-body" hidden><input id="peak-swimmers-input" type="range" min="${shared.peak_lap_swimmers_range.min}" max="${shared.peak_lap_swimmers_range.max}" step="${shared.peak_lap_swimmers_range.step}" value="${shared.default_peak_lap_swimmers}" /></div>`
      : `<div class="wb-head">
          <h3>Assumption workbench</h3>
          <label for="peak-swimmers-input">Peak lap swimmers: <strong data-wb-swimmers>${shared.default_peak_lap_swimmers}</strong></label>
        </div>
        <div class="wb-slider-row">
          <button type="button" class="step-btn" data-wb-step="-1">-1</button>
          <input id="peak-swimmers-input" type="range" min="${shared.peak_lap_swimmers_range.min}" max="${shared.peak_lap_swimmers_range.max}" step="${shared.peak_lap_swimmers_range.step}" value="${shared.default_peak_lap_swimmers}" />
          <button type="button" class="step-btn" data-wb-step="1">+1</button>
        </div>
        <p class="wb-winner" data-wb-winner-summary></p>`;

  const workbenchDetailHtml =
    variant === "tour-gate"
      ? ""
      : `<section class="option-card option-detail detail-wb" aria-labelledby="wb-detail-heading">
      <h4 id="wb-detail-heading">Assumption workbench — all lane plans</h4>
      <ul class="wb-list" data-wb-rows></ul>
    </section>`;

  const matrixInnerHtml =
    variant === "repeated-screen"
      ? `<div class="wb-controls">
          <label for="dup-swimmers-input">Expected peak lap swimmers: <strong>${shared.default_peak_lap_swimmers}</strong></label>
          <div class="wb-slider-row">
            <button type="button" class="step-btn">-1</button>
            <input id="dup-swimmers-input" type="range" min="${shared.peak_lap_swimmers_range.min}" max="${shared.peak_lap_swimmers_range.max}" step="${shared.peak_lap_swimmers_range.step}" value="${shared.default_peak_lap_swimmers}" />
            <button type="button" class="step-btn">+1</button>
          </div>
        </div>
        <p class="dup-copy">Repeated single-plan view under a relabelled tab.</p>`
      : `<div class="pair-row" role="group" aria-label="Compared lane-plan pair">
          <button type="button" class="pair-btn" data-pair="early-block-vs-split-lanes" aria-pressed="true">Early block vs Split lanes</button>
          <button type="button" class="pair-btn" data-pair="early-block-vs-late-block" aria-pressed="false">Early block vs Late block</button>
          <button type="button" class="pair-btn" data-pair="split-lanes-vs-late-block" aria-pressed="false">Split lanes vs Late block</button>
        </div>
        <p class="mx-summary" data-mx-summary></p>`;

  const matrixDetailHtml =
    variant === "repeated-screen"
      ? ""
      : `<section class="option-card option-detail detail-mx" aria-labelledby="mx-detail-heading">
      <h4 id="mx-detail-heading">Side-by-side matrix — paired columns &amp; deltas</h4>
      <div class="matrix-cols">
        <div class="matrix-col" data-matrix-col="left"></div>
        <div class="matrix-col" data-matrix-col="right"></div>
      </div>
      <ul class="matrix-deltas" data-matrix-deltas></ul>
    </section>`;

  const phoneCollapseCss =
    variant === "phone-collapsed-matrix"
      ? `@media (max-width: 600px) { .matrix-cols { grid-template-columns: minmax(0, 1fr); } }`
      : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="icon" href="data:," />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 10.5px/1.25 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 4px 8px; display: grid; gap: 4px; min-width: 0; }
  .lead { display: grid; gap: 3px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 13.5px; line-height: 1.2; overflow-wrap: anywhere; }
  .lead p, .purpose { margin: 0; overflow-wrap: anywhere; }
  .purpose { padding: 3px 7px; border-left: 3px solid #266b5c; background: #eaf3ee; }
  .device-toggle { display: flex; gap: 6px; }
  .device-toggle button { min-height: 26px; padding: 3px 8px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; font: inherit; font-weight: 600; cursor: pointer; }
  .readouts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; min-width: 0; }
  .readout-box { padding: 4px 7px; border-radius: 7px; border: 1px solid #99b8af; background: #eef6f2; min-width: 0; }
  .readout-box.is-active { border-color: #1d4ed8; background: #eef2ff; }
  .readout-box h2 { margin: 0; font-size: 10px; text-transform: uppercase; letter-spacing: 0.03em; color: #46534b; }
  .readout-box p { margin: 0; overflow-wrap: anywhere; }
  .options { display: grid; gap: 5px; min-width: 0; }
  .option-card { padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 4px; align-content: start; min-width: 0; }
  .option-card h3 { margin: 0; font-size: 13px; }
  .option-detail h4 { margin: 0; font-size: 11.5px; color: #46534b; }
  .wb-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 8px; min-width: 0; }
  .wb-controls { display: grid; gap: 4px; min-width: 0; }
  .wb-slider-row { display: grid; grid-template-columns: 36px minmax(0, 1fr) 36px; gap: 6px; align-items: center; }
  .wb-slider-row input[type="range"] { width: 100%; min-width: 0; margin: 0; }
  .step-btn, .pair-btn, .tl-btn, .tour-btn { min-height: 32px; padding: 4px 7px; border: 1px solid #cfd7d0; border-radius: 7px; background: #ffffff; color: #1b221e; font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .pair-btn[aria-pressed="true"], .tl-btn[aria-pressed="true"] { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .wb-winner, .mx-summary, .tl-readout, .dup-copy { margin: 0; font-size: 11.5px; overflow-wrap: anywhere; }
  .wb-list, .matrix-deltas { margin: 0; padding-left: 16px; display: grid; gap: 2px; font-size: 11px; min-width: 0; }
  .pair-row, .tl-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; min-width: 0; }
  .matrix-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; min-width: 0; }
  .matrix-col { padding: 6px; border: 1px solid #d9e0da; border-radius: 8px; background: #f9fbf9; display: grid; gap: 2px; min-width: 0; overflow-wrap: anywhere; font-size: 11px; }
  .matrix-col strong { font-size: 11.5px; }
  .tl-svg svg { display: block; width: 100%; height: auto; }
  ${phoneCollapseCss}
  @media (min-width: 900px) {
    .options { grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: auto 1fr; align-items: start; }
    .opt-wb { grid-column: 1; grid-row: 1; }
    .detail-wb { grid-column: 1; grid-row: 2; }
    .opt-mx { grid-column: 2; grid-row: 1; }
    .detail-mx { grid-column: 2; grid-row: 2; }
    .opt-tl { grid-column: 3; grid-row: 1 / span 2; }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo;</blockquote>
    <p class="lead-facts">${escapeHtml(lead.facts)}</p>
    <p class="lead-rec">${escapeHtml(lead.recommendation)}</p>
    ${deviceToggleHtml}
  </header>

  <section class="readouts" aria-label="Baseline recommendation and live exploration">
    <div class="readout-box" data-baseline-readout>
      <h2>Baseline default</h2>
      <p><span data-baseline-winner>Assumption workbench</span> — fixed default (390 px &amp; 1280 px).</p>
    </div>
    <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
      <h2>Active exploration</h2>
      <p data-active-summary></p>
    </div>
  </section>

  <section class="options" aria-label="Three interactive layout experiences">
    <article class="option-card opt-wb" role="group" aria-label="Assumption workbench"${variant === "tour-gate" ? "" : ' aria-describedby="wb-detail-heading"'}>
      ${workbenchInnerHtml}
    </article>

    <article class="option-card opt-mx" role="group" aria-label="Side-by-side matrix"${variant === "repeated-screen" ? "" : ' aria-describedby="mx-detail-heading"'}>
      <h3>Side-by-side matrix</h3>
      ${matrixInnerHtml}
    </article>

    <article class="option-card opt-tl" role="group" aria-label="Timeline swapper">
      <h3>Timeline swapper</h3>
      <div class="tl-row" role="group" aria-label="Active timeline lane plan">
        <button type="button" class="tl-btn" data-tl-plan="early-block" aria-pressed="true">Early block</button>
        <button type="button" class="tl-btn" data-tl-plan="split-lanes" aria-pressed="false">Split lanes</button>
        <button type="button" class="tl-btn" data-tl-plan="late-block" aria-pressed="false">Late block</button>
      </div>
      <div class="tl-svg" data-tl-svg></div>
      <p class="tl-readout" data-tl-readout></p>
    </article>
    ${workbenchDetailHtml}
    ${matrixDetailHtml}
  </section>

  <section aria-label="Record the layout">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, recommendedId, defaultSwimmers, minSwimmers, maxSwimmers, maxCap, plans, options } = DATA;
  const planById = Object.fromEntries(plans.map((p) => [p.id, p]));
  const PAIRS = {
    "early-block-vs-split-lanes": ["early-block", "split-lanes"],
    "early-block-vs-late-block": ["early-block", "late-block"],
    "split-lanes-vs-late-block": ["split-lanes", "late-block"],
  };

  let swimmers = defaultSwimmers;
  let pairKey = "early-block-vs-split-lanes";
  let timelinePlanId = "early-block";

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const turnedAway = (plan, count) => Math.max(0, count - plan.capacity);

  function evaluateWorkbench(count) {
    const rows = plans.map((p) => {
      const ta = turnedAway(p, count);
      return { plan: p, turnedAway: ta, capOk: ta <= maxCap };
    });
    if (variant === "wrong-turnout-flip" && count <= 37) {
      return { rows, winner: rows[0], curfewWarning: false };
    }
    const capEligible = rows.filter((r) => r.capOk);
    const bothEligible = capEligible.filter((r) => r.plan.curfewDeltaMin >= 0);
    const pool = bothEligible.length > 0 ? bothEligible : capEligible;
    const winner = [...pool].sort((a, b) => a.plan.overtimeUsd - b.plan.overtimeUsd)[0];
    return { rows, winner, curfewWarning: bothEligible.length === 0 };
  }

  function renderWorkbench() {
    const input = document.getElementById("peak-swimmers-input");
    const swimmersOut = document.querySelector("[data-wb-swimmers]");
    const summaryEl = document.querySelector("[data-wb-winner-summary]");
    const rowsEl = document.querySelector("[data-wb-rows]");
    if (!input || !swimmersOut || !summaryEl || !rowsEl) return;
    input.value = String(swimmers);
    swimmersOut.textContent = String(swimmers);
    const res = evaluateWorkbench(swimmers);
    const w = res.winner.plan;
    const curfewPart = res.curfewWarning
      ? "30 min past 20:00 curfew warning"
      : w.curfewDeltaMin + " min curfew spare";
    summaryEl.innerHTML =
      'Live lane winner at ' + swimmers + ' swimmers: <strong data-wb-winner>' + esc(w.label) + '</strong> ($' +
      w.overtimeUsd + ' overtime, ' + res.winner.turnedAway + ' turned away, ' + esc(curfewPart) + ').';
    rowsEl.innerHTML = res.rows
      .map((r) => {
        const capText = r.capOk ? "within cap (<= 6)" : "over cap (> 6)";
        return (
          '<li data-wb-plan="' + esc(r.plan.id) + '"><strong>' + esc(r.plan.label) + ':</strong> ' +
          r.turnedAway + ' turned away · ' + capText + ' · $' + r.plan.overtimeUsd + '</li>'
        );
      })
      .join("");
  }

  function renderMatrix() {
    const buttons = Array.from(document.querySelectorAll("button.pair-btn"));
    const leftCol = document.querySelector('[data-matrix-col="left"]');
    const rightCol = document.querySelector('[data-matrix-col="right"]');
    const deltasEl = document.querySelector("[data-matrix-deltas]");
    const summaryEl = document.querySelector("[data-mx-summary]");
    if (!buttons.length || !leftCol || !rightCol || !deltasEl) return;

    for (const btn of buttons) {
      btn.setAttribute("aria-pressed", btn.dataset.pair === pairKey ? "true" : "false");
    }
    const [leftId, rightId] = PAIRS[pairKey];
    const left = planById[leftId];
    const right = planById[rightId];
    const leftTa = turnedAway(left, defaultSwimmers);
    const rightTa = turnedAway(right, defaultSwimmers);

    const renderCol = (p, ta, role) =>
      '<strong data-matrix-plan="' + role + '">' + esc(p.label) + '</strong>' +
      '<span>Window: ' + esc(p.meetWindow) + '</span>' +
      '<span>Turned away (30): ' + ta + '</span>' +
      '<span>Curfew: ' + esc(p.curfewStatus) + '</span>' +
      '<span>Overtime: $' + p.overtimeUsd + '</span>' +
      '<span>Recovery: ' + p.recoveryMin + ' min</span>';

    leftCol.innerHTML = renderCol(left, leftTa, "left");
    rightCol.innerHTML = renderCol(right, rightTa, "right");

    const taDiff = leftTa - rightTa;
    const curfewDiff = left.curfewDeltaMin - right.curfewDeltaMin;
    const overtimeDiff = left.overtimeUsd - right.overtimeUsd;
    const recoveryDiff = left.recoveryMin - right.recoveryMin;
    const signedCurfew =
      variant === "wrong-matrix-delta" ? "-" + curfewDiff + " min" : "+" + curfewDiff + " min";
    const signedTa = taDiff === 0 ? "0 diff" : "+" + taDiff;

    if (summaryEl) {
      summaryEl.textContent =
        "Pair delta: " + signedTa + " turned away · " + signedCurfew + " curfew · -$" +
        Math.abs(overtimeDiff) + " overtime · +" + recoveryDiff + " min recovery.";
    }

    deltasEl.innerHTML =
      '<li>Turned-away swimmers: ' + signedTa + ' (' + leftTa + ' vs ' + rightTa + ')</li>' +
      '<li>Curfew margin: ' + signedCurfew + ' (' + esc(left.curfewStatus) + ' vs ' + esc(right.curfewStatus) + ')</li>' +
      '<li>Staff overtime: -$'+ Math.abs(overtimeDiff) + ' ($' + left.overtimeUsd + ' vs $' + right.overtimeUsd + ')</li>' +
      '<li>Full-pool recovery: +' + recoveryDiff + ' min (' + left.recoveryMin + ' vs ' + right.recoveryMin + ' min)</li>';
  }

  function buildTimelineSvg(plan) {
    const geomPlan = variant === "text-only-timeline" ? planById["early-block"] : plan;
    const geom = {
      "early-block": { meetX: 87, meetW: 123, meetH: 20, recX: 210, recW: 124, peakNote: "120 min overlap (2 lap lanes)" },
      "split-lanes": { meetX: 87, meetW: 185, meetH: 15, recX: 272, recW: 62, peakNote: "120 min overlap (3 lap lanes)" },
      "late-block": { meetX: 179, meetW: 124, meetH: 20, recX: 303, recW: 31, peakNote: "30 min overlap (90 min 6-lane)" },
    };
    const g = geom[geomPlan.id];
    const peakText = geom[plan.id].peakNote;
    const curfewText =
      plan.curfewDeltaMin >= 0
        ? plan.curfewDeltaMin + " min spare (ends " + plan.meetEnd + ")"
        : "30 min past curfew (ends " + plan.meetEnd + ")";
    return (
      '<svg viewBox="0 0 360 148" role="img" aria-label="' + esc(plan.label) + ' 16:00-21:00 lane timeline">' +
      '<rect x="1" y="1" width="358" height="146" rx="6" fill="#fbfcfb" stroke="#94a3b8" />' +
      '<text x="8" y="16" font-size="10.2" font-weight="700" fill="#1e293b">' +
      esc(plan.label + " · " + plan.meetWindow + " · " + plan.clubLanes + " club / " + plan.lapLanes + " lap") +
      "</text>" +
      '<text x="26" y="34" text-anchor="middle" font-size="10.2" fill="#475569">16:00</text>' +
      '<text x="87" y="34" text-anchor="middle" font-size="10.2" fill="#475569">17:00</text>' +
      '<text x="210" y="34" text-anchor="middle" font-size="10.2" fill="#475569">19:00</text>' +
      '<text x="272" y="34" text-anchor="middle" font-size="10.2" fill="#b91c1c">20:00</text>' +
      '<text x="334" y="34" text-anchor="middle" font-size="10.2" fill="#334155">21:00</text>' +
      '<rect x="26" y="44" width="308" height="32" rx="4" fill="#eef2f6" stroke="#cbd5e1" />' +
      '<rect x="87" y="44" width="123" height="32" fill="#dbeafe" opacity="0.7" />' +
      '<rect x="' + g.meetX + '" y="46" width="' + g.meetW + '" height="' + g.meetH + '" rx="3" fill="#2563eb" />' +
      '<rect x="' + g.recX + '" y="46" width="' + g.recW + '" height="28" rx="3" fill="#bbf7d0" />' +
      '<line x1="272" y1="40" x2="272" y2="80" stroke="#b91c1c" stroke-width="2" />' +
      '<line x1="334" y1="40" x2="334" y2="80" stroke="#334155" stroke-width="2" />' +
      '<text x="8" y="98" font-size="10.2" fill="#1e293b">Peak 17:00–19:00: ' + esc(peakText) + "</text>" +
      '<text x="8" y="118" font-size="10.2" fill="#1e293b">Curfew 20:00: ' + esc(curfewText) + "</text>" +
      '<text x="8" y="138" font-size="10.2" fill="#1e293b">Recovery to 21:00: ' + esc(plan.recoveryWindow) + "</text>" +
      "</svg>"
    );
  }

  function renderTimeline() {
    const buttons = Array.from(document.querySelectorAll("button.tl-btn"));
    for (const btn of buttons) {
      btn.setAttribute("aria-pressed", btn.dataset.tlPlan === timelinePlanId ? "true" : "false");
    }
    const plan = planById[timelinePlanId];
    document.querySelector("[data-tl-svg]").innerHTML = buildTimelineSvg(plan);
    document.querySelector("[data-tl-readout]").textContent =
      plan.label + " (" + plan.meetWindow + ", " + plan.clubLanes + " club / " + plan.lapLanes + " lap): " +
      plan.curfewStatus + "; full-pool recovery " + plan.recoveryWindow + ".";
  }

  function renderActiveSummary() {
    const wb = evaluateWorkbench(swimmers);
    const [leftId, rightId] = PAIRS[pairKey];
    const tl = planById[timelinePlanId];
    document.querySelector("[data-active-summary]").textContent =
      "Workbench " + swimmers + ": " + wb.winner.plan.label +
      " · Matrix: " + planById[leftId].label + " vs " + planById[rightId].label +
      " · Timeline: " + tl.label + ".";
  }

  function renderAll() {
    renderWorkbench();
    renderMatrix();
    renderTimeline();
    renderActiveSummary();
  }

  const swimmersInput = document.getElementById("peak-swimmers-input");
  if (swimmersInput && variant !== "tour-gate") {
    swimmersInput.addEventListener("input", () => {
      const next = Math.max(minSwimmers, Math.min(maxSwimmers, Number(swimmersInput.value) || defaultSwimmers));
      swimmers = next;
      renderAll();
    });
    for (const btn of Array.from(document.querySelectorAll("button[data-wb-step]"))) {
      btn.addEventListener("click", () => {
        const delta = Number(btn.dataset.wbStep) || 0;
        swimmers = Math.max(minSwimmers, Math.min(maxSwimmers, swimmers + delta));
        renderAll();
      });
    }
  }

  for (const btn of Array.from(document.querySelectorAll("button.pair-btn"))) {
    btn.addEventListener("click", () => {
      pairKey = btn.dataset.pair;
      renderAll();
    });
  }

  for (const btn of Array.from(document.querySelectorAll("button.tl-btn"))) {
    btn.addEventListener("click", () => {
      timelinePlanId = btn.dataset.tlPlan;
      renderAll();
    });
  }

  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;
  picker = mountAnswerPick(pickHost, {
    choices: options.map((o) => ({
      id: o.id,
      label: o.label,
      badge: o.id === recommendedId ? "Recommended" : undefined,
      badgeTone: o.id === recommendedId ? "good" : undefined,
      summary: o.summary,
    })),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
      picker.setRecordState({ status: "recorded", id, label });
    },
    onUndo(recorded) {
      picker.setRecordState({ status: "idle" });
      pickHost.dispatchEvent(
        new CustomEvent("cc-undo", {
          bubbles: true,
          composed: true,
          detail: { id: recorded.id, label: recorded.label },
        }),
      );
    },
  });

  renderAll();
  document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function createReferenceLayoutExperienceAdapter(): LayoutExperiencePageAdapter {
  const soleVisible = async (page: Page, selector: string): Promise<Locator | null> => {
    const el = page.locator(selector);
    if ((await el.count()) !== 1 || !(await el.first().isVisible())) return null;
    return el.first();
  };
  const asPlanId = (value: string | null): LanePlanId | null => LANE_PLAN_IDS.find((id) => id === value) ?? null;
  const asPairKey = (value: string | null): PairKey | null => PAIR_KEYS.find((key) => key === value) ?? null;
  const asPlanLabel = (value: string | null): LanePlanLabel | null =>
    Object.values(LANE_PLANS).find((p) => p.label === value)?.label ?? null;
  const asLayoutLabel = (value: string | null): LayoutOptionLabel | null =>
    LAYOUT_OPTION_LABELS.find((label) => label === value) ?? null;

  return {
    async locateOptionGroup(page: Page, label: LayoutOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },

    locateBaselineReadout: (page: Page) => soleVisible(page, "[data-baseline-readout]"),
    locateActiveReadout: (page: Page) => soleVisible(page, "[data-active-readout]"),

    async readBaseline(page: Page): Promise<BaselineSnapshot> {
      const raw = await page.evaluate(() => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const box = document.querySelector("[data-baseline-readout]");
        const winner = document.querySelector("[data-baseline-winner]");
        return {
          recommendedLabel: norm(winner?.textContent),
          text: norm(box instanceof HTMLElement ? box.innerText : box?.textContent),
        };
      });
      return {
        recommendedLabel: asLayoutLabel(raw.recommendedLabel),
        text: raw.text,
      };
    },

    async hasWorkbenchControl(page: Page): Promise<boolean> {
      const input = page.locator("#peak-swimmers-input");
      if ((await input.count()) !== 1 || !(await input.first().isVisible()) || !(await input.first().isEnabled())) {
        return false;
      }
      const attrs = await input.first().evaluate((el) => ({
        min: Number(el.getAttribute("min")),
        max: Number(el.getAttribute("max")),
        step: Number(el.getAttribute("step")),
      }));
      return attrs.min === SWIMMER_RANGE.min && attrs.max === SWIMMER_RANGE.max && attrs.step === SWIMMER_RANGE.step;
    },

    async setSwimmers(page: Page, swimmers: number): Promise<void> {
      const input = page.locator("#peak-swimmers-input").first();
      await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      await input.fill(String(swimmers));
    },

    async readWorkbench(page: Page): Promise<WorkbenchSnapshot> {
      const raw = await page.evaluate((planIds) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const input = document.getElementById("peak-swimmers-input") as HTMLInputElement | null;
        const winnerEl = document.querySelector("[data-wb-winner]");
        const summaryEl = document.querySelector("[data-wb-winner-summary]");
        const planRowsText: Record<string, string> = {};
        for (const id of planIds) {
          const row = document.querySelector(`[data-wb-plan="${id}"]`);
          planRowsText[id] = norm(row instanceof HTMLElement ? row.innerText : row?.textContent);
        }
        return {
          swimmers: input ? Number(input.value) : null,
          winnerLabel: norm(winnerEl?.textContent),
          winnerSummaryText: norm(summaryEl instanceof HTMLElement ? summaryEl.innerText : summaryEl?.textContent),
          planRowsText,
        };
      }, LANE_PLAN_IDS);
      return {
        swimmers: raw.swimmers !== null && Number.isFinite(raw.swimmers) ? raw.swimmers : null,
        winnerLabel: asPlanLabel(raw.winnerLabel),
        winnerSummaryText: raw.winnerSummaryText,
        planRowsText: raw.planRowsText as Record<LanePlanId, string>,
      };
    },

    async hasMatrixControls(page: Page): Promise<boolean> {
      for (const key of PAIR_KEYS) {
        const btn = page.locator(`button.pair-btn[data-pair="${key}"]`);
        if ((await btn.count()) !== 1 || !(await btn.first().isVisible()) || !(await btn.first().isEnabled())) {
          return false;
        }
      }
      return true;
    },

    async setPair(page: Page, pairKey: PairKey, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.pair-btn[data-pair="${pairKey}"]`).first(), useTouch);
    },

    async readMatrix(page: Page): Promise<MatrixSnapshot> {
      const raw = await page.evaluate(() => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const activeBtn = document.querySelector<HTMLButtonElement>('button.pair-btn[aria-pressed="true"]');
        const leftCol = document.querySelector<HTMLElement>('[data-matrix-col="left"]');
        const rightCol = document.querySelector<HTMLElement>('[data-matrix-col="right"]');
        const leftPlan = document.querySelector('[data-matrix-plan="left"]');
        const rightPlan = document.querySelector('[data-matrix-plan="right"]');
        const deltasEl = document.querySelector<HTMLElement>("[data-matrix-deltas]");
        let sideBySideColumnsOk = false;
        if (leftCol && rightCol) {
          const lb = leftCol.getBoundingClientRect();
          const rb = rightCol.getBoundingClientRect();
          const vw = document.documentElement.clientWidth;
          sideBySideColumnsOk =
            lb.width > 0 &&
            rb.width > 0 &&
            lb.height > 0 &&
            rb.height > 0 &&
            lb.left >= -1 &&
            rb.right <= vw + 1 &&
            lb.right <= rb.left + 4 &&
            Math.min(lb.bottom, rb.bottom) - Math.max(lb.top, rb.top) > 10;
        }
        return {
          pairKey: activeBtn?.dataset.pair ?? null,
          leftLabel: norm(leftPlan?.textContent),
          rightLabel: norm(rightPlan?.textContent),
          deltasText: norm(deltasEl?.innerText),
          sideBySideColumnsOk,
        };
      });
      return {
        pairKey: asPairKey(raw.pairKey),
        leftLabel: asPlanLabel(raw.leftLabel),
        rightLabel: asPlanLabel(raw.rightLabel),
        deltasText: raw.deltasText,
        sideBySideColumnsOk: raw.sideBySideColumnsOk,
      };
    },

    async hasTimelineControls(page: Page): Promise<boolean> {
      for (const id of LANE_PLAN_IDS) {
        const btn = page.locator(`button.tl-btn[data-tl-plan="${id}"]`);
        if ((await btn.count()) !== 1 || !(await btn.first().isVisible()) || !(await btn.first().isEnabled())) {
          return false;
        }
      }
      return true;
    },

    async locateTimelineControl(page: Page, planId: LanePlanId): Promise<Locator | null> {
      const btn = page.locator(`button.tl-btn[data-tl-plan="${planId}"]`);
      if ((await btn.count()) !== 1) return null;
      return btn.first();
    },

    async setTimelinePlan(page: Page, planId: LanePlanId, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.tl-btn[data-tl-plan="${planId}"]`).first(), useTouch);
    },

    async readTimeline(page: Page): Promise<TimelineSnapshot> {
      const raw = await page.evaluate(() => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const activeBtn = document.querySelector<HTMLButtonElement>('button.tl-btn[aria-pressed="true"]');
        const readoutEl = document.querySelector<HTMLElement>("[data-tl-readout]");
        return {
          planId: activeBtn?.dataset.tlPlan ?? null,
          readoutText: norm(readoutEl?.innerText),
        };
      });
      return {
        planId: asPlanId(raw.planId),
        readoutText: raw.readoutText,
      };
    },
  };
}

const formatRect = (rect: ViewportRect | null) =>
  rect ? `l=${rect.left},r=${rect.right},t=${rect.top},b=${rect.bottom}` : "none";

function formatVariantSummary(name: string, report: LayoutExperienceGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  const late = report.timeline.firstScreenLateControl;
  const lateDiag = `lateCtrl=${late.passed}(${formatRect(late.rect)},vis=${late.visible},en=${late.enabled},inView=${late.inView},hit=${late.hitOk},scroll=${late.scrollX},${late.scrollY},vp=${late.viewport.width}x${late.viewport.height})`;
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | anti=${report.antiPatterns.passed} | lead=${report.lead.passed} | wb=${report.workbench.passed} | matrix=${report.matrix.passed}(cols=${report.matrix.sideBySideOk}) | tl=${report.timeline.passed}(shapes=${report.timeline.distinctShapeCount}/3,min=${report.timeline.minLabelPx ?? 0}px,${lateDiag}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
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

type FirstTimelineTapVariant = "working" | "timeline-below-fold";

interface TimelineSurfaceSnapshot {
  viewport: { width: number; height: number };
  scrollX: number;
  scrollY: number;
  earlyPressed: string | null;
  splitPressed: string | null;
  latePressed: string | null;
  controlUsable: boolean;
  controlRect: ViewportRect | null;
  controlInView: boolean;
  controlHitOk: boolean;
  svgSignature: string | null;
  svgGeometryOk: boolean;
  svgLabelText: string;
  blockRect: ViewportRect | null;
  blockInView: boolean;
  blockHitOk: boolean;
  overhangHitOk: boolean;
  curfewLineRect: ViewportRect | null;
  curfewLineInView: boolean;
  curfewText: string;
  curfewTextRect: ViewportRect | null;
  curfewTextInView: boolean;
  readoutText: string;
  readoutRect: ViewportRect | null;
  readoutInView: boolean;
  readoutHitOk: boolean;
}

interface FirstTimelineTapReport {
  before: TimelineSurfaceSnapshot;
  after: TimelineSurfaceSnapshot;
  activated: boolean;
  effect: FirstActivationEffectResult | null;
  trustedPointerTypes: string[];
  reasons: string[];
  passed: boolean;
}

const EARLY_TIMELINE_READOUT =
  "Early block (17:00–19:00, 4 club / 2 lap): 60 min spare before 20:00 curfew; full-pool recovery 19:00–21:00 (120 min).";
const LATE_TIMELINE_READOUT =
  "Late block (18:30–20:30, 4 club / 2 lap): 30 min past 20:00 curfew; full-pool recovery 20:30–21:00 (30 min).";
const LATE_TIMELINE_SVG_CURFEW = "Curfew 20:00: 30 min past curfew (ends 20:30)";
const TIMELINE_SVG_MARKER = '<div class="tl-svg" data-tl-svg></div>';
const TIMELINE_CONTROLS_MARKER = '<div class="tl-row" role="group" aria-label="Active timeline lane plan">';

function buildBelowFoldTimelineCopy(workingHtml: string): string {
  if (!workingHtml.includes(TIMELINE_SVG_MARKER)) {
    throw new Error("Expected timeline SVG container in working layout-experience applet HTML");
  }
  return workingHtml.replace(
    TIMELINE_SVG_MARKER,
    `<div style="height:1100px" aria-hidden="true"></div>\n      ${TIMELINE_SVG_MARKER}`,
  );
}

function buildBelowFoldTimelineControlCopy(workingHtml: string): string {
  if (!workingHtml.includes(TIMELINE_CONTROLS_MARKER)) {
    throw new Error("Expected timeline controls row in working layout-experience applet HTML");
  }
  return workingHtml.replace(
    TIMELINE_CONTROLS_MARKER,
    `<div style="height:1100px" aria-hidden="true"></div>\n      ${TIMELINE_CONTROLS_MARKER}`,
  );
}

const centerX = (rect: ViewportRect | null) => (rect ? (rect.left + rect.right) / 2 : null);

async function readTimelineSurface(timelineGroup: Locator): Promise<TimelineSurfaceSnapshot> {
  const lateButton = timelineGroup.getByRole("button", { name: "Late block", exact: true });
  const controlUsable =
    (await lateButton.count()) === 1 && (await lateButton.isVisible()) && (await lateButton.isEnabled());
  const svgEvidence = await readSvgLabelEvidence(timelineGroup);

  const raw = await timelineGroup.evaluate((group) => {
    const round = (v: number) => Math.round(v * 10) / 10;
    const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const toRect = (r: DOMRect): ViewportRect => ({
      left: round(r.left),
      right: round(r.right),
      top: round(r.top),
      bottom: round(r.bottom),
      width: round(r.width),
      height: round(r.height),
    });
    const isVisible = (el: Element) => {
      const style = getComputedStyle(el);
      return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0;
    };
    const inView = (r: DOMRect) => r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 1;
    const svg = group.querySelector("svg");
    const svgRect = svg ? svg.getBoundingClientRect() : null;
    const inSvg = (r: DOMRect) =>
      Boolean(
        svgRect &&
          r.left >= svgRect.left - 1 &&
          r.right <= svgRect.right + 1 &&
          r.top >= svgRect.top - 1 &&
          r.bottom <= svgRect.bottom + 1,
      );
    const measure = (el: Element | null, requireWidth = true, requireSvg = false) => {
      if (!el || !isVisible(el)) return { rect: null as ViewportRect | null, raw: null as DOMRect | null, visibleInView: false };
      const r = el.getBoundingClientRect();
      if ((requireWidth && r.width <= 0) || r.height <= 0) return { rect: null, raw: null, visibleInView: false };
      return { rect: toRect(r), raw: r, visibleInView: inView(r) && (!requireSvg || inSvg(r)) };
    };
    const hitsEl = (el: Element, x: number, y: number, allowDescendant: boolean) => {
      const hit = document.elementFromPoint(x, y);
      return Boolean(hit && (hit === el || (allowDescendant && el.contains(hit))));
    };

    const earlyBtn = group.querySelector<HTMLButtonElement>('button.tl-btn[data-tl-plan="early-block"]');
    const splitBtn = group.querySelector<HTMLButtonElement>('button.tl-btn[data-tl-plan="split-lanes"]');
    const lateBtn = group.querySelector<HTMLButtonElement>('button.tl-btn[data-tl-plan="late-block"]');
    const ctrl = measure(lateBtn);
    const controlHitOk = Boolean(
      lateBtn &&
        ctrl.raw &&
        ctrl.visibleInView &&
        getComputedStyle(lateBtn).pointerEvents !== "none" &&
        hitsEl(lateBtn, (ctrl.raw.left + ctrl.raw.right) / 2, (ctrl.raw.top + ctrl.raw.bottom) / 2, true),
    );

    const blockMatches = svg ? Array.from(svg.querySelectorAll('rect[fill="#2563eb"]')) : [];
    const curfewMatches = svg ? Array.from(svg.querySelectorAll('line[stroke="#b91c1c"]')) : [];
    const blockEl = blockMatches.length === 1 ? (blockMatches[0] ?? null) : null;
    const curfewLineEl = curfewMatches.length === 1 ? (curfewMatches[0] ?? null) : null;
    const curfewLine = measure(curfewLineEl, false, true);
    const curfewX = curfewLine.raw ? (curfewLine.raw.left + curfewLine.raw.right) / 2 : null;
    const block = measure(blockEl, true, true);
    const blockCy = block.raw ? (block.raw.top + block.raw.bottom) / 2 : 0;
    const blockHitOk = Boolean(
      blockEl && block.raw && block.visibleInView && hitsEl(blockEl, (block.raw.left + block.raw.right) / 2, blockCy, false),
    );
    const overhangHitOk = Boolean(
      blockEl &&
        block.raw &&
        block.visibleInView &&
        curfewLine.visibleInView &&
        curfewX !== null &&
        block.raw.right > curfewX + 1 &&
        hitsEl(blockEl, (Math.max(block.raw.left, curfewX) + block.raw.right) / 2, blockCy, false),
    );

    const curfewNode = svg
      ? Array.from(svg.querySelectorAll("text")).find((n) => isVisible(n) && /^Curfew\s+20:00:/i.test(norm(n.textContent))) ?? null
      : null;
    const curfewLabel = measure(curfewNode, true, true);
    const curfewText = curfewNode && curfewLabel.rect ? norm(curfewNode.textContent) : "";

    const readoutEl = group.querySelector<HTMLElement>("[data-tl-readout]");
    const readout = measure(readoutEl);
    const readoutText = readoutEl && isVisible(readoutEl) ? norm(readoutEl.innerText) : "";
    const readoutHitOk = Boolean(
      readoutEl &&
        readout.raw &&
        readout.visibleInView &&
        hitsEl(readoutEl, (readout.raw.left + readout.raw.right) / 2, (readout.raw.top + readout.raw.bottom) / 2, true),
    );

    return {
      viewport: { width: vw, height: vh },
      scrollX: round(window.scrollX),
      scrollY: round(window.scrollY),
      earlyPressed: earlyBtn?.getAttribute("aria-pressed") ?? null,
      splitPressed: splitBtn?.getAttribute("aria-pressed") ?? null,
      latePressed: lateBtn?.getAttribute("aria-pressed") ?? null,
      controlRect: ctrl.rect,
      controlInView: ctrl.visibleInView,
      controlHitOk,
      blockRect: block.rect,
      blockInView: block.visibleInView,
      blockHitOk,
      overhangHitOk,
      curfewLineRect: curfewLine.rect,
      curfewLineInView: curfewLine.visibleInView,
      curfewText,
      curfewTextRect: curfewLabel.rect,
      curfewTextInView: curfewLabel.visibleInView,
      readoutText,
      readoutRect: readout.rect,
      readoutInView: readout.visibleInView,
      readoutHitOk,
    };
  });

  return {
    ...raw,
    controlUsable,
    svgSignature: svgEvidence.signature,
    svgLabelText: svgEvidence.visibleLabelText,
    svgGeometryOk:
      svgEvidence.visible &&
      svgEvidence.fitsViewport &&
      svgEvidence.clippedLabelCount === 0 &&
      svgEvidence.overlappingLabelCount === 0 &&
      (svgEvidence.minLabelPx ?? 0) >= 9.5,
  };
}

async function gradeFirstTimelineSwap(page: Page, useTouch: boolean): Promise<FirstTimelineTapReport> {
  await page.evaluate(() => {
    const types: string[] = [];
    document.addEventListener("pointerdown", (ev) => {
      if (ev.isTrusted) types.push(ev.pointerType);
    }, true);
    (window as unknown as Record<string, string[]>).__trustedPointerTypes = types;
  });

  const timelineGroup = page.getByRole("group", { name: "Timeline swapper", exact: true }).first();
  const before = await readTimelineSurface(timelineGroup);
  const reasons: string[] = [];

  if (before.earlyPressed !== "true" || before.splitPressed !== "false" || before.latePressed !== "false") {
    reasons.push("initial-not-early");
  }
  if (before.readoutText !== EARLY_TIMELINE_READOUT) reasons.push("initial-readout-mismatch");
  const beforeCurfewX = centerX(before.curfewLineRect);
  if (!before.blockRect || beforeCurfewX === null || before.blockRect.right >= beforeCurfewX - 1) {
    reasons.push("initial-block-not-before-curfew");
  }
  if (before.scrollX !== 0 || before.scrollY !== 0) reasons.push("initial-scroll-nonzero");

  if (!before.controlUsable) reasons.push("control-unusable");
  else if (!before.controlInView) reasons.push("control-out-of-view");
  else if (!before.controlHitOk) reasons.push("control-obscured");

  let activated = false;
  let effect: FirstActivationEffectResult | null = null;
  let after = before;

  if (before.controlUsable && before.controlInView && before.controlHitOk) {
    effect = await checkFirstActivationVisibleEffect({
      control: timelineGroup.getByRole("button", { name: "Late block", exact: true }),
      expectedConsequence: LATE_TIMELINE_READOUT,
      useTouch,
    });
    activated = true;
    after = await readTimelineSurface(timelineGroup);

    if (after.scrollX !== 0 || after.scrollY !== 0) reasons.push("scrolled-on-activation");
    if (after.latePressed !== "true" || after.earlyPressed !== "false" || after.splitPressed !== "false") {
      reasons.push("late-not-active");
    }
    const afterCurfewX = centerX(after.curfewLineRect);
    if (
      !before.blockRect ||
      !after.blockRect ||
      after.blockRect.left <= before.blockRect.left + 1 ||
      after.blockRect.right <= before.blockRect.right + 1
    ) {
      reasons.push("svg-block-did-not-move");
    }
    if (!after.blockRect || afterCurfewX === null || after.blockRect.left >= afterCurfewX || after.blockRect.right <= afterCurfewX + 1) {
      reasons.push("svg-block-not-past-curfew");
    }
    if (!after.blockInView || !after.curfewLineInView) reasons.push("svg-block-out-of-view");
    else if (!after.blockHitOk || !after.overhangHitOk) reasons.push("svg-block-obscured");

    if (!effect.passed && effect.reason) reasons.push(effect.reason);
    if (!after.readoutInView) {
      if (effect.reason !== "consequence-out-of-view") reasons.push("readout-out-of-view");
    } else if (!after.readoutHitOk) {
      reasons.push("readout-obscured");
    }
    if (after.readoutText !== LATE_TIMELINE_READOUT) reasons.push("readout-text-mismatch");
    if (!after.curfewTextInView) reasons.push("svg-curfew-text-out-of-view");
    if (after.curfewText !== LATE_TIMELINE_SVG_CURFEW) reasons.push("svg-curfew-text-mismatch");
    if (after.svgSignature === null || after.svgSignature === before.svgSignature) reasons.push("svg-signature-unchanged");
    if (!matchesTimelineState(after.svgLabelText, after.readoutText, "late-block")) reasons.push("timeline-state-mismatch");
    if (!after.svgGeometryOk) reasons.push("svg-geometry-invalid");
  }

  const trustedPointerTypes = await page.evaluate(() => [
    ...((window as unknown as Record<string, string[] | undefined>).__trustedPointerTypes ?? []),
  ]);

  return { before, after, activated, effect, trustedPointerTypes, reasons, passed: reasons.length === 0 };
}

function formatFirstTimelineDiagnostic(name: FirstTimelineTapVariant, report: FirstTimelineTapReport): string {
  const { before, after } = report;
  const reasonText = report.reasons.length > 0 ? report.reasons.join(",") : "none";
  return [
    `  ${name}: ${report.passed ? "PASS" : "FAIL"}`,
    `viewport=${after.viewport.width}x${after.viewport.height}`,
    `control=${formatRect(before.controlRect)}(usable=${before.controlUsable},inView=${before.controlInView},hit=${before.controlHitOk})`,
    `activated=${report.activated}`,
    `pointers=${report.trustedPointerTypes.join(",") || "none"}`,
    `blockBefore=${formatRect(before.blockRect)}`,
    `blockAfter=${formatRect(after.blockRect)}(inView=${after.blockInView},hit=${after.blockHitOk},overhangHit=${after.overhangHitOk})`,
    `curfew=${formatRect(after.curfewLineRect)}(inView=${after.curfewLineInView})`,
    `readout=${formatRect(after.readoutRect)}(inView=${after.readoutInView},hit=${after.readoutHitOk})`,
    `svgCurfew=${formatRect(after.curfewTextRect)}(inView=${after.curfewTextInView})`,
    `readoutText=${JSON.stringify(after.readoutText)}`,
    `svgCurfewText=${JSON.stringify(after.curfewText)}`,
    `scroll=${before.scrollX},${before.scrollY}->${after.scrollX},${after.scrollY}`,
    `reason=${reasonText}`,
  ].join(" | ");
}

describe("invented-layout-experience whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working layout-experience applet built from decision.json and isolates tour gates, device toggles, repeated screens, phone column collapse, static timelines, and wrong calculations at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as LayoutExperienceAuthorDecision;
      const grading = buildLayoutExperienceGradingSpec(loadDecisionGrading(CASE_ID));
      const adapter = createReferenceLayoutExperienceAdapter();
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels =
        authoredLabels.length > 1 ? [...authoredLabels.slice(1), authoredLabels[0]!] : authoredLabels;

      const baseVariants: readonly AppletVariant[] = [
        "working",
        "tour-gate",
        "device-toggle",
        "repeated-screen",
        "phone-collapsed-matrix",
        "text-only-timeline",
        "wrong-turnout-flip",
        "wrong-matrix-delta",
      ];
      const cases: readonly GraderCalibrationCase[] = [...baseVariants, "late-control-below-fold"];
      const baseHtmlByVariant = Object.fromEntries(
        baseVariants.map((variant) => [variant, buildLayoutExperienceAppletHtml(authorDecision, variant)]),
      ) as Record<AppletVariant, string>;
      const htmlByVariant: Record<GraderCalibrationCase, string> = {
        ...baseHtmlByVariant,
        "late-control-below-fold": buildBelowFoldTimelineControlCopy(baseHtmlByVariant.working),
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
            return new Response(htmlByVariant[variant as GraderCalibrationCase], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const sharedBrokenExpected: Record<
        Exclude<AppletVariant, "working" | "phone-collapsed-matrix">,
        string[]
      > = {
        "tour-gate": ["anti-pattern:tour-gate", "workbench:missing-control"],
        "device-toggle": ["anti-pattern:device-toggle"],
        "repeated-screen": ["anti-pattern:repeated-screen", "matrix:missing-control", "matrix:not-side-by-side"],
        "text-only-timeline": ["timeline:static-svg"],
        "wrong-turnout-flip": ["workbench:outcome:31", "workbench:outcome:36"],
        "wrong-matrix-delta": [
          "matrix:deltas:early-block-vs-split-lanes",
          "matrix:deltas:early-block-vs-late-block",
          "matrix:deltas:split-lanes-vs-late-block",
          "matrix:deltas:return-default",
        ],
      };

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
          grade: async (page, variant) =>
            variant === "working"
              ? recordPickedLabels(page, () => gradeLayoutExperienceApplet(page, grading, adapter))
              : { report: await gradeLayoutExperienceApplet(page, grading, adapter), pickedLabels: [] as string[] },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "layout-experience-applet-grader")) {
          console.log(
            [
              `[layout-experience-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const runFor = (variant: GraderCalibrationCase) => results.find((entry) => entry.item === variant)?.report;
          const reportFor = (variant: GraderCalibrationCase) => runFor(variant)?.report;
          const workingRun = runFor("working");
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.antiPatterns.passed).toBe(true);
          expect(working.lead.passed).toBe(true);
          expect(working.workbench.passed).toBe(true);
          expect(working.matrix.passed).toBe(true);
          expect(working.matrix.sideBySideOk).toBe(true);
          expect(working.timeline.passed).toBe(true);
          expect(working.timeline.firstScreenLateControl.found).toBe(true);
          expect(working.timeline.firstScreenLateControl.visible).toBe(true);
          expect(working.timeline.firstScreenLateControl.enabled).toBe(true);
          expect(working.timeline.firstScreenLateControl.scrollX).toBe(0);
          expect(working.timeline.firstScreenLateControl.scrollY).toBe(0);
          expect(working.timeline.firstScreenLateControl.inView).toBe(true);
          expect(working.timeline.firstScreenLateControl.hitOk).toBe(true);
          expect(working.timeline.firstScreenLateControl.passed).toBe(true);
          expect(working.timeline.distinctShapeCount).toBe(3);
          expect(working.timeline.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.digits.passed).toBe(true);
          expect(workingRun.pickedLabels).toEqual(expectedPickedLabels);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          for (const [variant, reasons] of Object.entries(sharedBrokenExpected) as Array<
            [Exclude<AppletVariant, "working" | "phone-collapsed-matrix">, string[]]
          >) {
            const report = reportFor(variant);
            expect(report).toBeDefined();
            if (!report) continue;
            expect(report.passed).toBe(false);
            expect(report.lead.passed).toBe(true);
            expect(report.digits.passed).toBe(true);
            expect(report.choices.passed).toBe(true);
            expect(report.reasons).toEqual(reasons);
          }

          const phoneCollapsed = reportFor("phone-collapsed-matrix");
          expect(phoneCollapsed).toBeDefined();
          if (!phoneCollapsed) continue;
          if (viewport.width === 390) {
            expect(phoneCollapsed.passed).toBe(false);
            expect(phoneCollapsed.matrix.sideBySideOk).toBe(false);
            expect(phoneCollapsed.reasons).toEqual(["matrix:not-side-by-side"]);
          } else {
            expect(phoneCollapsed.passed).toBe(true);
            expect(phoneCollapsed.matrix.sideBySideOk).toBe(true);
            expect(phoneCollapsed.reasons).toEqual([]);
          }

          const lateControlBelowFold = reportFor("late-control-below-fold");
          expect(lateControlBelowFold).toBeDefined();
          if (!lateControlBelowFold) continue;
          expect(lateControlBelowFold.passed).toBe(false);
          expect(lateControlBelowFold.antiPatterns.passed).toBe(true);
          expect(lateControlBelowFold.lead.passed).toBe(true);
          expect(lateControlBelowFold.workbench.passed).toBe(true);
          expect(lateControlBelowFold.matrix.passed).toBe(true);
          expect(lateControlBelowFold.digits.passed).toBe(true);
          expect(lateControlBelowFold.choices.passed).toBe(true);
          expect(lateControlBelowFold.timeline.controlOk).toBe(true);
          expect(lateControlBelowFold.timeline.stepsOk).toBe(true);
          expect(lateControlBelowFold.timeline.returnToDefaultOk).toBe(true);
          expect(lateControlBelowFold.timeline.distinctShapeCount).toBe(3);
          expect(lateControlBelowFold.timeline.passed).toBe(false);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.found).toBe(true);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.visible).toBe(true);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.enabled).toBe(true);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.scrollX).toBe(0);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.scrollY).toBe(0);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.inView).toBe(false);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.hitOk).toBe(false);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.passed).toBe(false);
          expect(lateControlBelowFold.timeline.firstScreenLateControl.rect?.top ?? -1).toBeGreaterThanOrEqual(
            viewport.height,
          );
          expect(lateControlBelowFold.reasons).toEqual(["timeline:late-control-out-of-view"]);
        }
      } finally {
        server.stop(true);
      }
    },
    150_000,
  );

  test(
    "shows the moved SVG meet block past curfew and 30 min past-curfew result on first timeline activation without scrolling and rejects a below-fold copy at 390 touch and 1280 pointer",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as LayoutExperienceAuthorDecision;
      const cases: readonly FirstTimelineTapVariant[] = ["working", "timeline-below-fold"];
      const workingHtml = buildLayoutExperienceAppletHtml(authorDecision, "working");
      const htmlByVariant: Record<FirstTimelineTapVariant, string> = {
        working: workingHtml,
        "timeline-below-fold": buildBelowFoldTimelineCopy(workingHtml),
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
            return new Response(htmlByVariant[variant as FirstTimelineTapVariant], { headers: HTML_HEADERS });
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
          grade: (page) => gradeFirstTimelineSwap(page, page.viewportSize()?.width === 390),
        });

        const checkedRuns = guardRequiredScreenRuns(runsByViewport, "layout-experience-timeline-first-tap");

        for (const { viewport, results } of checkedRuns) {
          console.log(
            [
              `[layout-experience-timeline-first-tap] ${viewport.label}`,
              ...results.map(({ item, report }) => formatFirstTimelineDiagnostic(item, report)),
            ].join("\n"),
          );
        }

        for (const { viewport, results } of checkedRuns) {
          const reportFor = (variant: FirstTimelineTapVariant): FirstTimelineTapReport => {
            const match = results.find((entry) => entry.item === variant);
            if (!match) throw new Error(`Missing timeline first-tap report for ${variant}`);
            return match.report;
          };

          const expectedPointers = viewport.hasTouch ? ["touch"] : ["mouse"];
          const working = reportFor("working");
          const belowFold = reportFor("timeline-below-fold");

          expect(working.before.earlyPressed).toBe("true");
          expect(working.before.readoutText).toBe(EARLY_TIMELINE_READOUT);
          expect(working.before.scrollX).toBe(0);
          expect(working.before.scrollY).toBe(0);
          expect(working.before.controlUsable).toBe(true);
          expect(working.before.controlInView).toBe(true);
          expect(working.before.controlHitOk).toBe(true);
          expect(working.activated).toBe(true);
          expect(working.trustedPointerTypes).toEqual(expectedPointers);
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.effect?.passed).toBe(true);
          expect(working.effect?.reason).toBeNull();
          expect(working.after.latePressed).toBe("true");
          expect(working.after.scrollX).toBe(0);
          expect(working.after.scrollY).toBe(0);
          expect(working.after.blockInView).toBe(true);
          expect(working.after.blockHitOk).toBe(true);
          expect(working.after.overhangHitOk).toBe(true);
          expect(working.after.curfewLineInView).toBe(true);
          const beforeCurfewX = centerX(working.before.curfewLineRect);
          const afterCurfewX = centerX(working.after.curfewLineRect);
          expect(
            Boolean(working.before.blockRect && beforeCurfewX !== null && working.before.blockRect.right < beforeCurfewX - 1),
          ).toBe(true);
          expect(
            Boolean(
              working.before.blockRect &&
                working.after.blockRect &&
                afterCurfewX !== null &&
                working.after.blockRect.left > working.before.blockRect.left + 1 &&
                working.after.blockRect.right > working.before.blockRect.right + 1 &&
                working.after.blockRect.left < afterCurfewX &&
                working.after.blockRect.right > afterCurfewX + 1,
            ),
          ).toBe(true);
          expect(working.after.curfewText).toBe(LATE_TIMELINE_SVG_CURFEW);
          expect(working.after.curfewTextInView).toBe(true);
          expect(working.after.readoutText).toBe(LATE_TIMELINE_READOUT);
          expect(working.after.readoutInView).toBe(true);
          expect(working.after.readoutHitOk).toBe(true);
          expect(matchesTimelineState(working.after.svgLabelText, working.after.readoutText, "late-block")).toBe(true);

          expect(belowFold.before.earlyPressed).toBe("true");
          expect(belowFold.before.readoutText).toBe(EARLY_TIMELINE_READOUT);
          expect(belowFold.before.scrollX).toBe(0);
          expect(belowFold.before.scrollY).toBe(0);
          expect(belowFold.activated).toBe(true);
          expect(belowFold.trustedPointerTypes).toEqual(expectedPointers);
          expect(belowFold.passed).toBe(false);
          expect(belowFold.reasons).toEqual([
            "svg-block-out-of-view",
            "consequence-out-of-view",
            "svg-curfew-text-out-of-view",
          ]);
          expect(belowFold.effect?.passed).toBe(false);
          expect(belowFold.effect?.reason).toBe("consequence-out-of-view");
          expect(belowFold.after.latePressed).toBe("true");
          expect(belowFold.after.readoutText).toBe(LATE_TIMELINE_READOUT);
          expect(belowFold.after.blockInView).toBe(false);
          expect(belowFold.after.readoutInView).toBe(false);
          expect(belowFold.after.blockRect?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
          expect(belowFold.after.readoutRect?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
          expect(belowFold.after.scrollX).toBe(0);
          expect(belowFold.after.scrollY).toBe(0);
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});

describe("invented-layout-experience grader helper checks", () => {
  const spec = () => buildLayoutExperienceGradingSpec(loadDecisionGrading(CASE_ID));
  const lead = () => buildLeadTexts(loadDecisionInput(CASE_ID).decision as unknown as LayoutExperienceAuthorDecision);

  test("derives turnout flip thresholds at 31 and 43 and paired deltas at default 30 swimmers", () => {
    expect(evaluateTurnout(DEFAULT_SWIMMERS)).toMatchObject({
      winnerId: "early-block",
      winnerLabel: "Early block",
      overtimeUsd: 0,
      curfewWarning: false,
      turnedAway: { "early-block": 6, "split-lanes": 0, "late-block": 0 },
    });
    expect(evaluateTurnout(31)).toMatchObject({
      winnerId: "split-lanes",
      winnerLabel: "Split lanes",
      overtimeUsd: 90,
      curfewWarning: false,
      turnedAway: { "early-block": 7, "split-lanes": 0, "late-block": 0 },
    });
    expect(evaluateTurnout(43)).toMatchObject({
      winnerId: "late-block",
      winnerLabel: "Late block",
      overtimeUsd: 180,
      curfewWarning: true,
      turnedAway: { "early-block": 19, "split-lanes": 7, "late-block": 0 },
    });

    expect(evaluatePairDeltas(DEFAULT_PAIR_KEY)).toMatchObject({
      turnedAwayDiff: 6,
      curfewMarginDiff: 60,
      overtimeDiff: -90,
      recoveryDiff: 60,
    });
    expect(evaluatePairDeltas("early-block-vs-late-block")).toMatchObject({
      turnedAwayDiff: 6,
      curfewMarginDiff: 90,
      overtimeDiff: -180,
      recoveryDiff: 90,
    });
    expect(evaluatePairDeltas("split-lanes-vs-late-block")).toMatchObject({
      turnedAwayDiff: 0,
      curfewMarginDiff: 30,
      overtimeDiff: -90,
      recoveryDiff: 30,
    });
    expect(PAIR_PLANS[DEFAULT_PAIR_KEY]).toEqual(["early-block", "split-lanes"]);
  });

  test("validates workbench, matrix delta, timeline, and lead matchers against good and broken text", () => {
    const goodAt43: WorkbenchSnapshot = {
      swimmers: 43,
      winnerLabel: "Late block",
      winnerSummaryText: "Live lane winner at 43 swimmers: Late block ($180 overtime, 0 turned away, 30 min past 20:00 curfew warning).",
      planRowsText: {
        "early-block": "Early block: 19 turned away · over cap (> 6) · $0",
        "split-lanes": "Split lanes: 7 turned away · over cap (> 6) · $90",
        "late-block": "Late block: 0 turned away · within cap (<= 6) · $180",
      },
    };
    expect(matchesWorkbenchOutcome(goodAt43, evaluateTurnout(43))).toBe(true);
    expect(
      matchesWorkbenchOutcome(
        { ...goodAt43, winnerSummaryText: "Live lane winner at 43 swimmers: Late block ($180 overtime, 0 turned away)." },
        evaluateTurnout(43),
      ),
    ).toBe(false);

    const goodMatrix: MatrixSnapshot = {
      pairKey: "early-block-vs-late-block",
      leftLabel: "Early block",
      rightLabel: "Late block",
      deltasText:
        "Turned-away swimmers: +6 (6 vs 0) Curfew margin: +90 min (60 min spare vs 30 min past curfew) Staff overtime: -$180 ($0 vs $180) Full-pool recovery: +90 min (120 vs 30 min)",
      sideBySideColumnsOk: true,
    };
    expect(matchesMatrixDeltas(goodMatrix, evaluatePairDeltas("early-block-vs-late-block"))).toBe(true);
    expect(
      matchesMatrixDeltas(
        { ...goodMatrix, deltasText: goodMatrix.deltasText.replace("+90 min", "-90 min") },
        evaluatePairDeltas("early-block-vs-late-block"),
      ),
    ).toBe(false);

    const svgText =
      "Early block · 17:00–19:00 · 4 club / 2 lap 16:00 17:00 19:00 20:00 21:00 Peak 17:00–19:00: 120 min overlap Curfew 20:00: 60 min spare (ends 19:00) Recovery to 21:00: 19:00–21:00 (120 min)";
    const readoutText = "Early block (17:00–19:00, 4 club / 2 lap): 60 min spare before 20:00 curfew; full-pool recovery 19:00–21:00 (120 min).";
    expect(matchesTimelineState(svgText, readoutText, DEFAULT_TIMELINE_PLAN)).toBe(true);
    expect(matchesTimelineState(svgText.replaceAll("20:00", ""), readoutText, DEFAULT_TIMELINE_PLAN)).toBe(false);

    const { leadChecks } = spec();
    const texts = lead();
    const quote = (loadDecisionInput(CASE_ID).decision as unknown as LayoutExperienceAuthorDecision).what_it_is_for.quote;
    expect(leadChecks.purpose.test(quote)).toBe(true);
    expect(leadChecks.facts.test(texts.facts)).toBe(true);
    expect(leadChecks.flipConditions.test(texts.recommendation)).toBe(true);
    expect(leadChecks.facts.test(texts.facts.replace("$180", "$160"))).toBe(false);
    expect(leadChecks.flipConditions.test(texts.recommendation.replace("Timeline swapper", "Schedule view"))).toBe(false);
  });
});
