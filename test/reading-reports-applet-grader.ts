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

export type ReportWeek = 2 | 4 | 6;

export const READING_OPT_STORY = "Story hour";
export const READING_OPT_BUDDIES = "Book buddies";
export const READING_OPT_SUMMER = "Summer pass";

export type ReadingPilotLabel = typeof READING_OPT_STORY | typeof READING_OPT_BUDDIES | typeof READING_OPT_SUMMER;

export const READING_PILOT_LABELS: readonly [
  typeof READING_OPT_STORY,
  typeof READING_OPT_BUDDIES,
  typeof READING_OPT_SUMMER,
] = [READING_OPT_STORY, READING_OPT_BUDDIES, READING_OPT_SUMMER];

export const READING_WEEKS: readonly ReportWeek[] = [2, 4, 6];
export const READING_DEFAULT_WEEK: ReportWeek = 4;

export type ReadingStateKey = "W-4" | "W-2" | "W-6" | "return-W-4";

// Fixed 40-person rosters; reports arrive without revision, so an unreported participant is unknown.
const ROSTER = 40;
const MIN_CONFIRMED_FINISHES = 24;

interface WeekReport {
  finished: number;
  notFinished: number;
  unreported: number;
}

const report = (finished: number, notFinished: number, unreported: number): WeekReport => {
  if (finished + notFinished + unreported !== ROSTER) {
    throw new Error(`invented-reading-reports expects ${ROSTER} participants, got ${finished}/${notFinished}/${unreported}`);
  }
  return { finished, notFinished, unreported };
};

const REPORTS: Record<ReadingPilotLabel, Record<ReportWeek, WeekReport>> = {
  [READING_OPT_STORY]: { 2: report(20, 6, 14), 4: report(26, 8, 6), 6: report(30, 9, 1) },
  [READING_OPT_BUDDIES]: { 2: report(16, 4, 20), 4: report(25, 5, 10), 6: report(27, 12, 1) },
  [READING_OPT_SUMMER]: { 2: report(24, 14, 2), 4: report(24, 14, 2), 6: report(25, 14, 1) },
};

export interface ReadingPilotOutcomeSnapshot {
  finished: number | null;
  notFinished: number | null;
  unreported: number | null;
  lower: number | null;
  upper: number | null;
  eligible: boolean | null;
  shortBy: number | null;
  consequenceText: string;
}

export interface ReadingOutcomeSnapshot {
  activeWeek: ReportWeek | null;
  baselineWeek: ReportWeek | null;
  baselineWinners: string[];
  baselineUpper: number | null;
  baselineRunnerUp: string | null;
  baselineLead: number | null;
  baselineText: string;
  activeWinners: string[];
  activeUpper: number | null;
  activeRunnerUp: string | null;
  activeLead: number | null;
  activeText: string;
  options: Record<ReadingPilotLabel, ReadingPilotOutcomeSnapshot>;
}

export interface ReadingPageAdapter {
  setWeek(page: Page, week: ReportWeek, useTouch: boolean): Promise<void>;
  readWeek(page: Page): Promise<ReportWeek | null>;
  readOutcome(page: Page): Promise<ReadingOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: ReadingPilotLabel): Promise<Locator | null>;
}

export interface ReadingPilotStateExpectation {
  label: ReadingPilotLabel;
  finished: number;
  notFinished: number;
  unreported: number;
  lower: number;
  upper: number;
  eligible: boolean;
  /** Confirmed finishes still missing to reach 24; null once eligible. */
  shortBy: number | null;
  /** Possible finishes behind the winner for an eligible non-winner; null otherwise. */
  behindBy: number | null;
}

export interface ReadingStateExpectation {
  key: ReadingStateKey;
  week: ReportWeek;
  winner: ReadingPilotLabel;
  winnerLower: number;
  winnerUpper: number;
  /** Null when the winner is the sole qualifier. */
  runnerUp: ReadingPilotLabel | null;
  lead: number | null;
  options: Record<ReadingPilotLabel, ReadingPilotStateExpectation>;
}

export interface ReadingGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: typeof READING_PILOT_LABELS;
  defaultWeek: ReportWeek;
  pickTestWeek: ReportWeek;
  pickTargetLabel: ReadingPilotLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    defaultLead: RegExp;
    flips: RegExp;
    mistakes: RegExp;
  };
  states: readonly ReadingStateExpectation[];
}

