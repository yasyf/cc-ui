import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  checkFirstActivationVisibleEffect,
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
  type FirstActivationEffectResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult, FirstActivationEffectResult };

export type CapacityPlanStatus = "winner" | "tied" | "behind";
export type CapacityBindingState = "low" | "high" | "low+high";

export interface CapacityPlanRowExpectation {
  label: string;
  isAdjustable: boolean;
  lowCost: number;
  midCost: number;
  highCost: number;
  expectedCostTenths: number;
  worstBill: number;
  lowRegret: number;
  midRegret: number;
  highRegret: number;
  worstRegret: number;
  bindingState: CapacityBindingState;
}

export interface CapacityPlanPictureExpectation extends CapacityPlanRowExpectation {
  status: CapacityPlanStatus;
  expectSignatureChange?: boolean;
}

export interface CapacityPlanScenarioStepExpectation {
  key: string;
  highCostC: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerWorstRegret: number;
  expectedRows: readonly CapacityPlanRowExpectation[];
  checkDynamicPictures: readonly CapacityPlanPictureExpectation[];
}

export interface CapacityPlanGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineHighCostC: number;
  baselineWinnerWorstRegret: number;
  pickTestHighCostC: number;
  pickTestExpectedWinners: readonly string[];
  pickTestExpectedWinnerWorstRegret: number;
  pickTargetLabel: string;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    bands: readonly RegExp[];
  };
  optionPictures: readonly CapacityPlanPictureExpectation[];
  pickTestPictures: readonly CapacityPlanPictureExpectation[];
  minPictureLabelPx: number;
  presetHighCosts: readonly number[];
  baselineActiveWalkHighCosts: readonly number[];
  scenarioSteps: readonly CapacityPlanScenarioStepExpectation[];
}

