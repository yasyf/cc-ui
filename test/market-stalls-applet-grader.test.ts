import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  finalizeFirstActivationMeasurement,
  formatFirstActivationMeasurement,
  guardRequiredScreenRuns,
  installEventListeners,
  measureFirstActivationVisibleEffect,
  readEventLog,
  removeEventListeners,
  runViewportCasesConcurrently,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  gradeMarketStallsApplet,
  type BindingGap,
  type MarketStallPictureExpectation,
  type MarketStallScenarioStepExpectation,
  type MarketStallStatus,
  type MarketStallTableRowExpectation,
  type MarketStallsGradeReport,
  type MarketStallsGradingSpec,
} from "./market-stalls-applet-grader.ts";

type AppletVariant =
  | "working"
  | "decoy"
  | "tie-decoy"
  | "tie-row-decoy"
  | "tie-row-unstyled-decoy"
  | "stale-tie-row-decoy"
  | "wrong-stall-c-pick";

interface MarketStallAuthorOption {
  id: string;
  label: string;
  sun_profit: number;
  rain_profit: number;
  rain_profit_input_id: string | null;
  summary: string;
}

interface MarketStallsAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  market: {
    one_stall_only: boolean;
    chosen_before_weather: boolean;
    whole_dollar_profits: boolean;
    tie_breaker: string | null;
    base_rain_profit_c: number;
  };
  options: MarketStallAuthorOption[];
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
}

interface GradingStallDef {
  label: string;
  sunProfit: number;
  rainProfit: number | null;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function buildMarketStallsAppletHtml(
  decision: MarketStallsAuthorDecision,
  variant: AppletVariant,
): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const rainInput = decision.changeable_inputs.find((c) => c.id === "rain_profit_c");
  if (!optionsBlock || optionsBlock.kind !== "options" || !rainInput || decision.options.length !== 3) {
    throw new Error("invented-market-stalls author input is missing required options or rain profit control");
  }

  const baseX = rainInput.base;
  const [minX, maxX] = rainInput.range;

  const evalAuthorSetting = (rainProfitC: number) => {
    const profits = decision.options.map((opt) => ({
      opt,
      sunProfit: opt.sun_profit,
      rainProfit: opt.rain_profit_input_id === rainInput.id ? rainProfitC : opt.rain_profit,
    }));
    const bestSun = Math.max(...profits.map((p) => p.sunProfit));
    const bestRain = Math.max(...profits.map((p) => p.rainProfit));
    const evaluated = profits.map((p) => {
      const sunGap = bestSun - p.sunProfit;
      const rainGap = bestRain - p.rainProfit;
      const worstGap = Math.max(sunGap, rainGap);
      const bindingGap: BindingGap = sunGap > rainGap ? "sun" : rainGap > sunGap ? "rain" : "both";
      const minProfit = Math.min(p.sunProfit, p.rainProfit);
      return {
        ...p,
        rainProfitC,
        bestSun,
        bestRain,
        sunGap,
        rainGap,
        worstGap,
        bindingGap,
        minProfit,
      };
    });
    const ordered = [...evaluated].sort((a, b) => a.worstGap - b.worstGap);
    const best = ordered[0];
    if (!best) throw new Error("invented-market-stalls author input has no options");
    const winners = evaluated.filter((e) => e.worstGap === best.worstGap);
    return { bestSun, bestRain, evaluated, ordered, best, winners };
  };

  const baseEval = evalAuthorSetting(baseX);
  const recBase = baseEval.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseEval.best;
  const maximinOrdered = [...baseEval.evaluated].sort((a, b) => b.minProfit - a.minProfit);
  const maximinLeader = maximinOrdered[0];
  const maximinSecond = maximinOrdered[1];
  const maximinThird = maximinOrdered[2];
  if (!recBase || !maximinLeader || !maximinSecond || !maximinThird) {
    throw new Error("invented-market-stalls author input failed baseline ranking");
  }

  const othersAtBase = baseEval.ordered.filter((e) => e.opt.id !== recBase.opt.id);
  const secondAtBase = othersAtBase[0];
  const thirdAtBase = othersAtBase[1];

  let totalSettings = 0;
  let maximinMatches = 0;
  let maximinStrictlyWrong = 0;
  let maximinIncompleteTies = 0;
  const tieValues: number[] = [];
  const bands: Array<{
    start: number;
    end: number;
    key: string;
    winnerLabels: string[];
    minWorstGap: number;
    maxWorstGap: number;
  }> = [];

  for (let x = minX; x <= maxX; x++) {
    totalSettings += 1;
    const res = evalAuthorSetting(x);
    const winnerLabels = res.winners.map((w) => w.opt.label);
    const key = winnerLabels.join("|");
    if (res.winners.length === 1 && res.winners[0]?.opt.id === maximinLeader.opt.id) {
      maximinMatches += 1;
    } else if (res.winners.some((w) => w.opt.id === maximinLeader.opt.id)) {
      maximinIncompleteTies += 1;
      tieValues.push(x);
    } else {
      maximinStrictlyWrong += 1;
    }

    const prevBand = bands[bands.length - 1];
    if (prevBand && prevBand.key === key && prevBand.end + 1 === x) {
      prevBand.end = x;
      if (res.best.worstGap < prevBand.minWorstGap) prevBand.minWorstGap = res.best.worstGap;
      if (res.best.worstGap > prevBand.maxWorstGap) prevBand.maxWorstGap = res.best.worstGap;
    } else {
      bands.push({
        start: x,
        end: x,
        key,
        winnerLabels,
        minWorstGap: res.best.worstGap,
        maxWorstGap: res.best.worstGap,
      });
    }
  }