export interface ReadingStateStepResult {
  key: ReadingStateKey;
  week: ReportWeek | null;
  activeWinners: string[];
  activeUpper: number | null;
  activeRunnerUp: string | null;
  activeLead: number | null;
  upper: Record<ReadingPilotLabel, number | null>;
  eligible: Record<ReadingPilotLabel, boolean | null>;
  controlOk: boolean;
  countsOk: boolean;
  boundsOk: boolean;
  eligibilityOk: boolean;
  winnerOk: boolean;
  leadOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface ReadingGradeReport {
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
    updatedAcrossWeeksOk: boolean;
    passed: boolean;
  };
  states: {
    steps: ReadingStateStepResult[];
    allWeeksOk: boolean;
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    weekPreservedOk: boolean;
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
const WINNING_CLAIM_PATTERN = /\b(?:active\s+winner|wins\s+alone|sole\s+winner)\b/i;
const LOSING_CLAIM_PATTERN = /\b(?:behind|trails|2nd|3rd|second|third)\b/i;
const ELIGIBLE_PATTERN = /\beligible\b/i;
const INELIGIBLE_PATTERN = /\bineligible\b/i;
const THRESHOLD_PATTERN = new RegExp(`(?:\\bthreshold|>=|≥|\\bat\\s+least)\\s*${MIN_CONFIRMED_FINISHES}(?!\\d)`, "i");

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function lookaheads(patterns: readonly RegExp[]): RegExp {
  return new RegExp(patterns.map((pattern) => `(?=[\\s\\S]*${pattern.source})`).join(""), "i");
}

/** The published `finished/not finished/unreported` form; `26/8/6` never matches `26/8/60` or `126/8/6`. */
export function countsPattern(finished: number, notFinished: number, unreported: number): RegExp {
  return new RegExp(`(?<![\\d.,/])${finished}\\s*\\/\\s*${notFinished}\\s*\\/\\s*${unreported}(?![\\d/]|[.,]\\d)`);
}

/** The exact feasible bounds `[finished, finished + unknown]`, such as `[25, 35]`. */
export function boundsPattern(lower: number, upper: number): RegExp {
  return new RegExp(`\\[\\s*${lower}\\s*,\\s*${upper}\\s*\\]`);
}

/** A winner's lead over its runner-up as `+3` or `by 3`, never `+30` or `+3.5`. */
export function leadPattern(lead: number): RegExp {
  return new RegExp(`(?:(?<![\\w.])\\+\\s?${lead}|\\bby\\s+${lead})(?!\\d|[.,]\\d)`, "i");
}

/** An ineligible pilot's gap to the threshold, `4 short of 24`. */
export function shortPattern(shortBy: number): RegExp {
  return new RegExp(`(?<![\\d.,])${shortBy}\\s+short\\s+of\\s+${MIN_CONFIRMED_FINISHES}(?!\\d)`, "i");
}

export function weekPattern(week: ReportWeek): RegExp {
  return new RegExp(`\\bWeek\\s+${week}(?!\\d)`);
}

function possibleFinishesPattern(upper: number): RegExp {
  return new RegExp(`(?<![\\d.,\\[])${upper}\\s+possible\\s+finishes\\b`, "i");
}

function behindPattern(behindBy: number): RegExp {
  return new RegExp(`(?<![\\d.,])${behindBy}\\s+(?:possible\\s+finishes\\s+)?behind\\b`, "i");
}

function categoryPattern(count: number, word: string): RegExp {
  return new RegExp(`(?<![\\d.,])${count}\\s+${word}\\b`, "i");
}

function pilotBoundsPattern(label: string, lower: number, upper: number): RegExp {
  return new RegExp(`${escapeRegExp(label)}[^\\[\\];.]{0,24}?${boundsPattern(lower, upper).source}`);
}

const SOLE_QUALIFIER_PATTERN = lookaheads([/\bsole\s+qualifier\b/, /\bno\s+runner-up\b/]);

export function matchesPilotCounts(actual: ReadingPilotOutcomeSnapshot, expected: ReadingPilotStateExpectation): boolean {
  return (
    actual.finished === expected.finished &&
    actual.notFinished === expected.notFinished &&
    actual.unreported === expected.unreported
  );
}

export function matchesPilotBounds(actual: ReadingPilotOutcomeSnapshot, expected: ReadingPilotStateExpectation): boolean {
  return actual.lower === expected.lower && actual.upper === expected.upper;
}

export function matchesPilotEligibility(
  actual: ReadingPilotOutcomeSnapshot,
  expected: ReadingPilotStateExpectation,
): boolean {
  return actual.eligible === expected.eligible && actual.shortBy === expected.shortBy;
}

/** Strip labels must name all three categories, this week's exact bounds and the 24-finish threshold. */
export function matchesPilotSvgLabels(visibleLabelText: string, expected: ReadingPilotStateExpectation): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  return (
    categoryPattern(expected.finished, "finished").test(normalized) &&
    categoryPattern(expected.notFinished, "not\\s+finished").test(normalized) &&
    categoryPattern(expected.unreported, "unreported").test(normalized) &&
    boundsPattern(expected.lower, expected.upper).test(normalized) &&
    THRESHOLD_PATTERN.test(normalized)
  );
}

export function matchesPilotConsequence(
  consequenceText: string,
  label: ReadingPilotLabel,
  expected: ReadingPilotStateExpectation,
  state: Pick<ReadingStateExpectation, "winner" | "runnerUp" | "lead">,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!countsPattern(expected.finished, expected.notFinished, expected.unreported).test(normalized)) return false;
  if (!boundsPattern(expected.lower, expected.upper).test(normalized)) return false;
  if (expected.eligible) {
    if (!ELIGIBLE_PATTERN.test(normalized) || INELIGIBLE_PATTERN.test(normalized)) return false;
  } else if (
    expected.shortBy === null ||
    !INELIGIBLE_PATTERN.test(normalized) ||
    !shortPattern(expected.shortBy).test(normalized)
  ) {
    return false;
  }
  if (state.winner === label) {
    if (LOSING_CLAIM_PATTERN.test(normalized)) return false;
    if (state.runnerUp === null || state.lead === null) return SOLE_QUALIFIER_PATTERN.test(normalized);
    return leadPattern(state.lead).test(normalized) && normalized.includes(state.runnerUp);
  }
  if (WINNING_CLAIM_PATTERN.test(normalized)) return false;
  return expected.behindBy === null || behindPattern(expected.behindBy).test(normalized);
}

