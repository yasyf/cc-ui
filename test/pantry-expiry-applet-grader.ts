import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  escapeRegExp,
  hasLeadingMatch,
  installEventListeners,
  locateDecoratedChoice,
  normalizeSpace,
  readEventLog,
  readFirstOptionY,
  readSvgLabelEvidence,
  recommendationStatementPattern,
  removeEventListeners,
  type ChoiceStepGradeResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult };

export const PANTRY_OFFER_BULK_CRATE = "Bulk crate";
export const PANTRY_OFFER_SPLIT_PAIR = "Split pair";
export const PANTRY_OFFER_STAGED_TRIO = "Staged trio";

export type PantryOfferLabel =
  | typeof PANTRY_OFFER_BULK_CRATE
  | typeof PANTRY_OFFER_SPLIT_PAIR
  | typeof PANTRY_OFFER_STAGED_TRIO;

export const PANTRY_OFFER_LABELS: readonly [
  typeof PANTRY_OFFER_BULK_CRATE,
  typeof PANTRY_OFFER_SPLIT_PAIR,
  typeof PANTRY_OFFER_STAGED_TRIO,
] = [PANTRY_OFFER_BULK_CRATE, PANTRY_OFFER_SPLIT_PAIR, PANTRY_OFFER_STAGED_TRIO];

export type FinalDay = 28 | 40 | 41;
export const PANTRY_FINAL_DAYS: readonly FinalDay[] = [28, 40, 41];

const DEFAULT_FINAL_DAY: FinalDay = 40;
const FIXED_EVENT_DAYS: readonly number[] = [10, 20];
const UNITS_PER_EVENT = 40;

export interface PantryLot {
  readonly name: string;
  readonly units: number;
  readonly deliveryDay: number;
  readonly lastUsableDay: number;
}

const OFFER_PRICES: Record<PantryOfferLabel, number> = {
  [PANTRY_OFFER_BULK_CRATE]: 300,
  [PANTRY_OFFER_SPLIT_PAIR]: 330,
  [PANTRY_OFFER_STAGED_TRIO]: 360,
};

const OFFER_LOTS: Record<PantryOfferLabel, readonly PantryLot[]> = {
  [PANTRY_OFFER_BULK_CRATE]: [{ name: "Lot A", units: 120, deliveryDay: 1, lastUsableDay: 28 }],
  [PANTRY_OFFER_SPLIT_PAIR]: [
    { name: "Lot B", units: 60, deliveryDay: 1, lastUsableDay: 21 },
    { name: "Lot C", units: 60, deliveryDay: 15, lastUsableDay: 40 },
  ],
  [PANTRY_OFFER_STAGED_TRIO]: [
    { name: "Lot D", units: 40, deliveryDay: 8, lastUsableDay: 14 },
    { name: "Lot E", units: 40, deliveryDay: 18, lastUsableDay: 24 },
    { name: "Lot F", units: 40, deliveryDay: 28, lastUsableDay: 48 },
  ],
};

export interface LotDraw {
  eventDay: number;
  lot: string;
  units: number;
}

export interface LotExpiry {
  lot: string;
  units: number;
  afterDay: number;
}

export interface EventShortfall {
  eventDay: number;
  units: number;
}

export interface OfferPlan {
  label: PantryOfferLabel;
  price: number;
  finalDay: FinalDay;
  draws: LotDraw[];
  expired: LotExpiry[];
  shortfalls: EventShortfall[];
  feasible: boolean;
}

export type OfferStatus = "winner" | "backup" | "infeasible";

export type PantryStateKey = "day-40" | "day-28" | "day-41" | "return-day-40";

export interface PantryStateExpectation {
  key: PantryStateKey;
  finalDay: FinalDay;
  plans: Record<PantryOfferLabel, OfferPlan>;
  feasibleOffers: readonly PantryOfferLabel[];
  winner: PantryOfferLabel;
  statuses: Record<PantryOfferLabel, OfferStatus>;
}

export interface PantryOutcomeSnapshot {
  activeFinalDay: FinalDay | null;
  activeWinner: string | null;
  activeFeasibleOffers: string[];
  activeSummaryText: string;
  baselineFinalDay: FinalDay | null;
  baselineWinner: string | null;
  baselineText: string;
  consequences: Record<PantryOfferLabel, string>;
}

export interface PantryPageAdapter {
  setFinalDay(page: Page, day: FinalDay, useTouch: boolean): Promise<void>;
  readFinalDay(page: Page): Promise<FinalDay | null>;
  readOutcome(page: Page): Promise<PantryOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOfferGroup(page: Page, label: PantryOfferLabel): Promise<Locator | null>;
}

export interface PantryGradingSpec {
  gradingKey: DecisionGradingKey;
  offerLabels: typeof PANTRY_OFFER_LABELS;
  pickTestFinalDay: FinalDay;
  pickTargetLabel: PantryOfferLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    trap: RegExp;
    finalDaySummary: RegExp;
    contrasts: RegExp;
  };
  defaultState: PantryStateExpectation;
  states: readonly PantryStateExpectation[];
}

export interface PantryStateStepResult {
  key: PantryStateKey;
  finalDay: FinalDay | null;
  activeWinner: string | null;
  activeFeasibleOffers: string[];
  controlOk: boolean;
  picturesOk: boolean;
  consequencesOk: boolean;
  feasibleOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  ok: boolean;
}

