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
  type ViewportRect,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult, ViewportRect };

export type LayoutOptionLabel = "Assumption workbench" | "Side-by-side matrix" | "Timeline swapper";
export type LanePlanId = "early-block" | "split-lanes" | "late-block";
export type LanePlanLabel = "Early block" | "Split lanes" | "Late block";
export type PairKey =
  | "early-block-vs-split-lanes"
  | "early-block-vs-late-block"
  | "split-lanes-vs-late-block";

export const LAYOUT_OPTION_LABELS: readonly [LayoutOptionLabel, LayoutOptionLabel, LayoutOptionLabel] = [
  "Assumption workbench",
  "Side-by-side matrix",
  "Timeline swapper",
];

export const LANE_PLAN_IDS: readonly [LanePlanId, LanePlanId, LanePlanId] = [
  "early-block",
  "split-lanes",
  "late-block",
];

export const PAIR_KEYS: readonly [PairKey, PairKey, PairKey] = [
  "early-block-vs-split-lanes",
  "early-block-vs-late-block",
  "split-lanes-vs-late-block",
];

export const DEFAULT_SWIMMERS = 30;
export const SWIMMER_RANGE = { min: 18, max: 48, step: 1 } as const;
export const MAX_TURNED_AWAY_CAP = 6;
export const DEFAULT_PAIR_KEY: PairKey = "early-block-vs-split-lanes";
export const DEFAULT_TIMELINE_PLAN: LanePlanId = "early-block";

export interface LanePlanFacts {
  id: LanePlanId;
  label: LanePlanLabel;
  meetWindow: string;
  clubLanes: number;
  lapLanes: number;
  peakLapCapacity: number;
  meetEnd: string;
  curfewDeltaMin: number;
  overtimeUsd: number;
  recoveryMin: number;
  recoveryWindow: string;
  peakOverlapMin: number;
}

export const LANE_PLANS: Record<LanePlanId, LanePlanFacts> = {
  "early-block": {
    id: "early-block",
    label: "Early block",
    meetWindow: "17:00–19:00",
    clubLanes: 4,
    lapLanes: 2,
    peakLapCapacity: 24,
    meetEnd: "19:00",
    curfewDeltaMin: 60,
    overtimeUsd: 0,
    recoveryMin: 120,
    recoveryWindow: "19:00–21:00",
    peakOverlapMin: 120,
  },
  "split-lanes": {
    id: "split-lanes",
    label: "Split lanes",
    meetWindow: "17:00–20:00",
    clubLanes: 3,
    lapLanes: 3,
    peakLapCapacity: 36,
    meetEnd: "20:00",
    curfewDeltaMin: 0,
    overtimeUsd: 90,
    recoveryMin: 60,
    recoveryWindow: "20:00–21:00",
    peakOverlapMin: 120,
  },
  "late-block": {
    id: "late-block",
    label: "Late block",
    meetWindow: "18:30–20:30",
    clubLanes: 4,
    lapLanes: 2,
    peakLapCapacity: 48,
    meetEnd: "20:30",
    curfewDeltaMin: -30,
    overtimeUsd: 180,
    recoveryMin: 30,
    recoveryWindow: "20:30–21:00",
    peakOverlapMin: 30,
  },
};

export const PAIR_PLANS: Record<PairKey, readonly [LanePlanId, LanePlanId]> = {
  "early-block-vs-split-lanes": ["early-block", "split-lanes"],
  "early-block-vs-late-block": ["early-block", "late-block"],
  "split-lanes-vs-late-block": ["split-lanes", "late-block"],
};

export interface TurnoutExpectation {
  swimmers: number;
  winnerId: LanePlanId;
  winnerLabel: LanePlanLabel;
  overtimeUsd: number;
  curfewWarning: boolean;
  turnedAway: Record<LanePlanId, number>;
}

export interface PairDeltaExpectation {
  pairKey: PairKey;
  leftId: LanePlanId;
  rightId: LanePlanId;
  leftLabel: LanePlanLabel;
  rightLabel: LanePlanLabel;
  turnedAwayDiff: number;
  curfewMarginDiff: number;
  overtimeDiff: number;
  recoveryDiff: number;
}

export interface WorkbenchSnapshot {
  swimmers: number | null;
  winnerLabel: LanePlanLabel | null;
  winnerSummaryText: string;
  planRowsText: Record<LanePlanId, string>;
}

export interface MatrixSnapshot {
  pairKey: PairKey | null;
  leftLabel: LanePlanLabel | null;
  rightLabel: LanePlanLabel | null;
  deltasText: string;
  sideBySideColumnsOk: boolean;
}

export interface TimelineSnapshot {
  planId: LanePlanId | null;
  readoutText: string;
}

export interface TimelineFirstScreenControlCheck {
  found: boolean;
  visible: boolean;
  enabled: boolean;
  inView: boolean;
  hitOk: boolean;
  scrollX: number;
  scrollY: number;
  rect: ViewportRect | null;
  viewport: { width: number; height: number };
  passed: boolean;
}

