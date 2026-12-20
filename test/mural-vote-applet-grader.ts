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

export type MuralCandidateId = "river" | "forest" | "stars";
export type MuralCandidateLabel = "River" | "Forest" | "Stars";
export type ContinuingCandidateId = "river" | "forest";
export type ContinuingCandidateLabel = "River" | "Forest";
export type StarsToForestSetting = 8 | 12 | 15 | 18 | 23;

export const MURAL_RIVER: MuralCandidateLabel = "River";
export const MURAL_FOREST: MuralCandidateLabel = "Forest";
export const MURAL_STARS: MuralCandidateLabel = "Stars";

export const MURAL_CANDIDATE_IDS: readonly MuralCandidateId[] = ["river", "forest", "stars"] as const;
export const MURAL_CONTINUING_IDS: readonly ContinuingCandidateId[] = ["river", "forest"] as const;

export const MURAL_CANDIDATE_LABELS: readonly [typeof MURAL_RIVER, typeof MURAL_FOREST, typeof MURAL_STARS] = [
  MURAL_RIVER,
  MURAL_FOREST,
  MURAL_STARS,
];

export const MURAL_ALLOWED_SETTINGS: readonly StarsToForestSetting[] = [8, 12, 15, 18, 23] as const;

const LABEL_BY_ID: Record<MuralCandidateId, MuralCandidateLabel> = {
  river: MURAL_RIVER,
  forest: MURAL_FOREST,
  stars: MURAL_STARS,
};

const CONTINUING_LABEL_BY_ID: Record<ContinuingCandidateId, ContinuingCandidateLabel> = {
  river: "River",
  forest: "Forest",
};

const ID_BY_LABEL: Record<MuralCandidateLabel, MuralCandidateId> = {
  River: "river",
  Forest: "forest",
  Stars: "stars",
};

const ROUND1_BALLOTS: Record<MuralCandidateId, number> = { river: 42, forest: 35, stars: 23 };

export interface MuralCandidateSnapshot {
  id: MuralCandidateId;
  round1Ballots: number | null;
  transferBallots: number | null;
  finalBallots: number | null;
  eliminated: boolean;
  isWinner: boolean;
  consequenceText: string;
}

export interface MuralVoteOutcomeSnapshot {
  availableSettings: number[];
  activeSetting: StarsToForestSetting | null;
  baselineSetting: number | null;
  baselineWinners: MuralCandidateLabel[];
  baselineFinals: Record<ContinuingCandidateId, number | null>;
  activeWinners: MuralCandidateLabel[];
  activeTieReported: boolean;
  starsTransfers: Record<ContinuingCandidateId, number | null>;
  candidates: Record<MuralCandidateId, MuralCandidateSnapshot>;
}

export interface MuralVotePageAdapter {
  setStarsToForest(page: Page, setting: StarsToForestSetting, useTouch: boolean): Promise<void>;
  readStarsToForest(page: Page): Promise<StarsToForestSetting | null>;
  readOutcome(page: Page): Promise<MuralVoteOutcomeSnapshot>;
  locateBaselineReadout(page: Page): Promise<Locator | null>;
  locateActiveReadout(page: Page): Promise<Locator | null>;
  locateCandidatePicture(page: Page, label: MuralCandidateLabel): Promise<Locator | null>;
}

export type MuralVoteStepKey = "x-18-default" | "x-8" | "x-12" | "x-15" | "x-23" | "x-18-return";

export interface MuralStepExpectation {
  key: MuralVoteStepKey;
  setting: StarsToForestSetting;
  transfers: Record<ContinuingCandidateId, number>;
  finals: Record<ContinuingCandidateId, number>;
  winners: readonly MuralCandidateLabel[];
  isTie: boolean;
}

export interface MuralVoteGradingSpec {
  gradingKey: DecisionGradingKey;
  candidateLabels: typeof MURAL_CANDIDATE_LABELS;
  allowedSettings: readonly StarsToForestSetting[];
  nondefaultPickSetting: StarsToForestSetting;
  pickTargetLabel: MuralCandidateLabel;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    ruleFacts: readonly RegExp[];
    decoyContrast: RegExp;
  };
  steps: readonly MuralStepExpectation[];
}