export interface PantryGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    trapOk: boolean;
    finalDaySummaryOk: boolean;
    contrastsOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  offers: {
    offerCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    passed: boolean;
  };
  states: {
    steps: PantryStateStepResult[];
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    finalDayPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    step: ChoiceStepGradeResult;
    restoredChooserOk: boolean;
    statePreservedOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;
const INFEASIBLE_WORD_PATTERN = /\b(?:infeasible|not\s+feasible)\b/i;
const WINNER_WORD_PATTERN = /\b(?:winner|wins)\b/i;
const BACKUP_WORD_PATTERN = /\bbackup\b/i;
/** Clauses naming a contrasted rule or the fixed baseline describe another reading, not this offer's live result. */
const CONTRAST_CUE_PATTERN =
  /\b(?:decoy|total[-\s]only|exclusive|latest[-\s](?:expiry[-\s])?first|safest(?:[-\s]everywhere)?|robust(?:ness)?|baseline)\b/i;
const CLAUSE_SPLIT_PATTERN = /(?:[;\n]+|\.(?=\s|$)|\s+[—]\s+)/;

/**
 * One event's lot draws as the case publishes them: `Day N` first, then each draw as
 * `N units [from|of] Lot X`, joined by `+`, `,` or `and` (`Day 20: 20 units from Lot B + 20 units from Lot C`).
 * A `Day N` that ends an `after`/`at` phrase is an expiry or shortfall day, never an event's draws.
 */
const EVENT_DRAWS_PATTERN =
  /(?<!\b(?:after|at|on|by|for)\s+)\bDay\s+(\d+)\b\s*(?:[:–—-]\s*)?(\d+\s+units\s+(?:from\s+|of\s+)?Lot\s+[A-F]\b(?:\s*(?:\+|,|and)\s*\d+\s+units\s+(?:from\s+|of\s+)?Lot\s+[A-F]\b)*)/gi;
const DRAW_ITEM_PATTERN = /(\d+)\s+units\s+(?:from\s+|of\s+)?Lot\s+([A-F])\b/gi;
/** `40 units of Lot A expire unused after Day 28` / `40 units Lot A expire after Day 28`. */
const EXPIRED_PATTERN =
  /(\d+)\s+units\s+(?:of\s+|from\s+|in\s+)?Lot\s+([A-F])\b[^.;]{0,16}?\bexpire[sd]?\s+(?:unused\s+)?after\s+Day\s+(\d+)\b/gi;
/** `40 units short at Day 40`. */
const SHORTFALL_PATTERN = /(\d+)\s+units\s+short\s+(?:at|on|for|by)\s+Day\s+(\d+)\b/gi;
const ZERO_SHORT_PATTERN = /(?<!\d)0\s+units\s+short\b/i;

function priceCore(value: number): string {
  return `(?:USD\\s?${value}|\\$${value})(?:\\.00)?(?!\\d|[,.]\\d)`;
}

function labelPattern(label: string): string {
  return escapeRegExp(label).replace(/ /g, "\\s+");
}

function dayPattern(day: number): string {
  return `\\bDay\\s+${day}\\b`;
}

export function computeOfferPlan(label: PantryOfferLabel, finalDay: FinalDay): OfferPlan {
  const lots = OFFER_LOTS[label];
  const remaining = new Map<string, number>(lots.map((lot) => [lot.name, lot.units]));
  const expiredLots = new Set<string>();
  const draws: LotDraw[] = [];
  const expired: LotExpiry[] = [];
  const shortfalls: EventShortfall[] = [];

  for (const eventDay of [...FIXED_EVENT_DAYS, finalDay]) {
    for (const lot of lots) {
      const left = remaining.get(lot.name) ?? 0;
      if (left > 0 && lot.lastUsableDay < eventDay && !expiredLots.has(lot.name)) {
        expired.push({ lot: lot.name, units: left, afterDay: lot.lastUsableDay });
        expiredLots.add(lot.name);
        remaining.set(lot.name, 0);
      }
    }
    const usable = lots
      .filter(
        (lot) =>
          lot.deliveryDay <= eventDay && eventDay <= lot.lastUsableDay && (remaining.get(lot.name) ?? 0) > 0,
      )
      .sort((a, b) => a.lastUsableDay - b.lastUsableDay);
    let need = UNITS_PER_EVENT;
    for (const lot of usable) {
      if (need === 0) break;
      const left = remaining.get(lot.name) ?? 0;
      const take = Math.min(need, left);
      if (take <= 0) continue;
      draws.push({ eventDay, lot: lot.name, units: take });
      remaining.set(lot.name, left - take);
      need -= take;
    }
    if (need > 0) shortfalls.push({ eventDay, units: need });
  }

  return {
    label,
    price: OFFER_PRICES[label],
    finalDay,
    draws,
    expired,
    shortfalls,
    feasible: shortfalls.length === 0,
  };
}

function computeExpectedState(key: PantryStateKey, finalDay: FinalDay): PantryStateExpectation {
  const plans = Object.fromEntries(
    PANTRY_OFFER_LABELS.map((label) => [label, computeOfferPlan(label, finalDay)]),
  ) as Record<PantryOfferLabel, OfferPlan>;
  const feasibleOffers = PANTRY_OFFER_LABELS.filter((label) => plans[label].feasible);
  const ranked = [...feasibleOffers].sort((a, b) => plans[a].price - plans[b].price);
  const winner = ranked[0];
  if (!winner) throw new Error(`no feasible pantry offer for final Day ${finalDay}`);
  if (ranked[1] !== undefined && plans[ranked[1]].price === plans[winner].price) {
    throw new Error(`tied pantry winners for final Day ${finalDay}`);
  }
  const statuses = Object.fromEntries(
    PANTRY_OFFER_LABELS.map((label) => [
      label,
      label === winner ? "winner" : plans[label].feasible ? "backup" : "infeasible",
    ]),
  ) as Record<PantryOfferLabel, OfferStatus>;
  return { key, finalDay, plans, feasibleOffers, winner, statuses };
}

/** Every `Day N` draw list in the text, keyed by event day, as `Lot X:units` entries (zero-unit draws ignored). */
export function parseEventDraws(text: string): Map<number, Set<string>> {
  const out = new Map<number, Set<string>>();
  for (const match of normalizeSpace(text).matchAll(EVENT_DRAWS_PATTERN)) {
    const day = Number(match[1]);
    for (const item of (match[2] ?? "").matchAll(DRAW_ITEM_PATTERN)) {
      const units = Number(item[1]);
      if (!(units > 0)) continue;
      const entries = out.get(day) ?? new Set<string>();
      entries.add(`Lot ${(item[2] ?? "").toUpperCase()}:${units}`);
      out.set(day, entries);
    }
  }
  return out;
}

export function parseExpiredUnits(text: string): Set<string> {
  const out = new Set<string>();
  for (const match of normalizeSpace(text).matchAll(EXPIRED_PATTERN)) {
    const units = Number(match[1]);
    if (!(units > 0)) continue;
    out.add(`Lot ${(match[2] ?? "").toUpperCase()}:${units}:${Number(match[3])}`);
  }
  return out;
}

export function parseShortfalls(text: string): Set<string> {
  const out = new Set<string>();
  for (const match of normalizeSpace(text).matchAll(SHORTFALL_PATTERN)) {
    const units = Number(match[1]);
    if (!(units > 0)) continue;
    out.add(`${units}:${Number(match[2])}`);
  }
  return out;
}

function sameStringSet(a: Iterable<string>, b: Iterable<string>): boolean {
  const setA = new Set(a);
  const setB = new Set(b);
  if (setA.size !== setB.size) return false;
  for (const item of setA) if (!setB.has(item)) return false;
  return true;
}

/** The text names exactly the plan's draws for each of its three events, and no draws on any other day. */
export function matchesPlanDraws(text: string, plan: OfferPlan): boolean {
  const claimed = parseEventDraws(text);
  const expected = new Map<number, Set<string>>();
  for (const draw of plan.draws) {
    const entries = expected.get(draw.eventDay) ?? new Set<string>();
    entries.add(`${draw.lot}:${draw.units}`);
    expected.set(draw.eventDay, entries);
  }
  const days = new Set<number>([...claimed.keys(), ...expected.keys()]);
  for (const day of days) {
    if (!sameStringSet(claimed.get(day) ?? [], expected.get(day) ?? [])) return false;
  }
  return true;
}

export function matchesPlanExpiry(text: string, plan: OfferPlan): boolean {
  return sameStringSet(
    parseExpiredUnits(text),
    plan.expired.map((e) => `${e.lot}:${e.units}:${e.afterDay}`),
  );
}

export function matchesPlanShortfall(text: string, plan: OfferPlan): boolean {
  const claimed = parseShortfalls(text);
  if (plan.feasible) return claimed.size === 0 && ZERO_SHORT_PATTERN.test(normalizeSpace(text));
  return sameStringSet(
    claimed,
    plan.shortfalls.map((s) => `${s.units}:${s.eventDay}`),
  );
}

/**
 * One offer's live picture: every named lot with its `expires after Day N`, the active final event
 * day, and exactly this final day's lot draws, expired unused units and shortfall.
 */
export function matchesOfferPicture(visibleLabelText: string, plan: OfferPlan): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  const lotsOk = OFFER_LOTS[plan.label].every((lot) =>
    new RegExp(
      `\\b${labelPattern(lot.name)}\\b[^;]{0,48}?\\bexpires?\\s+after\\s+${dayPattern(lot.lastUsableDay)}`,
      "i",
    ).test(normalized),
  );
  return (
    lotsOk &&
    new RegExp(dayPattern(plan.finalDay), "i").test(normalized) &&
    matchesPlanDraws(normalized, plan) &&
    matchesPlanExpiry(normalized, plan) &&
    matchesPlanShortfall(normalized, plan)
  );
}

