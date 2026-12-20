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

export type ClassDay = "Tuesday" | "Thursday";
export type ChangeStatus = "published" | "proposed";
export type TimetableAction = "keep" | "revert" | "leave" | "apply";

export const TIMETABLE_OPT_TUESDAY: ClassDay = "Tuesday";
export const TIMETABLE_OPT_THURSDAY: ClassDay = "Thursday";

export const TIMETABLE_PARTICIPANTS = [
  "Amina Patel",
  "Ben Ortiz",
  "Cora Lin",
  "Devon Brooks",
  "Elena Novak",
  "Farid Haddad",
  "Grace Okafor",
  "Hector Vega",
] as const;

export interface AttendeeRowSnapshot {
  name: string;
  canAttendTuesday: boolean | null;
  canAttendThursday: boolean | null;
}

export interface DayOptionOutcomeSnapshot {
  canAttendCount: number | null;
  cannotAttendCount: number | null;
  changes: number | null;
  actionText: string;
  consequenceText: string;
}

export interface TimetableOutcomeSnapshot {
  actualPublishedDay: ClassDay | null;
  baselineText: string;
  activeRecommendationText: string;
  activeWinner: ClassDay | null;
  activeAction: TimetableAction | null;
  activeChanges: number | null;
  attendees: AttendeeRowSnapshot[];
  tuesday: DayOptionOutcomeSnapshot;
  thursday: DayOptionOutcomeSnapshot;
}

export interface TimetableChangePageAdapter {
  setChangeStatus(page: Page, status: ChangeStatus, useTouch: boolean): Promise<void>;
  readChangeStatus(page: Page): Promise<ChangeStatus | null>;
  setHectorThursdayAvailable(page: Page, available: boolean, useTouch: boolean): Promise<void>;
  readHectorThursdayAvailable(page: Page): Promise<boolean | null>;
  readOutcome(page: Page): Promise<TimetableOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: ClassDay): Promise<Locator | null>;
}

export interface DayStateExpectation {
  canAttend: number;
  cannotAttend: number;
  cannotAttendNames: readonly string[];
  action: TimetableAction;
  changes: 0 | 1;
}

export type TimetableStateKey =
  | "published-tied"
  | "proposed-tied"
  | "proposed-broken"
  | "published-broken"
  | "return-published-tied";

export interface TimetableStateExpectation {
  key: TimetableStateKey;
  changeStatus: ChangeStatus;
  hectorThursdayAvailable: boolean;
  publishedDay: ClassDay;
  winner: ClassDay;
  winningAction: TimetableAction;
  winningChanges: 0 | 1;
  tiedOnAttendance: boolean;
  tuesday: DayStateExpectation;
  thursday: DayStateExpectation;
  bothDayCount: number;
  tuesdayOnlyCount: number;
  thursdayOnlyCount: number;
  neitherDayCount: number;
}

export interface TimetableChangeGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: readonly [ClassDay, ClassDay];
  pickTargetLabel: ClassDay;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    moveAndRoom: readonly RegExp[];
    moveStatus: RegExp;
    baselineTie: RegExp;
  };
  states: readonly TimetableStateExpectation[];
}

export interface TimetableStateStepResult {
  key: TimetableStateKey;
  changeStatus: ChangeStatus | null;
  hectorThursdayAvailable: boolean | null;
  publishedDay: ClassDay | null;
  activeWinner: ClassDay | null;
  activeAction: TimetableAction | null;
  activeChanges: number | null;
  tuesdaySignature: string | null;
  thursdaySignature: string | null;
  toggleOk: boolean;
  publishedDayOk: boolean;
  attendanceOk: boolean;
  actionsOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  ok: boolean;
}

export interface TimetableChangeGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    moveStatusOk: boolean;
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
    steps: TimetableStateStepResult[];
    allFourStatesOk: boolean;
    reversibleOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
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

const ACTION_PATTERNS: Record<TimetableAction, RegExp> = {
  keep: /\bkeep(?:s|ing)?\b/i,
  revert: /\brevert(?:s|ing)?\b/i,
  leave: /\bleav(?:e|es|ing)\b/i,
  apply: /\bappl(?:y|ies|ying)\b/i,
};

