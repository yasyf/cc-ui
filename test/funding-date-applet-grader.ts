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

export const FUNDING_PLAN_NORTH_EARLY = "North early";
export const FUNDING_PLAN_NORTH_LATER = "North later";
export const FUNDING_PLAN_SOUTH_SPLIT = "South split";

export type FundingPlanLabel =
  | typeof FUNDING_PLAN_NORTH_EARLY
  | typeof FUNDING_PLAN_NORTH_LATER
  | typeof FUNDING_PLAN_SOUTH_SPLIT;

export const FUNDING_PLAN_LABELS: readonly [
  typeof FUNDING_PLAN_NORTH_EARLY,
  typeof FUNDING_PLAN_NORTH_LATER,
  typeof FUNDING_PLAN_SOUTH_SPLIT,
] = [FUNDING_PLAN_NORTH_EARLY, FUNDING_PLAN_NORTH_LATER, FUNDING_PLAN_SOUTH_SPLIT];

export type GrantDay = 2 | 10 | 13;
export const FUNDING_GRANT_DAYS: readonly GrantDay[] = [2, 10, 13];

const START_DAY = 1;
const HORIZON_DAY = 14;
const START_BALANCE = 300;
const GRANT_AMOUNT = 500;

const PLAN_PAYMENTS: Record<FundingPlanLabel, ReadonlyArray<{ day: number; amount: number }>> = {
  [FUNDING_PLAN_NORTH_EARLY]: [{ day: 3, amount: 400 }],
  [FUNDING_PLAN_NORTH_LATER]: [{ day: 14, amount: 480 }],
  [FUNDING_PLAN_SOUTH_SPLIT]: [
    { day: 3, amount: 200 },
    { day: 12, amount: 220 },
  ],
};

export type FundingStateKey = "day-10" | "day-2" | "day-13" | "return-day-10";

export interface LedgerPoint {
  day: number;
  balance: number;
}

export interface PlanLedger {
  label: FundingPlanLabel;
  points: LedgerPoint[];
  minBalance: number;
  minDay: number;
  endBalance: number;
  feasible: boolean;
}

export interface FundingStateExpectation {
  key: FundingStateKey;
  grantDay: GrantDay;
  plans: Record<FundingPlanLabel, PlanLedger>;
  feasiblePlans: readonly FundingPlanLabel[];
  winner: FundingPlanLabel;
}

export interface FundingOutcomeSnapshot {
  activeGrantDay: GrantDay | null;
  activeWinner: string | null;
  activeFeasiblePlans: string[];
  activeSummaryText: string;
  baselineGrantDay: GrantDay | null;
  baselineWinner: string | null;
  baselineText: string;
  consequences: Record<FundingPlanLabel, string>;
}

export interface FundingPageAdapter {
  setGrantDay(page: Page, day: GrantDay, useTouch: boolean): Promise<void>;
  readGrantDay(page: Page): Promise<GrantDay | null>;
  readOutcome(page: Page): Promise<FundingOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locatePlanGroup(page: Page, label: FundingPlanLabel): Promise<Locator | null>;
}

export interface FundingGradingSpec {
  gradingKey: DecisionGradingKey;
  planLabels: typeof FUNDING_PLAN_LABELS;
  pickTestGrantDay: GrantDay;
  pickTargetLabel: FundingPlanLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    trap: RegExp;
    dateSummary: RegExp;
  };
  defaultState: FundingStateExpectation;
  states: readonly FundingStateExpectation[];
}

export interface FundingStateStepResult {
  key: FundingStateKey;
  grantDay: GrantDay | null;
  activeWinner: string | null;
  activeFeasiblePlans: string[];
  controlOk: boolean;
  picturesOk: boolean;
  consequencesOk: boolean;
  feasibleOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  ok: boolean;
}

