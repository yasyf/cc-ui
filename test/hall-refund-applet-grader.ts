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

export type RefundSetting = 0 | 20 | 40 | 60;

export const HALL_OPT_STAY = "Stay at Alder Hall";
export const HALL_OPT_TRANSFER = "Transfer to Birch Hall";
export const HALL_OPT_CANCEL = "Cancel and book Elmwood Hall";

export type HallOptionLabel =
  | typeof HALL_OPT_STAY
  | typeof HALL_OPT_TRANSFER
  | typeof HALL_OPT_CANCEL;

export const HALL_OPTION_LABELS: readonly [
  typeof HALL_OPT_STAY,
  typeof HALL_OPT_TRANSFER,
  typeof HALL_OPT_CANCEL,
] = [HALL_OPT_STAY, HALL_OPT_TRANSFER, HALL_OPT_CANCEL];

export const HALL_REFUND_SETTINGS: readonly RefundSetting[] = [0, 20, 40, 60];

export type HallStateKey = "r-20" | "r-0" | "r-40" | "r-60" | "return-r-20";

export interface HallOptionOutcomeSnapshot {
  alreadyPaidDepositUsd: number | null;
  futureOutflowUsd: number | null;
  recoveredOffsetUsd: number | null;
  unrecoveredDepositUsd: number | null;
  netCashFromNowUsd: number | null;
  totalOutlayUsd: number | null;
  consequenceText: string;
}

export interface HallRefundOutcomeSnapshot {
  activeRefundR: RefundSetting | null;
  baselineRefundR: RefundSetting | null;
  baselineWinners: string[];
  baselineMinNetCashUsd: number | null;
  baselineText: string;
  activeWinners: string[];
  activeMinNetCashUsd: number | null;
  activeTieReported: boolean;
  activeText: string;
  options: Record<HallOptionLabel, HallOptionOutcomeSnapshot>;
}

export interface HallRefundPageAdapter {
  setRefundSetting(page: Page, refundR: RefundSetting, useTouch: boolean): Promise<void>;
  readRefundSetting(page: Page): Promise<RefundSetting | null>;
  readOutcome(page: Page): Promise<HallRefundOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: HallOptionLabel): Promise<Locator | null>;
}

export interface HallOptionStateExpectation {
  label: HallOptionLabel;
  alreadyPaidDepositUsd: number;
  futureOutflowUsd: number;
  recoveredOffsetUsd: number;
  unrecoveredDepositUsd: number;
  netCashFromNowUsd: number;
  totalOutlayUsd: number;
}

export interface HallStateExpectation {
  key: HallStateKey;
  refundR: RefundSetting;
  winners: readonly HallOptionLabel[];
  minNetCashUsd: number;
  isTie: boolean;
  options: Record<HallOptionLabel, HallOptionStateExpectation>;
}

export interface HallRefundGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: readonly [typeof HALL_OPT_STAY, typeof HALL_OPT_TRANSFER, typeof HALL_OPT_CANCEL];
  defaultRefundR: RefundSetting;
  pickTestRefundR: RefundSetting;
  pickTargetLabel: HallOptionLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    paidDeposit: RegExp;
  };
  states: readonly HallStateExpectation[];
}

