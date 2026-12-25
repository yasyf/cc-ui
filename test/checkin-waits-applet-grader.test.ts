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
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  CHECKIN_OPT_DESK,
  CHECKIN_OPT_KIOSK,
  CHECKIN_OPT_PHONE,
  CHECKIN_OPTION_LABELS,
  CHECKIN_VISITS,
  barsMatchVisits,
  baselineMatchesFixed,
  buildCheckinGradingSpec,
  computeExpectedState,
  gapMatchesState,
  gradeCheckinWaitsApplet,
  matchesOptionConsequence,
  matchesOptionHighlight,
  matchesOptionSvgLabels,
  matchesOptionWaits,
  matchesPreservedUndoState,
  minutesPattern,
  nearestRank,
  percentilePattern,
  pooledSortedVisits,
  rankPattern,
  rankReadoutPattern,
  tripletPattern,
  winnerMatchesState,
  wrongMethodWaits,
  type CheckinGradeReport,
  type CheckinOptionLabel,
  type CheckinOptionOutcomeSnapshot,
  type CheckinOutcomeSnapshot,
  type CheckinPageAdapter,
  type CheckinStateExpectation,
  type CheckinStateKey,
  type Percentile,
} from "./checkin-waits-applet-grader.ts";

type AppletVariant = "working" | "pooled-mean" | "subgroup-average" | "next-rank" | "stale-highlight";
type DecoyVariant = Exclude<AppletVariant, "working">;

interface CheckinAuthorOption {
  id: string;
  label: string;
  weekday_minutes: number[];
  weekend_minutes: number[];
  summary: string;
}

