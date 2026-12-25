import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  escapeRegExp,
  formatFirstActivationMeasurement,
  guardRequiredScreenRuns,
  measureFirstActivationVisibleEffect,
  readEventLog,
  recordPickedLabels,
  runViewportCasesConcurrently,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  RESTORE_DEADLINE_HOURS,
  RESTORE_DEADLINES,
  RESTORE_DEFAULT_DEADLINE,
  RESTORE_FRI_05,
  RESTORE_FRI_18,
  RESTORE_OPT_MANUAL,
  RESTORE_OPT_PANEL,
  RESTORE_OPT_SNAPSHOT,
  RESTORE_OPTION_LABELS,
  RESTORE_PLANS,
  RESTORE_START_LABEL,
  RESTORE_THU_19,
  RESTORE_TOTAL_EDITS,
  activeCountMatchesState,
  baselineMatchesFixed,
  buildRestoreGradingSpec,
  computeRestoreState,
  editsPattern,
  eventualLossPattern,
  flipPattern,
  gradeMuralRestoreApplet,
  labelShownSparePattern,
  latePattern,
  matchesOptionConsequence,
  matchesOptionCounts,
  matchesOptionEligibility,
  matchesPreservedUndoState,
  matchesTimelineLabels,
  matchesTimelineMarks,
  shownPattern,
  sparePattern,
  winnerMatchesState,
  type RestoreDeadline,
  type RestoreGradeReport,
  type RestoreMethod,
  type RestoreOptionLabel,
  type RestoreOptionOutcomeSnapshot,
  type RestoreOutcomeSnapshot,
  type RestorePageAdapter,
  type RestoreStateExpectation,
  type RestoreStateKey,
} from "./mural-restore-applet-grader.ts";

type AppletVariant = RestoreMethod;
type DecoyVariant = Exclude<AppletVariant, "working">;

interface RestoreAuthorOption {
  id: string;
  label: string;
  finish_label: string;
  finish_offset_hours: number;
  shown_if_on_time: number;
  revert_window_start_hours: number | null;
  revert_window_end_exclusive_hours: number | null;
  revert_window_end_label: string | null;
  permanent_loss_offset_hours: number | null;
  permanent_loss_label: string | null;
  eventual_loss_edits: number;
}

