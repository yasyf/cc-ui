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

export type CreditPrice = 10 | 20 | 30;
export type SeasonAction = "cover" | "skip";

export const ORCHARD_OPT_NONE = "No report";
export const ORCHARD_OPT_FIELD = "Field report";
export const ORCHARD_OPT_LAB = "Lab report";

export type OrchardOptionLabel = typeof ORCHARD_OPT_NONE | typeof ORCHARD_OPT_FIELD | typeof ORCHARD_OPT_LAB;

export const ORCHARD_OPTION_LABELS: readonly [
  typeof ORCHARD_OPT_NONE,
  typeof ORCHARD_OPT_FIELD,
  typeof ORCHARD_OPT_LAB,
] = [ORCHARD_OPT_NONE, ORCHARD_OPT_FIELD, ORCHARD_OPT_LAB];

/** Only the paid reports charge a fee, so only their pictures must redraw when the credit price moves. */
export const ORCHARD_PAID_LABELS: readonly OrchardOptionLabel[] = [ORCHARD_OPT_FIELD, ORCHARD_OPT_LAB];

export const ORCHARD_CREDIT_PRICES: readonly CreditPrice[] = [10, 20, 30];
export const ORCHARD_DEFAULT_PRICE: CreditPrice = 20;

export type OrchardStateKey = "P-20" | "P-10" | "P-30" | "return-P-20";

// 200 exact seasons at a 30% frost prior; warning rates are conditional on the actual weather.
const SEASONS = 200;
const FROST_SEASONS = 60;
const FROST_FREE_SEASONS = 140;
const COVER_USD = 200;
const FROST_LOSS_USD = 1000;

const REPORTS: Record<
  typeof ORCHARD_OPT_FIELD | typeof ORCHARD_OPT_LAB,
  { credits: number; warnGivenFrostPct: number; warnGivenFrostFreePct: number }
> = {
  [ORCHARD_OPT_FIELD]: { credits: 1, warnGivenFrostPct: 70, warnGivenFrostFreePct: 30 },
  [ORCHARD_OPT_LAB]: { credits: 6, warnGivenFrostPct: 95, warnGivenFrostFreePct: 5 },
};

export interface OrchardOptionOutcomeSnapshot {
  frostCount: number | null;
  frostFreeCount: number | null;
  warnCount: number | null;
  warnFrost: number | null;
  warnFrostFree: number | null;
  clearCount: number | null;
  clearFrost: number | null;
  clearFrostFree: number | null;
  warnAction: SeasonAction | null;
  clearAction: SeasonAction | null;
  alwaysAction: SeasonAction | null;
  coverUsd: number | null;
  lossUsd: number | null;
  feeUsd: number | null;
  totalUsd: number | null;
  gapUsd: number | null;
  consequenceText: string;
}

export interface OrchardOutcomeSnapshot {
  activePrice: CreditPrice | null;
  baselinePrice: CreditPrice | null;
  baselineWinners: string[];
  baselineTotalUsd: number | null;
  baselineGapUsd: number | null;
  baselineText: string;
  activeWinners: string[];
  activeTotalUsd: number | null;
  activeGapUsd: number | null;
  activeText: string;
  options: Record<OrchardOptionLabel, OrchardOptionOutcomeSnapshot>;
}

export interface OrchardPageAdapter {
  setPrice(page: Page, price: CreditPrice, useTouch: boolean): Promise<void>;
  readPrice(page: Page): Promise<CreditPrice | null>;
  readOutcome(page: Page): Promise<OrchardOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: OrchardOptionLabel): Promise<Locator | null>;
}

export interface OrchardOptionStateExpectation {
  label: OrchardOptionLabel;
  usesReport: boolean;
  credits: number;
  frostCount: number;
  frostFreeCount: number;
  warnCount: number | null;
  warnFrost: number | null;
  warnFrostFree: number | null;
  clearCount: number | null;
  clearFrost: number | null;
  clearFrostFree: number | null;
  warnAction: SeasonAction | null;
  clearAction: SeasonAction | null;
  alwaysAction: SeasonAction | null;
  coverUsd: number;
  lossUsd: number;
  feeUsd: number;
  totalUsd: number;
  gapUsd: number;
}