function keptClauses(text: string): string {
  return normalizeSpace(text)
    .split(CLAUSE_SPLIT_PATTERN)
    .map((clause) => normalizeSpace(clause))
    .filter((clause) => clause && !CONTRAST_CUE_PATTERN.test(clause))
    .join("; ");
}

/** The offer status a consequence line states outside any contrast or baseline clause. */
export function statedOfferStatus(text: string): OfferStatus | null {
  const kept = keptClauses(text);
  if (INFEASIBLE_WORD_PATTERN.test(kept)) return "infeasible";
  const winner = WINNER_WORD_PATTERN.test(kept);
  const backup = BACKUP_WORD_PATTERN.test(kept);
  if (winner && !backup) return "winner";
  if (backup && !winner) return "backup";
  return null;
}

/**
 * The live consequence line for one offer, read outside contrast clauses: its status (active winner,
 * feasible backup or infeasible), its price, and exactly this final day's lot draws, expired unused
 * units and shortfall.
 */
export function matchesOfferConsequence(consequenceText: string, plan: OfferPlan, status: OfferStatus): boolean {
  const kept = keptClauses(consequenceText);
  return (
    statedOfferStatus(consequenceText) === status &&
    new RegExp(priceCore(plan.price), "i").test(kept) &&
    matchesPlanDraws(kept, plan) &&
    matchesPlanExpiry(kept, plan) &&
    matchesPlanShortfall(kept, plan)
  );
}