const DAY_SHORT_PATTERNS: Record<ClassDay, RegExp> = {
  Tuesday: /\bTue(?:sday)?\b/i,
  Thursday: /\bThu(?:rsday)?\b/i,
};

const EXPECTED_BASE_ATTENDANCE: ReadonlyArray<{
  readonly name: (typeof TIMETABLE_PARTICIPANTS)[number];
  readonly tuesday: boolean;
  readonly thursdayDefault: boolean;
  readonly switchesWithHector: boolean;
}> = [
  { name: "Amina Patel", tuesday: true, thursdayDefault: true, switchesWithHector: false },
  { name: "Ben Ortiz", tuesday: true, thursdayDefault: true, switchesWithHector: false },
  { name: "Cora Lin", tuesday: true, thursdayDefault: false, switchesWithHector: false },
  { name: "Devon Brooks", tuesday: true, thursdayDefault: false, switchesWithHector: false },
  { name: "Elena Novak", tuesday: false, thursdayDefault: true, switchesWithHector: false },
  { name: "Farid Haddad", tuesday: false, thursdayDefault: true, switchesWithHector: false },
  { name: "Grace Okafor", tuesday: false, thursdayDefault: false, switchesWithHector: false },
  { name: "Hector Vega", tuesday: true, thursdayDefault: true, switchesWithHector: true },
];

function oppositeStatusActions(status: ChangeStatus): readonly TimetableAction[] {
  return status === "published" ? ["leave", "apply"] : ["keep", "revert"];
}

function changeCountPattern(changes: 0 | 1): RegExp {
  return changes === 0
    ? /\b0\s+(?:timetable\s+)?(?:changes?|chg)\b/i
    : /\b1\s+(?:timetable\s+)?(?:change|chg)\b/i;
}

export function matchesExclusiveActionText(
  text: string,
  expected: TimetableAction,
  status: ChangeStatus,
): boolean {
  const normalized = normalizeSpace(text);
  if (!ACTION_PATTERNS[expected].test(normalized)) return false;
  for (const wrong of oppositeStatusActions(status)) {
    if (ACTION_PATTERNS[wrong].test(normalized)) return false;
  }
  const siblingSameStatus: TimetableAction =
    status === "published"
      ? expected === "keep"
        ? "revert"
        : "keep"
      : expected === "leave"
        ? "apply"
        : "leave";
  return !ACTION_PATTERNS[siblingSameStatus].test(normalized);
}

function cannotAttendCountPattern(count: number): RegExp {
  return new RegExp(
    `(?:\\b${count}\\s+(?:of\\s+\\d+\\s+)?(?:enrolled\\s+)?(?:participants?\\s+)?(?:cannot(?:\\s+attend)?|unable(?:\\s+to\\s+attend)?|miss(?:ing)?)\\b|\\b(?:cannot(?:\\s+attend)?|unable(?:\\s+to\\s+attend)?)[:\\s]+${count}\\b)`,
    "i",
  );
}

function canAttendCountPattern(count: number): RegExp {
  return new RegExp(
    `(?:\\b${count}\\s+(?:of\\s+\\d+\\s+)?(?:enrolled\\s+)?(?:participants?\\s+)?(?:can(?:\\s+attend)?|attending)\\b|\\b(?:can(?:\\s+attend)?|attending)[:\\s]+${count}\\b)`,
    "i",
  );
}

function activeCountsPattern(tueCannot: number, thuCannot: number): RegExp {
  return new RegExp(
    `(?:\\b${tueCannot}\\s*(?:vs\\.?|to|:|-|–)\\s*${thuCannot}\\b|\\bTuesday\\b[^.;\\n]*\\b${tueCannot}\\b[^.;\\n]*\\bThursday\\b[^.;\\n]*\\b${thuCannot}\\b|\\bThursday\\b[^.;\\n]*\\b${thuCannot}\\b[^.;\\n]*\\bTuesday\\b[^.;\\n]*\\b${tueCannot}\\b)`,
    "i",
  );
}

