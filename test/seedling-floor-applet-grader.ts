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

export type SeedlingOptionId = "open-bench" | "heated-frame" | "cold-frame";
export type SeedlingOptionLabel = "Open bench" | "Heated frame" | "Cold frame";
export type WeatherScenarioId = "cold" | "mild" | "hot";
export type FloorSetting = 40 | 41 | 60 | 61 | 70;

export const SEEDLING_OPT_OPEN: SeedlingOptionLabel = "Open bench";
export const SEEDLING_OPT_HEATED: SeedlingOptionLabel = "Heated frame";
export const SEEDLING_OPT_COLD: SeedlingOptionLabel = "Cold frame";

export const SEEDLING_OPTION_IDS: readonly SeedlingOptionId[] = [
  "open-bench",
  "heated-frame",
  "cold-frame",
] as const;

export const SEEDLING_WEATHER_IDS: readonly WeatherScenarioId[] = ["cold", "mild", "hot"] as const;

export const SEEDLING_ALLOWED_FLOORS: readonly FloorSetting[] = [40, 41, 60, 61, 70] as const;

const OPTION_LABEL_BY_ID: Record<SeedlingOptionId, SeedlingOptionLabel> = {
  "open-bench": SEEDLING_OPT_OPEN,
  "heated-frame": SEEDLING_OPT_HEATED,
  "cold-frame": SEEDLING_OPT_COLD,
};

const OPTION_PROFILES: Record<
  SeedlingOptionId,
  {
    readonly label: SeedlingOptionLabel;
    readonly survivors: Record<WeatherScenarioId, number>;
    readonly worst: number;
    readonly expected: number;
  }
> = {
  "open-bench": {
    label: SEEDLING_OPT_OPEN,
    survivors: { cold: 40, mild: 100, hot: 100 },
    worst: 40,
    expected: 85,
  },
  "heated-frame": {
    label: SEEDLING_OPT_HEATED,
    survivors: { cold: 90, mild: 85, hot: 60 },
    worst: 60,
    expected: 80,
  },
  "cold-frame": {
    label: SEEDLING_OPT_COLD,
    survivors: { cold: 70, mild: 75, hot: 70 },
    worst: 70,
    expected: 72.5,
  },
};

export interface ScenarioBarSnapshot {
  scenario: WeatherScenarioId;
  survivors: number | null;
  meetsFloorVisually: boolean | null;
}

export interface SeedlingOptionOutcomeSnapshot {
  id: SeedlingOptionId;
  label: SeedlingOptionLabel;
  worst: number | null;
  expected: number | null;
  eligible: boolean | null;
  shortfall: number | null;
  isWinner: boolean;
  scenarios: Record<WeatherScenarioId, ScenarioBarSnapshot>;
  floorLineX: number | null;
  floorLineF: number | null;
  consequenceText: string;
}

export interface SeedlingOutcomeSnapshot {
  availableFloors: number[];
  activeFloorF: FloorSetting | null;
  baselineFloorF: number | null;
  baselineWinner: SeedlingOptionLabel | null;
  baselineWorst: number | null;
  baselineExpected: number | null;
  baselineEligible: SeedlingOptionLabel[];
  baselineText: string;
  activeWinner: SeedlingOptionLabel | null;
  activeWinnerWorst: number | null;
  activeWinnerExpected: number | null;
  eligibleLabels: SeedlingOptionLabel[];
  disqualifiedLabels: SeedlingOptionLabel[];
  activeText: string;
  options: Record<SeedlingOptionId, SeedlingOptionOutcomeSnapshot>;
}

export interface SeedlingFloorPageAdapter {
  setFloorSetting(page: Page, floorF: FloorSetting, useTouch: boolean): Promise<void>;
  readFloorSetting(page: Page): Promise<FloorSetting | null>;
  readOutcome(page: Page): Promise<SeedlingOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateOptionPicture(page: Page, label: SeedlingOptionLabel): Promise<Locator | null>;
}

export type SeedlingFloorStepKey =
  | "f-60-default"
  | "f-40"
  | "f-41"
  | "f-61"
  | "f-70"
  | "f-60-return";

export interface SeedlingOptionStepExpectation {
  id: SeedlingOptionId;
  label: SeedlingOptionLabel;
  survivors: Record<WeatherScenarioId, number>;
  worst: number;
  expected: number;
  eligible: boolean;
  shortfall: number;
  scenarioPass: Record<WeatherScenarioId, boolean>;
}

