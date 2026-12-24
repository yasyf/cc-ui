import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import { activateControl, guardRequiredScreenRuns, runViewportCasesConcurrently } from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import { describeNumericLeadChecks, type NumericLeadCase } from "./lead-number-assertions.ts";
import {
  READING_OPT_BUDDIES,
  READING_OPT_STORY,
  READING_OPT_SUMMER,
  READING_PILOT_LABELS,
  baselineMatchesFixed,
  boundsPattern,
  buildReadingReportsGradingSpec,
  computeExpectedState,
  countsPattern,
  gradeReadingReportsApplet,
  leadMatchesState,
  leadPattern,
  matchesPilotConsequence,
  matchesPilotSvgLabels,
  matchesPreservedUndoState,
  mistakeFigures,
  shortPattern,
  winnerMatchesState,
  type ReadingGradeReport,
  type ReadingOutcomeSnapshot,
  type ReadingPageAdapter,
  type ReadingPilotLabel,
  type ReadingPilotOutcomeSnapshot,
  type ReadingStateExpectation,
  type ReadingStateKey,
  type ReportWeek,
} from "./reading-reports-applet-grader.ts";

type AppletVariant = "working" | "missing-as-failures" | "drop-unknowns" | "ignore-eligibility" | "stale-strip";

interface ReadingAuthorDecision {
  what_it_is_for: { quote: string };
  facts: { venue: string; participants_per_pilot: number; min_confirmed_finishes: number };
  options: Array<{
    id: string;
    label: string;
    reports_by_week: Record<string, { finished: number; not_finished: number; unreported: number }>;
  }>;
  changeable_inputs: Array<{ id: string; label: string; base: number; choices: number[]; choice_labels: string[] }>;
  card: {
    title: string;
    blocks: Array<{ kind: string; recommended?: string }>;
  };
}

