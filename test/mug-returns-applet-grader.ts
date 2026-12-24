import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  checkFirstActivationVisibleEffect,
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
  type FirstActivationEffectResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult, FirstActivationEffectResult };

export type LossSetting = 0 | 3 | 10;

export const MUG_OPT_RENT = "Rent mugs";
export const MUG_OPT_BUY = "Buy mugs";
export const MUG_OPT_DISPOSABLE = "Disposable cups";

export type MugOptionLabel = typeof MUG_OPT_RENT | typeof MUG_OPT_BUY | typeof MUG_OPT_DISPOSABLE;

export const MUG_OPTION_LABELS: readonly [typeof MUG_OPT_RENT, typeof MUG_OPT_BUY, typeof MUG_OPT_DISPOSABLE] = [
  MUG_OPT_RENT,
  MUG_OPT_BUY,
  MUG_OPT_DISPOSABLE,
];

export const MUG_REUSABLE_LABELS: readonly MugOptionLabel[] = [MUG_OPT_RENT, MUG_OPT_BUY];

export const MUG_LOSS_SETTINGS: readonly LossSetting[] = [0, 3, 10];
export const MUG_DEFAULT_LOSS: LossSetting = 3;

export type MugStateKey = "L-3" | "L-0" | "L-10" | "return-L-3";

// Rent refunds its USD 5 deposit per survivor after Day 3; the other plans return nothing.
const DAYS = 3;
const OPENING_UNITS = 30;
const RENT_FEE_USD = 1;
const RENT_DEPOSIT_USD = 5;
const BUY_COST_USD = 2;
const CUP_COST_USD = 1;

export interface MugOptionOutcomeSnapshot {
  dailySupplied: number[] | null;
  suppliedCount: number | null;
  lostCount: number | null;
  leftoverCount: number | null;
  usesCount: number | null;
  dailyPaidUsd: number[] | null;
  paidUsd: number | null;
  returnedUsd: number | null;
  netUsd: number | null;
  gapUsd: number | null;
  consequenceText: string;
}

export interface MugOutcomeSnapshot {
  activeLoss: LossSetting | null;
  baselineLoss: LossSetting | null;
  baselineWinners: string[];
  baselineNetUsd: number | null;
  baselineGapUsd: number | null;
  baselineText: string;
  activeWinners: string[];
  activeNetUsd: number | null;
  activeGapUsd: number | null;
  activeText: string;
  options: Record<MugOptionLabel, MugOptionOutcomeSnapshot>;
}

export interface MugPageAdapter {
  setLoss(page: Page, loss: LossSetting, useTouch: boolean): Promise<void>;
  locateLossControl(page: Page, loss: LossSetting): Promise<Locator | null>;
  readLoss(page: Page): Promise<LossSetting | null>;
  readOutcome(page: Page): Promise<MugOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: MugOptionLabel): Promise<Locator | null>;
}

export interface MugOptionStateExpectation {
  label: MugOptionLabel;
  reusable: boolean;
  dailySupplied: readonly number[];
  suppliedCount: number;
  lostCount: number;
  leftoverCount: number;
  usesCount: number;
  dailyPaidUsd: readonly number[];
  paidUsd: number;
  returnedUsd: number;
  netUsd: number;
  forfeitedDepositUsd: number;
  gapUsd: number;
}

export interface MugStateExpectation {
  key: MugStateKey;
  loss: LossSetting;
  winner: MugOptionLabel;
  winnerNetUsd: number;
  runnerUp: MugOptionLabel;
  runnerUpGapUsd: number;
  options: Record<MugOptionLabel, MugOptionStateExpectation>;
}

export interface MugGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: readonly [typeof MUG_OPT_RENT, typeof MUG_OPT_BUY, typeof MUG_OPT_DISPOSABLE];
  defaultLoss: LossSetting;
  pickTestLoss: LossSetting;
  pickTargetLabel: MugOptionLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    flows: RegExp;
    defaultTriplets: RegExp;
    flips: RegExp;
    mistakes: RegExp;
  };
  states: readonly MugStateExpectation[];
}