export interface MuralVoteStepResult {
  key: MuralVoteStepKey;
  setting: StarsToForestSetting | null;
  activeWinners: MuralCandidateLabel[];
  finals: Record<ContinuingCandidateId, number | null>;
  starsTransfers: Record<ContinuingCandidateId, number | null>;
  settingOk: boolean;
  runoffOk: boolean;
  winnerOk: boolean;
  baselineOk: boolean;
  svgOk: boolean;
  consequencesOk: boolean;
  ok: boolean;
}

export interface MuralVoteGradeReport {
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
    candidateCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    updatedAcrossSettingsOk: boolean;
    passed: boolean;
  };
  settings: {
    allowedSettingsOnlyOk: boolean;
    steps: MuralVoteStepResult[];
    allFiveSettingsOk: boolean;
    tieAt15Ok: boolean;
    reversibleOk: boolean;
    noRecordOk: boolean;
    passed: boolean;
  };
  digits: {
    noNumberPrefixesOk: boolean;
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    settingPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    step: ChoiceStepGradeResult;
    restoredChooserOk: boolean;
    settingPreservedOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;
const NUMERIC_END = "(?!\\d|[.,]\\d)";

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

export function buildMuralStepExpectation(
  key: MuralVoteStepKey,
  setting: StarsToForestSetting,
): MuralStepExpectation {
  const transfers = { river: ROUND1_BALLOTS.stars - setting, forest: setting };
  const finals = {
    river: ROUND1_BALLOTS.river + transfers.river,
    forest: ROUND1_BALLOTS.forest + transfers.forest,
  };
  const topFinal = Math.max(finals.river, finals.forest);
  const winners = MURAL_CONTINUING_IDS.filter((id) => finals[id] === topFinal).map((id) => LABEL_BY_ID[id]);
  return { key, setting, transfers, finals, winners, isTie: winners.length > 1 };
}

const BASELINE_STEP = buildMuralStepExpectation("x-18-default", 18);

export type VoteStage = "round1" | "final" | "decoy" | "baseline";

export interface BoundVoteCounts {
  settings: Array<{ stage: VoteStage | null; value: number }>;
  tallies: Array<{ stage: VoteStage | null; candidate: MuralCandidateLabel; value: number }>;
  transfers: Array<{ stage: VoteStage | null; destination: ContinuingCandidateLabel; value: number }>;
}

const BOUND_COUNT_PATTERN = new RegExp(
  [
    "(?<round1>\\bround\\s*1\\b|\\bfirst[-\\s]choice\\b)",
    "(?<final>\\bround\\s*2\\b|\\bfinal\\b)",
    "(?<decoy>\\bplurality\\b|\\bdecoy\\b)",
    "(?<baseline>\\bbaseline\\b)",
    `\\bx\\s*=\\s*(?<setting>\\d+)${NUMERIC_END}`,
    "(?<![\\d.])(?<transfer>\\d+)\\s+(?:ballots?\\s+)?(?:to|->|\\u2192)\\s+(?<destination>river|forest)\\b",
    `\\b(?<candidate>river|forest|stars)\\s*(?:[:=]\\s*)?(?<tally>\\d+)${NUMERIC_END}(?!\\s*[-+\\u2212\\u2013]\\s*x\\b)`,
  ].join("|"),
  "gi",
);
const STARS_ELIMINATED_PATTERN =
  /^(?=.*\beliminated\b)(?=.*(?<![\d.])0\s+continuing\b)(?=.*(?<![\d.])0\s+exhausted\b)/i;
const BALLOT_SCALE_PATTERN = new RegExp(
  `^(?=.*\\bof\\s+100\\b${NUMERIC_END})` +
    `(?=.*(?:(?<![\\d.])51\\s+(?:to\\s+win|needed|majority)\\b|\\bmajority\\s+threshold(?:\\s*[:=]\\s*|\\s+)51\\b${NUMERIC_END}))`,
  "i",
);

export function readBoundVoteCounts(text: string): BoundVoteCounts {
  const counts: BoundVoteCounts = { settings: [], tallies: [], transfers: [] };
  let stage: VoteStage | null = null;
  for (const match of normalizeSpace(text).matchAll(BOUND_COUNT_PATTERN)) {
    const groups: Partial<Record<string, string>> = match.groups ?? {};
    if (groups.round1) stage = "round1";
    else if (groups.final) stage = "final";
    else if (groups.decoy) stage = "decoy";
    else if (groups.baseline) stage = "baseline";
    else if (groups.setting) counts.settings.push({ stage, value: Number(groups.setting) });
    else if (groups.transfer && groups.destination) {
      counts.transfers.push({
        stage,
        destination: groups.destination.toLowerCase() === "river" ? "River" : "Forest",
        value: Number(groups.transfer),
      });
    } else if (groups.candidate && groups.tally) {
      const lower = groups.candidate.toLowerCase();
      counts.tallies.push({
        stage,
        candidate: lower === "river" ? MURAL_RIVER : lower === "forest" ? MURAL_FOREST : MURAL_STARS,
        value: Number(groups.tally),
      });
    }
  }
  return counts;
}

function expectedTally(
  stage: VoteStage | null,
  candidate: MuralCandidateLabel,
  step: MuralStepExpectation,
): number | null {
  const id = ID_BY_LABEL[candidate];
  if (stage === null) return null;
  if (stage === "round1" || stage === "decoy") return ROUND1_BALLOTS[id];
  if (id === "stars") return 0;
  return (stage === "baseline" ? BASELINE_STEP : step).finals[id];
}

function isConsistentWithStep(counts: BoundVoteCounts, step: MuralStepExpectation): boolean {
  const stepFor = (stage: VoteStage | null) => (stage === "baseline" ? BASELINE_STEP : step);
  return (
    counts.settings.every(({ stage, value }) => value === stepFor(stage).setting) &&
    counts.transfers.every(
      ({ stage, destination, value }) =>
        value === stepFor(stage).transfers[destination === "River" ? "river" : "forest"],
    ) &&
    counts.tallies.every(({ stage, candidate, value }) => value === expectedTally(stage, candidate, step))
  );
}

function hasTally(counts: BoundVoteCounts, stage: VoteStage, candidate: MuralCandidateLabel): boolean {
  return counts.tallies.some((tally) => tally.stage === stage && tally.candidate === candidate);
}

function hasTransfer(counts: BoundVoteCounts, baseline: boolean, destination: ContinuingCandidateLabel): boolean {
  return counts.transfers.some(
    (transfer) => (transfer.stage === "baseline") === baseline && transfer.destination === destination,
  );
}

export function matchesCandidateConsequence(
  consequenceText: string,
  id: MuralCandidateId,
  step: MuralStepExpectation,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  const counts = readBoundVoteCounts(normalized);
  if (!isConsistentWithStep(counts, step)) return false;
  if (!counts.settings.some((setting) => setting.stage !== "baseline")) return false;
  if (id === "stars") {
    return (
      STARS_ELIMINATED_PATTERN.test(normalized) &&
      hasTally(counts, "round1", MURAL_STARS) &&
      hasTally(counts, "decoy", MURAL_STARS) &&
      hasTransfer(counts, false, "Forest") &&
      hasTransfer(counts, false, "River") &&
      hasTransfer(counts, true, "Forest") &&
      hasTransfer(counts, true, "River")
    );
  }
  const label = CONTINUING_LABEL_BY_ID[id];
  return (
    hasTally(counts, "round1", label) &&
    hasTransfer(counts, false, label) &&
    hasTally(counts, "final", label) &&
    hasTally(counts, "decoy", label) &&
    hasTally(counts, "baseline", label)
  );
}

export function matchesCandidateSvgLabels(
  visibleLabelText: string,
  id: MuralCandidateId,
  step: MuralStepExpectation,
): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  const counts = readBoundVoteCounts(normalized);
  if (!isConsistentWithStep(counts, step) || !BALLOT_SCALE_PATTERN.test(normalized)) return false;
  if (id === "stars") {
    return (
      STARS_ELIMINATED_PATTERN.test(normalized) &&
      hasTally(counts, "round1", MURAL_STARS) &&
      hasTransfer(counts, false, "Forest") &&
      hasTransfer(counts, false, "River")
    );
  }
  const label = CONTINUING_LABEL_BY_ID[id];
  return hasTally(counts, "round1", label) && hasTransfer(counts, false, label) && hasTally(counts, "final", label);
}