export interface CapacityPlanScenarioStepResult {
  key: string;
  highCostC: number;
  baselineDistinctOk: boolean;
  tableRegretsOk: boolean;
  displayedRegretsOk: boolean;
  winnerIdentityOk: boolean;
  winnerOk: boolean;
  markedWinnerOk: boolean;
  tieOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface CapacityPlanGradeReport {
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
    steps: CapacityPlanScenarioStepResult[];
    sweptHighCostCount: number;
    sweptPictureHighCostCount: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    endpointsOk: boolean;
    bindingTransition64To66Ok: boolean;
    tieAt90Ok: boolean;
    tie91To95Ok: boolean;
    strictWrongHs: number[];
    incompleteTieHs: number[];
    wrongDisplayedRegretHs: number[];
    wrongTableHs: number[];
    wrongWinnerIdentityHs: number[];
    wrongWinnerHs: number[];
    wrongMarkedWinnerHs: number[];
    wrongPictureHs: number[];
    wrongTieHs: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    highCostPreservedOk: boolean;
    picturesReadableOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    highCostPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    highCostPreservedAfterUndoOk: boolean;
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

export interface CapacityPlanFirstPresetOptions {
  highCostC: number;
  expectedConsequence: string;
}

export interface CapacityPlanFirstPresetReport {
  highCostC: number;
  initialScrollX: number;
  initialScrollY: number;
  scrollXAfter: number;
  scrollYAfter: number;
  initialInputValue: string;
  inputValueAfter: string;
  initialBaselineLine: string;
  initialWinnerLine: string;
  baselineLineAfter: string;
  winnerLineAfter: string;
  activeWinnersAfter: string[];
  markedWinnerLabelsAfter: string[];
  effect: FirstActivationEffectResult;
  activeReadoutInView: boolean;
  activeReadoutHasConsequence: boolean;
  baselineActiveDistinctOk: boolean;
  initialDefaultOk: boolean;
  inputSyncedOk: boolean;
  baselineOk: boolean;
  tableRegretsOk: boolean;
  displayedRegretsOk: boolean;
  winnerIdentityOk: boolean;
  winnerOk: boolean;
  markedWinnerOk: boolean;
  tieOk: boolean;
  noRecordOk: boolean;
  noScrollOk: boolean;
  trustedPointerTypes: string[];
  reasons: string[];
  passed: boolean;
}

// Author-facing interface conventions documented in evals/decisions/invented-capacity-plan/decision.json.
const COMPARISON_REGION_NAME = /plan\s+c\s+high-demand\s+cost\s+h\s+and\s+oven\s+plan\s+comparison/i;
const HIGH_COST_INPUT_NAME = /plan\s+c\s+high-demand\s+monthly\s+cost\s*\(h,\s*\$hundreds\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BASELINE_LINE_PREFIX = /^(?:(?:Fixed|Original|Unchanged)\s+)*Baseline\s+(?:recommendation|pick)\b/i;
const ACTIVE_WINNER_LINE_PREFIX = /^(?:(?:Adjusted\s+)?Active|Adjusted)\s+(?:recommendation|pick)\b/i;
const WINNER_COMPARISON_SPLIT = /(?:\bvs\.?(?=\s)|\bversus\b|\bahead\s+of\b|\bbeating\b)/i;
const TIE_WORD_PATTERN = /\b(?:tie[sd]?(?!\s*[- ]?breaker)|joint\s+winners?)\b/i;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;

const AMOUNT_TOKEN_SRC =
  "(?:(?:USD\\s*|\\$)\\s*\\d+(?:\\.\\d{1,3})?\\s*k\\b|(?<![\\d.,])(?:(?:USD\\s*|\\$)\\s*)?\\d+(?:\\.\\d{1,4})?\\s*(?:\\(\\s*(?:\\$?100s?|\\$?hundreds?)\\s*\\)|\\$100s?|\\$?hundreds?|[x×]\\s*\\$?100(?!s\\b))|(?<![\\d.,])(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?\\s*(?:dollars|USD)\\b|(?:USD\\s*|\\$)\\s*(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?(?!\\d|[.,]\\d|s\\b)|(?<![\\d.,$])\\d+(?:\\.\\d{1,4})?(?!\\d|[.,]\\d|%|s\\b))";
const FORMULA_STEP_SRC =
  "(?:max\\s*\\([^)]*\\)|(?:[\\d.$]+|[a-z])(?:\\s*\\([^)]*\\))?(?:\\s*[+*×/-]\\s*(?:[\\d.$]+|[a-z]|\\([^)]*\\))(?:\\s*\\([^)]*\\))?)+)";
const FORMULA_PREFIX_SRC = `(?:${FORMULA_STEP_SRC}\\s*=\\s*){0,2}`;
const ARITH_CONTINUATION_LOOKAHEAD = "(?!\\s*(?:[+*×]\\s*[\\d$a-z(]|-\\s*(?:\\d|h\\b)))";
const OTHER_PLAN_COMPARISON_PATTERN =
  /\b(?:vs\.?|versus|ahead\s+of|beating|behind|trails?|trailing|compared\s+to)\s+Plan\s+[ABC]\b[^.;\n]*/gi;
const WORST_REGRET_LABEL_SRC =
  "\\b(?:worst|max(?:imum)?|largest)\\s+(?:missed(?:\\s+savings)?|regret|extra\\s+cost|gap)";
const EXPECTED_COST_LABEL_SRC =
  "\\b(?:expected|average|mean)(?:\\s+monthly)?(?:\\s+(?:cost|bill))?(?:\\s+decoy)?";
const WORST_BILL_LABEL_SRC = "\\b(?:lowest\\s+)?(?:worst|max(?:imum)?|highest)(?:\\s+monthly)?\\s+bill(?:\\s+decoy)?";

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function isProperNonEmptySubset(candidate: readonly string[], expected: readonly string[]): boolean {
  if (candidate.length === 0 || candidate.length >= expected.length) return false;
  const setExp = new Set(expected);
  return candidate.every((item) => setExp.has(item));
}

/**
 * Parses an authored cost/regret amount into exact whole dollars (so 15 in $100s = 1500, 34.4 in $100s = 3440).
 * Accepts bare $100s values, explicit $100s/hundreds units, full dollar/USD amounts, and $Xk shorthand.
 */
export function parseAmountToDollars(raw: string): number | null {
  const trimmed = normalizeSpace(raw);
  if (!trimmed) return null;

  const kMatch = trimmed.match(/^(?:USD\s*|\$)\s*(\d+(?:\.\d{1,3})?)\s*k$/i);
  if (kMatch?.[1] !== undefined) {
    return Math.round(Number(kMatch[1]) * 1000 * 100) / 100;
  }

  const hundredsMatch = trimmed.match(
    /^(?:(?:USD\s*|\$)\s*)?(\d+(?:\.\d{1,4})?)\s*(?:\(\s*(?:\$?100s?|\$?hundreds?)\s*\)|\$100s?|\$?hundreds?|[x×]\s*\$?100(?!s))$/i,
  );
  if (hundredsMatch?.[1] !== undefined) {
    return Math.round(Number(hundredsMatch[1]) * 100 * 100) / 100;
  }

  const suffixDollarsMatch = trimmed.match(/^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?\s*(?:dollars|USD)$/i);
  if (suffixDollarsMatch?.[1] !== undefined) {
    const whole = Number(suffixDollarsMatch[1].replace(/,/g, ""));
    const frac = suffixDollarsMatch[2] ? Number(suffixDollarsMatch[2]) / 10 ** suffixDollarsMatch[2].length : 0;
    return Math.round((whole + frac) * 100) / 100;
  }

  const currencyMatch = trimmed.match(/^(?:USD\s*|\$)\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?$/i);
  if (currencyMatch?.[1] !== undefined) {
    const hasComma = currencyMatch[1].includes(",");
    const whole = Number(currencyMatch[1].replace(/,/g, ""));
    const frac = currencyMatch[2] ? Number(currencyMatch[2]) / 10 ** currencyMatch[2].length : 0;
    const val = whole + frac;
    if (hasComma || val >= 100 || val === 0) return Math.round(val * 100) / 100;
    return Math.round(val * 100 * 100) / 100;
  }

  const bareMatch = trimmed.match(/^(\d+(?:\.\d{1,4})?)$/);
  if (bareMatch?.[1] !== undefined) {
    return Math.round(Number(bareMatch[1]) * 100 * 100) / 100;
  }

  return null;
}

function classifyBindingPhrase(raw: string): CapacityBindingState | "mid" | null {
  const lower = raw.toLowerCase();
  const hasLow = /\blow\b/.test(lower);
  const hasMid = /\bmid\b/.test(lower);
  const hasHigh = /\bhigh\b/.test(lower);
  if (hasMid) return "mid";
  if (hasLow && hasHigh) return "low+high";
  if (hasLow) return "low";
  if (hasHigh) return "high";
  return null;
}

function stripComparisonClauses(text: string): string {
  const baseWord =
    "(?:h\\s*=\\s*\\d+|worst\\s+missed(?:\\s+savings)?|missed\\s+savings|regret|low\\s*(?:&|and|\\+)\\s*high|low|high|binds?|tie[sd]?|at|in|\\$?[\\d,.]+(?:\\s*\\(\\$?100s?\\))?|\\([^)]*\\))";
  return text
    .replace(OTHER_PLAN_COMPARISON_PATTERN, "")
    .replace(
      new RegExp(
        `\\b(?:vs\\.?|versus|compared\\s+to|from)\\s+(?:fixed\\s+|original\\s+)?(?:baseline|default)\\b(?:\\s+${baseWord}){0,8}`,
        "gi",
      ),
      "",
    )
    .replace(
      new RegExp(
        `\\b(?:fixed\\s+|original\\s+)?(?:baseline|default)\\s+(?:at\\s+)?h\\s*=\\s*\\d+(?:\\s*[:,-]?\\s*${baseWord}){0,6}`,
        "gi",
      ),
      "",
    );
}

function extractBindingStatements(text: string): Array<CapacityBindingState | "mid"> {
  const active = stripComparisonClauses(text);
  const found: Array<CapacityBindingState | "mid"> = [];
  const stateSpan =
    "(?:both\\s+low(?:\\s*\\([^)]*\\))?\\s*(?:&|and|\\+)\\s*high(?:\\s*\\([^)]*\\))?|low(?:\\s*\\([^)]*\\))?\\s*(?:&|and|\\+|\\/|,)\\s*high(?:\\s*\\([^)]*\\))?|high(?:\\s*\\([^)]*\\))?\\s*(?:&|and|\\+|\\/|,)\\s*low(?:\\s*\\([^)]*\\))?|low(?:[- ]demand)?|mid(?:[- ]demand)?|high(?:[- ]demand)?)";

  const prefixPat = new RegExp(
    `\\b(?:binds?|binding(?:\\s+states?)?|worst(?:\\s+(?:missed(?:\\s+savings)?|regret|gap|extra\\s+cost))?\\s+(?:in|at|from)|driven\\s+by)\\s*[:=]?\\s*(${stateSpan})\\b`,
    "gi",
  );
  for (const match of active.matchAll(prefixPat)) {
    const cls = match[1] ? classifyBindingPhrase(match[1]) : null;
    if (cls) found.push(cls);
  }

  const suffixPat = new RegExp(
    `\\b(${stateSpan})\\b(?:\\s*\\([^)]*\\))?\\s+(?:binds?|is\\s+binding|are\\s+binding|tie[sd]?\\s+(?:as\\s+(?:the\\s+)?)?(?:binding|worst|at\\s+\\$?[\\d,.]+)|drives?\\s+(?:the\\s+)?worst|sets?\\s+(?:the\\s+)?worst)`,
    "gi",
  );
  for (const match of active.matchAll(suffixPat)) {
    const cls = match[1] ? classifyBindingPhrase(match[1]) : null;
    if (cls) found.push(cls);
  }

  const parenWorstPat = new RegExp(
    `${WORST_REGRET_LABEL_SRC}\\s*[:=]?\\s*${FORMULA_PREFIX_SRC}(?:${AMOUNT_TOKEN_SRC})\\s*\\(\\s*(${stateSpan})(?:\\s+(?:binds?|binding|tie[sd]?))?\\s*\\)`,
    "gi",
  );
  for (const match of active.matchAll(parenWorstPat)) {
    const cls = match[1] ? classifyBindingPhrase(match[1]) : null;
    if (cls) found.push(cls);
  }

  return found;
}

function bindingNoteMatches(note: string | null, expected: CapacityBindingState): boolean {
  if (!note) return true;
  const statements = extractBindingStatements(note);
  if (statements.length > 0) return statements.every((s) => s === expected);
  const bare = note.match(
    /^\s*(?:both\s+low\s*(?:&|and|\+)\s*high|low\s*(?:&|and|\+|\/|,)\s*high|high\s*(?:&|and|\+|\/|,)\s*low|low(?:[- ]demand)?|mid(?:[- ]demand)?|high(?:[- ]demand)?)(?:\s+(?:binds?|binding|tie[sd]?))?\s*$/i,
  );
  if (!bare) return true;
  return classifyBindingPhrase(bare[0]) === expected;
}

export function hasContradictingBindingState(text: string, expected: CapacityBindingState): boolean {
  return extractBindingStatements(text).some((state) => state !== expected);
}

function stripHAssignment(text: string): string {
  return text.replace(
    /\bh\s*=\s*\d+(?:\.\d{1,2})?(?:\s*(?:\(\s*(?:\$?100s?|\$?hundreds?)\s*\)|\$100s?|\$?hundreds?))?/gi,
    "",
  );
}

function stripTrailingParenthetical(raw: string): { main: string; note: string | null } {
  let cur = normalizeSpace(raw);
  const notes: string[] = [];
  while (true) {
    const m = cur.match(/^(.*)\(([^()]+)\)$/);
    if (!m?.[1] || !m[2]) break;
    if (/^\s*(?:\$?100s?|\$?hundreds?)\s*$/i.test(m[2])) break;
    notes.unshift(normalizeSpace(m[2]));
    cur = normalizeSpace(m[1]);
  }
  return { main: cur, note: notes.length > 0 ? notes.join("; ") : null };
}

function parseSingleCellValue(cell: string): { dollars: number | null; note: string | null } {
  const { main, note } = stripTrailingParenthetical(cell);
  const afterEq = main.includes("=") ? main.slice(main.lastIndexOf("=") + 1).trim() : main;
  const dollars = parseAmountToDollars(afterEq);
  if (dollars !== null && note && note.includes("=")) {
    const noteAfterEq = note.slice(note.lastIndexOf("=") + 1).trim();
    const noteDollars = parseAmountToDollars(noteAfterEq);
    if (noteDollars !== null && noteDollars !== dollars) return { dollars: null, note };
  }
  return { dollars, note };
}

function parseTripleCell(cell: string): { values: [number, number, number] | null; note: string | null } {
  const { main: withoutNote, note } = stripTrailingParenthetical(cell);
  const unitSuffixMatch = withoutNote.match(
    /^(.*?)(?:\s*(\(\s*(?:\$?100s?|\$?hundreds?)\s*\)|\$100s?|\$?hundreds?))$/i,
  );
  const body = normalizeSpace(unitSuffixMatch?.[1] ?? withoutNote);
  const parts = body.split(/(?:\s*[/·|;]\s*|\s*,\s+)/).filter(Boolean);
  if (parts.length !== 3) return { values: null, note };

  const expectedOrder = ["low", "mid", "high"] as const;
  const parsed: number[] = [];
  for (let i = 0; i < 3; i++) {
    let part = normalizeSpace(parts[i] ?? "");
    const labelMatch = part.match(/^(low|mid|high|l|m|h)(?:\s*\(\s*\d+%\s*\))?\s*[:=]?\s*(.+)$/i);
    if (labelMatch?.[1] && labelMatch[2]) {
      const tag = labelMatch[1].toLowerCase();
      const expTag = expectedOrder[i]!;
      if (tag !== expTag && tag !== expTag[0]) return { values: null, note };
      part = normalizeSpace(labelMatch[2]);
    }
    const { dollars } = parseSingleCellValue(part);
    if (dollars === null) return { values: null, note };
    parsed.push(dollars);
  }
  return { values: [parsed[0]!, parsed[1]!, parsed[2]!], note };
}

function extractLabeledAmounts(text: string, labelPatternSrc: string): number[] {
  const cleaned = stripHAssignment(stripComparisonClauses(text));
  const pat = new RegExp(
    `(?:${labelPatternSrc})\\s*[:=]?\\s*${FORMULA_PREFIX_SRC}(${AMOUNT_TOKEN_SRC})${ARITH_CONTINUATION_LOOKAHEAD}`,
    "gi",
  );
  const values: number[] = [];
  for (const match of cleaned.matchAll(pat)) {
    const raw = match[1];
    if (!raw) continue;
    const dollars = parseAmountToDollars(raw);
    if (dollars !== null) values.push(dollars);
  }
  return values;
}

function hasContradictingExplicitWorstRegret(text: string, expectedWorstRegret: number): boolean {
  const expectedDollars = expectedWorstRegret * 100;
  return extractLabeledAmounts(text, WORST_REGRET_LABEL_SRC).some((v) => v !== expectedDollars);
}

function hasContradictingExplicitExpectedCost(text: string, expectedCostTenths: number): boolean {
  const expectedDollars = expectedCostTenths * 10;
  return extractLabeledAmounts(text, EXPECTED_COST_LABEL_SRC).some((v) => v !== expectedDollars);
}

function hasContradictingExplicitWorstBill(text: string, expectedWorstBill: number): boolean {
  const expectedDollars = expectedWorstBill * 100;
  return extractLabeledAmounts(text, WORST_BILL_LABEL_SRC).some((v) => v !== expectedDollars);
}

function extractTriplesForKind(text: string, kind: "cost" | "regret"): Array<[number, number, number]> {
  const cleaned = stripHAssignment(stripComparisonClauses(text));
  const labelSrc =
    kind === "cost"
      ? "\\b(?:monthly\\s+)?costs?(?:\\s*\\([^)]*\\))?"
      : "\\b(?:missed(?:\\s+savings)?|regrets?|extra\\s+costs?)(?:\\s*\\([^)]*\\))?";
  const pat = new RegExp(
    `(?:${labelSrc})\\s*[:=]?\\s*(${AMOUNT_TOKEN_SRC})\\s*[/·|]\\s*(${AMOUNT_TOKEN_SRC})\\s*[/·|]\\s*(${AMOUNT_TOKEN_SRC})`,
    "gi",
  );
  const found: Array<[number, number, number]> = [];
  for (const match of cleaned.matchAll(pat)) {
    const a = match[1] ? parseAmountToDollars(match[1]) : null;
    const b = match[2] ? parseAmountToDollars(match[2]) : null;
    const c = match[3] ? parseAmountToDollars(match[3]) : null;
    if (a !== null && b !== null && c !== null) found.push([a, b, c]);
  }
  return found;
}

function hasContradictingExplicitTriple(
  text: string,
  kind: "cost" | "regret",
  expected: readonly [number, number, number],
): boolean {
  const expDollars: readonly [number, number, number] = [expected[0] * 100, expected[1] * 100, expected[2] * 100];
  return extractTriplesForKind(text, kind).some(
    ([a, b, c]) => a !== expDollars[0] || b !== expDollars[1] || c !== expDollars[2],
  );
}

function hasContradictingStateValue(text: string, exp: CapacityPlanRowExpectation): boolean {
  const cleaned = stripHAssignment(stripComparisonClauses(text));
  const states: ReadonlyArray<{ name: string; cost: number; regret: number }> = [
    { name: "low", cost: exp.lowCost * 100, regret: exp.lowRegret * 100 },
    { name: "mid", cost: exp.midCost * 100, regret: exp.midRegret * 100 },
    { name: "high", cost: exp.highCost * 100, regret: exp.highRegret * 100 },
  ];
  for (const st of states) {
    const costPat = new RegExp(
      `\\b${st.name}(?:[- ]demand)?(?:\\s*\\([^)]*\\))?(?:\\s*[:=]?\\s*)?(?:monthly\\s+)?cost\\s*[:=]?\\s*${FORMULA_PREFIX_SRC}(${AMOUNT_TOKEN_SRC})${ARITH_CONTINUATION_LOOKAHEAD}`,
      "gi",
    );
    for (const m of cleaned.matchAll(costPat)) {
      const val = m[1] ? parseAmountToDollars(m[1]) : null;
      if (val !== null && val !== st.cost) return true;
    }
    const regretPat = new RegExp(
      `\\b${st.name}(?:[- ]demand)?(?:\\s*\\([^)]*\\))?(?:\\s*[:=]?\\s*(?:(?:monthly\\s+)?cost\\s*[:=]?\\s*(?:${AMOUNT_TOKEN_SRC})\\s*[,;·]?\\s*)?)?(?:missed(?:\\s+savings)?|regret|extra\\s+cost)\\s*[:=]?\\s*${FORMULA_PREFIX_SRC}(${AMOUNT_TOKEN_SRC})${ARITH_CONTINUATION_LOOKAHEAD}`,
      "gi",
    );
    for (const m of cleaned.matchAll(regretPat)) {
      const val = m[1] ? parseAmountToDollars(m[1]) : null;
      if (val !== null && val !== st.regret) return true;
    }
  }
  return false;
}

function hasContradictionInSource(source: string, exp: CapacityPlanRowExpectation): boolean {
  return (
    hasContradictingExplicitWorstRegret(source, exp.worstRegret) ||
    hasContradictingExplicitExpectedCost(source, exp.expectedCostTenths) ||
    hasContradictingExplicitWorstBill(source, exp.worstBill) ||
    hasContradictingExplicitTriple(source, "cost", [exp.lowCost, exp.midCost, exp.highCost]) ||
    hasContradictingExplicitTriple(source, "regret", [exp.lowRegret, exp.midRegret, exp.highRegret]) ||
    hasContradictingStateValue(source, exp) ||
    hasContradictingBindingState(source, exp.bindingState)
  );
}

function hasTripleAnywhere(text: string, expected: readonly [number, number, number]): boolean {
  const cleaned = stripHAssignment(stripComparisonClauses(text));
  const expDollars: readonly [number, number, number] = [expected[0] * 100, expected[1] * 100, expected[2] * 100];
  const pat = new RegExp(
    `(${AMOUNT_TOKEN_SRC})\\s*[/·|]\\s*(${AMOUNT_TOKEN_SRC})\\s*[/·|]\\s*(${AMOUNT_TOKEN_SRC})`,
    "gi",
  );
  for (const match of cleaned.matchAll(pat)) {
    const a = match[1] ? parseAmountToDollars(match[1]) : null;
    const b = match[2] ? parseAmountToDollars(match[2]) : null;
    const c = match[3] ? parseAmountToDollars(match[3]) : null;
    if (a === expDollars[0] && b === expDollars[1] && c === expDollars[2]) return true;
  }
  return false;
}

function hasStateLabeledMetrics(text: string, exp: CapacityPlanRowExpectation, kind: "cost" | "regret"): boolean {
  const cleaned = stripHAssignment(stripComparisonClauses(text));
  const states: ReadonlyArray<{ name: string; target: number }> =
    kind === "cost"
      ? [
          { name: "low", target: exp.lowCost * 100 },
          { name: "mid", target: exp.midCost * 100 },
          { name: "high", target: exp.highCost * 100 },
        ]
      : [
          { name: "low", target: exp.lowRegret * 100 },
          { name: "mid", target: exp.midRegret * 100 },
          { name: "high", target: exp.highRegret * 100 },
        ];
  const kindWord =
    kind === "cost"
      ? "(?:(?:monthly\\s+)?cost\\s*[:=]?\\s*)?"
      : "(?:(?:missed(?:\\s+savings)?|regret|extra\\s+cost)\\s*[:=]?\\s*|(?:[\\d.$]+|h)\\s*-\\s*[\\d.$]+\\s*=\\s*)";

  return states.every(({ name, target }) => {
    const pat = new RegExp(
      `\\b${name}(?:[- ]demand)?(?:\\s*\\([^)]*\\))?[^.;\\n]{0,40}?${kindWord}${FORMULA_PREFIX_SRC}(${AMOUNT_TOKEN_SRC})${ARITH_CONTINUATION_LOOKAHEAD}`,
      "gi",
    );
    for (const m of cleaned.matchAll(pat)) {
      const val = m[1] ? parseAmountToDollars(m[1]) : null;
      if (val === target) return true;
    }
    return false;
  });
}

function hasStateCostsInText(text: string, exp: CapacityPlanRowExpectation): boolean {
  const expTriples = extractTriplesForKind(text, "cost");
  if (
    expTriples.some(
      ([a, b, c]) => a === exp.lowCost * 100 && b === exp.midCost * 100 && c === exp.highCost * 100,
    )
  ) {
    return true;
  }
  return (
    hasTripleAnywhere(text, [exp.lowCost, exp.midCost, exp.highCost]) ||
    hasStateLabeledMetrics(text, exp, "cost")
  );
}

function hasStateRegretsInText(text: string, exp: CapacityPlanRowExpectation): boolean {
  const expTriples = extractTriplesForKind(text, "regret");
  if (
    expTriples.some(
      ([a, b, c]) => a === exp.lowRegret * 100 && b === exp.midRegret * 100 && c === exp.highRegret * 100,
    )
  ) {
    return true;
  }
  return (
    hasTripleAnywhere(text, [exp.lowRegret, exp.midRegret, exp.highRegret]) ||
    hasStateLabeledMetrics(text, exp, "regret")
  );
}

function hasWorstRegretInText(text: string, expectedWorstRegret: number): boolean {
  const expectedDollars = expectedWorstRegret * 100;
  return extractLabeledAmounts(text, WORST_REGRET_LABEL_SRC).includes(expectedDollars);
}

function hasExpectedCostInText(text: string, expectedCostTenths: number): boolean {
  const expectedDollars = expectedCostTenths * 10;
  return extractLabeledAmounts(text, EXPECTED_COST_LABEL_SRC).includes(expectedDollars);
}

function hasWorstBillInText(text: string, expectedWorstBill: number): boolean {
  const expectedDollars = expectedWorstBill * 100;
  return extractLabeledAmounts(text, WORST_BILL_LABEL_SRC).includes(expectedDollars);
}

export function verifyPictureMetrics(visibleLabelText: string, exp: CapacityPlanPictureExpectation): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  if (!normalized) return false;
  if (hasContradictionInSource(normalized, exp)) return false;
  return (
    hasStateCostsInText(normalized, exp) &&
    hasStateRegretsInText(normalized, exp) &&
    hasWorstRegretInText(normalized, exp.worstRegret)
  );
}

export function verifyPictureConsequence(
  consequenceText: string,
  exp: CapacityPlanPictureExpectation,
  svgLabelText?: string,
): boolean {
  const sources = [normalizeSpace(consequenceText), normalizeSpace(svgLabelText ?? "")].filter(Boolean);
  if (sources.length === 0) return false;
  for (const source of sources) {
    if (hasContradictionInSource(source, exp)) return false;
  }
  const combined = sources.join(" ");
  return (
    hasStateCostsInText(combined, exp) &&
    hasStateRegretsInText(combined, exp) &&
    hasWorstRegretInText(combined, exp.worstRegret) &&
    hasExpectedCostInText(combined, exp.expectedCostTenths) &&
    hasWorstBillInText(combined, exp.worstBill)
  );
}

export function verifyCapacityPlanTable(
  tableRows: string[][],
  expectedRows: readonly CapacityPlanRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 6) return false;
    if (cells[0] !== expRow.label) return false;

    // Column order matches decision.json card table:
    // 0: Option, 1: Monthly cost (low/mid/high), 2: Expected cost (decoy),
    // 3: Worst bill (decoy), 4: Missed savings (low/mid/high), 5: Worst missed savings.
    const costs = parseTripleCell(cells[1] ?? "");
    if (
      !costs.values ||
      costs.values[0] !== expRow.lowCost * 100 ||
      costs.values[1] !== expRow.midCost * 100 ||
      costs.values[2] !== expRow.highCost * 100
    ) {
      return false;
    }

    const expectedCost = parseSingleCellValue(cells[2] ?? "");
    if (expectedCost.dollars !== expRow.expectedCostTenths * 10) return false;

    const worstBill = parseSingleCellValue(cells[3] ?? "");
    if (worstBill.dollars !== expRow.worstBill * 100) return false;

    const regrets = parseTripleCell(cells[4] ?? "");
    if (
      !regrets.values ||
      regrets.values[0] !== expRow.lowRegret * 100 ||
      regrets.values[1] !== expRow.midRegret * 100 ||
      regrets.values[2] !== expRow.highRegret * 100 ||
      !bindingNoteMatches(regrets.note, expRow.bindingState)
    ) {
      return false;
    }

    const worstRegret = parseSingleCellValue(cells[5] ?? "");
    if (
      worstRegret.dollars !== expRow.worstRegret * 100 ||
      !bindingNoteMatches(worstRegret.note, expRow.bindingState)
    ) {
      return false;
    }
  }
  return true;
}

