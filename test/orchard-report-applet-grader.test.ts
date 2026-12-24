import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  guardRequiredScreenRuns,
  runViewportCasesConcurrently,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  ORCHARD_OPT_FIELD,
  ORCHARD_OPT_LAB,
  ORCHARD_OPT_NONE,
  ORCHARD_OPTION_LABELS,
  baselineMatchesFixed,
  branchActionPattern,
  breakdownPattern,
  buildOrchardGradingSpec,
  computeExpectedState,
  countPattern,
  gapMatchesState,
  gradeOrchardReportApplet,
  matchesOptionActions,
  matchesOptionConsequence,
  matchesOptionCosts,
  matchesOptionCounts,
  matchesOptionSvgLabels,
  matchesPreservedUndoState,
  mistakeTotals,
  pricePattern,
  usdPattern,
  winnerMatchesState,
  type CreditPrice,
  type OrchardGradeReport,
  type OrchardOptionLabel,
  type OrchardOptionOutcomeSnapshot,
  type OrchardOutcomeSnapshot,
  type OrchardPageAdapter,
  type OrchardStateExpectation,
  type SeasonAction,
} from "./orchard-report-applet-grader.ts";

type AppletVariant = "working" | "ignore-fees" | "perfect-reports" | "ignore-readings" | "stale-picture";

interface OrchardAuthorOption {
  id: string;
  label: string;
  credits: number;
  uses_report: boolean;
  warn_given_frost_pct: number | null;
  warn_given_frost_free_pct: number | null;
}

interface OrchardAuthorDecision {
  what_it_is_for: { quote: string };
  facts: {
    orchard: string;
    hypothetical_seasons: number;
    frost_prior_pct: number;
    frost_free_prior_pct: number;
    frost_seasons_of_200: number;
    frost_free_seasons_of_200: number;
    cover_cost_usd: number;
    skip_frost_loss_usd: number;
    credit_price_choices_usd: CreditPrice[];
    default_credit_price_usd: CreditPrice;
    free_perfect_foresight_usd: number;
  };
  options: OrchardAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: CreditPrice; choices: CreditPrice[] }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: string[][] }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
}