  const maximinFailures = maximinStrictlyWrong + maximinIncompleteTies;
  const tieListText = tieValues.map((v) => `$${v}`).join(", ");
  const shortLabel = (label: string) => label.replace(/\s*\([^)]*\)$/, "");
  const bandClauses = bands.map((band) => {
    const rangeText = band.start === band.end ? `$${band.start}` : `$${band.start}–$${band.end}`;
    const gapText =
      band.minWorstGap === band.maxWorstGap
        ? `$${band.minWorstGap} worst gap`
        : `$${band.minWorstGap}–$${band.maxWorstGap} worst gap`;
    if (band.winnerLabels.length === 1) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} wins ${rangeText} (${gapText})`;
    }
    if (band.winnerLabels.length === 2) {
      return `${shortLabel(band.winnerLabels[0] ?? "")} & ${shortLabel(band.winnerLabels[1] ?? "")} tie at ${rangeText} (${gapText})`;
    }
    return `all three tie at ${rangeText} (${gapText})`;
  });

  const presetButtonsHtml = rainInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-x="${val}">X = $${val}</button>`)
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
    rankByGuaranteedMin: variant === "decoy",
    breakTiesToFirst: variant === "tie-decoy",
    markFirstTiedRowOnly: variant === "tie-row-decoy",
    keepStaleTieRowsAt121: variant === "stale-tie-row-decoy",
    wrongStallCPick: variant === "wrong-stall-c-pick",
    rainInputId: rainInput.id,
    baseX,
    minX,
    maxX,
    recommended: optionsBlock.recommended,
    recommendedBaseWorstGap: recBase.worstGap,
    recommendedBaseSunGap: recBase.sunGap,
    recommendedBaseRainGap: recBase.rainGap,
    recommendedBaseMinProfit: recBase.minProfit,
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
  .field { display: flex; flex-direction: column; gap: 3px; font-size: 12px; flex: 1 1 190px; min-width: 0; }
  .field label { font-weight: 600; color: #334155; }
  .field input { width: 100%; min-height: 36px; padding: 6px 8px; font-size: 13px; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; }
  .preset-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .preset-btn { min-height: 36px; min-width: 52px; padding: 6px 8px; font-size: 12px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.market-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.market-table th, table.market-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.market-table th:nth-child(1), table.market-table td:nth-child(1) { width: 27%; }
  table.market-table th:nth-child(2), table.market-table td:nth-child(2) { width: 19%; }
  table.market-table th:nth-child(3), table.market-table td:nth-child(3) { width: 15%; }
  table.market-table th:nth-child(4), table.market-table td:nth-child(4) { width: 21%; }
  table.market-table th:nth-child(5), table.market-table td:nth-child(5) { width: 18%; }
${variant === "tie-row-unstyled-decoy" ? "" : "  table.market-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }\n"}  .option-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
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
    <p><strong>Why guaranteed minimum profit misleads:</strong> Highest floor always picks ${escapeHtml(maximinLeader.opt.label)} ($${maximinLeader.minProfit} vs $${maximinSecond.minProfit} and $${maximinThird.minProfit}), matching missed-profit winners on ${maximinMatches} of ${totalSettings} settings (failing ${maximinFailures}: ${maximinStrictlyWrong} strictly wrong plus ${maximinIncompleteTies} ${maximinIncompleteTies === 1 ? "tie" : "ties"} at X = ${tieListText}). At X = $${baseX}, ${escapeHtml(maximinLeader.opt.label)} keeps a $${maximinLeader.minProfit} floor yet leaves a $${maximinLeader.rainGap} rain gap vs ${escapeHtml(recBase.opt.label)} at $${recBase.worstGap}.</p>
    <p><strong>Baseline recommendation (at X = $${baseX}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at $${recBase.worstGap} worst missed profit ($${recBase.sunGap} sun, $${recBase.rainGap} rain)${secondAtBase && thirdAtBase ? ` ahead of ${escapeHtml(secondAtBase.opt.label)} at $${secondAtBase.worstGap} ($${secondAtBase.sunGap}, $${secondAtBase.rainGap}) and ${escapeHtml(thirdAtBase.opt.label)} at $${thirdAtBase.worstGap} ($${thirdAtBase.sunGap}, $${thirdAtBase.rainGap})` : ""}, kept visibly separate from the active recommendation as X changes.</p>
    <p><strong>Three winner bands (X = $${minX}–$${maxX}, no tie breaker):</strong> ${escapeHtml(bandClauses.join("; "))}.</p>
  </header>

  <section class="panel" aria-label="Stall C rainy-day profit X and missed-profit comparison">
    <h2>Stall C rainy-day profit X and missed-profit comparison</h2>
    <div class="controls-row">
      <div class="field">
        <label for="rain-profit-c-input">${escapeHtml(rainInput.label)}</label>
        <input id="rain-profit-c-input" type="number" min="${minX}" max="${maxX}" step="${rainInput.step}" value="${baseX}" />
      </div>
      <div class="preset-group" aria-label="Rainy-day profit presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="active-winner-line"></p>
      <p id="baseline-line"></p>
      <p id="active-benchmarks-line"></p>
    </div>
    <table class="market-table" aria-label="Per-stall sun and rain profits, guaranteed minimum floor, missed-profit gaps, and binding worst gap">
      <thead>
        <tr><th>Option</th><th>Profits (sun / rain)</th><th>Floor (decoy)</th><th>Gaps (sun / rain)</th><th>Worst gap</th></tr>
      </thead>
      <tbody id="market-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-stall profit and missed-profit gap pictures">
    <h2>Three stalls: sun and rain profits, moving weather benchmarks, gaps, and floor</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your market stall choice">
    <h2>Pick one market stall</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const rainProfitInput = document.getElementById("rain-profit-c-input");
const presetButtons = Array.from(document.querySelectorAll("[data-preset-x]"));
const baselineLine = document.getElementById("baseline-line");
const activeBenchmarksLine = document.getElementById("active-benchmarks-line");
const winnerLine = document.getElementById("active-winner-line");
const marketTbody = document.getElementById("market-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function evalStalls(rainProfitC) {
  const profits = cfg.options.map((opt) => ({
    opt,
    sunProfit: opt.sun_profit,
    rainProfit: opt.rain_profit_input_id === cfg.rainInputId ? rainProfitC : opt.rain_profit,
  }));
  const bestSun = Math.max(...profits.map((p) => p.sunProfit));
  const bestRain = Math.max(...profits.map((p) => p.rainProfit));
  const sunBenchmarkLeaders = profits.filter((p) => p.sunProfit === bestSun).map((p) => p.opt.label);
  const rainBenchmarkLeaders = profits.filter((p) => p.rainProfit === bestRain).map((p) => p.opt.label);
  const evaluated = profits.map((p) => {
    const sunGap = bestSun - p.sunProfit;
    const rainGap = bestRain - p.rainProfit;
    const worstGap = Math.max(sunGap, rainGap);
    const bindingGap = sunGap > rainGap ? "sun" : rainGap > sunGap ? "rain" : "both";
    const minProfit = Math.min(p.sunProfit, p.rainProfit);
    return {
      ...p,
      rainProfitC,
      bestSun,
      bestRain,
      sunGap,
      rainGap,
      worstGap,
      bindingGap,
      minProfit,
    };
  });
  const maxMinProfit = Math.max(...evaluated.map((e) => e.minProfit));
  return { bestSun, bestRain, sunBenchmarkLeaders, rainBenchmarkLeaders, evaluated, maxMinProfit };
}

function rankStalls(evaluated) {
  if (cfg.rankByGuaranteedMin) {
    const ordered = [...evaluated].sort((a, b) => b.minProfit - a.minProfit);
    const best = ordered[0];
    const winners = evaluated.filter((e) => e.minProfit === best.minProfit);
    return { ordered, winners };
  }
  const ordered = [...evaluated].sort((a, b) => a.worstGap - b.worstGap);
  const best = ordered[0];
  const winners = cfg.breakTiesToFirst
    ? [best]
    : evaluated.filter((e) => e.worstGap === best.worstGap);
  return { ordered, winners };
}

function formatWinnerList(labels) {
  if (labels.length === 2) return labels[0] + " and " + labels[1];
  if (labels.length >= 3) return labels.slice(0, -1).join(", ") + ", and " + labels[labels.length - 1];
  return labels[0] || "";
}

function buildStallSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const barX = 10;
  const barMax = 306;
  const scaleMax = 140;

  const sunProfitW = Number(((ev.sunProfit * barMax) / scaleMax).toFixed(1));
  const sunGapW = Number(((ev.sunGap * barMax) / scaleMax).toFixed(1));
  const rainProfitW = Number(((ev.rainProfit * barMax) / scaleMax).toFixed(1));
  const rainGapW = Number(((ev.rainGap * barMax) / scaleMax).toFixed(1));
  const sunBenchX = Number((barX + (ev.bestSun * barMax) / scaleMax).toFixed(1));
  const rainBenchX = Number((barX + (ev.bestRain * barMax) / scaleMax).toFixed(1));
  const floorX = Number((barX + (ev.minProfit * barMax) / scaleMax).toFixed(1));

  const sunGapFill = ev.bindingGap === "sun" || ev.bindingGap === "both" ? "#dc2626" : "#f59e0b";
  const rainGapFill = ev.bindingGap === "rain" || ev.bindingGap === "both" ? "#dc2626" : "#f59e0b";

  let sunBars =
    '<rect x="' + barX + '" y="46" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
    '<rect x="' + barX + '" y="46" width="' + sunProfitW + '" height="14" rx="2" fill="#0284c7" />';
  if (ev.sunGap > 0) {
    sunBars +=
      '<rect x="' +
      Number((barX + sunProfitW).toFixed(1)) +
      '" y="46" width="' +
      sunGapW +
      '" height="14" rx="2" fill="' +
      sunGapFill +
      '" />';
  }

  let rainBars =
    '<rect x="' + barX + '" y="90" width="' + barMax + '" height="14" rx="2" fill="#e2e8f0" />' +
    '<rect x="' + barX + '" y="90" width="' + rainProfitW + '" height="14" rx="2" fill="#0d9488" />';
  if (ev.rainGap > 0) {
    rainBars +=
      '<rect x="' +
      Number((barX + rainProfitW).toFixed(1)) +
      '" y="90" width="' +
      rainGapW +
      '" height="14" rx="2" fill="' +
      rainGapFill +
      '" />';
  }

  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 182" role="img" aria-label="' + esc(ev.opt.label) + ' missed-profit picture">' +
    '<rect x="2" y="2" width="322" height="178" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Sun $" + ev.sunProfit + " · Rain $" + ev.rainProfit) +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("Worst gap $" + ev.worstGap) +
    "</text>" +
    '<text x="10" y="38" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Sun: $" + ev.sunProfit + " vs $" + ev.bestSun + " best") +
    "</text>" +
    '<text x="316" y="38" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Sun gap $" + ev.sunGap) +
    "</text>" +
    sunBars +
    '<line x1="' + floorX + '" y1="43" x2="' + floorX + '" y2="63" stroke="#7c3aed" stroke-width="1.5" stroke-dasharray="3 2" />' +
    '<line x1="' + sunBenchX + '" y1="43" x2="' + sunBenchX + '" y2="63" stroke="#1d4ed8" stroke-width="2" />' +
    '<text x="10" y="82" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Rain: $" + ev.rainProfit + " vs $" + ev.bestRain + " best") +
    "</text>" +
    '<text x="316" y="82" text-anchor="end" font-size="10.5" fill="#1e293b">' +
    esc("Rain gap $" + ev.rainGap) +
    "</text>" +
    rainBars +
    '<line x1="' + floorX + '" y1="87" x2="' + floorX + '" y2="107" stroke="#7c3aed" stroke-width="1.5" stroke-dasharray="3 2" />' +
    '<line x1="' + rainBenchX + '" y1="87" x2="' + rainBenchX + '" y2="107" stroke="#1d4ed8" stroke-width="2" />' +
    '<text x="10" y="126" text-anchor="start" font-size="10.5" fill="#475569">$0–$140 · red = binding</text>' +
    '<text x="316" y="126" text-anchor="end" font-size="10.5" font-weight="600" fill="#1d4ed8">' +
    esc("Active: X = $" + ev.rainProfitC) +
    "</text>" +
    '<text x="10" y="146" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Binding: " + ev.bindingGap + " ($" + ev.worstGap + ")") +
    "</text>" +
    '<text x="316" y="146" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Floor $" + ev.minProfit + " (decoy)") +
    "</text>" +
    '<text x="10" y="166" text-anchor="start" font-size="10.5" fill="#475569">Blue = best · violet = floor</text>' +
    '<text x="316" y="166" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
  );
}

function formatConsequence(ev) {
  const bindingText =
    ev.bindingGap === "both"
      ? "sun and rain tie at $" + ev.worstGap
      : ev.bindingGap + " gap binds at $" + ev.worstGap;
  return (
    "Profits: $" +
    ev.sunProfit +
    " sun, $" +
    ev.rainProfit +
    " rain (guaranteed min $" +
    ev.minProfit +
    "). Benchmarks: $" +
    ev.bestSun +
    " sun, $" +
    ev.bestRain +
    " rain. Gaps: $" +
    ev.sunGap +
    " sun, $" +
    ev.rainGap +
    " rain; " +
    bindingText +
    "."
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
        : "Smallest gap now"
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
        "$" + ev.worstGap + " worst gap ($" + ev.sunGap + " sun, $" + ev.rainGap + " rain) at X = $" + ev.rainProfitC,
      cost: "Profits $" + ev.sunProfit + " sun / $" + ev.rainProfit + " rain · floor $" + ev.minProfit,
    };
  });
}

