import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  formatFirstActivationMeasurement,
  guardRequiredScreenRuns,
  measureFirstActivationVisibleEffect,
  recordPickedLabels,
  runViewportCasesConcurrently,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  FUNDING_PLAN_LABELS,
  FUNDING_PLAN_NORTH_EARLY,
  FUNDING_PLAN_NORTH_LATER,
  FUNDING_PLAN_SOUTH_SPLIT,
  balancePattern,
  baselineMatchesFixed,
  buildFundingGradingSpec,
  computePlanLedger,
  datedBalancePattern,
  gradeFundingDateApplet,
  matchesLedgerPicture,
  matchesPlanConsequence,
  matchesPreservedUndoState,
  statedPlanFeasibility,
  winnerMatchesState,
  type FundingGradeReport,
  type FundingOutcomeSnapshot,
  type FundingPageAdapter,
  type FundingPlanLabel,
  type GrantDay,
} from "./funding-date-applet-grader.ts";

type AppletVariant = "working" | "stale-ledger" | "end-only-winner" | "missed-second-payment" | "clamping-negatives";

interface FundingAuthorOption {
  id: string;
  label: string;
  payments: Array<{ day: number; amount_usd: number }>;
}

interface FundingAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    start_day: number;
    horizon_day: number;
    projected_starting_balance_usd: number;
    unconditional_grant_usd: number;
  };
  options: FundingAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: GrantDay; choices: GrantDay[] }>;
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

