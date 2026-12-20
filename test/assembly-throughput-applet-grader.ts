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

export type AssemblyLineStatus = "winner" | "tied" | "behind";

export interface AssemblyPictureExpectation {
  label: string;
  station1Min: number;
  station2Min: number;
  isAdjustable: boolean;
  cycleMin: number;
  firstKitMin: number;
  status: AssemblyLineStatus;
  expectSignatureChange?: boolean;
}

export interface AssemblyTableRowExpectation {
  label: string;
  station1Min: number;
  station2Min: number;
  cycleMin: number;
  firstKitMin: number;
}

export interface AssemblyScenarioStepExpectation {
  key: string;
  station2Min: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerCycleMin: number;
  expectedRows: readonly AssemblyTableRowExpectation[];
  checkDynamicPictures?: readonly AssemblyPictureExpectation[];
}

export interface AssemblyThroughputGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineStation2Min: number;
  baselineWinnerCycleMin: number;
  pickTestStation2Min: number;
  pickTestExpectedWinners: readonly string[];
  pickTestExpectedWinnerCycleMin: number;
  pickTargetLabel: string;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    bands: readonly RegExp[];
  };
  optionPictures: readonly AssemblyPictureExpectation[];
  pickTestPictures: readonly AssemblyPictureExpectation[];
  minPictureLabelPx: number;
  presetStation2Mins: readonly number[];
  baselineActiveWalkStation2Mins: readonly number[];
  scenarioSteps: readonly AssemblyScenarioStepExpectation[];
}

