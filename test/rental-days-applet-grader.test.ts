import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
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
  gradeRentalDaysApplet,
  verifyPictureMetrics,
  verifyRentalTableCosts,
  winnerLineMatches,
  type RentalDaysGradeReport,
  type RentalDaysGradingSpec,
  type RentalPictureExpectation,
  type RentalPlanPricingModel,
  type RentalScenarioStepExpectation,
  type RentalTableRowExpectation,
} from "./rental-days-applet-grader.ts";

type AppletVariant =
  | "working"
  | "marginal-decoy"
  | "cost-only-decoy"
  | "winner-row-decoy"
  | "tie-row-unstyled-decoy";

interface RentalAuthorOption {
  id: string;
  label: string;
  pricing_model: RentalPlanPricingModel;
  base_fee_usd: number;
  daily_rate_usd: number;
  threshold_days: number | null;
  discounted_all_days_rate_usd: number | null;
  summary: string;
}

interface RentalAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  rental: {
    one_plan_only: boolean;
    exact_days_only: boolean;
    allow_padding: boolean;
    allow_mixing: boolean;
    tie_breaker: string | null;
    base_days: number;
    min_days: number;
    max_days: number;
  };
  options: RentalAuthorOption[];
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

interface GradingPlanDef {
  label: string;
  pricingModel: RentalPlanPricingModel;
  baseFeeUsd: number;
  dailyRateUsd: number;
  thresholdDays: number | null;
  discountedAllDaysRateUsd: number | null;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function buildRentalDaysAppletHtml(decision: RentalAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const daysInput = decision.changeable_inputs.find((c) => c.id === "rental_days");
  if (!optionsBlock || optionsBlock.kind !== "options" || !daysInput || decision.options.length !== 3) {
    throw new Error("invented-rental-days author input is missing required options or rental-days control");
  }

  const baseD = daysInput.base;
  const [minD, maxD] = daysInput.range;

  const evalAuthorPlan = (opt: RentalAuthorOption, days: number) => {
    let totalUsd: number;
    let marginalUsd: number;
    if (opt.pricing_model === "flat_daily") {
      totalUsd = opt.daily_rate_usd * days;
      marginalUsd = totalUsd;
    } else if (opt.pricing_model === "base_plus_daily") {
      totalUsd = opt.base_fee_usd + opt.daily_rate_usd * days;
      marginalUsd = totalUsd;
    } else {
      const threshold = opt.threshold_days!;
      const discountedRate = opt.discounted_all_days_rate_usd!;
      if (days >= threshold) {
        totalUsd = discountedRate * days;
        marginalUsd = opt.daily_rate_usd * (threshold - 1) + discountedRate * (days - (threshold - 1));
      } else {
        totalUsd = opt.daily_rate_usd * days;
        marginalUsd = totalUsd;
      }
    }
    return {
      opt,
      totalUsd,
      marginalUsd,
      marginalOverchargeUsd: marginalUsd - totalUsd,
    };
  };

  const evalAuthorDay = (days: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorPlan(opt, days));
    const ordered = [...evaluated].sort((a, b) => a.totalUsd - b.totalUsd);
    const best = ordered[0];
    if (!best) throw new Error("invented-rental-days author input has no options");
    const winners = evaluated.filter((e) => e.totalUsd === best.totalUsd);
    const marginalOrdered = [...evaluated].sort((a, b) => a.marginalUsd - b.marginalUsd);
    const marginalBest = marginalOrdered[0]!;
    const marginalWinners = evaluated.filter((e) => e.marginalUsd === marginalBest.marginalUsd);
    return { evaluated, ordered, best, winners, marginalBest, marginalWinners };
  };

  const baseEval = evalAuthorDay(baseD);
  const recBase = baseEval.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseEval.best;
  const thresholdOpt = decision.options.find((o) => o.pricing_model === "all_days_threshold");
  if (!recBase || !thresholdOpt || thresholdOpt.threshold_days === null || thresholdOpt.discounted_all_days_rate_usd === null) {
    throw new Error("invented-rental-days author input missing all-days threshold plan");
  }

  const thresholdDays = thresholdOpt.threshold_days;
  const prevDayEval = evalAuthorDay(thresholdDays - 1);
  const recPrev = prevDayEval.evaluated.find((e) => e.opt.id === thresholdOpt.id)!;
  const cliffDeltaUsd = recBase.totalUsd - recPrev.totalUsd;
  const marginalDefaultWinner = baseEval.marginalWinners[0]!;
  const othersAtBase = baseEval.ordered.filter((e) => e.opt.id !== recBase.opt.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  let totalDays = 0;
  let marginalMatches = 0;
  let marginalWrong = 0;
  const bands: Array<{
    start: number;
    end: number;
    key: string;
    winnerLabels: string[];
    minCost: number;
    maxCost: number;
  }> = [];

  for (let d = minD; d <= maxD; d++) {
    totalDays += 1;
    const res = evalAuthorDay(d);
    const winnerLabels = res.winners.map((w) => w.opt.label);
    const key = winnerLabels.join("|");
    const marginalKey = res.marginalWinners.map((w) => w.opt.label).join("|");
    if (marginalKey === key) marginalMatches += 1;
    else marginalWrong += 1;

    const prevBand = bands[bands.length - 1];
    if (prevBand && prevBand.key === key && prevBand.end + 1 === d) {
      prevBand.end = d;
      if (res.best.totalUsd < prevBand.minCost) prevBand.minCost = res.best.totalUsd;
      if (res.best.totalUsd > prevBand.maxCost) prevBand.maxCost = res.best.totalUsd;
    } else {
      bands.push({
        start: d,
        end: d,
        key,
        winnerLabels,
        minCost: res.best.totalUsd,
        maxCost: res.best.totalUsd,
      });
    }
  }

  const shortLabel = (label: string) => label.replace(/\s*\([^)]*\)$/, "");
  const bandClauses = bands.map((band) => {
    const rangeText = band.start === band.end ? `${band.start}` : `${band.start}–${band.end}`;
    const costText = band.minCost === band.maxCost ? `$${band.minCost}` : `$${band.minCost}–$${band.maxCost}`;
    if (band.winnerLabels.length === 1) {
      const noPad = band.end === thresholdDays - 1 ? `, no padding to ${thresholdDays} days` : "";
      return `${shortLabel(band.winnerLabels[0] ?? "")} wins ${rangeText} (${costText}${noPad})`;
    }
    if (band.winnerLabels.length === 2) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} & ${shortLabel(band.winnerLabels[1] ?? "")} tie at ${rangeText} (${costText})`;
    }
    return `all three tie at ${rangeText} (${costText})`;
  });

  const presetButtonsHtml = daysInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-d="${val}">d = ${val}</button>`)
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
    useMarginalDiscount: variant === "marginal-decoy",
    wrongCostPlanAAt11: variant === "cost-only-decoy",
    wrongWinnerRowAt10: variant === "winner-row-decoy",
    baseD,
    minD,
    maxD,
    recommended: optionsBlock.recommended,
    recommendedBaseTotalUsd: recBase.totalUsd,
    recommendedPrevTotalUsd: recPrev.totalUsd,
    recommendedCliffDeltaUsd: cliffDeltaUsd,
    recommendedBaseMarginalUsd: recBase.marginalUsd,
    secondBaseLabel: secondAtBase?.opt.label ?? "",
    secondBaseTotalUsd: secondAtBase?.totalUsd ?? 0,
    thirdBaseLabel: thirdAtBase?.opt.label ?? "",
    thirdBaseTotalUsd: thirdAtBase?.totalUsd ?? 0,
    options: decision.options,
  }).replace(/</g, "\\u003c");

  const cliffAbs = Math.abs(cliffDeltaUsd);
  const winnerRowStyle =
    variant === "tie-row-unstyled-decoy"
      ? ""
      : "  table.rental-table tr.is-winner th, table.rental-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }\n";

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
  table.rental-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.rental-table th, table.rental-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.rental-table tbody th { font-weight: 400; }
  table.rental-table th:nth-child(1), table.rental-table td:nth-child(1) { width: 25%; }
  table.rental-table th:nth-child(2), table.rental-table td:nth-child(2) { width: 21%; }
  table.rental-table th:nth-child(3), table.rental-table td:nth-child(3) { width: 17%; }
  table.rental-table th:nth-child(4), table.rental-table td:nth-child(4) { width: 22%; }
  table.rental-table th:nth-child(5), table.rental-table td:nth-child(5) { width: 15%; }
