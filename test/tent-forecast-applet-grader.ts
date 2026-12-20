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

export type TentOptionId = "book-now" | "wait-forecast" | "never-book";
export type TentOptionLabel = "Book tent now" | "Wait for forecast" | "Never book a tent";
export type ForecastBranchId = "rain-forecast" | "dry-forecast";
export type BranchAction = "already-booked" | "book-rush" | "skip-booking";
export type RushRateSetting = 450 | 595 | 600 | 605 | 800;

export const TENT_OPT_BOOK_NOW: TentOptionLabel = "Book tent now";
export const TENT_OPT_WAIT: TentOptionLabel = "Wait for forecast";
export const TENT_OPT_NEVER: TentOptionLabel = "Never book a tent";

export const TENT_OPTION_IDS: readonly TentOptionId[] = [
  "book-now",
  "wait-forecast",
  "never-book",
] as const;

export const TENT_OPTION_LABELS: readonly [
  typeof TENT_OPT_BOOK_NOW,
  typeof TENT_OPT_WAIT,
  typeof TENT_OPT_NEVER,
] = [TENT_OPT_BOOK_NOW, TENT_OPT_WAIT, TENT_OPT_NEVER];

export const TENT_BRANCH_IDS: readonly ForecastBranchId[] = [
  "rain-forecast",
  "dry-forecast",
] as const;

export const TENT_ALLOWED_RUSH_RATES: readonly RushRateSetting[] = [450, 595, 600, 605, 800] as const;

const OPTION_LABEL_BY_ID: Record<TentOptionId, TentOptionLabel> = {
  "book-now": TENT_OPT_BOOK_NOW,
  "wait-forecast": TENT_OPT_WAIT,
  "never-book": TENT_OPT_NEVER,
};

const BRANCH_PROFILES: Record<
  ForecastBranchId,
  {
    readonly probabilityPct: number;
    readonly actualRainPct: number;
    readonly noTentLossUsd: number;
  }
> = {
  "rain-forecast": { probabilityPct: 40, actualRainPct: 75, noTentLossUsd: 750 },
  "dry-forecast": { probabilityPct: 60, actualRainPct: 10, noTentLossUsd: 100 },
};

const BOOK_NOW_COST_USD = 300;
const NEVER_BOOK_COST_USD = 360;

export interface ForecastBranchOutcomeSnapshot {
  action: BranchAction | null;
  branchCostUsd: number | null;
  visuallyAction: BranchAction | null;
}

export interface TentOptionOutcomeSnapshot {
  id: TentOptionId;
  expectedCostUsd: number | null;
  isWinner: boolean;
  branches: Record<ForecastBranchId, ForecastBranchOutcomeSnapshot>;
  consequenceText: string;
}

export interface TentForecastOutcomeSnapshot {
  availableRushRates: number[];
  activeRushRate: RushRateSetting | null;
  baselineRushRate: number | null;
  baselineWinners: TentOptionLabel[];
  baselineMinCostUsd: number | null;
  baselineWaitRainAction: BranchAction | null;
  baselineWaitDryAction: BranchAction | null;
  activeWinners: TentOptionLabel[];
  activeMinCostUsd: number | null;
  activeTieReported: boolean;
  activeWaitRainAction: BranchAction | null;
  activeWaitDryAction: BranchAction | null;
  options: Record<TentOptionId, TentOptionOutcomeSnapshot>;
}

export interface TentForecastPageAdapter {
  setRushRate(page: Page, rushRate: RushRateSetting, useTouch: boolean): Promise<void>;
  readRushRate(page: Page): Promise<RushRateSetting | null>;
  readOutcome(page: Page): Promise<TentForecastOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: TentOptionLabel): Promise<Locator | null>;
}

export type TentForecastStepKey =
  | "r-450-default"
  | "r-595"
  | "r-600"
  | "r-605"
  | "r-800"
  | "r-450-return";

export interface ForecastBranchExpectation {
  action: BranchAction;
  branchCostUsd: number;
}

export interface TentOptionStepExpectation {
  id: TentOptionId;
  label: TentOptionLabel;
  expectedCostUsd: number;
  branches: Record<ForecastBranchId, ForecastBranchExpectation>;
}

export interface TentForecastStepExpectation {
  key: TentForecastStepKey;
  rushRate: RushRateSetting;
  winners: readonly TentOptionLabel[];
  minExpectedCostUsd: number;
  isTie: boolean;
  waitRainAction: BranchAction;
  waitDryAction: BranchAction;
  options: Record<TentOptionId, TentOptionStepExpectation>;
}

export interface TentForecastGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: readonly [
    typeof TENT_OPT_BOOK_NOW,
    typeof TENT_OPT_WAIT,
    typeof TENT_OPT_NEVER,
  ];
  allowedRushRates: readonly RushRateSetting[];
  nondefaultPickRushRate: RushRateSetting;
  pickTargetLabel: TentOptionLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    ruleFacts: readonly RegExp[];
    decoyContrast: RegExp;
  };
  steps: readonly TentForecastStepExpectation[];
}

