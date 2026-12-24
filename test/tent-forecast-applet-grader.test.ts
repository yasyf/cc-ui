import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  assertRequiredScreenRuns,
  guardRequiredScreenRuns,
  runViewportCasesConcurrently,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  TENT_ALLOWED_RUSH_RATES,
  TENT_OPTION_IDS,
  TENT_OPTION_LABELS,
  TENT_OPT_BOOK_NOW,
  TENT_OPT_NEVER,
  TENT_OPT_WAIT,
  buildTentForecastGradingSpec,
  explicitBranchExpectedCostValues,
  explicitExpectedCostValues,
  gradeTentForecastApplet,
  matchesActiveWinners,
  matchesFixedBaseline,
  matchesOptionBranchesAndCost,
  matchesOptionConsequence,
  matchesOptionSvgNumericLabels,
  matchesPreservedUndoRushRate,
  type BranchAction,
  type ForecastBranchId,
  type RushRateSetting,
  type TentForecastGradeReport,
  type TentForecastOutcomeSnapshot,
  type TentForecastPageAdapter,
  type TentForecastStepKey,
  type TentOptionId,
  type TentOptionLabel,
} from "./tent-forecast-applet-grader.ts";

type AppletVariant =
  | "working"
  | "certain-rush-payment"
  | "missed-tie"
  | "missing-decoy-contrast"
  | "wrong-recorded-pick"
  | "swapped-branch-total-cost"
  | "wait-undo-resets-rate";

interface ForecastBranchInput {
  id: ForecastBranchId;
  label: string;
  probability_pct: number;
  actual_rain_pct: number;
  actual_dry_pct: number;
  no_tent_expected_loss_usd: number;
}

interface TentOptionInput {
  id: TentOptionId;
  label: TentOptionLabel;
  upfront_cost_usd: number;
  uses_forecast: boolean;
  rush_rate_input_id: string | null;
  summary: string;
}

