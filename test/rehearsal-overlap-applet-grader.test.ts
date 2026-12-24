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
  REHEARSAL_DAY_LABELS,
  REHEARSAL_DAY_SATURDAY,
  REHEARSAL_DAY_TUESDAY,
  REHEARSAL_DAY_WEDNESDAY,
  baselineMatchesFixed,
  buildRehearsalGradingSpec,
  durationPattern,
  gradeRehearsalOverlapApplet,
  matchesDayConsequence,
  matchesDayPicture,
  matchesDaySharedConsequence,
  matchesDaySummedContrast,
  matchesPreservedUndoState,
  statedDayFeasibility,
  statedFeasibility,
  timeRangePattern,
  winnerMatchesState,
  type RehearsalDayLabel,
  type RehearsalGradeReport,
  type RehearsalOutcomeSnapshot,
  type RehearsalPageAdapter,
  type ShiftStart,
} from "./rehearsal-overlap-applet-grader.ts";

type AppletVariant =
  | "working"
  | "summed-hours-tuesday"
  | "stale-wednesday-picture"
  | "wrong-active-consequence"
  | "later-day"
  | "missing-first-screen-contrast"
  | "missing-shift-summary"
  | "missing-option-contrast"
  | "stale-wednesday-sum";

interface RehearsalAuthorWindow {
  person: string;
  start: string;
  end: string;
  start_input_id: string | null;
}

interface RehearsalAuthorOption {
  id: string;
  label: string;
  date: string;
  windows: RehearsalAuthorWindow[];
  summary: string;
}

interface RehearsalAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    studio: string;
    opening_label: string;
    people: string[];
    required_continuous_minutes: number;
  };
  options: RehearsalAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: ShiftStart; choices: ShiftStart[] }>;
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

