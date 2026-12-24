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
  MUG_OPT_BUY,
  MUG_OPT_DISPOSABLE,
  MUG_OPT_RENT,
  MUG_OPTION_LABELS,
  baselineMatchesFixed,
  buildMugGradingSpec,
  computeExpectedState,
  countPattern,
  defaultMistakeNets,
  gapMatchesState,
  gradeMugReturnsApplet,
  gradeMugReturnsFirstLossActivation,
  matchesOptionCashFlow,
  matchesOptionConsequence,
  matchesOptionStock,
  matchesOptionSvgLabels,
  matchesPreservedUndoState,
  tripletPattern,
  usdPattern,
  winnerMatchesState,
  type LossSetting,
  type MugFirstLossActivationReport,
  type MugGradeReport,
  type MugOptionLabel,
  type MugOptionOutcomeSnapshot,
  type MugOutcomeSnapshot,
  type MugPageAdapter,
  type MugStateExpectation,
} from "./mug-returns-applet-grader.ts";

type AppletVariant =
  | "working"
  | "free-replacements"
  | "ninety-distinct"
  | "ignore-deposits"
  | "never-refund"
  | "stale-picture";

interface MugAuthorOption {
  id: string;
  label: string;
  fee_per_distinct_mug_usd?: number;
  cost_per_distinct_mug_usd?: number;
  cost_per_cup_usd?: number;
  deposit_per_supplied_mug_usd: number;
  refund_per_survivor_usd: number;
  salvage_usd: number;
  summary: string;
}