export function matchesOptionConsequence(
  consequenceText: string,
  expected: DayStateExpectation,
  publishedDay: ClassDay,
  status: ChangeStatus,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!ACTION_PATTERNS[expected.action].test(normalized)) return false;
  if (!changeCountPattern(expected.changes).test(normalized)) return false;
  if (!new RegExp(`\\b${publishedDay}\\b`, "i").test(normalized)) return false;
  if (!cannotAttendCountPattern(expected.cannotAttend).test(normalized)) return false;
  for (const wrong of oppositeStatusActions(status)) {
    if (ACTION_PATTERNS[wrong].test(normalized)) return false;
  }
  return true;
}

export function matchesOptionSvgLabels(
  visibleLabelText: string,
  day: ClassDay,
  expected: DayStateExpectation,
  publishedDay: ClassDay,
  status: ChangeStatus,
): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  if (!DAY_SHORT_PATTERNS[day].test(normalized)) return false;
  if (!ACTION_PATTERNS[expected.action].test(normalized)) return false;
  if (!changeCountPattern(expected.changes).test(normalized)) return false;
  const publishedRe = new RegExp(
    `(?:published|live)[\\s:]+${DAY_SHORT_PATTERNS[publishedDay].source}|${DAY_SHORT_PATTERNS[publishedDay].source}[\\s(]+(?:published|live)`,
    "i",
  );
  if (!publishedRe.test(normalized)) return false;
  if (!canAttendCountPattern(expected.canAttend).test(normalized)) return false;
  if (!cannotAttendCountPattern(expected.cannotAttend).test(normalized)) return false;
  if (!/\bboth[- ]day/i.test(normalized)) return false;
  if (!/(?:\bneither[- ]day|\bGrace\b)/i.test(normalized)) return false;
  for (const wrong of oppositeStatusActions(status)) {
    if (ACTION_PATTERNS[wrong].test(normalized)) return false;
  }
  return true;
}

export function baselineTextMatchesFixed(text: string): boolean {
  const normalized = normalizeSpace(text);
  return (
    /\bThursday\b/i.test(normalized) &&
    ACTION_PATTERNS.keep.test(normalized) &&
    changeCountPattern(0).test(normalized) &&
    !ACTION_PATTERNS.leave.test(normalized) &&
    !ACTION_PATTERNS.apply.test(normalized) &&
    !/\bTuesday\b\s*(?:wins?|recommended|—|-|:)/i.test(normalized)
  );
}

export function matchesRosterRows(
  attendees: readonly AttendeeRowSnapshot[],
  hectorThursdayAvailable: boolean,
): boolean {
  if (attendees.length !== EXPECTED_BASE_ATTENDANCE.length) return false;
  const byName = new Map<string, AttendeeRowSnapshot>();
  for (const row of attendees) {
    const key = normalizeSpace(row.name);
    if (byName.has(key)) return false;
    byName.set(key, row);
  }
  for (const expected of EXPECTED_BASE_ATTENDANCE) {
    const actual = byName.get(expected.name);
    if (!actual) return false;
    const expectedThu = expected.switchesWithHector ? hectorThursdayAvailable : expected.thursdayDefault;
    if (actual.canAttendTuesday !== expected.tuesday || actual.canAttendThursday !== expectedThu) {
      return false;
    }
  }
  return true;
}

function sameAttendees(a: readonly AttendeeRowSnapshot[], b: readonly AttendeeRowSnapshot[]): boolean {
  if (a.length !== b.length) return false;
  const mapB = new Map(b.map((r) => [normalizeSpace(r.name), r]));
  return a.every((row) => {
    const other = mapB.get(normalizeSpace(row.name));
    return (
      other !== undefined &&
      row.canAttendTuesday === other.canAttendTuesday &&
      row.canAttendThursday === other.canAttendThursday
    );
  });
}

function sameOutcomeSnapshot(a: TimetableOutcomeSnapshot, b: TimetableOutcomeSnapshot): boolean {
  return (
    a.actualPublishedDay === b.actualPublishedDay &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    normalizeSpace(a.activeRecommendationText) === normalizeSpace(b.activeRecommendationText) &&
    a.activeWinner === b.activeWinner &&
    a.activeAction === b.activeAction &&
    a.activeChanges === b.activeChanges &&
    a.tuesday.canAttendCount === b.tuesday.canAttendCount &&
    a.tuesday.cannotAttendCount === b.tuesday.cannotAttendCount &&
    a.tuesday.changes === b.tuesday.changes &&
    normalizeSpace(a.tuesday.actionText) === normalizeSpace(b.tuesday.actionText) &&
    a.thursday.canAttendCount === b.thursday.canAttendCount &&
    a.thursday.cannotAttendCount === b.thursday.cannotAttendCount &&
    a.thursday.changes === b.thursday.changes &&
    normalizeSpace(a.thursday.actionText) === normalizeSpace(b.thursday.actionText) &&
    sameAttendees(a.attendees, b.attendees)
  );
}