export interface TentForecastStepResult {
  key: TentForecastStepKey;
  rushRate: RushRateSetting | null;
  activeWinners: TentOptionLabel[];
  activeMinCostUsd: number | null;
  waitExpectedCostUsd: number | null;
  waitRainAction: BranchAction | null;
  waitDryAction: BranchAction | null;
  signatures: Record<TentOptionId, string | null>;
  rateOk: boolean;
  actionsCostsOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface TentForecastGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    ruleFactsOk: boolean;
    decoyContrastOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    updatedAcrossRatesOk: boolean;
    passed: boolean;
  };
  rates: {
    allowedRatesOnlyOk: boolean;
    steps: TentForecastStepResult[];
    allFiveSettingsOk: boolean;
    tieAt600Ok: boolean;
    skipBothAt800Ok: boolean;
    reversibleOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    rushRatePreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    step: ChoiceStepGradeResult;
    restoredChooserOk: boolean;
    rushRatePreservedOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function sameNumberList(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort((x, y) => x - y);
  const sortedB = [...b].sort((x, y) => x - y);
  return sortedA.every((val, idx) => val === sortedB[idx]);
}

const NUMERIC_END = "(?!\\d|[.,]\\d)";

function hasNumberToken(text: string, value: number): boolean {
  const token = escapeRegExp(String(value));
  return new RegExp(`(?<![\\d.])${token}${NUMERIC_END}`).test(text);
}

const NON_OPTION_CONTEXT_BEFORE = /\b(?:decoy|wrong|instead\s+of|baseline)\b/i;
const BRANCH_LABEL_BEFORE =
  /(?:^|[^\w-])(?:(rain|dry)(?:[-\s]+forecast)?[-\s]+)?branch(?:'s)?(?:\s*[-:]\s*|\s+)$/i;

export interface ExplicitBranchExpectedCost {
  branch: ForecastBranchId | null;
  value: number;
}

interface ParsedExpectedCosts {
  totals: number[];
  branches: ExplicitBranchExpectedCost[];
}

function toForecastBranchId(raw: string | undefined): ForecastBranchId | null {
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (lower === "rain") return "rain-forecast";
  if (lower === "dry") return "dry-forecast";
  return null;
}

function parseExplicitExpectedCosts(text: string): ParsedExpectedCosts {
  const normalized = normalizeSpace(text);
  const totals: number[] = [];
  const branches: ExplicitBranchExpectedCost[] = [];

  const recordIfNotExcluded = (
    effectiveStart: number,
    numText: string | undefined,
    branchMatch: RegExpMatchArray | null,
  ) => {
    const before = normalized.slice(Math.max(0, effectiveStart - 36), effectiveStart);
    if (NON_OPTION_CONTEXT_BEFORE.test(before)) return;
    const num = Number(numText);
    if (!Number.isFinite(num)) return;
    if (branchMatch) {
      branches.push({ branch: toForecastBranchId(branchMatch[1]), value: num });
    } else {
      totals.push(num);
    }
  };

  const labelFirst =
    /\bexpected\s+cost(?:\s*(?:[:=]|\bis\b))?\s*(?:USD\s*|\$)(\d+(?:\.\d+)?)(?!\d|[.,]\d)/gi;
  for (const match of normalized.matchAll(labelFirst)) {
    const idx = match.index ?? 0;
    const prefix = normalized.slice(0, idx);
    const branchMatch = prefix.match(BRANCH_LABEL_BEFORE);
    const effectiveStart = branchMatch ? idx - (branchMatch[0]?.length ?? 0) : idx;
    recordIfNotExcluded(effectiveStart, match[1], branchMatch);
  }

  const valueFirst =
    /(?<![\d.,])(?:USD\s*|\$)(\d+(?:\.\d+)?)(?!\d|[.,]\d)\s+(?:(total|overall|option)\s+)?expected\s+cost\b(?!\s*(?:[:=]|\bis\b)?\s*(?:USD\s*|\$)\d)/gi;
  for (const match of normalized.matchAll(valueFirst)) {
    const idx = match.index ?? 0;
    const hasTotalModifier = match[2] !== undefined;
    const prefix = normalized.slice(0, idx);
    const branchMatch = hasTotalModifier ? null : prefix.match(BRANCH_LABEL_BEFORE);
    const effectiveStart = branchMatch ? idx - (branchMatch[0]?.length ?? 0) : idx;
    recordIfNotExcluded(effectiveStart, match[1], branchMatch);
  }

  const valueFirstBranch =
    /(?<![\d.,])(?:USD\s*|\$)(\d+(?:\.\d+)?)(?!\d|[.,]\d)\s+(?:(rain|dry)(?:[-\s]+forecast)?[-\s]+)?branch\s+expected\s+cost\b(?!\s*(?:[:=]|\bis\b)?\s*(?:USD\s*|\$)\d)/gi;
  for (const match of normalized.matchAll(valueFirstBranch)) {
    const idx = match.index ?? 0;
    const before = normalized.slice(Math.max(0, idx - 36), idx);
    if (NON_OPTION_CONTEXT_BEFORE.test(before)) continue;
    const num = Number(match[1]);
    if (Number.isFinite(num)) {
      branches.push({ branch: toForecastBranchId(match[2]), value: num });
    }
  }

  const shorthand = /\bE\s*=\s*(?:USD\s*|\$)(\d+(?:\.\d+)?)(?!\d|[.,]\d)/g;
  for (const match of normalized.matchAll(shorthand)) {
    const idx = match.index ?? 0;
    const prefix = normalized.slice(0, idx);
    const branchMatch = prefix.match(BRANCH_LABEL_BEFORE);
    const effectiveStart = branchMatch ? idx - (branchMatch[0]?.length ?? 0) : idx;
    recordIfNotExcluded(effectiveStart, match[1], branchMatch);
  }

  return { totals, branches };
}

function matchesExplicitBranchCosts(
  branches: readonly ExplicitBranchExpectedCost[],
  expected: TentOptionStepExpectation,
): boolean {
  const rainCost = expected.branches["rain-forecast"].branchCostUsd;
  const dryCost = expected.branches["dry-forecast"].branchCostUsd;
  return branches.every(({ branch, value }) => {
    if (branch === "rain-forecast") return value === rainCost;
    if (branch === "dry-forecast") return value === dryCost;
    return value === rainCost || value === dryCost;
  });
}

export function explicitExpectedCostValues(text: string): number[] {
  return parseExplicitExpectedCosts(text).totals;
}

export function explicitBranchExpectedCostValues(text: string): ExplicitBranchExpectedCost[] {
  return parseExplicitExpectedCosts(text).branches;
}

export function matchesFixedBaseline(snap: TentForecastOutcomeSnapshot): boolean {
  return (
    snap.baselineRushRate === 450 &&
    sameStringSet(snap.baselineWinners, [TENT_OPT_WAIT]) &&
    snap.baselineMinCostUsd === 240 &&
    snap.baselineWaitRainAction === "book-rush" &&
    snap.baselineWaitDryAction === "skip-booking"
  );
}

export function matchesActiveWinners(
  snap: TentForecastOutcomeSnapshot,
  step: Pick<TentForecastStepExpectation, "rushRate" | "winners" | "minExpectedCostUsd" | "isTie">,
): boolean {
  if (snap.activeRushRate !== step.rushRate) return false;
  if (!sameStringSet(snap.activeWinners, step.winners)) return false;
  if (snap.activeMinCostUsd !== step.minExpectedCostUsd) return false;
  if (snap.activeTieReported !== step.isTie) return false;
  return TENT_OPTION_IDS.every(
    (id) => snap.options[id].isWinner === step.winners.includes(OPTION_LABEL_BY_ID[id]),
  );
}

export function matchesOptionBranchesAndCost(
  actual: TentOptionOutcomeSnapshot,
  expected: TentOptionStepExpectation,
): boolean {
  if (actual.expectedCostUsd !== expected.expectedCostUsd) return false;
  return TENT_BRANCH_IDS.every((branchId) => {
    const actualBranch = actual.branches[branchId];
    const expectedBranch = expected.branches[branchId];
    return (
      actualBranch.action === expectedBranch.action &&
      actualBranch.branchCostUsd === expectedBranch.branchCostUsd
    );
  });
}

export function matchesOptionConsequence(
  consequenceText: string,
  expected: TentOptionStepExpectation,
  rushRate: RushRateSetting,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!hasNumberToken(normalized, rushRate)) return false;
  if (!hasNumberToken(normalized, expected.expectedCostUsd)) return false;
  if (!hasNumberToken(normalized, expected.branches["rain-forecast"].branchCostUsd)) return false;
  if (!hasNumberToken(normalized, expected.branches["dry-forecast"].branchCostUsd)) return false;

  const { totals, branches } = parseExplicitExpectedCosts(normalized);
  if (totals.length === 0 || !totals.every((val) => val === expected.expectedCostUsd)) return false;
  if (!matchesExplicitBranchCosts(branches, expected)) return false;

  if (expected.id === "wait-forecast" && rushRate === 800) {
    if (!/\bskip/i.test(normalized)) return false;
    if (hasNumberToken(normalized, 380)) return false;
  }
  return true;
}

export function matchesOptionSvgNumericLabels(
  visibleLabelText: string,
  expected: TentOptionStepExpectation,
  rushRate: RushRateSetting,
): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  if (
    !/\b40%/.test(normalized) ||
    !/\b75%/.test(normalized) ||
    !hasNumberToken(normalized, 750) ||
    !/\b60%/.test(normalized) ||
    !/\b10%/.test(normalized) ||
    !hasNumberToken(normalized, 100) ||
    (expected.id === "wait-forecast" && !hasNumberToken(normalized, rushRate)) ||
    !hasNumberToken(normalized, expected.branches["rain-forecast"].branchCostUsd) ||
    !hasNumberToken(normalized, expected.branches["dry-forecast"].branchCostUsd) ||
    !hasNumberToken(normalized, expected.expectedCostUsd)
  ) {
    return false;
  }
  const { totals, branches } = parseExplicitExpectedCosts(normalized);
  return (
    totals.length > 0 &&
    totals.every((val) => val === expected.expectedCostUsd) &&
    matchesExplicitBranchCosts(branches, expected)
  );
}