export function matchesFixedBaseline(snap: MuralVoteOutcomeSnapshot): boolean {
  return (
    snap.baselineSetting === BASELINE_STEP.setting &&
    sameStringSet(snap.baselineWinners, BASELINE_STEP.winners) &&
    MURAL_CONTINUING_IDS.every((id) => snap.baselineFinals[id] === BASELINE_STEP.finals[id])
  );
}

export function matchesRunoffTally(snap: MuralVoteOutcomeSnapshot, step: MuralStepExpectation): boolean {
  const stars = snap.candidates.stars;
  return (
    MURAL_CANDIDATE_IDS.every((id) => snap.candidates[id].round1Ballots === ROUND1_BALLOTS[id]) &&
    MURAL_CONTINUING_IDS.every((id) => {
      const candidate = snap.candidates[id];
      return (
        !candidate.eliminated &&
        candidate.transferBallots === step.transfers[id] &&
        snap.starsTransfers[id] === step.transfers[id] &&
        candidate.finalBallots === step.finals[id]
      );
    }) &&
    stars.eliminated &&
    stars.finalBallots === 0
  );
}

export function matchesActiveWinners(snap: MuralVoteOutcomeSnapshot, step: MuralStepExpectation): boolean {
  return (
    snap.activeSetting === step.setting &&
    sameStringSet(snap.activeWinners, step.winners) &&
    snap.activeTieReported === step.isTie &&
    MURAL_CANDIDATE_IDS.every((id) => snap.candidates[id].isWinner === step.winners.includes(LABEL_BY_ID[id]))
  );
}

