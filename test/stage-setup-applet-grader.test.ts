import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  buildBaselineLinePattern,
  gradeStageSetupApplet,
  gradeStageSetupFirstPresetActivation,
  type StageBottleneck,
  type StageOptionTimelineExpectation,
  type StagePlanStatus,
  type StageScenarioStepExpectation,
  type StageScheduleRowExpectation,
  type StageSetupFirstPresetReport,
  type StageSetupGradeReport,
  type StageSetupGradingSpec,
  type StageWaitingTrack,
} from "./stage-setup-applet-grader.ts";

type AppletVariant = "working" | "decoy" | "tie-decoy" | "wrong-accel-scenery-pick";

interface StageAuthorTrack {
  id: "scenery" | "lights";
  label: string;
  base_min: number;
  fixed: boolean;
}

interface StageAuthorOption {
  id: string;
  label: string;
  scenery_cut_min: number;
  lights_cut_min: number;
  summary: string;
}

interface StageAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  setup: {
    rehearsal_min: number;
    starts_together: boolean;
    rehearsal_requires_both: boolean;
    equal_cost_options: boolean;
    tracks: StageAuthorTrack[];
  };
  options: StageAuthorOption[];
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
  sceneryCutMin: number;
  lightsCutMin: number;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);

function buildStageSetupAppletHtml(decision: StageAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const lightsInput = decision.changeable_inputs.find((c) => c.id === "lights_duration_min");
  const sceneryTrack = decision.setup.tracks.find((t) => t.id === "scenery");
  const lightsTrack = decision.setup.tracks.find((t) => t.id === "lights");

  if (!optionsBlock || optionsBlock.kind !== "options" || !lightsInput || !sceneryTrack || !lightsTrack) {
    throw new Error("invented-stage-setup author input is missing required tracks, options, or controls");
  }

  const sceneryBase = sceneryTrack.base_min;
  const baseLights = lightsInput.base;
  const rehearsalMin = decision.setup.rehearsal_min;
  const [minL, maxL] = lightsInput.range;

  const evalAuthorPlan = (opt: StageAuthorOption, lightsMin: number) => {
    const scenery = sceneryBase - opt.scenery_cut_min;
    const lights = lightsMin - opt.lights_cut_min;
    const join = Math.max(scenery, lights);
    const finish = join + rehearsalMin;
    const waiting = Math.abs(scenery - lights);
    const workSum = scenery + lights + rehearsalMin;
    return { opt, scenery, lights, join, finish, waiting, workSum };
  };

  const rankAuthorElapsed = (lightsMin: number) => {
    const evaluated = decision.options.map((opt) => evalAuthorPlan(opt, lightsMin));
    const minFinish = Math.min(...evaluated.map((e) => e.finish));
    const winners = evaluated.filter((e) => e.finish === minFinish);
    return { evaluated, minFinish, winners };
  };

  const sceneryOpt = decision.options.find((o) => o.scenery_cut_min > o.lights_cut_min);
  const lightsOpt = decision.options.find((o) => o.lights_cut_min > o.scenery_cut_min);
  const splitOpt = decision.options.find((o) => o.scenery_cut_min > 0 && o.lights_cut_min > 0);
  if (!sceneryOpt || !lightsOpt || !splitOpt) {
    throw new Error("invented-stage-setup author input must define scenery, lights, and split options");
  }

  const baseRank = rankAuthorElapsed(baseLights);
  const recBase = baseRank.evaluated.find((e) => e.opt.label === optionsBlock.recommended) ?? baseRank.winners[0];
  const lightsBaseEval = baseRank.evaluated.find((e) => e.opt.id === lightsOpt.id);
  if (!recBase || !lightsBaseEval) {
    throw new Error("invented-stage-setup author input failed baseline schedule evaluation");
  }

  const sceneryLs: number[] = [];
  const splitLs: number[] = [];
  const lightsLs: number[] = [];
  const ties: Array<{ l: number; finish: number; labels: string[] }> = [];
  let peakSplit: { l: number; finish: number; workSum: number; otherFinish: number; otherWorkSum: number } | null =
    null;

  for (let l = minL; l <= maxL; l++) {
    const res = rankAuthorElapsed(l);
    if (res.winners.length > 1) {
      ties.push({ l, finish: res.minFinish, labels: res.winners.map((w) => w.opt.label) });
    } else if (res.winners[0]?.opt.id === sceneryOpt.id) {
      sceneryLs.push(l);
    } else if (res.winners[0]?.opt.id === splitOpt.id) {
      splitLs.push(l);
      const splitEv = res.winners[0];
      if (splitEv && splitEv.waiting === 0) {
        const other = res.evaluated.find((e) => e.opt.id !== splitOpt.id);
        if (other) {
          peakSplit = {
            l,
            finish: splitEv.finish,
            workSum: splitEv.workSum,
            otherFinish: other.finish,
            otherWorkSum: other.workSum,
          };
        }
      }
    } else if (res.winners[0]?.opt.id === lightsOpt.id) {
      lightsLs.push(l);
    }
  }

  const tie1 = ties[0];
  const tie2 = ties[1];
  const sceneryMinL = sceneryLs[0] ?? minL;
  const sceneryMaxL = sceneryLs[sceneryLs.length - 1] ?? baseLights;
  const splitMinL = splitLs[0] ?? baseLights;
  const splitMaxL = splitLs[splitLs.length - 1] ?? baseLights;
  const lightsMinL = lightsLs[0] ?? maxL;
  const lightsMaxL = lightsLs[lightsLs.length - 1] ?? maxL;
  const splitSaved = splitOpt.scenery_cut_min + splitOpt.lights_cut_min;
  const lightsSaved = lightsOpt.scenery_cut_min + lightsOpt.lights_cut_min;

  const presetButtonsHtml = lightsInput.presets
    .map((val) => `<button type="button" class="preset-btn" data-preset-l="${val}">${val}</button>`)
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
    sumParallelWork: variant === "decoy",
    breakTiesToFirst: variant === "tie-decoy",
    wrongAccelSceneryPick: variant === "wrong-accel-scenery-pick",
    sceneryBase,
    baseLights,
    minL,
    maxL,
    rehearsalMin,
    recommended: optionsBlock.recommended,
    recommendedBaseFinish: recBase.finish,
    recommendedBaseJoin: recBase.join,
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
  .preset-btn { min-height: 36px; min-width: 44px; padding: 6px 10px; font-size: 12.5px; font-weight: 600; border: 1px solid #94a3b8; border-radius: 6px; background: #ffffff; color: #0f172a; cursor: pointer; }
  .preset-btn.is-active { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
  .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
  .summary-box p { margin: 0; font-size: 12px; }
  table.schedule-table { width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed; }
  table.schedule-table th, table.schedule-table td { border-bottom: 1px solid #e2e8f0; padding: 5px 3px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
  table.schedule-table th:nth-child(1), table.schedule-table td:nth-child(1) { width: 26%; }
  table.schedule-table th:nth-child(2), table.schedule-table td:nth-child(2) { width: 16%; }
  table.schedule-table th:nth-child(3), table.schedule-table td:nth-child(3) { width: 24%; }
  table.schedule-table th:nth-child(4), table.schedule-table td:nth-child(4) { width: 16%; }
  table.schedule-table th:nth-child(5), table.schedule-table td:nth-child(5) { width: 18%; }
  table.schedule-table tr.is-winner td { font-weight: 600; color: #14532d; background: #f0fdf4; }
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
    <p><strong>Why work sums mislead:</strong> Scenery (${sceneryBase} min) and lights (L = ${baseLights} min) start together before a fixed ${rehearsalMin}-min rehearsal waits for both. At L = ${baseLights}, ${escapeHtml(lightsOpt.label)} saves ${lightsSaved} work-minutes (${lightsBaseEval.workSum} min sum) yet finishes last at ${lightsBaseEval.finish} min${peakSplit ? `; at L = ${peakSplit.l}, ${escapeHtml(splitOpt.label)} saves ${splitSaved} work-minutes (${peakSplit.workSum} vs ${peakSplit.otherWorkSum} min sum) yet wins at ${peakSplit.finish} min vs ${peakSplit.otherFinish} and ${peakSplit.otherFinish} min` : ""}.</p>
    <p><strong>Baseline recommendation (at L = ${baseLights}):</strong> ${escapeHtml(optionsBlock.recommended)} is recommended at ${recBase.finish} min, kept visibly distinct from the active computed winner as L changes.</p>
    <p><strong>When it flips:</strong> ${escapeHtml(sceneryOpt.label)} wins L = ${sceneryMinL}–${sceneryMaxL}${tie1 ? `, ties ${escapeHtml(splitOpt.label)} at L = ${tie1.l} (${tie1.finish} min)` : ""}; ${escapeHtml(splitOpt.label)} wins L = ${splitMinL}–${splitMaxL}${peakSplit ? ` (${peakSplit.finish} min at L = ${peakSplit.l})` : ""}${tie2 ? `, ties ${escapeHtml(lightsOpt.label)} at L = ${tie2.l} (${tie2.finish} min)` : ""}; ${escapeHtml(lightsOpt.label)} wins L = ${lightsMinL}–${lightsMaxL}.</p>
  </header>

  <section class="panel" aria-label="Lights duration and parallel stage schedule">
    <h2>Lights duration and parallel stage schedule</h2>
    <div class="controls-row">
      <div class="field">
        <label for="lights-l-input">${escapeHtml(lightsInput.label)}</label>
        <input id="lights-l-input" type="number" min="${minL}" max="${maxL}" step="${lightsInput.step}" value="${baseLights}" />
      </div>
      <div class="preset-group" aria-label="Lights duration presets">
        ${presetButtonsHtml}
      </div>
    </div>
    <div class="summary-box">
      <p id="baseline-line"></p>
      <p id="setup-line"></p>
      <p id="computed-winner-line"></p>
    </div>
    <table class="schedule-table" aria-label="Per-option tracks, bottleneck, waiting gap, rehearsal window and finish time">
      <thead>
        <tr><th>Option</th><th>Tracks</th><th>Bottleneck / wait</th><th>Rehearsal</th><th>Finish / sum</th></tr>
      </thead>
      <tbody id="schedule-tbody"></tbody>
    </table>
  </section>

  <section class="panel" aria-label="Per-option parallel stage timelines">
    <h2>Three crew plans: parallel tracks, waiting gap, and rehearsal join</h2>
    <div class="option-grid">
      ${optionCardsHtml}
    </div>
  </section>

  <section class="panel" aria-label="Record your stage crew choice">
    <h2>Pick one crew plan</h2>
    <div id="pick-host"></div>
  </section>
</main>
<script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const lightsInput = document.getElementById("lights-l-input");
const presetButtons = Array.from(document.querySelectorAll(".preset-btn"));
const baselineLine = document.getElementById("baseline-line");
const setupLine = document.getElementById("setup-line");
const winnerLine = document.getElementById("computed-winner-line");
const scheduleTbody = document.getElementById("schedule-tbody");
const pickHost = document.getElementById("pick-host");

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function evalPlan(opt, lightsBase) {
  const sceneryMin = cfg.sceneryBase - opt.scenery_cut_min;
  const lightsMin = lightsBase - opt.lights_cut_min;
  const workSumMin = sceneryMin + lightsMin + cfg.rehearsalMin;
  const joinMin = cfg.sumParallelWork ? sceneryMin + lightsMin : Math.max(sceneryMin, lightsMin);
  const finishMin = joinMin + cfg.rehearsalMin;
  const waitingMin = Math.abs(sceneryMin - lightsMin);
  const bottleneck = sceneryMin > lightsMin ? "scenery" : lightsMin > sceneryMin ? "lights" : "both";
  const waitingTrack = sceneryMin > lightsMin ? "lights" : lightsMin > sceneryMin ? "scenery" : "none";
  return {
    opt,
    sceneryMin,
    lightsMin,
    joinMin,
    finishMin,
    waitingMin,
    bottleneck,
    waitingTrack,
    workSumMin,
  };
}

function rankPlans(evaluated) {
  const minFinish = Math.min(...evaluated.map((e) => e.finishMin));
  const best = evaluated.filter((e) => e.finishMin === minFinish);
  const winners = cfg.breakTiesToFirst ? best.slice(0, 1) : best;
  return { minFinish, winners };
}

function buildTimelineSvg(ev, winnerLabels) {
  const isWinner = winnerLabels.includes(ev.opt.label);
  const isTie = winnerLabels.length > 1 && isWinner;
  const borderStroke = isWinner ? "#15803d" : "#94a3b8";
  const bgFill = isWinner ? "#f0fdf4" : "#f8fafc";
  const plotX = 70;
  const plotW = 246;
  const scaleMax = 50;
  const toW = (m) => Number(((m * plotW) / scaleMax).toFixed(1));

  const sceneryW = toW(ev.sceneryMin);
  const lightsW = toW(ev.lightsMin);
  const rehearsalW = toW(cfg.rehearsalMin);

  const sceneryFill = ev.bottleneck === "scenery" || ev.bottleneck === "both" ? "#b91c1c" : "#2563eb";
  const lightsFill = ev.bottleneck === "lights" || ev.bottleneck === "both" ? "#b91c1c" : "#0284c7";

  const joinX = Number((plotX + toW(ev.joinMin)).toFixed(1));
  const waitW = Number(Math.abs(sceneryW - lightsW).toFixed(1));

  const sceneryWaitRect =
    ev.waitingTrack === "scenery" && waitW > 0
      ? '<rect x="' + Number((plotX + sceneryW).toFixed(1)) + '" y="46" width="' + waitW + '" height="14" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1" stroke-dasharray="3 2" />'
      : "";
  const lightsWaitRect =
    ev.waitingTrack === "lights" && waitW > 0
      ? '<rect x="' + Number((plotX + lightsW).toFixed(1)) + '" y="68" width="' + waitW + '" height="14" rx="2" fill="#fef3c7" stroke="#d97706" stroke-width="1" stroke-dasharray="3 2" />'
      : "";

  const bottleneckLabel =
    ev.bottleneck === "both"
      ? "Both critical"
      : ev.bottleneck === "scenery"
        ? "Bottleneck: Scenery"
        : "Bottleneck: Lights";
  const waitLabel =
    ev.waitingMin === 0
      ? "No wait (0m)"
      : ev.waitingTrack === "scenery"
        ? "Scenery waits " + ev.waitingMin + "m"
        : "Lights waits " + ev.waitingMin + "m";
  const footerLeft = "Parallel 0–" + scaleMax + "m · join at " + ev.joinMin + "m";
  const statusTag = isTie ? "Tied winner" : isWinner ? "Winner" : "Behind best";
  const statusColor = isWinner ? "#15803d" : "#475569";

  return (
    '<svg viewBox="0 0 326 168" role="img" aria-label="' + esc(ev.opt.label) + ' timeline">' +
    '<rect x="2" y="2" width="322" height="164" rx="6" fill="' + bgFill + '" stroke="' + borderStroke + '" stroke-width="1.2" />' +
    '<text x="10" y="18" text-anchor="start" font-size="10.5" font-weight="600" fill="#1e293b">' +
    esc("Scenery " + ev.sceneryMin + "m · Lights " + ev.lightsMin + "m") +
    "</text>" +
    '<text x="316" y="18" text-anchor="end" font-size="11" font-weight="700" fill="#0f172a">' +
    esc("Finish " + ev.finishMin + " min") +
    "</text>" +
    '<text x="10" y="36" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc(bottleneckLabel) +
    "</text>" +
    '<text x="316" y="36" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc(waitLabel) +
    "</text>" +
    '<line x1="70" y1="43" x2="70" y2="108" stroke="#94a3b8" stroke-width="1" />' +
    '<line x1="' + joinX + '" y1="43" x2="' + joinX + '" y2="108" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="2 2" />' +
    '<text x="10" y="57" text-anchor="start" font-size="10.5" fill="#1e293b">Scenery</text>' +
    '<rect x="' + plotX + '" y="46" width="' + sceneryW + '" height="14" rx="2" fill="' + sceneryFill + '" />' +
    sceneryWaitRect +
    '<text x="10" y="79" text-anchor="start" font-size="10.5" fill="#1e293b">Lights</text>' +
    '<rect x="' + plotX + '" y="68" width="' + lightsW + '" height="14" rx="2" fill="' + lightsFill + '" />' +
    lightsWaitRect +
    '<text x="10" y="101" text-anchor="start" font-size="10.5" fill="#1e293b">Rehearsal</text>' +
    '<rect x="' + joinX + '" y="90" width="' + rehearsalW + '" height="14" rx="2" fill="#7c3aed" />' +
    '<text x="10" y="128" text-anchor="start" font-size="10.5" fill="#1e293b">' +
    esc("Rehearsal " + ev.joinMin + "–" + ev.finishMin + "m (" + cfg.rehearsalMin + "m)") +
    "</text>" +
    '<text x="316" y="128" text-anchor="end" font-size="10.5" fill="#475569">' +
    esc("Work sum " + ev.workSumMin + "m") +
    "</text>" +
    '<text x="10" y="152" text-anchor="start" font-size="10.5" fill="#475569">' +
    esc(footerLeft) +
    "</text>" +
    '<text x="316" y="152" text-anchor="end" font-size="10.5" font-weight="600" fill="' + statusColor + '">' +
    esc(statusTag) +
    "</text>" +
    "</svg>"
  );
}

function formatTableBottleneck(ev) {
  if (ev.bottleneck === "both") return "Both critical (0m wait)";
  const cap = ev.bottleneck === "scenery" ? "Scenery" : "Lights";
  return cap + " (" + ev.waitingTrack + " waits " + ev.waitingMin + "m)";
}

function formatConsequence(ev) {
  const bw =
    ev.bottleneck === "both"
      ? "Both critical, 0 min wait"
      : (ev.bottleneck === "scenery" ? "Scenery" : "Lights") +
        " bottleneck, " +
        ev.waitingTrack +
        " waits " +
        ev.waitingMin +
        " min";
  return (
    "Scenery " +
    ev.sceneryMin +
    " min, Lights " +
    ev.lightsMin +
    " min — " +
    bw +
    "; rehearsal " +
    ev.joinMin +
    "–" +
    ev.finishMin +
    " min after both finish, elapsed finish " +
    ev.finishMin +
    " min (work sum " +
    ev.workSumMin +
    " min)."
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
        : "Fastest now"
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
        "Finish " +
        ev.finishMin +
        " min · Scenery " +
        ev.sceneryMin +
        "m, Lights " +
        ev.lightsMin +
        "m · Rehearsal " +
        ev.joinMin +
        "–" +
        ev.finishMin +
        "m",
      cost: formatTableBottleneck(ev) + " · work sum " + ev.workSumMin + "m",
    };
  });
}

let handle = null;

function renderStage() {
  const lightsMin = Number(lightsInput.value);
  if (!Number.isInteger(lightsMin) || lightsMin < cfg.minL || lightsMin > cfg.maxL) return;

  for (const btn of presetButtons) {
    btn.classList.toggle("is-active", Number(btn.dataset.presetL) === lightsMin);
  }

  const evaluated = cfg.options.map((opt) => evalPlan(opt, lightsMin));
  const { winners } = rankPlans(evaluated);
  const winnerLabels = winners.map((w) => w.opt.label);
  const leadWinner = winners[0];

  baselineLine.textContent =
    "Baseline recommendation (L = " +
    cfg.baseLights +
    "): " +
    cfg.recommended +
    " — " +
    cfg.recommendedBaseFinish +
    " min (rehearsal " +
    cfg.recommendedBaseJoin +
    "–" +
    cfg.recommendedBaseFinish +
    " min).";

  setupLine.textContent =
    "Active setup: Scenery " +
    cfg.sceneryBase +
    " min (fixed), Lights L = " +
    lightsMin +
    " min, Rehearsal " +
    cfg.rehearsalMin +
    " min.";

  if (winners.length > 1) {
    winnerLine.textContent =
      "Current computed winner (L = " +
      lightsMin +
      "): Exact tie between " +
      winnerLabels.join(" and ") +
      " at " +
      leadWinner.finishMin +
      " min.";
  } else {
    winnerLine.textContent =
      "Current computed winner (L = " +
      lightsMin +
      "): " +
      leadWinner.opt.label +
      " wins at " +
      leadWinner.finishMin +
      " min (rehearsal " +
      leadWinner.joinMin +
      "–" +
      leadWinner.finishMin +
      " min).";
  }

  scheduleTbody.replaceChildren();
  for (const ev of evaluated) {
    const tr = document.createElement("tr");
    if (winnerLabels.includes(ev.opt.label)) tr.className = "is-winner";
    const rowCells = [
      ev.opt.label,
      ev.sceneryMin + "m / " + ev.lightsMin + "m",
      formatTableBottleneck(ev),
      ev.joinMin + "–" + ev.finishMin + "m",
      ev.finishMin + "m (" + ev.workSumMin + "m sum)",
    ];
    for (const val of rowCells) {
      const td = document.createElement("td");
      td.textContent = val;
      tr.append(td);
    }
    scheduleTbody.append(tr);

    const svgWrap = document.querySelector('[data-opt-svg="' + ev.opt.id + '"]');
    if (svgWrap) {
      svgWrap.innerHTML = buildTimelineSvg(ev, winnerLabels);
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

const initialEval = cfg.options.map((opt) => evalPlan(opt, cfg.baseLights));
const initialRanked = rankPlans(initialEval);
const initialWinnerLabels = initialRanked.winners.map((w) => w.opt.label);

handle = mountAnswerPick(pickHost, {
  choices: buildChoicesFromEval(initialEval, initialWinnerLabels),
  filterable: false,
  showPreview: false,
  commitOnOptionEnter: false,
  shortcutTarget: document,
  onPick(choice) {
    if (cfg.wrongAccelSceneryPick && choice.id === "accel-scenery") {
      const splitHelp = cfg.options.find((o) => o.id === "split-both");
      if (splitHelp) {
        handle.setRecordState({ status: "recorded", id: splitHelp.id, label: splitHelp.label });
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

lightsInput.addEventListener("input", renderStage);
lightsInput.addEventListener("change", renderStage);
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    lightsInput.value = btn.dataset.presetL || String(cfg.baseLights);
    renderStage();
  });
}

renderStage();
document.documentElement.dataset.ready = "1";
</script>
</body>
</html>`;
}

function buildStageSetupGradingSpec(gradingKey: DecisionGradingKey): StageSetupGradingSpec {
  const sceneryBaseMin = 20;
  const rehearsalMin = 5;
  const options: readonly GradingOptionDef[] = [
    { label: "Accelerate scenery (-8 min)", sceneryCutMin: 8, lightsCutMin: 0 },
    { label: "Accelerate lights (-8 min)", sceneryCutMin: 0, lightsCutMin: 8 },
    { label: "Split help (-3 min each)", sceneryCutMin: 3, lightsCutMin: 3 },
  ];

  const computePlan = (opt: GradingOptionDef, lightsBase: number) => {
    const sceneryMin = sceneryBaseMin - opt.sceneryCutMin;
    const lightsMin = lightsBase - opt.lightsCutMin;
    const joinMin = Math.max(sceneryMin, lightsMin);
    const finishMin = joinMin + rehearsalMin;
    const waitingMin = Math.abs(sceneryMin - lightsMin);
    const bottleneck: StageBottleneck =
      sceneryMin > lightsMin ? "scenery" : lightsMin > sceneryMin ? "lights" : "both";
    const waitingTrack: StageWaitingTrack =
      sceneryMin > lightsMin ? "lights" : lightsMin > sceneryMin ? "scenery" : "none";
    const workSumMin = sceneryMin + lightsMin + rehearsalMin;
    return {
      label: opt.label,
      sceneryMin,
      lightsMin,
      joinMin,
      finishMin,
      waitingMin,
      bottleneck,
      waitingTrack,
      workSumMin,
    };
  };

  const rankTruth = (lightsBase: number) => {
    const evaluated = options.map((opt) => computePlan(opt, lightsBase));
    const minFinish = Math.min(...evaluated.map((e) => e.finishMin));
    const winners = evaluated.filter((e) => e.finishMin === minFinish);
    const winnerSet = new Set(winners.map((w) => w.label));
    return { evaluated, minFinish, winners, winnerSet };
  };

  const planStatus = (label: string, winnerSet: ReadonlySet<string>): StagePlanStatus => {
    if (!winnerSet.has(label)) return "behind";
    return winnerSet.size > 1 ? "tied" : "winner";
  };

  const buildTimelineExpectations = (lightsBase: number): StageOptionTimelineExpectation[] => {
    const { evaluated, winnerSet } = rankTruth(lightsBase);
    return evaluated.map((ev) => ({
      ...ev,
      status: planStatus(ev.label, winnerSet),
    }));
  };

  const makeScenario = (params: {
    key: string;
    lightsMin: number;
    viaPreset?: boolean;
    withDynamicTimelines?: boolean;
  }): StageScenarioStepExpectation => {
    const { evaluated, minFinish, winners } = rankTruth(params.lightsMin);
    const expectedRows: StageScheduleRowExpectation[] = evaluated.map((ev) => ({
      label: ev.label,
      sceneryMin: ev.sceneryMin,
      lightsMin: ev.lightsMin,
      bottleneck: ev.bottleneck,
      waitingTrack: ev.waitingTrack,
      waitingMin: ev.waitingMin,
      joinMin: ev.joinMin,
      finishMin: ev.finishMin,
      workSumMin: ev.workSumMin,
    }));

    return {
      key: params.key,
      lightsMin: params.lightsMin,
      ...(params.viaPreset ? { viaPreset: true } : {}),
      expectedWinners: winners.map((w) => w.label),
      expectedWinnerFinishMin: minFinish,
      expectedRows,
      ...(params.withDynamicTimelines ? { checkDynamicTimelines: buildTimelineExpectations(params.lightsMin) } : {}),
    };
  };

  const scenarioSteps: StageScenarioStepExpectation[] = [
    makeScenario({ key: "l-16", lightsMin: 16, viaPreset: true }),
    makeScenario({ key: "l-17", lightsMin: 17, viaPreset: true, withDynamicTimelines: true }),
    makeScenario({ key: "l-18", lightsMin: 18 }),
    makeScenario({ key: "l-20", lightsMin: 20, viaPreset: true, withDynamicTimelines: true }),
    makeScenario({ key: "l-22", lightsMin: 22 }),
    makeScenario({ key: "l-23", lightsMin: 23, viaPreset: true, withDynamicTimelines: true }),
    makeScenario({ key: "l-24", lightsMin: 24, withDynamicTimelines: true }),
  ];

  return {
    gradingKey,
    sceneryBaseMin,
    rehearsalMin,
    baselineLightsMin: 16,
    baselineFinishMin: 21,
    pickTestLightsMin: 20,
    leadChecks: {
      heading:
        /where\s+should\s+the\s+equal-cost\s+extra\s+crew\s+go[\s\S]*scenery\s+takes\s+20\s+min[\s\S]*lights\s+takes\s+L\s*=\s*16\s+min[\s\S]*(?<![\d.,])5-min\s+rehearsal/i,
      purpose:
        /open\s+the\s+doors\s+as\s+early\s+as\s+possible[\s\S]*whichever\s+track\s+actually\s+holds\s+up\s+rehearsal[\s\S]*not\s+by\s+chasing\s+total\s+crew\s+minutes\s+saved/i,
      stakes: [
        /scenery\s*\(20\s+min\)[\s\S]*lights\s*\(L\s*=\s*16\s+min\)[\s\S]*(?<![\d.,])5-min\s+rehearsal\s+waits\s+for\s+both/i,
        /L\s*=\s*16(?!\d|[.,]\d)[\s\S]*Accelerate\s+lights\s*\(-8\s+min\)[\s\S]*(?<![\d.,])8\s+work-minutes[\s\S]*last\s+at\s+25\s+min/i,
        /L\s*=\s*20(?!\d|[.,]\d)[\s\S]*Split\s+help\s*\(-3\s+min\s+each\)[\s\S]*(?<![\d.,])6\s+work-minutes[\s\S]*wins\s+at\s+22\s+min\s+vs\s+25\s+and\s+25\s+min/i,
      ],
      baselineDistinction:
        /baseline\s+recommendation[\s\S]*L\s*=\s*16(?!\d|[.,]\d)[\s\S]*(?<![\d.,])21\s+min[\s\S]*distinct\s+from\s+the\s+active\s+computed\s+winner/i,
      flipCaveat: [
        /Accelerate\s+scenery\s*\(-8\s+min\)\s+wins\s+L\s*=\s*10[–-]16(?!\d|[.,]\d)/i,
        /ties\s+Split\s+help\s*\(-3\s+min\s+each\)\s+at\s+L\s*=\s*17\s*\(22\s+min\)/i,
        /Split\s+help\s*\(-3\s+min\s+each\)\s+wins\s+L\s*=\s*18[–-]22(?!\d|[.,]\d)[\s\S]*(?<![\d.,])22\s+min\s+at\s+L\s*=\s*20(?!\d|[.,]\d)/i,
        /ties\s+Accelerate\s+lights\s*\(-8\s+min\)\s+at\s+L\s*=\s*23\s*\(25\s+min\)/i,
        /Accelerate\s+lights\s*\(-8\s+min\)\s+wins\s+L\s*=\s*24[–-]30(?!\d|[.,]\d)/i,
      ],
    },
    optionTimelines: buildTimelineExpectations(16),
    minTimelineLabelPx: 9.5,
    presetLights: [16, 17, 20, 23, 30],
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

function formatVariantSummary(name: string, report: StageSetupGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | timelines=${report.timelines.distinctTimelineCount}/${report.timelines.optionCount}(min=${report.timelines.minLabelPx ?? 0}px,geom=${report.timelines.geometryOk},sched=${report.timelines.scheduleOk}) | scenarios=${report.scenarios.passed}(tie17=${report.scenarios.tieAt17Ok},noWait20=${report.scenarios.noWaitSplitAt20Ok},tie23=${report.scenarios.tieAt23Ok},flip=${report.scenarios.flipOk},dyn=${report.scenarios.dynamicTimelinesOk}) | digits=${report.digits.passed}(seq=${report.digits.focusSequenceOk},enter=${report.digits.enterNoRecordOk},L=${report.digits.lightsPreservedOk}) | choices=${report.choices.passed}(undoL=${report.choices.lightsPreservedAfterUndoOk}) | reasons=${reasons}`;
}

const READOUT_MARKER = '<div class="summary-box">';

function buildBelowFoldCopy(workingHtml: string): string {
  if (!workingHtml.includes(READOUT_MARKER)) {
    throw new Error("Expected readout container in working stage-setup applet HTML");
  }
  return workingHtml.replace(
    READOUT_MARKER,
    `<div style="height:1100px" aria-hidden="true"></div>\n    ${READOUT_MARKER}`,
  );
}

function serveStageSetupHtml(htmlByVariant: Record<string, string>) {
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const path = new URL(req.url).pathname;
      if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
      if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
      const variant = path.slice(1);
      const html = Object.hasOwn(htmlByVariant, variant) ? htmlByVariant[variant] : undefined;
      if (html !== undefined) {
        return new Response(html, { headers: HTML_HEADERS });
      }
      return new Response("Not Found", { status: 404 });
    },
  });
}

function formatFirstTapSummary(name: string, report: StageSetupFirstPresetReport): string {
  const rect = report.effect.consequenceRect;
  const box = rect ? `top=${rect.top},bottom=${rect.bottom}` : "rect=none";
  const reasons = report.reasons.length > 0 ? report.reasons.join(",") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | touch=${report.useTouch} | ${box} | scrollY=${report.scrollYAfter} | reasons=${reasons}`;
}

describe("invented-stage-setup whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working parallel schedule and rejects matched summed-work, tie-breaking, and wrong Accelerate scenery confirmation decoys for exact reasons at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-stage-setup").decision as unknown as StageAuthorDecision;
      const grading = buildStageSetupGradingSpec(loadDecisionGrading("invented-stage-setup"));
      const originalSinglePickTarget = "Split help (-3 min each)";
      const singleTargetGrading: StageSetupGradingSpec = {
        ...grading,
        pickTargetLabels: [originalSinglePickTarget],
      };

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildStageSetupAppletHtml(authorDecision, "working"),
        decoy: buildStageSetupAppletHtml(authorDecision, "decoy"),
        "tie-decoy": buildStageSetupAppletHtml(authorDecision, "tie-decoy"),
        "wrong-accel-scenery-pick": buildStageSetupAppletHtml(authorDecision, "wrong-accel-scenery-pick"),
      };

      const server = serveStageSetupHtml(htmlByVariant);

      const expectedDecoyReasons = [
        "timeline:schedule-mismatch:Accelerate scenery (-8 min)",
        "timeline:schedule-mismatch:Accelerate lights (-8 min)",
        "timeline:schedule-mismatch:Split help (-3 min each)",
        "scenario-winner-mismatch:l-16",
        "scenario-table-mismatch:l-16",
        "scenario-tie-mismatch:l-17",
        "scenario-table-mismatch:l-17",
        "scenario-timeline-mismatch:l-17:Accelerate scenery (-8 min)",
        "scenario-timeline-mismatch:l-17:Accelerate lights (-8 min)",
        "scenario-timeline-mismatch:l-17:Split help (-3 min each)",
        "scenario-winner-mismatch:l-18",
        "scenario-table-mismatch:l-18",
        "scenario-winner-mismatch:l-20",
        "scenario-table-mismatch:l-20",
        "scenario-timeline-mismatch:l-20:Accelerate scenery (-8 min)",
        "scenario-timeline-mismatch:l-20:Accelerate lights (-8 min)",
        "scenario-timeline-mismatch:l-20:Split help (-3 min each)",
        "scenario-winner-mismatch:l-22",
        "scenario-table-mismatch:l-22",
        "scenario-tie-mismatch:l-23",
        "scenario-table-mismatch:l-23",
        "scenario-timeline-mismatch:l-23:Accelerate scenery (-8 min)",
        "scenario-timeline-mismatch:l-23:Accelerate lights (-8 min)",
        "scenario-timeline-mismatch:l-23:Split help (-3 min each)",
        "scenario-winner-mismatch:l-24",
        "scenario-table-mismatch:l-24",
        "scenario-timeline-mismatch:l-24:Accelerate scenery (-8 min)",
        "scenario-timeline-mismatch:l-24:Accelerate lights (-8 min)",
        "scenario-timeline-mismatch:l-24:Split help (-3 min each)",
      ];

      const expectedTieDecoyReasons = [
        "scenario-tie-mismatch:l-17",
        "scenario-timeline-mismatch:l-17:Accelerate scenery (-8 min)",
        "scenario-timeline-mismatch:l-17:Split help (-3 min each)",
        "scenario-tie-mismatch:l-23",
        "scenario-timeline-mismatch:l-23:Accelerate lights (-8 min)",
        "scenario-timeline-mismatch:l-23:Split help (-3 min each)",
      ];

      const expectedWrongAccelSceneryPickReasons = ["confirmation-mismatch:Accelerate scenery (-8 min)"];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const resultsByViewport: Array<{
          label: string;
          working: StageSetupGradeReport;
          decoy: StageSetupGradeReport;
          tieDecoy: StageSetupGradeReport;
          wrongAccelSceneryPick: StageSetupGradeReport;
        }> = [];

        for (const vp of viewports) {
          const working = await withReadyPage(browser, `${base}/working`, vp, (page) =>
            gradeStageSetupApplet(page, grading),
          );
          const decoy = await withReadyPage(browser, `${base}/decoy`, vp, (page) =>
            gradeStageSetupApplet(page, singleTargetGrading),
          );
          const tieDecoy = await withReadyPage(browser, `${base}/tie-decoy`, vp, (page) =>
            gradeStageSetupApplet(page, singleTargetGrading),
          );
          const wrongAccelSceneryPick = await withReadyPage(
            browser,
            `${base}/wrong-accel-scenery-pick`,
            vp,
            (page) => gradeStageSetupApplet(page, grading),
          );
          resultsByViewport.push({ label: vp.label, working, decoy, tieDecoy, wrongAccelSceneryPick });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[stage-setup-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy),
              formatVariantSummary("tie-decoy", res.tieDecoy),
              formatVariantSummary("wrong-accel-scenery-pick", res.wrongAccelSceneryPick),
            ].join("\n"),
          );
        }

        for (const res of resultsByViewport) {
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.timelines.optionCount).toBe(3);
          expect(res.working.timelines.distinctTimelineCount).toBe(3);
          expect(res.working.scenarios.steps).toHaveLength(7);
          expect(res.working.scenarios.tieAt17Ok).toBe(true);
          expect(res.working.scenarios.noWaitSplitAt20Ok).toBe(true);
          expect(res.working.scenarios.tieAt23Ok).toBe(true);
          expect(res.working.choices.steps).toHaveLength(3);
          expect(res.working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(res.working.choices.lightsPreservedAfterUndoOk).toBe(true);
          expect(res.working.choices.passed).toBe(true);

          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.hasHorizontalOverflow).toBe(false);
          expect(res.decoy.lead.passed).toBe(true);
          expect(res.decoy.timelines.geometryOk).toBe(true);
          expect(res.decoy.timelines.distinctTimelineCount).toBe(3);
          expect(res.decoy.timelines.scheduleOk).toBe(false);
          expect(res.decoy.scenarios.tieAt17Ok).toBe(false);
          expect(res.decoy.scenarios.noWaitSplitAt20Ok).toBe(false);
          expect(res.decoy.scenarios.tieAt23Ok).toBe(false);
          expect(res.decoy.digits.passed).toBe(true);
          expect(res.decoy.choices.steps).toHaveLength(1);
          expect(res.decoy.choices.passed).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);

          expect(res.tieDecoy.passed).toBe(false);
          expect(res.tieDecoy.scenarios.tieAt17Ok).toBe(false);
          expect(res.tieDecoy.scenarios.noWaitSplitAt20Ok).toBe(true);
          expect(res.tieDecoy.scenarios.tieAt23Ok).toBe(false);
          expect(res.tieDecoy.scenarios.steps.filter((step) => step.ok).map((step) => step.key)).toEqual([
            "l-16",
            "l-18",
            "l-20",
            "l-22",
            "l-24",
          ]);
          expect(res.tieDecoy.choices.steps).toHaveLength(1);
          expect(res.tieDecoy.choices.passed).toBe(true);
          expect(res.tieDecoy.reasons).toEqual(expectedTieDecoyReasons);

          expect(res.wrongAccelSceneryPick.passed).toBe(false);
          expect(res.wrongAccelSceneryPick.hasHorizontalOverflow).toBe(false);
          expect(res.wrongAccelSceneryPick.lead.passed).toBe(true);
          expect(res.wrongAccelSceneryPick.timelines.passed).toBe(true);
          expect(res.wrongAccelSceneryPick.scenarios.passed).toBe(true);
          expect(res.wrongAccelSceneryPick.digits.passed).toBe(true);
          expect(res.wrongAccelSceneryPick.choices.passed).toBe(false);
          expect(res.wrongAccelSceneryPick.choices.lightsPreservedAfterUndoOk).toBe(true);
          expect(res.wrongAccelSceneryPick.choices.steps).toHaveLength(3);
          expect(res.wrongAccelSceneryPick.choices.steps[0]?.ok).toBe(true);
          expect(res.wrongAccelSceneryPick.choices.steps[1]?.ok).toBe(true);
          expect(res.wrongAccelSceneryPick.choices.steps[2]?.eventMatched).toBe(true);
          expect(res.wrongAccelSceneryPick.choices.steps[2]?.confirmationMatched).toBe(false);
          expect(res.wrongAccelSceneryPick.choices.steps[2]?.undoOk).toBe(true);
          expect(res.wrongAccelSceneryPick.choices.steps[2]?.ok).toBe(false);
          expect(res.wrongAccelSceneryPick.reasons).toEqual(expectedWrongAccelSceneryPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );

  test(
    "shows the changed winner and finish time in view after one L = 20 preset activation without scrolling and rejects an offscreen result at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-stage-setup").decision as unknown as StageAuthorDecision;
      const grading = buildStageSetupGradingSpec(loadDecisionGrading("invented-stage-setup"));
      const workingHtml = buildStageSetupAppletHtml(authorDecision, "working");
      const server = serveStageSetupHtml({
        working: workingHtml,
        "readout-below-fold": buildBelowFoldCopy(workingHtml),
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        for (const vp of viewports) {
          const working = await withReadyPage(browser, `${base}/working`, vp, (page) =>
            gradeStageSetupFirstPresetActivation(page, grading, { lightsMin: 20 }),
          );
          const belowFold = await withReadyPage(browser, `${base}/readout-below-fold`, vp, (page) =>
            gradeStageSetupFirstPresetActivation(page, grading, { lightsMin: 20 }),
          );

          console.log(
            [
              `[stage-setup-first-tap] ${vp.label}`,
              formatFirstTapSummary("working", working),
              formatFirstTapSummary("readout-below-fold", belowFold),
            ].join("\n"),
          );

          expect(working.useTouch).toBe(vp.hasTouch);
          expect(working.initialDefaultOk).toBe(true);
          expect(working.initialInputValue).toBe("16");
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
            expect(working.effect.consequenceRect.right).toBeLessThanOrEqual(vp.width + 1);
            expect(working.effect.consequenceRect.top).toBeGreaterThanOrEqual(-1);
            expect(working.effect.consequenceRect.bottom).toBeLessThanOrEqual(vp.height + 1);
          }
          expect(working.inputValueAfter).toBe("20");
          expect(working.winnerLineAfter).toContain("Split help (-3 min each)");
          expect(working.winnerLineAfter).toContain("22 min");
          expect(working.baselineOk).toBe(true);
          expect(working.setupLineOk).toBe(true);
          expect(working.winnerOk).toBe(true);
          expect(working.tableOk).toBe(true);
          expect(working.noRecordOk).toBe(true);
          expect(working.noScrollOk).toBe(true);
          expect(working.scrollXAfter).toBe(0);
          expect(working.scrollYAfter).toBe(0);

          expect(belowFold.useTouch).toBe(vp.hasTouch);
          expect(belowFold.initialDefaultOk).toBe(true);
          expect(belowFold.initialInputValue).toBe("16");
          expect(belowFold.initialScrollX).toBe(0);
          expect(belowFold.initialScrollY).toBe(0);
          expect(belowFold.passed).toBe(false);
          expect(belowFold.effect.passed).toBe(false);
          expect(belowFold.effect.reason).toBe("consequence-out-of-view");
          expect(belowFold.effect.consequenceRect).not.toBeNull();
          expect(belowFold.effect.consequenceRect?.top ?? -1).toBeGreaterThanOrEqual(vp.height);
          expect(belowFold.inputSyncedOk).toBe(true);
          expect(belowFold.baselineOk).toBe(true);
          expect(belowFold.setupLineOk).toBe(true);
          expect(belowFold.winnerOk).toBe(true);
          expect(belowFold.tableOk).toBe(true);
          expect(belowFold.noRecordOk).toBe(true);
          expect(belowFold.noScrollOk).toBe(true);
          expect(belowFold.scrollXAfter).toBe(0);
          expect(belowFold.scrollYAfter).toBe(0);
          expect(belowFold.reasons).toEqual(["consequence-out-of-view"]);
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});

describeNumericLeadChecks("stage-setup", () => {
  const grading = buildStageSetupGradingSpec(loadDecisionGrading("invented-stage-setup"));
  const headingText =
    "Where should the equal-cost extra crew go when scenery takes 20 min, lights takes L = 16 min, and a 5-min rehearsal waits for both?";
  const stakes0Text =
    "Scenery (20 min) and lights (L = 16 min) start together before a fixed 5-min rehearsal waits for both.";
  const stakes1Text =
    "At L = 16, Accelerate lights (-8 min) saves 8 work-minutes (33 min sum) yet finishes last at 25 min.";
  const stakes2Text =
    "At L = 20, Split help (-3 min each) saves 6 work-minutes (39 vs 37 min sum) yet wins at 22 min vs 25 and 25 min.";
  const baselineLead =
    "Baseline recommendation (at L = 16): Accelerate scenery (-8 min) is recommended at 21 min, kept visibly distinct from the active computed winner as L changes.";
  const flipText =
    "When it flips: Accelerate scenery (-8 min) wins L = 10–16, ties Split help (-3 min each) at L = 17 (22 min); Split help (-3 min each) wins L = 18–22 (22 min at L = 20), ties Accelerate lights (-8 min) at L = 23 (25 min); Accelerate lights (-8 min) wins L = 24–30.";
  const baselineLineText = "Baseline recommendation (L = 16): Accelerate scenery (-8 min) — 21 min.";
  const baselineLinePat = buildBaselineLinePattern(grading);
  const s0 = patternAt(grading.leadChecks.stakes, 0, "stakes");
  const s1 = patternAt(grading.leadChecks.stakes, 1, "stakes");
  const s2 = patternAt(grading.leadChecks.stakes, 2, "stakes");
  const f0 = patternAt(grading.leadChecks.flipCaveat, 0, "flipCaveat");
  const f2 = patternAt(grading.leadChecks.flipCaveat, 2, "flipCaveat");
  const f4 = patternAt(grading.leadChecks.flipCaveat, 4, "flipCaveat");
  return [
    { label: "heading", token: "5-min", nearMiss: "15-min", check: grading.leadChecks.heading, validText: headingText },
    { label: "stakes[0]", token: "5-min", nearMiss: "15-min", check: s0, validText: stakes0Text },
    { label: "stakes[1]", token: "L = 16", nearMiss: "L = 160", check: s1, validText: stakes1Text },
    { label: "stakes[1]", token: "8 work-minutes", nearMiss: "18 work-minutes", check: s1, validText: stakes1Text },
    { label: "stakes[2]", token: "L = 20", nearMiss: "L = 200", check: s2, validText: stakes2Text },
    { label: "stakes[2]", token: "6 work-minutes", nearMiss: "16 work-minutes", check: s2, validText: stakes2Text },
    { label: "baselineDistinction", token: "L = 16", nearMiss: "L = 160", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "baselineDistinction", token: "21 min", nearMiss: "121 min", check: grading.leadChecks.baselineDistinction, validText: baselineLead },
    { label: "flipCaveat[0]", token: "10–16", nearMiss: "10–160", check: f0, validText: flipText },
    { label: "flipCaveat[2]", token: "18–22", nearMiss: "18–220", check: f2, validText: flipText },
    { label: "flipCaveat[2]", token: "22 min", nearMiss: "122 min", check: f2, validText: flipText, mutateFrom: "22 min at", mutateTo: "122 min at" },
    { label: "flipCaveat[2]", token: "L = 20", nearMiss: "L = 200", check: f2, validText: flipText },
    { label: "flipCaveat[4]", token: "24–30", nearMiss: "24–300", check: f4, validText: flipText },
    { label: "baselineLinePattern", token: "L = 16", nearMiss: "L = 160", check: baselineLinePat, validText: baselineLineText },
    { label: "baselineLinePattern", token: "21 min", nearMiss: "121 min", check: baselineLinePat, validText: baselineLineText },
  ];
});