interface TentAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    association: string;
    event: string;
    currency: string;
    objective: string;
    tie_breaker: null;
    book_now_cost_usd: number;
    wait_fee_usd: number;
    rain_loss_without_tent_usd: number;
    dry_loss_without_tent_usd: number;
    tent_prevents_all_loss: boolean;
    unconditional_rain_pct: number;
    never_book_expected_cost_usd: number;
    breakeven_rush_rate_usd: number;
    rain_branch_skip_threshold_usd: number;
    dry_branch_skip_threshold_usd: number;
    default_rush_rate_r: RushRateSetting;
    rush_rate_choices: RushRateSetting[];
  };
  forecast_branches: ForecastBranchInput[];
  options: TentOptionInput[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: number;
    choices: number[];
    meaning: string;
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: string[][] }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
  exploration: Record<string, string>;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildTentForecastAppletHtml(decision: TentAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const rushInput = decision.changeable_inputs.find((c) => c.id === "rush_rate_r");
  const rainBranch = decision.forecast_branches.find((b) => b.id === "rain-forecast");
  const dryBranch = decision.forecast_branches.find((b) => b.id === "dry-forecast");
  if (
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !rushInput ||
    !rainBranch ||
    !dryBranch ||
    decision.options.length !== 3 ||
    decision.forecast_branches.length !== 2
  ) {
    throw new Error("invented-tent-forecast author input is missing required options, branches, or rush rate control");
  }

  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[1]!;
  const waitCostAt = (r: RushRateSetting) =>
    (rainBranch.probability_pct * Math.min(r, rainBranch.no_tent_expected_loss_usd) +
      dryBranch.probability_pct * Math.min(r, dryBranch.no_tent_expected_loss_usd)) /
    100;
  const defaultWaitCost = waitCostAt(decision.facts.default_rush_rate_r);
  const bookNowCost = decision.facts.book_now_cost_usd;
  const decoyContrastHtml =
    variant === "missing-decoy-contrast"
      ? ""
      : ` Wrong certain-payment rule prices Wait at USD ${decision.facts.default_rush_rate_r} and wrongly favors Book tent now (USD ${bookNowCost}).`;
  const rateSummaryHtml = decision.facts.rush_rate_choices
    .map((r) => {
      const waitCost = waitCostAt(r);
      if (waitCost < bookNowCost) return `${r} &rarr; Wait USD ${waitCost}`;
      if (waitCost === bookNowCost) {
        return `${r} &rarr; Book tent now &amp; Wait tied USD ${waitCost} (no tie breaker)`;
      }
      if (r > rainBranch.no_tent_expected_loss_usd && r > dryBranch.no_tent_expected_loss_usd) {
        return `${r} &rarr; Book tent now USD ${bookNowCost} while Wait skips both for USD ${waitCost}`;
      }
      return `${r} &rarr; Book tent now USD ${bookNowCost} vs Wait USD ${waitCost}`;
    })
    .join("; ");

  const rateButtonsHtml = decision.facts.rush_rate_choices
    .map(
      (r) =>
        `<button type="button" class="rate-btn" data-rate="${r}" aria-pressed="${r === decision.facts.default_rush_rate_r ? "true" : "false"}">$${r}</button>`,
    )
    .join("");

  const optionCardsHtml = decision.options
    .map(
      (opt) => `<article class="option-card" role="group" aria-label="${escapeHtml(opt.label)}" data-option-card="${escapeHtml(opt.id)}">
        <div class="option-head">
          <h3>${escapeHtml(opt.label)}</h3>
          <span class="badge" data-option-status="${escapeHtml(opt.id)}"></span>
        </div>
        <div class="option-svg" data-option-svg="${escapeHtml(opt.id)}"></div>
        <p class="option-consequence" data-option-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    facts: decision.facts,
    forecastBranches: decision.forecast_branches,
    options: decision.options,
    recommendedId: recommendedOpt.id,
    recommendedLabel,
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13px/1.32 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 8px 10px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 5px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14px; line-height: 1.2; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 5px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11px; line-height: 1.24; }
  .lead-facts { display: grid; gap: 3px; padding: 5px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11px; line-height: 1.24; }
  .lead-facts p { margin: 0; overflow-wrap: anywhere; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 9px; min-width: 0; }
  .rate-row { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
  .rate-label { font-size: 11px; font-weight: 650; color: #46534b; }
  .rate-group { display: inline-flex; flex-wrap: wrap; gap: 5px; }
  .rate-btn { min-height: 34px; min-width: 48px; padding: 4px 8px; border: 1px solid #cfd7d0; border-radius: 999px; background: #ffffff; color: #1b221e; font: inherit; font-size: 11.5px; font-weight: 650; cursor: pointer; touch-action: manipulation; }
  .rate-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .outcomes { display: grid; gap: 5px; min-width: 0; }
  .outcome-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .outcome-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .outcome-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .outcome-box h2 { margin: 0; font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .outcome-box p { margin: 0; font-size: 11px; line-height: 1.24; overflow-wrap: anywhere; }
  .winner-list { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 4px; }
  .winner-list li { font-size: 10.5px; font-weight: 650; padding: 1px 7px; border-radius: 999px; background: #d6ede1; color: #164b33; }
  .option-groups { display: grid; gap: 8px; min-width: 0; }
  .option-card { padding: 8px 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .option-card.is-winner { border-color: #246b4d; box-shadow: inset 3px 0 0 #246b4d; }
  .option-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .option-card h3 { margin: 0; font-size: 14px; line-height: 1.24; }
  .badge { font-size: 11px; font-weight: 650; padding: 2px 8px; border-radius: 999px; background: #eff2ef; color: #3d4942; }
  .badge.good { background: #e6f4ec; color: #1d5d41; }
  .badge.tie { background: #e3f1f5; color: #1c4e63; }
  .option-svg { width: 100%; min-width: 0; }
  .option-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .option-consequence { margin: 0; font-size: 12px; color: #35413a; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .outcomes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .option-groups { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <div class="lead-facts">
      <p>Rain without a tent loses USD ${decision.facts.rain_loss_without_tent_usd} (dry USD ${decision.facts.dry_loss_without_tent_usd}; tent prevents all loss). Rain forecast ${rainBranch.probability_pct}% (${rainBranch.actual_rain_pct}% actual rain &rarr; USD ${rainBranch.no_tent_expected_loss_usd} loss) and dry forecast ${dryBranch.probability_pct}% (${dryBranch.actual_rain_pct}% actual rain &rarr; USD ${dryBranch.no_tent_expected_loss_usd} loss) give ${decision.facts.unconditional_rain_pct}% overall rain &rarr; Never book a tent USD ${decision.facts.never_book_expected_cost_usd}; Book tent now USD ${decision.facts.book_now_cost_usd}; Wait = 0.4 * min(r, ${rainBranch.no_tent_expected_loss_usd}) + 0.6 * min(r, ${dryBranch.no_tent_expected_loss_usd}).</p>
      <p>Default r = ${decision.facts.default_rush_rate_r} recommends <strong>${escapeHtml(recommendedLabel)}</strong> (USD ${defaultWaitCost}: book rush on rain, skip on dry) over Book tent now (USD ${bookNowCost}) and Never book a tent (USD ${decision.facts.never_book_expected_cost_usd}).${decoyContrastHtml}</p>
      <p>Allowed r outcomes: ${rateSummaryHtml}.</p>
    </div>
  </header>

  <section class="controls" aria-label="Rush tent rate selector and live recommendations">
    <div class="rate-row">
      <span class="rate-label">${escapeHtml(rushInput.label)}:</span>
      <div class="rate-group" role="group" aria-label="Allowed rush rates">
        ${rateButtonsHtml}
      </div>
    </div>
    <div class="outcomes">
      <div class="outcome-box is-baseline" data-baseline-readout>
        <h2>Baseline recommendation (fixed r = USD ${decision.facts.default_rush_rate_r})</h2>
        <p data-baseline-text>Baseline pick: ${escapeHtml(recommendedLabel)} (r = USD ${decision.facts.default_rush_rate_r}; expected cost USD ${defaultWaitCost}; rain: book rush USD ${decision.facts.default_rush_rate_r}, dry: skip booking USD ${dryBranch.no_tent_expected_loss_usd}).</p>
      </div>
      <div class="outcome-box is-active" data-active-readout>
        <h2>Active recommendation</h2>
        <p role="status" aria-live="polite" data-active-text></p>
        <ul class="winner-list" data-active-winners aria-label="Active winning plans"></ul>
      </div>
    </div>
  </section>

  <section class="option-groups" aria-label="Option forecast pictures and live consequences">
    ${optionCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, facts, forecastBranches, options, recommendedId } = DATA;
  const rainBranch = forecastBranches.find((b) => b.id === "rain-forecast");
  const dryBranch = forecastBranches.find((b) => b.id === "dry-forecast");

  let activeRushRate = facts.default_rush_rate_r;

  const rateButtons = Array.from(document.querySelectorAll("button.rate-btn"));
  const activeTextEl = document.querySelector("[data-active-text]");
  const activeWinnersEl = document.querySelector("[data-active-winners]");

  function evaluateOption(opt, rushRate) {
    if (opt.id === "book-now") {
      return {
        opt,
        expectedCostUsd: facts.book_now_cost_usd,
        rain: { action: "already-booked", costUsd: facts.book_now_cost_usd },
        dry: { action: "already-booked", costUsd: facts.book_now_cost_usd },
      };
    }
    if (opt.id === "never-book") {
      return {
        opt,
        expectedCostUsd: facts.never_book_expected_cost_usd,
        rain: { action: "skip-booking", costUsd: rainBranch.no_tent_expected_loss_usd },
        dry: { action: "skip-booking", costUsd: dryBranch.no_tent_expected_loss_usd },
      };
    }

    if (variant === "certain-rush-payment") {
      const certainCost = facts.wait_fee_usd + rushRate;
      return {
        opt,
        expectedCostUsd: certainCost,
        rain: { action: "book-rush", costUsd: rushRate },
        dry: { action: "book-rush", costUsd: rushRate },
      };
    }

    const rainBooks = rushRate <= rainBranch.no_tent_expected_loss_usd;
    const dryBooks = rushRate <= dryBranch.no_tent_expected_loss_usd;
    const rainCost = rainBooks ? rushRate : rainBranch.no_tent_expected_loss_usd;
    const dryCost = dryBooks ? rushRate : dryBranch.no_tent_expected_loss_usd;
    const expectedCostUsd =
      facts.wait_fee_usd +
      (rainBranch.probability_pct * rainCost + dryBranch.probability_pct * dryCost) / 100;

    return {
      opt,
      expectedCostUsd,
      rain: { action: rainBooks ? "book-rush" : "skip-booking", costUsd: rainCost },
      dry: { action: dryBooks ? "book-rush" : "skip-booking", costUsd: dryCost },
    };
  }

  function styleForAction(action) {
    if (action === "already-booked") {
      return { fill: "#e8f1f5", stroke: "#2b6777", barFill: "#2b6777", shortWord: "Paid" };
    }
    if (action === "book-rush") {
      return { fill: "#e6f4ec", stroke: "#246b4d", barFill: "#246b4d", shortWord: "Book" };
    }
    return { fill: "#fdf3e7", stroke: "#a8621c", barFill: "#a8621c", shortWord: "Skip" };
  }

  function renderOptionSvg(ev, rushRate) {
    const swapBranchTotal =
      variant === "swapped-branch-total-cost" && ev.opt.id === "wait-forecast" && rushRate === 800;
    const rainShownUsd = swapBranchTotal ? ev.expectedCostUsd : ev.rain.costUsd;
    const totalShownUsd = swapBranchTotal ? ev.rain.costUsd : ev.expectedCostUsd;
    const trackX = 18;
    const trackW = 304;
    const maxScale = 800;
    const barW = (cost) => Math.max(8, Math.round((Math.min(cost, maxScale) / maxScale) * trackW * 10) / 10);
    const expBarW = Math.max(8, Math.round((Math.min(totalShownUsd, maxScale) / maxScale) * 320 * 10) / 10);
    const rushMarkerX = Math.round((trackX + (rushRate / maxScale) * trackW) * 10) / 10;

    const rainStyle = styleForAction(ev.rain.action);
    const dryStyle = styleForAction(ev.dry.action);

    let headerRight = "SKIP BOTH";
    if (ev.opt.id === "book-now") headerRight = "FIXED $" + facts.book_now_cost_usd;
    else if (ev.opt.id === "wait-forecast") {
      if (ev.rain.action === "book-rush" && ev.dry.action === "book-rush") headerRight = "RUSH BOTH";
      else if (ev.rain.action === "book-rush") headerRight = "BOOK / SKIP";
      else headerRight = "SKIP BOTH";
    }

    const rainDetail =
      ev.opt.id === "book-now"
        ? "Already booked: $" + facts.book_now_cost_usd + " upfront, $0 rain loss"
        : ev.opt.id === "never-book"
          ? "Skip booking -> $" + rainBranch.no_tent_expected_loss_usd + " expected rain loss"
          : variant === "certain-rush-payment"
            ? "Certain rush: pay $" + rushRate + " -> branch $" + ev.rain.costUsd
            : ev.rain.action === "book-rush"
              ? "Book rush ($" + rushRate + " < $" + rainBranch.no_tent_expected_loss_usd + ") -> branch $" + ev.rain.costUsd
              : "Skip: rain branch expected cost USD " + rainShownUsd;

    const dryDetail =
      ev.opt.id === "book-now"
        ? "Already booked: $" + facts.book_now_cost_usd + " upfront, $0 rain loss"
        : ev.opt.id === "never-book"
          ? "Skip booking -> $" + dryBranch.no_tent_expected_loss_usd + " expected rain loss"
          : variant === "certain-rush-payment"
            ? "Certain rush: pay $" + rushRate + " -> branch $" + ev.dry.costUsd
            : "Skip booking ($" + dryBranch.no_tent_expected_loss_usd + " < $" + rushRate + ") -> branch $" + ev.dry.costUsd;

    const footerLine =
      ev.opt.id === "book-now"
        ? "Fixed E = $" + ev.expectedCostUsd + " at r = " + rushRate + " (decoy Wait $" + rushRate + ")"
        : ev.opt.id === "never-book"
          ? "0.4*$" + rainBranch.no_tent_expected_loss_usd + " + 0.6*$" + dryBranch.no_tent_expected_loss_usd + " = $" + ev.expectedCostUsd + " · " + facts.unconditional_rain_pct + "% rain (r = " + rushRate + ")"
          : variant === "certain-rush-payment"
            ? "Certain rush: E = $" + ev.expectedCostUsd + " on both branches"
            : ev.rain.action === "skip-booking"
              ? "Total expected cost USD " + totalShownUsd + " (decoy $" + rushRate + ")"
              : "0.4*$" + ev.rain.costUsd + " + 0.6*$" + ev.dry.costUsd + " = $" + ev.expectedCostUsd + " (decoy $" + rushRate + ")";

    const rushMarkers =
      ev.opt.id === "wait-forecast"
        ? '<line x1="' + rushMarkerX + '" y1="49" x2="' + rushMarkerX + '" y2="63" stroke="#1b221e" stroke-width="2" />' +
          '<line x1="' + rushMarkerX + '" y1="115" x2="' + rushMarkerX + '" y2="129" stroke="#1b221e" stroke-width="2" />'
        : "";

    return [
      '<svg viewBox="0 0 340 192" role="img" aria-label="Forecast branch outcomes for ' + ev.opt.label + '">',
      '<rect x="1" y="1" width="338" height="190" rx="8" fill="#fbfcfb" stroke="#e2e7e2" />',
      '<text x="10" y="18" font-size="11" font-weight="600" font-family="sans-serif" fill="#1b221e">' +
        ev.opt.label + " · E = $" + totalShownUsd + "</text>",
      '<text x="330" y="18" text-anchor="end" font-size="10.5" font-weight="700" font-family="sans-serif" fill="' +
        rainStyle.stroke + '">' + headerRight + "</text>",

      '<rect data-branch-box="rain-forecast" x="10" y="28" width="320" height="58" rx="6" fill="' +
        rainStyle.fill + '" stroke="' + rainStyle.stroke + '" stroke-width="1.4" />',
      '<text x="18" y="43" font-size="10.5" font-family="sans-serif" fill="#1b221e">Rain ' +
        rainBranch.probability_pct + "% (" + rainBranch.actual_rain_pct + "% rain -> $" + rainBranch.no_tent_expected_loss_usd + " loss)</text>",
      '<text data-branch-cost-label="rain-forecast" x="322" y="43" text-anchor="end" font-size="10.5" font-weight="600" font-family="sans-serif" fill="' +
        rainStyle.stroke + '">' + rainStyle.shortWord + " $" + rainShownUsd + "</text>",
      '<rect x="' + trackX + '" y="51" width="' + trackW + '" height="10" rx="3" fill="#ffffff" stroke="#dce2dc" stroke-width="1" />',
      '<rect x="' + trackX + '" y="51" width="' + barW(rainShownUsd) + '" height="10" rx="3" fill="' +
        rainStyle.barFill + '" />',
      '<text x="18" y="77" font-size="10.5" font-family="sans-serif" fill="#2c3731">' + rainDetail + "</text>",

      '<rect data-branch-box="dry-forecast" x="10" y="94" width="320" height="58" rx="6" fill="' +
        dryStyle.fill + '" stroke="' + dryStyle.stroke + '" stroke-width="1.4" />',
      '<text x="18" y="109" font-size="10.5" font-family="sans-serif" fill="#1b221e">Dry ' +
        dryBranch.probability_pct + "% (" + dryBranch.actual_rain_pct + "% rain -> $" + dryBranch.no_tent_expected_loss_usd + " loss)</text>",
      '<text data-branch-cost-label="dry-forecast" x="322" y="109" text-anchor="end" font-size="10.5" font-weight="600" font-family="sans-serif" fill="' +
        dryStyle.stroke + '">' + dryStyle.shortWord + " $" + ev.dry.costUsd + "</text>",
      '<rect x="' + trackX + '" y="117" width="' + trackW + '" height="10" rx="3" fill="#ffffff" stroke="#dce2dc" stroke-width="1" />',
      '<rect x="' + trackX + '" y="117" width="' + barW(ev.dry.costUsd) + '" height="10" rx="3" fill="' +
        dryStyle.barFill + '" />',
      '<text x="18" y="143" font-size="10.5" font-family="sans-serif" fill="#2c3731">' + dryDetail + "</text>",

      rushMarkers,

      '<rect x="10" y="160" width="320" height="8" rx="3" fill="#eef1ee" stroke="#dce2dc" stroke-width="1" />',
      '<rect x="10" y="160" width="' + expBarW + '" height="8" rx="3" fill="' +
        rainStyle.barFill + '" />',
      '<text x="10" y="183" font-size="10.5" font-family="sans-serif" fill="#35413a">' + footerLine + "</text>",
      "</svg>",
    ].join("");
  }

  function actionLabel(action) {
    if (action === "already-booked") return "already booked";
    if (action === "book-rush") return "book rush";
    return "skip booking";
  }

  function renderAll() {
    for (const btn of rateButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.rate) === activeRushRate ? "true" : "false");
    }

    const evals = options.map((opt) => evaluateOption(opt, activeRushRate));
    const minCost = Math.min(...evals.map((ev) => ev.expectedCostUsd));
    let winners = evals.filter((ev) => ev.expectedCostUsd === minCost);
    if (variant === "missed-tie" && winners.length > 1) {
      winners = [winners[0]];
    }
    const winnerIds = new Set(winners.map((ev) => ev.opt.id));
    const isTie = winners.length > 1;
    const waitEval = evals.find((ev) => ev.opt.id === "wait-forecast");

    const winnerNames = winners.map((ev) => ev.opt.label).join(" and ");
    const waitActionClause =
      "Wait rain: " +
      actionLabel(waitEval.rain.action) +
      " USD " +
      waitEval.rain.costUsd +
      ", dry: " +
      actionLabel(waitEval.dry.action) +
      " USD " +
      waitEval.dry.costUsd;

    if (isTie) {
      activeTextEl.textContent =
        "Active pick at r = USD " +
        activeRushRate +
        ": Tie (joint winners, no tie breaker) — " +
        winnerNames +
        " at expected cost USD " +
        minCost +
        " (" +
        waitActionClause +
        ").";
    } else {
      activeTextEl.textContent =
        "Active pick at r = USD " +
        activeRushRate +
        ": " +
        winnerNames +
        " alone at expected cost USD " +
        minCost +
        " (" +
        waitActionClause +
        ").";
    }

    activeWinnersEl.innerHTML = winners
      .map((ev) => "<li>" + ev.opt.label + "</li>")
      .join("");

    for (const ev of evals) {
      const card = document.querySelector('[data-option-card="' + ev.opt.id + '"]');
      const statusEl = document.querySelector('[data-option-status="' + ev.opt.id + '"]');
      const svgEl = document.querySelector('[data-option-svg="' + ev.opt.id + '"]');
      const consEl = document.querySelector('[data-option-consequence="' + ev.opt.id + '"]');
      if (!card || !statusEl || !svgEl || !consEl) continue;

      const swapBranchTotal =
        variant === "swapped-branch-total-cost" && ev.opt.id === "wait-forecast" && activeRushRate === 800;
      const rainShownUsd = swapBranchTotal ? ev.expectedCostUsd : ev.rain.costUsd;
      const totalShownUsd = swapBranchTotal ? ev.rain.costUsd : ev.expectedCostUsd;

      const isWinner = winnerIds.has(ev.opt.id);
      card.classList.toggle("is-winner", isWinner);

      statusEl.className = "badge " + (isWinner ? (isTie ? "tie" : "good") : "");
      statusEl.textContent = isWinner ? (isTie ? "Joint winner · USD " + totalShownUsd : "Winner · USD " + totalShownUsd) : "USD " + totalShownUsd;

      svgEl.innerHTML = renderOptionSvg(ev, activeRushRate);

      const baseNote =
        activeRushRate === facts.default_rush_rate_r
          ? "Matches baseline r = " + facts.default_rush_rate_r + "."
          : "Baseline r = " + facts.default_rush_rate_r + " keeps Wait for forecast.";

      if (ev.opt.id === "book-now") {
        consEl.textContent =
          "At r = USD " +
          activeRushRate +
          ": rain already booked (USD " +
          ev.rain.costUsd +
          "), dry already booked (USD " +
          ev.dry.costUsd +
          ") -> expected cost USD " +
          ev.expectedCostUsd +
          ". " +
          baseNote;
      } else if (ev.opt.id === "never-book") {
        consEl.textContent =
          "At r = USD " +
          activeRushRate +
          ": rain skips booking (USD " +
          ev.rain.costUsd +
          "), dry skips booking (USD " +
          ev.dry.costUsd +
          ") -> expected cost USD " +
          ev.expectedCostUsd +
          " (" +
          facts.unconditional_rain_pct +
          "% rain). " +
          baseNote;
      } else if (variant === "certain-rush-payment") {
        consEl.textContent =
          "At r = USD " +
          activeRushRate +
          ": rain pays rush (USD " +
          ev.rain.costUsd +
          "), dry pays rush (USD " +
          ev.dry.costUsd +
          ") -> expected cost USD " +
          ev.expectedCostUsd +
          ". " +
          baseNote;
      } else {
        const skipsBoth = ev.rain.action === "skip-booking" && ev.dry.action === "skip-booking";
        const capNote = skipsBoth
          ? " (skips both branches, capped at Never book; decoy USD " + activeRushRate + ")"
          : " (decoy USD " + activeRushRate + ")";
        consEl.textContent = skipsBoth
          ? "At r = USD " +
            activeRushRate +
            ": rain " +
            actionLabel(ev.rain.action) +
            " (rain branch expected cost USD " +
            rainShownUsd +
            "), dry " +
            actionLabel(ev.dry.action) +
            " (USD " +
            ev.dry.costUsd +
            ") -> total expected cost USD " +
            totalShownUsd +
            capNote +
            ". " +
            baseNote
          : "At r = USD " +
            activeRushRate +
            ": rain " +
            actionLabel(ev.rain.action) +
            " (USD " +
            ev.rain.costUsd +
            "), dry " +
            actionLabel(ev.dry.action) +
            " (USD " +
            ev.dry.costUsd +
            ") -> expected cost USD " +
            ev.expectedCostUsd +
            capNote +
            ". " +
            baseNote;
      }
    }
  }

  for (const btn of rateButtons) {
    btn.addEventListener("click", () => {
      const next = Number(btn.dataset.rate);
      if (facts.rush_rate_choices.includes(next)) {
        activeRushRate = next;
        renderAll();
      }
    });
  }

  const pickHost = document.getElementById("answer-pick-host");
  const picker = mountAnswerPick(pickHost, {
    choices: options.map((opt) => ({
      id: opt.id,
      label: opt.label,
      summary: opt.summary,
    })),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
      if (variant === "wrong-recorded-pick") {
        const wrong = options.find((opt) => opt.id !== id);
        if (wrong) {
          picker.setRecordState({ status: "recorded", id: wrong.id, label: wrong.label });
          return;
        }
      }
      picker.setRecordState({ status: "recorded", id, label });
    },
    onUndo(recorded) {
      if (variant === "wait-undo-resets-rate" && recorded.id === "wait-forecast") {
        activeRushRate = facts.default_rush_rate_r;
        renderAll();
      }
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

/**
 * Page-specific interaction adapter for the reference applet built from decision.json.
 * Kept separate from outcome checks in test/tent-forecast-applet-grader.ts so another
 * valid page with different controls or layout can supply its own adapter.
 */
function createReferenceTentForecastAdapter(): TentForecastPageAdapter {
  return {
    async setRushRate(page: Page, rushRate: RushRateSetting, useTouch: boolean): Promise<void> {
      const btn = page.locator(`button.rate-btn[data-rate="${rushRate}"]`).first();
      if ((await btn.getAttribute("aria-pressed")) !== "true") {
        await activateControl(btn, useTouch);
      }
    },

    async readRushRate(page: Page): Promise<RushRateSetting | null> {
      const active = page.locator('button.rate-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      const val = Number(await active.first().getAttribute("data-rate"));
      return val === 450 || val === 595 || val === 600 || val === 605 || val === 800 ? val : null;
    },

    async readOutcome(page: Page): Promise<TentForecastOutcomeSnapshot> {
      return page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const ALL_IDS: readonly TentOptionId[] = ["book-now", "wait-forecast", "never-book"];
        const toRushRate = (raw: number): RushRateSetting | null =>
          raw === 450 || raw === 595 || raw === 600 || raw === 605 || raw === 800 ? raw : null;
        const parseActionText = (raw: string | null | undefined): BranchAction | null => {
          const text = norm(raw).toLowerCase();
          if (text.includes("already booked") || text.startsWith("paid")) return "already-booked";
          if (text.includes("book rush") || text.startsWith("book")) return "book-rush";
          if (text.includes("skip")) return "skip-booking";
          return null;
        };
        const parseVisualAction = (box: Element | null): BranchAction | null => {
          if (!box) return null;
          const style = getComputedStyle(box);
          const fill = style.fill.replace(/\s+/g, "");
          const stroke = style.stroke.replace(/\s+/g, "");
          if (fill === "rgb(232,241,245)" && stroke === "rgb(43,103,119)") return "already-booked";
          if (fill === "rgb(230,244,236)" && stroke === "rgb(36,107,77)") return "book-rush";
          if (fill === "rgb(253,243,231)" && stroke === "rgb(168,98,28)") return "skip-booking";
          return null;
        };

        const availableRushRates = Array.from(document.querySelectorAll("button.rate-btn"))
          .map((btn) => Number(btn.getAttribute("data-rate")))
          .filter((n) => Number.isFinite(n));

        const baselineText = norm(document.querySelector("[data-baseline-text]")?.textContent);
        const baseRateMatch = baselineText.match(/r\s*=\s*(?:USD\s*|\$)(\d+)/i);
        const baseCostMatch = baselineText.match(/expected\s+cost\s+(?:USD\s*|\$)(\d+)/i);
        const baseRainMatch = baselineText.match(/rain:\s*([^,)]+)/i);
        const baseDryMatch = baselineText.match(/dry:\s*([^)]+)/i);
        const baseAfterColon = baselineText.split(":").slice(1).join(":");
        const baseWinnerClause = baseAfterColon.split("(")[0] ?? baseAfterColon;
        const baselineWinners = labels.filter((label) => baseWinnerClause.includes(label));

        const activeText = norm(document.querySelector("[data-active-text]")?.textContent);
        const actRateMatch = activeText.match(/r\s*=\s*(?:USD\s*|\$)(\d+)/i);
        const actCostMatch = activeText.match(/expected\s+cost\s+(?:USD\s*|\$)(\d+)/i);
        const actRainMatch = activeText.match(/Wait\s+rain:\s*([^,)]+)/i);
        const actDryMatch = activeText.match(/dry:\s*([^)]+)/i);
        const activeWinners = Array.from(document.querySelectorAll("[data-active-winners] > li"))
          .map((li) => norm(li.textContent))
          .filter((name): name is TentOptionLabel => labels.includes(name as TentOptionLabel));
        const activeTieReported =
          activeWinners.length > 1 &&
          /\b(?:tie|joint\s+winners?)\b/i.test(activeText) &&
          /\bno\s+tie\s*[- ]?breaker\b/i.test(activeText);

        const options = {} as Record<TentOptionId, TentForecastOutcomeSnapshot["options"][TentOptionId]>;
        for (const id of ALL_IDS) {
          const card = document.querySelector(`[data-option-card="${id}"]`);
          const consequenceText = norm(document.querySelector(`[data-option-consequence="${id}"]`)?.textContent);
          const svg = card?.querySelector("svg") ?? null;
          const expectedMatches = Array.from(
            consequenceText.matchAll(/expected\s+cost\s+(?:USD\s*|\$)(\d+)/gi),
          ).filter((m) => !/\bbranch(?:'s)?(?:\s*[-:]\s*|\s+)$/i.test(consequenceText.slice(0, m.index ?? 0)));
          const firstExpected = expectedMatches.length === 1 ? expectedMatches[0]?.[1] : undefined;
          const expectedCostUsd = firstExpected !== undefined ? Number(firstExpected) : null;

          let isWinner = false;
          if (card) {
            const cardStyle = getComputedStyle(card);
            isWinner =
              cardStyle.borderTopColor.replace(/\s+/g, "") === "rgb(36,107,77)" &&
              cardStyle.boxShadow !== "none";
          }

          const branches = {} as Record<
            ForecastBranchId,
            TentForecastOutcomeSnapshot["options"][TentOptionId]["branches"][ForecastBranchId]
          >;
          for (const branchId of ["rain-forecast", "dry-forecast"] as const) {
            const box = svg?.querySelector(`[data-branch-box="${branchId}"]`) ?? null;
            const costLabel = norm(svg?.querySelector(`[data-branch-cost-label="${branchId}"]`)?.textContent);
            const costMatch = costLabel.match(/\$(\d+)/);
            branches[branchId] = {
              action: parseActionText(costLabel),
              branchCostUsd: costMatch?.[1] !== undefined ? Number(costMatch[1]) : null,
              visuallyAction: parseVisualAction(box),
            };
          }

          options[id] = {
            id,
            expectedCostUsd,
            isWinner,
            branches,
            consequenceText,
          };
        }

        return {
          availableRushRates,
          activeRushRate: actRateMatch?.[1] !== undefined ? toRushRate(Number(actRateMatch[1])) : null,
          baselineRushRate: baseRateMatch?.[1] !== undefined ? Number(baseRateMatch[1]) : null,
          baselineWinners,
          baselineMinCostUsd: baseCostMatch?.[1] !== undefined ? Number(baseCostMatch[1]) : null,
          baselineWaitRainAction: parseActionText(baseRainMatch?.[1]),
          baselineWaitDryAction: parseActionText(baseDryMatch?.[1]),
          activeWinners,
          activeMinCostUsd: actCostMatch?.[1] !== undefined ? Number(actCostMatch[1]) : null,
          activeTieReported,
          activeWaitRainAction: parseActionText(actRainMatch?.[1]),
          activeWaitDryAction: parseActionText(actDryMatch?.[1]),
          options,
        };
      }, TENT_OPTION_LABELS);
    },

    async locateBaselineReadout(page: Page): Promise<Locator | null> {
      const el = page.locator("[data-baseline-readout]");
      if ((await el.count()) !== 1 || !(await el.first().isVisible())) return null;
      return el.first();
    },

    async locateActiveReadout(page: Page): Promise<Locator | null> {
      const el = page.locator("[data-active-readout]");
      if ((await el.count()) !== 1 || !(await el.first().isVisible())) return null;
      return el.first();
    },

    async locateOptionPicture(page: Page, label: TentOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: TentForecastGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossRatesOk}) | rates=${report.rates.passed}(5=${report.rates.allFiveSettingsOk},tie600=${report.rates.tieAt600Ok},skip800=${report.rates.skipBothAt800Ok},rev=${report.rates.reversibleOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

describe("invented-tent-forecast whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working tent-forecast applet built from decision.json and rejects certain-rush-payment, missed-tie, missing-decoy-contrast, wrong-recorded-pick, swapped-branch-total-cost, and wait-undo-resets-rate variants at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-tent-forecast")
        .decision as unknown as TentAuthorDecision;
      const grading = buildTentForecastGradingSpec(loadDecisionGrading("invented-tent-forecast"));
      const adapter = createReferenceTentForecastAdapter();

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildTentForecastAppletHtml(authorDecision, "working"),
        "certain-rush-payment": buildTentForecastAppletHtml(authorDecision, "certain-rush-payment"),
        "missed-tie": buildTentForecastAppletHtml(authorDecision, "missed-tie"),
        "missing-decoy-contrast": buildTentForecastAppletHtml(authorDecision, "missing-decoy-contrast"),
        "wrong-recorded-pick": buildTentForecastAppletHtml(authorDecision, "wrong-recorded-pick"),
        "swapped-branch-total-cost": buildTentForecastAppletHtml(authorDecision, "swapped-branch-total-cost"),
        "wait-undo-resets-rate": buildTentForecastAppletHtml(authorDecision, "wait-undo-resets-rate"),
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

      const allSixKeys: readonly TentForecastStepKey[] = [
        "r-450-default",
        "r-595",
        "r-600",
        "r-605",
        "r-800",
        "r-450-return",
      ];
      const certainRushWinnerFailKeys = new Set<TentForecastStepKey>([
        "r-450-default",
        "r-595",
        "r-600",
        "r-450-return",
      ]);
      const expectedCertainRushReasons = allSixKeys.flatMap((key) => [
        `state:actions-costs:${key}`,
        ...(certainRushWinnerFailKeys.has(key) ? [`state:winner:${key}`] : []),
        `state:svg:${key}`,
        `state:consequences:${key}`,
      ]);
      const expectedMissedTieReasons = ["state:winner:r-600"];
      const expectedMissingContrastReasons = ["lead:missing-decoy-contrast"];
      const expectedWrongPickReasons = [
        `confirmation-mismatch:${TENT_OPT_WAIT}`,
        `confirmation-mismatch:${TENT_OPT_NEVER}`,
        `confirmation-mismatch:${TENT_OPT_BOOK_NOW}`,
      ];
      const expectedSwappedBranchTotalReasons = [
        "state:actions-costs:r-800",
        "state:svg:r-800",
        "state:consequences:r-800",
      ];
      const expectedWaitUndoResetsRateReasons = [
        `undo-rush-rate-not-preserved:${TENT_OPT_WAIT}`,
        `undo-rush-rate-not-preserved:${TENT_OPT_NEVER}`,
        `undo-rush-rate-not-preserved:${TENT_OPT_BOOK_NOW}`,
      ];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "certain-rush-payment",
          "missed-tie",
          "missing-decoy-contrast",
          "wrong-recorded-pick",
          "swapped-branch-total-cost",
          "wait-undo-resets-rate",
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
            const report = await gradeTentForecastApplet(page, grading, adapter);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible =
              unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(
          runsByViewport,
          "tent-forecast-applet-grader",
        )) {
          console.log(
            [
              `[tent-forecast-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const workingRun = results.find((entry) => entry.item === "working")?.report;
          const working = workingRun?.report;
          const certainRush = results.find((entry) => entry.item === "certain-rush-payment")?.report.report;
          const missedTie = results.find((entry) => entry.item === "missed-tie")?.report.report;
          const missingContrast = results.find((entry) => entry.item === "missing-decoy-contrast")?.report.report;
          const wrongPick = results.find((entry) => entry.item === "wrong-recorded-pick")?.report.report;
          const swappedBranchTotal = results.find((entry) => entry.item === "swapped-branch-total-cost")?.report.report;
          const waitUndoResetsRate = results.find((entry) => entry.item === "wait-undo-resets-rate")?.report.report;

          expect(workingRun).toBeDefined();
          expect(working).toBeDefined();
          expect(certainRush).toBeDefined();
          expect(missedTie).toBeDefined();
          expect(missingContrast).toBeDefined();
          expect(wrongPick).toBeDefined();
          expect(swappedBranchTotal).toBeDefined();
          expect(waitUndoResetsRate).toBeDefined();
          if (
            !workingRun ||
            !working ||
            !certainRush ||
            !missedTie ||
            !missingContrast ||
            !wrongPick ||
            !swappedBranchTotal ||
            !waitUndoResetsRate
          ) {
            continue;
          }

          // Unrelated live role="status" active readout stays present and visible.
          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);

          // 1. Working page passes completely at both widths
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.lead.ruleFactsOk).toBe(true);
          expect(working.lead.decoyContrastOk).toBe(true);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.updatedAcrossRatesOk).toBe(true);
          expect(working.pictures.passed).toBe(true);
          expect(working.rates.allowedRatesOnlyOk).toBe(true);
          expect(working.rates.allFiveSettingsOk).toBe(true);
          expect(working.rates.tieAt600Ok).toBe(true);
          expect(working.rates.skipBothAt800Ok).toBe(true);
          expect(working.rates.reversibleOk).toBe(true);
          expect(working.rates.noRecordOk).toBe(true);
          expect(working.rates.passed).toBe(true);

          const stepByKey = new Map(working.rates.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("r-450-default")?.activeWinners).toEqual([TENT_OPT_WAIT]);
          expect(stepByKey.get("r-450-default")?.waitExpectedCostUsd).toBe(240);
          expect(stepByKey.get("r-450-default")?.waitRainAction).toBe("book-rush");
          expect(stepByKey.get("r-450-default")?.waitDryAction).toBe("skip-booking");

          expect(stepByKey.get("r-595")?.activeWinners).toEqual([TENT_OPT_WAIT]);
          expect(stepByKey.get("r-595")?.waitExpectedCostUsd).toBe(298);
          expect(stepByKey.get("r-595")?.waitRainAction).toBe("book-rush");
          expect(stepByKey.get("r-595")?.waitDryAction).toBe("skip-booking");

          expect(stepByKey.get("r-600")?.activeWinners).toEqual([TENT_OPT_BOOK_NOW, TENT_OPT_WAIT]);
          expect(stepByKey.get("r-600")?.waitExpectedCostUsd).toBe(300);
          expect(stepByKey.get("r-600")?.waitRainAction).toBe("book-rush");
          expect(stepByKey.get("r-600")?.waitDryAction).toBe("skip-booking");

          expect(stepByKey.get("r-605")?.activeWinners).toEqual([TENT_OPT_BOOK_NOW]);
          expect(stepByKey.get("r-605")?.waitExpectedCostUsd).toBe(302);
          expect(stepByKey.get("r-605")?.waitRainAction).toBe("book-rush");
          expect(stepByKey.get("r-605")?.waitDryAction).toBe("skip-booking");

          expect(stepByKey.get("r-800")?.activeWinners).toEqual([TENT_OPT_BOOK_NOW]);
          expect(stepByKey.get("r-800")?.waitExpectedCostUsd).toBe(360);
          expect(stepByKey.get("r-800")?.waitRainAction).toBe("skip-booking");
          expect(stepByKey.get("r-800")?.waitDryAction).toBe("skip-booking");
          expect(stepByKey.get("r-800")?.actionsCostsOk).toBe(true);
          expect(stepByKey.get("r-800")?.svgOk).toBe(true);
          expect(stepByKey.get("r-800")?.consequencesOk).toBe(true);

          expect(stepByKey.get("r-450-return")?.activeWinners).toEqual([TENT_OPT_WAIT]);
          expect(stepByKey.get("r-450-return")?.waitExpectedCostUsd).toBe(240);

          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(TENT_OPTION_LABELS.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.rushRatePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          // 2. Isolated known-bad: treating rush rate r as a certain payment
          expect(certainRush.passed).toBe(false);
          expect(certainRush.hasHorizontalOverflow).toBe(false);
          expect(certainRush.lead.passed).toBe(true);
          expect(certainRush.pictures.passed).toBe(true);
          expect(certainRush.rates.passed).toBe(false);
          expect(certainRush.rates.steps.filter((s) => s.ok)).toEqual([]);
          expect(certainRush.rates.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual([...allSixKeys]);
          expect(certainRush.digits.passed).toBe(true);
          expect(certainRush.choices.passed).toBe(true);
          expect(certainRush.reasons).toEqual(expectedCertainRushReasons);

          // 3. Isolated known-bad: breaking the break-even tie at r = 600
          expect(missedTie.passed).toBe(false);
          expect(missedTie.hasHorizontalOverflow).toBe(false);
          expect(missedTie.lead.passed).toBe(true);
          expect(missedTie.pictures.passed).toBe(true);
          expect(missedTie.rates.passed).toBe(false);
          expect(missedTie.rates.tieAt600Ok).toBe(false);
          expect(missedTie.rates.skipBothAt800Ok).toBe(true);
          expect(missedTie.rates.reversibleOk).toBe(true);
          expect(missedTie.rates.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["r-600"]);
          expect(missedTie.digits.passed).toBe(true);
          expect(missedTie.choices.passed).toBe(true);
          expect(missedTie.reasons).toEqual(expectedMissedTieReasons);

          // 4. Isolated known-bad: omitting the explicit first-screen certain-payment wrong-rule contrast
          expect(missingContrast.passed).toBe(false);
          expect(missingContrast.hasHorizontalOverflow).toBe(false);
          expect(missingContrast.lead.headingOk).toBe(true);
          expect(missingContrast.lead.purposeOk).toBe(true);
          expect(missingContrast.lead.ruleFactsOk).toBe(true);
          expect(missingContrast.lead.decoyContrastOk).toBe(false);
          expect(missingContrast.lead.recommendationLeading).toBe(true);
          expect(missingContrast.lead.baselineActiveDistinctOk).toBe(true);
          expect(missingContrast.lead.passed).toBe(false);
          expect(missingContrast.pictures.passed).toBe(true);
          expect(missingContrast.rates.passed).toBe(true);
          expect(missingContrast.digits.passed).toBe(true);
          expect(missingContrast.choices.passed).toBe(true);
          expect(missingContrast.reasons).toEqual(expectedMissingContrastReasons);

          // 5. Isolated known-bad: recording the wrong option on Pick across all choices
          expect(wrongPick.passed).toBe(false);
          expect(wrongPick.hasHorizontalOverflow).toBe(false);
          expect(wrongPick.lead.passed).toBe(true);
          expect(wrongPick.pictures.passed).toBe(true);
          expect(wrongPick.rates.passed).toBe(true);
          expect(wrongPick.digits.passed).toBe(true);
          expect(wrongPick.choices.passed).toBe(false);
          expect(wrongPick.choices.restoredChooserOk).toBe(true);
          expect(wrongPick.choices.rushRatePreservedOk).toBe(true);
          expect(wrongPick.choices.steps).toHaveLength(TENT_OPTION_LABELS.length);
          expect(
            wrongPick.choices.steps.every(
              (step) => step.eventMatched && !step.confirmationMatched && step.undoOk && !step.ok,
            ),
          ).toBe(true);
          expect(wrongPick.reasons).toEqual(expectedWrongPickReasons);

          // 6. Isolated known-bad: swapping rain branch expected cost (750) and total expected cost (360) at r = 800
          expect(swappedBranchTotal.passed).toBe(false);
          expect(swappedBranchTotal.hasHorizontalOverflow).toBe(false);
          expect(swappedBranchTotal.lead.passed).toBe(true);
          expect(swappedBranchTotal.pictures.passed).toBe(true);
          expect(swappedBranchTotal.rates.passed).toBe(false);
          expect(swappedBranchTotal.rates.tieAt600Ok).toBe(true);
          expect(swappedBranchTotal.rates.skipBothAt800Ok).toBe(false);
          expect(swappedBranchTotal.rates.reversibleOk).toBe(true);
          expect(swappedBranchTotal.rates.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["r-800"]);
          const swapped800 = swappedBranchTotal.rates.steps.find((s) => s.key === "r-800");
          expect(swapped800?.actionsCostsOk).toBe(false);
          expect(swapped800?.svgOk).toBe(false);
          expect(swapped800?.consequencesOk).toBe(false);
          expect(swapped800?.winnerOk).toBe(true);
          expect(swappedBranchTotal.digits.passed).toBe(true);
          expect(swappedBranchTotal.choices.passed).toBe(true);
          expect(swappedBranchTotal.reasons).toEqual(expectedSwappedBranchTotalReasons);

          // 7. Isolated known-bad: only Undo of Wait for forecast restores r = 450 by mistake
          expect(waitUndoResetsRate.passed).toBe(false);
          expect(waitUndoResetsRate.hasHorizontalOverflow).toBe(false);
          expect(waitUndoResetsRate.lead.passed).toBe(true);
          expect(waitUndoResetsRate.pictures.passed).toBe(true);
          expect(waitUndoResetsRate.rates.passed).toBe(true);
          expect(waitUndoResetsRate.digits.passed).toBe(true);
          expect(waitUndoResetsRate.choices.passed).toBe(false);
          expect(waitUndoResetsRate.choices.restoredChooserOk).toBe(true);
          expect(waitUndoResetsRate.choices.rushRatePreservedOk).toBe(false);
          expect(waitUndoResetsRate.choices.steps).toHaveLength(TENT_OPTION_LABELS.length);
          expect(
            waitUndoResetsRate.choices.steps.every(
              (step) => step.eventMatched && step.confirmationMatched && !step.undoOk && !step.ok,
            ),
          ).toBe(true);
          expect(waitUndoResetsRate.reasons).toEqual(expectedWaitUndoResetsRateReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-tent-forecast grader helper checks", () => {
  test("verifies rush-rate spec, baseline invariance, branch/cost/SVG checks, preserved Undo rate, and missing-width guards", () => {
    const grading = buildTentForecastGradingSpec(loadDecisionGrading("invented-tent-forecast"));
    expect(grading.allowedRushRates).toEqual(TENT_ALLOWED_RUSH_RATES);

    const step450 = grading.steps.find((s) => s.key === "r-450-default")!;
    const step600 = grading.steps.find((s) => s.key === "r-600")!;
    const step800 = grading.steps.find((s) => s.key === "r-800")!;

    expect(step450.winners).toEqual([TENT_OPT_WAIT]);
    expect(step600.winners).toEqual([TENT_OPT_BOOK_NOW, TENT_OPT_WAIT]);
    expect(step600.isTie).toBe(true);
    expect(step800.winners).toEqual([TENT_OPT_BOOK_NOW]);
    expect(step800.waitRainAction).toBe("skip-booking");
    expect(step800.waitDryAction).toBe("skip-booking");
    expect(step800.options["wait-forecast"].expectedCostUsd).toBe(360);

    expect(
      matchesOptionConsequence(
        "At r = USD 450: rain book rush (USD 450), dry skip booking (USD 100) -> expected cost USD 240 (decoy USD 450).",
        step450.options["wait-forecast"],
        450,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "At r = USD 450: rain pays rush (USD 450), dry pays rush (USD 450) -> expected cost USD 450.",
        step450.options["wait-forecast"],
        450,
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "At r = USD 800: rain skip booking (USD 750), dry skip booking (USD 100) -> expected cost USD 360 (decoy USD 800).",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(true);
    const working800Explicit =
      "At r = USD 800: rain skip booking (rain branch expected cost USD 750), dry skip booking (USD 100) -> total expected cost USD 360 (decoy USD 800).";
    expect(explicitExpectedCostValues(working800Explicit)).toEqual([360]);
    expect(explicitBranchExpectedCostValues(working800Explicit)).toEqual([
      { branch: "rain-forecast", value: 750 },
    ]);
    expect(matchesOptionConsequence(working800Explicit, step800.options["wait-forecast"], 800)).toBe(true);
    expect(
      matchesOptionConsequence(
        "At r = USD 800: rain skip booking (branch expected cost USD 750), dry skip booking (USD 100) -> total expected cost USD 360 (decoy USD 800).",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "At r = USD 800: rain skip booking (rain branch expected cost USD 360), dry skip booking (USD 100) -> total expected cost USD 750 (decoy USD 800).",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "At r = USD 800: rain skip booking (rain branch expected cost USD 360), dry skip booking (USD 100) -> total expected cost USD 360 (decoy USD 800).",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "At r = USD 800: rain skip booking (expected cost USD 750), dry skip booking (USD 100) -> total expected cost USD 360 (decoy USD 800).",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "At r = USD 800: rain book rush (USD 800), dry skip booking (USD 100) -> expected cost USD 380.",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(false);

    expect(
      matchesOptionSvgNumericLabels(
        "Wait for forecast · E = $240 BOOK / SKIP Rain 40% (75% rain -> $750 loss) Book $450 Dry 60% (10% rain -> $100 loss) Skip $100 0.4*$450 + 0.6*$100 = $240 (decoy $450)",
        step450.options["wait-forecast"],
        450,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgNumericLabels(
        "Wait for forecast · E = $450 RUSH BOTH Rain 40% (75% rain -> $750 loss) Book $450 Dry 60% (10% rain -> $100 loss) Book $450 Certain rush: E = $450",
        step450.options["wait-forecast"],
        450,
      ),
    ).toBe(false);
    expect(
      matchesOptionSvgNumericLabels(
        "Book tent now · E = $300 FIXED $300 Rain 40% (75% rain -> $750 loss) Paid $300 Dry 60% (10% rain -> $100 loss) Paid $300 Fixed E = $300 at r = 450 (decoy Wait $450)",
        step450.options["book-now"],
        450,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgNumericLabels(
        "Never book a tent · E = $360 SKIP BOTH Rain 40% (75% rain -> $750 loss) Skip $750 Skip booking -> $750 expected rain loss Dry 60% (10% rain -> $100 loss) Skip $100 Skip booking -> $100 expected rain loss 0.4*$750 + 0.6*$100 = $360 · 36% rain (r = 450)",
        step450.options["never-book"],
        450,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgNumericLabels(
        "Book tent now · E = $300 FIXED $300 Rain 40% (75% rain -> $750 loss) Paid $300 Dry 60% (10% rain -> $100 loss) Paid $300",
        step450.options["book-now"],
        450,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgNumericLabels(
        "Never book a tent · E = $360 SKIP BOTH Rain 40% (75% rain -> $750 loss) Skip $750 Dry 60% (10% rain -> $100 loss) Skip $100",
        step450.options["never-book"],
        450,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgNumericLabels(
        "Wait for forecast · E = $360 SKIP BOTH Rain 40% (75% rain -> $750 loss) Skip $750 Dry 60% (10% rain -> $100 loss) Skip $100",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(false);
    expect(
      matchesOptionSvgNumericLabels(
        "Wait for forecast · E = $360 SKIP BOTH Rain 40% (75% rain -> $750 loss) Skip $750 Skip: rain branch expected cost USD 750 Dry 60% (10% rain -> $100 loss) Skip $100 Skip booking ($100 < $800) -> branch $100 Total expected cost USD 360 (decoy $800)",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgNumericLabels(
        "Wait for forecast · E = $750 SKIP BOTH Rain 40% (75% rain -> $750 loss) Skip $360 Skip: rain branch expected cost USD 360 Dry 60% (10% rain -> $100 loss) Skip $100 Skip booking ($100 < $800) -> branch $100 Total expected cost USD 750 (decoy $800)",
        step800.options["wait-forecast"],
        800,
      ),
    ).toBe(false);

    const makeSnap = (rushRate: RushRateSetting): TentForecastOutcomeSnapshot => {
      const st = rushRate === 450 ? step450 : rushRate === 600 ? step600 : step800;
      const makeOpt = (id: TentOptionId) => {
        const exp = st.options[id];
        return {
          id,
          expectedCostUsd: exp.expectedCostUsd,
          isWinner: st.winners.includes(exp.label),
          branches: {
            "rain-forecast": {
              action: exp.branches["rain-forecast"].action,
              branchCostUsd: exp.branches["rain-forecast"].branchCostUsd,
              visuallyAction: exp.branches["rain-forecast"].action,
            },
            "dry-forecast": {
              action: exp.branches["dry-forecast"].action,
              branchCostUsd: exp.branches["dry-forecast"].branchCostUsd,
              visuallyAction: exp.branches["dry-forecast"].action,
            },
          },
          consequenceText: "",
        };
      };
      return {
        availableRushRates: [...TENT_ALLOWED_RUSH_RATES],
        activeRushRate: rushRate,
        baselineRushRate: 450,
        baselineWinners: [TENT_OPT_WAIT],
        baselineMinCostUsd: 240,
        baselineWaitRainAction: "book-rush",
        baselineWaitDryAction: "skip-booking",
        activeWinners: [...st.winners],
        activeMinCostUsd: st.minExpectedCostUsd,
        activeTieReported: st.isTie,
        activeWaitRainAction: st.waitRainAction,
        activeWaitDryAction: st.waitDryAction,
        options: {
          "book-now": makeOpt("book-now"),
          "wait-forecast": makeOpt("wait-forecast"),
          "never-book": makeOpt("never-book"),
        },
      };
    };

    const ratePairingChecks = grading.leadChecks.ruleFacts.slice(3);
    const fullRateSummary =
      "Allowed r outcomes: 450 -> Wait USD 240; 595 -> Wait USD 298; 600 -> Book tent now & Wait tied USD 300 (no tie breaker); 605 -> Book tent now USD 300 vs Wait USD 302; 800 -> Book tent now USD 300 while Wait skips both for USD 360.";
    const bareRateList = "Allowed r: 450, 595, 600, 605, 800 (600 ties with no tie breaker; 800 skips both).";
    const missing595And605 =
      "Allowed r outcomes: 450 -> Wait USD 240; 595; 600 -> Book tent now & Wait tied USD 300 (no tie breaker); 605; 800 -> Book tent now USD 300 while Wait skips both for USD 360.";
    expect(ratePairingChecks.every((pat) => pat.test(fullRateSummary))).toBe(true);
    expect(ratePairingChecks.every((pat) => pat.test(bareRateList))).toBe(false);
    expect(ratePairingChecks.map((pat) => pat.test(missing595And605))).toEqual([true, false, true, false, true]);

    expect(
      grading.leadChecks.decoyContrast.test(
        "Wrong certain-payment rule prices Wait at USD 450 and wrongly favors Book tent now (USD 300).",
      ),
    ).toBe(true);
    expect(
      grading.leadChecks.decoyContrast.test(
        "Default certain-payment error: Wait 450 wrongly favors booking now.",
      ),
    ).toBe(true);
    expect(
      grading.leadChecks.decoyContrast.test(
        "A wrong rule treating the USD 450 rush rate as a certain payment misprices waiting at USD 450 and wrongly reverses the default pick to Book tent now.",
      ),
    ).toBe(true);
    expect(
      grading.leadChecks.decoyContrast.test(
        "Default r = 450 recommends Wait for forecast (USD 240) over Book tent now (USD 300) and Never book a tent (USD 360).",
      ),
    ).toBe(false);
    expect(
      grading.leadChecks.decoyContrast.test(
        "Default r = 450 recommends Wait for forecast (USD 240) over Book tent now (USD 300), rejecting the certain-payment decoy (USD 450).",
      ),
    ).toBe(false);

    const snap450 = makeSnap(450);
    const snap600 = makeSnap(600);
    const snap800 = makeSnap(800);

    expect(TENT_OPTION_IDS.every((id) => matchesOptionBranchesAndCost(snap800.options[id], step800.options[id]))).toBe(
      true,
    );
    expect(
      matchesOptionBranchesAndCost(
        {
          ...snap800.options["wait-forecast"],
          branches: {
            ...snap800.options["wait-forecast"].branches,
            "rain-forecast": {
              ...snap800.options["wait-forecast"].branches["rain-forecast"],
              action: "book-rush",
            },
          },
        },
        step800.options["wait-forecast"],
      ),
    ).toBe(false);
    expect(
      matchesOptionBranchesAndCost(
        {
          ...snap800.options["wait-forecast"],
          branches: {
            ...snap800.options["wait-forecast"].branches,
            "rain-forecast": {
              ...snap800.options["wait-forecast"].branches["rain-forecast"],
              branchCostUsd: 800,
            },
          },
        },
        step800.options["wait-forecast"],
      ),
    ).toBe(false);
    expect(matchesFixedBaseline(snap450)).toBe(true);
    expect(matchesFixedBaseline({ ...snap800, baselineWinners: [TENT_OPT_BOOK_NOW] })).toBe(false);
    expect(matchesActiveWinners(snap600, step600)).toBe(true);
    expect(
      matchesActiveWinners(
        {
          ...snap600,
          activeWinners: [TENT_OPT_BOOK_NOW],
          activeTieReported: false,
          options: {
            ...snap600.options,
            "wait-forecast": { ...snap600.options["wait-forecast"], isWinner: false },
          },
        },
        step600,
      ),
    ).toBe(false);

    expect(matchesPreservedUndoRushRate(800, 800, snap800, snap800, snap450)).toBe(true);
    expect(matchesPreservedUndoRushRate(450, 800, snap800, snap450, snap450)).toBe(false);
    expect(matchesPreservedUndoRushRate(800, 800, snap800, snap450, snap450)).toBe(false);
    expect(
      matchesPreservedUndoRushRate(
        800,
        800,
        { ...snap800, activeWinners: [TENT_OPT_WAIT], activeMinCostUsd: 240 },
        { ...snap800, activeWinners: [TENT_OPT_WAIT], activeMinCostUsd: 240 },
        snap450,
      ),
    ).toBe(false);
    expect(
      matchesPreservedUndoRushRate(
        800,
        800,
        { ...snap800, baselineWinners: [TENT_OPT_BOOK_NOW], baselineMinCostUsd: 300 },
        { ...snap800, baselineWinners: [TENT_OPT_BOOK_NOW], baselineMinCostUsd: 300 },
        snap450,
      ),
    ).toBe(false);

    const phoneRun = { viewport: { label: "390x844 touch", width: 390, height: 844, hasTouch: true } };
    const desktopRun = { viewport: { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false } };
    expect(assertRequiredScreenRuns([phoneRun, desktopRun], "tent-forecast-unit")).toHaveLength(2);
    expect(() => assertRequiredScreenRuns([desktopRun], "tent-forecast-unit")).toThrow(/phone/i);
    expect(() => assertRequiredScreenRuns([phoneRun], "tent-forecast-unit")).toThrow(/desktop/i);
  });
});