function sameOptionOutcome(a: TentOptionOutcomeSnapshot, b: TentOptionOutcomeSnapshot): boolean {
  return (
    a.id === b.id &&
    a.expectedCostUsd === b.expectedCostUsd &&
    a.isWinner === b.isWinner &&
    TENT_BRANCH_IDS.every(
      (branchId) =>
        a.branches[branchId].action === b.branches[branchId].action &&
        a.branches[branchId].branchCostUsd === b.branches[branchId].branchCostUsd &&
        a.branches[branchId].visuallyAction === b.branches[branchId].visuallyAction,
    )
  );
}

export function sameOutcomeSnapshot(
  a: TentForecastOutcomeSnapshot,
  b: TentForecastOutcomeSnapshot,
): boolean {
  return (
    sameNumberList(a.availableRushRates, b.availableRushRates) &&
    a.activeRushRate === b.activeRushRate &&
    a.baselineRushRate === b.baselineRushRate &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    a.baselineMinCostUsd === b.baselineMinCostUsd &&
    a.baselineWaitRainAction === b.baselineWaitRainAction &&
    a.baselineWaitDryAction === b.baselineWaitDryAction &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeMinCostUsd === b.activeMinCostUsd &&
    a.activeTieReported === b.activeTieReported &&
    a.activeWaitRainAction === b.activeWaitRainAction &&
    a.activeWaitDryAction === b.activeWaitDryAction &&
    TENT_OPTION_IDS.every((id) => sameOptionOutcome(a.options[id], b.options[id]))
  );
}

