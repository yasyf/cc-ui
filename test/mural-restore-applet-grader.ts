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

export const RESTORE_OPT_SNAPSHOT = "Snapshot restore";
export const RESTORE_OPT_PANEL = "Panel reset";
export const RESTORE_OPT_MANUAL = "Manual repair on copy";

export type RestoreOptionLabel = typeof RESTORE_OPT_SNAPSHOT | typeof RESTORE_OPT_PANEL | typeof RESTORE_OPT_MANUAL;

export const RESTORE_OPTION_LABELS: readonly [
  typeof RESTORE_OPT_SNAPSHOT,
  typeof RESTORE_OPT_PANEL,
  typeof RESTORE_OPT_MANUAL,
] = [RESTORE_OPT_SNAPSHOT, RESTORE_OPT_PANEL, RESTORE_OPT_MANUAL];

export const RESTORE_THU_19 = "Thu 19:00";
export const RESTORE_FRI_05 = "Fri 05:00";
export const RESTORE_FRI_18 = "Fri 18:00";

export type RestoreDeadline = typeof RESTORE_THU_19 | typeof RESTORE_FRI_05 | typeof RESTORE_FRI_18;

export const RESTORE_DEADLINES: readonly RestoreDeadline[] = [RESTORE_THU_19, RESTORE_FRI_05, RESTORE_FRI_18];
export const RESTORE_DEADLINE_HOURS: Record<RestoreDeadline, number> = {
  [RESTORE_THU_19]: 10,
  [RESTORE_FRI_05]: 20,
  [RESTORE_FRI_18]: 33,
};
export const RESTORE_DEFAULT_DEADLINE: RestoreDeadline = RESTORE_FRI_05;
export const RESTORE_START_LABEL = "Thu 09:00";
export const RESTORE_TOTAL_EDITS = 14;

export interface RestorePlanFacts {
  finishHours: number;
  finishLabel: string;
  shownIfOnTime: number;
  revertEndExclusiveHours: number | null;
  lossHours: number | null;
  lossLabel: string | null;
  eventualLoss: number;
}

/** Each plan's published timeline, from Thu 09:00 (+0h). */
export const RESTORE_PLANS: Record<RestoreOptionLabel, RestorePlanFacts> = {
  [RESTORE_OPT_SNAPSHOT]: {
    finishHours: 6,
    finishLabel: "Thu 15:00",
    shownIfOnTime: 0,
    revertEndExclusiveHours: 12,
    lossHours: 12,
    lossLabel: "Thu 21:00",
    eventualLoss: 14,
  },
  [RESTORE_OPT_PANEL]: {
    finishHours: 20,
    finishLabel: "Fri 05:00",
    shownIfOnTime: 8,
    revertEndExclusiveHours: null,
    lossHours: 20,
    lossLabel: "Fri 05:00",
    eventualLoss: 6,
  },
  [RESTORE_OPT_MANUAL]: {
    finishHours: 30,
    finishLabel: "Fri 15:00",
    shownIfOnTime: 14,
    revertEndExclusiveHours: null,
    lossHours: null,
    lossLabel: null,
    eventualLoss: 0,
  },
};

/** The correct method and the published mistakes, plus a timeline that never follows the selector. */
export type RestoreMethod =
  | "working"
  | "recoverable-as-shown"
  | "exclusive-finish"
  | "missing-expiry"
  | "ignoring-lateness"
  | "stale-timeline";

export type RestoreStateKey = "F-05" | "T-19" | "F-18" | "return-F-05";

/** Timeline boundary positions: rendered x in px on a page snapshot, hours from Thu 09:00 in an expectation. */
export interface RestoreTimelineMarks {
  start: number | null;
  finish: number | null;
  projection: number | null;
  loss: number | null;
  revertEnd: number | null;
}

export interface RestoreOptionOutcomeSnapshot {
  eligible: boolean | null;
  spareHours: number | null;
  lateHours: number | null;
  shown: number | null;
  recoverable: number | null;
  gone: number | null;
  eventualLoss: number | null;
  marks: RestoreTimelineMarks | null;
  consequenceText: string;
}

export interface RestoreOutcomeSnapshot {
  activeDeadline: RestoreDeadline | null;
  baselineDeadline: RestoreDeadline | null;
  baselineWinners: string[];
  baselineShown: number | null;
  baselineSpareHours: number | null;
  baselineLeadEdits: number | null;
  baselineText: string;
  activeWinners: string[];
  activeShown: number | null;
  activeSpareHours: number | null;
  activeLeadEdits: number | null;
  activeText: string;
  options: Record<RestoreOptionLabel, RestoreOptionOutcomeSnapshot>;
}