function buildFundingAppletHtml(decision: FundingAuthorDecision, variant: AppletVariant): string {
  const textBlock = decision.card.blocks.find((b) => b.kind === "text");
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const grantInput = decision.changeable_inputs[0];
  if (
    !textBlock ||
    textBlock.kind !== "text" ||
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !grantInput ||
    decision.options.length !== 3
  ) {
    throw new Error("invented-funding-date author input is missing its facts, options or grant-day control");
  }
  const { start_day: startDay, horizon_day: horizonDay } = decision.facts;
  const startBalance = decision.facts.projected_starting_balance_usd;
  const grantAmount = decision.facts.unconditional_grant_usd;
  const defaultDay = grantInput.base;
  const recommendedLabel = optionsBlock.recommended;
  const recommendedOpt = decision.options.find((o) => o.label === recommendedLabel) ?? decision.options[0]!;

  const money = (n: number) => (n < 0 ? `-USD ${-n} (USD ${-n} short)` : `USD ${n}`);
  const ledgerAt = (opt: FundingAuthorOption, grantDay: number) => {
    const events = [
      { day: grantDay, delta: grantAmount },
      ...opt.payments.map((p) => ({ day: p.day, delta: -p.amount_usd })),
    ];
    const days = Array.from(new Set([startDay, horizonDay, ...events.map((e) => e.day)])).sort((a, b) => a - b);
    let balance = startBalance;
    let min = { day: startDay, balance: startBalance };
    const points = days.map((day) => {
      for (const ev of events) {
        if (ev.day !== day) continue;
        balance += ev.delta;
        if (balance < min.balance) min = { day, balance };
      }
      return { day, balance };
    });
    return { opt, points, min, end: balance, feasible: min.balance >= 0 };
  };
  const evaluateAt = (grantDay: number) => decision.options.map((opt) => ledgerAt(opt, grantDay));
  type PlanEval = ReturnType<typeof ledgerAt>;
  const bestEnd = (evals: PlanEval[]) =>
    evals.reduce<PlanEval | null>((best, cur) => (best === null || cur.end > best.end ? cur : best), null);
  const winnerOf = (evaluated: PlanEval[]) => bestEnd(evaluated.filter((e) => e.feasible));

  const baseEval = evaluateAt(defaultDay);
  const baseWinner = winnerOf(baseEval)!;
  const decoy = baseEval.reduce((best, cur) => (cur.end > best.end ? cur : best), baseEval[0]!);
  const runnerUp = bestEnd(baseEval.filter((e) => e.feasible && e !== baseWinner))!;

  const trapHtml = `<p class="lead-facts" data-trap>Trap on default Day ${defaultDay}: ${escapeHtml(decoy.opt.label)} has the highest ending balance (USD ${decoy.end} on Day ${horizonDay}) but goes negative on Day ${decoy.min.day} (${money(decoy.min.balance)}), so the ending-balance-only decoy is wrong. <strong>${escapeHtml(recommendedLabel)}</strong> (USD ${baseWinner.end}) is recommended over feasible ${escapeHtml(runnerUp.opt.label)} (USD ${runnerUp.end}).</p>`;

  const evalsByDay = grantInput.choices.map((day) => ({ day, evaluated: evaluateAt(day) }));
  const dateSummaryHtml = `<p class="lead-facts" data-date-summary>${evalsByDay
    .map(({ day, evaluated }) => {
      const winner = winnerOf(evaluated)!;
      const feasible = evaluated.filter((e) => e.feasible).map((e) => e.opt.label);
      const negatives = evaluated
        .filter((e) => !e.feasible)
        .map((e) => `${escapeHtml(e.opt.label)} Day ${e.min.day} ${money(e.min.balance)}`);
      return `Day ${day}${day === defaultDay ? " (default)" : ""}: ${feasible.length === evaluated.length ? "all three feasible" : `feasible ${escapeHtml(feasible.join(" and "))}`}; ${escapeHtml(winner.opt.label)} wins at USD ${winner.end}${negatives.length > 0 ? ` (${negatives.join(", ")})` : ""}.`;
    })
    .join(" ")}</p>`;

  const worstCaseWinner = bestEnd(
    baseEval.filter((entry) =>
      evalsByDay.every(({ evaluated }) => evaluated.some((e) => e.opt.id === entry.opt.id && e.feasible)),
    ),
  );
  const worstCaseMatchDays = worstCaseWinner
    ? evalsByDay
        .filter(({ evaluated }) => winnerOf(evaluated)?.opt.id === worstCaseWinner.opt.id)
        .map(({ day }) => `Day ${day}`)
    : [];
  const worstCaseHtml = worstCaseWinner
    ? `<p class="lead-facts" data-worst-case-contrast>Requiring feasibility on every grant date picks ${escapeHtml(worstCaseWinner.opt.label)} (USD ${worstCaseWinner.end}) every time and matches the selected-date winner only on ${escapeHtml(worstCaseMatchDays.join(" and "))}.</p>`
    : "";

  const grantButtonsHtml = grantInput.choices
    .map(
      (day) =>
        `<button type="button" class="grant-btn" data-grant-day="${day}" aria-pressed="${day === defaultDay ? "true" : "false"}">Day ${day}${day === defaultDay ? " (default)" : ""}</button>`,
    )
    .join("");

  const planCardsHtml = decision.options
    .map(
      (opt) => `<article class="plan-card" role="group" aria-label="${escapeHtml(opt.label)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="plan-svg" data-plan-svg="${escapeHtml(opt.id)}"></div>
        <p class="plan-consequence" data-plan-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    variant,
    defaultDay,
    startDay,
    horizonDay,
    startBalance,
    grantAmount,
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
  .page { max-width: 1180px; margin: 0 auto; padding: 8px 10px; display: grid; gap: 7px; min-width: 0; }
  .lead { display: grid; gap: 5px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 14px; line-height: 1.22; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 4px 8px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 11px; line-height: 1.28; }
  .lead-facts { margin: 0; padding: 5px 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 8px; font-size: 11px; line-height: 1.28; }
  .controls { display: grid; gap: 6px; padding: 7px 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; min-width: 0; }
  .grant-group { margin: 0; padding: 0; border: 0; display: grid; gap: 4px; min-width: 0; }
  .grant-group legend { font-size: 11px; font-weight: 600; color: #46534b; padding: 0; }
  .grant-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .grant-btn { min-height: 36px; padding: 4px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .grant-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; gap: 6px; min-width: 0; }
  .readout-box { padding: 5px 8px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 2px; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box h2 { margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #46534b; }
  .readout-box p { margin: 0; font-size: 11.5px; line-height: 1.3; overflow-wrap: anywhere; }
  .feasible-list { margin: 2px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 4px 10px; font-size: 11.5px; font-weight: 600; }
  .plans { display: grid; gap: 8px; min-width: 0; }
  .plan-card { padding: 9px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; min-width: 0; }
  .plan-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; }
  .plan-svg { width: 100%; min-width: 0; }
  .plan-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .plan-consequence { margin: 0; font-size: 12px; line-height: 1.32; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .readouts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .plans { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
</style>
</head>
<body>
<main class="page">
  <header class="lead">
    <h1>${escapeHtml(decision.card.title)}</h1>
    <blockquote class="purpose">&ldquo;${escapeHtml(decision.what_it_is_for.quote)}&rdquo; &mdash; ${escapeHtml(decision.what_it_is_for.who_and_when)}</blockquote>
    <p class="lead-facts" data-facts>${escapeHtml(textBlock.text)}</p>
    ${trapHtml}
    ${dateSummaryHtml}
  </header>

  <section class="controls" aria-label="Grant arrival date and the plan it favours">
    <fieldset class="grant-group">
      <legend>${escapeHtml(grantInput.label)}</legend>
      <div class="grant-row">${grantButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box is-baseline" data-baseline-readout>
        <h2>Fixed baseline (grant on Day ${defaultDay})</h2>
        <p data-baseline-summary></p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
        <ul class="feasible-list" data-active-feasible></ul>
      </div>
    </div>
  </section>

  ${worstCaseHtml}

  <section class="plans" aria-label="Each plan's dated projected balance and consequence">
    ${planCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your payment plan">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { variant, defaultDay, startDay, horizonDay, startBalance, grantAmount, recommendedId, options } = DATA;
  let currentDay = defaultDay;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const money = (n) => (n < 0 ? "-USD " + -n + " (USD " + -n + " short)" : "USD " + n);
  const signed = (n) => (n < 0 ? "-USD " + -n : "USD " + n);

  function ledger(opt, grantDay) {
    const events = [{ day: grantDay, delta: grantAmount }].concat(
      opt.payments.map((p) => ({ day: p.day, delta: -p.amount_usd })),
    );
    const days = Array.from(new Set([startDay, horizonDay].concat(events.map((e) => e.day)))).sort((a, b) => a - b);
    let balance = startBalance;
    const points = days.map((day) => {
      for (const ev of events) if (ev.day === day) balance += ev.delta;
      return { day, balance };
    });
    return points;
  }

  function lowest(points) {
    return points.reduce((low, p) => (p.balance < low.balance ? p : low), points[0]);
  }

  function evaluatePlan(opt, grantDay) {
    const points = ledger(opt, grantDay);
    const min = lowest(points);
    const end = points[points.length - 1].balance;
    let checked = points;
    if (variant === "missed-second-payment") {
      const firstPaymentDay = Math.min(...opt.payments.map((p) => p.day));
      checked = points.filter((p) => p.day <= firstPaymentDay);
    }
    const feasible = lowest(checked).balance >= 0;
    const pictureDay = variant === "stale-ledger" ? defaultDay : grantDay;
    const pictured = pictureDay === grantDay ? points : ledger(opt, pictureDay);
    const shown =
      variant === "clamping-negatives" ? pictured.map((p) => ({ day: p.day, balance: Math.max(0, p.balance) })) : pictured;
    const shownMin = variant === "clamping-negatives" ? { day: min.day, balance: Math.max(0, min.balance) } : min;
    return { opt, points, min, end, feasible, shown, shownMin };
  }

  function pickWinner(evaluated) {
    const pool = variant === "end-only-winner" ? evaluated : evaluated.filter((e) => e.feasible);
    return pool.reduce((best, cur) => (best === null || cur.end > best.end ? cur : best), null);
  }

  function buildPlanSvg(ev) {
    const plotX = 116;
    const plotW = 214;
    const x = (day) => Number((plotX + ((day - startDay) / (horizonDay - startDay)) * plotW).toFixed(1));
    const y = (bal) => Number((150 - ((bal + 200) / 1100) * 136).toFixed(1));
    let rows = "";
    ev.shown.forEach((p, i) => {
      rows +=
        '<text x="8" y="' + (22 + i * 18) + '" font-size="10" fill="' + (p.balance < 0 ? "#b91c1c" : "#1e293b") + '">' +
        esc("Day " + p.day + ": " + signed(p.balance)) +
        "</text>";
    });
    let pts = "";
    let prev = null;
    for (const p of ev.shown) {
      if (prev !== null) pts += x(p.day) + "," + y(prev) + " ";
      pts += x(p.day) + "," + y(p.balance) + " ";
      prev = p.balance;
    }
    const dots = ev.shown
      .map(
        (p) =>
          '<circle cx="' + x(p.day) + '" cy="' + y(p.balance) + '" r="3" fill="' + (p.balance < 0 ? "#dc2626" : "#2563eb") + '" />',
      )
      .join("");
    return (
      '<svg viewBox="0 0 340 160" role="img" aria-label="' + esc(ev.opt.label) + ' projected balance by day">' +
      '<rect x="1" y="1" width="338" height="158" rx="6" fill="#fbfcfb" stroke="#94a3b8" stroke-width="1" />' +
      '<line x1="' + plotX + '" y1="' + y(0) + '" x2="' + (plotX + plotW) + '" y2="' + y(0) + '" stroke="#64748b" stroke-width="1" stroke-dasharray="3 3" />' +
      '<polyline points="' + pts.trim() + '" fill="none" stroke="#2563eb" stroke-width="2" />' +
      dots +
      rows +
      "</svg>"
    );
  }

  function formatConsequence(ev) {
    const min = ev.shownMin;
    const ends = "ends Day " + horizonDay + " at " + money(ev.end);
    const clampNote = variant === "clamping-negatives" ? "" : "; never clamped to USD 0";
    if (!ev.feasible) {
      return (
        "Infeasible: Day " + min.day + " " + money(min.balance) + ", min " + money(min.balance) + "; " + ends +
        ". Ending-balance-only decoy calls it feasible at " + money(ev.end) + clampNote + "."
      );
    }
    return (
      "Feasible: min " + money(min.balance) + " on Day " + min.day + "; " + ends +
      ". Ending-balance-only decoy shows the same " + money(ev.end) + ", ignoring timing."
    );
  }

  const grantButtons = Array.from(document.querySelectorAll("button.grant-btn"));
  const baselineSummaryEl = document.querySelector("[data-baseline-summary]");
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeFeasibleEl = document.querySelector("[data-active-feasible]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  const baselineEval = options.map((opt) => {
    const points = ledger(opt, defaultDay);
    return { opt, end: points[points.length - 1].balance, feasible: lowest(points).balance >= 0 };
  });
  const baselineWinner = baselineEval
    .filter((e) => e.feasible)
    .reduce((best, cur) => (best === null || cur.end > best.end ? cur : best), null);
  baselineSummaryEl.textContent = baselineWinner.opt.label + ", ends Day " + horizonDay + " at USD " + baselineWinner.end + ".";

  function buildChoices(evaluated, winner) {
    return evaluated.map((ev) => ({
      id: ev.opt.id,
      label: ev.opt.label,
      badge: winner && ev.opt.id === winner.opt.id ? "Best feasible" : undefined,
      badgeTone: winner && ev.opt.id === winner.opt.id ? "good" : undefined,
      summary: "Day " + horizonDay + " " + money(ev.end),
    }));
  }

  function renderAll() {
    for (const btn of grantButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.grantDay) === currentDay ? "true" : "false");
    }
    const evaluated = options.map((opt) => evaluatePlan(opt, currentDay));
    const winner = pickWinner(evaluated);
    const activeFeasible = variant === "end-only-winner" ? evaluated : evaluated.filter((e) => e.feasible);

    activeHeadingEl.textContent = "Active (grant on Day " + currentDay + ")";
    activeSummaryEl.textContent = winner
      ? winner.opt.label + " wins: ends Day " + horizonDay + " at USD " + winner.end + "."
      : "No plan stays at or above USD 0.";
    activeFeasibleEl.replaceChildren();
    for (const ev of activeFeasible) {
      const li = document.createElement("li");
      li.textContent = ev.opt.label;
      activeFeasibleEl.append(li);
    }

    for (const ev of evaluated) {
      document.querySelector('[data-plan-svg="' + ev.opt.id + '"]').innerHTML = buildPlanSvg(ev);
      document.querySelector('[data-plan-consequence="' + ev.opt.id + '"]').textContent = formatConsequence(ev);
    }

    if (picker) picker.setChoices(buildChoices(evaluated, winner));
  }

  for (const btn of grantButtons) {
    btn.addEventListener("click", () => {
      currentDay = Number(btn.dataset.grantDay);
      renderAll();
    });
  }

  const defaultEvaluated = options.map((opt) => evaluatePlan(opt, defaultDay));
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
 * Kept separate from the outcome checks in test/funding-date-applet-grader.ts so any
 * other valid layout can be graded by supplying its own adapter.
 */
function createReferenceFundingAdapter(): FundingPageAdapter {
  const parseGrantDay = (value: string | null | undefined): GrantDay | null => {
    const day = Number(value);
    return day === 2 || day === 10 || day === 13 ? day : null;
  };
  return {
    async setGrantDay(page: Page, day: GrantDay, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.grant-btn[data-grant-day="${day}"]`).first(), useTouch);
    },

    async readGrantDay(page: Page): Promise<GrantDay | null> {
      const active = page.locator('button.grant-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parseGrantDay(await active.first().getAttribute("data-grant-day"));
    },

    async readOutcome(page: Page): Promise<FundingOutcomeSnapshot> {
      const raw = await page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const grantDayIn = (text: string) => text.match(/\bgrant\s+on\s+Day\s+(\d+)\b/i)?.[1] ?? null;
        const soleLabelIn = (text: string): string | null => {
          const found = labels.filter((label) => text.includes(label));
          return found.length === 1 ? found[0]! : null;
        };

        const baselineText = visibleText(document.querySelector("[data-baseline-readout]"));
        const activeSummaryText = visibleText(document.querySelector("[data-active-summary]"));
        const consequences: Record<string, string> = {};
        for (const label of labels) {
          const group = Array.from(document.querySelectorAll('[role="group"]')).find(
            (el) => el.getAttribute("aria-label") === label,
          );
          consequences[label] = visibleText(group?.querySelector("[data-plan-consequence]") ?? null);
        }

        return {
          activeGrantDay: grantDayIn(visibleText(document.querySelector("[data-active-heading]"))),
          activeWinner: soleLabelIn(activeSummaryText),
          activeFeasiblePlans: Array.from(document.querySelectorAll("[data-active-feasible] > li"))
            .map((li) => visibleText(li))
            .filter(Boolean),
          activeSummaryText,
          baselineGrantDay: grantDayIn(baselineText),
          baselineWinner: soleLabelIn(visibleText(document.querySelector("[data-baseline-summary]"))),
          baselineText,
          consequences,
        };
      }, FUNDING_PLAN_LABELS);
      return {
        ...raw,
        activeGrantDay: parseGrantDay(raw.activeGrantDay),
        baselineGrantDay: parseGrantDay(raw.baselineGrantDay),
        consequences: raw.consequences as Record<FundingPlanLabel, string>,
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

    async locatePlanGroup(page: Page, label: FundingPlanLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: FundingGradeReport): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | plans=${report.plans.distinctPictureCount}/${report.plans.planCount}(min=${report.plans.minLabelPx ?? 0}px) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

describe("invented-funding-date whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working funding-date applet built from decision.json and rejects a stale ledger, an end-only winner, a missed second payment and clamped negatives for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-funding-date").decision as unknown as FundingAuthorDecision;
      const grading = buildFundingGradingSpec(loadDecisionGrading("invented-funding-date"));
      const defaultState = grading.defaultState;
      const day2State = grading.states.find((state) => state.key === "day-2");
      if (!day2State) throw new Error("invented-funding-date grading spec is missing its day-2 state");
      const horizonDay = authorDecision.facts.horizon_day;
      const expectedDefaultSummary = `${defaultState.winner} wins: ends Day ${horizonDay} at USD ${defaultState.plans[defaultState.winner].endBalance}.`;
      const expectedDay2Summary = `${day2State.winner} wins: ends Day ${horizonDay} at USD ${day2State.plans[day2State.winner].endBalance}.`;
      const adapter = createReferenceFundingAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "stale-ledger",
        "end-only-winner",
        "missed-second-payment",
        "clamping-negatives",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildFundingAppletHtml(authorDecision, variant)]),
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

      const expectedReasons: Record<AppletVariant, string[]> = {
        working: [],
        "stale-ledger": ["day-2", "day-13"].flatMap((key) =>
          FUNDING_PLAN_LABELS.map((label) => `state:picture:${label}:${key}`),
        ),
        "end-only-winner": ["day-10", "day-13", "return-day-10"].flatMap((key) => [
          `state:feasible:${key}`,
          `state:winner:${key}`,
        ]),
        "missed-second-payment": [
          `state:consequence:${FUNDING_PLAN_SOUTH_SPLIT}:day-13`,
          "state:feasible:day-13",
          "state:winner:day-13",
        ],
        "clamping-negatives": [
          `state:picture:${FUNDING_PLAN_NORTH_EARLY}:day-10`,
          `state:consequence:${FUNDING_PLAN_NORTH_EARLY}:day-10`,
          `state:picture:${FUNDING_PLAN_NORTH_EARLY}:day-13`,
          `state:picture:${FUNDING_PLAN_SOUTH_SPLIT}:day-13`,
          `state:consequence:${FUNDING_PLAN_NORTH_EARLY}:day-13`,
          `state:consequence:${FUNDING_PLAN_SOUTH_SPLIT}:day-13`,
          `state:picture:${FUNDING_PLAN_NORTH_EARLY}:return-day-10`,
          `state:consequence:${FUNDING_PLAN_NORTH_EARLY}:return-day-10`,
        ],
      };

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
          grade: async (page, variant) => {
            const vp = page.viewportSize();
            let firstDay2Tap = null as FirstActivationMeasurement | null;
            const runAdapter: FundingPageAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? {
                    ...adapter,
                    setGrantDay: async (p, day, useTouch) => {
                      if (firstDay2Tap || day !== day2State.grantDay) return adapter.setGrantDay(p, day, useTouch);
                      const { report: measured, pickedLabels } = await recordPickedLabels(p, () =>
                        measureFirstActivationVisibleEffect({
                          control: p.locator(`button.grant-btn[data-grant-day="${day}"]`).first(),
                          consequence: p.locator("[data-active-summary]"),
                          expectedConsequence: expectedDay2Summary,
                          useTouch,
                        }),
                      );
                      const recordedStatus = await p
                        .getByRole("status")
                        .filter({ hasText: /\bRecorded:\s*"[^"]+"/ })
                        .count();
                      const reasons = [...measured.reasons];
                      if (measured.beforeConsequence !== expectedDefaultSummary) reasons.push("initial-summary-mismatch");
                      if (
                        measured.afterConsequence !== expectedDay2Summary &&
                        !reasons.includes("consequence-text-mismatch")
                      ) {
                        reasons.push("consequence-text-mismatch");
                      }
                      if (pickedLabels.length !== 0 || recordedStatus !== 0) {
                        reasons.push("recorded-during-first-activation");
                      }
                      firstDay2Tap = { ...measured, reasons, passed: reasons.length === 0 && measured.passed };
                    },
                  }
                : adapter;
            const report = await gradeFundingDateApplet(page, grading, runAdapter);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, unrelatedStatusCount, unrelatedStatusVisible, firstDay2Tap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "funding-date-applet-grader")) {
          console.log(
            [
              `[funding-date-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report)),
            ].join("\n"),
          );

          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = runFor("working");
          if (workingRun?.firstDay2Tap) {
            console.log(
              formatFirstActivationMeasurement("funding-date-first-activation", viewport.label, workingRun.firstDay2Tap),
            );
          }
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;
          if (viewport.width === 390 && viewport.height === 844) {
            const firstTap = workingRun.firstDay2Tap;
            expect(firstTap).not.toBeNull();
            if (firstTap) {
              expect(firstTap.reasons).toEqual([]);
              expect(firstTap.beforeConsequence).toBe(expectedDefaultSummary);
              expect(firstTap.afterConsequence).toBe(expectedDay2Summary);
              expect(firstTap.scrollBefore).toEqual([0, 0]);
              expect(firstTap.scrollAfter).toEqual([0, 0]);
              expect(firstTap.trustedPointerTypes).toEqual(["touch"]);
              expect(firstTap.effect.reason).toBeNull();
              expect(firstTap.effect.consequenceRect).not.toBeNull();
              expect(firstTap.effect.passed).toBe(true);
              expect(firstTap.passed).toBe(true);
            }
          }

          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.lead.passed).toBe(true);
          expect(working.plans.planCount).toBe(3);
          expect(working.plans.distinctPictureCount).toBe(3);
          expect(working.plans.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("day-10")?.activeWinner).toBe(FUNDING_PLAN_SOUTH_SPLIT);
          expect(stepByKey.get("day-10")?.activeFeasiblePlans).toEqual([FUNDING_PLAN_NORTH_LATER, FUNDING_PLAN_SOUTH_SPLIT]);
          expect(stepByKey.get("day-2")?.activeWinner).toBe(FUNDING_PLAN_NORTH_EARLY);
          expect(stepByKey.get("day-2")?.activeFeasiblePlans).toEqual([...FUNDING_PLAN_LABELS]);
          expect(stepByKey.get("day-13")?.activeWinner).toBe(FUNDING_PLAN_NORTH_LATER);
          expect(stepByKey.get("day-13")?.activeFeasiblePlans).toEqual([FUNDING_PLAN_NORTH_LATER]);
          expect(stepByKey.get("return-day-10")?.activeWinner).toBe(FUNDING_PLAN_SOUTH_SPLIT);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.choices.steps).toHaveLength(FUNDING_PLAN_LABELS.length);
          expect(working.choices.steps.every((step) => step.ok && step.confirmationMatched)).toBe(true);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          for (const variant of cases.filter((v) => v !== "working")) {
            const run = runFor(variant);
            expect(run).toBeDefined();
            if (!run) continue;
            expect(run.report.passed).toBe(false);
            expect(run.report.lead.passed).toBe(true);
            expect(run.report.plans.passed).toBe(true);
            expect(run.report.digits.passed).toBe(true);
            expect(run.report.choices.passed).toBe(true);
            expect(run.report.reasons).toEqual(expectedReasons[variant]);
          }
        }
      } finally {
        server.stop(true);
      }
    },
    120_000,
  );
});

describe("invented-funding-date grader helper checks", () => {
  const grading = buildFundingGradingSpec(loadDecisionGrading("invented-funding-date"));
  const stateFor = (key: string) => grading.states.find((s) => s.key === key)!;

  test("reads signed and short balances and rejects clamped or unsigned near-misses", () => {
    const negative = new RegExp(balancePattern(-100));
    expect(negative.test("-USD 100")).toBe(true);
    expect(negative.test("−$100")).toBe(true);
    expect(negative.test("USD 100 short")).toBe(true);
    expect(negative.test("$100 short")).toBe(true);
    expect(negative.test("USD 100")).toBe(false);
    expect(negative.test("-USD 1000")).toBe(false);
    const positive = new RegExp(balancePattern(100));
    expect(positive.test("USD 100")).toBe(true);
    expect(positive.test("$100.00")).toBe(true);
    expect(positive.test("-USD 100")).toBe(false);
    expect(positive.test("USD 100 short")).toBe(false);
    expect(positive.test("USD 1,000")).toBe(false);
    const dated = new RegExp(datedBalancePattern(12, -120));
    expect(dated.test("Day 12: -USD 120")).toBe(true);
    expect(dated.test("USD 120 short on Day 12")).toBe(true);
    expect(dated.test("Day 12: USD 0")).toBe(false);
    expect(dated.test("Day 1: -USD 120")).toBe(false);
  });

  test("computes the unclamped ledger, feasible set and best end balance for each grant date", () => {
    expect(computePlanLedger(FUNDING_PLAN_SOUTH_SPLIT, 13).points).toEqual([
      { day: 1, balance: 300 },
      { day: 3, balance: 100 },
      { day: 12, balance: -120 },
      { day: 13, balance: 380 },
      { day: 14, balance: 380 },
    ]);
    expect(stateFor("day-2").feasiblePlans).toEqual([...FUNDING_PLAN_LABELS]);
    expect(stateFor("day-2").winner).toBe(FUNDING_PLAN_NORTH_EARLY);
    expect(stateFor("day-10").feasiblePlans).toEqual([FUNDING_PLAN_NORTH_LATER, FUNDING_PLAN_SOUTH_SPLIT]);
    expect(stateFor("day-10").winner).toBe(FUNDING_PLAN_SOUTH_SPLIT);
    expect(stateFor("day-13").feasiblePlans).toEqual([FUNDING_PLAN_NORTH_LATER]);
    expect(stateFor("day-13").winner).toBe(FUNDING_PLAN_NORTH_LATER);
  });

  test("ties pictures and consequences to the selected grant date and rejects stale, clamped or decoy-only text", () => {
    const southAt13 = stateFor("day-13").plans[FUNDING_PLAN_SOUTH_SPLIT];
    expect(
      matchesLedgerPicture("Day 1: USD 300 Day 3: USD 100 Day 12: -USD 120 Day 13: USD 380 Day 14: USD 380", southAt13),
    ).toBe(true);
    expect(
      matchesLedgerPicture("Day 1: USD 300 Day 3: USD 100 Day 12: USD 0 Day 13: USD 380 Day 14: USD 380", southAt13),
    ).toBe(false);
    expect(
      matchesLedgerPicture("Day 1: USD 300 Day 3: USD 100 Day 10: USD 600 Day 12: USD 380 Day 14: USD 380", southAt13),
    ).toBe(false);

    const good =
      "Infeasible: Day 12 -USD 120 (USD 120 short), min -USD 120; ends Day 14 at USD 380. Ending-balance-only decoy calls it feasible at USD 380.";
    expect(matchesPlanConsequence(good, southAt13)).toBe(true);
    expect(statedPlanFeasibility("Feasible: min USD 100 on Day 3. The end-only decoy says infeasible.")).toBe("feasible");
    expect(
      matchesPlanConsequence(
        "Feasible: min -USD 120 on Day 12; ends Day 14 at USD 380. Ending-balance-only decoy agrees.",
        southAt13,
      ),
    ).toBe(false);
    expect(
      matchesPlanConsequence(
        "Infeasible: Day 12 USD 0, min USD 0; ends Day 14 at USD 380. Ending-balance-only decoy calls it feasible.",
        southAt13,
      ),
    ).toBe(false);
    expect(matchesPlanConsequence("Infeasible: Day 12 -USD 120, min -USD 120; ends Day 14 at USD 380.", southAt13)).toBe(
      false,
    );
  });

  test("checks the active winner, the fixed baseline and that Undo keeps the Day 13 setting", () => {
    const day13 = stateFor("day-13");
    expect(
      winnerMatchesState(
        { activeGrantDay: 13, activeWinner: FUNDING_PLAN_NORTH_LATER, activeSummaryText: "North later wins: ends Day 14 at USD 320." },
        day13,
      ),
    ).toBe(true);
    expect(
      winnerMatchesState(
        { activeGrantDay: 13, activeWinner: FUNDING_PLAN_SOUTH_SPLIT, activeSummaryText: "South split wins: ends Day 14 at USD 380." },
        day13,
      ),
    ).toBe(false);
    expect(
      baselineMatchesFixed(
        { baselineGrantDay: 10, baselineWinner: FUNDING_PLAN_SOUTH_SPLIT, baselineText: "Grant on Day 10: South split, USD 380." },
        grading.defaultState,
      ),
    ).toBe(true);
    expect(
      baselineMatchesFixed(
        { baselineGrantDay: 13, baselineWinner: FUNDING_PLAN_NORTH_LATER, baselineText: "Grant on Day 13: North later, USD 320." },
        grading.defaultState,
      ),
    ).toBe(false);

    const outcome = (grantDay: GrantDay, winner: FundingPlanLabel, end: number): FundingOutcomeSnapshot => ({
      activeGrantDay: grantDay,
      activeWinner: winner,
      activeFeasiblePlans: [winner],
      activeSummaryText: `${winner} wins: ends Day 14 at USD ${end}.`,
      baselineGrantDay: 10,
      baselineWinner: FUNDING_PLAN_SOUTH_SPLIT,
      baselineText: "Fixed baseline (grant on Day 10) South split, ends Day 14 at USD 380.",
      consequences: {
        [FUNDING_PLAN_NORTH_EARLY]: `Day ${grantDay}`,
        [FUNDING_PLAN_NORTH_LATER]: `Day ${grantDay}`,
        [FUNDING_PLAN_SOUTH_SPLIT]: `Day ${grantDay}`,
      },
    });
    const at13 = outcome(13, FUNDING_PLAN_NORTH_LATER, 320);
    const at10 = outcome(10, FUNDING_PLAN_SOUTH_SPLIT, 380);
    expect(matchesPreservedUndoState(13, at13, at13, at10, 13, grading.defaultState)).toBe(true);
    expect(matchesPreservedUndoState(10, at13, at10, at10, 13, grading.defaultState)).toBe(false);
  });
});