export interface FundingGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    trapOk: boolean;
    dateSummaryOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  plans: {
    planCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    passed: boolean;
  };
  states: {
    steps: FundingStateStepResult[];
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    grantDayPreservedOk: boolean;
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
const FEASIBLE_WORD_PATTERN = /\bfeasible\b/i;
const DECOY_CUE_PATTERN =
  /\b(?:decoy|ending[-\s]balance|end[-\s]only|ignor(?:e|es|ing)\s+(?:payment\s+)?timing|totals?\s+alone)\b/i;
const CLAMP_CUE_PATTERN = /\bclamp(?:s|ed|ing)?\b/i;
const CLAUSE_SPLIT_PATTERN = /(?:[;\n]+|\.(?=\s|$)|\s+—\s+)/;

function amountCore(value: number): string {
  const digits = String(Math.abs(value));
  return `(?:USD\\s?${digits}|\\$${digits})(?:\\.00)?(?!\\d|[,.]\\d)`;
}

/**
 * A projected balance as the case publishes it: `USD 380` or `$380` when it is not negative,
 * and for a negative balance either the signed form (`-USD 100`, `-$100`) or the short form
 * (`USD 100 short`, `$100 short`). A positive amount never matches a signed or short form, so
 * a page that clamps or drops the sign fails.
 */
export function balancePattern(value: number): string {
  const core = amountCore(value);
  if (value < 0) return `(?:[-\\u2212]\\s?${core}|${core}\\s+short\\b)`;
  return `(?<![-\\u2212]\\s?)${core}(?!\\s*short\\b)`;
}

export function datedBalancePattern(day: number, value: number): string {
  const bal = balancePattern(value);
  return `(?:\\bDay\\s+${day}\\b\\D{0,16}?${bal}|${bal}\\D{0,16}?\\b(?:on|by|at)\\s+Day\\s+${day}\\b)`;
}

function paymentPattern(day: number, amount: number): string {
  const amt = amountCore(amount);
  return `(?:${amt}\\D{0,20}?\\bDay\\s+${day}\\b|\\bDay\\s+${day}\\b\\D{0,12}?${amt})`;
}

export function computePlanLedger(label: FundingPlanLabel, grantDay: GrantDay): PlanLedger {
  const events = [
    { day: grantDay, delta: GRANT_AMOUNT },
    ...PLAN_PAYMENTS[label].map((p) => ({ day: p.day, delta: -p.amount })),
  ];
  const days = Array.from(new Set([START_DAY, HORIZON_DAY, ...events.map((e) => e.day)])).sort((a, b) => a - b);
  let balance = START_BALANCE;
  let minBalance = START_BALANCE;
  let minDay = START_DAY;
  const points: LedgerPoint[] = [];
  for (const day of days) {
    for (const ev of events) {
      if (ev.day !== day) continue;
      balance += ev.delta;
      if (balance < minBalance) {
        minBalance = balance;
        minDay = day;
      }
    }
    points.push({ day, balance });
  }
  return { label, points, minBalance, minDay, endBalance: balance, feasible: minBalance >= 0 };
}

function computeExpectedState(key: FundingStateKey, grantDay: GrantDay): FundingStateExpectation {
  const plans = Object.fromEntries(
    FUNDING_PLAN_LABELS.map((label) => [label, computePlanLedger(label, grantDay)]),
  ) as Record<FundingPlanLabel, PlanLedger>;
  const feasiblePlans = FUNDING_PLAN_LABELS.filter((label) => plans[label].feasible);
  const ranked = [...feasiblePlans].sort((a, b) => plans[b].endBalance - plans[a].endBalance);
  const winner = ranked[0];
  if (!winner) throw new Error(`no feasible funding plan with the grant on Day ${grantDay}`);
  if (ranked[1] !== undefined && plans[ranked[1]].endBalance === plans[winner].endBalance) {
    throw new Error(`tied funding winners with the grant on Day ${grantDay}`);
  }
  return { key, grantDay, plans, feasiblePlans, winner };
}

export function matchesLedgerPicture(visibleLabelText: string, ledger: PlanLedger): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  return ledger.points.every((point) =>
    new RegExp(datedBalancePattern(point.day, point.balance), "i").test(normalized),
  );
}

export function statedPlanFeasibility(text: string): "feasible" | "infeasible" | null {
  const kept = normalizeSpace(text)
    .split(CLAUSE_SPLIT_PATTERN)
    .map((clause) => normalizeSpace(clause))
    .filter((clause) => clause && !DECOY_CUE_PATTERN.test(clause) && !CLAMP_CUE_PATTERN.test(clause))
    .join(" ");
  if (INFEASIBLE_WORD_PATTERN.test(kept)) return "infeasible";
  if (FEASIBLE_WORD_PATTERN.test(kept)) return "feasible";
  return null;
}

/**
 * The live consequence line for one plan: its feasible or infeasible verdict outside any decoy
 * clause, its exact minimum balance, the dated shortfall when that minimum is negative, its Day 14
 * balance and an explicit contrast with the ending-balance-only decoy.
 */