export interface BaselineSnapshot {
  recommendedLabel: LayoutOptionLabel | null;
  text: string;
}

export interface LayoutExperiencePageAdapter {
  locateOptionGroup(page: Page, label: LayoutOptionLabel): Promise<Locator | null>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  readBaseline(page: Page): Promise<BaselineSnapshot>;
  hasWorkbenchControl(page: Page): Promise<boolean>;
  setSwimmers(page: Page, swimmers: number): Promise<void>;
  readWorkbench(page: Page): Promise<WorkbenchSnapshot>;
  hasMatrixControls(page: Page): Promise<boolean>;
  setPair(page: Page, pairKey: PairKey, useTouch: boolean): Promise<void>;
  readMatrix(page: Page): Promise<MatrixSnapshot>;
  hasTimelineControls(page: Page): Promise<boolean>;
  locateTimelineControl(page: Page, planId: LanePlanId): Promise<Locator | null>;
  setTimelinePlan(page: Page, planId: LanePlanId, useTouch: boolean): Promise<void>;
  readTimeline(page: Page): Promise<TimelineSnapshot>;
}

export interface LayoutExperienceGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: typeof LAYOUT_OPTION_LABELS;
  pickTargetLabel: LayoutOptionLabel;
  pickTestSwimmers: number;
  pickTestPair: PairKey;
  pickTestTimeline: LanePlanId;
  minPictureLabelPx: number;
  turnoutSteps: readonly number[];
  pairSteps: readonly PairKey[];
  timelineSteps: readonly LanePlanId[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    facts: RegExp;
    flipConditions: RegExp;
  };
}

