import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { escapeRegExp } from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  buildBaselineLinePattern,
  gradeFerrySeatsApplet,
  type FerrySeatsDynamicPictureExpectation,
  type FerrySeatsGradeReport,
  type FerrySeatsGradingSpec,
  type FerrySeatsPictureExpectation,
  type FerrySeatsRowExpectation,
  type FerrySeatsScenarioStepExpectation,
  type FerrySplitStatus,
} from "./ferry-seats-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "transfer-decoy";

interface FerryAuthorIsland {
  id: "A" | "B";
  label: string;
  base_requests: number;
  fixed_demand: boolean;
}

interface FerryAuthorOption {
  id: string;
  label: string;
  seats_a: number;
  seats_b: number;
  summary: string;
}

interface FerryAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  ferry: {
    total_seats: number;
    unused_seats_transferable: boolean;
    islands: FerryAuthorIsland[];
  };
  options: FerryAuthorOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: number;
    range: [number, number];
    step: number;
    presets: number[];
    meaning?: string;
  }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: Array<[string, string, string, string, string, string]> }
      | {
          kind: "options";
          options: Array<{ label: string }>;
          recommended: string;
          reason: string;
        }
    >;
  };
}

interface Ratio {
  num: number;
  den: number;
}

interface GradingOptionDef {
  label: string;
  seatsA: number;
  seatsB: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

function reduceRatio(num: number, den: number): Ratio {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

function compareRatios(a: Ratio, b: Ratio): number {
  return a.num * b.den - b.num * a.den;
}

function formatRatio(r: Ratio): string {
  return `${r.num}/${r.den}`;
}

function formatPct1(r: Ratio): string {
  return `${((r.num * 100) / r.den).toFixed(1)}%`;
}

function buildFerrySeatsAppletHtml(decision: FerryAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const demandInput = decision.changeable_inputs.find((c) => c.id === "island_b_requests");
  const islandA = decision.ferry.islands.find((i) => i.id === "A");
  const islandB = decision.ferry.islands.find((i) => i.id === "B");

  if (!optionsBlock || optionsBlock.kind !== "options" || !demandInput || !islandA || !islandB) {
    throw new Error("invented-ferry-seats author input is missing required islands, options, or controls");
  }

  const demandA = islandA.base_requests;
  const baseDemandB = demandInput.base;
  const [minDemandB, maxDemandB] = demandInput.range;

  const evalAuthorOption = (opt: FerryAuthorOption, demandB: number) => {
    const servedA = Math.min(opt.seats_a, demandA);
    const waitingA = Math.max(0, demandA - opt.seats_a);
    const unusedA = Math.max(0, opt.seats_a - demandA);
    const servedB = Math.min(opt.seats_b, demandB);
    const waitingB = Math.max(0, demandB - opt.seats_b);
    const unusedB = Math.max(0, opt.seats_b - demandB);
    const totalServed = servedA + servedB;
    const totalWaiting = waitingA + waitingB;
    const totalUnused = unusedA + unusedB;
    const ratioA = reduceRatio(servedA, demandA);
    const ratioB = reduceRatio(servedB, demandB);
    const lowerRatio = compareRatios(ratioA, ratioB) <= 0 ? ratioA : ratioB;
    return {
      opt,
      servedA,
      waitingA,
      unusedA,
      servedB,
      waitingB,
      unusedB,
      totalServed,
      totalWaiting,
      totalUnused,
      ratioA,
      ratioB,
      lowerRatio,
    };
  };

  const rankAuthorFairness = (demandB: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorOption(opt, demandB));
    const ordered = [...evaluated].sort(
      (a, b) => compareRatios(b.lowerRatio, a.lowerRatio) || b.totalServed - a.totalServed,
    );
    const best = ordered[0];
    if (!best) throw new Error("invented-ferry-seats author input must define seat splits");
    const winners = ordered.filter(
      (e) => compareRatios(e.lowerRatio, best.lowerRatio) === 0 && e.totalServed === best.totalServed,
    );
    return { evaluated, best, winners };
  };

  const sortedOpts = [...decision.options].sort((a, b) => b.seats_a - a.seats_a);
  const favorOpt = sortedOpts[0];
  const balOpt = sortedOpts[1];
  const protOpt = sortedOpts[2];
  if (!favorOpt || !balOpt || !protOpt) {
    throw new Error("invented-ferry-seats author input must define three seat splits");
  }

  const baseRanking = rankAuthorFairness(baseDemandB);
  const recBase = baseRanking.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseRanking.best;
  const baseBRatios = [...baseRanking.evaluated].map((e) => e.ratioB).sort(compareRatios);
  const minBaseBRatio = baseBRatios[0] ?? recBase.ratioB;
  const maxBaseBRatio = baseBRatios[baseBRatios.length - 1] ?? recBase.ratioB;

  const favorDemands: number[] = [];
  const balDemands: number[] = [];
  const balUnusedDemands: number[] = [];
  const tieDemands: Array<{ d: number; ratio: Ratio }> = [];
  const protDemands: number[] = [];

  for (let d = minDemandB; d <= maxDemandB; d++) {
    const res = rankAuthorFairness(d);
    if (res.winners.length > 1) {
      tieDemands.push({ d, ratio: res.best.lowerRatio });
    } else if (res.best.opt.id === favorOpt.id) {
      favorDemands.push(d);
    } else if (res.best.opt.id === balOpt.id) {
      balDemands.push(d);
      if (res.best.unusedB > 0) balUnusedDemands.push(d);
    } else if (res.best.opt.id === protOpt.id) {
      protDemands.push(d);
    }
  }

  const favorMin = favorDemands[0] ?? minDemandB;
  const favorMax = favorDemands[favorDemands.length - 1] ?? minDemandB;
  const balMin = balDemands[0] ?? baseDemandB;
  const balMax = balDemands[balDemands.length - 1] ?? baseDemandB;
  const unusedMinDemand = balUnusedDemands[0] ?? balMin;
  const unusedMaxDemand = balUnusedDemands[balUnusedDemands.length - 1] ?? balMin;
  const unusedAtBalMin = Math.max(0, balOpt.seats_b - unusedMinDemand);
  const tieEntry = tieDemands[0];
  const protMin = protDemands[0] ?? maxDemandB;
  const protMax = protDemands[protDemands.length - 1] ?? maxDemandB;

  const presetButtonsHtml = demandInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-b="${val}">${val}</button>`)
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
    totalsOnly: variant === "decoy",
    transferUnusedBToA: variant === "transfer-decoy",
    totalSeats: decision.ferry.total_seats,
    demandA,
    baseDemandB,
    minDemandB,
    maxDemandB,
    recommended: optionsBlock.recommended,
    recommendedBaseRatio: formatRatio(recBase.lowerRatio),
    recommendedBasePct: formatPct1(recBase.lowerRatio),
    recommendedBaseServed: recBase.totalServed,
    recommendedBaseUnused: recBase.totalUnused,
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
  body { margin: 0; font-family: system-ui, -apple-system, sans-serif; font-size: 13px; line-height: 1.36; color: #0f172a; background: #f8fafc; }
  main { max-width: 980px; margin: 0 auto; padding: 12px; display: flex; flex-direction: column; gap: 12px; }
  header.lead { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; }
  header.lead h1 { margin: 0; font-size: 16.5px; line-height: 1.24; }
  header.lead blockquote { margin: 0; padding: 5px 9px; border-left: 3px solid #1d4ed8; background: #eff6ff; font-size: 12px; }
  header.lead p { margin: 0; font-size: 12px; }
  section.panel { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px; display: flex; flex-direction: column; gap: 8px; }
  section.panel h2 { margin: 0; font-size: 14.5px; }
  .controls-row { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; }
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; flex: 1 1 170px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 44px; padding: 6px 10px; font-size: 12.5px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.alloc-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.alloc-table th, table.alloc-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.alloc-table th:nth-child(1), table.alloc-table td:nth-child(1) { width: 23%; }
  table.alloc-table th:nth-child(2), table.alloc-table td:nth-child(2) { width: 21%; }
  table.alloc-table th:nth-child(3), table.alloc-table td:nth-child(3) { width: 21%; }
  table.alloc-table th:nth-child(4), table.alloc-table td:nth-child(4) { width: 18%; }
  table.alloc-table th:nth-child(5), table.alloc-table td:nth-child(5) { width: 17%; }
  table.alloc-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why totals mislead:</strong> Fixed non-transferable bulkheads lock all ${decision.ferry.total_seats} seats before boarding (${demandA} Island A requests, ${baseDemandB} Island B today). All three splits fill all ${decision.ferry.total_seats} seats at ${baseDemandB} B requests while Island B's served share spans ${formatPct1(minBaseBRatio)} to ${formatPct1(maxBaseBRatio)}.</p>
    <p><strong>Baseline recommendation (at base B = ${baseDemandB}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at lower share ${formatRatio(recBase.lowerRatio)} (${formatPct1(recBase.lowerRatio)}), kept visibly distinct from the active computed winner as Island B demand changes.</p>
    <p><strong>When it flips:</strong> ${escapeHtml(favorOpt.label)} wins at B = ${favorMin}–${favorMax}; ${escapeHtml(balOpt.label)} wins at ${balMin}–${balMax} (even with 1–${unusedAtBalMin} unused B seats at ${unusedMinDemand}–${unusedMaxDemand}); ${tieEntry ? `${escapeHtml(balOpt.label)} and ${escapeHtml(protOpt.label)} tie at ${tieEntry.d} (${formatRatio(tieEntry.ratio)} = ${formatPct1(tieEntry.ratio)}); ` : ""}${escapeHtml(protOpt.label)} wins at ${protMin}–${protMax}.</p>
  </header>

  <section class="panel" aria-label="Island B demand and seat allocation">
    <h2>Island B demand and seat allocation</h2>
    <div class="controls-row">
      <div class="field">
        <label for="island-b-input">${escapeHtml(demandInput.label)}</label>
        <input id="island-b-input" type="number" min="${minDemandB}" max="${maxDemandB}" step="${demandInput.step}" value="${baseDemandB}" />
      </div>
      <div class="preset-group" aria-label="Island B demand presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="demand-line"></p>
      <p id="computed-winner-line"></p>
    </div>
    <table class="alloc-table" aria-label="Per-island served, waiting, unused seats and lower share">
      <thead>
        <tr><th>Option</th><th>Island A</th><th>Island B</th><th>Lower</th><th>Total</th></tr>
      </thead>
      <tbody id="alloc-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-split seat allocation pictures">
    <h2>Three deck splits: served, waiting, and unused seats per island</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your seat split choice">
    <h2>Pick one seat split</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const demandInput = document.getElementById("island-b-input");
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
const baselineLine = document.getElementById("baseline-line");
const demandLine = document.getElementById("demand-line");
const winnerLine = document.getElementById("computed-winner-line");
const allocTbody = document.getElementById("alloc-tbody");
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

function formatRatio(r) {
  return r.num + "/" + r.den;
}

function formatPct1(r) {
  return ((r.num * 100) / r.den).toFixed(1) + "%";
}

function evalSplit(opt, demandB) {
  const baseServedA = Math.min(opt.seats_a, cfg.demandA);
  const unmetA = Math.max(0, cfg.demandA - baseServedA);
  const unusedA = Math.max(0, opt.seats_a - cfg.demandA);
  const servedB = Math.min(opt.seats_b, demandB);
  const waitingB = Math.max(0, demandB - opt.seats_b);
  const rawUnusedB = Math.max(0, opt.seats_b - demandB);
  const transferredToA = cfg.transferUnusedBToA ? Math.min(rawUnusedB, unmetA) : 0;
  const servedA = baseServedA + transferredToA;
  const waitingA = unmetA - transferredToA;
  const unusedB = rawUnusedB - transferredToA;
  const effectiveSeatsA = opt.seats_a + transferredToA;
  const effectiveSeatsB = opt.seats_b - transferredToA;
  const totalServed = servedA + servedB;
  const totalWaiting = waitingA + waitingB;
  const totalUnused = unusedA + unusedB;
  const ratioA = reduceRatio(servedA, cfg.demandA);
  const ratioB = reduceRatio(servedB, demandB);
  const lowerRatio = compareRatios(ratioA, ratioB) <= 0 ? ratioA : ratioB;
  return {
    opt,
    demandB,
    effectiveSeatsA,
    effectiveSeatsB,
    servedA,
    waitingA,
    unusedA,
    servedB,
    waitingB,
    unusedB,
    totalServed,
    totalWaiting,
    totalUnused,
    ratioA,
    ratioB,
    lowerRatio,
  };
}

function rankSplits(evaluated) {
  if (cfg.totalsOnly) {
    const ordered = [...evaluated].sort((a, b) => b.totalServed - a.totalServed || b.opt.seats_a - a.opt.seats_a);
    return { ordered, winners: [ordered[0]] };
  }
  const ordered = [...evaluated].sort(
    (a, b) => compareRatios(b.lowerRatio, a.lowerRatio) || b.totalServed - a.totalServed,
  );
  const best = ordered[0];
  const winners = ordered.filter(
    (e) => compareRatios(e.lowerRatio, best.lowerRatio) === 0 && e.totalServed === best.totalServed,
  );
  return { ordered, winners };
}

function buildSplitSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barMax = 306;
  const scaleDen = 80;
  const toW = (n) => Number(((n * barMax) / scaleDen).toFixed(1));

  const sAW = toW(ev.servedA);
  const wAW = Number(Math.max(0, Math.min(barMax - sAW, (ev.waitingA * barMax) / scaleDen)).toFixed(1));
  const uAW = Number(Math.max(0, Math.min(barMax - sAW, (ev.unusedA * barMax) / scaleDen)).toFixed(1));
  const capAX = Number((10 + (ev.effectiveSeatsA * barMax) / scaleDen).toFixed(1));

  const sBW = toW(ev.servedB);
  const wBW = Number(Math.max(0, Math.min(barMax - sBW, (ev.waitingB * barMax) / scaleDen)).toFixed(1));
  const uBW = Number(Math.max(0, Math.min(barMax - sBW, (ev.unusedB * barMax) / scaleDen)).toFixed(1));
  const capBX = Number((10 + (ev.effectiveSeatsB * barMax) / scaleDen).toFixed(1));

  const barsA =
    (sAW > 0 ? '<rect x="10" y="45" width="' + sAW + '" height="12" rx="2" fill="#2563eb" />' : "") +
    (wAW > 0 ? '<rect x="' + Number((10 + sAW).toFixed(1)) + '" y="45" width="' + wAW + '" height="12" rx="2" fill="#dc2626" />' : "") +
    (uAW > 0 ? '<rect x="' + Number((10 + sAW).toFixed(1)) + '" y="45" width="' + uAW + '" height="12" rx="2" fill="#f59e0b" />' : "") +
    '<line x1="' + capAX + '" y1="42" x2="' + capAX + '" y2="60" stroke="#0f172a" stroke-width="1.5" />';

  const barsB =
    (sBW > 0 ? '<rect x="10" y="86" width="' + sBW + '" height="12" rx="2" fill="#2563eb" />' : "") +
    (wBW > 0 ? '<rect x="' + Number((10 + sBW).toFixed(1)) + '" y="86" width="' + wBW + '" height="12" rx="2" fill="#dc2626" />' : "") +
    (uBW > 0 ? '<rect x="' + Number((10 + sBW).toFixed(1)) + '" y="86" width="' + uBW + '" height="12" rx="2" fill="#f59e0b" />' : "") +
    '<line x1="' + capBX + '" y1="83" x2="' + capBX + '" y2="101" stroke="#0f172a" stroke-width="1.5" />';

  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 154" role="img" aria-label="' + esc(ev.opt.label) + ' seat allocation">' +
    '<rect x="2" y="2" width="322" height="150" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc(ev.opt.seats_a + "A / " + ev.opt.seats_b + "B split") +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("Lower " + formatRatio(ev.lowerRatio) + " (" + formatPct1(ev.lowerRatio) + ")") +
    "</text>" +
    '<text x="10" y="38" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("A: " + ev.servedA + "/" + cfg.demandA + " (" + formatRatio(ev.ratioA) + ", " + formatPct1(ev.ratioA) + ")") +
    "</text>" +
    '<text x="316" y="38" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc(ev.waitingA + " wait · " + ev.unusedA + " unused") +
    "</text>" +
    '<rect x="10" y="45" width="306" height="12" rx="2" fill="#e2e8f0" />' +
    barsA +
    '<text x="10" y="79" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("B: " + ev.servedB + "/" + ev.demandB + " (" + formatRatio(ev.ratioB) + ", " + formatPct1(ev.ratioB) + ")") +
    "</text>" +
    '<text x="316" y="79" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc(ev.waitingB + " wait · " + ev.unusedB + " unused") +
    "</text>" +
    '<rect x="10" y="86" width="306" height="12" rx="2" fill="#e2e8f0" />' +
    barsB +
    '<text x="10" y="120" text-anchor="start" font-size="10.5" fill="#334155">' +
    esc("Total: " + ev.totalServed + " served · " + ev.totalWaiting + " waiting · " + ev.totalUnused + " unused") +
    "</text>" +
    '<text x="10" y="142" text-anchor="start" font-size="10.5" fill="#475569">Non-transferable · 0–80 scale</text>' +
    '<text x="316" y="142" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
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
        : "Best share now"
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
        "Lower share " +
        formatRatio(ev.lowerRatio) +
        " (" +
        formatPct1(ev.lowerRatio) +
        ") · A " +
        ev.servedA +
        "/" +
        cfg.demandA +
        ", B " +
        ev.servedB +
        "/" +
        ev.demandB,
      cost: ev.totalServed + " served · " + ev.totalWaiting + " waiting · " + ev.totalUnused + " unused",
    };
  });
}

let handle = null;

function renderFerry() {
  const demandB = Number(demandInput.value);
  if (!Number.isInteger(demandB) || demandB < cfg.minDemandB || demandB > cfg.maxDemandB) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetB) === demandB);
  }

  const evaluated = cfg.options.map((opt) => evalSplit(opt, demandB));
  const { winners } = rankSplits(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (at base B = " +
    cfg.baseDemandB +
    "): " +
    cfg.recommended +
    " — lower share " +
    cfg.recommendedBaseRatio +
    " (" +
    cfg.recommendedBasePct +
    "), " +
    cfg.recommendedBaseServed +
    " total served (" +
    cfg.recommendedBaseUnused +
    " unused).";

  demandLine.textContent =
    "Active demand: Island A " +
    cfg.demandA +
    " (fixed), Island B " +
    demandB +
    " (" +
    (cfg.demandA + demandB) +
    " total requests).";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Current computed winner (B = " +
      demandB +
      "): Exact tie between " +
      winnerLabels.join(" and ") +
      " — both reach lower share " +
      formatRatio(leadWinner.lowerRatio) +
      " (" +
      formatPct1(leadWinner.lowerRatio) +
      ") and " +
      leadWinner.totalServed +
      " total served (" +
      leadWinner.totalUnused +
      " unused).";
  } else {
    winnerLine.textContent =
      "Current computed winner (B = " +
      demandB +
      "): " +
      leadWinner.opt.label +
      " wins with lower share " +
      formatRatio(leadWinner.lowerRatio) +
      " (" +
      formatPct1(leadWinner.lowerRatio) +
      ") and " +
      leadWinner.totalServed +
      " total served (" +
      leadWinner.totalUnused +
      " unused).";
  }

  allocTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (winnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      ev.servedA + "/" + cfg.demandA + " (" + ev.waitingA + "w, " + ev.unusedA + "u)",
      ev.servedB + "/" + demandB + " (" + ev.waitingB + "w, " + ev.unusedB + "u)",
      formatRatio(ev.lowerRatio) + " (" + formatPct1(ev.lowerRatio) + ")",
      ev.totalServed + " / " + ev.totalUnused + " unused",
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    allocTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildSplitSvg(ev, winnerLabels);
    }
    const consEl = document.querySelector('[data-opt-consequence="' + ev.opt.id + '"]');
    if (consEl) {
      consEl.textContent =
        "Island A: " +
        ev.servedA +
        "/" +
        cfg.demandA +
        " served (" +
        formatRatio(ev.ratioA) +
        " = " +
        formatPct1(ev.ratioA) +
        ", " +
        ev.waitingA +
        " waiting, " +
        ev.unusedA +
        " unused). Island B: " +
        ev.servedB +
        "/" +
        demandB +
        " served (" +
        formatRatio(ev.ratioB) +
        " = " +
        formatPct1(ev.ratioB) +
        ", " +
        ev.waitingB +
        " waiting, " +
        ev.unusedB +
        " unused). Lower share " +
        formatRatio(ev.lowerRatio) +
        " (" +
        formatPct1(ev.lowerRatio) +
        "); " +
        ev.totalServed +
        " total served, " +
        ev.totalWaiting +
        " waiting, " +
        ev.totalUnused +
        " unused.";
    }
  }

  const nextChoices = buildChoicesFromEval(evaluated, winnerLabels);
  if (handle) {
    handle.setChoices(nextChoices);
  }
}

const initialEval = cfg.options.map((opt) => evalSplit(opt, cfg.baseDemandB));
const initialRanked = rankSplits(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  commitOnOptionEnter: false,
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

demandInput.addEventListener("input", renderFerry);
demandInput.addEventListener("change", renderFerry);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    demandInput.value = btn.dataset.presetB || String(cfg.baseDemandB);
    renderFerry();
  });
}

renderFerry();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildFerrySeatsGradingSpec(gradingKey: DecisionGradingKey): FerrySeatsGradingSpec {
  const demandA = 80;
  const options: readonly GradingOptionDef[] = [
    { label: "Favor A (70/20)", seatsA: 70, seatsB: 20 },
    { label: "Balanced (60/30)", seatsA: 60, seatsB: 30 },
    { label: "Protect B (50/40)", seatsA: 50, seatsB: 40 },
  ];

  const computeSplit = (opt: GradingOptionDef, demandB: number) => {
    const servedA = Math.min(opt.seatsA, demandA);
    const waitingA = Math.max(0, demandA - opt.seatsA);
    const unusedA = Math.max(0, opt.seatsA - demandA);
    const servedB = Math.min(opt.seatsB, demandB);
    const waitingB = Math.max(0, demandB - opt.seatsB);
    const unusedB = Math.max(0, opt.seatsB - demandB);
    const totalServed = servedA + servedB;
    const totalWaiting = waitingA + waitingB;
    const totalUnused = unusedA + unusedB;
    const ratioA = reduceRatio(servedA, demandA);
    const ratioB = reduceRatio(servedB, demandB);
    const lowerRatio = compareRatios(ratioA, ratioB) <= 0 ? ratioA : ratioB;
    return {
      label: opt.label,
      seatsA: opt.seatsA,
      seatsB: opt.seatsB,
      servedA,
      waitingA,
      unusedA,
      servedB,
      waitingB,
      unusedB,
      totalServed,
      totalWaiting,
      totalUnused,
      ratioA,
      ratioB,
      lowerRatio,
    };
  };

  const rankTruth = (demandB: number) => {
    const evaluated = options.map((opt) => computeSplit(opt, demandB));
    const ordered = [...evaluated].sort(
      (a, b) => compareRatios(b.lowerRatio, a.lowerRatio) || b.totalServed - a.totalServed,
    );
    const best = ordered[0]!;
    const winners = ordered.filter(
      (e) => compareRatios(e.lowerRatio, best.lowerRatio) === 0 && e.totalServed === best.totalServed,
    );
    const winnerSet = new Set(winners.map((w) => w.label));
    return { evaluated, best, winners, winnerSet };
  };

  const splitStatus = (label: string, winnerSet: ReadonlySet<string>): FerrySplitStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildDynamicPictures = (demandB: number): FerrySeatsDynamicPictureExpectation[] => {
    const { evaluated, winnerSet } = rankTruth(demandB);
    return evaluated.map((ev) => {
      const rA = formatRatio(ev.ratioA);
      const pA = formatPct1(ev.ratioA);
      const rB = formatRatio(ev.ratioB);
      const pB = formatPct1(ev.ratioB);
      const rLow = formatRatio(ev.lowerRatio);
      const pLow = formatPct1(ev.lowerRatio);
      return {
        label: ev.label,
        lowerRatio: rLow,
        lowerPct: pLow,
        expectStatus: splitStatus(ev.label, winnerSet),
        svgPatterns: [
          new RegExp(`Lower\\s+${escapeRegExp(rLow)}\\s*\\(${escapeRegExp(pLow)}\\)`, "i"),
          new RegExp(
            `A:\\s*${ev.servedA}\\/${demandA}\\s*\\(${escapeRegExp(rA)},\\s*${escapeRegExp(pA)}\\)\\s+${ev.waitingA}\\s+wait\\s*·\\s*${ev.unusedA}\\s+unused`,
            "i",
          ),
          new RegExp(
            `B:\\s*${ev.servedB}\\/${demandB}\\s*\\(${escapeRegExp(rB)},\\s*${escapeRegExp(pB)}\\)\\s+${ev.waitingB}\\s+wait\\s*·\\s*${ev.unusedB}\\s+unused`,
            "i",
          ),
          new RegExp(
            `Total:\\s*${ev.totalServed}\\s+served\\b[\\s\\S]*\\b${ev.totalWaiting}\\s+waiting\\b[\\s\\S]*\\b${ev.totalUnused}\\s+unused\\b`,
            "i",
          ),
        ],
        consequencePatterns: [
          new RegExp(`Island\\s+A:\\s*${ev.servedA}\\/${demandA}\\s+served[\\s\\S]*${ev.waitingA}\\s+waiting,\\s*${ev.unusedA}\\s+unused`, "i"),
          new RegExp(`Island\\s+B:\\s*${ev.servedB}\\/${demandB}\\s+served[\\s\\S]*${ev.waitingB}\\s+waiting,\\s*${ev.unusedB}\\s+unused`, "i"),
          new RegExp(`${ev.totalServed}\\s+total\\s+served,\\s*${ev.totalWaiting}\\s+waiting,\\s*${ev.totalUnused}\\s+unused`, "i"),
        ],
        expectSignatureChange: true,
      };
    });
  };

  const makeScenario = (params: {
    key: string;
    demandB: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): FerrySeatsScenarioStepExpectation => {
    const { evaluated, best, winners } = rankTruth(params.demandB);
    const expectedRows: FerrySeatsRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      servedA: ev.servedA,
      demandA,
      waitingA: ev.waitingA,
      unusedA: ev.unusedA,
      servedB: ev.servedB,
      demandB: params.demandB,
      waitingB: ev.waitingB,
      unusedB: ev.unusedB,
      lowerRatio: formatRatio(ev.lowerRatio),
      lowerPct: formatPct1(ev.lowerRatio),
      totalServed: ev.totalServed,
      totalUnused: ev.totalUnused,
    }));

    return {
      key: params.key,
      demandB: params.demandB,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerLowerRatio: formatRatio(best.lowerRatio),
      expectedWinnerLowerPct: formatPct1(best.lowerRatio),
      expectedWinnerTotalServed: best.totalServed,
      expectedWinnerUnused: best.totalUnused,
      expectedRows,
      ...(params.withDynamicPictures ? { checkDynamicPictures: buildDynamicPictures(params.demandB) } : {}),
    };
  };

  const baseTruth = rankTruth(40);
  const optionPictures: FerrySeatsPictureExpectation[] = baseTruth.evaluated.map((ev) => {
    const rA = formatRatio(ev.ratioA);
    const pA = formatPct1(ev.ratioA);
    const rB = formatRatio(ev.ratioB);
    const pB = formatPct1(ev.ratioB);
    const rLow = formatRatio(ev.lowerRatio);
    const pLow = formatPct1(ev.lowerRatio);
    return {
      label: ev.label,
      seatsA: ev.seatsA,
      seatsB: ev.seatsB,
      baseLowerRatio: rLow,
      baseLowerPct: pLow,
      baseTotalServed: ev.totalServed,
      baseTotalWaiting: ev.totalWaiting,
      baseTotalUnused: ev.totalUnused,
      baseStatus: splitStatus(ev.label, baseTruth.winnerSet),
      svgLabelPatterns: [
        new RegExp(`${ev.seatsA}A\\s*\\/\\s*${ev.seatsB}B\\s+split`, "i"),
        new RegExp(
          `A:\\s*${ev.servedA}\\/${demandA}\\s*\\(${escapeRegExp(rA)},\\s*${escapeRegExp(pA)}\\)\\s+${ev.waitingA}\\s+wait\\s*·\\s*${ev.unusedA}\\s+unused`,
          "i",
        ),
        new RegExp(
          `B:\\s*${ev.servedB}\\/40\\s*\\(${escapeRegExp(rB)},\\s*${escapeRegExp(pB)}\\)\\s+${ev.waitingB}\\s+wait\\s*·\\s*${ev.unusedB}\\s+unused`,
          "i",
        ),
      ],
      consequencePatterns: [
        new RegExp(`Island\\s+A:\\s*${ev.servedA}\\/80\\s+served[\\s\\S]*${ev.waitingA}\\s+waiting,\\s*${ev.unusedA}\\s+unused`, "i"),
        new RegExp(`Island\\s+B:\\s*${ev.servedB}\\/40\\s+served[\\s\\S]*${ev.waitingB}\\s+waiting,\\s*${ev.unusedB}\\s+unused`, "i"),
        new RegExp(`Lower\\s+share\\s+${escapeRegExp(rLow)}\\s*\\(${escapeRegExp(pLow)}\\)`, "i"),
      ],
    };
  });

  const scenarioSteps: FerrySeatsScenarioStepExpectation[] = [
    makeScenario({ key: "b-20", demandB: 20, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "b-26", demandB: 26 }),
    makeScenario({ key: "b-27", demandB: 27, withDynamicPictures: true }),
    makeScenario({ key: "b-40", demandB: 40, viaPreset: true }),
    makeScenario({ key: "b-47", demandB: 47 }),
    makeScenario({ key: "b-48", demandB: 48, viaPreset: true, withDynamicPictures: true }),
    makeScenario({ key: "b-49", demandB: 49 }),
    makeScenario({ key: "b-80", demandB: 80, viaPreset: true, withDynamicPictures: true }),
  ];

  return {
    gradingKey,
    demandA,
    baselineDemandB: 40,
    baselineLowerRatio: "3/4",
    baselineLowerPct: "75.0%",
    pickTestDemandB: 80,
    leadChecks: {
      heading: /how\s+should\s+the\s+morning\s+ferry\s+split\s+its\s+90\s+seats/i,
      purpose: /keep\s+neither\s+island\s+feeling\s+stranded[\s\S]*protect\s+the\s+worse-served\s+island's\s+share/i,
      stakes: [
        /non-transferable[\s\S]*(?<![\d.,])90\s+seats/i,
        /all\s+three\s+splits\s+fill\s+all\s+90\s+seats[\s\S]*(?<![\d.,])50\.0%\s+to\s+100\.0%/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*(?<![\d.,])3\/4\s*\(75\.0%\)[\s\S]*distinct\s+from\s+the\s+active\s+computed\s+winner/i,
      flipCaveat: [
        /Favor\s+A\s*\(70\/20\)\s+wins\s+at\s+B\s*=\s*20[–-]26(?!\d|[.,]\d)/i,
        /Balanced\s*\(60\/30\)\s+wins\s+at\s+27[–-]47(?!\d|[.,]\d)[\s\S]*(?<![\d.,])1[–-]3\s+unused/i,
        /Balanced\s*\(60\/30\)\s+and\s+Protect\s+B\s*\(50\/40\)\s+tie\s+at\s+48(?!\d|[.,]\d)[\s\S]*(?<![\d.,])5\/8\s*=\s*62\.5%/i,
        /Protect\s+B\s*\(50\/40\)\s+wins\s+at\s+49[–-]80(?!\d|[.,]\d)/i,
      ],
    },
    optionPictures,
    minPictureLabelPx: 9.5,
    presetDemands: [20, 40, 48, 80],
    scenarioSteps,
  };
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  viewport: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    hasTouch: viewport.hasTouch,
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    await page.evaluate(() => window.scrollTo(0, 0));
    const result = await fn(page);
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return result;
  } finally {
    await context.close();
  }
}

function formatVariantSummary(name: string, report: FerrySeatsGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | scenarios=${report.scenarios.passed}(tie48=${report.scenarios.tieAt48Ok},flip=${report.scenarios.flipOk},dyn=${report.scenarios.dynamicPicturesOk}) | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},demand=${report.digits.demandPreservedOk}) | choices=${report.choices.passed}(undoDemand=${report.choices.demandPreservedAfterUndoOk}) | reasons=${reasons}`;
}

describe("invented-ferry-seats whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working reference and rejects matched totals-only and transfer decoys for exact reasons at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-ferry-seats").decision as unknown as FerryAuthorDecision;
      const grading = buildFerrySeatsGradingSpec(loadDecisionGrading("invented-ferry-seats"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildFerrySeatsAppletHtml(authorDecision, "working"),
        decoy: buildFerrySeatsAppletHtml(authorDecision, "decoy"),
        "transfer-decoy": buildFerrySeatsAppletHtml(authorDecision, "transfer-decoy"),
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
        "picture:metrics-mismatch:Favor A (70/20)",
        "picture:metrics-mismatch:Balanced (60/30)",
        "scenario-winner-mismatch:b-27",
        "scenario-picture-mismatch:b-27:Favor A (70/20)",
        "scenario-picture-mismatch:b-27:Balanced (60/30)",
        "scenario-winner-mismatch:b-40",
        "scenario-winner-mismatch:b-47",
        "scenario-tie-mismatch:b-48",
        "scenario-picture-mismatch:b-48:Favor A (70/20)",
        "scenario-picture-mismatch:b-48:Balanced (60/30)",
        "scenario-picture-mismatch:b-48:Protect B (50/40)",
        "scenario-winner-mismatch:b-49",
        "scenario-winner-mismatch:b-80",
        "scenario-picture-mismatch:b-80:Favor A (70/20)",
        "scenario-picture-mismatch:b-80:Protect B (50/40)",
      ];

      const expectedTransferDecoyReasons = [
        "scenario-winner-mismatch:b-20",
        "scenario-table-mismatch:b-20",
        "scenario-picture-mismatch:b-20:Favor A (70/20)",
        "scenario-picture-mismatch:b-20:Balanced (60/30)",
        "scenario-picture-mismatch:b-20:Protect B (50/40)",
        "scenario-winner-mismatch:b-26",
        "scenario-table-mismatch:b-26",
        "scenario-winner-mismatch:b-27",
        "scenario-table-mismatch:b-27",
        "scenario-picture-mismatch:b-27:Balanced (60/30)",
        "scenario-picture-mismatch:b-27:Protect B (50/40)",
      ];
      const expectedTransferAffectedKeys = ["b-20", "b-26", "b-27"];
      const expectedTransferPicFailKeys = ["b-20", "b-27"];
      const expectedTransferAgreedKeys = ["b-40", "b-47", "b-48", "b-49", "b-80"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const resultsByViewport: Array<{
          label: string;
          width: number;
          working: FerrySeatsGradeReport;
          decoy: FerrySeatsGradeReport;
          transferDecoy: FerrySeatsGradeReport;
        }> = [];

        for (const vp of viewports) {
          const working = await withReadyPage(browser, `${base}/working`, vp, (page) =>
            gradeFerrySeatsApplet(page, grading),
          );
          const decoy = await withReadyPage(browser, `${base}/decoy`, vp, (page) =>
            gradeFerrySeatsApplet(page, grading),
          );
          const transferDecoy = await withReadyPage(browser, `${base}/transfer-decoy`, vp, (page) =>
            gradeFerrySeatsApplet(page, grading),
          );
          resultsByViewport.push({ label: vp.label, width: vp.width, working, decoy, transferDecoy });
        }

        for (const res of resultsByViewport) {
          const transferWrongKeys = res.transferDecoy.scenarios.steps
            .filter((step) => !step.winnerOk && step.tieOk)
            .map((step) => step.key);
          const transferTableFailKeys = res.transferDecoy.scenarios.steps
            .filter((step) => !step.tableOk)
            .map((step) => step.key);
          const transferPicFailKeys = res.transferDecoy.scenarios.steps
            .filter((step) => !step.dynamicPicturesOk)
            .map((step) => step.key);
          const transferAgreedKeys = res.transferDecoy.scenarios.steps
            .filter((step) => step.ok)
            .map((step) => step.key);

          console.log(
            [
              `[ferry-seats-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy),
              formatVariantSummary("transfer-decoy", res.transferDecoy),
              `  transfer-decoy wrong=[${transferWrongKeys.join(",")}] table=[${transferTableFailKeys.join(",")}] dynPic=[${transferPicFailKeys.join(",")}] tie48=${res.transferDecoy.scenarios.tieAt48Ok} sampledAgreed=${transferAgreedKeys.length}/${grading.scenarioSteps.length}`,
            ].join("\n"),
          );
        }

        for (const res of resultsByViewport) {
          // Working reference passes every check at both 390 touch and 1280 desktop
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.pictures.optionCount).toBe(3);
          expect(res.working.pictures.distinctPictureCount).toBe(3);
          expect(res.working.scenarios.steps).toHaveLength(8);
          expect(res.working.choices.steps).toHaveLength(3);

          // Matched totals-only decoy passes layout, lead, picture geometry, digits, and Pick/Undo,
          // while agreeing at B = 20 and 26 and failing specifically from B = 27 through 80 including the 48 tie.
          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.pictures.distinctPictureCount).toBe(3);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);

          // Matched false-transfer decoy keeps layout, lead, base B = 40 pictures, digits, and Pick/Undo passing,
          // agrees across B = 40 through 80 including the 48 tie, and fails on B = 20, 26, and 27 where unused B seats exist.
          const transferWrongKeys = res.transferDecoy.scenarios.steps
            .filter((step) => !step.winnerOk && step.tieOk)
            .map((step) => step.key);
          const transferTieFailKeys = res.transferDecoy.scenarios.steps
            .filter((step) => !step.tieOk)
            .map((step) => step.key);
          const transferTableFailKeys = res.transferDecoy.scenarios.steps
            .filter((step) => !step.tableOk)
            .map((step) => step.key);
          const transferPicFailKeys = res.transferDecoy.scenarios.steps
            .filter((step) => !step.dynamicPicturesOk)
            .map((step) => step.key);
          const transferAgreedKeys = res.transferDecoy.scenarios.steps
            .filter((step) => step.ok)
            .map((step) => step.key);
          const transferStep48 = res.transferDecoy.scenarios.steps.find((step) => step.key === "b-48");

          expect(res.transferDecoy.passed).toBe(false);
          expect(res.transferDecoy.hasHorizontalOverflow).toBe(false);
          expect(res.transferDecoy.lead.passed).toBe(true);
          expect(res.transferDecoy.pictures.optionCount).toBe(3);
          expect(res.transferDecoy.pictures.distinctPictureCount).toBe(3);
          expect(res.transferDecoy.pictures.geometryOk).toBe(true);
          expect(res.transferDecoy.pictures.metricsOk).toBe(true);
          expect(res.transferDecoy.pictures.passed).toBe(true);
          expect(res.transferDecoy.scenarios.controlsReady).toBe(true);
          expect(res.transferDecoy.scenarios.steps).toHaveLength(8);
          expect(res.transferDecoy.scenarios.tieAt48Ok).toBe(true);
          expect(res.transferDecoy.scenarios.flipOk).toBe(false);
          expect(res.transferDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(res.transferDecoy.scenarios.passed).toBe(false);
          expect(transferStep48?.demandB).toBe(48);
          expect(transferStep48?.baselineDistinctOk).toBe(true);
          expect(transferStep48?.demandLineOk).toBe(true);
          expect(transferStep48?.winnerOk).toBe(true);
          expect(transferStep48?.tieOk).toBe(true);
          expect(transferStep48?.tableOk).toBe(true);
          expect(transferStep48?.dynamicPicturesOk).toBe(true);
          expect(transferStep48?.ok).toBe(true);
          expect(transferWrongKeys).toEqual(expectedTransferAffectedKeys);
          expect(transferTieFailKeys).toEqual([]);
          expect(transferTableFailKeys).toEqual(expectedTransferAffectedKeys);
          expect(transferPicFailKeys).toEqual(expectedTransferPicFailKeys);
          expect(transferAgreedKeys).toEqual(expectedTransferAgreedKeys);
          expect(
            res.transferDecoy.scenarios.steps.every((step) => step.baselineDistinctOk && step.demandLineOk),
          ).toBe(true);
          expect(res.transferDecoy.digits.passed).toBe(true);
          expect(res.transferDecoy.choices.steps).toHaveLength(3);
          expect(res.transferDecoy.choices.demandPreservedAfterUndoOk).toBe(true);
          expect(res.transferDecoy.choices.passed).toBe(true);
          expect(res.transferDecoy.reasons).toEqual(expectedTransferDecoyReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("ferry-seats", () => {
  const grading = buildFerrySeatsGradingSpec(loadDecisionGrading("invented-ferry-seats"));
  const stakes0Text =
    "Fixed non-transferable bulkheads lock all 90 seats before boarding (80 Island A requests, 40 Island B today).";
  const stakes1Text =
    "All three splits fill all 90 seats at 40 B requests while Island B's served share spans 50.0% to 100.0%.";
  const baselineLead =
    "Baseline recommendation (at base B = 40): Balanced (60/30) is recommended at lower share 3/4 (75.0%), kept visibly distinct from the active computed winner as Island B demand changes.";
  const flipText =
    "When it flips: Favor A (70/20) wins at B = 20–26; Balanced (60/30) wins at 27–47 (even with 1–3 unused B seats at 27–29); Balanced (60/30) and Protect B (50/40) tie at 48 (5/8 = 62.5%); Protect B (50/40) wins at 49–80.";
  const baselineLineText =
    "Baseline recommendation (at base B = 40): Balanced (60/30) — lower share 3/4 (75.0%), 90 total served (0 unused).";
  const baselineLinePat = buildBaselineLinePattern(grading);
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const f0 = patternAt(grading.leadChecks.flipCaveat, 0, "flipCaveat");
  const f1 = patternAt(grading.leadChecks.flipCaveat, 1, "flipCaveat");
  const f2 = patternAt(grading.leadChecks.flipCaveat, 2, "flipCaveat");
  const f3 = patternAt(grading.leadChecks.flipCaveat, 3, "flipCaveat");
  return [
    { label: "stakes[0]", token: "90 seats", nearMiss: "190 seats", check: s0, validText: stakes0Text },
    { label: "stakes[1]", token: "50.0%", nearMiss: "150.0%", check: s1, validText: stakes1Text },
    { label: "baselineDistinction", token: "3/4", nearMiss: "13/4", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "flipCaveat[0]", token: "20–26", nearMiss: "20–260", check: f0, validText: flipText },
    { label: "flipCaveat[1]", token: "27–47", nearMiss: "27–470", check: f1, validText: flipText },
    { label: "flipCaveat[1]", token: "1–3 unused", nearMiss: "11–3 unused", check: f1, validText: flipText },
    { label: "flipCaveat[2]", token: "48", nearMiss: "480", check: f2, validText: flipText, mutateFrom: "at 48 (", mutateTo: "at 480 (" },
    { label: "flipCaveat[2]", token: "5/8", nearMiss: "15/8", check: f2, validText: flipText },
    { label: "flipCaveat[3]", token: "49–80", nearMiss: "49–800", check: f3, validText: flipText },
    { label: "baselineLinePattern", token: "40", nearMiss: "140", check: baselineLinePat, validText: baselineLineText, mutateFrom: "B = 40", mutateTo: "B = 140" },
    { label: "baselineLinePattern", token: "40", nearMiss: "400", check: baselineLinePat, validText: baselineLineText, mutateFrom: "B = 40", mutateTo: "B = 400" },
    { label: "baselineLinePattern", token: "3/4", nearMiss: "13/4", check: baselineLinePat, validText: baselineLineText },
  ];
});
