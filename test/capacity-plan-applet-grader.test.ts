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
  gradeCapacityPlanApplet,
  gradeCapacityPlanFirstPresetActivation,
  hasContradictingBindingState,
  parseAmountToDollars,
  verifyCapacityPlanTable,
  verifyPictureConsequence,
  verifyPictureMetrics,
  winnerLineMatches,
  type CapacityBindingState,
  type CapacityPlanFirstPresetReport,
  type CapacityPlanGradeReport,
  type CapacityPlanGradingSpec,
  type CapacityPlanPictureExpectation,
  type CapacityPlanRowExpectation,
  type CapacityPlanScenarioStepExpectation,
  type CapacityPlanStatus,
} from "./capacity-plan-applet-grader.ts";

type AppletVariant =
  | "working"
  | "expected-cost-decoy"
  | "worst-bill-decoy"
  | "missed-winner-at-90-decoy"
  | "unstyled-tie-at-95-decoy"
  | "wrong-table-regret-at-65-decoy";

interface CapacityAuthorOption {
  id: string;
  label: string;
  low_cost: number;
  mid_cost: number;
  high_cost: number;
  high_cost_input_id: string | null;
  summary: string;
}

interface CapacityAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  plan: {
    one_plan_only: boolean;
    chosen_before_demand: boolean;
    cost_unit: string;
    objective: string;
    tie_breaker: string | null;
    base_high_cost_c: number;
    min_high_cost_c: number;
    max_high_cost_c: number;
  };
  demand_states: Array<{ id: string; label: string; probability_pct: number }>;
  options: CapacityAuthorOption[];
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
  exploration: Record<string, string>;
}

