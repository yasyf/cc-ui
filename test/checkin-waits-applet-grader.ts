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

export type Percentile = 50 | 90 | 95;

export const CHECKIN_OPT_DESK = "Front desk";
export const CHECKIN_OPT_KIOSK = "Kiosk";
export const CHECKIN_OPT_PHONE = "Phone-ahead";

export type CheckinOptionLabel = typeof CHECKIN_OPT_DESK | typeof CHECKIN_OPT_KIOSK | typeof CHECKIN_OPT_PHONE;

export const CHECKIN_OPTION_LABELS: readonly [
  typeof CHECKIN_OPT_DESK,
  typeof CHECKIN_OPT_KIOSK,
  typeof CHECKIN_OPT_PHONE,
] = [CHECKIN_OPT_DESK, CHECKIN_OPT_KIOSK, CHECKIN_OPT_PHONE];

export const CHECKIN_PERCENTILES: readonly Percentile[] = [50, 90, 95];
export const CHECKIN_DEFAULT_PERCENTILE: Percentile = 90;
export const CHECKIN_VISIT_COUNT = 20;

/** Each plan's own observed weekday and weekend waits in minutes, as published. */
export const CHECKIN_VISITS: Record<CheckinOptionLabel, { weekday: readonly number[]; weekend: readonly number[] }> = {
  [CHECKIN_OPT_DESK]: {
    weekday: [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 5, 6, 8, 10],
    weekend: [5, 12, 15, 20, 30, 45],
  },
  [CHECKIN_OPT_KIOSK]: {
    weekday: [4, 5, 6, 6, 7, 8, 9, 10, 12, 25],
    weekend: [3, 4, 5, 5, 6, 6, 7, 8, 11, 40],
  },
  [CHECKIN_OPT_PHONE]: {
    weekday: [6, 9, 12, 16],
    weekend: [7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15],
  },
};

export type CheckinStateKey = "P-90" | "P-50" | "P-95" | "return-P-90";

export interface CheckinOptionOutcomeSnapshot {
  rank: number | null;
  waitMinutes: number | null;
  gapMinutes: number | null;
  /** Rendered heights of the picture's visit bars, ordered left to right. */
  barHeights: number[] | null;
  /** One-based bar position the picture's rank marker sits under. */
  markedPosition: number | null;
  consequenceText: string;
}

export interface CheckinOutcomeSnapshot {
  activePercentile: Percentile | null;
  baselinePercentile: Percentile | null;
  baselineWinners: string[];
  baselineWaitMinutes: number | null;
  baselineLeadMinutes: number | null;
  baselineText: string;
  activeWinners: string[];
  activeWaitMinutes: number | null;
  activeLeadMinutes: number | null;
  activeText: string;
  options: Record<CheckinOptionLabel, CheckinOptionOutcomeSnapshot>;
}

export interface CheckinPageAdapter {
  setPercentile(page: Page, percentile: Percentile, useTouch: boolean): Promise<void>;
  readPercentile(page: Page): Promise<Percentile | null>;
  readOutcome(page: Page): Promise<CheckinOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: CheckinOptionLabel): Promise<Locator | null>;
}

export interface CheckinOptionStateExpectation {
  label: CheckinOptionLabel;
  sortedVisits: readonly number[];
  rank: number;
  waitMinutes: number;
  gapMinutes: number;
}

export interface CheckinStateExpectation {
  key: CheckinStateKey;
  percentile: Percentile;
  rank: number;
  winner: CheckinOptionLabel;
  winnerWaitMinutes: number;
  runnerUp: CheckinOptionLabel;
  runnerUpLeadMinutes: number;
  options: Record<CheckinOptionLabel, CheckinOptionStateExpectation>;
}

export interface CheckinGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: typeof CHECKIN_OPTION_LABELS;
  defaultPercentile: Percentile;
  pickTestPercentile: Percentile;
  pickTargetLabel: CheckinOptionLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    defaultLead: RegExp;
    flips: RegExp;
    mistakes: RegExp;
  };
  states: readonly CheckinStateExpectation[];
}