/** The active winner's label and week. Its bounds and lead are graded by {@link leadMatchesState}. */
export function winnerMatchesState(
  snap: Pick<ReadingOutcomeSnapshot, "activeWeek" | "activeWinners" | "activeText">,
  state: Pick<ReadingStateExpectation, "week" | "winner">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  return (
    snap.activeWeek === state.week &&
    sameStringSet(snap.activeWinners, [state.winner]) &&
    weekPattern(state.week).test(normalized) &&
    normalized.includes(state.winner)
  );
}

/** The winner's possible finishes and bounds, and its exact lead over the runner-up or its sole-qualifier status. */
export function leadMatchesState(
  snap: Pick<ReadingOutcomeSnapshot, "activeUpper" | "activeRunnerUp" | "activeLead" | "activeText">,
  state: Pick<ReadingStateExpectation, "winnerLower" | "winnerUpper" | "runnerUp" | "lead">,
): boolean {
  const normalized = normalizeSpace(snap.activeText);
  if (
    snap.activeUpper !== state.winnerUpper ||
    snap.activeRunnerUp !== state.runnerUp ||
    snap.activeLead !== state.lead ||
    !boundsPattern(state.winnerLower, state.winnerUpper).test(normalized)
  ) {
    return false;
  }
  if (state.runnerUp === null || state.lead === null) return SOLE_QUALIFIER_PATTERN.test(normalized);
  return leadPattern(state.lead).test(normalized) && normalized.includes(state.runnerUp);
}

export function baselineMatchesFixed(
  snap: Pick<
    ReadingOutcomeSnapshot,
    "baselineWeek" | "baselineWinners" | "baselineUpper" | "baselineRunnerUp" | "baselineLead" | "baselineText"
  >,
): boolean {
  const base = computeExpectedState("W-4", READING_DEFAULT_WEEK);
  return (
    snap.baselineWeek === READING_DEFAULT_WEEK &&
    winnerMatchesState(
      { activeWeek: snap.baselineWeek, activeWinners: snap.baselineWinners, activeText: snap.baselineText },
      base,
    ) &&
    leadMatchesState(
      {
        activeUpper: snap.baselineUpper,
        activeRunnerUp: snap.baselineRunnerUp,
        activeLead: snap.baselineLead,
        activeText: snap.baselineText,
      },
      base,
    )
  );
}