interface RestoreAuthorDecision {
  what_it_is_for: { quote: string };
  facts: {
    venue: string;
    start_label: string;
    edits_since_snapshot: number;
    damaged_panel_edits: number;
    undamaged_panel_edits: number;
    projection_choices: Array<{ id: string; label: string; offset_hours: number }>;
    default_projection_label: string;
  };
  options: RestoreAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: string; choices: string[]; offsets_hours: number[] }>;
  card: {
    title: string;
    blocks: Array<{ kind: string; recommended?: string }>;
  };
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildMuralRestoreAppletHtml(decision: RestoreAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const deadlineInput = decision.changeable_inputs.find((c) => c.id === "projection_deadline");
  if (!optionsBlock?.recommended || !deadlineInput || decision.options.length !== 3) {
    throw new Error("invented-mural-restore author input is missing its three plans or the projection control");
  }
  const recommendedOpt = decision.options.find((o) => o.label === optionsBlock.recommended);
  if (!recommendedOpt) throw new Error("invented-mural-restore recommended plan is not one of its options");

  const facts = decision.facts;
  const offsets = Object.fromEntries(facts.projection_choices.map((c) => [c.label, c.offset_hours]));
  const deadlineButtonsHtml = deadlineInput.choices
    .map(
      (label) =>
        `<button type="button" class="proj-btn" data-deadline="${escapeHtml(label)}" aria-pressed="${label === deadlineInput.base ? "true" : "false"}">${escapeHtml(label)} (+${offsets[label]}h${label === deadlineInput.base ? ", default" : ""})</button>`,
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
    venue: facts.venue,
    start: facts.start_label,
    total: facts.edits_since_snapshot,
    damaged: facts.damaged_panel_edits,
    undamaged: facts.undamaged_panel_edits,
    defaultDeadline: deadlineInput.base,
    deadlines: deadlineInput.choices,
    offsets,
    recommendedId: recommendedOpt.id,
    plans: decision.options.map((o) => ({
      id: o.id,
      label: o.label,
      finish: o.finish_offset_hours,
      finishLabel: o.finish_label,
      shownIfOnTime: o.shown_if_on_time,
      revertEnd: o.revert_window_end_exclusive_hours,
      revertEndLabel: o.revert_window_end_label,
      lossHours: o.permanent_loss_offset_hours,
      lossLabel: o.permanent_loss_label,
      eventualBase: o.eventual_loss_edits,
    })),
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
  html, body { margin: 0; padding: 0; background: #f7f6f3; color: #1f1d1a; font: 13px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 6px 10px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 4px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14.5px; line-height: 1.2; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 4px 8px; border-left: 3px solid #7a4b1e; background: #f4ece2; border-radius: 6px; font-size: 10.5px; line-height: 1.24; }
  .lead-facts { display: grid; gap: 3px; padding: 5px 8px; background: #ffffff; border: 1px solid #dedad3; border-radius: 8px; font-size: 10.5px; line-height: 1.24; }
  .lead-facts p { margin: 0; overflow-wrap: anywhere; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #dedad3; border-radius: 10px; min-width: 0; }
  .proj-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .proj-group legend { font-size: 11px; font-weight: 600; color: #4f4a42; padding: 0; }
  .proj-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .proj-btn { min-height: 34px; padding: 4px 6px; border: 1px solid #d3cec5; border-radius: 8px; background: #ffffff; color: #1f1d1a; font: inherit; font-size: 11.5px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .proj-btn[aria-pressed="true"] { background: #7a4b1e; border-color: #7a4b1e; color: #ffffff; }
  .readouts { display: grid; gap: 5px; min-width: 0; }
  .readout-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #dedad3; background: #fbfaf8; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #b9a993; background: #f6f1ea; }
  .readout-box.is-active { border-color: #2f6f4f; background: #e9f4ee; }
  .readout-box p { margin: 0; font-size: 11px; line-height: 1.26; overflow-wrap: anywhere; }
  .winner-list { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11px; font-weight: 600; }
  .options { display: grid; gap: 8px; min-width: 0; }
  .option-card { padding: 9px; background: #ffffff; border: 1px solid #dedad3; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .option-card.is-winner { border-color: #2f6f4f; box-shadow: inset 3px 0 0 #2f6f4f; }
  .option-card.is-late { background: #f3f2ef; }
  .option-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; }
  .opt-svg { width: 100%; min-width: 0; }
  .opt-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .opt-metrics { margin: 0; font-size: 11px; color: #3d3933; overflow-wrap: anywhere; }
  .opt-consequence { margin: 0; font-size: 12px; color: #1f1d1a; line-height: 1.32; overflow-wrap: anywhere; }
  .pick-section { display: grid; gap: 4px; min-width: 0; }
  .pick-note { margin: 0; font-size: 11px; color: #4f4a42; }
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
      <p data-lead-facts></p>
      <p data-lead-recommendation></p>
      <p data-lead-flips></p>
      <p data-lead-mistakes></p>
    </div>
  </header>

  <section class="controls" aria-label="Projection deadline and recommendation comparison">
    <fieldset class="proj-group">
      <legend>${escapeHtml(deadlineInput.label)}</legend>
      <div class="proj-row">${deadlineButtonsHtml}</div>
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

  <section class="options" aria-label="Per-plan restoration timelines with live consequences">
    ${optionCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your restoration plan">
    <p class="pick-note">Pick records the plan choice only; Undo only undoes the pick, not the mural.</p>
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, start, total, defaultDeadline, deadlines, offsets, recommendedId, plans: PLANS } = DATA;
  let currentDeadline = defaultDeadline;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Each wrong method applies at every deadline; the stale variant keeps right numbers but never redraws its timeline.
  function evaluate(deadline, method) {
    const proj = offsets[deadline];
    const plans = PLANS.map((p) => {
      const onTime = method === "exclusive-finish" ? p.finish < proj : p.finish <= proj;
      const eligible = method === "ignoring-lateness" ? true : onTime;
      const noExpiry = method === "missing-expiry" && p.revertEnd !== null;
      const revertEnd = noExpiry ? Infinity : p.revertEnd;
      const notShown = total - p.shownIfOnTime;
      const inRevert = revertEnd !== null && proj >= p.finish && proj < revertEnd;
      let shown = p.shownIfOnTime;
      let recoverable = inRevert ? notShown : 0;
      const gone = notShown - recoverable;
      if (method === "recoverable-as-shown") {
        shown += recoverable;
        recoverable = 0;
      }
      return {
        ...p,
        eligible,
        noExpiry,
        spare: onTime ? proj - p.finish : null,
        late: onTime ? null : p.finish - proj,
        shown,
        recoverable,
        gone,
        eventual: noExpiry ? 0 : p.eventualBase,
      };
    });
    const ranked = plans.filter((q) => q.eligible).sort((a, b) => b.shown - a.shown);
    const winner = ranked[0];
    const runnerUp = ranked[1] ?? null;
    return { deadline, proj, plans, winner, runnerUp, lead: runnerUp ? winner.shown - runnerUp.shown : null };
  }

  const at = (deadline) => deadline + " (+" + offsets[deadline] + "h)";
  const margin = (q) => (q.spare !== null ? q.spare + "h spare" : q.late + "h late");
  const planOf = (result, label) => result.plans.find((q) => q.label === label);

  function headline(result) {
    const w = result.winner;
    return (
      w.label + " " + w.shown + " shown, " + margin(w) +
      (result.runnerUp
        ? ", " + result.lead + " edits ahead of " + result.runnerUp.label + " (" + result.runnerUp.shown + " shown)."
        : "; only eligible plan.")
    );
  }

  function renderLead() {
    const base = evaluate(defaultDeadline, "working");
    const flips = deadlines.filter((d) => d !== defaultDeadline).map((d) => evaluate(d, "working"));
    const late = base.plans.filter((q) => !q.eligible);
    document.querySelector("[data-lead-facts]").textContent =
      DATA.venue + ": " + total + " edits since Saturday's snapshot, " + DATA.damaged + " on the damaged panel and " +
      DATA.undamaged + " on undamaged panels. One plan starts " + start +
      " with no switching; a damaged or unfinished mural cannot project and no revert is assumed. Plans: " +
      PLANS.map((p) => p.label + " (+" + p.finish + "h, " + p.finishLabel + ")").join(", ") + ". Projection: " +
      deadlines.map((d) => d + " (+" + offsets[d] + "h" + (d === defaultDeadline ? ", default" : "") + ")").join(", ") +
      "; eligible iff finish <= projection.";
    document.querySelector("[data-lead-recommendation]").textContent =
      "Recommended at the default " + at(defaultDeadline) + ": " + base.winner.label + ": " + base.winner.shown +
      " shown, " + margin(base.winner) + " (1 minute slip misses), beating " + base.runnerUp.label + " (" +
      base.runnerUp.shown + " shown) by " + base.lead + " edits, while " +
      late.map((q) => q.label + " is " + q.late + "h late and ineligible").join(", ") + ".";
    document.querySelector("[data-lead-flips]").textContent =
      "Flips: " +
      flips
        .map((r) => {
          const w = r.winner;
          const tail = r.runnerUp
            ? "beating " + r.plans.filter((q) => q !== w && q.eligible).map((q) => q.label + " " + q.shown + " by " + (w.shown - q.shown) + " edits").join(" and ")
            : w.recoverable + " recoverable but absent until " + w.revertEndLabel + " exclusive, " + w.gone +
              " gone at projection, " + w.eventual + " eventual loss";
          return at(r.deadline) + " \\u2192 " + w.label + ": " + w.shown + " shown, " + margin(w) + ", " + tail;
        })
        .join("; ") + ".";
    const asShown = evaluate(deadlines[0], "recoverable-as-shown").winner;
    const exclusive = evaluate(defaultDeadline, "exclusive-finish");
    const noExpiry = planOf(evaluate(defaultDeadline, "missing-expiry"), PLANS[0].label);
    const ignoring = evaluate(deadlines[0], "ignoring-lateness").winner;
    document.querySelector("[data-lead-mistakes]").textContent =
      "Four mistakes fail: confusing recoverable with shown reports " + asShown.label + " " + asShown.shown +
      " shown at " + deadlines[0] + ", yet Revert cancels the restore; exclusive finish (finish < projection) drops " +
      base.winner.label + " at 0h spare and crowns " + exclusive.winner.label + " at " + defaultDeadline +
      "; missing expiry ignores the " + PLANS[0].lossLabel + " loss, claiming " + noExpiry.recoverable +
      " recoverable / " + noExpiry.gone + " gone / " + noExpiry.eventual + " eventual loss; ignoring lateness gives late plans counts, crowning " +
      ignoring.label + " " + ignoring.shown + " shown at " + deadlines[0] + " and " + defaultDeadline + ".";
  }

  const X0 = 14;
  const X1 = 326;
  const AXIS = 36;
  const xAt = (h) => Math.round((X0 + (Math.min(h, AXIS) / AXIS) * (X1 - X0)) * 100) / 100;

  function T(x, y, text, anchor) {
    return '<text x="' + x + '" y="' + y + '" font-size="10.5"' + (anchor ? ' text-anchor="' + anchor + '"' : "") +
      ' fill="#2b2824">' + esc(text) + "</text>";
  }

  function buildSvg(q, deadline) {
    const proj = offsets[deadline];
    const rows = [
      "Start " + start + " \\u2192 finish " + q.finishLabel + " (+" + q.finish + "h)",
      "Projection " + deadline + " (+" + proj + "h): " + margin(q),
    ];
    let shapes =
      '<line x1="' + X0 + '" y1="96" x2="' + X1 + '" y2="96" stroke="#8a847a" stroke-width="1" />' +
      '<rect class="plan-bar" x="' + X0 + '" y="74" width="' + (xAt(q.finish) - X0) + '" height="12" rx="2" fill="#7a4b1e" />';
    if (q.revertEnd !== null) {
      const end = q.noExpiry ? AXIS : q.revertEnd;
      shapes += '<rect class="revert-window" x="' + xAt(q.finish) + '" y="74" width="' + (xAt(end) - xAt(q.finish)) +
        '" height="12" fill="#d9a441" fill-opacity="0.55" />';
      if (q.noExpiry) {
        rows.push("Revert window from " + q.finishLabel + ", no expiry");
      } else {
        rows.push("Revert window " + q.finishLabel + "\\u2013" + q.revertEndLabel + " (exclusive)");
        rows.push("All " + q.eventualBase + " lost at " + q.lossLabel + " (+" + q.lossHours + "h)");
      }
    } else if (q.lossHours !== null) {
      rows.push(q.eventualBase + " lost at " + q.lossLabel + " on completion, no revert");
    } else {
      rows.push("No loss boundary: 0 lost");
    }
    if (q.lossHours !== null && !q.noExpiry) {
      shapes += '<line class="loss-mark" x1="' + xAt(q.lossHours) + '" y1="68" x2="' + xAt(q.lossHours) +
        '" y2="92" stroke="#b42318" stroke-width="2" stroke-dasharray="3 2" />';
    }
    shapes += '<line class="proj-mark" x1="' + xAt(proj) + '" y1="66" x2="' + xAt(proj) +
      '" y2="96" stroke="#1d4ed8" stroke-width="2" />';
    return (
      '<svg viewBox="0 0 340 114" role="img" aria-label="' + esc(q.label + " timeline at " + deadline) + '">' +
      rows.map((row, i) => T(X0, 14 + i * 16, row)).join("") +
      shapes +
      T(X0, 109, "+0h") +
      T(X1, 109, "+" + AXIS + "h", "end") +
      "</svg>"
    );
  }

  function counts(q) {
    return (
      q.shown + " shown, " + q.recoverable + " recoverable but absent" +
      (q.recoverable > 0 && !q.noExpiry ? " until " + q.revertEndLabel + " exclusive" : "") + ", " + q.gone +
      " gone at projection, " + q.eventual + " eventual loss"
    );
  }

  function formatConsequence(q, result) {
    const head = q.label + " finishes " + q.finishLabel + " (+" + q.finish + "h), " + margin(q);
    if (!q.eligible) return head + " for " + result.deadline + ": ineligible, no projected counts.";
    const body = head + ": " + counts(q);
    if (q === result.winner) {
      return body + " \\u2014 wins at " + result.deadline +
        (result.runnerUp ? ", " + result.lead + " edits ahead of " + result.runnerUp.label + "." : " as the only eligible plan.");
    }
    return body + " \\u2014 " + (result.winner.shown - q.shown) + " edits behind " + result.winner.label + " at " + result.deadline + ".";
  }

  function formatMetrics(q) {
    const parts = q.eligible
      ? ["Eligible", margin(q), q.shown + " shown", q.recoverable + " recoverable but absent", q.gone + " gone at projection", q.eventual + " eventual loss"]
      : ["Ineligible", margin(q), "no projected counts"];
    return parts.join(" \\u00b7 ");
  }

  const deadlineButtons = Array.from(document.querySelectorAll("button.proj-btn"));
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(result) {
    return result.plans.map((q) => ({
      id: q.id,
      label: q.label,
      badge: q === result.winner ? "Most shown" : q.eligible ? undefined : "Late",
      badgeTone: q === result.winner ? "good" : undefined,
      summary: q.eligible
        ? q.shown + " shown, " + margin(q) + " at " + result.deadline
        : margin(q) + " at " + result.deadline + ": ineligible",
    }));
  }

  const current = () => evaluate(currentDeadline, variant);

  function renderAll() {
    for (const btn of deadlineButtons) {
      btn.setAttribute("aria-pressed", btn.dataset.deadline === currentDeadline ? "true" : "false");
    }
    const result = current();
    const drawn = variant === "stale-timeline" ? evaluate(defaultDeadline, "working") : result;
    const drawnDeadline = variant === "stale-timeline" ? defaultDeadline : currentDeadline;
    document.querySelector("[data-active-summary]").textContent =
      "Active recommendation (" + currentDeadline + ", +" + result.proj + "h): " + headline(result);
    const winnersEl = document.querySelector("[data-active-winners]");
    winnersEl.replaceChildren();
    const li = document.createElement("li");
    li.textContent = result.winner.label;
    winnersEl.append(li);

    for (const q of result.plans) {
      const card = document.querySelector('[data-opt-card="' + q.id + '"]');
      card.classList.toggle("is-winner", q === result.winner);
      card.classList.toggle("is-late", !q.eligible);
      document.querySelector('[data-opt-svg="' + q.id + '"]').innerHTML = buildSvg(planOf(drawn, q.label), drawnDeadline);
      document.querySelector('[data-opt-metrics="' + q.id + '"]').textContent = formatMetrics(q);
      document.querySelector('[data-opt-consequence="' + q.id + '"]').textContent = formatConsequence(q, result);
    }

    if (picker) picker.setChoices(buildChoices(result));
  }

  for (const btn of deadlineButtons) {
    btn.addEventListener("click", () => {
      currentDeadline = btn.dataset.deadline;
      renderAll();
    });
  }

  document.querySelector("[data-baseline-summary]").textContent =
    "Baseline recommendation (fixed default " + defaultDeadline + ", +" + offsets[defaultDeadline] + "h): " +
    headline(evaluate(defaultDeadline, "working"));
  renderLead();
  picker = mountAnswerPick(pickHost, {
    choices: buildChoices(current()),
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
function createReferenceRestoreAdapter(): RestorePageAdapter {
  const parseDeadline = (text: string): RestoreDeadline | null =>
    (RESTORE_DEADLINES.map((d) => ({ d, i: text.indexOf(d) }))
      .filter(({ i }) => i >= 0)
      .sort((a, b) => a.i - b.i)[0]?.d ?? null);

  return {
    async setDeadline(page: Page, deadline: RestoreDeadline, useTouch: boolean): Promise<void> {
      const btn = page.getByRole("button", { name: new RegExp(`^${escapeRegExp(deadline)} \\(`) });
      await activateControl(btn.first(), useTouch);
    },

    async readDeadline(page: Page): Promise<RestoreDeadline | null> {
      const active = page.locator('button.proj-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parseDeadline(await active.first().innerText());
    },

    async readOutcome(page: Page): Promise<RestoreOutcomeSnapshot> {
      const raw = await page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const num = (text: string, pattern: RegExp): number | null => {
          const m = text.match(pattern);
          return m?.[1] ? Number(m[1]) : null;
        };
        const labelAlternatives = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
        const headline = new RegExp(
          `\\):\\s*(${labelAlternatives})\\s+(\\d+)\\s+shown,\\s*(?:(\\d+)h\\s+spare|\\d+h\\s+late)(?:,\\s*(\\d+)\\s+edits\\s+ahead)?`,
        );
        const readout = (selector: string) => {
          const text = visibleText(document.querySelector(selector));
          const m = text.match(headline);
          return {
            text,
            winner: m?.[1] ?? null,
            shown: m?.[2] ? Number(m[2]) : null,
            spare: m?.[3] ? Number(m[3]) : null,
            lead: m?.[4] ? Number(m[4]) : null,
          };
        };
        const centerX = (el: Element | null | undefined) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return (r.left + r.right) / 2;
        };

        const options = labels.map((label) => {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          const metrics = visibleText(group?.querySelector("[data-opt-metrics]") ?? null);
          const svg = group?.querySelector("svg") ?? null;
          const bar = svg?.querySelector("rect.plan-bar")?.getBoundingClientRect() ?? null;
          const revert = svg?.querySelector("rect.revert-window")?.getBoundingClientRect() ?? null;
          return {
            eligible: /^Eligible\b/.test(metrics) ? true : /^Ineligible\b/.test(metrics) ? false : null,
            spareHours: num(metrics, /(?<![\d.])(\d+)h\s+spare\b/),
            lateHours: num(metrics, /(?<![\d.])(\d+)h\s+late\b/),
            shown: num(metrics, /(?<![\d.])(\d+)\s+shown\b/),
            recoverable: num(metrics, /(?<![\d.])(\d+)\s+recoverable\b/),
            gone: num(metrics, /(?<![\d.])(\d+)\s+gone\b/),
            eventualLoss: num(metrics, /(?<![\d.])(\d+)\s+eventual\s+loss\b/),
            marks: svg
              ? {
                  start: bar ? bar.left : null,
                  finish: bar ? bar.right : null,
                  projection: centerX(svg.querySelector("line.proj-mark")),
                  loss: centerX(svg.querySelector("line.loss-mark")),
                  revertEnd: revert ? revert.right : null,
                }
              : null,
            consequenceText: visibleText(group?.querySelector("[data-opt-consequence]") ?? null),
          };
        });

        return {
          baseline: readout("[data-baseline-readout]"),
          active: readout("[data-active-readout]"),
          activeWinners: Array.from(document.querySelectorAll("[data-active-winners] > li"))
            .map((li) => visibleText(li))
            .filter(Boolean),
          options,
        };
      }, RESTORE_OPTION_LABELS);

      const options = Object.fromEntries(
        RESTORE_OPTION_LABELS.map((label, idx) => [label, raw.options[idx]]),
      ) as Record<RestoreOptionLabel, RestoreOptionOutcomeSnapshot>;
      return {
        activeDeadline: parseDeadline(raw.active.text),
        baselineDeadline: parseDeadline(raw.baseline.text),
        baselineWinners: raw.baseline.winner ? [raw.baseline.winner] : [],
        baselineShown: raw.baseline.shown,
        baselineSpareHours: raw.baseline.spare,
        baselineLeadEdits: raw.baseline.lead,
        baselineText: raw.baseline.text,
        activeWinners: raw.activeWinners,
        activeShown: raw.active.shown,
        activeSpareHours: raw.active.spare,
        activeLeadEdits: raw.active.lead,
        activeText: raw.active.text,
        options,
      };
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

    async locateOptionPicture(page: Page, label: RestoreOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: RestoreGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossSettingsOk}) | states=${report.states.passed}(thu19=${report.states.snapshotWinsThu19Ok},fri05=${report.states.panelWinsFri05Ok},fri18=${report.states.manualWinsFri18Ok},ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

const STATE_KEYS: readonly RestoreStateKey[] = ["F-05", "T-19", "F-18", "return-F-05"];
const DEADLINE_OF: Record<RestoreStateKey, RestoreDeadline> = {
  "F-05": RESTORE_FRI_05,
  "T-19": RESTORE_THU_19,
  "F-18": RESTORE_FRI_18,
  "return-F-05": RESTORE_FRI_05,
};

const at = (key: RestoreStateKey, checks: readonly string[]) => checks.map((check) => `state:${check}:${key}`);
const atEach = (checks: Partial<Record<RestoreStateKey, readonly string[]>>) =>
  STATE_KEYS.flatMap((key) => at(key, checks[key] ?? []));

const WRONG_WINNER = ["eligibility", "counts", "winner", "active-count", "consequences"] as const;
const NO_EXPIRY = ["counts", "svg", "timeline", "consequences"] as const;

const EXPECTED_REASONS: Record<DecoyVariant, string[]> = {
  "recoverable-as-shown": at("T-19", ["counts", "active-count", "consequences"]),
  "exclusive-finish": atEach({
    "F-05": ["eligibility", "counts", "winner", "active-count", "svg", "consequences"],
    "return-F-05": ["eligibility", "counts", "winner", "active-count", "svg", "consequences"],
  }),
  "missing-expiry": atEach({ "F-05": NO_EXPIRY, "T-19": NO_EXPIRY, "F-18": NO_EXPIRY, "return-F-05": NO_EXPIRY }),
  "ignoring-lateness": atEach({ "F-05": WRONG_WINNER, "T-19": WRONG_WINNER, "return-F-05": WRONG_WINNER }),
  "stale-timeline": [
    ...at("T-19", ["svg", "timeline"]),
    ...at("F-18", ["svg", "timeline"]),
    ...RESTORE_OPTION_LABELS.map((label) => `pictures:static-across-settings:${label}:1/3`),
  ],
};

const perPlan = <T>(values: readonly T[]) =>
  Object.fromEntries(RESTORE_OPTION_LABELS.map((label, idx) => [label, values[idx]])) as Record<RestoreOptionLabel, T>;
const planValues = <T>(state: RestoreStateExpectation, read: (o: RestoreStateExpectation["options"][RestoreOptionLabel]) => T) =>
  perPlan(RESTORE_OPTION_LABELS.map((label) => read(state.options[label])));

describe("invented-mural-restore whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working mural-restore applet built from decision.json and rejects recoverable as shown, an exclusive finish, a missing expiry, ignored lateness and a stale timeline for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-mural-restore").decision as unknown as RestoreAuthorDecision;
      const grading = buildRestoreGradingSpec(loadDecisionGrading("invented-mural-restore"));
      const defaultState = grading.states.find((state) => state.key === "F-05");
      const thu19State = grading.states.find((state) => state.key === "T-19");
      if (!defaultState || !thu19State) {
        throw new Error("invented-mural-restore grading spec is missing its F-05 or T-19 state");
      }
      const formatExpectedSummary = (state: RestoreStateExpectation) => {
        const tail =
          state.runnerUp !== null && state.leadEdits !== null
            ? `, ${state.leadEdits} edits ahead of ${state.runnerUp} (${state.options[state.runnerUp].shown} shown).`
            : "; only eligible plan.";
        return `Active recommendation (${state.deadline}, +${RESTORE_DEADLINE_HOURS[state.deadline]}h): ${state.winner} ${state.winnerShown} shown, ${state.winnerSpareHours}h spare${tail}`;
      };
      const expectedDefaultSummary = formatExpectedSummary(defaultState);
      const expectedThu19Summary = formatExpectedSummary(thu19State);
      const adapter = createReferenceRestoreAdapter();
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels =
        authoredLabels.length > 1 ? [...authoredLabels.slice(1), authoredLabels[0]!] : authoredLabels;

      const cases: readonly AppletVariant[] = [
        "working",
        "recoverable-as-shown",
        "exclusive-finish",
        "missing-expiry",
        "ignoring-lateness",
        "stale-timeline",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildMuralRestoreAppletHtml(authorDecision, variant)]),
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
            const vp = page.viewportSize();
            let firstThu19Tap = null as FirstActivationMeasurement | null;
            const runAdapter: RestorePageAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? {
                    ...adapter,
                    setDeadline: async (p, deadline, useTouch) => {
                      if (firstThu19Tap || deadline !== thu19State.deadline) {
                        return adapter.setDeadline(p, deadline, useTouch);
                      }
                      const beforeLog = await readEventLog(p);
                      const measured = await measureFirstActivationVisibleEffect({
                        control: p.getByRole("button", { name: new RegExp(`^${escapeRegExp(deadline)} \\(`) }),
                        consequence: p.locator("[data-active-summary]"),
                        expectedConsequence: expectedThu19Summary,
                        useTouch,
                      });
                      const afterLog = await readEventLog(p);
                      const recordedStatus = await p
                        .getByRole("status")
                        .filter({ hasText: /\bRecorded:\s*"[^"]+"/ })
                        .count();
                      const reasons = [...measured.reasons];
                      if (measured.beforeConsequence !== expectedDefaultSummary) reasons.push("initial-summary-mismatch");
                      if (
                        measured.afterConsequence !== expectedThu19Summary &&
                        !reasons.includes("consequence-text-mismatch")
                      ) {
                        reasons.push("consequence-text-mismatch");
                      }
                      if (
                        afterLog.picks.length !== beforeLog.picks.length ||
                        afterLog.undos.length !== beforeLog.undos.length ||
                        recordedStatus !== 0
                      ) {
                        reasons.push("recorded-during-first-activation");
                      }
                      firstThu19Tap = { ...measured, reasons, passed: reasons.length === 0 && measured.passed };
                    },
                  }
                : adapter;
            const { report, pickedLabels } =
              variant === "working"
                ? await recordPickedLabels(page, () => gradeMuralRestoreApplet(page, grading, runAdapter))
                : { report: await gradeMuralRestoreApplet(page, grading, runAdapter), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, pickedLabels, unrelatedStatusCount, unrelatedStatusVisible, firstThu19Tap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "mural-restore-applet-grader")) {
          console.log(
            [
              `[mural-restore-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const reportOf = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = reportOf("working");
          if (workingRun?.firstThu19Tap) {
            console.log(
              formatFirstActivationMeasurement("mural-restore-first-activation", viewport.label, workingRun.firstThu19Tap),
            );
          }
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;
          if (viewport.width === 390 && viewport.height === 844) {
            const firstTap = workingRun.firstThu19Tap;
            expect(firstTap).not.toBeNull();
            if (firstTap) {
              expect(firstTap.reasons).toEqual([]);
              expect(firstTap.beforeConsequence).toBe(expectedDefaultSummary);
              expect(firstTap.afterConsequence).toBe(expectedThu19Summary);
              expect(firstTap.scrollBefore).toEqual([0, 0]);
              expect(firstTap.scrollAfter).toEqual([0, 0]);
              expect(firstTap.trustedPointerTypes).toEqual(["touch"]);
              expect(firstTap.effect.reason).toBeNull();
              expect(firstTap.effect.consequenceRect).not.toBeNull();
              expect(firstTap.effect.passed).toBe(true);
              expect(firstTap.passed).toBe(true);
            }
          }

          // The active readout is an unrelated role="status" that stays present and visible.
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
          expect(working.states.snapshotWinsThu19Ok).toBe(true);
          expect(working.states.panelWinsFri05Ok).toBe(true);
          expect(working.states.manualWinsFri18Ok).toBe(true);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("F-05")?.activeWinners).toEqual([RESTORE_OPT_PANEL]);
          expect(stepByKey.get("F-05")?.activeShown).toBe(8);
          expect(stepByKey.get("F-05")?.activeLeadEdits).toBe(8);
          expect(stepByKey.get("F-05")?.eligible).toEqual(perPlan([true, true, false]));
          expect(stepByKey.get("F-05")?.shown).toEqual(perPlan([0, 8, null]));
          expect(stepByKey.get("T-19")?.activeWinners).toEqual([RESTORE_OPT_SNAPSHOT]);
          expect(stepByKey.get("T-19")?.activeShown).toBe(0);
          expect(stepByKey.get("T-19")?.activeLeadEdits).toBeNull();
          expect(stepByKey.get("T-19")?.eligible).toEqual(perPlan([true, false, false]));
          expect(stepByKey.get("T-19")?.shown).toEqual(perPlan([0, null, null]));
          expect(stepByKey.get("F-18")?.activeWinners).toEqual([RESTORE_OPT_MANUAL]);
          expect(stepByKey.get("F-18")?.activeShown).toBe(14);
          expect(stepByKey.get("F-18")?.activeLeadEdits).toBe(6);
          expect(stepByKey.get("F-18")?.eligible).toEqual(perPlan([true, true, true]));
          expect(stepByKey.get("F-18")?.shown).toEqual(perPlan([0, 8, 14]));
          expect(working.digits.passed).toBe(true);
          expect(workingRun.pickedLabels).toEqual(expectedPickedLabels);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.pickLeavesMuralOk).toBe(true);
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
            expect(report.pictures.distinctPictureCount).toBe(3);
            expect(report.pictures.updatedAcrossSettingsOk).toBe(variant !== "stale-timeline");
            expect(report.states.noRecordOk).toBe(true);
            expect(report.digits.passed).toBe(true);
            expect(report.choices.steps).toHaveLength(authoredLabels.length);
            expect(report.choices.steps.every((step) => step.ok)).toBe(true);
            expect(report.choices.pickLeavesMuralOk).toBe(true);
            expect(report.choices.restoredChooserOk).toBe(true);
            expect(report.choices.statePreservedOk).toBe(true);
            expect(report.choices.passed).toBe(true);

            const steps = new Map(report.states.steps.map((s) => [s.key, s]));
            for (const key of STATE_KEYS) {
              const step = steps.get(key);
              const decoy = computeRestoreState(key, DEADLINE_OF[key], variant);
              const expected = computeRestoreState(key, DEADLINE_OF[key]);
              expect(step?.controlOk).toBe(true);
              expect(step?.baselineOk).toBe(true);
              expect(step?.eligible).toEqual(planValues(decoy, (o) => o.eligible));
              expect(step?.shown).toEqual(planValues(decoy, (o) => o.shown));
              expect(step?.activeWinners).toEqual([decoy.winner]);
              expect(step?.activeShown).toBe(decoy.winnerShown);
              expect(step?.winnerOk).toBe(decoy.winner === expected.winner);
            }
            if (variant === "recoverable-as-shown") {
              // Right winner at Thu 19:00 with the recoverable edits miscounted as shown.
              expect(steps.get("T-19")?.winnerOk).toBe(true);
              expect(steps.get("T-19")?.activeShown).toBe(14);
            }
            if (variant === "exclusive-finish") {
              expect(steps.get("F-05")?.activeWinners).toEqual([RESTORE_OPT_SNAPSHOT]);
              expect(steps.get("F-05")?.eligible[RESTORE_OPT_PANEL]).toBe(false);
            }
            if (variant === "ignoring-lateness") {
              expect(steps.get("T-19")?.activeWinners).toEqual([RESTORE_OPT_MANUAL]);
              expect(steps.get("F-05")?.activeWinners).toEqual([RESTORE_OPT_MANUAL]);
              expect(steps.get("F-18")?.ok).toBe(true);
            }
            if (variant === "stale-timeline") {
              expect(steps.get("F-05")?.ok).toBe(true);
              expect(steps.get("return-F-05")?.ok).toBe(true);
              expect(steps.get("T-19")?.consequencesOk).toBe(true);
              expect(steps.get("F-18")?.countsOk).toBe(true);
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

function snapshotFromState(state: RestoreStateExpectation): RestoreOutcomeSnapshot {
  const option = (label: RestoreOptionLabel): RestoreOptionOutcomeSnapshot => {
    const o = state.options[label];
    const px = (hours: number | null) => (hours === null ? null : 14 + hours * 10);
    return {
      eligible: o.eligible,
      spareHours: o.spareHours,
      lateHours: o.lateHours,
      shown: o.shown,
      recoverable: o.recoverable,
      gone: o.gone,
      eventualLoss: o.eventualLoss,
      marks: {
        start: 14,
        finish: px(o.marks.finish),
        projection: px(o.marks.projection),
        loss: px(o.marks.loss),
        revertEnd: px(o.marks.revertEnd),
      },
      consequenceText: `${label} at ${state.deadline}.`,
    };
  };
  const lead = state.leadEdits === null ? "; only eligible plan." : `, ${state.leadEdits} edits ahead.`;
  return {
    activeDeadline: state.deadline,
    baselineDeadline: RESTORE_FRI_05,
    baselineWinners: [RESTORE_OPT_PANEL],
    baselineShown: 8,
    baselineSpareHours: 0,
    baselineLeadEdits: 8,
    baselineText:
      "Baseline recommendation (fixed default Fri 05:00, +20h): Panel reset 8 shown, 0h spare, 8 edits ahead of Snapshot restore (0 shown).",
    activeWinners: [state.winner],
    activeShown: state.winnerShown,
    activeSpareHours: state.winnerSpareHours,
    activeLeadEdits: state.leadEdits,
    activeText: `Active recommendation (${state.deadline}): ${state.winner} ${state.winnerShown} shown, ${state.winnerSpareHours}h spare${lead}`,
    options: {
      [RESTORE_OPT_SNAPSHOT]: option(RESTORE_OPT_SNAPSHOT),
      [RESTORE_OPT_PANEL]: option(RESTORE_OPT_PANEL),
      [RESTORE_OPT_MANUAL]: option(RESTORE_OPT_MANUAL),
    },
  };
}

describe("invented-mural-restore grader helpers", () => {
  const thu19 = computeRestoreState("T-19", RESTORE_THU_19);
  const fri05 = computeRestoreState("F-05", RESTORE_FRI_05);
  const fri18 = computeRestoreState("F-18", RESTORE_FRI_18);

  test("keeps each plan's published finish, revert window, loss boundary and the three deadlines", () => {
    const decision = loadDecisionInput("invented-mural-restore").decision as unknown as RestoreAuthorDecision;
    expect(decision.options.map((o) => o.label)).toEqual([...RESTORE_OPTION_LABELS]);
    for (const opt of decision.options) {
      const plan = RESTORE_PLANS[opt.label as RestoreOptionLabel];
      expect(plan.finishHours).toBe(opt.finish_offset_hours);
      expect(plan.finishLabel).toBe(opt.finish_label);
      expect(plan.shownIfOnTime).toBe(opt.shown_if_on_time);
      expect(plan.revertEndExclusiveHours).toBe(opt.revert_window_end_exclusive_hours);
      expect(plan.lossHours).toBe(opt.permanent_loss_offset_hours);
      expect(plan.lossLabel).toBe(opt.permanent_loss_label);
      expect(plan.eventualLoss).toBe(opt.eventual_loss_edits);
    }
    expect(decision.facts.start_label).toBe(RESTORE_START_LABEL);
    expect(decision.facts.edits_since_snapshot).toBe(RESTORE_TOTAL_EDITS);
    expect(decision.facts.default_projection_label).toBe(RESTORE_DEFAULT_DEADLINE);
    expect(decision.facts.projection_choices.map((c) => [c.label, c.offset_hours])).toEqual(
      RESTORE_DEADLINES.map((d) => [d, RESTORE_DEADLINE_HOURS[d]]),
    );
  });

  test("computes eligibility, margins, the three separate counts and a sole winner at each deadline", () => {
    const row = (state: RestoreStateExpectation) =>
      RESTORE_OPTION_LABELS.map((label) => {
        const o = state.options[label];
        return [o.eligible, o.spareHours, o.lateHours, o.shown, o.recoverable, o.gone, o.eventualLoss, o.gapEdits];
      });
    expect(row(thu19)).toEqual([
      [true, 4, null, 0, 14, 0, 14, null],
      [false, null, 10, null, null, null, null, null],
      [false, null, 20, null, null, null, null, null],
    ]);
    expect(row(fri05)).toEqual([
      [true, 14, null, 0, 0, 14, 14, 8],
      [true, 0, null, 8, 0, 6, 6, 8],
      [false, null, 10, null, null, null, null, null],
    ]);
    expect(row(fri18)).toEqual([
      [true, 27, null, 0, 0, 14, 14, 14],
      [true, 13, null, 8, 0, 6, 6, 6],
      [true, 3, null, 14, 0, 0, 0, 6],
    ]);
    expect([thu19.winner, fri05.winner, fri18.winner]).toEqual([RESTORE_OPT_SNAPSHOT, RESTORE_OPT_PANEL, RESTORE_OPT_MANUAL]);
    expect([thu19.leadEdits, fri05.leadEdits, fri18.leadEdits]).toEqual([null, 8, 6]);
  });

  test("computes the four published mistakes and a timeline frozen at the default", () => {
    const asShown = computeRestoreState("T-19", RESTORE_THU_19, "recoverable-as-shown");
    expect([asShown.winner, asShown.winnerShown, asShown.options[RESTORE_OPT_SNAPSHOT].recoverable]).toEqual([
      RESTORE_OPT_SNAPSHOT,
      14,
      0,
    ]);
    const exclusive = computeRestoreState("F-05", RESTORE_FRI_05, "exclusive-finish");
    expect(exclusive.winner).toBe(RESTORE_OPT_SNAPSHOT);
    expect([exclusive.options[RESTORE_OPT_PANEL].eligible, exclusive.options[RESTORE_OPT_PANEL].lateHours]).toEqual([
      false,
      0,
    ]);
    const noExpiry = computeRestoreState("F-05", RESTORE_FRI_05, "missing-expiry").options[RESTORE_OPT_SNAPSHOT];
    expect([noExpiry.recoverable, noExpiry.gone, noExpiry.eventualLoss, noExpiry.marks.loss]).toEqual([14, 0, 0, null]);
    const ignoring = computeRestoreState("T-19", RESTORE_THU_19, "ignoring-lateness");
    expect([ignoring.winner, ignoring.winnerShown, ignoring.options[RESTORE_OPT_PANEL].shown]).toEqual([
      RESTORE_OPT_MANUAL,
      14,
      8,
    ]);
    expect(computeRestoreState("F-05", RESTORE_FRI_05, "ignoring-lateness").winner).toBe(RESTORE_OPT_MANUAL);
    const stale = computeRestoreState("F-18", RESTORE_FRI_18, "stale-timeline");
    expect(stale.options[RESTORE_OPT_MANUAL].marks.projection).toBe(20);
    expect(stale.winner).toBe(RESTORE_OPT_MANUAL);
  });

  test("matches hours, counts and bound plan claims without partial-number hits", () => {
    expect(sparePattern(4).test("4h spare")).toBe(true);
    expect(sparePattern(4).test("14h spare")).toBe(false);
    expect(sparePattern(0).test("10h spare")).toBe(false);
    expect(latePattern(0).test("10h late")).toBe(false);
    expect(latePattern(10).test("Manual repair on copy is 10h late")).toBe(true);
    expect(shownPattern(8).test("18 shown")).toBe(false);
    expect(shownPattern(0).test("0 shown")).toBe(true);
    expect(eventualLossPattern(14).test("14 eventual loss")).toBe(true);
    expect(eventualLossPattern(14).test("eventual loss 14")).toBe(true);
    expect(eventualLossPattern(4).test("14 eventual loss")).toBe(false);
    expect(eventualLossPattern(1).test("eventual loss 14")).toBe(false);
    expect(editsPattern(8).test("8 edits ahead")).toBe(true);
    expect(editsPattern(8).test("18 edits")).toBe(false);
    expect(labelShownSparePattern(RESTORE_OPT_PANEL, 8, 0).test("Panel reset: 8 shown, 0h spare")).toBe(true);
    expect(labelShownSparePattern(RESTORE_OPT_PANEL, 8, 0).test("Panel reset: 8 shown, 10h spare")).toBe(false);
    expect(
      flipPattern(RESTORE_THU_19, RESTORE_OPT_SNAPSHOT, 0, 4).test("Thu 19:00 (+10h) → Snapshot restore: 0 shown, 4h spare"),
    ).toBe(true);
    expect(
      flipPattern(RESTORE_THU_19, RESTORE_OPT_SNAPSHOT, 0, 4).test("Thu 19:00 (+10h) → Snapshot restore: 14 shown, 4h spare"),
    ).toBe(false);
  });

  test("rejects recoverable edits counted as shown, an unbounded revert and counts on a late plan", () => {
    const snap = snapshotFromState(thu19);
    const snapshotThu19 = thu19.options[RESTORE_OPT_SNAPSHOT];
    expect(matchesOptionCounts(snap.options[RESTORE_OPT_SNAPSHOT], snapshotThu19)).toBe(true);
    expect(
      matchesOptionCounts({ ...snap.options[RESTORE_OPT_SNAPSHOT], shown: 14, recoverable: 0 }, snapshotThu19),
    ).toBe(false);
    expect(matchesOptionCounts({ ...snap.options[RESTORE_OPT_SNAPSHOT], eventualLoss: 0 }, snapshotThu19)).toBe(false);
    const panelThu19 = thu19.options[RESTORE_OPT_PANEL];
    expect(matchesOptionEligibility(snap.options[RESTORE_OPT_PANEL], panelThu19)).toBe(true);
    expect(matchesOptionEligibility({ ...snap.options[RESTORE_OPT_PANEL], eligible: true }, panelThu19)).toBe(false);
    expect(matchesOptionCounts({ ...snap.options[RESTORE_OPT_PANEL], shown: 8, recoverable: 0, gone: 6, eventualLoss: 6 }, panelThu19)).toBe(
      false,
    );
    const panelFri05 = fri05.options[RESTORE_OPT_PANEL];
    expect(matchesOptionEligibility({ eligible: false, spareHours: null, lateHours: 0 }, panelFri05)).toBe(false);
  });

  test("requires every timeline boundary on one scale and the live deadline in its labels", () => {
    const snapshot = thu19.options[RESTORE_OPT_SNAPSHOT];
    const marks = snapshotFromState(thu19).options[RESTORE_OPT_SNAPSHOT].marks;
    expect(matchesTimelineMarks(marks, snapshot)).toBe(true);
    expect(matchesTimelineMarks(marks && { ...marks, projection: 14 + 20 * 10 }, snapshot)).toBe(false);
    expect(matchesTimelineMarks(marks && { ...marks, loss: null, revertEnd: 14 + 36 * 10 }, snapshot)).toBe(false);
    expect(matchesTimelineMarks(null, snapshot)).toBe(false);

    const labels = (projection: string) =>
      `Start Thu 09:00 → finish Thu 15:00 (+6h) ${projection} Revert window Thu 15:00–Thu 21:00 (exclusive) All 14 lost at Thu 21:00 (+12h) +0h +36h`;
    expect(matchesTimelineLabels(labels("Projection Thu 19:00 (+10h): 4h spare"), RESTORE_OPT_SNAPSHOT, snapshot, RESTORE_THU_19)).toBe(true);
    expect(matchesTimelineLabels(labels("Projection Fri 05:00 (+20h): 14h spare"), RESTORE_OPT_SNAPSHOT, snapshot, RESTORE_THU_19)).toBe(false);
    expect(
      matchesTimelineLabels(
        "Start Thu 09:00 → finish Thu 15:00 (+6h) Projection Thu 19:00 (+10h): 4h spare Revert window from Thu 15:00, no expiry",
        RESTORE_OPT_SNAPSHOT,
        snapshot,
        RESTORE_THU_19,
      ),
    ).toBe(false);
    const manual = fri18.options[RESTORE_OPT_MANUAL];
    expect(
      matchesTimelineLabels(
        "Start Thu 09:00 → finish Fri 15:00 (+30h) Projection Fri 18:00 (+33h): 3h spare No loss boundary: 0 lost",
        RESTORE_OPT_MANUAL,
        manual,
        RESTORE_FRI_18,
      ),
    ).toBe(true);
  });

  test("rejects a late plan with counts, a winner calling itself behind and a loser claiming the win", () => {
    const manualFri05 = fri05.options[RESTORE_OPT_MANUAL];
    expect(
      matchesOptionConsequence(
        "Manual repair on copy finishes Fri 15:00 (+30h), 10h late for Fri 05:00: ineligible, no projected counts.",
        RESTORE_OPT_MANUAL,
        manualFri05,
        fri05,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "Manual repair on copy finishes Fri 15:00 (+30h), 10h late: 14 shown, 0 recoverable but absent, 0 gone at projection, 0 eventual loss — wins at Fri 05:00.",
        RESTORE_OPT_MANUAL,
        manualFri05,
        fri05,
      ),
    ).toBe(false);
    const panel = "Panel reset finishes Fri 05:00 (+20h), 0h spare: 8 shown, 0 recoverable but absent, 6 gone at projection, 6 eventual loss";
    expect(
      matchesOptionConsequence(`${panel} — wins at Fri 05:00, 8 edits ahead of Snapshot restore.`, RESTORE_OPT_PANEL, fri05.options[RESTORE_OPT_PANEL], fri05),
    ).toBe(true);
    expect(
      matchesOptionConsequence(`${panel} — 8 edits behind Snapshot restore.`, RESTORE_OPT_PANEL, fri05.options[RESTORE_OPT_PANEL], fri05),
    ).toBe(false);
    const snapshot = "Snapshot restore finishes Thu 15:00 (+6h), 14h spare: 0 shown, 0 recoverable but absent, 14 gone at projection, 14 eventual loss";
    expect(
      matchesOptionConsequence(`${snapshot} — 8 edits behind Panel reset at Fri 05:00.`, RESTORE_OPT_SNAPSHOT, fri05.options[RESTORE_OPT_SNAPSHOT], fri05),
    ).toBe(true);
    expect(
      matchesOptionConsequence(`${snapshot} — wins at Fri 05:00.`, RESTORE_OPT_SNAPSHOT, fri05.options[RESTORE_OPT_SNAPSHOT], fri05),
    ).toBe(false);
  });

  test("keeps the winner but rejects the count when recoverable edits are shown, and preserves Fri 18:00 across Undo", () => {
    const correct = snapshotFromState(thu19);
    expect(winnerMatchesState(correct, thu19)).toBe(true);
    expect(activeCountMatchesState(correct, thu19)).toBe(true);
    const asShown = {
      ...correct,
      activeShown: 14,
      activeText: "Active recommendation (Thu 19:00, +10h): Snapshot restore 14 shown, 4h spare; only eligible plan.",
    };
    expect(winnerMatchesState(asShown, thu19)).toBe(true);
    expect(activeCountMatchesState(asShown, thu19)).toBe(false);

    const default05 = snapshotFromState(fri05);
    const active18 = snapshotFromState(fri18);
    expect(baselineMatchesFixed(default05)).toBe(true);
    expect(baselineMatchesFixed(active18)).toBe(true);
    expect(baselineMatchesFixed({ ...active18, baselineDeadline: RESTORE_FRI_18, baselineWinners: [RESTORE_OPT_MANUAL] })).toBe(false);
    expect(matchesPreservedUndoState(RESTORE_FRI_18, active18, active18, default05, RESTORE_FRI_18)).toBe(true);
    expect(matchesPreservedUndoState(RESTORE_FRI_05, active18, default05, default05, RESTORE_FRI_18)).toBe(false);
  });
});