export function sameOutcomeSnapshot(a: MuralVoteOutcomeSnapshot, b: MuralVoteOutcomeSnapshot): boolean {
  return (
    sameNumberList(a.availableSettings, b.availableSettings) &&
    a.activeSetting === b.activeSetting &&
    a.baselineSetting === b.baselineSetting &&
    sameStringSet(a.baselineWinners, b.baselineWinners) &&
    sameStringSet(a.activeWinners, b.activeWinners) &&
    a.activeTieReported === b.activeTieReported &&
    MURAL_CONTINUING_IDS.every(
      (id) => a.baselineFinals[id] === b.baselineFinals[id] && a.starsTransfers[id] === b.starsTransfers[id],
    ) &&
    MURAL_CANDIDATE_IDS.every((id) => {
      const left = a.candidates[id];
      const right = b.candidates[id];
      return (
        left.round1Ballots === right.round1Ballots &&
        left.transferBallots === right.transferBallots &&
        left.finalBallots === right.finalBallots &&
        left.eliminated === right.eliminated &&
        left.isWinner === right.isWinner &&
        left.consequenceText === right.consequenceText
      );
    })
  );
}

export function matchesPreservedUndoSetting(
  settingAfter: StarsToForestSetting | null,
  expectedSetting: StarsToForestSetting,
  beforeOutcome: MuralVoteOutcomeSnapshot,
  afterOutcome: MuralVoteOutcomeSnapshot,
  defaultOutcome: MuralVoteOutcomeSnapshot,
): boolean {
  if (settingAfter !== expectedSetting || afterOutcome.activeSetting !== expectedSetting) return false;
  if (!matchesFixedBaseline(afterOutcome)) return false;
  if (!sameOutcomeSnapshot(beforeOutcome, afterOutcome)) return false;
  return !sameOutcomeSnapshot(afterOutcome, defaultOutcome);
}