const CASE_ID = "invented-orchard-report";
const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildOrchardReportAppletHtml(decision: OrchardAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const priceInput = decision.changeable_inputs.find((c) => c.id === "credit_price_usd");
  const ids = ["no-report", "field-report", "lab-report"];
  if (
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !priceInput ||
    !ids.every((id) => decision.options.some((o) => o.id === id))
  ) {
    throw new Error(`${CASE_ID} author input is missing its three plans or the credit_price_usd control`);
  }
  const defaultPrice = priceInput.base;
  const recommendedOpt = decision.options.find((o) => o.label === optionsBlock.recommended);
  if (!recommendedOpt) throw new Error(`${CASE_ID} recommended plan is not one of its options`);

  const priceButtonsHtml = priceInput.choices
    .map(
      (val) =>
        `<button type="button" class="price-btn" data-price="${val}" aria-pressed="${val === defaultPrice ? "true" : "false"}">USD ${val}/credit</button>`,
    )
    .join("");

  const optionCardsHtml = decision.options
    .map(
      (opt) => `<article class="option-card" role="group" aria-label="${escapeHtml(opt.label)}" data-opt-card="${escapeHtml(opt.id)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="opt-svg" data-opt-svg="${escapeHtml(opt.id)}"></div>
        <p class="opt-metrics" data-opt-metrics="${escapeHtml(opt.id)}"></p>
        <p class="opt-consequence" data-opt-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    defaultPrice,
    priceChoices: priceInput.choices,
    recommendedId: recommendedOpt.id,
    facts: decision.facts,
    options: decision.options.map((o) => ({
      id: o.id,
      label: o.label,
      credits: o.credits,
      usesReport: o.uses_report,
      warnFrostPct: o.warn_given_frost_pct,
      warnFrostFreePct: o.warn_given_frost_free_pct,
    })),
  };

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link rel="icon" href="data:," />
<title>${escapeHtml(decision.card.title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 6px 10px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 4px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14px; line-height: 1.2; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 4px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 10.5px; line-height: 1.22; }
  .lead-facts { display: grid; gap: 3px; padding: 5px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 10.5px; line-height: 1.22; }
  .lead-facts p { margin: 0; overflow-wrap: anywhere; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .price-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .price-group legend { font-size: 11px; font-weight: 600; color: #46534b; padding: 0; }
  .price-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .price-btn { min-height: 34px; padding: 4px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .price-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 5px; min-width: 0; }
  .readout-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box p { margin: 0; font-size: 10.5px; line-height: 1.22; overflow-wrap: anywhere; }
  .winner-list { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11px; font-weight: 600; }
  .options { display: grid; gap: 8px; min-width: 0; }
  .option-card { padding: 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .option-card.is-winner { border-color: #246b4d; box-shadow: inset 3px 0 0 #246b4d; }
  .option-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; }
  .opt-svg { width: 100%; min-width: 0; }
  .opt-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .opt-metrics { margin: 0; font-size: 11px; color: #35413a; overflow-wrap: anywhere; }
  .opt-consequence { margin: 0; font-size: 12px; color: #1b221e; line-height: 1.32; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .options { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo;</blockquote>
    <div class="lead-facts">
      <p data-lead-facts></p>
      <p data-lead-recommendation></p>
      <p data-lead-flips></p>
      <p data-lead-mistakes></p>
    </div>
  </header>

  <section class="controls" aria-label="Credit price setting and recommendation comparison">
    <fieldset class="price-group">
      <legend>${escapeHtml(priceInput.label)}</legend>
      <div class="price-row">${priceButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box is-baseline" data-baseline-readout>
        <p data-baseline-summary></p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <p data-active-summary></p>
        <ul class="winner-list" data-active-winners></ul>
      </div>
    </div>
  </section>

  <section class="options" aria-label="Per-plan season outcomes and expected cost pictures with live consequences">
    ${optionCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your frost report plan">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultPrice, priceChoices, recommendedId, facts, options } = DATA;
  const MISTAKES = ["ignore-fees", "perfect-reports", "ignore-readings"];
  const seasons = facts.hypothetical_seasons;
  const frost = facts.frost_seasons_of_200;
  const frostFree = facts.frost_free_seasons_of_200;
  let currentPrice = defaultPrice;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  const cheaper = (n, frostHits) => (n * facts.cover_cost_usd < frostHits * facts.skip_frost_loss_usd ? "cover" : "skip");

  // Each mistake applies only at the default price, so the decoys never tie at USD 10 or USD 30 per credit.
  function evaluatePlans(price, mistake) {
    const plans = options.map((o) => {
      if (!o.usesReport) {
        const action = cheaper(seasons, frost);
        const cover = action === "cover" ? (seasons * facts.cover_cost_usd) / seasons : 0;
        const loss = action === "skip" ? (frost * facts.skip_frost_loss_usd) / seasons : 0;
        return { ...o, always: action, cover, loss, fee: 0, total: cover + loss };
      }
      const perfect = mistake === "perfect-reports";
      const warnFrost = perfect ? frost : (frost * o.warnFrostPct) / 100;
      const warnFrostFree = perfect ? 0 : (frostFree * o.warnFrostFreePct) / 100;
      const clearFrost = frost - warnFrost;
      const clearFrostFree = frostFree - warnFrostFree;
      const warn = warnFrost + warnFrostFree;
      const clear = clearFrost + clearFrostFree;
      const onWarn = mistake === "ignore-readings" ? "cover" : cheaper(warn, warnFrost);
      const onClear = mistake === "ignore-readings" ? "cover" : cheaper(clear, clearFrost);
      const covered = (onWarn === "cover" ? warn : 0) + (onClear === "cover" ? clear : 0);
      const missed = (onWarn === "skip" ? warnFrost : 0) + (onClear === "skip" ? clearFrost : 0);
      const cover = (covered * facts.cover_cost_usd) / seasons;
      const loss = (missed * facts.skip_frost_loss_usd) / seasons;
      const fee = mistake === "ignore-fees" ? 0 : o.credits * price;
      return { ...o, warn, warnFrost, warnFrostFree, clear, clearFrost, clearFrostFree, onWarn, onClear, cover, loss, fee, total: cover + loss + fee };
    });
    const ranked = [...plans].sort((a, b) => a.total - b.total);
    const winner = ranked[0];
    const runnerUp = ranked[1];
    for (const p of plans) p.gap = p === winner ? runnerUp.total - winner.total : p.total - winner.total;
    return { price, plans, winner, runnerUp };
  }

  const liveMistake = (price) => (price === defaultPrice && MISTAKES.includes(variant) ? variant : "working");
  const quad = (p) => "cover USD " + p.cover + " + loss USD " + p.loss + " + fee USD " + p.fee + " = total USD " + p.total;
  const perCredit = (price) => "USD " + price + "/credit";
  const byId = (result, id) => result.plans.find((p) => p.id === id);

  function renderLead() {
    const at = (price) => evaluatePlans(price, "working");
    const base = at(defaultPrice);
    const [none, field, lab] = base.plans;
    const prices = priceChoices.map((p) => "USD " + p + (p === defaultPrice ? " (default)" : ""));
    document.querySelector("[data-lead-facts]").textContent =
      facts.orchard + " across " + seasons + " hypothetical seasons: " + frost + " frost (" + facts.frost_prior_pct + "%) and " +
      frostFree + " frost-free (" + facts.frost_free_prior_pct + "%), no rounded odds. Cover always costs USD " +
      facts.cover_cost_usd + " and prevents all loss; skip loses USD " + facts.skip_frost_loss_usd +
      " only on frost. Warning rates are conditional on actual weather, not frost odds given a warning: " +
      [field, lab]
        .map((p) => p.label + " (" + p.credits + (p.credits === 1 ? " credit" : " credits") + ") warns on " + p.warnFrostPct +
          "% of frost and " + p.warnFrostFreePct + "% of frost-free seasons")
        .join("; ") +
      "; clear otherwise. " + none.label + " is " + none.credits + " credits. Credits are price units only at " +
      prices.slice(0, -1).join(", ") + " or " + prices[prices.length - 1] + " per credit, paid once regardless of reading. " +
      "Free perfect foresight (USD " + facts.free_perfect_foresight_usd + ") is reference only.";
    const others = base.plans.filter((p) => p !== base.winner).sort((a, b) => a.gap - b.gap);
    document.querySelector("[data-lead-recommendation]").textContent =
      "Recommended at the default " + perCredit(defaultPrice) + ": " + base.winner.label + " \\u2014 " + quad(base.winner) + "; " +
      others.map((p) => p.label + " " + quad(p) + " (USD " + p.gap + " more)").join("; ") + ".";
    const flipText = priceChoices
      .filter((price) => price !== defaultPrice)
      .map((price) => {
        const r = at(price);
        return "at " + perCredit(price) + " " + r.winner.label + " wins \\u2014 " + quad(r.winner) + ", USD " + r.winner.gap +
          " below " + r.runnerUp.label;
      })
      .join("; ");
    document.querySelector("[data-lead-flips]").textContent = "Flips: " + flipText + ".";
    const mistakeNames = {
      "ignore-fees": "ignoring fees",
      "perfect-reports": "assuming paid reports perfect",
      "ignore-readings": "paying then ignoring readings",
    };
    document.querySelector("[data-lead-mistakes]").textContent =
      "Mistakes at " + perCredit(defaultPrice) + " (" + base.plans.map((p) => p.label).join(" / ") + " total USD): " +
      MISTAKES.map((m) => {
        const r = evaluatePlans(defaultPrice, m);
        const still = r.winner.id === base.winner.id ? ", where " + r.winner.label + " falsely still wins" : "";
        return mistakeNames[m] + " " + r.plans.map((p) => p.total).join(" / ") + still;
      }).join("; ") +
      ".";
    document.querySelector("[data-baseline-summary]").textContent =
      "Baseline recommendation (" + perCredit(defaultPrice) + ", default): " + base.winner.label + " \\u2014 " + quad(base.winner) +
      "; USD " + base.winner.gap + " below runner-up " + base.runnerUp.label + ".";
  }

  const T = (x, y, text, opts) => {
    const o = opts || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || "start") + '" font-size="10.5"' +
      (o.bold ? ' font-weight="600"' : "") + ' fill="' + (o.fill || "#1e293b") + '">' + esc(text) + "</text>";
  };
  const n1 = (v) => Number(Math.max(0, v).toFixed(1));
  const R = (x, y, w, h, fill) =>
    '<rect x="' + n1(x) + '" y="' + y + '" width="' + n1(w) + '" height="' + h + '" rx="2" fill="' + fill + '" />';
  const frame = (w, h, isWinner) =>
    '<rect x="2" y="2" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="6" fill="' + (isWinner ? "#f0fdf4" : "#fbfcfb") +
    '" stroke="' + (isWinner ? "#246b4d" : "#94a3b8") + '" stroke-width="1.3" />';
  const seasonScale = 312 / seasons;

  function costRows(p, y) {
    const s = 312 / Math.max(300, p.total);
    const fee = p.credits > 0 ? "(" + p.credits + " \\u00d7 USD " + currentPrice + ")" : "(no fee)";
    return (
      R(14, y, p.cover * s, 12, "#2563eb") +
      R(14 + p.cover * s, y, p.loss * s, 12, "#dc2626") +
      R(14 + (p.cover + p.loss) * s, y, p.fee * s, 12, "#d97706") +
      T(10, y + 28, "cover USD " + p.cover + " \\u00b7 loss USD " + p.loss + " \\u00b7 fee USD " + p.fee) +
      T(10, y + 46, "expected total USD " + p.total + " " + fee, { bold: true })
    );
  }

  const branchLabel = (name, n, f, ff, action) => name + " " + n + " = " + f + " frost + " + ff + " frost-free \\u2192 " + action;

  function noReportSvg(p, isWinner) {
    return (
      '<svg viewBox="0 0 340 170" role="img" aria-label="' + esc(p.label) + ' prior-only season picture">' +
      frame(340, 170, isWinner) +
      T(10, 18, "No reading \\u00b7 " + seasons + " seasons, " + p.always + " always", { bold: true }) +
      R(14, 26, frost * seasonScale, 14, "#93c5fd") +
      R(14 + frost * seasonScale, 26, frostFree * seasonScale, 14, "#d1fae5") +
      T(10, 54, frost + " frost (" + facts.frost_prior_pct + "%)") +
      T(330, 54, frostFree + " frost-free (" + facts.frost_free_prior_pct + "%)", { anchor: "end" }) +
      R(14, 62, p.always === "cover" ? 312 : 0, 10, "#2563eb") +
      T(10, 88, "Cover always: all " + seasons + " seasons covered") +
      T(10, 106, "Skip always would lose USD " + (frost * facts.skip_frost_loss_usd) / seasons + " a season", { fill: "#b91c1c" }) +
      costRows(p, 114) +
      "</svg>"
    );
  }

  function fieldSvg(p, isWinner) {
    return (
      '<svg viewBox="0 0 340 154" role="img" aria-label="' + esc(p.label) + ' warn and clear season picture">' +
      frame(340, 154, isWinner) +
      T(10, 18, p.label + " \\u00b7 " + p.credits + " credit \\u00b7 " + seasons + " seasons", { bold: true }) +
      R(14, 26, p.warnFrost * seasonScale, 14, "#93c5fd") +
      R(14 + p.warnFrost * seasonScale, 26, p.warnFrostFree * seasonScale, 14, "#d1fae5") +
      T(10, 54, branchLabel("Warn", p.warn, p.warnFrost, p.warnFrostFree, p.onWarn)) +
      R(14, 62, p.clearFrost * seasonScale, 14, "#93c5fd") +
      R(14 + p.clearFrost * seasonScale, 62, p.clearFrostFree * seasonScale, 14, "#d1fae5") +
      T(10, 90, branchLabel("Clear", p.clear, p.clearFrost, p.clearFrostFree, p.onClear)) +
      costRows(p, 98) +
      "</svg>"
    );
  }

  function labSvg(p, isWinner) {
    const cell = (x, y, n, word, fill) => R(x, y, 112, 20, fill) + T(x + 6, y + 14, n + " " + word);
    const fate = (action, hit) => (action === "cover" ? (hit ? "covered" : "false alarms") : hit ? "missed" : "skipped");
    return (
      '<svg viewBox="0 0 340 184" role="img" aria-label="' + esc(p.label) + ' weather by reading matrix">' +
      frame(340, 184, isWinner) +
      T(10, 18, p.label + " \\u00b7 " + p.credits + " credits \\u00b7 " + seasons + " seasons", { bold: true }) +
      T(102, 36, "Warn") +
      T(220, 36, "Clear") +
      T(10, 56, "Frost " + frost) +
      T(10, 80, "Frost-free " + frostFree) +
      cell(96, 42, p.warnFrost, fate(p.onWarn, true), "#dbeafe") +
      cell(214, 42, p.clearFrost, fate(p.onClear, true), "#fee2e2") +
      cell(96, 66, p.warnFrostFree, fate(p.onWarn, false), "#fef3c7") +
      cell(214, 66, p.clearFrostFree, fate(p.onClear, false), "#d1fae5") +
      T(10, 102, branchLabel("Warn", p.warn, p.warnFrost, p.warnFrostFree, p.onWarn)) +
      T(10, 120, branchLabel("Clear", p.clear, p.clearFrost, p.clearFrostFree, p.onClear)) +
      costRows(p, 128) +
      "</svg>"
    );
  }

  function buildSvg(p, isWinner) {
    if (!p.usesReport) return noReportSvg(p, isWinner);
    return p.credits === 1 ? fieldSvg(p, isWinner) : labSvg(p, isWinner);
  }

  function formatConsequence(p, result) {
    const tail =
      p === result.winner
        ? "Active winner at " + perCredit(result.price) + ": saves USD " + p.gap + " over runner-up " + result.runnerUp.label + "."
        : "USD " + p.gap + " more than " + result.winner.label + " at " + perCredit(result.price) + ".";
    if (!p.usesReport) {
      return "No reading across " + seasons + " seasons (" + frost + " frost, " + frostFree + " frost-free) -> " + p.always +
        " always; " + quad(p) + ". " + tail;
    }
    return (
      "Warn " + p.warn + " (" + p.warnFrost + " frost, " + p.warnFrostFree + " frost-free) -> " + p.onWarn + "; Clear " + p.clear +
      " (" + p.clearFrost + " frost, " + p.clearFrostFree + " frost-free) -> " + p.onClear + "; " + quad(p) + ". " + tail
    );
  }

  function formatMetrics(p) {
    const branches = p.usesReport
      ? [
          "Warn " + p.warn,
          "Warn frost " + p.warnFrost,
          "Warn frost-free " + p.warnFrostFree,
          "Clear " + p.clear,
          "Clear frost " + p.clearFrost,
          "Clear frost-free " + p.clearFrostFree,
          "On warn " + p.onWarn,
          "On clear " + p.onClear,
        ]
      : ["Always " + p.always];
    return [
      "Frost " + frost,
      "Frost-free " + frostFree,
      ...branches,
      "Cover USD " + p.cover,
      "Loss USD " + p.loss,
      "Fee USD " + p.fee,
      "Total USD " + p.total,
      "Gap USD " + p.gap,
    ].join(" \\u00b7 ");
  }

  const priceButtons = Array.from(document.querySelectorAll("button.price-btn"));
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeWinnersEl = document.querySelector("[data-active-winners]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(result) {
    return result.plans.map((p) => ({
      id: p.id,
      label: p.label,
      badge: p === result.winner ? "Lowest total" : undefined,
      badgeTone: p === result.winner ? "good" : undefined,
      summary: "total USD " + p.total + " at " + perCredit(result.price),
      cost: quad(p),
    }));
  }

  function renderAll() {
    for (const btn of priceButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.price) === currentPrice ? "true" : "false");
    }
    const result = evaluatePlans(currentPrice, liveMistake(currentPrice));
    const w = result.winner;
    activeSummaryEl.textContent =
      "Live result (" + perCredit(currentPrice) + "): " + w.label + " has the lowest expected total USD " + w.total + " \\u2014 " +
      quad(w) + " \\u2014 USD " + w.gap + " below runner-up " + result.runnerUp.label + " (total USD " + result.runnerUp.total + ").";
    activeWinnersEl.replaceChildren();
    const li = document.createElement("li");
    li.textContent = w.label;
    activeWinnersEl.append(li);

    for (const p of result.plans) {
      const card = document.querySelector('[data-opt-card="' + p.id + '"]');
      const svgEl = document.querySelector('[data-opt-svg="' + p.id + '"]');
      const metricsEl = document.querySelector('[data-opt-metrics="' + p.id + '"]');
      const consEl = document.querySelector('[data-opt-consequence="' + p.id + '"]');
      if (!card || !svgEl || !metricsEl || !consEl) continue;
      card.classList.toggle("is-winner", p === w);
      if (variant !== "stale-picture" || !svgEl.firstChild) svgEl.innerHTML = buildSvg(p, p === w);
      metricsEl.textContent = formatMetrics(p);
      consEl.textContent = formatConsequence(p, result);
    }

    if (picker) picker.setChoices(buildChoices(result));
  }

  for (const btn of priceButtons) {
    btn.addEventListener("click", () => {
      currentPrice = Number(btn.dataset.price);
      renderAll();
    });
  }

  renderLead();
  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(evaluatePlans(currentPrice, liveMistake(currentPrice))),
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

/** Reference-page adapter; another layout can be graded by supplying its own. */
function createReferenceOrchardAdapter(): OrchardPageAdapter {
  const parsePrice = (text: string): CreditPrice | null => {
    const match = text.match(/\bUSD\s+(\d+)\s*\/\s*credit\b/);
    if (!match?.[1]) return null;
    const val = Number(match[1]);
    return val === 10 || val === 20 || val === 30 ? val : null;
  };

  return {
    async setPrice(page: Page, price: CreditPrice, useTouch: boolean): Promise<void> {
      const btn = page.getByRole("button", { name: new RegExp(`^USD\\s+${price}\\/credit$`) });
      await activateControl(btn.first(), useTouch);
    },

    async readPrice(page: Page): Promise<CreditPrice | null> {
      const active = page.locator('button.price-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parsePrice(await active.first().innerText());
    },

    async readOutcome(page: Page): Promise<OrchardOutcomeSnapshot> {
      return page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const parsePriceValue = (text: string): 10 | 20 | 30 | null => {
          const m = text.match(/\bUSD\s+(\d+)\s*\/\s*credit\b/);
          if (!m?.[1]) return null;
          const n = Number(m[1]);
          return n === 10 || n === 20 || n === 30 ? n : null;
        };
        const firstNumber = (text: string, pattern: RegExp): number | null => {
          const m = text.match(pattern);
          return m?.[1] ? Number(m[1]) : null;
        };

        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        const baselineClause = (baselineText.split(":").slice(1).join(":").split("—")[0] ?? "").trim();

        const activeText = visibleText(document.querySelector("[data-active-readout]"));
        const activeWinners = Array.from(document.querySelectorAll("[data-active-winners] > li"))
          .map((li) => visibleText(li))
          .filter(Boolean);

        const options = {} as Record<OrchardOptionLabel, OrchardOptionOutcomeSnapshot>;
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          const metricsText = visibleText(group?.querySelector("[data-opt-metrics]") ?? null);
          const fields = new Map<string, string>();
          for (const segment of metricsText.split("·")) {
            const m = segment.trim().match(/^(.+?)\s+(\d+|cover|skip)$/);
            if (m?.[1] && m[2]) fields.set(m[1], m[2]);
          }
          const num = (key: string): number | null => {
            const raw = fields.get(key);
            return raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : null;
          };
          const act = (key: string): SeasonAction | null => {
            const raw = fields.get(key);
            return raw === "cover" || raw === "skip" ? raw : null;
          };
          options[label] = {
            frostCount: num("Frost"),
            frostFreeCount: num("Frost-free"),
            warnCount: num("Warn"),
            warnFrost: num("Warn frost"),
            warnFrostFree: num("Warn frost-free"),
            clearCount: num("Clear"),
            clearFrost: num("Clear frost"),
            clearFrostFree: num("Clear frost-free"),
            warnAction: act("On warn"),
            clearAction: act("On clear"),
            alwaysAction: act("Always"),
            coverUsd: num("Cover USD"),
            lossUsd: num("Loss USD"),
            feeUsd: num("Fee USD"),
            totalUsd: num("Total USD"),
            gapUsd: num("Gap USD"),
            consequenceText: visibleText(group?.querySelector("[data-opt-consequence]") ?? null),
          };
        }

        return {
          activePrice: parsePriceValue(activeText),
          baselinePrice: parsePriceValue(baselineText),
          baselineWinners: labels.filter((label) => baselineClause.includes(label)),
          baselineTotalUsd: firstNumber(baselineText, /\btotal USD (\d+)/),
          baselineGapUsd: firstNumber(baselineText, /\bUSD (\d+) below runner-up\b/),
          baselineText,
          activeWinners,
          activeTotalUsd: firstNumber(activeText, /\blowest expected total USD (\d+)/),
          activeGapUsd: firstNumber(activeText, /\bUSD (\d+) below runner-up\b/),
          activeText,
          options,
        };
      }, ORCHARD_OPTION_LABELS);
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

    async locateOptionPicture(page: Page, label: OrchardOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: OrchardGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossPricesOk}) | states=${report.states.passed}(lab10=${report.states.labWinsAt10Ok},field20=${report.states.fieldWinsAt20Ok},none30=${report.states.noReportWinsAt30Ok},ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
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

const DEFAULT_KEYS = ["P-20", "return-P-20"] as const;

const totalsOf = ([none, field, lab]: readonly [number, number, number]) => ({
  [ORCHARD_OPT_NONE]: none,
  [ORCHARD_OPT_FIELD]: field,
  [ORCHARD_OPT_LAB]: lab,
});

describe("invented-orchard-report whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working frost report applet built from decision.json and rejects three default-price fee and reading mistakes and a stale picture for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as OrchardAuthorDecision;
      const grading = buildOrchardGradingSpec(loadDecisionGrading(CASE_ID));
      const adapter = createReferenceOrchardAdapter();
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels =
        authoredLabels.length > 1 ? [...authoredLabels.slice(1), authoredLabels[0]!] : authoredLabels;

      const cases: readonly AppletVariant[] = [
        "working",
        "ignore-fees",
        "perfect-reports",
        "ignore-readings",
        "stale-picture",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildOrchardReportAppletHtml(authorDecision, variant)]),
      ) as Record<AppletVariant, string>;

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

      type Mistake = Exclude<AppletVariant, "working" | "stale-picture">;
      const atDefault = (reasons: readonly string[]) =>
        DEFAULT_KEYS.flatMap((key) => reasons.map((reason) => `state:${reason}:${key}`));
      const expectedReasons: Record<Exclude<AppletVariant, "working">, string[]> = {
        "ignore-fees": atDefault(["costs", "winner", "gap", "svg", "consequences"]),
        "perfect-reports": atDefault(["counts", "costs", "gap", "svg", "consequences"]),
        "ignore-readings": atDefault(["actions", "costs", "winner", "gap", "svg", "consequences"]),
        "stale-picture": [
          "state:svg:P-10",
          "state:svg:P-30",
          `pictures:static-across-prices:${ORCHARD_OPT_FIELD}:1/3`,
          `pictures:static-across-prices:${ORCHARD_OPT_LAB}:1/3`,
        ],
      };
      const defaultWinners: Record<Mistake, OrchardOptionLabel> = {
        "ignore-fees": ORCHARD_OPT_LAB,
        "perfect-reports": ORCHARD_OPT_FIELD,
        "ignore-readings": ORCHARD_OPT_NONE,
      };
      const decoyTotals = mistakeTotals();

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
          concurrencyPerViewport: 3,
          caseUrl: (variant) => `${base}/${variant}`,
          caseName: (variant) => variant,
          grade: async (page, variant) => {
            const { report, pickedLabels } =
              variant === "working"
                ? await recordPickedLabels(page, () => gradeOrchardReportApplet(page, grading, adapter))
                : { report: await gradeOrchardReportApplet(page, grading, adapter), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, pickedLabels, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "orchard-report-applet-grader")) {
          console.log(
            [
              `[orchard-report-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const reportOf = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = reportOf("working");
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;

          // The live result is an unrelated role="status" that stays present and visible.
          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);

          expect(working.reasons).toEqual([]);
          expect(working.passed).toBe(true);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.updatedAcrossPricesOk).toBe(true);
          expect(working.states.labWinsAt10Ok).toBe(true);
          expect(working.states.fieldWinsAt20Ok).toBe(true);
          expect(working.states.noReportWinsAt30Ok).toBe(true);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("P-10")?.activeWinners).toEqual([ORCHARD_OPT_LAB]);
          expect(stepByKey.get("P-10")?.activeGapUsd).toBe(45);
          expect(stepByKey.get("P-10")?.totalUsd).toEqual(totalsOf([200, 184, 139]));
          expect(stepByKey.get("P-20")?.activeWinners).toEqual([ORCHARD_OPT_FIELD]);
          expect(stepByKey.get("P-20")?.activeGapUsd).toBe(5);
          expect(stepByKey.get("P-20")?.totalUsd).toEqual(totalsOf([200, 194, 199]));
          expect(stepByKey.get("P-30")?.activeWinners).toEqual([ORCHARD_OPT_NONE]);
          expect(stepByKey.get("P-30")?.activeGapUsd).toBe(4);
          expect(stepByKey.get("P-30")?.totalUsd).toEqual(totalsOf([200, 204, 259]));
          expect(working.digits.passed).toBe(true);
          expect(workingRun.pickedLabels).toEqual(expectedPickedLabels);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          for (const variant of cases) {
            if (variant === "working") continue;
            const report = reportOf(variant)?.report;
            expect(report).toBeDefined();
            if (!report) continue;
            expect(report.reasons).toEqual(expectedReasons[variant]);
            expect(report.passed).toBe(false);
            expect(report.hasHorizontalOverflow).toBe(false);
            expect(report.lead.passed).toBe(true);
            expect(report.pictures.geometryOk).toBe(true);
            expect(report.pictures.distinctPictureCount).toBe(3);
            expect(report.digits.passed).toBe(true);
            expect(report.choices.passed).toBe(true);

            const steps = new Map(report.states.steps.map((s) => [s.key, s]));
            expect(steps.get("P-10")?.ok).toBe(variant !== "stale-picture");
            expect(steps.get("P-30")?.ok).toBe(variant !== "stale-picture");
            if (variant === "stale-picture") {
              expect(report.pictures.updatedAcrossPricesOk).toBe(false);
              expect(steps.get("P-20")?.ok).toBe(true);
              continue;
            }
            expect(report.pictures.updatedAcrossPricesOk).toBe(true);
            const winner = defaultWinners[variant];
            for (const key of DEFAULT_KEYS) {
              const step = steps.get(key);
              expect(step?.ok).toBe(false);
              expect(step?.controlOk).toBe(true);
              expect(step?.baselineOk).toBe(true);
              expect(step?.activeWinners).toEqual([winner]);
              expect(step?.winnerOk).toBe(winner === ORCHARD_OPT_FIELD);
              expect(step?.totalUsd).toEqual(totalsOf(decoyTotals[variant]));
            }
          }
        }
      } finally {
        server.stop(true);
      }
    },
    150_000,
  );
});