export interface CheckinStateStepResult {
  key: CheckinStateKey;
  percentile: Percentile | null;
  activeWinners: string[];
  activeWaitMinutes: number | null;
  activeLeadMinutes: number | null;
  waitMinutes: Record<CheckinOptionLabel, number | null>;
  markedPositions: Record<CheckinOptionLabel, number | null>;
  controlOk: boolean;
  waitsOk: boolean;
  winnerOk: boolean;
  gapOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  highlightOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface CheckinGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    recommendationLeading: boolean;
    defaultLeadOk: boolean;
    flipsOk: boolean;
    mistakesOk: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    updatedAcrossSettingsOk: boolean;
    passed: boolean;
  };
  states: {
    steps: CheckinStateStepResult[];
    allSettingsOk: boolean;
    deskWinsAt50Ok: boolean;
    kioskWinsAt90Ok: boolean;
    phoneWinsAt95Ok: boolean;
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    percentilePreservedOk: boolean;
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
const WINNING_CLAIM_PATTERN = /\b(?:active\s+winner|wins|sole\s+winner|shortest)\b/i;
const LOSING_CLAIM_PATTERN = /\b(?:longer|slower|behind|2nd|3rd|second|third)\b/i;
const BAR_RATIO_TOLERANCE = 0.02;

const round2 = (value: number) => Math.round(value * 100) / 100;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function sameNumbers(a: readonly number[] | null, b: readonly number[] | null): boolean {
  if (a === null || b === null) return a === b;
  return a.length === b.length && a.every((value, idx) => value === b[idx]);
}

const numberSource = (value: number) => escapeRegExp(String(value));

/** A minute amount: `4 min` never matches `14 min`, `4.5 min` or `0.4 min`. */
export function minutesPattern(minutes: number): RegExp {
  return new RegExp(`(?<![\\d.,])${numberSource(minutes)}\\s*min\\b`, "i");
}

/** A plan label bound to its minutes, as in `Kiosk 12 min` or `Kiosk (12 min)`. */
export function labelMinutesPattern(label: string, minutes: number): RegExp {
  return new RegExp(`${escapeRegExp(label)}\\s*\\(?\\s*${numberSource(minutes)}\\s*min\\b`, "i");
}

/** A chosen percentile written as `90th`, `90th percentile` or `p90`. */
export function percentilePattern(percentile: number): RegExp {
  return new RegExp(`(?:(?<![\\d.,])${percentile}th\\b|\\bp${percentile}\\b)`, "i");
}

/** A one-based rank out of the 20 pooled visits. */
export function rankPattern(rank: number): RegExp {
  return new RegExp(`\\brank\\s+${rank}\\s+of\\s+${CHECKIN_VISIT_COUNT}\\b`, "i");
}

/** A picture readout binding the marked rank to its wait, as in `Rank 18 of 20 = 12 min`. */
export function rankReadoutPattern(rank: number, minutes: number): RegExp {
  return new RegExp(
    `\\brank\\s+${rank}\\s+of\\s+${CHECKIN_VISIT_COUNT}\\b[^\\d]{0,8}${numberSource(minutes)}\\s*min\\b`,
    "i",
  );
}

/** A slash-separated Front desk / Kiosk / Phone-ahead triplet of minute values. */
export function tripletPattern(values: readonly number[]): RegExp {
  return new RegExp(`(?<![\\d.,])${values.map(numberSource).join("\\s*/\\s*")}(?!\\d|[.,]\\d)`);
}

export function pooledSortedVisits(label: CheckinOptionLabel): number[] {
  const { weekday, weekend } = CHECKIN_VISITS[label];
  return [...weekday, ...weekend].sort((a, b) => a - b);
}

export function nearestRank(percentile: number, count: number): number {
  return Math.ceil((percentile * count) / 100);
}

/** Every plan's minutes under the three published wrong methods, Front desk / Kiosk / Phone-ahead order. */
export function wrongMethodWaits(): {
  pooledMean: readonly [number, number, number];
  subgroupAverage: Record<Percentile, readonly [number, number, number]>;
  nextRank: Record<Percentile, readonly [number, number, number]>;
} {
  const triple = (fn: (label: CheckinOptionLabel) => number) =>
    CHECKIN_OPTION_LABELS.map(fn) as unknown as readonly [number, number, number];
  const subgroupRank = (values: readonly number[], p: Percentile) =>
    [...values].sort((a, b) => a - b)[nearestRank(p, values.length) - 1]!;
  const perPercentile = (fn: (label: CheckinOptionLabel, p: Percentile) => number) =>
    Object.fromEntries(CHECKIN_PERCENTILES.map((p) => [p, triple((label) => fn(label, p))])) as Record<
      Percentile,
      readonly [number, number, number]
    >;
  return {
    pooledMean: triple((label) => {
      const sorted = pooledSortedVisits(label);
      return round2(sorted.reduce((acc, v) => acc + v, 0) / sorted.length);
    }),
    subgroupAverage: perPercentile((label, p) =>
      round2((subgroupRank(CHECKIN_VISITS[label].weekday, p) + subgroupRank(CHECKIN_VISITS[label].weekend, p)) / 2),
    ),
    nextRank: perPercentile((label, p) => pooledSortedVisits(label)[nearestRank(p, CHECKIN_VISIT_COUNT)]!),
  };
}

export function computeExpectedState(key: CheckinStateKey, percentile: Percentile): CheckinStateExpectation {
  const rank = nearestRank(percentile, CHECKIN_VISIT_COUNT);
  const partial = CHECKIN_OPTION_LABELS.map((label) => {
    const sortedVisits = pooledSortedVisits(label);
    if (sortedVisits.length !== CHECKIN_VISIT_COUNT) {
      throw new Error(`invented-checkin-waits expects ${CHECKIN_VISIT_COUNT} pooled visits for ${label}`);
    }
    return { label, sortedVisits, rank, waitMinutes: sortedVisits[rank - 1]! };
  });
  const ranked = [...partial].sort((a, b) => a.waitMinutes - b.waitMinutes);
  const winner = ranked[0]!;
  const runnerUp = ranked[1]!;
  if (winner.waitMinutes === runnerUp.waitMinutes) {
    throw new Error(`invented-checkin-waits expects a sole winner at the ${percentile}th percentile`);
  }
  const optionFor = (label: CheckinOptionLabel): CheckinOptionStateExpectation => {
    const opt = partial.find((candidate) => candidate.label === label);
    if (!opt) throw new Error(`invented-checkin-waits has no expectation for ${label}`);
    return {
      ...opt,
      gapMinutes:
        opt.label === winner.label ? runnerUp.waitMinutes - winner.waitMinutes : opt.waitMinutes - winner.waitMinutes,
    };
  };
  const options: Record<CheckinOptionLabel, CheckinOptionStateExpectation> = {
    [CHECKIN_OPT_DESK]: optionFor(CHECKIN_OPT_DESK),
    [CHECKIN_OPT_KIOSK]: optionFor(CHECKIN_OPT_KIOSK),
    [CHECKIN_OPT_PHONE]: optionFor(CHECKIN_OPT_PHONE),
  };
  return {
    key,
    percentile,
    rank,
    winner: winner.label,
    winnerWaitMinutes: winner.waitMinutes,
    runnerUp: runnerUp.label,
    runnerUpLeadMinutes: runnerUp.waitMinutes - winner.waitMinutes,
    options,
  };
}

/** Bars must be the plan's 20 sorted visits: ascending, and each height in proportion to its minutes. */
export function barsMatchVisits(barHeights: readonly number[] | null, sortedVisits: readonly number[]): boolean {
  if (barHeights === null || barHeights.length !== sortedVisits.length || sortedVisits.length === 0) return false;
  const maxHeight = Math.max(...barHeights);
  const maxVisit = Math.max(...sortedVisits);
  if (!(maxHeight > 0) || !(maxVisit > 0)) return false;
  return barHeights.every((height, idx) => {
    const expected = sortedVisits[idx]! / maxVisit;
    return Math.abs(height / maxHeight - expected) <= BAR_RATIO_TOLERANCE;
  });
}

export function matchesOptionWaits(
  actual: CheckinOptionOutcomeSnapshot,
  expected: CheckinOptionStateExpectation,
): boolean {
  return (
    actual.rank === expected.rank &&
    actual.waitMinutes === expected.waitMinutes &&
    actual.gapMinutes === expected.gapMinutes
  );
}

/** Picture labels must read out this setting's marked rank and wait. */
export function matchesOptionSvgLabels(visibleLabelText: string, expected: CheckinOptionStateExpectation): boolean {
  return rankReadoutPattern(expected.rank, expected.waitMinutes).test(normalizeSpace(visibleLabelText));
}

export function matchesOptionHighlight(
  actual: Pick<CheckinOptionOutcomeSnapshot, "markedPosition">,
  expected: Pick<CheckinOptionStateExpectation, "rank">,
): boolean {
  return actual.markedPosition === expected.rank;
}

export function matchesOptionConsequence(
  consequenceText: string,
  label: CheckinOptionLabel,
  expected: CheckinOptionStateExpectation,
  state: Pick<CheckinStateExpectation, "winner">,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!minutesPattern(expected.waitMinutes).test(normalized)) return false;
  if (!rankPattern(expected.rank).test(normalized)) return false;
  if (!minutesPattern(expected.gapMinutes).test(normalized)) return false;
  const isWinner = state.winner === label;
  if (!isWinner && WINNING_CLAIM_PATTERN.test(normalized)) return false;
  if (isWinner && LOSING_CLAIM_PATTERN.test(normalized)) return false;
  return true;
}