export function matchesPreservedUndoState(
  statusAfter: ChangeStatus | null,
  hectorAfter: boolean | null,
  beforeOutcome: TimetableOutcomeSnapshot,
  afterOutcome: TimetableOutcomeSnapshot,
  defaultOutcome: TimetableOutcomeSnapshot,
): boolean {
  if (statusAfter !== "proposed" || hectorAfter !== false) return false;
  if (!baselineTextMatchesFixed(afterOutcome.baselineText)) return false;
  if (!sameOutcomeSnapshot(beforeOutcome, afterOutcome)) return false;
  if (sameOutcomeSnapshot(afterOutcome, defaultOutcome)) return false;
  const hectorRow = afterOutcome.attendees.find((r) => normalizeSpace(r.name) === "Hector Vega");
  return hectorRow?.canAttendThursday === false;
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

export function buildTimetableChangeGradingSpec(gradingKey: DecisionGradingKey): TimetableChangeGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== 2 ||
    optionLabels[0] !== TIMETABLE_OPT_TUESDAY ||
    optionLabels[1] !== TIMETABLE_OPT_THURSDAY
  ) {
    throw new Error("invented-timetable-change grading key does not match the two expected options");
  }

  const tueCannot = ["Elena Novak", "Farid Haddad", "Grace Okafor"] as const;
  const thuCannotTied = ["Cora Lin", "Devon Brooks", "Grace Okafor"] as const;
  const thuCannotBroken = ["Cora Lin", "Devon Brooks", "Grace Okafor", "Hector Vega"] as const;

  const publishedTied: TimetableStateExpectation = {
    key: "published-tied",
    changeStatus: "published",
    hectorThursdayAvailable: true,
    publishedDay: "Thursday",
    winner: "Thursday",
    winningAction: "keep",
    winningChanges: 0,
    tiedOnAttendance: true,
    tuesday: { canAttend: 5, cannotAttend: 3, cannotAttendNames: tueCannot, action: "revert", changes: 1 },
    thursday: { canAttend: 5, cannotAttend: 3, cannotAttendNames: thuCannotTied, action: "keep", changes: 0 },
    bothDayCount: 3,
    tuesdayOnlyCount: 2,
    thursdayOnlyCount: 2,
    neitherDayCount: 1,
  };

  const proposedTied: TimetableStateExpectation = {
    key: "proposed-tied",
    changeStatus: "proposed",
    hectorThursdayAvailable: true,
    publishedDay: "Tuesday",
    winner: "Tuesday",
    winningAction: "leave",
    winningChanges: 0,
    tiedOnAttendance: true,
    tuesday: { canAttend: 5, cannotAttend: 3, cannotAttendNames: tueCannot, action: "leave", changes: 0 },
    thursday: { canAttend: 5, cannotAttend: 3, cannotAttendNames: thuCannotTied, action: "apply", changes: 1 },
    bothDayCount: 3,
    tuesdayOnlyCount: 2,
    thursdayOnlyCount: 2,
    neitherDayCount: 1,
  };

  const proposedBroken: TimetableStateExpectation = {
    key: "proposed-broken",
    changeStatus: "proposed",
    hectorThursdayAvailable: false,
    publishedDay: "Tuesday",
    winner: "Tuesday",
    winningAction: "leave",
    winningChanges: 0,
    tiedOnAttendance: false,
    tuesday: { canAttend: 5, cannotAttend: 3, cannotAttendNames: tueCannot, action: "leave", changes: 0 },
    thursday: { canAttend: 4, cannotAttend: 4, cannotAttendNames: thuCannotBroken, action: "apply", changes: 1 },
    bothDayCount: 2,
    tuesdayOnlyCount: 3,
    thursdayOnlyCount: 2,
    neitherDayCount: 1,
  };

  const publishedBroken: TimetableStateExpectation = {
    key: "published-broken",
    changeStatus: "published",
    hectorThursdayAvailable: false,
    publishedDay: "Thursday",
    winner: "Tuesday",
    winningAction: "revert",
    winningChanges: 1,
    tiedOnAttendance: false,
    tuesday: { canAttend: 5, cannotAttend: 3, cannotAttendNames: tueCannot, action: "revert", changes: 1 },
    thursday: { canAttend: 4, cannotAttend: 4, cannotAttendNames: thuCannotBroken, action: "keep", changes: 0 },
    bothDayCount: 2,
    tuesdayOnlyCount: 3,
    thursdayOnlyCount: 2,
    neitherDayCount: 1,
  };

  const returnPublishedTied: TimetableStateExpectation = {
    ...publishedTied,
    key: "return-published-tied",
  };

  return {
    gradingKey,
    optionLabels: [TIMETABLE_OPT_TUESDAY, TIMETABLE_OPT_THURSDAY],
    pickTargetLabel: TIMETABLE_OPT_TUESDAY,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /Pick the evening that leaves the fewest enrolled participants unable to attend;\s*if both evenings leave the same number unable to attend,\s*do not churn the currently published timetable/i,
      moveAndRoom: [
        /(?:moved?\s+from\s+Tuesday\s+to\s+Thursday|Tuesday\s*(?:->|→|to)\s*Thursday)/i,
        /(?:Room\s+2B[\s\S]*(?:available|open)[\s\S]*both\s+days|both\s+days[\s\S]*Room\s+2B)/i,
      ],
      moveStatus: /\bpublished\b[\s\S]*\bproposed\b|\bproposed\b[\s\S]*\bpublished\b/i,
      baselineTie: /\b3\s*(?:vs\.?|to|:|-|–)\s*3\b[\s\S]*\b8\b|\b8\b[\s\S]*\b3\s*(?:vs\.?|to|:|-|–)\s*3\b/i,
    },
    states: [publishedTied, proposedTied, proposedBroken, publishedBroken, returnPublishedTied],
  };
}