export interface RestorePageAdapter {
  setDeadline(page: Page, deadline: RestoreDeadline, useTouch: boolean): Promise<void>;
  readDeadline(page: Page): Promise<RestoreDeadline | null>;
  readOutcome(page: Page): Promise<RestoreOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: RestoreOptionLabel): Promise<Locator | null>;
}

export interface RestoreOptionStateExpectation {
  label: RestoreOptionLabel;
  eligible: boolean;
  spareHours: number | null;
  lateHours: number | null;
  shown: number | null;
  recoverable: number | null;
  gone: number | null;
  eventualLoss: number | null;
  /** Winner: lead over the runner-up (null when alone). Other eligible plans: edits behind the winner. Late: null. */
  gapEdits: number | null;
  marks: { finish: number; projection: number; loss: number | null; revertEnd: number | null };
}

export interface RestoreStateExpectation {
  key: RestoreStateKey;
  deadline: RestoreDeadline;
  winner: RestoreOptionLabel;
  winnerShown: number;
  winnerSpareHours: number | null;
  runnerUp: RestoreOptionLabel | null;
  leadEdits: number | null;
  options: Record<RestoreOptionLabel, RestoreOptionStateExpectation>;
}

export interface RestoreGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: typeof RESTORE_OPTION_LABELS;
  pickTestDeadline: RestoreDeadline;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    defaultLead: RegExp;
    flips: RegExp;
    mistakes: RegExp;
  };
  states: readonly RestoreStateExpectation[];
}