export function baselineMatchesFixed(
  snap: Pick<
    CheckinOutcomeSnapshot,
    "baselinePercentile" | "baselineWinners" | "baselineWaitMinutes" | "baselineLeadMinutes" | "baselineText"
  >,
): boolean {
  const atDefault = computeExpectedState("P-90", CHECKIN_DEFAULT_PERCENTILE);
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselinePercentile === CHECKIN_DEFAULT_PERCENTILE &&
    sameStringSet(snap.baselineWinners, [atDefault.winner]) &&
    snap.baselineWaitMinutes === atDefault.winnerWaitMinutes &&
    snap.baselineLeadMinutes === atDefault.runnerUpLeadMinutes &&
    /\bbaseline\b/i.test(normalized) &&
    percentilePattern(CHECKIN_DEFAULT_PERCENTILE).test(normalized) &&
    labelMinutesPattern(atDefault.winner, atDefault.winnerWaitMinutes).test(normalized) &&
    minutesPattern(atDefault.runnerUpLeadMinutes).test(normalized)
  );
}

/** The active winner's label, percentile and rank. Minutes are graded separately by {@link gapMatchesState}. */
export function winnerMatchesState(
  snap: Pick<CheckinOutcomeSnapshot, "activePercentile" | "activeWinners" | "activeText">,
  state: Pick<CheckinStateExpectation, "percentile" | "rank" | "winner">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  return (
    snap.activePercentile === state.percentile &&
    sameStringSet(snap.activeWinners, [state.winner]) &&
    percentilePattern(state.percentile).test(normalized) &&
    rankPattern(state.rank).test(normalized) &&
    normalized.includes(state.winner)
  );
}