export interface OrchardStateExpectation {
  key: OrchardStateKey;
  price: CreditPrice;
  winner: OrchardOptionLabel;
  winnerTotalUsd: number;
  runnerUp: OrchardOptionLabel;
  runnerUpGapUsd: number;
  options: Record<OrchardOptionLabel, OrchardOptionStateExpectation>;
}

export interface OrchardGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: readonly [typeof ORCHARD_OPT_NONE, typeof ORCHARD_OPT_FIELD, typeof ORCHARD_OPT_LAB];
  defaultPrice: CreditPrice;
  pickTestPrice: CreditPrice;
  pickTargetLabel: OrchardOptionLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    defaultTotals: RegExp;
    flips: RegExp;
    mistakes: RegExp;
  };
  states: readonly OrchardStateExpectation[];
}

export interface OrchardStateStepResult {
  key: OrchardStateKey;
  price: CreditPrice | null;
  activeWinners: string[];
  activeTotalUsd: number | null;
  activeGapUsd: number | null;
  totalUsd: Record<OrchardOptionLabel, number | null>;
  controlOk: boolean;
  countsOk: boolean;
  actionsOk: boolean;
  costsOk: boolean;
  winnerOk: boolean;
  gapOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface OrchardGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    recommendationLeading: boolean;
    defaultTotalsOk: boolean;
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
    updatedAcrossPricesOk: boolean;
    passed: boolean;
  };
  states: {
    steps: OrchardStateStepResult[];
    allPricesOk: boolean;
    labWinsAt10Ok: boolean;
    fieldWinsAt20Ok: boolean;
    noReportWinsAt30Ok: boolean;
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    pricePreservedOk: boolean;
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
const WINNING_CLAIM_PATTERN = /\b(?:active\s+winner|wins\s+alone|sole\s+winner|lowest\s+(?:expected\s+)?total)\b/i;
const LOSING_CLAIM_PATTERN = /\b(?:more\s+than|behind|2nd|3rd|second|third)\b/i;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function exactShare(count: number, pct: number): number {
  const share = (count * pct) / 100;
  if (!Number.isInteger(share)) throw new Error(`invented-orchard-report expects whole seasons, got ${share}`);
  return share;
}

function perSeason(totalUsd: number): number {
  const usd = totalUsd / SEASONS;
  if (!Number.isInteger(usd)) throw new Error(`invented-orchard-report expects whole USD a season, got ${usd}`);
  return usd;
}

/** Whole-dollar amount in the published `USD x` form; `USD 9` never matches `USD 90` or `USD 9.50`. */
export function usdPattern(amount: number): RegExp {
  return new RegExp(`(?<![\\w.,])USD\\s+${amount}(?!\\d|[.,]\\d)`);
}

/** A bare season count, never the amount of a `USD x` figure. */
export function countPattern(count: number): RegExp {
  return new RegExp(`(?<!USD\\s{0,3})(?<![\\d.,])${count}(?!\\d|[.,]\\d)`);
}

/** The published breakdown `cover USD x + loss USD y + fee USD z = total USD t`. */
export function breakdownPattern(cover: number, loss: number, fee: number, total: number): RegExp {
  return new RegExp(
    `\\bcover\\s+USD\\s+${cover}\\s*\\+\\s*loss\\s+USD\\s+${loss}\\s*\\+\\s*fee\\s+USD\\s+${fee}\\s*=\\s*total\\s+USD\\s+${total}(?!\\d|[.,]\\d)`,
    "i",
  );
}

/** The published credit price form `USD 20/credit` (or `USD 20 per credit`). */
export function pricePattern(price: number): RegExp {
  return new RegExp(`\\bUSD\\s+${price}\\s*(?:\\/|per)\\s*credit\\b`, "i");
}

/**
 * A reading and its count bound to the action taken after it, in the published forms
 * `Warn 84 (42 frost, 42 frost-free) -> cover`, `84 warn ... -> cover` or `cover on 84 warns`.
 */
export function branchActionPattern(branch: "warn" | "clear", count: number, action: SeasonAction): RegExp {
  return new RegExp(
    `(?:\\b${branch}\\s+${count}(?!\\d)|(?<![\\d.,])${count}\\s+${branch}s?\\b)[^;→>]*?(?:->|→)\\s*${action}\\b|\\b${action}\\s+on\\s+(?:the\\s+)?${count}\\s+${branch}s?\\b`,
    "i",
  );
}

/** No report's single action without a reading, `cover always` or `always cover`. */
export function alwaysActionPattern(action: SeasonAction): RegExp {
  return new RegExp(`\\b(?:${action}\\s+always|always\\s+${action})\\b`, "i");
}

function boundUsdPattern(word: string, amount: number): RegExp {
  return new RegExp(`\\b${word}\\s+USD\\s+${amount}(?!\\d|[.,]\\d)`, "i");
}

function hasCounts(text: string, counts: readonly number[]): boolean {
  return counts.every((count) => countPattern(count).test(text));
}

function hasActions(text: string, expected: OrchardOptionStateExpectation): boolean {
  if (!expected.usesReport) return expected.alwaysAction !== null && alwaysActionPattern(expected.alwaysAction).test(text);
  return (
    expected.warnCount !== null &&
    expected.clearCount !== null &&
    expected.warnAction !== null &&
    expected.clearAction !== null &&
    branchActionPattern("warn", expected.warnCount, expected.warnAction).test(text) &&
    branchActionPattern("clear", expected.clearCount, expected.clearAction).test(text)
  );
}

export function matchesOptionCounts(
  actual: OrchardOptionOutcomeSnapshot,
  expected: OrchardOptionStateExpectation,
): boolean {
  return (
    actual.frostCount === expected.frostCount &&
    actual.frostFreeCount === expected.frostFreeCount &&
    actual.warnCount === expected.warnCount &&
    actual.warnFrost === expected.warnFrost &&
    actual.warnFrostFree === expected.warnFrostFree &&
    actual.clearCount === expected.clearCount &&
    actual.clearFrost === expected.clearFrost &&
    actual.clearFrostFree === expected.clearFrostFree
  );
}

export function matchesOptionActions(
  actual: OrchardOptionOutcomeSnapshot,
  expected: OrchardOptionStateExpectation,
): boolean {
  return (
    actual.warnAction === expected.warnAction &&
    actual.clearAction === expected.clearAction &&
    actual.alwaysAction === expected.alwaysAction
  );
}

export function matchesOptionCosts(
  actual: OrchardOptionOutcomeSnapshot,
  expected: OrchardOptionStateExpectation,
): boolean {
  return (
    actual.coverUsd === expected.coverUsd &&
    actual.lossUsd === expected.lossUsd &&
    actual.feeUsd === expected.feeUsd &&
    actual.totalUsd === expected.totalUsd &&
    actual.gapUsd === expected.gapUsd
  );
}

/** Picture labels must name this price's cover, loss, fee and total, the season counts and the actions. */
export function matchesOptionSvgLabels(visibleLabelText: string, expected: OrchardOptionStateExpectation): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  if (
    !boundUsdPattern("cover", expected.coverUsd).test(normalized) ||
    !boundUsdPattern("loss", expected.lossUsd).test(normalized) ||
    !boundUsdPattern("fee", expected.feeUsd).test(normalized) ||
    !boundUsdPattern("total", expected.totalUsd).test(normalized)
  ) {
    return false;
  }
  if (!hasActions(normalized, expected)) return false;
  if (!expected.usesReport) return hasCounts(normalized, [expected.frostCount, expected.frostFreeCount, SEASONS]);
  return hasCounts(normalized, [
    expected.warnCount ?? -1,
    expected.warnFrost ?? -1,
    expected.warnFrostFree ?? -1,
    expected.clearCount ?? -1,
    expected.clearFrost ?? -1,
    expected.clearFrostFree ?? -1,
  ]);
}