interface PlanModelDef {
  id: string;
  label: string;
  lowCost: number;
  midCost: number;
  highCost: number;
  isAdjustable: boolean;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function formatTenths(tenths: number): string {
  return tenths % 10 === 0 ? String(tenths / 10) : `${Math.floor(tenths / 10)}.${tenths % 10}`;
}

function bindingStateFor(lowRegret: number, highRegret: number, worstRegret: number): CapacityBindingState {
  if (lowRegret === worstRegret && highRegret === worstRegret) return "low+high";
  return lowRegret === worstRegret ? "low" : "high";
}

function evaluateCapacitySetting(plans: readonly PlanModelDef[], h: number) {
  const costs = plans.map((plan) => ({
    plan,
    lowCost: plan.lowCost,
    midCost: plan.midCost,
    highCost: plan.isAdjustable ? h : plan.highCost,
  }));
  const lowMin = Math.min(...costs.map((c) => c.lowCost));
  const midMin = Math.min(...costs.map((c) => c.midCost));
  const highMin = Math.min(...costs.map((c) => c.highCost));

  const rows: CapacityPlanRowExpectation[] = costs.map((c) => {
    const lowRegret = c.lowCost - lowMin;
    const midRegret = c.midCost - midMin;
    const highRegret = c.highCost - highMin;
    const worstRegret = Math.max(lowRegret, midRegret, highRegret);
    const expectedCostTenths = 6 * c.lowCost + 3 * c.midCost + c.highCost;
    const worstBill = Math.max(c.lowCost, c.midCost, c.highCost);
    return {
      label: c.plan.label,
      isAdjustable: c.plan.isAdjustable,
      lowCost: c.lowCost,
      midCost: c.midCost,
      highCost: c.highCost,
      expectedCostTenths,
      worstBill,
      lowRegret,
      midRegret,
      highRegret,
      worstRegret,
      bindingState: bindingStateFor(lowRegret, highRegret, worstRegret),
    };
  });

  const bestWorstRegret = Math.min(...rows.map((r) => r.worstRegret));
  const winners = rows.filter((r) => r.worstRegret === bestWorstRegret);
  const winnerLabels = winners.map((w) => w.label);
  const winnerSet = new Set(winnerLabels);
  return { lowMin, midMin, highMin, rows, bestWorstRegret, winners, winnerLabels, winnerSet };
}

function leadAmountSrc(hundreds: number): string {
  const dollars = hundreds * 100;
  const thousands = Math.floor(dollars / 1000);
  const rem = String(dollars % 1000).padStart(3, "0");
  const commaDollars = thousands > 0 ? `${thousands},?${rem}` : String(dollars);
  const kWhole = Math.floor(hundreds / 10);
  const kTenths = hundreds % 10;
  const kPart = kTenths === 0 ? `${kWhole}(?:\\.00?)?k\\b` : `${kWhole}\\.${kTenths}0?k\\b`;
  return `(?:(?<![\\d.,])(?:\\$\\s*)?${hundreds}(?:\\.00?)?(?!\\d|[.,]\\d)|(?:\\$|USD\\s*)\\s*${commaDollars}(?:\\.00)?(?!\\d|[.,]\\d)|(?:\\$|USD\\s*)\\s*${kPart})`;
}

function buildCapacityPlanAppletHtml(decision: CapacityAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const highCostInput = decision.changeable_inputs.find((c) => c.id === "high_demand_cost_c");
  if (!optionsBlock || optionsBlock.kind !== "options" || !highCostInput || decision.options.length !== 3) {
    throw new Error("invented-capacity-plan author input is missing required options or h control");
  }

  const baseH = highCostInput.base;
  const [minH, maxH] = highCostInput.range;
  const planDefs: PlanModelDef[] = decision.options.map((opt) => ({
    id: opt.id,
    label: opt.label,
    lowCost: opt.low_cost,
    midCost: opt.mid_cost,
    highCost: opt.high_cost,
    isAdjustable: opt.high_cost_input_id !== null,
  }));

  const baseEval = evaluateCapacitySetting(planDefs, baseH);
  const recBase = baseEval.rows.find((r) => r.label === optionsBlock.recommended) ?? baseEval.rows[2]!;
  const planABase = baseEval.rows[0]!;
  const planBBase = baseEval.rows[1]!;
  const planCBase = baseEval.rows[2]!;

  const presetButtonsHtml = highCostInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-h="${val}">h = ${val}</button>`)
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
    rankMode:
      variant === "expected-cost-decoy"
        ? "expected-cost"
        : variant === "worst-bill-decoy"
          ? "worst-bill"
          : "worst-regret",
    missPlanCAt90: variant === "missed-winner-at-90-decoy",
    unstyledTieAt95: variant === "unstyled-tie-at-95-decoy",
    wrongTableRegretAt65: variant === "wrong-table-regret-at-65-decoy",
    baseH,
    minH,
    maxH,
    recommended: optionsBlock.recommended,
    recommendedBaseWorstRegret: recBase.worstRegret,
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
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; font-size: 12.5px; line-height: 1.3; color: #0f172a; background: #f8fafc; }
  main { max-width: 980px; margin: 0 auto; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
  header.lead { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 8px 10px; display: flex; flex-direction: column; gap: 5px; }
  header.lead h1 { margin: 0; font-size: 15px; line-height: 1.2; }
  header.lead blockquote { margin: 0; padding: 4px 8px; border-left: 3px solid #1d4ed8; background: #eff6ff; font-size: 11px; line-height: 1.26; }
  header.lead p { margin: 0; font-size: 11px; line-height: 1.26; }
  section.panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  section.panel h2 { margin: 0; font-size: 14px; }
  .controls-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; flex: 1 1 200px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 52px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.capacity-table { width: 100%; border-collapse: collapse; font-size: 10.5px; table-layout: fixed; }
  table.capacity-table th, table.capacity-table td { border-bottom: 1px solid #e2e8f0; padding: 4px 2px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.capacity-table tbody th { font-weight: 400; }
  table.capacity-table th:nth-child(1), table.capacity-table td:nth-child(1) { width: 23%; }
  table.capacity-table th:nth-child(2), table.capacity-table td:nth-child(2) { width: 17%; }
  table.capacity-table th:nth-child(3), table.capacity-table td:nth-child(3) { width: 15%; }
  table.capacity-table th:nth-child(4), table.capacity-table td:nth-child(4) { width: 14%; }
  table.capacity-table th:nth-child(5), table.capacity-table td:nth-child(5) { width: 17%; }
  table.capacity-table th:nth-child(6), table.capacity-table td:nth-child(6) { width: 14%; }
  table.capacity-table tr.is-winner:not(.unstyled-tie) th, table.capacity-table tr.is-winner:not(.unstyled-tie) td { font-weight: 600; color: #14532d; background: #f0fdf4; }
  .option-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @media (min-width: 820px) { .option-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .option-card { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px; display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .option-card h3 { margin: 0; font-size: 13px; }
  .option-card svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .opt-consequence { margin: 0; font-size: 11.5px; color: #334155; }
</style>
</head>
<body>
<main>
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote>"${escapeHtml(decision.what_it_is_for.quote)}" — ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p><strong>Worst missed savings at default h = ${baseH} ($100s):</strong> ${escapeHtml(planCBase.label)} caps worst missed savings at ${planCBase.worstRegret} vs ${escapeHtml(planABase.label)} ${planABase.worstRegret} and ${escapeHtml(planBBase.label)} ${planBBase.worstRegret} (cheapest benchmarks ${baseEval.lowMin} low, ${baseEval.midMin} mid, ${baseEval.highMin} high). Neither decoy is the stated objective: expected monthly cost at 60/30/10% favors Plan A at ${formatTenths(planABase.expectedCostTenths)} vs Plan C ${formatTenths(planCBase.expectedCostTenths)} and Plan B ${formatTenths(planBBase.expectedCostTenths)}; lowest worst bill favors Plan B at ${planBBase.worstBill} vs Plan C ${planCBase.worstBill} and Plan A ${planABase.worstBill}.</p>
    <p><strong>Fixed baseline recommendation (h = ${baseH}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended with worst missed savings ${recBase.worstRegret} ($100s).</p>
    <p><strong>Three winner bands (h = ${minH}–${maxH}, no tie breaker):</strong> Plan C wins alone 55–89 (15 on 55–65, 16–39 on 66–89); three-way tie of Plan A, Plan B, and Plan C at h = 90 (all 40); two-way tie of Plan A and Plan B across 91–95 (both 40 vs Plan C 41–45).</p>
  </header>

  <section class="panel" aria-label="Plan C high-demand cost h and oven plan comparison">
    <h2>Plan C high-demand cost h and oven plan comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="high-cost-input">${escapeHtml(highCostInput.label)}</label>
        <input id="high-cost-input" type="number" min="${minH}" max="${maxH}" step="${highCostInput.step}" value="${baseH}" />
      </div>
      <div class="preset-group" aria-label="Plan C high-demand cost presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-winner-line" role="status" aria-live="polite"></p>
    </div>
    <table class="capacity-table" aria-label="Per-plan monthly costs, decoy scores, per-state missed savings, and worst missed savings">
      <thead>
        <tr>
          <th>Option</th>
          <th>Monthly cost (low / mid / high, $100s)</th>
          <th>Expected cost (decoy)</th>
          <th>Worst bill (decoy)</th>
          <th>Missed savings (low / mid / high, h)</th>
          <th>Worst missed savings (h)</th>
        </tr>
      </thead>
      <tbody id="capacity-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-plan monthly cost and missed savings pictures">
    <h2>Three oven plans: state costs, missed savings, and binding states</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your monthly oven plan choice">
    <h2>Pick one oven plan</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const highCostInput = document.getElementById("high-cost-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-h]"));
const baselineLine = document.getElementById("baseline-line");
const winnerLine = document.getElementById("active-winner-line");
const capacityTbody = document.getElementById("capacity-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function fmtTenths(tenths) {
  return tenths % 10 === 0 ? String(tenths / 10) : Math.floor(tenths / 10) + "." + (tenths % 10);
}

function fmtWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function evaluatePlans(h) {
  const raw = cfg.options.map((opt) => ({
    opt,
    isAdjustable: opt.high_cost_input_id !== null,
    lowCost: opt.low_cost,
    midCost: opt.mid_cost,
    highCost: opt.high_cost_input_id !== null ? h : opt.high_cost,
  }));
  const lowMin = Math.min(...raw.map((r) => r.lowCost));
  const midMin = Math.min(...raw.map((r) => r.midCost));
  const highMin = Math.min(...raw.map((r) => r.highCost));

  const rows = raw.map((r) => {
    const lowRegret = r.lowCost - lowMin;
    const midRegret = r.midCost - midMin;
    const highRegret = r.highCost - highMin;
    const worstRegret = Math.max(lowRegret, midRegret, highRegret);
    const expectedCostTenths = 6 * r.lowCost + 3 * r.midCost + r.highCost;
    const worstBill = Math.max(r.lowCost, r.midCost, r.highCost);
    const bindingState =
      lowRegret === worstRegret && highRegret === worstRegret
        ? "low+high"
        : lowRegret === worstRegret
          ? "low"
          : "high";
    const rankScoreTenths =
      cfg.rankMode === "expected-cost"
        ? expectedCostTenths
        : cfg.rankMode === "worst-bill"
          ? worstBill * 10
          : worstRegret * 10;
    return {
      ...r,
      h,
      lowMin,
      midMin,
      highMin,
      lowRegret,
      midRegret,
      highRegret,
      worstRegret,
      expectedCostTenths,
      worstBill,
      bindingState,
      rankScoreTenths,
      displayScoreText:
        cfg.rankMode === "expected-cost"
          ? fmtTenths(expectedCostTenths)
          : cfg.rankMode === "worst-bill"
            ? String(worstBill)
            : String(worstRegret),
    };
  });

  const bestScore = Math.min(...rows.map((r) => r.rankScoreTenths));
  const winners = rows.filter((r) => r.rankScoreTenths === bestScore);
  const minExpected = Math.min(...rows.map((r) => r.expectedCostTenths));
  const minWorstBill = Math.min(...rows.map((r) => r.worstBill));
  return { rows, winners, bestScore, minExpected, minWorstBill };
}

function bindingShortText(ev) {
  if (ev.bindingState === "low+high") return "Binds: Low & High";
  if (ev.bindingState === "low") return "Binds: Low (" + ev.worstRegret + ")";
  return "Binds: High (" + ev.worstRegret + ")";
}

function buildPlanSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  const barX = 62;
  const barMax = 252;
  const scaleMax = 100;
  const px = (v) => Number(((v * barMax) / scaleMax).toFixed(1));

  const row1Left = "Costs: " + ev.lowCost + " / " + ev.midCost + " / " + ev.highCost;
  const row1Right =
    cfg.rankMode === "expected-cost"
      ? "Expected score: " + fmtTenths(ev.expectedCostTenths)
      : cfg.rankMode === "worst-bill"
        ? "Worst bill score: " + ev.worstBill
        : "Worst missed: " + ev.worstRegret;
  const row2Left = "Missed: " + ev.lowRegret + " / " + ev.midRegret + " / " + ev.highRegret;
  const row2Right = bindingShortText(ev);

  const states = [
    { tag: "L 60%", y: 52, cost: ev.lowCost, bench: ev.lowMin, regret: ev.lowRegret, binds: ev.bindingState !== "high" },
    { tag: "M 30%", y: 72, cost: ev.midCost, bench: ev.midMin, regret: ev.midRegret, binds: false },
    { tag: "H 10%", y: 92, cost: ev.highCost, bench: ev.highMin, regret: ev.highRegret, binds: ev.bindingState !== "low" },
  ];
  const barsHtml = states
    .map((st) => {
      const benchW = px(st.bench);
      const regretW = px(st.regret);
      const regretFill = st.binds ? "#dc2626" : "#f59e0b";
      return (
        '<text x="10" y="' + (st.y + 11) + '" text-anchor="start" font-size="11" fill="#334155">' + st.tag + "</text>" +
        '<rect x="' + barX + '" y="' + st.y + '" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
        '<rect x="' + barX + '" y="' + st.y + '" width="' + benchW + '" height="14" rx="2" fill="#94a3b8" />' +
        (regretW > 0
          ? '<rect x="' + (barX + benchW) + '" y="' + st.y + '" width="' + regretW + '" height="14" rx="2" fill="' + regretFill + '" />'
          : "")
      );
    })
    .join("");

  let motifHtml = "";
  if (ev.opt.id === "plan-a") {
    motifHtml =
      '<rect x="14" y="156" width="22" height="10" rx="2" fill="#dbeafe" stroke="#2563eb" stroke-width="1.3" />' +
      '<line x1="36" y1="161" x2="62" y2="152" stroke="#475569" stroke-width="1.5" />' +
      '<rect x="62" y="144" width="40" height="22" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1.3" />' +
      '<line x1="102" y1="152" x2="132" y2="144" stroke="#dc2626" stroke-width="1.6" />' +
      '<rect x="132" y="138" width="94" height="28" rx="2" fill="#fee2e2" stroke="#dc2626" stroke-width="1.5" />';
  } else if (ev.opt.id === "plan-b") {
    motifHtml =
      '<rect x="14" y="142" width="54" height="22" rx="3" fill="#fee2e2" stroke="#dc2626" stroke-width="1.4" />' +
      '<rect x="78" y="142" width="54" height="22" rx="3" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.4" />' +
      '<rect x="142" y="142" width="54" height="22" rx="3" fill="#ccfbf1" stroke="#0d9488" stroke-width="1.4" />' +
      '<circle cx="216" cy="153" r="9" fill="#ecfdf5" stroke="#0d9488" stroke-width="1.5" />';
  } else {
    const highBoxW = Math.round(ev.highCost * 1.4);
    const polyX = 104 + highBoxW + 8;
    motifHtml =
      '<rect x="14" y="148" width="36" height="18" rx="3" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4" />' +
      '<rect x="58" y="144" width="38" height="22" rx="3" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4" />' +
      '<rect x="104" y="138" width="' + highBoxW + '" height="28" rx="3" fill="#bae6fd" stroke="#0284c7" stroke-width="1.6" />' +
      '<polygon points="' + polyX + ',142 ' + (polyX + 14) + ',152 ' + polyX + ',162" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4" />';
  }

  return (
    '<svg viewBox="0 0 326 212" role="img" aria-label="' + esc(ev.opt.label) + ' monthly cost and missed savings picture">' +
    '<rect x="2" y="2" width="322" height="208" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="20" text-anchor="start" font-size="11.5" font-weight="600" fill="#1e293b">' + esc(row1Left) + "</text>" +
    '<text x="316" y="20" text-anchor="end" font-size="11.5" font-weight="700" fill="#0f172a">' + esc(row1Right) + "</text>" +
    '<text x="10" y="40" text-anchor="start" font-size="11.5" fill="#1e293b">' + esc(row2Left) + "</text>" +
    '<text x="316" y="40" text-anchor="end" font-size="11.5" fill="#334155">' + esc(row2Right) + "</text>" +
    barsHtml +
    '<text x="10" y="128" text-anchor="start" font-size="11.5" fill="#475569">' + esc("Benchmarks: " + ev.lowMin + " / " + ev.midMin + " / " + ev.highMin) + "</text>" +
    '<text x="316" y="128" text-anchor="end" font-size="11.5" fill="#1d4ed8">' + esc("h = " + ev.h + " ($100s)") + "</text>" +
    motifHtml +
    '<text x="10" y="182" text-anchor="start" font-size="11.5" fill="#475569">' + esc("Expected cost " + fmtTenths(ev.expectedCostTenths)) + "</text>" +
    '<text x="316" y="182" text-anchor="end" font-size="11.5" fill="#475569">' + esc("Worst bill " + ev.worstBill) + "</text>" +
    '<text x="10" y="203" text-anchor="start" font-size="11.5" fill="#475569">Unit: $100s</text>' +
    '<text x="316" y="203" text-anchor="end" font-size="11.5" font-weight="700" fill="' + statusColor + '">' + esc(statusTag) + "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  if (cfg.rankMode === "expected-cost") {
    return (
      "Expected cost " +
      fmtTenths(ev.expectedCostTenths) +
      " ($100s) drives the decoy ranking; worst bill " +
      ev.worstBill +
      "."
    );
  }
  if (cfg.rankMode === "worst-bill") {
    return (
      "Worst bill " +
      ev.worstBill +
      " ($100s) drives the decoy ranking; expected cost " +
      fmtTenths(ev.expectedCostTenths) +
      "."
    );
  }
  // Plan A exercises SVG-only facts with a short non-contradicting caption.
  if (ev.opt.id === "plan-a") {
    return "High demand drives the worst gap.";
  }
  if (ev.opt.id === "plan-b") {
    return (
      "Flat costs 50 / 50 / 50 leave missed savings 40 / 15 / 0: low demand binds at worst missed savings 40 (expected cost 50, worst bill 50)."
    );
  }
  const bindText =
    ev.bindingState === "low+high"
      ? "low & high bind at worst missed savings " + ev.worstRegret
      : ev.bindingState === "low"
        ? "low demand binds at worst missed savings " + ev.worstRegret
        : "high demand binds at worst missed savings " + ev.worstRegret;
  return (
    "Costs 25 / 35 / " +
    ev.highCost +
    ", missed savings 15 / 0 / " +
    ev.highRegret +
    ": " +
    bindText +
    " (expected cost 25.5 + 0.1*h = " +
    fmtTenths(ev.expectedCostTenths) +
    ", worst bill " +
    ev.worstBill +
    ", vs baseline 15 at h = 65)."
  );
}

function buildChoicesFromEval(rows, winnerLabels) {
  const isTie = winnerLabels.length > 1;
  return rows.map((ev) => {
    const isBaselineRec = ev.opt.label === cfg.recommended;
    const isWinner = winnerLabels.includes(ev.opt.label);
    const badge = isWinner
      ? isTie
        ? "Joint winner"
        : "Lowest worst missed"
      : isBaselineRec
        ? "Baseline rec"
        : undefined;
    const badgeTone = isWinner ? "good" : isBaselineRec ? "accent" : undefined;
    return {
      id: ev.opt.id,
      label: ev.opt.label,
      badge,
      badgeTone,
      summary: "Score " + ev.displayScoreText + " ($100s) at h = " + ev.h,
      cost: "Costs " + ev.lowCost + "/" + ev.midCost + "/" + ev.highCost + " · Exp " + fmtTenths(ev.expectedCostTenths),
    };
  });
}

let handle = null;

function renderCapacity() {
  const h = Number(highCostInput.value);
  if (!Number.isInteger(h) || h < cfg.minH || h > cfg.maxH) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetH) === h);
  }

  const { rows, winners, minExpected, minWorstBill } = evaluatePlans(h);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (h = " +
    cfg.baseH +
    "): " +
    cfg.recommended +
    " at worst missed savings " +
    cfg.recommendedBaseWorstRegret +
    " ($100s).";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (h = " +
      h +
      "): Joint winners " +
      fmtWinnerList(winnerLabels) +
      " tie at " +
      leadWinner.displayScoreText +
      " worst missed savings (no tie breaker).";
  } else {
    const scoreKind =
      cfg.rankMode === "expected-cost"
        ? "expected cost"
        : cfg.rankMode === "worst-bill"
          ? "worst bill"
          : "worst missed savings";
    winnerLine.textContent =
      "Active recommendation (h = " +
      h +
      "): " +
      leadWinner.opt.label +
      " wins at " +
      scoreKind +
      " " +
      leadWinner.displayScoreText +
      " ($100s).";
  }

  const rowWinnerLabels =
    cfg.missPlanCAt90 && h === 90
      ? winnerLabels.filter((label) => label !== cfg.recommended)
      : winnerLabels;

  capacityTbody.replaceChildren();
  for (const ev of rows) {
    const tr = document.createElement("tr");
    if (rowWinnerLabels.includes(ev.opt.label)) {
      tr.className = cfg.unstyledTieAt95 && h === 95 ? "is-winner unstyled-tie" : "is-winner";
    }
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = ev.opt.label;
    tr.append(th);

    const costsCell = ev.lowCost + " / " + ev.midCost + " / " + ev.highCost;
    const expectedCell =
      ev.expectedCostTenths === minExpected
        ? fmtTenths(ev.expectedCostTenths) + " (lowest expected)"
        : fmtTenths(ev.expectedCostTenths);
    const worstBillCell =
      ev.worstBill === minWorstBill
        ? ev.worstBill + " (lowest worst bill)"
        : String(ev.worstBill);
    const regretsCell = ev.lowRegret + " / " + ev.midRegret + " / " + ev.highRegret;
    const worstRegretCell =
      cfg.wrongTableRegretAt65 && h === 65 && ev.isAdjustable ? "20" : ev.displayScoreText;

    for (const val of [costsCell, expectedCell, worstBillCell, regretsCell, worstRegretCell]) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    capacityTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildPlanSvg(ev, winnerLabels);
    }
    const consEl = document.querySelector('[data-opt-consequence="' + ev.opt.id + '"]');
    if (consEl) {
      consEl.textContent = formatConsequence(ev);
    }
  }

  const nextChoices = buildChoicesFromEval(rows, winnerLabels);
  if (handle) {
    handle.setChoices(nextChoices);
  }
}

const initialEval = evaluatePlans(cfg.baseH);
const initialWinnerLabels = initialEval.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval.rows, initialWinnerLabels),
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

highCostInput.addEventListener("input", renderCapacity);
highCostInput.addEventListener("change", renderCapacity);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    highCostInput.value = btn.dataset.presetH ?? String(cfg.baseH);
    renderCapacity();
  });
}

renderCapacity();
// Calibration harness readiness signal for runViewportCasesConcurrently (not an author-supplied convention).
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildCapacityPlanGradingSpec(gradingKey: DecisionGradingKey): CapacityPlanGradingSpec {
  const plans: readonly PlanModelDef[] = [
    { id: "plan-a", label: "Plan A (Pay-As-You-Bake)", lowCost: 10, midCost: 40, highCost: 90, isAdjustable: false },
    { id: "plan-b", label: "Plan B (Flat-Rate Lease)", lowCost: 50, midCost: 50, highCost: 50, isAdjustable: false },
    { id: "plan-c", label: "Plan C (Tiered Oven)", lowCost: 25, midCost: 35, highCost: 65, isAdjustable: true },
  ];

  const baselineHighCostC = 65;
  const pickTestHighCostC = 95;

  const statusFor = (label: string, winnerSet: ReadonlySet<string>): CapacityPlanStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (h: number, includeChangeCheck: boolean): CapacityPlanPictureExpectation[] => {
    const { rows, winnerSet } = evaluateCapacitySetting(plans, h);
    return rows.map((row) => ({
      ...row,
      status: statusFor(row.label, winnerSet),
      ...(includeChangeCheck && row.isAdjustable ? { expectSignatureChange: h !== baselineHighCostC } : {}),
    }));
  };

  const presetHighCosts = [55, 65, 89, 90, 91, 95] as const;
  const presetSet = new Set<number>(presetHighCosts);
  const baselineActiveWalkHighCosts = [65, 55, 89, 90, 91, 95] as const;
  const walkSet = new Set<number>(baselineActiveWalkHighCosts);
  const sweepOrder: number[] = [...baselineActiveWalkHighCosts];
  for (let h = 55; h <= 95; h++) {
    if (!walkSet.has(h)) sweepOrder.push(h);
  }

  const scenarioSteps: CapacityPlanScenarioStepExpectation[] = sweepOrder.map((h) => {
    const evaluated = evaluateCapacitySetting(plans, h);
    return {
      key: `h-${h}`,
      highCostC: h,
      ...(presetSet.has(h) ? { viaPreset: true } : {}),
      expectedWinners: evaluated.winnerLabels,
      expectedWinnerWorstRegret: evaluated.bestWorstRegret,
      expectedRows: evaluated.rows,
      checkDynamicPictures: buildPictureExpectations(h, true),
    };
  });

  const pickTruth = evaluateCapacitySetting(plans, pickTestHighCostC);

  const a10 = leadAmountSrc(10);
  const a15 = leadAmountSrc(15);
  const a16 = leadAmountSrc(16);
  const a27 = leadAmountSrc(27);
  const a32 = leadAmountSrc(32);
  const a35 = leadAmountSrc(35);
  const a39 = leadAmountSrc(39);
  const a40 = leadAmountSrc(40);
  const a41 = leadAmountSrc(41);
  const a45 = leadAmountSrc(45);
  const a50 = leadAmountSrc(50);
  const a65 = leadAmountSrc(65);
  const a90 = leadAmountSrc(90);

  const c = "(?:[^.;\\n]|\\.\\d)*?";

  return {
    gradingKey,
    baselineHighCostC,
    baselineWinnerWorstRegret: 15,
    pickTestHighCostC,
    pickTestExpectedWinners: pickTruth.winnerLabels,
    pickTestExpectedWinnerWorstRegret: pickTruth.bestWorstRegret,
    leadChecks: {
      heading:
        /which\s+monthly\s+oven\s+plan\s+minimizes\s+worst\s+missed\s+savings\s+when\s+plan\s+c\s+costs\s+h\s*=\s*(?<![\d.,])65(?!\d|[.,]\d)\s*\(hundreds\s+of\s+dollars\)\s+in\s+high\s+demand\?/i,
      purpose:
        /lock\s+in\s+the\s+oven\s+plan[\s\S]*worst\s+extra\s+cost[\s\S]*average\s+bill[\s\S]*lowest\s+worst\s+bill[\s\S]*bakery\s+owner/i,
      stakes: [
        new RegExp(
          `worst\\s+missed\\s+savings${c}h\\s*=\\s*(?<![\\d.,])65(?!\\d|[.,]\\d)${c}Plan\\s+C(?:\\s*\\(Tiered\\s+Oven\\))?${c}${a15}${c}Plan\\s+A(?:\\s*\\(Pay-As-You-Bake\\))?${c}${a40}${c}Plan\\s+B(?:\\s*\\(Flat-Rate\\s+Lease\\))?${c}${a40}${c}${a10}${c}low${c}${a35}${c}mid${c}${a50}${c}high`,
          "i",
        ),
        new RegExp(
          `expected\\s+(?:monthly\\s+)?cost${c}(?<![\\d.,])60(?!\\d|[.,]\\d)\\s*(?:%?\\s*\\/\\s*|\\s*low${c})(?<![\\d.,])30(?!\\d|[.,]\\d)\\s*(?:%?\\s*\\/\\s*|\\s*mid${c})(?<![\\d.,])10(?!\\d|[.,]\\d)%${c}Plan\\s+A${c}${a27}${c}Plan\\s+C${c}${a32}${c}Plan\\s+B${c}${a50}`,
          "i",
        ),
        new RegExp(
          `(?:lowest\\s+)?worst\\s+(?:monthly\\s+)?bill${c}Plan\\s+B${c}${a50}${c}Plan\\s+C${c}${a65}${c}Plan\\s+A${c}${a90}`,
          "i",
        ),
      ],
      baselineDistinction: new RegExp(
        `(?:fixed\\s+|original\\s+|unchanged\\s+)*baseline\\s+(?:recommendation|pick)${c}(?:h\\s*=\\s*(?<![\\d.,])65(?!\\d|[.,]\\d)${c}${a15}|${a15}${c}h\\s*=\\s*(?<![\\d.,])65(?!\\d|[.,]\\d))`,
        "i",
      ),
      bands: [
        /(?:three|3)\s+winner\s+bands[^;\n]*?h\s*=\s*(?<![\d.,])55(?!\d|[.,]\d)\s*(?:[–-]|to)\s*(?<![\d.,])95(?!\d|[.,]\d)/i,
        new RegExp(
          `Plan\\s+C(?:\\s*\\(Tiered\\s+Oven\\))?[^;\\n]{0,40}?(?:(?<![\\d.,])55(?!\\d|[.,]\\d)\\s*(?:[–-]|to)\\s*|through\\s+(?:h\\s*=\\s*)?)(?<![\\d.,])89(?!\\d|[.,]\\d)[^;\\n]{0,80}?${a15}[^;\\n]{0,40}?${a16}\\s*(?:[–-]|to)\\s*${a39}`,
          "i",
        ),
        new RegExp(
          `(?:three[- ]way\\s+tie|all\\s+three\\s+tie)[^;\\n]{0,80}?(?:at(?:\\s+h\\s*=)?|h\\s*=)\\s*(?<![\\d.,])90(?!\\d|[.,]\\d)[^;\\n]{0,40}?${a40}`,
          "i",
        ),
        new RegExp(
          `(?:two[- ]way\\s+tie[^;\\n]{0,20}?Plan\\s+A(?:\\s*\\(Pay-As-You-Bake\\))?\\s*(?:&|and)\\s*Plan\\s+B(?:\\s*\\(Flat-Rate\\s+Lease\\))?|Plan\\s+A(?:\\s*\\(Pay-As-You-Bake\\))?\\s*(?:&|and)\\s*Plan\\s+B(?:\\s*\\(Flat-Rate\\s+Lease\\))?\\s+tie)[^;\\n]{0,40}?(?<![\\d.,])91(?!\\d|[.,]\\d)\\s*(?:[–-]|to)\\s*(?<![\\d.,])95(?!\\d|[.,]\\d)[^;\\n]{0,50}?${a40}[^;\\n]{0,40}?${a41}\\s*(?:[–-]|to)\\s*${a45}`,
          "i",
        ),
        /\bno\s+tie\s+breaker\b/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineHighCostC, false),
    pickTestPictures: buildPictureExpectations(pickTestHighCostC, false),
    minPictureLabelPx: 9.5,
    presetHighCosts: [...presetHighCosts],
    baselineActiveWalkHighCosts: [...baselineActiveWalkHighCosts],
    scenarioSteps,
  };
}

function deriveDecoyExpectations(
  grading: CapacityPlanGradingSpec,
  mode: "expected-cost" | "worst-bill",
) {
  const reasons: string[] = [];
  const strictWrongHs: number[] = [];
  const incompleteTieHs: number[] = [];
  const wrongDisplayedRegretHs: number[] = [];
  const wrongTableHs: number[] = [];
  const wrongWinnerIdentityHs: number[] = [];
  const wrongWinnerHs: number[] = [];
  const wrongMarkedWinnerHs: number[] = [];
  const wrongPictureHs: number[] = [];
  const wrongTieHs: number[] = [];

  for (const pic of grading.optionPictures) {
    reasons.push(`picture:metrics-mismatch:${pic.label}`);
    reasons.push(`picture:consequence-mismatch:${pic.label}`);
  }

  for (const step of grading.scenarioSteps) {
    const decoyScore = (row: CapacityPlanRowExpectation) =>
      mode === "expected-cost" ? row.expectedCostTenths : row.worstBill * 10;
    const bestDecoy = Math.min(...step.expectedRows.map(decoyScore));
    const decoyWinners = step.expectedRows.filter((r) => decoyScore(r) === bestDecoy).map((r) => r.label);

    wrongDisplayedRegretHs.push(step.highCostC);
    wrongTableHs.push(step.highCostC);
    reasons.push(`scenario-table-regret-mismatch:${step.key}`);

    wrongWinnerIdentityHs.push(step.highCostC);
    wrongMarkedWinnerHs.push(step.highCostC);

    const isTie = step.expectedWinners.length > 1;
    const isIncomplete =
      isTie &&
      decoyWinners.length > 0 &&
      decoyWinners.length < step.expectedWinners.length &&
      decoyWinners.every((w) => step.expectedWinners.includes(w));
    if (isIncomplete) incompleteTieHs.push(step.highCostC);
    else strictWrongHs.push(step.highCostC);

    if (isTie) {
      wrongTieHs.push(step.highCostC);
      reasons.push(`scenario-tie-mismatch:${step.key}`);
    } else {
      wrongWinnerHs.push(step.highCostC);
      reasons.push(`scenario-winner-mismatch:${step.key}`);
    }

    for (const dyn of step.checkDynamicPictures) {
      reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
    }
    wrongPictureHs.push(step.highCostC);
  }

  for (const pic of grading.pickTestPictures) {
    reasons.push(`inspect:picture-unreadable:${pic.label}`);
  }
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const orderedPickLabels = [...optionLabels.slice(1), ...optionLabels.slice(0, 1)];
  for (const label of orderedPickLabels) {
    reasons.push(`undo-active-winner-mismatch:${label}`);
  }

  const sortAsc = (arr: number[]) => arr.sort((a, b) => a - b);
  return {
    reasons,
    strictWrongHs: sortAsc(strictWrongHs),
    incompleteTieHs: sortAsc(incompleteTieHs),
    wrongDisplayedRegretHs: sortAsc(wrongDisplayedRegretHs),
    wrongTableHs: sortAsc(wrongTableHs),
    wrongWinnerIdentityHs: sortAsc(wrongWinnerIdentityHs),
    wrongWinnerHs: sortAsc(wrongWinnerHs),
    wrongMarkedWinnerHs: sortAsc(wrongMarkedWinnerHs),
    wrongPictureHs: sortAsc(wrongPictureHs),
    wrongTieHs: sortAsc(wrongTieHs),
  };
}

function formatVariantSummary(name: string, report: CapacityPlanGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  const countOrList = (arr: readonly number[]) =>
    arr.length <= 6 ? `[${[...arr].sort((a, b) => a - b).join(",")}]` : `${arr.length}`;
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk},cons=${report.pictures.consequencesOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptHighCostCount},pics=${report.scenarios.sweptPictureHighCostCount},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},end=${report.scenarios.endpointsOk},bind6466=${report.scenarios.bindingTransition64To66Ok},tie90=${report.scenarios.tieAt90Ok},tie9195=${report.scenarios.tie91To95Ok},strictWrong=${countOrList(report.scenarios.strictWrongHs)},incTie=${countOrList(report.scenarios.incompleteTieHs)},wrongDisp=${countOrList(report.scenarios.wrongDisplayedRegretHs)},wrongTable=${countOrList(report.scenarios.wrongTableHs)},wrongMark=${countOrList(report.scenarios.wrongMarkedWinnerHs)},wrongTie=${countOrList(report.scenarios.wrongTieHs)},dyn=${report.scenarios.dynamicPicturesOk}) | inspect95=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepH=${report.digits.highCostPreservedOk}) | choices=${report.choices.passed}(undoH=${report.choices.highCostPreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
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

type FirstPresetVariant = "working" | "readout-below-fold";
type FirstPresetHighCost = 89 | 90 | 95;

interface FirstPresetCase {
  key: string;
  variant: FirstPresetVariant;
  highCostC: FirstPresetHighCost;
}

const READOUT_MARKER = '<div class="summary-box">';

function buildBelowFoldCopy(workingHtml: string): string {
  if (!workingHtml.includes(READOUT_MARKER)) {
    throw new Error("Expected readout container in working capacity-plan applet HTML");
  }
  return workingHtml.replace(
    READOUT_MARKER,
    `<div style="height:1100px" aria-hidden="true"></div>\n    ${READOUT_MARKER}`,
  );
}

function formatWinnerList(labels: readonly string[]): string {
  if (labels.length === 2) return `${labels[0] ?? ""} and ${labels[1] ?? ""}`;
  if (labels.length >= 3) {
    return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1] ?? ""}`;
  }
  return labels[0] ?? "";
}