/** The active winner's wait and its exact lead over the runner-up. */
export function gapMatchesState(
  snap: Pick<CheckinOutcomeSnapshot, "activeWaitMinutes" | "activeLeadMinutes" | "activeText">,
  state: Pick<CheckinStateExpectation, "winner" | "winnerWaitMinutes" | "runnerUpLeadMinutes">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  return (
    snap.activeWaitMinutes === state.winnerWaitMinutes &&
    snap.activeLeadMinutes === state.runnerUpLeadMinutes &&
    labelMinutesPattern(state.winner, state.winnerWaitMinutes).test(normalized) &&
    minutesPattern(state.runnerUpLeadMinutes).test(normalized)
  );
}

function sameOptionOutcome(a: CheckinOptionOutcomeSnapshot, b: CheckinOptionOutcomeSnapshot): boolean {
  return (
    a.rank === b.rank &&
    a.waitMinutes === b.waitMinutes &&
    a.gapMinutes === b.gapMinutes &&
    sameNumbers(a.barHeights, b.barHeights) &&
    a.markedPosition === b.markedPosition &&
    normalizeSpace(a.consequenceText) === normalizeSpace(b.consequenceText)
  );
}

export function sameOutcomeSnapshot(a: CheckinOutcomeSnapshot, b: CheckinOutcomeSnapshot): boolean {
  return (
    a.activePercentile === b.activePercentile &&
    a.baselinePercentile === b.baselinePercentile &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    a.baselineWaitMinutes === b.baselineWaitMinutes &&
    a.baselineLeadMinutes === b.baselineLeadMinutes &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeWaitMinutes === b.activeWaitMinutes &&
    a.activeLeadMinutes === b.activeLeadMinutes &&
    normalizeSpace(a.activeText) === normalizeSpace(b.activeText) &&
    CHECKIN_OPTION_LABELS.every((label) => sameOptionOutcome(a.options[label], b.options[label]))
  );
}