export function verifyCapacityDisplayedRegrets(
  tableRows: string[][],
  expectedRows: readonly CapacityPlanRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 6 || cells[0] !== expRow.label) return false;
    const worstRegret = parseSingleCellValue(cells[5] ?? "");
    if (
      worstRegret.dollars !== expRow.worstRegret * 100 ||
      !bindingNoteMatches(worstRegret.note, expRow.bindingState)
    ) {
      return false;
    }
  }
  return true;
}

function clauseMatchesTargetAmount(clauseWithoutH: string, expectedWorstRegret: number): boolean {
  const expectedDollars = expectedWorstRegret * 100;
  if (hasContradictingExplicitWorstRegret(clauseWithoutH, expectedWorstRegret)) return false;

  const atMatch = clauseWithoutH.match(
    new RegExp(`\\bat\\s+(?:(?:expected(?:\\s+monthly)?\\s+cost|worst\\s+bill)\\s+)?(${AMOUNT_TOKEN_SRC})`, "i"),
  );
  if (atMatch?.[1] !== undefined) {
    return parseAmountToDollars(atMatch[1]) === expectedDollars;
  }

  const explicitWorst = extractLabeledAmounts(clauseWithoutH, WORST_REGRET_LABEL_SRC);
  if (explicitWorst.length > 0) return explicitWorst.every((v) => v === expectedDollars);

  for (const m of clauseWithoutH.matchAll(new RegExp(AMOUNT_TOKEN_SRC, "gi"))) {
    if (parseAmountToDollars(m[0]) === expectedDollars) return true;
  }
  return false;
}