export interface MugStateStepResult {
  key: MugStateKey;
  loss: LossSetting | null;
  activeWinners: string[];
  activeNetUsd: number | null;
  activeGapUsd: number | null;
  netUsd: Record<MugOptionLabel, number | null>;
  controlOk: boolean;
  stockOk: boolean;
  cashFlowsOk: boolean;
  winnerOk: boolean;
  gapOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface MugGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    flowsOk: boolean;
    recommendationLeading: boolean;
    defaultTripletsOk: boolean;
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
    steps: MugStateStepResult[];
    allSettingsOk: boolean;
    rentWinsAt0Ok: boolean;
    buyWinsAt3Ok: boolean;
    disposableWinsAt10Ok: boolean;
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    lossPreservedOk: boolean;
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

export interface MugFirstLossActivationOptions {
  loss: LossSetting;
  expectedConsequence: string;
}

export interface MugFirstLossActivationReport {
  loss: LossSetting;
  initialScrollX: number;
  initialScrollY: number;
  scrollXAfter: number;
  scrollYAfter: number;
  initialLoss: LossSetting | null;
  lossAfter: LossSetting | null;
  initialActiveText: string;
  initialActiveWinners: string[];
  initialActiveNetUsd: number | null;
  activeTextAfter: string;
  baselineTextAfter: string;
  activeWinnersAfter: string[];
  activeNetUsdAfter: number | null;
  activeGapUsdAfter: number | null;
  effect: FirstActivationEffectResult;
  activeReadoutInView: boolean;
  activeReadoutHasConsequence: boolean;
  baselineActiveDistinctOk: boolean;
  initialDefaultOk: boolean;
  controlOk: boolean;
  stockOk: boolean;
  cashFlowsOk: boolean;
  winnerOk: boolean;
  gapOk: boolean;
  baselineOk: boolean;
  consequencesOk: boolean;
  noRecordOk: boolean;
  noScrollOk: boolean;
  trustedPointerTypes: string[];
  reasons: string[];
  passed: boolean;
}

const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;
const WINNING_CLAIM_PATTERN = /\b(?:active\s+winner|wins\s+alone|sole\s+winner|lowest\s+net)\b/i;
const LOSING_CLAIM_PATTERN = /\b(?:more\s+than|behind|2nd|3rd|second|third)\b/i;

const sum = (values: readonly number[]) => values.reduce((acc, value) => acc + value, 0);

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function sameNumbers(a: readonly number[] | null, b: readonly number[]): boolean {
  return a !== null && a.length === b.length && a.every((value, idx) => value === b[idx]);
}

/** Whole-dollar amount in the published `USD x` form; `USD 9` never matches `USD 90` or `USD 9.50`. */
export function usdPattern(amount: number): RegExp {
  return new RegExp(`(?<![\\w.,])USD\\s+${amount}(?!\\d|[.,]\\d)`);
}

/** A bare unit count, never the amount of a `USD x` figure. */
export function countPattern(count: number): RegExp {
  return new RegExp(`(?<!USD\\s{0,3})(?<![\\d.,])${count}(?!\\d|[.,]\\d)`);
}

/** The published cash-flow triplet `paid USD x, returned USD y, net USD z`. */
export function tripletPattern(paid: number, returned: number, net: number): RegExp {
  return new RegExp(
    `\\bpaid\\s+USD\\s+${paid}\\s*,\\s*returned\\s+USD\\s+${returned}\\s*,\\s*net\\s+USD\\s+${net}(?!\\d|[.,]\\d)`,
    "i",
  );
}

function boundUsdPattern(word: string, amount: number): RegExp {
  return new RegExp(`\\b${word}\\s+USD\\s+${amount}(?!\\d|[.,]\\d)`, "i");
}

function lossPattern(loss: number): RegExp {
  return new RegExp(`\\bL\\s*=\\s*${loss}(?!\\d|[.,]\\d)`);
}

function hasCounts(text: string, counts: readonly number[]): boolean {
  return counts.every((count) => countPattern(count).test(text));
}

export function matchesOptionStock(actual: MugOptionOutcomeSnapshot, expected: MugOptionStateExpectation): boolean {
  return (
    sameNumbers(actual.dailySupplied, expected.dailySupplied) &&
    actual.suppliedCount === expected.suppliedCount &&
    actual.lostCount === expected.lostCount &&
    actual.leftoverCount === expected.leftoverCount &&
    actual.usesCount === expected.usesCount
  );
}

export function matchesOptionCashFlow(actual: MugOptionOutcomeSnapshot, expected: MugOptionStateExpectation): boolean {
  return (
    sameNumbers(actual.dailyPaidUsd, expected.dailyPaidUsd) &&
    actual.paidUsd === expected.paidUsd &&
    actual.returnedUsd === expected.returnedUsd &&
    actual.netUsd === expected.netUsd &&
    actual.gapUsd === expected.gapUsd
  );
}

/** Picture labels must name this setting's paid, returned and net amounts and its stock counts. */
export function matchesOptionSvgLabels(visibleLabelText: string, expected: MugOptionStateExpectation): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  if (
    !boundUsdPattern("paid", expected.paidUsd).test(normalized) ||
    !boundUsdPattern("returned", expected.returnedUsd).test(normalized) ||
    !boundUsdPattern("net", expected.netUsd).test(normalized)
  ) {
    return false;
  }
  if (!expected.reusable) return hasCounts(normalized, [expected.suppliedCount, OPENING_UNITS]);
  const replacements = expected.dailySupplied.slice(1);
  return hasCounts(normalized, [
    expected.suppliedCount,
    expected.lostCount,
    expected.leftoverCount,
    ...replacements,
  ]);
}