export function matchesPreservedUndoState(
  percentileAfter: Percentile | null,
  beforeOutcome: CheckinOutcomeSnapshot,
  afterOutcome: CheckinOutcomeSnapshot,
  defaultOutcome: CheckinOutcomeSnapshot,
  expectedPercentile: Percentile,
): boolean {
  return (
    percentileAfter === expectedPercentile &&
    afterOutcome.activePercentile === expectedPercentile &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function lookaheads(patterns: readonly RegExp[]): RegExp {
  return new RegExp(patterns.map((pattern) => `(?=[\\s\\S]*${pattern.source})`).join(""), "i");
}

export function buildCheckinGradingSpec(gradingKey: DecisionGradingKey): CheckinGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== CHECKIN_OPTION_LABELS.length ||
    !CHECKIN_OPTION_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-checkin-waits grading key does not match the three expected plans");
  }

  const states = [
    computeExpectedState("P-90", 90),
    computeExpectedState("P-50", 50),
    computeExpectedState("P-95", 95),
    computeExpectedState("return-P-90", 90),
  ];
  const atDefault = states[0]!;
  if (gradingKey.truth.recommended !== atDefault.winner) {
    throw new Error("invented-checkin-waits recommended plan does not match the default 90th-percentile winner");
  }
  const flipChecks = [states[1]!, states[2]!].flatMap((state) => [
    percentilePattern(state.percentile),
    rankPattern(state.rank),
    ...CHECKIN_OPTION_LABELS.map((label) => labelMinutesPattern(label, state.options[label].waitMinutes)),
    ...CHECKIN_OPTION_LABELS.filter((label) => label !== state.winner).map((label) =>
      minutesPattern(state.options[label].gapMinutes),
    ),
  ]);
  const wrong = wrongMethodWaits();

  return {
    gradingKey,
    optionLabels: CHECKIN_OPTION_LABELS,
    defaultPercentile: CHECKIN_DEFAULT_PERCENTILE,
    pickTestPercentile: 95,
    pickTargetLabel: states[2]!.winner,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: lookaheads([
        /shortest\s+pooled\s+wait/,
        /no\s+reweighting/,
        /kiosk\s+hardware/,
        /staffing/,
        /phone\s+line/,
      ]),
      facts: lookaheads([
        /\b20\s+observed\s+visits\b/,
        /no\s+reweighting/,
        ...CHECKIN_OPTION_LABELS.map(
          (label) =>
            new RegExp(
              `${escapeRegExp(label)}\\s*\\(?\\s*${CHECKIN_VISITS[label].weekday.length}\\s+weekday\\s*/\\s*${CHECKIN_VISITS[label].weekend.length}\\s+weekend\\b`,
            ),
        ),
        /ceil\(\s*p\s*[*×]\s*20\s*\/\s*100\s*\)/,
        ...CHECKIN_PERCENTILES.map((p) => rankPattern(nearestRank(p, CHECKIN_VISIT_COUNT))),
      ]),
      defaultLead: lookaheads([
        percentilePattern(atDefault.percentile),
        rankPattern(atDefault.rank),
        ...CHECKIN_OPTION_LABELS.map((label) => labelMinutesPattern(label, atDefault.options[label].waitMinutes)),
        ...CHECKIN_OPTION_LABELS.filter((label) => label !== atDefault.winner).map((label) =>
          minutesPattern(atDefault.options[label].gapMinutes),
        ),
      ]),
      flips: lookaheads(flipChecks),
      mistakes: lookaheads([
        tripletPattern(wrong.pooledMean),
        ...CHECKIN_PERCENTILES.map((p) => tripletPattern(wrong.subgroupAverage[p])),
        ...CHECKIN_PERCENTILES.map((p) => tripletPattern(wrong.nextRank[p])),
      ]),
    },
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

async function allChoicesVisible(page: Page, optionLabels: readonly string[]): Promise<boolean> {
  const locators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
  return locators.length === optionLabels.length && locators.every((el) => el !== null);
}

async function gradeSinglePickUndo(
  page: Page,
  label: CheckinOptionLabel,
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
      const expectedPickId =
        newPicks.length === 1 && firstPick !== undefined && typeof firstPick.id === "string" && firstPick.id.length > 0
          ? firstPick.id
          : null;
      const undoIdentityOk =
        newUndos.length === 1 &&
        firstUndo !== undefined &&
        firstUndo.label === label &&
        (expectedPickId !== null
          ? firstUndo.id === expectedPickId
          : typeof firstUndo.id === "string" && firstUndo.id.length > 0);
      if (newUndos.length !== 1) reasons.push(`undo-event-count:${label}:${newUndos.length}`);
      else if (!undoIdentityOk) reasons.push(`undo-event-mismatch:${label}`);

      const undoCleared = !(await hasAnswerConfirmation(page));
      if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);
      const afterUndoOk = undoCleared ? await afterUndoCleared() : false;
      step.undoOk = newUndos.length === 1 && undoIdentityOk && undoCleared && afterUndoOk;
    } else {
      reasons.push(`missing-undo-button:${label}`);
    }
  }

  step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && step.undoOk;
  return step;
}