${winnerRowStyle}  .option-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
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
    <p><strong>Why the day-${thresholdDays - 1}-to-${thresholdDays} all-days cliff matters:</strong> At d = ${baseD}, ${escapeHtml(recBase.opt.label)} applies $${thresholdOpt.discounted_all_days_rate_usd}/day to ALL ${baseD} days, dropping -$${cliffAbs} from $${recPrev.totalUsd} at d = ${thresholdDays - 1} to $${recBase.totalUsd}. Discounting only days from day ${thresholdDays} onwards leaves Plan C at $${recBase.marginalUsd} (${thresholdDays - 1} x $${thresholdOpt.daily_rate_usd} + 1 x $${thresholdOpt.discounted_all_days_rate_usd}, $${recBase.marginalOverchargeUsd} too high on d = ${thresholdDays}–${maxD}) and wrongly picks ${escapeHtml(marginalDefaultWinner.opt.label)} at $${marginalDefaultWinner.marginalUsd}—matching ${marginalMatches} of ${totalDays} days (d = ${minD}–${thresholdDays - 1}) and failing strictly on all ${marginalWrong} days d = ${thresholdDays}–${maxD}.</p>
    <p><strong>Baseline recommendation (at d = ${baseD}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at $${recBase.totalUsd} (${baseD} x $${thresholdOpt.discounted_all_days_rate_usd} all-days tier)${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.opt.label)} at $${secondAtBase.totalUsd} and ${escapeHtml(thirdAtBase.opt.label)} at $${thirdAtBase.totalUsd}` : ""}.</p>
    <p><strong>Four winner bands (d = ${minD}–${maxD}, exact whole days, no padding, no tie breaker):</strong> ${escapeHtml(bandClauses.join("; "))}.</p>
  </header>

  <section class="panel" aria-label="Exact rental length d and plan cost comparison">
    <h2>Exact rental length d and plan cost comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="rental-days-input">${escapeHtml(daysInput.label)}</label>
        <input id="rental-days-input" type="number" min="${minD}" max="${maxD}" step="${daysInput.step}" value="${baseD}" />
      </div>
      <div class="preset-group" aria-label="Rental length presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="active-winner-line" role="status" aria-live="polite"></p>
    </div>
    <table class="rental-table" aria-label="Per-plan pricing rules, marginal decoy totals, all-days breakdowns, and active total costs">
      <thead>
        <tr><th>Option</th><th>Pricing rule</th><th>Marginal decoy</th><th>All-days breakdown</th><th>Total cost</th></tr>
      </thead>
      <tbody id="rental-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-plan cost structure and day-by-day rate pictures">
    <h2>Three plans: cost structure, 14-day rate strip, and all-days vs marginal comparison</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your rental plan choice">
    <h2>Pick one rental plan</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const daysInput = document.getElementById("rental-days-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-d]"));
const baselineLine = document.getElementById("baseline-line");
const winnerLine = document.getElementById("active-winner-line");
const rentalTbody = document.getElementById("rental-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function evalPlan(opt, days) {
  let allDaysUsd;
  let marginalUsd;
  let displayedTotalUsd;
  let ruleText;
  let breakdownText;

  if (opt.pricing_model === "flat_daily") {
    allDaysUsd = opt.daily_rate_usd * days;
    marginalUsd = allDaysUsd;
    displayedTotalUsd = cfg.wrongCostPlanAAt11 && days === 11 ? allDaysUsd + 1 : allDaysUsd;
    ruleText = "$" + opt.daily_rate_usd + "/day";
    breakdownText = days + " x $" + opt.daily_rate_usd;
  } else if (opt.pricing_model === "base_plus_daily") {
    allDaysUsd = opt.base_fee_usd + opt.daily_rate_usd * days;
    marginalUsd = allDaysUsd;
    displayedTotalUsd = allDaysUsd;
    ruleText = "$" + opt.base_fee_usd + " base + $" + opt.daily_rate_usd + "/day";
    breakdownText = "$" + opt.base_fee_usd + " + " + days + " x $" + opt.daily_rate_usd;
  } else {
    const threshold = opt.threshold_days;
    const disc = opt.discounted_all_days_rate_usd;
    ruleText = "$" + opt.daily_rate_usd + "/d (<" + threshold + "); $" + disc + "/d all (>=" + threshold + ")";
    if (days >= threshold) {
      allDaysUsd = disc * days;
      marginalUsd = opt.daily_rate_usd * (threshold - 1) + disc * (days - (threshold - 1));
      if (cfg.useMarginalDiscount) {
        displayedTotalUsd = marginalUsd;
        breakdownText = (threshold - 1) + " x $" + opt.daily_rate_usd + " + " + (days - (threshold - 1)) + " x $" + disc + " (marginal)";
      } else {
        displayedTotalUsd = allDaysUsd;
        breakdownText = days + " x $" + disc + " (all-days tier)";
      }
    } else {
      allDaysUsd = opt.daily_rate_usd * days;
      marginalUsd = allDaysUsd;
      displayedTotalUsd = allDaysUsd;
      breakdownText = days + " x $" + opt.daily_rate_usd;
    }
  }

  return {
    opt,
    days,
    allDaysUsd,
    marginalUsd,
    displayedTotalUsd,
    marginalOverchargeUsd: marginalUsd - allDaysUsd,
    ruleText,
    breakdownText,
  };
}

function rankPlans(evaluated) {
  const ordered = [...evaluated].sort((a, b) => a.displayedTotalUsd - b.displayedTotalUsd);
  const best = ordered[0];
  const winners = evaluated.filter((e) => e.displayedTotalUsd === best.displayedTotalUsd);
  return { ordered, best, winners };
}

function buildPlanSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;
  const pxPerDollar = barMax / 170;
  const d = ev.days;
  const dayUnit = d === 1 ? " day" : " days";

  let headerLeft;
  let barLabelLeft;
  let costBarsHtml = '<rect x="' + barX + '" y="46" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />';
  let costMarkerHtml = "";
  let stripLabelLeft;
  let stripLabelRight;
  let formulaLeft;
  let marginalRight;
  let legendLeft;

  if (ev.opt.pricing_model === "flat_daily") {
    headerLeft = "Flat $" + ev.opt.daily_rate_usd + "/day";
    barLabelLeft = "Daily stack: " + d + " x $" + ev.opt.daily_rate_usd;
    const w = Number((ev.displayedTotalUsd * pxPerDollar).toFixed(1));
    costBarsHtml += '<rect x="' + barX + '" y="46" width="' + w + '" height="14" rx="2" fill="#0284c7" />';
    stripLabelLeft = d + dayUnit + " at $" + ev.opt.daily_rate_usd + "/d";
    stripLabelRight = "No tier cliff";
    formulaLeft = "Formula: " + d + " x $" + ev.opt.daily_rate_usd + " = $" + ev.displayedTotalUsd;
    marginalRight = "Marginal $" + ev.marginalUsd;
    legendLeft = "Line = day 10 · no padding";
  } else if (ev.opt.pricing_model === "base_plus_daily") {
    headerLeft = "$" + ev.opt.base_fee_usd + " base + $" + ev.opt.daily_rate_usd + "/day";
    const dailyCost = ev.opt.daily_rate_usd * d;
    barLabelLeft = "Base $" + ev.opt.base_fee_usd + " + " + d + " x $" + ev.opt.daily_rate_usd + " ($" + dailyCost + ")";
    const baseW = Number((ev.opt.base_fee_usd * pxPerDollar).toFixed(1));
    const dailyW = Number((dailyCost * pxPerDollar).toFixed(1));
    costBarsHtml +=
      '<rect x="' + barX + '" y="46" width="' + baseW + '" height="14" rx="2" fill="#7c3aed" />' +
      '<rect x="' + Number((barX + baseW).toFixed(1)) + '" y="46" width="' + dailyW + '" height="14" rx="2" fill="#0d9488" />';
    stripLabelLeft = d + dayUnit + " at $" + ev.opt.daily_rate_usd + "/d";
    stripLabelRight = "Base $" + ev.opt.base_fee_usd + " fixed";
    formulaLeft = "$" + ev.opt.base_fee_usd + " + " + d + " x $" + ev.opt.daily_rate_usd + " = $" + ev.displayedTotalUsd;
    marginalRight = "Marginal $" + ev.marginalUsd;
    legendLeft = "Line = day 10 · no padding";
  } else {
    const threshold = ev.opt.threshold_days;
    const disc = ev.opt.discounted_all_days_rate_usd;
    headerLeft = "$" + ev.opt.daily_rate_usd + "/d (<" + threshold + ") · $" + disc + "/d (>=" + threshold + ")";
    legendLeft = "Red = marginal · line = d10";
    if (d >= threshold) {
      const markerX = Number((barX + ev.marginalUsd * pxPerDollar).toFixed(1));
      costMarkerHtml =
        '<line x1="' + markerX + '" y1="43" x2="' + markerX + '" y2="63" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" />';
      marginalRight = "Marginal $" + ev.marginalUsd + " (+$" + ev.marginalOverchargeUsd + ")";
      if (cfg.useMarginalDiscount) {
        const firstNine = ev.opt.daily_rate_usd * (threshold - 1);
        const extraDays = d - (threshold - 1);
        const extraCost = disc * extraDays;
        const firstW = Number((firstNine * pxPerDollar).toFixed(1));
        const extraW = Number((extraCost * pxPerDollar).toFixed(1));
        barLabelLeft = "Marginal: " + (threshold - 1) + "x$" + ev.opt.daily_rate_usd + " + " + extraDays + "x$" + disc;
        costBarsHtml +=
          '<rect x="' + barX + '" y="46" width="' + firstW + '" height="14" rx="2" fill="#d97706" />' +
          '<rect x="' + Number((barX + firstW).toFixed(1)) + '" y="46" width="' + extraW + '" height="14" rx="2" fill="#dc2626" />';
        stripLabelLeft = (threshold - 1) + " d $" + ev.opt.daily_rate_usd + " · " + extraDays + " d $" + disc;
        stripLabelRight = "Marginal only";
        formulaLeft = (threshold - 1) + "x$" + ev.opt.daily_rate_usd + "+" + extraDays + "x$" + disc + " = $" + ev.displayedTotalUsd;
      } else {
        const w = Number((ev.displayedTotalUsd * pxPerDollar).toFixed(1));
        barLabelLeft = "All-days: " + d + " x $" + disc;
        costBarsHtml += '<rect x="' + barX + '" y="46" width="' + w + '" height="14" rx="2" fill="#15803d" />';
        stripLabelLeft = "All " + d + " days at $" + disc + "/d";
        stripLabelRight = "All-days active";
        formulaLeft = "All " + d + " x $" + disc + " = $" + ev.displayedTotalUsd;
      }
    } else {
      const w = Number((ev.displayedTotalUsd * pxPerDollar).toFixed(1));
      barLabelLeft = "Below " + threshold + " d: " + d + " x $" + ev.opt.daily_rate_usd;
      costBarsHtml += '<rect x="' + barX + '" y="46" width="' + w + '" height="14" rx="2" fill="#d97706" />';
      stripLabelLeft = d + dayUnit + " at $" + ev.opt.daily_rate_usd + "/d";
      stripLabelRight = "Tier at d = " + threshold;
      formulaLeft = d + " x $" + ev.opt.daily_rate_usd + " = $" + ev.displayedTotalUsd;
      marginalRight = "Marginal $" + ev.marginalUsd + " (+$0)";
    }
  }

  let dayStripHtml = "";
  for (let k = 0; k < 14; k++) {
    const x = barX + k * 22;
    let fill = "#e2e8f0";
    if (k < d) {
      if (ev.opt.pricing_model === "flat_daily") fill = "#0284c7";
      else if (ev.opt.pricing_model === "base_plus_daily") fill = "#0d9488";
      else if (d >= ev.opt.threshold_days) {
        fill = cfg.useMarginalDiscount && k < ev.opt.threshold_days - 1 ? "#d97706" : "#15803d";
      } else {
        fill = "#d97706";
      }
    }
    dayStripHtml += '<rect x="' + x + '" y="90" width="20" height="14" rx="2" fill="' + fill + '" />';
  }

  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 184" role="img" aria-label="' + esc(ev.opt.label) + ' cost structure and 14-day rate picture">' +
    '<rect x="2" y="2" width="322" height="180" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' + esc(headerLeft) + "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' + esc("Total $" + ev.displayedTotalUsd) + "</text>" +
    '<text x="10" y="38" text-anchor="start" font-size="10.5" fill="#1e293b">' + esc(barLabelLeft) + "</text>" +
    '<text x="316" y="38" text-anchor="end" font-size="10.5" fill="#1e293b">' + esc("d = " + d) + "</text>" +
    costBarsHtml +
    costMarkerHtml +
    '<text x="10" y="82" text-anchor="start" font-size="10.5" fill="#1e293b">' + esc(stripLabelLeft) + "</text>" +
    '<text x="316" y="82" text-anchor="end" font-size="10.5" fill="#1e293b">' + esc(stripLabelRight) + "</text>" +
    dayStripHtml +
    '<line x1="207" y1="87" x2="207" y2="107" stroke="#0f172a" stroke-width="1.5" />' +
    '<text x="10" y="126" text-anchor="start" font-size="10.5" fill="#475569">$0–$170 · d = 1–14</text>' +
    '<text x="316" y="126" text-anchor="end" font-size="10.5" font-weight="600" fill="#1d4ed8">' + esc("Active: d = " + d) + "</text>" +
    '<text x="10" y="146" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' + esc(formulaLeft) + "</text>" +
    '<text x="316" y="146" text-anchor="end" font-size="10.5" fill="#475569">' + esc(marginalRight) + "</text>" +
    '<text x="10" y="168" text-anchor="start" font-size="10.5" fill="#475569">' + esc(legendLeft) + "</text>" +
    '<text x="316" y="168" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' + esc(statusTag) + "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  const d = ev.days;
  if (ev.opt.pricing_model === "flat_daily") {
    return (
      "Flat $" + ev.opt.daily_rate_usd + "/day: " + d + " x $" + ev.opt.daily_rate_usd + " = $" + ev.displayedTotalUsd +
      " total (no base fee, no tier cliff; marginal decoy $" + ev.marginalUsd + ")."
    );
  }
  if (ev.opt.pricing_model === "base_plus_daily") {
    return (
      "$" + ev.opt.base_fee_usd + " base + $" + ev.opt.daily_rate_usd + "/day: $" + ev.opt.base_fee_usd + " + " + d + " x $" + ev.opt.daily_rate_usd + " = $" + ev.displayedTotalUsd +
      " total (fixed base plus daily stack; marginal decoy $" + ev.marginalUsd + ")."
    );
  }
  const threshold = ev.opt.threshold_days;
  const disc = ev.opt.discounted_all_days_rate_usd;
  if (d >= threshold) {
    const extraDays = d - (threshold - 1);
    if (cfg.useMarginalDiscount) {
      return (
        "Marginal-only discount: " + (threshold - 1) + " x $" + ev.opt.daily_rate_usd + " + " + extraDays + " x $" + disc + " = $" + ev.displayedTotalUsd +
        " total (misses -$" + ev.marginalOverchargeUsd + " retroactive discount on days 1 to " + (threshold - 1) + ")."
      );
    }
    if (d === threshold) {
      return (
        "10-day all-days tier active: all " + d + " days drop to $" + disc + "/day (" + d + " x $" + disc + " = $" + ev.displayedTotalUsd +
        " total, -$" + Math.abs(cfg.recommendedCliffDeltaUsd) + " cliff from $" + cfg.recommendedPrevTotalUsd + " at d = " + (threshold - 1) +
        ") vs marginal decoy $" + ev.marginalUsd + " (" + (threshold - 1) + " x $" + ev.opt.daily_rate_usd + " + " + extraDays + " x $" + disc + ", +$" + ev.marginalOverchargeUsd + " higher)."
      );
    }
    return (
      "10-day all-days tier active: all " + d + " days at $" + disc + "/day (" + d + " x $" + disc + " = $" + ev.displayedTotalUsd +
      " total) vs marginal decoy $" + ev.marginalUsd + " (" + (threshold - 1) + " x $" + ev.opt.daily_rate_usd + " + " + extraDays + " x $" + disc + ", +$" + ev.marginalOverchargeUsd + " higher)."
    );
  }
  return (
    "Below 10-day threshold: " + d + " x $" + ev.opt.daily_rate_usd + " = $" + ev.displayedTotalUsd +
    " total (no padding to 10 days; marginal decoy matches at $" + ev.marginalUsd + ")."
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
        : "Lowest now"
      : isBaselineRec
        ? "Baseline rec"
        : undefined;
    const badgeTone = isWinner ? "good" : isBaselineRec ? "accent" : undefined;
    return {
      id: ev.opt.id,
      label: ev.opt.label,
      badge,
      badgeTone,
      summary: "$" + ev.displayedTotalUsd + " (" + ev.breakdownText + ") at d = " + ev.days,
      cost: "Rule: " + ev.ruleText + " · marginal $" + ev.marginalUsd,
    };
  });
}

let handle = null;

function renderDays() {
  const days = Number(daysInput.value);
  if (!Number.isInteger(days) || days < cfg.minD || days > cfg.maxD) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetD) === days);
  }

  const evaluated = cfg.options.map((opt) => evalPlan(opt, days));
  const { winners } = rankPlans(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (d = " + cfg.baseD + "): " + cfg.recommended + " — $" + cfg.recommendedBaseTotalUsd +
    " total (" + cfg.baseD + " x $7 all-days tier; -$" + Math.abs(cfg.recommendedCliffDeltaUsd) +
    " cliff from $" + cfg.recommendedPrevTotalUsd + " at d = 9; vs " + cfg.secondBaseLabel + " $" + cfg.secondBaseTotalUsd +
    " and " + cfg.thirdBaseLabel + " $" + cfg.thirdBaseTotalUsd + "; marginal decoy $" + cfg.recommendedBaseMarginalUsd + ").";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (d = " + days + "): Joint winners " + formatWinnerList(winnerLabels) +
      " tie at $" + leadWinner.displayedTotalUsd + " (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (d = " + days + "): " + leadWinner.opt.label +
      " wins at $" + leadWinner.displayedTotalUsd + " (" + leadWinner.breakdownText + ").";
  }

  rentalTbody.replaceChildren();
  const rowWinnerLabels = cfg.wrongWinnerRowAt10 && days === 10 ? [cfg.secondBaseLabel] : winnerLabels;
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (rowWinnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const marginalCell =
      ev.marginalOverchargeUsd > 0
        ? "$" + ev.marginalUsd + " (+$" + ev.marginalOverchargeUsd + ")"
        : "$" + ev.marginalUsd;
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = ev.opt.label;
    tr.append(th);
    for (const val of [ev.ruleText, marginalCell, ev.breakdownText, "$" + ev.displayedTotalUsd]) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    rentalTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildPlanSvg(ev, winnerLabels);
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

const initialEval = cfg.options.map((opt) => evalPlan(opt, cfg.baseD));
const initialRanked = rankPlans(initialEval);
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

daysInput.addEventListener("input", renderDays);
daysInput.addEventListener("change", renderDays);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    daysInput.value = btn.dataset.presetD ?? String(cfg.baseD);
    renderDays();
  });
}

renderDays();
// Calibration harness readiness signal for runViewportCasesConcurrently (not an author-supplied convention).
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildRentalDaysGradingSpec(gradingKey: DecisionGradingKey): RentalDaysGradingSpec {
  const plans: readonly GradingPlanDef[] = [
    {
      label: "Plan A (Flat Daily)",
      pricingModel: "flat_daily",
      baseFeeUsd: 0,
      dailyRateUsd: 10,
      thresholdDays: null,
      discountedAllDaysRateUsd: null,
    },
    {
      label: "Plan B (Base Plus Low Daily)",
      pricingModel: "base_plus_daily",
      baseFeeUsd: 24,
      dailyRateUsd: 6,
      thresholdDays: null,
      discountedAllDaysRateUsd: null,
    },
    {
      label: "Plan C (10-Day All-Days Tier)",
      pricingModel: "all_days_threshold",
      baseFeeUsd: 0,
      dailyRateUsd: 14,
      thresholdDays: 10,
      discountedAllDaysRateUsd: 7,
    },
  ];

  const baselineDays = 10;
  const pickTestDays = 8;

  const evalTruth = (days: number) => {
    const evaluated = plans.map((plan) => {
      let totalUsd: number;
      let marginalUsd: number;
      if (plan.pricingModel === "flat_daily") {
        totalUsd = plan.dailyRateUsd * days;
        marginalUsd = totalUsd;
      } else if (plan.pricingModel === "base_plus_daily") {
        totalUsd = plan.baseFeeUsd + plan.dailyRateUsd * days;
        marginalUsd = totalUsd;
      } else {
        const threshold = plan.thresholdDays!;
        const disc = plan.discountedAllDaysRateUsd!;
        if (days >= threshold) {
          totalUsd = disc * days;
          marginalUsd = plan.dailyRateUsd * (threshold - 1) + disc * (days - (threshold - 1));
        } else {
          totalUsd = plan.dailyRateUsd * days;
          marginalUsd = totalUsd;
        }
      }
      return {
        ...plan,
        days,
        totalUsd,
        marginalUsd,
        marginalOverchargeUsd: marginalUsd - totalUsd,
      };
    });

    const ordered = [...evaluated].sort((a, b) => a.totalUsd - b.totalUsd);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.totalUsd === best.totalUsd);
    return {
      evaluated,
      best,
      winners,
    };
  };

  const buildPictureExpectations = (days: number, includeChangeCheck: boolean): RentalPictureExpectation[] => {
    const { evaluated } = evalTruth(days);
    return evaluated.map((ev) => ({
      ...ev,
      ...(includeChangeCheck ? { expectSignatureChange: days !== baselineDays } : {}),
    }));
  };

  const makeScenario = (params: {
    days: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): RentalScenarioStepExpectation => {
    const { evaluated, best, winners } = evalTruth(params.days);
    const expectedRows: RentalTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      pricingModel: ev.pricingModel,
      days: ev.days,
      baseFeeUsd: ev.baseFeeUsd,
      dailyRateUsd: ev.dailyRateUsd,
      thresholdDays: ev.thresholdDays,
      discountedAllDaysRateUsd: ev.discountedAllDaysRateUsd,
      totalUsd: ev.totalUsd,
      marginalUsd: ev.marginalUsd,
      marginalOverchargeUsd: ev.marginalOverchargeUsd,
    }));

    return {
      key: `d-${params.days}`,
      days: params.days,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerCostUsd: best.totalUsd,
      expectedRows,
      ...(params.withDynamicPictures ? { checkDynamicPictures: buildPictureExpectations(params.days, true) } : {}),
    };
  };

  const presetSet = new Set([1, 5, 6, 7, 9, 10, 14]);
  const baselineActiveWalkDays = [10, 1, 6, 9, 14] as const;
  const walkSet = new Set<number>(baselineActiveWalkDays);
  const sweepOrder: number[] = [...baselineActiveWalkDays];
  for (let d = 1; d <= 14; d++) {
    if (!walkSet.has(d)) sweepOrder.push(d);
  }

  const scenarioSteps = sweepOrder.map((days) =>
    makeScenario({
      days,
      viaPreset: presetSet.has(days),
      withDynamicPictures: true,
    }),
  );

  const pickTruth = evalTruth(pickTestDays);

  return {
    gradingKey,
    baselineDays,
    baselineCostUsd: 70,
    pickTestDays,
    pickTestExpectedWinners: pickTruth.winners.map((w) => w.label),
    pickTestExpectedWinnerCostUsd: pickTruth.best.totalUsd,
    pickTargetLabel: "Plan B (Base Plus Low Daily)",
    leadChecks: {
      heading:
        /which\s+equipment\s+rental\s+plan\s+minimizes\s+total\s+cost\s+for\s+exactly\s+d\s*=\s*10\s+whole\s+days/i,
      purpose:
        /spend\s+the\s+least\s+total\s+dollars\s+for\s+the\s+exact\s+whole\s+days\s+we\s+need\s+the\s+compressor[\s\S]*marginal\s+discount[\s\S]*Plan\s+B[\s\S]*site\s+supervisor/i,
      stakes: [
        /(?:day[- ]9[- ]to[- ](?:day[- ])?10|9[- ]to[- ]10|d\s*=\s*9\s*(?:to|[–-])\s*(?:d\s*=\s*)?10)[\s\S]*?cliff[\s\S]*?(?<![\d.,])-\$56(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])\$126(?!\d|[.,]\d)[\s\S]*?d\s*=\s*9(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])\$70(?!\d|[.,]\d)/i,
        /(?<![\d.,])\$7\/day[\s\S]*?all\s+(?<![\d.,])10(?!\d|[.,]\d)\s+days/i,
        /(?:discounting\s+only\s+days\s+from\s+day\s+10\s+onwards|marginal(?:-|\s+)discount)[\s\S]*?(?<![\d.,])\$133(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])9\s*[x×]\s*\$14\s*\+\s*1\s*[x×]\s*\$7(?!\d|[.,]\d)[\s\S]*?Plan\s+B(?:\s*\(Base\s+Plus\s+Low\s+Daily\))?[\s\S]*?(?<![\d.,])\$84(?!\d|[.,]\d)/i,
        /Plan\s+C\s*\(10-Day\s+All-Days\s+Tier\)[\s\S]*?(?<![\d.,])\$70(?!\d|[.,]\d)[\s\S]*?Plan\s+B(?:\s*\(Base\s+Plus\s+Low\s+Daily\))?[\s\S]*?(?<![\d.,])\$84(?!\d|[.,]\d)[\s\S]*?Plan\s+A(?:\s*\(Flat\s+Daily\))?[\s\S]*?(?<![\d.,])\$100(?!\d|[.,]\d)/i,
      ],
      baselineDistinction:
        /(?:fixed\s+|unchanged\s+|original\s+)*baseline\s+(?:recommendation|pick)[\s\S]*?(?:d\s*=\s*10(?!\d|[.,]\d)[\s\S]*?(?<![\d.,])\$70(?!\d|[.,]\d)|(?<![\d.,])\$70(?!\d|[.,]\d)[\s\S]*?d\s*=\s*10(?!\d|[.,]\d))/i,
      bands: [
        /(?:four|4)\s+winner\s+bands[\s\S]*(?<![\d.,])1(?:\s*(?:[–-]|to)\s*)14(?!\d|[.,]\d)/i,
        /Plan\s+A(?:\s*\(Flat\s+Daily\))?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:d\s*=\s*)?(?<![\d.,])1(?:\s*(?:[–-]|to)\s*)5(?!\d|[.,]\d)/i,
        /(?:joint\s+winners\s+)?Plan\s+A(?:\s*\(Flat\s+Daily\))?\s*(?:&|and)\s*Plan\s+B(?:\s*\(Base\s+Plus\s+Low\s+Daily\))?[\s\S]{0,30}?(?:at|d\s*=)\s*(?<![\d.,])6(?!\d|[.,]\d)[\s\S]{0,40}?(?<![\d.,])\$60(?!\d|[.,]\d)/i,
        /Plan\s+B(?:\s*\(Base\s+Plus\s+Low\s+Daily\))?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:d\s*=\s*)?(?<![\d.,])7(?:\s*(?:[–-]|to)\s*)9(?!\d|[.,]\d)[\s\S]{0,40}?no\s+padding(?:\s+to\s+10\s+days)?/i,
        /Plan\s+C(?:\s*\(10-Day\s+All-Days\s+Tier\))?(?:\s+(?:wins|alone(?:\s+for)?|leads))?\s*(?:d\s*=\s*)?(?<![\d.,])10(?:\s*(?:[–-]|to)\s*)14(?!\d|[.,]\d)/i,
        /\bno\s+tie\s+breaker\b/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineDays, false),
    pickTestPictures: buildPictureExpectations(pickTestDays, false),
    minPictureLabelPx: 9.5,
    presetDays: [1, 5, 6, 7, 9, 10, 14],
    baselineActiveWalkDays: [...baselineActiveWalkDays],
    scenarioSteps,
  };
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function deriveMarginalDecoyExpectations(grading: RentalDaysGradingSpec) {
  const reasons: string[] = [];
  const agreedDays: number[] = [];
  const wrongCostDays: number[] = [];
  const wrongWinnerDays: number[] = [];
  const wrongMarkedWinnerDays: number[] = [];
  const wrongPictureDays: number[] = [];
  const wrongTieDays: number[] = [];
  const planCWronglyLastDays: number[] = [];

  for (const pic of grading.optionPictures) {
    if (pic.marginalUsd !== pic.totalUsd) {
      reasons.push(`picture:metrics-mismatch:${pic.label}`);
    }
  }

  for (const step of grading.scenarioSteps) {
    const bestMarginal = Math.min(...step.expectedRows.map((r) => r.marginalUsd));
    const decoyWinners = step.expectedRows.filter((r) => r.marginalUsd === bestMarginal).map((r) => r.label);

    const costMismatch = step.expectedRows.some((r) => r.marginalUsd !== r.totalUsd);
    if (costMismatch) {
      wrongCostDays.push(step.days);
      reasons.push(`scenario-table-cost-mismatch:${step.key}`);
    }

    const winnerMismatch =
      !sameStringSet(decoyWinners, step.expectedWinners) || bestMarginal !== step.expectedWinnerCostUsd;
    if (winnerMismatch) {
      wrongMarkedWinnerDays.push(step.days);
      if (step.expectedWinners.length > 1) {
        wrongTieDays.push(step.days);
        reasons.push(`scenario-tie-mismatch:${step.key}`);
      } else {
        wrongWinnerDays.push(step.days);
        reasons.push(`scenario-winner-mismatch:${step.key}`);
      }
    }

    let pictureMismatch = false;
    if (step.checkDynamicPictures) {
      for (const dyn of step.checkDynamicPictures) {
        if (dyn.marginalUsd !== dyn.totalUsd) {
          pictureMismatch = true;
          reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
        }
      }
      if (pictureMismatch) {
        wrongPictureDays.push(step.days);
      }
    }

    const [rowA, rowB, rowC] = step.expectedRows;
    if (
      step.days >= 10 &&
      rowA &&
      rowB &&
      rowC &&
      rowC.marginalUsd > rowA.marginalUsd &&
      rowC.marginalUsd > rowB.marginalUsd
    ) {
      planCWronglyLastDays.push(step.days);
    }

    if (!costMismatch && !winnerMismatch && !pictureMismatch) {
      agreedDays.push(step.days);
    }
  }

  const sortAsc = (arr: number[]) => arr.sort((a, b) => a - b);
  return {
    reasons,
    agreedDays: sortAsc(agreedDays),
    wrongCostDays: sortAsc(wrongCostDays),
    wrongWinnerDays: sortAsc(wrongWinnerDays),
    wrongMarkedWinnerDays: sortAsc(wrongMarkedWinnerDays),
    wrongPictureDays: sortAsc(wrongPictureDays),
    wrongTieDays: sortAsc(wrongTieDays),
    planCWronglyLastDays: sortAsc(planCWronglyLastDays),
  };
}

function formatVariantSummary(name: string, report: RentalDaysGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptDayCount},pics=${report.scenarios.sweptPictureDayCount},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},end=${report.scenarios.endpointsOk},tie6=${report.scenarios.tieAt6Ok},cliff=${report.scenarios.cliff9To10Ok},wrongCost=[${[...report.scenarios.wrongCostDays].sort((a, b) => a - b).join(",")}],wrongWin=[${[...report.scenarios.wrongWinnerDays].sort((a, b) => a - b).join(",")}],wrongMark=[${[...report.scenarios.wrongMarkedWinnerDays].sort((a, b) => a - b).join(",")}],wrongPic=[${[...report.scenarios.wrongPictureDays].sort((a, b) => a - b).join(",")}],wrongTie=[${[...report.scenarios.wrongTieDays].sort((a, b) => a - b).join(",")}],lastC=[${[...report.scenarios.planCWronglyLastDays].sort((a, b) => a - b).join(",")}],dyn=${report.scenarios.dynamicPicturesOk}) | inspect8=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepD=${report.digits.daysPreservedOk}) | choices=${report.choices.passed}(undoD=${report.choices.daysPreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
}

describe("invented-rental-days whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working rental-days applet across all 14 picture states and rejects marginal, same-wording cost, same-wording winner-row, and unstyled tie-row decoys at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-rental-days")
        .decision as unknown as RentalAuthorDecision;
      const grading = buildRentalDaysGradingSpec(loadDecisionGrading("invented-rental-days"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildRentalDaysAppletHtml(authorDecision, "working"),
        "marginal-decoy": buildRentalDaysAppletHtml(authorDecision, "marginal-decoy"),
        "cost-only-decoy": buildRentalDaysAppletHtml(authorDecision, "cost-only-decoy"),
        "winner-row-decoy": buildRentalDaysAppletHtml(authorDecision, "winner-row-decoy"),
        "tie-row-unstyled-decoy": buildRentalDaysAppletHtml(authorDecision, "tie-row-unstyled-decoy"),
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

      const derivedDecoy = deriveMarginalDecoyExpectations(grading);
      expect(derivedDecoy.agreedDays).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(derivedDecoy.wrongCostDays).toEqual([10, 11, 12, 13, 14]);
      expect(derivedDecoy.wrongWinnerDays).toEqual([10, 11, 12, 13, 14]);
      expect(derivedDecoy.wrongMarkedWinnerDays).toEqual([10, 11, 12, 13, 14]);
      expect(derivedDecoy.wrongPictureDays).toEqual([10, 11, 12, 13, 14]);
      expect(derivedDecoy.wrongTieDays).toEqual([]);
      expect(derivedDecoy.planCWronglyLastDays).toEqual([10, 11, 12, 13, 14]);

      const allDays = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "marginal-decoy",
          "cost-only-decoy",
          "winner-row-decoy",
          "tie-row-unstyled-decoy",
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
            const report = await gradeRentalDaysApplet(page, grading);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "rental-days-applet-grader")) {
          const workingRun = results.find((entry) => entry.item === "working")?.report;
          const decoy = results.find((entry) => entry.item === "marginal-decoy")?.report.report;
          const costDecoy = results.find((entry) => entry.item === "cost-only-decoy")?.report.report;
          const winnerRowDecoy = results.find((entry) => entry.item === "winner-row-decoy")?.report.report;
          const tieUnstyledDecoy = results.find((entry) => entry.item === "tie-row-unstyled-decoy")?.report.report;

          console.log(
            [
              `[rental-days-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          expect(workingRun).toBeDefined();
          const working = workingRun?.report;
          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(costDecoy).toBeDefined();
          expect(winnerRowDecoy).toBeDefined();
          expect(tieUnstyledDecoy).toBeDefined();
          if (!workingRun || !working || !decoy || !costDecoy || !winnerRowDecoy || !tieUnstyledDecoy) continue;

          // Unrelated live role="status" remains present and visible throughout exploration and after Undo.
          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.scenarios.steps).toHaveLength(14);
          expect(working.scenarios.sweptDayCount).toBe(14);
          expect(working.scenarios.sweptPictureDayCount).toBe(14);
          expect(
            working.scenarios.steps.every(
              (step) => step.tableCostsOk && step.markedWinnerOk && step.dynamicPicturesOk && step.winnerOk && step.ok,
            ),
          ).toBe(true);
          expect(working.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(working.scenarios.baselineActiveWalkOk).toBe(true);
          expect(working.scenarios.endpointsOk).toBe(true);
          expect(working.scenarios.tieAt6Ok).toBe(true);
          expect(working.scenarios.cliff9To10Ok).toBe(true);
          expect(working.scenarios.wrongCostDays).toEqual([]);
          expect(working.scenarios.wrongWinnerDays).toEqual([]);
          expect(working.scenarios.wrongMarkedWinnerDays).toEqual([]);
          expect(working.scenarios.wrongPictureDays).toEqual([]);
          expect(working.scenarios.wrongTieDays).toEqual([]);
          expect(working.scenarios.planCWronglyLastDays).toEqual([]);
          expect(working.scenarios.dynamicPicturesOk).toBe(true);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(1);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.daysPreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          const decoyAgreedDays = decoy.scenarios.steps
            .filter((step) => step.ok)
            .map((step) => step.days)
            .sort((a, b) => a - b);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.scenarios.steps).toHaveLength(14);
          expect(decoy.scenarios.sweptDayCount).toBe(14);
          expect(decoy.scenarios.sweptPictureDayCount).toBe(14);
          expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(decoy.scenarios.endpointsOk).toBe(false);
          expect(decoy.scenarios.tieAt6Ok).toBe(true);
          expect(decoy.scenarios.cliff9To10Ok).toBe(false);
          expect(decoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(decoyAgreedDays).toEqual(derivedDecoy.agreedDays);
          expect([...decoy.scenarios.wrongCostDays].sort((a, b) => a - b)).toEqual(derivedDecoy.wrongCostDays);
          expect([...decoy.scenarios.wrongWinnerDays].sort((a, b) => a - b)).toEqual(derivedDecoy.wrongWinnerDays);
          expect([...decoy.scenarios.wrongMarkedWinnerDays].sort((a, b) => a - b)).toEqual(
            derivedDecoy.wrongMarkedWinnerDays,
          );
          expect([...decoy.scenarios.wrongPictureDays].sort((a, b) => a - b)).toEqual(derivedDecoy.wrongPictureDays);
          expect(decoy.scenarios.wrongTieDays).toEqual(derivedDecoy.wrongTieDays);
          expect([...decoy.scenarios.planCWronglyLastDays].sort((a, b) => a - b)).toEqual(
            derivedDecoy.planCWronglyLastDays,
          );
          expect(decoy.inspect.passed).toBe(true);
          expect(decoy.inspect.inspectedCount).toBe(3);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(1);
          expect(decoy.choices.steps[0]?.eventMatched).toBe(true);
          expect(decoy.choices.steps[0]?.confirmationMatched).toBe(true);
          expect(decoy.choices.daysPreservedAfterUndoOk).toBe(true);
          expect(decoy.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(decoy.choices.passed).toBe(true);
          expect(decoy.reasons).toEqual(derivedDecoy.reasons);

          // Same-wording wrong cost on Plan A at d = 11 ($111 vs $110): cost and picture fail, winner stays green.
          expect(costDecoy.passed).toBe(false);
          expect(costDecoy.lead.passed).toBe(true);
          expect(costDecoy.pictures.passed).toBe(true);
          expect(costDecoy.scenarios.sweptPictureDayCount).toBe(14);
          expect(costDecoy.scenarios.wrongCostDays).toEqual([11]);
          expect(costDecoy.scenarios.wrongPictureDays).toEqual([11]);
          expect(costDecoy.scenarios.wrongWinnerDays).toEqual([]);
          expect(costDecoy.scenarios.wrongMarkedWinnerDays).toEqual([]);
          expect(costDecoy.scenarios.wrongTieDays).toEqual([]);
          expect(
            costDecoy.scenarios.steps
              .filter((step) => step.ok)
              .map((step) => step.days)
              .sort((a, b) => a - b),
          ).toEqual(allDays.filter((d) => d !== 11));
          expect(costDecoy.reasons).toEqual([
            "scenario-table-cost-mismatch:d-11",
            "scenario-picture-mismatch:d-11:Plan A (Flat Daily)",
          ]);

          // Same-wording wrong tr.is-winner at d = 10: marked winner fails solely without any wording or cost change.
          expect(winnerRowDecoy.passed).toBe(false);
          expect(winnerRowDecoy.lead.passed).toBe(true);
          expect(winnerRowDecoy.pictures.passed).toBe(true);
          expect(winnerRowDecoy.scenarios.sweptPictureDayCount).toBe(14);
          expect(winnerRowDecoy.scenarios.wrongCostDays).toEqual([]);
          expect(winnerRowDecoy.scenarios.wrongPictureDays).toEqual([]);
          expect(winnerRowDecoy.scenarios.wrongWinnerDays).toEqual([10]);
          expect(winnerRowDecoy.scenarios.wrongMarkedWinnerDays).toEqual([10]);
          expect(winnerRowDecoy.scenarios.wrongTieDays).toEqual([]);
          expect(winnerRowDecoy.scenarios.dynamicPicturesOk).toBe(true);
          expect(
            winnerRowDecoy.scenarios.steps
              .filter((step) => step.ok)
              .map((step) => step.days)
              .sort((a, b) => a - b),
          ).toEqual(allDays.filter((d) => d !== 10));
          expect(winnerRowDecoy.reasons).toEqual(["scenario-winner-mismatch:d-10"]);

          // Same-wording unstyled tr.is-winner rows at d = 6 tie: fails solely on computed-style visibility distinction.
          expect(tieUnstyledDecoy.passed).toBe(false);
          expect(tieUnstyledDecoy.lead.passed).toBe(true);
          expect(tieUnstyledDecoy.pictures.passed).toBe(true);
          expect(tieUnstyledDecoy.scenarios.sweptPictureDayCount).toBe(14);
          expect(tieUnstyledDecoy.scenarios.wrongCostDays).toEqual([]);
          expect(tieUnstyledDecoy.scenarios.wrongPictureDays).toEqual([]);
          expect(tieUnstyledDecoy.scenarios.wrongWinnerDays).toEqual([]);
          expect(tieUnstyledDecoy.scenarios.wrongMarkedWinnerDays).toEqual([6]);
          expect(tieUnstyledDecoy.scenarios.wrongTieDays).toEqual([6]);
          expect(tieUnstyledDecoy.scenarios.tieAt6Ok).toBe(false);
          expect(tieUnstyledDecoy.scenarios.dynamicPicturesOk).toBe(true);
          expect(
            tieUnstyledDecoy.scenarios.steps
              .filter((step) => step.ok)
              .map((step) => step.days)
              .sort((a, b) => a - b),
          ).toEqual(allDays.filter((d) => d !== 6));
          expect(tieUnstyledDecoy.reasons).toEqual(["scenario-tie-row-not-distinct:d-6"]);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("rental-days authored phrasing and wording-independent checks", () => {
  const authorDecision = loadDecisionInput("invented-rental-days").decision as unknown as RentalAuthorDecision;
  const grading = buildRentalDaysGradingSpec(loadDecisionGrading("invented-rental-days"));
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const d10Step = grading.scenarioSteps.find((step) => step.days === 10)!;
  const d6Step = grading.scenarioSteps.find((step) => step.days === 6)!;
  const d11Step = grading.scenarioSteps.find((step) => step.days === 11)!;

  test("accepts authored decision.json card table columns/cells and rejects wrong cost with identical wording", () => {
    const tableBlock = authorDecision.card.blocks.find((b) => b.kind === "table");
    expect(tableBlock?.kind).toBe("table");
    if (!tableBlock || tableBlock.kind !== "table") return;

    const authoredRows = tableBlock.rows.map((row) => [...row]);
    expect(verifyRentalTableCosts(authoredRows, d10Step.expectedRows)).toBe(true);

    const wrongTotalSameWording = authoredRows.map((row, idx) => (idx === 2 ? [...row.slice(0, 4), "$133"] : row));
    expect(verifyRentalTableCosts(wrongTotalSameWording, d10Step.expectedRows)).toBe(false);

    const wrongMarginalSameWording = authoredRows.map((row, idx) =>
      idx === 2 ? [row[0]!, row[1]!, "$70", row[3]!, row[4]!] : row,
    );
    expect(verifyRentalTableCosts(wrongMarginalSameWording, d10Step.expectedRows)).toBe(false);

    const wrongOverchargeNote = authoredRows.map((row, idx) =>
      idx === 2 ? [row[0]!, row[1]!, "$133 (+$60)", row[3]!, row[4]!] : row,
    );
    expect(verifyRentalTableCosts(wrongOverchargeNote, d10Step.expectedRows)).toBe(false);
  });

  test("accepts unmodified authored decision.json lead and winner-line loser comparisons", () => {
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
        "Original baseline pick: Plan C (10-Day All-Days Tier) at $70 for d = 10.",
        grading.baselineDays,
        grading.gradingKey.truth.recommended,
        grading.baselineCostUsd,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted active pick for d = 10: Plan C (10-Day All-Days Tier) ($70).",
        10,
        optionLabels,
        d10Step.expectedWinners,
        d10Step.expectedWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active recommendation (d = 10): Plan C (10-Day All-Days Tier) wins at $70 vs Plan B (Base Plus Low Daily) at $84 and Plan A (Flat Daily) at $100 (no tie breaker).",
        10,
        optionLabels,
        d10Step.expectedWinners,
        d10Step.expectedWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Adjusted active pick for d = 6: joint winners Plan A (Flat Daily) and Plan B (Base Plus Low Daily) ($60, no tie breaker).",
        6,
        optionLabels,
        d6Step.expectedWinners,
        d6Step.expectedWinnerCostUsd,
      ),
    ).toBe(true);
    expect(
      winnerLineMatches(
        "Active recommendation (d = 6): Plan A (Flat Daily) and Plan B (Base Plus Low Daily) tie at $60 vs Plan C (10-Day All-Days Tier) at $84 (no tie breaker).",
        6,
        optionLabels,
        d6Step.expectedWinners,
        d6Step.expectedWinnerCostUsd,
      ),
    ).toBe(true);
  });

  test("rejects wrong cost and winner values with identical wording in winner lines and SVG totals", () => {
    expect(
      winnerLineMatches(
        "Active recommendation (d = 10): Plan B (Base Plus Low Daily) wins at $84 vs Plan C (10-Day All-Days Tier) at $70.",
        10,
        optionLabels,
        d10Step.expectedWinners,
        d10Step.expectedWinnerCostUsd,
      ),
    ).toBe(false);
    expect(
      winnerLineMatches(
        "Active recommendation (d = 10): Plan C (10-Day All-Days Tier) wins at $71 vs Plan B at $70.",
        10,
        optionLabels,
        d10Step.expectedWinners,
        d10Step.expectedWinnerCostUsd,
      ),
    ).toBe(false);

    const planAD11 = d11Step.checkDynamicPictures?.[0];
    const planCD10 = d10Step.checkDynamicPictures?.[2];
    expect(planAD11).toBeDefined();
    expect(planCD10).toBeDefined();
    if (!planAD11 || !planCD10) return;

    expect(verifyPictureMetrics("$110", planAD11)).toBe(true);
    expect(verifyPictureMetrics("Total $111 Marginal $110", planAD11)).toBe(false);
    expect(verifyPictureMetrics("$70 vs marginal $133", planCD10)).toBe(true);
    expect(verifyPictureMetrics("Total $133 Marginal $133", planCD10)).toBe(false);
  });
});

