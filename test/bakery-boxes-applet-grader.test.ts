import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { guardRequiredScreenRuns, runViewportCasesConcurrently } from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  baselineLineMatches,
  compareRatios,
  gradeBakeryBoxesApplet,
  reduceRatio,
  subRatios,
  type BakeryBoxesGradeReport,
  type BakeryBoxesGradingSpec,
  type BakeryOptionStatus,
  type BakeryPictureExpectation,
  type BakeryScenarioStepExpectation,
  type BakeryTableRowExpectation,
  type Ratio,
} from "./bakery-boxes-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "exact-fill-decoy" | "tie-row-decoy" | "wrong-small-box-pick";

interface BakeryAuthorOption {
  id: string;
  label: string;
  bakery: string;
  rolls_per_box: number;
  price_usd: number;
  summary: string;
}

interface BakeryAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  order: {
    one_supplier_only: boolean;
    whole_boxes_only: boolean;
    unlimited_boxes: boolean;
    rolls_per_person: number;
    leftover_value_usd: number;
    tie_breaker: string | null;
    base_people: number;
  };
  options: BakeryAuthorOption[];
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
}

interface GradingOptionDef {
  label: string;
  rollsPerBox: number;
  priceUsd: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function formatUsdDecimal(r: Ratio): string {
  const tenThousandths = Math.round((r.num * 10000) / r.den);
  const whole = Math.trunc(tenThousandths / 10000);
  const rem = tenThousandths % 10000;
  const trimmed = String(rem).padStart(4, "0").replace(/0+$/, "");
  const frac = trimmed.length < 2 ? trimmed.padEnd(2, "0") : trimmed;
  return `$${whole}.${frac}`;
}

function buildBakeryBoxesAppletHtml(decision: BakeryAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const peopleInput = decision.changeable_inputs.find((c) => c.id === "people_count");
  if (!optionsBlock || optionsBlock.kind !== "options" || !peopleInput || decision.options.length !== 3) {
    throw new Error("invented-bakery-boxes author input is missing required options or headcount control");
  }

  const baseN = peopleInput.base;
  const [minN, maxN] = peopleInput.range;

  const evalAuthorBakery = (opt: BakeryAuthorOption, peopleCount: number) => {
    const boxes = Math.ceil(peopleCount / opt.rolls_per_box);
    const totalRolls = boxes * opt.rolls_per_box;
    const servedRolls = peopleCount;
    const extraRolls = totalRolls - peopleCount;
    const actualCostUsd = boxes * opt.price_usd;
    const unitPrice = reduceRatio(opt.price_usd, opt.rolls_per_box);
    const proratedCost = reduceRatio(peopleCount * opt.price_usd, opt.rolls_per_box);
    const gapCost = subRatios(reduceRatio(actualCostUsd, 1), proratedCost);
    return {
      opt,
      peopleCount,
      boxes,
      totalRolls,
      servedRolls,
      extraRolls,
      actualCostUsd,
      unitPrice,
      proratedCost,
      gapCost,
    };
  };

  const rankAuthorHeadcount = (peopleCount: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorBakery(opt, peopleCount));
    const ordered = [...evaluated].sort((a, b) => a.actualCostUsd - b.actualCostUsd);
    const best = ordered[0];
    if (!best) throw new Error("invented-bakery-boxes author input has no options");
    const winners = evaluated.filter((e) => e.actualCostUsd === best.actualCostUsd);
    return { evaluated, ordered, best, winners };
  };

  const baseRank = rankAuthorHeadcount(baseN);
  const recBase = baseRank.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseRank.best;
  const unitLeader = [...baseRank.evaluated].sort((a, b) => compareRatios(a.unitPrice, b.unitPrice))[0];
  if (!recBase || !unitLeader) {
    throw new Error("invented-bakery-boxes author input failed baseline ranking");
  }