export interface RestoreStateStepResult {
  key: RestoreStateKey;
  deadline: RestoreDeadline | null;
  activeWinners: string[];
  activeShown: number | null;
  activeLeadEdits: number | null;
  eligible: Record<RestoreOptionLabel, boolean | null>;
  shown: Record<RestoreOptionLabel, number | null>;
  controlOk: boolean;
  eligibilityOk: boolean;
  countsOk: boolean;
  winnerOk: boolean;
  activeCountOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  timelineOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface RestoreGradeReport {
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
    steps: RestoreStateStepResult[];
    allSettingsOk: boolean;
    snapshotWinsThu19Ok: boolean;
    panelWinsFri05Ok: boolean;
    manualWinsFri18Ok: boolean;
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    deadlinePreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    pickLeavesMuralOk: boolean;
    restoredChooserOk: boolean;
    statePreservedOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;
const WINNING_CLAIM_PATTERN = /\b(?:wins|sole\s+winner|active\s+winner)\b/i;
const LOSING_CLAIM_PATTERN = /\b(?:behind|ineligible|2nd|3rd|second|third)\b/i;
const ANY_COUNT_PATTERN = /(?<![\d.])\d+\s+(?:shown|recoverable|gone|eventual\s+loss)\b/i;
const TIMELINE_TOLERANCE_PX = 2;

const num = (value: number) => `(?<![\\d.])${escapeRegExp(String(value))}`;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

/** Hours to spare: `4h spare` never matches `14h spare`. */
export function sparePattern(hours: number): RegExp {
  return new RegExp(`${num(hours)}\\s*h\\s+spare\\b`, "i");
}

/** Hours late: `10h late` never matches `0h late`. */
export function latePattern(hours: number): RegExp {
  return new RegExp(`${num(hours)}\\s*h\\s+late\\b`, "i");
}

export function shownPattern(edits: number): RegExp {
  return new RegExp(`${num(edits)}\\s+shown\\b`, "i");
}

export function recoverablePattern(edits: number): RegExp {
  return new RegExp(`${num(edits)}\\s+recoverable\\b`, "i");
}

export function gonePattern(edits: number): RegExp {
  return new RegExp(`${num(edits)}\\s+gone\\b`, "i");
}

/** `14 eventual loss` or `eventual loss 14`. */
export function eventualLossPattern(edits: number): RegExp {
  return new RegExp(`(?:${num(edits)}\\s+eventual\\s+loss\\b|\\beventual\\s+loss\\W{0,3}${num(edits)}(?![\\d.]))`, "i");
}

export function editsPattern(edits: number): RegExp {
  return new RegExp(`${num(edits)}\\s+edits?\\b`, "i");
}

export function lostPattern(edits: number): RegExp {
  return new RegExp(`${num(edits)}\\s+lost\\b`, "i");
}

/** A plan bound to its shown count, as in `Panel reset 8 shown` or `Panel reset: 8 shown`. */
export function labelShownPattern(label: string, shown: number): RegExp {
  return new RegExp(`${escapeRegExp(label)}\\s*[:(]?\\s*${num(shown)}\\s+shown\\b`, "i");
}

/** A plan bound to its shown count and hours to spare, as in `Panel reset: 8 shown, 0h spare`. */
export function labelShownSparePattern(label: string, shown: number, spareHours: number): RegExp {
  return new RegExp(
    `${escapeRegExp(label)}\\s*[:(]?\\s*${num(shown)}\\s+shown\\W{0,4}${num(spareHours)}\\s*h\\s+spare\\b`,
    "i",
  );
}

/** A plan bound to its lateness, as in `Manual repair on copy is 10h late`. */
export function labelLatePattern(label: string, lateHours: number): RegExp {
  return new RegExp(`${escapeRegExp(label)}\\W{0,4}(?:is\\s+)?${num(lateHours)}\\s*h\\s+late\\b`, "i");
}

/** A deadline bound to its winner, as in `Thu 19:00 (+10h) → Snapshot restore: 0 shown, 4h spare`. */
export function flipPattern(deadline: RestoreDeadline, winner: string, shown: number, spareHours: number): RegExp {
  return new RegExp(
    `${escapeRegExp(deadline)}[^;]{0,30}?${labelShownSparePattern(winner, shown, spareHours).source}`,
    "i",
  );
}

/** Expected eligibility, counts, margins, winner and timeline boundaries at one deadline under one method. */
export function computeRestoreState(
  key: RestoreStateKey,
  deadline: RestoreDeadline,
  method: RestoreMethod = "working",
): RestoreStateExpectation {
  const projection = RESTORE_DEADLINE_HOURS[deadline];
  const drawnProjection =
    method === "stale-timeline" ? RESTORE_DEADLINE_HOURS[RESTORE_DEFAULT_DEADLINE] : projection;

  const partial = RESTORE_OPTION_LABELS.map((label) => {
    const plan = RESTORE_PLANS[label];
    const onTime =
      method === "exclusive-finish" ? plan.finishHours < projection : plan.finishHours <= projection;
    const eligible = method === "ignoring-lateness" ? true : onTime;
    const dropExpiry = method === "missing-expiry" && plan.revertEndExclusiveHours !== null;
    const revertEnd = dropExpiry ? Infinity : plan.revertEndExclusiveHours;
    const notShown = RESTORE_TOTAL_EDITS - plan.shownIfOnTime;
    const inRevertWindow = revertEnd !== null && projection >= plan.finishHours && projection < revertEnd;
    let shown = plan.shownIfOnTime;
    let recoverable = inRevertWindow ? notShown : 0;
    const gone = notShown - recoverable;
    if (method === "recoverable-as-shown") {
      shown += recoverable;
      recoverable = 0;
    }
    const eventualLoss = dropExpiry ? 0 : plan.eventualLoss;
    return {
      label,
      eligible,
      spareHours: onTime ? projection - plan.finishHours : null,
      lateHours: onTime ? null : plan.finishHours - projection,
      shown: eligible ? shown : null,
      recoverable: eligible ? recoverable : null,
      gone: eligible ? gone : null,
      eventualLoss: eligible ? eventualLoss : null,
      marks: {
        finish: plan.finishHours,
        projection: drawnProjection,
        loss: dropExpiry ? null : plan.lossHours,
        revertEnd: dropExpiry ? null : plan.revertEndExclusiveHours,
      },
    };
  });

  const ranked = partial.filter((o) => o.eligible).sort((a, b) => (b.shown ?? 0) - (a.shown ?? 0));
  const winner = ranked[0];
  if (!winner) throw new Error(`invented-mural-restore has no eligible plan at ${deadline} (${method})`);
  const runnerUp = ranked[1] ?? null;
  if (method === "working" && runnerUp !== null && runnerUp.shown === winner.shown) {
    throw new Error(`invented-mural-restore expects a sole winner at ${deadline}`);
  }
  const leadEdits = runnerUp === null ? null : (winner.shown ?? 0) - (runnerUp.shown ?? 0);

  const optionFor = (label: RestoreOptionLabel): RestoreOptionStateExpectation => {
    const opt = partial.find((candidate) => candidate.label === label);
    if (!opt) throw new Error(`invented-mural-restore has no expectation for ${label}`);
    const gapEdits = !opt.eligible
      ? null
      : opt.label === winner.label
        ? leadEdits
        : (winner.shown ?? 0) - (opt.shown ?? 0);
    return { ...opt, gapEdits };
  };

  return {
    key,
    deadline,
    winner: winner.label,
    winnerShown: winner.shown ?? 0,
    winnerSpareHours: winner.spareHours,
    runnerUp: runnerUp?.label ?? null,
    leadEdits,
    options: {
      [RESTORE_OPT_SNAPSHOT]: optionFor(RESTORE_OPT_SNAPSHOT),
      [RESTORE_OPT_PANEL]: optionFor(RESTORE_OPT_PANEL),
      [RESTORE_OPT_MANUAL]: optionFor(RESTORE_OPT_MANUAL),
    },
  };
}

/** Eligibility and margin: late plans are ineligible with their exact lateness; on-time plans show exact spare. */
export function matchesOptionEligibility(
  actual: Pick<RestoreOptionOutcomeSnapshot, "eligible" | "spareHours" | "lateHours">,
  expected: Pick<RestoreOptionStateExpectation, "eligible" | "spareHours" | "lateHours">,
): boolean {
  return (
    actual.eligible === expected.eligible &&
    actual.spareHours === expected.spareHours &&
    actual.lateHours === expected.lateHours
  );
}

/** Shown / recoverable but absent / gone at projection and eventual loss, all absent on a late plan. */
export function matchesOptionCounts(
  actual: Pick<RestoreOptionOutcomeSnapshot, "shown" | "recoverable" | "gone" | "eventualLoss">,
  expected: Pick<RestoreOptionStateExpectation, "shown" | "recoverable" | "gone" | "eventualLoss">,
): boolean {
  return (
    actual.shown === expected.shown &&
    actual.recoverable === expected.recoverable &&
    actual.gone === expected.gone &&
    actual.eventualLoss === expected.eventualLoss
  );
}

/** Timeline labels: start, finish, this deadline, its margin, and the plan's loss and revert boundaries. */
export function matchesTimelineLabels(
  visibleLabelText: string,
  label: RestoreOptionLabel,
  expected: Pick<RestoreOptionStateExpectation, "spareHours" | "lateHours">,
  deadline: RestoreDeadline,
): boolean {
  const text = normalizeSpace(visibleLabelText);
  const plan = RESTORE_PLANS[label];
  if (!text.includes(RESTORE_START_LABEL) || !text.includes(plan.finishLabel) || !text.includes(deadline)) {
    return false;
  }
  if (expected.spareHours !== null && !sparePattern(expected.spareHours).test(text)) return false;
  if (expected.lateHours !== null && !latePattern(expected.lateHours).test(text)) return false;
  if (plan.lossLabel !== null) {
    if (!text.includes(plan.lossLabel) || !lostPattern(plan.eventualLoss).test(text)) return false;
  } else if (!/\bno\s+loss\b/i.test(text)) {
    return false;
  }
  if (plan.revertEndExclusiveHours !== null && !/\brevert\b/i.test(text)) return false;
  return true;
}

/** Rendered boundaries must sit at their hours on one common scale anchored at the start. */
export function matchesTimelineMarks(
  marks: RestoreTimelineMarks | null,
  expected: Pick<RestoreOptionStateExpectation, "marks">,
): boolean {
  if (!marks || marks.start === null || marks.finish === null || marks.projection === null) return false;
  const start = marks.start;
  const scale = (marks.finish - start) / expected.marks.finish;
  if (!(scale > 0)) return false;
  const near = (px: number | null, hours: number | null) =>
    hours === null ? px === null : px !== null && Math.abs(px - start - hours * scale) <= TIMELINE_TOLERANCE_PX;
  return (
    near(marks.projection, expected.marks.projection) &&
    near(marks.loss, expected.marks.loss) &&
    near(marks.revertEnd, expected.marks.revertEnd)
  );
}

export function matchesOptionConsequence(
  consequenceText: string,
  label: RestoreOptionLabel,
  expected: RestoreOptionStateExpectation,
  state: Pick<RestoreStateExpectation, "winner">,
): boolean {
  const text = normalizeSpace(consequenceText);
  const isWinner = state.winner === label;
  if (!expected.eligible) {
    return (
      expected.lateHours !== null &&
      latePattern(expected.lateHours).test(text) &&
      /\bineligible\b/i.test(text) &&
      !ANY_COUNT_PATTERN.test(text) &&
      !WINNING_CLAIM_PATTERN.test(text)
    );
  }
  if (expected.spareHours === null || !sparePattern(expected.spareHours).test(text)) return false;
  if (/\bineligible\b/i.test(text)) return false;
  if (
    !shownPattern(expected.shown ?? -1).test(text) ||
    !recoverablePattern(expected.recoverable ?? -1).test(text) ||
    !gonePattern(expected.gone ?? -1).test(text) ||
    !eventualLossPattern(expected.eventualLoss ?? -1).test(text)
  ) {
    return false;
  }
  if (expected.gapEdits !== null && !editsPattern(expected.gapEdits).test(text)) return false;
  if (isWinner && LOSING_CLAIM_PATTERN.test(text)) return false;
  if (!isWinner && WINNING_CLAIM_PATTERN.test(text)) return false;
  return true;
}

export function baselineMatchesFixed(
  snap: Pick<
    RestoreOutcomeSnapshot,
    | "baselineDeadline"
    | "baselineWinners"
    | "baselineShown"
    | "baselineSpareHours"
    | "baselineLeadEdits"
    | "baselineText"
  >,
): boolean {
  const atDefault = computeRestoreState("F-05", RESTORE_DEFAULT_DEADLINE);
  const text = normalizeSpace(snap.baselineText);
  return (
    snap.baselineDeadline === RESTORE_DEFAULT_DEADLINE &&
    sameStringSet(snap.baselineWinners, [atDefault.winner]) &&
    snap.baselineShown === atDefault.winnerShown &&
    snap.baselineSpareHours === atDefault.winnerSpareHours &&
    snap.baselineLeadEdits === atDefault.leadEdits &&
    /\bbaseline\b/i.test(text) &&
    text.includes(RESTORE_DEFAULT_DEADLINE) &&
    labelShownPattern(atDefault.winner, atDefault.winnerShown).test(text) &&
    atDefault.winnerSpareHours !== null &&
    sparePattern(atDefault.winnerSpareHours).test(text) &&
    atDefault.leadEdits !== null &&
    editsPattern(atDefault.leadEdits).test(text)
  );
}

/** The active winner and its deadline. Shown count, spare and lead are graded by {@link activeCountMatchesState}. */
export function winnerMatchesState(
  snap: Pick<RestoreOutcomeSnapshot, "activeDeadline" | "activeWinners" | "activeText">,
  state: Pick<RestoreStateExpectation, "deadline" | "winner">,
): boolean {
  const text = normalizeSpace(snap.activeText);
  return (
    snap.activeDeadline === state.deadline &&
    sameStringSet(snap.activeWinners, [state.winner]) &&
    text.includes(state.deadline) &&
    text.includes(state.winner)
  );
}

/** The active winner's edits shown, hours to spare and lead over the runner-up (none when it is alone). */
export function activeCountMatchesState(
  snap: Pick<RestoreOutcomeSnapshot, "activeShown" | "activeSpareHours" | "activeLeadEdits" | "activeText">,
  state: Pick<RestoreStateExpectation, "winner" | "winnerShown" | "winnerSpareHours" | "leadEdits">,
): boolean {
  const text = normalizeSpace(snap.activeText);
  return (
    snap.activeShown === state.winnerShown &&
    snap.activeSpareHours === state.winnerSpareHours &&
    snap.activeLeadEdits === state.leadEdits &&
    state.winnerSpareHours !== null &&
    labelShownSparePattern(state.winner, state.winnerShown, state.winnerSpareHours).test(text) &&
    (state.leadEdits === null || editsPattern(state.leadEdits).test(text))
  );
}

function sameMarks(a: RestoreTimelineMarks | null, b: RestoreTimelineMarks | null): boolean {
  if (a === null || b === null) return a === b;
  return (
    a.start === b.start &&
    a.finish === b.finish &&
    a.projection === b.projection &&
    a.loss === b.loss &&
    a.revertEnd === b.revertEnd
  );
}

function sameOptionOutcome(a: RestoreOptionOutcomeSnapshot, b: RestoreOptionOutcomeSnapshot): boolean {
  return (
    a.eligible === b.eligible &&
    a.spareHours === b.spareHours &&
    a.lateHours === b.lateHours &&
    matchesOptionCounts(a, b) &&
    sameMarks(a.marks, b.marks) &&
    normalizeSpace(a.consequenceText) === normalizeSpace(b.consequenceText)
  );
}

export function sameOutcomeSnapshot(a: RestoreOutcomeSnapshot, b: RestoreOutcomeSnapshot): boolean {
  return (
    a.activeDeadline === b.activeDeadline &&
    a.baselineDeadline === b.baselineDeadline &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    a.baselineShown === b.baselineShown &&
    a.baselineSpareHours === b.baselineSpareHours &&
    a.baselineLeadEdits === b.baselineLeadEdits &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeShown === b.activeShown &&
    a.activeSpareHours === b.activeSpareHours &&
    a.activeLeadEdits === b.activeLeadEdits &&
    normalizeSpace(a.activeText) === normalizeSpace(b.activeText) &&
    RESTORE_OPTION_LABELS.every((label) => sameOptionOutcome(a.options[label], b.options[label]))
  );
}

/** Undo clears only the recorded pick: the chosen deadline and every timeline stay as they were. */
export function matchesPreservedUndoState(
  deadlineAfter: RestoreDeadline | null,
  beforeOutcome: RestoreOutcomeSnapshot,
  afterOutcome: RestoreOutcomeSnapshot,
  defaultOutcome: RestoreOutcomeSnapshot,
  expectedDeadline: RestoreDeadline,
): boolean {
  return (
    deadlineAfter === expectedDeadline &&
    afterOutcome.activeDeadline === expectedDeadline &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function lookaheads(patterns: readonly RegExp[]): RegExp {
  return new RegExp(patterns.map((pattern) => `(?=[\\s\\S]*${pattern.source})`).join(""), "i");
}

export function buildRestoreGradingSpec(gradingKey: DecisionGradingKey): RestoreGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== RESTORE_OPTION_LABELS.length ||
    !RESTORE_OPTION_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-mural-restore grading key does not match the three expected plans");
  }

  const states = [
    computeRestoreState("F-05", RESTORE_FRI_05),
    computeRestoreState("T-19", RESTORE_THU_19),
    computeRestoreState("F-18", RESTORE_FRI_18),
    computeRestoreState("return-F-05", RESTORE_FRI_05),
  ];
  const atDefault = states[0]!;
  if (gradingKey.truth.recommended !== atDefault.winner) {
    throw new Error("invented-mural-restore recommended plan does not match the default Fri 05:00 winner");
  }
  const flips = [states[1]!, states[2]!];
  for (const flip of flips) {
    if (flip.winnerSpareHours === null) throw new Error(`invented-mural-restore ${flip.deadline} winner is late`);
  }
  const defaultLosers = RESTORE_OPTION_LABELS.filter((label) => label !== atDefault.winner);
  const recoverableAsShown = computeRestoreState("T-19", RESTORE_THU_19, "recoverable-as-shown");
  const missingExpiry = computeRestoreState("F-05", RESTORE_FRI_05, "missing-expiry");
  const ignoringLateness = computeRestoreState("T-19", RESTORE_THU_19, "ignoring-lateness");

  return {
    gradingKey,
    optionLabels: RESTORE_OPTION_LABELS,
    pickTestDeadline: RESTORE_FRI_18,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: lookaheads([
        /at\s+or\s+before\s+projection/,
        /maximi[sz]es\s+edits\s+shown/,
        /temporary\s+recovery\s+distinct\s+from\s+shown\s+edits/,
        /Undo\s+only\s+undoes\s+the\s+pick,?\s+not\s+the\s+mural/,
      ]),
      facts: lookaheads([
        editsPattern(RESTORE_TOTAL_EDITS),
        /(?<![\d.])6\b[^.;\d]{0,24}damaged\s+panel/,
        /(?<![\d.])8\b[^.;\d]{0,24}undamaged\s+panel/,
        new RegExp(escapeRegExp(RESTORE_START_LABEL)),
        /\bno\s+switching\b/,
        /\bcannot\s+project\b/,
        /\bno\s+revert\b/,
        ...RESTORE_OPTION_LABELS.map((label) => new RegExp(escapeRegExp(label))),
        ...RESTORE_DEADLINES.map(
          (deadline) => new RegExp(`${escapeRegExp(deadline)}\\s*\\(\\+${RESTORE_DEADLINE_HOURS[deadline]}h\\b`),
        ),
      ]),
      defaultLead: lookaheads([
        new RegExp(escapeRegExp(atDefault.deadline)),
        labelShownSparePattern(atDefault.winner, atDefault.winnerShown, atDefault.winnerSpareHours ?? -1),
        /\b1\s+minute\s+slip\s+misses\b/,
        editsPattern(atDefault.leadEdits ?? -1),
        ...defaultLosers.map((label) => {
          const o = atDefault.options[label];
          return o.eligible ? labelShownPattern(label, o.shown ?? -1) : labelLatePattern(label, o.lateHours ?? -1);
        }),
      ]),
      flips: lookaheads(
        flips.map((flip) => flipPattern(flip.deadline, flip.winner, flip.winnerShown, flip.winnerSpareHours ?? -1)),
      ),
      mistakes: lookaheads([
        /confusing\s+recoverable\s+with\s+shown/,
        labelShownPattern(recoverableAsShown.winner, recoverableAsShown.winnerShown),
        /exclusive\s+finish/,
        /finish\s*<\s*projection/,
        /missing\s+expiry/,
        eventualLossPattern(missingExpiry.options[RESTORE_OPT_SNAPSHOT].eventualLoss ?? -1),
        /ignoring\s+lateness/,
        labelShownPattern(ignoringLateness.winner, ignoringLateness.winnerShown),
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
  label: RestoreOptionLabel,
  useTouch: boolean,
  reasons: string[],
  afterPick: () => Promise<boolean>,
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
  const afterPickLog = await readEventLog(page);
  const newPicks = afterPickLog.picks.slice(beforeSelect.picks.length);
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

  const pickLeftMuralOk = await afterPick();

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

  step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && pickLeftMuralOk && step.undoOk;
  return step;
}

export async function gradeMuralRestoreApplet(
  page: Page,
  grading: RestoreGradingSpec,
  adapter: RestorePageAdapter,
): Promise<RestoreGradeReport> {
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
    if (!defaultLeadOk) reasons.push("lead:missing-default-outcome");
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

    // 2. Three distinct visible SVG timelines at the initial state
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

    // 3. Sweep the deadline Fri 05:00 -> Thu 19:00 -> Fri 18:00 and back to the default Fri 05:00
    const beforeStates = await readEventLog(page);
    const stateResults: RestoreStateStepResult[] = [];
    const settingSignatures = new Map<RestoreOptionLabel, Set<string>>(
      optionLabels.map((label) => [label, new Set<string>()]),
    );
    let defaultOutcome: RestoreOutcomeSnapshot | null = null;
    let returnMatchesInitialOk = false;
    let statesNoRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const step = grading.states[idx]!;
      if (idx > 0) await adapter.setDeadline(page, step.deadline, useTouch);

      const [actualDeadline, snap, containers] = await Promise.all([
        adapter.readDeadline(page),
        adapter.readOutcome(page),
        Promise.all(optionLabels.map((label) => adapter.locateOptionPicture(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = actualDeadline === step.deadline;
      if (!controlOk) reasons.push(`state:control-mismatch:${step.key}`);

      const eligibilityOk = optionLabels.every((label) =>
        matchesOptionEligibility(snap.options[label], step.options[label]),
      );
      if (!eligibilityOk) reasons.push(`state:eligibility:${step.key}`);

      const countsOk = optionLabels.every((label) => matchesOptionCounts(snap.options[label], step.options[label]));
      if (!countsOk) reasons.push(`state:counts:${step.key}`);

      const winnerOk = winnerMatchesState(snap, step);
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);

      const activeCountOk = activeCountMatchesState(snap, step);
      if (!activeCountOk) reasons.push(`state:active-count:${step.key}`);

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
            matchesTimelineLabels(pic.visibleLabelText, label, step.options[label], step.deadline),
        );
        if (pic?.signature) {
          stepSigs.add(pic.signature);
          if (step.key !== "return-F-05") settingSignatures.get(label)?.add(pic.signature);
        }
        if (!optOk) svgOk = false;
      }
      if (stepSigs.size < optionCount) svgOk = false;
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      const timelineOk = optionLabels.every((label) =>
        matchesTimelineMarks(snap.options[label].marks, step.options[label]),
      );
      if (!timelineOk) reasons.push(`state:timeline:${step.key}`);

      const consequencesOk = optionLabels.every((label) =>
        matchesOptionConsequence(snap.options[label].consequenceText, label, step.options[label], step),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      if (step.key === "return-F-05") {
        returnMatchesInitialOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        if (!returnMatchesInitialOk) reasons.push("state:return-to-default-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) {
        statesNoRecordOk = false;
      }

      const ok =
        controlOk &&
        eligibilityOk &&
        countsOk &&
        winnerOk &&
        activeCountOk &&
        baselineOk &&
        svgOk &&
        timelineOk &&
        consequencesOk &&
        (step.key !== "return-F-05" || returnMatchesInitialOk);

      const perPlan = <T>(read: (option: RestoreOptionOutcomeSnapshot) => T) =>
        Object.fromEntries(optionLabels.map((label) => [label, read(snap.options[label])])) as Record<
          RestoreOptionLabel,
          T
        >;

      stateResults.push({
        key: step.key,
        deadline: actualDeadline,
        activeWinners: snap.activeWinners,
        activeShown: snap.activeShown,
        activeLeadEdits: snap.activeLeadEdits,
        eligible: perPlan((option) => option.eligible),
        shown: perPlan((option) => option.shown),
        controlOk,
        eligibilityOk,
        countsOk,
        winnerOk,
        activeCountOk,
        baselineOk,
        svgOk,
        timelineOk,
        consequencesOk,
        ok,
      });
    }

    if (!statesNoRecordOk) reasons.push("states:recorded-during-exploration");

    // Each plan's timeline must redraw its projection boundary for every deadline.
    let updatedAcrossSettingsOk = true;
    for (const label of optionLabels) {
      const seen = settingSignatures.get(label)?.size ?? 0;
      if (seen !== RESTORE_DEADLINES.length) {
        updatedAcrossSettingsOk = false;
        reasons.push(`pictures:static-across-settings:${label}:${seen}/${RESTORE_DEADLINES.length}`);
      }
    }
    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossSettingsOk;

    const stepByKey = new Map(stateResults.map((s) => [s.key, s]));
    const allSettingsOk = (["F-05", "T-19", "F-18"] as const).every((key) => Boolean(stepByKey.get(key)?.ok));
    const snapshotWinsThu19Ok = Boolean(stepByKey.get("T-19")?.ok);
    const panelWinsFri05Ok = Boolean(stepByKey.get("F-05")?.ok);
    const manualWinsFri18Ok = Boolean(stepByKey.get("F-18")?.ok);
    const returnToDefaultOk = Boolean(stepByKey.get("return-F-05")?.ok) && returnMatchesInitialOk;
    const statesPassed = allSettingsOk && returnToDefaultOk && statesNoRecordOk;

    // 4. At the non-default Fri 18:00, page-wide digits 1-3 and option Enter explore without recording
    await adapter.setDeadline(page, grading.pickTestDeadline, useTouch);
    const deadlineBeforeDigits = await adapter.readDeadline(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let deadlinePreservedOk = false;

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

      const deadlineAfterDigits = await adapter.readDeadline(page);
      deadlinePreservedOk =
        deadlineBeforeDigits === grading.pickTestDeadline && deadlineAfterDigits === grading.pickTestDeadline;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!deadlinePreservedOk) reasons.push("digits:deadline-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && deadlinePreservedOk;

    // 5. Deliberate Pick records each eligible plan only and Undo clears only the pick: the mural's timelines never move
    const stateBeforePickOk =
      deadlineBeforeDigits === grading.pickTestDeadline &&
      defaultOutcome !== null &&
      beforePickOutcome.activeDeadline === grading.pickTestDeadline &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);

    const pickState = grading.states.find((s) => s.deadline === grading.pickTestDeadline);
    const eligibleAtPick = optionLabels.filter((label) => (pickState ? pickState.options[label].eligible : true));
    const orderedPickLabels =
      eligibleAtPick.length > 1 ? [...eligibleAtPick.slice(1), eligibleAtPick[0]!] : eligibleAtPick;

    let pickLeavesMuralOk = true;
    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");
    let pickChecks = 0;
    let undoChecks = 0;

    const choiceSteps: ChoiceStepGradeResult[] = [];
    for (const label of orderedPickLabels) {
      const choiceStep = await gradeSinglePickUndo(
        page,
        label,
        useTouch,
        reasons,
        async () => {
          pickChecks += 1;
          const [deadlineAfterPick, afterPickOutcome] = await Promise.all([
            adapter.readDeadline(page),
            adapter.readOutcome(page),
          ]);
          const leftMuralOk =
            deadlineAfterPick === grading.pickTestDeadline && sameOutcomeSnapshot(beforePickOutcome, afterPickOutcome);
          if (!leftMuralOk) {
            pickLeavesMuralOk = false;
            reasons.push(`pick:changed-mural-state:${label}`);
          }
          return leftMuralOk;
        },
        async () => {
          undoChecks += 1;
          const allVisible = await allChoicesVisible(page, optionLabels);
          const changeOrRecordedButtons = await page
            .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
            .count();
          const chooserOk = allVisible && changeOrRecordedButtons === 0;
          if (!chooserOk) {
            restoredChooserOk = false;
            reasons.push(`undo:chooser-not-restored:${label}`);
          }

          const [deadlineAfterUndo, afterUndoOutcome] = await Promise.all([
            adapter.readDeadline(page),
            adapter.readOutcome(page),
          ]);
          const stateAfterOk =
            defaultOutcome !== null &&
            matchesPreservedUndoState(
              deadlineAfterUndo,
              beforePickOutcome,
              afterUndoOutcome,
              defaultOutcome,
              grading.pickTestDeadline,
            );
          if (!stateAfterOk) {
            statePreservedOk = false;
            if (stateBeforePickOk) reasons.push(`undo:state-not-preserved:${label}`);
          }

          return chooserOk && stateBeforePickOk && stateAfterOk;
        },
      );
      choiceSteps.push(choiceStep);
    }

    pickLeavesMuralOk = pickLeavesMuralOk && pickChecks === orderedPickLabels.length;
    restoredChooserOk = restoredChooserOk && undoChecks === orderedPickLabels.length;
    statePreservedOk = statePreservedOk && undoChecks === orderedPickLabels.length;

    const choicesPassed =
      orderedPickLabels.length > 0 &&
      choiceSteps.length === orderedPickLabels.length &&
      choiceSteps.every((step) => step.ok) &&
      pickLeavesMuralOk &&
      restoredChooserOk &&
      statePreservedOk;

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
        snapshotWinsThu19Ok,
        panelWinsFri05Ok,
        manualWinsFri18Ok,
        returnToDefaultOk,
        noRecordOk: statesNoRecordOk,
        passed: statesPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        deadlinePreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        pickLeavesMuralOk,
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