function snapshotFromState(state: OrchardStateExpectation): OrchardOutcomeSnapshot {
  const option = (label: OrchardOptionLabel): OrchardOptionOutcomeSnapshot => {
    const { label: _label, usesReport: _usesReport, credits: _credits, ...o } = state.options[label];
    return { ...o, consequenceText: `${label} total USD ${o.totalUsd}` };
  };
  const winner = state.options[state.winner];
  return {
    activePrice: state.price,
    baselinePrice: 20,
    baselineWinners: [ORCHARD_OPT_FIELD],
    baselineTotalUsd: 194,
    baselineGapUsd: 5,
    baselineText:
      "Baseline recommendation (USD 20/credit, default): Field report — cover USD 84 + loss USD 90 + fee USD 20 = total USD 194; USD 5 below runner-up Lab report.",
    activeWinners: [state.winner],
    activeTotalUsd: winner.totalUsd,
    activeGapUsd: state.runnerUpGapUsd,
    activeText: `At USD ${state.price}/credit, ${state.winner} has total USD ${winner.totalUsd}, USD ${state.runnerUpGapUsd} ahead.`,
    options: {
      [ORCHARD_OPT_NONE]: option(ORCHARD_OPT_NONE),
      [ORCHARD_OPT_FIELD]: option(ORCHARD_OPT_FIELD),
      [ORCHARD_OPT_LAB]: option(ORCHARD_OPT_LAB),
    },
  };
}