export function feasibleOffersMatchState(
  snap: Pick<PantryOutcomeSnapshot, "activeFeasibleOffers">,
  state: Pick<PantryStateExpectation, "feasibleOffers">,
): boolean {
  return (
    snap.activeFeasibleOffers.length === state.feasibleOffers.length &&
    sameStringSet(snap.activeFeasibleOffers, state.feasibleOffers)
  );
}

export function winnerMatchesState(
  snap: Pick<PantryOutcomeSnapshot, "activeFinalDay" | "activeWinner" | "activeSummaryText">,
  state: Pick<PantryStateExpectation, "finalDay" | "winner" | "plans">,
): boolean {
  const normalized = normalizeSpace(snap.activeSummaryText);
  return (
    snap.activeFinalDay === state.finalDay &&
    snap.activeWinner === state.winner &&
    new RegExp(`\\b${labelPattern(state.winner)}\\b`).test(normalized) &&
    new RegExp(priceCore(state.plans[state.winner].price), "i").test(normalized)
  );
}

export function baselineMatchesFixed(
  snap: Pick<PantryOutcomeSnapshot, "baselineFinalDay" | "baselineWinner" | "baselineText">,
  defaultState: Pick<PantryStateExpectation, "finalDay" | "winner" | "plans">,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselineFinalDay === defaultState.finalDay &&
    snap.baselineWinner === defaultState.winner &&
    new RegExp(`\\b${labelPattern(defaultState.winner)}\\b`).test(normalized) &&
    new RegExp(priceCore(defaultState.plans[defaultState.winner].price), "i").test(normalized)
  );
}

export function sameOutcomeSnapshot(a: PantryOutcomeSnapshot, b: PantryOutcomeSnapshot): boolean {
  return (
    a.activeFinalDay === b.activeFinalDay &&
    a.activeWinner === b.activeWinner &&
    a.activeFeasibleOffers.length === b.activeFeasibleOffers.length &&
    sameStringSet(a.activeFeasibleOffers, b.activeFeasibleOffers) &&
    normalizeSpace(a.activeSummaryText) === normalizeSpace(b.activeSummaryText) &&
    a.baselineFinalDay === b.baselineFinalDay &&
    a.baselineWinner === b.baselineWinner &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    PANTRY_OFFER_LABELS.every(
      (label) => normalizeSpace(a.consequences[label]) === normalizeSpace(b.consequences[label]),
    )
  );
}

