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

export type ShiftStart = "13:00" | "14:00";
export type Person = "Ana" | "Bram" | "Chidi";

export const REHEARSAL_DAY_TUESDAY = "Tuesday Jan 12";
export const REHEARSAL_DAY_WEDNESDAY = "Wednesday Jan 13";
export const REHEARSAL_DAY_SATURDAY = "Saturday Jan 16";

export type RehearsalDayLabel =
  | typeof REHEARSAL_DAY_TUESDAY
  | typeof REHEARSAL_DAY_WEDNESDAY
  | typeof REHEARSAL_DAY_SATURDAY;

export const REHEARSAL_DAY_LABELS: readonly [
  typeof REHEARSAL_DAY_TUESDAY,
  typeof REHEARSAL_DAY_WEDNESDAY,
  typeof REHEARSAL_DAY_SATURDAY,
] = [REHEARSAL_DAY_TUESDAY, REHEARSAL_DAY_WEDNESDAY, REHEARSAL_DAY_SATURDAY];

export const REHEARSAL_PEOPLE: readonly Person[] = ["Ana", "Bram", "Chidi"];

export type RehearsalStateKey = "shift-1300" | "shift-1400" | "return-shift-1300";

export interface TimeRange {
  start: string;
  end: string;
}

export interface DayExpectation {
  label: RehearsalDayLabel;
  windows: Record<Person, TimeRange>;
  common: TimeRange;
  overlapMinutes: number;
  summedMinutes: number;
  feasible: boolean;
}

export interface RehearsalStateExpectation {
  key: RehearsalStateKey;
  shift: ShiftStart;
  days: Record<RehearsalDayLabel, DayExpectation>;
  feasibleDays: readonly RehearsalDayLabel[];
  winner: RehearsalDayLabel;
}

export interface RehearsalOutcomeSnapshot {
  activeShift: ShiftStart | null;
  activeWinner: string | null;
  activeFeasibleDays: string[];
  activeSummaryText: string;
  baselineShift: ShiftStart | null;
  baselineWinner: string | null;
  baselineText: string;
  consequences: Record<RehearsalDayLabel, string>;
}

export interface RehearsalPageAdapter {
  setShiftStart(page: Page, shift: ShiftStart, useTouch: boolean): Promise<void>;
  readShiftStart(page: Page): Promise<ShiftStart | null>;
  readOutcome(page: Page): Promise<RehearsalOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateDayGroup(page: Page, label: RehearsalDayLabel): Promise<Locator | null>;
}

export interface RehearsalGradingSpec {
  gradingKey: DecisionGradingKey;
  dayLabels: typeof REHEARSAL_DAY_LABELS;
  pickTestShift: ShiftStart;
  pickTargetLabel: RehearsalDayLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    decoyContrast: RegExp;
    shiftSummary: RegExp;
  };
  states: readonly RehearsalStateExpectation[];
}

export interface RehearsalStateStepResult {
  key: RehearsalStateKey;
  shift: ShiftStart | null;
  activeWinner: string | null;
  activeFeasibleDays: string[];
  controlOk: boolean;
  picturesOk: boolean;
  consequencesOk: boolean;
  feasibleOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  ok: boolean;
}

