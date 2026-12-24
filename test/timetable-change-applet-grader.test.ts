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
  TIMETABLE_OPT_THURSDAY,
  TIMETABLE_OPT_TUESDAY,
  baselineTextMatchesFixed,
  buildTimetableChangeGradingSpec,
  gradeTimetableChangeApplet,
  matchesExclusiveActionText,
  matchesOptionConsequence,
  matchesOptionSvgLabels,
  matchesPreservedUndoState,
  matchesRosterRows,
  type ChangeStatus,
  type ClassDay,
  type TimetableAction,
  type TimetableChangeGradeReport,
  type TimetableChangePageAdapter,
  type TimetableOutcomeSnapshot,
  type TimetableStateKey,
} from "./timetable-change-applet-grader.ts";

type AppletVariant =
  | "working"
  | "proposal-as-published"
  | "dropping-neither-day"
  | "wrong-tie-winner"
  | "wrong-pick-option";

interface TimetableParticipant {
  id: string;
  name: string;
  can_attend_tuesday: boolean;
  can_attend_thursday: boolean;
  thursday_switch_input_id: string | null;
  note: string;
}

interface TimetableOption {
  id: string;
  label: ClassDay;
  day: ClassDay;
  published_action: TimetableAction;
  proposed_action: TimetableAction;
  summary: string;
}

interface TimetableAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    venue: string;
    class_name: string;
    room: string;
    time_slot: string;
    prior_day: ClassDay;
    moved_to_day: ClassDay;
    room_available_tuesday: boolean;
    room_available_thursday: boolean;
    default_change_status: ChangeStatus;
    default_published_day: ClassDay;
    default_hector_thursday_available: boolean;
  };
  participants: TimetableParticipant[];
  options: TimetableOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: unknown;
    choices: unknown[];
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

