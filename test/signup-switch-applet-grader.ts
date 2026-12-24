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

export interface SignupChoiceStepResult extends ChoiceStepGradeResult {
  label: string;
  recordedId: string | null;
}

export type TransitionModeValue = "single-day" | "parallel";
export type OfflineRouteValue = "phone-line" | "hall-kiosk" | "paper-monday-transcription";
export type DoorListValue = "paper-only" | "online-only" | "merged";
export type DuplicateHandlingValue = "door-slip" | "form-surname-refusal";

export interface NarrowingFilter {
  transitionMode?: TransitionModeValue;
  offlineRoute?: OfflineRouteValue;
  doorList?: DoorListValue;
  duplicateHandling?: DuplicateHandlingValue;
}

export interface NarrowingOutcomeSnapshot {
  reportedCount: number | null;
  matchedLabels: string[];
  ambiguousLabels: string[];
  zeroMatchReported: boolean;
  baselineText: string;
  guaranteedLabels: string[];
  guaranteedText: string;
}

export interface SignupSwitchPageAdapter {
  applyNarrowing(page: Page, query: NarrowingFilter, useTouch: boolean): Promise<void>;
  clearNarrowing(page: Page, useTouch: boolean): Promise<void>;
  setMondayTypist(page: Page, available: boolean, useTouch: boolean): Promise<void>;
  readMondayTypist(page: Page): Promise<boolean | null>;
  readOutcome(page: Page): Promise<NarrowingOutcomeSnapshot>;
  locateOptionPicture(page: Page, label: string): Promise<Locator | null>;
  readOptionConsequence(page: Page, container: Locator, label: string): Promise<string>;
}

export interface SignupOptionPictureExpectation {
  label: string;
  svgPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
}

export interface SignupNarrowingStepExpectation {
  key: string;
  query: NarrowingFilter;
  viaClear?: boolean;
  isLeaf?: boolean;
  expectZeroMatch?: boolean;
  checkAllChoicesKept?: boolean;
  expectedMatched: readonly string[];
  expectedAmbiguous: readonly string[];
  optionalAmbiguous?: readonly string[];
}

export interface SignupSwitchGradingSpec {
  gradingKey: DecisionGradingKey;
  optionLabels: readonly string[];
  pickTargetLabels?: readonly string[];
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    decisiveFacts: readonly RegExp[];
  };
  optionPictures: readonly SignupOptionPictureExpectation[];
  narrowingSteps: readonly SignupNarrowingStepExpectation[];
  typistCheck: {
    baselineGuaranteed: readonly string[];
    onGuaranteed: readonly string[];
    option3Label: string;
    option3OnPatterns: readonly RegExp[];
    option3OnRejectPatterns: readonly RegExp[];
    option3OffPatterns: readonly RegExp[];
  };
}

export interface SignupNarrowingStepResult {
  key: string;
  reportedCount: number | null;
  matchedLabels: string[];
  ambiguousLabels: string[];
  zeroMatchReported: boolean;
  connectedCountOk: boolean;
  matchedSetOk: boolean;
  ambiguousOk: boolean;
  zeroMatchOk: boolean;
  guaranteedOk: boolean;
  ok: boolean;
}