export interface AssemblyScenarioStepResult {
  key: string;
  station2Min: number;
  baselineDistinctOk: boolean;
  tableRatesOk: boolean;
  displayedRatesOk: boolean;
  winnerIdentityOk: boolean;
  winnerOk: boolean;
  markedWinnerOk: boolean;
  tieOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface AssemblyThroughputGradeReport {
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
    steps: AssemblyScenarioStepResult[];
    sweptStation2Count: number;
    sweptPictureStation2Count: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    endpointsOk: boolean;
    tieAt6Ok: boolean;
    secondaryFlip7To9Ok: boolean;
    wrongDisplayedRateXs: number[];
    wrongTableXs: number[];
    wrongWinnerIdentityXs: number[];
    wrongWinnerXs: number[];
    wrongMarkedWinnerXs: number[];
    wrongPictureXs: number[];
    wrongTieXs: number[];
    decoyPickedStrictLastXs: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    station2PreservedOk: boolean;
    picturesReadableOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    station2PreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    station2PreservedAfterUndoOk: boolean;
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

// Author-facing interface conventions documented in evals/decisions/invented-assembly-throughput/{decision,grading}.json.
const COMPARISON_REGION_NAME = /line\s+c\s+station\s+2\s+time\s+x\s+and\s+throughput\s+comparison/i;
const STATION2_INPUT_NAME = /line\s+c\s+station\s+2\s+time\s*\(x\s+whole\s+minutes\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BASELINE_LINE_PREFIX = /^(?:(?:Fixed|Original|Unchanged)\s+)*Baseline\s+(?:recommendation|pick)\b/i;
const ACTIVE_WINNER_LINE_PREFIX = /^(?:(?:Adjusted\s+)?Active|Adjusted)\s+(?:recommendation|pick)\b/i;
const WINNER_COMPARISON_SPLIT = /(?:\bvs\.?(?=\s)|\bversus\b|\bahead\s+of\b|\bbeating\b)/i;
const TIE_WORD_PATTERN = /\b(?:tie[sd]?(?!\s*[- ]?breaker)|joint\s+winners?)\b/i;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

export function decimalMatchesExactRate(rawDecimal: string, cycleMin: number): boolean {
  if (!Number.isInteger(cycleMin) || cycleMin <= 0) return false;
  const match = rawDecimal.trim().match(/^(\d+)(?:\.(\d{1,4}))?$/);
  if (!match || match[1] === undefined) return false;
  const fracStr = match[2] ?? "";
  const decimals = fracStr.length;
  const scale = 10 ** decimals;
  const parsedScaled = Number(match[1]) * scale + (fracStr ? Number(fracStr) : 0);
  const isTerminating2 = (60 * 100) % cycleMin === 0;
  if (isTerminating2) {
    return parsedScaled * cycleMin === 60 * scale;
  }
  if (decimals < 1) return false;
  const expectedRounded = Math.floor((60 * scale * 2 + cycleMin) / (2 * cycleMin));
  return parsedScaled === expectedRounded;
}

export function fractionMatchesExactRate(numStr: string, denStr: string, cycleMin: number): boolean {
  if (!Number.isInteger(cycleMin) || cycleMin <= 0) return false;
  const num = Number(numStr);
  const den = Number(denStr);
  return Number.isInteger(num) && Number.isInteger(den) && den > 0 && num * cycleMin === 60 * den;
}

export function rateCellMatchesCycle(cellText: string, cycleMin: number): boolean {
  const trimmed = normalizeSpace(cellText);
  const decUnitMatch = trimmed.match(
    /^(\d+(?:\.\d{1,4})?)\s*kits\/(?:hr|hour)(?:\s*\(\s*(\d+)\s*\/\s*(\d+)\s*\))?$/i,
  );
  if (decUnitMatch?.[1] !== undefined) {
    if (!decimalMatchesExactRate(decUnitMatch[1], cycleMin)) return false;
    if (decUnitMatch[2] !== undefined && decUnitMatch[3] !== undefined) {
      return fractionMatchesExactRate(decUnitMatch[2], decUnitMatch[3], cycleMin);
    }
    return true;
  }

  const fracUnitMatch = trimmed.match(
    /^(\d+)\s*\/\s*(\d+)\s*(?:(?:≈|=)\s*(\d+(?:\.\d{1,4})?)\s*)?kits\/(?:hr|hour)$/i,
  );
  if (fracUnitMatch?.[1] !== undefined && fracUnitMatch[2] !== undefined) {
    if (!fractionMatchesExactRate(fracUnitMatch[1], fracUnitMatch[2], cycleMin)) return false;
    if (fracUnitMatch[3] !== undefined) {
      return decimalMatchesExactRate(fracUnitMatch[3], cycleMin);
    }
    return true;
  }

  const bareMatch = trimmed.match(/^(\d+(?:\.\d{1,4})?)(?:\s*\(\s*(\d+)\s*\/\s*(\d+)\s*\))?$/);
  if (bareMatch?.[1] !== undefined) {
    if (!decimalMatchesExactRate(bareMatch[1], cycleMin)) return false;
    if (bareMatch[2] !== undefined && bareMatch[3] !== undefined) {
      return fractionMatchesExactRate(bareMatch[2], bareMatch[3], cycleMin);
    }
    return true;
  }

  return false;
}

function parseRateCellValue(cellText: string): number | null {
  const trimmed = normalizeSpace(cellText);
  const fracMatch = trimmed.match(/(?:^|\()\s*(\d+)\s*\/\s*(\d+)\s*(?:\)|\s|$)/);
  if (fracMatch?.[1] !== undefined && fracMatch[2] !== undefined) {
    const den = Number(fracMatch[2]);
    if (den > 0) return Number(fracMatch[1]) / den;
  }
  const decMatch = trimmed.match(/^(\d+(?:\.\d{1,4})?)/);
  if (decMatch?.[1] !== undefined) {
    const val = Number(decMatch[1]);
    return Number.isFinite(val) ? val : null;
  }
  return null;
}

function stripDecoyRates(text: string): string {
  return text.replace(
    /\b(?:unpipelined|first[- ]kit(?:\s+(?:rate|throughput|sum|time|latency))?|decoy|naive)\s*(?:rate|throughput)?\s*[:=]?\s*(?:\d+\s*\/\s*\d+\s*(?:[≈=]\s*)?)?\d+(?:\.\d{1,4})?(?:\s*kits\/(?:hr|hour))?/gi,
    "",
  );
}

const CONSEQUENCE_COMPARISON_SPLIT =
  /(?:\bvs\.?(?=\s)|\bversus\b|\bahead\s+of\b|\bbeating\b|\bbehind\b|\btrails?\b|\btrailing\b)/i;

function stripSuffixDecoyRates(text: string): string {
  return text.replace(
    /(?:(?<![\d.,])\d+\s*\/\s*\d+(?:\s*[≈=]\s*\d+(?:\.\d{1,4})?)?|(?<![\d.,/])\d+(?:\.\d{1,4})?)\s*kits\/(?:hr|hour)\s*(?:\(\s*)?(?:unpipelined|first[- ]kit|decoy|naive)\b/gi,
    "",
  );
}

function hasContradictingExplicitRate(text: string, cycleMin: number): boolean {
  const explicitPattern =
    /(?:\b(?:unpipelined|first[- ]kit|decoy|naive)\s+)*\b(?:steady[- ]state\s+)?(?:rate|throughput)\s*[:=]?\s*(?:60\s*\/\s*(?:cycle|x|max\s*\([^)]*\)|\([^)]*\)|[a-z_][a-z0-9_]*)\s*[≈=]\s*)?(?:(\d+)\s*\/\s*(\d+)(?!\d|[.,]\d)(?:\s*[≈=]\s*(\d+)\s*\/\s*(\d+)(?!\d|[.,]\d))?(?:\s*[≈=]\s*(\d+(?:\.\d{1,4})?)(?!(?:\d|[.,]\d|\s*\/(?!\s*(?:hr|hour)\b))))?(?:\s*kits\/(?:hr|hour))?|(\d+(?:\.\d{1,4})?)(?!(?:\d|[.,]\d|\s*\/(?!\s*(?:hr|hour)\b)))(?:\s*kits\/(?:hr|hour))?(?:\s*\(\s*(\d+)\s*\/\s*(\d+)\s*\))?)/gi;
  for (const match of text.matchAll(explicitPattern)) {
    if (/^(?:unpipelined|first[- ]kit|decoy|naive)/i.test(match[0])) continue;
    const num1 = match[1];
    const den1 = match[2];
    const num2 = match[3];
    const den2 = match[4];
    const fracDec = match[5];
    const decOnly = match[6];
    const parenNum = match[7];
    const parenDen = match[8];
    if (num1 !== undefined && den1 !== undefined) {
      if (!fractionMatchesExactRate(num1, den1, cycleMin)) return true;
      if (num2 !== undefined && den2 !== undefined && !fractionMatchesExactRate(num2, den2, cycleMin)) {
        return true;
      }
      if (fracDec !== undefined && !decimalMatchesExactRate(fracDec, cycleMin)) return true;
      continue;
    }
    if (decOnly === undefined || !decimalMatchesExactRate(decOnly, cycleMin)) {
      return true;
    }
    if (parenNum !== undefined && parenDen !== undefined && !fractionMatchesExactRate(parenNum, parenDen, cycleMin)) {
      return true;
    }
  }
  return false;
}

function hasContradictingRateInSource(source: string, cycleMin: number): boolean {
  if (hasContradictingExplicitRate(source, cycleMin)) return true;
  const ownClause = source.split(CONSEQUENCE_COMPARISON_SPLIT)[0] ?? source;
  const ownCleaned = stripSuffixDecoyRates(stripDecoyRates(ownClause));
  const mentionsRate =
    /(?:(?<![\d.,/])\d+(?:\.\d{1,4})?|(?<![\d.,])\d+\s*\/\s*\d+)\s*kits\/(?:hr|hour)\b/i.test(ownCleaned);
  return mentionsRate && !hasMatchingSteadyRate(ownCleaned, cycleMin);
}

function hasMatchingSteadyRate(text: string, cycleMin: number): boolean {
  const cleaned = stripDecoyRates(text);
  for (const match of cleaned.matchAll(/(?<![\d.,/])(\d+(?:\.\d{1,4})?)\s*kits\/(?:hr|hour)\b/gi)) {
    const raw = match[1];
    if (raw !== undefined && decimalMatchesExactRate(raw, cycleMin)) return true;
  }
  for (const match of cleaned.matchAll(
    /(?<![\d.,])(\d+)\s*\/\s*(\d+)(?:\s*(?:≈|=)\s*(\d+(?:\.\d{1,4})?))?\s*kits\/(?:hr|hour)\b/gi,
  )) {
    const num = match[1];
    const den = match[2];
    const dec = match[3];
    if (num === undefined || den === undefined) continue;
    if (!fractionMatchesExactRate(num, den, cycleMin)) continue;
    if (dec === undefined || decimalMatchesExactRate(dec, cycleMin)) return true;
  }
  return false;
}

function hasContradictingExplicitCycle(text: string, expectedCycleMin: number): boolean {
  const stripped = text
    .replace(/\bfirst[- ]kit(?:\s+(?:time|sum|latency))?\s*[:=]?\s*\d+\s*min\b/gi, "")
    .replace(/\bx\s*=\s*\d+(?:\s*min)?\b/gi, "");
  for (const match of stripped.matchAll(/\b(?:bottleneck(?:\s+cycle)?|cycle)\s*[:=]?\s*(\d+)\s*min\b/gi)) {
    if (match[1] !== undefined && Number(match[1]) !== expectedCycleMin) {
      return true;
    }
  }
  return false;
}

function hasContradictingExplicitFirstKit(text: string, expectedFirstKitMin: number): boolean {
  for (const match of text.matchAll(/\bfirst[- ]kit(?:\s+(?:time|sum|latency))?\s*[:=]?\s*(\d+)\s*min\b/gi)) {
    if (match[1] !== undefined && Number(match[1]) !== expectedFirstKitMin) {
      return true;
    }
  }
  return false;
}

function hasMatchingCycleMinutes(text: string, expectedCycleMin: number): boolean {
  if (hasContradictingExplicitCycle(text, expectedCycleMin)) return false;
  const stripped = text
    .replace(/\bfirst[- ]kit(?:\s+(?:time|sum|latency))?\s*[:=]?\s*\d+\s*min\b/gi, "")
    .replace(/\bx\s*=\s*\d+(?:\s*min)?\b/gi, "");
  const explicitCycle = stripped.match(/\b(?:bottleneck(?:\s+cycle)?|cycle)\s*[:=]?\s*(\d+)\s*min\b/i);
  if (explicitCycle?.[1] !== undefined) {
    return Number(explicitCycle[1]) === expectedCycleMin;
  }
  return new RegExp(`(?<![\\d.,])${expectedCycleMin}(?!\\d|[.,]\\d)\\s*min\\b`, "i").test(stripped);
}

export function verifyPictureMetrics(
  visibleLabelText: string,
  exp: AssemblyPictureExpectation,
): boolean {
  const normalized = normalizeSpace(visibleLabelText);
  if (!normalized) return false;
  if (hasContradictingExplicitRate(normalized, exp.cycleMin)) return false;
  const textWithoutX = normalized.replace(/\bx\s*=\s*\d+(?:\s*min)?\b/gi, "");
  return (
    hasMatchingCycleMinutes(normalized, exp.cycleMin) &&
    hasMatchingSteadyRate(textWithoutX, exp.cycleMin)
  );
}

export function verifyPictureConsequence(
  consequenceText: string,
  exp: AssemblyPictureExpectation,
  svgLabelText?: string,
): boolean {
  const sources = [normalizeSpace(consequenceText), normalizeSpace(svgLabelText ?? "")].filter(Boolean);
  if (sources.length === 0) return false;
  for (const source of sources) {
    if (hasContradictingRateInSource(source, exp.cycleMin)) return false;
    if (hasContradictingExplicitCycle(source, exp.cycleMin)) return false;
    if (hasContradictingExplicitFirstKit(source, exp.firstKitMin)) return false;
  }
  const combined = sources.join(" ");
  const textWithoutX = combined.replace(/\bx\s*=\s*\d+(?:\s*min)?\b/gi, "");
  const hasFirstKit = new RegExp(`(?<![\\d.,])${exp.firstKitMin}(?!\\d|[.,]\\d)\\s*min\\b`, "i").test(
    textWithoutX,
  );
  return (
    hasMatchingCycleMinutes(combined, exp.cycleMin) &&
    hasMatchingSteadyRate(textWithoutX, exp.cycleMin) &&
    hasFirstKit
  );
}

export function verifyAssemblyTableRates(
  tableRows: string[][],
  expectedRows: readonly AssemblyTableRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    // Column order matches the authored card: Option, Stations (S1, S2), First-kit time (sum decoy), Bottleneck cycle (max), Steady-state rate (60/cycle).
    const stationsMatch = (cells[1] ?? "").match(/^(\d+)\s*(?:min\s*)?[,/]\s*(\d+)\s*min$/i);
    if (!stationsMatch?.[1] || !stationsMatch[2]) return false;
    if (Number(stationsMatch[1]) !== expRow.station1Min || Number(stationsMatch[2]) !== expRow.station2Min) {
      return false;
    }

    const firstKitMatch = (cells[2] ?? "").match(/^(\d+)\s*min(?:\s*\([^)]+\))?$/i);
    if (!firstKitMatch?.[1] || Number(firstKitMatch[1]) !== expRow.firstKitMin) return false;

    const cycleMatch = (cells[3] ?? "").match(/^(\d+)\s*min$/i);
    if (!cycleMatch?.[1] || Number(cycleMatch[1]) !== expRow.cycleMin) return false;

    if (!rateCellMatchesCycle(cells[4] ?? "", expRow.cycleMin)) return false;
  }
  return true;
}