const CASE_ID = "invented-reading-reports";
const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildReadingReportsAppletHtml(decision: ReadingAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const weekInput = decision.changeable_inputs.find((c) => c.id === "reports_through_week");
  const recommended = decision.options.find((o) => o.label === optionsBlock?.recommended);
  if (!weekInput || !recommended || decision.options.length !== 3) {
    throw new Error(`${CASE_ID} author input is missing its three pilots, recommendation or reports_through_week control`);
  }

  const weekButtonsHtml = weekInput.choices
    .map(
      (week, idx) =>
        `<button type="button" class="week-btn" data-week="${week}" aria-pressed="${week === weekInput.base}">${escapeHtml(weekInput.choice_labels[idx] ?? `Week ${week}`)}</button>`,
    )
    .join("");

  const pilotCardsHtml = decision.options
    .map(
      (opt) => `<article class="pilot-card" role="group" aria-label="${escapeHtml(opt.label)}" data-pilot="${escapeHtml(opt.id)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="strip" data-strip></div>
        <p class="metrics" data-metrics></p>
        <p class="consequence" data-consequence></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    defaultWeek: weekInput.base,
    weeks: weekInput.choices,
    recommendedId: recommended.id,
    venue: decision.facts.venue,
    roster: decision.facts.participants_per_pilot,
    min: decision.facts.min_confirmed_finishes,
    pilots: decision.options.map((o) => ({ id: o.id, label: o.label, reports: o.reports_by_week })),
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
  .week-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .week-group legend { font-size: 11px; font-weight: 600; color: #46534b; padding: 0; }
  .week-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .week-btn { min-height: 34px; padding: 4px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .week-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 5px; min-width: 0; }
  .readout-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box p { margin: 0; font-size: 10.5px; line-height: 1.22; overflow-wrap: anywhere; }
  .winner-list { margin: 0; padding: 0; list-style: none; font-size: 11px; font-weight: 600; }
  .pilots { display: grid; gap: 8px; min-width: 0; }
  .pilot-card { padding: 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .pilot-card.is-winner { border-color: #246b4d; box-shadow: inset 3px 0 0 #246b4d; }
  .pilot-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; }
  .strip svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .metrics { margin: 0; font-size: 11px; color: #35413a; overflow-wrap: anywhere; }
  .consequence { margin: 0; font-size: 12px; line-height: 1.32; overflow-wrap: anywhere; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .pilots { grid-template-columns: repeat(3, minmax(0, 1fr)); }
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

  <section class="controls" aria-label="Report week and recommendation comparison">
    <fieldset class="week-group">
      <legend>${escapeHtml(weekInput.label)}</legend>
      <div class="week-row">${weekButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box" data-baseline-readout><p data-baseline-summary></p></div>
      <div class="readout-box" data-active-readout role="status" aria-live="polite">
        <p data-active-summary></p>
        <ul class="winner-list" data-active-winners></ul>
      </div>
    </div>
  </section>

  <section class="pilots" aria-label="Per-pilot report strips with live eligibility and consequences">
    ${pilotCardsHtml}
  </section>

  <section aria-label="Record your pilot choice">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const { variant, defaultWeek, weeks, recommendedId, venue, roster, min, pilots: PILOTS } = ${safeJson(payload)};
  const MISTAKE_NAMES = {
    "missing-as-failures": "missing as failures",
    "drop-unknowns": "dropping unknowns from denominator",
    "ignore-eligibility": "using highest ceiling without eligibility",
  };
  const method = Object.hasOwn(MISTAKE_NAMES, variant) ? variant : "working";
  let currentWeek = defaultWeek;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const wk = (week) => "Week " + week;
  const bounds = (p) => "[" + p.lower + ", " + p.upper + "]";
  const counts = (p) => p.f + "/" + p.nf + "/" + p.u;

  // Each decoy keeps the reports and changes one step of the stated policy at every week.
  function evaluate(week, how) {
    const pilots = PILOTS.map((o) => {
      const r = o.reports[String(week)];
      const f = r.finished;
      const nf = r.not_finished;
      const u = r.unreported;
      const eligible = how === "ignore-eligibility" || f >= min;
      const upper = how === "missing-as-failures" ? f : f + u;
      return { id: o.id, label: o.label, f, nf, u, lower: f, upper, eligible, short: min - f, rate: f / (f + nf) };
    });
    const score = how === "drop-unknowns" ? (p) => p.rate : (p) => p.upper;
    const pool = how === "drop-unknowns" ? pilots : pilots.filter((p) => p.eligible);
    const [winner, runnerUp = null] = [...pool].sort((a, b) => score(b) - score(a));
    for (const p of pilots) p.behind = p !== winner && p.eligible ? winner.upper - p.upper : null;
    return { week, pilots, winner, runnerUp, lead: runnerUp ? winner.upper - runnerUp.upper : null };
  }

  const summary = (r, prefix) =>
    prefix + ": " + r.winner.label + " \\u2014 " + r.winner.upper + " possible finishes " + bounds(r.winner) +
    (r.runnerUp
      ? ", +" + r.lead + " over runner-up " + r.runnerUp.label + " " + bounds(r.runnerUp) + "."
      : "; sole qualifier, no runner-up.");

  function renderLead() {
    const base = evaluate(defaultWeek, "working");
    const others = base.pilots.filter((p) => p !== base.winner && p !== base.runnerUp);
    const weekList = weeks.map((w) => wk(w) + (w === defaultWeek ? " (default)" : ""));
    document.querySelector("[data-lead-facts]").textContent =
      venue + " pilots " + PILOTS.slice(0, -1).map((p) => p.label).join(", ") + " and " + PILOTS[PILOTS.length - 1].label +
      ": " + roster + " fixed participants each; outcomes fixed at program end; reports arrive without revision; " +
      "unknown is neither success nor failure. Stated policy, not a forecast: at least " + min +
      " confirmed finishes, then maximize possible finishes [finished, finished + unknown]. Reports through " +
      weekList.slice(0, -1).join(", ") + " or " + weekList[weekList.length - 1] + ".";
    document.querySelector("[data-lead-recommendation]").textContent =
      "Recommended at default " + wk(defaultWeek) + ": " + base.winner.label + " " + bounds(base.winner) + ", " +
      base.winner.upper + " possible finishes, +" + base.lead + " over runner-up " + base.runnerUp.label + " " +
      bounds(base.runnerUp) + others.map((p) => "; " + p.label + " " + bounds(p)).join("") + ".";
    document.querySelector("[data-lead-flips]").textContent =
      "Flips: " +
      weeks
        .filter((w) => w !== defaultWeek)
        .map((w) => {
          const r = evaluate(w, "working");
          const head = wk(w) + " -> " + r.winner.label + " " + bounds(r.winner);
          return r.runnerUp
            ? head + ", " + r.winner.upper + " possible finishes, +" + r.lead + " over runner-up " + r.runnerUp.label + " " + bounds(r.runnerUp)
            : head + ", sole qualifier, no runner-up";
        })
        .join("; ") +
      ".";
    document.querySelector("[data-lead-mistakes]").textContent =
      "Mistakes (" + PILOTS.map((p) => p.label).join(" / ") + "): " +
      Object.keys(MISTAKE_NAMES)
        .map((m) => {
          const week = weeks.find((w) => evaluate(w, m).winner.id !== evaluate(w, "working").winner.id);
          const r = evaluate(week, m);
          const truth = evaluate(week, "working").pilots.find((p) => p.id === r.winner.id);
          const values = r.pilots.map((p) => (m === "drop-unknowns" ? (100 * p.rate).toFixed(1) + "%" : p.upper));
          return MISTAKE_NAMES[m] + " at " + wk(week) + " ranks " + values.join("/") + ", crowning " +
            (truth.eligible ? "" : "ineligible ") + r.winner.label;
        })
        .join("; ") +
      ".";
    document.querySelector("[data-baseline-summary]").textContent =
      summary(base, "Baseline recommendation (" + wk(defaultWeek) + ", default)");
  }

  const T = (x, y, text, o = {}) =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || "start") + '" font-size="10.5"' +
    (o.bold ? ' font-weight="600"' : "") + ' fill="#1e293b">' + esc(text) + "</text>";
  const R = (x, y, w, h, fill) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '" />';
  const CELL = 8;
  const X0 = 10;

  // Geometry follows the reports alone; the winner changes only the frame's colours.
  function buildStrip(p, isWinner) {
    const seg = (start, n, fill) => R(X0 + start * CELL, 26, n * CELL, 18, fill);
    let dividers = "";
    for (let i = 1; i < roster; i += 1) {
      const x = X0 + i * CELL;
      dividers += '<line x1="' + x + '" y1="26" x2="' + x + '" y2="44" stroke="#ffffff" stroke-width="1" />';
    }
    const tx = X0 + min * CELL;
    return (
      '<svg viewBox="0 0 340 96" role="img" aria-label="' + esc(p.label) + ' ' + roster + '-person report strip">' +
      '<rect x="2" y="2" width="336" height="92" rx="6" fill="' + (isWinner ? "#f0fdf4" : "#fbfcfb") + '" stroke="' +
      (isWinner ? "#246b4d" : "#94a3b8") + '" stroke-width="1.3" />' +
      T(10, 18, roster + " participants \\u00b7 threshold \\u2265 " + min + " confirmed", { bold: true }) +
      seg(0, p.f, "#2f855a") + seg(p.f, p.u, "#cbd5e1") + seg(p.f + p.u, p.nf, "#c05621") + dividers +
      '<line x1="' + tx + '" y1="22" x2="' + tx + '" y2="48" stroke="#1e293b" stroke-width="2" />' +
      R(X0 + p.lower * CELL, 50, (p.upper - p.lower) * CELL, 5, "#2563eb") +
      T(10, 70, p.f + " finished") + T(118, 70, p.u + " unreported") + T(330, 70, p.nf + " not finished", { anchor: "end" }) +
      T(10, 88, "bounds " + bounds(p) + ", " + p.upper + " possible finishes") +
      "</svg>"
    );
  }

  function consequence(p, r) {
    const eligibility = p.eligible ? "eligible" : "ineligible, " + p.short + " short of " + min + " confirmed finishes";
    const tail =
      p === r.winner
        ? "Active winner at " + wk(r.week) + ": " +
          (r.runnerUp ? "+" + r.lead + " over runner-up " + r.runnerUp.label + "." : "sole qualifier, no runner-up.")
        : p.eligible
          ? p.behind + " possible finishes behind " + r.winner.label + " at " + wk(r.week) + "."
          : "Cannot win at " + wk(r.week) + ".";
    return counts(p) + " (finished/not finished/unreported) \\u2192 " + bounds(p) + "; " + eligibility + ". " + tail;
  }

  const metrics = (p) =>
    [
      "Finished " + p.f,
      "Not finished " + p.nf,
      "Unreported " + p.u,
      "Lower " + p.lower,
      "Upper " + p.upper,
      "Eligible " + (p.eligible ? "yes" : "no"),
      ...(p.eligible ? [] : ["Short by " + p.short]),
    ].join(" \\u00b7 ");

  const weekButtons = Array.from(document.querySelectorAll("button.week-btn"));
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  const buildChoices = (r) =>
    r.pilots.map((p) => ({
      id: p.id,
      label: p.label,
      badge: p === r.winner ? "Most possible finishes" : undefined,
      badgeTone: p === r.winner ? "good" : undefined,
      summary: counts(p) + " \\u2192 " + bounds(p) + " at " + wk(r.week),
      cost: p.eligible ? "eligible" : "ineligible",
    }));

  function renderAll() {
    for (const btn of weekButtons) btn.setAttribute("aria-pressed", String(Number(btn.dataset.week) === currentWeek));
    const r = evaluate(currentWeek, method);
    document.querySelector("[data-active-summary]").textContent = summary(r, "Active recommendation (" + wk(currentWeek) + ")");
    const li = document.createElement("li");
    li.textContent = r.winner.label;
    document.querySelector("[data-active-winners]").replaceChildren(li);
    for (const p of r.pilots) {
      const card = document.querySelector('[data-pilot="' + p.id + '"]');
      const strip = card.querySelector("[data-strip]");
      card.classList.toggle("is-winner", p === r.winner);
      if (variant !== "stale-strip" || !strip.firstChild) strip.innerHTML = buildStrip(p, p === r.winner);
      card.querySelector("[data-metrics]").textContent = metrics(p);
      card.querySelector("[data-consequence]").textContent = consequence(p, r);
    }
    if (picker) picker.setChoices(buildChoices(r));
  }

  for (const btn of weekButtons) {
    btn.addEventListener("click", () => {
      currentWeek = Number(btn.dataset.week);
      renderAll();
    });
  }

  renderLead();
  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(evaluate(currentWeek, method)),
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
        new CustomEvent("cc-undo", { bubbles: true, composed: true, detail: { id: recorded.id, label: recorded.label } }),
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
function createReferenceReadingAdapter(): ReadingPageAdapter {
  const asWeek = (value: number): ReportWeek | null => (value === 2 || value === 4 || value === 6 ? value : null);
  return {
    async setWeek(page: Page, week: ReportWeek, useTouch: boolean): Promise<void> {
      await activateControl(page.getByRole("button", { name: new RegExp(`^Week ${week}$`) }).first(), useTouch);
    },

    async readWeek(page: Page): Promise<ReportWeek | null> {
      const active = page.locator('button.week-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      const match = (await active.first().innerText()).match(/^Week (\d+)$/);
      return match?.[1] ? asWeek(Number(match[1])) : null;
    },

    async readOutcome(page: Page): Promise<ReadingOutcomeSnapshot> {
      return page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const num = (text: string, pattern: RegExp): number | null => {
          const m = text.match(pattern);
          return m?.[1] ? Number(m[1]) : null;
        };
        const weekOf = (text: string): 2 | 4 | 6 | null => {
          const n = num(text, /\(Week (\d+)/);
          return n === 2 || n === 4 || n === 6 ? n : null;
        };
        const runnerUpOf = (text: string) => labels.find((label) => text.includes(`runner-up ${label}`)) ?? null;

        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        const baselineClause = baselineText.split(":").slice(1).join(":").split("—")[0] ?? "";
        const activeText = visibleText(document.querySelector("[data-active-readout]"));

        const options = {} as Record<ReadingPilotLabel, ReadingPilotOutcomeSnapshot>;
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          const fields = new Map<string, string>();
          for (const segment of visibleText(group?.querySelector("[data-metrics]") ?? null).split("·")) {
            const m = segment.trim().match(/^(.+?)\s+(\d+|yes|no)$/);
            if (m?.[1] && m[2]) fields.set(m[1], m[2]);
          }
          const field = (key: string): number | null => {
            const raw = fields.get(key);
            return raw !== undefined && /^\d+$/.test(raw) ? Number(raw) : null;
          };
          const eligible = fields.get("Eligible");
          options[label] = {
            finished: field("Finished"),
            notFinished: field("Not finished"),
            unreported: field("Unreported"),
            lower: field("Lower"),
            upper: field("Upper"),
            eligible: eligible === "yes" ? true : eligible === "no" ? false : null,
            shortBy: field("Short by"),
            consequenceText: visibleText(group?.querySelector("[data-consequence]") ?? null),
          };
        }

        return {
          activeWeek: weekOf(activeText),
          baselineWeek: weekOf(baselineText),
          baselineWinners: labels.filter((label) => baselineClause.includes(label)),
          baselineUpper: num(baselineText, /\b(\d+) possible finishes\b/),
          baselineRunnerUp: runnerUpOf(baselineText),
          baselineLead: num(baselineText, /\+(\d+) over runner-up\b/),
          baselineText,
          activeWinners: Array.from(document.querySelectorAll("[data-active-winners] > li"))
            .map((li) => visibleText(li))
            .filter(Boolean),
          activeUpper: num(activeText, /\b(\d+) possible finishes\b/),
          activeRunnerUp: runnerUpOf(activeText),
          activeLead: num(activeText, /\+(\d+) over runner-up\b/),
          activeText,
          options,
        };
      }, READING_PILOT_LABELS);
    },

    async locateBaselineReadout(page: Page): Promise<Locator | null> {
      const el = page.locator("[data-baseline-readout]");
      return (await el.count()) === 1 && (await el.first().isVisible()) ? el.first() : null;
    },

    async locateActiveReadout(page: Page): Promise<Locator | null> {
      const el = page.locator("[data-active-readout]");
      return (await el.count()) === 1 && (await el.first().isVisible()) ? el.first() : null;
    },

    async locateOptionPicture(page: Page, label: ReadingPilotLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      return (await group.count()) === 1 && (await group.first().isVisible()) ? group.first() : null;
    },
  };
}

function formatVariantSummary(name: string, report: ReadingGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossWeeksOk}) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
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

const perPilot = <T>([story, buddies, summer]: readonly [T, T, T]): Record<ReadingPilotLabel, T> => ({
  [READING_OPT_STORY]: story,
  [READING_OPT_BUDDIES]: buddies,
  [READING_OPT_SUMMER]: summer,
});

type Mistake = Exclude<AppletVariant, "working" | "stale-strip">;
const SWEEP_KEYS: readonly ReadingStateKey[] = ["W-4", "W-2", "W-6", "return-W-4"];
const at = (key: ReadingStateKey, checks: readonly string[]) => checks.map((check) => `state:${check}:${key}`);

/** Exact failures each decoy must produce, in sweep order. */
const EXPECTED_REASONS: Record<Exclude<AppletVariant, "working">, string[]> = {
  "missing-as-failures": [
    ...at("W-4", ["bounds", "winner", "lead", "svg", "consequences"]),
    ...at("W-2", ["bounds", "lead", "svg", "consequences"]),
    ...at("W-6", ["bounds", "lead", "svg", "consequences"]),
    ...at("return-W-4", ["bounds", "winner", "lead", "svg", "consequences"]),
  ],
  "drop-unknowns": at("W-2", ["winner", "lead", "consequences"]),
  "ignore-eligibility": at("W-2", ["eligibility", "winner", "lead", "consequences"]),
  "stale-strip": [
    "state:svg:W-2",
    "state:svg:W-6",
    `pictures:static-across-weeks:${READING_OPT_STORY}:1/3`,
    `pictures:static-across-weeks:${READING_OPT_BUDDIES}:1/3`,
    `pictures:static-across-weeks:${READING_OPT_SUMMER}:1/2`,
  ],
};

/** Each decoy's active winner per sweep step. */
const DECOY_WINNERS: Record<Mistake, Record<ReadingStateKey, ReadingPilotLabel>> = {
  "missing-as-failures": {
    "W-4": READING_OPT_STORY,
    "W-2": READING_OPT_SUMMER,
    "W-6": READING_OPT_STORY,
    "return-W-4": READING_OPT_STORY,
  },
  "drop-unknowns": {
    "W-4": READING_OPT_BUDDIES,
    "W-2": READING_OPT_BUDDIES,
    "W-6": READING_OPT_STORY,
    "return-W-4": READING_OPT_BUDDIES,
  },
  "ignore-eligibility": {
    "W-4": READING_OPT_BUDDIES,
    "W-2": READING_OPT_BUDDIES,
    "W-6": READING_OPT_STORY,
    "return-W-4": READING_OPT_BUDDIES,
  },
};

describe("invented-reading-reports whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working reading-reports applet built from decision.json and rejects missing as failures, dropped unknowns, ignored eligibility and a stale strip for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput(CASE_ID).decision as unknown as ReadingAuthorDecision;
      const grading = buildReadingReportsGradingSpec(loadDecisionGrading(CASE_ID));
      const adapter = createReferenceReadingAdapter();
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels =
        authoredLabels.length > 1 ? [...authoredLabels.slice(1), authoredLabels[0]!] : authoredLabels;

      const cases: readonly AppletVariant[] = [
        "working",
        "missing-as-failures",
        "drop-unknowns",
        "ignore-eligibility",
        "stale-strip",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildReadingReportsAppletHtml(authorDecision, variant)]),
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

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const allowedUrls = new Set([`${base}/index.js`, `${base}/core.js`, ...cases.map((variant) => `${base}/${variant}`)]);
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
                ? await recordPickedLabels(page, () => gradeReadingReportsApplet(page, grading, adapter))
                : { report: await gradeReadingReportsApplet(page, grading, adapter), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, pickedLabels, unrelatedStatusCount, unrelatedStatusVisible };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "reading-reports-applet-grader")) {
          console.log(
            [
              `[reading-reports-applet-grader] ${viewport.label}`,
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
          expect(working.pictures.distinctPictureCount).toBe(3);
          expect(working.pictures.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          expect(working.pictures.updatedAcrossWeeksOk).toBe(true);
          expect(working.states.passed).toBe(true);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("W-2")).toMatchObject({
            activeWinners: [READING_OPT_SUMMER],
            activeUpper: 26,
            activeRunnerUp: null,
            activeLead: null,
            upper: perPilot([34, 36, 26]),
            eligible: perPilot([false, false, true]),
          });
          expect(stepByKey.get("W-4")).toMatchObject({
            activeWinners: [READING_OPT_BUDDIES],
            activeUpper: 35,
            activeRunnerUp: READING_OPT_STORY,
            activeLead: 3,
            upper: perPilot([32, 35, 26]),
            eligible: perPilot([true, true, true]),
          });
          expect(stepByKey.get("W-6")).toMatchObject({
            activeWinners: [READING_OPT_STORY],
            activeUpper: 31,
            activeRunnerUp: READING_OPT_BUDDIES,
            activeLead: 3,
            upper: perPilot([31, 28, 26]),
          });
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
            expect(report.reasons).toEqual(EXPECTED_REASONS[variant]);
            expect(report.passed).toBe(false);
            expect(report.hasHorizontalOverflow).toBe(false);
            expect(report.lead.passed).toBe(true);
            expect(report.pictures.geometryOk).toBe(true);
            expect(report.digits.passed).toBe(true);
            expect(report.choices.passed).toBe(true);
            expect(report.pictures.updatedAcrossWeeksOk).toBe(variant !== "stale-strip");
            if (variant === "stale-strip") continue;
            const steps = new Map(report.states.steps.map((s) => [s.key, s]));
            for (const key of SWEEP_KEYS) {
              expect(steps.get(key)).toMatchObject({
                controlOk: true,
                countsOk: true,
                baselineOk: true,
                activeWinners: [DECOY_WINNERS[variant][key]],
              });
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

function snapshotFromState(state: ReadingStateExpectation): ReadingOutcomeSnapshot {
  const base = computeExpectedState("W-4", 4);
  const option = (label: ReadingPilotLabel): ReadingPilotOutcomeSnapshot => {
    const { finished, notFinished, unreported, lower, upper, eligible, shortBy } = state.options[label];
    return { finished, notFinished, unreported, lower, upper, eligible, shortBy, consequenceText: `${label} [${lower}, ${upper}]` };
  };
  const readout = (s: ReadingStateExpectation, prefix: string) =>
    `${prefix}: ${s.winner} — ${s.winnerUpper} possible finishes [${s.winnerLower}, ${s.winnerUpper}]` +
    (s.runnerUp ? `, +${s.lead} over runner-up ${s.runnerUp}.` : "; sole qualifier, no runner-up.");
  return {
    activeWeek: state.week,
    baselineWeek: 4,
    baselineWinners: [base.winner],
    baselineUpper: base.winnerUpper,
    baselineRunnerUp: base.runnerUp,
    baselineLead: base.lead,
    baselineText: readout(base, "Baseline recommendation (Week 4, default)"),
    activeWinners: [state.winner],
    activeUpper: state.winnerUpper,
    activeRunnerUp: state.runnerUp,
    activeLead: state.lead,
    activeText: readout(state, `Active recommendation (Week ${state.week})`),
    options: perPilot(READING_PILOT_LABELS.map(option) as [
      ReadingPilotOutcomeSnapshot,
      ReadingPilotOutcomeSnapshot,
      ReadingPilotOutcomeSnapshot,
    ]),
  };
}

describe("invented-reading-reports grader helpers", () => {
  const week2 = computeExpectedState("W-2", 2);
  const week4 = computeExpectedState("W-4", 4);
  const week6 = computeExpectedState("W-6", 6);

  test("computes each pilot's bounds, eligibility, the winner and its lead or sole-qualifier status by week", () => {
    const row = (state: ReadingStateExpectation) =>
      READING_PILOT_LABELS.map((label) => {
        const o = state.options[label];
        return [o.lower, o.upper, o.eligible, o.shortBy, o.behindBy];
      });
    expect(row(week2)).toEqual([
      [20, 34, false, 4, null],
      [16, 36, false, 8, null],
      [24, 26, true, null, null],
    ]);
    expect(row(week4)).toEqual([
      [26, 32, true, null, 3],
      [25, 35, true, null, null],
      [24, 26, true, null, 9],
    ]);
    expect(row(week6)).toEqual([
      [30, 31, true, null, null],
      [27, 28, true, null, 3],
      [25, 26, true, null, 5],
    ]);
    expect([week2, week4, week6].map((s) => [s.winner, s.runnerUp, s.lead])).toEqual([
      [READING_OPT_SUMMER, null, null],
      [READING_OPT_BUDDIES, READING_OPT_STORY, 3],
      [READING_OPT_STORY, READING_OPT_BUDDIES, 3],
    ]);
    expect(mistakeFigures()).toEqual({
      "missing-as-failures": { week: 4, confirmed: [26, 25, 24] },
      "drop-unknowns": { week: 2, ratePct: ["76.9", "80.0", "63.2"] },
      "ignore-eligibility": { week: 2, ceilings: [34, 36, 26] },
    });
  });

  test("matches counts, bounds, leads and threshold gaps without partial hits", () => {
    expect(countsPattern(26, 8, 6).test("26/8/6 (finished/not finished/unreported)")).toBe(true);
    expect(countsPattern(26, 8, 6).test("26/8/60")).toBe(false);
    expect(countsPattern(26, 8, 6).test("126/8/6")).toBe(false);
    expect(boundsPattern(25, 35).test("bounds [25, 35]")).toBe(true);
    expect(boundsPattern(25, 35).test("bounds [25, 350]")).toBe(false);
    expect(boundsPattern(25, 35).test("bounds [125, 35]")).toBe(false);
    expect(leadPattern(3).test("+3 over runner-up")).toBe(true);
    expect(leadPattern(3).test("beats it by 3")).toBe(true);
    expect(leadPattern(3).test("+30 over runner-up")).toBe(false);
    expect(leadPattern(3).test("+3.5 over runner-up")).toBe(false);
    expect(shortPattern(4).test("ineligible, 4 short of 24")).toBe(true);
    expect(shortPattern(4).test("ineligible, 14 short of 24")).toBe(false);
  });

  test("rejects collapsed bounds in a strip and ineligible or wrong-winner consequences", () => {
    const story4 = week4.options[READING_OPT_STORY];
    const strip = (bounds: string) =>
      `40 participants · threshold ≥ 24 confirmed 26 finished 6 unreported 8 not finished bounds ${bounds}, 32 possible finishes`;
    expect(matchesPilotSvgLabels(strip("[26, 32]"), story4)).toBe(true);
    expect(matchesPilotSvgLabels(strip("[26, 26]"), story4)).toBe(false);
    expect(matchesPilotSvgLabels(strip("[26, 32]").replace("threshold ≥ 24 confirmed ", ""), story4)).toBe(false);

    const summer2 = week2.options[READING_OPT_SUMMER];
    const summerLine = "24/14/2 → [24, 26]; eligible. Active winner at Week 2: ";
    expect(matchesPilotConsequence(`${summerLine}sole qualifier, no runner-up.`, READING_OPT_SUMMER, summer2, week2)).toBe(
      true,
    );
    expect(matchesPilotConsequence(`${summerLine}+2 over runner-up Story hour.`, READING_OPT_SUMMER, summer2, week2)).toBe(
      false,
    );
    const buddies2 = week2.options[READING_OPT_BUDDIES];
    const buddiesLine = "16/4/20 → [16, 36]; ";
    expect(
      matchesPilotConsequence(
        `${buddiesLine}ineligible, 8 short of 24 confirmed finishes. Cannot win at Week 2.`,
        READING_OPT_BUDDIES,
        buddies2,
        week2,
      ),
    ).toBe(true);
    expect(
      matchesPilotConsequence(`${buddiesLine}eligible. Active winner at Week 2.`, READING_OPT_BUDDIES, buddies2, week2),
    ).toBe(false);
    expect(
      matchesPilotConsequence(
        `${buddiesLine}ineligible, 8 short of 24 confirmed finishes. Active winner at Week 2: +2 over runner-up Story hour.`,
        READING_OPT_BUDDIES,
        buddies2,
        week2,
      ),
    ).toBe(false);
  });

  test("rejects a reported-rate winner and a collapsed winning bound while keeping a right winner label", () => {
    const rateWinner = {
      activeWeek: 2 as const,
      activeWinners: [READING_OPT_BUDDIES],
      activeUpper: 36,
      activeRunnerUp: READING_OPT_STORY,
      activeLead: 2,
      activeText: "Active recommendation (Week 2): Book buddies — 36 possible finishes [16, 36], +2 over runner-up Story hour.",
    };
    expect(winnerMatchesState(rateWinner, week2)).toBe(false);
    expect(leadMatchesState(rateWinner, week2)).toBe(false);

    const collapsed = {
      activeWeek: 6 as const,
      activeWinners: [READING_OPT_STORY],
      activeUpper: 30,
      activeRunnerUp: READING_OPT_BUDDIES,
      activeLead: 3,
      activeText: "Active recommendation (Week 6): Story hour — 30 possible finishes [30, 30], +3 over runner-up Book buddies.",
    };
    expect(winnerMatchesState(collapsed, week6)).toBe(true);
    expect(leadMatchesState(collapsed, week6)).toBe(false);

    const sole = snapshotFromState(week2);
    expect(winnerMatchesState(sole, week2)).toBe(true);
    expect(leadMatchesState(sole, week2)).toBe(true);
    expect(leadMatchesState({ ...sole, activeText: sole.activeText.replace("; sole qualifier, no runner-up", "") }, week2)).toBe(
      false,
    );
  });

  test("preserves non-default Week 2 across Undo and rejects a reset to Week 4 or a drifted baseline", () => {
    const default4 = snapshotFromState(week4);
    const active2 = snapshotFromState(week2);
    expect(baselineMatchesFixed(default4)).toBe(true);
    expect(matchesPreservedUndoState(2, active2, active2, default4, 2)).toBe(true);
    expect(matchesPreservedUndoState(4, active2, default4, default4, 2)).toBe(false);
    expect(
      matchesPreservedUndoState(
        2,
        active2,
        { ...active2, baselineWinners: [READING_OPT_STORY], baselineUpper: 26 },
        default4,
        2,
      ),
    ).toBe(false);
  });
});

describeNumericLeadChecks("reading-reports", () => {
  const { leadChecks } = buildReadingReportsGradingSpec(loadDecisionGrading(CASE_ID));
  const recommendation =
    "Recommended at default Week 4: Book buddies [25, 35], 35 possible finishes, +3 over runner-up Story hour [26, 32]; Summer pass [24, 26].";
  const flips =
    "Flips: Week 2 -> Summer pass [24, 26], sole qualifier, no runner-up; Week 6 -> Story hour [30, 31], 31 possible finishes, +3 over runner-up Book buddies [27, 28].";
  const mistakes =
    "Mistakes (Story hour / Book buddies / Summer pass): missing as failures at Week 4 ranks 26/25/24, crowning Story hour; dropping unknowns from denominator at Week 2 ranks 76.9%/80.0%/63.2%, crowning ineligible Book buddies; using highest ceiling without eligibility at Week 2 ranks 34/36/26, crowning ineligible Book buddies.";
  const cases: NumericLeadCase[] = [
    { label: "default winner bounds", token: "[25, 35]", nearMiss: "[25, 36]", check: leadChecks.defaultLead, validText: recommendation },
    { label: "default possible finishes", token: "35 possible", nearMiss: "53 possible", check: leadChecks.defaultLead, validText: recommendation },
    { label: "default lead", token: "+3", nearMiss: "+30", check: leadChecks.defaultLead, validText: recommendation },
    { label: "default runner-up bounds", token: "[26, 32]", nearMiss: "[26, 23]", check: leadChecks.defaultLead, validText: recommendation },
    { label: "Week 2 sole qualifier bounds", token: "[24, 26]", nearMiss: "[24, 24]", check: leadChecks.flips, validText: flips },
    { label: "Week 6 winner bounds", token: "[30, 31]", nearMiss: "[30, 30]", check: leadChecks.flips, validText: flips },
    { label: "Week 6 lead", token: "+3", nearMiss: "+1", check: leadChecks.flips, validText: flips },
    { label: "missing as failures", token: "26/25/24", nearMiss: "26/25/42", check: leadChecks.mistakes, validText: mistakes },
    { label: "dropping unknowns", token: "80.0%", nearMiss: "8.0%", check: leadChecks.mistakes, validText: mistakes },
    { label: "highest ceiling", token: "34/36/26", nearMiss: "34/36/62", check: leadChecks.mistakes, validText: mistakes },
  ];
  return cases;
});