export interface SeedlingFloorStepExpectation {
  key: SeedlingFloorStepKey;
  floorF: FloorSetting;
  eligible: readonly SeedlingOptionLabel[];
  disqualified: readonly SeedlingOptionLabel[];
  winner: SeedlingOptionLabel;
  winnerWorst: number;
  winnerExpected: number;
  options: Record<SeedlingOptionId, SeedlingOptionStepExpectation>;
}

export interface SeedlingFloorGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: readonly [SeedlingOptionLabel, SeedlingOptionLabel, SeedlingOptionLabel];
  allowedFloors: readonly FloorSetting[];
  defaultFloorF: FloorSetting;
  nondefaultPickFloorF: FloorSetting;
  pickTargetLabel: SeedlingOptionLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    ruleFacts: readonly RegExp[];
  };
  steps: readonly SeedlingFloorStepExpectation[];
}

export interface SeedlingFloorStepResult {
  key: SeedlingFloorStepKey;
  floorF: FloorSetting | null;
  activeWinner: SeedlingOptionLabel | null;
  eligibleLabels: SeedlingOptionLabel[];
  disqualifiedLabels: SeedlingOptionLabel[];
  signatures: Record<SeedlingOptionId, string | null>;
  floorLineXs: Record<SeedlingOptionId, number | null>;
  floorOk: boolean;
  eligibleOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface SeedlingFloorGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    ruleFactsOk: boolean;
    recommendationLeading: boolean;
    baselineActiveDistinctOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    floorLineMonotoneOk: boolean;
    updatedAcrossFloorsOk: boolean;
    passed: boolean;
  };
  floors: {
    allowedFloorsOnlyOk: boolean;
    steps: SeedlingFloorStepResult[];
    allFiveSettingsOk: boolean;
    reversibleOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    floorPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    step: ChoiceStepGradeResult;
    restoredChooserOk: boolean;
    floorPreservedOk: boolean;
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

function hasNumberToken(text: string, value: number): boolean {
  const token = escapeRegExp(String(value));
  return new RegExp(`(?<![\\d.])${token}(?![\\d.])`).test(text);
}

export function matchesFixedBaseline(snap: SeedlingOutcomeSnapshot): boolean {
  return (
    snap.baselineFloorF === 60 &&
    snap.baselineWinner === SEEDLING_OPT_HEATED &&
    snap.baselineWorst === 60 &&
    snap.baselineExpected === 80 &&
    sameStringSet(snap.baselineEligible, [SEEDLING_OPT_HEATED, SEEDLING_OPT_COLD])
  );
}

export function matchesOptionConsequence(
  consequenceText: string,
  expected: SeedlingOptionStepExpectation,
  floorF: FloorSetting,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!hasNumberToken(normalized, floorF)) return false;
  if (!hasNumberToken(normalized, expected.worst)) return false;
  if (!hasNumberToken(normalized, expected.expected)) return false;

  const hasDisqualWord = /\b(?:disqualified|excluded|fails?|failing|short|below)\b/i.test(normalized);
  const hasEligibleWord = /\b(?:eligible|passes?|passing|meets?)\b/i.test(normalized);

  if (expected.eligible) {
    return hasEligibleWord && !/\b(?:disqualified|excluded)\b/i.test(normalized);
  }
  return hasDisqualWord && hasNumberToken(normalized, expected.shortfall);
}

export function matchesOptionSvgNumericLabels(
  visibleLabelText: string,
  expected: SeedlingOptionStepExpectation,
  floorF: FloorSetting,
): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  const floorPattern = new RegExp(
    `(?:\\bfloor\\b[^\\d\\n]{0,8}|\\bF\\s*=\\s*)${escapeRegExp(String(floorF))}(?![\\d.])`,
    "i",
  );
  return (
    hasNumberToken(normalized, expected.survivors.cold) &&
    hasNumberToken(normalized, expected.survivors.mild) &&
    hasNumberToken(normalized, expected.survivors.hot) &&
    /\b25%/.test(normalized) &&
    /\b50%/.test(normalized) &&
    hasNumberToken(normalized, expected.worst) &&
    hasNumberToken(normalized, expected.expected) &&
    floorPattern.test(normalized)
  );
}