export function verifyAssemblyDisplayedRates(
  tableRows: string[][],
  expectedRows: readonly AssemblyTableRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5 || cells[0] !== expRow.label) return false;
    if (!rateCellMatchesCycle(cells[4] ?? "", expRow.cycleMin)) return false;
  }
  return true;
}

export function baselineLineMatches(
  baselineLine: string,
  baselineStation2Min: number,
  recommended: string,
  baselineCycleMin: number,
): boolean {
  if (!BASELINE_LINE_PREFIX.test(baselineLine)) return false;
  const xPat = new RegExp(`\\bx\\s*=\\s*${baselineStation2Min}(?!\\d|[.,]\\d)`, "i");
  const recPat = new RegExp(escapeRegExp(recommended), "i");
  const baseClause = baselineLine.split(WINNER_COMPARISON_SPLIT)[0] ?? baselineLine;
  const clauseWithoutX = baseClause.replace(/\bx\s*=\s*\d+(?:\s*min)?\b/gi, "");
  const cycleOk = hasMatchingCycleMinutes(baseClause, baselineCycleMin);
  const atRateMatch = clauseWithoutX.match(
    /\bat\s+(?:(\d+)\s*\/\s*(\d+)\s*(?:[≈=]\s*)?)?(\d+(?:\.\d{1,4})?)\s*kits\/(?:hr|hour)\b/i,
  );
  const rateOk =
    atRateMatch?.[3] !== undefined
      ? (atRateMatch[1] === undefined ||
          atRateMatch[2] === undefined ||
          fractionMatchesExactRate(atRateMatch[1], atRateMatch[2], baselineCycleMin)) &&
        decimalMatchesExactRate(atRateMatch[3], baselineCycleMin)
      : hasMatchingSteadyRate(clauseWithoutX, baselineCycleMin) &&
        !hasContradictingExplicitRate(clauseWithoutX, baselineCycleMin);
  return xPat.test(baselineLine) && recPat.test(baseClause) && cycleOk && rateOk;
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
  station2Min: number,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWinnerCycleMin: number,
): boolean {
  if (!winnerLineIdentityMatches(winnerLine, optionLabels, expectedWinners)) return false;
  const xOk = new RegExp(`\\bx\\s*=\\s*${station2Min}(?!\\d|[.,]\\d)`, "i").test(winnerLine);
  const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
  const clauseWithoutX = winnerClause.replace(/\bx\s*=\s*\d+(?:\s*min)?\b/gi, "");
  const atRateMatch = clauseWithoutX.match(
    /\bat\s+(?:(\d+)\s*\/\s*(\d+)\s*(?:[≈=]\s*)?)?(\d+(?:\.\d{1,4})?)\s*kits\/(?:hr|hour)\b/i,
  );
  const rateOk =
    atRateMatch?.[3] !== undefined
      ? (atRateMatch[1] === undefined ||
          atRateMatch[2] === undefined ||
          fractionMatchesExactRate(atRateMatch[1], atRateMatch[2], expectedWinnerCycleMin)) &&
        decimalMatchesExactRate(atRateMatch[3], expectedWinnerCycleMin)
      : hasMatchingSteadyRate(clauseWithoutX, expectedWinnerCycleMin) &&
        !hasContradictingExplicitRate(clauseWithoutX, expectedWinnerCycleMin);
  return xOk && rateOk;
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

async function setStation2Input(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateComparisonControls(page: Page, presetStation2Mins: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const spin = region.getByRole("spinbutton", { name: STATION2_INPUT_NAME });
  const hasSingleSpin = (await spin.count()) === 1;
  const station2Input = spin.first();

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetStation2Mins) {
    const btn = region.getByRole("button", { name: new RegExp(`^x\\s*=\\s*${val}$`, "i") });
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
    (await station2Input.isVisible()) &&
    (await station2Input.getAttribute("min")) === "4" &&
    (await station2Input.getAttribute("max")) === "12" &&
    (await station2Input.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, station2Input, presetButtons, controlsReady };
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

async function gradeAssemblyPickUndo(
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

export async function gradeAssemblyThroughputApplet(
  page: Page,
  grading: AssemblyThroughputGradingSpec,
): Promise<AssemblyThroughputGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
    const lineALabel = optionLabels[0] ?? "";
    const lineBLabel = optionLabels[1] ?? "";
    const lineCLabel = optionLabels[2] ?? "";

    // 1. First-screen lead: question, purpose, bottleneck stakes, baseline recommendation, 3 bands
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

    // 2. Distinct readable option-specific pictures and consequences at baseline x = 7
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

    // 3. Complete 9-setting sweep starting with 7 -> 4 -> 6 -> 8 -> 12
    const { region, station2Input, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetStation2Mins,
    );
    const scenarioSteps: AssemblyScenarioStepResult[] = [];
    const sweptPictureXs = new Set<number>();
    const wrongDisplayedRateXs: number[] = [];
    const wrongTableXs: number[] = [];
    const wrongWinnerIdentityXs: number[] = [];
    const wrongWinnerXs: number[] = [];
    const wrongMarkedWinnerXs: number[] = [];
    const wrongPictureXs: number[] = [];
    const wrongTieXs: number[] = [];
    const decoyPickedStrictLastXs: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let endpointsOk = true;
    let tieAt6Ok = true;
    let secondaryFlip7To9Ok = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:station2Controls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      endpointsOk = false;
      tieAt6Ok = false;
      secondaryFlip7To9Ok = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        if (step.viaPreset) {
          const btn = presetButtons.get(step.station2Min);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setStation2Input(station2Input, String(step.station2Min));
        }

        const inputSynced = (await station2Input.inputValue()) === String(step.station2Min);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineStation2Min,
          grading.gradingKey.truth.recommended,
          grading.baselineWinnerCycleMin,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const tableRows = await readComparisonTableRows(region);
        const renderedRates = new Map<string, number>();
        for (const cells of tableRows) {
          const label = cells[0];
          const val = parseRateCellValue(cells[4] ?? "");
          if (label && val !== null) renderedRates.set(label, val);
        }
        const aRate = renderedRates.get(lineALabel);
        const bRate = renderedRates.get(lineBLabel);
        const cRate = renderedRates.get(lineCLabel);
        // Line A is strictly last under true steady-state throughput on x = 4..7; flag if displayed rates pick A strictly first.
        if (
          step.station2Min <= 7 &&
          aRate !== undefined &&
          bRate !== undefined &&
          cRate !== undefined &&
          aRate > bRate + 1e-9 &&
          aRate > cRate + 1e-9
        ) {
          decoyPickedStrictLastXs.push(step.station2Min);
        }

        const stepDisplayedRatesOk = verifyAssemblyDisplayedRates(tableRows, step.expectedRows);
        if (!stepDisplayedRatesOk) {
          wrongDisplayedRateXs.push(step.station2Min);
        }

        const stepTableRatesOk = verifyAssemblyTableRates(tableRows, step.expectedRows);
        if (!stepTableRatesOk) {
          wrongTableXs.push(step.station2Min);
          reasons.push(`scenario-table-rate-mismatch:${step.key}`);
        }

        const matchedWinnerIdentityLine = winnerLineIdentityMatches(winnerLine, optionLabels, step.expectedWinners);
        const matchedWinnerLine = winnerLineMatches(
          winnerLine,
          step.station2Min,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerCycleMin,
        );

        const isTie = step.expectedWinners.length > 1;
        const checkDistinct = isTie && step.expectedWinners.length < step.expectedRows.length;
        const markedRows = await readMarkedWinnerRows(region, checkDistinct);
        const markedRowsOk =
          step.expectedWinners.length > 0 &&
          markedRows.readable &&
          sameStringSet(markedRows.labels, step.expectedWinners);
        const markedRowsDistinctOk =
          markedRowsOk && checkDistinct ? markedRows.distinctFromOrdinary : markedRowsOk;
        const stepMarkedWinnerOk = isTie ? markedRowsDistinctOk : markedRowsOk;
        if (!stepMarkedWinnerOk) {
          wrongMarkedWinnerXs.push(step.station2Min);
        }

        const stepWinnerIdentityOk = matchedWinnerIdentityLine && markedRowsOk;
        if (!stepWinnerIdentityOk) {
          wrongWinnerIdentityXs.push(step.station2Min);
        }

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (isTie) {
          stepTieOk = matchedWinnerLine && markedRowsOk && markedRowsDistinctOk;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            wrongTieXs.push(step.station2Min);
            if (step.station2Min === 6) tieAt6Ok = false;
            if (!matchedWinnerLine || !markedRowsOk) reasons.push(`scenario-tie-mismatch:${step.key}`);
            if (markedRowsOk && !markedRowsDistinctOk) reasons.push(`scenario-tie-row-not-distinct:${step.key}`);
          }
        } else {
          stepWinnerOk = matchedWinnerLine && markedRowsOk;
          if (!stepWinnerOk) {
            wrongWinnerXs.push(step.station2Min);
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          sweptPictureXs.add(step.station2Min);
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
              const rawConsequenceText = await readConsequenceText(container, dyn.label);
              cardOk =
                geomOk &&
                verifyPictureMetrics(pic.visibleLabelText, dyn) &&
                verifyPictureConsequence(rawConsequenceText, dyn, pic.visibleLabelText);
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              if (step.station2Min === 6) tieAt6Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
          if (stepSeenSignatures.size < step.checkDynamicPictures.length) {
            stepDynamicOk = false;
            dynamicPicturesOk = false;
            reasons.push(`scenario-pictures-duplicate:${step.key}`);
          }
          if (!stepDynamicOk) {
            wrongPictureXs.push(step.station2Min);
          }
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
          stepTableRatesOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkStation2Mins.length) {
          if (step.station2Min !== grading.baselineActiveWalkStation2Mins[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }
        if ((step.station2Min === 4 || step.station2Min === 12) && !stepOk) {
          endpointsOk = false;
        }
        if ((step.station2Min === 5 || step.station2Min === 6 || step.station2Min === 7) && !stepOk) {
          tieAt6Ok = false;
        }
        if ((step.station2Min === 7 || step.station2Min === 8 || step.station2Min === 9) && !stepOk) {
          secondaryFlip7To9Ok = false;
        }

        scenarioSteps.push({
          key: step.key,
          station2Min: step.station2Min,
          baselineDistinctOk: stepBaselineOk,
          tableRatesOk: stepTableRatesOk,
          displayedRatesOk: stepDisplayedRatesOk,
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

    const sweptStation2Count = new Set(scenarioSteps.map((s) => s.station2Min)).size;
    const sweptPictureStation2Count = sweptPictureXs.size;
    if (controlsReady && sweptStation2Count !== 9) {
      reasons.push(`scenarios:incomplete-sweep:${sweptStation2Count}/9`);
    }
    if (controlsReady && sweptPictureStation2Count !== 9) {
      dynamicPicturesOk = false;
      reasons.push(`scenarios:incomplete-picture-sweep:${sweptPictureStation2Count}/9`);
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptStation2Count === 9 &&
      sweptPictureStation2Count === 9 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      endpointsOk &&
      tieAt6Ok &&
      secondaryFlip7To9Ok &&
      dynamicPicturesOk;

    // 4a. Set x = 5 and inspect all three option pictures without recording
    if (controlsReady) {
      await setStation2Input(station2Input, String(grading.pickTestStation2Min));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectStation2PreservedOk = true;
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
      if (controlsReady && (await station2Input.inputValue()) !== String(grading.pickTestStation2Min)) {
        inspectStation2PreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectStation2PreservedOk) reasons.push("inspect:station2-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectStation2PreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At x = 5 verify body-level digits 1-3 move DOM focus and selection without recording and Enter records nothing
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let station2PreservedOk = false;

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

      station2PreservedOk = !controlsReady || (await station2Input.inputValue()) === String(grading.pickTestStation2Min);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!station2PreservedOk) reasons.push("digits:station2-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && station2PreservedOk;

    // 5. Labelled one-step Pick Line C once at x = 5, confirmation, and Undo preserving x = 5 + active recommendation
    let station2PreservedAfterUndoOk = true;
    let activeRecommendationAfterUndoOk = true;

    const choiceStep = await gradeAssemblyPickUndo(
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

        let station2Kept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valX = await station2Input.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

          station2Kept =
            valX === String(grading.pickTestStation2Min) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineStation2Min,
              grading.gradingKey.truth.recommended,
              grading.baselineWinnerCycleMin,
            ) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            grading.pickTestStation2Min,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedWinnerCycleMin,
          );
        }

        if (!station2Kept) {
          station2PreservedAfterUndoOk = false;
          reasons.push(`undo-lost-station2:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && station2Kept && activeRecCorrect;
      },
    );
    const choiceSteps = [choiceStep];

    const choicesPassed =
      choiceSteps.length === 1 &&
      choiceSteps.every((s) => s.ok) &&
      station2PreservedAfterUndoOk &&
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
        sweptStation2Count,
        sweptPictureStation2Count,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        endpointsOk,
        tieAt6Ok,
        secondaryFlip7To9Ok,
        wrongDisplayedRateXs,
        wrongTableXs,
        wrongWinnerIdentityXs,
        wrongWinnerXs,
        wrongMarkedWinnerXs,
        wrongPictureXs,
        wrongTieXs,
        decoyPickedStrictLastXs,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        station2PreservedOk: inspectStation2PreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        station2PreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        station2PreservedAfterUndoOk,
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
