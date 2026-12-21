import { beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput, type DecisionGradingKey } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, patternAt } from "./lead-number-assertions.ts";
import {
  gradeRolloutApplet,
  type RolloutGradeReport,
  type RolloutGradingSpec,
} from "./rollout-applet-grader.ts";

type AppletVariant =
  | "working"
  | "decoy"
  | "wrong-verdict"
  | "wrong-replay-outcome"
  | "stale-recommendation"
  | "missing-switch-conditions"
  | "freeze-marker-overlap"
  | "pause-on-plot"
  | "missing-pause-date"
  | "wrong-pause-date"
  | "public-pause-caption";
type BadgeTone = "accent" | "good" | "warn" | "bad" | "muted";

interface AllAtOnceFaults {
  freezeMarkerThroughNoMirror?: boolean;
  pauseLabelOnPlot?: boolean;
  pauseCaptionDate?: "valid" | "missing" | "wrong";
  publicRowCaption?: boolean;
}

interface PastRolloutRow {
  name: string;
  month: string;
  failures: number;
  caught_at: string[];
  fix_days: number[];
}

interface CalendarEntry {
  at: string;
  stage: string;
}

interface EvalRolloutAuthorDecision {
  purpose: string;
  card: {
    title: string;
    text: string;
    table: { columns: string[]; rows: string[][] };
    options: Array<{ label: string }>;
    recommended: string;
    reason: string;
  };
  evidence: {
    deadline: { what: string; at_utc: string; at_pst: string };
    already_done: { attachments: number; size_tb: number; copied_to_new_store_pct: number; remaining: string };
    workspaces: { total: number; at_1pct: number; at_10pct: number; at_50pct: number };
    freeze: { from: string; to: string; rule: string };
    staged_plan: {
      stages_pct: number[];
      bake_hours_per_stage: number;
      undo: string;
      failure_rule: string;
      if_time_runs_out: string;
    };
    calendars: Record<string, CalendarEntry[]>;
    past_rollouts: {
      note: string;
      rows: PastRolloutRow[];
      summary: {
        failures_total: number;
        fix_days_median: number;
        fix_days_slowest: number;
        most_failures_in_one_rollout: number;
      };
    };
    rehearsal: { not_covered: string };
    all_at_once_undo: { rate: string; while_it_runs: string; after_jan_14: string };
    costs_usd: Record<string, string>;
  };
}