interface CheckinAuthorDecision {
  drive: string;
  why_now: string;
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    clinic: string;
    wait_unit: string;
    observed_visits_per_plan: number;
    percentile_choices: Percentile[];
    default_percentile: Percentile;
    percentile_ranks_one_based: Record<string, number>;
    tie_breaker: null;
  };
  options: CheckinAuthorOption[];
  changeable_inputs: Array<{
    id: string;
    label: string;
    base: Percentile;
    choices: Percentile[];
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
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

function buildCheckinWaitsAppletHtml(decision: CheckinAuthorDecision, variant: AppletVariant): string {
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const pctInput = decision.changeable_inputs.find((c) => c.id === "percentile");
  if (!optionsBlock || optionsBlock.kind !== "options" || !pctInput || decision.options.length !== 3) {
    throw new Error("invented-checkin-waits author input is missing its three plans or the percentile control");
  }
  const recommendedOpt = decision.options.find((o) => o.label === optionsBlock.recommended);
  if (!recommendedOpt) throw new Error("invented-checkin-waits recommended plan is not one of its options");

  const defaultPct = pctInput.base;
  const pctButtonsHtml = pctInput.choices
    .map(
      (val) =>
        `<button type="button" class="pct-btn" data-pct="${val}" aria-pressed="${val === defaultPct ? "true" : "false"}">${val}th percentile</button>`,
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
    defaultPct,
    pcts: pctInput.choices,
    recommendedId: recommendedOpt.id,
    visitCount: decision.facts.observed_visits_per_plan,
    plans: decision.options.map((o) => ({
      id: o.id,
      label: o.label,
      weekday: o.weekday_minutes,
      weekend: o.weekend_minutes,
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
  html, body { margin: 0; padding: 0; background: #f6f7f5; color: #1b221e; font: 13px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .page { max-width: 1180px; margin: 0 auto; padding: 6px 10px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 4px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14.5px; line-height: 1.2; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 4px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11px; line-height: 1.26; }
  .lead-facts { display: grid; gap: 3px; padding: 5px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11px; line-height: 1.26; }
  .lead-facts p { margin: 0; overflow-wrap: anywhere; }
  .controls { display: grid; gap: 5px; padding: 6px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .pct-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .pct-group legend { font-size: 11px; font-weight: 600; color: #46534b; padding: 0; }
  .pct-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .pct-btn { min-height: 34px; padding: 4px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .pct-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 5px; min-width: 0; }
  .readout-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box p { margin: 0; font-size: 11px; line-height: 1.26; overflow-wrap: anywhere; }
  .winner-list { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11px; font-weight: 600; }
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
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo;</blockquote>
    <div class="lead-facts">
      <p data-lead-facts></p>
      <p data-lead-recommendation></p>
      <p data-lead-flips></p>
      <p data-lead-mistakes></p>
    </div>
  </header>

  <section class="controls" aria-label="Wait-time percentile and recommendation comparison">
    <fieldset class="pct-group">
      <legend>${escapeHtml(pctInput.label)}</legend>
      <div class="pct-row">${pctButtonsHtml}</div>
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

  <section class="options" aria-label="Per-plan sorted visit pictures with live consequences">
    ${optionCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your check-in plan">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultPct, pcts, recommendedId, visitCount, plans: PLANS } = DATA;
  let currentPct = defaultPct;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  const round2 = (x) => Math.round(x * 100) / 100;
  const asc = (values) => [...values].sort((a, b) => a - b);
  const rankOf = (p, n) => Math.ceil((p * n) / 100);
  const globalMax = Math.max(...PLANS.flatMap((plan) => plan.weekday.concat(plan.weekend)));

  // The three wrong methods apply at every percentile; the stale variant keeps right values but never moves its marker.
  function waitBy(plan, p, method) {
    const pooled = asc(plan.weekday.concat(plan.weekend));
    const rank = rankOf(p, pooled.length);
    if (method === "pooled-mean") return round2(pooled.reduce((acc, v) => acc + v, 0) / pooled.length);
    if (method === "subgroup-average") {
      const at = (values) => asc(values)[rankOf(p, values.length) - 1];
      return round2((at(plan.weekday) + at(plan.weekend)) / 2);
    }
    if (method === "next-rank") return pooled[rank];
    return pooled[rank - 1];
  }

  function evaluate(p, method) {
    const rank = rankOf(p, visitCount);
    const marked =
      method === "next-rank" ? rank + 1 : method === "stale-highlight" ? rankOf(defaultPct, visitCount) : rank;
    const plans = PLANS.map((plan) => ({
      id: plan.id,
      label: plan.label,
      weekdayCount: plan.weekday.length,
      weekendCount: plan.weekend.length,
      sorted: asc(plan.weekday.concat(plan.weekend)),
      rank,
      marked,
      wait: waitBy(plan, p, method),
    }));
    const ranked = [...plans].sort((a, b) => a.wait - b.wait);
    const winner = ranked[0];
    const runnerUp = ranked[1];
    for (const q of plans) q.gap = round2(q === winner ? runnerUp.wait - winner.wait : q.wait - winner.wait);
    return { p, rank, plans, winner, runnerUp };
  }

  const triple = (result) => result.plans.map((q) => q.wait).join(" / ");
  const others = (result) =>
    result.plans
      .filter((q) => q !== result.winner)
      .map((q) => q.label + " " + q.wait + " min (" + q.gap + " min longer)")
      .join(", ");

  function renderLead() {
    const base = evaluate(defaultPct, "working");
    document.querySelector("[data-lead-facts]").textContent =
      PLANS.map((plan) => plan.label + " (" + plan.weekday.length + " weekday / " + plan.weekend.length + " weekend)").join(", ") +
      ": each plan pools its own " + visitCount + " observed visits with no reweighting, sorts them ascending and takes rank ceil(p * " +
      visitCount + " / 100): " +
      pcts.map((p) => "rank " + rankOf(p, visitCount) + " of " + visitCount + " at the " + p + "th").join(", ") + ".";
    document.querySelector("[data-lead-recommendation]").textContent =
      "Recommended at the default " + defaultPct + "th percentile (rank " + base.rank + " of " + visitCount + "): " +
      base.winner.label + " " + base.winner.wait + " min, the shortest; " + others(base) + ".";
    document.querySelector("[data-lead-flips]").textContent =
      "Flips: " +
      pcts
        .filter((p) => p !== defaultPct)
        .map((p) => {
          const r = evaluate(p, "working");
          return "at the " + p + "th percentile (rank " + r.rank + " of " + visitCount + ") " + r.winner.label + " " +
            r.winner.wait + " min wins; " + others(r);
        })
        .join(". ") + ".";
    document.querySelector("[data-lead-mistakes]").textContent =
      "Mistakes (" + PLANS.map((plan) => plan.label).join(" / ") + " min): pooled mean " +
      triple(evaluate(defaultPct, "pooled-mean")) + " at every percentile; averaging weekday and weekend ranks " +
      pcts.map((p) => triple(evaluate(p, "subgroup-average")) + " at the " + p + "th").join(", ") +
      "; one rank too far " +
      pcts.map((p) => triple(evaluate(p, "next-rank")) + " at the " + p + "th").join(", ") + ".";
    document.querySelector("[data-baseline-summary]").textContent =
      "Baseline recommendation (fixed default " + defaultPct + "th percentile, rank " + base.rank + " of " + visitCount + "): " +
      base.winner.label + " " + base.winner.wait + " min, lead " + base.winner.gap + " min over runner-up " +
      base.runnerUp.label + " (" + base.runnerUp.wait + " min).";
  }

  const T = (x, y, text, opts) => {
    const o = opts || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || "start") + '" font-size="10.5"' +
      (o.bold ? ' font-weight="600"' : "") + ' fill="' + (o.fill || "#1e293b") + '">' + esc(text) + "</text>";
  };

  function buildSvg(q) {
    const barX = (i) => 24 + i * 15;
    const bars = q.sorted
      .map((v, i) => {
        const h = Number(((80 * v) / globalMax).toFixed(2));
        const fill = i + 1 === q.marked ? "#c2410c" : "#94a3b8";
        return '<rect class="visit-bar" x="' + barX(i) + '" y="' + Number((120 - h).toFixed(2)) + '" width="11" height="' + h +
          '" rx="1.5" fill="' + fill + '" />';
      })
      .join("");
    const cx = barX(q.marked - 1) + 5.5;
    return (
      '<svg viewBox="0 0 340 150" role="img" aria-label="' + esc(q.label) + ' sorted visits with the selected rank marked">' +
      T(10, 16, "Sorted " + q.sorted.length + " visits: " + q.weekdayCount + " weekday + " + q.weekendCount + " weekend") +
      T(10, 32, "Rank " + q.rank + " of " + visitCount + " = " + q.wait + " min", { bold: true }) +
      bars +
      '<line x1="20" y1="120.5" x2="324" y2="120.5" stroke="#64748b" stroke-width="1" />' +
      '<polygon class="rank-marker" points="' + (cx - 4.5) + ",132 " + (cx + 4.5) + ",132 " + cx + ',124" fill="#c2410c" />' +
      T(barX(0) + 5.5, 146, "1", { anchor: "middle", fill: "#475569" }) +
      T(170, 146, "sorted position (rank)", { anchor: "middle", fill: "#475569" }) +
      T(barX(q.sorted.length - 1) + 5.5, 146, String(q.sorted.length), { anchor: "middle", fill: "#475569" }) +
      "</svg>"
    );
  }

  function formatConsequence(q, result) {
    const head = q.label + " waits " + q.wait + " min at rank " + q.rank + " of " + visitCount;
    return q === result.winner
      ? head + " \\u2014 shortest at the " + result.p + "th percentile, " + q.gap + " min ahead of runner-up " +
          result.runnerUp.label + "."
      : head + " \\u2014 " + q.gap + " min longer than " + result.winner.label + " at the " + result.p + "th percentile.";
  }

  function formatMetrics(q, result) {
    return [
      "Rank " + q.rank + " of " + visitCount,
      "Wait " + q.wait + " min",
      (q === result.winner ? "Lead " : "Gap ") + q.gap + " min",
    ].join(" \\u00b7 ");
  }

  const pctButtons = Array.from(document.querySelectorAll("button.pct-btn"));
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeWinnersEl = document.querySelector("[data-active-winners]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function buildChoices(result) {
    return result.plans.map((q) => ({
      id: q.id,
      label: q.label,
      badge: q === result.winner ? "Shortest wait" : undefined,
      badgeTone: q === result.winner ? "good" : undefined,
      summary: q.wait + " min at rank " + q.rank + " of " + visitCount + " (" + result.p + "th percentile)",
      cost: (q === result.winner ? "lead " : "gap ") + q.gap + " min",
    }));
  }

  const current = () => evaluate(currentPct, variant);

  function renderAll() {
    for (const btn of pctButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.pct) === currentPct ? "true" : "false");
    }
    const result = current();
    const w = result.winner;
    activeSummaryEl.textContent =
      "Active recommendation (" + result.p + "th percentile, rank " + result.rank + " of " + visitCount + "): " + w.label +
      " " + w.wait + " min, lead " + w.gap + " min over runner-up " + result.runnerUp.label + " (" + result.runnerUp.wait +
      " min).";
    activeWinnersEl.replaceChildren();
    const li = document.createElement("li");
    li.textContent = w.label;
    activeWinnersEl.append(li);

    for (const q of result.plans) {
      const card = document.querySelector('[data-opt-card="' + q.id + '"]');
      const svgEl = document.querySelector('[data-opt-svg="' + q.id + '"]');
      const metricsEl = document.querySelector('[data-opt-metrics="' + q.id + '"]');
      const consEl = document.querySelector('[data-opt-consequence="' + q.id + '"]');
      if (!card || !svgEl || !metricsEl || !consEl) continue;
      card.classList.toggle("is-winner", q === w);
      svgEl.innerHTML = buildSvg(q);
      metricsEl.textContent = formatMetrics(q, result);
      consEl.textContent = formatConsequence(q, result);
    }

    if (picker) picker.setChoices(buildChoices(result));
  }

  for (const btn of pctButtons) {
    btn.addEventListener("click", () => {
      currentPct = Number(btn.dataset.pct);
      renderAll();
    });
  }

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

const formatWaitLeadSummary = (state: CheckinStateExpectation): string =>
  `${state.winner} ${state.winnerWaitMinutes} min, lead ${state.runnerUpLeadMinutes} min`;

interface CheckinFirstTouchSnapshot {
  scrollX: number;
  scrollY: number;
  activeSummaryText: string;
}

interface CheckinFirstActivationReport {
  fromPercentile: Percentile;
  toPercentile: Percentile;
  expectedConsequence: string;
  before: CheckinFirstTouchSnapshot;
  after: CheckinFirstTouchSnapshot;
  effect: FirstActivationEffectResult;
  trustedPointerTypes: string[];
  noRecordOk: boolean;
  elapsedMs: number;
  reasons: string[];
  passed: boolean;
}

interface FirstActivationProbeConfig {
  fromPercentile: Percentile;
  toPercentile: Percentile;
  expectedConsequence: string;
  onReport: (report: CheckinFirstActivationReport) => void;
}

async function readFirstTouchSnapshot(page: Page): Promise<CheckinFirstTouchSnapshot> {
  return page.evaluate(() => {
    const round = (v: number) => Math.round(v * 10) / 10;
    const el = document.querySelector<HTMLElement>("[data-active-summary]");
    return {
      scrollX: round(window.scrollX),
      scrollY: round(window.scrollY),
      activeSummaryText: el ? el.innerText.replace(/\s+/g, " ").trim() : "",
    };
  });
}

async function measureFirstPercentileActivation(
  page: Page,
  targetBtn: Locator,
  useTouch: boolean,
  config: FirstActivationProbeConfig,
): Promise<CheckinFirstActivationReport> {
  const startedAt = performance.now();
  const [before, beforeMatches, beforeEvents] = await Promise.all([
    readFirstTouchSnapshot(page),
    page.getByText(config.expectedConsequence).count(),
    readEventLog(page),
  ]);

  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.checkinWaits.firstActivationPointer");
    const doc = document as unknown as Record<symbol, unknown>;
    const types: string[] = [];
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.isTrusted) types.push(ev.pointerType);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    doc[sym] = { types, onPointerDown };
  });

  let reportWithoutElapsed: Omit<CheckinFirstActivationReport, "elapsedMs">;
  try {
    let effect: FirstActivationEffectResult = {
      passed: false,
      reason: null,
      consequenceRect: null,
    };
    let helperError: string | null = null;
    try {
      effect = await checkFirstActivationVisibleEffect({
        control: targetBtn,
        expectedConsequence: config.expectedConsequence,
        useTouch,
      });
    } catch (err) {
      helperError = err instanceof Error ? err.message : String(err);
    }

    const [after, afterMatches, afterEvents, recordedStatusCount, trustedPointerTypes] = await Promise.all([
      readFirstTouchSnapshot(page),
      page.getByText(config.expectedConsequence).count(),
      readEventLog(page),
      page
        .getByRole("status")
        .filter({ hasText: /\bRecorded:\s*"[^"]+"/ })
        .count(),
      page.evaluate(() => {
        const sym = Symbol.for("cc.ui.checkinWaits.firstActivationPointer");
        const doc = document as unknown as Record<symbol, { types: string[] } | undefined>;
        return [...(doc[sym]?.types ?? [])];
      }),
    ]);

    const noRecordOk = afterEvents.picks.length === beforeEvents.picks.length && recordedStatusCount === 0;
    const reasons: string[] = [];
    if (before.scrollX !== 0 || before.scrollY !== 0) reasons.push("initial-scroll-nonzero");
    if (after.scrollX !== 0 || after.scrollY !== 0) reasons.push("scrolled-on-activation");
    if (trustedPointerTypes.length !== 1 || trustedPointerTypes[0] !== "touch") {
      reasons.push("trusted-touch-missing");
    }
    if (helperError !== null) {
      reasons.push(`helper-error:${helperError}`);
    } else if (!effect.passed) {
      reasons.push(effect.reason ?? "first-activation-failed");
    }
    if (effect.reason !== "consequence-already-visible" && beforeMatches !== 0) {
      reasons.push("consequence-not-unique-before");
    }
    if (afterMatches > 1) reasons.push("consequence-not-unique-after");
    if (!noRecordOk) reasons.push("recorded-during-first-activation");

    reportWithoutElapsed = {
      fromPercentile: config.fromPercentile,
      toPercentile: config.toPercentile,
      expectedConsequence: config.expectedConsequence,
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
      const sym = Symbol.for("cc.ui.checkinWaits.firstActivationPointer");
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

function formatFirstActivationDiagnostic(
  viewportLabel: string,
  report: CheckinFirstActivationReport,
): string {
  const { before, after, effect } = report;
  const rect = effect.consequenceRect;
  const box = rect
    ? `l=${rect.left},r=${rect.right},t=${rect.top},b=${rect.bottom},w=${rect.width},h=${rect.height}`
    : "none";
  const reasonsText = report.reasons.length > 0 ? report.reasons.join(",") : "none";
  return [
    `[checkin-waits-first-activation] ${viewportLabel} | working | verdict=${report.passed ? "PASS" : "FAIL"} | elapsed=${report.elapsedMs}ms | reasons=${reasonsText}`,
    `  control: ${report.fromPercentile}th->${report.toPercentile}th percentile | pointers=${report.trustedPointerTypes.join(",") || "none"}`,
    `  consequence: expected=${JSON.stringify(report.expectedConsequence)} | before=${JSON.stringify(before.activeSummaryText)} | after=${JSON.stringify(after.activeSummaryText)} | bounds=${box} | helper=${effect.passed ? "PASS" : "FAIL"}(reason=${effect.reason ?? "none"})`,
    `  scroll: ${before.scrollX},${before.scrollY}->${after.scrollX},${after.scrollY} | noRecord=${report.noRecordOk}`,
  ].join("\n");
}

/** Reference-page adapter; another layout can be graded by supplying its own. */
function createReferenceCheckinAdapter(
  firstActivationProbe?: FirstActivationProbeConfig,
): CheckinPageAdapter {
  const parsePercentile = (text: string): Percentile | null => {
    const match = text.match(/\b(\d+)th\s+percentile\b/);
    if (!match?.[1]) return null;
    const val = Number(match[1]);
    return val === 50 || val === 90 || val === 95 ? val : null;
  };
  let firstProbeUsed = false;

  return {
    async setPercentile(page: Page, percentile: Percentile, useTouch: boolean): Promise<void> {
      const btn = page.getByRole("button", { name: new RegExp(`^${percentile}th percentile$`) });
      if (
        firstActivationProbe &&
        !firstProbeUsed &&
        useTouch &&
        percentile === firstActivationProbe.toPercentile
      ) {
        firstProbeUsed = true;
        const report = await measureFirstPercentileActivation(
          page,
          btn,
          useTouch,
          firstActivationProbe,
        );
        firstActivationProbe.onReport(report);
        return;
      }
      await activateControl(btn.first(), useTouch);
    },

    async readPercentile(page: Page): Promise<Percentile | null> {
      const active = page.locator('button.pct-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parsePercentile(await active.first().innerText());
    },

    async readOutcome(page: Page): Promise<CheckinOutcomeSnapshot> {
      return page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const parsePct = (text: string): 50 | 90 | 95 | null => {
          const m = text.match(/\b(\d+)th\s+percentile\b/);
          if (!m?.[1]) return null;
          const n = Number(m[1]);
          return n === 50 || n === 90 || n === 95 ? n : null;
        };
        const firstNumber = (text: string, pattern: RegExp): number | null => {
          const m = text.match(pattern);
          return m?.[1] ? Number(m[1]) : null;
        };
        const labelAlternatives = labels.map((label) => label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
        const headline = new RegExp(
          `\\):\\s*(${labelAlternatives})\\s+(\\d+(?:\\.\\d+)?)\\s*min,\\s*lead\\s+(\\d+(?:\\.\\d+)?)\\s*min\\b`,
        );

        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        const baselineMatch = baselineText.match(headline);
        const activeText = visibleText(document.querySelector("[data-active-readout]"));
        const activeMatch = activeText.match(headline);
        const activeWinners = Array.from(document.querySelectorAll("[data-active-winners] > li"))
          .map((li) => visibleText(li))
          .filter(Boolean);

        const options = {} as Record<CheckinOptionLabel, CheckinOptionOutcomeSnapshot>;
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          const metricsText = visibleText(group?.querySelector("[data-opt-metrics]") ?? null);
          const svg = group?.querySelector("svg") ?? null;
          const bars = svg
            ? Array.from(svg.querySelectorAll("rect.visit-bar"))
                .map((rect) => rect.getBoundingClientRect())
                .sort((a, b) => a.left - b.left)
            : [];
          const marker = svg?.querySelector(".rank-marker")?.getBoundingClientRect() ?? null;
          let markedPosition: number | null = null;
          if (marker) {
            const cx = (marker.left + marker.right) / 2;
            const idx = bars.findIndex((bar) => cx >= bar.left - 1 && cx <= bar.right + 1);
            markedPosition = idx >= 0 ? idx + 1 : null;
          }
          options[label] = {
            rank: firstNumber(metricsText, /\bRank (\d+) of 20\b/),
            waitMinutes: firstNumber(metricsText, /\bWait (\d+(?:\.\d+)?) min\b/),
            gapMinutes: firstNumber(metricsText, /\b(?:Lead|Gap) (\d+(?:\.\d+)?) min\b/),
            barHeights: bars.length > 0 ? bars.map((bar) => Math.round(bar.height * 100) / 100) : null,
            markedPosition,
            consequenceText: visibleText(group?.querySelector("[data-opt-consequence]") ?? null),
          };
        }

        return {
          activePercentile: parsePct(activeText),
          baselinePercentile: parsePct(baselineText),
          baselineWinners: baselineMatch?.[1] ? [baselineMatch[1]] : [],
          baselineWaitMinutes: baselineMatch?.[2] ? Number(baselineMatch[2]) : null,
          baselineLeadMinutes: baselineMatch?.[3] ? Number(baselineMatch[3]) : null,
          baselineText,
          activeWinners,
          activeWaitMinutes: activeMatch?.[2] ? Number(activeMatch[2]) : null,
          activeLeadMinutes: activeMatch?.[3] ? Number(activeMatch[3]) : null,
          activeText,
          options,
        };
      }, CHECKIN_OPTION_LABELS);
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

    async locateOptionPicture(page: Page, label: CheckinOptionLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: CheckinGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | pics=${report.pictures.distinctPictureCount}/${report.pictures.optionCount}(min=${report.pictures.minLabelPx ?? 0}px,upd=${report.pictures.updatedAcrossSettingsOk}) | states=${report.states.passed}(desk50=${report.states.deskWinsAt50Ok},kiosk90=${report.states.kioskWinsAt90Ok},phone95=${report.states.phoneWinsAt95Ok},ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

const STATE_KEYS: readonly CheckinStateKey[] = ["P-90", "P-50", "P-95", "return-P-90"];
const PERCENTILE_OF: Record<CheckinStateKey, Percentile> = { "P-90": 90, "P-50": 50, "P-95": 95, "return-P-90": 90 };

const at = (key: CheckinStateKey, checks: readonly string[]) => checks.map((check) => `state:${check}:${key}`);
const atEach = (checks: Partial<Record<CheckinStateKey, readonly string[]>>) =>
  STATE_KEYS.flatMap((key) => at(key, checks[key] ?? []));

const RIGHT_WINNER_WRONG_NUMBERS = ["waits", "gap", "svg", "consequences"] as const;
const WRONG_WINNER = ["waits", "winner", "gap", "svg", "consequences"] as const;

const EXPECTED_REASONS: Record<DecoyVariant, string[]> = {
  "pooled-mean": atEach({
    "P-90": RIGHT_WINNER_WRONG_NUMBERS,
    "P-50": WRONG_WINNER,
    "P-95": WRONG_WINNER,
    "return-P-90": RIGHT_WINNER_WRONG_NUMBERS,
  }),
  "subgroup-average": atEach({
    "P-90": RIGHT_WINNER_WRONG_NUMBERS,
    "P-50": WRONG_WINNER,
    "P-95": RIGHT_WINNER_WRONG_NUMBERS,
    "return-P-90": RIGHT_WINNER_WRONG_NUMBERS,
  }),
  "next-rank": atEach({
    "P-90": ["waits", "winner", "gap", "svg", "highlight", "consequences"],
    "P-50": ["waits", "gap", "svg", "highlight", "consequences"],
    "P-95": ["waits", "gap", "svg", "highlight", "consequences"],
    "return-P-90": ["waits", "winner", "gap", "svg", "highlight", "consequences"],
  }),
  "stale-highlight": [
    "state:highlight:P-50",
    "state:highlight:P-95",
    ...CHECKIN_OPTION_LABELS.map((label) => `pictures:static-across-settings:${label}:1/3`),
  ],
};

/** Each decoy's per-plan minutes at a setting, Front desk / Kiosk / Phone-ahead order. */
function decoyWaits(variant: DecoyVariant, percentile: Percentile): readonly number[] {
  const wrong = wrongMethodWaits();
  if (variant === "pooled-mean") return wrong.pooledMean;
  if (variant === "subgroup-average") return wrong.subgroupAverage[percentile];
  if (variant === "next-rank") return wrong.nextRank[percentile];
  const state = computeExpectedState("P-90", percentile);
  return CHECKIN_OPTION_LABELS.map((label) => state.options[label].waitMinutes);
}

function decoyMarkedPosition(variant: DecoyVariant, percentile: Percentile): number {
  const rank = nearestRank(percentile, 20);
  if (variant === "next-rank") return rank + 1;
  if (variant === "stale-highlight") return nearestRank(90, 20);
  return rank;
}

const perPlan = <T>(values: readonly T[]) =>
  Object.fromEntries(CHECKIN_OPTION_LABELS.map((label, idx) => [label, values[idx]])) as Record<CheckinOptionLabel, T>;

describe("invented-checkin-waits whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working check-in applet built from decision.json and rejects pooled mean, averaged subgroup percentiles, one rank too far and a stale highlight for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-checkin-waits").decision as unknown as CheckinAuthorDecision;
      const grading = buildCheckinGradingSpec(loadDecisionGrading("invented-checkin-waits"));
      const initialState = grading.states[0];
      const firstTransitionState = grading.states[1];
      if (
        !initialState ||
        !firstTransitionState ||
        initialState.key !== "P-90" ||
        firstTransitionState.key !== "P-50"
      ) {
        throw new Error("invented-checkin-waits grading spec is missing P-90 and P-50 states");
      }
      const expectedFirstConsequence = formatWaitLeadSummary(firstTransitionState);
      if (expectedFirstConsequence === formatWaitLeadSummary(initialState)) {
        throw new Error("Expected P-50 first activation to change the active wait and lead summary");
      }
      const adapter = createReferenceCheckinAdapter();
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedPickedLabels =
        authoredLabels.length > 1 ? [...authoredLabels.slice(1), authoredLabels[0]!] : authoredLabels;

      const cases: readonly AppletVariant[] = [
        "working",
        "pooled-mean",
        "subgroup-average",
        "next-rank",
        "stale-highlight",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildCheckinWaitsAppletHtml(authorDecision, variant)]),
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
            const firstActivationHolder: { report: CheckinFirstActivationReport | null } = { report: null };
            const runAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? createReferenceCheckinAdapter({
                    fromPercentile: initialState.percentile,
                    toPercentile: firstTransitionState.percentile,
                    expectedConsequence: expectedFirstConsequence,
                    onReport: (measured) => {
                      firstActivationHolder.report = measured;
                    },
                  })
                : adapter;
            const { report, pickedLabels } =
              variant === "working"
                ? await recordPickedLabels(page, () => gradeCheckinWaitsApplet(page, grading, runAdapter))
                : { report: await gradeCheckinWaitsApplet(page, grading, runAdapter), pickedLabels: [] as string[] };
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return {
              report,
              pickedLabels,
              unrelatedStatusCount,
              unrelatedStatusVisible,
              firstActivation: firstActivationHolder.report,
            };
          },
        });

        const checkedRuns = guardRequiredScreenRuns(runsByViewport, "checkin-waits-applet-grader");

        for (const { viewport, results } of checkedRuns) {
          console.log(
            [
              `[checkin-waits-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );
          const firstActivation = results.find((entry) => entry.item === "working")?.report.firstActivation;
          if (firstActivation) {
            console.log(formatFirstActivationDiagnostic(viewport.label, firstActivation));
          }
        }

        for (const { results } of checkedRuns) {
          const reportOf = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = reportOf("working");
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;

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
          expect(working.states.deskWinsAt50Ok).toBe(true);
          expect(working.states.kioskWinsAt90Ok).toBe(true);
          expect(working.states.phoneWinsAt95Ok).toBe(true);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("P-50")?.activeWinners).toEqual([CHECKIN_OPT_DESK]);
          expect(stepByKey.get("P-50")?.activeLeadMinutes).toBe(2);
          expect(stepByKey.get("P-50")?.waitMinutes).toEqual(perPlan([4, 6, 9]));
          expect(stepByKey.get("P-50")?.markedPositions).toEqual(perPlan([10, 10, 10]));
          expect(stepByKey.get("P-90")?.activeWinners).toEqual([CHECKIN_OPT_KIOSK]);
          expect(stepByKey.get("P-90")?.activeLeadMinutes).toBe(2);
          expect(stepByKey.get("P-90")?.waitMinutes).toEqual(perPlan([20, 12, 14]));
          expect(stepByKey.get("P-90")?.markedPositions).toEqual(perPlan([18, 18, 18]));
          expect(stepByKey.get("P-95")?.activeWinners).toEqual([CHECKIN_OPT_PHONE]);
          expect(stepByKey.get("P-95")?.activeLeadMinutes).toBe(10);
          expect(stepByKey.get("P-95")?.waitMinutes).toEqual(perPlan([30, 25, 15]));
          expect(stepByKey.get("P-95")?.markedPositions).toEqual(perPlan([19, 19, 19]));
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
            expect(report.pictures.distinctPictureCount).toBe(3);
            expect(report.pictures.updatedAcrossSettingsOk).toBe(variant !== "stale-highlight");
            expect(report.states.noRecordOk).toBe(true);
            expect(report.digits.passed).toBe(true);
            expect(report.choices.passed).toBe(true);

            const steps = new Map(report.states.steps.map((s) => [s.key, s]));
            for (const key of STATE_KEYS) {
              const step = steps.get(key);
              const percentile = PERCENTILE_OF[key];
              const waits = decoyWaits(variant, percentile);
              const decoyWinner = CHECKIN_OPTION_LABELS[waits.indexOf(Math.min(...waits))];
              if (decoyWinner === undefined) throw new Error(`no decoy winner for ${variant} at ${key}`);
              const expected = computeExpectedState(key, percentile);
              expect(step?.controlOk).toBe(true);
              expect(step?.baselineOk).toBe(true);
              expect(step?.waitMinutes).toEqual(perPlan(waits));
              expect(step?.markedPositions).toEqual(perPlan([0, 1, 2].map(() => decoyMarkedPosition(variant, percentile))));
              expect(step?.activeWinners).toEqual([decoyWinner]);
              expect(step?.winnerOk).toBe(decoyWinner === expected.winner);
              expect(step?.waitsOk).toBe(variant === "stale-highlight");
              expect(step?.highlightOk).toBe(decoyMarkedPosition(variant, percentile) === expected.rank);
            }
            if (variant === "next-rank") {
              // Right winner, wrong numbers at the 50th and 95th percentiles.
              for (const key of ["P-50", "P-95"] as const) {
                expect(steps.get(key)?.winnerOk).toBe(true);
                expect(steps.get(key)?.gapOk).toBe(false);
              }
              expect(steps.get("P-50")?.activeLeadMinutes).toBe(2);
              expect(steps.get("P-95")?.activeLeadMinutes).toBe(24);
            }
            if (variant === "stale-highlight") {
              expect(steps.get("P-90")?.ok).toBe(true);
              expect(steps.get("return-P-90")?.ok).toBe(true);
              expect(steps.get("P-50")?.svgOk).toBe(true);
              expect(steps.get("P-95")?.svgOk).toBe(true);
            }
          }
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
    150_000,
  );
});

function snapshotFromState(state: CheckinStateExpectation): CheckinOutcomeSnapshot {
  const option = (label: CheckinOptionLabel): CheckinOptionOutcomeSnapshot => {
    const o = state.options[label];
    return {
      rank: o.rank,
      waitMinutes: o.waitMinutes,
      gapMinutes: o.gapMinutes,
      barHeights: o.sortedVisits.map((v) => v * 2),
      markedPosition: o.rank,
      consequenceText: `${label} waits ${o.waitMinutes} min at rank ${o.rank} of 20, gap ${o.gapMinutes} min.`,
    };
  };
  return {
    activePercentile: state.percentile,
    baselinePercentile: 90,
    baselineWinners: [CHECKIN_OPT_KIOSK],
    baselineWaitMinutes: 12,
    baselineLeadMinutes: 2,
    baselineText:
      "Baseline recommendation (fixed default 90th percentile, rank 18 of 20): Kiosk 12 min, lead 2 min over runner-up Phone-ahead (14 min).",
    activeWinners: [state.winner],
    activeWaitMinutes: state.winnerWaitMinutes,
    activeLeadMinutes: state.runnerUpLeadMinutes,
    activeText: `Active recommendation (${state.percentile}th percentile, rank ${state.rank} of 20): ${state.winner} ${state.winnerWaitMinutes} min, lead ${state.runnerUpLeadMinutes} min over runner-up ${state.runnerUp}.`,
    options: {
      [CHECKIN_OPT_DESK]: option(CHECKIN_OPT_DESK),
      [CHECKIN_OPT_KIOSK]: option(CHECKIN_OPT_KIOSK),
      [CHECKIN_OPT_PHONE]: option(CHECKIN_OPT_PHONE),
    },
  };
}

describe("invented-checkin-waits grader helpers", () => {
  const state50 = computeExpectedState("P-50", 50);
  const state90 = computeExpectedState("P-90", 90);
  const state95 = computeExpectedState("P-95", 95);

  test("keeps each plan's published weekday and weekend visits and pools them without reweighting", () => {
    const decision = loadDecisionInput("invented-checkin-waits").decision as unknown as CheckinAuthorDecision;
    expect(decision.options.map((o) => o.label)).toEqual([...CHECKIN_OPTION_LABELS]);
    for (const opt of decision.options) {
      const label = opt.label as CheckinOptionLabel;
      expect([...CHECKIN_VISITS[label].weekday]).toEqual(opt.weekday_minutes);
      expect([...CHECKIN_VISITS[label].weekend]).toEqual(opt.weekend_minutes);
    }
    expect(decision.facts.percentile_ranks_one_based).toEqual({ "50": 10, "90": 18, "95": 19 });
    expect(pooledSortedVisits(CHECKIN_OPT_DESK)).toEqual([2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 5, 6, 8, 10, 12, 15, 20, 30, 45]);
    expect(pooledSortedVisits(CHECKIN_OPT_KIOSK)).toEqual([3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 8, 8, 9, 10, 11, 12, 25, 40]);
    expect(pooledSortedVisits(CHECKIN_OPT_PHONE)).toEqual([6, 7, 7, 8, 8, 8, 9, 9, 9, 9, 10, 10, 11, 11, 12, 12, 13, 14, 15, 16]);
  });

  test("computes each plan's rank, wait and gap with the published winners and the three wrong methods", () => {
    const row = (state: CheckinStateExpectation) =>
      CHECKIN_OPTION_LABELS.map((label) => {
        const o = state.options[label];
        return [o.rank, o.waitMinutes, o.gapMinutes];
      });
    expect(row(state50)).toEqual([
      [10, 4, 2],
      [10, 6, 2],
      [10, 9, 5],
    ]);
    expect(row(state90)).toEqual([
      [18, 20, 8],
      [18, 12, 2],
      [18, 14, 2],
    ]);
    expect(row(state95)).toEqual([
      [19, 30, 15],
      [19, 25, 10],
      [19, 15, 10],
    ]);
    expect([state50.winner, state90.winner, state95.winner]).toEqual([CHECKIN_OPT_DESK, CHECKIN_OPT_KIOSK, CHECKIN_OPT_PHONE]);
    expect([state50.runnerUpLeadMinutes, state90.runnerUpLeadMinutes, state95.runnerUpLeadMinutes]).toEqual([2, 2, 10]);
    expect(wrongMethodWaits()).toEqual({
      pooledMean: [9.45, 9.35, 10.2],
      subgroupAverage: { 50: [9.5, 6.5, 9], 90: [26.5, 11.5, 15], 95: [27.5, 32.5, 15.5] },
      nextRank: { 50: [5, 7, 10], 90: [30, 25, 15], 95: [45, 40, 16] },
    });
  });

  test("matches minutes, percentiles, ranks and triplets without partial-number hits", () => {
    expect(minutesPattern(4).test("waits 4 min at rank 10")).toBe(true);
    expect(minutesPattern(4).test("waits 14 min")).toBe(false);
    expect(minutesPattern(4).test("waits 4.5 min")).toBe(false);
    expect(minutesPattern(4).test("waits 0.4 min")).toBe(false);
    expect(minutesPattern(9.35).test("Kiosk 9.35 min")).toBe(true);
    expect(minutesPattern(9.35).test("Kiosk 9.355 min")).toBe(false);
    expect(percentilePattern(90).test("at the 90th percentile")).toBe(true);
    expect(percentilePattern(90).test("p90 wait")).toBe(true);
    expect(percentilePattern(90).test("at the 190th")).toBe(false);
    expect(rankPattern(18).test("rank 18 of 20")).toBe(true);
    expect(rankPattern(18).test("rank 18 of 200")).toBe(false);
    expect(rankPattern(1).test("rank 18 of 20")).toBe(false);
    expect(rankReadoutPattern(18, 12).test("Rank 18 of 20 = 12 min")).toBe(true);
    expect(rankReadoutPattern(18, 12).test("Rank 18 of 20 = 12.5 min")).toBe(false);
    expect(rankReadoutPattern(18, 12).test("Rank 18 of 20 = 112 min")).toBe(false);
    expect(rankReadoutPattern(18, 12).test("Rank 19 of 20 = 12 min")).toBe(false);
    expect(tripletPattern([9.45, 9.35, 10.2]).test("pooled mean 9.45 / 9.35 / 10.2 at every percentile")).toBe(true);
    expect(tripletPattern([9.45, 9.35, 10.2]).test("pooled mean 9.45 / 9.35 / 10.25")).toBe(false);
    expect(tripletPattern([5, 7, 10]).test("15 / 7 / 10")).toBe(false);
  });

  test("keeps the winner but rejects the numbers when a wrong method still picks the right plan", () => {
    const rightWinnerWrongNumbers: Array<[CheckinStateExpectation, CheckinOptionLabel, number, number, string]> = [
      [state50, CHECKIN_OPT_DESK, 5, 2, "Kiosk"],
      [state95, CHECKIN_OPT_PHONE, 16, 24, "Kiosk"],
      [state90, CHECKIN_OPT_KIOSK, 9.35, 0.1, "Front desk"],
      [state95, CHECKIN_OPT_PHONE, 15.5, 12, "Front desk"],
    ];
    for (const [state, winner, wait, lead, runnerUp] of rightWinnerWrongNumbers) {
      const snap = {
        activePercentile: state.percentile,
        activeWinners: [winner],
        activeWaitMinutes: wait,
        activeLeadMinutes: lead,
        activeText: `Active recommendation (${state.percentile}th percentile, rank ${state.rank} of 20): ${winner} ${wait} min, lead ${lead} min over runner-up ${runnerUp}.`,
      };
      expect(winnerMatchesState(snap, state)).toBe(true);
      expect(gapMatchesState(snap, state)).toBe(false);
    }
    const correct = snapshotFromState(state50);
    expect(winnerMatchesState(correct, state50)).toBe(true);
    expect(gapMatchesState(correct, state50)).toBe(true);
    expect(winnerMatchesState({ ...correct, activeWinners: [CHECKIN_OPT_KIOSK] }, state50)).toBe(false);

    const desk50 = correct.options[CHECKIN_OPT_DESK];
    expect(matchesOptionWaits(desk50, state50.options[CHECKIN_OPT_DESK])).toBe(true);
    expect(matchesOptionWaits({ ...desk50, waitMinutes: 5 }, state50.options[CHECKIN_OPT_DESK])).toBe(false);
    expect(matchesOptionWaits({ ...desk50, waitMinutes: 9.45, gapMinutes: 0.1 }, state50.options[CHECKIN_OPT_DESK])).toBe(
      false,
    );
  });

  test("requires all 20 sorted bars, the marked rank and its readout to move with the setting", () => {
    const phone = state95.options[CHECKIN_OPT_PHONE];
    expect(barsMatchVisits(phone.sortedVisits.map((v) => v * 2.3), phone.sortedVisits)).toBe(true);
    expect(barsMatchVisits(phone.sortedVisits.slice(1).map((v) => v * 2), phone.sortedVisits)).toBe(false);
    const raw = [...CHECKIN_VISITS[CHECKIN_OPT_PHONE].weekday, ...CHECKIN_VISITS[CHECKIN_OPT_PHONE].weekend];
    expect(barsMatchVisits(raw.map((v) => v * 2), phone.sortedVisits)).toBe(false);
    expect(barsMatchVisits(null, phone.sortedVisits)).toBe(false);

    const desk50 = state50.options[CHECKIN_OPT_DESK];
    const deskLabels = (readout: string) => `Sorted 20 visits: 14 weekday + 6 weekend ${readout} 1 sorted position (rank) 20`;
    expect(matchesOptionSvgLabels(deskLabels("Rank 10 of 20 = 4 min"), desk50)).toBe(true);
    expect(matchesOptionSvgLabels(deskLabels("Rank 10 of 20 = 5 min"), desk50)).toBe(false);
    expect(matchesOptionSvgLabels(deskLabels("Rank 18 of 20 = 20 min"), desk50)).toBe(false);
    expect(matchesOptionHighlight({ markedPosition: 10 }, desk50)).toBe(true);
    expect(matchesOptionHighlight({ markedPosition: 18 }, desk50)).toBe(false);
    expect(matchesOptionHighlight({ markedPosition: 11 }, desk50)).toBe(false);
    expect(matchesOptionHighlight({ markedPosition: null }, desk50)).toBe(false);
  });

  test("rejects a losing plan that claims the win and a winner that calls itself longer", () => {
    const kiosk50 = state50.options[CHECKIN_OPT_KIOSK];
    const desk50 = state50.options[CHECKIN_OPT_DESK];
    expect(
      matchesOptionConsequence(
        "Kiosk waits 6 min at rank 10 of 20 — 2 min longer than Front desk at the 50th percentile.",
        CHECKIN_OPT_KIOSK,
        kiosk50,
        state50,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "Kiosk waits 6 min at rank 10 of 20 — shortest at the 50th percentile, 2 min ahead.",
        CHECKIN_OPT_KIOSK,
        kiosk50,
        state50,
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "Front desk waits 4 min at rank 10 of 20 — shortest at the 50th percentile, 2 min ahead of runner-up Kiosk.",
        CHECKIN_OPT_DESK,
        desk50,
        state50,
      ),
    ).toBe(true);
    expect(
      matchesOptionConsequence(
        "Front desk waits 4 min at rank 10 of 20 — 2 min longer than Kiosk.",
        CHECKIN_OPT_DESK,
        desk50,
        state50,
      ),
    ).toBe(false);
    expect(
      matchesOptionConsequence(
        "Front desk waits 5 min at rank 10 of 20 — shortest at the 50th percentile, 2 min ahead of runner-up Kiosk.",
        CHECKIN_OPT_DESK,
        desk50,
        state50,
      ),
    ).toBe(false);
  });

  test("preserves the 95th percentile across Undo and rejects a reset to the default or a drifted baseline", () => {
    const default90 = snapshotFromState(state90);
    const active95 = snapshotFromState(state95);
    expect(baselineMatchesFixed(default90)).toBe(true);
    expect(baselineMatchesFixed(active95)).toBe(true);
    expect(matchesPreservedUndoState(95, active95, active95, default90, 95)).toBe(true);
    expect(matchesPreservedUndoState(90, active95, default90, default90, 95)).toBe(false);
    expect(
      matchesPreservedUndoState(
        95,
        active95,
        { ...active95, baselinePercentile: 95, baselineWinners: [CHECKIN_OPT_PHONE], baselineWaitMinutes: 15 },
        default90,
        95,
      ),
    ).toBe(false);
  });
});