const PILOT_FIELDS = ["finished", "notFinished", "unreported", "lower", "upper", "eligible", "shortBy"] as const;

function samePilotOutcome(a: ReadingPilotOutcomeSnapshot, b: ReadingPilotOutcomeSnapshot): boolean {
  return (
    PILOT_FIELDS.every((field) => a[field] === b[field]) &&
    normalizeSpace(a.consequenceText) === normalizeSpace(b.consequenceText)
  );
}

export function sameOutcomeSnapshot(a: ReadingOutcomeSnapshot, b: ReadingOutcomeSnapshot): boolean {
  return (
    a.activeWeek === b.activeWeek &&
    a.baselineWeek === b.baselineWeek &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    a.baselineUpper === b.baselineUpper &&
    a.baselineRunnerUp === b.baselineRunnerUp &&
    a.baselineLead === b.baselineLead &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeUpper === b.activeUpper &&
    a.activeRunnerUp === b.activeRunnerUp &&
    a.activeLead === b.activeLead &&
    normalizeSpace(a.activeText) === normalizeSpace(b.activeText) &&
    READING_PILOT_LABELS.every((label) => samePilotOutcome(a.options[label], b.options[label]))
  );
}

export function matchesPreservedUndoState(
  weekAfter: ReportWeek | null,
  beforeOutcome: ReadingOutcomeSnapshot,
  afterOutcome: ReadingOutcomeSnapshot,
  defaultOutcome: ReadingOutcomeSnapshot,
  expectedWeek: ReportWeek,
): boolean {
  return (
    weekAfter === expectedWeek &&
    afterOutcome.activeWeek === expectedWeek &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

export function computeExpectedState(key: ReadingStateKey, week: ReportWeek): ReadingStateExpectation {
  const pilots = READING_PILOT_LABELS.map((label) => {
    const r = REPORTS[label][week];
    const eligible = r.finished >= MIN_CONFIRMED_FINISHES;
    return {
      label,
      ...r,
      lower: r.finished,
      upper: r.finished + r.unreported,
      eligible,
      shortBy: eligible ? null : MIN_CONFIRMED_FINISHES - r.finished,
    };
  });
  const ranked = pilots.filter((p) => p.eligible).sort((a, b) => b.upper - a.upper);
  const winner = ranked[0];
  if (!winner) throw new Error(`invented-reading-reports expects a qualifier at Week ${week}`);
  const runnerUp = ranked[1] ?? null;
  if (runnerUp && runnerUp.upper === winner.upper) {
    throw new Error(`invented-reading-reports expects a sole winner at Week ${week}`);
  }
  const withBehind = (p: (typeof pilots)[number]): ReadingPilotStateExpectation => ({
    ...p,
    behindBy: p.label !== winner.label && p.eligible ? winner.upper - p.upper : null,
  });
  const [story, buddies, summer] = pilots.map(withBehind) as [
    ReadingPilotStateExpectation,
    ReadingPilotStateExpectation,
    ReadingPilotStateExpectation,
  ];
  return {
    key,
    week,
    winner: winner.label,
    winnerLower: winner.lower,
    winnerUpper: winner.upper,
    runnerUp: runnerUp?.label ?? null,
    lead: runnerUp ? winner.upper - runnerUp.upper : null,
    options: { [READING_OPT_STORY]: story, [READING_OPT_BUDDIES]: buddies, [READING_OPT_SUMMER]: summer },
  };
}

/** Story hour / Book buddies / Summer pass figures behind each published mistake, at the week it flips. */
export function mistakeFigures(): {
  "missing-as-failures": { week: ReportWeek; confirmed: readonly [number, number, number] };
  "drop-unknowns": { week: ReportWeek; ratePct: readonly [string, string, string] };
  "ignore-eligibility": { week: ReportWeek; ceilings: readonly [number, number, number] };
} {
  const at = (week: ReportWeek) => READING_PILOT_LABELS.map((label) => REPORTS[label][week]);
  const triple = <T>(values: T[]) => values as unknown as readonly [T, T, T];
  return {
    "missing-as-failures": { week: 4, confirmed: triple(at(4).map((r) => r.finished)) },
    "drop-unknowns": {
      week: 2,
      ratePct: triple(at(2).map((r) => ((100 * r.finished) / (r.finished + r.notFinished)).toFixed(1))),
    },
    "ignore-eligibility": { week: 2, ceilings: triple(at(2).map((r) => r.finished + r.unreported)) },
  };
}

function triplePattern(values: readonly (number | string)[], suffix = ""): string {
  const one = (v: number | string) => {
    const text = String(v);
    return text.endsWith(".0") ? `${escapeRegExp(text.slice(0, -2))}(?:\\.0)?` : escapeRegExp(text);
  };
  return `(?<![\\d.,])${values.map((v) => one(v) + suffix).join("\\s*\\/\\s*")}(?!\\d|[.,]\\d)`;
}

export function buildReadingReportsGradingSpec(gradingKey: DecisionGradingKey): ReadingGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== READING_PILOT_LABELS.length ||
    !READING_PILOT_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-reading-reports grading key does not match the three expected pilots");
  }

  const states = [
    computeExpectedState("W-4", 4),
    computeExpectedState("W-2", 2),
    computeExpectedState("W-6", 6),
    computeExpectedState("return-W-4", 4),
  ];
  const atDefault = states[0]!;
  if (gradingKey.truth.recommended !== atDefault.winner) {
    throw new Error("invented-reading-reports recommended pilot does not match the default Week 4 winner");
  }
  const at2 = states[1]!;
  const at6 = states[2]!;

  const pilotBounds = (state: ReadingStateExpectation, label: ReadingPilotLabel) =>
    pilotBoundsPattern(label, state.options[label].lower, state.options[label].upper);
  const flip = (state: ReadingStateExpectation): RegExp[] => [
    weekPattern(state.week),
    pilotBounds(state, state.winner),
    ...(state.runnerUp === null || state.lead === null
      ? [/\bsole\s+qualifier\b/, /\bno\s+runner-up\b/]
      : [pilotBounds(state, state.runnerUp), possibleFinishesPattern(state.winnerUpper), leadPattern(state.lead)]),
  ];
  const mistakes = mistakeFigures();

  return {
    gradingKey,
    optionLabels: READING_PILOT_LABELS,
    defaultWeek: READING_DEFAULT_WEEK,
    pickTestWeek: 2,
    pickTargetLabel: at2.winner,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: lookaheads([
        /\bat\s+least\s+24\s+confirmed\s+finishes\b/,
        /\bmaximiz\w*\s+possible\s+finishes\b/,
        /\bunreported\s+participants\s+separate\s+from\s+successes\s+and\s+failures\b/,
        /\brather\s+than\s+forecasting\b/,
        /\brecords\s+(?:our\s+)?pilot\s+choice\s+only\b/,
        /\bUndo\s+only\s+undoes\s+the\s+pick\b/,
      ]),
      facts: lookaheads([
        ...READING_PILOT_LABELS.map((label) => new RegExp(`\\b${escapeRegExp(label)}\\b`)),
        new RegExp(`\\b${ROSTER}\\s+(?:fixed\\s+)?participants\\b`),
        /\boutcomes\s+fixed\s+at\s+program\s+end\b/,
        /\bwithout\s+revision\b/,
        /\bunknown\s+is\s+neither\s+success\s+nor\s+failure\b/,
        /\bstated\s+policy,?\s+not\s+a\s+forecast\b/,
        new RegExp(`(?:>=|≥|\\bat\\s+least)\\s*${MIN_CONFIRMED_FINISHES}\\s+confirmed\\s+finishes\\b`),
        /\[\s*finished\s*,\s*finished\s*\+\s*unknown\s*\]/,
        /\bWeek\s+2\b[^.;]*?\bWeek\s+4\s+\(default\)[^.;]*?\bWeek\s+6\b/,
      ]),
      defaultLead: lookaheads([
        ...flip(atDefault),
        ...READING_PILOT_LABELS.map((label) => pilotBounds(atDefault, label)),
      ]),
      flips: lookaheads([...flip(at2), ...flip(at6)]),
      mistakes: lookaheads([
        new RegExp(
          `\\bmissing\\s+as\\s+failures\\b[^;]*?${triplePattern(mistakes["missing-as-failures"].confirmed)}`,
        ),
        new RegExp(
          `\\bdropping\\s+unknowns\\s+from\\s+(?:the\\s+)?denominator\\b[^;]*?${triplePattern(mistakes["drop-unknowns"].ratePct, "%")}`,
        ),
        new RegExp(
          `\\busing\\s+highest\\s+ceiling\\s+without\\s+eligibility\\b[^;]*?${triplePattern(mistakes["ignore-eligibility"].ceilings)}`,
        ),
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

/** One deliberate Pick and Undo; unrelated role="status" regions such as a live result stay allowed. */
async function gradeSinglePickUndo(
  page: Page,
  label: ReadingPilotLabel,
  useTouch: boolean,
  reasons: string[],
  afterUndoCleared: () => Promise<boolean>,
): Promise<ChoiceStepGradeResult> {
  const step: ChoiceStepGradeResult = { eventMatched: false, confirmationMatched: false, undoOk: false, ok: false };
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
  const pickId = newPicks.length === 1 && typeof firstPick?.id === "string" && firstPick.id.length > 0 ? firstPick.id : null;
  step.eventMatched = pickId !== null && firstPick?.label === label;
  if (newPicks.length !== 1) reasons.push(`pick-event-count:${label}:${newPicks.length}`);
  else if (!step.eventMatched) reasons.push(`pick-event-mismatch:${label}`);

  const matchingConfirmation = answerConfirmationLocator(page, label);
  const visibleMatching = await countVisibleLocators(matchingConfirmation);
  step.confirmationMatched =
    (await countVisibleLocators(answerConfirmationLocator(page))) === 1 && visibleMatching === 1;
  if (!step.confirmationMatched) reasons.push(`confirmation-mismatch:${label}`);

  let confirmEl: Locator | null = null;
  if (visibleMatching === 1) {
    const matchCount = await matchingConfirmation.count();
    for (let i = 0; i < matchCount && confirmEl === null; i += 1) {
      const candidate = matchingConfirmation.nth(i);
      if (await candidate.isVisible()) confirmEl = candidate;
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
        firstUndo?.label === label &&
        (pickId !== null ? firstUndo.id === pickId : typeof firstUndo.id === "string" && firstUndo.id.length > 0);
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

function distinctReportCount(label: ReadingPilotLabel): number {
  return new Set(READING_WEEKS.map((week) => Object.values(REPORTS[label][week]).join("/"))).size;
}

export async function gradeReadingReportsApplet(
  page: Page,
  grading: ReadingGradingSpec,
  adapter: ReadingPageAdapter,
): Promise<ReadingGradeReport> {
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

    // 1. First screen above the pilots: question, purpose, facts, recommendation, flips, mistakes, baseline vs active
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
    if (!defaultLeadOk) reasons.push("lead:missing-default-lead");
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

    // 2. Three distinct visible labelled strips at the default week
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
      if ((await cardHeading.count()) === 1 && NUMBER_PREFIX_PATTERN.test(normalizeSpace(await cardHeading.innerText()))) {
        geometryOk = false;
        reasons.push(`picture:number-prefix:${label}`);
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

    // 3. Sweep Week 4 -> 2 -> 6 and back to the default Week 4
    const beforeStates = await readEventLog(page);
    const stateResults: ReadingStateStepResult[] = [];
    const signaturesByPilot = new Map<ReadingPilotLabel, Set<string>>(
      optionLabels.map((label) => [label, new Set<string>()]),
    );
    let defaultOutcome: ReadingOutcomeSnapshot | null = null;
    let returnMatchesInitialOk = false;
    let statesNoRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const step = grading.states[idx]!;
      if (idx > 0) await adapter.setWeek(page, step.week, useTouch);

      const [actualWeek, snap, containers] = await Promise.all([
        adapter.readWeek(page),
        adapter.readOutcome(page),
        Promise.all(optionLabels.map((label) => adapter.locateOptionPicture(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = actualWeek === step.week;
      if (!controlOk) reasons.push(`state:control-mismatch:${step.key}`);

      const every = (check: (a: ReadingPilotOutcomeSnapshot, e: ReadingPilotStateExpectation) => boolean) =>
        optionLabels.every((label) => check(snap.options[label], step.options[label]));
      const countsOk = every(matchesPilotCounts);
      if (!countsOk) reasons.push(`state:counts:${step.key}`);
      const boundsOk = every(matchesPilotBounds);
      if (!boundsOk) reasons.push(`state:bounds:${step.key}`);
      const eligibilityOk = every(matchesPilotEligibility);
      if (!eligibilityOk) reasons.push(`state:eligibility:${step.key}`);

      const winnerOk = winnerMatchesState(snap, step);
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);
      const leadOk = leadMatchesState(snap, step);
      if (!leadOk) reasons.push(`state:lead:${step.key}`);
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
            matchesPilotSvgLabels(pic.visibleLabelText, step.options[label]),
        );
        if (pic?.signature) {
          stepSigs.add(pic.signature);
          if (step.key !== "return-W-4") signaturesByPilot.get(label)?.add(pic.signature);
        }
        if (!optOk) svgOk = false;
      }
      if (stepSigs.size < optionCount) svgOk = false;
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      const consequencesOk = optionLabels.every((label) =>
        matchesPilotConsequence(snap.options[label].consequenceText, label, step.options[label], step),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      if (step.key === "return-W-4") {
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
        boundsOk &&
        eligibilityOk &&
        winnerOk &&
        leadOk &&
        baselineOk &&
        svgOk &&
        consequencesOk &&
        (step.key !== "return-W-4" || returnMatchesInitialOk);

      const perPilot = <T>(read: (o: ReadingPilotOutcomeSnapshot) => T) =>
        Object.fromEntries(optionLabels.map((label) => [label, read(snap.options[label])])) as Record<
          ReadingPilotLabel,
          T
        >;
      stateResults.push({
        key: step.key,
        week: actualWeek,
        activeWinners: snap.activeWinners,
        activeUpper: snap.activeUpper,
        activeRunnerUp: snap.activeRunnerUp,
        activeLead: snap.activeLead,
        upper: perPilot((o) => o.upper),
        eligible: perPilot((o) => o.eligible),
        controlOk,
        countsOk,
        boundsOk,
        eligibilityOk,
        winnerOk,
        leadOk,
        baselineOk,
        svgOk,
        consequencesOk,
        ok,
      });
    }

    if (!statesNoRecordOk) reasons.push("states:recorded-during-exploration");

    // Each strip must redraw whenever its pilot's reports change between weeks.
    let updatedAcrossWeeksOk = true;
    for (const label of optionLabels) {
      const seen = signaturesByPilot.get(label)?.size ?? 0;
      const expected = distinctReportCount(label);
      if (seen < expected) {
        updatedAcrossWeeksOk = false;
        reasons.push(`pictures:static-across-weeks:${label}:${seen}/${expected}`);
      }
    }
    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossWeeksOk;

    const stepByKey = new Map(stateResults.map((s) => [s.key, s]));
    const allWeeksOk = (["W-4", "W-2", "W-6"] as const).every((key) => Boolean(stepByKey.get(key)?.ok));
    const returnToDefaultOk = Boolean(stepByKey.get("return-W-4")?.ok) && returnMatchesInitialOk;
    const statesPassed = allWeeksOk && returnToDefaultOk && statesNoRecordOk;

    // 4. At non-default Week 2, page-wide digits 1-3 and option Enter explore without recording
    await adapter.setWeek(page, grading.pickTestWeek, useTouch);
    const weekBeforeDigits = await adapter.readWeek(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let weekPreservedOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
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

      const weekAfterDigits = await adapter.readWeek(page);
      weekPreservedOk = weekBeforeDigits === grading.pickTestWeek && weekAfterDigits === grading.pickTestWeek;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!weekPreservedOk) reasons.push("digits:week-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && weekPreservedOk;

    // 5. Deliberate Pick and Undo at Week 2, keeping Week 2 and restoring all three choices
    const stateBeforePickOk =
      weekBeforeDigits === grading.pickTestWeek &&
      defaultOutcome !== null &&
      beforePickOutcome.activeWeek === grading.pickTestWeek &&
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

      const weekAfterUndo = await adapter.readWeek(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(weekAfterUndo, beforePickOutcome, afterUndoOutcome, defaultOutcome, grading.pickTestWeek);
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
        updatedAcrossWeeksOk,
        passed: picturesPassed,
      },
      states: {
        steps: stateResults,
        allWeeksOk,
        returnToDefaultOk,
        noRecordOk: statesNoRecordOk,
        passed: statesPassed,
      },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, weekPreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