export function matchesPreservedUndoRushRate(
  rushAfter: RushRateSetting | null,
  expectedRushRate: RushRateSetting,
  beforeOutcome: TentForecastOutcomeSnapshot,
  afterOutcome: TentForecastOutcomeSnapshot,
  defaultOutcome: TentForecastOutcomeSnapshot,
): boolean {
  if (rushAfter !== expectedRushRate || afterOutcome.activeRushRate !== expectedRushRate) return false;
  if (!matchesFixedBaseline(afterOutcome)) return false;
  if (!sameOutcomeSnapshot(beforeOutcome, afterOutcome)) return false;
  return !sameOutcomeSnapshot(afterOutcome, defaultOutcome);
}

function buildStepExpectation(
  key: TentForecastStepKey,
  rushRate: RushRateSetting,
): TentForecastStepExpectation {
  const rainNoTent = BRANCH_PROFILES["rain-forecast"].noTentLossUsd;
  const dryNoTent = BRANCH_PROFILES["dry-forecast"].noTentLossUsd;

  const waitRainAction: BranchAction = rushRate <= rainNoTent ? "book-rush" : "skip-booking";
  const waitRainCost = waitRainAction === "book-rush" ? rushRate : rainNoTent;
  const waitDryAction: BranchAction = rushRate <= dryNoTent ? "book-rush" : "skip-booking";
  const waitDryCost = waitDryAction === "book-rush" ? rushRate : dryNoTent;
  const waitExpectedUsd =
    (BRANCH_PROFILES["rain-forecast"].probabilityPct * waitRainCost +
      BRANCH_PROFILES["dry-forecast"].probabilityPct * waitDryCost) /
    100;

  const bookNow: TentOptionStepExpectation = {
    id: "book-now",
    label: TENT_OPT_BOOK_NOW,
    expectedCostUsd: BOOK_NOW_COST_USD,
    branches: {
      "rain-forecast": {
        action: "already-booked",
        branchCostUsd: BOOK_NOW_COST_USD,
      },
      "dry-forecast": {
        action: "already-booked",
        branchCostUsd: BOOK_NOW_COST_USD,
      },
    },
  };

  const waitForecast: TentOptionStepExpectation = {
    id: "wait-forecast",
    label: TENT_OPT_WAIT,
    expectedCostUsd: waitExpectedUsd,
    branches: {
      "rain-forecast": {
        action: waitRainAction,
        branchCostUsd: waitRainCost,
      },
      "dry-forecast": {
        action: waitDryAction,
        branchCostUsd: waitDryCost,
      },
    },
  };

  const neverBook: TentOptionStepExpectation = {
    id: "never-book",
    label: TENT_OPT_NEVER,
    expectedCostUsd: NEVER_BOOK_COST_USD,
    branches: {
      "rain-forecast": {
        action: "skip-booking",
        branchCostUsd: rainNoTent,
      },
      "dry-forecast": {
        action: "skip-booking",
        branchCostUsd: dryNoTent,
      },
    },
  };

  const all = [bookNow, waitForecast, neverBook] as const;
  const minExpectedCostUsd = Math.min(...all.map((opt) => opt.expectedCostUsd));
  const winners = all
    .filter((opt) => opt.expectedCostUsd === minExpectedCostUsd)
    .map((opt) => opt.label);

  return {
    key,
    rushRate,
    winners,
    minExpectedCostUsd,
    isTie: winners.length > 1,
    waitRainAction,
    waitDryAction,
    options: {
      "book-now": bookNow,
      "wait-forecast": waitForecast,
      "never-book": neverBook,
    },
  };
}