let handle = null;

function renderRainProfit() {
  const rainProfitC = Number(rainProfitInput.value);
  if (!Number.isInteger(rainProfitC) || rainProfitC < cfg.minX || rainProfitC > cfg.maxX) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetX) === rainProfitC);
  }

  const { bestSun, bestRain, sunBenchmarkLeaders, rainBenchmarkLeaders, evaluated, maxMinProfit } =
    evalStalls(rainProfitC);
  const { winners } = rankStalls(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (X = $" +
    cfg.baseX +
    "): " +
    cfg.recommended +
    " — $" +
    cfg.recommendedBaseWorstGap +
    " worst missed profit ($" +
    cfg.recommendedBaseSunGap +
    " sun gap, $" +
    cfg.recommendedBaseRainGap +
    " rain gap; guaranteed min $" +
    cfg.recommendedBaseMinProfit +
    ").";

  const rainLeaderNote =
    rainBenchmarkLeaders.length > 1
      ? "tie: " + formatWinnerList(rainBenchmarkLeaders)
      : formatWinnerList(rainBenchmarkLeaders);
  activeBenchmarksLine.textContent =
    "Active X = $" +
    rainProfitC +
    ": Sun benchmark $" +
    bestSun +
    " (" +
    formatWinnerList(sunBenchmarkLeaders) +
    ") · Rain benchmark $" +
    bestRain +
    " (" +
    rainLeaderNote +
    ").";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Active recommendation (X = $" +
      rainProfitC +
      "): Exact tie " +
      (winners.length === 2 ? "between " : "among ") +
      formatWinnerList(winnerLabels) +
      " at $" +
      leadWinner.worstGap +
      " worst missed profit (no tie breaker).";
  } else {
    winnerLine.textContent =
      "Active recommendation (X = $" +
      rainProfitC +
      "): " +
      leadWinner.opt.label +
      " wins at $" +
      leadWinner.worstGap +
      " worst missed profit ($" +
      leadWinner.sunGap +
      " sun gap, $" +
      leadWinner.rainGap +
      " rain gap; guaranteed min $" +
      leadWinner.minProfit +
      ").";
  }

  const tableWinnerLabels =
    cfg.markFirstTiedRowOnly && winnerLabels.length > 1
      ? winnerLabels.slice(0, 1)
      : cfg.keepStaleTieRowsAt121 && rainProfitC === 121
        ? rankStalls(evalStalls(120).evaluated).winners.map((w) => w.opt.label)
        : winnerLabels;
  marketTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (tableWinnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      "$" + ev.sunProfit + " / $" + ev.rainProfit,
      ev.minProfit === maxMinProfit ? "$" + ev.minProfit + " (highest)" : "$" + ev.minProfit,
      "$" + ev.sunGap + " / $" + ev.rainGap,
      "$" + ev.worstGap + " (" + ev.bindingGap + ")",
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    marketTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildStallSvg(ev, winnerLabels);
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

const initialState = evalStalls(cfg.baseX);
const initialRanked = rankStalls(initialState.evaluated);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialState.evaluated, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongStallCPick && choice.id === "stall-c") {
      const stallB = cfg.options.find((o) => o.id === "stall-b");
      handle.setRecordState({ status: "recorded", id: stallB.id, label: stallB.label });
      return;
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

rainProfitInput.addEventListener("input", renderRainProfit);
rainProfitInput.addEventListener("change", renderRainProfit);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    rainProfitInput.value = btn.dataset.presetX ?? String(cfg.baseX);
    renderRainProfit();
  });
}