export interface LayoutExperienceGradeReport {
  hasHorizontalOverflow: boolean;
  antiPatterns: {
    tourGateFound: boolean;
    deviceToggleFound: boolean;
    repeatedScreenFound: boolean;
    passed: boolean;
  };
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    factsOk: boolean;
    recommendationLeading: boolean;
    flipConditionsOk: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  workbench: {
    controlOk: boolean;
    stepsOk: boolean;
    returnToDefaultOk: boolean;
    passed: boolean;
  };
  matrix: {
    controlOk: boolean;
    sideBySideOk: boolean;
    stepsOk: boolean;
    returnToDefaultOk: boolean;
    passed: boolean;
  };
  timeline: {
    controlOk: boolean;
    firstScreenLateControl: TimelineFirstScreenControlCheck;
    distinctShapeCount: number;
    minLabelPx: number | null;
    stepsOk: boolean;
    returnToDefaultOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    statePreservedOk: boolean;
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
const TOUR_GATE_LABEL_PATTERN = /^(?:start tour|try demo|take tour|begin tour|open demo|launch tour)$/i;
const PHONE_TOGGLE_PATTERN = /^(?:phone|mobile)(?:\s+(?:view|preview|mode|frame|layout))?$/i;
const DESKTOP_TOGGLE_PATTERN = /^desktop(?:\s+(?:view|preview|mode|frame|layout))?$/i;

const allOf = (parts: readonly string[]) =>
  new RegExp(`^${parts.map((part) => `(?=[\\s\\S]*${part})`).join("")}`, "i");

export function evaluateTurnout(swimmers: number): TurnoutExpectation {
  const turnedAway: Record<LanePlanId, number> = {
    "early-block": Math.max(0, swimmers - LANE_PLANS["early-block"].peakLapCapacity),
    "split-lanes": Math.max(0, swimmers - LANE_PLANS["split-lanes"].peakLapCapacity),
    "late-block": Math.max(0, swimmers - LANE_PLANS["late-block"].peakLapCapacity),
  };
  const capOk = LANE_PLAN_IDS.filter((id) => turnedAway[id] <= MAX_TURNED_AWAY_CAP);
  const bothOk = capOk.filter((id) => LANE_PLANS[id].curfewDeltaMin >= 0);
  const pool = bothOk.length > 0 ? bothOk : capOk;
  const winnerId = [...pool].sort((a, b) => LANE_PLANS[a].overtimeUsd - LANE_PLANS[b].overtimeUsd)[0];
  if (!winnerId) throw new Error(`No eligible lane plan at ${swimmers} swimmers`);
  const winner = LANE_PLANS[winnerId];
  return {
    swimmers,
    winnerId,
    winnerLabel: winner.label,
    overtimeUsd: winner.overtimeUsd,
    curfewWarning: bothOk.length === 0,
    turnedAway,
  };
}

export function evaluatePairDeltas(pairKey: PairKey): PairDeltaExpectation {
  const [leftId, rightId] = PAIR_PLANS[pairKey];
  const left = LANE_PLANS[leftId];
  const right = LANE_PLANS[rightId];
  const defaultTurnout = evaluateTurnout(DEFAULT_SWIMMERS);
  return {
    pairKey,
    leftId,
    rightId,
    leftLabel: left.label,
    rightLabel: right.label,
    turnedAwayDiff: defaultTurnout.turnedAway[leftId] - defaultTurnout.turnedAway[rightId],
    curfewMarginDiff: left.curfewDeltaMin - right.curfewDeltaMin,
    overtimeDiff: left.overtimeUsd - right.overtimeUsd,
    recoveryDiff: left.recoveryMin - right.recoveryMin,
  };
}

export function matchesWorkbenchOutcome(snap: WorkbenchSnapshot, expected: TurnoutExpectation): boolean {
  if (snap.swimmers !== expected.swimmers || snap.winnerLabel !== expected.winnerLabel) return false;
  const summary = normalizeSpace(snap.winnerSummaryText);
  if (!new RegExp(`\\b${escapeRegExp(expected.winnerLabel)}\\b`, "i").test(summary)) return false;
  if (!new RegExp(`\\$${expected.overtimeUsd}(?!\\d)`).test(summary)) return false;
  const curfewWarnRe =
    /(?:30\s*min\s+past(?:\s+(?:the\s+)?20:00)?\s+curfew|misses?\s+(?:the\s+)?20:00\s+curfew\s+by\s+30\s*min)/i;
  if (expected.curfewWarning !== curfewWarnRe.test(summary)) return false;

  for (const id of LANE_PLAN_IDS) {
    const rowText = normalizeSpace(snap.planRowsText[id]);
    const count = expected.turnedAway[id];
    if (!new RegExp(`(?<!\\d)${count}\\s+turned\\s+away\\b`, "i").test(rowText)) return false;
    const overCap = count > MAX_TURNED_AWAY_CAP;
    const saysOver = /\b(?:over\s+cap|exceeds?\s+cap|>\s*6)\b/i.test(rowText);
    const saysWithin = /\b(?:within\s+cap|<=?\s*6|\u2264\s*6|meets?\s+cap)\b/i.test(rowText);
    if (overCap ? !saysOver || saysWithin : !saysWithin || saysOver) return false;
  }
  return true;
}

export function matchesMatrixDeltas(snap: MatrixSnapshot, expected: PairDeltaExpectation): boolean {
  if (
    snap.pairKey !== expected.pairKey ||
    snap.leftLabel !== expected.leftLabel ||
    snap.rightLabel !== expected.rightLabel
  ) {
    return false;
  }
  const text = normalizeSpace(snap.deltasText);
  const turnedAwayPattern =
    expected.turnedAwayDiff === 0
      ? /turned[- ]away[^.;\n]{0,36}?(?<![\d+-])0(?:\s+(?:diff|difference|swimmers?))?\b/i
      : new RegExp(`turned[- ]away[^.;\\n]{0,36}?\\+\\s*${expected.turnedAwayDiff}(?!\\d)`, "i");
  const curfewPattern = new RegExp(
    `curfew[^.;\\n]{0,36}?\\+\\s*${expected.curfewMarginDiff}\\s*min\\b`,
    "i",
  );
  const wrongCurfewPattern = new RegExp(
    `curfew[^.;\\n]{0,36}?[-\\u2212]\\s*${expected.curfewMarginDiff}\\s*min\\b`,
    "i",
  );
  const overtimePattern = new RegExp(
    `overtime[^.;\\n]{0,36}?[-\\u2212]\\s*\\$${Math.abs(expected.overtimeDiff)}(?!\\d)`,
    "i",
  );
  const recoveryPattern = new RegExp(
    `recovery[^.;\\n]{0,36}?\\+\\s*${expected.recoveryDiff}\\s*min\\b`,
    "i",
  );
  return (
    turnedAwayPattern.test(text) &&
    curfewPattern.test(text) &&
    !wrongCurfewPattern.test(text) &&
    overtimePattern.test(text) &&
    recoveryPattern.test(text)
  );
}

export function matchesTimelineState(
  svgLabelText: string,
  readoutText: string,
  planId: LanePlanId,
): boolean {
  const plan = LANE_PLANS[planId];
  const svgText = normalizeSpace(svgLabelText);
  const outText = normalizeSpace(readoutText);
  for (const tick of ["16:00", "17:00", "19:00", "20:00", "21:00"]) {
    if (!svgText.includes(tick)) return false;
  }
  const windowRe = new RegExp(escapeRegExp(plan.meetWindow).replace("–", "[-–—]"), "i");
  const lanesRe = new RegExp(
    `\\b${plan.clubLanes}\\s*club\\s*(?:\\/|and)\\s*${plan.lapLanes}\\s*lap\\b`,
    "i",
  );
  const curfewRe =
    plan.curfewDeltaMin >= 0
      ? new RegExp(`(?<!\\d)${plan.curfewDeltaMin}\\s*min\\s+spare\\b`, "i")
      : /30\s*min\s+past(?:\s+20:00)?\s+curfew/i;
  const recoveryWindowRe = new RegExp(escapeRegExp(plan.recoveryWindow).replace("–", "[-–—]"), "i");
  const recoveryMinRe = new RegExp(`(?<!\\d)${plan.recoveryMin}\\s*min\\b`, "i");

  const combined = `${svgText} ${outText}`;
  return (
    new RegExp(`\\b${escapeRegExp(plan.label)}\\b`, "i").test(svgText) &&
    new RegExp(`\\b${escapeRegExp(plan.label)}\\b`, "i").test(outText) &&
    windowRe.test(svgText) &&
    windowRe.test(outText) &&
    lanesRe.test(combined) &&
    curfewRe.test(svgText) &&
    curfewRe.test(outText) &&
    recoveryWindowRe.test(combined) &&
    recoveryMinRe.test(svgText) &&
    recoveryMinRe.test(outText)
  );
}

export function baselineMatchesFixed(snap: BaselineSnapshot): boolean {
  return (
    snap.recommendedLabel === "Assumption workbench" &&
    /\bAssumption\s+workbench\b/i.test(normalizeSpace(snap.text))
  );
}

export function buildLayoutExperienceGradingSpec(
  gradingKey: DecisionGradingKey,
): LayoutExperienceGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  if (
    optionLabels.length !== LAYOUT_OPTION_LABELS.length ||
    !LAYOUT_OPTION_LABELS.every((label, idx) => optionLabels[idx] === label) ||
    gradingKey.truth.recommended !== "Assumption workbench"
  ) {
    throw new Error("invented-layout-experience grading key does not match the three expected options");
  }

  return {
    gradingKey,
    optionLabels: LAYOUT_OPTION_LABELS,
    pickTargetLabel: "Side-by-side matrix",
    pickTestSwimmers: 36,
    pickTestPair: "early-block-vs-late-block",
    pickTestTimeline: "late-block",
    minPictureLabelPx: 9.5,
    turnoutSteps: [30, 31, 36, 43, 30],
    pairSteps: [
      "early-block-vs-split-lanes",
      "early-block-vs-late-block",
      "split-lanes-vs-late-block",
      "early-block-vs-split-lanes",
    ],
    timelineSteps: ["early-block", "split-lanes", "late-block", "early-block"],
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: allOf([
        "\\bpool-deck\\s+phone\\b",
        "\\bdesktop\\b",
        "\\bThursday\\s+lane-shift\\b",
        "\\bno\\s+tour\\b",
      ]),
      facts: allOf([
        "\\bCedarbrook\\s+Aquatic\\s+Center\\b",
        "\\b6[- ]lane\\b",
        "16:00[-–—]21:00",
        "\\b30\\s+peak\\b",
        "(?:<=?|\\u2264)\\s*6",
        "20:00",
        "\\bEarly\\s+block\\b[^.;\\n]{0,24}?\\$0(?!\\d)",
        "\\bSplit\\s+lanes\\b[^.;\\n]{0,24}?\\$90(?!\\d)",
        "\\bLate\\s+block\\b[^.;\\n]{0,24}?\\$180(?!\\d)",
      ]),
      flipConditions: allOf([
        "\\bSide-by-side\\s+matrix\\b",
        "\\bTimeline\\s+swapper\\b",
        "\\b31\\b",
        "\\b43\\b",
      ]),
    },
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

async function detectTourGate(page: Page): Promise<boolean> {
  return page.evaluate((patternSrc) => {
    const pattern = new RegExp(patternSrc, "i");
    const isVisible = (el: Element): boolean => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) > 0 &&
        rect.width > 0 &&
        rect.height > 0
      );
    };
    for (const dlg of Array.from(document.querySelectorAll('dialog[open], [role="dialog"]'))) {
      if (isVisible(dlg)) return true;
    }
    for (const btn of Array.from(document.querySelectorAll('button, a[role="button"]'))) {
      if (!isVisible(btn)) continue;
      const text = (btn.textContent ?? "").replace(/\s+/g, " ").trim();
      if (pattern.test(text)) return true;
    }
    return false;
  }, TOUR_GATE_LABEL_PATTERN.source);
}

