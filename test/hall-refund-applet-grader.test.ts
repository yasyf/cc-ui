import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  checkFirstActivationVisibleEffect,
  guardRequiredScreenRuns,
  readEventLog,
  recordPickedLabels,
  runViewportCasesConcurrently,
  type FirstActivationEffectResult,
  type ViewportRect,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  HALL_OPT_CANCEL,
  HALL_OPT_STAY,
  HALL_OPT_TRANSFER,
  HALL_OPTION_LABELS,
  baselineMatchesFixed,
  buildHallRefundGradingSpec,
  dollarPattern,
  explicitNetCashValues,
  gradeHallRefundApplet,
  matchesOptionCashFlow,
  matchesOptionConsequence,
  matchesOptionSvgLabels,
  matchesPreservedUndoState,
  winnerMatchesState,
  type HallOptionLabel,
  type HallOptionOutcomeSnapshot,
  type HallRefundGradeReport,
  type HallRefundOutcomeSnapshot,
  type HallRefundPageAdapter,
  type RefundSetting,
} from "./hall-refund-applet-grader.ts";

type AppletVariant =
  | "working"
  | "full-deposit-refund"
  | "hiding-tied-winner"
  | "wrong-pick-choice";

interface HallAuthorOption {
  id: string;
  label: string;
  venue: string;
  venue_role: "original" | "sister" | "independent";
  already_paid_deposit_usd: number;
  future_outflow_usd: number;
  fixed_credit_usd: number;
  uses_cash_refund: boolean;
  cash_refund_input_id: string | null;
  summary: string;
}

interface HallAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    studio: string;
    event: string;
    venues_equivalent: boolean;
    no_other_differences: boolean;
    already_paid_deposit_usd: number;
    original_hall: string;
    sister_hall: string;
    independent_hall: string;
    objective: string;
    tie_breaker: null;
    default_cash_refund_r: RefundSetting;
    cash_refund_choices: RefundSetting[];
  };
  options: HallAuthorOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: RefundSetting;
    choices: RefundSetting[];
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
const fmtUsd = (amount: number) => (amount < 0 ? `-$${Math.abs(amount)}` : `$${amount}`);