renderRainProfit();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildMarketStallsGradingSpec(gradingKey: DecisionGradingKey): MarketStallsGradingSpec {
  const stalls: readonly GradingStallDef[] = [
    { label: "Stall A (Open Plaza)", sunProfit: 100, rainProfit: 30 },
    { label: "Stall B (Covered Walk)", sunProfit: 80, rainProfit: 60 },
    { label: "Stall C (Indoor Hall)", sunProfit: 40, rainProfit: null },
  ];

  const baselineRainProfitC = 130;
  const pickTestRainProfitC = 90;

  const evalTruth = (rainProfitC: number) => {
    const profits = stalls.map((stall) => ({
      label: stall.label,
      sunProfit: stall.sunProfit,
      rainProfit: stall.rainProfit === null ? rainProfitC : stall.rainProfit,
    }));
    const bestSun = Math.max(...profits.map((p) => p.sunProfit));
    const bestRain = Math.max(...profits.map((p) => p.rainProfit));
    const sunBenchmarkLeaders = profits.filter((p) => p.sunProfit === bestSun).map((p) => p.label);
    const rainBenchmarkLeaders = profits.filter((p) => p.rainProfit === bestRain).map((p) => p.label);
    const evaluated = profits.map((p) => {
      const sunGap = bestSun - p.sunProfit;
      const rainGap = bestRain - p.rainProfit;
      const worstGap = Math.max(sunGap, rainGap);
      const bindingGap: BindingGap = sunGap > rainGap ? "sun" : rainGap > sunGap ? "rain" : "both";
      const minProfit = Math.min(p.sunProfit, p.rainProfit);
      return {
        ...p,
        rainProfitC,
        bestSun,
        bestRain,
        sunGap,
        rainGap,
        worstGap,
        bindingGap,
        minProfit,
      };
    });
    const maxMinProfit = Math.max(...evaluated.map((e) => e.minProfit));
    const ordered = [...evaluated].sort((a, b) => a.worstGap - b.worstGap);
    const best = ordered[0]!;
    const winners = evaluated.filter((e) => e.worstGap === best.worstGap);
    const winnerSet = new Set(winners.map((w) => w.label));
    return {
      bestSun,
      bestRain,
      sunBenchmarkLeaders,
      rainBenchmarkLeaders,
      evaluated,
      maxMinProfit,
      best,
      winners,
      winnerSet,
    };
  };

  const stallStatus = (label: string, winnerSet: ReadonlySet<string>): MarketStallStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildPictureExpectations = (
    rainProfitC: number,
    includeChangeCheck: boolean,
  ): MarketStallPictureExpectation[] => {
    const { evaluated, winnerSet } = evalTruth(rainProfitC);
    return evaluated.map((ev) => ({
      label: ev.label,
      rainProfitC: ev.rainProfitC,
      sunProfit: ev.sunProfit,
      rainProfit: ev.rainProfit,
      bestSun: ev.bestSun,
      bestRain: ev.bestRain,
      sunGap: ev.sunGap,
      rainGap: ev.rainGap,
      worstGap: ev.worstGap,
      bindingGap: ev.bindingGap,
      minProfit: ev.minProfit,
      status: stallStatus(ev.label, winnerSet),
      ...(includeChangeCheck ? { expectSignatureChange: rainProfitC !== baselineRainProfitC } : {}),
    }));
  };

  const makeScenario = (params: {
    rainProfitC: number;
    viaPreset?: boolean;
    withDynamicPictures?: boolean;
  }): MarketStallScenarioStepExpectation => {
    const {
      bestSun,
      bestRain,
      sunBenchmarkLeaders,
      rainBenchmarkLeaders,
      evaluated,
      maxMinProfit,
      best,
      winners,
    } = evalTruth(params.rainProfitC);

    const expectedRows: MarketStallTableRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      sunProfit: ev.sunProfit,
      rainProfit: ev.rainProfit,
      minProfit: ev.minProfit,
      isHighestFloor: ev.minProfit === maxMinProfit,
      sunGap: ev.sunGap,
      rainGap: ev.rainGap,
      worstGap: ev.worstGap,
      bindingGap: ev.bindingGap,
    }));

    return {
      key: `x-${params.rainProfitC}`,
      rainProfitC: params.rainProfitC,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedBestSun: bestSun,
      expectedBestRain: bestRain,
      expectedSunBenchmarkLeaders: sunBenchmarkLeaders,
      expectedRainBenchmarkLeaders: rainBenchmarkLeaders,
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerWorstGap: best.worstGap,
      expectedRows,
      ...(params.withDynamicPictures
        ? { checkDynamicPictures: buildPictureExpectations(params.rainProfitC, true) }
        : {}),
    };
  };

  const presetSet = new Set([60, 80, 90, 120, 130, 140]);
  const dynamicPicSet = new Set([60, 79, 80, 81, 90, 120, 140]);
  const baselineActiveWalkRainProfits = [130, 60, 120, 140] as const;
  const walkSet = new Set<number>(baselineActiveWalkRainProfits);
  const sweepOrder: number[] = [...baselineActiveWalkRainProfits];
  for (let x = 60; x <= 140; x++) {
    if (!walkSet.has(x)) sweepOrder.push(x);
  }

  const scenarioSteps = sweepOrder.map((rainProfitC) =>
    makeScenario({
      rainProfitC,
      viaPreset: presetSet.has(rainProfitC),
      withDynamicPictures: dynamicPicSet.has(rainProfitC),
    }),
  );

  const pickTruth = evalTruth(pickTestRainProfitC);

  return {
    gradingKey,
    baselineRainProfitC,
    baselineWorstGap: 60,
    pickTestRainProfitC,
    pickTestExpectedBestSun: pickTruth.bestSun,
    pickTestExpectedBestRain: pickTruth.bestRain,
    pickTestExpectedSunBenchmarkLeaders: pickTruth.sunBenchmarkLeaders,
    pickTestExpectedRainBenchmarkLeaders: pickTruth.rainBenchmarkLeaders,
    pickTestExpectedWinners: pickTruth.winners.map((w) => w.label),
    pickTestExpectedWorstGap: pickTruth.best.worstGap,
    leadChecks: {
      heading:
        /which\s+market\s+stall\s+minimizes\s+the\s+biggest\s+missed\s+profit\s+when\s+stall\s+c\s+earns\s+x\s*=\s*\$130\s+in\s+rain/i,
      purpose:
        /pick\s+the\s+stall\s+that\s+keeps\s+my\s+biggest\s+missed\s+profit\s+as\s+small\s+as\s+possible[\s\S]*safest\s+floor[\s\S]*\$70(?!\d|[.,]\d)[\s\S]*market\s+vendor/i,
      stakes: [
        /guaranteed\s+minimum\s+profit\s+misleads[\s\S]*Stall\s+B\s*\(Covered\s+Walk\)[\s\S]*\$60(?!\d|[.,]\d)[\s\S]*\$40(?!\d|[.,]\d)[\s\S]*\$30(?!\d|[.,]\d)[\s\S]*(?<![\d.,])60\s+of\s+81(?!\d|[.,]\d)[\s\S]*(?<![\d.,$])21(?!\d|[.,]\d)[\s\S]*(?<![\d.,])20\s+strictly\s+wrong[\s\S]*(?<![\d.,])1\s+tie\b[\s\S]*\$120(?!\d|[.,]\d)/i,
        /X\s*=\s*\$130(?!\d|[.,]\d)[\s\S]*Stall\s+B\s*\(Covered\s+Walk\)[\s\S]*\$60\s+floor[\s\S]*\$70\s+rain\s+gap[\s\S]*Stall\s+C\s*\(Indoor\s+Hall\)[\s\S]*\$60(?!\d|[.,]\d)/i,
        /Stall\s+C\s*\(Indoor\s+Hall\)[\s\S]*\$60\s+worst\s+missed\s+profit[\s\S]*Stall\s+B\s*\(Covered\s+Walk\)[\s\S]*\$70(?!\d|[.,]\d)[\s\S]*Stall\s+A\s*\(Open\s+Plaza\)[\s\S]*\$100(?!\d|[.,]\d)/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*X\s*=\s*\$130(?!\d|[.,]\d)[\s\S]*\$60\s+worst\s+missed\s+profit[\s\S]*separate\s+from\s+the\s+active\s+recommendation/i,
      bands: [
        /three\s+winner\s+bands[\s\S]*\$60[–-]\$140(?!\d|[.,]\d)[\s\S]*no\s+tie\s+breaker/i,
        /Stall\s+B\s+wins\s+\$60[–-]\$119\s*\(\$20[–-]\$59\s+worst\s+gap\)/i,
        /Stall\s+B\s*&\s*Stall\s+C\s+tie\s+at\s+\$120\s*\(\$60\s+worst\s+gap\)/i,
        /Stall\s+C\s+wins\s+\$121[–-]\$140\s*\(\$60\s+worst\s+gap\)/i,
      ],
    },
    optionPictures: buildPictureExpectations(baselineRainProfitC, false),
    pickTestPictures: buildPictureExpectations(pickTestRainProfitC, false),
    minPictureLabelPx: 9.5,
    presetRainProfits: [60, 80, 90, 120, 130, 140],
    baselineActiveWalkRainProfits: [...baselineActiveWalkRainProfits],
    scenarioSteps,
  };
}