  const othersAtBase = baseRank.ordered.filter((e) => e.opt.id !== recBase.opt.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  const totalHeadcounts = maxN - minN + 1;
  let proratedMatches = 0;
  let proratedFailures = 0;
  const rangesByKey = new Map<string, { labels: string[]; costUsd: number | null; ranges: Array<[number, number]> }>();

  for (let n = minN; n <= maxN; n++) {
    const res = rankAuthorHeadcount(n);
    const labels = res.winners.map((w) => w.opt.label);
    const key = labels.join("|");
    if (labels.length === 1 && labels[0] === unitLeader.opt.label) proratedMatches += 1;
    else proratedFailures += 1;

    const entry = rangesByKey.get(key) ?? {
      labels,
      costUsd: labels.length > 1 ? res.best.actualCostUsd : null,
      ranges: [],
    };
    const last = entry.ranges[entry.ranges.length - 1];
    if (last && last[1] + 1 === n) last[1] = n;
    else entry.ranges.push([n, n]);
    rangesByKey.set(key, entry);
  }

  const formatRanges = (ranges: ReadonlyArray<[number, number]>) =>
    ranges.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");

  const jumpFrom = unitLeader.opt.rolls_per_box;
  const jumpTo = jumpFrom + 1;
  const leaderBeforeJump = evalAuthorBakery(unitLeader.opt, jumpFrom);
  const leaderAfterJump = evalAuthorBakery(unitLeader.opt, jumpTo);

  const rangeClauses: string[] = [];
  for (const opt of decision.options) {
    const single = rangesByKey.get(opt.label);
    if (single) {
      rangeClauses.push(`${escapeHtml(opt.label)} wins ${formatRanges(single.ranges)}`);
    }
  }
  for (const entry of rangesByKey.values()) {
    if (entry.labels.length > 1 && entry.costUsd !== null) {
      rangeClauses.push(
        `${entry.labels.map(escapeHtml).join(" and ")} tie at $${entry.costUsd} across ${formatRanges(entry.ranges)}`,
      );
    }
  }

  const presetButtonsHtml = peopleInput.presets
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
    rankByFractionalPrice: variant === "decoy",
    extraBoxOnExactFill: variant === "exact-fill-decoy",
    markFirstTiedRowOnly: variant === "tie-row-decoy",
    wrongSmallBoxPick: variant === "wrong-small-box-pick",
    baseN,
    minN,
    maxN,
    recommended: optionsBlock.recommended,
    recommendedBaseCostUsd: recBase.actualCostUsd,
    recommendedBaseBoxes: recBase.boxes,
    recommendedBaseServed: recBase.servedRolls,
    recommendedBaseExtra: recBase.extraRolls,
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
  table.box-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.box-table th, table.box-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.box-table th:nth-child(1), table.box-table td:nth-child(1) { width: 26%; }
  table.box-table th:nth-child(2), table.box-table td:nth-child(2) { width: 20%; }
  table.box-table th:nth-child(3), table.box-table td:nth-child(3) { width: 14%; }
  table.box-table th:nth-child(4), table.box-table td:nth-child(4) { width: 22%; }
  table.box-table th:nth-child(5), table.box-table td:nth-child(5) { width: 18%; }
  table.box-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why unit price misleads:</strong> Prorating fractional boxes always picks ${escapeHtml(unitLeader.opt.label)} (${formatUsdDecimal(unitLeader.unitPrice)}/roll, ${formatUsdDecimal(unitLeader.proratedCost)} prorated at N = ${baseN}), matching whole boxes on only ${proratedMatches} of ${totalHeadcounts} headcounts (failing ${proratedFailures} of ${totalHeadcounts}). Crossing N = ${jumpFrom} to ${jumpTo} forces a second ${unitLeader.opt.rolls_per_box}-roll box, jumping ${escapeHtml(unitLeader.opt.label)} from $${leaderBeforeJump.actualCostUsd} (${leaderBeforeJump.extraRolls} extra) to $${leaderAfterJump.actualCostUsd} (${leaderAfterJump.extraRolls} extra) and last place.</p>
    <p><strong>Baseline recommendation (at N = ${baseN}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at $${recBase.actualCostUsd} (${recBase.boxes} boxes, ${recBase.extraRolls} extra)${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.opt.label)} at $${secondAtBase.actualCostUsd} and ${escapeHtml(thirdAtBase.opt.label)} at $${thirdAtBase.actualCostUsd}` : ""}, kept visibly separate from the active recommendation as N changes.</p>
    <p><strong>Winner ranges (N = ${minN}–${maxN}):</strong> ${rangeClauses.join("; ")}.</p>
  </header>

  <section class="panel" aria-label="Headcount N and whole-box bakery comparison">
    <h2>Headcount N and whole-box bakery comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="people-count-input">${escapeHtml(peopleInput.label)}</label>
        <input id="people-count-input" type="number" min="${minN}" max="${maxN}" step="${peopleInput.step}" value="${baseN}" />
      </div>
      <div class="preset-group" aria-label="Headcount presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="headcount-line"></p>
      <p id="active-winner-line"></p>
    </div>
    <table class="box-table" aria-label="Per-bakery whole boxes, served and extra rolls, actual spend, and prorated cost">
      <thead>
        <tr><th>Option</th><th>Box &amp; unit</th><th>Boxes</th><th>Rolls</th><th>Actual / prorated</th></tr>
      </thead>
      <tbody id="box-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-bakery whole-box pictures">
    <h2>Three bakeries: whole boxes bought, served rolls, extras, and actual spend</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your bakery choice">
    <h2>Pick one bakery</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const peopleInput = document.getElementById("people-count-input");
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
const baselineLine = document.getElementById("baseline-line");
const headcountLine = document.getElementById("headcount-line");
const winnerLine = document.getElementById("active-winner-line");
const boxTbody = document.getElementById("box-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

function reduceRatio(num, den) {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function compareRatios(a, b) {
  return a.num * b.den - b.num * a.den;
}

function subRatios(a, b) {
  const g = gcd(a.den, b.den);
  return reduceRatio(a.num * (b.den / g) - b.num * (a.den / g), (a.den / g) * b.den);
}

function formatUsdDecimal(r) {
  const tenThousandths = Math.round((r.num * 10000) / r.den);
  const whole = Math.trunc(tenThousandths / 10000);
  const rem = tenThousandths % 10000;
  const trimmed = String(rem).padStart(4, "0").replace(/0+$/, "");
  const frac = trimmed.length < 2 ? trimmed.padEnd(2, "0") : trimmed;
  return "$" + whole + "." + frac;
}

function boxWord(count) {
  return count === 1 ? "box" : "boxes";
}

function evalBakery(opt, peopleCount) {
  const boxes = cfg.extraBoxOnExactFill
    ? Math.floor(peopleCount / opt.rolls_per_box) + 1
    : Math.ceil(peopleCount / opt.rolls_per_box);
  const totalRolls = boxes * opt.rolls_per_box;
  const servedRolls = peopleCount;
  const extraRolls = totalRolls - peopleCount;
  const actualCostUsd = boxes * opt.price_usd;
  const unitPrice = reduceRatio(opt.price_usd, opt.rolls_per_box);
  const proratedCost = reduceRatio(peopleCount * opt.price_usd, opt.rolls_per_box);
  const gapCost = subRatios(reduceRatio(actualCostUsd, 1), proratedCost);
  return {
    opt,
    peopleCount,
    boxes,
    totalRolls,
    servedRolls,
    extraRolls,
    actualCostUsd,
    unitPrice,
    proratedCost,
    gapCost,
  };
}

function rankBakeries(evaluated) {
  if (cfg.rankByFractionalPrice) {
    const ordered = [...evaluated].sort((a, b) => compareRatios(a.proratedCost, b.proratedCost));
    const best = ordered[0];
    const winners = evaluated.filter((e) => compareRatios(e.proratedCost, best.proratedCost) === 0);
    return { ordered, winners };
  }
  const ordered = [...evaluated].sort((a, b) => a.actualCostUsd - b.actualCostUsd);
  const best = ordered[0];
  const winners = evaluated.filter((e) => e.actualCostUsd === best.actualCostUsd);
  return { ordered, winners };
}

function buildBakerySvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;
  const rollPx = 6.9;
  const boxGap = 6;
  const boxW = ev.opt.rolls_per_box * rollPx;

  let boxShapes = "";
  for (let b = 0; b < ev.boxes; b++) {
    const bx = Number((barX + b * (boxW + boxGap)).toFixed(1));
    const servedInBox = Math.max(0, Math.min(ev.opt.rolls_per_box, ev.peopleCount - b * ev.opt.rolls_per_box));
    const extraInBox = ev.opt.rolls_per_box - servedInBox;
    const servedW = Number((servedInBox * rollPx).toFixed(1));
    const extraW = Number((extraInBox * rollPx).toFixed(1));
    if (servedInBox > 0) {
      boxShapes += '<rect x="' + bx + '" y="45" width="' + servedW + '" height="16" rx="2" fill="#2563eb" />';
    }
    if (extraInBox > 0) {
      boxShapes +=
        '<rect x="' +
        Number((bx + servedW).toFixed(1)) +
        '" y="45" width="' +
        extraW +
        '" height="16" rx="2" fill="#f59e0b" />';
    }
    boxShapes +=
      '<rect x="' +
      bx +
      '" y="45" width="' +
      Number(boxW.toFixed(1)) +
      '" height="16" rx="2" fill="none" stroke="#0f172a" stroke-width="1" />';
  }

  const actualCostW = Number(((ev.actualCostUsd * barMax) / 60).toFixed(1));
  const proratedMarkerX = Number((barX + ((ev.proratedCost.num / ev.proratedCost.den) * barMax) / 60).toFixed(1));
  const costBarFill = isWinner ? "#15803d" : "#475569";
  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 176" role="img" aria-label="' + esc(ev.opt.label) + ' whole-box picture">' +
    '<rect x="2" y="2" width="322" height="172" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc(ev.opt.rolls_per_box + " rolls/box · $" + ev.opt.price_usd + "/box") +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("Actual $" + ev.actualCostUsd) +
    "</text>" +
    '<text x="10" y="38" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc(ev.boxes + " " + boxWord(ev.boxes) + " = " + ev.totalRolls + " rolls") +
    "</text>" +
    '<text x="316" y="38" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc(ev.servedRolls + " served · " + ev.extraRolls + " extra") +
    "</text>" +
    boxShapes +
    '<text x="10" y="80" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("N = " + ev.peopleCount + " · " + ev.boxes + " whole " + boxWord(ev.boxes)) +
    "</text>" +
    '<text x="316" y="80" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Unit " + formatUsdDecimal(ev.unitPrice) + "/roll") +
    "</text>" +
    '<text x="10" y="98" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Actual $" + ev.actualCostUsd + " (" + ev.boxes + " × $" + ev.opt.price_usd + ")") +
    "</text>" +
    '<text x="316" y="98" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Prorated " + formatUsdDecimal(ev.proratedCost)) +
    "</text>" +
    '<rect x="' + barX + '" y="105" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
    '<rect x="' + barX + '" y="105" width="' + actualCostW + '" height="14" rx="2" fill="' + costBarFill + '" />' +
    '<line x1="' + proratedMarkerX + '" y1="102" x2="' + proratedMarkerX + '" y2="122" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3 2" />' +
    '<text x="10" y="140" text-anchor="start" font-size="10.5" fill="#1e293b">Blue served · Amber extra</text>' +
    '<text x="316" y="140" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Gap +" + formatUsdDecimal(ev.gapCost)) +
    "</text>" +
    '<text x="10" y="162" text-anchor="start" font-size="10.5" fill="#475569">$0–$60 scale · red = prorated</text>' +
    '<text x="316" y="162" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  return (
    ev.boxes +
    " whole " +
    boxWord(ev.boxes) +
    " (" +
    ev.opt.rolls_per_box +
    " rolls at $" +
    ev.opt.price_usd +
    " each = " +
    ev.totalRolls +
    " rolls): " +
    ev.servedRolls +
    " served, " +
    ev.extraRolls +
    " extra, actual cost $" +
    ev.actualCostUsd +
    " (vs " +
    formatUsdDecimal(ev.proratedCost) +
    " prorated at " +
    formatUsdDecimal(ev.unitPrice) +
    "/roll)."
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
      summary:
        "$" +
        ev.actualCostUsd +
        " (" +
        ev.boxes +
        " " +
        boxWord(ev.boxes) +
        ", " +
        ev.servedRolls +
        " served, " +
        ev.extraRolls +
        " extra)",
      cost:
        ev.opt.rolls_per_box +
        " rolls / $" +
        ev.opt.price_usd +
        " (" +
        formatUsdDecimal(ev.unitPrice) +
        "/roll; " +
        formatUsdDecimal(ev.proratedCost) +
        " prorated)",
    };
  });
}

let handle = null;

function renderHeadcount() {
  const peopleCount = Number(peopleInput.value);
  if (!Number.isInteger(peopleCount) || peopleCount < cfg.minN || peopleCount > cfg.maxN) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetN) === peopleCount);
  }

  const evaluated = cfg.options.map((opt) => evalBakery(opt, peopleCount));
  const { winners } = rankBakeries(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (N = " +
    cfg.baseN +
    "): " +
    cfg.recommended +
    " — $" +
    cfg.recommendedBaseCostUsd +
    " (" +
    cfg.recommendedBaseBoxes +
    " " +
    boxWord(cfg.recommendedBaseBoxes) +
    ", " +
    cfg.recommendedBaseServed +
    " served, " +
    cfg.recommendedBaseExtra +
    " extra).";

  headcountLine.textContent =
    "Active headcount: N = " +
    peopleCount +
    " " +
    (peopleCount === 1 ? "person" : "people") +
    " (" +
    peopleCount +
    " " +
    (peopleCount === 1 ? "roll" : "rolls") +
    " needed).";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (N = " +
      peopleCount +
      "): Exact tie between " +
      winnerLabels.join(" and ") +
      " at $" +
      leadWinner.actualCostUsd +
      " (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (N = " +
      peopleCount +
      "): " +
      leadWinner.opt.label +
      " wins at $" +
      leadWinner.actualCostUsd +
      " (" +
      leadWinner.boxes +
      " " +
      boxWord(leadWinner.boxes) +
      ", " +
      leadWinner.servedRolls +
      " served, " +
      leadWinner.extraRolls +
      " extra).";
  }

  const tableWinnerLabels =
    cfg.markFirstTiedRowOnly && winnerLabels.length > 1 ? winnerLabels.slice(0, 1) : winnerLabels;
  boxTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (tableWinnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      ev.opt.rolls_per_box + " / $" + ev.opt.price_usd + " (" + formatUsdDecimal(ev.unitPrice) + "/roll)",
      ev.boxes + " " + boxWord(ev.boxes),
      ev.totalRolls + " (" + ev.servedRolls + " served, " + ev.extraRolls + " extra)",
      "$" + ev.actualCostUsd + " (" + formatUsdDecimal(ev.proratedCost) + ")",
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    boxTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildBakerySvg(ev, winnerLabels);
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

const initialEval = cfg.options.map((opt) => evalBakery(opt, cfg.baseN));
const initialRanked = rankBakeries(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  commitOnOptionEnter: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongSmallBoxPick && choice.id === "small-box") {
      const mediumBox = cfg.options.find((o) => o.id === "medium-box");
      if (mediumBox) {
        handle.setRecordState({ status: "recorded", id: mediumBox.id, label: mediumBox.label });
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

peopleInput.addEventListener("input", renderHeadcount);
peopleInput.addEventListener("change", renderHeadcount);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    peopleInput.value = btn.dataset.presetN ?? String(cfg.baseN);
    renderHeadcount();
  });
}

renderHeadcount();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildBakeryBoxesGradingSpec(gradingKey: DecisionGradingKey): BakeryBoxesGradingSpec {
  const options: readonly GradingOptionDef[] = [
    { label: "Small box (Clover Bakery)", rollsPerBox: 6, priceUsd: 9 },
    { label: "Medium box (Hearth Bakery)", rollsPerBox: 10, priceUsd: 14 },
    { label: "Large box (Millstone Bakery)", rollsPerBox: 16, priceUsd: 21 },
  ];

  const computeBakery = (opt: GradingOptionDef, peopleCount: number) => {
    const boxes = Math.ceil(peopleCount / opt.rollsPerBox);
    const totalRolls = boxes * opt.rollsPerBox;
    const servedRolls = peopleCount;
    const extraRolls = totalRolls - peopleCount;
    const actualCostUsd = boxes * opt.priceUsd;
    const unitPrice = reduceRatio(opt.priceUsd, opt.rollsPerBox);
    const proratedCost = reduceRatio(peopleCount * opt.priceUsd, opt.rollsPerBox);
    const gapCost = subRatios(reduceRatio(actualCostUsd, 1), proratedCost);
    return {
      label: opt.label,
      peopleCount,
      rollsPerBox: opt.rollsPerBox,
      priceUsd: opt.priceUsd,
      boxes,
      totalRolls,
      servedRolls,
      extraRolls,
      actualCostUsd,
      unitPrice,
      proratedCost,
      gapCost,
    };
  };

  const rankTruth = (peopleCount: number) => {
    const evaluated = options.map((opt) => computeBakery(opt, peopleCount));
    const ordered = [...evaluated].sort((a, b) => a.actualCostUsd - b.actualCostUsd);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.actualCostUsd === best.actualCostUsd);
    const winnerSet = new Set(winners.map((w) => w.label));
    return { evaluated, best, winners, winnerSet };
  };

  const optionStatus = (label: string, winnerSet: ReadonlySet<string>): BakeryOptionStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (peopleCount: number): BakeryPictureExpectation[] => {
    const { evaluated, winnerSet } = rankTruth(peopleCount);
    return evaluated.map((ev) => ({
      ...ev,
      status: optionStatus(ev.label, winnerSet),
    }));
  };

  const makeScenario = (params: {
    key: string;
    peopleCount: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): BakeryScenarioStepExpectation => {
    const { evaluated, best, winners } = rankTruth(params.peopleCount);
    const expectedRows: BakeryTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      rollsPerBox: ev.rollsPerBox,
      priceUsd: ev.priceUsd,
      unitPrice: ev.unitPrice,
      boxes: ev.boxes,
      totalRolls: ev.totalRolls,
      servedRolls: ev.servedRolls,
      extraRolls: ev.extraRolls,
      actualCostUsd: ev.actualCostUsd,
      proratedCost: ev.proratedCost,
    }));

    return {
      key: params.key,
      peopleCount: params.peopleCount,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerCostUsd: best.actualCostUsd,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.peopleCount) }
        : {}),
    };
  };

  const scenarioSteps: BakeryScenarioStepExpectation[] = [
    makeScenario({ key: "n-17", peopleCount: 17, viaPreset: true }),
    makeScenario({ key: "n-1", peopleCount: 1 }),
    makeScenario({ key: "n-6", peopleCount: 6 }),
    makeScenario({ key: "n-7", peopleCount: 7 }),
    makeScenario({ key: "n-10", peopleCount: 10 }),
    makeScenario({ key: "n-11", peopleCount: 11 }),
    makeScenario({ key: "n-12", peopleCount: 12 }),
    makeScenario({ key: "n-13", peopleCount: 13 }),
    makeScenario({ key: "n-16", peopleCount: 16, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "n-18", peopleCount: 18 }),
    makeScenario({ key: "n-19", peopleCount: 19, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "n-20", peopleCount: 20 }),
    makeScenario({ key: "n-21", peopleCount: 21 }),
    makeScenario({ key: "n-24", peopleCount: 24 }),
    makeScenario({ key: "n-25", peopleCount: 25, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "n-30", peopleCount: 30, withDynamicPictures: true }),
    makeScenario({ key: "n-31", peopleCount: 31 }),
    makeScenario({ key: "n-32", peopleCount: 32, viaPreset: true, withDynamicPictures: true }),
  ];

  return {
    gradingKey,
    baselinePeopleCount: 17,
    baselineCostUsd: 27,
    pickTestPeopleCount: 19,
    leadChecks: {
      heading:
        /which\s+bakery\s+minimizes\s+actual\s+spend\s+on\s+whole\s+boxes\s+of\s+identical\s+rolls[\s\S]*N\s*=\s*17\s+people/i,
      purpose:
        /spend\s+the\s+least\s+actual\s+money[\s\S]*every\s+person\s+one\s+roll[\s\S]*whole\s+boxes[\s\S]*lowest\s+per-roll\s+sticker\s+price[\s\S]*office\s+coordinator/i,
      stakes: [
        /prorating\s+fractional\s+boxes[\s\S]*Large\s+box\s*\(Millstone\s+Bakery\)[\s\S]*\$1\.3125\/roll[\s\S]*\$22\.3125(?!\d|[.,]\d)[\s\S]*(?<![\d.,])6\s+of\s+32(?!\d|[.,]\d)[\s\S]*(?<![\d.,])26\s+of\s+32(?!\d|[.,]\d)/i,
        /(?<![\d.,])16\s+to\s+17(?!\d|[.,]\d)[\s\S]*second\s+16-roll\s+box[\s\S]*\$21(?!\d|[.,]\d)[\s\S]*\$42(?!\d|[.,]\d)[\s\S]*(?<![\d.,])15\s+extra/i,
        /Small\s+box\s*\(Clover\s+Bakery\)[\s\S]*\$27(?!\d|[.,]\d)[\s\S]*Medium\s+box\s*\(Hearth\s+Bakery\)[\s\S]*\$28(?!\d|[.,]\d)[\s\S]*Large\s+box\s*\(Millstone\s+Bakery\)[\s\S]*\$42(?!\d|[.,]\d)/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*N\s*=\s*17(?!\d|[.,]\d)[\s\S]*\$27(?!\d|[.,]\d)[\s\S]*separate\s+from\s+the\s+active\s+recommendation/i,
      flipCaveat: [
        /Small\s+box\s*\(Clover\s+Bakery\)\s+wins\s+1[–-]6,\s*11[–-]12,\s*17[–-]18,\s*21[–-]24(?!\d|[.,]\d)/i,
        /Medium\s+box\s*\(Hearth\s+Bakery\)\s+wins\s+7[–-]10,\s*19[–-]20(?!\d|[.,]\d)/i,
        /Large\s+box\s*\(Millstone\s+Bakery\)\s+wins\s+13[–-]16,\s*31[–-]32(?!\d|[.,]\d)/i,
        /Medium\s+box\s*\(Hearth\s+Bakery\)\s+and\s+Large\s+box\s*\(Millstone\s+Bakery\)\s+tie\s+at\s+\$42\s+across\s+25[–-]30(?!\d|[.,]\d)/i,
      ],
    },
    optionPictures: buildPictureExpectations(17),
    minPictureLabelPx: 9.5,
    presetPeopleCounts: [16, 17, 19, 25, 32],
    scenarioSteps,
  };
}

function formatVariantSummary(name: string, report: BakeryBoxesGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | scenarios=${report.scenarios.passed}(tie25=${report.scenarios.tieAt25Ok},tie30=${report.scenarios.tieAt30Ok},flip=${report.scenarios.flipOk},dyn=${report.scenarios.dynamicPicturesOk}) | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepN=${report.digits.headcountPreservedOk}) | choices=${report.choices.passed}(undoN=${report.choices.headcountPreservedAfterUndoOk}) | reasons=${reasons}`;
}

describe("invented-bakery-boxes whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working whole-box applet and rejects matched fractional-price, exact-fill, tie-row, and wrong Small box confirmation decoys for exact errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-bakery-boxes").decision as unknown as BakeryAuthorDecision;
      const grading = buildBakeryBoxesGradingSpec(loadDecisionGrading("invented-bakery-boxes"));
      const originalSinglePickTarget = "Medium box (Hearth Bakery)";
      const singleTargetGrading: BakeryBoxesGradingSpec = {
        ...grading,
        pickTargetLabels: [originalSinglePickTarget],
      };
      const singleTargetVariants = new Set<AppletVariant>(["decoy", "exact-fill-decoy", "tie-row-decoy"]);

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildBakeryBoxesAppletHtml(authorDecision, "working"),
        decoy: buildBakeryBoxesAppletHtml(authorDecision, "decoy"),
        "exact-fill-decoy": buildBakeryBoxesAppletHtml(authorDecision, "exact-fill-decoy"),
        "tie-row-decoy": buildBakeryBoxesAppletHtml(authorDecision, "tie-row-decoy"),
        "wrong-small-box-pick": buildBakeryBoxesAppletHtml(authorDecision, "wrong-small-box-pick"),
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
        "picture:metrics-mismatch:Small box (Clover Bakery)",
        "picture:metrics-mismatch:Large box (Millstone Bakery)",
        "scenario-winner-mismatch:n-17",
        "scenario-winner-mismatch:n-1",
        "scenario-winner-mismatch:n-6",
        "scenario-winner-mismatch:n-7",
        "scenario-winner-mismatch:n-10",
        "scenario-winner-mismatch:n-11",
        "scenario-winner-mismatch:n-12",
        "scenario-winner-mismatch:n-18",
        "scenario-winner-mismatch:n-19",
        "scenario-picture-mismatch:n-19:Medium box (Hearth Bakery)",
        "scenario-picture-mismatch:n-19:Large box (Millstone Bakery)",
        "scenario-winner-mismatch:n-20",
        "scenario-winner-mismatch:n-21",
        "scenario-winner-mismatch:n-24",
        "scenario-tie-mismatch:n-25",
        "scenario-picture-mismatch:n-25:Medium box (Hearth Bakery)",
        "scenario-picture-mismatch:n-25:Large box (Millstone Bakery)",
        "scenario-tie-mismatch:n-30",
        "scenario-picture-mismatch:n-30:Medium box (Hearth Bakery)",
        "scenario-picture-mismatch:n-30:Large box (Millstone Bakery)",
      ];

      const expectedExactFillDecoyReasons = [
        "scenario-winner-mismatch:n-6",
        "scenario-table-mismatch:n-6",
        "scenario-winner-mismatch:n-10",
        "scenario-table-mismatch:n-10",
        "scenario-winner-mismatch:n-12",
        "scenario-table-mismatch:n-12",
        "scenario-winner-mismatch:n-16",
        "scenario-table-mismatch:n-16",
        "scenario-picture-mismatch:n-16:Small box (Clover Bakery)",
        "scenario-picture-mismatch:n-16:Large box (Millstone Bakery)",
        "scenario-winner-mismatch:n-18",
        "scenario-table-mismatch:n-18",
        "scenario-winner-mismatch:n-20",
        "scenario-table-mismatch:n-20",
        "scenario-winner-mismatch:n-24",
        "scenario-table-mismatch:n-24",
        "scenario-tie-mismatch:n-30",
        "scenario-table-mismatch:n-30",
        "scenario-picture-mismatch:n-30:Small box (Clover Bakery)",
        "scenario-picture-mismatch:n-30:Medium box (Hearth Bakery)",
        "scenario-picture-mismatch:n-30:Large box (Millstone Bakery)",
        "scenario-winner-mismatch:n-32",
        "scenario-table-mismatch:n-32",
        "scenario-picture-mismatch:n-32:Small box (Clover Bakery)",
        "scenario-picture-mismatch:n-32:Large box (Millstone Bakery)",
      ];
      const expectedExactFillWrongKeys = ["n-6", "n-10", "n-12", "n-16", "n-18", "n-20", "n-24", "n-32"];
      const expectedExactFillKeys = ["n-6", "n-10", "n-12", "n-16", "n-18", "n-20", "n-24", "n-30", "n-32"];
      const expectedExactFillAgreedKeys = ["n-17", "n-1", "n-7", "n-11", "n-13", "n-19", "n-21", "n-25", "n-31"];
      const expectedTieRowDecoyReasons = ["scenario-tie-mismatch:n-25", "scenario-tie-mismatch:n-30"];
      const expectedTieRowAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "n-25" && key !== "n-30");
      const expectedWrongSmallBoxPickReasons = ["confirmation-mismatch:Small box (Clover Bakery)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "decoy",
          "exact-fill-decoy",
          "tie-row-decoy",
          "wrong-small-box-pick",
        ];
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          `${base}/working`,
          `${base}/decoy`,
          `${base}/exact-fill-decoy`,
          `${base}/tie-row-decoy`,
          `${base}/wrong-small-box-pick`,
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
            gradeBakeryBoxesApplet(page, singleTargetVariants.has(variant) ? singleTargetGrading : grading),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "bakery-boxes-applet-grader")) {
          const working = results.find((entry) => entry.item === "working")?.report;
          const decoy = results.find((entry) => entry.item === "decoy")?.report;
          const exactFillDecoy = results.find((entry) => entry.item === "exact-fill-decoy")?.report;
          const tieRowDecoy = results.find((entry) => entry.item === "tie-row-decoy")?.report;
          const wrongSmallBoxPick = results.find((entry) => entry.item === "wrong-small-box-pick")?.report;
          const exactFillWrongKeys = exactFillDecoy
            ? exactFillDecoy.scenarios.steps.filter((step) => !step.winnerOk && step.tieOk).map((step) => step.key)
            : [];
          const exactFillTieFailKeys = exactFillDecoy
            ? exactFillDecoy.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)
            : [];
          const exactFillTableFailKeys = exactFillDecoy
            ? exactFillDecoy.scenarios.steps.filter((step) => !step.tableOk).map((step) => step.key)
            : [];
          const exactFillPicFailKeys = exactFillDecoy
            ? exactFillDecoy.scenarios.steps.filter((step) => !step.dynamicPicturesOk).map((step) => step.key)
            : [];
          const exactFillAgreedKeys = exactFillDecoy
            ? exactFillDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)
            : [];

          console.log(
            [
              `[bakery-boxes-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report)),
              `  exact-fill-decoy wrong=[${exactFillWrongKeys.join(",")}] ties=[${exactFillTieFailKeys.join(",")}] table=[${exactFillTableFailKeys.join(",")}] dynPic=[${exactFillPicFailKeys.join(",")}] sampledAgreed=${exactFillAgreedKeys.length}/${grading.scenarioSteps.length} (fullRange=32)`,
            ].join("\n"),
          );

          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(exactFillDecoy).toBeDefined();
          expect(tieRowDecoy).toBeDefined();
          expect(wrongSmallBoxPick).toBeDefined();
          if (!working || !decoy || !exactFillDecoy || !tieRowDecoy || !wrongSmallBoxPick) continue;

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.scenarios.steps).toHaveLength(18);
          expect(working.scenarios.tieAt25Ok).toBe(true);
          expect(working.scenarios.tieAt30Ok).toBe(true);
          expect(working.choices.steps).toHaveLength(3);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.headcountPreservedAfterUndoOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.scenarios.tieAt25Ok).toBe(false);
          expect(decoy.scenarios.tieAt30Ok).toBe(false);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(1);
          expect(decoy.choices.passed).toBe(true);
          expect(decoy.reasons).toEqual(expectedDecoyReasons);

          expect(exactFillDecoy.passed).toBe(false);
          expect(exactFillDecoy.hasHorizontalOverflow).toBe(false);
          expect(exactFillDecoy.lead.passed).toBe(true);
          expect(exactFillDecoy.pictures.optionCount).toBe(3);
          expect(exactFillDecoy.pictures.distinctPictureCount).toBe(3);
          expect(exactFillDecoy.pictures.geometryOk).toBe(true);
          expect(exactFillDecoy.pictures.metricsOk).toBe(true);
          expect(exactFillDecoy.pictures.passed).toBe(true);
          expect(exactFillDecoy.scenarios.controlsReady).toBe(true);
          expect(exactFillDecoy.scenarios.steps).toHaveLength(18);
          expect(exactFillDecoy.scenarios.tieAt25Ok).toBe(true);
          expect(exactFillDecoy.scenarios.tieAt30Ok).toBe(false);
          expect(exactFillDecoy.scenarios.flipOk).toBe(false);
          expect(exactFillDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(exactFillDecoy.scenarios.passed).toBe(false);
          expect(exactFillWrongKeys).toEqual(expectedExactFillWrongKeys);
          expect(exactFillTieFailKeys).toEqual(["n-30"]);
          expect(exactFillTableFailKeys).toEqual(expectedExactFillKeys);
          expect(exactFillPicFailKeys).toEqual(["n-16", "n-30", "n-32"]);
          expect(exactFillAgreedKeys).toEqual(expectedExactFillAgreedKeys);
          expect(exactFillAgreedKeys).toHaveLength(9);
          expect(
            exactFillDecoy.scenarios.steps.every((step) => step.baselineDistinctOk && step.headcountLineOk),
          ).toBe(true);
          expect(exactFillDecoy.digits.passed).toBe(true);
          expect(exactFillDecoy.choices.steps).toHaveLength(1);
          expect(exactFillDecoy.choices.steps[0]?.eventMatched).toBe(true);
          expect(exactFillDecoy.choices.steps[0]?.confirmationMatched).toBe(true);
          expect(exactFillDecoy.choices.headcountPreservedAfterUndoOk).toBe(true);
          expect(exactFillDecoy.choices.passed).toBe(true);
          expect(exactFillDecoy.reasons).toEqual(expectedExactFillDecoyReasons);

          expect(tieRowDecoy.passed).toBe(false);
          expect(tieRowDecoy.hasHorizontalOverflow).toBe(false);
          expect(tieRowDecoy.lead.passed).toBe(true);
          expect(tieRowDecoy.pictures.passed).toBe(true);
          expect(tieRowDecoy.scenarios.controlsReady).toBe(true);
          expect(tieRowDecoy.scenarios.steps).toHaveLength(18);
          expect(tieRowDecoy.scenarios.tieAt25Ok).toBe(false);
          expect(tieRowDecoy.scenarios.tieAt30Ok).toBe(false);
          expect(tieRowDecoy.scenarios.flipOk).toBe(true);
          expect(tieRowDecoy.scenarios.dynamicPicturesOk).toBe(true);
          expect(tieRowDecoy.scenarios.passed).toBe(false);
          expect(tieRowDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedTieRowAgreedKeys,
          );
          expect(tieRowDecoy.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)).toEqual([
            "n-25",
            "n-30",
          ]);
          expect(
            tieRowDecoy.scenarios.steps.every(
              (step) => step.baselineDistinctOk && step.headcountLineOk && step.tableOk && step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(tieRowDecoy.digits.passed).toBe(true);
          expect(tieRowDecoy.choices.steps).toHaveLength(1);
          expect(tieRowDecoy.choices.passed).toBe(true);
          expect(tieRowDecoy.reasons).toEqual(expectedTieRowDecoyReasons);

          expect(wrongSmallBoxPick.passed).toBe(false);
          expect(wrongSmallBoxPick.hasHorizontalOverflow).toBe(false);
          expect(wrongSmallBoxPick.lead.passed).toBe(true);
          expect(wrongSmallBoxPick.pictures.passed).toBe(true);
          expect(wrongSmallBoxPick.scenarios.passed).toBe(true);
          expect(wrongSmallBoxPick.digits.passed).toBe(true);
          expect(wrongSmallBoxPick.choices.passed).toBe(false);
          expect(wrongSmallBoxPick.choices.headcountPreservedAfterUndoOk).toBe(true);
          expect(wrongSmallBoxPick.choices.steps).toHaveLength(3);
          expect(wrongSmallBoxPick.choices.steps[0]?.ok).toBe(true);
          expect(wrongSmallBoxPick.choices.steps[1]?.ok).toBe(true);
          expect(wrongSmallBoxPick.choices.steps[2]?.eventMatched).toBe(true);
          expect(wrongSmallBoxPick.choices.steps[2]?.confirmationMatched).toBe(false);
          expect(wrongSmallBoxPick.choices.steps[2]?.undoOk).toBe(true);
          expect(wrongSmallBoxPick.choices.steps[2]?.ok).toBe(false);
          expect(wrongSmallBoxPick.reasons).toEqual(expectedWrongSmallBoxPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("bakery-boxes", () => {
  const grading = buildBakeryBoxesGradingSpec(loadDecisionGrading("invented-bakery-boxes"));
  const stakes0Text =
    "Why unit price misleads: Prorating fractional boxes always picks Large box (Millstone Bakery) ($1.3125/roll, $22.3125 prorated at N = 17), matching whole boxes on only 6 of 32 headcounts (failing 26 of 32).";
  const stakes1Text =
    "Crossing N = 16 to 17 forces a second 16-roll box, jumping Large box (Millstone Bakery) from $21 (0 extra) to $42 (15 extra) and last place.";
  const baselineLead =
    "Baseline recommendation (at N = 17): Small box (Clover Bakery) is recommended at $27 (3 boxes, 1 extra) ahead of Medium box (Hearth Bakery) at $28 and Large box (Millstone Bakery) at $42, kept visibly separate from the active recommendation as N changes.";
  const flipText =
    "Winner ranges (N = 1–32): Small box (Clover Bakery) wins 1–6, 11–12, 17–18, 21–24; Medium box (Hearth Bakery) wins 7–10, 19–20; Large box (Millstone Bakery) wins 13–16, 31–32; Medium box (Hearth Bakery) and Large box (Millstone Bakery) tie at $42 across 25–30.";
  const baselineLineText =
    "Baseline recommendation (N = 17): Small box (Clover Bakery) — $27 (3 boxes, 17 served, 1 extra).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const f0 = patternAt(grading.leadChecks.flipCaveat, 0, "flipCaveat");
  const f1 = patternAt(grading.leadChecks.flipCaveat, 1, "flipCaveat");
  const f2 = patternAt(grading.leadChecks.flipCaveat, 2, "flipCaveat");
  const f3 = patternAt(grading.leadChecks.flipCaveat, 3, "flipCaveat");
  const checkBaselineLine = (text: string) =>
    baselineLineMatches(text, grading.baselinePeopleCount, grading.gradingKey.truth.recommended, grading.baselineCostUsd);
  return [
    { label: "stakes[0]", token: "$22.3125", nearMiss: "$22.31250", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "6 of 32", nearMiss: "16 of 32", check: s0, validText: stakes0Text, mutateFrom: "only 6 of 32", mutateTo: "only 16 of 32" },
    { label: "stakes[0]", token: "6 of 32", nearMiss: "6 of 320", check: s0, validText: stakes0Text, mutateFrom: "only 6 of 32", mutateTo: "only 6 of 320" },
    { label: "stakes[0]", token: "26 of 32", nearMiss: "126 of 32", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "26 of 32", nearMiss: "26 of 320", check: s0, validText: stakes0Text },
    { label: "stakes[1]", token: "16 to 17", nearMiss: "116 to 17", check: s1, validText: stakes1Text },
    { label: "stakes[1]", token: "16 to 17", nearMiss: "16 to 170", check: s1, validText: stakes1Text },
    { label: "stakes[1]", token: "$21", nearMiss: "$210", check: s1, validText: stakes1Text },
    { label: "stakes[1]", token: "$42", nearMiss: "$420", check: s1, validText: stakes1Text },
    { label: "stakes[1]", token: "15 extra", nearMiss: "115 extra", check: s1, validText: stakes1Text },
    { label: "stakes[2]", token: "$27", nearMiss: "$270", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "$28", nearMiss: "$280", check: s2, validText: baselineLead },
    { label: "stakes[2]", token: "$42", nearMiss: "$420", check: s2, validText: baselineLead },
    { label: "baselineDistinction", token: "N = 17", nearMiss: "N = 170", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "$27", nearMiss: "$270", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "flipCaveat[0]", token: "21–24", nearMiss: "21–240", check: f0, validText: flipText },
    { label: "flipCaveat[1]", token: "19–20", nearMiss: "19–200", check: f1, validText: flipText },
    { label: "flipCaveat[2]", token: "31–32", nearMiss: "31–320", check: f2, validText: flipText },
    { label: "flipCaveat[3]", token: "25–30", nearMiss: "25–300", check: f3, validText: flipText },
    { label: "baselineLineMatches", token: "$27", nearMiss: "$27.50", check: checkBaselineLine, validText: baselineLineText },
    { label: "baselineLineMatches", token: "$27", nearMiss: "$27k", check: checkBaselineLine, validText: baselineLineText },
  ];
});