export interface RehearsalGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    decoyContrastOk: boolean;
    shiftSummaryOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  days: {
    dayCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    wednesdayRedrawnOk: boolean;
    passed: boolean;
  };
  states: {
    steps: RehearsalStateStepResult[];
    returnToDefaultOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    shiftPreservedOk: boolean;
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
const INFEASIBLE_PATTERN =
  /\b(?:infeasible|not\s+(?:feasible|enough)\b|short\b|(?:below|under|less\s+than)\s+(?:the\s+)?(?:2|two)[\s-]*(?:h|hours?)\b|cannot|can't)/i;
const FEASIBLE_PATTERN = /\b(?:feasible|meets|enough|clears|satisf(?:y|ies))\b/i;
const SUMMED_CUE_PATTERN = /\b(?:sum(?:med|ming|s)?|combined|separate|individual|adds?\s+up|decoy)\b/i;
const SHARED_CUE_PATTERN = /\b(?:together|shared|overlap(?:s|ping)?|common|simultaneous(?:ly)?|intersection)\b/i;
const CLAUSE_SPLIT_PATTERN =
  /(?:[;\n]+|\.(?=\s|$)|\s+\u2014\s+|,\s+(?=(?:but|yet|whereas|while|although|though|even\s+though|however)\b))/i;

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function clockPattern(time: string): string {
  const [h, m] = time.split(":");
  return `(?<![\\d:])0?${Number(h)}:${m}(?![\\d])`;
}

export function timeRangePattern(range: TimeRange): RegExp {
  return new RegExp(`${clockPattern(range.start)}\\s*(?:-|\\u2013|\\u2014|to)\\s*${clockPattern(range.end)}`, "i");
}

export function durationPattern(minutes: number): RegExp {
  const hours = escapeRegExp(String(minutes / 60));
  const adj = "(?:(?:combined|summed|separate|individual|total|shared|common|continuous|simultaneous)\\s+){0,2}";
  return new RegExp(
    `(?<![\\d.:])(?:${minutes}\\s*${adj}min(?:utes?)?\\b|${hours}\\s*${adj}(?:h|hrs?|hours?)\\b)`,
    "i",
  );
}

export function statedFeasibility(text: string): "feasible" | "infeasible" | null {
  const normalized = normalizeSpace(text);
  if (INFEASIBLE_PATTERN.test(normalized)) return "infeasible";
  if (FEASIBLE_PATTERN.test(normalized)) return "feasible";
  return null;
}

function stripDecoyParentheticals(clause: string, rangePattern: RegExp): string {
  return clause.replace(/\([^()]*\)/g, (paren) =>
    !rangePattern.test(paren) && SUMMED_CUE_PATTERN.test(paren) ? " " : paren,
  );
}

export function statedDayFeasibility(text: string, common: TimeRange): "feasible" | "infeasible" | null {
  const normalized = normalizeSpace(text);
  const rangePattern = timeRangePattern(common);
  const clauses = normalized
    .split(CLAUSE_SPLIT_PATTERN)
    .map((part) => normalizeSpace(part))
    .filter(Boolean);

  const sharedClauses = clauses
    .filter((clause) => rangePattern.test(clause))
    .map((clause) => normalizeSpace(stripDecoyParentheticals(clause, rangePattern)));

  if (sharedClauses.length > 0) {
    const sharedVerdict = statedFeasibility(sharedClauses.join(" "));
    if (sharedVerdict !== null) return sharedVerdict;
  }

  const nonDecoyClauses = clauses.filter((clause) => !rangePattern.test(clause) && !SUMMED_CUE_PATTERN.test(clause));
  if (nonDecoyClauses.length > 0) {
    return statedFeasibility(nonDecoyClauses.join(" "));
  }
  return null;
}

export function matchesDayPicture(visibleLabelText: string, day: DayExpectation): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  const personsOk = REHEARSAL_PEOPLE.every((person) =>
    new RegExp(`\\b${person}\\b\\D{0,16}${timeRangePattern(day.windows[person]).source}`, "i").test(normalized),
  );
  return (
    personsOk &&
    timeRangePattern(day.common).test(normalized) &&
    durationPattern(day.overlapMinutes).test(normalized)
  );
}

export function matchesDaySharedConsequence(consequenceText: string, day: DayExpectation): boolean {
  const normalized = normalizeSpace(consequenceText);
  return (
    timeRangePattern(day.common).test(normalized) &&
    durationPattern(day.overlapMinutes).test(normalized) &&
    statedDayFeasibility(normalized, day.common) === (day.feasible ? "feasible" : "infeasible")
  );
}

export function matchesDaySummedContrast(consequenceText: string, day: DayExpectation): boolean {
  const normalized = normalizeSpace(consequenceText);
  return (
    SUMMED_CUE_PATTERN.test(normalized) &&
    durationPattern(day.summedMinutes).test(normalized) &&
    SHARED_CUE_PATTERN.test(normalized) &&
    durationPattern(day.overlapMinutes).test(normalized)
  );
}

export function matchesDayConsequence(consequenceText: string, day: DayExpectation): boolean {
  return matchesDaySharedConsequence(consequenceText, day) && matchesDaySummedContrast(consequenceText, day);
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

export function feasibleDaysMatchState(
  snap: Pick<RehearsalOutcomeSnapshot, "activeFeasibleDays">,
  state: Pick<RehearsalStateExpectation, "feasibleDays">,
): boolean {
  return sameStringSet(snap.activeFeasibleDays, state.feasibleDays);
}

export function winnerMatchesState(
  snap: Pick<RehearsalOutcomeSnapshot, "activeShift" | "activeWinner" | "activeSummaryText">,
  state: Pick<RehearsalStateExpectation, "shift" | "winner">,
): boolean {
  const normalized = normalizeSpace(snap.activeSummaryText);
  return (
    snap.activeShift === state.shift &&
    snap.activeWinner === state.winner &&
    normalized.includes(state.winner)
  );
}

export function baselineMatchesFixed(
  snap: Pick<RehearsalOutcomeSnapshot, "baselineShift" | "baselineWinner" | "baselineText">,
): boolean {
  const normalized = normalizeSpace(snap.baselineText);
  return (
    snap.baselineShift === "13:00" &&
    snap.baselineWinner === REHEARSAL_DAY_WEDNESDAY &&
    normalized.includes(REHEARSAL_DAY_WEDNESDAY) &&
    timeRangePattern({ start: "13:00", end: "15:00" }).test(normalized)
  );
}

export function sameOutcomeSnapshot(a: RehearsalOutcomeSnapshot, b: RehearsalOutcomeSnapshot): boolean {
  return (
    a.activeShift === b.activeShift &&
    a.activeWinner === b.activeWinner &&
    sameStringSet(a.activeFeasibleDays, b.activeFeasibleDays) &&
    normalizeSpace(a.activeSummaryText) === normalizeSpace(b.activeSummaryText) &&
    a.baselineShift === b.baselineShift &&
    a.baselineWinner === b.baselineWinner &&
    normalizeSpace(a.baselineText) === normalizeSpace(b.baselineText) &&
    REHEARSAL_DAY_LABELS.every(
      (label) => normalizeSpace(a.consequences[label]) === normalizeSpace(b.consequences[label]),
    )
  );
}

export function matchesPreservedUndoState(
  shiftAfter: ShiftStart | null,
  beforeOutcome: RehearsalOutcomeSnapshot,
  afterOutcome: RehearsalOutcomeSnapshot,
  defaultOutcome: RehearsalOutcomeSnapshot,
  expectedShift: ShiftStart,
): boolean {
  return (
    shiftAfter === expectedShift &&
    afterOutcome.activeShift === expectedShift &&
    baselineMatchesFixed(afterOutcome) &&
    sameOutcomeSnapshot(beforeOutcome, afterOutcome) &&
    !sameOutcomeSnapshot(afterOutcome, defaultOutcome)
  );
}

function computeDay(label: RehearsalDayLabel, windows: Record<Person, TimeRange>): DayExpectation {
  const starts = REHEARSAL_PEOPLE.map((p) => toMinutes(windows[p].start));
  const ends = REHEARSAL_PEOPLE.map((p) => toMinutes(windows[p].end));
  const commonStart = Math.max(...starts);
  const commonEnd = Math.min(...ends);
  const fmt = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  const overlapMinutes = Math.max(0, commonEnd - commonStart);
  const summedMinutes = REHEARSAL_PEOPLE.reduce(
    (sum, p) => sum + Math.max(0, toMinutes(windows[p].end) - toMinutes(windows[p].start)),
    0,
  );
  return {
    label,
    windows,
    common: { start: fmt(commonStart), end: fmt(commonEnd) },
    overlapMinutes,
    summedMinutes,
    feasible: overlapMinutes >= 120,
  };
}

function computeExpectedState(key: RehearsalStateKey, shift: ShiftStart): RehearsalStateExpectation {
  const days: Record<RehearsalDayLabel, DayExpectation> = {
    [REHEARSAL_DAY_TUESDAY]: computeDay(REHEARSAL_DAY_TUESDAY, {
      Ana: { start: "16:00", end: "19:00" },
      Bram: { start: "17:00", end: "21:00" },
      Chidi: { start: "18:00", end: "21:00" },
    }),
    [REHEARSAL_DAY_WEDNESDAY]: computeDay(REHEARSAL_DAY_WEDNESDAY, {
      Ana: { start: "12:00", end: "15:00" },
      Bram: { start: "13:00", end: "17:00" },
      Chidi: { start: shift, end: "15:30" },
    }),
    [REHEARSAL_DAY_SATURDAY]: computeDay(REHEARSAL_DAY_SATURDAY, {
      Ana: { start: "09:00", end: "13:00" },
      Bram: { start: "10:00", end: "12:30" },
      Chidi: { start: "09:30", end: "12:00" },
    }),
  };
  const feasibleDays = REHEARSAL_DAY_LABELS.filter((label) => days[label].feasible);
  const winner = feasibleDays[0];
  if (!winner) throw new Error(`no feasible rehearsal day at Chidi ${shift}`);
  return { key, shift, days, feasibleDays, winner };
}

export function buildRehearsalGradingSpec(gradingKey: DecisionGradingKey): RehearsalGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== REHEARSAL_DAY_LABELS.length ||
    !REHEARSAL_DAY_LABELS.every((label, idx) => optionLabels[idx] === label)
  ) {
    throw new Error("invented-rehearsal-overlap grading key does not match the three expected days");
  }

  const states: readonly RehearsalStateExpectation[] = [
    computeExpectedState("shift-1300", "13:00"),
    computeExpectedState("shift-1400", "14:00"),
    computeExpectedState("return-shift-1300", "13:00"),
  ];
  const defaultState = states[0]!;
  const tuesday = defaultState.days[REHEARSAL_DAY_TUESDAY];
  const tuesdayPattern = escapeRegExp(REHEARSAL_DAY_TUESDAY).replace(/ /g, "\\s+");
  const wednesdayPattern = escapeRegExp(REHEARSAL_DAY_WEDNESDAY).replace(/ /g, "\\s+");
  const saturdayPattern = escapeRegExp(REHEARSAL_DAY_SATURDAY).replace(/ /g, "\\s+");
  const shift13 = clockPattern("13:00");
  const shift14 = clockPattern("14:00");
  const not13 = "(?:(?!\\b13:00\\b)[\\s\\S])";
  const not14 = "(?:(?!\\b14:00\\b)[\\s\\S])";
  const shift13Summary = `(?:${shift13}${not14}{0,160}?\\b${wednesdayPattern}\\b|\\b${wednesdayPattern}\\b${not14}{0,120}?${shift13})`;
  const shift14Summary = `(?:${shift14}${not13}{0,180}?\\b${saturdayPattern}\\b|\\b${saturdayPattern}\\b${not13}{0,120}?${shift14})`;

  return {
    gradingKey,
    dayLabels: REHEARSAL_DAY_LABELS,
    pickTestShift: "14:00",
    pickTargetLabel: REHEARSAL_DAY_SATURDAY,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /(?:\bearliest\b[\s\S]*\b(?:two|2)\s+(?:continuous\s+)?(?:hours?|h)\b[\s\S]*\btogether\b|\b(?:two|2)\s+(?:continuous\s+)?(?:hours?|h)\b[\s\S]*\btogether\b[\s\S]*\bearliest\b)/i,
      decoyContrast: new RegExp(
        `^(?=[\\s\\S]*\\b${tuesdayPattern}\\b)` +
          `(?=[\\s\\S]*${SUMMED_CUE_PATTERN.source})` +
          `(?=[\\s\\S]*${durationPattern(tuesday.summedMinutes).source})` +
          `(?=[\\s\\S]*${SHARED_CUE_PATTERN.source})` +
          `(?=[\\s\\S]*${durationPattern(tuesday.overlapMinutes).source})` +
          `(?=[\\s\\S]*${timeRangePattern(tuesday.common).source})`,
        "i",
      ),
      shiftSummary: new RegExp(`^(?=[\\s\\S]*${shift13Summary})(?=[\\s\\S]*${shift14Summary})`, "i"),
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

async function allChoicesVisible(page: Page, labels: readonly string[]): Promise<boolean> {
  const locators = await Promise.all(labels.map((label) => locateDecoratedChoice(page, label)));
  return locators.every((el) => el !== null);
}

async function gradeSinglePickUndo(
  page: Page,
  label: RehearsalDayLabel,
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

export async function gradeRehearsalOverlapApplet(
  page: Page,
  grading: RehearsalGradingSpec,
  adapter: RehearsalPageAdapter,
): Promise<RehearsalGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const dayLabels = grading.dayLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const firstOptionY = await readFirstOptionY(page, dayLabels);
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

    const decoyContrastOk = await hasLeadingMatch(page, grading.leadChecks.decoyContrast, viewport, firstOptionY);
    if (!decoyContrastOk) reasons.push("lead:missing-decoy-contrast");

    const shiftSummaryOk = await hasLeadingMatch(page, grading.leadChecks.shiftSummary, viewport, firstOptionY);
    if (!shiftSummaryOk) reasons.push("lead:missing-shift-summary");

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
      headingOk && purposeOk && decoyContrastOk && shiftSummaryOk && recommendationLeading && baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;
    for (const label of dayLabels) {
      const group = await adapter.locateDayGroup(page, label);
      if (!group) {
        geometryOk = false;
        reasons.push(`day:missing-group:${label}`);
        continue;
      }
      const dayHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if ((await dayHeading.count()) === 1 && NUMBER_PREFIX_PATTERN.test(normalizeSpace(await dayHeading.innerText()))) {
        geometryOk = false;
        reasons.push(`day:number-prefix:${label}`);
      }
      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && pic.signature !== null;
      if (!picOk) reasons.push(`day:missing-svg:${label}`);
      else initialSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`day:overflow:${label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk = pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`day:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`day:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`day:label-overlap:${label}:${pic.overlappingLabelCount}`);
      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < dayLabels.length) {
      geometryOk = false;
      reasons.push(`days:duplicate-pictures:${distinctPictureCount}/${dayLabels.length}`);
    }

    const beforeStates = await readEventLog(page);
    const stateResults: RehearsalStateStepResult[] = [];
    const wednesdaySignatures = new Map<RehearsalStateKey, string | null>();
    let defaultOutcome: RehearsalOutcomeSnapshot | null = null;
    let returnToDefaultOk = false;
    let noRecordOk = true;

    for (let idx = 0; idx < grading.states.length; idx += 1) {
      const state = grading.states[idx]!;
      if (idx > 0) await adapter.setShiftStart(page, state.shift, useTouch);

      const [shift, snap, groups] = await Promise.all([
        adapter.readShiftStart(page),
        adapter.readOutcome(page),
        Promise.all(dayLabels.map((label) => adapter.locateDayGroup(page, label))),
      ]);
      if (idx === 0) defaultOutcome = snap;

      const controlOk = shift === state.shift;
      if (!controlOk) reasons.push(`state:control:${state.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      let picturesOk = true;
      for (let i = 0; i < dayLabels.length; i += 1) {
        const label = dayLabels[i]!;
        const pic = pics[i];
        if (label === REHEARSAL_DAY_WEDNESDAY) wednesdaySignatures.set(state.key, pic?.signature ?? null);
        const dayOk = Boolean(
          pic &&
            pic.visible &&
            pic.fitsViewport &&
            pic.signature &&
            pic.clippedLabelCount === 0 &&
            pic.overlappingLabelCount === 0 &&
            pic.minLabelPx !== null &&
            pic.minLabelPx >= grading.minPictureLabelPx &&
            matchesDayPicture(pic.visibleLabelText, state.days[label]),
        );
        if (!dayOk) {
          picturesOk = false;
          reasons.push(`state:picture:${label}:${state.key}`);
        }
      }

      let consequencesOk = true;
      for (const label of dayLabels) {
        const day = state.days[label];
        if (!matchesDaySharedConsequence(snap.consequences[label], day)) {
          consequencesOk = false;
          reasons.push(`state:consequence:${label}:${state.key}`);
        } else if (!matchesDaySummedContrast(snap.consequences[label], day)) {
          consequencesOk = false;
          reasons.push(`state:consequence-contrast:${label}:${state.key}`);
        }
      }

      const feasibleOk = feasibleDaysMatchState(snap, state);
      if (!feasibleOk) reasons.push(`state:feasible:${state.key}`);
      const winnerOk = winnerMatchesState(snap, state);
      if (!winnerOk) reasons.push(`state:winner:${state.key}`);
      const baselineOk = baselineMatchesFixed(snap);
      if (!baselineOk) reasons.push(`state:baseline:${state.key}`);

      let returnOk = true;
      if (state.key === "return-shift-1300") {
        returnToDefaultOk = defaultOutcome !== null && sameOutcomeSnapshot(snap, defaultOutcome);
        returnOk = returnToDefaultOk;
        if (!returnToDefaultOk) reasons.push("state:return-mismatch");
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeStates.picks.length || (await hasAnswerConfirmation(page))) noRecordOk = false;

      stateResults.push({
        key: state.key,
        shift,
        activeWinner: snap.activeWinner,
        activeFeasibleDays: snap.activeFeasibleDays,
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

    const wedDefaultSig = wednesdaySignatures.get("shift-1300") ?? null;
    const wedLateSig = wednesdaySignatures.get("shift-1400") ?? null;
    const wednesdayRedrawnOk = wedDefaultSig !== null && wedLateSig !== null && wedDefaultSig !== wedLateSig;
    if (!wednesdayRedrawnOk) reasons.push("pictures:wednesday-static-across-shift");

    const daysPassed = geometryOk && wednesdayRedrawnOk;
    const statesPassed = stateResults.every((s) => s.ok) && returnToDefaultOk && noRecordOk;

    await adapter.setShiftStart(page, grading.pickTestShift, useTouch);
    const shiftBeforeDigits = await adapter.readShiftStart(page);
    const beforePickOutcome = await adapter.readOutcome(page);

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let shiftPreservedOk = false;

    const choiceLocators = await Promise.all(dayLabels.map((label) => locateDecoratedChoice(page, label)));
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
        const expectedLabel = dayLabels[digit - 1] ?? "";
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

      const lastLabel = dayLabels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedChoice = await locateDecoratedChoice(page, lastLabel);
      if (focusedChoice) {
        await focusedChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const shiftAfterDigits = await adapter.readShiftStart(page);
      shiftPreservedOk = shiftBeforeDigits === grading.pickTestShift && shiftAfterDigits === grading.pickTestShift;
    } else {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!shiftPreservedOk) reasons.push("digits:shift-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && shiftPreservedOk;

    const stateBeforePickOk =
      shiftBeforeDigits === grading.pickTestShift &&
      defaultOutcome !== null &&
      beforePickOutcome.activeShift === grading.pickTestShift &&
      !sameOutcomeSnapshot(beforePickOutcome, defaultOutcome);
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    let restoredChooserOk = true;
    let statePreservedOk = stateBeforePickOk;
    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = (await allChoicesVisible(page, dayLabels)) && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const shiftAfterUndo = await adapter.readShiftStart(page);
      const afterUndoOutcome = await adapter.readOutcome(page);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoState(shiftAfterUndo, beforePickOutcome, afterUndoOutcome, defaultOutcome, grading.pickTestShift);
      statePreservedOk = stateBeforePickOk && stateAfterOk;
      if (!stateAfterOk && stateBeforePickOk) reasons.push("undo:state-not-preserved");
      return restoredChooserOk && statePreservedOk;
    });
    const choicesPassed = choiceStep.ok && restoredChooserOk && statePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      daysPassed &&
      statesPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        decoyContrastOk,
        shiftSummaryOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      days: {
        dayCount: dayLabels.length,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        wednesdayRedrawnOk,
        passed: daysPassed,
      },
      states: { steps: stateResults, returnToDefaultOk, noRecordOk, passed: statesPassed },
      digits: { noNumberPrefixesOk, focusSequenceOk, enterNoRecordOk, shiftPreservedOk, passed: digitsPassed },
      choices: { step: choiceStep, restoredChooserOk, statePreservedOk, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