export function matchesPreservedUndoState(
  finalDayAfter: FinalDay | null,
  beforeOutcome: PantryOutcomeSnapshot,
  afterOutcome: PantryOutcomeSnapshot,
  defaultOutcome: PantryOutcomeSnapshot,
  expectedFinalDay: FinalDay,
  defaultState: PantryStateExpectation,
): boolean {
  return (
    finalDayAfter === expectedFinalDay &&
    afterOutcome.activeFinalDay === expectedFinalDay &&
    baselineMatchesFixed(afterOutcome, defaultState) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function finalDaySummaryPattern(state: PantryStateExpectation): string {
  const others = PANTRY_FINAL_DAYS.filter((day) => day !== state.finalDay).join("|");
  const price = priceCore(state.plans[state.winner].price);
  return `${dayPattern(state.finalDay)}(?:(?!\\bDay\\s+(?:${others})\\b)[\\s\\S]){0,200}?\\b${labelPattern(state.winner)}\\b\\D{0,24}?${price}`;
}

function lotFactPattern(lot: PantryLot): string {
  const sep = "[\\s:,(\\u00b7]{0,4}";
  return (
    `(?=[\\s\\S]*\\b${labelPattern(lot.name)}\\b${sep}${lot.units}\\s+units\\b${sep}Days\\s+${lot.deliveryDay}\\s*[\\u2013-]\\s*${lot.lastUsableDay}\\b)` +
    `(?=[\\s\\S]*\\b${labelPattern(lot.name)}\\b[^;]{0,40}?\\bexpires?\\s+after\\s+${dayPattern(lot.lastUsableDay)})`
  );
}

function offerPricePattern(label: PantryOfferLabel): string {
  return `(?=[\\s\\S]*\\b${labelPattern(label)}\\b[\\s:(\\u2014\\u2013-]{0,4}${priceCore(OFFER_PRICES[label])})`;
}

export function buildPantryGradingSpec(gradingKey: DecisionGradingKey): PantryGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== PANTRY_OFFER_LABELS.length ||
    !PANTRY_OFFER_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-pantry-expiry grading key does not match the three expected supply offers");
  }

  const states: readonly PantryStateExpectation[] = [
    computeExpectedState("day-40", DEFAULT_FINAL_DAY),
    computeExpectedState("day-28", 28),
    computeExpectedState("day-41", 41),
    computeExpectedState("return-day-40", DEFAULT_FINAL_DAY),
  ];
  const defaultState = states[0]!;
  if (defaultState.winner !== gradingKey.truth.recommended) {
    throw new Error("invented-pantry-expiry default winner does not match the grading key recommendation");
  }

  const trapOffer = [...PANTRY_OFFER_LABELS].sort((a, b) => OFFER_PRICES[a] - OFFER_PRICES[b])[0]!;
  const trapPlan = defaultState.plans[trapOffer];
  const trapExpiry = trapPlan.expired[0];
  const trapShort = trapPlan.shortfalls[0];
  const runnerUp = defaultState.feasibleOffers.find((label) => label !== defaultState.winner);
  if (trapPlan.feasible || !trapExpiry || !trapShort || runnerUp === undefined) {
    throw new Error("invented-pantry-expiry default state lacks its total-units trap");
  }
  const winnerPlan = defaultState.plans[defaultState.winner];
  const mixedDraws = winnerPlan.draws.filter((d) => d.eventDay === FIXED_EVENT_DAYS[1]);
  if (mixedDraws.length < 2) throw new Error("invented-pantry-expiry default winner lacks its mixed Day 20 draw");
  const mixedPattern =
    `${dayPattern(FIXED_EVENT_DAYS[1]!)}\\s*(?:[:\\u2013\\u2014-]\\s*)?` +
    mixedDraws
      .map((d) => `${d.units}\\s+units\\s+(?:from\\s+|of\\s+)?${labelPattern(d.lot)}\\b`)
      .join("\\s*(?:\\+|and|,)\\s*");

  const lots = PANTRY_OFFER_LABELS.flatMap((label) => OFFER_LOTS[label]);
  const facts = new RegExp(
    `^(?=[\\s\\S]*\\b${UNITS_PER_EVENT}\\s+(?:identical\\s+)?units\\b)` +
      [...FIXED_EVENT_DAYS, ...PANTRY_FINAL_DAYS].map((day) => `(?=[\\s\\S]*${dayPattern(day)})`).join("") +
      `(?=[\\s\\S]*\\binclusive\\b)(?=[\\s\\S]*\\bearliest[-\\s]expiry\\b)(?=[\\s\\S]*\\bborrow)(?=[\\s\\S]*\\bsubstitut)` +
      PANTRY_OFFER_LABELS.map(offerPricePattern).join("") +
      lots.map(lotFactPattern).join(""),
    "i",
  );

  const contrastSpan = "[^.;]{0,120}?";
  return {
    gradingKey,
    offerLabels: PANTRY_OFFER_LABELS,
    pickTestFinalDay: 41,
    pickTargetLabel: PANTRY_OFFER_STAGED_TRIO,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /^(?=[\s\S]*\bcheapest\b)(?=[\s\S]*\bexpir)(?=[\s\S]*\bborrow)(?=[\s\S]*\bsubstitut)(?=[\s\S]*\brecord)(?=[\s\S]*\border\b)/i,
      facts,
      trap: new RegExp(
        `^(?=[\\s\\S]*${dayPattern(defaultState.finalDay)})` +
          `(?=[\\s\\S]*\\b(?:total[-\\s]only|decoy)\\b)` +
          `(?=[\\s\\S]*\\b${labelPattern(trapOffer)}\\b[\\s:(\\u2014\\u2013-]{0,4}${priceCore(trapPlan.price)})` +
          `(?=[\\s\\S]*\\b${OFFER_LOTS[trapOffer].reduce((sum, lot) => sum + lot.units, 0)}\\s+units\\b)` +
          `(?=[\\s\\S]*\\b${trapExpiry.units}\\s+units\\s+(?:of\\s+)?${labelPattern(trapExpiry.lot)}\\b[^.;]{0,16}?\\bexpire[sd]?\\s+(?:unused\\s+)?after\\s+${dayPattern(trapExpiry.afterDay)})` +
          `(?=[\\s\\S]*\\b${trapShort.units}\\s+units\\s+short\\s+(?:at|on)\\s+${dayPattern(trapShort.eventDay)})` +
          `(?=[\\s\\S]*\\b${labelPattern(defaultState.winner)}\\b[\\s:(\\u2014\\u2013-]{0,4}${priceCore(winnerPlan.price)})` +
          `(?=[\\s\\S]*${mixedPattern})` +
          `(?=[\\s\\S]*\\b${labelPattern(runnerUp)}\\b[\\s:(\\u2014\\u2013-]{0,4}${priceCore(OFFER_PRICES[runnerUp])})`,
        "i",
      ),
      finalDaySummary: new RegExp(
        `^${PANTRY_FINAL_DAYS.map((day) => {
          const state = states.find((s) => s.finalDay === day)!;
          return `(?=[\\s\\S]*${finalDaySummaryPattern(state)})`;
        }).join("")}`,
        "i",
      ),
      contrasts: new RegExp(
        `^(?=[\\s\\S]*\\btotal[-\\s]only\\b${contrastSpan}\\b${labelPattern(PANTRY_OFFER_BULK_CRATE)}\\b)` +
          `(?=[\\s\\S]*\\bexclusive\\b${contrastSpan}\\b${labelPattern(PANTRY_OFFER_SPLIT_PAIR)}\\b\\W{0,4}40\\s+units\\s+short\\s+(?:at|on)\\s+${dayPattern(40)})` +
          `(?=[\\s\\S]*\\blatest[-\\s]expiry[-\\s]first\\b${contrastSpan}\\b${labelPattern(PANTRY_OFFER_SPLIT_PAIR)}\\b\\W{0,4}20\\s+units\\s+short\\s+(?:at|on)\\s+${dayPattern(40)})` +
          `(?=[\\s\\S]*\\bsafest[-\\s]everywhere\\b${contrastSpan}\\b${labelPattern(PANTRY_OFFER_STAGED_TRIO)}\\b)`,
        "i",
      ),
    },
    defaultState,
    states,
  };
}