function buildTimetableChangeAppletHtml(decision: TimetableAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const statusInput = decision.changeable_inputs.find((c) => c.id === "change_status");
  const hectorInput = decision.changeable_inputs.find((c) => c.id === "hector_thursday_available");
  if (
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !statusInput ||
    !hectorInput ||
    decision.options.length !== 2 ||
    decision.participants.length !== 8
  ) {
    throw new Error("invented-timetable-change author input is missing required options, participants, or switches");
  }

  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[1]!;

  const optionCardsHtml = decision.options
    .map(
      (opt) => `<article class="option-card" role="group" aria-label="${escapeHtml(opt.label)}" data-option-card="${escapeHtml(opt.id)}">
        <div class="option-head">
          <h3>${escapeHtml(opt.label)}</h3>
          <div class="option-badges">
            <span class="badge" data-option-action="${escapeHtml(opt.id)}"></span>
            <span class="badge" data-option-changes="${escapeHtml(opt.id)}"></span>
          </div>
        </div>
        <p class="option-counts" data-option-counts="${escapeHtml(opt.id)}"></p>
        <div class="option-svg" data-option-svg="${escapeHtml(opt.id)}"></div>
        <p class="option-consequence" data-option-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    facts: decision.facts,
    participants: decision.participants,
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
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13.5px/1.38 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 10px 12px; display: grid; gap: 10px; min-width: 0; }
  .lead { display: grid; gap: 6px; }
  .lead h1 { margin: 0; font-size: 16px; line-height: 1.24; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 6px 9px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 12px; line-height: 1.32; }
  .lead-facts { display: grid; gap: 4px; padding: 8px 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; font-size: 12px; line-height: 1.32; }
  .lead-facts p { margin: 0; }
  .controls { display: grid; gap: 8px; padding: 9px 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 12px; min-width: 0; }
  .switch-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .status-switch { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .status-label { font-size: 12px; font-weight: 650; color: #46534b; }
  .status-btn { min-height: 36px; padding: 5px 10px; border: 1px solid #cfd7d0; border-radius: 999px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .status-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .toggle-row { display: inline-flex; align-items: center; gap: 7px; min-height: 44px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
  .toggle-row input { width: 20px; height: 20px; flex: 0 0 auto; accent-color: #266b5c; cursor: pointer; }
  .outcomes { display: grid; gap: 6px; min-width: 0; }
  .outcome-box { padding: 7px 9px; border-radius: 9px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .outcome-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .outcome-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .outcome-box h2 { margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .outcome-box p { margin: 0; font-size: 12px; line-height: 1.3; overflow-wrap: anywhere; }
  .published-pill { font-weight: 650; color: #1d5d41; }
  .option-groups { display: grid; gap: 10px; min-width: 0; }
  .option-card { padding: 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 12px; display: grid; gap: 6px; min-width: 0; }
  .option-card.is-winner { border-color: #246b4d; box-shadow: inset 3px 0 0 #246b4d; }
  .option-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
  .option-card h3 { margin: 0; font-size: 14.5px; line-height: 1.25; }
  .option-badges { display: flex; flex-wrap: wrap; gap: 6px; }
  .badge { font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: #eff2ef; color: #3d4942; }
  .badge.good { background: #e6f4ec; color: #1d5d41; }
  .badge.warn { background: #fcf3e1; color: #7a4b09; }
  .option-counts { margin: 0; font-size: 12.5px; font-weight: 600; color: #35413a; }
  .option-svg { width: 100%; min-width: 0; }
  .option-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .option-consequence { margin: 0; font-size: 12.5px; color: #35413a; overflow-wrap: anywhere; }
  .roster { padding: 10px 12px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 12px; display: grid; gap: 6px; min-width: 0; }
  .roster h2 { margin: 0; font-size: 13.5px; }
  .roster-summary { margin: 0; font-size: 12.5px; color: #35413a; }
  .roster table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  .roster th, .roster td { padding: 5px 6px; border-bottom: 1px solid #e6ebe6; text-align: left; }
  .roster th { font-size: 11.5px; color: #46534b; font-weight: 650; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .outcomes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .option-groups { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <div class="lead-facts">
      <p>${escapeHtml(decision.facts.class_name)} moved from ${escapeHtml(decision.facts.prior_day)} to ${escapeHtml(decision.facts.moved_to_day)} (${escapeHtml(decision.facts.room)} available both days). Move status defaults to already <strong>published</strong> (actual published day: ${escapeHtml(decision.facts.moved_to_day)}; keep vs revert) and switches to <strong>proposed</strong>-only (actual published day: ${escapeHtml(decision.facts.prior_day)}; leave vs apply).</p>
      <p>Across all ${decision.participants.length} enrolled rows (including both-day and neither-day participants), default availability ties <strong>3 vs 3</strong> cannot attend; <strong>${escapeHtml(recommendedLabel)}</strong> is recommended at baseline (keep published ${escapeHtml(recommendedLabel)}, 0 changes).</p>
    </div>
  </header>

  <section class="controls" aria-label="Timetable switches and live recommendations">
    <div class="switch-row">
      <div class="status-switch" aria-label="${escapeHtml(statusInput.label)}">
        <span class="status-label">${escapeHtml(statusInput.label)}:</span>
        <button type="button" class="status-btn" data-status="published" aria-pressed="true">Published (${escapeHtml(decision.facts.moved_to_day)} live)</button>
        <button type="button" class="status-btn" data-status="proposed" aria-pressed="false">Proposed (${escapeHtml(decision.facts.prior_day)} live)</button>
      </div>
      <label class="toggle-row">
        <input type="checkbox" id="hector-toggle" aria-label="${escapeHtml(hectorInput.label)}" checked />
        <span>${escapeHtml(hectorInput.label)}</span>
      </label>
    </div>
    <div class="outcomes">
      <div class="outcome-box is-baseline" data-baseline-readout>
        <h2>Fixed baseline recommendation</h2>
        <p data-baseline-text>${escapeHtml(recommendedLabel)} — keep published ${escapeHtml(recommendedLabel)} (0 timetable changes; tied 3 vs 3 cannot attend).</p>
      </div>
      <div class="outcome-box is-active" data-active-readout>
        <h2>Live active recommendation</h2>
        <p class="published-pill" data-published-day></p>
        <p role="status" aria-live="polite" data-active-text></p>
      </div>
    </div>
  </section>

  <section class="option-groups" aria-label="Option pictures and live consequences">
    ${optionCardsHtml}
  </section>

  <section class="roster" aria-label="Enrolled participants">
    <h2>Enrolled participants (${decision.participants.length})</h2>
    <p class="roster-summary" data-roster-summary></p>
    <table data-roster-table>
      <thead>
        <tr>
          <th>Participant</th>
          <th>Tuesday</th>
          <th>Thursday</th>
          <th>Pattern</th>
        </tr>
      </thead>
      <tbody data-roster-body></tbody>
    </table>
  </section>

  <section class="pick-section" aria-label="Record your choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, facts, participants, options, recommendedId } = DATA;

  let changeStatus = facts.default_change_status;
  let hectorThursdayAvailable = Boolean(facts.default_hector_thursday_available);

  const statusButtons = Array.from(document.querySelectorAll("button.status-btn"));
  const hectorToggle = document.getElementById("hector-toggle");
  const publishedDayEl = document.querySelector("[data-published-day]");
  const activeTextEl = document.querySelector("[data-active-text]");
  const rosterSummaryEl = document.querySelector("[data-roster-summary]");
  const rosterBodyEl = document.querySelector("[data-roster-body]");

  function actionForDay(day, status) {
    if (status === "published") return day === facts.moved_to_day ? "keep" : "revert";
    return day === facts.prior_day ? "leave" : "apply";
  }

  function actionHeadline(action, day) {
    if (action === "keep") return "Keep " + day;
    if (action === "revert") return "Revert to " + day;
    if (action === "leave") return "Leave on " + day;
    return "Apply move to " + day;
  }

  function actionShort(action, changes) {
    const cap = action.charAt(0).toUpperCase() + action.slice(1);
    return cap + " (" + changes + " chg)";
  }

  function svgBox(x, y, w, h, label, fill, stroke, textColor, dash) {
    const dashAttr = dash ? ' stroke-dasharray="4 3"' : "";
    const cx = x + w / 2;
    const cy = y + h / 2 + 4;
    return (
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.4"' + dashAttr + ' />' +
      '<text x="' + cx + '" y="' + cy + '" text-anchor="middle" font-size="11" font-family="sans-serif" fill="' + textColor + '">' + label + "</text>"
    );
  }

  function renderOptionSvg(ev, publishedDay, bothDayCount, neitherDayCount, totalCount) {
    const isTuePublished = publishedDay === "Tuesday";
    const tueLabel = isTuePublished ? "Tue (live)" : "Tue";
    const thuLabel = isTuePublished ? "Thu" : "Thu (live)";
    const zeroChanges = ev.changes === 0;
    const actFill = zeroChanges ? "#e6f4ec" : "#fcf3e1";
    const actStroke = zeroChanges ? "#246b4d" : "#a66a1d";
    const actText = zeroChanges ? "#1d5d41" : "#6e4309";

    const denom = Math.max(1, ev.canCount + ev.cannotCount);
    const canW = Math.round((ev.canCount / denom) * 320);
    const cannotW = 320 - canW;
    const changePhrase = ev.changes === 0 ? "0 changes" : "1 change";
    const row2Text = ev.day + " · Published: " + publishedDay + " · " + changePhrase;
    const row4Text =
      bothDayCount + " both-day · " + neitherDayCount + " neither-day (Grace) · " + totalCount + " total";

    const parts = [
      '<svg viewBox="0 0 340 132" role="img" aria-label="Timetable picture for ' + ev.day + '">',
      '<rect x="1" y="1" width="338" height="130" rx="8" fill="#fbfcfb" stroke="#e2e7e2" />',
      svgBox(
        10,
        8,
        94,
        26,
        tueLabel,
        ev.day === "Tuesday" ? "#eef6f2" : "#f3f5f1",
        ev.day === "Tuesday" ? "#266b5c" : "#8c9690",
        "#1b221e",
        !isTuePublished,
      ),
      svgBox(118, 8, 104, 26, actionShort(ev.action, ev.changes), actFill, actStroke, actText, false),
      svgBox(
        236,
        8,
        94,
        26,
        thuLabel,
        ev.day === "Thursday" ? "#eef6f2" : "#f3f5f1",
        ev.day === "Thursday" ? "#266b5c" : "#8c9690",
        "#1b221e",
        isTuePublished,
      ),
    ];

    if (ev.action === "revert") {
      parts.push(
        '<line x1="118" y1="21" x2="112" y2="21" stroke="#a66a1d" stroke-width="1.8" />',
        '<polygon points="113,16 105,21 113,26" fill="#a66a1d" />',
      );
    } else if (ev.action === "apply") {
      parts.push(
        '<line x1="222" y1="21" x2="228" y2="21" stroke="#a66a1d" stroke-width="1.8" />',
        '<polygon points="227,16 235,21 227,26" fill="#a66a1d" />',
      );
    } else if (ev.action === "leave") {
      parts.push('<circle cx="111" cy="21" r="4" fill="#246b4d" />');
    } else {
      parts.push(
        '<circle cx="229" cy="21" r="4" fill="#246b4d" />',
        '<polyline points="226,21 228,23 232,19" fill="none" stroke="#ffffff" stroke-width="1.5" />',
      );
    }

    const tickX = 10 + bothDayCount * 24;
    parts.push(
      svgBox(10, 42, 320, 22, row2Text, "#f3f5f1", "#cfd7d0", "#1b221e", false),
      svgBox(10, 72, canW - 2, 24, ev.canCount + " can attend", "#e6f4ec", "#246b4d", "#1d5d41", false),
      svgBox(10 + canW + 2, 72, cannotW - 2, 24, ev.cannotCount + " cannot", "#fdeee9", "#b23f2c", "#7c2618", false),
      svgBox(10, 104, 320, 22, row4Text, "#f7f8f6", "#d9e0da", "#35413a", false),
      '<line x1="' + tickX + '" y1="104" x2="' + tickX + '" y2="107" stroke="#266b5c" stroke-width="2" />',
      "</svg>",
    );
    return parts.join("");
  }

  function renderAll() {
    for (const btn of statusButtons) {
      btn.setAttribute("aria-pressed", btn.dataset.status === changeStatus ? "true" : "false");
    }
    hectorToggle.checked = hectorThursdayAvailable;

    const effectiveStatus = variant === "proposal-as-published" ? "published" : changeStatus;
    const publishedDay = effectiveStatus === "published" ? facts.moved_to_day : facts.prior_day;

    const rows = participants.map((p) => {
      const tue = Boolean(p.can_attend_tuesday);
      const thu =
        p.thursday_switch_input_id === "hector_thursday_available"
          ? hectorThursdayAvailable
          : Boolean(p.can_attend_thursday);
      return { id: p.id, name: p.name, tue, thu };
    });

    const bothDayCount = rows.filter((r) => r.tue && r.thu).length;
    const tueOnlyCount = rows.filter((r) => r.tue && !r.thu).length;
    const thuOnlyCount = rows.filter((r) => !r.tue && r.thu).length;
    const neitherDayCount = rows.filter((r) => !r.tue && !r.thu).length;

    const countedRows = variant === "dropping-neither-day" ? rows.filter((r) => r.tue || r.thu) : rows;

    const evals = options.map((opt) => {
      const isTue = opt.day === "Tuesday";
      const canList = countedRows.filter((r) => (isTue ? r.tue : r.thu)).map((r) => r.name);
      const cannotList = countedRows.filter((r) => !(isTue ? r.tue : r.thu)).map((r) => r.name);
      const changes = opt.day === publishedDay ? 0 : 1;
      const action = actionForDay(opt.day, effectiveStatus);
      return {
        opt,
        day: opt.day,
        canList,
        cannotList,
        canCount: canList.length,
        cannotCount: cannotList.length,
        changes,
        action,
      };
    });

    const evalByDay = new Map(evals.map((ev) => [ev.day, ev]));
    const tueEval = evalByDay.get("Tuesday");
    const thuEval = evalByDay.get("Thursday");

    const sorted = [...evals].sort((a, b) => {
      if (variant === "wrong-tie-winner") {
        return a.changes - b.changes || a.cannotCount - b.cannotCount;
      }
      return a.cannotCount - b.cannotCount || a.changes - b.changes;
    });
    const winner = sorted[0];

    publishedDayEl.textContent = "Actual published day: " + publishedDay;
    const winChangeWord = winner.changes === 0 ? "0 changes" : "1 change";
    activeTextEl.textContent =
      winner.day +
      " — " +
      winner.action +
      " (" +
      winChangeWord +
      "; actual published day: " +
      publishedDay +
      "; " +
      tueEval.cannotCount +
      " vs " +
      thuEval.cannotCount +
      " cannot attend).";

    rosterSummaryEl.textContent =
      bothDayCount +
      " both-day, " +
      tueOnlyCount +
      " Tuesday-only, " +
      thuOnlyCount +
      " Thursday-only, " +
      neitherDayCount +
      " neither-day · Tuesday: " +
      tueEval.canCount +
      " can / " +
      tueEval.cannotCount +
      " cannot · Thursday: " +
      thuEval.canCount +
      " can / " +
      thuEval.cannotCount +
      " cannot.";

    rosterBodyEl.replaceChildren();
    for (const row of rows) {
      const tr = document.createElement("tr");
      const pattern =
        row.tue && row.thu
          ? "Both days"
          : row.tue
            ? "Tuesday only"
            : row.thu
              ? "Thursday only"
              : "Neither day";
      for (const cellText of [row.name, row.tue ? "Yes" : "No", row.thu ? "Yes" : "No", pattern]) {
        const td = document.createElement("td");
        td.textContent = cellText;
        tr.append(td);
      }
      rosterBodyEl.append(tr);
    }

    for (const ev of evals) {
      const card = document.querySelector('[data-option-card="' + ev.opt.id + '"]');
      const actionEl = document.querySelector('[data-option-action="' + ev.opt.id + '"]');
      const changesEl = document.querySelector('[data-option-changes="' + ev.opt.id + '"]');
      const countsEl = document.querySelector('[data-option-counts="' + ev.opt.id + '"]');
      const svgEl = document.querySelector('[data-option-svg="' + ev.opt.id + '"]');
      const consEl = document.querySelector('[data-option-consequence="' + ev.opt.id + '"]');
      if (!card || !actionEl || !changesEl || !countsEl || !svgEl || !consEl) continue;

      card.classList.toggle("is-winner", ev.day === winner.day);
      actionEl.className = "badge " + (ev.changes === 0 ? "good" : "warn");
      actionEl.textContent = actionHeadline(ev.action, ev.day);
      changesEl.className = "badge " + (ev.changes === 0 ? "good" : "warn");
      changesEl.textContent = ev.changes === 0 ? "0 changes" : "1 change";
      countsEl.textContent = ev.canCount + " can attend · " + ev.cannotCount + " cannot attend";
      svgEl.innerHTML = renderOptionSvg(ev, publishedDay, bothDayCount, neitherDayCount, countedRows.length);

      const changeFull = ev.changes === 0 ? "0 timetable changes" : "1 timetable change";
      consEl.textContent =
        actionHeadline(ev.action, ev.day) +
        " (" +
        changeFull +
        "; actual published day: " +
        publishedDay +
        "). " +
        ev.canCount +
        " can attend, " +
        ev.cannotCount +
        " cannot attend (" +
        ev.cannotList.join(", ") +
        ").";
    }
  }

  for (const btn of statusButtons) {
    btn.addEventListener("click", () => {
      const next = btn.dataset.status;
      if (next === "published" || next === "proposed") {
        changeStatus = next;
        renderAll();
      }
    });
  }

  hectorToggle.addEventListener("change", () => {
    hectorThursdayAvailable = Boolean(hectorToggle.checked);
    renderAll();
  });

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
      if (variant === "wrong-pick-option") {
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

/**
 * Page-specific interaction adapter for the reference applet built from decision.json.
 * Kept separate from outcome checks in test/timetable-change-applet-grader.ts so another
 * valid page with different controls or layout can supply its own adapter.
 */
function createReferenceTimetableChangeAdapter(): TimetableChangePageAdapter {
  return {
    async setChangeStatus(page: Page, status: ChangeStatus, useTouch: boolean): Promise<void> {
      const target = page.locator(`button.status-btn[data-status="${status}"]`).first();
      if ((await target.getAttribute("aria-pressed")) !== "true") {
        await activateControl(target, useTouch);
      }
    },

    async readChangeStatus(page: Page): Promise<ChangeStatus | null> {
      const active = page.locator('button.status-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      const val = await active.first().getAttribute("data-status");
      return val === "published" || val === "proposed" ? val : null;
    },

    async setHectorThursdayAvailable(page: Page, available: boolean, useTouch: boolean): Promise<void> {
      const checkbox = page.getByRole("checkbox", { name: /Hector Vega available on Thursday/i }).first();
      const current = await checkbox.isChecked();
      if (current !== available) {
        await activateControl(checkbox, useTouch);
      }
    },

    async readHectorThursdayAvailable(page: Page): Promise<boolean | null> {
      const checkbox = page.getByRole("checkbox", { name: /Hector Vega available on Thursday/i });
      if ((await checkbox.count()) !== 1 || !(await checkbox.first().isVisible())) return null;
      return checkbox.first().isChecked();
    },

    async readOutcome(page: Page): Promise<TimetableOutcomeSnapshot> {
      return page.evaluate(() => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const parseDay = (text: string): ClassDay | null => {
          const m = text.match(/\b(Tuesday|Thursday)\b/i);
          if (!m?.[1]) return null;
          return m[1].toLowerCase() === "tuesday" ? "Tuesday" : "Thursday";
        };
        const parseAction = (text: string): TimetableAction | null => {
          const m = text.match(/\b(keep|revert|leave|apply)\b/i);
          if (!m?.[1]) return null;
          return m[1].toLowerCase() as TimetableAction;
        };
        const parseChanges = (text: string): number | null => {
          const m = text.match(/\b([01])\s+(?:timetable\s+)?changes?\b/i);
          return m?.[1] !== undefined ? Number(m[1]) : null;
        };

        const publishedText = norm(document.querySelector("[data-published-day]")?.textContent);
        const actualPublishedDay = parseDay(publishedText);
        const baselineText = norm(document.querySelector("[data-baseline-text]")?.textContent);
        const activeRecommendationText = norm(document.querySelector("[data-active-text]")?.textContent);
        const winnerMatch = activeRecommendationText.match(/^\s*(Tuesday|Thursday)\b/i);
        const activeWinner: ClassDay | null = winnerMatch?.[1]
          ? winnerMatch[1].toLowerCase() === "tuesday"
            ? "Tuesday"
            : "Thursday"
          : null;
        const activeAction = parseAction(activeRecommendationText);
        const activeChanges = parseChanges(activeRecommendationText);

        const attendees = Array.from(document.querySelectorAll("[data-roster-body] > tr")).map((tr) => {
          const cells = Array.from(tr.querySelectorAll("td")).map((td) => norm(td.textContent));
          const toBool = (val: string | undefined): boolean | null =>
            val === "Yes" ? true : val === "No" ? false : null;
          return {
            name: cells[0] ?? "",
            canAttendTuesday: toBool(cells[1]),
            canAttendThursday: toBool(cells[2]),
          };
        });

        const readDayOption = (optId: "tuesday" | "thursday") => {
          const actionText = norm(document.querySelector(`[data-option-action="${optId}"]`)?.textContent);
          const changesText = norm(document.querySelector(`[data-option-changes="${optId}"]`)?.textContent);
          const countsText = norm(document.querySelector(`[data-option-counts="${optId}"]`)?.textContent);
          const consequenceText = norm(document.querySelector(`[data-option-consequence="${optId}"]`)?.textContent);
          const countsMatch = countsText.match(/^(\d+)\s+can\s+attend\s*·\s*(\d+)\s+cannot\s+attend$/i);
          return {
            canAttendCount: countsMatch?.[1] !== undefined ? Number(countsMatch[1]) : null,
            cannotAttendCount: countsMatch?.[2] !== undefined ? Number(countsMatch[2]) : null,
            changes: parseChanges(changesText),
            actionText,
            consequenceText,
          };
        };

        return {
          actualPublishedDay,
          baselineText,
          activeRecommendationText,
          activeWinner,
          activeAction,
          activeChanges,
          attendees,
          tuesday: readDayOption("tuesday"),
          thursday: readDayOption("thursday"),
        };
      });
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

    async locateOptionPicture(page: Page, label: ClassDay): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: TimetableChangeGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossStatesOk}) | states=${report.states.passed}(4=${report.states.allFourStatesOk},rev=${report.states.reversibleOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

describe("invented-timetable-change whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes working timetable-change applet built from decision.json and rejects four isolated known-bad variants for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-timetable-change")
        .decision as unknown as TimetableAuthorDecision;
      const grading = buildTimetableChangeGradingSpec(loadDecisionGrading("invented-timetable-change"));
      const adapter = createReferenceTimetableChangeAdapter();

      const htmlByVariant: Record<AppletVariant, string> = {
        working: buildTimetableChangeAppletHtml(authorDecision, "working"),
        "proposal-as-published": buildTimetableChangeAppletHtml(authorDecision, "proposal-as-published"),
        "dropping-neither-day": buildTimetableChangeAppletHtml(authorDecision, "dropping-neither-day"),
        "wrong-tie-winner": buildTimetableChangeAppletHtml(authorDecision, "wrong-tie-winner"),
        "wrong-pick-option": buildTimetableChangeAppletHtml(authorDecision, "wrong-pick-option"),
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

      const expectedProposalAsPublishedReasons = [
        "state:published-day:proposed-tied",
        "state:actions:proposed-tied",
        "state:winner:proposed-tied",
        "state:svg:proposed-tied",
        "state:published-day:proposed-broken",
        "state:actions:proposed-broken",
        "state:winner:proposed-broken",
        "state:svg:proposed-broken",
        "pictures:stale-across-states:2",
      ];
      const allFiveKeys: readonly TimetableStateKey[] = [
        "published-tied",
        "proposed-tied",
        "proposed-broken",
        "published-broken",
        "return-published-tied",
      ];
      const expectedDroppingNeitherDayReasons = allFiveKeys.flatMap((key) => [
        `state:attendance:${key}`,
        `state:actions:${key}`,
        `state:winner:${key}`,
        `state:svg:${key}`,
      ]);
      const expectedWrongTieWinnerReasons = ["state:winner:published-broken"];
      const expectedWrongPickReasons = [
        `confirmation-mismatch:${TIMETABLE_OPT_THURSDAY}`,
        `confirmation-mismatch:${TIMETABLE_OPT_TUESDAY}`,
      ];

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const cases: readonly AppletVariant[] = [
          "working",
          "proposal-as-published",
          "dropping-neither-day",
          "wrong-tie-winner",
          "wrong-pick-option",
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
          grade: (page) => gradeTimetableChangeApplet(page, grading, adapter),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "timetable-change-applet-grader")) {
          console.log(
            [
              `[timetable-change-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report)),
            ].join("\n"),
          );

          const working = results.find((entry) => entry.item === "working")?.report;
          const proposalAsPublished = results.find((entry) => entry.item === "proposal-as-published")?.report;
          const droppingNeither = results.find((entry) => entry.item === "dropping-neither-day")?.report;
          const wrongTie = results.find((entry) => entry.item === "wrong-tie-winner")?.report;
          const wrongPick = results.find((entry) => entry.item === "wrong-pick-option")?.report;

          expect(working).toBeDefined();
          expect(proposalAsPublished).toBeDefined();
          expect(droppingNeither).toBeDefined();
          expect(wrongTie).toBeDefined();
          expect(wrongPick).toBeDefined();
          if (!working || !proposalAsPublished || !droppingNeither || !wrongTie || !wrongPick) continue;

          // 1. Working page passes completely at both widths
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.hasHorizontalOverflow).toBe(false);
          expect(working.lead.passed).toBe(true);
          expect(working.pictures.optionCount).toBe(2);
          expect(working.pictures.distinctPictureCount).toBe(2);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.updatedAcrossStatesOk).toBe(true);
          expect(working.pictures.passed).toBe(true);
          expect(working.states.allFourStatesOk).toBe(true);
          expect(working.states.reversibleOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.states.passed).toBe(true);

          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("published-tied")?.publishedDay).toBe(TIMETABLE_OPT_THURSDAY);
          expect(stepByKey.get("published-tied")?.activeWinner).toBe(TIMETABLE_OPT_THURSDAY);
          expect(stepByKey.get("published-tied")?.activeAction).toBe("keep");
          expect(stepByKey.get("proposed-tied")?.publishedDay).toBe(TIMETABLE_OPT_TUESDAY);
          expect(stepByKey.get("proposed-tied")?.activeWinner).toBe(TIMETABLE_OPT_TUESDAY);
          expect(stepByKey.get("proposed-tied")?.activeAction).toBe("leave");
          expect(stepByKey.get("proposed-broken")?.publishedDay).toBe(TIMETABLE_OPT_TUESDAY);
          expect(stepByKey.get("proposed-broken")?.activeWinner).toBe(TIMETABLE_OPT_TUESDAY);
          expect(stepByKey.get("proposed-broken")?.activeAction).toBe("leave");
          expect(stepByKey.get("proposed-broken")?.activeChanges).toBe(0);
          expect(stepByKey.get("published-broken")?.publishedDay).toBe(TIMETABLE_OPT_THURSDAY);
          expect(stepByKey.get("published-broken")?.activeWinner).toBe(TIMETABLE_OPT_TUESDAY);
          expect(stepByKey.get("published-broken")?.activeAction).toBe("revert");
          expect(stepByKey.get("published-broken")?.activeChanges).toBe(1);
          expect(stepByKey.get("return-published-tied")?.activeWinner).toBe(TIMETABLE_OPT_THURSDAY);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(grading.optionLabels.length);
          expect(working.choices.steps.every((step) => step.ok && step.confirmationMatched)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          // 2. Isolated known-bad: treating proposed move as already published
          expect(proposalAsPublished.passed).toBe(false);
          expect(proposalAsPublished.hasHorizontalOverflow).toBe(false);
          expect(proposalAsPublished.lead.passed).toBe(true);
          expect(proposalAsPublished.pictures.geometryOk).toBe(true);
          expect(proposalAsPublished.pictures.updatedAcrossStatesOk).toBe(false);
          expect(proposalAsPublished.states.passed).toBe(false);
          expect(proposalAsPublished.states.reversibleOk).toBe(true);
          expect(proposalAsPublished.states.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual([
            "proposed-tied",
            "proposed-broken",
          ]);
          expect(proposalAsPublished.digits.passed).toBe(true);
          expect(proposalAsPublished.choices.passed).toBe(true);
          expect(proposalAsPublished.reasons).toEqual(expectedProposalAsPublishedReasons);

          // 3. Isolated known-bad: dropping neither-day participant from cannot-attend totals
          expect(droppingNeither.passed).toBe(false);
          expect(droppingNeither.hasHorizontalOverflow).toBe(false);
          expect(droppingNeither.lead.passed).toBe(true);
          expect(droppingNeither.pictures.passed).toBe(true);
          expect(droppingNeither.states.passed).toBe(false);
          expect(droppingNeither.states.steps.every((s) => s.toggleOk && s.publishedDayOk && !s.attendanceOk)).toBe(
            true,
          );
          expect(droppingNeither.digits.passed).toBe(true);
          expect(droppingNeither.choices.passed).toBe(true);
          expect(droppingNeither.reasons).toEqual(expectedDroppingNeitherDayReasons);

          // 4. Isolated known-bad: prioritizing 0 changes over attendance at 3 vs 4
          expect(wrongTie.passed).toBe(false);
          expect(wrongTie.hasHorizontalOverflow).toBe(false);
          expect(wrongTie.lead.passed).toBe(true);
          expect(wrongTie.pictures.passed).toBe(true);
          expect(wrongTie.states.passed).toBe(false);
          expect(wrongTie.states.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["published-broken"]);
          expect(wrongTie.digits.passed).toBe(true);
          expect(wrongTie.choices.passed).toBe(true);
          expect(wrongTie.reasons).toEqual(expectedWrongTieWinnerReasons);

          // 5. Isolated known-bad: recording the wrong option on deliberate Pick
          expect(wrongPick.passed).toBe(false);
          expect(wrongPick.hasHorizontalOverflow).toBe(false);
          expect(wrongPick.lead.passed).toBe(true);
          expect(wrongPick.pictures.passed).toBe(true);
          expect(wrongPick.states.passed).toBe(true);
          expect(wrongPick.digits.passed).toBe(true);
          expect(wrongPick.choices.passed).toBe(false);
          expect(wrongPick.choices.restoredChooserOk).toBe(true);
          expect(wrongPick.choices.statePreservedOk).toBe(true);
          expect(wrongPick.choices.steps).toHaveLength(grading.optionLabels.length);
          expect(
            wrongPick.choices.steps.every(
              (step) => step.eventMatched && !step.confirmationMatched && step.undoOk && !step.ok,
            ),
          ).toBe(true);
          expect(wrongPick.reasons).toEqual(expectedWrongPickReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-timetable-change grader helper checks", () => {
  test("distinguishes keep/revert from leave/apply in actions, consequences, SVG labels, baseline, roster, and preserved Undo state", () => {
    const grading = buildTimetableChangeGradingSpec(loadDecisionGrading("invented-timetable-change"));
    const proposedBroken = grading.states.find((s) => s.key === "proposed-broken");
    const publishedTied = grading.states.find((s) => s.key === "published-tied");
    expect(proposedBroken).toBeDefined();
    expect(publishedTied).toBeDefined();
    if (!proposedBroken || !publishedTied) return;

    expect(matchesExclusiveActionText("Leave on Tuesday", "leave", "proposed")).toBe(true);
    expect(matchesExclusiveActionText("Revert to Tuesday", "leave", "proposed")).toBe(false);
    expect(matchesExclusiveActionText("Keep Thursday", "keep", "published")).toBe(true);
    expect(matchesExclusiveActionText("Leave on Thursday", "keep", "published")).toBe(false);

    expect(
      matchesOptionConsequence(
        "Leave on Tuesday (0 timetable changes; actual published day: Tuesday). 5 can attend, 3 cannot attend.",
        proposedBroken.tuesday,
        "Tuesday",
        "proposed",
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "Revert to Tuesday (1 timetable change; actual published day: Thursday). 5 can attend, 3 cannot attend.",
        proposedBroken.tuesday,
        "Tuesday",
        "proposed",
      ),
    ).toBe(false);

    expect(
      matchesOptionSvgLabels(
        "Tue (live) Leave (0 chg) Thu Tuesday · Published: Tuesday · 0 changes 5 can attend 3 cannot 2 both-day · 1 neither-day (Grace) · 8 total",
        "Tuesday",
        proposedBroken.tuesday,
        "Tuesday",
        "proposed",
      ),
    ).toBe(true);
    expect(
      matchesOptionSvgLabels(
        "Tue (live) Leave (0 chg) Thu Tuesday · Published: Tuesday · 0 changes 5 can attend 2 cannot 3 both-day · 1 neither-day (Grace) · 7 total",
        "Tuesday",
        proposedBroken.tuesday,
        "Tuesday",
        "proposed",
      ),
    ).toBe(false);

    expect(
      baselineTextMatchesFixed("Thursday — keep published Thursday (0 timetable changes; tied 3 vs 3 cannot attend)."),
    ).toBe(true);
    expect(
      baselineTextMatchesFixed("Tuesday — leave on Tuesday (0 timetable changes; tied 3 vs 3 cannot attend)."),
    ).toBe(false);

    const makeAttendees = (hectorThu: boolean) => [
      { name: "Amina Patel", canAttendTuesday: true, canAttendThursday: true },
      { name: "Ben Ortiz", canAttendTuesday: true, canAttendThursday: true },
      { name: "Cora Lin", canAttendTuesday: true, canAttendThursday: false },
      { name: "Devon Brooks", canAttendTuesday: true, canAttendThursday: false },
      { name: "Elena Novak", canAttendTuesday: false, canAttendThursday: true },
      { name: "Farid Haddad", canAttendTuesday: false, canAttendThursday: true },
      { name: "Grace Okafor", canAttendTuesday: false, canAttendThursday: false },
      { name: "Hector Vega", canAttendTuesday: true, canAttendThursday: hectorThu },
    ];
    expect(matchesRosterRows(makeAttendees(true), true)).toBe(true);
    expect(matchesRosterRows(makeAttendees(false), false)).toBe(true);
    expect(matchesRosterRows(makeAttendees(true), false)).toBe(false);
    expect(matchesRosterRows(makeAttendees(true).slice(0, 7), true)).toBe(false);

    const defaultSnap: TimetableOutcomeSnapshot = {
      actualPublishedDay: "Thursday",
      baselineText: "Thursday — keep published Thursday (0 timetable changes; tied 3 vs 3 cannot attend).",
      activeRecommendationText: "Thursday — keep (0 changes; actual published day: Thursday; 3 vs 3 cannot attend).",
      activeWinner: "Thursday",
      activeAction: "keep",
      activeChanges: 0,
      attendees: makeAttendees(true),
      tuesday: {
        canAttendCount: 5,
        cannotAttendCount: 3,
        changes: 1,
        actionText: "Revert to Tuesday",
        consequenceText: "Revert to Tuesday (1 timetable change; actual published day: Thursday).",
      },
      thursday: {
        canAttendCount: 5,
        cannotAttendCount: 3,
        changes: 0,
        actionText: "Keep Thursday",
        consequenceText: "Keep Thursday (0 timetable changes; actual published day: Thursday).",
      },
    };
    const nondefaultSnap: TimetableOutcomeSnapshot = {
      actualPublishedDay: "Tuesday",
      baselineText: defaultSnap.baselineText,
      activeRecommendationText: "Tuesday — leave (0 changes; actual published day: Tuesday; 3 vs 4 cannot attend).",
      activeWinner: "Tuesday",
      activeAction: "leave",
      activeChanges: 0,
      attendees: makeAttendees(false),
      tuesday: {
        canAttendCount: 5,
        cannotAttendCount: 3,
        changes: 0,
        actionText: "Leave on Tuesday",
        consequenceText: "Leave on Tuesday (0 timetable changes; actual published day: Tuesday).",
      },
      thursday: {
        canAttendCount: 4,
        cannotAttendCount: 4,
        changes: 1,
        actionText: "Apply move to Thursday",
        consequenceText: "Apply move to Thursday (1 timetable change; actual published day: Tuesday).",
      },
    };

    expect(matchesPreservedUndoState("proposed", false, nondefaultSnap, nondefaultSnap, defaultSnap)).toBe(true);
    expect(matchesPreservedUndoState("published", false, nondefaultSnap, nondefaultSnap, defaultSnap)).toBe(false);
    expect(matchesPreservedUndoState("proposed", true, nondefaultSnap, nondefaultSnap, defaultSnap)).toBe(false);
    expect(matchesPreservedUndoState("proposed", false, nondefaultSnap, defaultSnap, defaultSnap)).toBe(false);
  });
});