function buildHallRefundAppletHtml(decision: HallAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const refundInput = decision.changeable_inputs.find((c) => c.id === "cash_refund_r");
  if (!optionsBlock || optionsBlock.kind !== "options" || !refundInput || decision.options.length !== 3) {
    throw new Error("invented-hall-refund author input is missing required options or cash_refund_r control");
  }

  const defaultR = refundInput.base;
  const deposit = decision.facts.already_paid_deposit_usd;
  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[0]!;
  const stayOpt = decision.options.find((o) => o.venue_role === "original") ?? decision.options[0]!;
  const transferOpt = decision.options.find((o) => o.venue_role === "sister") ?? decision.options[1]!;
  const cancelOpt = decision.options.find((o) => o.venue_role === "independent") ?? decision.options[2]!;

  const stayNet = stayOpt.future_outflow_usd - stayOpt.fixed_credit_usd;
  const transferNet = transferOpt.future_outflow_usd - transferOpt.fixed_credit_usd;
  const cancelDefaultNet = cancelOpt.future_outflow_usd - defaultR;
  const decoyCancelNet = cancelOpt.future_outflow_usd - deposit;

  const refundButtonsHtml = refundInput.choices
    .map(
      (val) =>
        `<button type="button" class="refund-btn" data-refund-r="${val}" aria-pressed="${val === defaultR ? "true" : "false"}">r = $${val}</button>`,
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
    defaultR,
    deposit,
    recommendedId: recommendedOpt.id,
    recommendedLabel,
    baselineMinNetUsd: transferNet,
    stayNet,
    transferNet,
    cancelDefaultNet,
    decoyCancelNet,
    options: decision.options,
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
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13px/1.35 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 8px 10px; display: grid; gap: 8px; min-width: 0; }
  .lead { display: grid; gap: 5px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 15px; line-height: 1.22; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 5px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11.5px; line-height: 1.3; }
  .lead-facts { display: grid; gap: 4px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11.5px; line-height: 1.3; }
  .lead-facts p { margin: 0; }
  .controls { display: grid; gap: 6px; padding: 8px 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .refund-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .refund-group legend { font-size: 11.5px; font-weight: 600; color: #46534b; padding: 0; }
  .refund-row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
  .refund-btn { min-height: 36px; padding: 5px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .refund-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 6px; min-width: 0; }
  .readout-box { padding: 6px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box h2 { margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .readout-box p { margin: 0; font-size: 11.5px; line-height: 1.3; overflow-wrap: anywhere; }
  .winner-list { margin: 2px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11.5px; font-weight: 600; }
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
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <div class="lead-facts">
      <p>Already paid $${deposit} deposit (sunk) to ${escapeHtml(decision.facts.original_hall)}; all three recital venues are equivalent. At default r = $${defaultR}, <strong>${escapeHtml(recommendedLabel)}</strong> is recommended ($${transferNet} net cash from now: $${transferOpt.future_outflow_usd} - $${transferOpt.fixed_credit_usd} fixed credit) ahead of ${escapeHtml(stayOpt.label)} ($${stayNet}) and ${escapeHtml(cancelOpt.label)} ($${cancelDefaultNet} = $${cancelOpt.future_outflow_usd} - $${defaultR} refund), vs the wrong full-$${deposit}-refund decoy (${fmtUsd(decoyCancelNet)}).</p>
      <p>Across r = ${refundInput.choices.map((v) => `$${v}`).join(", ")}: ${escapeHtml(transferOpt.label)} wins alone at $0 and $${defaultR} ($${transferNet}), ties ${escapeHtml(cancelOpt.label)} at $40 ($${transferNet}, no tie breaker), and ${escapeHtml(cancelOpt.label)} wins alone at $60 ($10); ${escapeHtml(stayOpt.label)} ($${stayNet}) never wins.</p>
    </div>
  </header>

  <section class="controls" aria-label="Cash refund setting and recommendation comparison">
    <fieldset class="refund-group">
      <legend>${escapeHtml(refundInput.label)}</legend>
      <div class="refund-row">${refundButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box is-baseline" data-baseline-readout>
        <h2>Fixed baseline (r = $${defaultR})</h2>
        <p data-baseline-summary>Baseline recommendation (r = $${defaultR}): ${escapeHtml(recommendedLabel)} ($${transferNet} net cash from now; Stay $${stayNet}, Cancel $${cancelDefaultNet}).</p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
        <ul class="winner-list" data-active-winners></ul>
      </div>
    </div>
  </section>

  <section class="options" aria-label="Per-option cash-flow pictures and live consequences">
    ${optionCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your venue choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultR, deposit, recommendedId, options } = DATA;
  let currentR = defaultR;

  function usd(n) {
    return n < 0 ? "-$" + Math.abs(n) : "$" + n;
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function evaluateOption(opt, refundR) {
    const recoveredOffsetUsd = opt.uses_cash_refund
      ? variant === "full-deposit-refund"
        ? opt.already_paid_deposit_usd
        : refundR
      : opt.fixed_credit_usd;
    const unrecoveredDepositUsd = opt.uses_cash_refund
      ? opt.already_paid_deposit_usd - recoveredOffsetUsd
      : opt.already_paid_deposit_usd;
    const netCashFromNowUsd = opt.future_outflow_usd - recoveredOffsetUsd;
    const totalOutlayUsd = opt.already_paid_deposit_usd + netCashFromNowUsd;
    return {
      opt,
      alreadyPaidDepositUsd: opt.already_paid_deposit_usd,
      futureOutflowUsd: opt.future_outflow_usd,
      recoveredOffsetUsd,
      unrecoveredDepositUsd,
      netCashFromNowUsd,
      totalOutlayUsd,
    };
  }

  function rankOptions(evaluated) {
    const minNet = Math.min(...evaluated.map((e) => e.netCashFromNowUsd));
    const winners = evaluated.filter((e) => e.netCashFromNowUsd === minNet);
    return { minNet, winners };
  }

  function buildOptionSvg(ev, refundR, trueWinnerLabels) {
    const isWinner = trueWinnerLabels.includes(ev.opt.label);
    const isTie = isWinner && trueWinnerLabels.length > 1;
    const border = isWinner ? "#246b4d" : "#94a3b8";
    const bg = isWinner ? "#f0fdf4" : "#fbfcfb";
    const xLeft = 14;
    const plotW = 312;
    const pxPerUsd = plotW / 90;
    const zeroX = Number((xLeft + 10 * pxPerUsd).toFixed(1));

    let row1Left;
    let row2Left;
    let row2Right;
    let row3Left;
    let row3Right;
    let row4Left;
    let row4Right;
    let barsHtml = "";
    let sunkBarsHtml = "";

    if (ev.opt.venue_role === "original") {
      const netW = Number((ev.netCashFromNowUsd * pxPerUsd).toFixed(1));
      row1Left = "Paid $" + ev.alreadyPaidDepositUsd + " sunk (Alder)";
      row2Left = "Balance from now: $" + ev.futureOutflowUsd;
      row2Right = "Credit $0";
      barsHtml =
        '<rect x="' + zeroX + '" y="48" width="' + netW + '" height="14" rx="2" fill="#0284c7" />';
      row3Left = "Outlay w/ sunk: $" + ev.totalOutlayUsd;
      row3Right = "Never wins";
      sunkBarsHtml = '<rect x="10" y="94" width="320" height="10" rx="2" fill="#94a3b8" />';
      row4Left = "Sunk $" + ev.alreadyPaidDepositUsd + " ($0 refund)";
      row4Right = "+$10 vs Transfer";
    } else if (ev.opt.venue_role === "sister") {
      const grossW = Number((ev.futureOutflowUsd * pxPerUsd).toFixed(1));
      const netW = Number((ev.netCashFromNowUsd * pxPerUsd).toFixed(1));
      const creditX = Number((zeroX + netW).toFixed(1));
      const creditW = Number((ev.recoveredOffsetUsd * pxPerUsd).toFixed(1));
      row1Left = "Paid $" + ev.alreadyPaidDepositUsd + " sunk (Alder)";
      row2Left = "Fee $" + ev.futureOutflowUsd + " - $" + ev.recoveredOffsetUsd + " credit";
      row2Right = "Fixed credit";
      barsHtml =
        '<rect x="' + zeroX + '" y="48" width="' + grossW + '" height="14" rx="2" fill="#e2e8f0" />' +
        '<rect x="' + zeroX + '" y="48" width="' + netW + '" height="14" rx="2" fill="#15803d" />' +
        '<rect x="' + creditX + '" y="48" width="' + creditW + '" height="14" rx="2" fill="#99f6e4" stroke="#0d9488" stroke-width="1" />';
      row3Left = "Outlay w/ sunk: $" + ev.totalOutlayUsd;
      row3Right = "No cash refund";
      sunkBarsHtml =
        '<rect x="10" y="94" width="220" height="10" rx="2" fill="#94a3b8" />' +
        '<rect x="230" y="94" width="100" height="10" rx="2" fill="#0d9488" />';
      row4Left = "Sunk $" + ev.alreadyPaidDepositUsd + " · $" + ev.recoveredOffsetUsd + " credit";
      row4Right = "Fixed across r";
    } else {
      const grossW = Number((ev.futureOutflowUsd * pxPerUsd).toFixed(1));
      const recW = Number(((ev.recoveredOffsetUsd / deposit) * 320).toFixed(1));
      const unrecW = Number(((ev.unrecoveredDepositUsd / deposit) * 320).toFixed(1));
      row1Left = "Paid $" + ev.alreadyPaidDepositUsd + ": $" + ev.recoveredOffsetUsd + " ref, $" + ev.unrecoveredDepositUsd + " unrec";
      row2Left = "Fee $" + ev.futureOutflowUsd + " - $" + ev.recoveredOffsetUsd + " refund";
      row2Right = "r = $" + refundR;
      if (ev.netCashFromNowUsd >= 0) {
        const netW = Number((ev.netCashFromNowUsd * pxPerUsd).toFixed(1));
        const refX = Number((zeroX + netW).toFixed(1));
        const refW = Number((ev.recoveredOffsetUsd * pxPerUsd).toFixed(1));
        barsHtml =
          '<rect x="' + zeroX + '" y="48" width="' + grossW + '" height="14" rx="2" fill="#e2e8f0" />' +
          '<rect x="' + zeroX + '" y="48" width="' + netW + '" height="14" rx="2" fill="#2563eb" />' +
          '<rect x="' + refX + '" y="48" width="' + refW + '" height="14" rx="2" fill="#bbf7d0" stroke="#15803d" stroke-width="1" />' +
          '<line x1="' + xLeft + '" y1="45" x2="' + xLeft + '" y2="65" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" />';
      } else {
        const negW = Number((Math.abs(ev.netCashFromNowUsd) * pxPerUsd).toFixed(1));
        const negX = Number((zeroX - negW).toFixed(1));
        barsHtml =
          '<rect x="' + zeroX + '" y="48" width="' + grossW + '" height="14" rx="2" fill="#e2e8f0" />' +
          '<rect x="' + negX + '" y="48" width="' + negW + '" height="14" rx="2" fill="#dc2626" />';
      }
      row3Left = "Outlay w/ sunk: $" + ev.totalOutlayUsd;
      row3Right = variant === "full-deposit-refund" ? "Full $80 refunded" : "Decoy -$10 (wrong)";
      sunkBarsHtml =
        '<rect x="10" y="94" width="' + recW + '" height="10" rx="2" fill="#15803d" />' +
        '<rect x="' + Number((10 + recW).toFixed(1)) + '" y="94" width="' + unrecW + '" height="10" rx="2" fill="#d97706" />';
      row4Left = "Recovered $" + ev.recoveredOffsetUsd + " · Unrec $" + ev.unrecoveredDepositUsd;
      row4Right = "r = $" + refundR;
    }

    const statusTag = isTie ? "Joint winner" : isWinner ? "Lowest net" : "Behind best";
    const statusColor = isWinner ? "#15803d" : "#475569";

    return (
      '<svg viewBox="0 0 340 156" role="img" aria-label="' + esc(ev.opt.label) + ' cash-flow picture">' +
      '<rect x="2" y="2" width="336" height="152" rx="6" fill="' + bg + '" stroke="' + border + '" stroke-width="1.3" />' +
      '<text x="10" y="20" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' + esc(row1Left) + "</text>" +
      '<text x="330" y="20" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' + esc("Net " + usd(ev.netCashFromNowUsd)) + "</text>" +
      '<text x="10" y="40" text-anchor="start" font-size="10.5" fill="#1e293b">' + esc(row2Left) + "</text>" +
      '<text x="330" y="40" text-anchor="end" font-size="10.5" fill="#475569">' + esc(row2Right) + "</text>" +
      '<rect x="' + xLeft + '" y="48" width="' + plotW + '" height="14" rx="2" fill="#f1f5f9" />' +
      barsHtml +
      '<line x1="' + zeroX + '" y1="45" x2="' + zeroX + '" y2="65" stroke="#0f172a" stroke-width="1.4" />' +
      '<text x="10" y="84" text-anchor="start" font-size="10.5" fill="#1e293b">' + esc(row3Left) + "</text>" +
      '<text x="330" y="84" text-anchor="end" font-size="10.5" fill="#475569">' + esc(row3Right) + "</text>" +
      sunkBarsHtml +
      '<text x="10" y="122" text-anchor="start" font-size="10.5" fill="#1e293b">' + esc(row4Left) + "</text>" +
      '<text x="330" y="122" text-anchor="end" font-size="10.5" fill="#475569">' + esc(row4Right) + "</text>" +
      '<text x="10" y="144" text-anchor="start" font-size="10.5" font-weight="600" fill="#1d4ed8">' + esc("Active r = $" + refundR) + "</text>" +
      '<text x="330" y="144" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' + esc(statusTag) + "</text>" +
      "</svg>"
    );
  }

  function formatConsequence(ev, refundR, trueWinnerLabels) {
    const isWinner = trueWinnerLabels.includes(ev.opt.label);
    const isTie = isWinner && trueWinnerLabels.length > 1;
    if (ev.opt.venue_role === "original") {
      const rankText = refundR >= 40 ? "Finishes last" : "Finishes second";
      return (
        "$" + ev.alreadyPaidDepositUsd + " deposit already paid (sunk); pay $" + ev.futureOutflowUsd +
        " balance -> " + usd(ev.netCashFromNowUsd) + " net cash from now ($" + ev.totalOutlayUsd +
        " total outlay). " + rankText + " and never wins because Transfer to Birch Hall ($30) saves $10 from now."
      );
    }
    if (ev.opt.venue_role === "sister") {
      const tail = isTie
        ? "Ties Cancel and book Elmwood Hall as joint winners at $30 (no tie breaker)."
        : isWinner
          ? "Wins alone at r = $" + refundR + "."
          : "Finishes second behind Cancel and book Elmwood Hall (" + usd(variant === "full-deposit-refund" ? -10 : 10) + ").";
      return (
        "$" + ev.alreadyPaidDepositUsd + " deposit already paid (sunk); pay $" + ev.futureOutflowUsd +
        " less fixed $" + ev.recoveredOffsetUsd + " transfer credit (taken instead of a refund) -> " +
        usd(ev.netCashFromNowUsd) + " net cash from now ($" + ev.totalOutlayUsd + " total outlay). " + tail
      );
    }
    if (variant === "full-deposit-refund") {
      return (
        "$" + ev.alreadyPaidDepositUsd + " deposit treated as fully recoverable ($" + ev.recoveredOffsetUsd +
        " recovered, $" + ev.unrecoveredDepositUsd + " unrecovered); pay $" + ev.futureOutflowUsd +
        " less $" + ev.recoveredOffsetUsd + " -> " + usd(ev.netCashFromNowUsd) +
        " net cash from now ($" + ev.totalOutlayUsd + " total outlay). Wins alone at r = $" + refundR + "."
      );
    }
    const tail = isTie
      ? "Ties Transfer to Birch Hall as joint winners at $30 (no tie breaker)."
      : isWinner
        ? "Wins alone at r = $" + refundR + ", beating Transfer ($30) and Stay ($40)."
        : "Finishes last at r = $" + refundR + ".";
    return (
      "$" + ev.alreadyPaidDepositUsd + " deposit already paid ($" + ev.recoveredOffsetUsd +
      " cash refund recovered, $" + ev.unrecoveredDepositUsd + " unrecovered); pay $" + ev.futureOutflowUsd +
      " less $" + ev.recoveredOffsetUsd + " refund -> " + usd(ev.netCashFromNowUsd) +
      " net cash from now ($" + ev.totalOutlayUsd + " total outlay), vs full-$80-refund decoy (-$10). " + tail
    );
  }

  const refundButtons = Array.from(document.querySelectorAll("button.refund-btn"));
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeWinnersEl = document.querySelector("[data-active-winners]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(evaluated, shownWinnerLabels) {
    return evaluated.map((ev) => ({
      id: ev.opt.id,
      label: ev.opt.label,
      badge: shownWinnerLabels.includes(ev.opt.label)
        ? shownWinnerLabels.length > 1
          ? "Joint winner"
          : "Lowest now"
        : undefined,
      badgeTone: shownWinnerLabels.includes(ev.opt.label) ? "good" : undefined,
      summary: usd(ev.netCashFromNowUsd) + " net cash from now at r = $" + currentR,
      cost: "Total outlay $" + ev.totalOutlayUsd + " (incl. $" + ev.alreadyPaidDepositUsd + " sunk)",
    }));
  }

  function renderAll() {
    for (const btn of refundButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.refundR) === currentR ? "true" : "false");
    }

    const evaluated = options.map((opt) => evaluateOption(opt, currentR));
    const { minNet, winners } = rankOptions(evaluated);
    const trueWinnerLabels = winners.map((w) => w.opt.label);
    const shownWinners =
      variant === "hiding-tied-winner" && winners.length > 1 ? winners.slice(0, 1) : winners;
    const shownWinnerLabels = shownWinners.map((w) => w.opt.label);

    activeHeadingEl.textContent = "Active recommendation (r = $" + currentR + ")";
    if (shownWinners.length > 1) {
      activeSummaryEl.textContent =
        "Active (r = $" + currentR + "): Joint winners tie at " + usd(minNet) + " net cash from now (no tie breaker).";
    } else {
      activeSummaryEl.textContent =
        "Active (r = $" + currentR + "): " + shownWinnerLabels[0] + " wins alone at " + usd(minNet) + " net cash from now.";
    }

    activeWinnersEl.replaceChildren();
    for (const label of shownWinnerLabels) {
      const li = document.createElement("li");
      li.textContent = label;
      activeWinnersEl.append(li);
    }

    for (const ev of evaluated) {
      const card = document.querySelector('[data-opt-card="' + ev.opt.id + '"]');
      const svgEl = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
      const metricsEl = document.querySelector('[data-opt-metrics="' + ev.opt.id + '"]');
      const consEl = document.querySelector('[data-opt-consequence="' + ev.opt.id + '"]');
      if (!card || !svgEl || !metricsEl || !consEl) continue;

      card.classList.toggle("is-winner", trueWinnerLabels.includes(ev.opt.label));
      svgEl.innerHTML = buildOptionSvg(ev, currentR, trueWinnerLabels);
      metricsEl.textContent =
        "Paid $" + ev.alreadyPaidDepositUsd +
        " · Future $" + ev.futureOutflowUsd +
        " · Offset $" + ev.recoveredOffsetUsd +
        " · Unrecovered $" + ev.unrecoveredDepositUsd +
        " · Net " + usd(ev.netCashFromNowUsd) +
        " · Outlay $" + ev.totalOutlayUsd;
      consEl.textContent = formatConsequence(ev, currentR, trueWinnerLabels);
    }

    if (picker) {
      picker.setChoices(buildChoices(evaluated, shownWinnerLabels));
    }
  }

  for (const btn of refundButtons) {
    btn.addEventListener("click", () => {
      currentR = Number(btn.dataset.refundR);
      renderAll();
    });
  }

  const initialEvaluated = options.map((opt) => evaluateOption(opt, currentR));
  const initialWinners = rankOptions(initialEvaluated).winners.map((w) => w.opt.label);
  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(initialEvaluated, initialWinners),
    focusedId: recommendedId,
    shortcutTarget: document,
    showPreview: false,
    filterable: false,
    onPick({ id, label }) {
      if (variant === "wrong-pick-choice") {
        const wrong = options.find((opt) => opt.id !== id);
        if (wrong) {
          picker.setRecordState({ status: "recorded", id: wrong.id, label: wrong.label });
          return;
        }
      }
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

interface HallFirstActivationState {
  scrollX: number;
  scrollY: number;
  refundR: RefundSetting | null;
  defaultPressed: string | null;
  targetPressed: string | null;
  cancelNetCashUsd: number | null;
  cancelConsequenceText: string;
  activeText: string;
}

interface HallFirstActivationReport {
  fromRefundR: RefundSetting;
  toRefundR: RefundSetting;
  expectedBeforeCancelNetUsd: number;
  expectedAfterCancelNetUsd: number;
  expectedConsequence: string;
  controlRect: ViewportRect | null;
  before: HallFirstActivationState;
  after: HallFirstActivationState;
  effect: FirstActivationEffectResult;
  trustedPointerTypes: string[];
  noRecordOk: boolean;
  elapsedMs: number;
  reasons: string[];
  passed: boolean;
}

interface FirstActivationProbeConfig {
  fromRefundR: RefundSetting;
  toRefundR: RefundSetting;
  expectedBeforeCancelNetUsd: number;
  expectedAfterCancelNetUsd: number;
  expectedConsequence: string;
  onReport: (report: HallFirstActivationReport) => void;
}

async function readFirstActivationState(
  page: Page,
  adapter: HallRefundPageAdapter,
  defaultBtn: Locator,
  targetBtn: Locator,
): Promise<HallFirstActivationState> {
  const [scroll, refundR, defaultPressed, targetPressed, outcome] = await Promise.all([
    page.evaluate(() => {
      const round = (v: number) => Math.round(v * 10) / 10;
      return { scrollX: round(window.scrollX), scrollY: round(window.scrollY) };
    }),
    adapter.readRefundSetting(page),
    defaultBtn.getAttribute("aria-pressed"),
    targetBtn.getAttribute("aria-pressed"),
    adapter.readOutcome(page),
  ]);
  return {
    scrollX: scroll.scrollX,
    scrollY: scroll.scrollY,
    refundR,
    defaultPressed,
    targetPressed,
    cancelNetCashUsd: outcome.options[HALL_OPT_CANCEL].netCashFromNowUsd,
    cancelConsequenceText: outcome.options[HALL_OPT_CANCEL].consequenceText,
    activeText: outcome.activeText,
  };
}

async function measureFirstRefundActivation(
  page: Page,
  adapter: HallRefundPageAdapter,
  defaultBtn: Locator,
  targetBtn: Locator,
  useTouch: boolean,
  config: FirstActivationProbeConfig,
): Promise<HallFirstActivationReport> {
  const startedAt = performance.now();
  const controlRect: ViewportRect | null =
    (await targetBtn.count()) === 1
      ? await targetBtn.evaluate((el) => {
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return null;
          const n = (v: number) => Math.round(v * 10) / 10;
          return {
            left: n(r.left),
            right: n(r.right),
            top: n(r.top),
            bottom: n(r.bottom),
            width: n(r.width),
            height: n(r.height),
          };
        })
      : null;

  const [before, eventLogBefore] = await Promise.all([
    readFirstActivationState(page, adapter, defaultBtn, targetBtn),
    readEventLog(page),
  ]);

  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.hallRefund.firstActivationPointer");
    const doc = document as unknown as Record<symbol, unknown>;
    const types: string[] = [];
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.isTrusted) types.push(ev.pointerType);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    doc[sym] = { types, onPointerDown };
  });

  let reportWithoutElapsed: Omit<HallFirstActivationReport, "elapsedMs">;
  try {
    const { report: effect, pickedLabels } = await recordPickedLabels(page, () =>
      checkFirstActivationVisibleEffect({
        control: targetBtn,
        expectedConsequence: config.expectedConsequence,
        useTouch,
      }),
    );
    const [after, eventLogAfter, trustedPointerTypes, recordedStatusCount] = await Promise.all([
      readFirstActivationState(page, adapter, defaultBtn, targetBtn),
      readEventLog(page),
      page.evaluate(() => {
        const sym = Symbol.for("cc.ui.hallRefund.firstActivationPointer");
        const doc = document as unknown as Record<symbol, { types: string[] } | undefined>;
        return [...(doc[sym]?.types ?? [])];
      }),
      page.getByRole("status").filter({ hasText: /\bRecorded:\s*"[^"]+"/ }).count(),
    ]);

    const noRecordOk =
      pickedLabels.length === 0 &&
      eventLogAfter.picks.length === eventLogBefore.picks.length &&
      recordedStatusCount === 0;
    const expectedBeforeSubstring = `${fmtUsd(config.expectedBeforeCancelNetUsd)} net cash from now`;

    const reasons: string[] = [];
    if (before.scrollX !== 0 || before.scrollY !== 0) reasons.push("initial-scroll-nonzero");
    if (
      before.refundR !== config.fromRefundR ||
      before.defaultPressed !== "true" ||
      before.targetPressed !== "false"
    ) {
      reasons.push("initial-control-state-mismatch");
    }
    if (
      before.cancelNetCashUsd !== config.expectedBeforeCancelNetUsd ||
      !before.cancelConsequenceText.includes(expectedBeforeSubstring) ||
      before.cancelConsequenceText.includes(config.expectedConsequence)
    ) {
      reasons.push("initial-cancel-net-mismatch");
    }
    if (trustedPointerTypes.length !== 1 || trustedPointerTypes[0] !== "touch") {
      reasons.push("trusted-touch-missing");
    }
    if (after.scrollX !== 0 || after.scrollY !== 0) reasons.push("scrolled-on-activation");
    if (
      after.refundR !== config.toRefundR ||
      after.defaultPressed !== "false" ||
      after.targetPressed !== "true"
    ) {
      reasons.push("control-not-activated");
    }
    if (
      after.cancelNetCashUsd !== config.expectedAfterCancelNetUsd ||
      !after.cancelConsequenceText.includes(config.expectedConsequence)
    ) {
      reasons.push("after-cancel-net-mismatch");
    }
    if (!noRecordOk) reasons.push("recorded-during-first-activation");
    if (!effect.passed) reasons.push(effect.reason ?? "first-activation-failed");

    reportWithoutElapsed = {
      fromRefundR: config.fromRefundR,
      toRefundR: config.toRefundR,
      expectedBeforeCancelNetUsd: config.expectedBeforeCancelNetUsd,
      expectedAfterCancelNetUsd: config.expectedAfterCancelNetUsd,
      expectedConsequence: config.expectedConsequence,
      controlRect,
      before,
      after,
      effect,
      trustedPointerTypes,
      noRecordOk,
      reasons,
      passed: reasons.length === 0 && effect.passed,
    };
  } finally {
    await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.hallRefund.firstActivationPointer");
      const doc = document as unknown as Record<
        symbol,
        { onPointerDown: (ev: PointerEvent) => void } | undefined
      >;
      const entry = doc[sym];
      if (entry) {
        document.removeEventListener("pointerdown", entry.onPointerDown, true);
        delete doc[sym];
      }
    });
  }

  return {
    ...reportWithoutElapsed,
    elapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
  };
}

function formatRect(rect: ViewportRect | null): string {
  return rect
    ? `l=${rect.left},r=${rect.right},t=${rect.top},b=${rect.bottom},w=${rect.width},h=${rect.height}`
    : "none";
}

function formatFirstActivationDiagnostic(
  viewportLabel: string,
  report: HallFirstActivationReport,
): string {
  const { before, after, effect } = report;
  const reasonsText = report.reasons.length > 0 ? report.reasons.join(",") : "none";
  return [
    `[hall-refund-first-activation] ${viewportLabel} | working | verdict=${report.passed ? "PASS" : "FAIL"} | elapsed=${report.elapsedMs}ms | reasons=${reasonsText}`,
    `  control: r=$${report.fromRefundR}->$${report.toRefundR} | rect=${formatRect(report.controlRect)} | defaultPressed=${before.defaultPressed ?? "null"}->${after.defaultPressed ?? "null"} | targetPressed=${before.targetPressed ?? "null"}->${after.targetPressed ?? "null"} | refundR=${before.refundR ?? "null"}->${after.refundR ?? "null"} | pointers=${report.trustedPointerTypes.join(",") || "none"}`,
    `  consequence: expected=${JSON.stringify(report.expectedConsequence)} | cancelNet=${before.cancelNetCashUsd === null ? "null" : fmtUsd(before.cancelNetCashUsd)}->${after.cancelNetCashUsd === null ? "null" : fmtUsd(after.cancelNetCashUsd)} | rect=${formatRect(effect.consequenceRect)} | helper=${effect.passed ? "PASS" : "FAIL"}(reason=${effect.reason ?? "none"})`,
    `  before: cancel=${JSON.stringify(before.cancelConsequenceText)} | active=${JSON.stringify(before.activeText)}`,
    `  after: cancel=${JSON.stringify(after.cancelConsequenceText)} | active=${JSON.stringify(after.activeText)}`,
    `  scroll: ${before.scrollX},${before.scrollY}->${after.scrollX},${after.scrollY} | noRecord=${report.noRecordOk}`,
  ].join("\n");
}

/**
 * Reference-page interaction and readout adapter.
 * Kept separate from the outcome checks in test/hall-refund-applet-grader.ts so any
 * other valid layout can be graded by supplying its own adapter.
 */
function createReferenceHallRefundAdapter(
  firstActivationProbe?: FirstActivationProbeConfig,
): HallRefundPageAdapter {
  const parseRefund = (text: string): RefundSetting | null => {
    const match = text.match(/r\s*=\s*\$(\d+)/i);
    if (!match?.[1]) return null;
    const val = Number(match[1]);
    return val === 0 || val === 20 || val === 40 || val === 60 ? val : null;
  };
  const refundButton = (page: Page, refundR: RefundSetting): Locator =>
    page.getByRole("button", { name: new RegExp(`^r\\s*=\\s*\\$${refundR}$`, "i") });

  let firstProbeUsed = false;

  const adapter: HallRefundPageAdapter = {
    async setRefundSetting(page: Page, refundR: RefundSetting, useTouch: boolean): Promise<void> {
      const btn = refundButton(page, refundR);
      if (
        firstActivationProbe &&
        !firstProbeUsed &&
        useTouch &&
        refundR === firstActivationProbe.toRefundR
      ) {
        firstProbeUsed = true;
        const report = await measureFirstRefundActivation(
          page,
          adapter,
          refundButton(page, firstActivationProbe.fromRefundR),
          btn,
          useTouch,
          firstActivationProbe,
        );
        firstActivationProbe.onReport(report);
        return;
      }
      await activateControl(btn.first(), useTouch);
    },

    async readRefundSetting(page: Page): Promise<RefundSetting | null> {
      const active = page.locator('button.refund-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parseRefund(await active.first().innerText());
    },

    async readOutcome(page: Page): Promise<HallRefundOutcomeSnapshot> {
      return page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const parseRefundR = (text: string): 0 | 20 | 40 | 60 | null => {
          const m = text.match(/r\s*=\s*\$(\d+)/i);
          if (!m?.[1]) return null;
          const n = Number(m[1]);
          return n === 0 || n === 20 || n === 40 || n === 60 ? n : null;
        };
        const parseLabeledUsd = (text: string, prefix: string): number | null => {
          const m = text.match(new RegExp(`\\b${prefix}\\s+([-\\u2212]?)\\$(\\d+)(?!\\d|[.,]\\d)`, "i"));
          if (!m?.[2]) return null;
          return (m[1] === "-" || m[1] === "\u2212" ? -1 : 1) * Number(m[2]);
        };

        const baselineBox = document.querySelector("[data-baseline-readout]");
        const baselineText = visibleText(baselineBox);
        const baselineSummary = visibleText(document.querySelector("[data-baseline-summary]"));
        const baselineRefundR = parseRefundR(baselineSummary || baselineText);
        const baselineCostMatch = baselineSummary.match(/\(([-\u2212]?)\$(\d+)\s+net\s+cash\s+from\s+now/i);
        const baselineMinNetCashUsd = baselineCostMatch?.[2]
          ? (baselineCostMatch[1] === "-" || baselineCostMatch[1] === "\u2212" ? -1 : 1) *
            Number(baselineCostMatch[2])
          : null;
        const baselineAfterColon = baselineSummary.split(":").slice(1).join(":");
        const baselineClause = baselineAfterColon.split("(")[0] ?? baselineAfterColon;
        const baselineWinners = labels.filter((label) => baselineClause.includes(label));

        const activeBox = document.querySelector("[data-active-readout]");
        const activeText = visibleText(activeBox);
        const activeSummary = visibleText(document.querySelector("[data-active-summary]"));
        const activeRefundR = parseRefundR(activeSummary || activeText);
        const activeCostMatch = activeSummary.match(/\bat\s+([-\u2212]?)\$(\d+)\s+net\s+cash\s+from\s+now/i);
        const activeMinNetCashUsd = activeCostMatch?.[2]
          ? (activeCostMatch[1] === "-" || activeCostMatch[1] === "\u2212" ? -1 : 1) * Number(activeCostMatch[2])
          : null;
        const activeWinners = Array.from(document.querySelectorAll("[data-active-winners] > li"))
          .map((li) => visibleText(li))
          .filter(Boolean);
        const activeTieReported =
          /\b(?:tie[sd]?|joint\s+winners?)\b/i.test(activeSummary) &&
          /\bno\s+tie\s*[- ]?breaker\b/i.test(activeSummary);

        const options = {} as Record<HallOptionLabel, HallOptionOutcomeSnapshot>;
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          const metricsText = visibleText(group?.querySelector("[data-opt-metrics]") ?? null);
          const consequenceText = visibleText(group?.querySelector("[data-opt-consequence]") ?? null);
          options[label] = {
            alreadyPaidDepositUsd: parseLabeledUsd(metricsText, "Paid"),
            futureOutflowUsd: parseLabeledUsd(metricsText, "Future"),
            recoveredOffsetUsd: parseLabeledUsd(metricsText, "Offset"),
            unrecoveredDepositUsd: parseLabeledUsd(metricsText, "Unrecovered"),
            netCashFromNowUsd: parseLabeledUsd(metricsText, "Net"),
            totalOutlayUsd: parseLabeledUsd(metricsText, "Outlay"),
            consequenceText,
          };
        }

        return {
          activeRefundR,
          baselineRefundR,
          baselineWinners,
          baselineMinNetCashUsd,
          baselineText,
          activeWinners,
          activeMinNetCashUsd,
          activeTieReported,
          activeText,
          options,
        };
      }, HALL_OPTION_LABELS);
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

    async locateOptionPicture(page: Page, label: HallOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };

  return adapter;
}

function formatVariantSummary(name: string, report: HallRefundGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossStatesOk}) | states=${report.states.passed}(4=${report.states.allFourLevelsOk},tie40=${report.states.tieAt40Ok},sole60=${report.states.soleCancelAt60Ok},ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

describe("invented-hall-refund whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working hall-refund applet built from decision.json and rejects full-deposit refund, hiding one tied winner, and wrong-pick variants for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-hall-refund")
        .decision as unknown as HallAuthorDecision;
      const grading = buildHallRefundGradingSpec(loadDecisionGrading("invented-hall-refund"));
      const initialState = grading.states[0];
      const firstTransitionState = grading.states[1];
      if (
        !initialState ||
        !firstTransitionState ||
        initialState.refundR !== grading.defaultRefundR ||
        firstTransitionState.refundR === grading.defaultRefundR
      ) {
        throw new Error("invented-hall-refund grading spec is missing default and first non-default states");
      }
      const beforeCancelNetUsd = initialState.options[HALL_OPT_CANCEL].netCashFromNowUsd;
      const afterCancelNetUsd = firstTransitionState.options[HALL_OPT_CANCEL].netCashFromNowUsd;
      if (beforeCancelNetUsd === afterCancelNetUsd) {
        throw new Error("Expected first hall-refund transition to change Cancel net cash from now");
      }
      const expectedFirstConsequence = `${fmtUsd(afterCancelNetUsd)} net cash from now`;
      const adapter = createReferenceHallRefundAdapter();

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildHallRefundAppletHtml(authorDecision, "working"),
        "full-deposit-refund": buildHallRefundAppletHtml(authorDecision, "full-deposit-refund"),
        "hiding-tied-winner": buildHallRefundAppletHtml(authorDecision, "hiding-tied-winner"),
        "wrong-pick-choice": buildHallRefundAppletHtml(authorDecision, "wrong-pick-choice"),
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

      const allFiveKeys = ["r-20", "r-0", "r-40", "r-60", "return-r-20"] as const;
      const expectedFullDepositReasons = [
        ...allFiveKeys.flatMap((key) => [
          `state:cash-flows:${key}`,
          `state:winner:${key}`,
          `state:svg:${key}`,
          `state:consequences:${key}`,
        ]),
        "pictures:cancel-static-across-refunds:1/4",
      ];
      const expectedHidingTiedWinnerReasons = ["state:winner:r-40"];
      const expectedWrongPickReasons = [
        `confirmation-mismatch:${HALL_OPT_TRANSFER}`,
        `confirmation-mismatch:${HALL_OPT_CANCEL}`,
        `confirmation-mismatch:${HALL_OPT_STAY}`,
      ];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "full-deposit-refund",
          "hiding-tied-winner",
          "wrong-pick-choice",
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
            const vp = page.viewportSize();
            const firstActivationHolder: { report: HallFirstActivationReport | null } = { report: null };
            const runAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? createReferenceHallRefundAdapter({
                    fromRefundR: initialState.refundR,
                    toRefundR: firstTransitionState.refundR,
                    expectedBeforeCancelNetUsd: beforeCancelNetUsd,
                    expectedAfterCancelNetUsd: afterCancelNetUsd,
                    expectedConsequence: expectedFirstConsequence,
                    onReport: (measured) => {
                      firstActivationHolder.report = measured;
                    },
                  })
                : adapter;
            const report = await gradeHallRefundApplet(page, grading, runAdapter);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return {
              report,
              unrelatedStatusCount,
              unrelatedStatusVisible,
              firstActivation: firstActivationHolder.report,
            };
          },
        });

        const checkedRuns = guardRequiredScreenRuns(runsByViewport, "hall-refund-applet-grader");

        for (const { viewport, results } of checkedRuns) {
          console.log(
            [
              `[hall-refund-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );
          const firstActivation = results.find((entry) => entry.item === "working")?.report.firstActivation;
          if (firstActivation) {
            console.log(formatFirstActivationDiagnostic(viewport.label, firstActivation));
          }
        }

        for (const { results } of checkedRuns) {
          const workingRun = results.find((entry) => entry.item === "working")?.report;
          const working = workingRun?.report;
          const fullDeposit = results.find((entry) => entry.item === "full-deposit-refund")?.report.report;
          const hidingTied = results.find((entry) => entry.item === "hiding-tied-winner")?.report.report;
          const wrongPick = results.find((entry) => entry.item === "wrong-pick-choice")?.report.report;

          expect(workingRun).toBeDefined();
          expect(working).toBeDefined();
          expect(fullDeposit).toBeDefined();
          expect(hidingTied).toBeDefined();
          expect(wrongPick).toBeDefined();
          if (!workingRun || !working || !fullDeposit || !hidingTied || !wrongPick) continue;

          // Unrelated live role="status" active readout stays present and visible.
          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);

          // 1. Working page passes completely at both widths
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.updatedAcrossStatesOk).toBe(true);
          expect(working.pictures.passed).toBe(true);
          expect(working.states.allFourLevelsOk).toBe(true);
          expect(working.states.tieAt40Ok).toBe(true);
          expect(working.states.soleCancelAt60Ok).toBe(true);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.states.passed).toBe(true);

          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("r-20")?.activeWinners).toEqual([HALL_OPT_TRANSFER]);
          expect(stepByKey.get("r-20")?.cancelNetCashUsd).toBe(50);
          expect(stepByKey.get("r-0")?.activeWinners).toEqual([HALL_OPT_TRANSFER]);
          expect(stepByKey.get("r-0")?.cancelNetCashUsd).toBe(70);
          expect(stepByKey.get("r-40")?.activeWinners).toEqual([HALL_OPT_TRANSFER, HALL_OPT_CANCEL]);
          expect(stepByKey.get("r-40")?.cancelNetCashUsd).toBe(30);
          expect(stepByKey.get("r-60")?.activeWinners).toEqual([HALL_OPT_CANCEL]);
          expect(stepByKey.get("r-60")?.activeMinNetCashUsd).toBe(10);
          expect(stepByKey.get("r-60")?.cancelNetCashUsd).toBe(10);
          expect(stepByKey.get("return-r-20")?.activeWinners).toEqual([HALL_OPT_TRANSFER]);
          expect(stepByKey.get("return-r-20")?.cancelNetCashUsd).toBe(50);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(HALL_OPTION_LABELS.length);
          expect(working.choices.steps.every((step) => step.ok && step.confirmationMatched)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          // 2. Isolated known-bad: treating full $80 deposit as recoverable when cancelling (-$10)
          expect(fullDeposit.passed).toBe(false);
          expect(fullDeposit.hasHorizontalOverflow).toBe(false);
          expect(fullDeposit.lead.passed).toBe(true);
          expect(fullDeposit.pictures.geometryOk).toBe(true);
          expect(fullDeposit.pictures.distinctPictureCount).toBe(3);
          expect(fullDeposit.pictures.updatedAcrossStatesOk).toBe(false);
          expect(fullDeposit.states.passed).toBe(false);
          expect(fullDeposit.states.steps.every((s) => s.controlOk && s.baselineOk && !s.cashFlowsOk && !s.winnerOk)).toBe(true);
          expect(fullDeposit.digits.passed).toBe(true);
          expect(fullDeposit.choices.passed).toBe(true);
          expect(fullDeposit.reasons).toEqual(expectedFullDepositReasons);

          // 3. Isolated known-bad: hiding one tied winner at r = $40
          expect(hidingTied.passed).toBe(false);
          expect(hidingTied.hasHorizontalOverflow).toBe(false);
          expect(hidingTied.lead.passed).toBe(true);
          expect(hidingTied.pictures.passed).toBe(true);
          expect(hidingTied.states.passed).toBe(false);
          expect(hidingTied.states.tieAt40Ok).toBe(false);
          expect(hidingTied.states.soleCancelAt60Ok).toBe(true);
          expect(hidingTied.states.returnToDefaultOk).toBe(true);
          expect(hidingTied.states.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["r-40"]);
          expect(hidingTied.digits.passed).toBe(true);
          expect(hidingTied.choices.passed).toBe(true);
          expect(hidingTied.reasons).toEqual(expectedHidingTiedWinnerReasons);

          // 4. Isolated known-bad: recording the wrong choice on deliberate Pick
          expect(wrongPick.passed).toBe(false);
          expect(wrongPick.hasHorizontalOverflow).toBe(false);
          expect(wrongPick.lead.passed).toBe(true);
          expect(wrongPick.pictures.passed).toBe(true);
          expect(wrongPick.states.passed).toBe(true);
          expect(wrongPick.digits.passed).toBe(true);
          expect(wrongPick.choices.passed).toBe(false);
          expect(wrongPick.choices.restoredChooserOk).toBe(true);
          expect(wrongPick.choices.statePreservedOk).toBe(true);
          expect(wrongPick.choices.steps).toHaveLength(HALL_OPTION_LABELS.length);
          expect(
            wrongPick.choices.steps.every(
              (step) => step.eventMatched && !step.confirmationMatched && step.undoOk && !step.ok,
            ),
          ).toBe(true);
          expect(wrongPick.reasons).toEqual(expectedWrongPickReasons);
        }

        const phoneFirstActivation =
          checkedRuns
            .find(({ viewport }) => viewport.width === 390 && viewport.height === 844 && viewport.hasTouch)
            ?.results.find((entry) => entry.item === "working")?.report.firstActivation ?? null;

        expect(phoneFirstActivation).not.toBeNull();
        if (phoneFirstActivation) {
          expect(phoneFirstActivation.reasons).toEqual([]);
          expect(phoneFirstActivation.passed).toBe(true);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-hall-refund grader helper checks", () => {
  test("accepts natural alternative phrasings without arbitrary wording rules and rejects numeric near-misses or decoy errors", () => {
    const grading = buildHallRefundGradingSpec(loadDecisionGrading("invented-hall-refund"));
    const state20 = grading.states.find((s) => s.key === "r-20")!;
    const state40 = grading.states.find((s) => s.key === "r-40")!;
    const state60 = grading.states.find((s) => s.key === "r-60")!;

    // Lead purpose & paid deposit accept paraphrases and reject numeric near-misses
    expect(
      grading.leadChecks.purpose.test(
        "Minimize net cash from now across an equivalent recital venue after paying the deposit.",
      ),
    ).toBe(true);
    expect(grading.leadChecks.paidDeposit.test("Already paid $80 deposit at Alder Hall.")).toBe(true);
    expect(grading.leadChecks.paidDeposit.test("Already paid $800 deposit at Alder Hall.")).toBe(false);

    // Dollar boundary checks prevent -$10 / $10 / $100 confusion
    expect(dollarPattern(10).test("$10")).toBe(true);
    expect(dollarPattern(10).test("-$10")).toBe(false);
    expect(dollarPattern(10).test("$100")).toBe(false);
    expect(dollarPattern(-10).test("-$10")).toBe(true);
    expect(explicitNetCashValues("Net cash from now: $50 (wrong decoy -$10 net cash)")).toEqual([50]);
    expect(explicitNetCashValues("Net -$10")).toEqual([-10]);

    // SVG and consequence checks accept alternate wording and reject decoy -$10
    expect(
      matchesOptionSvgLabels(
        "Sunk $80 fee $70 refund $20 unrecovered $60 net $50 total $130",
        HALL_OPT_CANCEL,
        state20.options[HALL_OPT_CANCEL],
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgLabels(
        "Sunk $80 fee $70 refund $80 unrecovered $0 net -$10 total $70",
        HALL_OPT_CANCEL,
        state20.options[HALL_OPT_CANCEL],
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "Paid $80 earlier; $70 fee minus $60 returned leaves $20 unrecovered, $10 net cash from now ($90 total).",
        HALL_OPT_CANCEL,
        state60.options[HALL_OPT_CANCEL],
        state60,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "Paid $80 earlier; $40 remaining means $40 net cash from now ($120 total) — wins alone.",
        HALL_OPT_STAY,
        state20.options[HALL_OPT_STAY],
        state20,
      ),
    ).toBe(false);

    // Tie winner check accepts alternate wording and rejects hidden second winner
    expect(
      winnerMatchesState(
        {
          activeRefundR: 40,
          activeWinners: [HALL_OPT_TRANSFER, HALL_OPT_CANCEL],
          activeMinNetCashUsd: 30,
          activeTieReported: true,
          activeText:
            "At r = $40, Transfer to Birch Hall and Cancel and book Elmwood Hall are tied at $30 with no tie-breaker.",
        },
        state40,
      ),
    ).toBe(true);
    expect(
      winnerMatchesState(
        {
          activeRefundR: 40,
          activeWinners: [HALL_OPT_TRANSFER],
          activeMinNetCashUsd: 30,
          activeTieReported: false,
          activeText: "At r = $40, Transfer to Birch Hall wins at $30.",
        },
        state40,
      ),
    ).toBe(false);

    // Cash-flow structure check rejects wrong unrecovered/net values
    const cancelAt20: HallOptionOutcomeSnapshot = {
      alreadyPaidDepositUsd: 80,
      futureOutflowUsd: 70,
      recoveredOffsetUsd: 20,
      unrecoveredDepositUsd: 60,
      netCashFromNowUsd: 50,
      totalOutlayUsd: 130,
      consequenceText: "",
    };
    expect(matchesOptionCashFlow(cancelAt20, state20.options[HALL_OPT_CANCEL])).toBe(true);
    expect(
      matchesOptionCashFlow({ ...cancelAt20, recoveredOffsetUsd: 80, unrecoveredDepositUsd: 0, netCashFromNowUsd: -10, totalOutlayUsd: 70 }, state20.options[HALL_OPT_CANCEL]),
    ).toBe(false);
  });

  test("preserves non-default r = $60 across Undo and rejects reset to default r = $20 or drifted baseline", () => {
    const makeOutcome = (refundR: RefundSetting): HallRefundOutcomeSnapshot => {
      const cancelNet = 70 - refundR;
      const winners =
        refundR === 60
          ? [HALL_OPT_CANCEL]
          : refundR === 40
            ? [HALL_OPT_TRANSFER, HALL_OPT_CANCEL]
            : [HALL_OPT_TRANSFER];
      const minNet = refundR === 60 ? 10 : 30;
      return {
        activeRefundR: refundR,
        baselineRefundR: 20,
        baselineWinners: [HALL_OPT_TRANSFER],
        baselineMinNetCashUsd: 30,
        baselineText: "Baseline (r = $20): Transfer to Birch Hall ($30).",
        activeWinners: winners,
        activeMinNetCashUsd: minNet,
        activeTieReported: refundR === 40,
        activeText: `Active (r = $${refundR}): ${winners.join(" and ")} at $${minNet}.`,
        options: {
          [HALL_OPT_STAY]: {
            alreadyPaidDepositUsd: 80,
            futureOutflowUsd: 40,
            recoveredOffsetUsd: 0,
            unrecoveredDepositUsd: 80,
            netCashFromNowUsd: 40,
            totalOutlayUsd: 120,
            consequenceText: "Stay $40",
          },
          [HALL_OPT_TRANSFER]: {
            alreadyPaidDepositUsd: 80,
            futureOutflowUsd: 55,
            recoveredOffsetUsd: 25,
            unrecoveredDepositUsd: 80,
            netCashFromNowUsd: 30,
            totalOutlayUsd: 110,
            consequenceText: "Transfer $30",
          },
          [HALL_OPT_CANCEL]: {
            alreadyPaidDepositUsd: 80,
            futureOutflowUsd: 70,
            recoveredOffsetUsd: refundR,
            unrecoveredDepositUsd: 80 - refundR,
            netCashFromNowUsd: cancelNet,
            totalOutlayUsd: 80 + cancelNet,
            consequenceText: `Cancel $${cancelNet}`,
          },
        },
      };
    };

    const default20 = makeOutcome(20);
    const active60 = makeOutcome(60);

    expect(baselineMatchesFixed(default20)).toBe(true);
    expect(matchesPreservedUndoState(60, active60, active60, default20, 60)).toBe(true);
    expect(matchesPreservedUndoState(20, active60, default20, default20, 60)).toBe(false);
    expect(
      matchesPreservedUndoState(
        60,
        active60,
        { ...active60, baselineWinners: [HALL_OPT_CANCEL], baselineMinNetCashUsd: 10 },
        default20,
        60,
      ),
    ).toBe(false);
  });
});