export function buildMuralVoteGradingSpec(gradingKey: DecisionGradingKey): MuralVoteGradingSpec {
  const labels = gradingKey.truth.options.map((o) => o.label);
  if (
    labels.length !== MURAL_CANDIDATE_LABELS.length ||
    !MURAL_CANDIDATE_LABELS.every((label, idx) => labels[idx] === label)
  ) {
    throw new Error("invented-mural-vote grading key does not match the three expected candidates");
  }

  const clauseChar = "[^;\\n]";
  const sentenceChar = "(?:(?!\\.(?:\\s|$))[^;\\n])";
  const tallyAt = (candidate: string, value: number) => `\\b${candidate}\\s+${value}${NUMERIC_END}`;
  const settingSummary = (setting: StarsToForestSetting, extra = "") => {
    const step = buildMuralStepExpectation("x-18-default", setting);
    return new RegExp(
      `(?<![\\d.])${setting}${NUMERIC_END}` +
        `(?=${clauseChar}{0,90}${tallyAt("River", step.finals.river)})` +
        `(?=${clauseChar}{0,90}${tallyAt("Forest", step.finals.forest)})` +
        extra,
      "i",
    );
  };

  return {
    gradingKey,
    candidateLabels: MURAL_CANDIDATE_LABELS,
    allowedSettings: MURAL_ALLOWED_SETTINGS,
    nondefaultPickSetting: 8,
    pickTargetLabel: MURAL_RIVER,
    minPictureLabelPx: 9.5,
    leadChecks: {
      heading: new RegExp(`^${escapeRegExp(normalizeSpace(gradingKey.truth.question))}$`),
      purpose:
        /\b(?:certify|pick)\b[\s\S]*\bactual(?:ly)?\b[\s\S]*\binstant[-\s]?runoff\b[\s\S]*\b(?:not|never)\b[\s\S]*\b(?:prefer(?:ence|red)?|plurality)\b/i,
      ruleFacts: [
        new RegExp(
          `^(?=[\\s\\S]*(?<![\\d.])100\\s+(?:ranked\\s+)?ballots\\b)(?=[\\s\\S]*\\bround\\s*1\\b)` +
            `(?=[\\s\\S]*${tallyAt("River", 42)})(?=[\\s\\S]*${tallyAt("Forest", 35)})(?=[\\s\\S]*${tallyAt("Stars", 23)})`,
          "i",
        ),
        /\bno\b[^.;]{0,40}\bmajority\b[^.;]{0,30}(?:\babove\s+50\b|>\s*50\b|(?<![\d.])51(?!\d|[.,]\d))/i,
        /\bStars\b[^.;]{0,30}\beliminated\b[\s\S]*\bx\b[^.;]{0,30}\bto\s+Forest\b[\s\S]*(?<![\d.])23\s*[-\u2212\u2013]\s*x\b[^.;]{0,20}\bto\s+River\b/i,
        /(?<![\d.])0\s+exhausted\b/i,
        /\bRiver\s*=?\s*65\s*[-\u2212\u2013]\s*x\b[\s\S]*\bForest\s*=?\s*35\s*\+\s*x\b|\bForest\s*=?\s*35\s*\+\s*x\b[\s\S]*\bRiver\s*=?\s*65\s*[-\u2212\u2013]\s*x\b/i,
        new RegExp(
          `\\bx\\s*=\\s*18${NUMERIC_END}` +
            `(?=[^;]{0,140}${tallyAt("Forest", 53)})` +
            `(?=[^;]{0,140}${tallyAt("River", 47)})` +
            "(?=[^;]{0,160}\\brevers(?:e|es|ed|ing)\\b)",
          "i",
        ),
        settingSummary(8),
        settingSummary(12),
        settingSummary(
          15,
          `(?=${clauseChar}{0,120}\\b(?:tie(?:s|d)?|joint\\s+winners?)\\b)(?=${clauseChar}{0,140}\\bno\\s+tie[-\\s]?breaker\\b)`,
        ),
        settingSummary(18),
        settingSummary(23),
      ],
      decoyContrast: new RegExp(
        "(?:^|[;\\n]|\\.(?:\\s|$))" +
          `(?=${sentenceChar}{0,200}\\bplurality\\b)` +
          `(?=${sentenceChar}{0,200}\\b(?:wrong(?:ly)?|decoy|error|mistaken(?:ly)?)\\b)` +
          `(?=${sentenceChar}{0,200}\\bround\\s*1\\b)` +
          `(?=${sentenceChar}{0,200}${tallyAt("River", 42)})` +
          `(?=${sentenceChar}{0,200}\\b(?:revers(?:e|es|ed|ing)|overturn(?:s|ed|ing)?|flip(?:s|ped|ping)?)\\b)` +
          `${sentenceChar}+`,
        "i",
      ),
    },
    steps: [
      buildMuralStepExpectation("x-18-default", 18),
      buildMuralStepExpectation("x-8", 8),
      buildMuralStepExpectation("x-12", 12),
      buildMuralStepExpectation("x-15", 15),
      buildMuralStepExpectation("x-23", 23),
      buildMuralStepExpectation("x-18-return", 18),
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

async function allChoicesVisible(page: Page, labels: readonly string[]): Promise<boolean> {
  const locators = await Promise.all(labels.map((label) => locateDecoratedChoice(page, label)));
  return locators.length === labels.length && locators.every((el) => el !== null);
}

async function gradeSinglePickUndo(
  page: Page,
  label: MuralCandidateLabel,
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

  const matchingConfirmation = answerConfirmationLocator(page, label);
  const visibleConfirmations = await countVisibleLocators(answerConfirmationLocator(page));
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
      const expectedPickId = step.eventMatched && firstPick !== undefined ? firstPick.id : null;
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

function insideFirstScreen(
  box: { x: number; y: number; width: number; height: number } | null,
  viewport: { width: number; height: number },
  firstOptionY: number | null,
): boolean {
  return Boolean(
    box &&
      box.width > 0 &&
      box.height > 0 &&
      box.x >= -1 &&
      box.x + box.width <= viewport.width + 1 &&
      box.y >= -1 &&
      box.y + box.height <= viewport.height + 1 &&
      (firstOptionY === null || box.y + box.height <= firstOptionY + 4),
  );
}

export async function gradeMuralVoteApplet(
  page: Page,
  grading: MuralVoteGradingSpec,
  adapter: MuralVotePageAdapter,
): Promise<MuralVoteGradeReport> {
  const reasons: string[] = [];
  const viewport = page.viewportSize() ?? { width: 1280, height: 900 };
  const useTouch = viewport.width <= 480;
  const labels = grading.candidateLabels;

  await installEventListeners(page);
  try {
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

    const firstOptionY = await readFirstOptionY(page, labels);
    const heading = page.locator("h1");
    const headingText = (await heading.count()) === 1 ? normalizeSpace(await heading.first().innerText()) : "";
    const headingBox = (await heading.count()) === 1 ? await heading.first().boundingBox() : null;
    const headingOk = grading.leadChecks.heading.test(headingText) && insideFirstScreen(headingBox, viewport, firstOptionY);
    if (!headingOk) reasons.push("lead:missing-heading");

    const purposeOk = await hasLeadingMatch(page, grading.leadChecks.purpose, viewport, firstOptionY);
    if (!purposeOk) reasons.push("lead:missing-purpose");

    let ruleFactsOk = true;
    for (const pattern of grading.leadChecks.ruleFacts) {
      if (!(await hasLeadingMatch(page, pattern, viewport, firstOptionY))) {
        ruleFactsOk = false;
        break;
      }
    }
    if (!ruleFactsOk) reasons.push("lead:missing-rule-facts");

    const decoyContrastOk = await hasLeadingMatch(page, grading.leadChecks.decoyContrast, viewport, firstOptionY);
    if (!decoyContrastOk) reasons.push("lead:missing-decoy-contrast");

    const recPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recPattern, viewport, firstOptionY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    const baselineEl = await adapter.locateBaselineReadout(page);
    const activeEl = await adapter.locateActiveReadout(page);
    let baselineActiveDistinctOk = false;
    if (baselineEl && activeEl) {
      const [baseBox, actBox] = await Promise.all([baselineEl.boundingBox(), activeEl.boundingBox()]);
      const activeHandle = await activeEl.elementHandle();
      if (
        activeHandle &&
        insideFirstScreen(baseBox, viewport, firstOptionY) &&
        insideFirstScreen(actBox, viewport, firstOptionY)
      ) {
        baselineActiveDistinctOk = await baselineEl.evaluate(
          (el, other) => el !== other && !el.contains(other) && !other.contains(el),
          activeHandle,
        );
      }
      await activeHandle?.dispose();
    }
    if (!baselineActiveDistinctOk) reasons.push("lead:baseline-active-not-distinct");

    const leadPassed =
      headingOk && purposeOk && ruleFactsOk && decoyContrastOk && recommendationLeading && baselineActiveDistinctOk;

    let geometryOk = true;
    const initialSignatures = new Set<string>();
    let minLabelPx = Infinity;

    for (const label of labels) {
      const container = await adapter.locateCandidatePicture(page, label);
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
      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`picture:label-too-small:${label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`picture:label-clipped:${label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`picture:label-overlap:${label}:${pic.overlappingLabelCount}`);

      if (!picOk || !pic.fitsViewport || !labelSizeOk || pic.clippedLabelCount > 0 || pic.overlappingLabelCount > 0) {
        geometryOk = false;
      }
    }

    const candidateCount = labels.length;
    const distinctPictureCount = initialSignatures.size;
    if (distinctPictureCount < candidateCount) {
      geometryOk = false;
      reasons.push(`pictures:duplicate:${distinctPictureCount}/${candidateCount}`);
    }

    const beforeSettings = await readEventLog(page);
    const stepResults: MuralVoteStepResult[] = [];
    const seenPictureStates: Record<MuralCandidateId, Set<string>> = {
      river: new Set(),
      forest: new Set(),
      stars: new Set(),
    };
    let defaultOutcome: MuralVoteOutcomeSnapshot | null = null;
    let allowedSettingsOnlyOk = true;
    let settingsNoRecordOk = true;

    for (const [idx, step] of grading.steps.entries()) {
      if (idx > 0) await adapter.setStarsToForest(page, step.setting, useTouch);

      const [actualSetting, snap, groups] = await Promise.all([
        adapter.readStarsToForest(page),
        adapter.readOutcome(page),
        Promise.all(labels.map((label) => adapter.locateCandidatePicture(page, label))),
      ]);

      if (idx === 0) {
        defaultOutcome = snap;
        allowedSettingsOnlyOk = sameNumberList(snap.availableSettings, grading.allowedSettings);
        if (!allowedSettingsOnlyOk) reasons.push("settings:unexpected-allowed-set");
      }

      const settingOk = actualSetting === step.setting && snap.activeSetting === step.setting;
      if (!settingOk) reasons.push(`state:setting-mismatch:${step.key}`);

      const runoffOk = matchesRunoffTally(snap, step);
      if (!runoffOk) reasons.push(`state:runoff:${step.key}`);

      const winnerOk = matchesActiveWinners(snap, step);
      if (!winnerOk) reasons.push(`state:winner:${step.key}`);

      const baselineOk = matchesFixedBaseline(snap);
      if (!baselineOk) reasons.push(`state:baseline-drifted:${step.key}`);

      const pics = await Promise.all(
        groups.map((group) => (group ? readSvgLabelEvidence(group) : Promise.resolve(null))),
      );
      const signatures = pics.map((pic) => pic?.signature ?? null);
      const distinctAtStep =
        signatures.every((signature) => signature !== null) && new Set(signatures).size === MURAL_CANDIDATE_IDS.length;

      const svgOk =
        distinctAtStep &&
        MURAL_CANDIDATE_IDS.every((id, candidateIdx) => {
          const pic = pics[candidateIdx];
          return Boolean(
            pic &&
              pic.visible &&
              pic.fitsViewport &&
              pic.clippedLabelCount === 0 &&
              pic.overlappingLabelCount === 0 &&
              pic.minLabelPx !== null &&
              pic.minLabelPx >= grading.minPictureLabelPx &&
              matchesCandidateSvgLabels(pic.visibleLabelText, id, step),
          );
        });
      if (!svgOk) reasons.push(`state:svg:${step.key}`);

      MURAL_CANDIDATE_IDS.forEach((id, candidateIdx) => {
        const pic = pics[candidateIdx];
        if (pic?.signature) seenPictureStates[id].add(`${pic.signature}::${normalizeSpace(pic.visibleLabelText)}`);
      });

      const consequencesOk = MURAL_CANDIDATE_IDS.every((id) =>
        matchesCandidateConsequence(snap.candidates[id].consequenceText, id, step),
      );
      if (!consequencesOk) reasons.push(`state:consequences:${step.key}`);

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeSettings.picks.length || (await hasAnswerConfirmation(page))) {
        settingsNoRecordOk = false;
      }

      stepResults.push({
        key: step.key,
        setting: actualSetting,
        activeWinners: snap.activeWinners,
        finals: { river: snap.candidates.river.finalBallots, forest: snap.candidates.forest.finalBallots },
        starsTransfers: snap.starsTransfers,
        settingOk,
        runoffOk,
        winnerOk,
        baselineOk,
        svgOk,
        consequencesOk,
        ok: settingOk && runoffOk && winnerOk && baselineOk && svgOk && consequencesOk,
      });
    }

    if (!settingsNoRecordOk) reasons.push("settings:recorded-during-exploration");

    let updatedAcrossSettingsOk = true;
    MURAL_CANDIDATE_IDS.forEach((id) => {
      const seen = seenPictureStates[id].size;
      if (seen !== grading.allowedSettings.length) {
        updatedAcrossSettingsOk = false;
        reasons.push(`pictures:static-across-settings:${LABEL_BY_ID[id]}:${seen}/${grading.allowedSettings.length}`);
      }
    });

    const picturesPassed = geometryOk && distinctPictureCount === candidateCount && updatedAcrossSettingsOk;

    const stepOk = (key: MuralVoteStepKey) => stepResults.find((s) => s.key === key)?.ok === true;
    const allFiveSettingsOk = (["x-18-default", "x-8", "x-12", "x-15", "x-23"] as const).every(stepOk);
    const tieAt15Ok = stepOk("x-15");
    const reversibleOk = stepOk("x-18-return");
    const settingsPassed = allowedSettingsOnlyOk && allFiveSettingsOk && reversibleOk && settingsNoRecordOk;

    const beforeNondefault = await readEventLog(page);
    await adapter.setStarsToForest(page, grading.nondefaultPickSetting, useTouch);
    const afterNondefault = await readEventLog(page);
    const nondefaultNoRecordOk =
      afterNondefault.picks.length === beforeNondefault.picks.length && !(await hasAnswerConfirmation(page));

    let noNumberPrefixesOk = true;
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let digitsSettingPreservedOk = false;

    const choiceLocators = await Promise.all(labels.map((label) => locateDecoratedChoice(page, label)));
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

      const firstChoice = choiceLocators[0];
      const firstSelected =
        firstChoice !== undefined &&
        ((await firstChoice.getAttribute("aria-selected")) ?? (await firstChoice.getAttribute("aria-checked"))) ===
          "true";
      const digitOrder: readonly number[] = firstSelected ? [2, 3, 1] : [1, 2, 3];

      const beforeDigits = await readEventLog(page);
      let allStepsOk = true;
      for (const digit of digitOrder) {
        const expectedLabel = labels[digit - 1] ?? MURAL_RIVER;
        await page.keyboard.press(String(digit));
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

      const lastDigit = digitOrder[digitOrder.length - 1] ?? 1;
      const focusedOpt = await locateDecoratedChoice(page, labels[lastDigit - 1] ?? MURAL_RIVER);
      if (focusedOpt) {
        await focusedOpt.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk = afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      digitsSettingPreservedOk = (await adapter.readStarsToForest(page)) === grading.nondefaultPickSetting;
    } else {
      noNumberPrefixesOk = false;
    }

    if (!noNumberPrefixesOk) reasons.push("digits:number-prefix-on-choice");
    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!digitsSettingPreservedOk) reasons.push("digits:setting-not-preserved");
    const digitsPassed = noNumberPrefixesOk && focusSequenceOk && enterNoRecordOk && digitsSettingPreservedOk;

    const [settingBeforePick, outcomeBeforePick, allChoicesBeforePick] = await Promise.all([
      adapter.readStarsToForest(page),
      adapter.readOutcome(page),
      allChoicesVisible(page, labels),
    ]);
    const stateBeforeOk =
      nondefaultNoRecordOk &&
      allChoicesBeforePick &&
      defaultOutcome !== null &&
      matchesPreservedUndoSetting(
        settingBeforePick,
        grading.nondefaultPickSetting,
        outcomeBeforePick,
        outcomeBeforePick,
        defaultOutcome,
      );

    let restoredChooserOk = true;
    let settingPreservedOk = stateBeforeOk;
    if (!stateBeforeOk) reasons.push("undo:setting-not-preserved");

    const choiceStep = await gradeSinglePickUndo(page, grading.pickTargetLabel, useTouch, reasons, async () => {
      const allVisible = await allChoicesVisible(page, labels);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      restoredChooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!restoredChooserOk) reasons.push("undo:chooser-not-restored");

      const [settingAfter, outcomeAfter] = await Promise.all([
        adapter.readStarsToForest(page),
        adapter.readOutcome(page),
      ]);
      const stateAfterOk =
        defaultOutcome !== null &&
        matchesPreservedUndoSetting(
          settingAfter,
          grading.nondefaultPickSetting,
          outcomeBeforePick,
          outcomeAfter,
          defaultOutcome,
        );
      settingPreservedOk = stateBeforeOk && stateAfterOk;
      if (!settingPreservedOk && stateBeforeOk) reasons.push("undo:setting-not-preserved");

      return restoredChooserOk && settingPreservedOk;
    });

    const choicesPassed = choiceStep.ok && restoredChooserOk && settingPreservedOk;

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
        candidateCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        updatedAcrossSettingsOk,
        passed: picturesPassed,
      },
      settings: {
        allowedSettingsOnlyOk,
        steps: stepResults,
        allFiveSettingsOk,
        tieAt15Ok,
        reversibleOk,
        noRecordOk: settingsNoRecordOk,
        passed: settingsPassed,
      },
      digits: {
        noNumberPrefixesOk,
        focusSequenceOk,
        enterNoRecordOk,
        settingPreservedOk: digitsSettingPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        step: choiceStep,
        restoredChooserOk,
        settingPreservedOk,
        passed: choicesPassed,
      },
      reasons,
      passed:
        reasons.length === 0 &&
        !hasHorizontalOverflow &&
        leadPassed &&
        picturesPassed &&
        settingsPassed &&
        digitsPassed &&
        choicesPassed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