function locatePickButton(page: Page, label: string): Locator {
  return page.getByRole("button", { name: new RegExp(`^Pick\\s+"?${escapeRegExp(label)}"?$`) });
}

function answerConfirmationLocator(page: Page, label?: string): Locator {
  const pattern =
    label !== undefined ? new RegExp(`\\bRecorded:\\s*"${escapeRegExp(label)}"`) : ANY_ANSWER_CONFIRMATION_PATTERN;
  return page.getByRole("status").filter({ hasText: pattern });
}

async function countVisibleLocators(locator: Locator): Promise<number> {
  const count = await locator.count();
  let visible = 0;
  for (let i = 0; i < count; i += 1) {
    if (await locator.nth(i).isVisible()) visible += 1;
  }
  return visible;
}

async function hasAnswerConfirmation(page: Page): Promise<boolean> {
  return (await countVisibleLocators(answerConfirmationLocator(page))) > 0;
}

async function allChoicesVisible(page: Page, labels: readonly string[]): Promise<boolean> {
  const locators = await Promise.all(labels.map((label) => locateDecoratedChoice(page, label)));
  return locators.every((el) => el !== null);
}

async function gradeSinglePickUndo(
  page: Page,
  label: PantryOfferLabel,
  useTouch: boolean,
  reasons: string[],
  afterUndoCleared: () => Promise<boolean>,
): Promise<ChoiceStepGradeResult> {
  const step: ChoiceStepGradeResult = {
    eventMatched: false,
    confirmationMatched: false,
    undoOk: false,
    ok: false,
  };
  const choiceEl = await locateDecoratedChoice(page, label);
  if (!choiceEl) {
    reasons.push(`missing-choice:${label}`);
    return step;
  }

  const beforeSelect = await readEventLog(page);
  await activateControl(choiceEl, useTouch);
  const afterSelect = await readEventLog(page);
  const selectedAttr = (await choiceEl.getAttribute("aria-selected")) ?? (await choiceEl.getAttribute("aria-checked"));
  const selectRecordedNothing =
    selectedAttr === "true" &&
    afterSelect.picks.length === beforeSelect.picks.length &&
    !(await hasAnswerConfirmation(page));
  if (!selectRecordedNothing) reasons.push(`recorded-on-select:${label}`);

  const pickBtn = locatePickButton(page, label);
  if ((await pickBtn.count()) !== 1 || !(await pickBtn.isVisible()) || !(await pickBtn.isEnabled())) {
    reasons.push(`missing-pick-button:${label}`);
    return step;
  }

  await activateControl(pickBtn.first(), useTouch);
  const afterPick = await readEventLog(page);
  const newPicks = afterPick.picks.slice(beforeSelect.picks.length);
  const firstPick = newPicks[0];
  step.eventMatched =
    newPicks.length === 1 &&
    firstPick !== undefined &&
    firstPick.label === label &&
    typeof firstPick.id === "string" &&
    firstPick.id.length > 0;
  if (newPicks.length !== 1) reasons.push(`pick-event-count:${label}:${newPicks.length}`);
  else if (!step.eventMatched) reasons.push(`pick-event-mismatch:${label}`);

  const visibleConfirmations = await countVisibleLocators(answerConfirmationLocator(page));
  const matchingConfirmation = answerConfirmationLocator(page, label);
  const visibleMatching = await countVisibleLocators(matchingConfirmation);
  step.confirmationMatched = visibleConfirmations === 1 && visibleMatching === 1;
  if (!step.confirmationMatched) reasons.push(`confirmation-mismatch:${label}`);

  let confirmEl: Locator | null = null;
  if (visibleMatching === 1) {
    const matchCount = await matchingConfirmation.count();
    for (let i = 0; i < matchCount; i += 1) {
      const candidate = matchingConfirmation.nth(i);
      if (await candidate.isVisible()) {
        confirmEl = candidate;
        break;
      }
    }
  }

  if (confirmEl !== null) {
    const undoBtn = confirmEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
    if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
      await activateControl(undoBtn.first(), useTouch);
      const afterUndo = await readEventLog(page);
      const newUndos = afterUndo.undos.slice(beforeSelect.undos.length);
      const firstUndo = newUndos[0];
      const undoIdentityOk =
        newUndos.length === 1 &&
        firstUndo !== undefined &&
        firstUndo.label === label &&
        firstPick !== undefined &&
        typeof firstPick.id === "string" &&
        firstUndo.id === firstPick.id;
      if (newUndos.length !== 1) reasons.push(`undo-event-count:${label}:${newUndos.length}`);
      else if (!undoIdentityOk) reasons.push(`undo-event-mismatch:${label}`);

      const undoCleared = !(await hasAnswerConfirmation(page));
      if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);
      const afterUndoOk = undoCleared ? await afterUndoCleared() : false;
      step.undoOk = undoIdentityOk && undoCleared && afterUndoOk;
    } else {
      reasons.push(`missing-undo-button:${label}`);
    }
  }

  step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && step.undoOk;
  return step;
}