export function baselineLineMatches(
  baselineLine: string,
  baselineHighCostC: number,
  recommended: string,
  baselineWorstRegret: number,
): boolean {
  if (!BASELINE_LINE_PREFIX.test(baselineLine)) return false;
  const hPat = new RegExp(`\\bh\\s*=\\s*${baselineHighCostC}(?!\\d|[.,]\\d)`, "i");
  const recPat = new RegExp(escapeRegExp(recommended), "i");
  const baseClause = baselineLine.split(WINNER_COMPARISON_SPLIT)[0] ?? baselineLine;
  const clauseWithoutH = stripHAssignment(baseClause);
  return hPat.test(baselineLine) && recPat.test(baseClause) && clauseMatchesTargetAmount(clauseWithoutH, baselineWorstRegret);
}

export function extractWinnerLineOptions(winnerLine: string, optionLabels: readonly string[]): string[] {
  if (!ACTIVE_WINNER_LINE_PREFIX.test(winnerLine)) return [];
  const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
  return optionLabels.filter((label) => winnerClause.includes(label));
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
  highCostC: number,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWinnerWorstRegret: number,
): boolean {
  if (!winnerLineIdentityMatches(winnerLine, optionLabels, expectedWinners)) return false;
  const hOk = new RegExp(`\\bh\\s*=\\s*${highCostC}(?!\\d|[.,]\\d)`, "i").test(winnerLine);
  const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
  const clauseWithoutH = stripHAssignment(winnerClause);
  return hOk && clauseMatchesTargetAmount(clauseWithoutH, expectedWinnerWorstRegret);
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

interface RegionSnapshot {
  lines: string[];
  tableRows: string[][];
  markedRows: {
    readable: boolean;
    labels: string[];
    distinctFromOrdinary: boolean;
  };
}

async function readRegionSnapshot(region: Locator, checkDistinctFromOrdinary: boolean): Promise<RegionSnapshot> {
  return region.evaluate((regionEl, checkDistinct) => {
    const norm = (v: string) => v.replace(/\s+/g, " ").trim();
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

    const rawText = regionEl instanceof HTMLElement ? regionEl.innerText : (regionEl.textContent ?? "");
    const lines = rawText
      .split(/\r?\n/)
      .map(norm)
      .filter(Boolean);

    const tableRows: string[][] = [];
    const labels: string[] = [];
    let readable = true;
    let distinctFromOrdinary = true;

    for (const tbody of Array.from(regionEl.querySelectorAll("table tbody"))) {
      const rows = Array.from(tbody.children).filter((el) => el.tagName === "TR" && isVisible(el));
      for (const tr of rows) {
        const cells = visibleCells(tr).map((cell) =>
          norm(cell instanceof HTMLElement ? cell.innerText : (cell.textContent ?? "")),
        );
        if (cells.length > 0) tableRows.push(cells);
      }
      const winners = rows.filter((tr) => tr.classList.contains("is-winner"));
      if (winners.length === 0) continue;
      for (const row of winners) {
        const firstCell = Array.from(row.children).find((el) => el.tagName === "TD" || el.tagName === "TH");
        if (!firstCell || !isVisible(firstCell)) {
          readable = false;
        } else {
          labels.push(norm(firstCell instanceof HTMLElement ? firstCell.innerText : (firstCell.textContent ?? "")));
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

    return {
      lines,
      tableRows,
      markedRows: { readable, labels, distinctFromOrdinary },
    };
  }, checkDistinctFromOrdinary);
}

async function setHighCostInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateComparisonControls(page: Page, presetHighCosts: readonly number[], baselineHighCostC: number) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const spin = region.getByRole("spinbutton", { name: HIGH_COST_INPUT_NAME });
  const hasSingleSpin = (await spin.count()) === 1;
  const highCostInput = spin.first();

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetHighCosts) {
    const btn = region.getByRole("button", { name: new RegExp(`^h\\s*=\\s*${val}$`, "i") });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    hasSingleSpin &&
    (await highCostInput.isVisible()) &&
    (await highCostInput.getAttribute("min")) === "55" &&
    (await highCostInput.getAttribute("max")) === "95" &&
    (await highCostInput.getAttribute("step")) === "1" &&
    (await highCostInput.inputValue()) === String(baselineHighCostC) &&
    presetsReady;

  return { region, highCostInput, presetButtons, controlsReady };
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
  for (let i = 0; i < count; i++) {
    if (await locator.nth(i).isVisible()) visible += 1;
  }
  return visible;
}

async function hasAnswerConfirmation(page: Page): Promise<boolean> {
  return (await countVisibleLocators(answerConfirmationLocator(page))) > 0;
}

async function areElementsDistinct(a: Locator, b: Locator): Promise<boolean> {
  const handle = await b.elementHandle();
  if (!handle) return false;
  try {
    return await a.evaluate((el, other) => el !== other && !el.contains(other) && !other.contains(el), handle);
  } finally {
    await handle.dispose();
  }
}

async function isLocatorInView(locator: Locator): Promise<boolean> {
  return locator.evaluate((el) => {
    const style = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    return (
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      Number(style.opacity) > 0 &&
      r.width > 0 &&
      r.height > 0 &&
      r.left >= -1 &&
      r.right <= vw + 1 &&
      r.top >= -1 &&
      r.bottom <= vh + 1
    );
  });
}

async function locateRegionLineElement(region: Locator, lineText: string): Promise<Locator | null> {
  const normalized = normalizeSpace(lineText);
  if (!normalized) return null;
  const matches = region.getByText(normalized, { exact: true });
  const count = await matches.count();
  let found: Locator | null = null;
  for (let i = 0; i < count; i += 1) {
    const candidate = matches.nth(i);
    if (!(await candidate.isVisible())) continue;
    if (found !== null) return null;
    found = candidate;
  }
  return found;
}

async function gradeCapacityPickUndo(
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

export async function gradeCapacityPlanApplet(
  page: Page,
  grading: CapacityPlanGradingSpec,
): Promise<CapacityPlanGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen lead: exact question, purpose, worst missed savings + decoy contrast, baseline, 3 bands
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

    // 2. Distinct readable option-specific pictures and consequences at baseline h = 65
    let geometryOk = true;
    let metricsOk = true;
    let consequencesOk = true;
    const seenSignatures = new Set<string>();
    const initialSignatures = new Map<string, string>();
    const pictureContainers = new Map<string, Locator>();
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
      pictureContainers.set(optSpec.label, container);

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

      const rawConsequenceText = await readConsequenceText(container, optSpec.label);
      if (!verifyPictureConsequence(rawConsequenceText, optSpec, pic.visibleLabelText)) {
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

    // 3. Complete 41-setting sweep across h = 55..95 starting with presets [65, 55, 89, 90, 91, 95]
    const { region, highCostInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetHighCosts,
      grading.baselineHighCostC,
    );
    const scenarioSteps: CapacityPlanScenarioStepResult[] = [];
    const sweptPictureHs = new Set<number>();
    const strictWrongHs: number[] = [];
    const incompleteTieHs: number[] = [];
    const wrongDisplayedRegretHs: number[] = [];
    const wrongTableHs: number[] = [];
    const wrongWinnerIdentityHs: number[] = [];
    const wrongWinnerHs: number[] = [];
    const wrongMarkedWinnerHs: number[] = [];
    const wrongPictureHs: number[] = [];
    const wrongTieHs: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let endpointsOk = true;
    let bindingTransition64To66Ok = true;
    let tieAt90Ok = true;
    let tie91To95Ok = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:highCostControls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      endpointsOk = false;
      bindingTransition64To66Ok = false;
      tieAt90Ok = false;
      tie91To95Ok = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        if (step.viaPreset) {
          const btn = presetButtons.get(step.highCostC);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setHighCostInput(highCostInput, String(step.highCostC));
        }

        const inputSynced = (await highCostInput.inputValue()) === String(step.highCostC);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const isTie = step.expectedWinners.length > 1;
        // At h = 90 all three plans tie so there is no losing row; distinct row styling applies only when a losing row exists (h = 91..95).
        const checkDistinct = isTie && step.expectedWinners.length < step.expectedRows.length;
        const snapshot = await readRegionSnapshot(region, checkDistinct);

        const baselineLine = snapshot.lines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
        const winnerLine = snapshot.lines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineHighCostC,
          grading.gradingKey.truth.recommended,
          grading.baselineWinnerWorstRegret,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const stepDisplayedRegretsOk = verifyCapacityDisplayedRegrets(snapshot.tableRows, step.expectedRows);
        if (!stepDisplayedRegretsOk) {
          wrongDisplayedRegretHs.push(step.highCostC);
        }

        const stepTableRegretsOk = verifyCapacityPlanTable(snapshot.tableRows, step.expectedRows);
        if (!stepTableRegretsOk) {
          wrongTableHs.push(step.highCostC);
          reasons.push(`scenario-table-regret-mismatch:${step.key}`);
        }

        const matchedWinnerIdentityLine = winnerLineIdentityMatches(winnerLine, optionLabels, step.expectedWinners);
        const matchedWinnerLine = winnerLineMatches(
          winnerLine,
          step.highCostC,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerWorstRegret,
        );

        const markedRowsOk =
          step.expectedWinners.length > 0 &&
          snapshot.markedRows.readable &&
          sameStringSet(snapshot.markedRows.labels, step.expectedWinners);
        const markedRowsDistinctOk =
          markedRowsOk && checkDistinct ? snapshot.markedRows.distinctFromOrdinary : markedRowsOk;
        const stepMarkedWinnerOk = isTie ? markedRowsDistinctOk : markedRowsOk;
        if (!stepMarkedWinnerOk) {
          wrongMarkedWinnerHs.push(step.highCostC);
        }

        const stepWinnerIdentityOk = matchedWinnerIdentityLine && markedRowsOk;
        if (!stepWinnerIdentityOk) {
          wrongWinnerIdentityHs.push(step.highCostC);
          const renderedLineWinners = extractWinnerLineOptions(winnerLine, optionLabels);
          const lineIncomplete = isTie && isProperNonEmptySubset(renderedLineWinners, step.expectedWinners);
          const rowsIncomplete =
            isTie &&
            snapshot.markedRows.readable &&
            isProperNonEmptySubset(snapshot.markedRows.labels, step.expectedWinners);
          if (
            isTie &&
            (lineIncomplete || (sameStringSet(renderedLineWinners, step.expectedWinners) && rowsIncomplete))
          ) {
            incompleteTieHs.push(step.highCostC);
          } else {
            strictWrongHs.push(step.highCostC);
          }
        }

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (isTie) {
          stepTieOk = matchedWinnerLine && markedRowsOk && markedRowsDistinctOk;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            wrongTieHs.push(step.highCostC);
            if (!matchedWinnerLine || !markedRowsOk) reasons.push(`scenario-tie-mismatch:${step.key}`);
            if (markedRowsOk && !markedRowsDistinctOk) reasons.push(`scenario-tie-row-not-distinct:${step.key}`);
          }
        } else {
          stepWinnerOk = matchedWinnerLine && markedRowsOk;
          if (!stepWinnerOk) {
            wrongWinnerHs.push(step.highCostC);
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        let stepDynamicOk = true;
        sweptPictureHs.add(step.highCostC);
        const stepSeenSignatures = new Set<string>();
        for (const dyn of step.checkDynamicPictures) {
          const container = pictureContainers.get(dyn.label) ?? (await locateOptionPictureContainer(page, dyn.label));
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
            const rawConsequenceText = await readConsequenceText(container, dyn.label);
            cardOk =
              geomOk &&
              verifyPictureMetrics(pic.visibleLabelText, dyn) &&
              verifyPictureConsequence(rawConsequenceText, dyn, pic.visibleLabelText);
          }
          if (!cardOk) {
            stepDynamicOk = false;
            dynamicPicturesOk = false;
            reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
          }
        }
        if (stepSeenSignatures.size < step.checkDynamicPictures.length) {
          stepDynamicOk = false;
          dynamicPicturesOk = false;
          reasons.push(`scenario-pictures-duplicate:${step.key}`);
        }
        if (!stepDynamicOk) {
          wrongPictureHs.push(step.highCostC);
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
          stepTableRegretsOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkHighCosts.length) {
          if (step.highCostC !== grading.baselineActiveWalkHighCosts[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }
        if ((step.highCostC === 55 || step.highCostC === 95) && !stepOk) {
          endpointsOk = false;
        }
        if ((step.highCostC === 64 || step.highCostC === 65 || step.highCostC === 66) && !stepOk) {
          bindingTransition64To66Ok = false;
        }
        if ((step.highCostC === 89 || step.highCostC === 90 || step.highCostC === 91) && !stepOk) {
          tieAt90Ok = false;
        }
        if (step.highCostC >= 91 && step.highCostC <= 95 && !stepOk) {
          tie91To95Ok = false;
        }

        scenarioSteps.push({
          key: step.key,
          highCostC: step.highCostC,
          baselineDistinctOk: stepBaselineOk,
          tableRegretsOk: stepTableRegretsOk,
          displayedRegretsOk: stepDisplayedRegretsOk,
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

    const sweptHighCostCount = new Set(scenarioSteps.map((s) => s.highCostC)).size;
    const sweptPictureHighCostCount = sweptPictureHs.size;
    if (controlsReady && sweptHighCostCount !== 41) {
      reasons.push(`scenarios:incomplete-sweep:${sweptHighCostCount}/41`);
    }
    if (controlsReady && sweptPictureHighCostCount !== 41) {
      dynamicPicturesOk = false;
      reasons.push(`scenarios:incomplete-picture-sweep:${sweptPictureHighCostCount}/41`);
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptHighCostCount === 41 &&
      sweptPictureHighCostCount === 41 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      endpointsOk &&
      bindingTransition64To66Ok &&
      tieAt90Ok &&
      tie91To95Ok &&
      dynamicPicturesOk;

    // 4a. Set h = 95 and inspect all three option pictures without recording
    if (controlsReady) {
      await setHighCostInput(highCostInput, String(grading.pickTestHighCostC));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionSnapshot(region, false)).lines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectHighCostPreservedOk = true;
    let inspectPicturesReadableOk = true;

    const beforeInspect = await readEventLog(page);
    for (const picSpec of grading.pickTestPictures) {
      const container = pictureContainers.get(picSpec.label) ?? (await locateOptionPictureContainer(page, picSpec.label));
      if (!container) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:missing-group:${picSpec.label}`);
        continue;
      }
      await activateControl(container, useTouch);
      inspectedCount += 1;

      const pic = await readSvgLabelEvidence(container);
      const rawConsequenceText = await readConsequenceText(container, picSpec.label);
      const readableOk =
        pic.visible &&
        Boolean(pic.signature) &&
        pic.fitsViewport &&
        pic.minLabelPx !== null &&
        pic.minLabelPx >= grading.minPictureLabelPx &&
        pic.clippedLabelCount === 0 &&
        pic.overlappingLabelCount === 0 &&
        verifyPictureMetrics(pic.visibleLabelText, picSpec) &&
        verifyPictureConsequence(rawConsequenceText, picSpec, pic.visibleLabelText);
      if (!readableOk) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:picture-unreadable:${picSpec.label}`);
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeInspect.picks.length || (await hasAnswerConfirmation(page))) {
        inspectNoRecordOk = false;
      }
      if (controlsReady && (await highCostInput.inputValue()) !== String(grading.pickTestHighCostC)) {
        inspectHighCostPreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectHighCostPreservedOk) reasons.push("inspect:high-cost-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectHighCostPreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At h = 95 verify body-level digits 1-3 move actual DOM focus and selection without recording and Enter records nothing
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let highCostPreservedOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.length === 3 && choiceLocators.every((el): el is Locator => el !== null)) {
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      });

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

      highCostPreservedOk = !controlsReady || (await highCostInput.inputValue()) === String(grading.pickTestHighCostC);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!highCostPreservedOk) reasons.push("digits:high-cost-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && highCostPreservedOk;

    // 5. Labelled one-step Pick once at h = 95, confirmation, and Undo preserving h = 95 + active recommendation
    let highCostPreservedAfterUndoOk = true;
    let activeRecommendationAfterUndoOk = true;

    const choiceStep = await gradeCapacityPickUndo(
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

        let highCostKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valH = await highCostInput.inputValue();
          const snapAfter = await readRegionSnapshot(region, false);
          const baselineLineAfter = snapAfter.lines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
          const winnerLineAfter = snapAfter.lines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

          highCostKept =
            valH === String(grading.pickTestHighCostC) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineHighCostC,
              grading.gradingKey.truth.recommended,
              grading.baselineWinnerWorstRegret,
            ) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            grading.pickTestHighCostC,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedWinnerWorstRegret,
          );
        }

        if (!highCostKept) {
          highCostPreservedAfterUndoOk = false;
          reasons.push(`undo-lost-high-cost:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && highCostKept && activeRecCorrect;
      },
    );
    const choiceSteps = [choiceStep];

    const choicesPassed =
      choiceSteps.length === 1 &&
      choiceSteps.every((s) => s.ok) &&
      highCostPreservedAfterUndoOk &&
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
        steps: scenarioSteps,
        sweptHighCostCount,
        sweptPictureHighCostCount,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        endpointsOk,
        bindingTransition64To66Ok,
        tieAt90Ok,
        tie91To95Ok,
        strictWrongHs,
        incompleteTieHs,
        wrongDisplayedRegretHs,
        wrongTableHs,
        wrongWinnerIdentityHs,
        wrongWinnerHs,
        wrongMarkedWinnerHs,
        wrongPictureHs,
        wrongTieHs,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        highCostPreservedOk: inspectHighCostPreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        highCostPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        highCostPreservedAfterUndoOk,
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

export async function gradeCapacityPlanFirstPresetActivation(
  page: Page,
  grading: CapacityPlanGradingSpec,
  options: CapacityPlanFirstPresetOptions,
): Promise<CapacityPlanFirstPresetReport> {
  const step = grading.scenarioSteps.find((s) => s.highCostC === options.highCostC);
  if (
    !step ||
    options.highCostC === grading.baselineHighCostC ||
    !grading.presetHighCosts.includes(options.highCostC)
  ) {
    throw new Error(`No non-default capacity-plan preset step configured for h = ${options.highCostC}`);
  }
  const defaultStep = grading.scenarioSteps.find((s) => s.highCostC === grading.baselineHighCostC);
  if (!defaultStep) {
    throw new Error(`No default capacity-plan scenario step configured for h = ${grading.baselineHighCostC}`);
  }

  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

  await installEventListeners(page);
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.capacityPlan.firstPresetPointer");
    const doc = document as unknown as Record<symbol, unknown>;
    const types: string[] = [];
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.isTrusted) types.push(ev.pointerType);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    doc[sym] = { types, onPointerDown };
  });

  try {
    const initialScroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const { region, highCostInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetHighCosts,
      grading.baselineHighCostC,
    );
    const presetBtn = presetButtons.get(options.highCostC);
    if (!controlsReady || !presetBtn) {
      throw new Error(`Missing visible capacity-plan preset control for h = ${options.highCostC}`);
    }

    const [initialInputValue, initialSnapshot, beforeLog] = await Promise.all([
      highCostInput.inputValue(),
      readRegionSnapshot(region, false),
      readEventLog(page),
    ]);

    const initialBaselineLine = initialSnapshot.lines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
    const initialWinnerLine = initialSnapshot.lines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

    const initialDefaultOk =
      initialInputValue === String(grading.baselineHighCostC) &&
      baselineLineMatches(
        initialBaselineLine,
        grading.baselineHighCostC,
        grading.gradingKey.truth.recommended,
        grading.baselineWinnerWorstRegret,
      ) &&
      winnerLineMatches(
        initialWinnerLine,
        defaultStep.highCostC,
        optionLabels,
        defaultStep.expectedWinners,
        defaultStep.expectedWinnerWorstRegret,
      ) &&
      verifyCapacityPlanTable(initialSnapshot.tableRows, defaultStep.expectedRows) &&
      initialSnapshot.markedRows.readable &&
      sameStringSet(initialSnapshot.markedRows.labels, defaultStep.expectedWinners);
    if (!initialDefaultOk) reasons.push("first-activation:not-fresh-default");

    const effect = await checkFirstActivationVisibleEffect({
      control: presetBtn,
      expectedConsequence: options.expectedConsequence,
      useTouch,
    });

    const isTie = step.expectedWinners.length > 1;
    const checkDistinct = isTie && step.expectedWinners.length < step.expectedRows.length;

    const [scrollAfter, inputValueAfter, snapshotAfter, afterLog, trustedPointerTypes] = await Promise.all([
      page.evaluate(() => ({ x: window.scrollX, y: window.scrollY })),
      highCostInput.inputValue(),
      readRegionSnapshot(region, checkDistinct),
      readEventLog(page),
      page.evaluate(() => {
        const sym = Symbol.for("cc.ui.capacityPlan.firstPresetPointer");
        const doc = document as unknown as Record<symbol, { types: string[] } | undefined>;
        return [...(doc[sym]?.types ?? [])];
      }),
    ]);

    const baselineLineAfter = snapshotAfter.lines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
    const winnerLineAfter = snapshotAfter.lines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";
    const activeWinnersAfter = extractWinnerLineOptions(winnerLineAfter, optionLabels);
    const markedWinnerLabelsAfter = [...snapshotAfter.markedRows.labels];
    const [baselineEl, activeEl] = await Promise.all([
      locateRegionLineElement(region, baselineLineAfter),
      locateRegionLineElement(region, winnerLineAfter),
    ]);

    const noScrollOk =
      initialScroll.x === 0 && initialScroll.y === 0 && scrollAfter.x === 0 && scrollAfter.y === 0;
    if (!noScrollOk) reasons.push("first-activation:scrolled");

    const inputSyncedOk = inputValueAfter === String(step.highCostC);
    if (!inputSyncedOk) reasons.push(`first-activation:input-mismatch:${step.key}`);

    const baselineOk = baselineLineMatches(
      baselineLineAfter,
      grading.baselineHighCostC,
      grading.gradingKey.truth.recommended,
      grading.baselineWinnerWorstRegret,
    );
    if (!baselineOk) reasons.push(`first-activation:baseline-missing:${step.key}`);

    const displayedRegretsOk = verifyCapacityDisplayedRegrets(snapshotAfter.tableRows, step.expectedRows);
    const tableRegretsOk = verifyCapacityPlanTable(snapshotAfter.tableRows, step.expectedRows);
    if (!tableRegretsOk) reasons.push(`first-activation:table-regret-mismatch:${step.key}`);

    const matchedWinnerIdentityLine = winnerLineIdentityMatches(winnerLineAfter, optionLabels, step.expectedWinners);
    const matchedWinnerLine = winnerLineMatches(
      winnerLineAfter,
      step.highCostC,
      optionLabels,
      step.expectedWinners,
      step.expectedWinnerWorstRegret,
    );
    const markedRowsOk =
      step.expectedWinners.length > 0 &&
      snapshotAfter.markedRows.readable &&
      sameStringSet(snapshotAfter.markedRows.labels, step.expectedWinners);
    const markedRowsDistinctOk =
      markedRowsOk && checkDistinct ? snapshotAfter.markedRows.distinctFromOrdinary : markedRowsOk;
    const markedWinnerOk = isTie ? markedRowsDistinctOk : markedRowsOk;
    const winnerIdentityOk = matchedWinnerIdentityLine && markedRowsOk;

    let winnerOk = false;
    let tieOk = true;
    if (isTie) {
      tieOk = matchedWinnerLine && markedRowsOk && markedRowsDistinctOk;
      winnerOk = tieOk;
      if (!tieOk) {
        if (!matchedWinnerLine || !markedRowsOk) reasons.push(`first-activation:tie-mismatch:${step.key}`);
        if (markedRowsOk && !markedRowsDistinctOk) reasons.push(`first-activation:tie-row-not-distinct:${step.key}`);
      }
    } else {
      winnerOk = matchedWinnerLine && markedRowsOk;
      if (!winnerOk) reasons.push(`first-activation:winner-mismatch:${step.key}`);
    }

    const baselineActiveDistinctOk =
      baselineEl !== null && activeEl !== null ? await areElementsDistinct(baselineEl, activeEl) : false;
    if (!baselineActiveDistinctOk) reasons.push("first-activation:baseline-active-not-distinct");

    const activeReadoutText = activeEl ? normalizeSpace(await activeEl.innerText()) : "";
    const activeReadoutHasConsequence =
      activeEl !== null && activeReadoutText.includes(normalizeSpace(options.expectedConsequence));
    const activeReadoutInView = activeEl !== null ? await isLocatorInView(activeEl) : false;

    if (!effect.passed && effect.reason) {
      reasons.push(effect.reason);
    } else if (!activeReadoutHasConsequence) {
      reasons.push(`first-activation:active-readout-mismatch:${step.key}`);
    } else if (!activeReadoutInView) {
      reasons.push("consequence-out-of-view");
    }

    const noRecordOk =
      afterLog.picks.length === beforeLog.picks.length && !(await hasAnswerConfirmation(page));
    if (!noRecordOk) reasons.push("first-activation:recorded-during-explore");

    const passed =
      reasons.length === 0 &&
      effect.passed &&
      activeReadoutInView &&
      activeReadoutHasConsequence &&
      baselineActiveDistinctOk &&
      initialDefaultOk &&
      noScrollOk &&
      inputSyncedOk &&
      baselineOk &&
      tableRegretsOk &&
      displayedRegretsOk &&
      winnerIdentityOk &&
      winnerOk &&
      markedWinnerOk &&
      tieOk &&
      noRecordOk;

    return {
      highCostC: options.highCostC,
      initialScrollX: initialScroll.x,
      initialScrollY: initialScroll.y,
      scrollXAfter: scrollAfter.x,
      scrollYAfter: scrollAfter.y,
      initialInputValue,
      inputValueAfter,
      initialBaselineLine,
      initialWinnerLine,
      baselineLineAfter,
      winnerLineAfter,
      activeWinnersAfter,
      markedWinnerLabelsAfter,
      effect,
      activeReadoutInView,
      activeReadoutHasConsequence,
      baselineActiveDistinctOk,
      initialDefaultOk,
      inputSyncedOk,
      baselineOk,
      tableRegretsOk,
      displayedRegretsOk,
      winnerIdentityOk,
      winnerOk,
      markedWinnerOk,
      tieOk,
      noRecordOk,
      noScrollOk,
      trustedPointerTypes,
      reasons,
      passed,
    };
  } finally {
    await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.capacityPlan.firstPresetPointer");
      const doc = document as unknown as Record<
        symbol,
        { onPointerDown: (ev: PointerEvent) => void } | undefined
      >;
      const entry = doc[sym];
      if (!entry) return;
      document.removeEventListener("pointerdown", entry.onPointerDown, true);
      delete doc[sym];
    });
    await removeEventListeners(page);
  }
}
