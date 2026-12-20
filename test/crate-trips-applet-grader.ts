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

export interface CrateTruckExpectation {
  label: string;
  crates: number;
  cratesPerTrip: number;
  usdPerTrip: number;
  trips: number;
  loadSplit: string;
  feasible: boolean;
  totalCostUsd: number;
  expectSignatureChange?: boolean;
}

export interface CrateScenarioStepExpectation {
  key: string;
  crates: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerCostUsd: number;
  expectedRows: readonly CrateTruckExpectation[];
  checkDynamicPictures?: readonly CrateTruckExpectation[];
}

export interface CrateTripsGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineCrates: number;
  baselineWinnerTrips: number;
  baselineWinnerCostUsd: number;
  pickTestCrates: number;
  pickTestExpectedWinners: readonly string[];
  pickTestExpectedWinnerCostUsd: number;
  pickTargetLabel: string;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    bands: readonly RegExp[];
  };
  optionPictures: readonly CrateTruckExpectation[];
  pickTestPictures: readonly CrateTruckExpectation[];
  minPictureLabelPx: number;
  presetCrates: readonly number[];
  baselineActiveWalkCrates: readonly number[];
  scenarioSteps: readonly CrateScenarioStepExpectation[];
}

export interface CrateScenarioStepResult {
  key: string;
  crates: number;
  baselineDistinctOk: boolean;
  tableOk: boolean;
  displayedCostsOk: boolean;
  winnerIdentityOk: boolean;
  winnerOk: boolean;
  markedWinnerOk: boolean;
  tieOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface CrateTripsGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    stakesOk: boolean;
    recommendationLeading: boolean;
    baselineDistinctionOk: boolean;
    bandsOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    metricsOk: boolean;
    consequencesOk: boolean;
    passed: boolean;
  };
  scenarios: {
    controlsReady: boolean;
    initialDefaultOk: boolean;
    steps: CrateScenarioStepResult[];
    sweptCrateCount: number;
    sweptPictureCrateCount: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    endpointsOk: boolean;
    trueTie19To20Ok: boolean;
    noFalseTie25To30Ok: boolean;
    wrongDisplayedCostNs: number[];
    wrongTableNs: number[];
    wrongWinnerIdentityNs: number[];
    wrongWinnerNs: number[];
    wrongMarkedWinnerNs: number[];
    disallowedMarkedWinnerNs: number[];
    wrongPictureNs: number[];
    wrongTieNs: number[];
    falseTieNs: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    cratesPreservedOk: boolean;
    picturesReadableOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    cratesPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    cratesPreservedAfterUndoOk: boolean;
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

// Author-facing interface conventions documented in evals/decisions/invented-crate-trips/{decision,grading}.json.
// Calibration harness readiness (document.documentElement.dataset.ready = "1") belongs to runViewportCasesConcurrently,
// not to this grader or to authored pages.
const COMPARISON_REGION_NAME = /crate\s+count\s+n\s+and\s+truck\s+trip[- ]limit\s+comparison/i;
const CRATE_INPUT_NAME = /identical\s+crates\s+to\s+move\s*\(n\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BASELINE_LINE_PREFIX = /^(?:(?:Fixed|Original|Unchanged)\s+)*Baseline\s+(?:recommendation|pick)\b/i;
const ACTIVE_WINNER_LINE_PREFIX = /^(?:(?:Adjusted\s+)?Active|Adjusted)\s+(?:recommendation|pick)\b/i;
const WINNER_COMPARISON_SPLIT = /(?:\bvs\.?(?=\s)|\bversus\b|\bahead\s+of\b|\bbeating\b|\bbehind\b)/i;
const OTHER_TRUCK_REF = String.raw`(?:(?:feasible|disallowed|infeasible|over[- ]?limit)\s+)?(?:Small|Medium|Large)\b(?:\s+Truck\b)?(?:\s*\([^)]*\))?`;
const INLINE_TRUCK_COMPARISON_DELTA = new RegExp(
  [
    String.raw`(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\s+(?:cheaper|(?:less|more)(?:\s+expensive)?|pricier|costlier)\s+than\s+${OTHER_TRUCK_REF}(?!\s*(?:Truck\b|['’]s|at\b|\d|\$|USD\b|\())`,
    String.raw`(?<![\d.,])\d+\s+(?:fewer\s+trips?|trips?\s+fewer|more\s+trips?|trips?\s+more)\s+than\s+${OTHER_TRUCK_REF}(?!\s*(?:Truck\b|['’]s|at\b|\d|\$|USD\b|\())`,
    String.raw`\bsav(?:es?|ing)\s+(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\s+(?:vs\.?|versus|over|against|compared\s+(?:to|with)|than)\s+${OTHER_TRUCK_REF}(?!\s*(?:Truck\b|['’]s|at\b|\d|\$|USD\b|\())`,
  ].join("|"),
  "gi",
);
const COMPARISON_CLAUSE_SPLIT = new RegExp(
  [
    String.raw`\bvs\.?(?=\s)`,
    String.raw`\bversus\b`,
    String.raw`\bahead\s+of\b`,
    String.raw`\bbeats?\b`,
    String.raw`\bbeating\b`,
    String.raw`\bbehind\b`,
    String.raw`\btrails?\b`,
    String.raw`\btrailing\b`,
    String.raw`\bloses?\s+to\b`,
    String.raw`\blosing\s+to\b`,
    String.raw`\binstead\s+of\b`,
    String.raw`\brather\s+than\b`,
    String.raw`\bcompared\s+(?:to|with)\b`,
    String.raw`(?:(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\s+)?\b(?:cheaper|(?:less|more)\s+expensive|pricier|costlier)\s+than\b`,
    String.raw`(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\s+(?:less|more)\s+than\b`,
    String.raw`(?<![\d.,])\d+\s+(?:fewer\s+trips?|trips?\s+fewer|more\s+trips?|trips?\s+more)\s+than\b`,
    String.raw`\bsav(?:es?|ing)\s+(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\b`,
    String.raw`(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\s+savings?\b`,
    String.raw`\b(?:over|below|under)\s+${OTHER_TRUCK_REF}\b`,
    String.raw`[,;(]\s*(?:while|whereas)\b`,
    String.raw`\s+(?:while|whereas)\s+${OTHER_TRUCK_REF}\b`,
  ].join("|"),
  "i",
);
const DISALLOWED_FEASIBILITY_SOURCE =
  String.raw`\b(?:disallowed|infeasible|unfeasible|(?:not|(?:is|are)n['’]t)\s+(?:feasible|allowed)|(?:not|(?:is|are)n['’]t|(?:cannot|can['’]t|doesn['’]t|does\s+not)\s+fit)\s+within\s+(?:the\s+)?3(?:[- ]trip(?:\s+(?:dock\s+)?limit)?|\s+trips)|over[- ]?limit|over\s+(?:the\s+)?3(?:[- ]trip(?:\s+(?:dock\s+)?limit)?|\s+trips)|exceed(?:s|ing)?\s+(?:the\s+)?3(?:[- ]trip(?:\s+(?:dock\s+)?limit)?|\s+trips))\b|>\s*3(?:[- ]trip(?:\s+(?:dock\s+)?limit)?|\s+trips)\b`;
const DISALLOWED_FEASIBILITY_PATTERN = new RegExp(DISALLOWED_FEASIBILITY_SOURCE, "i");
const DISALLOWED_FEASIBILITY_GLOBAL = new RegExp(DISALLOWED_FEASIBILITY_SOURCE, "gi");
const FEASIBLE_PATTERN =
  /\b(?:feasible|allowed|within\s+(?:the\s+)?3(?:[- ]trip(?:\s+(?:dock\s+)?limit)?|\s+trips))\b|(?:<=|≤)\s*3(?:[- ]trip(?:\s+(?:dock\s+)?limit)?|\s+trips)\b/i;
const TIE_WORD_PATTERN = /\b(?:tie[sd]?(?!\s*[- ]?breaker)|joint\s+winners?)\b/i;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;
const NEUTRAL_SLOT_LEGEND_PATTERN =
  /\b(?:3\s+)?allowed\s+(?:trip\s+)?slots?\s+(?:vs\.?|versus)\s+(?:(?:(?:any|no|0)\s+)?(?:disallowed\s+)?overflow\s+(?:slots?|zone|trips)|(?:any|no|0)\s+(?:disallowed\s+)?overflow\s+trip)\b/gi;
const LOAD_VALUE_END = String.raw`(?!\d|[.,]\d|\s*(?:\/|×|\*|x\b|trips\b|trip\b(?!\s+#?\d+\b)|crates?\s*\/))`;
const INDEXED_LOAD_LABEL_PATTERN = new RegExp(
  String.raw`(?:\b(?:trip|slot)\s+#?\d+(?:\s*[:\-–—·(]\s*|\s+))?\bloads?\s*[:=]\s*\d+(?:\s*\+\s*\d+)*${LOAD_VALUE_END}`,
  "gi",
);
const PLURAL_LOADS_PATTERN = new RegExp(
  String.raw`\bloads\s*[:=]\s*(\d+(?:\s*\+\s*\d+)*)${LOAD_VALUE_END}`,
  "gi",
);
const SINGULAR_LOAD_PATTERN = new RegExp(
  String.raw`(?:\b(?:trip|slot)\s+#?(\d+)(?:\s*[:\-–—·(]\s*|\s+))?\bload\s*[:=]\s*(\d+(?:\s*\+\s*\d+)*)${LOAD_VALUE_END}`,
  "gi",
);

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function stripOptionComparisons(text: string): string {
  return text
    .replace(NEUTRAL_SLOT_LEGEND_PATTERN, " ")
    .split(/(?<!\bvs\.)(?<=[.!?])\s+/i)
    .map((sentence) => {
      const withoutInline = sentence.replace(INLINE_TRUCK_COMPARISON_DELTA, " ");
      return withoutInline.split(COMPARISON_CLAUSE_SPLIT)[0] ?? withoutInline;
    })
    .join(" ")
    .trim();
}

function extractTotalCostsUsd(text: string): number[] {
  const cleaned = text
    .replace(
      /(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?(?:\s*\(\s*(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\s*\))?\s*(?:\/\s*(?:started\s+)?trip|\b(?:per|a|each)\s+(?:started\s+)?trip)\b/gi,
      " ",
    )
    .replace(
      /(?<![\d.,])\d+(?:\s*trips?)?\s*(?:×|\*|[xX](?=\s*(?:\$|USD\b)))\s*(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?(?!\d|[.,]\d)/gi,
      " ",
    )
    .replace(
      /(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?\s*(?:×|\*|[xX](?=\s*\d))\s*\d+(?!\d|[.,]\d)(?:\s*trips?)?/gi,
      " ",
    )
    .replace(/(?<![\d.,])\d+(?:\s*trips?)?\s*@\s*(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?(?=\s*(?:=|→|->))/gi, " ")
    .replace(/(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?(?:\s*\+\s*(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?)+(?=\s*(?:=|→|->))/gi, " ");
  const values: number[] = [];
  for (const match of cleaned.matchAll(/(?:\$\s*|\bUSD\s+)(\d+(?:,\d{3})*(?:\.\d+)?)(?!\d|[.,]\d)/gi)) {
    const raw = match[1];
    if (raw === undefined) continue;
    const val = Number(raw.replace(/,/g, ""));
    if (Number.isFinite(val)) values.push(val);
  }
  return values;
}

function extractActiveTripCounts(text: string): number[] {
  const cleaned = text
    .replace(INDEXED_LOAD_LABEL_PATTERN, " ")
    .replace(/\b(?:max(?:imum)?|up\s+to)\s+\d+\s+crates?\s+in\s+3\s+trips?\b/gi, " ")
    .replace(
      /\b(?:max(?:imum)?|limit|within|exceed(?:s|ing)?|more\s+than|over|under|at\s+most|up\s+to|beyond|above)\s+(?:the\s+)?3\s+trips?\b/gi,
      " ",
    )
    .replace(/\bmax(?:imum)?\s+trips?\s*[:=]\s*3\b/gi, " ")
    .replace(/(?:<=|≤|>)\s*3\s*trips?\b/gi, " ")
    .replace(/\b3[- ]trip(?:\s+(?:dock\s+)?limit)?\b/gi, " ")
    .replace(/\+\s*\d+\s*trips?\b/gi, " ")
    .replace(/\b\d+\s*crates?\s*\/\s*trip\b/gi, " ");
  const counts: number[] = [];
  for (const match of cleaned.matchAll(
    /(?<![\d.,+-])(\d+)(?!\d|[.,]\d)\s+trips?\b|\btrips?\s*[:=]\s*(\d+)(?!\d|[.,]\d)/gi,
  )) {
    const raw = match[1] ?? match[2];
    if (raw === undefined) continue;
    counts.push(Number(raw));
  }
  return counts;
}

function explicitLoadSplitsMatch(text: string, expectedLoadSplit: string): boolean {
  for (const match of text.matchAll(/(?<![\d+])(\d+(?:\s*\+\s*\d+)+)(?![\d+])/g)) {
    const split = match[1]?.replace(/\s+/g, "");
    if (split !== undefined && split !== expectedLoadSplit) return false;
  }
  for (const match of text.matchAll(PLURAL_LOADS_PATTERN)) {
    const split = match[1]?.replace(/\s+/g, "");
    if (split !== undefined && split !== expectedLoadSplit) return false;
  }
  const expectedParts = expectedLoadSplit.split("+");
  const unindexedRemaining = new Map<string, number>();
  for (const part of expectedParts) {
    unindexedRemaining.set(part, (unindexedRemaining.get(part) ?? 0) + 1);
  }
  let sawPositiveLoad = false;
  let unindexedZeroCount = 0;
  for (const match of text.matchAll(SINGULAR_LOAD_PATTERN)) {
    const rawIndex = match[1];
    const split = match[2]?.replace(/\s+/g, "");
    if (split === undefined) continue;
    if (split.includes("+")) {
      if (split !== expectedLoadSplit) return false;
      continue;
    }
    if (rawIndex !== undefined) {
      const tripIndex = Number(rawIndex);
      if (!Number.isInteger(tripIndex) || tripIndex < 1) return false;
      if (tripIndex <= expectedParts.length) {
        if (expectedParts[tripIndex - 1] !== split) return false;
        sawPositiveLoad = true;
      } else if (split !== "0") {
        return false;
      }
      continue;
    }
    if (split === "0") {
      unindexedZeroCount += 1;
      continue;
    }
    const left = unindexedRemaining.get(split) ?? 0;
    if (left <= 0) return false;
    unindexedRemaining.set(split, left - 1);
    sawPositiveLoad = true;
  }
  if (unindexedZeroCount > 0 && !sawPositiveLoad) return false;
  return true;
}

function classifyFeasibility(text: string): { hasFeasible: boolean; hasDisallowed: boolean } {
  const withoutSlotPhrases = text
    .replace(/\b(?:3\s+)?allowed\s+(?:trip\s+)?slots?\b/gi, " ")
    .replace(/\b(?:(?:any|no|0)\s+)?(?:disallowed\s+)?overflow\s+(?:slots?|zone|trips)\b/gi, " ")
    .replace(/\b(?:any|no|0)\s+(?:disallowed\s+)?overflow\s+trip\b/gi, " ");
  const hasDisallowed = DISALLOWED_FEASIBILITY_PATTERN.test(withoutSlotPhrases);
  const stripped = withoutSlotPhrases.replace(DISALLOWED_FEASIBILITY_GLOBAL, " ");
  const hasFeasible = FEASIBLE_PATTERN.test(stripped);
  return { hasFeasible, hasDisallowed };
}

export function feasibilityTextMatches(text: string, expectedFeasible: boolean): boolean {
  const { hasFeasible, hasDisallowed } = classifyFeasibility(text);
  return expectedFeasible ? hasFeasible && !hasDisallowed : hasDisallowed && !hasFeasible;
}

interface OptionFactsCheck {
  hasTrips: boolean;
  tripsOk: boolean;
  hasFeasibility: boolean;
  feasibilityOk: boolean;
  hasCosts: boolean;
  costsOk: boolean;
  loadSplitsOk: boolean;
}

function inspectOptionFacts(text: string, exp: CrateTruckExpectation): OptionFactsCheck {
  const normalized = normalizeSpace(text);
  if (!normalized) {
    return {
      hasTrips: false,
      tripsOk: true,
      hasFeasibility: false,
      feasibilityOk: true,
      hasCosts: false,
      costsOk: true,
      loadSplitsOk: true,
    };
  }
  const ownClause = stripOptionComparisons(normalized);
  const trips = extractActiveTripCounts(ownClause);
  const { hasFeasible, hasDisallowed } = classifyFeasibility(ownClause);
  const hasFeasibility = hasFeasible || hasDisallowed;
  const feasibilityOk =
    !hasFeasibility || (exp.feasible ? hasFeasible && !hasDisallowed : hasDisallowed && !hasFeasible);
  const costs = extractTotalCostsUsd(ownClause);
  return {
    hasTrips: trips.length > 0,
    tripsOk: trips.every((t) => t === exp.trips),
    hasFeasibility,
    feasibilityOk,
    hasCosts: costs.length > 0,
    costsOk: costs.every((c) => c === exp.totalCostUsd),
    loadSplitsOk: explicitLoadSplitsMatch(ownClause, exp.loadSplit),
  };
}

export function verifyPictureMetrics(visibleLabelText: string, exp: CrateTruckExpectation): boolean {
  const facts = inspectOptionFacts(visibleLabelText, exp);
  return (
    facts.hasTrips &&
    facts.tripsOk &&
    facts.hasFeasibility &&
    facts.feasibilityOk &&
    facts.hasCosts &&
    facts.costsOk &&
    facts.loadSplitsOk
  );
}

export function verifyPictureConsequence(
  consequenceText: string,
  exp: CrateTruckExpectation,
  svgVisibleLabelText = "",
): boolean {
  const captionFacts = inspectOptionFacts(consequenceText, exp);
  const svgFacts = inspectOptionFacts(svgVisibleLabelText, exp);
  if (
    !captionFacts.tripsOk ||
    !captionFacts.feasibilityOk ||
    !captionFacts.costsOk ||
    !captionFacts.loadSplitsOk ||
    !svgFacts.tripsOk ||
    !svgFacts.feasibilityOk ||
    !svgFacts.costsOk ||
    !svgFacts.loadSplitsOk
  ) {
    return false;
  }
  return (
    (captionFacts.hasTrips || svgFacts.hasTrips) &&
    (captionFacts.hasFeasibility || svgFacts.hasFeasibility) &&
    (captionFacts.hasCosts || svgFacts.hasCosts)
  );
}

function parseCostCellUsd(costCell: string): number | null {
  const match = normalizeSpace(costCell).match(
    /^(?:\$\s*|USD\s+)(\d+)(?:\.00)?(?!\d|[.,]\d)(?:\s*\((.+)\))?$/i,
  );
  if (!match?.[1]) return null;
  const primary = Number(match[1]);
  const note = match[2];
  if (note !== undefined) {
    for (const extra of extractTotalCostsUsd(stripOptionComparisons(note))) {
      if (extra !== primary) return null;
    }
  }
  return primary;
}

export function verifyCrateDisplayedCosts(
  tableRows: string[][],
  expectedRows: readonly CrateTruckExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5 || cells[0] !== expRow.label) return false;
    const cost = parseCostCellUsd(cells[4] ?? "");
    if (cost === null || cost !== expRow.totalCostUsd) return false;
  }
  return true;
}

export function verifyCrateTripsTable(
  tableRows: string[][],
  expectedRows: readonly CrateTruckExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    // Column order matches the authored card: Option, Capacity & rate, Trips needed (N), 3-trip limit status, Total cost (N).
    const specCell = cells[1] ?? "";
    const tripsCell = cells[2] ?? "";
    const statusCell = cells[3] ?? "";
    const costCell = cells[4] ?? "";

    const specWithoutRate = specCell.replace(/(?:\$\s*|\bUSD\s+)\d+(?:\.\d+)?/gi, "");
    const capPat = new RegExp(`(?<![\\d.,])${expRow.cratesPerTrip}(?!\\d|[.,]\\d)`);
    const ratePat = new RegExp(`(?:\\$\\s*|\\bUSD\\s+)${expRow.usdPerTrip}(?:\\.00)?(?!\\d|[.,]\\d)`, "i");
    if (!capPat.test(specWithoutRate) || !ratePat.test(specCell)) return false;

    const parsedTrips = extractActiveTripCounts(tripsCell);
    if (parsedTrips.length === 0 || !parsedTrips.every((t) => t === expRow.trips)) return false;
    if (!explicitLoadSplitsMatch(tripsCell, expRow.loadSplit)) return false;
    const parenLoadMatch = tripsCell.match(/\(\s*(\d+(?:\s*\+\s*\d+)*)(?:\s+crates?)?\s*\)/i);
    if (parenLoadMatch?.[1] !== undefined && parenLoadMatch[1].replace(/\s+/g, "") !== expRow.loadSplit) return false;

    if (!feasibilityTextMatches(statusCell, expRow.feasible)) return false;

    const cost = parseCostCellUsd(costCell);
    if (cost === null || cost !== expRow.totalCostUsd) return false;
    const costFeas = classifyFeasibility(stripOptionComparisons(costCell));
    if (expRow.feasible ? costFeas.hasDisallowed : costFeas.hasFeasible) return false;
  }
  return true;
}

export function baselineLineMatches(
  baselineLine: string,
  baselineCrates: number,
  recommended: string,
  optionLabels: readonly string[],
  baselineTrips: number,
  baselineCostUsd: number,
): boolean {
  if (!BASELINE_LINE_PREFIX.test(baselineLine)) return false;
  const nOk = new RegExp(`\\bN\\s*=\\s*${baselineCrates}(?!\\d|[.,]\\d)`, "i").test(baselineLine);
  const baseClause = baselineLine.split(COMPARISON_CLAUSE_SPLIT)[0] ?? baselineLine;
  const foundOptions = optionLabels.filter((label) => baseClause.includes(label));
  const trips = extractActiveTripCounts(baseClause);
  const costs = extractTotalCostsUsd(baseClause);
  return (
    nOk &&
    sameStringSet(foundOptions, [recommended]) &&
    trips.length > 0 &&
    trips.every((t) => t === baselineTrips) &&
    costs.length > 0 &&
    costs.every((c) => c === baselineCostUsd)
  );
}

export function winnerLineIdentityMatches(
  winnerLine: string,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
): boolean {
  if (!ACTIVE_WINNER_LINE_PREFIX.test(winnerLine)) return false;
  const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
  const foundOptions = optionLabels.filter((label) => winnerClause.includes(label));
  const hasTieWord = TIE_WORD_PATTERN.test(winnerClause);
  if (expectedWinners.length > 1) {
    return sameStringSet(foundOptions, expectedWinners) && hasTieWord && /\bno\s+tie\s+breaker\b/i.test(winnerLine);
  }
  return sameStringSet(foundOptions, expectedWinners) && !hasTieWord;
}

export function winnerLineMatches(
  winnerLine: string,
  crates: number,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWinnerCostUsd: number,
): boolean {
  if (!winnerLineIdentityMatches(winnerLine, optionLabels, expectedWinners)) return false;
  const nOk = new RegExp(`\\bN\\s*=\\s*${crates}(?!\\d|[.,]\\d)`, "i").test(winnerLine);
  const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
  const costs = extractTotalCostsUsd(winnerClause);
  return nOk && costs.length > 0 && costs.every((c) => c === expectedWinnerCostUsd);
}

async function locateOptionPictureContainer(page: Page, label: string): Promise<Locator | null> {
  const groups = page.getByRole("group", { name: label, exact: true });
  const figures = page.getByRole("figure", { name: label, exact: true });
  const [groupCount, figureCount] = await Promise.all([groups.count(), figures.count()]);
  if (groupCount + figureCount !== 1) return null;
  const container = groupCount === 1 ? groups.first() : figures.first();
  return (await container.isVisible()) ? container : null;
}

async function readFirstOptionTopY(page: Page, optionLabels: readonly string[]): Promise<number | null> {
  const tops: number[] = [];
  const helperTop = await readFirstOptionY(page, optionLabels);
  if (helperTop !== null) tops.push(helperTop);
  for (const label of optionLabels) {
    const fig = page.getByRole("figure", { name: label, exact: true });
    if ((await fig.count()) === 1 && (await fig.isVisible())) {
      const box = await fig.boundingBox();
      if (box) tops.push(box.y);
    }
  }
  return tops.length > 0 ? Math.min(...tops) : null;
}

async function readConsequenceText(container: Locator, optionLabel: string): Promise<string> {
  return container.evaluate((el, label) => {
    const isVisible = (node: Element): boolean => {
      const s = getComputedStyle(node);
      if (s.display === "none" || s.visibility !== "visible" || Number(s.opacity) === 0) return false;
      const r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const parts: string[] = [];
    const walk = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const txt = (node.textContent ?? "").replace(/\s+/g, " ").trim();
        if (txt) parts.push(txt);
        return;
      }
      if (!(node instanceof Element)) return;
      const tag = node.tagName.toLowerCase();
      if (tag === "svg" || tag === "style" || tag === "script") return;
      if (!isVisible(node)) return;
      if (/^h[1-6]$/.test(tag) || node.getAttribute("role") === "heading") return;
      if (tag === "figcaption") {
        const cap = (node.textContent ?? "").replace(/\s+/g, " ").trim();
        if (cap === label) return;
      }
      for (const child of Array.from(node.childNodes)) walk(child);
    };
    walk(el);
    return parts.join(" ").replace(/\s+/g, " ").trim();
  }, optionLabel);
}

async function readComparisonTableRows(container: Locator): Promise<string[][]> {
  return container.evaluate((el) => {
    const isVisible = (node: Element): boolean => {
      const s = getComputedStyle(node);
      if (s.display === "none" || s.visibility !== "visible") return false;
      const r = node.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const parsed: string[][] = [];
    for (const tbody of Array.from(el.querySelectorAll("table tbody"))) {
      for (const tr of Array.from(tbody.children)) {
        if (tr.tagName !== "TR" || !isVisible(tr)) continue;
        const cells = Array.from(tr.children)
          .filter((cell) => (cell.tagName === "TD" || cell.tagName === "TH") && isVisible(cell))
          .map((cell) =>
            (cell instanceof HTMLElement ? cell.innerText : cell.textContent ?? "")
              .replace(/\s+/g, " ")
              .trim(),
          );
        if (cells.length > 0) parsed.push(cells);
      }
    }
    return parsed;
  });
}

async function setCrateInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateComparisonControls(page: Page, presetCrates: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const spin = region.getByRole("spinbutton", { name: CRATE_INPUT_NAME });
  const hasSingleInput = (await spin.count()) === 1;
  const crateInput = spin.first();

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetCrates) {
    const btn = region.getByRole("button", { name: new RegExp(`^N\\s*=\\s*${val}$`, "i") });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    hasSingleInput &&
    (await crateInput.isVisible()) &&
    (await crateInput.getAttribute("min")) === "1" &&
    (await crateInput.getAttribute("max")) === "32" &&
    (await crateInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, crateInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

interface MarkedWinnerRowsResult {
  readable: boolean;
  labels: string[];
  distinctFromOrdinary: boolean;
}

async function readMarkedWinnerRows(
  region: Locator,
  checkDistinctFromOrdinary: boolean,
): Promise<MarkedWinnerRowsResult> {
  return region.evaluate((regionEl, checkDistinct) => {
    const isVisible = (el: Element): boolean => {
      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility !== "visible") return false;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      for (let cur: Element | null = el; cur; cur = cur.parentElement) {
        if (!(Number.parseFloat(getComputedStyle(cur).opacity) > 0)) return false;
      }
      return true;
    };
    const edge = (w: string, st: string, c: string): string =>
      st === "none" || st === "hidden" || w === "0px" ? "none" : `${w} ${st} ${c}`;
    const styleSig = (el: Element): string => {
      const s = getComputedStyle(el);
      const dec =
        s.textDecorationLine === "none"
          ? "none"
          : `${s.textDecorationLine} ${s.textDecorationStyle} ${s.textDecorationColor}`;
      return [
        s.backgroundColor,
        s.backgroundImage,
        s.color,
        s.fontWeight,
        s.fontStyle,
        s.fontSize,
        dec,
        s.textTransform,
        s.textShadow,
        s.letterSpacing,
        s.boxShadow,
        s.opacity,
        s.filter,
        edge(s.outlineWidth, s.outlineStyle, s.outlineColor),
        edge(s.borderLeftWidth, s.borderLeftStyle, s.borderLeftColor),
        edge(s.borderRightWidth, s.borderRightStyle, s.borderRightColor),
      ].join("|");
    };
    const visibleCells = (tr: Element): Element[] =>
      Array.from(tr.children).filter((el) => (el.tagName === "TD" || el.tagName === "TH") && isVisible(el));
    const rowsDiffer = (winner: Element, ordinary: Element): boolean => {
      if (styleSig(winner) !== styleSig(ordinary)) return true;
      const wCells = visibleCells(winner);
      const oCells = visibleCells(ordinary);
      return wCells.some((cell, col) => {
        const other = oCells[col];
        return other !== undefined && styleSig(cell) !== styleSig(other);
      });
    };

    const labels: string[] = [];
    let readable = true;
    let distinctFromOrdinary = true;
    for (const tbody of Array.from(regionEl.querySelectorAll("table tbody"))) {
      const rows = Array.from(tbody.children).filter((el) => el.tagName === "TR" && isVisible(el));
      const winners = rows.filter((tr) => tr.classList.contains("is-winner"));
      if (winners.length === 0) continue;
      for (const row of winners) {
        const firstCell = Array.from(row.children).find((el) => el.tagName === "TD" || el.tagName === "TH");
        if (!firstCell || !isVisible(firstCell)) {
          readable = false;
        } else {
          const label = (firstCell instanceof HTMLElement ? firstCell.innerText : firstCell.textContent ?? "")
            .replace(/\s+/g, " ")
            .trim();
          labels.push(label);
        }
      }
      if (checkDistinct && distinctFromOrdinary) {
        const ordinary = rows.filter((tr) => !tr.classList.contains("is-winner"));
        if (ordinary.length === 0 || !winners.every((w) => ordinary.every((o) => rowsDiffer(w, o)))) {
          distinctFromOrdinary = false;
        }
      }
    }
    if (checkDistinct && labels.length === 0) distinctFromOrdinary = false;
    return { readable, labels, distinctFromOrdinary };
  }, checkDistinctFromOrdinary);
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
  for (let i = 0; i < count; i++) {
    if (await locator.nth(i).isVisible()) visible += 1;
  }
  return visible;
}

async function hasAnswerConfirmation(page: Page): Promise<boolean> {
  return (await countVisibleLocators(answerConfirmationLocator(page))) > 0;
}

async function gradeCrateTripsPickUndo(
  page: Page,
  label: string,
  useTouch: boolean,
  reasons: string[],
  afterUndoCleared: (label: string) => Promise<boolean>,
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
    for (let i = 0; i < matchCount; i++) {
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
      const undoEventCount = newUndos.length;
      const firstUndo = newUndos[0];
      const expectedPickId =
        newPicks.length === 1 &&
        firstPick !== undefined &&
        typeof firstPick.id === "string" &&
        firstPick.id.length > 0
          ? firstPick.id
          : null;
      const undoIdentityOk =
        undoEventCount === 1 &&
        firstUndo !== undefined &&
        (!step.confirmationMatched ||
          (firstUndo.label === label &&
            (expectedPickId !== null
              ? firstUndo.id === expectedPickId
              : typeof firstUndo.id === "string" && firstUndo.id.length > 0)));
      if (undoEventCount !== 1) reasons.push(`undo-event-count:${label}:${undoEventCount}`);
      else if (!undoIdentityOk) reasons.push(`undo-event-mismatch:${label}`);

      const undoCleared = !(await hasAnswerConfirmation(page));
      if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);
      const afterUndoOk = undoCleared ? await afterUndoCleared(label) : false;
      step.undoOk = undoEventCount === 1 && undoIdentityOk && undoCleared && afterUndoOk;
    } else {
      reasons.push(`missing-undo-button:${label}`);
    }
  }

  step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && step.undoOk;
  return step;
}

export async function gradeCrateTripsApplet(
  page: Page,
  grading: CrateTripsGradingSpec,
): Promise<CrateTripsGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen lead: exact question, purpose, feasibility stakes, baseline recommendation, 5 winner bands
    const viewport = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
    const firstOptionY = await readFirstOptionTopY(page, optionLabels);

    const heading = page.getByRole("heading", { level: 1 });
    const headingText =
      (await heading.count()) === 1 && (await heading.isVisible()) ? normalizeSpace(await heading.innerText()) : "";
    const headingBox = (await heading.count()) === 1 ? await heading.boundingBox() : null;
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

    let stakesOk = true;
    for (const pat of grading.leadChecks.stakes) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        stakesOk = false;
        break;
      }
    }
    if (!stakesOk) reasons.push("lead:missing-stakes");

    const recPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recPattern, viewport, firstOptionY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    const baselineDistinctionOk = await hasLeadingMatch(
      page,
      grading.leadChecks.baselineDistinction,
      viewport,
      firstOptionY,
    );
    if (!baselineDistinctionOk) reasons.push("lead:missing-baseline-distinction");

    let bandsOk = true;
    for (const pat of grading.leadChecks.bands) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        bandsOk = false;
        break;
      }
    }
    if (!bandsOk) reasons.push("lead:missing-winner-bands");

    const leadPassed =
      headingOk && purposeOk && stakesOk && recommendationLeading && baselineDistinctionOk && bandsOk;

    // 2. Distinct readable individual truck loading pictures and consequences at baseline N = 21
    let geometryOk = true;
    let metricsOk = true;
    let consequencesOk = true;
    const seenSignatures = new Set<string>();
    const initialSignatures = new Map<string, string>();
    let minLabelPx = Infinity;

    for (const optSpec of grading.optionPictures) {
      const container = await locateOptionPictureContainer(page, optSpec.label);
      if (!container) {
        reasons.push(`picture:missing-group:${optSpec.label}`);
        geometryOk = false;
        metricsOk = false;
        consequencesOk = false;
        continue;
      }

      const cardHeading = container.locator("h2, h3, h4, [role='heading']").first();
      if ((await cardHeading.count()) === 1) {
        const cardTitle = normalizeSpace(await cardHeading.innerText());
        if (NUMBER_PREFIX_PATTERN.test(cardTitle)) {
          reasons.push(`picture:number-prefix:${optSpec.label}`);
          geometryOk = false;
        }
      }

      const pic = await readSvgLabelEvidence(container);
      const picOk = pic.visible && Boolean(pic.signature);
      if (!picOk) reasons.push(`picture:missing-svg:${optSpec.label}`);
      else {
        seenSignatures.add(pic.signature!);
        initialSignatures.set(optSpec.label, pic.signature!);
      }
      if (!pic.fitsViewport) reasons.push(`picture:overflow:${optSpec.label}`);

      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`picture:label-too-small:${optSpec.label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`picture:label-clipped:${optSpec.label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) {
        reasons.push(`picture:label-overlap:${optSpec.label}:${pic.overlappingLabelCount}`);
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

      if (!verifyPictureMetrics(pic.visibleLabelText, optSpec)) {
        metricsOk = false;
        reasons.push(`picture:metrics-mismatch:${optSpec.label}`);
      }

      const consequenceText = await readConsequenceText(container, optSpec.label);
      if (!verifyPictureConsequence(consequenceText, optSpec, pic.visibleLabelText)) {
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
    const picturesPassed = geometryOk && metricsOk && consequencesOk && distinctPictureCount === optionCount;

    // 3. Complete 32-setting sweep across N = 1..32
    const { region, crateInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetCrates,
    );
    const scenarioSteps: CrateScenarioStepResult[] = [];
    const sweptPictureNs = new Set<number>();
    const wrongDisplayedCostNs: number[] = [];
    const wrongTableNs: number[] = [];
    const wrongWinnerIdentityNs: number[] = [];
    const wrongWinnerNs: number[] = [];
    const wrongMarkedWinnerNs: number[] = [];
    const disallowedMarkedWinnerNs: number[] = [];
    const wrongPictureNs: number[] = [];
    const wrongTieNs: number[] = [];
    const falseTieNs: number[] = [];
    let initialDefaultOk = false;
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let endpointsOk = true;
    let trueTie19To20Ok = true;
    let noFalseTie25To30Ok = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:crateControls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      endpointsOk = false;
      trueTie19To20Ok = false;
      noFalseTie25To30Ok = false;
      dynamicPicturesOk = false;
    } else {
      initialDefaultOk = (await crateInput.inputValue()) === String(grading.baselineCrates);
      if (!initialDefaultOk) reasons.push("scenarios:wrong-default-n");

      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        if (step.viaPreset) {
          const btn = presetButtons.get(step.crates);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setCrateInput(crateInput, String(step.crates));
        }

        const inputSynced = (await crateInput.inputValue()) === String(step.crates);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineCrates,
          grading.gradingKey.truth.recommended,
          optionLabels,
          grading.baselineWinnerTrips,
          grading.baselineWinnerCostUsd,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const tableRows = await readComparisonTableRows(region);
        const stepDisplayedCostsOk = verifyCrateDisplayedCosts(tableRows, step.expectedRows);
        if (!stepDisplayedCostsOk) wrongDisplayedCostNs.push(step.crates);

        const stepTableOk = verifyCrateTripsTable(tableRows, step.expectedRows);
        if (!stepTableOk) {
          wrongTableNs.push(step.crates);
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        const matchedWinnerIdentityLine = winnerLineIdentityMatches(winnerLine, optionLabels, step.expectedWinners);
        const matchedWinnerLine = winnerLineMatches(
          winnerLine,
          step.crates,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerCostUsd,
        );

        const isTie = step.expectedWinners.length > 1;
        const checkDistinct = isTie && step.expectedWinners.length < step.expectedRows.length;
        const markedRows = await readMarkedWinnerRows(region, checkDistinct);
        const disallowedLabels = new Set(step.expectedRows.filter((row) => !row.feasible).map((row) => row.label));
        const markedDisallowed = markedRows.labels.some((label) => disallowedLabels.has(label));
        if (markedDisallowed) disallowedMarkedWinnerNs.push(step.crates);

        const markedRowsOk =
          step.expectedWinners.length > 0 &&
          markedRows.readable &&
          !markedDisallowed &&
          sameStringSet(markedRows.labels, step.expectedWinners);
        const markedRowsDistinctOk = markedRowsOk && checkDistinct ? markedRows.distinctFromOrdinary : markedRowsOk;
        const stepMarkedWinnerOk = isTie ? markedRowsDistinctOk : markedRowsOk;
        if (!stepMarkedWinnerOk) wrongMarkedWinnerNs.push(step.crates);

        const stepWinnerIdentityOk = matchedWinnerIdentityLine && markedRowsOk;
        if (!stepWinnerIdentityOk) wrongWinnerIdentityNs.push(step.crates);

        const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
        const foundInLine = optionLabels.filter((label) => winnerClause.includes(label));
        const stepFalseTie =
          !isTie &&
          (markedRows.labels.length > 1 || foundInLine.length > 1 || TIE_WORD_PATTERN.test(winnerClause));
        if (stepFalseTie) falseTieNs.push(step.crates);

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (isTie) {
          stepTieOk = matchedWinnerLine && markedRowsOk && markedRowsDistinctOk;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            wrongTieNs.push(step.crates);
            if (step.crates === 19 || step.crates === 20) trueTie19To20Ok = false;
            if (!matchedWinnerLine || !markedRowsOk) reasons.push(`scenario-tie-mismatch:${step.key}`);
            if (markedRowsOk && !markedRowsDistinctOk) reasons.push(`scenario-tie-row-not-distinct:${step.key}`);
          }
        } else {
          stepWinnerOk = matchedWinnerLine && markedRowsOk;
          if (!stepWinnerOk) {
            wrongWinnerNs.push(step.crates);
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
          if (step.crates >= 25 && step.crates <= 30 && (!stepWinnerOk || stepFalseTie)) {
            noFalseTie25To30Ok = false;
          }
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          sweptPictureNs.add(step.crates);
          const stepSeenSignatures = new Set<string>();
          for (const dyn of step.checkDynamicPictures) {
            const container = await locateOptionPictureContainer(page, dyn.label);
            let cardOk = false;
            if (container) {
              const pic = await readSvgLabelEvidence(container);
              if (pic.signature) stepSeenSignatures.add(pic.signature);
              const sigChanged = pic.signature !== initialSignatures.get(dyn.label);
              const sigMatchesExpectation =
                dyn.expectSignatureChange === undefined ? true : sigChanged === dyn.expectSignatureChange;
              const geomOk =
                pic.visible &&
                Boolean(pic.signature) &&
                pic.fitsViewport &&
                pic.minLabelPx !== null &&
                pic.minLabelPx >= grading.minPictureLabelPx &&
                pic.clippedLabelCount === 0 &&
                pic.overlappingLabelCount === 0 &&
                sigMatchesExpectation;
              const consequenceText = await readConsequenceText(container, dyn.label);
              cardOk =
                geomOk &&
                verifyPictureMetrics(pic.visibleLabelText, dyn) &&
                verifyPictureConsequence(consequenceText, dyn, pic.visibleLabelText);
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              if (step.crates === 19 || step.crates === 20) trueTie19To20Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
          if (stepSeenSignatures.size < step.checkDynamicPictures.length) {
            stepDynamicOk = false;
            dynamicPicturesOk = false;
            reasons.push(`scenario-pictures-duplicate:${step.key}`);
          }
          if (!stepDynamicOk) wrongPictureNs.push(step.crates);
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
          stepTableOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkCrates.length) {
          if (step.crates !== grading.baselineActiveWalkCrates[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }
        if ((step.crates === 1 || step.crates === 32) && !stepOk) endpointsOk = false;

        scenarioSteps.push({
          key: step.key,
          crates: step.crates,
          baselineDistinctOk: stepBaselineOk,
          tableOk: stepTableOk,
          displayedCostsOk: stepDisplayedCostsOk,
          winnerIdentityOk: stepWinnerIdentityOk,
          winnerOk: stepWinnerOk,
          markedWinnerOk: stepMarkedWinnerOk,
          tieOk: stepTieOk,
          dynamicPicturesOk: stepDynamicOk,
          ok: stepOk,
        });
      }

      const afterScenarios = await readEventLog(page);
      if (afterScenarios.picks.length !== beforeScenarios.picks.length || (await hasAnswerConfirmation(page))) {
        reasons.push("scenarios:recorded-during-explore");
      }
    }

    const sweptCrateCount = new Set(scenarioSteps.map((s) => s.crates)).size;
    const sweptPictureCrateCount = sweptPictureNs.size;
    if (controlsReady && sweptCrateCount !== 32) {
      reasons.push(`scenarios:incomplete-sweep:${sweptCrateCount}/32`);
    }
    if (controlsReady && sweptPictureCrateCount !== 32) {
      dynamicPicturesOk = false;
      reasons.push(`scenarios:incomplete-picture-sweep:${sweptPictureCrateCount}/32`);
    }

    const scenariosPassed =
      controlsReady &&
      initialDefaultOk &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptCrateCount === 32 &&
      sweptPictureCrateCount === 32 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      endpointsOk &&
      trueTie19To20Ok &&
      noFalseTie25To30Ok &&
      dynamicPicturesOk;

    // 4a. Set N = 17 and inspect all three truck loading pictures without recording
    if (controlsReady) {
      await setCrateInput(crateInput, String(grading.pickTestCrates));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectCratesPreservedOk = true;
    let inspectPicturesReadableOk = true;

    const beforeInspect = await readEventLog(page);
    for (const picSpec of grading.pickTestPictures) {
      const container = await locateOptionPictureContainer(page, picSpec.label);
      if (!container) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:missing-group:${picSpec.label}`);
        continue;
      }
      await activateControl(container, useTouch);
      inspectedCount += 1;

      const pic = await readSvgLabelEvidence(container);
      const consequenceText = await readConsequenceText(container, picSpec.label);
      const readableOk =
        pic.visible &&
        Boolean(pic.signature) &&
        pic.fitsViewport &&
        pic.minLabelPx !== null &&
        pic.minLabelPx >= grading.minPictureLabelPx &&
        pic.clippedLabelCount === 0 &&
        pic.overlappingLabelCount === 0 &&
        verifyPictureMetrics(pic.visibleLabelText, picSpec) &&
        verifyPictureConsequence(consequenceText, picSpec, pic.visibleLabelText);
      if (!readableOk) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:picture-unreadable:${picSpec.label}`);
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeInspect.picks.length || (await hasAnswerConfirmation(page))) {
        inspectNoRecordOk = false;
      }
      if (controlsReady && (await crateInput.inputValue()) !== String(grading.pickTestCrates)) {
        inspectCratesPreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectCratesPreservedOk) reasons.push("inspect:crates-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectCratesPreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At N = 17 verify body-level digits 1-3 actually move DOM focus without committing and option Enter records nothing
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let cratesPreservedOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.length === 3 && choiceLocators.every((el): el is Locator => el !== null)) {
      const beforeDigits = await readEventLog(page);
      const sequence: ReadonlyArray<{ digit: string; index: 0 | 1 | 2 }> = [
        { digit: "1", index: 0 },
        { digit: "2", index: 1 },
        { digit: "3", index: 2 },
        { digit: "1", index: 0 },
      ];

      let allStepsOk = true;
      let changingChecks = 0;
      for (const item of sequence) {
        await page.evaluate(() => {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        });
        const expectedLabel = optionLabels[item.index] ?? "";
        const beforeChoice = await locateDecoratedChoice(page, expectedLabel);
        const wasAlreadySelected = beforeChoice
          ? ((await beforeChoice.getAttribute("aria-selected")) ?? (await beforeChoice.getAttribute("aria-checked"))) ===
            "true"
          : false;
        await page.keyboard.press(item.digit);
        const activeChoice = await locateDecoratedChoice(page, expectedLabel);
        const selectedAttr = activeChoice
          ? (await activeChoice.getAttribute("aria-selected")) ?? (await activeChoice.getAttribute("aria-checked"))
          : null;
        let focusMatched = activeChoice !== null;
        if (activeChoice && !wasAlreadySelected) {
          changingChecks += 1;
          focusMatched = await activeChoice.evaluate((el) => {
            const root = el.getRootNode();
            const active =
              root instanceof Document || root instanceof ShadowRoot ? root.activeElement : document.activeElement;
            return active === el;
          });
        }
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
      focusSequenceOk = allStepsOk && changingChecks >= 3;

      const firstChoice = await locateDecoratedChoice(page, optionLabels[0] ?? "");
      if (firstChoice) {
        await firstChoice.focus();
        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        enterNoRecordOk =
          afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));
      }

      cratesPreservedOk = !controlsReady || (await crateInput.inputValue()) === String(grading.pickTestCrates);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!cratesPreservedOk) reasons.push("digits:crates-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && cratesPreservedOk;

    // 5. Labelled one-step Pick Small Truck once at N = 17, confirmation, and Undo preserving N = 17 + active recommendation
    let cratesPreservedAfterUndoOk = true;
    let activeRecommendationAfterUndoOk = true;

    const choiceStep = await gradeCrateTripsPickUndo(
      page,
      grading.pickTargetLabel,
      useTouch,
      reasons,
      async (label) => {
        const restoredChoices = await Promise.all(
          optionLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)),
        );
        const allVisible =
          restoredChoices.length === optionLabels.length && restoredChoices.every((el) => el !== null);
        const changeOrRecordedButtons = await page
          .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
          .count();

        let cratesKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valN = await crateInput.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

          cratesKept =
            valN === String(grading.pickTestCrates) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineCrates,
              grading.gradingKey.truth.recommended,
              optionLabels,
              grading.baselineWinnerTrips,
              grading.baselineWinnerCostUsd,
            ) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            grading.pickTestCrates,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedWinnerCostUsd,
          );
        }

        if (!cratesKept) {
          cratesPreservedAfterUndoOk = false;
          reasons.push(`undo-lost-crates:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && cratesKept && activeRecCorrect;
      },
    );
    const choiceSteps = [choiceStep];

    const choicesPassed =
      choiceSteps.length === 1 &&
      choiceSteps.every((s) => s.ok) &&
      cratesPreservedAfterUndoOk &&
      activeRecommendationAfterUndoOk;

    const passed =
      reasons.length === 0 &&
      leadPassed &&
      picturesPassed &&
      scenariosPassed &&
      inspectPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        stakesOk,
        recommendationLeading,
        baselineDistinctionOk,
        bandsOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        metricsOk,
        consequencesOk,
        passed: picturesPassed,
      },
      scenarios: {
        controlsReady,
        initialDefaultOk,
        steps: scenarioSteps,
        sweptCrateCount,
        sweptPictureCrateCount,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        endpointsOk,
        trueTie19To20Ok,
        noFalseTie25To30Ok,
        wrongDisplayedCostNs,
        wrongTableNs,
        wrongWinnerIdentityNs,
        wrongWinnerNs,
        wrongMarkedWinnerNs,
        disallowedMarkedWinnerNs,
        wrongPictureNs,
        wrongTieNs,
        falseTieNs,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        cratesPreservedOk: inspectCratesPreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        cratesPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        cratesPreservedAfterUndoOk,
        activeRecommendationAfterUndoOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