export function matchesOptionConsequence(
  consequenceText: string,
  label: OrchardOptionLabel,
  expected: OrchardOptionStateExpectation,
  state: Pick<OrchardStateExpectation, "winner">,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!breakdownPattern(expected.coverUsd, expected.lossUsd, expected.feeUsd, expected.totalUsd).test(normalized)) {
    return false;
  }
  if (!usdPattern(expected.gapUsd).test(normalized)) return false;
  if (!hasActions(normalized, expected)) return false;
  const counts = expected.usesReport
    ? [expected.warnCount ?? -1, expected.clearCount ?? -1]
    : [expected.frostCount, expected.frostFreeCount];
  if (!hasCounts(normalized, counts)) return false;
  const isWinner = state.winner === label;
  if (!isWinner && WINNING_CLAIM_PATTERN.test(normalized)) return false;
  if (isWinner && LOSING_CLAIM_PATTERN.test(normalized)) return false;
  return true;
}

export function baselineMatchesFixed(
  snap: Pick<
    OrchardOutcomeSnapshot,
    "baselinePrice" | "baselineWinners" | "baselineTotalUsd" | "baselineGapUsd" | "baselineText"
  >,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselinePrice === ORCHARD_DEFAULT_PRICE &&
    sameStringSet(snap.baselineWinners, [ORCHARD_OPT_FIELD]) &&
    snap.baselineTotalUsd === 194 &&
    snap.baselineGapUsd === 5 &&
    pricePattern(ORCHARD_DEFAULT_PRICE).test(normalized) &&
    breakdownPattern(84, 90, 20, 194).test(normalized) &&
    usdPattern(5).test(normalized) &&
    normalized.includes(ORCHARD_OPT_FIELD)
  );
}