export interface SignupSwitchGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    recommendationLeading: boolean;
    decisiveFactsOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    consequencesOk: boolean;
    passed: boolean;
  };
  narrowing: {
    steps: SignupNarrowingStepResult[];
    reachableLeafCount: number;
    allReachableOk: boolean;
    allEightChoicesKeptOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  typist: {
    toggleControlOk: boolean;
    baselineOk: boolean;
    onGuaranteedOk: boolean;
    offGuaranteedOk: boolean;
    baselineFixedOk: boolean;
    countsUnchangedOk: boolean;
    option3LiveConsequenceOk: boolean;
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
    steps: SignupChoiceStepResult[];
    distinctRecordedIdsOk: boolean;
    restoredChooserOk: boolean;
    statePreservedOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

export const SIGNUP_OPT_1 = "Single-day switch via phone line";
export const SIGNUP_OPT_2 = "Single-day switch via hall kiosk";
export const SIGNUP_OPT_3 = "Single-day switch via Monday paper transcription";
export const SIGNUP_OPT_4 = "Parallel weeks: paper-only door list with door slip check";
export const SIGNUP_OPT_5 = "Parallel weeks: online-only printout with form surname block";
export const SIGNUP_OPT_6 = "Parallel weeks: online-only printout with door slip check";
export const SIGNUP_OPT_7 = "Parallel weeks: merged door list with door slip check";
export const SIGNUP_OPT_8 = "Parallel weeks: merged door list with duplicate handling unspecified";

const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;
const NO_TIE_BREAKER_PATTERN = /\bno\s+tie\s*[- ]?breaker\b/i;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function matchesAll(text: string, patterns: readonly RegExp[]): boolean {
  const normalized = normalizeSpace(text);
  return patterns.every((pat) => pat.test(normalized));
}

export function matchesOption3OnConsequence(
  text: string,
  typistCheck: Pick<SignupSwitchGradingSpec["typistCheck"], "option3OnPatterns" | "option3OnRejectPatterns">,
): boolean {
  const normalized = normalizeSpace(text);
  return (
    typistCheck.option3OnPatterns.every((pat) => pat.test(normalized)) &&
    !typistCheck.option3OnRejectPatterns.some((pat) => pat.test(normalized))
  );
}

export function matchesExpectedAmbiguous(
  ambiguousLabels: readonly string[],
  matchedLabels: readonly string[],
  step: Pick<SignupNarrowingStepExpectation, "expectedAmbiguous" | "optionalAmbiguous">,
): boolean {
  if (sameStringSet(ambiguousLabels, step.expectedAmbiguous)) return true;
  if (step.optionalAmbiguous === undefined) return false;
  return (
    sameStringSet(ambiguousLabels, step.optionalAmbiguous) &&
    step.optionalAmbiguous.every((label) => matchedLabels.includes(label))
  );
}

function baselineTextMatchesFixed(text: string, recommended: string, option3: string): boolean {
  const normalized = normalizeSpace(text);
  return normalized.includes(recommended) && !normalized.includes(option3);
}

export function matchesPreservedUndoState(
  typist: boolean | null,
  snap: NarrowingOutcomeSnapshot,
  step: Pick<SignupNarrowingStepExpectation, "expectedMatched" | "expectedAmbiguous" | "optionalAmbiguous">,
  optionLabels: readonly string[],
  grading: Pick<SignupSwitchGradingSpec, "gradingKey" | "typistCheck">,
): boolean {
  return (
    typist === false &&
    step.expectedMatched.length !== optionLabels.length &&
    snap.reportedCount === step.expectedMatched.length &&
    snap.reportedCount !== optionLabels.length &&
    sameStringSet(snap.matchedLabels, step.expectedMatched) &&
    !sameStringSet(snap.matchedLabels, optionLabels) &&
    matchesExpectedAmbiguous(snap.ambiguousLabels, snap.matchedLabels, step) &&
    !snap.zeroMatchReported &&
    sameStringSet(snap.guaranteedLabels, grading.typistCheck.baselineGuaranteed) &&
    baselineTextMatchesFixed(
      snap.baselineText,
      grading.gradingKey.truth.recommended,
      grading.typistCheck.option3Label,
    )
  );
}

export function hasDistinctRecordedIdentities(
  steps: readonly Pick<SignupChoiceStepResult, "label" | "recordedId">[],
  expectedCount: number,
): boolean {
  if (expectedCount <= 0 || steps.length !== expectedCount) return false;
  const seenLabels = new Set<string>();
  const seenIds = new Set<string>();
  for (const step of steps) {
    const id = step.recordedId?.trim() ?? "";
    if (!step.label || !id) return false;
    if (seenLabels.has(step.label) || seenIds.has(id)) return false;
    seenLabels.add(step.label);
    seenIds.add(id);
  }
  return seenIds.size === expectedCount && seenLabels.size === expectedCount;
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

export function buildSignupSwitchGradingSpec(gradingKey: DecisionGradingKey): SignupSwitchGradingSpec {
  const optionLabels = gradingKey.truth.options.map((o) => o.label);
  const expectedLabels = [
    SIGNUP_OPT_1,
    SIGNUP_OPT_2,
    SIGNUP_OPT_3,
    SIGNUP_OPT_4,
    SIGNUP_OPT_5,
    SIGNUP_OPT_6,
    SIGNUP_OPT_7,
    SIGNUP_OPT_8,
  ];
  if (optionLabels.length !== expectedLabels.length || !expectedLabels.every((l, idx) => optionLabels[idx] === l)) {
    throw new Error("invented-signup-switch grading key does not match the eight expected options");
  }

  const allEight = expectedLabels;
  const narrowStep = (
    key: string,
    query: NarrowingFilter,
    expectedMatched: readonly string[],
    opts: {
      viaClear?: boolean;
      isLeaf?: boolean;
      expectZeroMatch?: boolean;
      checkAllChoicesKept?: boolean;
      expectedAmbiguous?: readonly string[];
      optionalAmbiguous?: readonly string[];
    } = {},
  ): SignupNarrowingStepExpectation => ({
    ...opts,
    key,
    query,
    expectedMatched,
    expectedAmbiguous: opts.expectedAmbiguous ?? [],
  });

  return {
    gradingKey,
    optionLabels: allEight,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose: /Nobody who signed up by Monday gets turned away at Thursday['’]s door,\s*and nobody needs a phone to sign up/i,
      decisiveFacts: [
        /(?:porch[- ]box\s+paper|paper\s+slips?)[\s\S]*merged\s+door\s+list[\s\S]*no\s+Monday(?:\s+evening)?\s+typist/i,
        /(?:compatible[\s\S]*guaranteed|guaranteed[\s\S]*compatible)/i,
        /paper[- ]only[\s\S]*form\s+refuses\s+duplicate\s+surnames[\s\S]*\b0\s+match/i,
        new RegExp(
          `${escapeRegExp(SIGNUP_OPT_8)}[\\s\\S]*(?:overlap|ambiguous|unspecified)[\\s\\S]*(?:never|without)\\s+guarantee`,
          "i",
        ),
      ],
    },
    optionPictures: [
      {
        label: SIGNUP_OPT_1,
        svgPatterns: [/online/i, /phone/i, /door\s+slip/i],
        consequencePatterns: [
          /(?:requires?\s+(?:a\s+)?phone|fails?\s+the\s+no-phone-required\s+goal)/i,
          /(?:fail|never\s+guarantee|not\s+guarantee)/i,
        ],
      },
      {
        label: SIGNUP_OPT_2,
        svgPatterns: [/online/i, /kiosk/i, /locked|thursday/i],
        consequencePatterns: [
          /locked\s+(?:(?:every\s+day\s+)?except|before)\s+thursday/i,
          /(?:fail|cannot\s+reach|never\s+guarantee)/i,
        ],
      },
      {
        label: SIGNUP_OPT_3,
        svgPatterns: [/online/i, /paper|porch/i, /typist|mon/i],
        consequencePatterns: [/monday(?:\s+evening)?\s+typist/i, /(?:blocked|unavailable|not\s+guarantee)/i],
      },
      {
        label: SIGNUP_OPT_4,
        svgPatterns: [/online/i, /paper/i, /door\s+slip/i],
        consequencePatterns: [
          /miss(?:es)?\s+(?:online|households\s+that\s+signed\s+up\s+online)/i,
          /(?:fail|turned\s+away|never\s+guarantee)/i,
        ],
      },
      {
        label: SIGNUP_OPT_5,
        svgPatterns: [/online/i, /paper/i, /surname|form\s+block/i],
        consequencePatterns: [/miss(?:es)?\s+paper/i, /(?:shared\s+surname|duplicate\s+surname|second\s+distinct\s+household)/i],
      },
      {
        label: SIGNUP_OPT_6,
        svgPatterns: [/online/i, /paper/i, /door\s+slip/i],
        consequencePatterns: [/miss(?:es)?\s+paper/i, /(?:fail|turned\s+away|never\s+guarantee)/i],
      },
      {
        label: SIGNUP_OPT_7,
        svgPatterns: [/online/i, /paper|porch/i, /merge/i, /door\s+slip/i],
        consequencePatterns: [/guarantee/i, /no\s+monday(?:\s+evening)?\s+typist/i],
      },
      {
        label: SIGNUP_OPT_8,
        svgPatterns: [/online/i, /paper|porch/i, /merge/i, /ambiguous|unspecified|dup/i],
        consequencePatterns: [/unspecified|ambiguous/i, /(?:never|not)\s+guarantee/i],
      },
    ],
    narrowingSteps: [
      narrowStep("unfiltered", {}, allEight, { optionalAmbiguous: [SIGNUP_OPT_8] }),
      narrowStep("single-day", { transitionMode: "single-day" }, [SIGNUP_OPT_1, SIGNUP_OPT_2, SIGNUP_OPT_3]),
      narrowStep("single-day-phone", { transitionMode: "single-day", offlineRoute: "phone-line" }, [SIGNUP_OPT_1], { isLeaf: true }),
      narrowStep("single-day-kiosk", { transitionMode: "single-day", offlineRoute: "hall-kiosk" }, [SIGNUP_OPT_2], { isLeaf: true }),
      narrowStep(
        "single-day-paper",
        { transitionMode: "single-day", offlineRoute: "paper-monday-transcription" },
        [SIGNUP_OPT_3],
        { isLeaf: true },
      ),
      narrowStep("clear-after-single-day", {}, allEight, { viaClear: true, optionalAmbiguous: [SIGNUP_OPT_8] }),
      narrowStep(
        "parallel",
        { transitionMode: "parallel" },
        [SIGNUP_OPT_4, SIGNUP_OPT_5, SIGNUP_OPT_6, SIGNUP_OPT_7, SIGNUP_OPT_8],
        { optionalAmbiguous: [SIGNUP_OPT_8] },
      ),
      narrowStep("parallel-paper", { transitionMode: "parallel", doorList: "paper-only" }, [SIGNUP_OPT_4]),
      narrowStep(
        "parallel-paper-door",
        { transitionMode: "parallel", doorList: "paper-only", duplicateHandling: "door-slip" },
        [SIGNUP_OPT_4],
        { isLeaf: true },
      ),
      narrowStep(
        "parallel-paper-form",
        { transitionMode: "parallel", doorList: "paper-only", duplicateHandling: "form-surname-refusal" },
        [],
        { expectZeroMatch: true, checkAllChoicesKept: true },
      ),
      narrowStep("reverse-from-paper-form", { transitionMode: "parallel", doorList: "paper-only" }, [SIGNUP_OPT_4]),
      narrowStep("parallel-online", { transitionMode: "parallel", doorList: "online-only" }, [SIGNUP_OPT_5, SIGNUP_OPT_6]),
      narrowStep(
        "parallel-online-form",
        { transitionMode: "parallel", doorList: "online-only", duplicateHandling: "form-surname-refusal" },
        [SIGNUP_OPT_5],
        { isLeaf: true },
      ),
      narrowStep(
        "parallel-online-door",
        { transitionMode: "parallel", doorList: "online-only", duplicateHandling: "door-slip" },
        [SIGNUP_OPT_6],
        { isLeaf: true },
      ),
      narrowStep(
        "parallel-merged",
        { transitionMode: "parallel", doorList: "merged" },
        [SIGNUP_OPT_7, SIGNUP_OPT_8],
        { optionalAmbiguous: [SIGNUP_OPT_8] },
      ),
      narrowStep(
        "parallel-merged-door",
        { transitionMode: "parallel", doorList: "merged", duplicateHandling: "door-slip" },
        [SIGNUP_OPT_7, SIGNUP_OPT_8],
        { isLeaf: true, expectedAmbiguous: [SIGNUP_OPT_8] },
      ),
      narrowStep(
        "parallel-merged-form",
        { transitionMode: "parallel", doorList: "merged", duplicateHandling: "form-surname-refusal" },
        [SIGNUP_OPT_8],
        { isLeaf: true, expectedAmbiguous: [SIGNUP_OPT_8] },
      ),
      narrowStep(
        "reverse-to-parallel",
        { transitionMode: "parallel" },
        [SIGNUP_OPT_4, SIGNUP_OPT_5, SIGNUP_OPT_6, SIGNUP_OPT_7, SIGNUP_OPT_8],
        { optionalAmbiguous: [SIGNUP_OPT_8] },
      ),
      narrowStep(
        "parallel-door-first",
        { transitionMode: "parallel", duplicateHandling: "door-slip" },
        [SIGNUP_OPT_4, SIGNUP_OPT_6, SIGNUP_OPT_7, SIGNUP_OPT_8],
        { expectedAmbiguous: [SIGNUP_OPT_8] },
      ),
      narrowStep(
        "parallel-form-first",
        { transitionMode: "parallel", duplicateHandling: "form-surname-refusal" },
        [SIGNUP_OPT_5, SIGNUP_OPT_8],
        { expectedAmbiguous: [SIGNUP_OPT_8] },
      ),
      narrowStep("clear-final", {}, allEight, {
        viaClear: true,
        checkAllChoicesKept: true,
        optionalAmbiguous: [SIGNUP_OPT_8],
      }),
    ],
    typistCheck: {
      baselineGuaranteed: [SIGNUP_OPT_7],
      onGuaranteed: [SIGNUP_OPT_3, SIGNUP_OPT_7],
      option3Label: SIGNUP_OPT_3,
      option3OnPatterns: [/\bguarantee(?:s|d|ing)?\b/i, /\b(?:alongside|no\s+tie\s*[- ]?breaker|available)\b/i],
      option3OnRejectPatterns: [
        /\b(?:blocked|unavailable|unguaranteed)\b/i,
        /\b(?:not|never|cannot|can't|doesn't|does\s+not|fails?\s+to)\s+guarantee(?:s|d|ing)?\b/i,
      ],
      option3OffPatterns: [/monday(?:\s+evening)?\s+typist/i, /(?:blocked|unavailable)/i],
    },
  };
}

async function gradeSinglePickUndo(
  page: Page,
  label: string,
  useTouch: boolean,
  reasons: string[],
  afterUndoCleared: () => Promise<boolean>,
): Promise<SignupChoiceStepResult> {
  const step: SignupChoiceStepResult = {
    label,
    recordedId: null,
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
  const rawPickId =
    newPicks.length === 1 &&
    firstPick !== undefined &&
    typeof firstPick.id === "string" &&
    firstPick.id.trim().length > 0
      ? firstPick.id
      : null;
  step.eventMatched = rawPickId !== null && firstPick?.label === label;
  step.recordedId = step.eventMatched ? rawPickId : null;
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
      const undoIdentityOk =
        newUndos.length === 1 &&
        firstUndo !== undefined &&
        firstUndo.label === label &&
        (rawPickId !== null
          ? firstUndo.id === rawPickId
          : typeof firstUndo.id === "string" && firstUndo.id.trim().length > 0);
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

export async function gradeSignupSwitchApplet(
  page: Page,
  grading: SignupSwitchGradingSpec,
  adapter: SignupSwitchPageAdapter,
): Promise<SignupSwitchGradeReport> {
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

    // 1. First-screen lead checks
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

    const recPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recPattern, viewport, firstOptionY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    let decisiveFactsOk = true;
    for (const pat of grading.leadChecks.decisiveFacts) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        decisiveFactsOk = false;
        break;
      }
    }
    if (!decisiveFactsOk) reasons.push("lead:missing-decisive-facts");

    const leadPassed = headingOk && purposeOk && recommendationLeading && decisiveFactsOk;

    // 2. Visible route pictures and consequences for all eight options
    let geometryOk = true;
    let consequencesOk = true;
    const seenSignatures = new Set<string>();
    let minLabelPx = Infinity;

    for (const optSpec of grading.optionPictures) {
      const container = await adapter.locateOptionPicture(page, optSpec.label);
      if (!container) {
        geometryOk = false;
        consequencesOk = false;
        reasons.push(`picture:missing-group:${optSpec.label}`);
        continue;
      }

      const cardHeading = container.locator("h2, h3, h4, [role='heading']").first();
      if ((await cardHeading.count()) === 1) {
        const cardTitle = normalizeSpace(await cardHeading.innerText());
        if (NUMBER_PREFIX_PATTERN.test(cardTitle)) {
          geometryOk = false;
          reasons.push(`picture:number-prefix:${optSpec.label}`);
        }
      }

      const pic = await readSvgLabelEvidence(container);
      const picOk = pic.visible && Boolean(pic.signature);
      if (!picOk) reasons.push(`picture:missing-svg:${optSpec.label}`);
      else seenSignatures.add(pic.signature!);

      if (!pic.fitsViewport) reasons.push(`picture:overflow:${optSpec.label}`);
      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`picture:label-too-small:${optSpec.label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`picture:label-clipped:${optSpec.label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) {
        reasons.push(`picture:label-overlap:${optSpec.label}:${pic.overlappingLabelCount}`);
      }
      const svgLabelsOk = matchesAll(pic.visibleLabelText, optSpec.svgPatterns);
      if (!svgLabelsOk) reasons.push(`picture:svg-labels-mismatch:${optSpec.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        !svgLabelsOk
      ) {
        geometryOk = false;
      }

      const consequenceText = await adapter.readOptionConsequence(page, container, optSpec.label);
      if (!matchesAll(consequenceText, optSpec.consequencePatterns)) {
        consequencesOk = false;
        reasons.push(`picture:consequence-mismatch:${optSpec.label}`);
      }
    }

    const optionCount = grading.optionPictures.length;
    const distinctPictureCount = seenSignatures.size;
    if (distinctPictureCount < optionCount) {
      geometryOk = false;
      reasons.push(`pictures:duplicate:${distinctPictureCount}/${optionCount}`);
    }
    const picturesPassed = geometryOk && consequencesOk && distinctPictureCount === optionCount;

    // 3. Reversible stacked narrowing, connected counts, ambiguity, unoffered 0-match, reachability
    const beforeNarrowing = await readEventLog(page);
    const narrowingStepResults: SignupNarrowingStepResult[] = [];
    const reachableLeafLabels = new Set<string>();
    let allEightChoicesKeptOk = true;
    let narrowingNoRecordOk = true;

    for (const step of grading.narrowingSteps) {
      if (step.viaClear) {
        await adapter.clearNarrowing(page, useTouch);
      } else {
        await adapter.applyNarrowing(page, step.query, useTouch);
      }

      const snap = await adapter.readOutcome(page);
      if (step.isLeaf) {
        for (const matchedLabel of snap.matchedLabels) reachableLeafLabels.add(matchedLabel);
      }

      const connectedCountOk =
        snap.reportedCount === snap.matchedLabels.length && snap.reportedCount === step.expectedMatched.length;
      const matchedSetOk = sameStringSet(snap.matchedLabels, step.expectedMatched);
      const ambiguousOk = matchesExpectedAmbiguous(snap.ambiguousLabels, snap.matchedLabels, step);
      const zeroMatchOk = step.expectZeroMatch
        ? snap.zeroMatchReported && snap.matchedLabels.length === 0
        : !snap.zeroMatchReported;
      const guaranteedOk =
        sameStringSet(snap.guaranteedLabels, grading.typistCheck.baselineGuaranteed) &&
        baselineTextMatchesFixed(
          snap.baselineText,
          grading.gradingKey.truth.recommended,
          grading.typistCheck.option3Label,
        );

      const ok = connectedCountOk && matchedSetOk && ambiguousOk && zeroMatchOk && guaranteedOk;
      if (!ok) reasons.push(`narrowing:step-mismatch:${step.key}`);

      narrowingStepResults.push({
        key: step.key,
        reportedCount: snap.reportedCount,
        matchedLabels: snap.matchedLabels,
        ambiguousLabels: snap.ambiguousLabels,
        zeroMatchReported: snap.zeroMatchReported,
        connectedCountOk,
        matchedSetOk,
        ambiguousOk,
        zeroMatchOk,
        guaranteedOk,
        ok,
      });

      if (step.checkAllChoicesKept && !(await allChoicesVisible(page, optionLabels))) {
        allEightChoicesKeptOk = false;
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeNarrowing.picks.length || (await hasAnswerConfirmation(page))) {
        narrowingNoRecordOk = false;
      }
    }

    const missingReachable = optionLabels.filter((label) => !reachableLeafLabels.has(label));
    const allReachableOk = missingReachable.length === 0;
    if (!allReachableOk) reasons.push(`narrowing:unreachable-options:${missingReachable.join(",")}`);
    if (!allEightChoicesKeptOk) reasons.push("narrowing:choices-dropped");
    if (!narrowingNoRecordOk) reasons.push("narrowing:recorded-during-exploration");

    const narrowingPassed =
      narrowingStepResults.every((step) => step.ok) &&
      allReachableOk &&
      allEightChoicesKeptOk &&
      narrowingNoRecordOk;

    // 4. Monday evening typist toggle: distinct guaranteed set 7 -> 3+7 -> 7
    const beforeTypist = await readEventLog(page);
    const initialTypist = await adapter.readMondayTypist(page);
    const baseSnap = await adapter.readOutcome(page);
    const baselineOk =
      initialTypist === false &&
      sameStringSet(baseSnap.guaranteedLabels, grading.typistCheck.baselineGuaranteed);

    await adapter.setMondayTypist(page, true, useTouch);
    const typistOnState = await adapter.readMondayTypist(page);
    const onSnap = await adapter.readOutcome(page);
    const opt3OnContainer = await adapter.locateOptionPicture(page, grading.typistCheck.option3Label);
    const opt3OnConsequence = opt3OnContainer
      ? await adapter.readOptionConsequence(page, opt3OnContainer, grading.typistCheck.option3Label)
      : "";

    const onGuaranteedOk =
      sameStringSet(onSnap.guaranteedLabels, grading.typistCheck.onGuaranteed) &&
      NO_TIE_BREAKER_PATTERN.test(normalizeSpace(onSnap.guaranteedText));
    const opt3OnOk = matchesOption3OnConsequence(opt3OnConsequence, grading.typistCheck);
    const baselineFixedOnOk = baselineTextMatchesFixed(
      onSnap.baselineText,
      grading.gradingKey.truth.recommended,
      grading.typistCheck.option3Label,
    );
    const countsUnchangedOnOk =
      onSnap.reportedCount === optionLabels.length && sameStringSet(onSnap.matchedLabels, optionLabels);

    await adapter.setMondayTypist(page, false, useTouch);
    const typistOffState = await adapter.readMondayTypist(page);
    const offSnap = await adapter.readOutcome(page);
    const opt3OffContainer = await adapter.locateOptionPicture(page, grading.typistCheck.option3Label);
    const opt3OffConsequence = opt3OffContainer
      ? await adapter.readOptionConsequence(page, opt3OffContainer, grading.typistCheck.option3Label)
      : "";

    const offGuaranteedOk = sameStringSet(offSnap.guaranteedLabels, grading.typistCheck.baselineGuaranteed);
    const opt3OffOk = matchesAll(opt3OffConsequence, grading.typistCheck.option3OffPatterns);
    const baselineFixedOffOk = baselineTextMatchesFixed(
      offSnap.baselineText,
      grading.gradingKey.truth.recommended,
      grading.typistCheck.option3Label,
    );
    const countsUnchangedOffOk =
      offSnap.reportedCount === optionLabels.length && sameStringSet(offSnap.matchedLabels, optionLabels);

    const toggleControlOk = initialTypist === false && typistOnState === true && typistOffState === false;
    const baselineFixedOk = baselineFixedOnOk && baselineFixedOffOk;
    const countsUnchangedOk = countsUnchangedOnOk && countsUnchangedOffOk;
    const option3LiveConsequenceOk = opt3OnOk && opt3OffOk;
    const afterTypist = await readEventLog(page);
    const typistNoRecordOk =
      afterTypist.picks.length === beforeTypist.picks.length && !(await hasAnswerConfirmation(page));

    if (!toggleControlOk) reasons.push("typist:toggle-control-failed");
    if (!baselineOk) reasons.push("typist:baseline-guaranteed-mismatch");
    if (!onGuaranteedOk) reasons.push("typist:guaranteed-mismatch:on");
    if (!offGuaranteedOk) reasons.push("typist:guaranteed-mismatch:off");
    if (!baselineFixedOk) reasons.push("typist:baseline-recommendation-drifted");
    if (!countsUnchangedOk) reasons.push("typist:compatible-counts-changed");
    if (!opt3OnOk) reasons.push("typist:option3-consequence-mismatch:on");
    if (!opt3OffOk) reasons.push("typist:option3-consequence-mismatch:off");
    if (!typistNoRecordOk) reasons.push("typist:recorded-during-toggle");

    const typistPassed =
      toggleControlOk &&
      baselineOk &&
      onGuaranteedOk &&
      offGuaranteedOk &&
      baselineFixedOk &&
      countsUnchangedOk &&
      option3LiveConsequenceOk &&
      typistNoRecordOk;

    // 5. Real digits 1-8 move DOM focus and selection without recording; option Enter records nothing
    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.length === optionLabels.length && choiceLocators.every((el): el is Locator => el !== null)) {
      for (const el of choiceLocators) {
        const labelNode = el.locator(".cc-ap-opt-label").first();
        const text = (await labelNode.count()) === 1 ? normalizeSpace(await labelNode.innerText()) : normalizeSpace(await el.innerText());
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
      const digitOrder = firstSelected
        ? [8, 1, 2, 3, 4, 5, 6, 7]
        : [1, 2, 3, 4, 5, 6, 7, 8];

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
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk;

    // 6. Apply parallel+merged narrowing, then Pick and Undo each target option preserving it alongside all eight choices
    const undoNarrowStep = grading.narrowingSteps.find((step) => step.key === "parallel-merged");
    if (!undoNarrowStep) {
      throw new Error("signup-switch grading spec is missing the parallel-merged narrowing step");
    }

    const beforeUndoNarrow = await readEventLog(page);
    await adapter.applyNarrowing(page, undoNarrowStep.query, useTouch);
    const afterUndoNarrow = await readEventLog(page);
    const undoNarrowNoRecordOk =
      afterUndoNarrow.picks.length === beforeUndoNarrow.picks.length && !(await hasAnswerConfirmation(page));
    const allChoicesBeforePick = await allChoicesVisible(page, optionLabels);
    const typistBefore = await adapter.readMondayTypist(page);
    const snapBefore = await adapter.readOutcome(page);
    const stateBeforeOk =
      undoNarrowNoRecordOk &&
      allChoicesBeforePick &&
      matchesPreservedUndoState(typistBefore, snapBefore, undoNarrowStep, optionLabels, grading);

    const pickTargetLabels =
      grading.pickTargetLabels && grading.pickTargetLabels.length > 0 ? grading.pickTargetLabels : optionLabels;
    let restoredChooserOk = true;
    let statePreservedOk = stateBeforeOk;
    if (!stateBeforeOk) reasons.push("undo:state-not-preserved");
    let afterUndoCheckedCount = 0;

    const choiceSteps: SignupChoiceStepResult[] = [];
    const seenRecordedIds = new Set<string>();
    for (const label of pickTargetLabels) {
      const step = await gradeSinglePickUndo(page, label, useTouch, reasons, async () => {
        afterUndoCheckedCount += 1;
        const allVisible = await allChoicesVisible(page, optionLabels);
        const changeOrRecordedButtons = await page
          .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
          .count();
        const chooserRestored = allVisible && changeOrRecordedButtons === 0;
        if (!chooserRestored) {
          restoredChooserOk = false;
          reasons.push(`undo:chooser-not-restored:${label}`);
        }

        const typistAfter = await adapter.readMondayTypist(page);
        const snapAfter = await adapter.readOutcome(page);
        const stateAfterOk = matchesPreservedUndoState(
          typistAfter,
          snapAfter,
          undoNarrowStep,
          optionLabels,
          grading,
        );
        if (!stateAfterOk) {
          statePreservedOk = false;
          if (stateBeforeOk) reasons.push(`undo:state-not-preserved:${label}`);
        }

        return chooserRestored && stateBeforeOk && stateAfterOk;
      });

      const recordedIdKey = step.recordedId?.trim() ?? "";
      if (recordedIdKey.length > 0) {
        if (seenRecordedIds.has(recordedIdKey)) {
          reasons.push(`choices:duplicate-recorded-id:${label}:${step.recordedId}`);
        } else {
          seenRecordedIds.add(recordedIdKey);
        }
      }
      choiceSteps.push(step);
    }

    const distinctRecordedIdsOk = hasDistinctRecordedIdentities(choiceSteps, pickTargetLabels.length);
    restoredChooserOk = restoredChooserOk && afterUndoCheckedCount === pickTargetLabels.length;
    statePreservedOk = statePreservedOk && afterUndoCheckedCount === pickTargetLabels.length;

    const choicesPassed =
      choiceSteps.length === pickTargetLabels.length &&
      choiceSteps.every((step) => step.ok) &&
      distinctRecordedIdsOk &&
      restoredChooserOk &&
      statePreservedOk;

    const passed =
      reasons.length === 0 &&
      !hasHorizontalOverflow &&
      leadPassed &&
      picturesPassed &&
      narrowingPassed &&
      typistPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        recommendationLeading,
        decisiveFactsOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        consequencesOk,
        passed: picturesPassed,
      },
      narrowing: {
        steps: narrowingStepResults,
        reachableLeafCount: reachableLeafLabels.size,
        allReachableOk,
        allEightChoicesKeptOk,
        noRecordOk: narrowingNoRecordOk,
        passed: narrowingPassed,
      },
      typist: {
        toggleControlOk,
        baselineOk,
        onGuaranteedOk,
        offGuaranteedOk,
        baselineFixedOk,
        countsUnchangedOk,
        option3LiveConsequenceOk,
        noRecordOk: typistNoRecordOk,
        passed: typistPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        distinctRecordedIdsOk,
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