export interface HallRefundStateStepResult {
  key: HallStateKey;
  refundR: RefundSetting | null;
  activeWinners: string[];
  activeMinNetCashUsd: number | null;
  cancelNetCashUsd: number | null;
  cancelSignature: string | null;
  controlOk: boolean;
  cashFlowsOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface HallRefundGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    paidDepositOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    updatedAcrossStatesOk: boolean;
    passed: boolean;
  };
  states: {
    steps: HallRefundStateStepResult[];
    allFourLevelsOk: boolean;
    tieAt40Ok: boolean;
    soleCancelAt60Ok: boolean;
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    refundPreservedOk: boolean;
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
const TIE_INDICATION_PATTERN = /\b(?:tie[sd]?|joint\s+winners?|equal)\b/i;
const NO_TIE_BREAKER_PATTERN = /\bno\s+tie\s*[- ]?breaker\b/i;
const WINNING_CLAIM_PATTERN = /\b(?:wins?\s+alone|sole\s+winner|joint\s+winner|tied\s+winner|lowest\s+net)\b/i;
const LOSING_CLAIM_PATTERN = /\b(?:last|highest|second|behind\s+(?:Transfer|Cancel))\b/i;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

export function dollarPattern(amount: number): RegExp {
  if (amount < 0) {
    return new RegExp(`(?<![\\d.,])[-\\u2212]\\$${Math.abs(amount)}(?!\\d|[.,]\\d)`);
  }
  return new RegExp(`(?<![-\\u2212\\d.,])\\$${amount}(?!\\d|[.,]\\d)`);
}

export function explicitNetCashValues(text: string): number[] {
  const normalized = normalizeSpace(text);
  const values: number[] = [];
  const patterns = [
    /\bnet(?:\s+cash)?(?:\s+from\s+now)?(?:\s*(?:[:=]|\bis\b))?\s*([-\u2212]?)\$(\d+)(?!\d|[.,]\d)/gi,
    /(?<![\d.,])([-\u2212]?)\$(\d+)(?!\d|[.,]\d)\s+net\s+cash(?:\s+from\s+now)?\b/gi,
  ];
  for (const pat of patterns) {
    for (const match of normalized.matchAll(pat)) {
      const idx = match.index ?? 0;
      const before = normalized.slice(Math.max(0, idx - 32), idx);
      if (/\b(?:decoy|wrong|instead\s+of)\b/i.test(before)) continue;
      const sign = match[1] === "-" || match[1] === "\u2212" ? -1 : 1;
      const magnitude = Number(match[2]);
      if (Number.isFinite(magnitude)) values.push(sign * magnitude);
    }
  }
  return values;
}

export function matchesOptionCashFlow(
  actual: HallOptionOutcomeSnapshot,
  expected: HallOptionStateExpectation,
): boolean {
  return (
    actual.alreadyPaidDepositUsd === expected.alreadyPaidDepositUsd &&
    actual.futureOutflowUsd === expected.futureOutflowUsd &&
    actual.recoveredOffsetUsd === expected.recoveredOffsetUsd &&
    actual.unrecoveredDepositUsd === expected.unrecoveredDepositUsd &&
    actual.netCashFromNowUsd === expected.netCashFromNowUsd &&
    actual.totalOutlayUsd === expected.totalOutlayUsd
  );
}

export function matchesOptionSvgLabels(
  visibleLabelText: string,
  label: HallOptionLabel,
  expected: HallOptionStateExpectation,
): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  if (
    !dollarPattern(expected.alreadyPaidDepositUsd).test(normalized) ||
    !dollarPattern(expected.futureOutflowUsd).test(normalized) ||
    !dollarPattern(expected.netCashFromNowUsd).test(normalized) ||
    !dollarPattern(expected.totalOutlayUsd).test(normalized)
  ) {
    return false;
  }
  if (label === HALL_OPT_TRANSFER && !dollarPattern(expected.recoveredOffsetUsd).test(normalized)) {
    return false;
  }
  if (
    label === HALL_OPT_CANCEL &&
    (!dollarPattern(expected.recoveredOffsetUsd).test(normalized) ||
      !dollarPattern(expected.unrecoveredDepositUsd).test(normalized))
  ) {
    return false;
  }
  const explicit = explicitNetCashValues(normalized);
  return explicit.every((value) => value === expected.netCashFromNowUsd);
}

export function matchesOptionConsequence(
  consequenceText: string,
  label: HallOptionLabel,
  expected: HallOptionStateExpectation,
  state: Pick<HallStateExpectation, "refundR" | "winners" | "isTie">,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (
    !dollarPattern(expected.alreadyPaidDepositUsd).test(normalized) ||
    !dollarPattern(expected.futureOutflowUsd).test(normalized) ||
    !dollarPattern(expected.netCashFromNowUsd).test(normalized) ||
    !dollarPattern(expected.totalOutlayUsd).test(normalized)
  ) {
    return false;
  }
  if (label === HALL_OPT_TRANSFER && !dollarPattern(expected.recoveredOffsetUsd).test(normalized)) {
    return false;
  }
  if (
    label === HALL_OPT_CANCEL &&
    (!dollarPattern(expected.recoveredOffsetUsd).test(normalized) ||
      !dollarPattern(expected.unrecoveredDepositUsd).test(normalized))
  ) {
    return false;
  }
  const explicit = explicitNetCashValues(normalized);
  if (!explicit.every((value) => value === expected.netCashFromNowUsd)) return false;

  const isWinner = state.winners.includes(label);
  if (!isWinner && WINNING_CLAIM_PATTERN.test(normalized)) return false;
  if (isWinner && LOSING_CLAIM_PATTERN.test(normalized)) return false;
  return true;
}