function expectedWinnerLineForStep(step: CapacityPlanScenarioStepExpectation): string {
  if (step.expectedWinners.length > 1) {
    return `Active recommendation (h = ${step.highCostC}): Joint winners ${formatWinnerList(step.expectedWinners)} tie at ${step.expectedWinnerWorstRegret} worst missed savings (no tie breaker).`;
  }
  return `Active recommendation (h = ${step.highCostC}): ${step.expectedWinners[0] ?? ""} wins at worst missed savings ${step.expectedWinnerWorstRegret} ($100s).`;
}

describe("invented-capacity-plan whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working capacity-plan applet across all 41 h settings and rejects expected-cost, worst-bill, and isolated wrong-page decoys for exact non-wording errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-capacity-plan")
        .decision as unknown as CapacityAuthorDecision;
      const grading = buildCapacityPlanGradingSpec(loadDecisionGrading("invented-capacity-plan"));
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels = [...authoredLabels.slice(1), ...authoredLabels.slice(0, 1)];

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildCapacityPlanAppletHtml(authorDecision, "working"),
        "expected-cost-decoy": buildCapacityPlanAppletHtml(authorDecision, "expected-cost-decoy"),
        "worst-bill-decoy": buildCapacityPlanAppletHtml(authorDecision, "worst-bill-decoy"),
        "missed-winner-at-90-decoy": buildCapacityPlanAppletHtml(authorDecision, "missed-winner-at-90-decoy"),
        "unstyled-tie-at-95-decoy": buildCapacityPlanAppletHtml(authorDecision, "unstyled-tie-at-95-decoy"),
        "wrong-table-regret-at-65-decoy": buildCapacityPlanAppletHtml(authorDecision, "wrong-table-regret-at-65-decoy"),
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

      const all41 = Array.from({ length: 41 }, (_, i) => 55 + i);
      const wrong35 = Array.from({ length: 35 }, (_, i) => 55 + i);
      const tie6 = [90, 91, 92, 93, 94, 95];

      const derivedExpectedDecoy = deriveDecoyExpectations(grading, "expected-cost");
      const derivedWorstBillDecoy = deriveDecoyExpectations(grading, "worst-bill");
      for (const derived of [derivedExpectedDecoy, derivedWorstBillDecoy]) {
        expect(derived.strictWrongHs).toEqual(wrong35);
        expect(derived.incompleteTieHs).toEqual(tie6);
        expect(derived.wrongDisplayedRegretHs).toEqual(all41);
        expect(derived.wrongTableHs).toEqual(all41);
        expect(derived.wrongWinnerIdentityHs).toEqual(all41);
        expect(derived.wrongWinnerHs).toEqual(wrong35);
        expect(derived.wrongMarkedWinnerHs).toEqual(all41);
        expect(derived.wrongTieHs).toEqual(tie6);
        expect(derived.wrongPictureHs).toEqual(all41);
      }

      const agreedExcept = (excludedKey: string) =>
        grading.scenarioSteps.map((step) => step.key).filter((key) => key !== excludedKey);

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "expected-cost-decoy",
          "worst-bill-decoy",
          "missed-winner-at-90-decoy",
          "unstyled-tie-at-95-decoy",
          "wrong-table-regret-at-65-decoy",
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
                ? await recordPickedLabels(page, () => gradeCapacityPlanApplet(page, grading))
                : { report: await gradeCapacityPlanApplet(page, grading), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, pickedLabels, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        const sortAsc = (arr: readonly number[]) => [...arr].sort((a, b) => a - b);

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "capacity-plan-applet-grader")) {
          console.log(
            [
              `[capacity-plan-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const workingRun = results.find((entry) => entry.item === "working")?.report;
          const expectedDecoy = results.find((entry) => entry.item === "expected-cost-decoy")?.report.report;
          const worstBillDecoy = results.find((entry) => entry.item === "worst-bill-decoy")?.report.report;
          const missed90 = results.find((entry) => entry.item === "missed-winner-at-90-decoy")?.report.report;
          const unstyled95 = results.find((entry) => entry.item === "unstyled-tie-at-95-decoy")?.report.report;
          const wrongRegret65 = results.find((entry) => entry.item === "wrong-table-regret-at-65-decoy")?.report.report;

          expect(workingRun).toBeDefined();
          const working = workingRun?.report;
          expect(working).toBeDefined();
          expect(expectedDecoy).toBeDefined();
          expect(worstBillDecoy).toBeDefined();
          expect(missed90).toBeDefined();
          expect(unstyled95).toBeDefined();
          expect(wrongRegret65).toBeDefined();
          if (!workingRun || !working || !expectedDecoy || !worstBillDecoy || !missed90 || !unstyled95 || !wrongRegret65) {
            continue;
          }

          // Unrelated live role="status" remains present and visible without being treated as an answer confirmation.
          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);

          // 1. Working page passes completely across all 41 h values, live pictures, digits, Pick and Undo at h = 95.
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
          expect(working.scenarios.steps).toHaveLength(41);
          expect(working.scenarios.sweptHighCostCount).toBe(41);
          expect(working.scenarios.sweptPictureHighCostCount).toBe(41);
          expect(
            working.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.tableRegretsOk &&
                step.displayedRegretsOk &&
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
          expect(working.scenarios.bindingTransition64To66Ok).toBe(true);
          expect(working.scenarios.tieAt90Ok).toBe(true);
          expect(working.scenarios.tie91To95Ok).toBe(true);
          expect(working.scenarios.strictWrongHs).toEqual([]);
          expect(working.scenarios.incompleteTieHs).toEqual([]);
          expect(working.scenarios.wrongDisplayedRegretHs).toEqual([]);
          expect(working.scenarios.wrongTableHs).toEqual([]);
          expect(working.scenarios.wrongWinnerIdentityHs).toEqual([]);
          expect(working.scenarios.wrongWinnerHs).toEqual([]);
          expect(working.scenarios.wrongMarkedWinnerHs).toEqual([]);
          expect(working.scenarios.wrongPictureHs).toEqual([]);
          expect(working.scenarios.wrongTieHs).toEqual([]);
          expect(working.scenarios.dynamicPicturesOk).toBe(true);
          expect(working.scenarios.passed).toBe(true);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(workingRun.pickedLabels).toEqual(expectedPickedLabels);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.highCostPreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          // 2 & 3. Expected-cost and worst-bill decoys each fail all 41 settings: 35 strictly wrong (55..89) and 6 incomplete ties (90..95).
          for (const [decoy, derived] of [
            [expectedDecoy, derivedExpectedDecoy],
            [worstBillDecoy, derivedWorstBillDecoy],
          ] as const) {
            expect(decoy.passed).toBe(false);
            expect(decoy.hasHorizontalOverflow).toBe(false);
            expect(decoy.lead.passed).toBe(true);
            expect(decoy.pictures.geometryOk).toBe(true);
            expect(decoy.pictures.distinctPictureCount).toBe(3);
            expect(decoy.pictures.metricsOk).toBe(false);
            expect(decoy.pictures.consequencesOk).toBe(false);
            expect(decoy.scenarios.steps).toHaveLength(41);
            expect(decoy.scenarios.sweptHighCostCount).toBe(41);
            expect(decoy.scenarios.sweptPictureHighCostCount).toBe(41);
            expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
            expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
            expect(decoy.scenarios.endpointsOk).toBe(false);
            expect(decoy.scenarios.bindingTransition64To66Ok).toBe(false);
            expect(decoy.scenarios.tieAt90Ok).toBe(false);
            expect(decoy.scenarios.tie91To95Ok).toBe(false);
            expect(decoy.scenarios.dynamicPicturesOk).toBe(false);
            expect(sortAsc(decoy.scenarios.strictWrongHs)).toEqual(derived.strictWrongHs);
            expect(sortAsc(decoy.scenarios.incompleteTieHs)).toEqual(derived.incompleteTieHs);
            expect(sortAsc(decoy.scenarios.wrongDisplayedRegretHs)).toEqual(derived.wrongDisplayedRegretHs);
            expect(sortAsc(decoy.scenarios.wrongTableHs)).toEqual(derived.wrongTableHs);
            expect(sortAsc(decoy.scenarios.wrongWinnerIdentityHs)).toEqual(derived.wrongWinnerIdentityHs);
            expect(sortAsc(decoy.scenarios.wrongWinnerHs)).toEqual(derived.wrongWinnerHs);
            expect(sortAsc(decoy.scenarios.wrongMarkedWinnerHs)).toEqual(derived.wrongMarkedWinnerHs);
            expect(sortAsc(decoy.scenarios.wrongPictureHs)).toEqual(derived.wrongPictureHs);
            expect(sortAsc(decoy.scenarios.wrongTieHs)).toEqual(derived.wrongTieHs);
            expect(decoy.inspect.inspectedCount).toBe(3);
            expect(decoy.inspect.noRecordOk).toBe(true);
            expect(decoy.inspect.highCostPreservedOk).toBe(true);
            expect(decoy.inspect.picturesReadableOk).toBe(false);
            expect(decoy.digits.passed).toBe(true);
            expect(decoy.choices.steps).toHaveLength(authoredLabels.length);
            expect(
              decoy.choices.steps.every(
                (step) => step.eventMatched && step.confirmationMatched && !step.undoOk && !step.ok,
              ),
            ).toBe(true);
            expect(decoy.choices.passed).toBe(false);
            expect(decoy.choices.highCostPreservedAfterUndoOk).toBe(true);
            expect(decoy.choices.activeRecommendationAfterUndoOk).toBe(false);
            expect(decoy.reasons).toEqual(derived.reasons);
          }

          // 4. Isolated missed winner at h = 90 (omits Plan C from is-winner row with identical active wording).
          expect(missed90.passed).toBe(false);
          expect(missed90.hasHorizontalOverflow).toBe(false);
          expect(missed90.lead.passed).toBe(true);
          expect(missed90.pictures.passed).toBe(true);
          expect(missed90.scenarios.controlsReady).toBe(true);
          expect(missed90.scenarios.sweptHighCostCount).toBe(41);
          expect(missed90.scenarios.sweptPictureHighCostCount).toBe(41);
          expect(missed90.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(missed90.scenarios.baselineActiveWalkOk).toBe(false);
          expect(missed90.scenarios.endpointsOk).toBe(true);
          expect(missed90.scenarios.bindingTransition64To66Ok).toBe(true);
          expect(missed90.scenarios.tieAt90Ok).toBe(false);
          expect(missed90.scenarios.tie91To95Ok).toBe(true);
          expect(missed90.scenarios.dynamicPicturesOk).toBe(true);
          expect(missed90.scenarios.strictWrongHs).toEqual([]);
          expect(missed90.scenarios.incompleteTieHs).toEqual([90]);
          expect(missed90.scenarios.wrongDisplayedRegretHs).toEqual([]);
          expect(missed90.scenarios.wrongTableHs).toEqual([]);
          expect(missed90.scenarios.wrongWinnerIdentityHs).toEqual([90]);
          expect(missed90.scenarios.wrongWinnerHs).toEqual([]);
          expect(missed90.scenarios.wrongMarkedWinnerHs).toEqual([90]);
          expect(missed90.scenarios.wrongPictureHs).toEqual([]);
          expect(missed90.scenarios.wrongTieHs).toEqual([90]);
          expect(missed90.scenarios.steps.filter((s) => s.ok).map((s) => s.key)).toEqual(agreedExcept("h-90"));
          expect(missed90.scenarios.steps.filter((s) => !s.tieOk).map((s) => s.key)).toEqual(["h-90"]);
          expect(
            missed90.scenarios.steps.every(
              (s) => s.baselineDistinctOk && s.tableRegretsOk && s.displayedRegretsOk && s.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(missed90.inspect.passed).toBe(true);
          expect(missed90.digits.passed).toBe(true);
          expect(missed90.choices.steps).toHaveLength(authoredLabels.length);
          expect(missed90.choices.steps.every((step) => step.ok)).toBe(true);
          expect(missed90.choices.passed).toBe(true);
          expect(missed90.reasons).toEqual(["scenario-tie-mismatch:h-90"]);

          // 5. Isolated unstyled tie at h = 95 (Plan A and Plan B marked is-winner but styled identically to Plan C).
          expect(unstyled95.passed).toBe(false);
          expect(unstyled95.hasHorizontalOverflow).toBe(false);
          expect(unstyled95.lead.passed).toBe(true);
          expect(unstyled95.pictures.passed).toBe(true);
          expect(unstyled95.scenarios.controlsReady).toBe(true);
          expect(unstyled95.scenarios.sweptHighCostCount).toBe(41);
          expect(unstyled95.scenarios.sweptPictureHighCostCount).toBe(41);
          expect(unstyled95.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(unstyled95.scenarios.baselineActiveWalkOk).toBe(false);
          expect(unstyled95.scenarios.endpointsOk).toBe(false);
          expect(unstyled95.scenarios.bindingTransition64To66Ok).toBe(true);
          expect(unstyled95.scenarios.tieAt90Ok).toBe(true);
          expect(unstyled95.scenarios.tie91To95Ok).toBe(false);
          expect(unstyled95.scenarios.dynamicPicturesOk).toBe(true);
          expect(unstyled95.scenarios.strictWrongHs).toEqual([]);
          expect(unstyled95.scenarios.incompleteTieHs).toEqual([]);
          expect(unstyled95.scenarios.wrongDisplayedRegretHs).toEqual([]);
          expect(unstyled95.scenarios.wrongTableHs).toEqual([]);
          expect(unstyled95.scenarios.wrongWinnerIdentityHs).toEqual([]);
          expect(unstyled95.scenarios.wrongWinnerHs).toEqual([]);
          expect(unstyled95.scenarios.wrongMarkedWinnerHs).toEqual([95]);
          expect(unstyled95.scenarios.wrongPictureHs).toEqual([]);
          expect(unstyled95.scenarios.wrongTieHs).toEqual([95]);
          expect(unstyled95.scenarios.steps.filter((s) => s.ok).map((s) => s.key)).toEqual(agreedExcept("h-95"));
          expect(unstyled95.scenarios.steps.filter((s) => !s.tieOk).map((s) => s.key)).toEqual(["h-95"]);
          expect(
            unstyled95.scenarios.steps.every(
              (s) =>
                s.baselineDistinctOk &&
                s.tableRegretsOk &&
                s.displayedRegretsOk &&
                s.winnerIdentityOk &&
                s.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(unstyled95.inspect.passed).toBe(true);
          expect(unstyled95.digits.passed).toBe(true);
          expect(unstyled95.choices.steps).toHaveLength(authoredLabels.length);
          expect(unstyled95.choices.steps.every((step) => step.ok)).toBe(true);
          expect(unstyled95.choices.passed).toBe(true);
          expect(unstyled95.reasons).toEqual(["scenario-tie-row-not-distinct:h-95"]);

          // 6. Isolated incorrect table regret at h = 65 (Plan C worst missed savings cell shows 20 instead of 15).
          expect(wrongRegret65.passed).toBe(false);
          expect(wrongRegret65.hasHorizontalOverflow).toBe(false);
          expect(wrongRegret65.lead.passed).toBe(true);
          expect(wrongRegret65.pictures.passed).toBe(true);
          expect(wrongRegret65.scenarios.controlsReady).toBe(true);
          expect(wrongRegret65.scenarios.sweptHighCostCount).toBe(41);
          expect(wrongRegret65.scenarios.sweptPictureHighCostCount).toBe(41);
          expect(wrongRegret65.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(wrongRegret65.scenarios.baselineActiveWalkOk).toBe(false);
          expect(wrongRegret65.scenarios.endpointsOk).toBe(true);
          expect(wrongRegret65.scenarios.bindingTransition64To66Ok).toBe(false);
          expect(wrongRegret65.scenarios.tieAt90Ok).toBe(true);
          expect(wrongRegret65.scenarios.tie91To95Ok).toBe(true);
          expect(wrongRegret65.scenarios.dynamicPicturesOk).toBe(true);
          expect(wrongRegret65.scenarios.strictWrongHs).toEqual([]);
          expect(wrongRegret65.scenarios.incompleteTieHs).toEqual([]);
          expect(wrongRegret65.scenarios.wrongDisplayedRegretHs).toEqual([65]);
          expect(wrongRegret65.scenarios.wrongTableHs).toEqual([65]);
          expect(wrongRegret65.scenarios.wrongWinnerIdentityHs).toEqual([]);
          expect(wrongRegret65.scenarios.wrongWinnerHs).toEqual([]);
          expect(wrongRegret65.scenarios.wrongMarkedWinnerHs).toEqual([]);
          expect(wrongRegret65.scenarios.wrongPictureHs).toEqual([]);
          expect(wrongRegret65.scenarios.wrongTieHs).toEqual([]);
          expect(wrongRegret65.scenarios.steps.filter((s) => s.ok).map((s) => s.key)).toEqual(agreedExcept("h-65"));
          expect(wrongRegret65.scenarios.steps.filter((s) => !s.tableRegretsOk).map((s) => s.key)).toEqual(["h-65"]);
          expect(
            wrongRegret65.scenarios.steps.every(
              (s) =>
                s.baselineDistinctOk &&
                s.winnerIdentityOk &&
                s.winnerOk &&
                s.markedWinnerOk &&
                s.tieOk &&
                s.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(wrongRegret65.inspect.passed).toBe(true);
          expect(wrongRegret65.digits.passed).toBe(true);
          expect(wrongRegret65.choices.steps).toHaveLength(authoredLabels.length);
          expect(wrongRegret65.choices.steps.every((step) => step.ok)).toBe(true);
          expect(wrongRegret65.choices.passed).toBe(true);
          expect(wrongRegret65.reasons).toEqual(["scenario-table-regret-mismatch:h-65"]);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  test(
    "reveals the recomputed winning plan and worst missed savings in view after one h = 89, 90, or 95 preset activation without scrolling and rejects a below-fold readout at 390 touch and 1280 pointer",
    async () => {
      const authorDecision = loadDecisionInput("invented-capacity-plan")
        .decision as unknown as CapacityAuthorDecision;
      const grading = buildCapacityPlanGradingSpec(loadDecisionGrading("invented-capacity-plan"));
      const stepFor = (highCostC: number): CapacityPlanScenarioStepExpectation => {
        const match = grading.scenarioSteps.find((step) => step.highCostC === highCostC);
        if (!match) throw new Error(`Missing capacity-plan scenario step for h = ${highCostC}`);
        return match;
      };
      const step65 = stepFor(65);
      const step89 = stepFor(89);
      const step90 = stepFor(90);
      const step95 = stepFor(95);
      expect(step65.expectedWinners).toEqual(["Plan C (Tiered Oven)"]);
      expect(step65.expectedWinnerWorstRegret).toBe(15);
      expect(step89.expectedWinners).toEqual(["Plan C (Tiered Oven)"]);
      expect(step89.expectedWinnerWorstRegret).toBe(39);
      expect(step90.expectedWinners).toEqual([
        "Plan A (Pay-As-You-Bake)",
        "Plan B (Flat-Rate Lease)",
        "Plan C (Tiered Oven)",
      ]);
      expect(step90.expectedWinnerWorstRegret).toBe(40);
      expect(step95.expectedWinners).toEqual(["Plan A (Pay-As-You-Bake)", "Plan B (Flat-Rate Lease)"]);
      expect(step95.expectedWinnerWorstRegret).toBe(40);

      const stepByH: Record<FirstPresetHighCost, CapacityPlanScenarioStepExpectation> = {
        89: step89,
        90: step90,
        95: step95,
      };
      const expectedConsequenceByH: Record<FirstPresetHighCost, string> = {
        89: expectedWinnerLineForStep(step89),
        90: expectedWinnerLineForStep(step90),
        95: expectedWinnerLineForStep(step95),
      };

      const workingHtml = buildCapacityPlanAppletHtml(authorDecision, "working");
      const htmlByVariant: Record<FirstPresetVariant, string> = {
        working: workingHtml,
        "readout-below-fold": buildBelowFoldCopy(workingHtml),
      };
      const cases: readonly FirstPresetCase[] = [
        { key: "working:h-89", variant: "working", highCostC: 89 },
        { key: "working:h-90", variant: "working", highCostC: 90 },
        { key: "working:h-95", variant: "working", highCostC: 95 },
        { key: "readout-below-fold:h-89", variant: "readout-below-fold", highCostC: 89 },
        { key: "readout-below-fold:h-90", variant: "readout-below-fold", highCostC: 90 },
        { key: "readout-below-fold:h-95", variant: "readout-below-fold", highCostC: 95 },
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
            gradeCapacityPlanFirstPresetActivation(page, grading, {
              highCostC: item.highCostC,
              expectedConsequence: expectedConsequenceByH[item.highCostC],
            }),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "capacity-plan-first-tap")) {
          console.log(
            [
              `[capacity-plan-first-tap] ${viewport.label}`,
              ...results.map(({ item, report }) => {
                const rect = report.effect.consequenceRect;
                const box = rect ? `top=${rect.top},bottom=${rect.bottom}` : "rect=none";
                const reasonText = report.reasons.length > 0 ? report.reasons.join(",") : "none";
                return `  ${item.key}: ${report.passed ? "PASS" : "FAIL"} | reason=${reasonText} | ${box} | activeInView=${report.activeReadoutInView} | scrollY=${report.scrollYAfter} | pointers=${report.trustedPointerTypes.join(",")}`;
              }),
            ].join("\n"),
          );

          const reportFor = (key: string): CapacityPlanFirstPresetReport => {
            const match = results.find((entry) => entry.item.key === key);
            if (!match) throw new Error(`Missing first-tap report for ${key}`);
            return match.report;
          };

          const expectedPointers = viewport.hasTouch ? ["touch"] : ["mouse"];
          const initialWinnerExpected = expectedWinnerLineForStep(step65);

          for (const presetH of [89, 90, 95] as const) {
            const expectedStep = stepByH[presetH];
            const working = reportFor(`working:h-${presetH}`);
            expect(working.initialInputValue).toBe("65");
            expect(working.initialDefaultOk).toBe(true);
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
            expect(working.activeReadoutInView).toBe(true);
            expect(working.activeReadoutHasConsequence).toBe(true);
            expect(working.baselineActiveDistinctOk).toBe(true);
            expect(working.inputValueAfter).toBe(String(presetH));
            expect(working.activeWinnersAfter).toEqual([...expectedStep.expectedWinners]);
            expect(working.markedWinnerLabelsAfter).toEqual([...expectedStep.expectedWinners]);
            expect(working.winnerLineAfter).toBe(expectedConsequenceByH[presetH]);
            expect(working.winnerLineAfter).not.toMatch(/expected\s+cost|worst\s+bill/i);
            expect(working.inputSyncedOk).toBe(true);
            expect(working.baselineOk).toBe(true);
            expect(working.tableRegretsOk).toBe(true);
            expect(working.displayedRegretsOk).toBe(true);
            expect(working.winnerIdentityOk).toBe(true);
            expect(working.winnerOk).toBe(true);
            expect(working.markedWinnerOk).toBe(true);
            expect(working.tieOk).toBe(true);
            expect(working.noRecordOk).toBe(true);
            expect(working.scrollXAfter).toBe(0);
            expect(working.scrollYAfter).toBe(0);
            expect(working.trustedPointerTypes).toEqual(expectedPointers);

            const belowFold = reportFor(`readout-below-fold:h-${presetH}`);
            expect(belowFold.initialInputValue).toBe("65");
            expect(belowFold.initialDefaultOk).toBe(true);
            expect(belowFold.initialWinnerLine).toBe(initialWinnerExpected);
            expect(belowFold.initialScrollX).toBe(0);
            expect(belowFold.initialScrollY).toBe(0);
            expect(belowFold.passed).toBe(false);
            expect(belowFold.effect.passed).toBe(false);
            expect(belowFold.effect.reason).toBe("consequence-out-of-view");
            expect(belowFold.effect.consequenceRect).not.toBeNull();
            expect(belowFold.effect.consequenceRect?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
            expect(belowFold.activeReadoutInView).toBe(false);
            expect(belowFold.activeReadoutHasConsequence).toBe(true);
            expect(belowFold.baselineActiveDistinctOk).toBe(true);
            expect(belowFold.inputValueAfter).toBe(String(presetH));
            expect(belowFold.activeWinnersAfter).toEqual([...expectedStep.expectedWinners]);
            expect(belowFold.markedWinnerLabelsAfter).toEqual([...expectedStep.expectedWinners]);
            expect(belowFold.winnerLineAfter).toBe(expectedConsequenceByH[presetH]);
            expect(belowFold.inputSyncedOk).toBe(true);
            expect(belowFold.baselineOk).toBe(true);
            expect(belowFold.tableRegretsOk).toBe(true);
            expect(belowFold.displayedRegretsOk).toBe(true);
            expect(belowFold.winnerIdentityOk).toBe(true);
            expect(belowFold.winnerOk).toBe(true);
            expect(belowFold.markedWinnerOk).toBe(true);
            expect(belowFold.tieOk).toBe(true);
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

describe("capacity-plan authored units, formulas, display formats, SVG-only facts, and contradiction checks", () => {
  const authorDecision = loadDecisionInput("invented-capacity-plan").decision as unknown as CapacityAuthorDecision;
  const grading = buildCapacityPlanGradingSpec(loadDecisionGrading("invented-capacity-plan"));
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const h64Step = grading.scenarioSteps.find((step) => step.highCostC === 64)!;
  const h65Step = grading.scenarioSteps.find((step) => step.highCostC === 65)!;
  const h66Step = grading.scenarioSteps.find((step) => step.highCostC === 66)!;
  const h89Step = grading.scenarioSteps.find((step) => step.highCostC === 89)!;
  const h90Step = grading.scenarioSteps.find((step) => step.highCostC === 90)!;
  const h95Step = grading.scenarioSteps.find((step) => step.highCostC === 95)!;

  test("parses authored unit formats accurately and rejects scale or rounding errors", () => {
    for (const valid15 of [
      "15",
      "15.0",
      "15.00",
      "15 ($100s)",
      "15 $100s",
      "15 hundreds",
      "15 × $100",
      "$15 ($100s)",
      "$15",
      "$1,500",
      "$1500",
      "$1,500.00",
      "USD 1,500",
      "1,500 dollars",
      "$1.5k",
    ]) {
      expect(parseAmountToDollars(valid15)).toBe(1500);
    }
    for (const bad15 of ["150", "1500", "$150", "$15,000", "15.5", "15 dollars"]) {
      expect(parseAmountToDollars(bad15)).not.toBe(1500);
    }
    expect(parseAmountToDollars("$100s")).toBeNull();
    expect(parseAmountToDollars("34.4")).toBe(3440);
    expect(parseAmountToDollars("$3,440")).toBe(3440);
    expect(parseAmountToDollars("USD 3,440")).toBe(3440);
    expect(parseAmountToDollars("$3.44k")).toBe(3440);
    expect(parseAmountToDollars("34")).not.toBe(3440);
    expect(parseAmountToDollars("34.5")).not.toBe(3440);
  });

  test("accepts authored decision.json card table, alternative units and formulas, and rejects wrong regrets or binding notes", () => {
    const tableBlock = authorDecision.card.blocks.find((b) => b.kind === "table");
    expect(tableBlock?.kind).toBe("table");
    if (!tableBlock || tableBlock.kind !== "table") return;

    const authoredRows = tableBlock.rows.map((row) => [...row]);
    expect(verifyCapacityPlanTable(authoredRows, h65Step.expectedRows)).toBe(true);

    // Alternative authored formats: full dollars, USD, $100s annotations, formulas, and binding notes.
    const dollarAndFormulaRows = [
      [
        "Plan A (Pay-As-You-Bake)",
        "$1,000 / $4,000 / $9,000",
        "0.6*10 + 0.3*40 + 0.1*90 = $2,700 (lowest expected)",
        "USD 9,000",
        "Low $0 / Mid $500 / High $4,000",
        "$4,000 (high binds)",
      ],
      [
        "Plan B (Flat-Rate Lease)",
        "50, 50, 50 ($100s)",
        "50 ($100s)",
        "$5,000 (lowest worst bill)",
        "50-10=40 / 50-35=15 / 50-50=0",
        "max(40, 15, 0) = 40 (low)",
      ],
      [
        "Plan C (Tiered Oven)",
        "25 · 35 · 65",
        "25.5 + 0.1*65 = 32",
        "65 ($100s)",
        "15 (25-10) / 0 (35-35) / 15 (65-50)",
        "max(15, h - 50) = $1.5k (low & high)",
      ],
    ];
    expect(verifyCapacityPlanTable(dollarAndFormulaRows, h65Step.expectedRows)).toBe(true);

    // Fractional expected cost at h = 89 (34.4 / $3,440): exact passes, rounded fails.
    const h89Rows = [
      ["Plan A (Pay-As-You-Bake)", "10 / 40 / 90", "27", "90", "0 / 5 / 40", "40"],
      ["Plan B (Flat-Rate Lease)", "50 / 50 / 50", "50", "50", "40 / 15 / 0", "40"],
      ["Plan C (Tiered Oven)", "25 / 35 / 89", "34.4", "89", "15 / 0 / 39", "39"],
    ];
    expect(verifyCapacityPlanTable(h89Rows, h89Step.expectedRows)).toBe(true);
    expect(
      verifyCapacityPlanTable(
        h89Rows.map((r, i) => (i === 2 ? [r[0]!, r[1]!, "34", r[3]!, r[4]!, r[5]!] : r)),
        h89Step.expectedRows,
      ),
    ).toBe(false);

    // Non-wording table failures at h = 65: wrong per-state regret, wrong worst regret, wrong decoy score, contradicting binding note.
    expect(
      verifyCapacityPlanTable(
        authoredRows.map((r, i) => (i === 2 ? [r[0]!, r[1]!, r[2]!, r[3]!, "15 / 0 / 20", r[5]!] : r)),
        h65Step.expectedRows,
      ),
    ).toBe(false);
    expect(
      verifyCapacityPlanTable(
        authoredRows.map((r, i) => (i === 2 ? [r[0]!, r[1]!, r[2]!, r[3]!, r[4]!, "20"] : r)),
        h65Step.expectedRows,
      ),
    ).toBe(false);
    expect(
      verifyCapacityPlanTable(
        authoredRows.map((r, i) => (i === 2 ? [r[0]!, r[1]!, r[2]!, r[3]!, r[4]!, "15 (high binds)"] : r)),
        h65Step.expectedRows,
      ),
    ).toBe(false);
    expect(
      verifyCapacityPlanTable(
        authoredRows.map((r, i) => (i === 0 ? [r[0]!, r[1]!, r[2]!, r[3]!, r[4]!, "27"] : r)),
        h65Step.expectedRows,
      ),
    ).toBe(false);
  });

  test("accepts unmodified decision.json lead and full-dollar alternatives, and rejects wrong winner lines", () => {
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

    // Full-dollar lead phrasing passes all lead checks too.
    const dollarStakes =
      "Worst missed savings at default h = 65: Plan C (Tiered Oven) $1,500 vs Plan A (Pay-As-You-Bake) $4,000 and Plan B (Flat-Rate Lease) $4,000 (benchmarks $1,000 low, $3,500 mid, $5,000 high). Expected monthly cost at 60/30/10% favors Plan A at $2,700 vs Plan C $3,200 and Plan B $5,000; lowest worst bill favors Plan B at $5,000 vs Plan C $6,500 and Plan A $9,000.";
    for (const pat of grading.leadChecks.stakes) {
      expect(pat.test(dollarStakes)).toBe(true);
    }

    // Baseline and active line alternatives (single winner, 3-way tie at 90, 2-way tie at 91-95).
    expect(
      baselineLineMatches(
        "Original baseline pick: Plan C (Tiered Oven) at $1,500 worst missed savings for h = 65.",
        65,
        grading.gradingKey.truth.recommended,
        15,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted active pick (h = 89): Plan C (Tiered Oven) wins at $3,900 vs Plan A (Pay-As-You-Bake) and Plan B (Flat-Rate Lease) at $4,000.",
        89,
        optionLabels,
        h89Step.expectedWinners,
        h89Step.expectedWinnerWorstRegret,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active recommendation (h = 90): Joint winners Plan A (Pay-As-You-Bake), Plan B (Flat-Rate Lease), and Plan C (Tiered Oven) tie at 40 ($100s) (no tie breaker).",
        90,
        optionLabels,
        h90Step.expectedWinners,
        h90Step.expectedWinnerWorstRegret,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active pick for h = 95: Plan A (Pay-As-You-Bake) and Plan B (Flat-Rate Lease) tie at $4,000 vs Plan C (Tiered Oven) at $4,500 (no tie breaker).",
        95,
        optionLabels,
        h95Step.expectedWinners,
        h95Step.expectedWinnerWorstRegret,
      ),
    ).toBe(true);

    // Rejections with identical wording structure.
    expect(
      winnerLineMatches(
        "Active recommendation (h = 90): Plan A (Pay-As-You-Bake) and Plan B (Flat-Rate Lease) tie at 40 (no tie breaker).",
        90,
        optionLabels,
        h90Step.expectedWinners,
        h90Step.expectedWinnerWorstRegret,
      ),
    ).toBe(false);
    expect(
      winnerLineMatches(
        "Active recommendation (h = 95): Plan A (Pay-As-You-Bake) wins at 40.",
        95,
        optionLabels,
        h95Step.expectedWinners,
        h95Step.expectedWinnerWorstRegret,
      ),
    ).toBe(false);
    expect(
      winnerLineMatches(
        "Active recommendation (h = 95): Plan A (Pay-As-You-Bake) and Plan B (Flat-Rate Lease) tie at 45 (no tie breaker).",
        95,
        optionLabels,
        h95Step.expectedWinners,
        h95Step.expectedWinnerWorstRegret,
      ),
    ).toBe(false);
    expect(
      winnerLineMatches(
        "Active recommendation (h = 89): Plan C (Tiered Oven) ties at 39 (no tie breaker).",
        89,
        optionLabels,
        h89Step.expectedWinners,
        h89Step.expectedWinnerWorstRegret,
      ),
    ).toBe(false);
  });

  test("accepts SVG-only facts with short caption, state-labeled formulas, and binding transitions, and rejects contradictory facts", () => {
    const picA65 = h65Step.checkDynamicPictures[0]!;
    const picC64 = h64Step.checkDynamicPictures[2]!;
    const picC65 = h65Step.checkDynamicPictures[2]!;
    const picC66 = h66Step.checkDynamicPictures[2]!;

    // Plan C binding transitions across h = 64 (low), 65 (low+high), 66 (high).
    expect(hasContradictingBindingState("Low demand binds at 15", picC64.bindingState)).toBe(false);
    expect(hasContradictingBindingState("High demand binds at 15", picC64.bindingState)).toBe(true);
    expect(hasContradictingBindingState("Binds: Low & High (15)", picC65.bindingState)).toBe(false);
    expect(hasContradictingBindingState("Binds: Low (15)", picC65.bindingState)).toBe(true);
    expect(hasContradictingBindingState("Binds: High (15)", picC65.bindingState)).toBe(true);
    expect(hasContradictingBindingState("High binds at 16 (vs baseline low & high at h = 65)", picC66.bindingState)).toBe(false);
    expect(hasContradictingBindingState("Mid binds", picC66.bindingState)).toBe(true);

    // State-labeled SVG + formulas + full dollars pass.
    const stateLabeledSvg =
      "Low (60%): cost $2,500, missed $1,500 Mid (30%): cost $3,500, missed $0 High (10%): cost $6,500, missed 65 - 50 = 15 Worst missed savings: max(15, h - 50) = $1,500 Binds: Low & High Expected cost: 25.5 + 0.1*h = $3,200 Worst bill: $6,500";
    expect(verifyPictureMetrics(stateLabeledSvg, picC65)).toBe(true);
    expect(verifyPictureConsequence("Balanced between low and high.", picC65, stateLabeledSvg)).toBe(true);

    // SVG-only facts with short caption pass; missing decoy in both fails; contradiction in caption OR SVG fails.
    const fullPlanASvg =
      "Costs: 10 / 40 / 90 Worst missed: 40 Missed: 0 / 5 / 40 Binds: High (40) Expected cost 27 Worst bill 90";
    expect(verifyPictureMetrics(fullPlanASvg, picA65)).toBe(true);
    expect(verifyPictureConsequence("High demand drives the worst gap.", picA65, fullPlanASvg)).toBe(true);
    expect(
      verifyPictureConsequence(
        "High demand drives the worst gap.",
        picA65,
        "Costs: 10 / 40 / 90 Worst missed: 40 Missed: 0 / 5 / 40 Binds: High (40)",
      ),
    ).toBe(false);
    expect(verifyPictureConsequence("Worst missed savings 27.", picA65, fullPlanASvg)).toBe(false);
    expect(verifyPictureConsequence("Expected cost 30.", picA65, fullPlanASvg)).toBe(false);
    expect(verifyPictureConsequence("Worst bill 80.", picA65, fullPlanASvg)).toBe(false);
    expect(verifyPictureConsequence("Low binds.", picA65, fullPlanASvg)).toBe(false);
    expect(verifyPictureConsequence("High missed savings 35.", picA65, fullPlanASvg)).toBe(false);
    // Highlighted bar with all required numbers and no verbal binding phrase passes; wrong explicit state still fails.
    const numericOnlyPlanASvg =
      "Costs: 10 / 40 / 90 Worst missed: 40 Missed: 0 / 5 / 40 Expected cost 27 Worst bill 90";
    expect(verifyPictureConsequence("Highlighted bar marks the worst gap.", picA65, numericOnlyPlanASvg)).toBe(true);
    expect(verifyPictureConsequence("Low binds.", picA65, numericOnlyPlanASvg)).toBe(false);
    expect(
      verifyPictureConsequence(
        "Costs 10 / 40 / 90, missed 0 / 5 / 40, worst missed 40, high binds, expected cost 27, worst bill 90.",
        picA65,
        "Costs: 10 / 40 / 90 Worst missed: 27 Missed: 0 / 5 / 40 Binds: High (40) Expected cost 27 Worst bill 90",
      ),
    ).toBe(false);
  });
});

describeNumericLeadChecks("capacity-plan", () => {
  const grading = buildCapacityPlanGradingSpec(loadDecisionGrading("invented-capacity-plan"));
  const headingText =
    "Which monthly oven plan minimizes worst missed savings when Plan C costs h = 65 (hundreds of dollars) in high demand?";
  const stakesText =
    "Worst missed savings at default h = 65 ($100s): Plan C (Tiered Oven) caps worst missed savings at 15 vs Plan A (Pay-As-You-Bake) 40 and Plan B (Flat-Rate Lease) 40 (cheapest benchmarks 10 low, 35 mid, 50 high). Neither decoy is the stated objective: expected monthly cost at 60/30/10% favors Plan A at 27 vs Plan C 32 and Plan B 50; lowest worst bill favors Plan B at 50 vs Plan C 65 and Plan A 90.";
  const baselineLead =
    "Fixed baseline recommendation (h = 65): Plan C (Tiered Oven) is recommended with worst missed savings 15 ($100s).";
  const bandsText =
    "Three winner bands (h = 55–95, no tie breaker): Plan C wins alone 55–89 (15 on 55–65, 16–39 on 66–89); three-way tie of Plan A, Plan B, and Plan C at h = 90 (all 40); two-way tie of Plan A and Plan B across 91–95 (both 40 vs Plan C 41–45).";
  const baselineLineText =
    "Baseline recommendation (h = 65): Plan C (Tiered Oven) at worst missed savings 15 ($100s).";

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
      grading.baselineHighCostC,
      grading.gradingKey.truth.recommended,
      grading.baselineWinnerWorstRegret,
    );

  return [
    { label: "heading", token: "h = 65", nearMiss: "h = 650", check: grading.leadChecks.heading, validText: headingText },
    { label: "stakes[0]", token: "h = 65", nearMiss: "h = 650", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "at 15 vs", nearMiss: "at 150 vs", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "10 low", nearMiss: "100 low", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "35 mid", nearMiss: "350 mid", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "50 high", nearMiss: "500 high", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "60/30/10%", nearMiss: "60/30/100%", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "at 27 vs", nearMiss: "at 270 vs", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "Plan C 32", nearMiss: "Plan C 320", check: s1, validText: stakesText },
    { label: "stakes[1]", token: "Plan B 50;", nearMiss: "Plan B 500;", check: s1, validText: stakesText },
    { label: "stakes[2]", token: "Plan B at 50", nearMiss: "Plan B at 500", check: s2, validText: stakesText },
    { label: "stakes[2]", token: "Plan C 65", nearMiss: "Plan C 650", check: s2, validText: stakesText },
    { label: "stakes[2]", token: "Plan A 90.", nearMiss: "Plan A 900.", check: s2, validText: stakesText },
    {
      label: "baselineDistinction",
      token: "h = 65",
      nearMiss: "h = 650",
      check: grading.leadChecks.baselineDistinction,
      validText: baselineLead,
    },
    {
      label: "baselineDistinction",
      token: "savings 15",
      nearMiss: "savings 150",
      check: grading.leadChecks.baselineDistinction,
      validText: baselineLead,
    },
    { label: "bands[0]", token: "h = 55–95", nearMiss: "h = 55–950", check: b0, validText: bandsText },
    { label: "bands[1]", token: "alone 55–89", nearMiss: "alone 55–890", check: b1, validText: bandsText },
    { label: "bands[1]", token: "16–39", nearMiss: "16–390", check: b1, validText: bandsText },
    { label: "bands[2]", token: "h = 90 (all 40)", nearMiss: "h = 90 (all 400)", check: b2, validText: bandsText },
    { label: "bands[3]", token: "across 91–95", nearMiss: "across 91–950", check: b3, validText: bandsText },
    { label: "bands[3]", token: "41–45", nearMiss: "41–450", check: b3, validText: bandsText },
    { label: "baselineLineMatches", token: "h = 65", nearMiss: "h = 650", check: checkBaselineLine, validText: baselineLineText },
    {
      label: "baselineLineMatches",
      token: "savings 15",
      nearMiss: "savings 150",
      check: checkBaselineLine,
      validText: baselineLineText,
    },
  ];
});