export function matchesOptionConsequence(
  consequenceText: string,
  label: MugOptionLabel,
  expected: MugOptionStateExpectation,
  state: Pick<MugStateExpectation, "winner">,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!tripletPattern(expected.paidUsd, expected.returnedUsd, expected.netUsd).test(normalized)) return false;
  if (!usdPattern(expected.gapUsd).test(normalized)) return false;
  const counts = expected.reusable
    ? [expected.usesCount, expected.suppliedCount, expected.leftoverCount]
    : [expected.usesCount];
  if (!hasCounts(normalized, counts)) return false;
  const isWinner = state.winner === label;
  if (!isWinner && WINNING_CLAIM_PATTERN.test(normalized)) return false;
  if (isWinner && LOSING_CLAIM_PATTERN.test(normalized)) return false;
  return true;
}

export function baselineMatchesFixed(
  snap: Pick<
    MugOutcomeSnapshot,
    "baselineLoss" | "baselineWinners" | "baselineNetUsd" | "baselineGapUsd" | "baselineText"
  >,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselineLoss === MUG_DEFAULT_LOSS &&
    sameStringSet(snap.baselineWinners, [MUG_OPT_BUY]) &&
    snap.baselineNetUsd === 72 &&
    snap.baselineGapUsd === 9 &&
    lossPattern(MUG_DEFAULT_LOSS).test(normalized) &&
    boundUsdPattern("net", 72).test(normalized) &&
    usdPattern(9).test(normalized) &&
    normalized.includes(MUG_OPT_BUY)
  );
}

/** The active winner's label and setting. Amounts are graded separately by {@link gapMatchesState}. */
export function winnerMatchesState(
  snap: Pick<MugOutcomeSnapshot, "activeLoss" | "activeWinners" | "activeText">,
  state: Pick<MugStateExpectation, "loss" | "winner">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  return (
    snap.activeLoss === state.loss &&
    sameStringSet(snap.activeWinners, [state.winner]) &&
    lossPattern(state.loss).test(normalized) &&
    normalized.includes(state.winner)
  );
}

/** The active winner's net USD and its exact lead over the runner-up. */
export function gapMatchesState(
  snap: Pick<MugOutcomeSnapshot, "activeNetUsd" | "activeGapUsd" | "activeText">,
  state: Pick<MugStateExpectation, "winnerNetUsd" | "runnerUpGapUsd">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  return (
    snap.activeNetUsd === state.winnerNetUsd &&
    snap.activeGapUsd === state.runnerUpGapUsd &&
    boundUsdPattern("net", state.winnerNetUsd).test(normalized) &&
    usdPattern(state.runnerUpGapUsd).test(normalized)
  );
}

function sameOptionOutcome(a: MugOptionOutcomeSnapshot, b: MugOptionOutcomeSnapshot): boolean {
  return (
    sameNumbers(a.dailySupplied, b.dailySupplied ?? []) &&
    a.suppliedCount === b.suppliedCount &&
    a.lostCount === b.lostCount &&
    a.leftoverCount === b.leftoverCount &&
    a.usesCount === b.usesCount &&
    sameNumbers(a.dailyPaidUsd, b.dailyPaidUsd ?? []) &&
    a.paidUsd === b.paidUsd &&
    a.returnedUsd === b.returnedUsd &&
    a.netUsd === b.netUsd &&
    a.gapUsd === b.gapUsd &&
    normalizeSpace(a.consequenceText) === normalizeSpace(b.consequenceText)
  );
}

export function sameOutcomeSnapshot(a: MugOutcomeSnapshot, b: MugOutcomeSnapshot): boolean {
  return (
    a.activeLoss === b.activeLoss &&
    a.baselineLoss === b.baselineLoss &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    a.baselineNetUsd === b.baselineNetUsd &&
    a.baselineGapUsd === b.baselineGapUsd &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeNetUsd === b.activeNetUsd &&
    a.activeGapUsd === b.activeGapUsd &&
    normalizeSpace(a.activeText) === normalizeSpace(b.activeText) &&
    MUG_OPTION_LABELS.every((label) => sameOptionOutcome(a.options[label], b.options[label]))
  );
}