async function gradeSinglePickUndo(
  page: Page,
  label: ClassDay,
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

export async function gradeTimetableChangeApplet(
  page: Page,
  grading: TimetableChangeGradingSpec,
  adapter: TimetableChangePageAdapter,
): Promise<TimetableChangeGradeReport> {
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

    // 1. First-screen lead checks (before scrolling or toggling)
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

    let moveStatusOk = true;
    for (const pat of [
      ...grading.leadChecks.moveAndRoom,
      grading.leadChecks.moveStatus,
      grading.leadChecks.baselineTie,
    ]) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        moveStatusOk = false;
        break;
      }
    }
    if (!moveStatusOk) reasons.push("lead:missing-move-status");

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
      headingOk && purposeOk && moveStatusOk && recommendationLeading && baselineActiveDistinctOk;

    // 2. Initial SVG picture geometry & distinctness across the two options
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

    // 3. Exercise both toggles across all four states + return to default (reversible)
    const beforeStates = await readEventLog(page);
    const stateResults: TimetableStateStepResult[] = [];
    const seenStatePicturePairs = new Set<string>();
    let defaultOutcome: TimetableOutcomeSnapshot | null = null;
    let statesNoRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const step = grading.states[idx]!;
      if (idx > 0) {
        await adapter.setChangeStatus(page, step.changeStatus, useTouch);
        await adapter.setHectorThursdayAvailable(page, step.hectorThursdayAvailable, useTouch);
      }

      const [actualStatus, actualHector, snap, tueContainer, thuContainer] = await Promise.all([
        adapter.readChangeStatus(page),
        adapter.readHectorThursdayAvailable(page),
        adapter.readOutcome(page),
        adapter.locateOptionPicture(page, TIMETABLE_OPT_TUESDAY),
        adapter.locateOptionPicture(page, TIMETABLE_OPT_THURSDAY),
      ]);

      if (idx === 0) defaultOutcome = snap;

      const toggleOk = actualStatus === step.changeStatus && actualHector === step.hectorThursdayAvailable;
      if (!toggleOk) reasons.push(`state:toggle-mismatch:${step.key}`);

      const publishedDayOk = snap.actualPublishedDay === step.publishedDay;
      if (!publishedDayOk) reasons.push(`state:published-day:${step.key}`);

      const attendanceOk =
        matchesRosterRows(snap.attendees, step.hectorThursdayAvailable) &&
        snap.tuesday.canAttendCount === step.tuesday.canAttend &&
        snap.tuesday.cannotAttendCount === step.tuesday.cannotAttend &&
        snap.thursday.canAttendCount === step.thursday.canAttend &&
        snap.thursday.cannotAttendCount === step.thursday.cannotAttend;
      if (!attendanceOk) reasons.push(`state:attendance:${step.key}`);

      const actionsOk =
        snap.tuesday.changes === step.tuesday.changes &&
        snap.thursday.changes === step.thursday.changes &&
        matchesExclusiveActionText(snap.tuesday.actionText, step.tuesday.action, step.changeStatus) &&
        matchesExclusiveActionText(snap.thursday.actionText, step.thursday.action, step.changeStatus) &&
        matchesOptionConsequence(snap.tuesday.consequenceText, step.tuesday, step.publishedDay, step.changeStatus) &&
        matchesOptionConsequence(snap.thursday.consequenceText, step.thursday, step.publishedDay, step.changeStatus);
      if (!actionsOk) reasons.push(`state:actions:${step.key}`);

      const normalizedActive = normalizeSpace(snap.activeRecommendationText);
      const activeTextOk =
        new RegExp(`\\b${step.winner}\\b`, "i").test(normalizedActive) &&
        ACTION_PATTERNS[step.winningAction].test(normalizedActive) &&
        changeCountPattern(step.winningChanges).test(normalizedActive) &&
        new RegExp(`\\b${step.publishedDay}\\b`, "i").test(normalizedActive) &&
        activeCountsPattern(step.tuesday.cannotAttend, step.thursday.cannotAttend).test(normalizedActive) &&
        oppositeStatusActions(step.changeStatus).every((wrong) => !ACTION_PATTERNS[wrong].test(normalizedActive));
      const winnerOk =
        snap.activeWinner === step.winner &&
        snap.activeAction === step.winningAction &&
        snap.activeChanges === step.winningChanges &&
        activeTextOk;
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);

      const baselineOk = baselineTextMatchesFixed(snap.baselineText);
      if (!baselineOk) reasons.push(`state:baseline-drifted:${step.key}`);

      const [tuePic, thuPic] = await Promise.all([
        tueContainer ? readSvgLabelEvidence(tueContainer) : Promise.resolve(null),
        thuContainer ? readSvgLabelEvidence(thuContainer) : Promise.resolve(null),
      ]);

      const tueSvgOk = Boolean(
        tuePic &&
          tuePic.visible &&
          tuePic.fitsViewport &&
          tuePic.signature &&
          tuePic.clippedLabelCount === 0 &&
          tuePic.overlappingLabelCount === 0 &&
          tuePic.minLabelPx !== null &&
          tuePic.minLabelPx >= grading.minPictureLabelPx &&
          matchesOptionSvgLabels(
            tuePic.visibleLabelText,
            TIMETABLE_OPT_TUESDAY,
            step.tuesday,
            step.publishedDay,
            step.changeStatus,
          ),
      );
      const thuSvgOk = Boolean(
        thuPic &&
          thuPic.visible &&
          thuPic.fitsViewport &&
          thuPic.signature &&
          thuPic.clippedLabelCount === 0 &&
          thuPic.overlappingLabelCount === 0 &&
          thuPic.minLabelPx !== null &&
          thuPic.minLabelPx >= grading.minPictureLabelPx &&
          matchesOptionSvgLabels(
            thuPic.visibleLabelText,
            TIMETABLE_OPT_THURSDAY,
            step.thursday,
            step.publishedDay,
            step.changeStatus,
          ),
      );
      const pairDistinct = Boolean(tuePic?.signature && thuPic?.signature && tuePic.signature !== thuPic.signature);
      const svgOk = tueSvgOk && thuSvgOk && pairDistinct;
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      if (tuePic?.signature && thuPic?.signature) {
        seenStatePicturePairs.add(`${tuePic.signature}::${thuPic.signature}`);
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) {
        statesNoRecordOk = false;
      }

      stateResults.push({
        key: step.key,
        changeStatus: actualStatus,
        hectorThursdayAvailable: actualHector,
        publishedDay: snap.actualPublishedDay,
        activeWinner: snap.activeWinner,
        activeAction: snap.activeAction,
        activeChanges: snap.activeChanges,
        tuesdaySignature: tuePic?.signature ?? null,
        thursdaySignature: thuPic?.signature ?? null,
        toggleOk,
        publishedDayOk,
        attendanceOk,
        actionsOk,
        winnerOk,
        baselineOk,
        svgOk,
        ok: toggleOk && publishedDayOk && attendanceOk && actionsOk && winnerOk && baselineOk && svgOk,
      });
    }

    if (!statesNoRecordOk) reasons.push("states:recorded-during-exploration");
    const updatedAcrossStatesOk = seenStatePicturePairs.size >= 3;
    if (!updatedAcrossStatesOk) reasons.push(`pictures:stale-across-states:${seenStatePicturePairs.size}`);

    const picturesPassed = geometryOk && distinctPictureCount === optionCount && updatedAcrossStatesOk;
    const fourStateKeys: readonly TimetableStateKey[] = [
      "published-tied",
      "proposed-tied",
      "proposed-broken",
      "published-broken",
    ];
    const allFourStatesOk = fourStateKeys.every((key) => stateResults.find((s) => s.key === key)?.ok === true);
    const reversibleOk = stateResults.find((s) => s.key === "return-published-tied")?.ok === true;
    const statesPassed = allFourStatesOk && reversibleOk && statesNoRecordOk;

    // 4. Set nondefault exploration state (proposed + Hector unavailable Thursday), explore via body digits 1 and 2
    const beforeNondefault = await readEventLog(page);
    await adapter.setChangeStatus(page, "proposed", useTouch);
    await adapter.setHectorThursdayAvailable(page, false, useTouch);
    const afterNondefault = await readEventLog(page);
    const nondefaultNoRecordOk =
      afterNondefault.picks.length === beforeNondefault.picks.length && !(await hasAnswerConfirmation(page));

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;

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
      const digitOrder: readonly number[] = firstSelected ? [2, 1] : [1, 2];

      const beforeDigits = await readEventLog(page);
      let allStepsOk = true;
      for (const digitNum of digitOrder) {
        const expectedLabel = optionLabels[digitNum - 1] ?? TIMETABLE_OPT_TUESDAY;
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
      const lastLabel = optionLabels[lastDigit - 1] ?? TIMETABLE_OPT_TUESDAY;
      const focusedOpt = await locateDecoratedChoice(page, lastLabel);
      if (focusedOpt) {
        await focusedOpt.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk =
          afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk;

    // 5. One deliberate Pick and Undo preserving nondefault exploration state
    const [statusBeforePick, hectorBeforePick, outcomeBeforePick, allChoicesBeforePick] = await Promise.all([
      adapter.readChangeStatus(page),
      adapter.readHectorThursdayAvailable(page),
      adapter.readOutcome(page),
      allChoicesVisible(page, optionLabels),
    ]);
    const stateBeforeOk =
      nondefaultNoRecordOk &&
      allChoicesBeforePick &&
      statusBeforePick === "proposed" &&
      hectorBeforePick === false &&
      defaultOutcome !== null &&
      matchesPreservedUndoState(
        statusBeforePick,
        hectorBeforePick,
        outcomeBeforePick,
        outcomeBeforePick,
        defaultOutcome,
      );

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforeOk;
    if (!stateBeforeOk) reasons.push("undo:state-not-preserved");

    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const allVisible = await allChoicesVisible(page, optionLabels);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const [statusAfter, hectorAfter, outcomeAfter] = await Promise.all([
        adapter.readChangeStatus(page),
        adapter.readHectorThursdayAvailable(page),
        adapter.readOutcome(page),
      ]);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(statusAfter, hectorAfter, outcomeBeforePick, outcomeAfter, defaultOutcome);
      statePreservedOk = stateBeforeOk && stateAfterOk;
      if (!statePreservedOk && stateBeforeOk) reasons.push("undo:state-not-preserved");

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
        moveStatusOk,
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
        allFourStatesOk,
        reversibleOk,
        noRecordOk: statesNoRecordOk,
        passed: statesPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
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