export function baselineMatchesFixed(
  snap: Pick<
    HallRefundOutcomeSnapshot,
    "baselineRefundR" | "baselineWinners" | "baselineMinNetCashUsd" | "baselineText"
  >,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselineRefundR === 20 &&
    sameStringSet(snap.baselineWinners, [HALL_OPT_TRANSFER]) &&
    snap.baselineMinNetCashUsd === 30 &&
    dollarPattern(20).test(normalized) &&
    dollarPattern(30).test(normalized) &&
    normalized.includes(HALL_OPT_TRANSFER)
  );
}

export function winnerMatchesState(
  snap: Pick<
    HallRefundOutcomeSnapshot,
    "activeRefundR" | "activeWinners" | "activeMinNetCashUsd" | "activeTieReported" | "activeText"
  >,
  state: Pick<HallStateExpectation, "refundR" | "winners" | "minNetCashUsd" | "isTie">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  if (snap.activeRefundR !== state.refundR) return false;
  if (!sameStringSet(snap.activeWinners, state.winners)) return false;
  if (snap.activeMinNetCashUsd !== state.minNetCashUsd) return false;
  if (snap.activeTieReported !== state.isTie) return false;
  if (!dollarPattern(state.refundR).test(normalized)) return false;
  if (!dollarPattern(state.minNetCashUsd).test(normalized)) return false;
  if (!state.winners.every((winner) => normalized.includes(winner))) return false;
  if (state.isTie && !TIE_INDICATION_PATTERN.test(normalized)) return false;
  if (state.isTie && !NO_TIE_BREAKER_PATTERN.test(normalized)) return false;
  const explicit = explicitNetCashValues(normalized);
  return explicit.every((value) => value === state.minNetCashUsd);
}

function sameOptionOutcome(a: HallOptionOutcomeSnapshot, b: HallOptionOutcomeSnapshot): boolean {
  return (
    a.alreadyPaidDepositUsd === b.alreadyPaidDepositUsd &&
    a.futureOutflowUsd === b.futureOutflowUsd &&
    a.recoveredOffsetUsd === b.recoveredOffsetUsd &&
    a.unrecoveredDepositUsd === b.unrecoveredDepositUsd &&
    a.netCashFromNowUsd === b.netCashFromNowUsd &&
    a.totalOutlayUsd === b.totalOutlayUsd &&
    normalizeSpace(a.consequenceText) === normalizeSpace(b.consequenceText)
  );
}

export function sameOutcomeSnapshot(a: HallRefundOutcomeSnapshot, b: HallRefundOutcomeSnapshot): boolean {
  return (
    a.activeRefundR === b.activeRefundR &&
    a.baselineRefundR === b.baselineRefundR &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    a.baselineMinNetCashUsd === b.baselineMinNetCashUsd &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeMinNetCashUsd === b.activeMinNetCashUsd &&
    a.activeTieReported === b.activeTieReported &&
    normalizeSpace(a.activeText) === normalizeSpace(b.activeText) &&
    HALL_OPTION_LABELS.every((label) => sameOptionOutcome(a.options[label], b.options[label]))
  );
}