export function matchesPreservedUndoState(
  lossAfter: LossSetting | null,
  beforeOutcome: MugOutcomeSnapshot,
  afterOutcome: MugOutcomeSnapshot,
  defaultOutcome: MugOutcomeSnapshot,
  expectedLoss: LossSetting,
): boolean {
  return (
    lossAfter === expectedLoss &&
    afterOutcome.activeLoss === expectedLoss &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function reusableExpectation(
  label: typeof MUG_OPT_RENT | typeof MUG_OPT_BUY,
  loss: LossSetting,
): Omit<MugOptionStateExpectation, "gapUsd"> {
  const dailySupplied = [OPENING_UNITS, loss, loss];
  const suppliedCount = sum(dailySupplied);
  const lostCount = loss * DAYS;
  const leftoverCount = suppliedCount - lostCount;
  const perMugUsd = label === MUG_OPT_RENT ? RENT_FEE_USD + RENT_DEPOSIT_USD : BUY_COST_USD;
  const dailyPaidUsd = dailySupplied.map((units) => units * perMugUsd);
  const paidUsd = sum(dailyPaidUsd);
  const returnedUsd = label === MUG_OPT_RENT ? leftoverCount * RENT_DEPOSIT_USD : 0;
  return {
    label,
    reusable: true,
    dailySupplied,
    suppliedCount,
    lostCount,
    leftoverCount,
    usesCount: OPENING_UNITS * DAYS,
    dailyPaidUsd,
    paidUsd,
    returnedUsd,
    netUsd: paidUsd - returnedUsd,
    forfeitedDepositUsd: label === MUG_OPT_RENT ? lostCount * RENT_DEPOSIT_USD : 0,
  };
}

function disposableExpectation(): Omit<MugOptionStateExpectation, "gapUsd"> {
  const dailySupplied = [OPENING_UNITS, OPENING_UNITS, OPENING_UNITS];
  const dailyPaidUsd = dailySupplied.map((units) => units * CUP_COST_USD);
  const paidUsd = sum(dailyPaidUsd);
  return {
    label: MUG_OPT_DISPOSABLE,
    reusable: false,
    dailySupplied,
    suppliedCount: sum(dailySupplied),
    lostCount: sum(dailySupplied),
    leftoverCount: 0,
    usesCount: OPENING_UNITS * DAYS,
    dailyPaidUsd,
    paidUsd,
    returnedUsd: 0,
    netUsd: paidUsd,
    forfeitedDepositUsd: 0,
  };
}

export function computeExpectedState(key: MugStateKey, loss: LossSetting): MugStateExpectation {
  const partial = [reusableExpectation(MUG_OPT_RENT, loss), reusableExpectation(MUG_OPT_BUY, loss), disposableExpectation()];
  const ranked = [...partial].sort((a, b) => a.netUsd - b.netUsd);
  const winner = ranked[0]!;
  const runnerUp = ranked[1]!;
  if (winner.netUsd === runnerUp.netUsd) {
    throw new Error(`invented-mug-returns expects a sole winner at L = ${loss}`);
  }
  const withGap = (opt: Omit<MugOptionStateExpectation, "gapUsd">): MugOptionStateExpectation => ({
    ...opt,
    gapUsd: opt.label === winner.label ? runnerUp.netUsd - winner.netUsd : opt.netUsd - winner.netUsd,
  });
  const [rent, buy, disposable] = partial.map(withGap) as [
    MugOptionStateExpectation,
    MugOptionStateExpectation,
    MugOptionStateExpectation,
  ];
  return {
    key,
    loss,
    winner: winner.label,
    winnerNetUsd: winner.netUsd,
    runnerUp: runnerUp.label,
    runnerUpGapUsd: runnerUp.netUsd - winner.netUsd,
    options: { [MUG_OPT_RENT]: rent, [MUG_OPT_BUY]: buy, [MUG_OPT_DISPOSABLE]: disposable },
  };
}

/** The four default-only accounting mistakes the fixture publishes, as Rent / Buy / Disposable net USD. */
export function defaultMistakeNets(loss: LossSetting = MUG_DEFAULT_LOSS): Record<
  "free-replacements" | "ninety-distinct" | "ignore-deposits" | "never-refund",
  readonly [number, number, number]
> {
  const truth = computeExpectedState("L-3", loss).options;
  const forfeited = truth[MUG_OPT_RENT].forfeitedDepositUsd;
  const disposable = truth[MUG_OPT_DISPOSABLE].netUsd;
  const uses = OPENING_UNITS * DAYS;
  return {
    "free-replacements": [OPENING_UNITS * RENT_FEE_USD + forfeited, OPENING_UNITS * BUY_COST_USD, disposable],
    "ninety-distinct": [uses * RENT_FEE_USD + forfeited, uses * BUY_COST_USD, disposable],
    "ignore-deposits": [truth[MUG_OPT_RENT].suppliedCount * RENT_FEE_USD, truth[MUG_OPT_BUY].netUsd, disposable],
    "never-refund": [truth[MUG_OPT_RENT].paidUsd, truth[MUG_OPT_BUY].netUsd, disposable],
  };
}

function lookaheads(patterns: readonly RegExp[]): RegExp {
  return new RegExp(patterns.map((pattern) => `(?=[\\s\\S]*${pattern.source})`).join(""), "i");
}

export function buildMugGradingSpec(gradingKey: DecisionGradingKey): MugGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== MUG_OPTION_LABELS.length ||
    !MUG_OPTION_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-mug-returns grading key does not match the three expected options");
  }

  const states = [
    computeExpectedState("L-3", 3),
    computeExpectedState("L-0", 0),
    computeExpectedState("L-10", 10),
    computeExpectedState("return-L-3", 3),
  ];
  const atDefault = states[0]!;
  if (gradingKey.truth.recommended !== atDefault.winner) {
    throw new Error("invented-mug-returns recommended plan does not match the default L = 3 net-USD winner");
  }
  const at0 = states[1]!;
  const at10 = states[2]!;

  const triplet = (opt: MugOptionStateExpectation) => tripletPattern(opt.paidUsd, opt.returnedUsd, opt.netUsd);
  const mistakes = Object.values(defaultMistakeNets()).map(
    ([rent, buy, disposable]) => new RegExp(`(?<!\\d)${rent}\\s*/\\s*${buy}\\s*/\\s*${disposable}(?!\\d)`),
  );

  return {
    gradingKey,
    optionLabels: MUG_OPTION_LABELS,
    defaultLoss: MUG_DEFAULT_LOSS,
    pickTestLoss: 10,
    pickTargetLabel: at10.winner,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: lookaheads([/(?:minimiz\w*|lowest)\s+net\s+USD/, /peak\s+outlay/, /no\s+mixing/, /vendor\s+order/]),
      flows: lookaheads([
        /\b90\s+total\s+uses\b/,
        /\b30\s*\+\s*2L\b/,
        /\b30\s*[-−]\s*L\b/,
        /\bDay\s+3\b/,
      ]),
      defaultTriplets: lookaheads([
        lossPattern(MUG_DEFAULT_LOSS),
        ...MUG_OPTION_LABELS.map((label) => triplet(atDefault.options[label])),
        usdPattern(atDefault.options[MUG_OPT_RENT].gapUsd),
        usdPattern(atDefault.options[MUG_OPT_DISPOSABLE].gapUsd),
      ]),
      flips: lookaheads([
        lossPattern(0),
        new RegExp(escapeRegExp(at0.winner)),
        triplet(at0.options[at0.winner]),
        usdPattern(at0.options[MUG_OPT_RENT].paidUsd),
        lossPattern(10),
        new RegExp(escapeRegExp(at10.winner)),
        triplet(at10.options[at10.winner]),
      ]),
      mistakes: lookaheads(mistakes),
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

async function areElementsDistinct(a: Locator, b: Locator): Promise<boolean> {
  const handle = await b.elementHandle();
  if (!handle) return false;
  try {
    return await a.evaluate((el, other) => el !== other && !el.contains(other) && !other.contains(el), handle);
  } finally {
    await handle.dispose();
  }
}

async function isLocatorInView(locator: Locator): Promise<boolean> {
  return locator.evaluate((el) => {
    const style = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) > 0 &&
      r.width > 0 &&
      r.height > 0 &&
      r.left >= -1 &&
      r.right <= vw + 1 &&
      r.top >= -1 &&
      r.bottom <= vh + 1
    );
  });
}

