import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionGrading, loadDecisionInput } from "../evals/decisions/load.ts";
import {
  activateControl,
  formatFirstActivationMeasurement,
  guardRequiredScreenRuns,
  measureFirstActivationVisibleEffect,
  readEventLog,
  runViewportCasesConcurrently,
  type FirstActivationMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";
import {
  PANTRY_OFFER_BULK_CRATE,
  PANTRY_OFFER_LABELS,
  PANTRY_OFFER_SPLIT_PAIR,
  PANTRY_OFFER_STAGED_TRIO,
  baselineMatchesFixed,
  buildPantryGradingSpec,
  computeOfferPlan,
  gradePantryExpiryApplet,
  matchesOfferConsequence,
  matchesOfferPicture,
  matchesPlanDraws,
  matchesPreservedUndoState,
  parseEventDraws,
  statedOfferStatus,
  winnerMatchesState,
  type FinalDay,
  type PantryGradeReport,
  type PantryOfferLabel,
  type PantryOutcomeSnapshot,
  type PantryPageAdapter,
} from "./pantry-expiry-applet-grader.ts";

type AppletVariant =
  | "working"
  | "total-only"
  | "exclusive-expiry"
  | "latest-first"
  | "safest-everywhere"
  | "stale-picture";

type PlanMode = "true" | "total-only" | "exclusive-expiry" | "latest-first";

interface PantryAuthorLot {
  name: string;
  units: number;
  delivery_day: number;
  last_usable_day: number;
}

interface PantryAuthorOption {
  id: string;
  label: string;
  cost_usd: number;
  lots: PantryAuthorLot[];
}

interface PantryAuthorDecision {
  what_it_is_for: { quote: string; who_and_when: string };
  facts: {
    units_per_event: number;
    fixed_event_days: number[];
    final_day_choices: number[];
    default_final_day: number;
  };
  options: PantryAuthorOption[];
  changeable_inputs: Array<{ id: string; label: string; base: number; choices: number[] }>;
  card: {
    title: string;
    blocks: Array<
      | { kind: "text"; text: string }
      | { kind: "table"; columns: string[]; rows: string[][] }
      | { kind: "options"; options: Array<{ label: string }>; recommended: string; reason: string }
    >;
  };
}

interface AuthorPlan {
  draws: Array<{ day: number; lot: string; units: number }>;
  expired: Array<{ lot: string; units: number; afterDay: number }>;
  shortfalls: Array<{ day: number; units: number }>;
  feasible: boolean;
}

interface DayView {
  heading: string;
  summary: string;
  feasibleLabels: string[];
  offers: Array<{ id: string; svg: string; consequence: string }>;
  choices: Array<{ id: string; label: string; badge?: string; badgeTone?: string; summary: string }>;
}

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Earliest expiry first by default; each wrong mode changes exactly one rule of the published case. */
function planAuthorOffer(
  opt: PantryAuthorOption,
  eventDays: readonly number[],
  unitsPerEvent: number,
  mode: PlanMode,
): AuthorPlan {
  const left = new Map(opt.lots.map((lot) => [lot.name, lot.units]));
  const plan: AuthorPlan = { draws: [], expired: [], shortfalls: [], feasible: true };
  for (const day of eventDays) {
    if (mode !== "total-only") {
      for (const lot of opt.lots) {
        const units = left.get(lot.name) ?? 0;
        const lapsed = mode === "exclusive-expiry" ? lot.last_usable_day <= day : lot.last_usable_day < day;
        if (units > 0 && lapsed) {
          plan.expired.push({ lot: lot.name, units, afterDay: lot.last_usable_day });
          left.set(lot.name, 0);
        }
      }
    }
    const usable = opt.lots
      .filter((lot) => (left.get(lot.name) ?? 0) > 0 && (mode === "total-only" || lot.delivery_day <= day))
      .sort((a, b) =>
        mode === "latest-first" ? b.last_usable_day - a.last_usable_day : a.last_usable_day - b.last_usable_day,
      );
    let need = unitsPerEvent;
    for (const lot of usable) {
      if (need === 0) break;
      const units = Math.min(need, left.get(lot.name) ?? 0);
      plan.draws.push({ day, lot: lot.name, units });
      left.set(lot.name, (left.get(lot.name) ?? 0) - units);
      need -= units;
    }
    if (need > 0) {
      plan.shortfalls.push({ day, units: need });
      plan.feasible = false;
    }
  }
  return plan;
}

const drawsText = (plan: AuthorPlan, day: number) => {
  const items = plan.draws.filter((d) => d.day === day).map((d) => `${d.units} units from ${d.lot}`);
  return `Day ${day}: ${items.length > 0 ? items.join(" + ") : "no usable lot"}`;
};
const expiredText = (e: AuthorPlan["expired"][number]) => `${e.units} units of ${e.lot} expire unused after Day ${e.afterDay}`;
const shortText = (plan: AuthorPlan) =>
  plan.shortfalls.length > 0
    ? plan.shortfalls.map((s) => `${s.units} units short at Day ${s.day}`).join(", ")
    : "0 units short";

function buildOfferSvg(opt: PantryAuthorOption, plan: AuthorPlan, eventDays: readonly number[]): string {
  const x = (day: number) => Number((14 + ((day - 1) / 47) * 312).toFixed(1));
  let y = 16;
  let body = "";
  for (const lot of opt.lots) {
    body +=
      `<text x="8" y="${y}" font-size="10" fill="#1e293b">${escapeHtml(
        `${lot.name} · ${lot.units} units · Days ${lot.delivery_day}–${lot.last_usable_day} · expires after Day ${lot.last_usable_day}`,
      )}</text>` +
      `<rect x="${x(lot.delivery_day)}" y="${y + 4}" width="${Number((x(lot.last_usable_day) - x(lot.delivery_day)).toFixed(1))}" height="6" rx="2" fill="#7fb3a1" />`;
    y += 24;
  }
  for (const day of eventDays) {
    body += `<line x1="${x(day)}" y1="6" x2="${x(day)}" y2="${y - 4}" stroke="#475569" stroke-width="1" stroke-dasharray="3 3" />`;
    body += `<text x="${x(day)}" y="${y + 6}" font-size="10" text-anchor="middle" fill="#334155">Day ${day}</text>`;
  }
  y += 22;
  const rows = [
    ...eventDays.map((day) => drawsText(plan, day)),
    ...plan.expired.map(expiredText),
    shortText(plan),
  ];
  for (const row of rows) {
    body += `<text x="8" y="${y}" font-size="10" fill="#1e293b">${escapeHtml(row)}</text>`;
    y += 15;
  }
  const height = y - 4;
  return (
    `<svg viewBox="0 0 340 ${height}" role="img" aria-label="${escapeHtml(opt.label)} lot expiry timeline">` +
    `<rect x="1" y="1" width="338" height="${height - 2}" rx="6" fill="#fbfcfb" stroke="#94a3b8" stroke-width="1" />` +
    body +
    "</svg>"
  );
}

const CONTRAST_NOTES = [
  "Total-only decoy counts its 120 units and ignores expiry.",
  "Exclusive-expiry and latest-expiry-first readings shift its final draws.",
  "Safest-everywhere reading would pick it on every day.",
];

function buildPantryAppletHtml(decision: PantryAuthorDecision, variant: AppletVariant): string {
  const textBlock = decision.card.blocks.find((b) => b.kind === "text");
  const optionsBlock = decision.card.blocks.find((b) => b.kind === "options");
  const dayInput = decision.changeable_inputs[0];
  if (
    !textBlock ||
    textBlock.kind !== "text" ||
    !optionsBlock ||
    optionsBlock.kind !== "options" ||
    !dayInput ||
    decision.options.length !== 3
  ) {
    throw new Error("invented-pantry-expiry author input is missing its facts, offers or final-day control");
  }
  const fixedDays = decision.facts.fixed_event_days;
  const unitsPerEvent = decision.facts.units_per_event;
  const defaultDay = dayInput.base;
  const finalDays = dayInput.choices;
  const eventDaysFor = (finalDay: number) => [...fixedDays, finalDay];
  const planAt = (opt: PantryAuthorOption, finalDay: number, mode: PlanMode) =>
    planAuthorOffer(opt, eventDaysFor(finalDay), unitsPerEvent, mode);
  const cheapest = (opts: PantryAuthorOption[]) =>
    opts.reduce<PantryAuthorOption | null>((best, cur) => (best === null || cur.cost_usd < best.cost_usd ? cur : best), null);
  const feasibleAt = (finalDay: number, mode: PlanMode) =>
    decision.options.filter((opt) => planAt(opt, finalDay, mode).feasible);
  const safestSet = decision.options.filter((opt) => finalDays.every((day) => planAt(opt, day, "true").feasible));

  const mode: PlanMode =
    variant === "total-only" || variant === "exclusive-expiry" || variant === "latest-first" ? variant : "true";
  const variantFeasible = (finalDay: number) => (variant === "safest-everywhere" ? safestSet : feasibleAt(finalDay, mode));

  const viewFor = (finalDay: number): DayView => {
    const feasible = variantFeasible(finalDay);
    const winner = cheapest(feasible);
    const statusOf = (opt: PantryAuthorOption) =>
      winner && opt.id === winner.id ? "Active winner" : feasible.includes(opt) ? "Feasible backup" : "Infeasible";
    return {
      heading: `Active (final Day ${finalDay})`,
      summary: winner ? `${winner.label} wins at USD ${winner.cost_usd}.` : "No single offer covers every event.",
      feasibleLabels: feasible.map((opt) => opt.label),
      offers: decision.options.map((opt, idx) => {
        const plan = planAt(opt, finalDay, mode);
        const pictureDay = variant === "stale-picture" ? defaultDay : finalDay;
        const pictured = pictureDay === finalDay ? plan : planAt(opt, pictureDay, mode);
        const parts = [
          `${statusOf(opt)}: USD ${opt.cost_usd}`,
          ...eventDaysFor(finalDay).map((day) => drawsText(plan, day)),
          ...plan.expired.map(expiredText),
          shortText(plan),
        ];
        return {
          id: opt.id,
          svg: buildOfferSvg(opt, pictured, eventDaysFor(pictureDay)),
          consequence: `${parts.join("; ")}. ${CONTRAST_NOTES[idx] ?? ""}`.trim(),
        };
      }),
      choices: decision.options.map((opt) => {
        const isWinner = winner !== null && opt.id === winner.id;
        return {
          id: opt.id,
          label: opt.label,
          badge: isWinner ? "Cheapest feasible" : undefined,
          badgeTone: isWinner ? "good" : undefined,
          summary: `USD ${opt.cost_usd} · ${shortText(planAt(opt, finalDay, mode))}`,
        };
      }),
    };
  };
  const views = Object.fromEntries(finalDays.map((day) => [String(day), viewFor(day)]));

  const baseFeasible = feasibleAt(defaultDay, "true");
  const baseWinner = cheapest(baseFeasible);
  const trapOffer = cheapest(decision.options);
  const runnerUp = cheapest(baseFeasible.filter((opt) => opt !== baseWinner));
  if (!baseWinner || !trapOffer || !runnerUp || baseWinner.label !== optionsBlock.recommended) {
    throw new Error("invented-pantry-expiry author input does not yield its recommended default winner");
  }
  const trapPlan = planAt(trapOffer, defaultDay, "true");
  const trapExpiry = trapPlan.expired[0];
  const trapShort = trapPlan.shortfalls[0];
  const totalOnlyWinner = cheapest(feasibleAt(defaultDay, "total-only"));
  const safestWinner = cheapest(safestSet);
  if (!trapExpiry || !trapShort || !totalOnlyWinner || !safestWinner) {
    throw new Error("invented-pantry-expiry author input lacks its default-day trap");
  }
  const shortOfWinner = (m: PlanMode) => planAt(baseWinner, defaultDay, m).shortfalls.find((s) => s.day === defaultDay);
  const exclusiveShort = shortOfWinner("exclusive-expiry");
  const latestShort = shortOfWinner("latest-first");
  if (!exclusiveShort || !latestShort) throw new Error("invented-pantry-expiry contrasts do not change the default winner");
  const trapUnits = trapOffer.lots.reduce((sum, lot) => sum + lot.units, 0);
  const mixDay = fixedDays[1] ?? 0;

  const trapHtml = `<p class="lead-facts" data-trap>Trap on default Day ${defaultDay}: the total-only decoy counts ${trapUnits} units in ${escapeHtml(trapOffer.label)} (USD ${trapOffer.cost_usd}), but ${escapeHtml(expiredText(trapExpiry))}, leaving it ${trapShort.units} units short at Day ${trapShort.day}. Recommended: <strong>${escapeHtml(baseWinner.label)}</strong> (USD ${baseWinner.cost_usd}; ${escapeHtml(drawsText(planAt(baseWinner, defaultDay, "true"), mixDay))}) over feasible ${escapeHtml(runnerUp.label)} (USD ${runnerUp.cost_usd}).</p>`;

  const summaryHtml = `<p class="lead-facts" data-final-day-summary>${finalDays
    .map((day) => {
      const feasible = feasibleAt(day, "true");
      const winner = cheapest(feasible)!;
      const others = feasible.filter((opt) => opt !== winner).map((opt) => opt.label);
      const note =
        feasible.length === decision.options.length
          ? "all three feasible"
          : others.length > 0
            ? `${others.join(" and ")} backup`
            : "only feasible offer";
      return `Day ${day}${day === defaultDay ? " (default)" : ""}: ${escapeHtml(winner.label)} wins at USD ${winner.cost_usd} (${escapeHtml(note)}).`;
    })
    .join(" ")}</p>`;

  const contrastsHtml = `<p class="lead-facts" data-contrasts>At default Day ${defaultDay}: total-only picks ${escapeHtml(totalOnlyWinner.label)}; exclusive expiry leaves ${escapeHtml(baseWinner.label)} ${exclusiveShort.units} units short at Day ${defaultDay}; latest-expiry-first leaves ${escapeHtml(baseWinner.label)} ${latestShort.units} units short at Day ${defaultDay}; safest-everywhere picks ${escapeHtml(safestWinner.label)} on every day.</p>`;

  const dayButtonsHtml = finalDays
    .map(
      (day) =>
        `<button type="button" class="final-day-btn" data-final-day="${day}" aria-pressed="${day === defaultDay ? "true" : "false"}">Day ${day}${day === defaultDay ? " (default)" : ""}</button>`,
    )
    .join("");

  const offerCardsHtml = decision.options
    .map(
      (opt) => `<article class="offer-card" role="group" aria-label="${escapeHtml(opt.label)}">
        <h3>${escapeHtml(opt.label)}</h3>
        <div class="offer-svg" data-offer-svg="${escapeHtml(opt.id)}"></div>
        <p class="offer-consequence" data-offer-consequence="${escapeHtml(opt.id)}"></p>
      </article>`,
    )
    .join("\n");

  const payload = {
    defaultDay,
    recommendedId: baseWinner.id,
    views,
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
  .page { max-width: 1180px; margin: 0 auto; padding: 6px 8px; display: grid; gap: 6px; min-width: 0; }
  .lead { display: grid; gap: 4px; min-width: 0; }
  .lead h1 { margin: 0; font-size: 13.5px; line-height: 1.2; overflow-wrap: anywhere; }
  .purpose { margin: 0; padding: 3px 7px; border-left: 3px solid #266b5c; background: #eaf3ee; border-radius: 6px; font-size: 10.5px; line-height: 1.24; }
  .lead-facts { margin: 0; padding: 3px 7px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 7px; font-size: 10.5px; line-height: 1.24; }
  .controls { display: grid; gap: 5px; padding: 5px 7px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 9px; min-width: 0; }
  .day-group { margin: 0; padding: 0; border: 0; display: grid; gap: 3px; min-width: 0; }
  .day-group legend { font-size: 10.5px; font-weight: 600; color: #46534b; padding: 0; }
  .day-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 6px; }
  .final-day-btn { min-height: 32px; padding: 3px 6px; border: 1px solid #cfd7d0; border-radius: 8px; background: #ffffff; color: #1b221e; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; touch-action: manipulation; }
  .final-day-btn[aria-pressed="true"] { background: #266b5c; border-color: #266b5c; color: #ffffff; }
  .readouts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; min-width: 0; }
  .readout-box { padding: 4px 7px; border-radius: 8px; border: 1px solid #d9e0da; background: #fafbfa; display: grid; gap: 1px; align-content: start; min-width: 0; }
  .readout-box.is-baseline { border-color: #99b8af; background: #eef6f2; }
  .readout-box.is-active { border-color: #2e7d5b; background: #e8f5ee; }
  .readout-box h2 { margin: 0; font-size: 10.5px; color: #46534b; }
  .readout-box p { margin: 0; font-size: 11px; line-height: 1.25; overflow-wrap: anywhere; }
  .feasible-list { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 2px 8px; font-size: 11px; font-weight: 600; }
  .offers { display: grid; gap: 8px; min-width: 0; }
  .offer-card { padding: 8px; background: #ffffff; border: 1px solid #d9e0da; border-radius: 10px; display: grid; gap: 5px; align-content: start; min-width: 0; }
  .offer-card h3 { margin: 0; font-size: 13.5px; line-height: 1.25; overflow-wrap: anywhere; }
  .offer-svg { width: 100%; min-width: 0; }
  .offer-svg svg { display: block; width: 100%; height: auto; max-width: 100%; }
  .offer-consequence { margin: 0; font-size: 12px; line-height: 1.32; overflow-wrap: anywhere; }
  .pick-section { min-width: 0; }
  @media (min-width: 900px) {
    .offers { grid-template-columns: repeat(3, minmax(0, 1fr)); }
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
    ${summaryHtml}
    ${contrastsHtml}
  </header>

  <section class="controls" aria-label="Final event day and the offer it favours">
    <fieldset class="day-group">
      <legend>${escapeHtml(dayInput.label)}</legend>
      <div class="day-row">${dayButtonsHtml}</div>
    </fieldset>
    <div class="readouts">
      <div class="readout-box is-baseline" data-baseline-readout>
        <h2>Baseline (final Day ${defaultDay})</h2>
        <p data-baseline-summary>${escapeHtml(`${baseWinner.label} at USD ${baseWinner.cost_usd}, 0 units short.`)}</p>
      </div>
      <div class="readout-box is-active" data-active-readout role="status" aria-live="polite">
        <h2 data-active-heading></h2>
        <p data-active-summary></p>
        <ul class="feasible-list" data-active-feasible></ul>
      </div>
    </div>
  </section>

  <section class="offers" aria-label="Each offer's lot expiry timeline and consequence">
    ${offerCardsHtml}
  </section>

  <section class="pick-section" aria-label="Record your supply offer">
    <div id="answer-pick-host"></div>
  </section>
</main>

<script type="module">
  import { mountAnswerPick } from "/index.js";

  const DATA = ${safeJson(payload)};
  const { defaultDay, recommendedId, views } = DATA;
  let currentDay = defaultDay;

  const dayButtons = Array.from(document.querySelectorAll("button.final-day-btn"));
  const activeHeadingEl = document.querySelector("[data-active-heading]");
  const activeSummaryEl = document.querySelector("[data-active-summary]");
  const activeFeasibleEl = document.querySelector("[data-active-feasible]");
  const pickHost = document.getElementById("answer-pick-host");
  let picker = null;

  function renderAll() {
    const view = views[String(currentDay)];
    for (const btn of dayButtons) {
      btn.setAttribute("aria-pressed", Number(btn.dataset.finalDay) === currentDay ? "true" : "false");
    }
    activeHeadingEl.textContent = view.heading;
    activeSummaryEl.textContent = view.summary;
    activeFeasibleEl.replaceChildren();
    for (const label of view.feasibleLabels) {
      const li = document.createElement("li");
      li.textContent = label;
      activeFeasibleEl.append(li);
    }
    for (const offer of view.offers) {
      document.querySelector('[data-offer-svg="' + offer.id + '"]').innerHTML = offer.svg;
      document.querySelector('[data-offer-consequence="' + offer.id + '"]').textContent = offer.consequence;
    }
    if (picker) picker.setChoices(view.choices);
  }

  for (const btn of dayButtons) {
    btn.addEventListener("click", () => {
      currentDay = Number(btn.dataset.finalDay);
      renderAll();
    });
  }

  picker = mountAnswerPick(pickHost, {
    choices: views[String(defaultDay)].choices,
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
 * Reference-page interaction and readout adapter, kept apart from the outcome checks in
 * test/pantry-expiry-applet-grader.ts so any other valid layout can supply its own.
 */
function createReferencePantryAdapter(): PantryPageAdapter {
  const parseFinalDay = (value: string | null | undefined): FinalDay | null => {
    const day = Number(value);
    return day === 28 || day === 40 || day === 41 ? day : null;
  };
  return {
    async setFinalDay(page: Page, day: FinalDay, useTouch: boolean): Promise<void> {
      await activateControl(page.locator(`button.final-day-btn[data-final-day="${day}"]`).first(), useTouch);
    },

    async readFinalDay(page: Page): Promise<FinalDay | null> {
      const active = page.locator('button.final-day-btn[aria-pressed="true"]');
      if ((await active.count()) !== 1 || !(await active.first().isVisible())) return null;
      return parseFinalDay(await active.first().getAttribute("data-final-day"));
    },

    async readOutcome(page: Page): Promise<PantryOutcomeSnapshot> {
      const raw = await page.evaluate((labels) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const visibleText = (el: Element | null): string =>
          el instanceof HTMLElement ? norm(el.innerText) : norm(el?.textContent);
        const finalDayIn = (text: string) => text.match(/\bfinal\s+Day\s+(\d+)\b/i)?.[1] ?? null;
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
          consequences[label] = visibleText(group?.querySelector("[data-offer-consequence]") ?? null);
        }

        return {
          activeFinalDay: finalDayIn(visibleText(document.querySelector("[data-active-heading]"))),
          activeWinner: soleLabelIn(activeSummaryText),
          activeFeasibleOffers: Array.from(document.querySelectorAll("[data-active-feasible] > li"))
            .map((li) => visibleText(li))
            .filter(Boolean),
          activeSummaryText,
          baselineFinalDay: finalDayIn(baselineText),
          baselineWinner: soleLabelIn(visibleText(document.querySelector("[data-baseline-summary]"))),
          baselineText,
          consequences,
        };
      }, PANTRY_OFFER_LABELS);
      return {
        ...raw,
        activeFinalDay: parseFinalDay(raw.activeFinalDay),
        baselineFinalDay: parseFinalDay(raw.baselineFinalDay),
        consequences: raw.consequences as Record<PantryOfferLabel, string>,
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

    async locateOfferGroup(page: Page, label: PantryOfferLabel): Promise<Locator | null> {
      const group = page.getByRole("group", { name: label, exact: true });
      if ((await group.count()) !== 1 || !(await group.first().isVisible())) return null;
      return group.first();
    },
  };
}

function formatVariantSummary(name: string, report: PantryGradeReport, elapsedMs: number): string {
  const reasons = report.reasons.length > 0 ? report.reasons.join(", ") : "none";
  return `  ${name}: ${report.passed ? "PASS" : "FAIL"} | ${elapsedMs}ms | overflow=${report.hasHorizontalOverflow} | lead=${report.lead.passed} | offers=${report.offers.distinctPictureCount}/${report.offers.offerCount}(min=${report.offers.minLabelPx ?? 0}px) | states=${report.states.passed}(ret=${report.states.returnToDefaultOk}) | digits=${report.digits.passed} | pick=${report.choices.passed} | reasons=${reasons}`;
}

const B = PANTRY_OFFER_BULK_CRATE;
const S = PANTRY_OFFER_SPLIT_PAIR;
const T = PANTRY_OFFER_STAGED_TRIO;

function stateReasons(key: string, pictures: string[], consequences: string[], feasible: boolean, winner: boolean) {
  return [
    ...pictures.map((label) => `state:picture:${label}:${key}`),
    ...consequences.map((label) => `state:consequence:${label}:${key}`),
    ...(feasible ? [`state:feasible:${key}`] : []),
    ...(winner ? [`state:winner:${key}`] : []),
  ];
}

describe("invented-pantry-expiry whole-applet browser grader calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "passes the working pantry-expiry applet built from decision.json and rejects total-only, exclusive expiry, latest-first, safest-everywhere and stale-picture pages for exact failures at 390 touch and 1280 desktop",
    async () => {
      const authorDecision = loadDecisionInput("invented-pantry-expiry").decision as unknown as PantryAuthorDecision;
      const authoredLabels = authorDecision.options.map((opt) => opt.label);
      const expectedChoiceOrder = [...authoredLabels.slice(1), ...authoredLabels.slice(0, 1)];
      const grading = buildPantryGradingSpec(loadDecisionGrading("invented-pantry-expiry"));
      const day28State = grading.states.find((state) => state.key === "day-28");
      if (!day28State) throw new Error("invented-pantry-expiry grading spec is missing its day-28 state");
      const summaryOf = (state: typeof grading.defaultState) =>
        `${state.winner} wins at USD ${state.plans[state.winner].price}.`;
      const expectedDefaultSummary = summaryOf(grading.defaultState);
      const expectedDay28Summary = summaryOf(day28State);
      const adapter = createReferencePantryAdapter();

      const cases: readonly AppletVariant[] = [
        "working",
        "total-only",
        "exclusive-expiry",
        "latest-first",
        "safest-everywhere",
        "stale-picture",
      ];
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildPantryAppletHtml(authorDecision, variant)]),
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

      const totalOnlyDay40 = stateReasons("day-40", [B], [B, S], true, true);
      const exclusiveDay40 = stateReasons("day-40", [S], [S, T], true, true);
      const latestDay40 = stateReasons("day-40", [S], [S, T], true, true);
      const safestDay40 = stateReasons("day-40", [], [S, T], true, true);
      const expectedReasons: Record<AppletVariant, string[]> = {
        working: [],
        "total-only": [
          ...totalOnlyDay40,
          ...stateReasons("day-41", [B, S], [B, S, T], true, true),
          ...totalOnlyDay40.map((r) => r.replace(/:day-40$/, ":return-day-40")),
        ],
        "exclusive-expiry": [
          ...exclusiveDay40,
          ...stateReasons("day-28", [B], [B, S], true, true),
          ...exclusiveDay40.map((r) => r.replace(/:day-40$/, ":return-day-40")),
        ],
        "latest-first": [
          ...latestDay40,
          ...stateReasons("day-28", [S], [S], true, false),
          ...stateReasons("day-41", [S], [S], false, false),
          ...latestDay40.map((r) => r.replace(/:day-40$/, ":return-day-40")),
        ],
        "safest-everywhere": [
          ...safestDay40,
          ...stateReasons("day-28", [], [B, S, T], true, true),
          ...safestDay40.map((r) => r.replace(/:day-40$/, ":return-day-40")),
        ],
        "stale-picture": [
          ...stateReasons("day-28", [B, S, T], [], false, false),
          ...stateReasons("day-41", [B, S, T], [], false, false),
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
            const started = performance.now();
            const vp = page.viewportSize();
            let firstDay28Tap = null as FirstActivationMeasurement | null;
            const runAdapter: PantryPageAdapter =
              variant === "working" && vp?.width === 390 && vp?.height === 844
                ? {
                    ...adapter,
                    setFinalDay: async (p, day, useTouch) => {
                      if (firstDay28Tap || day !== day28State.finalDay) return adapter.setFinalDay(p, day, useTouch);
                      const [beforeMatches, beforeEvents] = await Promise.all([
                        p.getByText(expectedDay28Summary).count(),
                        readEventLog(p),
                      ]);
                      const measured = await measureFirstActivationVisibleEffect({
                        control: p.locator(`button.final-day-btn[data-final-day="${day}"]`),
                        consequence: p.locator("[data-active-summary]"),
                        expectedConsequence: expectedDay28Summary,
                        useTouch,
                      });
                      const [afterMatches, afterEvents, recordedStatus] = await Promise.all([
                        p.getByText(expectedDay28Summary).count(),
                        readEventLog(p),
                        p.getByRole("status").filter({ hasText: /\bRecorded:\s*"[^"]+"/ }).count(),
                      ]);
                      const reasons = [...measured.reasons];
                      if (measured.beforeConsequence !== expectedDefaultSummary) reasons.push("initial-summary-mismatch");
                      if (
                        measured.afterConsequence !== expectedDay28Summary &&
                        !reasons.includes("consequence-text-mismatch")
                      ) {
                        reasons.push("consequence-text-mismatch");
                      }
                      if (beforeMatches !== 0 && measured.effect.reason !== "consequence-already-visible") {
                        reasons.push("consequence-not-unique-before");
                      }
                      if (afterMatches > 1) reasons.push("consequence-not-unique-after");
                      if (
                        afterEvents.picks.length !== beforeEvents.picks.length ||
                        afterEvents.undos.length !== beforeEvents.undos.length ||
                        recordedStatus !== 0
                      ) {
                        reasons.push("recorded-during-first-activation");
                      }
                      firstDay28Tap = { ...measured, reasons, passed: reasons.length === 0 && measured.passed };
                    },
                  }
                : adapter;
            const report = await gradePantryExpiryApplet(page, grading, runAdapter);
            const elapsedMs = Math.round(performance.now() - started);
            const liveStatuses = page.getByRole("status");
            const unrelatedStatusCount = await liveStatuses.count();
            const unrelatedStatusVisible = unrelatedStatusCount > 0 ? await liveStatuses.first().isVisible() : false;
            return { report, elapsedMs, unrelatedStatusCount, unrelatedStatusVisible, firstDay28Tap };
          },
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "pantry-expiry-applet-grader")) {
          console.log(
            [
              `[pantry-expiry-applet-grader] ${viewport.label}`,
              ...results.map(({ item, report }) => formatVariantSummary(item, report.report, report.elapsedMs)),
            ].join("\n"),
          );

          const runFor = (variant: AppletVariant) => results.find((entry) => entry.item === variant)?.report;
          const workingRun = runFor("working");
          if (workingRun?.firstDay28Tap) {
            console.log(
              formatFirstActivationMeasurement("pantry-expiry-first-activation", viewport.label, workingRun.firstDay28Tap),
            );
          }
          expect(workingRun).toBeDefined();
          if (!workingRun) continue;
          const working = workingRun.report;
          if (viewport.width === 390 && viewport.height === 844) {
            expect(workingRun.firstDay28Tap?.trustedPointerTypes).toEqual(["touch"]);
            expect(workingRun.firstDay28Tap?.reasons).toEqual([]);
            expect(workingRun.firstDay28Tap?.passed).toBe(true);
          }

          expect(workingRun.unrelatedStatusCount).toBe(1);
          expect(workingRun.unrelatedStatusVisible).toBe(true);
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.lead.passed).toBe(true);
          expect(working.offers.offerCount).toBe(3);
          expect(working.offers.distinctPictureCount).toBe(3);
          expect(working.offers.minLabelPx ?? 0).toBeGreaterThanOrEqual(9.5);
          const stepByKey = new Map(working.states.steps.map((s) => [s.key, s]));
          expect(stepByKey.get("day-40")?.activeWinner).toBe(S);
          expect(stepByKey.get("day-40")?.activeFeasibleOffers).toEqual([S, T]);
          expect(stepByKey.get("day-28")?.activeWinner).toBe(B);
          expect(stepByKey.get("day-28")?.activeFeasibleOffers).toEqual([...PANTRY_OFFER_LABELS]);
          expect(stepByKey.get("day-41")?.activeWinner).toBe(T);
          expect(stepByKey.get("day-41")?.activeFeasibleOffers).toEqual([T]);
          expect(stepByKey.get("return-day-40")?.activeWinner).toBe(S);
          expect(working.states.returnToDefaultOk).toBe(true);
          expect(working.states.noRecordOk).toBe(true);
          expect(working.digits.passed).toBe(true);
          expect(working.digits.finalDayPreservedOk).toBe(true);
          expect(working.choices.steps).toHaveLength(authoredLabels.length);
          expect(working.choices.steps.every((step) => step.ok)).toBe(true);
          expect(working.choices.labels).toEqual(expectedChoiceOrder);
          expect(working.choices.restoredChooserOk).toBe(true);
          expect(working.choices.statePreservedOk).toBe(true);
          expect(working.choices.passed).toBe(true);

          for (const variant of cases.filter((v) => v !== "working")) {
            const run = runFor(variant);
            expect(run).toBeDefined();
            if (!run) continue;
            expect(run.report.passed).toBe(false);
            expect(run.report.lead.passed).toBe(true);
            expect(run.report.offers.passed).toBe(true);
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

describe("invented-pantry-expiry grader helper checks", () => {
  const loadSpec = () => buildPantryGradingSpec(loadDecisionGrading("invented-pantry-expiry"));

  test("allocates earliest expiry first with inclusive days, mixes Lot B and Lot C on Day 20, and keeps Day 40 apart from Day 41", () => {
    const grading = loadSpec();
    const stateFor = (key: string) => grading.states.find((s) => s.key === key)!;
    expect(computeOfferPlan(S, 40).draws).toEqual([
      { eventDay: 10, lot: "Lot B", units: 40 },
      { eventDay: 20, lot: "Lot B", units: 20 },
      { eventDay: 20, lot: "Lot C", units: 20 },
      { eventDay: 40, lot: "Lot C", units: 40 },
    ]);
    expect(computeOfferPlan(S, 40).feasible).toBe(true);
    expect(computeOfferPlan(S, 41).expired).toEqual([{ lot: "Lot C", units: 40, afterDay: 40 }]);
    expect(computeOfferPlan(S, 41).shortfalls).toEqual([{ eventDay: 41, units: 40 }]);
    expect(computeOfferPlan(B, 28).feasible).toBe(true);
    expect(computeOfferPlan(B, 40).expired).toEqual([{ lot: "Lot A", units: 40, afterDay: 28 }]);
    expect(computeOfferPlan(B, 40).shortfalls).toEqual([{ eventDay: 40, units: 40 }]);
    expect(stateFor("day-28").feasibleOffers).toEqual([...PANTRY_OFFER_LABELS]);
    expect(stateFor("day-28").winner).toBe(B);
    expect(stateFor("day-40").feasibleOffers).toEqual([S, T]);
    expect(stateFor("day-40").winner).toBe(S);
    expect(stateFor("day-41").feasibleOffers).toEqual([T]);
    expect(stateFor("day-41").winner).toBe(T);
  });

  test("binds units to their lot and event day and rejects shifted, merged or unbound draws", () => {
    const split40 = computeOfferPlan(S, 40);
    const good = "Day 10: 40 units from Lot B; Day 20: 20 units from Lot B + 20 units from Lot C; Day 40: 40 units from Lot C";
    expect(matchesPlanDraws(good, split40)).toBe(true);
    expect(parseEventDraws("Day 20: 20 units Lot B + 20 units Lot C").get(20)).toEqual(new Set(["Lot B:20", "Lot C:20"]));
    expect(matchesPlanDraws(good.replace("Day 40:", "Day 41:"), split40)).toBe(false);
    expect(
      matchesPlanDraws("Day 10: 40 units from Lot B; Day 20: 40 units from Lot C; Day 40: 20 units from Lot C", split40),
    ).toBe(false);
    expect(matchesPlanDraws("Lot B 40 units, Lot B 20 units, Lot C 60 units", split40)).toBe(false);
    expect(parseEventDraws("20 units of Lot B expire unused after Day 21 20 units of Lot C").size).toBe(0);
  });

  test("ties pictures and consequences to the selected final day and reads status outside contrast clauses", () => {
    const split41 = computeOfferPlan(S, 41);
    const picture41 =
      "Lot B · 60 units · Days 1–21 · expires after Day 21 Lot C · 60 units · Days 15–40 · expires after Day 40 " +
      "Day 10 Day 20 Day 41 Day 10: 40 units from Lot B Day 20: 20 units from Lot B + 20 units from Lot C " +
      "Day 41: no usable lot 40 units of Lot C expire unused after Day 40 40 units short at Day 41";
    expect(matchesOfferPicture(picture41, split41)).toBe(true);
    expect(matchesOfferPicture(picture41.replace("short at Day 41", "short at Day 40"), split41)).toBe(false);
    const picture40 =
      "Lot B · 60 units · Days 1–21 · expires after Day 21 Lot C · 60 units · Days 15–40 · expires after Day 40 " +
      "Day 10 Day 20 Day 40 Day 10: 40 units from Lot B Day 20: 20 units from Lot B + 20 units from Lot C " +
      "Day 40: 40 units from Lot C 0 units short";
    expect(matchesOfferPicture(picture40, computeOfferPlan(S, 40))).toBe(true);
    expect(matchesOfferPicture(picture40, split41)).toBe(false);

    const consequence =
      "Infeasible: USD 330; Day 10: 40 units from Lot B; Day 20: 20 units from Lot B + 20 units from Lot C; Day 41: no usable lot; 40 units of Lot C expire unused after Day 40; 40 units short at Day 41. Total-only decoy calls it the winner.";
    expect(matchesOfferConsequence(consequence, split41, "infeasible")).toBe(true);
    expect(statedOfferStatus("Feasible backup: USD 360. Safest-everywhere reading makes it the winner.")).toBe("backup");
    expect(matchesOfferConsequence(consequence.replace("Infeasible", "Feasible backup"), split41, "infeasible")).toBe(false);
    expect(matchesOfferConsequence(consequence.replace("USD 330", "USD 300"), split41, "infeasible")).toBe(false);
    expect(
      matchesOfferConsequence(
        consequence.replace("40 units of Lot C expire unused after Day 40; ", ""),
        split41,
        "infeasible",
      ),
    ).toBe(false);
  });

  test("checks the active winner, the fixed baseline and that Undo keeps the Day 41 setting", () => {
    const grading = loadSpec();
    const day41 = grading.states.find((s) => s.key === "day-41")!;
    const snapshot = (finalDay: FinalDay, winner: string, price: number): PantryOutcomeSnapshot => ({
      activeFinalDay: finalDay,
      activeWinner: winner,
      activeFeasibleOffers: [winner],
      activeSummaryText: `${winner} wins at USD ${price}.`,
      baselineFinalDay: 40,
      baselineWinner: S,
      baselineText: "Baseline (final Day 40) Split pair at USD 330, 0 units short.",
      consequences: { [B]: "", [S]: "", [T]: "" } as Record<PantryOfferLabel, string>,
    });
    const at41 = snapshot(41, T, 360);
    const at40 = snapshot(40, S, 330);
    expect(winnerMatchesState(at41, day41)).toBe(true);
    expect(winnerMatchesState({ ...at41, activeFinalDay: 40 }, day41)).toBe(false);
    expect(baselineMatchesFixed(at41, grading.defaultState)).toBe(true);
    expect(baselineMatchesFixed({ ...at41, baselineWinner: T }, grading.defaultState)).toBe(false);
    expect(matchesPreservedUndoState(41, at41, at41, at40, 41, grading.defaultState)).toBe(true);
    expect(matchesPreservedUndoState(40, at41, at40, at40, 41, grading.defaultState)).toBe(false);
  });
});