export async function gradeCheckinWaitsApplet(
  page: Page,
  grading: CheckinGradingSpec,
  adapter: CheckinPageAdapter,
): Promise<CheckinGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const optionLabels = grading.optionLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    // 1. First screen above the options: question, purpose, facts, recommendation, flips, mistakes, baseline vs active
    const firstOptionY = await readFirstOptionY(page, optionLabels);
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

    const leading = (pattern: RegExp) => hasLeadingMatch(page, pattern, viewport, firstOptionY);
    const purposeOk = await leading(grading.leadChecks.purpose);
    if (!purposeOk) reasons.push("lead:missing-purpose");
    const factsOk = await leading(grading.leadChecks.facts);
    if (!factsOk) reasons.push("lead:missing-facts");
    const recommendationLeading = await leading(recommendationStatementPattern(grading.gradingKey.truth.recommended));
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");
    const defaultLeadOk = await leading(grading.leadChecks.defaultLead);
    if (!defaultLeadOk) reasons.push("lead:missing-default-waits");
    const flipsOk = await leading(grading.leadChecks.flips);
    if (!flipsOk) reasons.push("lead:missing-flips");
    const mistakesOk = await leading(grading.leadChecks.mistakes);
    if (!mistakesOk) reasons.push("lead:missing-mistakes");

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
      recommendationLeading &&
      defaultLeadOk &&
      flipsOk &&
      mistakesOk &&
      baselineActiveDistinctOk;

    // 2. Three distinct visible SVG pictures at the initial state
    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;

    for (const label of optionLabels) {
      const container = await adapter.locateOptionPicture(page, label);
      if (!container) {
        geometryOk = false;
        reasons.push(`picture:missing-group:${label}`);
        continue;
      }

      const cardHeading = container.locator("h2, h3, h4, [role='heading']").first();
      if ((await cardHeading.count()) === 1) {
        const cardTitle = normalizeSpace(await cardHeading.innerText());
        if (NUMBER_PREFIX_PATTERN.test(cardTitle)) {
          geometryOk = false;
          reasons.push(`picture:number-prefix:${label}`);
        }
      }

      const pic = await readSvgLabelEvidence(container);
      const picOk = pic.visible && Boolean(pic.signature);
      if (!picOk) reasons.push(`picture:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);

      if (!pic.fitsViewport) reasons.push(`picture:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`picture:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`picture:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`picture:label-overlap:${label}:${pic.overlappingLabelCount}`);

      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }

    const optionCount = optionLabels.length;
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < optionCount) {
      geometryOk = false;
      reasons.push(`pictures:duplicate:${distinctPictureCount}/${optionCount}`);
    }

    // 3. Sweep the percentile 90 -> 50 -> 95 and back to the default 90
    const beforeStates = await readEventLog(page);
    const stateResults: CheckinStateStepResult[] = [];
    const settingSignatures = new Map<CheckinOptionLabel, Set<string>>(
      optionLabels.map((label) => [label, new Set<string>()]),
    );
    let defaultOutcome: CheckinOutcomeSnapshot | null = null;
    let returnMatchesInitialOk = false;
    let statesNoRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const step = grading.states[idx]!;
      if (idx > 0) await adapter.setPercentile(page, step.percentile, useTouch);

      const [actualPercentile, snap, containers] = await Promise.all([
        adapter.readPercentile(page),
        adapter.readOutcome(page),
        Promise.all(optionLabels.map((label) => adapter.locateOptionPicture(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = actualPercentile === step.percentile;
      if (!controlOk) reasons.push(`state:control-mismatch:${step.key}`);

      const waitsOk = optionLabels.every((label) => matchesOptionWaits(snap.options[label], step.options[label]));
      if (!waitsOk) reasons.push(`state:waits:${step.key}`);

      const winnerOk = winnerMatchesState(snap, step);
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);

      const gapOk = gapMatchesState(snap, step);
      if (!gapOk) reasons.push(`state:gap:${step.key}`);

      const baselineOk = baselineMatchesFixed(snap);
      if (!baselineOk) reasons.push(`state:baseline-drifted:${step.key}`);

      const pics = await Promise.all(
        containers.map((container) => (container ? readSvgLabelEvidence(container) : Promise.resolve(null))),
      );
      let svgOk = true;
      const stepSigs = new Set<string>();
      for (let i = 0; i < optionLabels.length; i += 1) {
        const label = optionLabels[i]!;
        const pic = pics[i];
        const optOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            barsMatchVisits(snap.options[label].barHeights, step.options[label].sortedVisits) &&
            matchesOptionSvgLabels(pic.visibleLabelText, step.options[label]),
        );
        if (pic?.signature) {
          stepSigs.add(pic.signature);
          if (step.key !== "return-P-90") settingSignatures.get(label)?.add(pic.signature);
        }
        if (!optOk) svgOk = false;
      }
      if (stepSigs.size < optionCount) svgOk = false;
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      const highlightOk = optionLabels.every((label) =>
        matchesOptionHighlight(snap.options[label], step.options[label]),
      );
      if (!highlightOk) reasons.push(`state:highlight:${step.key}`);

      const consequencesOk = optionLabels.every((label) =>
        matchesOptionConsequence(snap.options[label].consequenceText, label, step.options[label], step),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      if (step.key === "return-P-90") {
        returnMatchesInitialOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        if (!returnMatchesInitialOk) reasons.push("state:return-to-default-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) {
        statesNoRecordOk = false;
      }

      const ok =
        controlOk &&
        waitsOk &&
        winnerOk &&
        gapOk &&
        baselineOk &&
        svgOk &&
        highlightOk &&
        consequencesOk &&
        (step.key !== "return-P-90" || returnMatchesInitialOk);

      const perPlan = <T>(read: (option: CheckinOptionOutcomeSnapshot) => T) =>
        Object.fromEntries(optionLabels.map((label) => [label, read(snap.options[label])])) as Record<
          CheckinOptionLabel,
          T
        >;

      stateResults.push({
        key: step.key,
        percentile: actualPercentile,
        activeWinners: snap.activeWinners,
        activeWaitMinutes: snap.activeWaitMinutes,
        activeLeadMinutes: snap.activeLeadMinutes,
        waitMinutes: perPlan((option) => option.waitMinutes),
        markedPositions: perPlan((option) => option.markedPosition),
        controlOk,
        waitsOk,
        winnerOk,
        gapOk,
        baselineOk,
        svgOk,
        highlightOk,
        consequencesOk,
        ok,
      });
    }

    if (!statesNoRecordOk) reasons.push("states:recorded-during-exploration");

    // Each plan's picture must redraw its marked rank for every percentile.
    let updatedAcrossSettingsOk = true;
    for (const label of optionLabels) {
      const seen = settingSignatures.get(label)?.size ?? 0;
      if (seen !== CHECKIN_PERCENTILES.length) {
        updatedAcrossSettingsOk = false;
        reasons.push(`pictures:static-across-settings:${label}:${seen}/${CHECKIN_PERCENTILES.length}`);
      }
    }
    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossSettingsOk;

    const stepByKey = new Map(stateResults.map((s) => [s.key, s]));
    const allSettingsOk = (["P-90", "P-50", "P-95"] as const).every((key) => Boolean(stepByKey.get(key)?.ok));
    const deskWinsAt50Ok = Boolean(stepByKey.get("P-50")?.ok);
    const kioskWinsAt90Ok = Boolean(stepByKey.get("P-90")?.ok);
    const phoneWinsAt95Ok = Boolean(stepByKey.get("P-95")?.ok);
    const returnToDefaultOk = Boolean(stepByKey.get("return-P-90")?.ok) && returnMatchesInitialOk;
    const statesPassed = allSettingsOk && returnToDefaultOk && statesNoRecordOk;

    // 4. At the non-default 95th percentile, page-wide digits 1-3 and option Enter explore without recording
    await adapter.setPercentile(page, grading.pickTestPercentile, useTouch);
    const percentileBeforeDigits = await adapter.readPercentile(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let percentilePreservedOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.length === optionLabels.length && choiceLocators.every((el): el is Locator => el !== null)) {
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
        ((await firstChoice.getAttribute("aria-selected")) ?? (await firstChoice.getAttribute("aria-checked"))) ===
        "true";
      const digitOrder = firstSelected ? [2, 3, 1] : [1, 2, 3, 1];

      const beforeDigits = await readEventLog(page);
      let allStepsOk = true;
      for (const digitNum of digitOrder) {
        const expectedLabel = optionLabels[digitNum - 1] ?? "";
        await page.keyboard.press(String(digitNum));
        const activeChoice = await locateDecoratedChoice(page, expectedLabel);
        const selectedAttr = activeChoice
          ? ((await activeChoice.getAttribute("aria-selected")) ?? (await activeChoice.getAttribute("aria-checked")))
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

      const lastLabel = optionLabels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedOpt = await locateDecoratedChoice(page, lastLabel);
      if (focusedOpt) {
        await focusedOpt.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const percentileAfterDigits = await adapter.readPercentile(page);
      percentilePreservedOk =
        percentileBeforeDigits === grading.pickTestPercentile && percentileAfterDigits === grading.pickTestPercentile;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!percentilePreservedOk) reasons.push("digits:percentile-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && percentilePreservedOk;

    // 5. Deliberate Pick and Undo at the 95th percentile, keeping it and restoring all three choices
    const stateBeforePickOk =
      percentileBeforeDigits === grading.pickTestPercentile &&
      defaultOutcome !== null &&
      beforePickOutcome.activePercentile === grading.pickTestPercentile &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const allVisible = await allChoicesVisible(page, optionLabels);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const percentileAfterUndo = await adapter.readPercentile(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(
          percentileAfterUndo,
          beforePickOutcome,
          afterUndoOutcome,
          defaultOutcome,
          grading.pickTestPercentile,
        );
      statePreservedOk = stateBeforePickOk && stateAfterOk;
      if (!statePreservedOk && stateBeforePickOk) reasons.push("undo:state-not-preserved");

      return restoredChooserOk && statePreservedOk;
    });

    const choicesPassed = choiceStep.ok && restoredChooserOk && statePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      picturesPassed &&
      statesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        factsOk,
        recommendationLeading,
        defaultLeadOk,
        flipsOk,
        mistakesOk,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        updatedAcrossSettingsOk,
        passed: picturesPassed,
      },
      states: {
        steps: stateResults,
        allSettingsOk,
        deskWinsAt50Ok,
        kioskWinsAt90Ok,
        phoneWinsAt95Ok,
        returnToDefaultOk,
        noRecordOk: statesNoRecordOk,
        passed: statesPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        percentilePreservedOk,
        passed: digitsPassed,
      },
      choices: {
        step: choiceStep,
        restoredChooserOk,
        statePreservedOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