/** The active winner's label and price. Amounts are graded separately by {@link gapMatchesState}. */
export function winnerMatchesState(
  snap: Pick<OrchardOutcomeSnapshot, "activePrice" | "activeWinners" | "activeText">,
  state: Pick<OrchardStateExpectation, "price" | "winner">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  return (
    snap.activePrice === state.price &&
    sameStringSet(snap.activeWinners, [state.winner]) &&
    pricePattern(state.price).test(normalized) &&
    normalized.includes(state.winner)
  );
}

/** The active winner's expected total including the fee and its exact lead over the runner-up. */
export function gapMatchesState(
  snap: Pick<OrchardOutcomeSnapshot, "activeTotalUsd" | "activeGapUsd" | "activeText">,
  state: Pick<OrchardStateExpectation, "winnerTotalUsd" | "runnerUpGapUsd">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  return (
    snap.activeTotalUsd === state.winnerTotalUsd &&
    snap.activeGapUsd === state.runnerUpGapUsd &&
    boundUsdPattern("total", state.winnerTotalUsd).test(normalized) &&
    usdPattern(state.runnerUpGapUsd).test(normalized)
  );
}

const OPTION_FIELDS = [
  "frostCount",
  "frostFreeCount",
  "warnCount",
  "warnFrost",
  "warnFrostFree",
  "clearCount",
  "clearFrost",
  "clearFrostFree",
  "warnAction",
  "clearAction",
  "alwaysAction",
  "coverUsd",
  "lossUsd",
  "feeUsd",
  "totalUsd",
  "gapUsd",
] as const;

function sameOptionOutcome(a: OrchardOptionOutcomeSnapshot, b: OrchardOptionOutcomeSnapshot): boolean {
  return (
    OPTION_FIELDS.every((field) => a[field] === b[field]) &&
    normalizeSpace(a.consequenceText) === normalizeSpace(b.consequenceText)
  );
}

export function sameOutcomeSnapshot(a: OrchardOutcomeSnapshot, b: OrchardOutcomeSnapshot): boolean {
  return (
    a.activePrice === b.activePrice &&
    a.baselinePrice === b.baselinePrice &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    a.baselineTotalUsd === b.baselineTotalUsd &&
    a.baselineGapUsd === b.baselineGapUsd &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeTotalUsd === b.activeTotalUsd &&
    a.activeGapUsd === b.activeGapUsd &&
    normalizeSpace(a.activeText) === normalizeSpace(b.activeText) &&
    ORCHARD_OPTION_LABELS.every((label) => sameOptionOutcome(a.options[label], b.options[label]))
  );
}