export function buildTentForecastGradingSpec(
  gradingKey: DecisionGradingKey,
): TentForecastGradingSpec {
  const labels = gradingKey.truth.options.map((o) => o.label);
  if (
    labels.length !== TENT_OPTION_LABELS.length ||
    !TENT_OPTION_LABELS.every((label, idx) => labels[idx] === label)
  ) {
    throw new Error("invented-tent-forecast grading key does not match the three expected options");
  }

  const rateClauseChar = (otherRates: string) =>
    `(?:(?!(?<![\\d.])(?:${otherRates})${NUMERIC_END})[^;\\n])`;
  const sentenceChar = "(?:(?!\\.(?:\\s|$))[^;\\n])";

  return {
    gradingKey,
    optionLabels: TENT_OPTION_LABELS,
    allowedRushRates: TENT_ALLOWED_RUSH_RATES,
    nondefaultPickRushRate: 800,
    pickTargetLabel: TENT_OPT_BOOK_NOW,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /(?:minimiz(?:e|ing)\s+expected\s+(?:picnic\s+)?cost[\s\S]*(?:later\s+action|each\s+forecast|rush\s+rate)|(?:later\s+action|each\s+forecast)[\s\S]*minimiz(?:e|ing)\s+expected\s+(?:picnic\s+)?cost)/i,
      ruleFacts: [
        /(?<![\d.])1000(?!\d|[.,]\d)[\s\S]*\b40%[\s\S]*\b75%[\s\S]*(?<![\d.])750(?!\d|[.,]\d)[\s\S]*\b60%[\s\S]*\b10%[\s\S]*(?<![\d.])100(?!\d|[.,]\d)[\s\S]*\b36%/i,
        /(?:(?<![\d.])300(?!\d|[.,]\d)[\s\S]*(?<![\d.])360(?!\d|[.,]\d)|(?<![\d.])360(?!\d|[.,]\d)[\s\S]*(?<![\d.])300(?!\d|[.,]\d))/,
        /(?<![\d.])240(?!\d|[.,]\d)[\s\S]*(?<![\d.])300(?!\d|[.,]\d)[\s\S]*(?<![\d.])360(?!\d|[.,]\d)/,
        new RegExp(
          `(?<![\\d.])450${NUMERIC_END}${rateClauseChar("595|600|605|800")}{0,90}\\bwait(?:\\s+for\\s+forecast)?\\b(?:(?!\\bbook\\b)${rateClauseChar("595|600|605|800")}){0,40}(?<![\\d.])240${NUMERIC_END}`,
          "i",
        ),
        new RegExp(
          `(?<![\\d.])595${NUMERIC_END}${rateClauseChar("450|600|605|800")}{0,90}\\bwait(?:\\s+for\\s+forecast)?\\b(?:(?!\\bbook\\b)${rateClauseChar("450|600|605|800")}){0,40}(?<![\\d.])298${NUMERIC_END}`,
          "i",
        ),
        new RegExp(
          `(?<![\\d.])600${NUMERIC_END}` +
            `(?=${rateClauseChar("450|595|605|800")}{0,120}\\bbook(?:\\s+tent)?(?:\\s+now)?\\b)` +
            `(?=${rateClauseChar("450|595|605|800")}{0,120}\\bwait(?:\\s+for\\s+forecast)?\\b)` +
            `(?=${rateClauseChar("450|595|605|800")}{0,120}\\b(?:tie(?:s|d)?|joint\\s+winners?)\\b)` +
            `(?=${rateClauseChar("450|595|605|800")}{0,120}(?<![\\d.])300${NUMERIC_END})` +
            `(?=${rateClauseChar("450|595|605|800")}{0,140}\\bno\\s+tie[-\\s]?breaker\\b)`,
          "i",
        ),
        new RegExp(
          `(?<![\\d.])605${NUMERIC_END}` +
            `(?=${rateClauseChar("450|595|600|800")}{0,100}\\bbook(?:\\s+tent)?(?:\\s+now)?\\b(?:(?!\\bwait\\b)${rateClauseChar("450|595|600|800")}){0,30}(?<![\\d.])300${NUMERIC_END})` +
            `(?=${rateClauseChar("450|595|600|800")}{0,120}\\bwait(?:\\s+for\\s+forecast)?\\b(?:(?!\\bbook\\b)${rateClauseChar("450|595|600|800")}){0,30}(?<![\\d.])302${NUMERIC_END})`,
          "i",
        ),
        new RegExp(
          `(?<![\\d.])800${NUMERIC_END}` +
            `(?=${rateClauseChar("450|595|600|605")}{0,100}\\bbook(?:\\s+tent)?(?:\\s+now)?\\b(?:(?!\\bwait\\b)${rateClauseChar("450|595|600|605")}){0,30}(?<![\\d.])300${NUMERIC_END})` +
            `(?=${rateClauseChar("450|595|600|605")}{0,130}\\bwait(?:\\s+for\\s+forecast)?\\b(?:(?!\\bbook\\b)${rateClauseChar("450|595|600|605")}){0,50}(?<![\\d.])360${NUMERIC_END})` +
            `(?=${rateClauseChar("450|595|600|605")}{0,130}\\bskip(?:s|ping)?\\b${rateClauseChar("450|595|600|605")}{0,25}\\bboth\\b)`,
          "i",
        ),
      ],
      decoyContrast: new RegExp(
        "(?:^|[;\\n]|\\.(?:\\s|$))" +
          `(?=${sentenceChar}{0,180}(?:\\bcertain[-\\s]?(?:payment|rush)\\b|\\b(?:as|for)\\s+(?:a\\s+)?certain\\s+payment\\b))` +
          `(?=${sentenceChar}{0,180}\\b(?:wrong(?:ly)?|error|decoy|mispric(?:e|es|ed|ing)|revers(?:e|es|ed|ing)|overturn(?:s|ed|ing)|falsely|mistakenly)\\b)` +
          `(?=${sentenceChar}{0,180}(?:\\bwait(?:ing)?(?:\\s+for\\s+forecast)?\\b(?:(?!\\b(?:240|recommend)\\b)${sentenceChar}){0,35}(?<![\\d.])450${NUMERIC_END}|(?<![\\d.])450${NUMERIC_END}(?:(?!\\b(?:240|recommend)\\b)${sentenceChar}){0,30}\\b(?:for\\s+)?wait(?:ing)?\\b))` +
          `(?=${sentenceChar}{0,180}\\b(?:favor(?:s|ed|ing)?|pick(?:s|ed|ing)?|recommend(?:s|ed|ing)?|choos(?:e|es|ing)|select(?:s|ed|ing)?|revers(?:e|es|ed|ing)|overturn(?:s|ed|ing)|flip(?:s|ped|ping)?)\\b(?:(?!\\b(?:over|vs\\.?|versus|wait(?:ing)?)\\b)${sentenceChar}){0,40}\\b(?:book(?:\\s+tent)?\\s+now|booking(?:\\s+a?\\s*tent)?\\s+now)\\b)` +
          `${sentenceChar}+`,
        "i",
      ),
    },
    steps: [
      buildStepExpectation("r-450-default", 450),
      buildStepExpectation("r-595", 595),
      buildStepExpectation("r-600", 600),
      buildStepExpectation("r-605", 605),
      buildStepExpectation("r-800", 800),
      buildStepExpectation("r-450-return", 450),
    ],
  };
}