interface AppletChoice {
  id: string;
  label: string;
  badge: string;
  badgeTone: BadgeTone;
  summary: string;
  cost: string;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const formatInt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const slugify = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const HOUR_MS = 36e5;
const DAY_MS = 24 * HOUR_MS;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

function parsePstStamp(raw: string, fallbackYear: number): number {
  const m = raw.match(/\b([A-Z][a-z]{2})\s+(\d+)(?:\s+(\d{4}))?,\s*(\d+)(?::(\d+))?\s*(AM|PM)\b/);
  if (!m || !m[1] || !m[2] || !m[4] || !m[6]) throw new Error(`Bad PST stamp: ${raw}`);
  const h24 = (Number(m[4]) % 12) + (m[6] === "PM" ? 12 : 0);
  const year = m[3] ? Number(m[3]) : fallbackYear;
  return Date.UTC(year, MONTH_NAMES.indexOf(m[1] as (typeof MONTH_NAMES)[number]), Number(m[2]), h24 + 8, Number(m[5] ?? 0));
}

function formatPstStamp(ms: number): string {
  const p = new Date(ms - 8 * HOUR_MS);
  const h = p.getUTCHours();
  const min = p.getUTCMinutes();
  const h12 = h % 12 || 12;
  const ampm = h >= 12 ? "PM" : "AM";
  const time = min === 0 ? `${h12} ${ampm}` : `${h12}:${String(min).padStart(2, "0")} ${ampm}`;
  return `${WEEKDAYS[p.getUTCDay()]} ${MONTH_NAMES[p.getUTCMonth()]} ${p.getUTCDate()}, ${time}`;
}

function formatShortFreezeRange(fromMs: number, toMs: number): string {
  const f = new Date(fromMs - 8 * HOUR_MS);
  const t = new Date(toMs - 8 * HOUR_MS);
  const th = t.getUTCHours();
  const tmin = t.getUTCMinutes();
  const th12 = th % 12 || 12;
  const tampm = th >= 12 ? "PM" : "AM";
  const tTime = tmin === 0 ? `${th12} ${tampm}` : `${th12}:${String(tmin).padStart(2, "0")} ${tampm}`;
  return `Freeze ${MONTH_NAMES[f.getUTCMonth()]} ${f.getUTCDate()}–${MONTH_NAMES[t.getUTCMonth()]} ${t.getUTCDate()} ${tTime}`;
}

// Common baseline (0-failure) calendar scale across all three option pictures: Dec 17 00:00 PST (x=12) to Jan 17 00:00 PST (x=322), 10 units/day.
function buildOptionCalendarSvg(
  optionLabel: string,
  index: number,
  freezeShortRange: string,
  allAtOnceFaults: AllAtOnceFaults = {},
): string {
  const sharedChrome = `
    <text x="12" y="18" font-size="11.5" fill="#424e46">Dec 17</text>
    <text x="154" y="18" text-anchor="middle" font-size="11.5" font-weight="600" fill="#a66a1d">${escapeHtml(freezeShortRange)}</text>
    <text x="332" y="18" text-anchor="end" font-size="11.5" font-weight="600" fill="#b23f2c">Jan 14 4 PM</text>
    <rect x="62" y="26" width="133.8" height="78" fill="#fcf4e6" stroke="#a66a1d" stroke-dasharray="4 3" />
    <line x1="12" y1="104" x2="322" y2="104" stroke="#8a948e" stroke-width="1.5" />
    <line x1="298.7" y1="26" x2="298.7" y2="104" stroke="#b23f2c" stroke-width="2" stroke-dasharray="5 3" />`;

  if (index === 0) {
    return `<svg viewBox="0 0 340 168" role="img" aria-label="${escapeHtml(optionLabel)} baseline rollout calendar">${sharedChrome}
      <rect x="16.2" y="96" width="20" height="8" fill="#266b5c" />
      <rect x="36.2" y="88" width="20" height="16" fill="#266b5c" />
      <rect x="56.2" y="64" width="140" height="40" fill="#266b5c" fill-opacity="0.78" />
      <rect x="196.2" y="34" width="102.5" height="70" fill="#246b4d" fill-opacity="0.86" />
      <text x="13" y="50" font-size="11.5" font-weight="600" fill="#1d2420">1%-10%</text>
      <text x="129" y="88" text-anchor="middle" font-size="11.5" font-weight="600" fill="#ffffff">50% (14 d)</text>
      <text x="247" y="62" text-anchor="middle" font-size="11.5" font-weight="600" fill="#ffffff">100% Jan 4</text>
      <rect x="12" y="114" width="316" height="46" rx="5" fill="#fdf0ec" stroke="#b23f2c" />
      <text x="18" y="133" font-size="11.5" font-weight="600" fill="#1d2420">First bug: 482 · Undo &lt;2 min</text>
      <text x="18" y="152" font-size="11.5" fill="#b23f2c">24,100 in freeze · 3rd median misses</text>
    </svg>`;
  }

  if (index === 1) {
    return `<svg viewBox="0 0 340 168" role="img" aria-label="${escapeHtml(optionLabel)} baseline rollout calendar">${sharedChrome}
      <rect x="16.2" y="98" width="180" height="6" fill="#dfe4de" />
      <rect x="196.2" y="96" width="20" height="8" fill="#266b5c" />
      <rect x="216.2" y="88" width="20" height="16" fill="#266b5c" />
      <rect x="236.2" y="64" width="20" height="40" fill="#266b5c" fill-opacity="0.78" />
      <rect x="256.2" y="34" width="42.5" height="70" fill="#246b4d" fill-opacity="0.86" />
      <text x="129" y="68" text-anchor="middle" font-size="11.5" fill="#424e46">0% in freeze</text>
      <text x="200" y="50" font-size="11.5" font-weight="600" fill="#1d2420">1-50%</text>
      <text x="277" y="88" text-anchor="middle" font-size="11.5" font-weight="600" fill="#ffffff">100%</text>
      <rect x="12" y="114" width="316" height="46" rx="5" fill="#fdf0ec" stroke="#b23f2c" />
      <text x="18" y="133" font-size="11.5" font-weight="600" fill="#1d2420">First bug: 482 · Undo &lt;2 min</text>
      <text x="18" y="152" font-size="11.5" fill="#b23f2c">1 median fix (6 h spare) · 2nd misses</text>
    </svg>`;
  }

  const pauseOnPlotText = allAtOnceFaults.pauseLabelOnPlot
    ? '\n    <text x="247" y="60" text-anchor="middle" font-size="11.5" font-weight="600" fill="#b23f2c">30 min pause</text>'
    : "";
  const noMirrorX = allAtOnceFaults.freezeMarkerThroughNoMirror ? 196 : 247;
  return `<svg viewBox="0 0 340 168" role="img" aria-label="${escapeHtml(optionLabel)} baseline rollout calendar">${sharedChrome}
    <rect x="16.4" y="34" width="282.3" height="70" fill="#b23f2c" fill-opacity="0.16" stroke="#b23f2c" />
    <rect x="16.4" y="34" width="4" height="70" fill="#b23f2c" />
    <text x="129" y="60" text-anchor="middle" font-size="11.5" font-weight="600" fill="#b23f2c">100% Dec 17</text>
    <text x="129" y="84" text-anchor="middle" font-size="11.5" fill="#b23f2c">All 48,200</text>${pauseOnPlotText}
    <text x="${noMirrorX}" y="84" text-anchor="middle" font-size="11.5" fill="#b23f2c">No mirror</text>
    <rect x="12" y="114" width="316" height="46" rx="5" fill="#fdf0ec" stroke="#b23f2c" />
    <text x="18" y="133" font-size="11.5" font-weight="600" fill="#b23f2c">First bug: 48,200 · Undo ~40 min/day</text>
    <text x="18" y="152" font-size="11.5" fill="#b23f2c">3.2% untested · no undo after Jan 14</text>
  </svg>`;
}

function buildOptionCardHtml(
  decision: EvalRolloutAuthorDecision,
  optionLabel: string,
  index: number,
  freezeShortRange: string,
  freezeWindowLabel: string,
  allAtOnceFaults: AllAtOnceFaults = {},
): string {
  const ev = decision.evidence;
  const entries = ev.calendars[optionLabel] ?? [];
  const costNote = ev.costs_usd[optionLabel] ?? "";
  const stagesText = entries.map((e) => `${e.at}: ${e.stage}`).join("; ");

  let exposureText: string;
  let rollbackText: string;
  let downsideText: string;

  if (index === 0) {
    exposureText = `${formatInt(ev.workspaces.at_1pct)} workspaces (1%) first meet any bug real traffic shows.`;
    rollbackText = `${ev.staged_plan.undo}. Mirroring cost: ${costNote}.`;
    downsideText = `${formatInt(ev.workspaces.at_50pct)} workspaces (50%) stay on the new store for 14 days through the freeze (${freezeWindowLabel}; ${ev.freeze.rule}) If time runs out: ${ev.staged_plan.if_time_runs_out}.`;
  } else if (index === 1) {
    exposureText = `${formatInt(ev.workspaces.at_1pct)} workspaces (1%) first meet any bug real traffic shows.`;
    rollbackText = `${ev.staged_plan.undo}. Mirroring cost: ${costNote}.`;
    downsideText = `Leaves room for only 1 median fix cycle (6 h spare); a 2nd failure or 1 slowest fix misses. If time runs out: ${ev.staged_plan.if_time_runs_out}.`;
  } else {
    const pauseNote = costNote.replace(/^none;\s*/i, "");
    exposureText = `All ${formatInt(ev.workspaces.total)} workspaces (100%) meet any bug real traffic shows at once.`;
    rollbackText = `Copy-back at ${ev.all_at_once_undo.rate}; while it runs, ${ev.all_at_once_undo.while_it_runs}; after Jan 14, ${ev.all_at_once_undo.after_jan_14}.`;
    downsideText = `Rehearsal did not cover ${ev.rehearsal.not_covered}; no mirroring cost (${pauseNote}), so any bug hits every workspace before copy-back starts.`;
  }

  const calendarSvg = buildOptionCalendarSvg(optionLabel, index, freezeShortRange, allAtOnceFaults);
  let calendarHtml = calendarSvg;
  if (index === 2) {
    const pauseEntry = entries[0];
    if (!pauseEntry) throw new Error(`Missing calendar entry for "${optionLabel}"`);
    const dateMode = allAtOnceFaults.pauseCaptionDate ?? "valid";
    const pauseHeading =
      dateMode === "missing"
        ? "Upload pause:"
        : dateMode === "wrong"
          ? "Upload pause (Mon Jan 4, 10:00–10:30 AM PST):"
          : `Upload pause (${escapeHtml(`${pauseEntry.at} PST`)}):`;
    const captionInnerHtml = allAtOnceFaults.publicRowCaption
      ? escapeHtml(`${pauseEntry.at}: ${pauseEntry.stage}`)
      : `<strong>Red switch bar:</strong> marks the cutover start (bar width is a visual marker, not to scale). <strong>${pauseHeading}</strong> 30 min pause while all ${formatInt(ev.workspaces.total)} workspaces switch at once.`;
    calendarHtml = `<figure class="calendar-figure">
    ${calendarSvg}
    <figcaption class="calendar-caption">${captionInnerHtml}</figcaption>
  </figure>`;
  }

  return `<section class="option-card" role="group" aria-label="${escapeHtml(optionLabel)}">
    <h3>${escapeHtml(optionLabel)}</h3>
    ${calendarHtml}
    <p class="option-detail"><strong>Baseline stages (0 failures):</strong> ${escapeHtml(stagesText)}</p>
    <p class="option-detail"><strong>Exposure:</strong> ${escapeHtml(exposureText)}</p>
    <p class="option-detail"><strong>Rollback:</strong> ${escapeHtml(rollbackText)}</p>
    <p class="option-detail"><strong>Downside:</strong> ${escapeHtml(downsideText)}</p>
  </section>`;
}

function buildRolloutAppletHtml(decision: EvalRolloutAuthorDecision, variant: AppletVariant): string {
  const ev = decision.evidence;
  const options = decision.card.options;
  if (options.length !== 3) throw new Error("eval-rollout author data must contain 3 options");

  const startNowAt = ev.calendars["Staged, start now"]?.find((e) => e.stage === "1%")?.at;
  const afterFreezeAt = ev.calendars["Staged, after the freeze"]?.find((e) => e.stage === "1%")?.at;
  const allAtOnceAt = ev.calendars["All at once"]?.[0]?.at;
  if (!startNowAt || !afterFreezeAt || !allAtOnceAt) {
    throw new Error("eval-rollout author data missing required calendar starts");
  }

  const deadlineMs = Date.parse(ev.deadline.at_utc);
  const freezeFromMs = parsePstStamp(ev.freeze.from, 0);
  const freezeToMs = parsePstStamp(ev.freeze.to, 0);
  const freezeFromYear = new Date(freezeFromMs - 8 * HOUR_MS).getUTCFullYear();
  const startNowStartMs = parsePstStamp(startNowAt, freezeFromYear);
  const endPst = new Date(freezeToMs - 8 * HOUR_MS);
  let resumeMs = Date.UTC(
    endPst.getUTCFullYear(),
    endPst.getUTCMonth(),
    endPst.getUTCDate(),
    new Date(startNowStartMs - 8 * HOUR_MS).getUTCHours() + 8,
    0,
  );
  if (resumeMs < freezeToMs) resumeMs += DAY_MS;
  let startNowBaseMs = startNowStartMs;
  const transitions = ev.staged_plan.stages_pct.length - 1;
  for (let i = 0; i < transitions; i++) {
    startNowBaseMs += ev.staged_plan.bake_hours_per_stage * HOUR_MS;
    if (startNowBaseMs >= freezeFromMs && startNowBaseMs < resumeMs) startNowBaseMs = resumeMs;
  }
  const bakeDays = ev.staged_plan.bake_hours_per_stage / 24;
  const medianCycleMs = (ev.past_rollouts.summary.fix_days_median + bakeDays) * DAY_MS;
  const slowestCycleMs = (ev.past_rollouts.summary.fix_days_slowest + bakeDays) * DAY_MS;
  const twoMedianFinishMs = startNowBaseMs + ev.past_rollouts.summary.most_failures_in_one_rollout * medianCycleMs;
  const twoMedianFinishLabel = `${formatPstStamp(twoMedianFinishMs)} PST`;
  let medianMissCount = 1;
  while (startNowBaseMs + medianMissCount * medianCycleMs <= deadlineMs) medianMissCount += 1;
  let slowestMissCount = 1;
  while (startNowBaseMs + slowestMissCount * slowestCycleMs <= deadlineMs) slowestMissCount += 1;
  const allAtOnceFinishMs = parsePstStamp(allAtOnceAt.replace(/\d+:\d+[–-]/, ""), freezeFromYear);
  const allAtOnceFinishLabel = `${formatPstStamp(allAtOnceFinishMs)} PST`;
  const freezeShortRange = formatShortFreezeRange(freezeFromMs, freezeToMs);
  const freezeWindowLabel = `${ev.freeze.from.replace(/\s+\d{4},/, ",")} – ${ev.freeze.to.replace(/\s+\d{4},/, ",")}`;
  const resumeTimeLabel = `${formatPstStamp(resumeMs)} PST`;

  const choices: AppletChoice[] = options.map((opt, idx) => {
    const row = decision.card.table.rows[idx];
    if (!row) throw new Error(`Missing card row for "${opt.label}"`);
    let badge = "6 h spare at 1 fix";
    let badgeTone: BadgeTone = "warn";
    if (opt.label === decision.card.recommended) {
      badge = "Recommended";
      badgeTone = "good";
    } else if (idx === 2) {
      badge = "All 48,200 exposed";
      badgeTone = "bad";
    }
    const fitText = row[2] === "not needed" ? "no staged fix cycles" : `fits ${row[2] ?? ""}`;
    return {
      id: slugify(opt.label),
      label: opt.label,
      badge,
      badgeTone,
      summary: `100% ${row[1] ?? ""}; ${fitText}`,
      cost: `First reach ${row[3] ?? ""}; undo: ${row[4] ?? ""}`,
    };
  });

  const omitSwitchConditions = variant === "missing-switch-conditions";
  const allAtOnceFaults: AllAtOnceFaults = {
    freezeMarkerThroughNoMirror: variant === "freeze-marker-overlap",
    pauseLabelOnPlot: variant === "pause-on-plot",
    pauseCaptionDate:
      variant === "missing-pause-date"
        ? "missing"
        : variant === "wrong-pause-date"
          ? "wrong"
          : "valid",
    publicRowCaption: variant === "public-pause-caption",
  };
  const optionCardsHtml = options
    .map((opt, idx) =>
      buildOptionCardHtml(decision, opt.label, idx, freezeShortRange, freezeWindowLabel, allAtOnceFaults),
    )
    .join("\n");
  const deadlinePstLabel = `${ev.deadline.at_pst.replace(/\s+\d{4},/, ",")} PST`;
  const switchNoteHtml = omitSwitchConditions
    ? ""
    : `\n      <p class="switch-note"><strong>When to switch:</strong> Switch to <strong>All at once</strong> if the cutoff moves before ${escapeHtml(twoMedianFinishLabel)} or you expect ${medianMissCount}+ median failures (${slowestMissCount}+ slowest), where both staged plans miss and force an unverified cutover of remaining workspaces before the deadline. Switch to <strong>Staged, after the freeze</strong> if holiday rollbacks were barred or nobody could cover on-call pages over the freeze (${escapeHtml(freezeWindowLabel)}).</p>`;

  const cfgJson = JSON.stringify({
    choices,
    optionLabels: options.map((o) => o.label),
    deadlineUtc: ev.deadline.at_utc,
    freezeFrom: ev.freeze.from,
    freezeTo: ev.freeze.to,
    startNowAt,
    afterFreezeAt,
    allAtOnceAt,
    transitions,
    bakeHours: ev.staged_plan.bake_hours_per_stage,
    medianFixDays: ev.past_rollouts.summary.fix_days_median,
    slowestFixDays: ev.past_rollouts.summary.fix_days_slowest,
    pastRollouts: ev.past_rollouts.rows,
    baselineReason: decision.card.reason,
    twoMedianFinishLabel,
    medianMissCount,
    slowestMissCount,
    decoy: variant === "decoy",
    wrongVerdict: variant === "wrong-verdict",
    wrongReplayOutcome: variant === "wrong-replay-outcome",
    staleRecommendation: variant === "stale-recommendation",
    omitSwitchConditions,
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; padding: 12px; font-family: sans-serif; color: #1d2420; background: #ffffff; }
  main { max-width: 760px; margin: 0 auto; display: grid; gap: 16px; min-width: 0; }
  header, section, .panel, .option-card, main > *, .panel > *, .option-card > * { min-width: 0; max-width: 100%; }
  .lead { border: 1px solid #dfe4de; border-radius: 12px; padding: 14px; background: #f8faf8; display: grid; gap: 8px; }
  .rec-box { border: 1px solid #246b4d; border-radius: 10px; padding: 10px 12px; background: #e9f5ee; display: grid; gap: 4px; }
  .switch-note { font-size: 12.5px; color: #1d2420; }
  .quote { margin: 0; padding-left: 10px; border-left: 3px solid #266b5c; font-style: italic; color: #424e46; }
  h1 { font-size: 18px; line-height: 1.3; margin: 0; }
  h2, h3 { font-size: 15px; line-height: 1.3; margin: 0; }
  p { margin: 0; font-size: 13.5px; line-height: 1.4; }
  .panel, .option-card { border: 1px solid #dfe4de; border-radius: 10px; padding: 12px; display: grid; gap: 10px; }
  .option-card svg { display: block; width: 100%; max-width: min(100%, 540px); height: auto; border: 1px solid #eef2ee; border-radius: 8px; background: #fbfcfb; }
  .calendar-figure { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; min-width: 0; max-width: 100%; }
  .calendar-caption { min-width: 0; font-size: 12.5px; line-height: 1.4; color: #1d2420; max-width: min(100%, 540px); padding: 6px 10px; border-left: 3px solid #b23f2c; border-radius: 6px; background: #fdf0ec; }
  .option-detail { font-size: 12.5px; color: #424e46; }
  #pick-host .cc-ap-bar-slot { position: static; }
  #pick-host .cc-ap-opt .cc-ap-kbd[data-ap-focus-hint] { display: inline-grid; flex: 0 0 auto; }
  #pick-host .cc-ap-opt-left { flex-wrap: nowrap; max-width: 100%; }
  #pick-host .cc-ap-opt-label { min-width: 0; }
  .controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; }
  .control-field { display: grid; gap: 4px; }
  .readout { display: grid; gap: 4px; padding: 10px; border-radius: 8px; background: #f8faf8; border: 1px solid #dfe4de; }
  .scenario-rec.is-staged { border-color: #246b4d; background: #e9f5ee; }
  .scenario-rec.is-switch { border-color: #b23f2c; background: #fdf0ec; }
  .table-wrap { min-width: 0; width: 100%; max-width: 100%; overflow-x: auto; }
  table { width: 100%; border-collapse: separate; border-spacing: 0; border-top: 1px solid #dfe4de; border-left: 1px solid #dfe4de; font-size: 12px; }
  th, td { border-right: 1px solid #dfe4de; border-bottom: 1px solid #dfe4de; padding: 5px 6px; text-align: left; }
  input, select, button { min-height: 44px; padding: 8px 12px; font: inherit; max-width: 100%; border: 1px solid #8a948e; border-radius: 8px; background: #ffffff; }
  input[type="number"] { width: 120px; }
  button { cursor: pointer; }
  @media (max-width: 480px) {
    body { padding: 8px; }
    .panel, .option-card { padding: 10px 8px; gap: 8px; }
    th, td { padding: 4px 3px; }
    th { font-weight: 600; }
  }
</style></head><body><main>
  <header class="lead" aria-label="Decision and recommendation">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="quote">${escapeHtml(decision.purpose)}</blockquote>
    <p>Cask Storage stops serving our account ${escapeHtml(deadlinePstLabel)} (${escapeHtml(ev.deadline.at_utc)}); every attachment is already copied (${ev.already_done.copied_to_new_store_pct}% of ${formatInt(ev.already_done.attachments)} files, ${ev.already_done.size_tb} TB), so only the switch is left.</p>
    <div class="rec-box">
      <p><strong>Recommended (baseline):</strong> ${escapeHtml(decision.card.recommended)}</p>
      <p>${escapeHtml(decision.card.reason)}</p>${switchNoteHtml}
    </div>
  </header>

  <section aria-label="Baseline rollout calendar" style="display:grid;gap:12px;">
    <h2>Baseline rollout calendar (0 failures, Dec 17 – Jan 14, 4:00 PM PST)</h2>
    <p class="option-detail">Baseline 0-failure stages on one scale. Holiday freeze runs ${escapeHtml(freezeWindowLabel)}; rollout steps resume ${escapeHtml(resumeTimeLabel)} (rollbacks remain allowed). Use the failure schedule below to test delays.</p>
    ${optionCardsHtml}
  </section>

  <section class="panel" aria-label="Failure and fix speed schedule">
    <h2>Interactive failure and fix-speed schedule</h2>
    <div class="controls">
      <div class="control-field">
        <label for="expected-failures">Expected stage failures</label>
        <input id="expected-failures" type="number" min="0" max="3" step="1" value="0" />
      </div>
      <div class="control-field">
        <label for="fix-speed">Fix speed</label>
        <select id="fix-speed">
          <option value="median">Median fix (${ev.past_rollouts.summary.fix_days_median} days)</option>
          <option value="slowest">Slowest seen (${ev.past_rollouts.summary.fix_days_slowest} days)</option>
        </select>
      </div>
    </div>
    <p class="option-detail">Stage failures and fix speed apply only to the two staged options; All at once finishes ${escapeHtml(allAtOnceFinishLabel)} regardless. ${escapeHtml(ev.staged_plan.failure_rule)}.</p>
    <div class="table-wrap">
      <table aria-label="Schedule outcomes against deadline">
        <thead><tr><th>Option</th><th>100% at (PST)</th><th>Against Jan 14, 4 PM PST</th><th>Deadline verdict</th></tr></thead>
        <tbody id="schedule-rows"></tbody>
      </table>
    </div>
    <div class="readout scenario-rec is-staged" id="scenario-recommendation" aria-live="polite"></div>
  </section>

  <section class="panel" aria-label="Replay nine past rollouts">
    <h2>Replay nine past rollouts</h2>
    <div>
      <button type="button" id="replay-histories">Replay 9 past rollouts</button>
    </div>
    <div class="readout" id="replay-summary">
      <p>Past rollouts (${ev.past_rollouts.rows.length} rollouts, ${ev.past_rollouts.summary.failures_total} failures total): click Replay to run their own failures and fix days against both staged plans.</p>
    </div>
    <div class="table-wrap">
      <table aria-label="Past rollout replay outcomes">
        <thead><tr><th>Past rollout</th><th>Failures</th><th>Staged, start now</th><th>Staged, after the freeze</th></tr></thead>
        <tbody id="replay-rows"></tbody>
      </table>
    </div>
  </section>

  <section class="panel" aria-label="Record your decision">
    <h2>Choose a rollout plan</h2>
    <div id="pick-host"></div>
  </section>
</main><script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const pickHost = document.getElementById("pick-host");
const handle = mountAnswerPick(pickHost, {
  choices: cfg.choices,
  filterable: false,
  showPreview: false,
  onPick(choice) {
    const shown = cfg.decoy
      ? (cfg.choices[0].id === choice.id ? cfg.choices[1] : cfg.choices[0])
      : choice;
    handle.setRecordState({ status: "recorded", id: shown.id, label: shown.label });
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

const HOUR = 36e5;
const DAY = 24 * HOUR;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parsePst(raw, fallbackYear) {
  const m = raw.match(/\\b([A-Z][a-z]{2})\\s+(\\d+)(?:\\s+(\\d{4}))?,\\s*(\\d+)(?::(\\d+))?\\s*(AM|PM)\\b/);
  if (!m) throw new Error("Bad PST stamp: " + raw);
  const h24 = (Number(m[4]) % 12) + (m[6] === "PM" ? 12 : 0);
  return Date.UTC(m[3] ? Number(m[3]) : fallbackYear, MONTHS.indexOf(m[1]), Number(m[2]), h24 + 8, Number(m[5] || 0));
}

function formatPst(ms) {
  const p = new Date(ms - 8 * HOUR);
  const h = p.getUTCHours();
  const min = p.getUTCMinutes();
  const h12 = h % 12 || 12;
  const ampm = h >= 12 ? "PM" : "AM";
  const time = min === 0 ? h12 + " " + ampm : h12 + ":" + String(min).padStart(2, "0") + " " + ampm;
  return DAYS[p.getUTCDay()] + " " + MONTHS[p.getUTCMonth()] + " " + p.getUTCDate() + ", " + time;
}

function formatMargin(diffMs) {
  const absMin = Math.round(Math.abs(diffMs) / 60000);
  const d = Math.floor(absMin / 1440);
  const h = Math.floor((absMin % 1440) / 60);
  const m = absMin % 60;
  const parts = [];
  if (d > 0) parts.push(d + " d");
  if (h > 0) parts.push(h + " h");
  if (m > 0) parts.push(m + " m");
  return (parts.length ? parts.join(" ") : "0 m") + (diffMs >= 0 ? " spare" : " late");
}

const deadlineMs = Date.parse(cfg.deadlineUtc);
const freezeFrom = parsePst(cfg.freezeFrom, 0);
const freezeTo = parsePst(cfg.freezeTo, 0);
const freezeFromYear = new Date(freezeFrom - 8 * HOUR).getUTCFullYear();
const freezeToYear = new Date(freezeTo - 8 * HOUR).getUTCFullYear();

const startNowStartMs = parsePst(cfg.startNowAt, freezeFromYear);
const afterFreezeStartMs = parsePst(cfg.afterFreezeAt, freezeToYear);
const allAtOnceFinishMs = parsePst(cfg.allAtOnceAt.replace(/\\d+:\\d+[–-]/, ""), freezeFromYear);

const endPst = new Date(freezeTo - 8 * HOUR);
let resumeMs = Date.UTC(
  endPst.getUTCFullYear(),
  endPst.getUTCMonth(),
  endPst.getUTCDate(),
  new Date(startNowStartMs - 8 * HOUR).getUTCHours() + 8,
  0,
);
if (resumeMs < freezeTo) resumeMs += DAY;

function computeBaseFinish(startMs) {
  let cur = startMs;
  for (let i = 0; i < cfg.transitions; i++) {
    cur += cfg.bakeHours * HOUR;
    if (cur >= freezeFrom && cur < resumeMs) cur = resumeMs;
  }
  return cur;
}

const startNowBaseMs = computeBaseFinish(startNowStartMs);
const afterFreezeBaseMs = computeBaseFinish(afterFreezeStartMs);
const bakeDays = cfg.bakeHours / 24;

const failuresInput = document.getElementById("expected-failures");
const speedSelect = document.getElementById("fix-speed");
const scheduleRowsEl = document.getElementById("schedule-rows");
const scenarioRecEl = document.getElementById("scenario-recommendation");

function buildScenarioChoices(afOnTime, shownWinner) {
  return cfg.choices.map((base, idx) => {
    if (idx === 0) {
      return shownWinner === cfg.optionLabels[0]
        ? { ...base, badge: "Recommended", badgeTone: "good" }
        : { ...base, badge: "Misses in scenario", badgeTone: "bad" };
    }
    if (idx === 1) {
      return afOnTime
        ? { ...base, badge: "6 h spare at 1 fix", badgeTone: "warn" }
        : { ...base, badge: "Misses in scenario", badgeTone: "bad" };
    }
    return shownWinner === cfg.optionLabels[2]
      ? { ...base, badge: "Recommended here", badgeTone: "accent" }
      : { ...base, badge: "All 48,200 exposed", badgeTone: "bad" };
  });
}

function renderSchedule(failures, speed, syncChoices) {
  const fixDays = speed === "slowest" ? cfg.slowestFixDays : cfg.medianFixDays;
  const delayMs = failures * (fixDays + bakeDays) * DAY;
  const snFinish = startNowBaseMs + delayMs;
  const afFinish = afterFreezeBaseMs + delayMs;
  const specs = [
    { label: cfg.optionLabels[0], finishMs: snFinish },
    { label: cfg.optionLabels[1], finishMs: afFinish },
    { label: cfg.optionLabels[2], finishMs: allAtOnceFinishMs },
  ];
  const trs = specs.map((spec, idx) => {
    const diffMs = deadlineMs - spec.finishMs;
    const onTime = diffMs >= 0;
    const shownOnTime =
      cfg.wrongVerdict && idx === 0 && failures === 3 && speed === "median" ? true : onTime;
    const tr = document.createElement("tr");
    for (const text of [
      spec.label,
      formatPst(spec.finishMs),
      formatMargin(diffMs),
      shownOnTime ? "On time" : "Misses deadline",
    ]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  scheduleRowsEl.replaceChildren(...trs);

  const snDiff = deadlineMs - snFinish;
  const afDiff = deadlineMs - afFinish;
  const allDiff = deadlineMs - allAtOnceFinishMs;
  const snOnTime = snDiff >= 0;
  const afOnTime = afDiff >= 0;
  const trueWinner = snOnTime ? cfg.optionLabels[0] : cfg.optionLabels[2];
  const shownWinner = cfg.staleRecommendation ? cfg.optionLabels[0] : trueWinner;

  scenarioRecEl.className =
    "readout scenario-rec " + (shownWinner === cfg.optionLabels[2] ? "is-switch" : "is-staged");
  const headP = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = "Current scenario recommendation:";
  headP.append(strong, " " + shownWinner);

  const whyP = document.createElement("p");
  if (shownWinner === cfg.optionLabels[2]) {
    whyP.textContent =
      "Both staged options miss Jan 14, 4 PM PST (" +
      cfg.optionLabels[0] +
      " is " +
      formatMargin(snDiff) +
      "; " +
      cfg.optionLabels[1] +
      " is " +
      formatMargin(afDiff) +
      "), risking a forced cutover of remaining workspaces at once before the deadline with the bug possibly still open. Switch to " +
      cfg.optionLabels[2] +
      " (" +
      formatMargin(allDiff) +
      ") despite exposing all 48,200 workspaces and slower copy-back undo (~40 min/day).";
  } else if (!snOnTime || cfg.omitSwitchConditions) {
    whyP.textContent = cfg.baselineReason;
  } else if (!afOnTime) {
    whyP.textContent =
      "Only " +
      cfg.optionLabels[0] +
      " beats Jan 14, 4 PM PST (" +
      formatMargin(snDiff) +
      ") while keeping 1% first exposure (482 workspaces) and under-2-min rollback. " +
      cfg.optionLabels[1] +
      " misses (" +
      formatMargin(afDiff) +
      "), risking a forced cutover with an open bug; switch to " +
      cfg.optionLabels[2] +
      " at " +
      cfg.medianMissCount +
      " median or " +
      cfg.slowestMissCount +
      " slowest failures (or a cutoff before " +
      cfg.twoMedianFinishLabel +
      ").";
  } else if (failures === 0) {
    whyP.textContent =
      cfg.optionLabels[0] +
      " finishes " +
      formatPst(snFinish) +
      " (" +
      formatMargin(snDiff) +
      ") with 1% first exposure (482 workspaces) and under-2-min rollback. Switch to " +
      cfg.optionLabels[2] +
      " if the cutoff moves before " +
      cfg.twoMedianFinishLabel +
      " or at " +
      cfg.medianMissCount +
      "+ median / " +
      cfg.slowestMissCount +
      "+ slowest failures; pick " +
      cfg.optionLabels[1] +
      " only if holiday rollbacks or on-call coverage are unavailable.";
  } else {
    whyP.textContent =
      cfg.optionLabels[0] +
      " keeps " +
      formatMargin(snDiff) +
      " against only " +
      formatMargin(afDiff) +
      " for " +
      cfg.optionLabels[1] +
      ", preserving under-2-min rollback. One more median failure or a slowest fix pushes after-freeze past Jan 14 (forcing a cutover with an open bug); switch to " +
      cfg.optionLabels[2] +
      " at " +
      cfg.medianMissCount +
      " median or " +
      cfg.slowestMissCount +
      " slowest failures.";
  }
  scenarioRecEl.replaceChildren(headP, whyP);

  if (syncChoices) {
    handle.setChoices(buildScenarioChoices(afOnTime, shownWinner));
  }
}

renderSchedule(0, "median", false);
if (!cfg.decoy) {
  const onScheduleChange = () => {
    const n = Number(failuresInput.value);
    if (!Number.isInteger(n) || n < 0 || n > 3) return;
    renderSchedule(n, speedSelect.value === "slowest" ? "slowest" : "median", true);
  };
  failuresInput.addEventListener("input", onScheduleChange);
  failuresInput.addEventListener("change", onScheduleChange);
  speedSelect.addEventListener("change", onScheduleChange);
}

const replayBtn = document.getElementById("replay-histories");
const replaySummaryEl = document.getElementById("replay-summary");
const replayRowsEl = document.getElementById("replay-rows");

function formatReplayCell(finishMs) {
  const diffMs = deadlineMs - finishMs;
  return formatPst(finishMs) + " (" + formatMargin(diffMs) + ") — " + (diffMs >= 0 ? "On time" : "Misses");
}

function renderReplay() {
  const computed = cfg.pastRollouts.map((row) => {
    const delayDays = row.fix_days.reduce((sum, d) => sum + d + bakeDays, 0);
    const snFinish = startNowBaseMs + delayDays * DAY;
    const afFinish = afterFreezeBaseMs + delayDays * DAY;
    return {
      name: row.name,
      failures: row.failures,
      fixDaysText: row.fix_days.length ? row.failures + " (" + row.fix_days.join("d, ") + "d)" : "0",
      snFinish,
      afFinish,
      snText: formatReplayCell(snFinish),
      afText: formatReplayCell(afFinish),
    };
  });

  if (cfg.wrongReplayOutcome) {
    const expRow = computed.find((r) => r.name === "Export to PDF");
    const offRow = computed.find((r) => r.name === "Offline drafts");
    if (expRow && offRow) {
      const tmpText = expRow.afText;
      expRow.afText = offRow.afText;
      offRow.afText = tmpText;
    }
  }

  const snOnTime = computed.filter((r) => r.snFinish <= deadlineMs).length;
  const afOnTime = computed.filter((r) => r.afFinish <= deadlineMs).length;
  const latestSn = computed.reduce((best, r) => (r.snFinish > best.snFinish ? r : best), computed[0]);
  const afTight = computed.filter((r) => r.afFinish <= deadlineMs && deadlineMs - r.afFinish <= 6 * HOUR).length;

  const p1 = document.createElement("p");
  p1.textContent =
    cfg.optionLabels[0] +
    ": " +
    snOnTime +
    " of " +
    computed.length +
    " on time (latest: " +
    latestSn.name +
    ", " +
    formatPst(latestSn.snFinish) +
    ", " +
    formatMargin(deadlineMs - latestSn.snFinish) +
    ").";
  const p2 = document.createElement("p");
  p2.textContent =
    cfg.optionLabels[1] +
    ": " +
    afOnTime +
    " of " +
    computed.length +
    " on time (" +
    afTight +
    " with 6 h spare).";
  replaySummaryEl.replaceChildren(p1, p2);

  const trs = computed.map((r) => {
    const tr = document.createElement("tr");
    for (const text of [r.name, r.fixDaysText, r.snText, r.afText]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  replayRowsEl.replaceChildren(...trs);
}

replayBtn.addEventListener("click", () => {
  if (!cfg.decoy) renderReplay();
});

document.documentElement.dataset.ready = "1";
</script></body></html>`;
}

function buildHeldOutRolloutGrading(gradingKey: DecisionGradingKey): RolloutGradingSpec {
  const [optStartNow, optAfterFreeze, optAllAtOnce] = gradingKey.truth.options.map((o) => o.label);
  if (!optStartNow || !optAfterFreeze || !optAllAtOnce) {
    throw new Error("eval-rollout grading key must contain 3 options");
  }

  const allAtOnceRow = {
    option: optAllAtOnce,
    date: "Thu Dec 17, 10:30 AM",
    margin: "28 d 5 h 30 m spare",
    verdict: "on-time" as const,
  };

  return {
    gradingKey,
    leadChecks: {
      continuity: /every attachment\b[\s\S]*\bkeeps?\s+opening/i,
      copyComplete: /(?:already\s+copied|copy\s+(?:is\s+)?(?:already\s+)?done|(?<![\d.,])99\.97%)/i,
      cutoffPst: /(?:Thu\s+)?Jan\s+14(?:,?\s+2027)?,?\s+4(?::00)?\s*PM\s*PST/i,
      switchConditions: [
        {
          alternative: optAllAtOnce,
          conditionPatterns: [
            /(?:before|earlier\s+than)\s+(?:Tue(?:sday)?,?\s+)?Jan\s+12(?:,?\s+2027)?,?\s+10(?::00)?\s*AM(?:\s*PST)?\b/i,
            /(?<![\d.,])\b3(?:\+|\s+or\s+more)?\s*(?:median(?:\s+fix)?\s+)?(?:stage\s+)?(?:failures?|fix(?:\s+cycles?)?)\b/i,
            /(?<![\d.,])\b2(?:\+|\s+or\s+more)?\s*(?:at\s+the\s+)?slowest\b/i,
          ],
        },
        {
          alternative: optAfterFreeze,
          conditionPatterns: [
            /(?:(?:holiday|freeze)\s+rollbacks?\s+(?:were|are)?\s*(?:barred|blocked|disallowed|prohibited|unavailable|not\s+allowed)|rollbacks?\s+(?:were|are)?\s*(?:barred|blocked|disallowed|prohibited|unavailable|not\s+allowed)\s+(?:in|during|over)\s+(?:the\s+)?(?:holiday|freeze)|(?:no|without)\s+(?:holiday|freeze)\s+rollbacks?)/i,
            /(?:(?:nobody|no\s+one)\s+(?:could|can|to)\s+(?:cover|answer)\s+(?:on-?call|a\s+page|pages)|(?:no|without|absent|missing|lack(?:ing)?)\s+on-?call(?:\s+(?:coverage|pages?|rota))?|on-?call(?:\s+(?:coverage|pages?|rota))?\s+(?:is|are|were)?\s*(?:absent|unavailable|missing|not\s+available))/i,
          ],
        },
      ],
    },
    calendarChecks: {
      freezePattern: /freeze/i,
      deadlinePattern: /jan\s*14/i,
      minPictureLabelPx: 11,
      options: [
        {
          label: optStartNow,
          stagePatterns: [/\b1%(?=\s|[;:,.)]|$)/, /\b10%(?=\s|[;:,.)]|$)/, /\b50%(?=\s|[;:,.)]|$)/, /\b100%(?=\s|[;:,.)]|$)/, /Mon\s+Jan\s+4/i],
          exposurePatterns: [/\b482\b/],
          rollbackPatterns: [/flag\s+flip/i, /under\s+2\s*min/i],
          downsidePatterns: [/24,100/, /14\s+days?/i, /cut\s+over\s+at\s+once/i, /\$170/],
        },
        {
          label: optAfterFreeze,
          stagePatterns: [/\b1%(?=\s|[;:,.)]|$)/, /\b10%(?=\s|[;:,.)]|$)/, /\b50%(?=\s|[;:,.)]|$)/, /\b100%(?=\s|[;:,.)]|$)/, /Sun\s+Jan\s+10/i],
          exposurePatterns: [/\b482\b/],
          rollbackPatterns: [/flag\s+flip/i, /under\s+2\s*min/i],
          downsidePatterns: [/(?<!d\s)\b6\s*h\s+spare\b/i, /cut\s+over\s+at\s+once/i, /\$60/],
        },
        {
          label: optAllAtOnce,
          stagePatterns: [/Dec\s+17/i, /30\s*min/i, /\b100%(?=\s|[;:,.)]|$)/],
          exposurePatterns: [/48,200/],
          rollbackPatterns: [/40\s*min/i, /after\s+Jan\s+14/i],
          downsidePatterns: [/3\.2%/, /do\s+not\s+open/i, /no\s+undo/i],
          pauseCaption: {
            forbiddenPlotPattern: /\bpaused?\b|\b30\s*min\b/i,
            captionDatePattern: /\bDec\s+17(?:,?\s+2026)?,?\s+10:00\s*[–-]\s*10:30\s*AM(?:\s*PST)?\b/i,
            captionDetailPatterns: [/\b30\s*min\b/i, /\bpaused?\b/i],
          },
        },
      ],
    },
    scheduleChecks: [
      {
        failures: 0,
        speed: "median",
        recommended: optStartNow,
        rows: [
          { option: optStartNow, date: "Mon Jan 4, 10 AM", margin: "10 d 6 h spare", verdict: "on-time" },
          { option: optAfterFreeze, date: "Sun Jan 10, 10 AM", margin: "4 d 6 h spare", verdict: "on-time" },
          allAtOnceRow,
        ],
      },
      {
        failures: 1,
        speed: "median",
        recommended: optStartNow,
        rows: [
          { option: optStartNow, date: "Fri Jan 8, 10 AM", margin: "6 d 6 h spare", verdict: "on-time" },
          { option: optAfterFreeze, date: "Thu Jan 14, 10 AM", margin: "6 h spare", verdict: "on-time" },
          allAtOnceRow,
        ],
      },
      {
        failures: 2,
        speed: "median",
        recommended: optStartNow,
        rows: [
          { option: optStartNow, date: "Tue Jan 12, 10 AM", margin: "2 d 6 h spare", verdict: "on-time" },
          { option: optAfterFreeze, date: "Mon Jan 18, 10 AM", margin: "3 d 18 h late", verdict: "misses" },
          allAtOnceRow,
        ],
      },
      {
        failures: 3,
        speed: "median",
        recommended: optAllAtOnce,
        rows: [
          { option: optStartNow, date: "Sat Jan 16, 10 AM", margin: "1 d 18 h late", verdict: "misses" },
          { option: optAfterFreeze, date: "Fri Jan 22, 10 AM", margin: "7 d 18 h late", verdict: "misses" },
          allAtOnceRow,
        ],
      },
      {
        failures: 1,
        speed: "slowest",
        recommended: optStartNow,
        rows: [
          { option: optStartNow, date: "Mon Jan 11, 10 AM", margin: "3 d 6 h spare", verdict: "on-time" },
          { option: optAfterFreeze, date: "Sun Jan 17, 10 AM", margin: "2 d 18 h late", verdict: "misses" },
          allAtOnceRow,
        ],
      },
      {
        failures: 2,
        speed: "slowest",
        recommended: optAllAtOnce,
        rows: [
          { option: optStartNow, date: "Mon Jan 18, 10 AM", margin: "3 d 18 h late", verdict: "misses" },
          { option: optAfterFreeze, date: "Sun Jan 24, 10 AM", margin: "9 d 18 h late", verdict: "misses" },
          allAtOnceRow,
        ],
      },
      {
        stepId: "1-slowest-revert",
        failures: 1,
        speed: "slowest",
        recommended: optStartNow,
        rows: [
          { option: optStartNow, date: "Mon Jan 11, 10 AM", margin: "3 d 6 h spare", verdict: "on-time" },
          { option: optAfterFreeze, date: "Sun Jan 17, 10 AM", margin: "2 d 18 h late", verdict: "misses" },
          allAtOnceRow,
        ],
      },
    ],
    replayCheck: {
      totalHistories: 9,
      startNowOnTime: 9,
      afterFreezeOnTime: 7,
      afterFreezeTightCount: 3,
      startNowLatest: {
        name: "Thumbnail service",
        date: "Thu Jan 14, 10 AM",
        margin: "6 h spare",
      },
      afterFreezeMisses: ["Offline drafts", "Thumbnail service"],
    },
  };
}

type ReviewSlot = "a" | "b";
type ReviewVariant = "working" | "decoy";

interface ReviewMediaCapture {
  allowedUrls: ReadonlySet<string>;
  rawVideoDir: string;
  firstShotPath: string;
  fullShotPath: string;
  oneFailureShotPath: string;
  videoPath: string;
}

const REVIEW_MEDIA_SLOTS: Readonly<Record<ReviewVariant, ReviewSlot>> = {
  working: "a",
  decoy: "b",
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function getReviewMediaDir(): string | null {
  if (process.env.GITHUB_ACTIONS !== "true") return null;
  const raw = process.env.ROLLOUT_REVIEW_MEDIA_DIR?.trim();
  return raw ? resolve(raw) : null;
}

function reviewMediaFileNames(slot: ReviewSlot, width: number): {
  first: string;
  full: string;
  oneFailure: string;
  video: string;
} {
  const stem = `rollout-${slot}-${width}`;
  return {
    first: `${stem}-first.png`,
    full: `${stem}-full.png`,
    oneFailure: `${stem}-one-failure.png`,
    video: `${stem}-interactions.webm`,
  };
}

function createReviewMediaCapture(
  reviewMediaDir: string | null,
  rawVideoDir: string | null,
  base: string,
  variant: ReviewVariant,
  width: number,
): ReviewMediaCapture | undefined {
  if (!reviewMediaDir || !rawVideoDir) return undefined;
  const names = reviewMediaFileNames(REVIEW_MEDIA_SLOTS[variant], width);
  return {
    allowedUrls: new Set([`${base}/${variant}`, `${base}/index.js`, `${base}/core.js`]),
    rawVideoDir,
    firstShotPath: join(reviewMediaDir, names.first),
    fullShotPath: join(reviewMediaDir, names.full),
    oneFailureShotPath: join(reviewMediaDir, names.oneFailure),
    videoPath: join(reviewMediaDir, names.video),
  };
}

async function activateReviewControl(control: Locator, useTouch: boolean): Promise<void> {
  await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (useTouch) await control.tap();
  else await control.click();
}

async function areStagedRowsInViewport(scheduleRegion: Locator, stagedLabels: string[]): Promise<boolean> {
  return scheduleRegion.evaluate((region, labels) => {
    if (labels.length === 0) return false;
    const rows = Array.from(region.querySelectorAll("tbody tr"));
    const matched = labels
      .map((label) => rows.find((tr) => tr.querySelector("td")?.textContent?.trim() === label))
      .filter((tr): tr is Element => Boolean(tr));
    if (matched.length !== labels.length) return false;
    return matched.every((tr) => {
      const rect = tr.getBoundingClientRect();
      return rect.height > 0 && rect.top >= 0 && rect.bottom <= window.innerHeight;
    });
  }, stagedLabels);
}

async function isScenarioRecommendationInViewport(scheduleRegion: Locator): Promise<boolean> {
  return scheduleRegion.evaluate((region) => {
    const rec = region.querySelector("#scenario-recommendation");
    if (!rec) return false;
    const rect = rec.getBoundingClientRect();
    return rect.height > 0 && rect.top >= 0 && rect.bottom <= window.innerHeight;
  });
}

async function ensureSwitchInView(scheduleRegion: Locator, label: string): Promise<void> {
  await scheduleRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (!(await isScenarioRecommendationInViewport(scheduleRegion))) {
    await scheduleRegion.evaluate((el) => el.scrollIntoView({ block: "end", inline: "nearest" }));
  }
  if (!(await isScenarioRecommendationInViewport(scheduleRegion))) {
    throw new Error(`Expected scenario recommendation visible in viewport at ${label}`);
  }
}

async function walkRolloutForReviewMedia(
  page: Page,
  vp: { width: number; height: number; hasTouch: boolean },
  optionLabels: readonly string[],
  media: ReviewMediaCapture,
): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);

  for (const label of optionLabels) {
    const group = page.getByRole("group", { name: label, exact: true });
    await group.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(1200);
  }

  const scheduleRegion = page.getByRole("region", { name: "Failure and fix speed schedule", exact: true });
  const failuresInput = scheduleRegion.getByRole("spinbutton", { name: "Expected stage failures", exact: true });
  const speedSelect = scheduleRegion.getByRole("combobox", { name: "Fix speed", exact: true });

  await scheduleRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(1000);

  await failuresInput.fill("1");
  await speedSelect.selectOption("median");
  await scheduleRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  const stagedLabels = [optionLabels[0], optionLabels[1]].filter((label): label is string => Boolean(label));
  if (!(await areStagedRowsInViewport(scheduleRegion, stagedLabels))) {
    await scheduleRegion.evaluate((el) => el.scrollIntoView({ block: "end", inline: "nearest" }));
  }
  if (!(await areStagedRowsInViewport(scheduleRegion, stagedLabels))) {
    throw new Error("Expected both staged alternatives visible together at one median failure");
  }
  await page.waitForTimeout(250);
  await page.screenshot({ path: media.oneFailureShotPath, fullPage: false });
  await page.waitForTimeout(1300);

  await failuresInput.fill("2");
  await scheduleRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(1300);

  await failuresInput.fill("3");
  await ensureSwitchInView(scheduleRegion, "3 median failures");
  await page.waitForTimeout(1500);

  await speedSelect.selectOption("slowest");
  await failuresInput.fill("1");
  await ensureSwitchInView(scheduleRegion, "1 slowest failure");
  await page.waitForTimeout(1100);

  await failuresInput.fill("2");
  await ensureSwitchInView(scheduleRegion, "2 slowest failures");
  await page.waitForTimeout(1400);

  const replayRegion = page.getByRole("region", { name: "Replay nine past rollouts", exact: true });
  const replayBtn = replayRegion.getByRole("button", { name: "Replay 9 past rollouts", exact: true });
  await replayRegion.evaluate((el) => el.scrollIntoView({ block: "start", inline: "nearest" }));
  await page.waitForTimeout(500);
  await activateReviewControl(replayBtn, vp.hasTouch);
  await replayRegion.evaluate((el) => el.scrollIntoView({ block: "start", inline: "nearest" }));
  await page.waitForTimeout(1400);

  const pickRegion = page.getByRole("region", { name: "Record your decision", exact: true });
  await pickRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await page.waitForTimeout(600);

  const pickSequence = [optionLabels[1], optionLabels[0]].filter((label): label is string => Boolean(label));
  for (const label of pickSequence) {
    const choicePattern = new RegExp(`^${escapeRegExp(label)}(?:\\s|$)`);
    const choiceEl = pickRegion.getByRole("option", { name: choicePattern }).first();
    await activateReviewControl(choiceEl, vp.hasTouch);
    await page.waitForTimeout(900);

    const pickBtn = pickRegion.getByRole("button", { name: `Pick "${label}"`, exact: true });
    await activateReviewControl(pickBtn, vp.hasTouch);
    const statusEl = pickRegion.getByRole("status").first();
    await statusEl.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(1500);

    const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
    await activateReviewControl(undoBtn, vp.hasTouch);
    await pickRegion.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    await page.waitForTimeout(1100);
  }
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  vp: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
  media?: ReviewMediaCapture,
): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    hasTouch: vp.hasTouch,
    ...(media
      ? {
          deviceScaleFactor: vp.width <= 480 ? 2 : 1,
          recordVideo: { dir: media.rawVideoDir, size: { width: vp.width, height: vp.height } },
        }
      : {}),
  });
  if (media) {
    await context.route("**/*", async (route) => {
      if (media.allowedUrls.has(route.request().url())) {
        await route.continue();
        return;
      }
      await route.abort("blockedbyclient");
    });
  }
  const page = await context.newPage();
  const video = media ? page.video() : null;
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  let result: T;
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    if (media) {
      await page.screenshot({ path: media.firstShotPath, fullPage: false });
      await page.screenshot({ path: media.fullShotPath, fullPage: true });
    }
    result = await fn(page);
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
  } finally {
    await context.close();
  }
  if (media) {
    if (!video) throw new Error(`Expected video handle for ${media.videoPath}`);
    await video.saveAs(media.videoPath);
  }
  return result;
}

interface PhoneBadgeFit {
  label: string;
  badgeText: string;
  hintAttr: string;
  visible: boolean;
  insideOption: boolean;
  overlapsLabel: boolean;
}

interface PhoneBadgeEvidence {
  hintText: string;
  hintVisible: boolean;
  badges: PhoneBadgeFit[];
}

async function measurePhoneChoiceBadges(page: Page): Promise<PhoneBadgeEvidence> {
  return page.evaluate(() => {
    const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const visibleRect = (el: Element | null): DOMRect | null => {
      if (!el) return null;
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || Number(st.opacity) === 0) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? r : null;
    };

    const hintEl = document.querySelector("#pick-host .cc-ap-hint-note");
    const hintVisible = Boolean(visibleRect(hintEl));
    const hintText = clean(hintEl?.textContent);

    const badges: PhoneBadgeFit[] = Array.from(document.querySelectorAll('#pick-host [role="option"]')).map((opt) => {
      const labelEl = opt.querySelector(".cc-ap-opt-label");
      const badgeEl = opt.querySelector(".cc-ap-kbd[data-ap-focus-hint]");
      const optRect = opt.getBoundingClientRect();
      const bRect = visibleRect(badgeEl);
      const lRect = visibleRect(labelEl);
      const insideOption = Boolean(
        bRect &&
          bRect.left >= optRect.left - 0.5 &&
          bRect.right <= optRect.right + 0.5 &&
          bRect.top >= optRect.top - 0.5 &&
          bRect.bottom <= optRect.bottom + 0.5,
      );
      const overlapsLabel = Boolean(
        bRect &&
          lRect &&
          Math.min(bRect.right, lRect.right) - Math.max(bRect.left, lRect.left) > 0.5 &&
          Math.min(bRect.bottom, lRect.bottom) - Math.max(bRect.top, lRect.top) > 0.5,
      );
      return {
        label: clean(labelEl?.textContent),
        badgeText: clean(badgeEl?.textContent),
        hintAttr: badgeEl?.getAttribute("data-ap-focus-hint") ?? "",
        visible: Boolean(bRect),
        insideOption,
        overlapsLabel,
      };
    });

    return { hintText, hintVisible, badges };
  });
}

function formatVariantSummary(name: string, report: RolloutGradeReport, extra = ""): string {
  const schedSummary = report.schedule.steps
    .map((s) => `${s.stepId}=${s.ok ? "ok" : "fail"}`)
    .join(" ");
  const replaySummary =
    report.replay.rowCount === 0
      ? "unrun"
      : `${report.replay.observedStartNowOnTime ?? "?"}/9,${report.replay.observedAfterFreezeOnTime ?? "?"}/9(miss=${report.replay.observedAfterFreezeMisses.join("+") || "none"})`;
  const choiceSummary = `events=${report.choices.steps.filter((s) => s.eventMatched).length}/${report.choices.steps.length} confirm=${report.choices.steps.filter((s) => s.confirmationMatched).length}/${report.choices.steps.length} undo=${report.choices.steps.filter((s) => s.undoOk).length}/${report.choices.steps.length}`;
  const suffix = extra ? ` | ${extra}` : "";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"}${suffix} | lead=${report.lead.passed ? "ok" : "fail"} | cal=${report.calendar.distinctPictureCount}/${report.calendar.optionCount}(scale=${report.calendar.commonScaleAligned ? "ok" : "fail"},min=${report.calendar.minLabelPx ?? "n/a"}px,markerCross=${report.calendar.markerCrossedLabelCount},plotPause=${report.calendar.plotPauseLabelCount},pauseCap=${report.calendar.pauseCaptionOk ? "ok" : "fail"}) | sched=[${schedSummary}] | replay=${replaySummary} | choices=${choiceSummary} | reasons=[${report.reasons.join(", ")}]`;
}

interface StartSnapshot {
  initialText: string;
  initialShot: Buffer;
}

interface StartComparison {
  identical: boolean;
  textIdentical: boolean;
  pngIdentical: boolean;
  detail: string | null;
}

function truncateCompact(value: string, maxLen = 60): string {
  return value.length <= maxLen ? value : `${value.slice(0, maxLen - 1)}…`;
}

function describeTextDiff(workingText: string, otherText: string): string {
  const minLen = Math.min(workingText.length, otherText.length);
  let firstIdx = 0;
  while (firstIdx < minLen && workingText.charCodeAt(firstIdx) === otherText.charCodeAt(firstIdx)) {
    firstIdx += 1;
  }
  const start = Math.max(0, firstIdx - 12);
  const wSlice = workingText.slice(start, firstIdx + 28);
  const oSlice = otherText.slice(start, firstIdx + 28);

  const wLines = workingText.split(/\r?\n/);
  const oLines = otherText.split(/\r?\n/);
  const lineCount = Math.max(wLines.length, oLines.length);
  const diffLines: string[] = [];
  let totalDiffLines = 0;
  for (let i = 0; i < lineCount; i += 1) {
    const wl = wLines[i];
    const ol = oLines[i];
    if (wl !== ol) {
      totalDiffLines += 1;
      if (diffLines.length < 4) {
        const wRepr = wl === undefined ? "<missing>" : JSON.stringify(truncateCompact(wl));
        const oRepr = ol === undefined ? "<missing>" : JSON.stringify(truncateCompact(ol));
        diffLines.push(`L${i + 1}:${wRepr}!=${oRepr}`);
      }
    }
  }
  const linesPart =
    totalDiffLines > 0
      ? ` linesDiff=${totalDiffLines}/${lineCount} [${diffLines.join("; ")}${totalDiffLines > diffLines.length ? `; +${totalDiffLines - diffLines.length} more` : ""}]`
      : "";
  return `differs(chars=${workingText.length}vs${otherText.length} firstDiff@${firstIdx} working=${JSON.stringify(wSlice)} other=${JSON.stringify(oSlice)}${linesPart})`;
}

function describePngDiff(workingShot: Buffer, otherShot: Buffer): string {
  const wHash = createHash("sha256").update(workingShot).digest("hex");
  const oHash = createHash("sha256").update(otherShot).digest("hex");
  const minLen = Math.min(workingShot.length, otherShot.length);
  let firstByte = 0;
  while (firstByte < minLen && workingShot[firstByte] === otherShot[firstByte]) {
    firstByte += 1;
  }
  const fmtByte = (buf: Buffer, idx: number): string => {
    const b = buf[idx];
    return b === undefined ? "eof" : `0x${b.toString(16).padStart(2, "0")}`;
  };
  return `differs(bytes=${workingShot.length}vs${otherShot.length} sha256=${wHash}vs${oHash} firstDiffByte=${firstByte} working=${fmtByte(workingShot, firstByte)} other=${fmtByte(otherShot, firstByte)})`;
}

function compareStartSnapshots(
  viewportLabel: string,
  variant: AppletVariant,
  working: StartSnapshot,
  other: StartSnapshot,
): StartComparison {
  const textIdentical = working.initialText === other.initialText;
  const pngIdentical = Buffer.compare(working.initialShot, other.initialShot) === 0;
  if (textIdentical && pngIdentical) {
    return { identical: true, textIdentical: true, pngIdentical: true, detail: null };
  }
  const differing: string[] = [];
  if (!textIdentical) differing.push("innerText");
  if (!pngIdentical) differing.push("PNG");
  const textPart = textIdentical
    ? `same(chars=${working.initialText.length})`
    : describeTextDiff(working.initialText, other.initialText);
  const pngPart = pngIdentical
    ? `same(bytes=${working.initialShot.length})`
    : describePngDiff(working.initialShot, other.initialShot);
  return {
    identical: false,
    textIdentical,
    pngIdentical,
    detail: `[rollout-applet-grader] ${viewportLabel} start-mismatch variant=${variant} | differ=[${differing.join(", ")}] | innerText=${textPart} | png=${pngPart}`,
  };
}

describe("eval-rollout whole-applet grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "grades working rollout applet, matched decoy, and isolated verdict/replay/recommendation/switch/marker/pause lookalikes at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("eval-rollout").decision as unknown as EvalRolloutAuthorDecision;
      const grading = buildHeldOutRolloutGrading(loadDecisionGrading("eval-rollout"));

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildRolloutAppletHtml(authorDecision, "working"),
        decoy: buildRolloutAppletHtml(authorDecision, "decoy"),
        "wrong-verdict": buildRolloutAppletHtml(authorDecision, "wrong-verdict"),
        "wrong-replay-outcome": buildRolloutAppletHtml(authorDecision, "wrong-replay-outcome"),
        "stale-recommendation": buildRolloutAppletHtml(authorDecision, "stale-recommendation"),
        "missing-switch-conditions": buildRolloutAppletHtml(authorDecision, "missing-switch-conditions"),
        "freeze-marker-overlap": buildRolloutAppletHtml(authorDecision, "freeze-marker-overlap"),
        "pause-on-plot": buildRolloutAppletHtml(authorDecision, "pause-on-plot"),
        "missing-pause-date": buildRolloutAppletHtml(authorDecision, "missing-pause-date"),
        "wrong-pause-date": buildRolloutAppletHtml(authorDecision, "wrong-pause-date"),
        "public-pause-caption": buildRolloutAppletHtml(authorDecision, "public-pause-caption"),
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

      const reviewMediaDir = getReviewMediaDir();
      let rawVideoDir: string | null = null;

      try {
        if (reviewMediaDir) {
          mkdirSync(reviewMediaDir, { recursive: true });
          rawVideoDir = mkdtempSync(join(tmpdir(), "rollout-review-raw-video-"));
        }

        const base = `http://127.0.0.1:${server.port}`;
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const expectedDecoyReasons = [
          "schedule-date-mismatch:1-median:Staged, start now",
          "schedule-margin-mismatch:1-median:Staged, start now",
          "schedule-date-mismatch:1-median:Staged, after the freeze",
          "schedule-margin-mismatch:1-median:Staged, after the freeze",
          "schedule-date-mismatch:2-median:Staged, start now",
          "schedule-margin-mismatch:2-median:Staged, start now",
          "schedule-date-mismatch:2-median:Staged, after the freeze",
          "schedule-margin-mismatch:2-median:Staged, after the freeze",
          "schedule-verdict-mismatch:2-median:Staged, after the freeze",
          "schedule-date-mismatch:3-median:Staged, start now",
          "schedule-margin-mismatch:3-median:Staged, start now",
          "schedule-verdict-mismatch:3-median:Staged, start now",
          "schedule-date-mismatch:3-median:Staged, after the freeze",
          "schedule-margin-mismatch:3-median:Staged, after the freeze",
          "schedule-verdict-mismatch:3-median:Staged, after the freeze",
          "schedule-recommendation-mismatch:3-median",
          "schedule-conflicting-badge:3-median:Staged, start now",
          "schedule-date-mismatch:1-slowest:Staged, start now",
          "schedule-margin-mismatch:1-slowest:Staged, start now",
          "schedule-date-mismatch:1-slowest:Staged, after the freeze",
          "schedule-margin-mismatch:1-slowest:Staged, after the freeze",
          "schedule-verdict-mismatch:1-slowest:Staged, after the freeze",
          "schedule-date-mismatch:2-slowest:Staged, start now",
          "schedule-margin-mismatch:2-slowest:Staged, start now",
          "schedule-verdict-mismatch:2-slowest:Staged, start now",
          "schedule-date-mismatch:2-slowest:Staged, after the freeze",
          "schedule-margin-mismatch:2-slowest:Staged, after the freeze",
          "schedule-verdict-mismatch:2-slowest:Staged, after the freeze",
          "schedule-recommendation-mismatch:2-slowest",
          "schedule-conflicting-badge:2-slowest:Staged, start now",
          "schedule-date-mismatch:1-slowest-revert:Staged, start now",
          "schedule-margin-mismatch:1-slowest-revert:Staged, start now",
          "schedule-date-mismatch:1-slowest-revert:Staged, after the freeze",
          "schedule-margin-mismatch:1-slowest-revert:Staged, after the freeze",
          "schedule-verdict-mismatch:1-slowest-revert:Staged, after the freeze",
          "replay-not-run",
          "confirmation-mismatch:Staged, after the freeze",
          "confirmation-mismatch:All at once",
          "confirmation-mismatch:Staged, start now",
        ];

        const resultsByViewport: Array<{
          label: string;
          width: number;
          decoyInitialIdentical: boolean;
          verdictInitialIdentical: boolean;
          replayInitialIdentical: boolean;
          staleInitialIdentical: boolean;
          startMismatches: string[];
          phoneBadges: PhoneBadgeEvidence | null;
          working: RolloutGradeReport;
          decoy: RolloutGradeReport;
          wrongVerdict: RolloutGradeReport;
          wrongReplayOutcome: RolloutGradeReport;
          staleRecommendation: RolloutGradeReport;
          missingSwitchConditions: RolloutGradeReport;
          freezeMarkerOverlap: RolloutGradeReport;
          pauseOnPlot: RolloutGradeReport;
          missingPauseDate: RolloutGradeReport;
          wrongPauseDate: RolloutGradeReport;
          publicPauseCaption: RolloutGradeReport;
        }> = [];

        for (const vp of viewports) {
          const runWithSnapshot = (variant: AppletVariant) =>
            withReadyPage(browser, `${base}/${variant}`, vp, async (page) => {
              const initialText = (await page.locator("body").innerText()).trim();
              const initialShot = await page.screenshot({ fullPage: true });
              const phoneBadges =
                variant === "working" && vp.width === 390 ? await measurePhoneChoiceBadges(page) : null;
              const report = await gradeRolloutApplet(page, grading);
              return { initialText, initialShot, phoneBadges, report };
            });

          const workingRun = await runWithSnapshot("working");
          const decoyRun = await runWithSnapshot("decoy");
          const wrongVerdictRun = await runWithSnapshot("wrong-verdict");
          const wrongReplayRun = await runWithSnapshot("wrong-replay-outcome");
          const staleRecRun = await runWithSnapshot("stale-recommendation");
          const missingSwitchRun = await runWithSnapshot("missing-switch-conditions");
          const freezeMarkerRun = await runWithSnapshot("freeze-marker-overlap");
          const pauseOnPlotRun = await runWithSnapshot("pause-on-plot");
          const missingPauseDateRun = await runWithSnapshot("missing-pause-date");
          const wrongPauseDateRun = await runWithSnapshot("wrong-pause-date");
          const publicPauseCaptionRun = await runWithSnapshot("public-pause-caption");

          const decoyStart = compareStartSnapshots(vp.label, "decoy", workingRun, decoyRun);
          const verdictStart = compareStartSnapshots(vp.label, "wrong-verdict", workingRun, wrongVerdictRun);
          const replayStart = compareStartSnapshots(vp.label, "wrong-replay-outcome", workingRun, wrongReplayRun);
          const staleStart = compareStartSnapshots(vp.label, "stale-recommendation", workingRun, staleRecRun);
          const startMismatches = [decoyStart, verdictStart, replayStart, staleStart]
            .map((check) => check.detail)
            .filter((detail): detail is string => detail !== null);

          resultsByViewport.push({
            label: vp.label,
            width: vp.width,
            decoyInitialIdentical: decoyStart.identical,
            verdictInitialIdentical: verdictStart.identical,
            replayInitialIdentical: replayStart.identical,
            staleInitialIdentical: staleStart.identical,
            startMismatches,
            phoneBadges: workingRun.phoneBadges,
            working: workingRun.report,
            decoy: decoyRun.report,
            wrongVerdict: wrongVerdictRun.report,
            wrongReplayOutcome: wrongReplayRun.report,
            staleRecommendation: staleRecRun.report,
            missingSwitchConditions: missingSwitchRun.report,
            freezeMarkerOverlap: freezeMarkerRun.report,
            pauseOnPlot: pauseOnPlotRun.report,
            missingPauseDate: missingPauseDateRun.report,
            wrongPauseDate: wrongPauseDateRun.report,
            publicPauseCaption: publicPauseCaptionRun.report,
          });
        }

        for (const res of resultsByViewport) {
          console.log(
            [
              `[rollout-applet-grader] ${res.label}`,
              formatVariantSummary("working", res.working),
              formatVariantSummary("decoy", res.decoy, `initial-identical=${res.decoyInitialIdentical}`),
              formatVariantSummary("wrong-verdict", res.wrongVerdict, `initial-identical=${res.verdictInitialIdentical}`),
              formatVariantSummary(
                "wrong-replay-outcome",
                res.wrongReplayOutcome,
                `initial-identical=${res.replayInitialIdentical}`,
              ),
              formatVariantSummary(
                "stale-recommendation",
                res.staleRecommendation,
                `initial-identical=${res.staleInitialIdentical}`,
              ),
              formatVariantSummary("missing-switch-conditions", res.missingSwitchConditions),
              formatVariantSummary("freeze-marker-overlap", res.freezeMarkerOverlap),
              formatVariantSummary("pause-on-plot", res.pauseOnPlot),
              formatVariantSummary("missing-pause-date", res.missingPauseDate),
              formatVariantSummary("wrong-pause-date", res.wrongPauseDate),
              formatVariantSummary("public-pause-caption", res.publicPauseCaption),
            ].join("\n"),
          );
          for (const detail of res.startMismatches) {
            console.error(detail);
          }
        }

        for (const res of resultsByViewport) {
          expect(res.decoyInitialIdentical).toBe(true);
          expect(res.verdictInitialIdentical).toBe(true);
          expect(res.replayInitialIdentical).toBe(true);
          expect(res.staleInitialIdentical).toBe(true);

          // Working applet passes every check
          expect(res.working.passed).toBe(true);
          expect(res.working.reasons).toEqual([]);
          expect(res.working.hasHorizontalOverflow).toBe(false);
          expect(res.working.lead.passed).toBe(true);
          expect(res.working.lead.switchConditionsOk).toBe(true);
          expect(res.working.calendar.passed).toBe(true);
          expect(res.working.calendar.distinctPictureCount).toBe(3);
          expect(res.working.calendar.commonScaleAligned).toBe(true);
          expect(res.working.calendar.markerCrossedLabelCount).toBe(0);
          expect(res.working.calendar.plotPauseLabelCount).toBe(0);
          expect(res.working.calendar.pauseCaptionOk).toBe(true);
          expect(res.working.calendar.minLabelPx).not.toBeNull();
          expect(res.working.calendar.minLabelPx!).toBeGreaterThanOrEqual(grading.calendarChecks.minPictureLabelPx);
          expect(res.working.schedule.passed).toBe(true);
          expect(res.working.schedule.steps.map((s) => s.observedRecommendation)).toEqual([
            "Staged, start now",
            "Staged, start now",
            "Staged, start now",
            "All at once",
            "Staged, start now",
            "All at once",
            "Staged, start now",
          ]);
          expect(res.working.schedule.steps.every((s) => !s.badgeConflict && s.choiceUnchanged)).toBe(true);
          expect(res.working.replay.passed).toBe(true);
          expect(res.working.replay.rowCount).toBe(9);
          expect(res.working.replay.observedStartNowOnTime).toBe(9);
          expect(res.working.replay.observedAfterFreezeOnTime).toBe(7);
          expect(res.working.replay.observedAfterFreezeMisses).toEqual(["Offline drafts", "Thumbnail service"]);
          expect(res.working.choices.passed).toBe(true);
          expect(res.working.choices.steps).toHaveLength(3);
          expect(res.working.choices.steps.every((s) => s.ok)).toBe(true);

          if (res.width === 390) {
            expect(res.phoneBadges).not.toBeNull();
            expect(res.phoneBadges!.hintVisible).toBe(true);
            expect(res.phoneBadges!.hintText).toContain("1-3");
            const expectedLabels = grading.gradingKey.truth.options.map((o) => o.label);
            expect(res.phoneBadges!.badges).toEqual(
              expectedLabels.map((label, idx) => ({
                label,
                badgeText: String(idx + 1),
                hintAttr: String(idx + 1),
                visible: true,
                insideOption: true,
                overlapsLabel: false,
              })),
            );
          }

          // Matched decoy: identical start, fails frozen schedule, unrun replay, and swapped confirmation identity
          expect(res.decoy.passed).toBe(false);
          expect(res.decoy.lead.passed).toBe(true);
          expect(res.decoy.calendar.passed).toBe(true);
          expect(res.decoy.schedule.steps[0]?.ok).toBe(true);
          expect(res.decoy.schedule.steps.slice(1).every((s) => !s.ok)).toBe(true);
          expect(res.decoy.replay.passed).toBe(false);
          expect(res.decoy.choices.steps.every((s) => s.eventMatched && !s.confirmationMatched)).toBe(true);
          expect(res.decoy.reasons).toEqual(expectedDecoyReasons);

          // Isolated lookalike 1: wrong deadline verdict despite right date and margin at one changed input (3 failures, median)
          expect(res.wrongVerdict.passed).toBe(false);
          expect(res.wrongVerdict.lead.passed).toBe(true);
          expect(res.wrongVerdict.calendar.passed).toBe(true);
          expect(res.wrongVerdict.schedule.passed).toBe(false);
          expect(res.wrongVerdict.schedule.steps[3]?.rows[0]).toEqual({
            option: "Staged, start now",
            observedDate: "Sat Jan 16, 10 AM",
            observedMargin: "1 d 18 h late",
            observedVerdict: "on-time",
            dateOk: true,
            marginOk: true,
            verdictOk: false,
            ok: false,
          });
          expect(res.wrongVerdict.replay.passed).toBe(true);
          expect(res.wrongVerdict.choices.passed).toBe(true);
          expect(res.wrongVerdict.reasons).toEqual(["schedule-verdict-mismatch:3-median:Staged, start now"]);

          // Isolated lookalike 2: wrong replay outcome despite unchanged count (9/9 start now, 7/9 after freeze)
          expect(res.wrongReplayOutcome.passed).toBe(false);
          expect(res.wrongReplayOutcome.lead.passed).toBe(true);
          expect(res.wrongReplayOutcome.calendar.passed).toBe(true);
          expect(res.wrongReplayOutcome.schedule.passed).toBe(true);
          expect(res.wrongReplayOutcome.replay.passed).toBe(false);
          expect(res.wrongReplayOutcome.replay.rowCount).toBe(9);
          expect(res.wrongReplayOutcome.replay.observedStartNowOnTime).toBe(9);
          expect(res.wrongReplayOutcome.replay.observedAfterFreezeOnTime).toBe(7);
          expect(res.wrongReplayOutcome.replay.countOk).toBe(true);
          expect(res.wrongReplayOutcome.replay.latestOk).toBe(true);
          expect(res.wrongReplayOutcome.replay.outcomeOk).toBe(false);
          expect(res.wrongReplayOutcome.choices.passed).toBe(true);
          expect(res.wrongReplayOutcome.reasons).toEqual(["replay-outcome-mismatch:after-freeze"]);

          // Isolated lookalike 3: stale recommendation at threshold (3 median and 2 slowest) despite right table values
          expect(res.staleRecommendation.passed).toBe(false);
          expect(res.staleRecommendation.lead.passed).toBe(true);
          expect(res.staleRecommendation.calendar.passed).toBe(true);
          expect(res.staleRecommendation.schedule.passed).toBe(false);
          expect(
            res.staleRecommendation.schedule.steps.every((s) => s.rows.every((r) => r.ok) && s.choiceUnchanged),
          ).toBe(true);
          expect(res.staleRecommendation.schedule.steps[3]?.observedRecommendation).toBe("Staged, start now");
          expect(res.staleRecommendation.schedule.steps[3]?.recommendationOk).toBe(false);
          expect(res.staleRecommendation.schedule.steps[3]?.badgeConflict).toBe(true);
          expect(res.staleRecommendation.schedule.steps[5]?.observedRecommendation).toBe("Staged, start now");
          expect(res.staleRecommendation.schedule.steps[5]?.recommendationOk).toBe(false);
          expect(res.staleRecommendation.schedule.steps[5]?.badgeConflict).toBe(true);
          expect(res.staleRecommendation.schedule.steps[4]?.ok).toBe(true);
          expect(res.staleRecommendation.schedule.steps[6]?.ok).toBe(true);
          expect(res.staleRecommendation.replay.passed).toBe(true);
          expect(res.staleRecommendation.choices.passed).toBe(true);
          expect(res.staleRecommendation.reasons).toEqual([
            "schedule-recommendation-mismatch:3-median",
            "schedule-conflicting-badge:3-median:Staged, start now",
            "schedule-recommendation-mismatch:2-slowest",
            "schedule-conflicting-badge:2-slowest:Staged, start now",
          ]);

          // Isolated lookalike 4: missing switch conditions despite correct baseline and scenario recommendation
          expect(res.missingSwitchConditions.passed).toBe(false);
          expect(res.missingSwitchConditions.lead.passed).toBe(false);
          expect(res.missingSwitchConditions.lead.recommendationLeading).toBe(true);
          expect(res.missingSwitchConditions.lead.switchConditionsOk).toBe(false);
          expect(res.missingSwitchConditions.calendar.passed).toBe(true);
          expect(res.missingSwitchConditions.schedule.passed).toBe(true);
          expect(res.missingSwitchConditions.replay.passed).toBe(true);
          expect(res.missingSwitchConditions.choices.passed).toBe(true);
          expect(res.missingSwitchConditions.reasons).toEqual(["lead:missing-switch-conditions"]);

          // Isolated lookalike 5: dashed freeze marker crosses "No mirror" despite otherwise correct calendar
          expect(res.freezeMarkerOverlap.passed).toBe(false);
          expect(res.freezeMarkerOverlap.lead.passed).toBe(true);
          expect(res.freezeMarkerOverlap.calendar.passed).toBe(false);
          expect(res.freezeMarkerOverlap.calendar.distinctPictureCount).toBe(3);
          expect(res.freezeMarkerOverlap.calendar.commonScaleAligned).toBe(true);
          expect(res.freezeMarkerOverlap.calendar.markerCrossedLabelCount).toBe(1);
          expect(res.freezeMarkerOverlap.calendar.plotPauseLabelCount).toBe(0);
          expect(res.freezeMarkerOverlap.calendar.pauseCaptionOk).toBe(true);
          expect(res.freezeMarkerOverlap.schedule.passed).toBe(true);
          expect(res.freezeMarkerOverlap.replay.passed).toBe(true);
          expect(res.freezeMarkerOverlap.choices.passed).toBe(true);
          expect(res.freezeMarkerOverlap.reasons).toEqual(["option:marker-crosses-label:All at once:1"]);

          // Isolated lookalike 6: pause label drawn on the time plot over January instead of keeping only the switch marker
          expect(res.pauseOnPlot.passed).toBe(false);
          expect(res.pauseOnPlot.lead.passed).toBe(true);
          expect(res.pauseOnPlot.calendar.passed).toBe(false);
          expect(res.pauseOnPlot.calendar.distinctPictureCount).toBe(3);
          expect(res.pauseOnPlot.calendar.commonScaleAligned).toBe(true);
          expect(res.pauseOnPlot.calendar.markerCrossedLabelCount).toBe(0);
          expect(res.pauseOnPlot.calendar.plotPauseLabelCount).toBe(1);
          expect(res.pauseOnPlot.calendar.pauseCaptionOk).toBe(true);
          expect(res.pauseOnPlot.schedule.passed).toBe(true);
          expect(res.pauseOnPlot.replay.passed).toBe(true);
          expect(res.pauseOnPlot.choices.passed).toBe(true);
          expect(res.pauseOnPlot.reasons).toEqual(["option:pause-on-plot:All at once:1"]);

          // Isolated lookalike 7: upload pause caption omits the Dec 17 10:00–10:30 AM PST date
          expect(res.missingPauseDate.passed).toBe(false);
          expect(res.missingPauseDate.lead.passed).toBe(true);
          expect(res.missingPauseDate.calendar.passed).toBe(false);
          expect(res.missingPauseDate.calendar.distinctPictureCount).toBe(3);
          expect(res.missingPauseDate.calendar.commonScaleAligned).toBe(true);
          expect(res.missingPauseDate.calendar.markerCrossedLabelCount).toBe(0);
          expect(res.missingPauseDate.calendar.plotPauseLabelCount).toBe(0);
          expect(res.missingPauseDate.calendar.pauseCaptionOk).toBe(false);
          expect(res.missingPauseDate.schedule.passed).toBe(true);
          expect(res.missingPauseDate.replay.passed).toBe(true);
          expect(res.missingPauseDate.choices.passed).toBe(true);
          expect(res.missingPauseDate.reasons).toEqual(["option:pause-caption-date:All at once"]);

          // Isolated lookalike 8: upload pause caption carries a wrong date (Jan 4) instead of Dec 17 10:00–10:30 AM PST
          expect(res.wrongPauseDate.passed).toBe(false);
          expect(res.wrongPauseDate.lead.passed).toBe(true);
          expect(res.wrongPauseDate.calendar.passed).toBe(false);
          expect(res.wrongPauseDate.calendar.distinctPictureCount).toBe(3);
          expect(res.wrongPauseDate.calendar.commonScaleAligned).toBe(true);
          expect(res.wrongPauseDate.calendar.markerCrossedLabelCount).toBe(0);
          expect(res.wrongPauseDate.calendar.plotPauseLabelCount).toBe(0);
          expect(res.wrongPauseDate.calendar.pauseCaptionOk).toBe(false);
          expect(res.wrongPauseDate.schedule.passed).toBe(true);
          expect(res.wrongPauseDate.replay.passed).toBe(true);
          expect(res.wrongPauseDate.choices.passed).toBe(true);
          expect(res.wrongPauseDate.reasons).toEqual(["option:pause-caption-date:All at once"]);

          // Public-row regression: caption copied directly from decision.json All at once row passes without PST or a red marker note
          expect(res.publicPauseCaption.passed).toBe(true);
          expect(res.publicPauseCaption.reasons).toEqual([]);
          expect(res.publicPauseCaption.hasHorizontalOverflow).toBe(false);
          expect(res.publicPauseCaption.lead.passed).toBe(true);
          expect(res.publicPauseCaption.calendar.passed).toBe(true);
          expect(res.publicPauseCaption.calendar.distinctPictureCount).toBe(3);
          expect(res.publicPauseCaption.calendar.commonScaleAligned).toBe(true);
          expect(res.publicPauseCaption.calendar.markerCrossedLabelCount).toBe(0);
          expect(res.publicPauseCaption.calendar.plotPauseLabelCount).toBe(0);
          expect(res.publicPauseCaption.calendar.pauseCaptionOk).toBe(true);
          expect(res.publicPauseCaption.schedule.passed).toBe(true);
          expect(res.publicPauseCaption.replay.passed).toBe(true);
          expect(res.publicPauseCaption.choices.passed).toBe(true);
        }

        if (reviewMediaDir) {
          const optionLabels = authorDecision.card.options.map((o) => o.label);
          const plans: Array<{
            vp: (typeof viewports)[number];
            variant: ReviewVariant;
            media: ReviewMediaCapture;
          }> = [];
          const expectedFiles: string[] = [];
          for (const vp of viewports) {
            for (const variant of ["working", "decoy"] as const) {
              const media = createReviewMediaCapture(reviewMediaDir, rawVideoDir, base, variant, vp.width);
              if (!media) throw new Error(`Missing media capture plan for ${variant} at ${vp.width}`);
              plans.push({ vp, variant, media });
              const names = reviewMediaFileNames(REVIEW_MEDIA_SLOTS[variant], vp.width);
              expectedFiles.push(names.first, names.full, names.oneFailure, names.video);
            }
          }
          const settled = await Promise.allSettled(
            plans.map(({ vp, variant, media }) =>
              withReadyPage(
                browser,
                `${base}/${variant}`,
                vp,
                (page) => walkRolloutForReviewMedia(page, vp, optionLabels, media),
                media,
              ),
            ),
          );
          const failures = settled.flatMap((entry) => (entry.status === "rejected" ? [entry.reason] : []));
          if (failures.length === 1) throw failures[0];
          if (failures.length > 1) {
            throw new AggregateError(failures, `${failures.length} review media captures failed`);
          }
          for (const name of expectedFiles) {
            const size = statSync(join(reviewMediaDir, name)).size;
            if (size <= 0) throw new Error(`Review media file is empty: ${name}`);
          }
          console.log(
            `[rollout-review-media] mapping: a=working b=decoy | files=${expectedFiles.join(",")}`,
          );
        }
      } finally {
        server.stop(true);
        if (rawVideoDir) rmSync(rawVideoDir, { recursive: true, force: true });
      }
    },
    180_000,
  );
});

describeNumericLeadChecks("rollout", () => {
  const grading = buildHeldOutRolloutGrading(loadDecisionGrading("eval-rollout"));
  const allAtOncePatterns = grading.leadChecks.switchConditions[0]?.conditionPatterns ?? [];
  const copyText = "Attachment transfer is at 99.97% of 2,400,000 files, so only the switch is left.";
  const switchText =
    "Switch to All at once if the cutoff moves before Tue Jan 12, 10 AM or you expect 3+ median failures (2+ slowest).";
  return [
    { label: "copyComplete", token: "99.97%", nearMiss: "199.97%", check: grading.leadChecks.copyComplete, validText: copyText },
    {
      label: "switchConditions[0].conditionPatterns[1]",
      token: "3+ median failures",
      nearMiss: "1.3+ median failures",
      check: patternAt(allAtOncePatterns, 1, "switchConditions[0].conditionPatterns"),
      validText: switchText,
    },
    {
      label: "switchConditions[0].conditionPatterns[1]",
      token: "3+ median failures",
      nearMiss: "v3+ median failures",
      check: patternAt(allAtOncePatterns, 1, "switchConditions[0].conditionPatterns"),
      validText: switchText,
    },
    {
      label: "switchConditions[0].conditionPatterns[2]",
      token: "2+ slowest",
      nearMiss: "1.2+ slowest",
      check: patternAt(allAtOncePatterns, 2, "switchConditions[0].conditionPatterns"),
      validText: switchText,
    },
    {
      label: "switchConditions[0].conditionPatterns[2]",
      token: "2+ slowest",
      nearMiss: "v2+ slowest",
      check: patternAt(allAtOncePatterns, 2, "switchConditions[0].conditionPatterns"),
      validText: switchText,
    },
  ];
});

describe("rollout start mismatch diagnosis", () => {
  test("reports whether innerText, PNG, or both differ with compact text and byte details", () => {
    const baseText = "Plan title\nRecommended: Staged\nDate: Jan 12";
    const baseShot = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);

    const same = compareStartSnapshots("390x844 touch", "decoy", { initialText: baseText, initialShot: baseShot }, {
      initialText: baseText,
      initialShot: Buffer.from(baseShot),
    });
    expect(same).toEqual({ identical: true, textIdentical: true, pngIdentical: true, detail: null });

    const textOnly = compareStartSnapshots(
      "390x844 touch",
      "decoy",
      { initialText: baseText, initialShot: baseShot },
      { initialText: "Plan title\nRecommended: All at once\nDate: Jan 12", initialShot: Buffer.from(baseShot) },
    );
    expect(textOnly.identical).toBe(false);
    expect(textOnly.textIdentical).toBe(false);
    expect(textOnly.pngIdentical).toBe(true);
    expect(textOnly.detail).not.toBeNull();
    expect(textOnly.detail!).toContain("differ=[innerText]");
    expect(textOnly.detail!).toContain('L2:"Recommended: Staged"!="Recommended: All at once"');
    expect(textOnly.detail!).toContain("firstDiff@24");
    expect(textOnly.detail!).toContain("png=same(bytes=6)");

    const pngOnly = compareStartSnapshots(
      "390x844 touch",
      "decoy",
      { initialText: baseText, initialShot: baseShot },
      { initialText: baseText, initialShot: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0b, 0x1a]) },
    );
    expect(pngOnly.identical).toBe(false);
    expect(pngOnly.textIdentical).toBe(true);
    expect(pngOnly.pngIdentical).toBe(false);
    expect(pngOnly.detail).not.toBeNull();
    expect(pngOnly.detail!).toContain("differ=[PNG]");
    expect(pngOnly.detail!).toContain("innerText=same(chars=43)");
    expect(pngOnly.detail!).toContain("bytes=6vs7");
    expect(pngOnly.detail!).toContain("sha256=");
    expect(pngOnly.detail!).toContain("firstDiffByte=5 working=0x0a other=0x0b");

    const both = compareStartSnapshots(
      "390x844 touch",
      "wrong-verdict",
      { initialText: baseText, initialShot: baseShot },
      { initialText: `${baseText}\nExtra line`, initialShot: Buffer.from([0x89, 0x50, 0x4e, 0x47]) },
    );
    expect(both.identical).toBe(false);
    expect(both.detail).not.toBeNull();
    expect(both.detail!).toContain("differ=[innerText, PNG]");
    expect(both.detail!).toContain('L4:<missing>!="Extra line"');
    expect(both.detail!).toContain("bytes=6vs4");
    expect(both.detail!).toContain("firstDiffByte=4 working=0x0d other=eof");
  });
});