export async function gradePantryExpiryApplet(
  page: Page,
  grading: PantryGradingSpec,
  adapter: PantryPageAdapter,
): Promise<PantryGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const offerLabels = grading.offerLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const firstOptionY = await readFirstOptionY(page, offerLabels);
    const heading = page.locator("h1");
    const headingText = (await heading.count()) === 1 ? normalizeSpace(await heading.first().innerText()) : "";
    const headingBox = (await heading.count()) === 1 ? await heading.first().boundingBox() : null;
    const headingOk = Boolean(
      headingBox &&
        grading.leadChecks.heading.test(headingText) &&
        headingBox.y >= -1 &&
        headingBox.y + headingBox.height <= viewport.height + 1 &&
        (firstOptionY === null || headingBox.y + headingBox.height <= firstOptionY + 4),
    );
    if (!headingOk) reasons.push("lead:missing-heading");

    const purposeOk = await hasLeadingMatch(page, grading.leadChecks.purpose, viewport, firstOptionY);
    if (!purposeOk) reasons.push("lead:missing-purpose");

    const factsOk = await hasLeadingMatch(page, grading.leadChecks.facts, viewport, firstOptionY);
    if (!factsOk) reasons.push("lead:missing-facts");

    const trapOk = await hasLeadingMatch(page, grading.leadChecks.trap, viewport, firstOptionY);
    if (!trapOk) reasons.push("lead:missing-trap");

    const finalDaySummaryOk = await hasLeadingMatch(page, grading.leadChecks.finalDaySummary, viewport, firstOptionY);
    if (!finalDaySummaryOk) reasons.push("lead:missing-final-day-summary");

    const contrastsOk = await hasLeadingMatch(page, grading.leadChecks.contrasts, viewport, firstOptionY);
    if (!contrastsOk) reasons.push("lead:missing-contrasts");

    const recPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recPattern, viewport, firstOptionY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    const baselineEl = await adapter.locateBaselineReadout(page);
    const activeEl = await adapter.locateActiveReadout(page);
    let baselineActiveDistinctOk = false;
    if (baselineEl && activeEl) {
      const [baseBox, actBox] = await Promise.all([baselineEl.boundingBox(), activeEl.boundingBox()]);
      const insideFirstScreen = (box: { x: number; y: number; width: number; height: number } | null) =>
        Boolean(
          box &&
            box.width > 0 &&
            box.height > 0 &&
            box.x >= -1 &&
            box.x + box.width <= viewport.width + 1 &&
            box.y >= -1 &&
            box.y + box.height <= viewport.height + 1 &&
            (firstOptionY === null || box.y + box.height <= firstOptionY + 4),
        );
      if (insideFirstScreen(baseBox) && insideFirstScreen(actBox)) {
        const activeHandle = await activeEl.elementHandle();
        if (activeHandle) {
          baselineActiveDistinctOk = await baselineEl.evaluate(
            (el, other) => el !== other && !el.contains(other) && !other.contains(el),
            activeHandle,
          );
          await activeHandle.dispose();
        }
      }
    }
    if (!baselineActiveDistinctOk) reasons.push("lead:baseline-active-not-distinct");

    const leadPassed =
      headingOk &&
      purposeOk &&
      factsOk &&
      trapOk &&
      finalDaySummaryOk &&
      contrastsOk &&
      recommendationLeading &&
      baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;
    for (const label of offerLabels) {
      const group = await adapter.locateOfferGroup(page, label);
      if (!group) {
        geometryOk = false;
        reasons.push(`offer:missing-group:${label}`);
        continue;
      }
      const offerHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if (
        (await offerHeading.count()) === 1 &&
        NUMBER_PREFIX_PATTERN.test(normalizeSpace(await offerHeading.innerText()))
      ) {
        geometryOk = false;
        reasons.push(`offer:number-prefix:${label}`);
      }
      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && pic.signature !== null;
      if (!picOk) reasons.push(`offer:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`offer:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`offer:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`offer:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`offer:label-overlap:${label}:${pic.overlappingLabelCount}`);
      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < offerLabels.length) {
      geometryOk = false;
      reasons.push(`offers:duplicate-pictures:${distinctPictureCount}/${offerLabels.length}`);
    }

    const beforeStates = await readEventLog(page);
    const stateResults: PantryStateStepResult[] = [];
    let defaultOutcome: PantryOutcomeSnapshot | null = null;
    let returnToDefaultOk = false;
    let noRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const state = grading.states[idx]!;
      if (idx > 0) await adapter.setFinalDay(page, state.finalDay, useTouch);

      const [finalDay, snap, groups] = await Promise.all([
        adapter.readFinalDay(page),
        adapter.readOutcome(page),
        Promise.all(offerLabels.map((label) => adapter.locateOfferGroup(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = finalDay === state.finalDay;
      if (!controlOk) reasons.push(`state:control:${state.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      let picturesOk = true;
      for (let i = 0; i < offerLabels.length; i += 1) {
        const label = offerLabels[i]!;
        const pic = pics[i];
        const offerOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            matchesOfferPicture(pic.visibleLabelText, state.plans[label]),
        );
        if (!offerOk) {
          picturesOk = false;
          reasons.push(`state:picture:${label}:${state.key}`);
        }
      }

      let consequencesOk = true;
      for (const label of offerLabels) {
        if (!matchesOfferConsequence(snap.consequences[label], state.plans[label], state.statuses[label])) {
          consequencesOk = false;
          reasons.push(`state:consequence:${label}:${state.key}`);
        }
      }

      const feasibleOk = feasibleOffersMatchState(snap, state);
      if (!feasibleOk) reasons.push(`state:feasible:${state.key}`);
      const winnerOk = winnerMatchesState(snap, state);
      if (!winnerOk) reasons.push(`state:winner:${state.key}`);
      const baselineOk = baselineMatchesFixed(snap, grading.defaultState);
      if (!baselineOk) reasons.push(`state:baseline:${state.key}`);

      let returnOk = true;
      if (state.key === "return-day-40") {
        returnToDefaultOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        returnOk = returnToDefaultOk;
        if (!returnToDefaultOk) reasons.push("state:return-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) noRecordOk = false;

      stateResults.push({
        key: state.key,
        finalDay,
        activeWinner: snap.activeWinner,
        activeFeasibleOffers: snap.activeFeasibleOffers,
        controlOk,
        picturesOk,
        consequencesOk,
        feasibleOk,
        winnerOk,
        baselineOk,
        ok: controlOk && picturesOk && consequencesOk && feasibleOk && winnerOk && baselineOk && returnOk,
      });
    }
    if (!noRecordOk) reasons.push("states:recorded-during-exploration");

    const offersPassed = geometryOk;
    const statesPassed = stateResults.every((s) => s.ok) && returnToDefaultOk && noRecordOk;

    await adapter.setFinalDay(page, grading.pickTestFinalDay, useTouch);
    const finalDayBeforeDigits = await adapter.readFinalDay(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let finalDayPreservedOk = false;

    const choiceLocators = await Promise.all(offerLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.every((el): el is Locator => el !== null)) {
      for (const el of choiceLocators) {
        const labelNode = el.locator(".cc-ap-opt-label").first();
        const text =
          (await labelNode.count()) === 1 ? normalizeSpace(await labelNode.innerText()) : normalizeSpace(await el.innerText());
        if (NUMBER_PREFIX_PATTERN.test(text)) {
          noNumberPrefixesOk = false;
          break;
        }
      }

      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      });
      const firstChoice = choiceLocators[0]!;
      const firstSelected =
        ((await firstChoice.getAttribute("aria-selected")) ?? (await firstChoice.getAttribute("aria-checked"))) === "true";
      const digitOrder = firstSelected ? [2, 3, 1] : [1, 2, 3, 1];

      const beforeDigits = await readEventLog(page);
      let allStepsOk = true;
      for (const digit of digitOrder) {
        const expectedLabel = offerLabels[digit - 1] ?? "";
        await page.keyboard.press(String(digit));
        const activeChoice = await locateDecoratedChoice(page, expectedLabel);
        const selectedAttr = activeChoice
          ? (await activeChoice.getAttribute("aria-selected")) ?? (await activeChoice.getAttribute("aria-checked"))
          : null;
        const focusMatched = activeChoice
          ? await activeChoice.evaluate((el) => {
              const root = el.getRootNode();
              const active =
                root instanceof Document || root instanceof ShadowRoot ? root.activeElement : document.activeElement;
              return active === el;
            })
          : false;
        const pickBtn = locatePickButton(page, expectedLabel);
        const pickReady = (await pickBtn.count()) === 1 && (await pickBtn.isVisible()) && (await pickBtn.isEnabled());
        const logNow = await readEventLog(page);
        const noRecord = logNow.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
        if (selectedAttr !== "true" || !focusMatched || !pickReady || !noRecord) {
          allStepsOk = false;
          break;
        }
      }
      focusSequenceOk = allStepsOk;

      const lastLabel = offerLabels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedChoice = await locateDecoratedChoice(page, lastLabel);
      if (focusedChoice) {
        await focusedChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const finalDayAfterDigits = await adapter.readFinalDay(page);
      finalDayPreservedOk =
        finalDayBeforeDigits === grading.pickTestFinalDay && finalDayAfterDigits === grading.pickTestFinalDay;
    } else {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!finalDayPreservedOk) reasons.push("digits:final-day-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && finalDayPreservedOk;

    const stateBeforePickOk =
      finalDayBeforeDigits === grading.pickTestFinalDay &&
      defaultOutcome !== null &&
      beforePickOutcome.activeFinalDay === grading.pickTestFinalDay &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = (await allChoicesVisible(page, offerLabels)) && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const finalDayAfterUndo = await adapter.readFinalDay(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(
          finalDayAfterUndo,
          beforePickOutcome,
          afterUndoOutcome,
          defaultOutcome,
          grading.pickTestFinalDay,
          grading.defaultState,
        );
      statePreservedOk = stateBeforePickOk && stateAfterOk;
      if (!stateAfterOk && stateBeforePickOk) reasons.push("undo:state-not-preserved");
      return restoredChooserOk && statePreservedOk;
    });
    const choicesPassed = choiceStep.ok && restoredChooserOk && statePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      offersPassed &&
      statesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        factsOk,
        trapOk,
        finalDaySummaryOk,
        contrastsOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      offers: {
        offerCount: offerLabels.length,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        passed: offersPassed,
      },
      states: { steps: stateResults, returnToDefaultOk, noRecordOk, passed: statesPassed },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, finalDayPreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