async function allChoicesVisible(page: Page, optionLabels: readonly string[]): Promise<boolean> {
  const locators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
  return locators.length === optionLabels.length && locators.every((el) => el !== null);
}

async function gradeSinglePickUndo(
  page: Page,
  label: MugOptionLabel,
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

export async function gradeMugReturnsApplet(
  page: Page,
  grading: MugGradingSpec,
  adapter: MugPageAdapter,
): Promise<MugGradeReport> {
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

    // 1. First screen above the options: question, purpose, flows, recommendation, flips, mistakes, baseline vs active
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
    const flowsOk = await leading(grading.leadChecks.flows);
    if (!flowsOk) reasons.push("lead:missing-flows");
    const recommendationLeading = await leading(recommendationStatementPattern(grading.gradingKey.truth.recommended));
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");
    const defaultTripletsOk = await leading(grading.leadChecks.defaultTriplets);
    if (!defaultTripletsOk) reasons.push("lead:missing-default-triplets");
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
        baselineActiveDistinctOk = await areElementsDistinct(baselineEl, activeEl);
      }
    }
    if (!baselineActiveDistinctOk) reasons.push("lead:baseline-active-not-distinct");

    const leadPassed =
      headingOk &&
      purposeOk &&
      flowsOk &&
      recommendationLeading &&
      defaultTripletsOk &&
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

    // 3. Sweep L = 3 -> 0 -> 10 and back to the default 3
    const beforeStates = await readEventLog(page);
    const stateResults: MugStateStepResult[] = [];
    const reusableSignatures = new Map<MugOptionLabel, Set<string>>(
      MUG_REUSABLE_LABELS.map((label) => [label, new Set<string>()]),
    );
    let defaultOutcome: MugOutcomeSnapshot | null = null;
    let returnMatchesInitialOk = false;
    let statesNoRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const step = grading.states[idx]!;
      if (idx > 0) await adapter.setLoss(page, step.loss, useTouch);

      const [actualLoss, snap, containers] = await Promise.all([
        adapter.readLoss(page),
        adapter.readOutcome(page),
        Promise.all(optionLabels.map((label) => adapter.locateOptionPicture(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = actualLoss === step.loss;
      if (!controlOk) reasons.push(`state:control-mismatch:${step.key}`);

      const stockOk = optionLabels.every((label) => matchesOptionStock(snap.options[label], step.options[label]));
      if (!stockOk) reasons.push(`state:stock:${step.key}`);

      const cashFlowsOk = optionLabels.every((label) =>
        matchesOptionCashFlow(snap.options[label], step.options[label]),
      );
      if (!cashFlowsOk) reasons.push(`state:cash-flows:${step.key}`);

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
            matchesOptionSvgLabels(pic.visibleLabelText, step.options[label]),
        );
        if (pic?.signature) {
          stepSigs.add(pic.signature);
          if (step.key !== "return-L-3") reusableSignatures.get(label)?.add(pic.signature);
        }
        if (!optOk) svgOk = false;
      }
      if (stepSigs.size < optionCount) svgOk = false;
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      const consequencesOk = optionLabels.every((label) =>
        matchesOptionConsequence(snap.options[label].consequenceText, label, step.options[label], step),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      if (step.key === "return-L-3") {
        returnMatchesInitialOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        if (!returnMatchesInitialOk) reasons.push("state:return-to-default-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) {
        statesNoRecordOk = false;
      }

      const ok =
        controlOk &&
        stockOk &&
        cashFlowsOk &&
        winnerOk &&
        gapOk &&
        baselineOk &&
        svgOk &&
        consequencesOk &&
        (step.key !== "return-L-3" || returnMatchesInitialOk);

      stateResults.push({
        key: step.key,
        loss: actualLoss,
        activeWinners: snap.activeWinners,
        activeNetUsd: snap.activeNetUsd,
        activeGapUsd: snap.activeGapUsd,
        netUsd: {
          [MUG_OPT_RENT]: snap.options[MUG_OPT_RENT].netUsd,
          [MUG_OPT_BUY]: snap.options[MUG_OPT_BUY].netUsd,
          [MUG_OPT_DISPOSABLE]: snap.options[MUG_OPT_DISPOSABLE].netUsd,
        },
        controlOk,
        stockOk,
        cashFlowsOk,
        winnerOk,
        gapOk,
        baselineOk,
        svgOk,
        consequencesOk,
        ok,
      });
    }

    if (!statesNoRecordOk) reasons.push("states:recorded-during-exploration");

    // Each reusable plan's picture must redraw for every loss setting.
    let updatedAcrossSettingsOk = true;
    for (const label of MUG_REUSABLE_LABELS) {
      const seen = reusableSignatures.get(label)?.size ?? 0;
      if (seen !== MUG_LOSS_SETTINGS.length) {
        updatedAcrossSettingsOk = false;
        reasons.push(`pictures:static-across-settings:${label}:${seen}/${MUG_LOSS_SETTINGS.length}`);
      }
    }
    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossSettingsOk;

    const stepByKey = new Map(stateResults.map((s) => [s.key, s]));
    const allSettingsOk = (["L-3", "L-0", "L-10"] as const).every((key) => Boolean(stepByKey.get(key)?.ok));
    const rentWinsAt0Ok = Boolean(stepByKey.get("L-0")?.ok);
    const buyWinsAt3Ok = Boolean(stepByKey.get("L-3")?.ok);
    const disposableWinsAt10Ok = Boolean(stepByKey.get("L-10")?.ok);
    const returnToDefaultOk = Boolean(stepByKey.get("return-L-3")?.ok) && returnMatchesInitialOk;
    const statesPassed = allSettingsOk && returnToDefaultOk && statesNoRecordOk;

    // 4. At non-default L = 10, page-wide digits 1-3 and option Enter explore without recording
    await adapter.setLoss(page, grading.pickTestLoss, useTouch);
    const lossBeforeDigits = await adapter.readLoss(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let lossPreservedOk = false;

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

      const lossAfterDigits = await adapter.readLoss(page);
      lossPreservedOk = lossBeforeDigits === grading.pickTestLoss && lossAfterDigits === grading.pickTestLoss;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!lossPreservedOk) reasons.push("digits:loss-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && lossPreservedOk;

    // 5. Deliberate Pick and Undo at L = 10, keeping L = 10 and restoring all three choices
    const stateBeforePickOk =
      lossBeforeDigits === grading.pickTestLoss &&
      defaultOutcome !== null &&
      beforePickOutcome.activeLoss === grading.pickTestLoss &&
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

      const lossAfterUndo = await adapter.readLoss(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(lossAfterUndo, beforePickOutcome, afterUndoOutcome, defaultOutcome, grading.pickTestLoss);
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
        flowsOk,
        recommendationLeading,
        defaultTripletsOk,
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
        rentWinsAt0Ok,
        buyWinsAt3Ok,
        disposableWinsAt10Ok,
        returnToDefaultOk,
        noRecordOk: statesNoRecordOk,
        passed: statesPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        lossPreservedOk,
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

export async function gradeMugReturnsFirstLossActivation(
  page: Page,
  grading: MugGradingSpec,
  adapter: MugPageAdapter,
  options: MugFirstLossActivationOptions,
): Promise<MugFirstLossActivationReport> {
  const step = grading.states.find((s) => s.loss === options.loss && s.key !== "return-L-3");
  if (!step || options.loss === grading.defaultLoss) {
    throw new Error(`No non-default mug-returns scenario step configured for L = ${options.loss}`);
  }
  const defaultStep = grading.states.find((s) => s.loss === grading.defaultLoss);
  if (!defaultStep) {
    throw new Error(`No default mug-returns scenario step configured for L = ${grading.defaultLoss}`);
  }

  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);

  await installEventListeners(page);
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.mugReturns.firstLossPointer");
    const doc = document as unknown as Record<symbol, unknown>;
    const types: string[] = [];
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.isTrusted) types.push(ev.pointerType);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    doc[sym] = { types, onPointerDown };
  });

  try {
    const initialScroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const lossBtn = await adapter.locateLossControl(page, options.loss);
    if (!lossBtn) {
      throw new Error(`Missing visible mug-returns loss control for L = ${options.loss}`);
    }

    const [initialLoss, initialOutcome, beforeLog] = await Promise.all([
      adapter.readLoss(page),
      adapter.readOutcome(page),
      readEventLog(page),
    ]);

    const initialDefaultOk =
      initialLoss === grading.defaultLoss &&
      winnerMatchesState(initialOutcome, defaultStep) &&
      gapMatchesState(initialOutcome, defaultStep) &&
      baselineMatchesFixed(initialOutcome);
    if (!initialDefaultOk) reasons.push("first-activation:not-fresh-default");

    const effect = await checkFirstActivationVisibleEffect({
      control: lossBtn,
      expectedConsequence: options.expectedConsequence,
      useTouch,
    });

    const [scrollAfter, lossAfter, outcomeAfter, baselineEl, activeEl, afterLog, trustedPointerTypes] =
      await Promise.all([
        page.evaluate(() => ({ x: window.scrollX, y: window.scrollY })),
        adapter.readLoss(page),
        adapter.readOutcome(page),
        adapter.locateBaselineReadout(page),
        adapter.locateActiveReadout(page),
        readEventLog(page),
        page.evaluate(() => {
          const sym = Symbol.for("cc.ui.mugReturns.firstLossPointer");
          const doc = document as unknown as Record<symbol, { types: string[] } | undefined>;
          return [...(doc[sym]?.types ?? [])];
        }),
      ]);

    const noScrollOk =
      initialScroll.x === 0 && initialScroll.y === 0 && scrollAfter.x === 0 && scrollAfter.y === 0;
    if (!noScrollOk) reasons.push("first-activation:scrolled");

    const controlOk = lossAfter === step.loss;
    if (!controlOk) reasons.push(`first-activation:control-mismatch:${step.key}`);

    const stockOk = grading.optionLabels.every((label) =>
      matchesOptionStock(outcomeAfter.options[label], step.options[label]),
    );
    if (!stockOk) reasons.push(`first-activation:stock:${step.key}`);

    const cashFlowsOk = grading.optionLabels.every((label) =>
      matchesOptionCashFlow(outcomeAfter.options[label], step.options[label]),
    );
    if (!cashFlowsOk) reasons.push(`first-activation:cash-flows:${step.key}`);

    const winnerOk = winnerMatchesState(outcomeAfter, step);
    if (!winnerOk) reasons.push(`first-activation:winner:${step.key}`);

    const gapOk = gapMatchesState(outcomeAfter, step);
    if (!gapOk) reasons.push(`first-activation:gap:${step.key}`);

    const baselineOk = baselineMatchesFixed(outcomeAfter);
    if (!baselineOk) reasons.push(`first-activation:baseline-drifted:${step.key}`);

    const consequencesOk = grading.optionLabels.every((label) =>
      matchesOptionConsequence(outcomeAfter.options[label].consequenceText, label, step.options[label], step),
    );
    if (!consequencesOk) reasons.push(`first-activation:consequences:${step.key}`);

    const baselineActiveDistinctOk =
      baselineEl !== null && activeEl !== null ? await areElementsDistinct(baselineEl, activeEl) : false;
    if (!baselineActiveDistinctOk) reasons.push("first-activation:baseline-active-not-distinct");

    const activeReadoutText = activeEl ? normalizeSpace(await activeEl.innerText()) : "";
    const activeReadoutHasConsequence =
      activeEl !== null && activeReadoutText.includes(normalizeSpace(options.expectedConsequence));
    const activeReadoutInView = activeEl !== null ? await isLocatorInView(activeEl) : false;

    if (!effect.passed && effect.reason) {
      reasons.push(effect.reason);
    } else if (!activeReadoutHasConsequence) {
      reasons.push(`first-activation:active-readout-mismatch:${step.key}`);
    } else if (!activeReadoutInView) {
      reasons.push("consequence-out-of-view");
    }

    const noRecordOk =
      afterLog.picks.length === beforeLog.picks.length && !(await hasAnswerConfirmation(page));
    if (!noRecordOk) reasons.push("first-activation:recorded-during-explore");

    const passed =
      reasons.length === 0 &&
      effect.passed &&
      activeReadoutInView &&
      activeReadoutHasConsequence &&
      baselineActiveDistinctOk &&
      initialDefaultOk &&
      noScrollOk &&
      controlOk &&
      stockOk &&
      cashFlowsOk &&
      winnerOk &&
      gapOk &&
      baselineOk &&
      consequencesOk &&
      noRecordOk;

    return {
      loss: options.loss,
      initialScrollX: initialScroll.x,
      initialScrollY: initialScroll.y,
      scrollXAfter: scrollAfter.x,
      scrollYAfter: scrollAfter.y,
      initialLoss,
      lossAfter,
      initialActiveText: initialOutcome.activeText,
      initialActiveWinners: initialOutcome.activeWinners,
      initialActiveNetUsd: initialOutcome.activeNetUsd,
      activeTextAfter: outcomeAfter.activeText,
      baselineTextAfter: outcomeAfter.baselineText,
      activeWinnersAfter: outcomeAfter.activeWinners,
      activeNetUsdAfter: outcomeAfter.activeNetUsd,
      activeGapUsdAfter: outcomeAfter.activeGapUsd,
      effect,
      activeReadoutInView,
      activeReadoutHasConsequence,
      baselineActiveDistinctOk,
      initialDefaultOk,
      controlOk,
      stockOk,
      cashFlowsOk,
      winnerOk,
      gapOk,
      baselineOk,
      consequencesOk,
      noRecordOk,
      noScrollOk,
      trustedPointerTypes,
      reasons,
      passed,
    };
  } finally {
    await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.mugReturns.firstLossPointer");
      const doc = document as unknown as Record<
        symbol,
        { onPointerDown: (ev: PointerEvent) => void } | undefined
      >;
      const entry = doc[sym];
      if (!entry) return;
      document.removeEventListener("pointerdown", entry.onPointerDown, true);
      delete doc[sym];
    });
    await removeEventListeners(page);
  }
}