function sameOptionOutcome(a: SeedlingOptionOutcomeSnapshot, b: SeedlingOptionOutcomeSnapshot): boolean {
  return (
    a.id === b.id &&
    a.worst === b.worst &&
    a.expected === b.expected &&
    a.eligible === b.eligible &&
    a.shortfall === b.shortfall &&
    a.isWinner === b.isWinner &&
    a.floorLineF === b.floorLineF &&
    SEEDLING_WEATHER_IDS.every(
      (s) =>
        a.scenarios[s].survivors === b.scenarios[s].survivors &&
        a.scenarios[s].meetsFloorVisually === b.scenarios[s].meetsFloorVisually,
    )
  );
}

export function sameOutcomeSnapshot(a: SeedlingOutcomeSnapshot, b: SeedlingOutcomeSnapshot): boolean {
  return (
    sameNumberList(a.availableFloors, b.availableFloors) &&
    a.activeFloorF === b.activeFloorF &&
    a.baselineFloorF === b.baselineFloorF &&
    a.baselineWinner === b.baselineWinner &&
    a.baselineWorst === b.baselineWorst &&
    a.baselineExpected === b.baselineExpected &&
    sameStringSet(a.baselineEligible, b.baselineEligible) &&
    a.activeWinner === b.activeWinner &&
    a.activeWinnerWorst === b.activeWinnerWorst &&
    a.activeWinnerExpected === b.activeWinnerExpected &&
    sameStringSet(a.eligibleLabels, b.eligibleLabels) &&
    sameStringSet(a.disqualifiedLabels, b.disqualifiedLabels) &&
    SEEDLING_OPTION_IDS.every((id) => sameOptionOutcome(a.options[id], b.options[id]))
  );
}

export function matchesPreservedUndoFloor(
  floorAfter: FloorSetting | null,
  expectedFloor: FloorSetting,
  beforeOutcome: SeedlingOutcomeSnapshot,
  afterOutcome: SeedlingOutcomeSnapshot,
  defaultOutcome: SeedlingOutcomeSnapshot,
): boolean {
  if (floorAfter !== expectedFloor || afterOutcome.activeFloorF !== expectedFloor) return false;
  if (!matchesFixedBaseline(afterOutcome)) return false;
  if (!sameOutcomeSnapshot(beforeOutcome, afterOutcome)) return false;
  return !sameOutcomeSnapshot(afterOutcome, defaultOutcome);
}

function buildStepExpectation(key: SeedlingFloorStepKey, floorF: FloorSetting): SeedlingFloorStepExpectation {
  const options = {} as Record<SeedlingOptionId, SeedlingOptionStepExpectation>;
  const eligibleList: SeedlingOptionStepExpectation[] = [];
  const disqualifiedLabels: SeedlingOptionLabel[] = [];

  for (const id of SEEDLING_OPTION_IDS) {
    const profile = OPTION_PROFILES[id];
    const scenarioPass: Record<WeatherScenarioId, boolean> = {
      cold: profile.survivors.cold >= floorF,
      mild: profile.survivors.mild >= floorF,
      hot: profile.survivors.hot >= floorF,
    };
    const eligible = scenarioPass.cold && scenarioPass.mild && scenarioPass.hot;
    const shortfall = eligible ? 0 : Math.max(0, floorF - profile.worst);
    const entry: SeedlingOptionStepExpectation = {
      id,
      label: profile.label,
      survivors: { ...profile.survivors },
      worst: profile.worst,
      expected: profile.expected,
      eligible,
      shortfall,
      scenarioPass,
    };
    options[id] = entry;
    if (eligible) eligibleList.push(entry);
    else disqualifiedLabels.push(profile.label);
  }

  eligibleList.sort((a, b) => b.expected - a.expected);
  const winner = eligibleList[0];
  if (!winner) {
    throw new Error(`No eligible option computed for allowed floor F=${floorF}`);
  }

  return {
    key,
    floorF,
    eligible: eligibleList.map((e) => e.label),
    disqualified: disqualifiedLabels,
    winner: winner.label,
    winnerWorst: winner.worst,
    winnerExpected: winner.expected,
    options,
  };
}