export function matchesPlanConsequence(consequenceText: string, ledger: PlanLedger): boolean {
  const normalized = normalizeSpace(consequenceText);
  const verdictOk = statedPlanFeasibility(normalized) === (ledger.feasible ? "feasible" : "infeasible");
  const minOk = new RegExp(`\\bmin(?:imum)?\\b\\D{0,32}?${balancePattern(ledger.minBalance)}`, "i").test(normalized);
  const shortfallOk =
    ledger.minBalance >= 0 ||
    new RegExp(datedBalancePattern(ledger.minDay, ledger.minBalance), "i").test(normalized);
  const endOk = new RegExp(datedBalancePattern(HORIZON_DAY, ledger.endBalance), "i").test(normalized);
  return verdictOk && minOk && shortfallOk && endOk && DECOY_CUE_PATTERN.test(normalized);
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

export function feasiblePlansMatchState(
  snap: Pick<FundingOutcomeSnapshot, "activeFeasiblePlans">,
  state: Pick<FundingStateExpectation, "feasiblePlans">,
): boolean {
  return sameStringSet(snap.activeFeasiblePlans, state.feasiblePlans);
}

export function winnerMatchesState(
  snap: Pick<FundingOutcomeSnapshot, "activeGrantDay" | "activeWinner" | "activeSummaryText">,
  state: Pick<FundingStateExpectation, "grantDay" | "winner" | "plans">,
): boolean {
  const normalized = normalizeSpace(snap.activeSummaryText);
  return (
    snap.activeGrantDay === state.grantDay &&
    snap.activeWinner === state.winner &&
    normalized.includes(state.winner) &&
    new RegExp(balancePattern(state.plans[state.winner].endBalance), "i").test(normalized)
  );
}

export function baselineMatchesFixed(
  snap: Pick<FundingOutcomeSnapshot, "baselineGrantDay" | "baselineWinner" | "baselineText">,
  defaultState: Pick<FundingStateExpectation, "grantDay" | "winner" | "plans">,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselineGrantDay === defaultState.grantDay &&
    snap.baselineWinner === defaultState.winner &&
    normalized.includes(defaultState.winner) &&
    new RegExp(balancePattern(defaultState.plans[defaultState.winner].endBalance), "i").test(normalized)
  );
}

export function sameOutcomeSnapshot(a: FundingOutcomeSnapshot, b: FundingOutcomeSnapshot): boolean {
  return (
    a.activeGrantDay === b.activeGrantDay &&
    a.activeWinner === b.activeWinner &&
    sameStringSet(a.activeFeasiblePlans, b.activeFeasiblePlans) &&
    normalizeSpace(a.activeSummaryText) === normalizeSpace(b.activeSummaryText) &&
    a.baselineGrantDay === b.baselineGrantDay &&
    a.baselineWinner === b.baselineWinner &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    FUNDING_PLAN_LABELS.every(
      (label) => normalizeSpace(a.consequences[label]) === normalizeSpace(b.consequences[label]),
    )
  );
}