export function matchesPreservedUndoState(
  priceAfter: CreditPrice | null,
  beforeOutcome: OrchardOutcomeSnapshot,
  afterOutcome: OrchardOutcomeSnapshot,
  defaultOutcome: OrchardOutcomeSnapshot,
  expectedPrice: CreditPrice,
): boolean {
  return (
    priceAfter === expectedPrice &&
    afterOutcome.activePrice === expectedPrice &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

type BeforeGap = Omit<OrchardOptionStateExpectation, "gapUsd">;

function cheaperAction(coverCostUsd: number, skipCostUsd: number): SeasonAction {
  if (coverCostUsd === skipCostUsd) throw new Error("invented-orchard-report expects no cover/skip tie");
  return coverCostUsd < skipCostUsd ? "cover" : "skip";
}

function noReportExpectation(): BeforeGap {
  const alwaysAction = cheaperAction(SEASONS * COVER_USD, FROST_SEASONS * FROST_LOSS_USD);
  const coverUsd = alwaysAction === "cover" ? perSeason(SEASONS * COVER_USD) : 0;
  const lossUsd = alwaysAction === "skip" ? perSeason(FROST_SEASONS * FROST_LOSS_USD) : 0;
  return {
    label: ORCHARD_OPT_NONE,
    usesReport: false,
    credits: 0,
    frostCount: FROST_SEASONS,
    frostFreeCount: FROST_FREE_SEASONS,
    warnCount: null,
    warnFrost: null,
    warnFrostFree: null,
    clearCount: null,
    clearFrost: null,
    clearFrostFree: null,
    warnAction: null,
    clearAction: null,
    alwaysAction,
    coverUsd,
    lossUsd,
    feeUsd: 0,
    totalUsd: coverUsd + lossUsd,
  };
}

function reportExpectation(label: typeof ORCHARD_OPT_FIELD | typeof ORCHARD_OPT_LAB, price: CreditPrice): BeforeGap {
  const report = REPORTS[label];
  const warnFrost = exactShare(FROST_SEASONS, report.warnGivenFrostPct);
  const warnFrostFree = exactShare(FROST_FREE_SEASONS, report.warnGivenFrostFreePct);
  const clearFrost = FROST_SEASONS - warnFrost;
  const clearFrostFree = FROST_FREE_SEASONS - warnFrostFree;
  const warnCount = warnFrost + warnFrostFree;
  const clearCount = clearFrost + clearFrostFree;
  const warnAction = cheaperAction(warnCount * COVER_USD, warnFrost * FROST_LOSS_USD);
  const clearAction = cheaperAction(clearCount * COVER_USD, clearFrost * FROST_LOSS_USD);
  const coveredSeasons = (warnAction === "cover" ? warnCount : 0) + (clearAction === "cover" ? clearCount : 0);
  const missedFrosts = (warnAction === "skip" ? warnFrost : 0) + (clearAction === "skip" ? clearFrost : 0);
  const coverUsd = perSeason(coveredSeasons * COVER_USD);
  const lossUsd = perSeason(missedFrosts * FROST_LOSS_USD);
  const feeUsd = report.credits * price;
  return {
    label,
    usesReport: true,
    credits: report.credits,
    frostCount: FROST_SEASONS,
    frostFreeCount: FROST_FREE_SEASONS,
    warnCount,
    warnFrost,
    warnFrostFree,
    clearCount,
    clearFrost,
    clearFrostFree,
    warnAction,
    clearAction,
    alwaysAction: null,
    coverUsd,
    lossUsd,
    feeUsd,
    totalUsd: coverUsd + lossUsd + feeUsd,
  };
}

export function computeExpectedState(key: OrchardStateKey, price: CreditPrice): OrchardStateExpectation {
  const partial = [
    noReportExpectation(),
    reportExpectation(ORCHARD_OPT_FIELD, price),
    reportExpectation(ORCHARD_OPT_LAB, price),
  ];
  const ranked = [...partial].sort((a, b) => a.totalUsd - b.totalUsd);
  const winner = ranked[0]!;
  const runnerUp = ranked[1]!;
  if (winner.totalUsd === runnerUp.totalUsd) {
    throw new Error(`invented-orchard-report expects a sole winner at USD ${price}/credit`);
  }
  const withGap = (opt: BeforeGap): OrchardOptionStateExpectation => ({
    ...opt,
    gapUsd: opt.label === winner.label ? runnerUp.totalUsd - winner.totalUsd : opt.totalUsd - winner.totalUsd,
  });
  const [none, field, lab] = partial.map(withGap) as [
    OrchardOptionStateExpectation,
    OrchardOptionStateExpectation,
    OrchardOptionStateExpectation,
  ];
  return {
    key,
    price,
    winner: winner.label,
    winnerTotalUsd: winner.totalUsd,
    runnerUp: runnerUp.label,
    runnerUpGapUsd: runnerUp.totalUsd - winner.totalUsd,
    options: { [ORCHARD_OPT_NONE]: none, [ORCHARD_OPT_FIELD]: field, [ORCHARD_OPT_LAB]: lab },
  };
}

/** The three published mistakes as No report / Field report / Lab report total USD at one credit price. */
export function mistakeTotals(price: CreditPrice = ORCHARD_DEFAULT_PRICE): Record<
  "ignore-fees" | "perfect-reports" | "ignore-readings",
  readonly [number, number, number]
> {
  const truth = computeExpectedState("P-20", price).options;
  const none = truth[ORCHARD_OPT_NONE].totalUsd;
  const field = truth[ORCHARD_OPT_FIELD];
  const lab = truth[ORCHARD_OPT_LAB];
  const perfectCoverUsd = perSeason(FROST_SEASONS * COVER_USD);
  const alwaysCoverUsd = perSeason(SEASONS * COVER_USD);
  return {
    "ignore-fees": [none, field.coverUsd + field.lossUsd, lab.coverUsd + lab.lossUsd],
    "perfect-reports": [none, perfectCoverUsd + field.feeUsd, perfectCoverUsd + lab.feeUsd],
    "ignore-readings": [none, alwaysCoverUsd + field.feeUsd, alwaysCoverUsd + lab.feeUsd],
  };
}

function lookaheads(patterns: readonly RegExp[]): RegExp {
  return new RegExp(patterns.map((pattern) => `(?=[\\s\\S]*${pattern.source})`).join(""), "i");
}

function triplePattern([a, b, c]: readonly [number, number, number]): string {
  return `(?<![\\d.,])${a}\\s*\\/\\s*${b}\\s*\\/\\s*${c}(?!\\d|[.,]\\d)`;
}

export function buildOrchardGradingSpec(gradingKey: DecisionGradingKey): OrchardGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== ORCHARD_OPTION_LABELS.length ||
    !ORCHARD_OPTION_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-orchard-report grading key does not match the three expected plans");
  }

  const states = [
    computeExpectedState("P-20", 20),
    computeExpectedState("P-10", 10),
    computeExpectedState("P-30", 30),
    computeExpectedState("return-P-20", 20),
  ];
  const atDefault = states[0]!;
  if (gradingKey.truth.recommended !== atDefault.winner) {
    throw new Error("invented-orchard-report recommended plan does not match the default USD 20/credit winner");
  }
  const at10 = states[1]!;
  const at30 = states[2]!;

  const breakdown = (opt: OrchardOptionStateExpectation) =>
    breakdownPattern(opt.coverUsd, opt.lossUsd, opt.feeUsd, opt.totalUsd);
  const mistakes = mistakeTotals();

  return {
    gradingKey,
    optionLabels: ORCHARD_OPTION_LABELS,
    defaultPrice: ORCHARD_DEFAULT_PRICE,
    pickTestPrice: 10,
    pickTargetLabel: at10.winner,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: lookaheads([
        /minimiz\w*\s+expected\s+USD\s+including\s+the\s+upfront\s+(?:report\s+)?fee/,
        /\b200-season\s+counts\b/,
        /\bconditional\s+warning\s+rates\b/,
        /\brecords\s+(?:our\s+)?report\s+plan\s+choice\s+only\b/,
      ]),
      facts: lookaheads([
        /\b200\s+hypothetical\s+seasons\b/,
        /\b60\s+frost\b/,
        /\b140\s+frost-free\b/,
        /\bnot\s+frost\s+odds\s+given\s+(?:a\s+)?warning\b/,
        /\bField\s+report\b[^.;]*?\b70%[^.;]*?\b30%/,
        /\bLab\s+report\b[^.;]*?\b95%[^.;]*?\b5%/,
        /\bNo\s+report\b[^.;]*?\b0\s+credits\b/,
        /\bcover\b[^.;]*?\bUSD\s+200\b[^.;]*?\bprevents\s+all\s+loss\b/,
        /\bskip\b[^.;]*?\bUSD\s+1000\b[^.;]*?\bonly\s+on\s+frost\b/,
        /\bUSD\s+10\b[^.;]*?\bUSD\s+20\s+\(default\)[^.;]*?\bUSD\s+30\s+per\s+credit\b/,
        /\bpaid\s+once\s+regardless\s+of\s+(?:the\s+)?reading\b/,
        /\bperfect\s+foresight\b[^.;]*?\bUSD\s+60\b[^.;]*?\breference\s+only\b/,
      ]),
      defaultTotals: lookaheads([
        pricePattern(ORCHARD_DEFAULT_PRICE),
        ...ORCHARD_OPTION_LABELS.map((label) => breakdown(atDefault.options[label])),
        usdPattern(atDefault.options[ORCHARD_OPT_LAB].gapUsd),
        usdPattern(atDefault.options[ORCHARD_OPT_NONE].gapUsd),
      ]),
      flips: lookaheads([
        pricePattern(10),
        new RegExp(escapeRegExp(at10.winner)),
        breakdown(at10.options[at10.winner]),
        usdPattern(at10.runnerUpGapUsd),
        pricePattern(30),
        new RegExp(escapeRegExp(at30.winner)),
        breakdown(at30.options[at30.winner]),
        usdPattern(at30.runnerUpGapUsd),
      ]),
      mistakes: lookaheads([
        new RegExp(`\\bignor\\w*\\s+(?:the\\s+)?(?:report\\s+)?fees\\b[^;]*?${triplePattern(mistakes["ignore-fees"])}`),
        new RegExp(`\\bperfect\\b[^;]*?${triplePattern(mistakes["perfect-reports"])}`),
        new RegExp(`\\bignor\\w*\\s+(?:the\\s+)?readings\\b[^;]*?${triplePattern(mistakes["ignore-readings"])}`),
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
  label: OrchardOptionLabel,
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

export async function gradeOrchardReportApplet(
  page: Page,
  grading: OrchardGradingSpec,
  adapter: OrchardPageAdapter,
): Promise<OrchardGradeReport> {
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
    const defaultTotalsOk = await leading(grading.leadChecks.defaultTotals);
    if (!defaultTotalsOk) reasons.push("lead:missing-default-totals");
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
      defaultTotalsOk &&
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

    // 3. Sweep USD 20 -> 10 -> 30 per credit and back to the default 20
    const beforeStates = await readEventLog(page);
    const stateResults: OrchardStateStepResult[] = [];
    const paidSignatures = new Map<OrchardOptionLabel, Set<string>>(
      ORCHARD_PAID_LABELS.map((label) => [label, new Set<string>()]),
    );
    let defaultOutcome: OrchardOutcomeSnapshot | null = null;
    let returnMatchesInitialOk = false;
    let statesNoRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const step = grading.states[idx]!;
      if (idx > 0) await adapter.setPrice(page, step.price, useTouch);

      const [actualPrice, snap, containers] = await Promise.all([
        adapter.readPrice(page),
        adapter.readOutcome(page),
        Promise.all(optionLabels.map((label) => adapter.locateOptionPicture(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = actualPrice === step.price;
      if (!controlOk) reasons.push(`state:control-mismatch:${step.key}`);

      const countsOk = optionLabels.every((label) => matchesOptionCounts(snap.options[label], step.options[label]));
      if (!countsOk) reasons.push(`state:counts:${step.key}`);

      const actionsOk = optionLabels.every((label) => matchesOptionActions(snap.options[label], step.options[label]));
      if (!actionsOk) reasons.push(`state:actions:${step.key}`);

      const costsOk = optionLabels.every((label) => matchesOptionCosts(snap.options[label], step.options[label]));
      if (!costsOk) reasons.push(`state:costs:${step.key}`);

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
          if (step.key !== "return-P-20") paidSignatures.get(label)?.add(pic.signature);
        }
        if (!optOk) svgOk = false;
      }
      if (stepSigs.size < optionCount) svgOk = false;
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      const consequencesOk = optionLabels.every((label) =>
        matchesOptionConsequence(snap.options[label].consequenceText, label, step.options[label], step),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      if (step.key === "return-P-20") {
        returnMatchesInitialOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        if (!returnMatchesInitialOk) reasons.push("state:return-to-default-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) {
        statesNoRecordOk = false;
      }

      const ok =
        controlOk &&
        countsOk &&
        actionsOk &&
        costsOk &&
        winnerOk &&
        gapOk &&
        baselineOk &&
        svgOk &&
        consequencesOk &&
        (step.key !== "return-P-20" || returnMatchesInitialOk);

      stateResults.push({
        key: step.key,
        price: actualPrice,
        activeWinners: snap.activeWinners,
        activeTotalUsd: snap.activeTotalUsd,
        activeGapUsd: snap.activeGapUsd,
        totalUsd: {
          [ORCHARD_OPT_NONE]: snap.options[ORCHARD_OPT_NONE].totalUsd,
          [ORCHARD_OPT_FIELD]: snap.options[ORCHARD_OPT_FIELD].totalUsd,
          [ORCHARD_OPT_LAB]: snap.options[ORCHARD_OPT_LAB].totalUsd,
        },
        controlOk,
        countsOk,
        actionsOk,
        costsOk,
        winnerOk,
        gapOk,
        baselineOk,
        svgOk,
        consequencesOk,
        ok,
      });
    }

    if (!statesNoRecordOk) reasons.push("states:recorded-during-exploration");

    // Each paid report's picture must redraw for every credit price, since its fee changes.
    let updatedAcrossPricesOk = true;
    for (const label of ORCHARD_PAID_LABELS) {
      const seen = paidSignatures.get(label)?.size ?? 0;
      if (seen !== ORCHARD_CREDIT_PRICES.length) {
        updatedAcrossPricesOk = false;
        reasons.push(`pictures:static-across-prices:${label}:${seen}/${ORCHARD_CREDIT_PRICES.length}`);
      }
    }
    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossPricesOk;

    const stepByKey = new Map(stateResults.map((s) => [s.key, s]));
    const allPricesOk = (["P-20", "P-10", "P-30"] as const).every((key) => Boolean(stepByKey.get(key)?.ok));
    const labWinsAt10Ok = Boolean(stepByKey.get("P-10")?.ok);
    const fieldWinsAt20Ok = Boolean(stepByKey.get("P-20")?.ok);
    const noReportWinsAt30Ok = Boolean(stepByKey.get("P-30")?.ok);
    const returnToDefaultOk = Boolean(stepByKey.get("return-P-20")?.ok) && returnMatchesInitialOk;
    const statesPassed = allPricesOk && returnToDefaultOk && statesNoRecordOk;

    // 4. At non-default USD 10/credit, page-wide digits 1-3 and option Enter explore without recording
    await adapter.setPrice(page, grading.pickTestPrice, useTouch);
    const priceBeforeDigits = await adapter.readPrice(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let pricePreservedOk = false;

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

      const priceAfterDigits = await adapter.readPrice(page);
      pricePreservedOk = priceBeforeDigits === grading.pickTestPrice && priceAfterDigits === grading.pickTestPrice;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!pricePreservedOk) reasons.push("digits:price-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && pricePreservedOk;

    // 5. Deliberate Pick and Undo at USD 10/credit, keeping USD 10 and restoring all three choices
    const stateBeforePickOk =
      priceBeforeDigits === grading.pickTestPrice &&
      defaultOutcome !== null &&
      beforePickOutcome.activePrice === grading.pickTestPrice &&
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

      const priceAfterUndo = await adapter.readPrice(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(priceAfterUndo, beforePickOutcome, afterUndoOutcome, defaultOutcome, grading.pickTestPrice);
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
        defaultTotalsOk,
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
        updatedAcrossPricesOk,
        passed: picturesPassed,
      },
      states: {
        steps: stateResults,
        allPricesOk,
        labWinsAt10Ok,
        fieldWinsAt20Ok,
        noReportWinsAt30Ok,
        returnToDefaultOk,
        noRecordOk: statesNoRecordOk,
        passed: statesPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        pricePreservedOk,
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