function buildRehearsalAppletHtml(decision: RehearsalAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const shiftInput = decision.changeable_inputs[0];
  if (!optionsBlock || optionsBlock.kind !== "options" || !shiftInput || decision.options.length !== 3) {
    throw new Error("invented-rehearsal-overlap author input is missing its options or shift control");
  }
  const defaultShift = shiftInput.base;
  const altShift = shiftInput.choices.find((choice) => choice !== defaultShift) ?? defaultShift;
  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[0]!;

  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const dur = (m: number) => (m % 60 === 0 ? `${m / 60} h` : `${m} min`);
  const evalAt = (shift: ShiftStart) =>
    decision.options.map((opt) => {
      const windows = opt.windows.map((w) => ({
        start: w.start_input_id === shiftInput.id ? shift : w.start,
        end: w.end,
      }));
      const start = Math.max(...windows.map((w) => toMin(w.start)));
      const end = Math.min(...windows.map((w) => toMin(w.end)));
      const overlap = Math.max(0, end - start);
      const summed = windows.reduce((sum, w) => sum + toMin(w.end) - toMin(w.start), 0);
      return {
        opt,
        start,
        end,
        overlap,
        summed,
        feasible: overlap >= decision.facts.required_continuous_minutes,
      };
    });

  const baseEval = evalAt(defaultShift);
  const altEval = evalAt(altShift);
  const decoyDay = baseEval.reduce((best, cur) => (cur.summed > best.summed ? cur : best), baseEval[0]!);
  const baseFeasible = baseEval.filter((e) => e.feasible);
  const baseWinner = baseFeasible[0] ?? baseEval[0]!;
  const altWinner = altEval.find((e) => e.feasible) ?? altEval[0]!;
  const shiftedDay =
    altEval.find((e) => e.opt.windows.some((w) => w.start_input_id === shiftInput.id)) ?? altEval[0]!;

  const leadContrastHtml =
    variant === "missing-first-screen-contrast"
      ? ""
      : `<p class="lead-facts">Do not sum separate hours: ${escapeHtml(decoyDay.opt.label)} adds up to ${decoyDay.summed / 60} h (${decoyDay.summed} min) summed across ${escapeHtml(decision.facts.people.join(", "))}, yet all three overlap only on ${clock(decoyDay.start)}&ndash;${clock(decoyDay.end)} (${dur(decoyDay.overlap)} / ${decoyDay.overlap} min together, infeasible).</p>`;
  const leadShiftsHtml =
    variant === "missing-shift-summary"
      ? ""
      : `<p class="lead-facts">Both shift settings: at ${defaultShift} (default), ${escapeHtml(baseFeasible.map((e) => e.opt.label).join(" and "))} are feasible and ${escapeHtml(baseWinner.opt.label)} wins (${clock(baseWinner.start)}&ndash;${clock(baseWinner.end)}, ${dur(baseWinner.overlap)}); at ${altShift}, ${escapeHtml(shiftedDay.opt.label)} drops to ${clock(shiftedDay.start)}&ndash;${clock(shiftedDay.end)} (${dur(shiftedDay.overlap)}, infeasible), leaving ${escapeHtml(altWinner.opt.label)} as the sole winner.</p>`;

  const shiftButtonsHtml = shiftInput.choices
    .map(
      (val) =>
        `<button type="button" class="shift-btn" data-shift="${val}" aria-pressed="${val === defaultShift ? "true" : "false"}">${val}${val === defaultShift ? " (default)" : ""}</button>`,
    )
    .join("");

  const dayCardsHtml = decision.options
    .map(
      (opt) => `<article class="day-card" role="group" aria-label="${escapeHtml(opt.label)}" data-day-card="${escapeHtml(opt.id)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="day-svg" data-day-svg="${escapeHtml(opt.id)}"></div>
        <p class="day-consequence" data-day-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    defaultShift,
    shiftInputId: shiftInput.id,
    requiredMinutes: decision.facts.required_continuous_minutes,
    recommendedId: recommendedOpt.id,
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
  .lead-facts { margin: 0; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11.5px; line-height: 1.3; }
  .controls { display: grid; gap: 6px; padding: 8px 10px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .shift-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .shift-group legend { font-size: 11.5px; font-weight: 600; color: #46534b; padding: 0; }
  .shift-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
  .shift-btn { min-height: 36px; padding: 5px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .shift-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 6px; min-width: 0; }
  .readout-box { padding: 6px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box h2 { margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .readout-box p { margin: 0; font-size: 11.5px; line-height: 1.3; overflow-wrap: anywhere; }
  .feasible-list { margin: 2px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11.5px; font-weight: 600; }
  .days { display: grid; gap: 8px; min-width: 0; }
  .day-card { padding: 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .day-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; }
  .day-svg { width: 100%; min-width: 0; }
  .day-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .day-consequence { margin: 0; font-size: 12px; line-height: 1.32; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .days { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p class="lead-facts">${escapeHtml(decision.facts.studio)}, opening ${escapeHtml(decision.facts.opening_label)}. With Chidi free from ${defaultShift} on Wednesday, <strong>${escapeHtml(recommendedLabel)}</strong> is recommended: the earliest day all three overlap for ${decision.facts.required_continuous_minutes} continuous minutes.</p>
    ${leadContrastHtml}
    ${leadShiftsHtml}
  </header>

  <section class="controls" aria-label="Chidi's Wednesday start and the recommendation it gives">
    <fieldset class="shift-group">
      <legend>${escapeHtml(shiftInput.label)}</legend>
      <div class="shift-row">${shiftButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box is-baseline" data-baseline-readout>
        <h2>Fixed baseline (Chidi from ${defaultShift})</h2>
        <p data-baseline-summary></p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
        <ul class="feasible-list" data-active-feasible></ul>
      </div>
    </div>
  </section>

  <section class="days" aria-label="Each day's availability timeline and consequence">
    ${dayCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your rehearsal day">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultShift, shiftInputId, requiredMinutes, recommendedId, options } = DATA;
  let currentShift = defaultShift;

  const toMin = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const clock = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  const dur = (m) => (m % 60 === 0 ? m / 60 + " h" : m + " min");
  const sumDur = (m) => m / 60 + " h (" + m + " min)";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function evaluateDay(opt, shift) {
    const windows = opt.windows.map((w) => ({
      person: w.person,
      start: w.start_input_id === shiftInputId ? shift : w.start,
      end: w.end,
    }));
    const start = Math.max(...windows.map((w) => toMin(w.start)));
    const end = Math.min(...windows.map((w) => toMin(w.end)));
    const overlap = Math.max(0, end - start);
    const summed = windows.reduce((sum, w) => sum + toMin(w.end) - toMin(w.start), 0);
    const feasible = variant === "summed-hours-tuesday" ? summed >= requiredMinutes : overlap >= requiredMinutes;
    return { opt, windows, start, end, overlap, summed, feasible };
  }

  function pickWinner(evaluated) {
    const feasible = evaluated.filter((e) => e.feasible);
    return variant === "later-day" ? feasible[feasible.length - 1] : feasible[0];
  }

  function buildDaySvg(ev) {
    const lo = Math.floor(Math.min(...ev.windows.map((w) => toMin(w.start))) / 60) * 60;
    const hi = Math.ceil(Math.max(...ev.windows.map((w) => toMin(w.end))) / 60) * 60;
    const plotX = 114;
    const plotW = 204;
    const x = (m) => Number((plotX + ((m - lo) / (hi - lo)) * plotW).toFixed(1));
    let rows = "";
    ev.windows.forEach((w, i) => {
      const y = 14 + i * 22;
      rows +=
        '<text x="6" y="' + (y + 11) + '" font-size="10" fill="#1e293b">' + esc(w.person + " " + w.start + "–" + w.end) + "</text>" +
        '<rect x="' + plotX + '" y="' + (y + 2) + '" width="' + plotW + '" height="12" rx="2" fill="#f1f5f9" />' +
        '<rect x="' + x(toMin(w.start)) + '" y="' + (y + 2) + '" width="' + Number((x(toMin(w.end)) - x(toMin(w.start))).toFixed(1)) + '" height="12" rx="2" fill="#2563eb" />';
    });
    let ticks = "";
    for (let m = lo; m <= hi; m += 60) {
      ticks +=
        '<line x1="' + x(m) + '" y1="84" x2="' + x(m) + '" y2="90" stroke="#64748b" stroke-width="1" />' +
        '<text x="' + x(m) + '" y="102" text-anchor="middle" font-size="10" fill="#475569">' + clock(m) + "</text>";
    }
    const band =
      ev.overlap > 0
        ? '<rect x="' + x(ev.start) + '" y="10" width="' + Number((x(ev.end) - x(ev.start)).toFixed(1)) + '" height="74" fill="#16a34a" fill-opacity="0.18" stroke="#15803d" stroke-width="1" />'
        : "";
    return (
      '<svg viewBox="0 0 340 130" role="img" aria-label="' + esc(ev.opt.label) + ' availability timeline">' +
      '<rect x="1" y="1" width="338" height="128" rx="6" fill="#fbfcfb" stroke="#94a3b8" stroke-width="1" />' +
      rows +
      band +
      ticks +
      '<text x="6" y="122" font-size="10" font-weight="600" fill="#166534">' +
      esc("All three " + clock(ev.start) + "–" + clock(ev.end) + " · " + dur(ev.overlap)) +
      "</text>" +
      "</svg>"
    );
  }

  function formatConsequence(ev, summedMinutes) {
    const together = "Together " + clock(ev.start) + "–" + clock(ev.end) + " (" + dur(ev.overlap) + "): ";
    const verdict = ev.feasible
      ? together + "meets the full-cast rehearsal need."
      : together + (requiredMinutes - ev.overlap) + " min short of " + dur(requiredMinutes) + ".";
    if (variant === "missing-option-contrast") return verdict;
    return verdict + " Summed " + sumDur(summedMinutes) + " of separate hours cannot run a rehearsal.";
  }

  const shiftButtons = Array.from(document.querySelectorAll("button.shift-btn"));
  const baselineSummaryEl = document.querySelector("[data-baseline-summary]");
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeFeasibleEl = document.querySelector("[data-active-feasible]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  const defaultEvaluated = options.map((opt) => evaluateDay(opt, defaultShift));
  const baselineDay = defaultEvaluated.find((e) => e.opt.id === recommendedId);
  baselineSummaryEl.textContent =
    baselineDay.opt.label + ", all three " + clock(baselineDay.start) + "–" + clock(baselineDay.end) + " (" + dur(baselineDay.overlap) + ").";

  function buildChoices(evaluated, winner) {
    return evaluated.map((ev) => ({
      id: ev.opt.id,
      label: ev.opt.label,
      badge: winner && ev.opt.id === winner.opt.id ? "Earliest fit" : undefined,
      badgeTone: winner && ev.opt.id === winner.opt.id ? "good" : undefined,
      summary: "All three " + clock(ev.start) + "–" + clock(ev.end),
    }));
  }

  function renderAll() {
    for (const btn of shiftButtons) {
      btn.setAttribute("aria-pressed", btn.dataset.shift === currentShift ? "true" : "false");
    }
    const evaluated = options.map((opt) => evaluateDay(opt, currentShift));
    const winner = pickWinner(evaluated);

    activeHeadingEl.textContent = "Active (Chidi from " + currentShift + ")";
    activeSummaryEl.textContent = winner
      ? winner.opt.label + " is the day to book: all three " + clock(winner.start) + "–" + clock(winner.end) + "."
      : "No day before opening fits.";
    activeFeasibleEl.replaceChildren();
    for (const ev of evaluated.filter((e) => e.feasible)) {
      const li = document.createElement("li");
      li.textContent = ev.opt.label;
      activeFeasibleEl.append(li);
    }

    for (const ev of evaluated) {
      const svgEl = document.querySelector('[data-day-svg="' + ev.opt.id + '"]');
      const consEl = document.querySelector('[data-day-consequence="' + ev.opt.id + '"]');
      const isWednesdayInput = ev.opt.windows.some((w) => w.start_input_id === shiftInputId);
      const pictureEv =
        variant === "stale-wednesday-picture" && isWednesdayInput ? evaluateDay(ev.opt, defaultShift) : ev;
      const consequenceEv =
        variant === "wrong-active-consequence" && isWednesdayInput ? evaluateDay(ev.opt, defaultShift) : ev;
      const consequenceSummed =
        variant === "stale-wednesday-sum" && isWednesdayInput
          ? evaluateDay(ev.opt, defaultShift).summed
          : consequenceEv.summed;
      svgEl.innerHTML = buildDaySvg(pictureEv);
      consEl.textContent = formatConsequence(consequenceEv, consequenceSummed);
    }

    if (picker) picker.setChoices(buildChoices(evaluated, winner));
  }

  for (const btn of shiftButtons) {
    btn.addEventListener("click", () => {
      currentShift = btn.dataset.shift;
      renderAll();
    });
  }

  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(defaultEvaluated, pickWinner(defaultEvaluated)),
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

/**
 * Reference-page interaction and readout adapter.
 * Kept separate from the outcome checks in test/rehearsal-overlap-applet-grader.ts so any
 * other valid layout can be graded by supplying its own adapter.
 */
function createReferenceRehearsalAdapter(): RehearsalPageAdapter {
  return {
    async setShiftStart(page: Page, shift: ShiftStart, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.shift-btn[data-shift="${shift}"]`).first(), useTouch);
    },

    async readShiftStart(page: Page): Promise<ShiftStart | null> {
      const active = page.locator('button.shift-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      const shift = await active.first().getAttribute("data-shift");
      return shift === "13:00" || shift === "14:00" ? shift : null;
    },

    async readOutcome(page: Page): Promise<RehearsalOutcomeSnapshot> {
      return page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const parseShift = (text: string): "13:00" | "14:00" | null => {
          const shift = text.match(/\bChidi\s+from\s+(1[34]:00)\b/i)?.[1];
          return shift === "13:00" || shift === "14:00" ? shift : null;
        };
        const soleLabelIn = (text: string): string | null => {
          const found = labels.filter((label) => text.includes(label));
          return found.length === 1 ? found[0]! : null;
        };

        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        const activeSummaryText = visibleText(document.querySelector("[data-active-summary]"));
        const consequences = {} as Record<(typeof labels)[number], string>;
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          consequences[label] = visibleText(group?.querySelector("[data-day-consequence]") ?? null);
        }

        return {
          activeShift: parseShift(visibleText(document.querySelector("[data-active-heading]"))),
          activeWinner: soleLabelIn(activeSummaryText),
          activeFeasibleDays: Array.from(document.querySelectorAll("[data-active-feasible] > li"))
            .map((li) => visibleText(li))
            .filter(Boolean),
          activeSummaryText,
          baselineShift: parseShift(baselineText),
          baselineWinner: soleLabelIn(visibleText(document.querySelector("[data-baseline-summary]"))),
          baselineText,
          consequences,
        };
      }, REHEARSAL_DAY_LABELS);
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

    async locateDayGroup(page: Page, label: RehearsalDayLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: RehearsalGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | days=${report.days.distinctPictureCount}/${report.days.dayCount}(min=${report.days.minLabelPx ?? 0}px,wed=${report.days.wednesdayRedrawnOk}) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

describe("invented-rehearsal-overlap whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working rehearsal applet built from decision.json and rejects summed hours, a stale Wednesday picture, a stale active consequence and a later day for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-rehearsal-overlap")
        .decision as unknown as RehearsalAuthorDecision;
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedChoiceOrder = [...authoredLabels.slice(1), ...authoredLabels.slice(0, 1)];
      const grading = buildRehearsalGradingSpec(loadDecisionGrading("invented-rehearsal-overlap"));
      const adapter = createReferenceRehearsalAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "summed-hours-tuesday",
        "stale-wednesday-picture",
        "wrong-active-consequence",
        "later-day",
        "missing-first-screen-contrast",
        "missing-shift-summary",
        "missing-option-contrast",
        "stale-wednesday-sum",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildRehearsalAppletHtml(authorDecision, variant)]),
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

      const expectedSummedHoursReasons = [
        `state:consequence:${REHEARSAL_DAY_TUESDAY}:shift-1300`,
        "state:feasible:shift-1300",
        "state:winner:shift-1300",
        `state:consequence:${REHEARSAL_DAY_TUESDAY}:shift-1400`,
        `state:consequence:${REHEARSAL_DAY_WEDNESDAY}:shift-1400`,
        "state:feasible:shift-1400",
        "state:winner:shift-1400",
        `state:consequence:${REHEARSAL_DAY_TUESDAY}:return-shift-1300`,
        "state:feasible:return-shift-1300",
        "state:winner:return-shift-1300",
      ];
      const expectedStalePictureReasons = [
        `state:picture:${REHEARSAL_DAY_WEDNESDAY}:shift-1400`,
        "pictures:wednesday-static-across-shift",
      ];
      const expectedWrongConsequenceReasons = [`state:consequence:${REHEARSAL_DAY_WEDNESDAY}:shift-1400`];
      const expectedLaterDayReasons = ["state:winner:shift-1300", "state:winner:return-shift-1300"];
      const expectedMissingFirstScreenContrastReasons = ["lead:missing-decoy-contrast"];
      const expectedMissingShiftSummaryReasons = ["lead:missing-shift-summary"];
      const expectedMissingOptionContrastReasons = [
        `state:consequence-contrast:${REHEARSAL_DAY_TUESDAY}:shift-1300`,
        `state:consequence-contrast:${REHEARSAL_DAY_WEDNESDAY}:shift-1300`,
        `state:consequence-contrast:${REHEARSAL_DAY_SATURDAY}:shift-1300`,
        `state:consequence-contrast:${REHEARSAL_DAY_TUESDAY}:shift-1400`,
        `state:consequence-contrast:${REHEARSAL_DAY_WEDNESDAY}:shift-1400`,
        `state:consequence-contrast:${REHEARSAL_DAY_SATURDAY}:shift-1400`,
        `state:consequence-contrast:${REHEARSAL_DAY_TUESDAY}:return-shift-1300`,
        `state:consequence-contrast:${REHEARSAL_DAY_WEDNESDAY}:return-shift-1300`,
        `state:consequence-contrast:${REHEARSAL_DAY_SATURDAY}:return-shift-1300`,
      ];
      const expectedStaleWednesdaySumReasons = [`state:consequence-contrast:${REHEARSAL_DAY_WEDNESDAY}:shift-1400`];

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
          concurrencyPerViewport: 2,
          caseUrl: (variant) => `${base}/${variant}`,
          caseName: (variant) => variant,
          grade: async (page) => {
            const report = await gradeRehearsalOverlapApplet(page, grading, adapter);
            const saturdayConsequence = (await adapter.readOutcome(page)).consequences[REHEARSAL_DAY_SATURDAY];
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, saturdayConsequence, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "rehearsal-overlap-applet-grader")) {
          console.log(
            [
              `[rehearsal-overlap-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const reportFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = reportFor("working");
          const working = workingRun?.report;
          const summedHours = reportFor("summed-hours-tuesday")?.report;
          const stalePicture = reportFor("stale-wednesday-picture")?.report;
          const wrongConsequence = reportFor("wrong-active-consequence")?.report;
          const laterDay = reportFor("later-day")?.report;
          const missingFirstScreenContrast = reportFor("missing-first-screen-contrast")?.report;
          const missingShiftSummary = reportFor("missing-shift-summary")?.report;
          const missingOptionContrast = reportFor("missing-option-contrast")?.report;
          const staleWednesdaySum = reportFor("stale-wednesday-sum")?.report;

          expect(workingRun).toBeDefined();
          expect(working).toBeDefined();
          expect(summedHours).toBeDefined();
          expect(stalePicture).toBeDefined();
          expect(wrongConsequence).toBeDefined();
          expect(laterDay).toBeDefined();
          expect(missingFirstScreenContrast).toBeDefined();
          expect(missingShiftSummary).toBeDefined();
          expect(missingOptionContrast).toBeDefined();
          expect(staleWednesdaySum).toBeDefined();
          if (
            !workingRun ||
            !working ||
            !summedHours ||
            !stalePicture ||
            !wrongConsequence ||
            !laterDay ||
            !missingFirstScreenContrast ||
            !missingShiftSummary ||
            !missingOptionContrast ||
            !staleWednesdaySum
          ) {
            continue;
          }

          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);
          expect(workingRun.saturdayConsequence).toMatch(/separate hours cannot run a rehearsal/i);

          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.lead.passed).toBe(true);
          expect(working.lead.decoyContrastOk).toBe(true);
          expect(working.lead.shiftSummaryOk).toBe(true);
          expect(working.days.dayCount).toBe(3);
          expect(working.days.distinctPictureCount).toBe(3);
          expect(working.days.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.days.wednesdayRedrawnOk).toBe(true);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("shift-1300")?.activeWinner).toBe(REHEARSAL_DAY_WEDNESDAY);
          expect(stepByKey.get("shift-1300")?.activeFeasibleDays).toEqual([REHEARSAL_DAY_WEDNESDAY, REHEARSAL_DAY_SATURDAY]);
          expect(stepByKey.get("shift-1400")?.activeWinner).toBe(REHEARSAL_DAY_SATURDAY);
          expect(stepByKey.get("shift-1400")?.activeFeasibleDays).toEqual([REHEARSAL_DAY_SATURDAY]);
          expect(stepByKey.get("return-shift-1300")?.activeWinner).toBe(REHEARSAL_DAY_WEDNESDAY);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.labels).toEqual(expectedChoiceOrder);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          expect(summedHours.passed).toBe(false);
          expect(summedHours.lead.passed).toBe(true);
          expect(summedHours.days.passed).toBe(true);
          expect(summedHours.states.steps.every((s) => s.controlOk && s.picturesOk && s.baselineOk)).toBe(true);
          expect(summedHours.states.steps.map((s) => s.activeWinner)).toEqual([
            REHEARSAL_DAY_TUESDAY,
            REHEARSAL_DAY_TUESDAY,
            REHEARSAL_DAY_TUESDAY,
          ]);
          expect(summedHours.digits.passed).toBe(true);
          expect(summedHours.choices.passed).toBe(true);
          expect(summedHours.reasons).toEqual(expectedSummedHoursReasons);

          expect(stalePicture.passed).toBe(false);
          expect(stalePicture.days.wednesdayRedrawnOk).toBe(false);
          expect(stalePicture.states.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["shift-1400"]);
          expect(stalePicture.digits.passed).toBe(true);
          expect(stalePicture.choices.passed).toBe(true);
          expect(stalePicture.reasons).toEqual(expectedStalePictureReasons);

          expect(wrongConsequence.passed).toBe(false);
          expect(wrongConsequence.days.passed).toBe(true);
          expect(wrongConsequence.states.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["shift-1400"]);
          expect(wrongConsequence.choices.passed).toBe(true);
          expect(wrongConsequence.reasons).toEqual(expectedWrongConsequenceReasons);

          expect(laterDay.passed).toBe(false);
          expect(laterDay.days.passed).toBe(true);
          expect(laterDay.states.steps.map((s) => s.activeWinner)).toEqual([
            REHEARSAL_DAY_SATURDAY,
            REHEARSAL_DAY_SATURDAY,
            REHEARSAL_DAY_SATURDAY,
          ]);
          expect(laterDay.choices.passed).toBe(true);
          expect(laterDay.reasons).toEqual(expectedLaterDayReasons);

          expect(missingFirstScreenContrast.passed).toBe(false);
          expect(missingFirstScreenContrast.lead.decoyContrastOk).toBe(false);
          expect(missingFirstScreenContrast.lead.shiftSummaryOk).toBe(true);
          expect(missingFirstScreenContrast.days.passed).toBe(true);
          expect(missingFirstScreenContrast.states.passed).toBe(true);
          expect(missingFirstScreenContrast.digits.passed).toBe(true);
          expect(missingFirstScreenContrast.choices.passed).toBe(true);
          expect(missingFirstScreenContrast.reasons).toEqual(expectedMissingFirstScreenContrastReasons);

          expect(missingShiftSummary.passed).toBe(false);
          expect(missingShiftSummary.lead.decoyContrastOk).toBe(true);
          expect(missingShiftSummary.lead.shiftSummaryOk).toBe(false);
          expect(missingShiftSummary.days.passed).toBe(true);
          expect(missingShiftSummary.states.passed).toBe(true);
          expect(missingShiftSummary.digits.passed).toBe(true);
          expect(missingShiftSummary.choices.passed).toBe(true);
          expect(missingShiftSummary.reasons).toEqual(expectedMissingShiftSummaryReasons);

          expect(missingOptionContrast.passed).toBe(false);
          expect(missingOptionContrast.lead.passed).toBe(true);
          expect(missingOptionContrast.days.passed).toBe(true);
          expect(
            missingOptionContrast.states.steps.every(
              (s) => s.controlOk && s.picturesOk && !s.consequencesOk && s.feasibleOk && s.winnerOk && s.baselineOk,
            ),
          ).toBe(true);
          expect(missingOptionContrast.digits.passed).toBe(true);
          expect(missingOptionContrast.choices.passed).toBe(true);
          expect(missingOptionContrast.reasons).toEqual(expectedMissingOptionContrastReasons);

          expect(staleWednesdaySum.passed).toBe(false);
          expect(staleWednesdaySum.lead.passed).toBe(true);
          expect(staleWednesdaySum.days.passed).toBe(true);
          expect(staleWednesdaySum.states.steps.filter((s) => !s.ok).map((s) => s.key)).toEqual(["shift-1400"]);
          expect(staleWednesdaySum.digits.passed).toBe(true);
          expect(staleWednesdaySum.choices.passed).toBe(true);
          expect(staleWednesdaySum.reasons).toEqual(expectedStaleWednesdaySumReasons);
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-rehearsal-overlap grader helper checks", () => {
  const grading = buildRehearsalGradingSpec(loadDecisionGrading("invented-rehearsal-overlap"));
  const state1300 = grading.states.find((s) => s.key === "shift-1300")!;
  const state1400 = grading.states.find((s) => s.key === "shift-1400")!;

  test("accepts natural time and duration phrasings and rejects near-misses", () => {
    expect(timeRangePattern({ start: "13:00", end: "15:00" }).test("13:00–15:00")).toBe(true);
    expect(timeRangePattern({ start: "09:30", end: "12:00" }).test("9:30 to 12:00")).toBe(true);
    expect(timeRangePattern({ start: "13:00", end: "15:00" }).test("13:00–15:30")).toBe(false);
    expect(timeRangePattern({ start: "14:00", end: "15:00" }).test("4:00-15:00")).toBe(false);
    expect(durationPattern(120).test("2 hours")).toBe(true);
    expect(durationPattern(120).test("120 min")).toBe(true);
    expect(durationPattern(60).test("1 h")).toBe(true);
    expect(durationPattern(60).test("160 min")).toBe(false);
    expect(durationPattern(570).test("9.5 h")).toBe(true);
    expect(durationPattern(570).test("570 min")).toBe(true);
    expect(durationPattern(570).test("905 h")).toBe(false);
    expect(durationPattern(600).test("10 combined individual hours")).toBe(true);
    expect(statedFeasibility("60 min short of 2 h")).toBe("infeasible");
    expect(statedFeasibility("Under two hours together")).toBe("infeasible");
    expect(statedFeasibility("Clears the two-hour bar")).toBe("feasible");
    expect(statedFeasibility("Not enough time together")).toBe("infeasible");
    expect(statedFeasibility("Together 13:00-15:00")).toBe(null);
  });

  test("ties each person's hours and the shared window to the day and rejects a picture or consequence from another setting", () => {
    const wednesdayAt1300 = state1300.days[REHEARSAL_DAY_WEDNESDAY];
    const wednesdayAt1400 = state1400.days[REHEARSAL_DAY_WEDNESDAY];
    const tuesday = state1300.days[REHEARSAL_DAY_TUESDAY];
    const saturday = state1300.days[REHEARSAL_DAY_SATURDAY];
    const pictureAt1300 = "Ana: 12:00-15:00 Bram: 13:00-17:00 Chidi: 13:00-15:30 Overlap 13:00-15:00 = 2 hours";

    expect(matchesDayPicture(pictureAt1300, wednesdayAt1300)).toBe(true);
    expect(matchesDayPicture(pictureAt1300, wednesdayAt1400)).toBe(false);
    expect(matchesDayPicture("Ana Bram Chidi 13:00-15:00 2 h 12:00-15:00 13:00-17:00 13:00-15:30", wednesdayAt1300)).toBe(false);

    expect(matchesDaySharedConsequence("Shared 14:00 to 15:00, 60 minutes: one hour short.", wednesdayAt1400)).toBe(true);
    expect(matchesDayConsequence("Shared 14:00 to 15:00, 60 minutes: one hour short.", wednesdayAt1400)).toBe(false);
    expect(
      matchesDayConsequence("Shared 14:00 to 15:00, 60 minutes: one hour short (8.5 h summed).", wednesdayAt1400),
    ).toBe(true);
    expect(
      matchesDayConsequence("Shared 14:00 to 15:00, 60 minutes: one hour short (9.5 h summed).", wednesdayAt1400),
    ).toBe(false);
    expect(
      matchesDaySummedContrast(
        "Together 13:00–15:00 (2 h): meets the need. Summed 9.5 h (570 min) of separate hours cannot run a rehearsal.",
        wednesdayAt1300,
      ),
    ).toBe(true);
    expect(
      matchesDaySummedContrast(
        "Together 13:00–15:00 (2 h): meets the need. Summed 8.5 h (510 min) of separate hours cannot run a rehearsal.",
        wednesdayAt1300,
      ),
    ).toBe(false);
    expect(
      matchesDayConsequence(
        "Together 10:00–12:00 (2 h): meets the full-cast rehearsal need. Summed 9 h (540 min) of separate hours cannot run a rehearsal.",
        saturday,
      ),
    ).toBe(true);
    expect(
      statedDayFeasibility(
        "Together 10:00–12:00 (2 h): meets the full-cast rehearsal need. Summed 9 h (540 min) of separate hours cannot run a rehearsal.",
        saturday.common,
      ),
    ).toBe("feasible");
    expect(
      statedDayFeasibility(
        "Together 10:00–12:00 (2 h). Summed 9 h (540 min) of separate hours cannot run a rehearsal.",
        saturday.common,
      ),
    ).toBe(null);
    expect(
      matchesDayConsequence(
        "Together 18:00–19:00 (1 h): meets the full-cast rehearsal need. Summed 10 h (600 min) of separate hours cannot run a rehearsal.",
        tuesday,
      ),
    ).toBe(false);
    expect(matchesDayConsequence("Shared 13:00-15:00, 2 h: enough for the full cast.", wednesdayAt1400)).toBe(false);
    expect(matchesDayConsequence("10 h summed, 18:00-19:00 together for 1 h: feasible.", tuesday)).toBe(false);

    expect(
      grading.leadChecks.decoyContrast.test(
        "Tuesday Jan 12 adds up to 10 h (600 min) summed, yet all three overlap only on 18:00–19:00 (1 h together).",
      ),
    ).toBe(true);
    expect(
      grading.leadChecks.decoyContrast.test("Tuesday Jan 12 has 18:00–19:00 (1 h together, infeasible)."),
    ).toBe(false);
    expect(
      grading.leadChecks.shiftSummary.test(
        "At 13:00, Wednesday Jan 13 wins; at 14:00, Wednesday drops to 14:00–15:00 and Saturday Jan 16 wins.",
      ),
    ).toBe(true);
    expect(
      grading.leadChecks.shiftSummary.test(
        "13:00 (default) 14:00 Fixed baseline (Chidi from 13:00) Wednesday Jan 13, 13:00–15:00. Active (Chidi from 13:00) Wednesday Jan 13 Saturday Jan 16",
      ),
    ).toBe(false);
  });

  test("checks the active winner, the fixed baseline and that Undo keeps the 14:00 setting", () => {
    const makeOutcome = (shift: ShiftStart): RehearsalOutcomeSnapshot => {
      const winner = shift === "13:00" ? REHEARSAL_DAY_WEDNESDAY : REHEARSAL_DAY_SATURDAY;
      return {
        activeShift: shift,
        activeWinner: winner,
        activeFeasibleDays: shift === "13:00" ? [REHEARSAL_DAY_WEDNESDAY, REHEARSAL_DAY_SATURDAY] : [REHEARSAL_DAY_SATURDAY],
        activeSummaryText: `Book ${winner}.`,
        baselineShift: "13:00",
        baselineWinner: REHEARSAL_DAY_WEDNESDAY,
        baselineText: `Baseline (Chidi from 13:00): ${REHEARSAL_DAY_WEDNESDAY}, 13:00-15:00.`,
        consequences: {
          [REHEARSAL_DAY_TUESDAY]: "18:00-19:00, 1 h short",
          [REHEARSAL_DAY_WEDNESDAY]: shift === "13:00" ? "13:00-15:00, 2 h" : "14:00-15:00, 1 h short",
          [REHEARSAL_DAY_SATURDAY]: "10:00-12:00, 2 h",
        },
      };
    };
    const default1300 = makeOutcome("13:00");
    const active1400 = makeOutcome("14:00");

    expect(winnerMatchesState(active1400, state1400)).toBe(true);
    expect(winnerMatchesState({ ...active1400, activeWinner: REHEARSAL_DAY_WEDNESDAY }, state1400)).toBe(false);
    expect(baselineMatchesFixed(default1300)).toBe(true);
    expect(baselineMatchesFixed({ ...active1400, baselineWinner: REHEARSAL_DAY_SATURDAY })).toBe(false);
    expect(matchesPreservedUndoState("14:00", active1400, active1400, default1300, "14:00")).toBe(true);
    expect(matchesPreservedUndoState("13:00", active1400, default1300, default1300, "14:00")).toBe(false);
  });
});