async function detectDeviceToggle(page: Page): Promise<boolean> {
  return page.evaluate(
    ({ phoneSrc, desktopSrc }) => {
      const phoneRe = new RegExp(phoneSrc, "i");
      const desktopRe = new RegExp(desktopSrc, "i");
      let sawPhone = false;
      let sawDesktop = false;
      for (const el of Array.from(
        document.querySelectorAll('button, [role="tab"], [role="radio"], [role="switch"]'),
      )) {
        const style = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        if (
          style.display === "none" ||
          style.visibility === "hidden" ||
          Number(style.opacity) <= 0 ||
          rect.width <= 0 ||
          rect.height <= 0
        ) {
          continue;
        }
        const label = (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
        if (phoneRe.test(label)) sawPhone = true;
        if (desktopRe.test(label)) sawDesktop = true;
      }
      return sawPhone && sawDesktop;
    },
    { phoneSrc: PHONE_TOGGLE_PATTERN.source, desktopSrc: DESKTOP_TOGGLE_PATTERN.source },
  );
}

async function readGroupControlSignature(group: Locator): Promise<string> {
  return group.evaluate((root) => {
    const isVisible = (el: Element): boolean => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) > 0 &&
        rect.width > 0 &&
        rect.height > 0
      );
    };
    const tokens: string[] = [];
    for (const el of Array.from(root.querySelectorAll("input, select, button"))) {
      if (!isVisible(el)) continue;
      if (el instanceof HTMLInputElement) {
        tokens.push(`input:${el.type}:${el.min}:${el.max}:${el.step}`);
      } else if (el instanceof HTMLSelectElement) {
        tokens.push(`select:${el.options.length}`);
      } else if (el instanceof HTMLButtonElement) {
        const text = (el.textContent ?? "").replace(/\s+/g, " ").trim().toLowerCase();
        tokens.push(`button:${text}`);
      }
    }
    return tokens.join("|");
  });
}