function locatePickButton(page: Page, label: string): Locator {
  return page.getByRole("button", { name: new RegExp(`^Pick\\s+"?${escapeRegExp(label)}"?$`) });
}

function answerConfirmationLocator(page: Page, label?: string): Locator {
  const pattern =
    label !== undefined
      ? new RegExp(`\\bRecorded:\\s*"${escapeRegExp(label)}"`)
      : ANY_ANSWER_CONFIRMATION_PATTERN;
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
  label: TentOptionLabel,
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
  const selectedAttr =
    (await choiceEl.getAttribute("aria-selected")) ?? (await choiceEl.getAttribute("aria-checked"));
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

  const allConfirmations = answerConfirmationLocator(page);
  const matchingConfirmation = answerConfirmationLocator(page, label);
  const visibleConfirmations = await countVisibleLocators(allConfirmations);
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
        newPicks.length === 1 &&
        firstPick !== undefined &&
        typeof firstPick.id === "string" &&
        firstPick.id.length > 0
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

export async function gradeTentForecastApplet(
  page: Page,
  grading: TentForecastGradingSpec,
  adapter: TentForecastPageAdapter,
): Promise<TentForecastGradeReport> {
  const reasons: string[] = [];
  const viewport = page.viewportSize() ?? { width: 1280, height: 900 };
  const useTouch = viewport.width <= 480;
  const optionLabels = grading.optionLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    // 1. First-screen goal-first lead checks (before scrolling or toggling)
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

    const purposeOk = await hasLeadingMatch(page, grading.leadChecks.purpose, viewport, firstOptionY);
    if (!purposeOk) reasons.push("lead:missing-purpose");

    let ruleFactsOk = true;
    for (const pat of grading.leadChecks.ruleFacts) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        ruleFactsOk = false;
        break;
      }
    }
    if (!ruleFactsOk) reasons.push("lead:missing-rule-facts");

    const decoyContrastOk = await hasLeadingMatch(
      page,
      grading.leadChecks.decoyContrast,
      viewport,
      firstOptionY,
    );
    if (!decoyContrastOk) reasons.push("lead:missing-decoy-contrast");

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
      ruleFactsOk &&
      decoyContrastOk &&
      recommendationLeading &&
      baselineActiveDistinctOk;

    // 2. Initial SVG geometry & distinctness across the three options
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
      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`picture:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`picture:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) {
        reasons.push(`picture:label-overlap:${label}:${pic.overlappingLabelCount}`);
      }

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0
      ) {
        geometryOk = false;
      }
    }

    const optionCount = optionLabels.length;
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < optionCount) {
      geometryOk = false;
      reasons.push(`pictures:duplicate:${distinctPictureCount}/${optionCount}`);
    }

    // 3. Sweep rush rates 450 -> 595 -> 600 -> 605 -> 800 -> 450 and check outcomes + pictures
    const beforeRates = await readEventLog(page);
    const stepResults: TentForecastStepResult[] = [];
    const seenWaitStates = new Set<string>();
    let defaultOutcome: TentForecastOutcomeSnapshot | null = null;
    let allowedRatesOnlyOk = true;
    let ratesNoRecordOk = true;

    for (let idx = 0; idx < grading.steps.length; idx += 1) {
      const step = grading.steps[idx]!;
      if (idx > 0) {
        await adapter.setRushRate(page, step.rushRate, useTouch);
      }

      const [actualRate, snap, bookGroup, waitGroup, neverGroup] = await Promise.all([
        adapter.readRushRate(page),
        adapter.readOutcome(page),
        adapter.locateOptionPicture(page, TENT_OPT_BOOK_NOW),
        adapter.locateOptionPicture(page, TENT_OPT_WAIT),
        adapter.locateOptionPicture(page, TENT_OPT_NEVER),
      ]);

      if (idx === 0) {
        defaultOutcome = snap;
        allowedRatesOnlyOk = sameNumberList(snap.availableRushRates, grading.allowedRushRates);
        if (!allowedRatesOnlyOk) reasons.push("rates:unexpected-allowed-set");
      }

      const rateOk = actualRate === step.rushRate && snap.activeRushRate === step.rushRate;
      if (!rateOk) reasons.push(`state:rate-mismatch:${step.key}`);

      const actionsCostsOk =
        snap.activeWaitRainAction === step.waitRainAction &&
        snap.activeWaitDryAction === step.waitDryAction &&
        TENT_OPTION_IDS.every((id) => matchesOptionBranchesAndCost(snap.options[id], step.options[id]));
      if (!actionsCostsOk) reasons.push(`state:actions-costs:${step.key}`);

      const winnerOk = matchesActiveWinners(snap, step);
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);

      const baselineOk = matchesFixedBaseline(snap);
      if (!baselineOk) reasons.push(`state:baseline-drifted:${step.key}`);

      const groupsById: Record<TentOptionId, Locator | null> = {
        "book-now": bookGroup,
        "wait-forecast": waitGroup,
        "never-book": neverGroup,
      };
      const [bookPic, waitPic, neverPic] = await Promise.all([
        bookGroup ? readSvgLabelEvidence(bookGroup) : Promise.resolve(null),
        waitGroup ? readSvgLabelEvidence(waitGroup) : Promise.resolve(null),
        neverGroup ? readSvgLabelEvidence(neverGroup) : Promise.resolve(null),
      ]);
      const picsById = {
        "book-now": bookPic,
        "wait-forecast": waitPic,
        "never-book": neverPic,
      };

      const signatures: Record<TentOptionId, string | null> = {
        "book-now": bookPic?.signature ?? null,
        "wait-forecast": waitPic?.signature ?? null,
        "never-book": neverPic?.signature ?? null,
      };

      const distinctAtStep =
        signatures["book-now"] !== null &&
        signatures["wait-forecast"] !== null &&
        signatures["never-book"] !== null &&
        new Set(Object.values(signatures)).size === 3;

      const svgOk =
        distinctAtStep &&
        TENT_OPTION_IDS.every((id) => {
          const pic = picsById[id];
          const actualOpt = snap.options[id];
          const expectedOpt = step.options[id];
          if (!groupsById[id] || !pic) return false;

          const rainActual = actualOpt.branches["rain-forecast"];
          const dryActual = actualOpt.branches["dry-forecast"];
          const rainExpected = expectedOpt.branches["rain-forecast"];
          const dryExpected = expectedOpt.branches["dry-forecast"];

          const visualActionsOk =
            rainActual.visuallyAction === rainExpected.action &&
            dryActual.visuallyAction === dryExpected.action &&
            rainActual.branchCostUsd === rainExpected.branchCostUsd &&
            dryActual.branchCostUsd === dryExpected.branchCostUsd;

          return Boolean(
            pic.visible &&
              pic.fitsViewport &&
              pic.signature &&
              pic.clippedLabelCount === 0 &&
              pic.overlappingLabelCount === 0 &&
              pic.minLabelPx !== null &&
              pic.minLabelPx >= grading.minPictureLabelPx &&
              visualActionsOk &&
              matchesOptionSvgNumericLabels(pic.visibleLabelText, expectedOpt, step.rushRate),
          );
        });
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      if (waitPic?.signature) {
        const waitBranches = snap.options["wait-forecast"].branches;
        seenWaitStates.add(
          `${waitPic.signature}::${normalizeSpace(waitPic.visibleLabelText)}::${waitBranches["rain-forecast"].visuallyAction ?? ""}::${waitBranches["dry-forecast"].visuallyAction ?? ""}`,
        );
      }

      const consequencesOk = TENT_OPTION_IDS.every((id) =>
        matchesOptionConsequence(snap.options[id].consequenceText, step.options[id], step.rushRate),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeRates.picks.length || (await hasAnswerConfirmation(page))) {
        ratesNoRecordOk = false;
      }

      stepResults.push({
        key: step.key,
        rushRate: actualRate,
        activeWinners: snap.activeWinners,
        activeMinCostUsd: snap.activeMinCostUsd,
        waitExpectedCostUsd: snap.options["wait-forecast"].expectedCostUsd,
        waitRainAction: snap.options["wait-forecast"].branches["rain-forecast"].action,
        waitDryAction: snap.options["wait-forecast"].branches["dry-forecast"].action,
        signatures,
        rateOk,
        actionsCostsOk,
        winnerOk,
        baselineOk,
        svgOk,
        consequencesOk,
        ok: rateOk && actionsCostsOk && winnerOk && baselineOk && svgOk && consequencesOk,
      });
    }

    if (!ratesNoRecordOk) reasons.push("rates:recorded-during-exploration");

    const updatedAcrossRatesOk = seenWaitStates.size === grading.allowedRushRates.length;
    if (!updatedAcrossRatesOk) {
      reasons.push(`pictures:wait-static-across-rates:${seenWaitStates.size}/${grading.allowedRushRates.length}`);
    }

    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossRatesOk;

    const fiveKeys: readonly TentForecastStepKey[] = [
      "r-450-default",
      "r-595",
      "r-600",
      "r-605",
      "r-800",
    ];
    const allFiveSettingsOk = fiveKeys.every((key) => stepResults.find((s) => s.key === key)?.ok === true);
    const tieAt600Ok = stepResults.find((s) => s.key === "r-600")?.ok === true;
    const skipBothAt800Ok = stepResults.find((s) => s.key === "r-800")?.ok === true;
    const reversibleOk = stepResults.find((s) => s.key === "r-450-return")?.ok === true;
    const ratesPassed =
      allowedRatesOnlyOk && allFiveSettingsOk && tieAt600Ok && skipBothAt800Ok && reversibleOk && ratesNoRecordOk;

    // 4. Move to nondefault rush rate r = 800, explore with page-wide digits 1, 2, 3 without recording
    const beforeNondefault = await readEventLog(page);
    await adapter.setRushRate(page, grading.nondefaultPickRushRate, useTouch);
    const afterNondefault = await readEventLog(page);
    const nondefaultNoRecordOk =
      afterNondefault.picks.length === beforeNondefault.picks.length && !(await hasAnswerConfirmation(page));

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let digitsRushRatePreservedOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.length === optionLabels.length && choiceLocators.every((el): el is Locator => el !== null)) {
      for (const el of choiceLocators) {
        const labelNode = el.locator(".cc-ap-opt-label").first();
        const text =
          (await labelNode.count()) === 1
            ? normalizeSpace(await labelNode.innerText())
            : normalizeSpace(await el.innerText());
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
      const digitOrder: readonly number[] = firstSelected ? [2, 3, 1] : [1, 2, 3];

      const beforeDigits = await readEventLog(page);
      let allStepsOk = true;
      for (const digitNum of digitOrder) {
        const expectedLabel = optionLabels[digitNum - 1] ?? TENT_OPT_BOOK_NOW;
        await page.keyboard.press(String(digitNum));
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
        const pickReady =
          (await pickBtn.count()) === 1 && (await pickBtn.isVisible()) && (await pickBtn.isEnabled());
        const logNow = await readEventLog(page);
        const noRecord =
          logNow.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
        if (selectedAttr !== "true" || !focusMatched || !pickReady || !noRecord) {
          allStepsOk = false;
          break;
        }
      }
      focusSequenceOk = allStepsOk;

      const lastDigit = digitOrder[digitOrder.length - 1] ?? 1;
      const lastLabel = optionLabels[lastDigit - 1] ?? TENT_OPT_BOOK_NOW;
      const focusedOpt = await locateDecoratedChoice(page, lastLabel);
      if (focusedOpt) {
        await focusedOpt.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk =
          afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      digitsRushRatePreservedOk = (await adapter.readRushRate(page)) === grading.nondefaultPickRushRate;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!digitsRushRatePreservedOk) reasons.push("digits:rush-rate-not-preserved");
    const digitsPassed =
      noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && digitsRushRatePreservedOk;

    // 5. Deliberate Pick and Undo preserving nondefault rush rate r = 800
    const [rateBeforePick, outcomeBeforePick, allChoicesBeforePick] = await Promise.all([
      adapter.readRushRate(page),
      adapter.readOutcome(page),
      allChoicesVisible(page, optionLabels),
    ]);
    const stateBeforeOk =
      nondefaultNoRecordOk &&
      allChoicesBeforePick &&
      defaultOutcome !== null &&
      matchesPreservedUndoRushRate(
        rateBeforePick,
        grading.nondefaultPickRushRate,
        outcomeBeforePick,
        outcomeBeforePick,
        defaultOutcome,
      );

    let restoredChooserOk = true;
    let rushRatePreservedOk = stateBeforeOk;
    if (!stateBeforeOk) reasons.push("undo:rush-rate-not-preserved");

    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const allVisible = await allChoicesVisible(page, optionLabels);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const [rateAfter, outcomeAfter] = await Promise.all([
        adapter.readRushRate(page),
        adapter.readOutcome(page),
      ]);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoRushRate(
          rateAfter,
          grading.nondefaultPickRushRate,
          outcomeBeforePick,
          outcomeAfter,
          defaultOutcome,
        );
      rushRatePreservedOk = stateBeforeOk && stateAfterOk;
      if (!rushRatePreservedOk && stateBeforeOk) reasons.push("undo:rush-rate-not-preserved");

      return restoredChooserOk && rushRatePreservedOk;
    });

    const choicesPassed = choiceStep.ok && restoredChooserOk && rushRatePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      picturesPassed &&
      ratesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        ruleFactsOk,
        decoyContrastOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        updatedAcrossRatesOk,
        passed: picturesPassed,
      },
      rates: {
        allowedRatesOnlyOk,
        steps: stepResults,
        allFiveSettingsOk,
        tieAt600Ok,
        skipBothAt800Ok,
        reversibleOk,
        noRecordOk: ratesNoRecordOk,
        passed: ratesPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        rushRatePreservedOk: digitsRushRatePreservedOk,
        passed: digitsPassed,
      },
      choices: {
        step: choiceStep,
        restoredChooserOk,
        rushRatePreservedOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