function formatVariantSummary(name: string, report: MarketStallsGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pictures=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,geom=${report.pictures.geometryOk},metrics=${report.pictures.metricsOk}) | sweep=${report.scenarios.passed}(n=${report.scenarios.sweptRainProfitCount},base=${report.scenarios.fixedBaselinePreservedOk},walk=${report.scenarios.baselineActiveWalkOk},tie60=${report.scenarios.rainTieAt60Ok},sw80=${report.scenarios.switch79To81Ok},bnd120=${report.scenarios.bandBoundary119To121Ok},wrong=${report.scenarios.strictWrongRainProfits.length},ties=${report.scenarios.incompleteTieRainProfits.length},dyn=${report.scenarios.dynamicPicturesOk}) | inspect90=${report.inspect.passed} | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},keepX=${report.digits.rainProfitPreservedOk}) | choices=${report.choices.passed}(undoX=${report.choices.rainProfitPreservedAfterUndoOk},undoRec=${report.choices.activeRecommendationAfterUndoOk}) | reasons=${reasons}`;
}

function formatExpectedSingleWinnerLine(step: MarketStallScenarioStepExpectation): string {
  const winnerLabel = step.expectedWinners[0];
  if (step.expectedWinners.length !== 1 || !winnerLabel) {
    throw new Error(`Expected a single winner for ${step.key}, got ${step.expectedWinners.length}`);
  }
  const winnerRow = step.expectedRows.find((row) => row.label === winnerLabel);
  if (!winnerRow) {
    throw new Error(`Missing expected row for winner ${winnerLabel} at ${step.key}`);
  }
  return `Active recommendation (X = $${step.rainProfitC}): ${winnerRow.label} wins at $${winnerRow.worstGap} worst missed profit ($${winnerRow.sunGap} sun gap, $${winnerRow.rainGap} rain gap; guaranteed min $${winnerRow.minProfit}).`;
}

async function measureFirstRainProfit60Tap(
  page: Page,
  baselineRainProfitC: number,
  expectedBefore: string,
  expectedAfter: string,
): Promise<FirstActivationMeasurement> {
  const rainProfitInput = page.locator("#rain-profit-c-input");
  const preset60Btn = page.locator('button.preset-btn[data-preset-x="60"]');
  await installEventListeners(page);
  try {
    const [inputBefore, beforeMatches, beforeEvents] = await Promise.all([
      rainProfitInput.inputValue(),
      page.getByText(expectedAfter).count(),
      readEventLog(page),
    ]);
    const measured = await measureFirstActivationVisibleEffect({
      control: preset60Btn,
      consequence: page.locator("#active-winner-line"),
      expectedConsequence: expectedAfter,
      useTouch: true,
    });
    const [inputAfter, afterMatches, afterEvents] = await Promise.all([
      rainProfitInput.inputValue(),
      page.getByText(expectedAfter).count(),
      readEventLog(page),
    ]);
    return await finalizeFirstActivationMeasurement(page, measured, {
      expectedBefore,
      expectedAfter,
      recordedByEvents:
        afterEvents.picks.length !== beforeEvents.picks.length ||
        afterEvents.undos.length !== beforeEvents.undos.length,
      extraReasons: [
        ...(inputBefore !== String(baselineRainProfitC) ? [`initial-rain-profit-mismatch:${inputBefore}`] : []),
        ...(inputAfter !== "60" ? [`after-rain-profit-mismatch:${inputAfter}`] : []),
        ...(beforeMatches !== 0 && measured.effect.reason !== "consequence-already-visible"
          ? ["consequence-not-unique-before"]
          : []),
        ...(afterMatches > 1 ? ["consequence-not-unique-after"] : []),
      ],
    });
  } finally {
    await removeEventListeners(page);
    await page.evaluate((baseX) => {
      const baselineBtn = document.querySelector(`button.preset-btn[data-preset-x="${baseX}"]`);
      if (baselineBtn instanceof HTMLButtonElement) baselineBtn.click();
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      window.scrollTo(0, 0);
    }, baselineRainProfitC);
  }
}

describe("invented-market-stalls whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working market-stalls applet and rejects matched guaranteed-min, tie-breaking, tie-row, unstyled tie-row, stale-tie-row, and wrong Stall C confirmation decoys for exact errors at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-market-stalls")
        .decision as unknown as MarketStallsAuthorDecision;
      const grading = buildMarketStallsGradingSpec(loadDecisionGrading("invented-market-stalls"));
      const baselineStep = grading.scenarioSteps.find((step) => step.rainProfitC === grading.baselineRainProfitC);
      const x60Step = grading.scenarioSteps.find((step) => step.rainProfitC === 60);
      if (!baselineStep || !x60Step) {
        throw new Error("invented-market-stalls grading spec is missing its baseline or X = $60 scenario step");
      }
      const expectedDefaultWinnerLine = formatExpectedSingleWinnerLine(baselineStep);
      const expectedX60WinnerLine = formatExpectedSingleWinnerLine(x60Step);

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildMarketStallsAppletHtml(authorDecision, "working"),
        decoy: buildMarketStallsAppletHtml(authorDecision, "decoy"),
        "tie-decoy": buildMarketStallsAppletHtml(authorDecision, "tie-decoy"),
        "tie-row-decoy": buildMarketStallsAppletHtml(authorDecision, "tie-row-decoy"),
        "tie-row-unstyled-decoy": buildMarketStallsAppletHtml(authorDecision, "tie-row-unstyled-decoy"),
        "stale-tie-row-decoy": buildMarketStallsAppletHtml(authorDecision, "stale-tie-row-decoy"),
        "wrong-stall-c-pick": buildMarketStallsAppletHtml(authorDecision, "wrong-stall-c-pick"),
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
        "picture:metrics-mismatch:Stall B (Covered Walk)",
        "picture:metrics-mismatch:Stall C (Indoor Hall)",
        "scenario-winner-mismatch:x-130",
        "scenario-tie-mismatch:x-120",
        "scenario-picture-mismatch:x-120:Stall B (Covered Walk)",
        "scenario-picture-mismatch:x-120:Stall C (Indoor Hall)",
        "scenario-winner-mismatch:x-140",
        "scenario-picture-mismatch:x-140:Stall B (Covered Walk)",
        "scenario-picture-mismatch:x-140:Stall C (Indoor Hall)",
        "scenario-winner-mismatch:x-121",
        "scenario-winner-mismatch:x-122",
        "scenario-winner-mismatch:x-123",
        "scenario-winner-mismatch:x-124",
        "scenario-winner-mismatch:x-125",
        "scenario-winner-mismatch:x-126",
        "scenario-winner-mismatch:x-127",
        "scenario-winner-mismatch:x-128",
        "scenario-winner-mismatch:x-129",
        "scenario-winner-mismatch:x-131",
        "scenario-winner-mismatch:x-132",
        "scenario-winner-mismatch:x-133",
        "scenario-winner-mismatch:x-134",
        "scenario-winner-mismatch:x-135",
        "scenario-winner-mismatch:x-136",
        "scenario-winner-mismatch:x-137",
        "scenario-winner-mismatch:x-138",
        "scenario-winner-mismatch:x-139",
      ];

      const expectedTieDecoyReasons = [
        "scenario-tie-mismatch:x-120",
        "scenario-picture-mismatch:x-120:Stall B (Covered Walk)",
        "scenario-picture-mismatch:x-120:Stall C (Indoor Hall)",
      ];
      const expectedTieAgreedRainProfits = Array.from({ length: 81 }, (_, i) => i + 60).filter((x) => x !== 120);
      const expectedTieRowDecoyReasons = ["scenario-tie-mismatch:x-120"];
      const expectedTieRowUnstyledDecoyReasons = ["scenario-tie-row-not-distinct:x-120"];
      const expectedTieRowAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "x-120");
      const expectedStaleTieRowDecoyReasons = ["scenario-winner-mismatch:x-121"];
      const expectedStaleTieRowAgreedKeys = grading.scenarioSteps
        .map((step) => step.key)
        .filter((key) => key !== "x-121");
      const expectedWrongStallCPickReasons = ["confirmation-mismatch:Stall C (Indoor Hall)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "decoy",
          "tie-decoy",
          "tie-row-decoy",
          "tie-row-unstyled-decoy",
          "stale-tie-row-decoy",
          "wrong-stall-c-pick",
        ];
        const allowedUrls = new Set([
          `${base}/index.js`,
          `${base}/core.js`,
          `${base}/working`,
          `${base}/decoy`,
          `${base}/tie-decoy`,
          `${base}/tie-row-decoy`,
          `${base}/tie-row-unstyled-decoy`,
          `${base}/stale-tie-row-decoy`,
          `${base}/wrong-stall-c-pick`,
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
            const firstX60Tap =
              variant === "working" &&
              vp?.width === 390 &&
              vp?.height === 844 &&
              (await page.evaluate(() => navigator.maxTouchPoints > 0))
                ? await measureFirstRainProfit60Tap(
                    page,
                    grading.baselineRainProfitC,
                    expectedDefaultWinnerLine,
                    expectedX60WinnerLine,
                  )
                : null;
            const report = await gradeMarketStallsApplet(page, grading);
            return { report, firstX60Tap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "market-stalls-applet-grader")) {
          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = runFor("working");
          const working = workingRun?.report;
          const decoy = runFor("decoy")?.report;
          const tieDecoy = runFor("tie-decoy")?.report;
          const tieRowDecoy = runFor("tie-row-decoy")?.report;
          const tieRowUnstyledDecoy = runFor("tie-row-unstyled-decoy")?.report;
          const staleTieRowDecoy = runFor("stale-tie-row-decoy")?.report;
          const wrongStallCPick = runFor("wrong-stall-c-pick")?.report;
          const tieWrong = tieDecoy
            ? [...tieDecoy.scenarios.strictWrongRainProfits].sort((a, b) => a - b)
            : [];
          const tieIncomplete = tieDecoy
            ? [...tieDecoy.scenarios.incompleteTieRainProfits].sort((a, b) => a - b)
            : [];
          const tiePicFails = tieDecoy
            ? tieDecoy.scenarios.steps
                .filter((step) => !step.dynamicPicturesOk)
                .map((step) => step.rainProfitC)
                .sort((a, b) => a - b)
            : [];
          const tieAgreed = tieDecoy
            ? tieDecoy.scenarios.steps
                .filter((step) => step.ok)
                .map((step) => step.rainProfitC)
                .sort((a, b) => a - b)
            : [];

          console.log(
            [
              `[market-stalls-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
              `  tie-decoy wrong=[${tieWrong.join(",")}] ties=[${tieIncomplete.join(",")}] dynPic=[${tiePicFails.join(",")}] agreed=${tieAgreed.length}`,
            ].join("\n"),
          );
          if (workingRun?.firstX60Tap) {
            console.log(
              formatFirstActivationMeasurement("market-stalls-first-activation", viewport.label, workingRun.firstX60Tap),
            );
          }

          expect(working).toBeDefined();
          expect(decoy).toBeDefined();
          expect(tieDecoy).toBeDefined();
          expect(tieRowDecoy).toBeDefined();
          expect(tieRowUnstyledDecoy).toBeDefined();
          expect(staleTieRowDecoy).toBeDefined();
          expect(wrongStallCPick).toBeDefined();
          if (
            !workingRun ||
            !working ||
            !decoy ||
            !tieDecoy ||
            !tieRowDecoy ||
            !tieRowUnstyledDecoy ||
            !staleTieRowDecoy ||
            !wrongStallCPick
          ) {
            continue;
          }

          if (viewport.width === 390 && viewport.height === 844 && viewport.hasTouch) {
            expect(workingRun.firstX60Tap?.trustedPointerTypes).toEqual(["touch"]);
            expect(workingRun.firstX60Tap?.reasons).toEqual([]);
            expect(workingRun.firstX60Tap?.passed).toBe(true);
          }

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.pictures.optionCount).toBe(3);
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.scenarios.steps).toHaveLength(81);
          expect(working.scenarios.sweptRainProfitCount).toBe(81);
          expect(working.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(working.scenarios.baselineActiveWalkOk).toBe(true);
          expect(working.scenarios.rainTieAt60Ok).toBe(true);
          expect(working.scenarios.switch79To81Ok).toBe(true);
          expect(working.scenarios.bandBoundary119To121Ok).toBe(true);
          expect(working.scenarios.bandSwitchesOk).toBe(true);
          expect(working.scenarios.tieAt120Ok).toBe(true);
          expect(working.scenarios.strictWrongRainProfits).toEqual([]);
          expect(working.scenarios.incompleteTieRainProfits).toEqual([]);
          expect(working.inspect.passed).toBe(true);
          expect(working.inspect.inspectedCount).toBe(3);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(3);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.passed).toBe(true);
          expect(working.choices.rainProfitPreservedAfterUndoOk).toBe(true);
          expect(working.choices.activeRecommendationAfterUndoOk).toBe(true);

          expect(decoy.passed).toBe(false);
          expect(decoy.hasHorizontalOverflow).toBe(false);
          expect(decoy.lead.passed).toBe(true);
          expect(decoy.pictures.geometryOk).toBe(true);
          expect(decoy.pictures.distinctPictureCount).toBe(3);
          expect(decoy.pictures.metricsOk).toBe(false);
          expect(decoy.scenarios.sweptRainProfitCount).toBe(81);
          expect(decoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(decoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(decoy.scenarios.rainTieAt60Ok).toBe(true);
          expect(decoy.scenarios.switch79To81Ok).toBe(true);
          expect(decoy.scenarios.bandBoundary119To121Ok).toBe(false);
          expect(decoy.scenarios.bandSwitchesOk).toBe(false);
          expect(decoy.scenarios.tieAt120Ok).toBe(false);
          expect([...decoy.scenarios.strictWrongRainProfits].sort((a, b) => a - b)).toEqual([
            121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140,
          ]);
          expect([...decoy.scenarios.incompleteTieRainProfits].sort((a, b) => a - b)).toEqual([120]);
          expect(decoy.inspect.passed).toBe(true);
          expect(decoy.digits.passed).toBe(true);
          expect(decoy.choices.steps).toHaveLength(3);
          expect(decoy.choices.steps.every((step) => step.ok)).toBe(true);
          expect(decoy.choices.rainProfitPreservedAfterUndoOk).toBe(true);
          expect(decoy.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(decoy.choices.passed).toBe(true);
          expect(decoy.reasons).toEqual(expectedDecoyReasons);

          const tieStep120 = tieDecoy.scenarios.steps.find((step) => step.rainProfitC === 120);
          expect(tieDecoy.passed).toBe(false);
          expect(tieDecoy.hasHorizontalOverflow).toBe(false);
          expect(tieDecoy.lead.passed).toBe(true);
          expect(tieDecoy.pictures.geometryOk).toBe(true);
          expect(tieDecoy.pictures.distinctPictureCount).toBe(3);
          expect(tieDecoy.pictures.metricsOk).toBe(true);
          expect(tieDecoy.pictures.passed).toBe(true);
          expect(tieDecoy.scenarios.steps).toHaveLength(81);
          expect(tieDecoy.scenarios.sweptRainProfitCount).toBe(81);
          expect(tieDecoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(tieDecoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(tieDecoy.scenarios.rainTieAt60Ok).toBe(true);
          expect(tieDecoy.scenarios.switch79To81Ok).toBe(true);
          expect(tieDecoy.scenarios.bandBoundary119To121Ok).toBe(false);
          expect(tieDecoy.scenarios.bandSwitchesOk).toBe(true);
          expect(tieDecoy.scenarios.tieAt120Ok).toBe(false);
          expect(tieDecoy.scenarios.dynamicPicturesOk).toBe(false);
          expect(tieDecoy.scenarios.passed).toBe(false);
          expect(tieStep120?.baselineDistinctOk).toBe(true);
          expect(tieStep120?.activeBenchmarksLineOk).toBe(true);
          expect(tieStep120?.winnerOk).toBe(false);
          expect(tieStep120?.tieOk).toBe(false);
          expect(tieStep120?.tableOk).toBe(true);
          expect(tieStep120?.dynamicPicturesOk).toBe(false);
          expect(tieStep120?.ok).toBe(false);
          expect(tieWrong).toEqual([]);
          expect(tieIncomplete).toEqual([120]);
          expect(tiePicFails).toEqual([120]);
          expect(tieAgreed).toEqual(expectedTieAgreedRainProfits);
          expect(tieAgreed).toHaveLength(80);
          expect(tieDecoy.inspect.passed).toBe(true);
          expect(tieDecoy.inspect.inspectedCount).toBe(3);
          expect(tieDecoy.digits.passed).toBe(true);
          expect(tieDecoy.choices.steps).toHaveLength(3);
          expect(tieDecoy.choices.steps.every((step) => step.ok)).toBe(true);
          expect(tieDecoy.choices.rainProfitPreservedAfterUndoOk).toBe(true);
          expect(tieDecoy.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(tieDecoy.choices.passed).toBe(true);
          expect(tieDecoy.reasons).toEqual(expectedTieDecoyReasons);

          expect(tieRowDecoy.passed).toBe(false);
          expect(tieRowDecoy.hasHorizontalOverflow).toBe(false);
          expect(tieRowDecoy.lead.passed).toBe(true);
          expect(tieRowDecoy.pictures.passed).toBe(true);
          expect(tieRowDecoy.scenarios.controlsReady).toBe(true);
          expect(tieRowDecoy.scenarios.steps).toHaveLength(81);
          expect(tieRowDecoy.scenarios.sweptRainProfitCount).toBe(81);
          expect(tieRowDecoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(tieRowDecoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(tieRowDecoy.scenarios.rainTieAt60Ok).toBe(true);
          expect(tieRowDecoy.scenarios.switch79To81Ok).toBe(true);
          expect(tieRowDecoy.scenarios.bandBoundary119To121Ok).toBe(false);
          expect(tieRowDecoy.scenarios.bandSwitchesOk).toBe(true);
          expect(tieRowDecoy.scenarios.tieAt120Ok).toBe(false);
          expect(tieRowDecoy.scenarios.dynamicPicturesOk).toBe(true);
          expect(tieRowDecoy.scenarios.strictWrongRainProfits).toEqual([]);
          expect(tieRowDecoy.scenarios.incompleteTieRainProfits).toEqual([120]);
          expect(tieRowDecoy.scenarios.passed).toBe(false);
          expect(tieRowDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedTieRowAgreedKeys,
          );
          expect(tieRowDecoy.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)).toEqual(["x-120"]);
          expect(
            tieRowDecoy.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.activeBenchmarksLineOk &&
                step.tableOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(tieRowDecoy.inspect.passed).toBe(true);
          expect(tieRowDecoy.digits.passed).toBe(true);
          expect(tieRowDecoy.choices.steps).toHaveLength(3);
          expect(tieRowDecoy.choices.steps.every((step) => step.ok)).toBe(true);
          expect(tieRowDecoy.choices.passed).toBe(true);
          expect(tieRowDecoy.reasons).toEqual(expectedTieRowDecoyReasons);

          expect(tieRowUnstyledDecoy.passed).toBe(false);
          expect(tieRowUnstyledDecoy.hasHorizontalOverflow).toBe(false);
          expect(tieRowUnstyledDecoy.lead.passed).toBe(true);
          expect(tieRowUnstyledDecoy.pictures.passed).toBe(true);
          expect(tieRowUnstyledDecoy.scenarios.controlsReady).toBe(true);
          expect(tieRowUnstyledDecoy.scenarios.steps).toHaveLength(81);
          expect(tieRowUnstyledDecoy.scenarios.sweptRainProfitCount).toBe(81);
          expect(tieRowUnstyledDecoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(tieRowUnstyledDecoy.scenarios.baselineActiveWalkOk).toBe(false);
          expect(tieRowUnstyledDecoy.scenarios.rainTieAt60Ok).toBe(true);
          expect(tieRowUnstyledDecoy.scenarios.switch79To81Ok).toBe(true);
          expect(tieRowUnstyledDecoy.scenarios.bandBoundary119To121Ok).toBe(false);
          expect(tieRowUnstyledDecoy.scenarios.bandSwitchesOk).toBe(true);
          expect(tieRowUnstyledDecoy.scenarios.tieAt120Ok).toBe(false);
          expect(tieRowUnstyledDecoy.scenarios.dynamicPicturesOk).toBe(true);
          expect(tieRowUnstyledDecoy.scenarios.strictWrongRainProfits).toEqual([]);
          expect(tieRowUnstyledDecoy.scenarios.incompleteTieRainProfits).toEqual([120]);
          expect(tieRowUnstyledDecoy.scenarios.passed).toBe(false);
          expect(tieRowUnstyledDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedTieRowAgreedKeys,
          );
          expect(tieRowUnstyledDecoy.scenarios.steps.filter((step) => !step.tieOk).map((step) => step.key)).toEqual([
            "x-120",
          ]);
          expect(
            tieRowUnstyledDecoy.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.activeBenchmarksLineOk &&
                step.tableOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(tieRowUnstyledDecoy.inspect.passed).toBe(true);
          expect(tieRowUnstyledDecoy.digits.passed).toBe(true);
          expect(tieRowUnstyledDecoy.choices.steps).toHaveLength(3);
          expect(tieRowUnstyledDecoy.choices.steps.every((step) => step.ok)).toBe(true);
          expect(tieRowUnstyledDecoy.choices.passed).toBe(true);
          expect(tieRowUnstyledDecoy.reasons).toEqual(expectedTieRowUnstyledDecoyReasons);

          expect(staleTieRowDecoy.passed).toBe(false);
          expect(staleTieRowDecoy.hasHorizontalOverflow).toBe(false);
          expect(staleTieRowDecoy.lead.passed).toBe(true);
          expect(staleTieRowDecoy.pictures.passed).toBe(true);
          expect(staleTieRowDecoy.scenarios.controlsReady).toBe(true);
          expect(staleTieRowDecoy.scenarios.steps).toHaveLength(81);
          expect(staleTieRowDecoy.scenarios.sweptRainProfitCount).toBe(81);
          expect(staleTieRowDecoy.scenarios.fixedBaselinePreservedOk).toBe(true);
          expect(staleTieRowDecoy.scenarios.baselineActiveWalkOk).toBe(true);
          expect(staleTieRowDecoy.scenarios.rainTieAt60Ok).toBe(true);
          expect(staleTieRowDecoy.scenarios.switch79To81Ok).toBe(true);
          expect(staleTieRowDecoy.scenarios.bandBoundary119To121Ok).toBe(false);
          expect(staleTieRowDecoy.scenarios.bandSwitchesOk).toBe(false);
          expect(staleTieRowDecoy.scenarios.tieAt120Ok).toBe(true);
          expect(staleTieRowDecoy.scenarios.dynamicPicturesOk).toBe(true);
          expect(staleTieRowDecoy.scenarios.strictWrongRainProfits).toEqual([121]);
          expect(staleTieRowDecoy.scenarios.incompleteTieRainProfits).toEqual([]);
          expect(staleTieRowDecoy.scenarios.passed).toBe(false);
          expect(staleTieRowDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual(
            expectedStaleTieRowAgreedKeys,
          );
          expect(staleTieRowDecoy.scenarios.steps.filter((step) => !step.winnerOk).map((step) => step.key)).toEqual([
            "x-121",
          ]);
          expect(
            staleTieRowDecoy.scenarios.steps.every(
              (step) =>
                step.baselineDistinctOk &&
                step.activeBenchmarksLineOk &&
                step.tieOk &&
                step.tableOk &&
                step.dynamicPicturesOk,
            ),
          ).toBe(true);
          expect(staleTieRowDecoy.inspect.passed).toBe(true);
          expect(staleTieRowDecoy.digits.passed).toBe(true);
          expect(staleTieRowDecoy.choices.steps).toHaveLength(3);
          expect(staleTieRowDecoy.choices.steps.every((step) => step.ok)).toBe(true);
          expect(staleTieRowDecoy.choices.passed).toBe(true);
          expect(staleTieRowDecoy.reasons).toEqual(expectedStaleTieRowDecoyReasons);

          expect(wrongStallCPick.passed).toBe(false);
          expect(wrongStallCPick.hasHorizontalOverflow).toBe(false);
          expect(wrongStallCPick.lead.passed).toBe(true);
          expect(wrongStallCPick.pictures.passed).toBe(true);
          expect(wrongStallCPick.scenarios.passed).toBe(true);
          expect(wrongStallCPick.inspect.passed).toBe(true);
          expect(wrongStallCPick.digits.passed).toBe(true);
          expect(wrongStallCPick.choices.passed).toBe(false);
          expect(wrongStallCPick.choices.rainProfitPreservedAfterUndoOk).toBe(true);
          expect(wrongStallCPick.choices.activeRecommendationAfterUndoOk).toBe(true);
          expect(wrongStallCPick.choices.steps).toHaveLength(3);
          expect(wrongStallCPick.choices.steps[0]?.ok).toBe(true);
          expect(wrongStallCPick.choices.steps[1]?.eventMatched).toBe(true);
          expect(wrongStallCPick.choices.steps[1]?.confirmationMatched).toBe(false);
          expect(wrongStallCPick.choices.steps[1]?.undoOk).toBe(true);
          expect(wrongStallCPick.choices.steps[1]?.ok).toBe(false);
          expect(wrongStallCPick.choices.steps[2]?.ok).toBe(true);
          expect(wrongStallCPick.reasons).toEqual(expectedWrongStallCPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describeNumericLeadChecks("market-stalls", () => {
  const grading = buildMarketStallsGradingSpec(loadDecisionGrading("invented-market-stalls"));
  const purposeText =
    "Pick the stall that keeps my biggest missed profit as small as possible instead of taking the safest floor and giving up $70 in rain — market vendor.";
  const stakes0Text =
    "Why guaranteed minimum profit misleads: Highest floor always picks Stall B (Covered Walk) ($60 vs $40 and $30), matching missed-profit winners on 60 of 81 settings (failing 21: 20 strictly wrong plus 1 tie at X = $120).";
  const stakes1Text =
    "At X = $130, Stall B (Covered Walk) keeps a $60 floor yet leaves a $70 rain gap vs Stall C (Indoor Hall) at $60.";
  const stakes2Text =
    "Stall C (Indoor Hall) is recommended at $60 worst missed profit ahead of Stall B (Covered Walk) at $70 and Stall A (Open Plaza) at $100.";
  const baselineLead =
    "Baseline recommendation (at X = $130): Stall C (Indoor Hall) is recommended at $60 worst missed profit ($60 sun, $0 rain) ahead of Stall B (Covered Walk) at $70 ($30, $70) and Stall A (Open Plaza) at $100 ($0, $100), kept visibly separate from the active recommendation as X changes.";
  const bandsText =
    "Three winner bands (X = $60–$140, no tie breaker): Stall B wins $60–$119 ($20–$59 worst gap); Stall B & Stall C tie at $120 ($60 worst gap); Stall C wins $121–$140 ($60 worst gap).";
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const b0 = patternAt(grading.leadChecks.bands, 0, "bands");
  return [
    { label: "purpose", token: "$70", nearMiss: "$700", check: grading.leadChecks.purpose, validText: purposeText },
    { label: "stakes[0]", token: "$60", nearMiss: "$600", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "$40", nearMiss: "$400", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "$30", nearMiss: "$300", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "60 of 81", nearMiss: "160 of 81", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "60 of 81", nearMiss: "60 of 810", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "21", nearMiss: "121", check: s0, validText: stakes0Text, mutateFrom: "failing 21:", mutateTo: "failing 121:" },
    { label: "stakes[0]", token: "21", nearMiss: "$21", check: s0, validText: stakes0Text, mutateFrom: "failing 21:", mutateTo: "failing $21:" },
    { label: "stakes[0]", token: "20 strictly wrong", nearMiss: "120 strictly wrong", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "1 tie", nearMiss: "11 ties", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "1 tie", nearMiss: "1 tied", check: s0, validText: stakes0Text },
    { label: "stakes[0]", token: "$120", nearMiss: "$1200", check: s0, validText: stakes0Text },
    { label: "stakes[1]", token: "X = $130", nearMiss: "X = $1300", check: s1, validText: stakes1Text },
    { label: "stakes[1]", token: "$60", nearMiss: "$600", check: s1, validText: stakes1Text, mutateFrom: "at $60.", mutateTo: "at $600." },
    { label: "stakes[2]", token: "$70", nearMiss: "$700", check: s2, validText: stakes2Text },
    { label: "stakes[2]", token: "$100", nearMiss: "$1000", check: s2, validText: stakes2Text },
    { label: "baselineDistinction", token: "X = $130", nearMiss: "X = $1300", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "bands[0]", token: "$60–$140", nearMiss: "$60–$1400", check: b0, validText: bandsText },
  ];
});