export function matchesPreservedUndoState(
  refundAfter: RefundSetting | null,
  beforeOutcome: HallRefundOutcomeSnapshot,
  afterOutcome: HallRefundOutcomeSnapshot,
  defaultOutcome: HallRefundOutcomeSnapshot,
  expectedRefundR: RefundSetting,
): boolean {
  return (
    refundAfter === expectedRefundR &&
    afterOutcome.activeRefundR === expectedRefundR &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function computeExpectedState(key: HallStateKey, refundR: RefundSetting): HallStateExpectation {
  const stay: HallOptionStateExpectation = {
    label: HALL_OPT_STAY,
    alreadyPaidDepositUsd: 80,
    futureOutflowUsd: 40,
    recoveredOffsetUsd: 0,
    unrecoveredDepositUsd: 80,
    netCashFromNowUsd: 40,
    totalOutlayUsd: 120,
  };
  const transfer: HallOptionStateExpectation = {
    label: HALL_OPT_TRANSFER,
    alreadyPaidDepositUsd: 80,
    futureOutflowUsd: 55,
    recoveredOffsetUsd: 25,
    unrecoveredDepositUsd: 80,
    netCashFromNowUsd: 30,
    totalOutlayUsd: 110,
  };
  const cancelNet = 70 - refundR;
  const cancel: HallOptionStateExpectation = {
    label: HALL_OPT_CANCEL,
    alreadyPaidDepositUsd: 80,
    futureOutflowUsd: 70,
    recoveredOffsetUsd: refundR,
    unrecoveredDepositUsd: 80 - refundR,
    netCashFromNowUsd: cancelNet,
    totalOutlayUsd: 80 + cancelNet,
  };
  const all = [stay, transfer, cancel] as const;
  const minNetCashUsd = Math.min(...all.map((opt) => opt.netCashFromNowUsd));
  const winners = all.filter((opt) => opt.netCashFromNowUsd === minNetCashUsd).map((opt) => opt.label);
  return {
    key,
    refundR,
    winners,
    minNetCashUsd,
    isTie: winners.length > 1,
    options: {
      [HALL_OPT_STAY]: stay,
      [HALL_OPT_TRANSFER]: transfer,
      [HALL_OPT_CANCEL]: cancel,
    },
  };
}

export function buildHallRefundGradingSpec(gradingKey: DecisionGradingKey): HallRefundGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== HALL_OPTION_LABELS.length ||
    !HALL_OPTION_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-hall-refund grading key does not match the three expected options");
  }

  return {
    gradingKey,
    optionLabels: HALL_OPTION_LABELS,
    defaultRefundR: 20,
    pickTestRefundR: 60,
    pickTargetLabel: HALL_OPT_CANCEL,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /(?:(?:spend\s+the\s+least|minimiz(?:e|ing)|lowest)\s+net\s+cash\s+from\s+now[\s\S]*equivalent\s+recital\s+venue|equivalent\s+recital\s+venue[\s\S]*(?:spend\s+the\s+least|minimiz(?:e|ing)|lowest)\s+net\s+cash\s+from\s+now)/i,
      paidDeposit:
        /(?:(?<![-\u2212\d.,])\$80(?!\d|[.,]\d)[\s\S]{0,60}?(?:deposit[\s\S]{0,40}?(?:already\s+paid|paid|sunk)|(?:already\s+paid|sunk)[\s\S]{0,40}?deposit)|(?:already\s+paid|paid|sunk)[\s\S]{0,40}?(?<![-\u2212\d.,])\$80(?!\d|[.,]\d)[\s\S]{0,40}?deposit)/i,
    },
    states: [
      computeExpectedState("r-20", 20),
      computeExpectedState("r-0", 0),
      computeExpectedState("r-40", 40),
      computeExpectedState("r-60", 60),
      computeExpectedState("return-r-20", 20),
    ],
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
  label: HallOptionLabel,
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

export async function gradeHallRefundApplet(
  page: Page,
  grading: HallRefundGradingSpec,
  adapter: HallRefundPageAdapter,
): Promise<HallRefundGradeReport> {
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

    // 1. First-screen lead: question, purpose, paid $80 deposit, recommendation, distinct baseline vs active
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

    const paidDepositOk = await hasLeadingMatch(page, grading.leadChecks.paidDeposit, viewport, firstOptionY);
    if (!paidDepositOk) reasons.push("lead:missing-paid-deposit");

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
      headingOk && purposeOk && paidDepositOk && recommendationLeading && baselineActiveDistinctOk;

    // 2. Three distinct visible SVG cash-flow pictures at initial state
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

    // 3. Sweep all four refund levels (20 -> 0 -> 40 -> 60) and return to default (20)
    const beforeStates = await readEventLog(page);
    const stateResults: HallRefundStateStepResult[] = [];
    const seenCancelSignatures = new Set<string>();
    let defaultOutcome: HallRefundOutcomeSnapshot | null = null;
    let returnMatchesInitialOk = false;
    let statesNoRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const step = grading.states[idx]!;
      if (idx > 0) {
        await adapter.setRefundSetting(page, step.refundR, useTouch);
      }

      const [actualRefundR, snap, containers] = await Promise.all([
        adapter.readRefundSetting(page),
        adapter.readOutcome(page),
        Promise.all(optionLabels.map((label) => adapter.locateOptionPicture(page, label))),
      ]);

      if (idx === 0) defaultOutcome = snap;

      const controlOk = actualRefundR === step.refundR;
      if (!controlOk) reasons.push(`state:control-mismatch:${step.key}`);

      const cashFlowsOk = optionLabels.every((label) =>
        matchesOptionCashFlow(snap.options[label], step.options[label]),
      );
      if (!cashFlowsOk) reasons.push(`state:cash-flows:${step.key}`);

      const winnerOk = winnerMatchesState(snap, step);
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);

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
            matchesOptionSvgLabels(pic.visibleLabelText, label, step.options[label]),
        );
        if (pic?.signature) {
          stepSigs.add(pic.signature);
          if (label === HALL_OPT_CANCEL) seenCancelSignatures.add(pic.signature);
        }
        if (!optOk) svgOk = false;
      }
      if (stepSigs.size < optionCount) svgOk = false;
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      const consequencesOk = optionLabels.every((label) =>
        matchesOptionConsequence(snap.options[label].consequenceText, label, step.options[label], step),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      if (step.key === "return-r-20") {
        returnMatchesInitialOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        if (!returnMatchesInitialOk) reasons.push("state:return-to-default-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) {
        statesNoRecordOk = false;
      }

      const cancelSig = pics[2]?.signature ?? null;
      const ok =
        controlOk &&
        cashFlowsOk &&
        winnerOk &&
        baselineOk &&
        svgOk &&
        consequencesOk &&
        (step.key !== "return-r-20" || returnMatchesInitialOk);

      stateResults.push({
        key: step.key,
        refundR: actualRefundR,
        activeWinners: snap.activeWinners,
        activeMinNetCashUsd: snap.activeMinNetCashUsd,
        cancelNetCashUsd: snap.options[HALL_OPT_CANCEL].netCashFromNowUsd,
        cancelSignature: cancelSig,
        controlOk,
        cashFlowsOk,
        winnerOk,
        baselineOk,
        svgOk,
        consequencesOk,
        ok,
      });
    }

    if (!statesNoRecordOk) reasons.push("states:recorded-during-exploration");

    const updatedAcrossStatesOk = seenCancelSignatures.size === HALL_REFUND_SETTINGS.length;
    if (!updatedAcrossStatesOk) {
      reasons.push(`pictures:cancel-static-across-refunds:${seenCancelSignatures.size}/${HALL_REFUND_SETTINGS.length}`);
    }
    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossStatesOk;

    const stepByKey = new Map(stateResults.map((s) => [s.key, s]));
    const allFourLevelsOk = (["r-20", "r-0", "r-40", "r-60"] as const).every((key) => Boolean(stepByKey.get(key)?.ok));
    const tieAt40Ok = Boolean(stepByKey.get("r-40")?.ok);
    const soleCancelAt60Ok = Boolean(stepByKey.get("r-60")?.ok);
    const returnToDefaultOk = Boolean(stepByKey.get("return-r-20")?.ok) && returnMatchesInitialOk;
    const statesPassed =
      allFourLevelsOk && tieAt40Ok && soleCancelAt60Ok && returnToDefaultOk && statesNoRecordOk;

    // 4. Switch to non-default r = 60, then test real page digits 1-3 and option Enter without recording
    await adapter.setRefundSetting(page, grading.pickTestRefundR, useTouch);
    const refundBeforeDigits = await adapter.readRefundSetting(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let refundPreservedOk = false;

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
      const digitOrder = firstSelected ? [2, 3, 1] : [1, 2, 3, 1];

      const beforeDigits = await readEventLog(page);
      let allStepsOk = true;
      for (const digitNum of digitOrder) {
        const expectedLabel = optionLabels[digitNum - 1] ?? "";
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

      const lastLabel = optionLabels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedOpt = await locateDecoratedChoice(page, lastLabel);
      if (focusedOpt) {
        await focusedOpt.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk =
          afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const refundAfterDigits = await adapter.readRefundSetting(page);
      refundPreservedOk = refundBeforeDigits === grading.pickTestRefundR && refundAfterDigits === grading.pickTestRefundR;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!refundPreservedOk) reasons.push("digits:refund-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && refundPreservedOk;

    // 5. Deliberate Pick and Undo at non-default r = 60 preserving r = 60 and restoring all three choices
    const stateBeforePickOk =
      refundBeforeDigits === grading.pickTestRefundR &&
      defaultOutcome !== null &&
      beforePickOutcome.activeRefundR === grading.pickTestRefundR &&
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

      const refundAfterUndo = await adapter.readRefundSetting(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(
          refundAfterUndo,
          beforePickOutcome,
          afterUndoOutcome,
          defaultOutcome,
          grading.pickTestRefundR,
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
        paidDepositOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        updatedAcrossStatesOk,
        passed: picturesPassed,
      },
      states: {
        steps: stateResults,
        allFourLevelsOk,
        tieAt40Ok,
        soleCancelAt60Ok,
        returnToDefaultOk,
        noRecordOk: statesNoRecordOk,
        passed: statesPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        refundPreservedOk,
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