interface MugAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    market: string;
    days: number;
    opening_units_per_day: number;
    total_uses: number;
    loss_rate_choices: LossSetting[];
    default_loss_rate: LossSetting;
    replacements_before_days: number[];
    distinct_supplied_formula: string;
    survivors_formula: string;
    total_lost_formula: string;
    disposable_cost_per_cup_usd: number;
    rent_fee_per_distinct_mug_usd: number;
    rent_deposit_per_supplied_mug_usd: number;
    rent_refund_per_survivor_usd: number;
    buy_cost_per_distinct_mug_usd: number;
    buy_salvage_usd: number;
    tie_breaker: null;
  };
  options: MugAuthorOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: LossSetting;
    choices: LossSetting[];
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
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildMugReturnsAppletHtml(decision: MugAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const lossInput = decision.changeable_inputs.find((c) => c.id === "daily_loss");
  const rentOpt = decision.options.find((o) => o.id === "rent-mugs");
  const buyOpt = decision.options.find((o) => o.id === "buy-mugs");
  const cupOpt = decision.options.find((o) => o.id === "disposable-cups");
  if (!optionsBlock || optionsBlock.kind !== "options" || !lossInput || !rentOpt || !buyOpt || !cupOpt) {
    throw new Error("invented-mug-returns author input is missing its three plans or the daily_loss control");
  }

  const defaultLoss = lossInput.base;
  const recommendedOpt = decision.options.find((o) => o.label === optionsBlock.recommended) ?? buyOpt;

  const lossButtonsHtml = lossInput.choices
    .map(
      (val) =>
        `<button type="button" class="loss-btn" data-loss="${val}" aria-pressed="${val === defaultLoss ? "true" : "false"}">L = ${val}</button>`,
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
    defaultLoss,
    lossChoices: lossInput.choices,
    recommendedId: recommendedOpt.id,
    facts: decision.facts,
    ids: { rent: rentOpt.id, buy: buyOpt.id, cups: cupOpt.id },
    options: decision.options.map((o) => ({ id: o.id, label: o.label })),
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
  .lead h1 { margin: 0; font-size: 14.5px; line-height: 1.2; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 4px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11px; line-height: 1.26; }
  .lead-facts { display: grid; gap: 3px; padding: 5px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11px; line-height: 1.26; }
  .lead-facts p { margin: 0; overflow-wrap: anywhere; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .loss-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .loss-group legend { font-size: 11px; font-weight: 600; color: #46534b; padding: 0; }
  .loss-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .loss-btn { min-height: 34px; padding: 4px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .loss-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 5px; min-width: 0; }
  .readout-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box p { margin: 0; font-size: 11px; line-height: 1.26; overflow-wrap: anywhere; }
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
      <p data-lead-flows></p>
      <p data-lead-recommendation></p>
      <p data-lead-flips></p>
      <p data-lead-mistakes></p>
    </div>
  </header>

  <section class="controls" aria-label="Daily mug loss setting and recommendation comparison">
    <fieldset class="loss-group">
      <legend>${escapeHtml(lossInput.label)}</legend>
      <div class="loss-row">${lossButtonsHtml}</div>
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

  <section class="options" aria-label="Per-plan stock and cash pictures with live consequences">
    ${optionCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your drinkware plan">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultLoss, lossChoices, recommendedId, facts, ids, options } = DATA;
  const labelOf = (id) => options.find((o) => o.id === id).label;
  const MISTAKES = ["free-replacements", "ninety-distinct", "ignore-deposits", "never-refund"];
  let currentLoss = defaultLoss;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  const sum = (values) => values.reduce((acc, v) => acc + v, 0);

  // Each mistake applies only at the default loss, so the decoys never tie at L = 0 or L = 10.
  function evaluatePlans(loss, mistake) {
    const opening = facts.opening_units_per_day;
    const uses = opening * facts.days;
    const supply =
      mistake === "ninety-distinct"
        ? Array.from({ length: facts.days }, () => opening)
        : [opening, ...facts.replacements_before_days.map(() => loss)];
    const supplied = sum(supply);
    const lost = loss * facts.days;
    const leftover = supplied - lost;
    const freeAfterFirst = (i) => mistake === "free-replacements" && i > 0;

    const deposit = mistake === "ignore-deposits" ? 0 : facts.rent_deposit_per_supplied_mug_usd;
    const rentDaily = supply.map((n, i) => (freeAfterFirst(i) ? 0 : n * facts.rent_fee_per_distinct_mug_usd) + n * deposit);
    const rentPaid = sum(rentDaily);
    const rentReturned =
      mistake === "never-refund" || mistake === "ignore-deposits" ? 0 : leftover * facts.rent_refund_per_survivor_usd;

    const buyDaily = supply.map((n, i) => (freeAfterFirst(i) ? 0 : n * facts.buy_cost_per_distinct_mug_usd));
    const buyPaid = sum(buyDaily);

    const cupSupply = Array.from({ length: facts.days }, () => opening);
    const cupDaily = cupSupply.map((n) => n * facts.disposable_cost_per_cup_usd);
    const cupPaid = sum(cupDaily);

    const plans = [
      { id: ids.rent, kind: "rent", supply, supplied, lost, leftover, uses, daily: rentDaily, paid: rentPaid, returned: rentReturned, net: rentPaid - rentReturned, forfeited: supplied * deposit - rentReturned },
      { id: ids.buy, kind: "buy", supply, supplied, lost, leftover, uses, daily: buyDaily, paid: buyPaid, returned: 0, net: buyPaid, forfeited: 0 },
      { id: ids.cups, kind: "cups", supply: cupSupply, supplied: sum(cupSupply), lost: sum(cupSupply), leftover: 0, uses, daily: cupDaily, paid: cupPaid, returned: 0, net: cupPaid, forfeited: 0 },
    ].map((p) => ({ ...p, label: labelOf(p.id) }));
    const ranked = [...plans].sort((a, b) => a.net - b.net);
    const winner = ranked[0];
    const runnerUp = ranked[1];
    for (const p of plans) p.gap = p === winner ? runnerUp.net - winner.net : p.net - winner.net;
    return { loss, plans, winner, runnerUp };
  }

  const liveMistake = (loss) => (loss === defaultLoss && MISTAKES.includes(variant) ? variant : "working");
  const triplet = (p) => "paid USD " + p.paid + ", returned USD " + p.returned + ", net USD " + p.net;

  function renderLead() {
    const at = (loss) => evaluatePlans(loss, "working");
    const base = at(defaultLoss);
    const byId = (result, id) => result.plans.find((p) => p.id === id);
    const rent = byId(base, ids.rent);
    const cups = byId(base, ids.cups);
    document.querySelector("[data-lead-flows]").textContent =
      facts.market + ", Day 1 to Day " + facts.days + ": " + facts.opening_units_per_day + " units at opening each day, " +
      facts.total_uses + " total uses. Rent mugs and Buy mugs supply " + facts.distinct_supplied_formula +
      " distinct mugs (L replacements before Days " + facts.replacements_before_days.join(" and ") + "), lose " +
      facts.total_lost_formula + " and keep " + facts.survivors_formula.replace("-", "\\u2212") +
      " survivors; Rent mugs refunds USD " + facts.rent_refund_per_survivor_usd + " per survivor only after Day " + facts.days + ".";
    document.querySelector("[data-lead-recommendation]").textContent =
      "Recommended at the default L = " + defaultLoss + ": " + base.winner.label + " \\u2014 " + triplet(base.winner) + ". " +
      rent.label + " " + triplet(rent) + " (USD " + rent.gap + " more); " +
      cups.label + " " + triplet(cups) + " (USD " + cups.gap + " more).";
    const flipText = lossChoices
      .filter((loss) => loss !== defaultLoss)
      .map((loss) => {
        const r = at(loss);
        const peak = Math.max(...r.plans.map((p) => p.paid));
        const peakNote = r.winner.paid === peak ? " despite the highest peak outlay (USD " + peak + ")" : "";
        return "at L = " + loss + " " + r.winner.label + " wins \\u2014 " + triplet(r.winner) + peakNote;
      })
      .join("; ");
    document.querySelector("[data-lead-flips]").textContent = "Flips: " + flipText + ".";
    const mistakeNames = {
      "free-replacements": "free replacements",
      "ninety-distinct": "counting " + facts.total_uses + " distinct mugs",
      "ignore-deposits": "ignoring deposits",
      "never-refund": "never refunding",
    };
    document.querySelector("[data-lead-mistakes]").textContent =
      "Mistakes at L = " + defaultLoss + " (Rent / Buy / Disposable net USD): " +
      MISTAKES.map((m) => mistakeNames[m] + " " + evaluatePlans(defaultLoss, m).plans.map((p) => p.net).join(" / ")).join(", ") +
      ".";
    document.querySelector("[data-baseline-summary]").textContent =
      "Baseline recommendation (L = " + defaultLoss + "): " + base.winner.label + " \\u2014 " + triplet(base.winner) +
      "; USD " + base.winner.gap + " below runner-up " + base.runnerUp.label + ".";
  }

  const T = (x, y, text, opts) => {
    const o = opts || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || "start") + '" font-size="10.5"' +
      (o.bold ? ' font-weight="600"' : "") + ' fill="' + (o.fill || "#1e293b") + '">' + esc(text) + "</text>";
  };
  const R = (x, y, w, h, fill) =>
    '<rect x="' + x + '" y="' + y + '" width="' + Number(Math.max(0, w).toFixed(1)) + '" height="' + h + '" rx="2" fill="' + fill + '" />';
  const frame = (w, h, isWinner) =>
    '<rect x="2" y="2" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="6" fill="' + (isWinner ? "#f0fdf4" : "#fbfcfb") +
    '" stroke="' + (isWinner ? "#246b4d" : "#94a3b8") + '" stroke-width="1.3" />';

  function rentSvg(p, loss, isWinner) {
    const opening = facts.opening_units_per_day;
    const moneyScale = 312 / Math.max(300, p.paid);
    let days = "";
    p.supply.forEach((added, d) => {
      const x = 14 + d * 108;
      days +=
        R(x, 26, 96, 26, "#dbeafe") +
        R(x + 96 - (96 * loss) / opening, 26, (96 * loss) / opening, 26, "#dc2626") +
        T(x, 68, "Day " + (d + 1) + ": " + (d === 0 ? added : "+" + added));
    });
    return (
      '<svg viewBox="0 0 340 178" role="img" aria-label="' + esc(p.label) + ' rental stock and deposit picture">' +
      frame(340, 178, isWinner) +
      T(10, 18, "Supplied " + p.supplied + " \\u00b7 Lost " + p.lost + " \\u00b7 Returned after Day 3: " + p.leftover, { bold: true }) +
      days +
      R(14, 78, p.paid * moneyScale, 12, "#2563eb") +
      R(14, 94, p.returned * moneyScale, 12, "#16a34a") +
      T(10, 122, "Paid USD " + p.paid) +
      T(330, 122, "Returned USD " + p.returned, { anchor: "end", fill: "#15803d" }) +
      T(10, 142, "Forfeit USD " + p.forfeited, { fill: "#b91c1c" }) +
      T(330, 142, "Net USD " + p.net, { anchor: "end", bold: true }) +
      T(10, 164, "L = " + loss + " lost each day", { fill: "#1d4ed8" }) +
      "</svg>"
    );
  }

  function buySvg(p, loss, isWinner) {
    const opening = facts.opening_units_per_day;
    let rows = "";
    p.supply.forEach((added, d) => {
      const y = 28 + d * 22;
      rows +=
        T(10, y + 11, "Day " + (d + 1) + " +" + added) +
        R(76, y, 250, 14, "#e2e8f0") +
        R(76, y, (250 * added) / opening, 14, "#7c3aed") +
        R(76 + 250 - (250 * loss) / opening, y, (250 * loss) / opening, 14, "#dc2626");
    });
    return (
      '<svg viewBox="0 0 340 158" role="img" aria-label="' + esc(p.label) + ' purchase stock picture">' +
      frame(340, 158, isWinner) +
      T(10, 18, "Bought " + p.supplied + " \\u00b7 Lost " + p.lost + " \\u00b7 Leftover " + p.leftover + " (no salvage)", { bold: true }) +
      rows +
      T(10, 112, "Paid USD " + p.paid) +
      T(330, 112, "Returned USD " + p.returned, { anchor: "end" }) +
      T(10, 132, "Daily USD " + p.daily.join(" / ")) +
      T(330, 132, "Net USD " + p.net, { anchor: "end", bold: true }) +
      T(10, 150, "L = " + loss + " lost each day", { fill: "#1d4ed8" }) +
      "</svg>"
    );
  }

  function cupsSvg(p, isWinner) {
    let boxes = "";
    p.supply.forEach((cups, d) => {
      const x = 14 + d * 108;
      boxes +=
        R(x, 10, 96, 40, "#fef3c7") +
        '<line x1="' + (x + 6) + '" y1="56" x2="' + (x + 90) + '" y2="56" stroke="#b45309" stroke-width="2" />' +
        T(x + 4, 34, "Day " + (d + 1) + ": " + cups + " cups") +
        T(x + 4, 72, cups + " discarded", { fill: "#b45309" });
    });
    return (
      '<svg viewBox="0 0 340 142" role="img" aria-label="' + esc(p.label) + ' daily discard picture">' +
      frame(340, 142, isWinner) +
      boxes +
      T(10, 94, p.supplied + " cups total \\u00b7 0 washed \\u00b7 0 leftovers", { bold: true }) +
      T(10, 114, "Paid USD " + p.paid) +
      T(330, 114, "Returned USD " + p.returned, { anchor: "end" }) +
      T(10, 134, "Net USD " + p.net, { bold: true }) +
      T(330, 134, "Same at every L", { anchor: "end", fill: "#475569" }) +
      "</svg>"
    );
  }

  function buildSvg(p, loss, isWinner) {
    if (p.kind === "rent") return rentSvg(p, loss, isWinner);
    if (p.kind === "buy") return buySvg(p, loss, isWinner);
    return cupsSvg(p, isWinner);
  }

  function formatConsequence(p, result) {
    const tail =
      p === result.winner
        ? "Active winner at L = " + result.loss + ": saves USD " + p.gap + " over runner-up " + result.runnerUp.label + "."
        : "USD " + p.gap + " more than " + result.winner.label + " at L = " + result.loss + ".";
    if (p.kind === "rent") {
      return (
        p.uses + " total uses from " + p.supplied + " distinct mugs supplied (" + p.supply.join(" + ") + "), " + p.lost +
        " lost, " + p.leftover + " survivors returned after Day 3; " + triplet(p) + " (USD " + p.forfeited +
        " forfeited deposits). " + tail
      );
    }
    if (p.kind === "buy") {
      return (
        p.uses + " total uses from " + p.supplied + " distinct mugs bought (" + p.supply.join(" + ") + "), " + p.lost +
        " lost, " + p.leftover + " leftover with no salvage; " + triplet(p) + ". " + tail
      );
    }
    return (
      p.uses + " total uses from " + p.supplied + " cups (" + facts.opening_units_per_day + " a day), all discarded; " +
      triplet(p) + ". " + tail
    );
  }

  function formatMetrics(p) {
    return [
      "Daily supply " + p.supply.join(" / "),
      "Supplied " + p.supplied,
      (p.kind === "cups" ? "Discarded " : "Lost ") + p.lost,
      "Left " + p.leftover,
      "Uses " + p.uses,
      "Daily paid USD " + p.daily.join(" / "),
      "Paid USD " + p.paid,
      "Returned USD " + p.returned,
      "Net USD " + p.net,
      "Gap USD " + p.gap,
    ].join(" \\u00b7 ");
  }

  const lossButtons = Array.from(document.querySelectorAll("button.loss-btn"));
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeWinnersEl = document.querySelector("[data-active-winners]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(result) {
    return result.plans.map((p) => ({
      id: p.id,
      label: p.label,
      badge: p === result.winner ? "Lowest net" : undefined,
      badgeTone: p === result.winner ? "good" : undefined,
      summary: "net USD " + p.net + " at L = " + result.loss,
      cost: "paid USD " + p.paid + ", returned USD " + p.returned,
    }));
  }

  function renderAll() {
    for (const btn of lossButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.loss) === currentLoss ? "true" : "false");
    }
    const result = evaluatePlans(currentLoss, liveMistake(currentLoss));
    const w = result.winner;
    activeSummaryEl.textContent =
      "Live result (L = " + currentLoss + "): " + w.label + " has the lowest net USD " + w.net + " \\u2014 paid USD " +
      w.paid + ", returned USD " + w.returned + " \\u2014 USD " + w.gap + " below runner-up " + result.runnerUp.label +
      " (net USD " + result.runnerUp.net + ").";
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
      if (variant !== "stale-picture" || !svgEl.firstChild) svgEl.innerHTML = buildSvg(p, currentLoss, p === w);
      metricsEl.textContent = formatMetrics(p);
      consEl.textContent = formatConsequence(p, result);
    }

    if (picker) picker.setChoices(buildChoices(result));
  }

  for (const btn of lossButtons) {
    btn.addEventListener("click", () => {
      currentLoss = Number(btn.dataset.loss);
      renderAll();
    });
  }

  renderLead();
  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(evaluatePlans(currentLoss, liveMistake(currentLoss))),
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
function createReferenceMugAdapter(): MugPageAdapter {
  const parseLoss = (text: string): LossSetting | null => {
    const match = text.match(/\bL\s*=\s*(\d+)/);
    if (!match?.[1]) return null;
    const val = Number(match[1]);
    return val === 0 || val === 3 || val === 10 ? val : null;
  };

  return {
    async setLoss(page: Page, loss: LossSetting, useTouch: boolean): Promise<void> {
      const btn = page.getByRole("button", { name: new RegExp(`^L\\s*=\\s*${loss}$`) });
      await activateControl(btn.first(), useTouch);
    },

    async locateLossControl(page: Page, loss: LossSetting): Promise<Locator | null> {
      const btn = page.getByRole("button", { name: new RegExp(`^L\\s*=\\s*${loss}$`) });
      if ((await btn.count()) !== 1 || !(await btn.first().isVisible())) return null;
      return btn.first();
    },

    async readLoss(page: Page): Promise<LossSetting | null> {
      const active = page.locator('button.loss-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parseLoss(await active.first().innerText());
    },

    async readOutcome(page: Page): Promise<MugOutcomeSnapshot> {
      return page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const parseLossValue = (text: string): 0 | 3 | 10 | null => {
          const m = text.match(/\bL\s*=\s*(\d+)/);
          if (!m?.[1]) return null;
          const n = Number(m[1]);
          return n === 0 || n === 3 || n === 10 ? n : null;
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

        const options = {} as Record<MugOptionLabel, MugOptionOutcomeSnapshot>;
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          const metricsText = visibleText(group?.querySelector("[data-opt-metrics]") ?? null);
          const fields = new Map<string, string>();
          for (const segment of metricsText.split("·")) {
            const m = segment.trim().match(/^([A-Za-z ]+?(?: USD)?)\s+([\d][\d\s/]*)$/);
            if (m?.[1] && m[2]) fields.set(m[1], m[2].trim());
          }
          const one = (...keys: string[]): number | null => {
            for (const key of keys) {
              const raw = fields.get(key);
              if (raw !== undefined && /^\d+$/.test(raw)) return Number(raw);
            }
            return null;
          };
          const list = (key: string): number[] | null => {
            const raw = fields.get(key);
            if (raw === undefined) return null;
            const parts = raw.split("/").map((part) => part.trim());
            return parts.every((part) => /^\d+$/.test(part)) ? parts.map(Number) : null;
          };
          options[label] = {
            dailySupplied: list("Daily supply"),
            suppliedCount: one("Supplied"),
            lostCount: one("Lost", "Discarded"),
            leftoverCount: one("Left"),
            usesCount: one("Uses"),
            dailyPaidUsd: list("Daily paid USD"),
            paidUsd: one("Paid USD"),
            returnedUsd: one("Returned USD"),
            netUsd: one("Net USD"),
            gapUsd: one("Gap USD"),
            consequenceText: visibleText(group?.querySelector("[data-opt-consequence]") ?? null),
          };
        }

        return {
          activeLoss: parseLossValue(activeText),
          baselineLoss: parseLossValue(baselineText),
          baselineWinners: labels.filter((label) => baselineClause.includes(label)),
          baselineNetUsd: firstNumber(baselineText, /\bnet USD (\d+)/),
          baselineGapUsd: firstNumber(baselineText, /\bUSD (\d+) below runner-up\b/),
          baselineText,
          activeWinners,
          activeNetUsd: firstNumber(activeText, /\blowest net USD (\d+)/),
          activeGapUsd: firstNumber(activeText, /\bUSD (\d+) below runner-up\b/),
          activeText,
          options,
        };
      }, MUG_OPTION_LABELS);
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

    async locateOptionPicture(page: Page, label: MugOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: MugGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossSettingsOk}) | states=${report.states.passed}(rent0=${report.states.rentWinsAt0Ok},buy3=${report.states.buyWinsAt3Ok},cups10=${report.states.disposableWinsAt10Ok},ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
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

const DEFAULT_KEYS = ["L-3", "return-L-3"] as const;

type FirstLossVariant = "working" | "readout-below-fold";

interface FirstLossCase {
  key: string;
  variant: FirstLossVariant;
  loss: 0 | 10;
}

const ACTIVE_READOUT_MARKER = '<div class="readout-box is-active" data-active-readout';

function buildBelowFoldCopy(workingHtml: string): string {
  if (!workingHtml.includes(ACTIVE_READOUT_MARKER)) {
    throw new Error("Expected active readout container in working mug returns applet HTML");
  }
  return workingHtml.replace(
    ACTIVE_READOUT_MARKER,
    `<div style="height:1100px;grid-column:1/-1" aria-hidden="true"></div>\n      ${ACTIVE_READOUT_MARKER}`,
  );
}

function expectedActiveSummaryForState(state: MugStateExpectation): string {
  const winner = state.options[state.winner];
  const runnerUp = state.options[state.runnerUp];
  return `Live result (L = ${state.loss}): ${state.winner} has the lowest net USD ${winner.netUsd} — paid USD ${winner.paidUsd}, returned USD ${winner.returnedUsd} — USD ${state.runnerUpGapUsd} below runner-up ${state.runnerUp} (net USD ${runnerUp.netUsd}).`;
}

describe("invented-mug-returns whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working mug applet built from decision.json and rejects four default-loss accounting mistakes and a stale picture for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-mug-returns").decision as unknown as MugAuthorDecision;
      const grading = buildMugGradingSpec(loadDecisionGrading("invented-mug-returns"));
      const adapter = createReferenceMugAdapter();
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels =
        authoredLabels.length > 1 ? [...authoredLabels.slice(1), authoredLabels[0]!] : authoredLabels;

      const cases: readonly AppletVariant[] = [
        "working",
        "free-replacements",
        "ninety-distinct",
        "ignore-deposits",
        "never-refund",
        "stale-picture",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildMugReturnsAppletHtml(authorDecision, variant)]),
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

      const atDefault = (reasons: readonly string[]) =>
        DEFAULT_KEYS.flatMap((key) => reasons.map((reason) => `state:${reason}:${key}`));
      const expectedReasons: Record<Exclude<AppletVariant, "working">, string[]> = {
        "free-replacements": atDefault(["cash-flows", "gap", "svg", "consequences"]),
        "ninety-distinct": atDefault(["stock", "cash-flows", "winner", "gap", "svg", "consequences"]),
        "ignore-deposits": atDefault(["cash-flows", "winner", "gap", "svg", "consequences"]),
        "never-refund": atDefault(["cash-flows", "gap", "svg", "consequences"]),
        "stale-picture": [
          "state:svg:L-0",
          "state:svg:L-10",
          `pictures:static-across-settings:${MUG_OPT_RENT}:1/3`,
          `pictures:static-across-settings:${MUG_OPT_BUY}:1/3`,
        ],
      };
      const defaultWinners: Record<Exclude<AppletVariant, "working" | "stale-picture">, MugOptionLabel> = {
        "free-replacements": MUG_OPT_BUY,
        "ninety-distinct": MUG_OPT_DISPOSABLE,
        "ignore-deposits": MUG_OPT_RENT,
        "never-refund": MUG_OPT_BUY,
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
          concurrencyPerViewport: 3,
          caseUrl: (variant) => `${base}/${variant}`,
          caseName: (variant) => variant,
          grade: async (page, variant) => {
            const { report, pickedLabels } =
              variant === "working"
                ? await recordPickedLabels(page, () => gradeMugReturnsApplet(page, grading, adapter))
                : { report: await gradeMugReturnsApplet(page, grading, adapter), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, pickedLabels, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "mug-returns-applet-grader")) {
          console.log(
            [
              `[mug-returns-applet-grader] ${viewport.label}`,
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
          expect(working.pictures.updatedAcrossSettingsOk).toBe(true);
          expect(working.states.rentWinsAt0Ok).toBe(true);
          expect(working.states.buyWinsAt3Ok).toBe(true);
          expect(working.states.disposableWinsAt10Ok).toBe(true);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("L-0")?.activeWinners).toEqual([MUG_OPT_RENT]);
          expect(stepByKey.get("L-0")?.activeGapUsd).toBe(30);
          expect(stepByKey.get("L-3")?.activeWinners).toEqual([MUG_OPT_BUY]);
          expect(stepByKey.get("L-3")?.netUsd).toEqual({ [MUG_OPT_RENT]: 81, [MUG_OPT_BUY]: 72, [MUG_OPT_DISPOSABLE]: 90 });
          expect(stepByKey.get("L-10")?.activeWinners).toEqual([MUG_OPT_DISPOSABLE]);
          expect(stepByKey.get("L-10")?.activeGapUsd).toBe(10);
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
            expect(steps.get("L-0")?.ok).toBe(variant !== "stale-picture");
            expect(steps.get("L-10")?.ok).toBe(variant !== "stale-picture");
            if (variant === "stale-picture") {
              expect(report.pictures.updatedAcrossSettingsOk).toBe(false);
              expect(steps.get("L-3")?.ok).toBe(true);
              continue;
            }
            expect(report.pictures.updatedAcrossSettingsOk).toBe(true);
            const winner = defaultWinners[variant];
            for (const key of DEFAULT_KEYS) {
              const step = steps.get(key);
              expect(step?.ok).toBe(false);
              expect(step?.controlOk).toBe(true);
              expect(step?.baselineOk).toBe(true);
              expect(step?.activeWinners).toEqual([winner]);
              expect(step?.winnerOk).toBe(winner === MUG_OPT_BUY);
            }
          }
        }
      } finally {
        server.stop(true);
      }
    },
    150_000,
  );

  test(
    "reveals the recomputed winner in the active readout after one L = 0 or L = 10 activation without scrolling and rejects a below-fold active readout at 390 touch and 1280 pointer",
    async () => {
      const authorDecision = loadDecisionInput("invented-mug-returns").decision as unknown as MugAuthorDecision;
      const grading = buildMugGradingSpec(loadDecisionGrading("invented-mug-returns"));
      const adapter = createReferenceMugAdapter();
      const stateFor = (loss: LossSetting): MugStateExpectation => {
        const match = grading.states.find((state) => state.loss === loss && state.key !== "return-L-3");
        if (!match) throw new Error(`Missing mug-returns scenario state for L = ${loss}`);
        return match;
      };
      const state3 = stateFor(3);
      const state0 = stateFor(0);
      const state10 = stateFor(10);
      expect(state0.winner).toBe(MUG_OPT_RENT);
      expect(state0.winnerNetUsd).toBe(30);
      expect(state10.winner).toBe(MUG_OPT_DISPOSABLE);
      expect(state10.winnerNetUsd).toBe(90);

      const stateByLoss: Record<0 | 10, MugStateExpectation> = { 0: state0, 10: state10 };
      const expectedConsequenceByLoss: Record<0 | 10, string> = {
        0: expectedActiveSummaryForState(state0),
        10: expectedActiveSummaryForState(state10),
      };

      const workingHtml = buildMugReturnsAppletHtml(authorDecision, "working");
      const htmlByVariant: Record<FirstLossVariant, string> = {
        working: workingHtml,
        "readout-below-fold": buildBelowFoldCopy(workingHtml),
      };
      const cases: readonly FirstLossCase[] = [
        { key: "working:L-0", variant: "working", loss: 0 },
        { key: "working:L-10", variant: "working", loss: 10 },
        { key: "readout-below-fold:L-0", variant: "readout-below-fold", loss: 0 },
        { key: "readout-below-fold:L-10", variant: "readout-below-fold", loss: 10 },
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
            return new Response(htmlByVariant[variant as FirstLossVariant], { headers: HTML_HEADERS });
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
            gradeMugReturnsFirstLossActivation(page, grading, adapter, {
              loss: item.loss,
              expectedConsequence: expectedConsequenceByLoss[item.loss],
            }),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "mug-returns-first-tap")) {
          console.log(
            [
              `[mug-returns-first-tap] ${viewport.label}`,
              ...results.map(({ item, report }) => {
                const rect = report.effect.consequenceRect;
                const box = rect ? `top=${rect.top},bottom=${rect.bottom}` : "rect=none";
                const reasonText = report.reasons.length > 0 ? report.reasons.join(",") : "none";
                return `  ${item.key}: ${report.passed ? "PASS" : "FAIL"} | reason=${reasonText} | ${box} | activeInView=${report.activeReadoutInView} | scrollY=${report.scrollYAfter} | pointers=${report.trustedPointerTypes.join(",")}`;
              }),
            ].join("\n"),
          );

          const reportFor = (key: string): MugFirstLossActivationReport => {
            const match = results.find((entry) => entry.item.key === key);
            if (!match) throw new Error(`Missing first-tap report for ${key}`);
            return match.report;
          };

          const expectedPointers = viewport.hasTouch ? ["touch"] : ["mouse"];
          const initialSummaryExpected = expectedActiveSummaryForState(state3);

          for (const loss of [0, 10] as const) {
            const expectedState = stateByLoss[loss];
            const working = reportFor(`working:L-${loss}`);
            expect(working.initialLoss).toBe(3);
            expect(working.initialDefaultOk).toBe(true);
            expect(working.initialActiveWinners).toEqual([MUG_OPT_BUY]);
            expect(working.initialActiveNetUsd).toBe(72);
            expect(working.initialActiveText).toContain(initialSummaryExpected);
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
            expect(working.lossAfter).toBe(loss);
            expect(working.activeWinnersAfter).toEqual([expectedState.winner]);
            expect(working.activeNetUsdAfter).toBe(expectedState.winnerNetUsd);
            expect(working.activeGapUsdAfter).toBe(expectedState.runnerUpGapUsd);
            expect(working.activeTextAfter).toContain(expectedConsequenceByLoss[loss]);
            expect(working.controlOk).toBe(true);
            expect(working.stockOk).toBe(true);
            expect(working.cashFlowsOk).toBe(true);
            expect(working.winnerOk).toBe(true);
            expect(working.gapOk).toBe(true);
            expect(working.baselineOk).toBe(true);
            expect(working.consequencesOk).toBe(true);
            expect(working.noRecordOk).toBe(true);
            expect(working.scrollXAfter).toBe(0);
            expect(working.scrollYAfter).toBe(0);
            expect(working.trustedPointerTypes).toEqual(expectedPointers);

            const belowFold = reportFor(`readout-below-fold:L-${loss}`);
            expect(belowFold.initialLoss).toBe(3);
            expect(belowFold.initialDefaultOk).toBe(true);
            expect(belowFold.initialActiveWinners).toEqual([MUG_OPT_BUY]);
            expect(belowFold.initialActiveNetUsd).toBe(72);
            expect(belowFold.initialActiveText).toContain(initialSummaryExpected);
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
            expect(belowFold.lossAfter).toBe(loss);
            expect(belowFold.activeWinnersAfter).toEqual([expectedState.winner]);
            expect(belowFold.activeNetUsdAfter).toBe(expectedState.winnerNetUsd);
            expect(belowFold.activeGapUsdAfter).toBe(expectedState.runnerUpGapUsd);
            expect(belowFold.controlOk).toBe(true);
            expect(belowFold.stockOk).toBe(true);
            expect(belowFold.cashFlowsOk).toBe(true);
            expect(belowFold.winnerOk).toBe(true);
            expect(belowFold.gapOk).toBe(true);
            expect(belowFold.baselineOk).toBe(true);
            expect(belowFold.consequencesOk).toBe(true);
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

function snapshotFromState(state: MugStateExpectation): MugOutcomeSnapshot {
  const option = (label: MugOptionLabel): MugOptionOutcomeSnapshot => {
    const o = state.options[label];
    return {
      dailySupplied: [...o.dailySupplied],
      suppliedCount: o.suppliedCount,
      lostCount: o.lostCount,
      leftoverCount: o.leftoverCount,
      usesCount: o.usesCount,
      dailyPaidUsd: [...o.dailyPaidUsd],
      paidUsd: o.paidUsd,
      returnedUsd: o.returnedUsd,
      netUsd: o.netUsd,
      gapUsd: o.gapUsd,
      consequenceText: `${label} net USD ${o.netUsd}`,
    };
  };
  const winner = state.options[state.winner];
  return {
    activeLoss: state.loss,
    baselineLoss: 3,
    baselineWinners: [MUG_OPT_BUY],
    baselineNetUsd: 72,
    baselineGapUsd: 9,
    baselineText: "Baseline recommendation (L = 3): Buy mugs, net USD 72, USD 9 below runner-up Rent mugs.",
    activeWinners: [state.winner],
    activeNetUsd: winner.netUsd,
    activeGapUsd: state.runnerUpGapUsd,
    activeText: `At L = ${state.loss}, ${state.winner} has net USD ${winner.netUsd}, USD ${state.runnerUpGapUsd} ahead.`,
    options: {
      [MUG_OPT_RENT]: option(MUG_OPT_RENT),
      [MUG_OPT_BUY]: option(MUG_OPT_BUY),
      [MUG_OPT_DISPOSABLE]: option(MUG_OPT_DISPOSABLE),
    },
  };
}

describe("invented-mug-returns grader helpers", () => {
  const state0 = computeExpectedState("L-0", 0);
  const state3 = computeExpectedState("L-3", 3);
  const state10 = computeExpectedState("L-10", 10);

  test("computes each plan's paid, returned, net and gap with the published winners", () => {
    const row = (state: MugStateExpectation) =>
      MUG_OPTION_LABELS.map((label) => {
        const o = state.options[label];
        return [o.suppliedCount, o.paidUsd, o.returnedUsd, o.netUsd, o.gapUsd];
      });
    expect(row(state0)).toEqual([
      [30, 180, 150, 30, 30],
      [30, 60, 0, 60, 30],
      [90, 90, 0, 90, 60],
    ]);
    expect(row(state3)).toEqual([
      [36, 216, 135, 81, 9],
      [36, 72, 0, 72, 9],
      [90, 90, 0, 90, 18],
    ]);
    expect(row(state10)).toEqual([
      [50, 300, 100, 200, 110],
      [50, 100, 0, 100, 10],
      [90, 90, 0, 90, 10],
    ]);
    expect([state0.winner, state3.winner, state10.winner]).toEqual([MUG_OPT_RENT, MUG_OPT_BUY, MUG_OPT_DISPOSABLE]);
    expect(state3.options[MUG_OPT_RENT].dailySupplied).toEqual([30, 3, 3]);
    expect(state3.options[MUG_OPT_RENT].dailyPaidUsd).toEqual([180, 18, 18]);
    expect(state3.options[MUG_OPT_RENT].leftoverCount).toBe(27);
    expect(state3.options[MUG_OPT_RENT].forfeitedDepositUsd).toBe(45);
    expect(defaultMistakeNets()).toEqual({
      "free-replacements": [75, 60, 90],
      "ninety-distinct": [135, 180, 90],
      "ignore-deposits": [36, 72, 90],
      "never-refund": [216, 72, 90],
    });
  });

  test("matches whole USD amounts, counts and triplets without partial-number hits", () => {
    expect(usdPattern(9).test("USD 9 more than Buy mugs")).toBe(true);
    expect(usdPattern(9).test("USD 90 net")).toBe(false);
    expect(usdPattern(9).test("USD 9.50 net")).toBe(false);
    expect(countPattern(9).test("9 lost")).toBe(true);
    expect(countPattern(9).test("USD 9 more")).toBe(false);
    expect(countPattern(3).test("36 supplied")).toBe(false);
    expect(tripletPattern(216, 135, 81).test("Rent mugs paid USD 216, returned USD 135, net USD 81.")).toBe(true);
    expect(tripletPattern(216, 135, 81).test("paid USD 216, returned USD 135, net USD 810")).toBe(false);
    expect(tripletPattern(216, 135, 81).test("paid USD 216, net USD 81")).toBe(false);
  });

  test("rejects stale default picture labels and a losing plan that claims the win", () => {
    const rent0 = state0.options[MUG_OPT_RENT];
    expect(
      matchesOptionSvgLabels(
        "Supplied 30 · Lost 0 · Returned after Day 3: 30 Day 1: 30 Day 2: +0 Day 3: +0 Paid USD 180 Returned USD 150 Forfeit USD 0 Net USD 30",
        rent0,
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgLabels(
        "Supplied 36 · Lost 9 · Returned after Day 3: 27 Day 1: 30 Day 2: +3 Day 3: +3 Paid USD 216 Returned USD 135 Forfeit USD 45 Net USD 81",
        rent0,
      ),
    ).toBe(false);

    const rent3 = state3.options[MUG_OPT_RENT];
    const rentText =
      "90 total uses from 36 distinct mugs supplied (30 + 3 + 3), 9 lost, 27 survivors returned after Day 3; paid USD 216, returned USD 135, net USD 81 (USD 45 forfeited deposits).";
    expect(matchesOptionConsequence(`${rentText} USD 9 more than Buy mugs at L = 3.`, MUG_OPT_RENT, rent3, state3)).toBe(
      true,
    );
    expect(
      matchesOptionConsequence(`${rentText} Lowest net at L = 3, by USD 9.`, MUG_OPT_RENT, rent3, state3),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "90 total uses from 36 distinct mugs supplied, 27 survivors returned after Day 3; paid USD 216, returned USD 0, net USD 216. USD 9 more than Buy mugs.",
        MUG_OPT_RENT,
        rent3,
        state3,
      ),
    ).toBe(false);
  });

  test("keeps the winner but rejects the gap when free replacements or never refunding still pick Buy mugs", () => {
    const freeReplacements = {
      activeLoss: 3 as const,
      activeWinners: [MUG_OPT_BUY],
      activeNetUsd: 60,
      activeGapUsd: 15,
      activeText: "Live result (L = 3): Buy mugs has the lowest net USD 60 — USD 15 below runner-up Rent mugs.",
    };
    const neverRefund = {
      activeLoss: 3 as const,
      activeWinners: [MUG_OPT_BUY],
      activeNetUsd: 72,
      activeGapUsd: 18,
      activeText: "Live result (L = 3): Buy mugs has the lowest net USD 72 — USD 18 below runner-up Disposable cups.",
    };
    const correct = {
      activeLoss: 3 as const,
      activeWinners: [MUG_OPT_BUY],
      activeNetUsd: 72,
      activeGapUsd: 9,
      activeText: "Live result (L = 3): Buy mugs has the lowest net USD 72 — USD 9 below runner-up Rent mugs.",
    };
    for (const snap of [freeReplacements, neverRefund]) {
      expect(winnerMatchesState(snap, state3)).toBe(true);
      expect(gapMatchesState(snap, state3)).toBe(false);
    }
    expect(winnerMatchesState(correct, state3)).toBe(true);
    expect(gapMatchesState(correct, state3)).toBe(true);

    const buy = snapshotFromState(state3).options[MUG_OPT_BUY];
    expect(matchesOptionStock(buy, state3.options[MUG_OPT_BUY])).toBe(true);
    expect(matchesOptionCashFlow(buy, state3.options[MUG_OPT_BUY])).toBe(true);
    expect(
      matchesOptionCashFlow({ ...buy, dailyPaidUsd: [60, 0, 0], paidUsd: 60, netUsd: 60, gapUsd: 15 }, state3.options[MUG_OPT_BUY]),
    ).toBe(false);
    expect(matchesOptionStock({ ...buy, dailySupplied: [30, 30, 30], suppliedCount: 90, leftoverCount: 81 }, state3.options[MUG_OPT_BUY])).toBe(false);
  });

  test("preserves non-default L = 10 across Undo and rejects a reset to L = 3 or a drifted baseline", () => {
    const default3 = snapshotFromState(state3);
    const active10 = snapshotFromState(state10);
    expect(baselineMatchesFixed(default3)).toBe(true);
    expect(matchesPreservedUndoState(10, active10, active10, default3, 10)).toBe(true);
    expect(matchesPreservedUndoState(3, active10, default3, default3, 10)).toBe(false);
    expect(
      matchesPreservedUndoState(
        10,
        active10,
        { ...active10, baselineWinners: [MUG_OPT_DISPOSABLE], baselineNetUsd: 90 },
        default3,
        10,
      ),
    ).toBe(false);
  });
});