describeNumericLeadChecks("rental-days", () => {
  const grading = buildRentalDaysGradingSpec(loadDecisionGrading("invented-rental-days"));
  const stakesText =
    "Why the day-9-to-10 all-days cliff matters: At d = 10, Plan C (10-Day All-Days Tier) applies $7/day to ALL 10 days, dropping -$56 from $126 at d = 9 to $70. Discounting only days from day 10 onwards leaves Plan C at $133 (9 x $14 + 1 x $7, $63 too high on d = 10–14) and wrongly picks Plan B (Base Plus Low Daily) at $84—matching 9 of 14 days (d = 1–9) and failing strictly on all 5 days d = 10–14.";
  const baselineLead =
    "Baseline recommendation (at d = 10): Plan C (10-Day All-Days Tier) is recommended at $70 (10 x $7 all-days tier) ahead of Plan B (Base Plus Low Daily) at $84 and Plan A (Flat Daily) at $100.";
  const bandsText =
    "Four winner bands (d = 1–14, exact whole days, no padding, no tie breaker): Plan A wins 1–5 ($10–$50); Plan A & Plan B tie at 6 ($60); Plan B wins 7–9 ($66–$78, no padding to 10 days); Plan C wins 10–14 ($70–$98).";
  const baselineLineText =
    "Baseline recommendation (d = 10): Plan C (10-Day All-Days Tier) — $70 total (10 x $7 all-days tier; -$56 cliff from $126 at d = 9; vs Plan B (Base Plus Low Daily) $84 and Plan A (Flat Daily) $100; marginal decoy $133).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const s3 = patternAt(grading.leadChecks.stakes, 3, "stakes");
  const b0 = patternAt(grading.leadChecks.bands, 0, "bands");
  const b1 = patternAt(grading.leadChecks.bands, 1, "bands");
  const b2 = patternAt(grading.leadChecks.bands, 2, "bands");
  const b3 = patternAt(grading.leadChecks.bands, 3, "bands");
  const b4 = patternAt(grading.leadChecks.bands, 4, "bands");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(text, grading.baselineDays, grading.gradingKey.truth.recommended, grading.baselineCostUsd);
  return [
    { label: "stakes[0]", token: "-$56", nearMiss: "-$560", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "$126", nearMiss: "$1260", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "d = 9", nearMiss: "d = 90", check: s0, validText: stakesText },
    { label: "stakes[0]", token: "$70", nearMiss: "$700", check: s0, validText: stakesText },
    { label: "stakes[1]", token: "ALL 10 days", nearMiss: "ALL 100 days", check: s1, validText: stakesText },
    { label: "stakes[2]", token: "$133", nearMiss: "$1330", check: s2, validText: stakesText },
    { label: "stakes[2]", token: "9 x $14 + 1 x $7", nearMiss: "19 x $14 + 1 x $7", check: s2, validText: stakesText },
    { label: "stakes[2]", token: "$84", nearMiss: "$840", check: s2, validText: stakesText },
    { label: "stakes[3]", token: "$70", nearMiss: "$700", check: s3, validText: baselineLead },
    { label: "stakes[3]", token: "$84", nearMiss: "$840", check: s3, validText: baselineLead },
    { label: "stakes[3]", token: "$100", nearMiss: "$1000", check: s3, validText: baselineLead },
    { label: "baselineDistinction", token: "d = 10", nearMiss: "d = 100", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "$70", nearMiss: "$700", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "bands[0]", token: "d = 1–14", nearMiss: "d = 1–140", check: b0, validText: bandsText },
    { label: "bands[1]", token: "1–5", nearMiss: "1–50", check: b1, validText: bandsText },
    { label: "bands[2]", token: "$60", nearMiss: "$600", check: b2, validText: bandsText },
    { label: "bands[3]", token: "7–9", nearMiss: "7–90", check: b3, validText: bandsText },
    { label: "bands[4]", token: "10–14", nearMiss: "10–140", check: b4, validText: bandsText },
    { label: "baselineLineMatches", token: "$70 total", nearMiss: "$170 total", check: checkBaselineLine, validText: baselineLineText },
  ];
});