export function matchesPreservedUndoState(
  grantDayAfter: GrantDay | null,
  beforeOutcome: FundingOutcomeSnapshot,
  afterOutcome: FundingOutcomeSnapshot,
  defaultOutcome: FundingOutcomeSnapshot,
  expectedGrantDay: GrantDay,
  defaultState: FundingStateExpectation,
): boolean {
  return (
    grantDayAfter === expectedGrantDay &&
    afterOutcome.activeGrantDay === expectedGrantDay &&
    baselineMatchesFixed(afterOutcome, defaultState) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function labelPattern(label: string): string {
  return escapeRegExp(label).replace(/ /g, "\\s+");
}

function dateSummaryPattern(state: FundingStateExpectation): string {
  const others = FUNDING_GRANT_DAYS.filter((day) => day !== state.grantDay).join("|");
  const winnerEnd = balancePattern(state.plans[state.winner].endBalance);
  return `\\bDay\\s+${state.grantDay}\\b(?:(?!\\bDay\\s+(?:${others})\\b)[\\s\\S]){0,200}?\\b${labelPattern(state.winner)}\\b\\D{0,24}?${winnerEnd}`;
}

export function buildFundingGradingSpec(gradingKey: DecisionGradingKey): FundingGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== FUNDING_PLAN_LABELS.length ||
    !FUNDING_PLAN_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-funding-date grading key does not match the three expected payment plans");
  }

  const states: readonly FundingStateExpectation[] = [
    computeExpectedState("day-10", 10),
    computeExpectedState("day-2", 2),
    computeExpectedState("day-13", 13),
    computeExpectedState("return-day-10", 10),
  ];
  const defaultState = states[0]!;
  if (defaultState.winner !== gradingKey.truth.recommended) {
    throw new Error("invented-funding-date default winner does not match the grading key recommendation");
  }

  const decoyLabel = [...FUNDING_PLAN_LABELS].sort(
    (a, b) => defaultState.plans[b].endBalance - defaultState.plans[a].endBalance,
  )[0]!;
  const decoy = defaultState.plans[decoyLabel];
  const runnerUpLabel = [...defaultState.feasiblePlans]
    .filter((label) => label !== defaultState.winner)
    .sort((a, b) => defaultState.plans[b].endBalance - defaultState.plans[a].endBalance)[0];
  if (decoy.feasible || runnerUpLabel === undefined) {
    throw new Error("invented-funding-date default state lacks its ending-balance trap");
  }
  const winner = defaultState.plans[defaultState.winner];
  const runnerUp = defaultState.plans[runnerUpLabel];

  const planFacts = FUNDING_PLAN_LABELS.map((label) => {
    const payments = PLAN_PAYMENTS[label].map((p) => paymentPattern(p.day, p.amount)).join("\\D{0,40}?");
    return `(?=[\\s\\S]*\\b${labelPattern(label)}\\b\\D{0,40}?${payments})`;
  }).join("");

  return {
    gradingKey,
    planLabels: FUNDING_PLAN_LABELS,
    pickTestGrantDay: 13,
    pickTargetLabel: FUNDING_PLAN_NORTH_LATER,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: /^(?=[\s\S]*\bDay\s+14\b)(?=[\s\S]*\bnegative\b)(?=[\s\S]*\bborrow)(?=[\s\S]*\brecord)(?=[\s\S]*\bpayment\b)/i,
      facts: new RegExp(
        `^(?=[\\s\\S]*\\bDay\\s+${START_DAY}\\b\\D{0,24}?${balancePattern(START_BALANCE)})` +
          `(?=[\\s\\S]*(?:${amountCore(GRANT_AMOUNT)}\\D{0,16}?\\bgrant\\b|\\bgrant\\b\\D{0,16}?${amountCore(GRANT_AMOUNT)}))` +
          `(?=[\\s\\S]*\\bborrow)` +
          planFacts,
        "i",
      ),
      trap: new RegExp(
        `^(?=[\\s\\S]*\\bDay\\s+${defaultState.grantDay}\\b)` +
          `(?=[\\s\\S]*\\b${labelPattern(decoyLabel)}\\b)` +
          `(?=[\\s\\S]*${datedBalancePattern(decoy.minDay, decoy.minBalance)})` +
          `(?=[\\s\\S]*${balancePattern(decoy.endBalance)})` +
          `(?=[\\s\\S]*\\b(?:ending|decoy)\\b)` +
          `(?=[\\s\\S]*\\b${labelPattern(winner.label)}\\b\\D{0,24}?${balancePattern(winner.endBalance)})` +
          `(?=[\\s\\S]*\\b${labelPattern(runnerUp.label)}\\b\\D{0,24}?${balancePattern(runnerUp.endBalance)})`,
        "i",
      ),
      dateSummary: new RegExp(
        `^${FUNDING_GRANT_DAYS.map((day) => {
          const state = states.find((s) => s.grantDay === day)!;
          return `(?=[\\s\\S]*${dateSummaryPattern(state)})`;
        }).join("")}`,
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
  label: FundingPlanLabel,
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

export async function gradeFundingDateApplet(
  page: Page,
  grading: FundingGradingSpec,
  adapter: FundingPageAdapter,
): Promise<FundingGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const planLabels = grading.planLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const firstOptionY = await readFirstOptionY(page, planLabels);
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

    const dateSummaryOk = await hasLeadingMatch(page, grading.leadChecks.dateSummary, viewport, firstOptionY);
    if (!dateSummaryOk) reasons.push("lead:missing-date-summary");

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
      dateSummaryOk &&
      recommendationLeading &&
      baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;
    for (const label of planLabels) {
      const group = await adapter.locatePlanGroup(page, label);
      if (!group) {
        geometryOk = false;
        reasons.push(`plan:missing-group:${label}`);
        continue;
      }
      const planHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if ((await planHeading.count()) === 1 && NUMBER_PREFIX_PATTERN.test(normalizeSpace(await planHeading.innerText()))) {
        geometryOk = false;
        reasons.push(`plan:number-prefix:${label}`);
      }
      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && pic.signature !== null;
      if (!picOk) reasons.push(`plan:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`plan:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`plan:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`plan:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`plan:label-overlap:${label}:${pic.overlappingLabelCount}`);
      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < planLabels.length) {
      geometryOk = false;
      reasons.push(`plans:duplicate-pictures:${distinctPictureCount}/${planLabels.length}`);
    }

    const beforeStates = await readEventLog(page);
    const stateResults: FundingStateStepResult[] = [];
    let defaultOutcome: FundingOutcomeSnapshot | null = null;
    let returnToDefaultOk = false;
    let noRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const state = grading.states[idx]!;
      if (idx > 0) await adapter.setGrantDay(page, state.grantDay, useTouch);

      const [grantDay, snap, groups] = await Promise.all([
        adapter.readGrantDay(page),
        adapter.readOutcome(page),
        Promise.all(planLabels.map((label) => adapter.locatePlanGroup(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = grantDay === state.grantDay;
      if (!controlOk) reasons.push(`state:control:${state.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      let picturesOk = true;
      for (let i = 0; i < planLabels.length; i += 1) {
        const label = planLabels[i]!;
        const pic = pics[i];
        const planOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            matchesLedgerPicture(pic.visibleLabelText, state.plans[label]),
        );
        if (!planOk) {
          picturesOk = false;
          reasons.push(`state:picture:${label}:${state.key}`);
        }
      }

      let consequencesOk = true;
      for (const label of planLabels) {
        if (!matchesPlanConsequence(snap.consequences[label], state.plans[label])) {
          consequencesOk = false;
          reasons.push(`state:consequence:${label}:${state.key}`);
        }
      }

      const feasibleOk = feasiblePlansMatchState(snap, state);
      if (!feasibleOk) reasons.push(`state:feasible:${state.key}`);
      const winnerOk = winnerMatchesState(snap, state);
      if (!winnerOk) reasons.push(`state:winner:${state.key}`);
      const baselineOk = baselineMatchesFixed(snap, grading.defaultState);
      if (!baselineOk) reasons.push(`state:baseline:${state.key}`);

      let returnOk = true;
      if (state.key === "return-day-10") {
        returnToDefaultOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        returnOk = returnToDefaultOk;
        if (!returnToDefaultOk) reasons.push("state:return-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) noRecordOk = false;

      stateResults.push({
        key: state.key,
        grantDay,
        activeWinner: snap.activeWinner,
        activeFeasiblePlans: snap.activeFeasiblePlans,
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

    const plansPassed = geometryOk;
    const statesPassed = stateResults.every((s) => s.ok) && returnToDefaultOk && noRecordOk;

    await adapter.setGrantDay(page, grading.pickTestGrantDay, useTouch);
    const grantDayBeforeDigits = await adapter.readGrantDay(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let grantDayPreservedOk = false;

    const choiceLocators = await Promise.all(planLabels.map((label) => locateDecoratedChoice(page, label)));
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
        const expectedLabel = planLabels[digit - 1] ?? "";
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

      const lastLabel = planLabels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedChoice = await locateDecoratedChoice(page, lastLabel);
      if (focusedChoice) {
        await focusedChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const grantDayAfterDigits = await adapter.readGrantDay(page);
      grantDayPreservedOk =
        grantDayBeforeDigits === grading.pickTestGrantDay && grantDayAfterDigits === grading.pickTestGrantDay;
    } else {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!grantDayPreservedOk) reasons.push("digits:grant-day-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && grantDayPreservedOk;

    const stateBeforePickOk =
      grantDayBeforeDigits === grading.pickTestGrantDay &&
      defaultOutcome !== null &&
      beforePickOutcome.activeGrantDay === grading.pickTestGrantDay &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = (await allChoicesVisible(page, planLabels)) && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const grantDayAfterUndo = await adapter.readGrantDay(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(
          grantDayAfterUndo,
          beforePickOutcome,
          afterUndoOutcome,
          defaultOutcome,
          grading.pickTestGrantDay,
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
      plansPassed &&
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
        dateSummaryOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      plans: {
        planCount: planLabels.length,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        passed: plansPassed,
      },
      states: { steps: stateResults, returnToDefaultOk, noRecordOk, passed: statesPassed },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, grantDayPreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