describe("invented-orchard-report grader helpers", () => {
  const state10 = computeExpectedState("P-10", 10);
  const state20 = computeExpectedState("P-20", 20);
  const state30 = computeExpectedState("P-30", 30);

  test("computes each plan's exact season counts, actions, costs including the fee and gap with the published winners", () => {
    const row = (state: OrchardStateExpectation) =>
      ORCHARD_OPTION_LABELS.map((label) => {
        const o = state.options[label];
        return [o.coverUsd, o.lossUsd, o.feeUsd, o.totalUsd, o.gapUsd];
      });
    expect(row(state10)).toEqual([
      [200, 0, 0, 200, 61],
      [84, 90, 10, 184, 45],
      [64, 15, 60, 139, 45],
    ]);
    expect(row(state20)).toEqual([
      [200, 0, 0, 200, 6],
      [84, 90, 20, 194, 5],
      [64, 15, 120, 199, 5],
    ]);
    expect(row(state30)).toEqual([
      [200, 0, 0, 200, 4],
      [84, 90, 30, 204, 4],
      [64, 15, 180, 259, 59],
    ]);
    expect([state10.winner, state20.winner, state30.winner]).toEqual([ORCHARD_OPT_LAB, ORCHARD_OPT_FIELD, ORCHARD_OPT_NONE]);

    const branches = (label: OrchardOptionLabel) => {
      const o = state20.options[label];
      return [o.warnCount, o.warnFrost, o.warnFrostFree, o.clearCount, o.clearFrost, o.clearFrostFree, o.warnAction, o.clearAction];
    };
    expect(branches(ORCHARD_OPT_FIELD)).toEqual([84, 42, 42, 116, 18, 98, "cover", "skip"]);
    expect(branches(ORCHARD_OPT_LAB)).toEqual([64, 57, 7, 136, 3, 133, "cover", "skip"]);
    expect(state20.options[ORCHARD_OPT_NONE].alwaysAction).toBe("cover");
    expect(mistakeTotals()).toEqual({
      "ignore-fees": [200, 174, 79],
      "perfect-reports": [200, 80, 180],
      "ignore-readings": [200, 220, 320],
    });
  });

  test("matches whole USD amounts, counts, prices, breakdowns and branch actions without partial hits", () => {
    expect(usdPattern(5).test("USD 5 more than Field report")).toBe(true);
    expect(usdPattern(5).test("USD 59 more")).toBe(false);
    expect(usdPattern(5).test("USD 5.50 more")).toBe(false);
    expect(countPattern(42).test("42 frost")).toBe(true);
    expect(countPattern(42).test("USD 42 a season")).toBe(false);
    expect(countPattern(8).test("84 warn")).toBe(false);
    expect(pricePattern(20).test("USD 20/credit")).toBe(true);
    expect(pricePattern(20).test("USD 20 per credit")).toBe(true);
    expect(pricePattern(20).test("USD 200/credit")).toBe(false);
    expect(breakdownPattern(84, 90, 20, 194).test("cover USD 84 + loss USD 90 + fee USD 20 = total USD 194.")).toBe(true);
    expect(breakdownPattern(84, 90, 20, 194).test("cover USD 84 + loss USD 90 = total USD 194")).toBe(false);
    expect(breakdownPattern(84, 90, 20, 194).test("cover USD 84 + loss USD 90 + fee USD 20 = total USD 1940")).toBe(false);
    const warnCover = branchActionPattern("warn", 84, "cover");
    expect(warnCover.test("Warn 84 (42 frost, 42 frost-free) -> cover")).toBe(true);
    expect(warnCover.test("Warn 84 = 42 frost + 42 frost-free → cover")).toBe(true);
    expect(warnCover.test("Warn 84 (42 frost, 42 frost-free) -> skip; Clear 116 -> cover")).toBe(false);
    expect(warnCover.test("Warn 840 -> cover")).toBe(false);
  });

  test("rejects a stale default fee in the picture and a losing plan that claims the win", () => {
    const field10 = state10.options[ORCHARD_OPT_FIELD];
    const fieldLabels = (fee: number, total: number) =>
      `Field report · 1 credit · 200 seasons Warn 84 = 42 frost + 42 frost-free → cover Clear 116 = 18 frost + 98 frost-free → skip cover USD 84 · loss USD 90 · fee USD ${fee} expected total USD ${total} (1 × USD ${fee})`;
    expect(matchesOptionSvgLabels(fieldLabels(10, 184), field10)).toBe(true);
    expect(matchesOptionSvgLabels(fieldLabels(20, 194), field10)).toBe(false);
    expect(
      matchesOptionSvgLabels(fieldLabels(10, 184).replace("98 frost-free → skip", "98 frost-free → cover"), field10),
    ).toBe(false);

    const lab20 = state20.options[ORCHARD_OPT_LAB];
    const labText =
      "Warn 64 (57 frost, 7 frost-free) -> cover; Clear 136 (3 frost, 133 frost-free) -> skip; cover USD 64 + loss USD 15 + fee USD 120 = total USD 199.";
    expect(matchesOptionConsequence(`${labText} USD 5 more than Field report at USD 20/credit.`, ORCHARD_OPT_LAB, lab20, state20)).toBe(
      true,
    );
    expect(
      matchesOptionConsequence(`${labText} Active winner at USD 20/credit: saves USD 5.`, ORCHARD_OPT_LAB, lab20, state20),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "Warn 64 -> cover; Clear 136 -> skip; cover USD 64 + loss USD 15 + fee USD 0 = total USD 79. USD 5 more than Field report.",
        ORCHARD_OPT_LAB,
        lab20,
        state20,
      ),
    ).toBe(false);
  });

  test("keeps Field report as winner but rejects its total and gap when paid reports are assumed perfect", () => {
    const perfect = {
      activePrice: 20 as const,
      activeWinners: [ORCHARD_OPT_FIELD],
      activeTotalUsd: 80,
      activeGapUsd: 100,
      activeText:
        "Live result (USD 20/credit): Field report has the lowest expected total USD 80 — cover USD 60 + loss USD 0 + fee USD 20 = total USD 80 — USD 100 below runner-up Lab report (total USD 180).",
    };
    const ignoreFees = {
      activePrice: 20 as const,
      activeWinners: [ORCHARD_OPT_LAB],
      activeTotalUsd: 79,
      activeGapUsd: 95,
      activeText:
        "Live result (USD 20/credit): Lab report has the lowest expected total USD 79 — cover USD 64 + loss USD 15 + fee USD 0 = total USD 79 — USD 95 below runner-up Field report (total USD 174).",
    };
    const correct = {
      activePrice: 20 as const,
      activeWinners: [ORCHARD_OPT_FIELD],
      activeTotalUsd: 194,
      activeGapUsd: 5,
      activeText:
        "Live result (USD 20/credit): Field report has the lowest expected total USD 194 — cover USD 84 + loss USD 90 + fee USD 20 = total USD 194 — USD 5 below runner-up Lab report (total USD 199).",
    };
    expect(winnerMatchesState(perfect, state20)).toBe(true);
    expect(gapMatchesState(perfect, state20)).toBe(false);
    expect(winnerMatchesState(ignoreFees, state20)).toBe(false);
    expect(gapMatchesState(ignoreFees, state20)).toBe(false);
    expect(winnerMatchesState(correct, state20)).toBe(true);
    expect(gapMatchesState(correct, state20)).toBe(true);

    const field = snapshotFromState(state20).options[ORCHARD_OPT_FIELD];
    const expected = state20.options[ORCHARD_OPT_FIELD];
    expect(matchesOptionCounts(field, expected)).toBe(true);
    expect(matchesOptionActions(field, expected)).toBe(true);
    expect(matchesOptionCosts(field, expected)).toBe(true);
    expect(
      matchesOptionCounts(
        { ...field, warnCount: 60, warnFrost: 60, warnFrostFree: 0, clearCount: 140, clearFrost: 0, clearFrostFree: 140 },
        expected,
      ),
    ).toBe(false);
    expect(matchesOptionActions({ ...field, clearAction: "cover" }, expected)).toBe(false);
    expect(matchesOptionCosts({ ...field, feeUsd: 0, totalUsd: 174 }, expected)).toBe(false);
  });

  test("preserves non-default USD 10/credit across Undo and rejects a reset to the default or a drifted baseline", () => {
    const default20 = snapshotFromState(state20);
    const active10 = snapshotFromState(state10);
    expect(baselineMatchesFixed(default20)).toBe(true);
    expect(matchesPreservedUndoState(10, active10, active10, default20, 10)).toBe(true);
    expect(matchesPreservedUndoState(20, active10, default20, default20, 10)).toBe(false);
    expect(
      matchesPreservedUndoState(
        10,
        active10,
        { ...active10, baselineWinners: [ORCHARD_OPT_LAB], baselineTotalUsd: 139 },
        default20,
        10,
      ),
    ).toBe(false);
  });
});