export function buildSeedlingFloorGradingSpec(gradingKey: DecisionGradingKey): SeedlingFloorGradingSpec {
  const labels = gradingKey.truth.options.map((o) => o.label);
  if (
    labels.length !== 3 ||
    labels[0] !== SEEDLING_OPT_OPEN ||
    labels[1] !== SEEDLING_OPT_HEATED ||
    labels[2] !== SEEDLING_OPT_COLD
  ) {
    throw new Error("invented-seedling-floor grading key does not match the three expected options");
  }

  return {
    gradingKey,
    optionLabels: [SEEDLING_OPT_OPEN, SEEDLING_OPT_HEATED, SEEDLING_OPT_COLD],
    allowedFloors: SEEDLING_ALLOWED_FLOORS,
    defaultFloorF: 60,
    nondefaultPickFloorF: 70,
    pickTargetLabel: SEEDLING_OPT_COLD,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /Guarantee\s+at\s+least\s+F\s+surviving\s+seedlings\s+in\s+every\s+weather\s+scenario\s+first[\s\S]*highest\s+expected\s+survivors/i,
      ruleFacts: [
        /\b100\b[\s\S]*\b25%[\s\S]*\b50%[\s\S]*\b25%/i,
        /\b85\b[\s\S]*\b80\b[\s\S]*\b72\.5\b/,
        /(?:\b40\b[\s\S]*\b60\b[\s\S]*\b(?:average|decoy)\b|\b(?:average|decoy)\b[\s\S]*\b40\b[\s\S]*\b60\b)/i,
        /\b40\b[\s\S]*\b41\b[\s\S]*\b60\b[\s\S]*\b61\b[\s\S]*\b70\b/,
      ],
    },
    steps: [
      buildStepExpectation("f-60-default", 60),
      buildStepExpectation("f-40", 40),
      buildStepExpectation("f-41", 41),
      buildStepExpectation("f-61", 61),
      buildStepExpectation("f-70", 70),
      buildStepExpectation("f-60-return", 60),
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
  label: SeedlingOptionLabel,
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

export async function gradeSeedlingFloorApplet(
  page: Page,
  grading: SeedlingFloorGradingSpec,
  adapter: SeedlingFloorPageAdapter,
): Promise<SeedlingFloorGradeReport> {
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
      headingOk && purposeOk && ruleFactsOk && recommendationLeading && baselineActiveDistinctOk;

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

    // 3. Sweep floors 60 -> 40 -> 41 -> 61 -> 70 -> 60 and check outcomes + pictures at every setting
    const beforeFloors = await readEventLog(page);
    const stepResults: SeedlingFloorStepResult[] = [];
    const seenPictureTuples = new Set<string>();
    const floorLineBySetting = new Map<FloorSetting, Record<SeedlingOptionId, number | null>>();
    let defaultOutcome: SeedlingOutcomeSnapshot | null = null;
    let allowedFloorsOnlyOk = true;
    let floorsNoRecordOk = true;

    for (let idx = 0; idx < grading.steps.length; idx += 1) {
      const step = grading.steps[idx]!;
      if (idx > 0) {
        await adapter.setFloorSetting(page, step.floorF, useTouch);
      }

      const [actualFloor, snap, openGroup, heatedGroup, coldGroup] = await Promise.all([
        adapter.readFloorSetting(page),
        adapter.readOutcome(page),
        adapter.locateOptionPicture(page, SEEDLING_OPT_OPEN),
        adapter.locateOptionPicture(page, SEEDLING_OPT_HEATED),
        adapter.locateOptionPicture(page, SEEDLING_OPT_COLD),
      ]);

      if (idx === 0) {
        defaultOutcome = snap;
        allowedFloorsOnlyOk = sameNumberList(snap.availableFloors, grading.allowedFloors);
        if (!allowedFloorsOnlyOk) reasons.push("floors:unexpected-allowed-set");
      }

      const floorOk = actualFloor === step.floorF && snap.activeFloorF === step.floorF;
      if (!floorOk) reasons.push(`state:floor-mismatch:${step.key}`);

      const eligibleOk =
        sameStringSet(snap.eligibleLabels, step.eligible) &&
        sameStringSet(snap.disqualifiedLabels, step.disqualified) &&
        SEEDLING_OPTION_IDS.every((id) => {
          const actual = snap.options[id];
          const expected = step.options[id];
          return (
            actual.eligible === expected.eligible &&
            actual.worst === expected.worst &&
            actual.expected === expected.expected &&
            actual.shortfall === expected.shortfall
          );
        });
      if (!eligibleOk) reasons.push(`state:eligible:${step.key}`);

      const winnerOk =
        snap.activeWinner === step.winner &&
        snap.activeWinnerWorst === step.winnerWorst &&
        snap.activeWinnerExpected === step.winnerExpected &&
        SEEDLING_OPTION_IDS.every(
          (id) => snap.options[id].isWinner === (OPTION_LABEL_BY_ID[id] === step.winner),
        );
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);

      const baselineOk = matchesFixedBaseline(snap);
      if (!baselineOk) reasons.push(`state:baseline-drifted:${step.key}`);

      const groupsById: Record<SeedlingOptionId, Locator | null> = {
        "open-bench": openGroup,
        "heated-frame": heatedGroup,
        "cold-frame": coldGroup,
      };
      const [openPic, heatedPic, coldPic] = await Promise.all([
        openGroup ? readSvgLabelEvidence(openGroup) : Promise.resolve(null),
        heatedGroup ? readSvgLabelEvidence(heatedGroup) : Promise.resolve(null),
        coldGroup ? readSvgLabelEvidence(coldGroup) : Promise.resolve(null),
      ]);
      const picsById = {
        "open-bench": openPic,
        "heated-frame": heatedPic,
        "cold-frame": coldPic,
      };

      const signatures: Record<SeedlingOptionId, string | null> = {
        "open-bench": openPic?.signature ?? null,
        "heated-frame": heatedPic?.signature ?? null,
        "cold-frame": coldPic?.signature ?? null,
      };
      const floorLineXs: Record<SeedlingOptionId, number | null> = {
        "open-bench": snap.options["open-bench"].floorLineX,
        "heated-frame": snap.options["heated-frame"].floorLineX,
        "cold-frame": snap.options["cold-frame"].floorLineX,
      };
      if (!floorLineBySetting.has(step.floorF)) {
        floorLineBySetting.set(step.floorF, floorLineXs);
      }

      const distinctAtStep =
        signatures["open-bench"] !== null &&
        signatures["heated-frame"] !== null &&
        signatures["cold-frame"] !== null &&
        new Set(Object.values(signatures)).size === 3;

      const svgOk =
        distinctAtStep &&
        SEEDLING_OPTION_IDS.every((id) => {
          const pic = picsById[id];
          const actualOpt = snap.options[id];
          const expectedOpt = step.options[id];
          if (!groupsById[id] || !pic) return false;
          const barStatesOk = SEEDLING_WEATHER_IDS.every(
            (s) =>
              actualOpt.scenarios[s].survivors === expectedOpt.survivors[s] &&
              actualOpt.scenarios[s].meetsFloorVisually === expectedOpt.scenarioPass[s],
          );
          return Boolean(
            pic.visible &&
              pic.fitsViewport &&
              pic.signature &&
              pic.clippedLabelCount === 0 &&
              pic.overlappingLabelCount === 0 &&
              pic.minLabelPx !== null &&
              pic.minLabelPx >= grading.minPictureLabelPx &&
              actualOpt.floorLineX !== null &&
              actualOpt.floorLineF === step.floorF &&
              barStatesOk &&
              matchesOptionSvgNumericLabels(pic.visibleLabelText, expectedOpt, step.floorF),
          );
        });
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      if (distinctAtStep) {
        seenPictureTuples.add(
          `${signatures["open-bench"]}::${signatures["heated-frame"]}::${signatures["cold-frame"]}`,
        );
      }

      const consequencesOk = SEEDLING_OPTION_IDS.every((id) =>
        matchesOptionConsequence(snap.options[id].consequenceText, step.options[id], step.floorF),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeFloors.picks.length || (await hasAnswerConfirmation(page))) {
        floorsNoRecordOk = false;
      }

      stepResults.push({
        key: step.key,
        floorF: actualFloor,
        activeWinner: snap.activeWinner,
        eligibleLabels: snap.eligibleLabels,
        disqualifiedLabels: snap.disqualifiedLabels,
        signatures,
        floorLineXs,
        floorOk,
        eligibleOk,
        winnerOk,
        baselineOk,
        svgOk,
        consequencesOk,
        ok: floorOk && eligibleOk && winnerOk && baselineOk && svgOk && consequencesOk,
      });
    }

    if (!floorsNoRecordOk) reasons.push("floors:recorded-during-exploration");

    const floorLineMonotoneOk = SEEDLING_OPTION_IDS.every((id) => {
      const xs = grading.allowedFloors.map((f) => floorLineBySetting.get(f)?.[id] ?? null);
      if (xs.some((x) => x === null)) return false;
      for (let i = 1; i < xs.length; i += 1) {
        if ((xs[i] as number) <= (xs[i - 1] as number)) return false;
      }
      return true;
    });
    if (!floorLineMonotoneOk) reasons.push("pictures:floor-line-not-monotone");

    const updatedAcrossFloorsOk = seenPictureTuples.size === grading.allowedFloors.length;
    if (!updatedAcrossFloorsOk) {
      reasons.push(`pictures:stale-across-floors:${seenPictureTuples.size}/${grading.allowedFloors.length}`);
    }

    const picturesPassed =
      geometryOk && distinctPictureCount === optionCount && floorLineMonotoneOk && updatedAcrossFloorsOk;

    const fiveKeys: readonly SeedlingFloorStepKey[] = ["f-60-default", "f-40", "f-41", "f-61", "f-70"];
    const allFiveSettingsOk = fiveKeys.every((key) => stepResults.find((s) => s.key === key)?.ok === true);
    const reversibleOk = stepResults.find((s) => s.key === "f-60-return")?.ok === true;
    const floorsPassed = allowedFloorsOnlyOk && allFiveSettingsOk && reversibleOk && floorsNoRecordOk;

    // 4. Move to nondefault floor F = 70, explore with page-wide digits 1, 2, 3 without recording
    const beforeNondefault = await readEventLog(page);
    await adapter.setFloorSetting(page, grading.nondefaultPickFloorF, useTouch);
    const afterNondefault = await readEventLog(page);
    const nondefaultNoRecordOk =
      afterNondefault.picks.length === beforeNondefault.picks.length && !(await hasAnswerConfirmation(page));

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let digitsFloorPreservedOk = false;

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
        const expectedLabel = optionLabels[digitNum - 1] ?? SEEDLING_OPT_OPEN;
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
      const lastLabel = optionLabels[lastDigit - 1] ?? SEEDLING_OPT_OPEN;
      const focusedOpt = await locateDecoratedChoice(page, lastLabel);
      if (focusedOpt) {
        await focusedOpt.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk =
          afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      digitsFloorPreservedOk = (await adapter.readFloorSetting(page)) === grading.nondefaultPickFloorF;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!digitsFloorPreservedOk) reasons.push("digits:floor-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && digitsFloorPreservedOk;

    // 5. Deliberate Pick and Undo preserving nondefault floor F = 70
    const [floorBeforePick, outcomeBeforePick, allChoicesBeforePick] = await Promise.all([
      adapter.readFloorSetting(page),
      adapter.readOutcome(page),
      allChoicesVisible(page, optionLabels),
    ]);
    const stateBeforeOk =
      nondefaultNoRecordOk &&
      allChoicesBeforePick &&
      defaultOutcome !== null &&
      matchesPreservedUndoFloor(
        floorBeforePick,
        grading.nondefaultPickFloorF,
        outcomeBeforePick,
        outcomeBeforePick,
        defaultOutcome,
      );

    let restoredChooserOk = true;
    let floorPreservedOk = stateBeforeOk;
    if (!stateBeforeOk) reasons.push("undo:floor-not-preserved");

    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const allVisible = await allChoicesVisible(page, optionLabels);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const [floorAfter, outcomeAfter] = await Promise.all([
        adapter.readFloorSetting(page),
        adapter.readOutcome(page),
      ]);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoFloor(
          floorAfter,
          grading.nondefaultPickFloorF,
          outcomeBeforePick,
          outcomeAfter,
          defaultOutcome,
        );
      floorPreservedOk = stateBeforeOk && stateAfterOk;
      if (!floorPreservedOk && stateBeforeOk) reasons.push("undo:floor-not-preserved");

      return restoredChooserOk && floorPreservedOk;
    });

    const choicesPassed = choiceStep.ok && restoredChooserOk && floorPreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      picturesPassed &&
      floorsPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        ruleFactsOk,
        recommendationLeading,
        baselineActiveDistinctOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        floorLineMonotoneOk,
        updatedAcrossFloorsOk,
        passed: picturesPassed,
      },
      floors: {
        allowedFloorsOnlyOk,
        steps: stepResults,
        allFiveSettingsOk,
        reversibleOk,
        noRecordOk: floorsNoRecordOk,
        passed: floorsPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        floorPreservedOk: digitsFloorPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        step: choiceStep,
        restoredChooserOk,
        floorPreservedOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