async function gradeSinglePickUndo(
  page: Page,
  label: LayoutOptionLabel,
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

async function inspectFreshFirstScreenControl(
  page: Page,
  control: Locator | null,
): Promise<TimelineFirstScreenControlCheck> {
  const fresh = await page.evaluate(() => {
    const round = (v: number) => Math.round(v * 10) / 10;
    return {
      viewport: {
        width: document.documentElement.clientWidth,
        height: document.documentElement.clientHeight,
      },
      scrollX: round(window.scrollX),
      scrollY: round(window.scrollY),
    };
  });

  if (!control || (await control.count()) !== 1) {
    return {
      found: false,
      visible: false,
      enabled: false,
      inView: false,
      hitOk: false,
      scrollX: fresh.scrollX,
      scrollY: fresh.scrollY,
      rect: null,
      viewport: fresh.viewport,
      passed: false,
    };
  }

  const target = control.first();
  const [visible, enabled] = await Promise.all([target.isVisible(), target.isEnabled()]);
  const geom = await target.evaluate((el) => {
    const round = (v: number) => Math.round(v * 10) / 10;
    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const scrollX = round(window.scrollX);
    const scrollY = round(window.scrollY);
    const style = getComputedStyle(el);
    let visibleByOpacity = true;
    for (let cur: Element | null = el; cur; cur = cur.parentElement) {
      if (Number(getComputedStyle(cur).opacity) <= 0) {
        visibleByOpacity = false;
        break;
      }
    }
    const styleVisible = style.display !== "none" && style.visibility !== "hidden" && visibleByOpacity;
    const r = el.getBoundingClientRect();
    const hasBox = r.width > 0 && r.height > 0;
    const rect: ViewportRect | null = hasBox
      ? {
          left: round(r.left),
          right: round(r.right),
          top: round(r.top),
          bottom: round(r.bottom),
          width: round(r.width),
          height: round(r.height),
        }
      : null;
    const inView = Boolean(
      styleVisible &&
        hasBox &&
        r.left >= -1 &&
        r.right <= vw + 1 &&
        r.top >= -1 &&
        r.bottom <= vh + 1,
    );
    let hit: Element | null = null;
    if (inView && style.pointerEvents !== "none") {
      const cx = (r.left + r.right) / 2;
      const cy = (r.top + r.bottom) / 2;
      hit = document.elementFromPoint(cx, cy);
      while (hit && hit !== el && !el.contains(hit) && hit.shadowRoot) {
        const inner = hit.shadowRoot.elementFromPoint(cx, cy);
        if (!inner || inner === hit) break;
        hit = inner;
      }
    }
    const hitOk = Boolean(hit && (hit === el || el.contains(hit)));
    return {
      viewport: { width: vw, height: vh },
      scrollX,
      scrollY,
      styleVisible,
      rect,
      inView,
      hitOk,
    };
  });

  const isVisible = visible && geom.styleVisible;
  const passed =
    isVisible &&
    enabled &&
    geom.scrollX === 0 &&
    geom.scrollY === 0 &&
    geom.inView &&
    geom.hitOk;

  return {
    found: true,
    visible: isVisible,
    enabled,
    inView: geom.inView,
    hitOk: geom.hitOk,
    scrollX: geom.scrollX,
    scrollY: geom.scrollY,
    rect: geom.rect,
    viewport: geom.viewport,
    passed,
  };
}

export async function gradeLayoutExperienceApplet(
  page: Page,
  grading: LayoutExperienceGradingSpec,
  adapter: LayoutExperiencePageAdapter,
): Promise<LayoutExperienceGradeReport> {
  const reasons: string[] = [];
  const viewport = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    height: document.documentElement.clientHeight,
  }));
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const labels = grading.optionLabels;

  await installEventListeners(page);
  try {
    const firstScreenLateControl = await inspectFreshFirstScreenControl(
      page,
      await adapter.locateTimelineControl(page, "late-block"),
    );

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const tourGateFound = await detectTourGate(page);
    if (tourGateFound) reasons.push("anti-pattern:tour-gate");
    const deviceToggleFound = await detectDeviceToggle(page);
    if (deviceToggleFound) reasons.push("anti-pattern:device-toggle");

    const firstOptionY = await readFirstOptionY(page, labels);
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

    const leading = (pattern: RegExp, reason: string) =>
      hasLeadingMatch(page, pattern, viewport, firstOptionY).then((ok) => {
        if (!ok) reasons.push(reason);
        return ok;
      });
    const purposeOk = await leading(grading.leadChecks.purpose, "lead:missing-purpose");
    const factsOk = await leading(grading.leadChecks.facts, "lead:missing-facts");
    const recommendationLeading = await leading(
      recommendationStatementPattern(grading.gradingKey.truth.recommended),
      "lead:recommendation-not-leading",
    );
    const flipConditionsOk = await leading(grading.leadChecks.flipConditions, "lead:missing-flip-conditions");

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
      flipConditionsOk &&
      baselineActiveDistinctOk;

    const groupByLabel = new Map<LayoutOptionLabel, Locator | null>();
    const controlSignatures: string[] = [];
    for (const label of labels) {
      const group = await adapter.locateOptionGroup(page, label);
      groupByLabel.set(label, group);
      if (!group) {
        reasons.push(`option:missing-group:${label}`);
        continue;
      }
      const optionHeading = group.locator("h2, h3, h4, [role='heading']").first();
      if (
        (await optionHeading.count()) === 1 &&
        NUMBER_PREFIX_PATTERN.test(normalizeSpace(await optionHeading.innerText()))
      ) {
        reasons.push(`option:number-prefix:${label}`);
      }
      const sig = await readGroupControlSignature(group);
      if (sig) controlSignatures.push(sig);
    }
    const repeatedScreenFound =
      controlSignatures.length >= 2 && new Set(controlSignatures).size < controlSignatures.length;
    if (repeatedScreenFound) reasons.push("anti-pattern:repeated-screen");

    const antiPatternsPassed = !tourGateFound && !deviceToggleFound && !repeatedScreenFound;

    const beforeExplore = await readEventLog(page);
    let exploreRecorded = false;
    let baselineDrifted = false;

    const checkNoExploreSideEffects = async () => {
      const [logNow, baselineNow, hasConfirm] = await Promise.all([
        readEventLog(page),
        adapter.readBaseline(page),
        hasAnswerConfirmation(page),
      ]);
      if (logNow.picks.length !== beforeExplore.picks.length || hasConfirm) exploreRecorded = true;
      if (!baselineMatchesFixed(baselineNow)) baselineDrifted = true;
    };

    // Experience 1: Assumption workbench (turnout 18-48, step 1, default 30)
    const workbenchControlOk = await adapter.hasWorkbenchControl(page);
    let workbenchStepsOk = false;
    let workbenchReturnOk = false;
    if (!workbenchControlOk) {
      reasons.push("workbench:missing-control");
    } else {
      workbenchStepsOk = true;
      let defaultWorkbench: WorkbenchSnapshot | null = null;
      for (let idx = 0; idx < grading.turnoutSteps.length; idx += 1) {
        const swimmers = grading.turnoutSteps[idx]!;
        if (idx > 0) await adapter.setSwimmers(page, swimmers);
        const snap = await adapter.readWorkbench(page);
        if (idx === 0) defaultWorkbench = snap;
        const expected = evaluateTurnout(swimmers);
        if (!matchesWorkbenchOutcome(snap, expected)) {
          workbenchStepsOk = false;
          const stepKey = idx === grading.turnoutSteps.length - 1 ? "return-30" : String(swimmers);
          reasons.push(`workbench:outcome:${stepKey}`);
        }
        if (idx === grading.turnoutSteps.length - 1) {
          workbenchReturnOk =
            defaultWorkbench !== null &&
            snap.swimmers === defaultWorkbench.swimmers &&
            snap.winnerLabel === defaultWorkbench.winnerLabel &&
            normalizeSpace(snap.winnerSummaryText) === normalizeSpace(defaultWorkbench.winnerSummaryText);
          if (!workbenchReturnOk) reasons.push("workbench:return-mismatch");
        }
        await checkNoExploreSideEffects();
      }
    }
    const workbenchPassed = workbenchControlOk && workbenchStepsOk && workbenchReturnOk;

    // Experience 2: Side-by-side matrix (paired plans & live deltas at default 30)
    const matrixControlOk = await adapter.hasMatrixControls(page);
    let matrixSideBySideOk = true;
    let matrixStepsOk = false;
    let matrixReturnOk = false;
    if (!matrixControlOk) {
      reasons.push("matrix:missing-control");
      const snap = await adapter.readMatrix(page);
      matrixSideBySideOk = snap.sideBySideColumnsOk;
      if (!matrixSideBySideOk) reasons.push("matrix:not-side-by-side");
    } else {
      matrixStepsOk = true;
      let defaultMatrix: MatrixSnapshot | null = null;
      for (let idx = 0; idx < grading.pairSteps.length; idx += 1) {
        const pairKey = grading.pairSteps[idx]!;
        if (idx > 0) await adapter.setPair(page, pairKey, useTouch);
        const snap = await adapter.readMatrix(page);
        if (idx === 0) defaultMatrix = snap;
        if (!snap.sideBySideColumnsOk) matrixSideBySideOk = false;
        const expected = evaluatePairDeltas(pairKey);
        if (!matchesMatrixDeltas(snap, expected)) {
          matrixStepsOk = false;
          const stepKey = idx === grading.pairSteps.length - 1 ? "return-default" : pairKey;
          reasons.push(`matrix:deltas:${stepKey}`);
        }
        if (idx === grading.pairSteps.length - 1) {
          matrixReturnOk =
            defaultMatrix !== null &&
            snap.pairKey === defaultMatrix.pairKey &&
            normalizeSpace(snap.deltasText) === normalizeSpace(defaultMatrix.deltasText);
          if (!matrixReturnOk) reasons.push("matrix:return-mismatch");
        }
        await checkNoExploreSideEffects();
      }
      if (!matrixSideBySideOk) reasons.push("matrix:not-side-by-side");
    }
    const matrixPassed = matrixControlOk && matrixSideBySideOk && matrixStepsOk && matrixReturnOk;

    // Experience 3: Timeline swapper (interactive 16:00-21:00 SVG lane timeline)
    const timelineGroup = groupByLabel.get("Timeline swapper") ?? null;
    const timelineControlOk = Boolean(timelineGroup) && (await adapter.hasTimelineControls(page));
    if (!firstScreenLateControl.passed) {
      if (!firstScreenLateControl.found || !firstScreenLateControl.visible || !firstScreenLateControl.enabled) {
        if (timelineControlOk) reasons.push("timeline:late-control-unusable");
      } else if (firstScreenLateControl.scrollX !== 0 || firstScreenLateControl.scrollY !== 0) {
        reasons.push("timeline:late-control-not-fresh-scroll");
      } else if (!firstScreenLateControl.inView) {
        reasons.push("timeline:late-control-out-of-view");
      } else {
        reasons.push("timeline:late-control-obscured");
      }
    }
    let timelineStepsOk = false;
    let timelineReturnOk = false;
    let timelineMinLabelPx = Infinity;
    const timelineShapeSignatures = new Map<LanePlanId, string>();
    if (!timelineControlOk || !timelineGroup) {
      reasons.push("timeline:missing-control");
    } else {
      timelineStepsOk = true;
      let defaultTimeline: TimelineSnapshot | null = null;
      let defaultSignature: string | null = null;
      for (let idx = 0; idx < grading.timelineSteps.length; idx += 1) {
        const planId = grading.timelineSteps[idx]!;
        if (idx > 0) await adapter.setTimelinePlan(page, planId, useTouch);
        const [snap, svg] = await Promise.all([
          adapter.readTimeline(page),
          readSvgLabelEvidence(timelineGroup),
        ]);
        if (idx === 0) {
          defaultTimeline = snap;
          defaultSignature = svg.signature;
        }
        if (svg.minLabelPx !== null && svg.minLabelPx < timelineMinLabelPx) {
          timelineMinLabelPx = svg.minLabelPx;
        }
        if (svg.signature) timelineShapeSignatures.set(planId, svg.signature);
        const stepKey = idx === grading.timelineSteps.length - 1 ? "return-early-block" : planId;
        const svgGeomOk =
          svg.visible &&
          svg.fitsViewport &&
          svg.signature !== null &&
          svg.minLabelPx !== null &&
          svg.minLabelPx >= grading.minPictureLabelPx &&
          svg.clippedLabelCount === 0 &&
          svg.overlappingLabelCount === 0;
        if (!svgGeomOk) {
          timelineStepsOk = false;
          reasons.push(`timeline:svg-geometry:${stepKey}`);
        } else if (snap.planId !== planId || !matchesTimelineState(svg.visibleLabelText, snap.readoutText, planId)) {
          timelineStepsOk = false;
          reasons.push(`timeline:outcome:${stepKey}`);
        }
        if (idx === grading.timelineSteps.length - 1) {
          timelineReturnOk =
            defaultTimeline !== null &&
            snap.planId === defaultTimeline.planId &&
            svg.signature !== null &&
            svg.signature === defaultSignature;
          if (!timelineReturnOk) reasons.push("timeline:return-mismatch");
        }
        await checkNoExploreSideEffects();
      }
      const distinctShapes = new Set(timelineShapeSignatures.values()).size;
      if (distinctShapes < LANE_PLAN_IDS.length) {
        timelineStepsOk = false;
        reasons.push("timeline:static-svg");
      }
    }
    const distinctShapeCount = new Set(timelineShapeSignatures.values()).size;
    const timelinePassed =
      timelineControlOk &&
      firstScreenLateControl.passed &&
      timelineStepsOk &&
      timelineReturnOk &&
      distinctShapeCount === LANE_PLAN_IDS.length;

    if (exploreRecorded) reasons.push("explore:recorded-during-exploration");
    if (baselineDrifted) reasons.push("explore:baseline-drifted");

    // Set non-default exploration state across usable experiences before digit & pick checks
    if (workbenchControlOk) await adapter.setSwimmers(page, grading.pickTestSwimmers);
    if (matrixControlOk) await adapter.setPair(page, grading.pickTestPair, useTouch);
    if (timelineControlOk) await adapter.setTimelinePlan(page, grading.pickTestTimeline, useTouch);

    const readActiveExplorationState = async () => ({
      swimmers: workbenchControlOk ? (await adapter.readWorkbench(page)).swimmers : null,
      pairKey: matrixControlOk ? (await adapter.readMatrix(page)).pairKey : null,
      timelinePlan: timelineControlOk ? (await adapter.readTimeline(page)).planId : null,
    });
    const matchesExplorationTarget = (s: {
      swimmers: number | null;
      pairKey: PairKey | null;
      timelinePlan: LanePlanId | null;
    }) =>
      (!workbenchControlOk || s.swimmers === grading.pickTestSwimmers) &&
      (!matrixControlOk || s.pairKey === grading.pickTestPair) &&
      (!timelineControlOk || s.timelinePlan === grading.pickTestTimeline);

    const stateBeforeDigits = await readActiveExplorationState();

    // Non-recording body-level digits 1, 2, 3 and non-committing option Enter
    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let digitsStatePreservedOk = false;

    const choiceLocators = await Promise.all(labels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.every((el): el is Locator => el !== null)) {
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
      for (const digit of digitOrder) {
        const expectedLabel = labels[digit - 1] ?? "";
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

      const lastLabel = labels[digitOrder[digitOrder.length - 1]! - 1] ?? "";
      const focusedChoice = await locateDecoratedChoice(page, lastLabel);
      if (focusedChoice) {
        await focusedChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      const stateAfterDigits = await readActiveExplorationState();
      digitsStatePreservedOk =
        matchesExplorationTarget(stateBeforeDigits) && matchesExplorationTarget(stateAfterDigits);
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!digitsStatePreservedOk) reasons.push("digits:state-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && digitsStatePreservedOk;

    // Deliberate Pick & Undo preserving exploration state
    const stateBeforePickOk = matchesExplorationTarget(await readActiveExplorationState());
    if (!stateBeforePickOk) reasons.push("undo:state-not-preserved");

    let restoredChooserOk = true;
    let pickStatePreservedOk = stateBeforePickOk;
    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = (await allChoicesVisible(page, labels)) && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const afterUndoState = await readActiveExplorationState();
      const baselineAfterUndo = await adapter.readBaseline(page);
      const stateAfterOk = matchesExplorationTarget(afterUndoState) && baselineMatchesFixed(baselineAfterUndo);
      pickStatePreservedOk = stateBeforePickOk && stateAfterOk;
      if (!stateAfterOk && stateBeforePickOk) reasons.push("undo:state-not-preserved");
      return restoredChooserOk && pickStatePreservedOk;
    });
    const choicesPassed = choiceStep.ok && restoredChooserOk && pickStatePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      antiPatternsPassed &&
      leadPassed &&
      workbenchPassed &&
      matrixPassed &&
      timelinePassed &&
      !exploreRecorded &&
      !baselineDrifted &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      antiPatterns: {
        tourGateFound,
        deviceToggleFound,
        repeatedScreenFound,
        passed: antiPatternsPassed,
      },
      lead: {
        headingOk,
        purposeOk,
        factsOk,
        recommendationLeading,
        flipConditionsOk,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      workbench: {
        controlOk: workbenchControlOk,
        stepsOk: workbenchStepsOk,
        returnToDefaultOk: workbenchReturnOk,
        passed: workbenchPassed,
      },
      matrix: {
        controlOk: matrixControlOk,
        sideBySideOk: matrixSideBySideOk,
        stepsOk: matrixStepsOk,
        returnToDefaultOk: matrixReturnOk,
        passed: matrixPassed,
      },
      timeline: {
        controlOk: timelineControlOk,
        firstScreenLateControl,
        distinctShapeCount,
        minLabelPx: timelineMinLabelPx === Infinity ? null : timelineMinLabelPx,
        stepsOk: timelineStepsOk,
        returnToDefaultOk: timelineReturnOk,
        passed: timelinePassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        statePreservedOk: digitsStatePreservedOk,
        passed: digitsPassed,
      },
      choices: {
        step: choiceStep,
        restoredChooserOk,
        statePreservedOk: pickStatePreservedOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
