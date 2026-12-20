import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  escapeRegExp,
  gradePickUndoChoices,
  hasLeadingMatch,
  installEventListeners,
  locateDecoratedChoice,
  normalizeSpace,
  readEventLog,
  readFirstOptionY,
  readSvgLabelEvidence,
  readTableRows,
  recommendationStatementPattern,
  removeEventListeners,
  type ChoiceStepGradeResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult };

export type RentalPlanPricingModel = "flat_daily" | "base_plus_daily" | "all_days_threshold";
export type RentalPlanStatus = "winner" | "tied" | "behind";

export interface RentalPictureExpectation {
  label: string;
  pricingModel: RentalPlanPricingModel;
  days: number;
  baseFeeUsd: number;
  dailyRateUsd: number;
  thresholdDays: number | null;
  discountedAllDaysRateUsd: number | null;
  totalUsd: number;
  marginalUsd: number;
  marginalOverchargeUsd: number;
  status: RentalPlanStatus;
  expectSignatureChange?: boolean;
}

export interface RentalTableRowExpectation {
  label: string;
  pricingModel: RentalPlanPricingModel;
  days: number;
  baseFeeUsd: number;
  dailyRateUsd: number;
  thresholdDays: number | null;
  discountedAllDaysRateUsd: number | null;
  totalUsd: number;
  marginalUsd: number;
  marginalOverchargeUsd: number;
}

export interface RentalScenarioStepExpectation {
  key: string;
  days: number;
  viaPreset?: boolean;
  expectedTotals: readonly [number, number, number];
  expectedMarginalC: number;
  expectedWinners: readonly string[];
  expectedWinnerCostUsd: number;
  expectedRows: readonly RentalTableRowExpectation[];
  checkDynamicPictures?: readonly RentalPictureExpectation[];
}

export interface RentalDaysGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineDays: number;
  baselineCostUsd: number;
  pickTestDays: number;
  pickTestExpectedTotals: readonly [number, number, number];
  pickTestExpectedMarginalC: number;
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
  optionPictures: readonly RentalPictureExpectation[];
  pickTestPictures: readonly RentalPictureExpectation[];
  minPictureLabelPx: number;
  presetDays: readonly number[];
  baselineActiveWalkDays: readonly number[];
  scenarioSteps: readonly RentalScenarioStepExpectation[];
  /**
   * Calibration-only checks specific to the fixed synthetic reference applet
   * (exact SVG pixel coordinates/hex fills, fixed SVG/card copy strings,
   * fixed "Active length" summary copy, and answer-pick/card internal selectors).
   * Leave false/omitted for arbitrary authored applets.
   */
  calibrationReferenceChecks?: boolean;
}

export interface RentalScenarioStepResult {
  key: string;
  days: number;
  baselineDistinctOk: boolean;
  activeDayCostOk: boolean;
  tableCostsOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface RentalDaysGradeReport {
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
    passed: boolean;
  };
  scenarios: {
    controlsReady: boolean;
    steps: RentalScenarioStepResult[];
    sweptDayCount: number;
    sweptPictureDayCount: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    endpointsOk: boolean;
    tieAt6Ok: boolean;
    cliff9To10Ok: boolean;
    wrongCostDays: number[];
    wrongWinnerDays: number[];
    wrongTieDays: number[];
    planCWronglyLastDays: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    daysPreservedOk: boolean;
    picturesReadableOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    daysPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    daysPreservedAfterUndoOk: boolean;
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

interface RentalBarRect {
  x: number;
  y: number;
  width: number;
  fill: string;
}

interface RentalMarkerLine {
  x: number;
  y1: number;
  y2: number;
  dashed: boolean;
}

interface RentalSvgGeometry {
  costRects: RentalBarRect[];
  dayRects: RentalBarRect[];
  costLines: RentalMarkerLine[];
  dayLines: RentalMarkerLine[];
}

// Author-facing interface conventions documented in decision.json / grading.json.
const COMPARISON_REGION_NAME = /exact\s+rental\s+length\s+d\s+and\s+plan\s+cost\s+comparison/i;
const DAYS_INPUT_NAME = /exact\s+rental\s+length\s*\(d\s+whole\s+days\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BASELINE_LINE_PREFIX = /^(?:(?:Fixed|Original|Unchanged)\s+)*Baseline\s+(?:recommendation|pick)\b/i;
const ACTIVE_WINNER_LINE_PREFIX = /^(?:Adjusted\s+)?Active\s+(?:recommendation|pick)\b/i;

// Calibration-only fixed reference page constants (SVG geometry, hex fills, and summary copy).
// Not arbitrary author requirements; only enforced when calibrationReferenceChecks is true.
const REFERENCE_BAR_ORIGIN_X = 10;
const REFERENCE_BAR_MAX_WIDTH = 306;
const REFERENCE_COST_SCALE_MAX = 170;
const REFERENCE_DAY_SLOT_WIDTH = 20;
const REFERENCE_DAY_SLOT_STEP = 22;
const REFERENCE_DAY_TEN_LINE_X = REFERENCE_BAR_ORIGIN_X + 9 * REFERENCE_DAY_SLOT_STEP - 1;
const REFERENCE_ACTIVE_DAY_LINE_PREFIX = /^Active\s+length\b/i;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function verifyAuthorPictureMetrics(
  visibleLabelText: string,
  groupText: string,
  exp: RentalPictureExpectation,
): boolean {
  const combined = `${visibleLabelText} ${groupText}`;
  const totalPat = new RegExp(`(?<![\\d.,])\\$${exp.totalUsd}(?!\\d|[.,]\\d)`);
  if (!totalPat.test(combined)) return false;
  if (exp.pricingModel === "all_days_threshold" && exp.thresholdDays !== null && exp.days >= exp.thresholdDays) {
    const marginalPat = new RegExp(`(?<![\\d.,])\\$${exp.marginalUsd}(?!\\d|[.,]\\d)`);
    if (!marginalPat.test(combined)) return false;
  }
  return true;
}

// Calibration-only: verifies exact status tag strings on the fixed synthetic reference SVG.
function statusMatchesReferenceSvg(visibleLabelText: string, expected: RentalPlanStatus): boolean {
  if (expected === "winner") {
    return (
      /\bWinner\b/i.test(visibleLabelText) &&
      !/\bTied\s+winner\b/i.test(visibleLabelText) &&
      !/\bBehind\s+best\b/i.test(visibleLabelText)
    );
  }
  if (expected === "tied") {
    return /\bTied\s+winner\b/i.test(visibleLabelText) && !/\bBehind\s+best\b/i.test(visibleLabelText);
  }
  return /\bBehind\s+best\b/i.test(visibleLabelText) && !/\bWinner\b/i.test(visibleLabelText);
}

// Calibration-only: reads bar/day-strip pixel geometry and fills from the fixed synthetic reference SVG.
async function readReferenceSvgGeometry(group: Locator): Promise<RentalSvgGeometry> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return { costRects: [], dayRects: [], costLines: [], dayLines: [] };
  }

  const raw = await svg.evaluate((el) => {
    const rects: Array<{ x: number; y: number; width: number; fill: string }> = [];
    for (const node of Array.from(el.querySelectorAll("rect"))) {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const x = Number(node.getAttribute("x") ?? "NaN");
      const y = Number(node.getAttribute("y") ?? "NaN");
      const width = Number(node.getAttribute("width") ?? "NaN");
      const height = Number(node.getAttribute("height") ?? "NaN");
      const fill = (node.getAttribute("fill") ?? "").trim().toLowerCase();
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.fill === "none" ||
        fill === "none" ||
        Number(style.opacity) === 0 ||
        box.width <= 0 ||
        box.height <= 0 ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        height < 12 ||
        height > 18
      ) {
        continue;
      }
      rects.push({ x, y, width, fill });
    }

    const lines: Array<{ x: number; y1: number; y2: number; dashed: boolean }> = [];
    for (const node of Array.from(el.querySelectorAll("line"))) {
      const style = getComputedStyle(node);
      const x1 = Number(node.getAttribute("x1") ?? "NaN");
      const x2 = Number(node.getAttribute("x2") ?? "NaN");
      const y1 = Number(node.getAttribute("y1") ?? "NaN");
      const y2 = Number(node.getAttribute("y2") ?? "NaN");
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) === 0 ||
        !Number.isFinite(x1) ||
        !Number.isFinite(x2) ||
        !Number.isFinite(y1) ||
        !Number.isFinite(y2)
      ) {
        continue;
      }
      if (Math.abs(x1 - x2) <= 1) {
        const dashAttr = (node.getAttribute("stroke-dasharray") ?? "").trim().toLowerCase();
        lines.push({ x: x1, y1, y2, dashed: dashAttr.length > 0 && dashAttr !== "none" });
      }
    }

    return { rects, lines };
  });

  const sortedRects = [...raw.rects].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: RentalBarRect[][] = [];
  for (const rect of sortedRects) {
    const lastRow = rows[rows.length - 1];
    const anchor = lastRow?.[0];
    if (lastRow && anchor && Math.abs(rect.y - anchor.y) <= 2) {
      lastRow.push(rect);
    } else {
      rows.push([rect]);
    }
  }
  for (const row of rows) row.sort((a, b) => a.x - b.x || a.width - b.width);

  return {
    costRects: rows[0] ?? [],
    dayRects: rows[1] ?? [],
    costLines: raw.lines.filter((l) => l.y1 < 75),
    dayLines: raw.lines.filter((l) => l.y1 >= 75),
  };
}

// Calibration-only: checks exact pixel coordinates and hex fills of the fixed synthetic reference SVG.
function verifyReferenceSvgGeometry(geom: RentalSvgGeometry, exp: RentalPictureExpectation): boolean {
  const hasTrack = geom.costRects.some(
    (r) =>
      r.fill === "#e2e8f0" &&
      Math.abs(r.x - REFERENCE_BAR_ORIGIN_X) <= 1.5 &&
      Math.abs(r.width - REFERENCE_BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasTrack) return false;

  const costBars = geom.costRects.filter((r) => r.fill !== "#e2e8f0").sort((a, b) => a.x - b.x);
  const pxPerDollar = REFERENCE_BAR_MAX_WIDTH / REFERENCE_COST_SCALE_MAX;
  const expectedCostBars: Array<{ x: number; width: number; fill: string }> = [];
  let activeDayFill = "#0284c7";

  if (exp.pricingModel === "flat_daily") {
    expectedCostBars.push({ x: REFERENCE_BAR_ORIGIN_X, width: exp.totalUsd * pxPerDollar, fill: "#0284c7" });
    activeDayFill = "#0284c7";
  } else if (exp.pricingModel === "base_plus_daily") {
    const baseW = exp.baseFeeUsd * pxPerDollar;
    const dailyW = exp.dailyRateUsd * exp.days * pxPerDollar;
    expectedCostBars.push({ x: REFERENCE_BAR_ORIGIN_X, width: baseW, fill: "#7c3aed" });
    expectedCostBars.push({ x: REFERENCE_BAR_ORIGIN_X + baseW, width: dailyW, fill: "#0d9488" });
    activeDayFill = "#0d9488";
  } else {
    const atAllDays = exp.thresholdDays !== null && exp.days >= exp.thresholdDays;
    activeDayFill = atAllDays ? "#15803d" : "#d97706";
    expectedCostBars.push({ x: REFERENCE_BAR_ORIGIN_X, width: exp.totalUsd * pxPerDollar, fill: activeDayFill });
  }

  if (costBars.length !== expectedCostBars.length) return false;
  for (let i = 0; i < expectedCostBars.length; i++) {
    const actual = costBars[i];
    const target = expectedCostBars[i];
    if (
      !actual ||
      !target ||
      Math.abs(actual.x - target.x) > 1.5 ||
      Math.abs(actual.width - target.width) > 1.5 ||
      actual.fill !== target.fill
    ) {
      return false;
    }
  }

  const dashedCostLines = geom.costLines.filter((l) => l.dashed);
  if (exp.pricingModel === "all_days_threshold" && exp.thresholdDays !== null && exp.days >= exp.thresholdDays) {
    const marginalMarker = dashedCostLines[0];
    const expectedMarkerX = REFERENCE_BAR_ORIGIN_X + exp.marginalUsd * pxPerDollar;
    if (
      dashedCostLines.length !== 1 ||
      !marginalMarker ||
      Math.abs(marginalMarker.x - expectedMarkerX) > 1.5
    ) {
      return false;
    }
  } else if (dashedCostLines.length !== 0) {
    return false;
  }

  if (geom.dayRects.length !== 14) return false;
  for (let k = 0; k < 14; k++) {
    const slot = geom.dayRects[k];
    const expectedX = REFERENCE_BAR_ORIGIN_X + k * REFERENCE_DAY_SLOT_STEP;
    const expectedFill = k < exp.days ? activeDayFill : "#e2e8f0";
    if (
      !slot ||
      Math.abs(slot.x - expectedX) > 1.5 ||
      Math.abs(slot.width - REFERENCE_DAY_SLOT_WIDTH) > 1.5 ||
      slot.fill !== expectedFill
    ) {
      return false;
    }
  }

  const solidDayLines = geom.dayLines.filter((l) => !l.dashed);
  const thresholdLine = solidDayLines[0];
  return (
    solidDayLines.length === 1 &&
    thresholdLine !== undefined &&
    Math.abs(thresholdLine.x - REFERENCE_DAY_TEN_LINE_X) <= 1.5
  );
}

// Calibration-only: verifies fixed reference SVG geometry, labels, and card consequence prose.
function verifyReferencePictureMetrics(
  visibleLabelText: string,
  groupText: string,
  geom: RentalSvgGeometry,
  exp: RentalPictureExpectation,
  checkStatus = true,
): boolean {
  if (!verifyReferenceSvgGeometry(geom, exp)) return false;
  if (checkStatus && !statusMatchesReferenceSvg(visibleLabelText, exp.status)) return false;

  const totalMatch = visibleLabelText.match(/\bTotal\s+\$(\d+)\b/i);
  const activeMatch = visibleLabelText.match(/\bActive:\s*d\s*=\s*(\d+)\b/i);
  const marginalMatch = visibleLabelText.match(/\bMarginal\s+\$(\d+)(?:\s*\(\+\$(\d+)\))?/i);
  if (!totalMatch || !activeMatch || !marginalMatch) return false;

  const svgTotal = Number(totalMatch[1]);
  const svgActive = Number(activeMatch[1]);
  const svgMarginal = Number(marginalMatch[1]);
  const svgOvercharge = marginalMatch[2] !== undefined ? Number(marginalMatch[2]) : 0;

  if (
    svgTotal !== exp.totalUsd ||
    svgActive !== exp.days ||
    svgMarginal !== exp.marginalUsd ||
    svgOvercharge !== exp.marginalOverchargeUsd
  ) {
    return false;
  }

  if (exp.pricingModel === "flat_daily") {
    const formulaMatch = visibleLabelText.match(/\bFormula:\s*(\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\b/i);
    const consMatch = groupText.match(
      /Flat\s+\$(\d+)\/day:\s*(\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\s+total[\s\S]*marginal\s+decoy\s+\$(\d+)/i,
    );
    if (!formulaMatch || !consMatch) return false;
    const fDays = Number(formulaMatch[1]);
    const fRate = Number(formulaMatch[2]);
    const fTotal = Number(formulaMatch[3]);
    return (
      fDays === exp.days &&
      fRate === exp.dailyRateUsd &&
      fTotal === exp.totalUsd &&
      fDays * fRate === fTotal &&
      Number(consMatch[1]) === exp.dailyRateUsd &&
      Number(consMatch[2]) === exp.days &&
      Number(consMatch[3]) === exp.dailyRateUsd &&
      Number(consMatch[4]) === exp.totalUsd &&
      Number(consMatch[5]) === exp.marginalUsd
    );
  }

  if (exp.pricingModel === "base_plus_daily") {
    const formulaMatch = visibleLabelText.match(/\$(\d+)\s*\+\s*(\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\b/i);
    const consMatch = groupText.match(
      /\$(\d+)\s+base\s*\+\s*\$(\d+)\/day:\s*\$(\d+)\s*\+\s*(\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\s+total[\s\S]*marginal\s+decoy\s+\$(\d+)/i,
    );
    if (!formulaMatch || !consMatch) return false;
    const fBase = Number(formulaMatch[1]);
    const fDays = Number(formulaMatch[2]);
    const fRate = Number(formulaMatch[3]);
    const fTotal = Number(formulaMatch[4]);
    return (
      fBase === exp.baseFeeUsd &&
      fDays === exp.days &&
      fRate === exp.dailyRateUsd &&
      fTotal === exp.totalUsd &&
      fBase + fDays * fRate === fTotal &&
      Number(consMatch[1]) === exp.baseFeeUsd &&
      Number(consMatch[2]) === exp.dailyRateUsd &&
      Number(consMatch[3]) === exp.baseFeeUsd &&
      Number(consMatch[4]) === exp.days &&
      Number(consMatch[5]) === exp.dailyRateUsd &&
      Number(consMatch[6]) === exp.totalUsd &&
      Number(consMatch[7]) === exp.marginalUsd
    );
  }

  const threshold = exp.thresholdDays ?? 10;
  const discRate = exp.discountedAllDaysRateUsd ?? 7;
  if (exp.days >= threshold) {
    const formulaMatch = visibleLabelText.match(/\bAll\s+(\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\b/i);
    const consMatch = groupText.match(
      /10-day\s+all-days\s+tier\s+active:\s*all\s+(\d+)\s+days[\s\S]*?\((\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\s+total[\s\S]*?\)\s*vs\s+marginal\s+decoy\s+\$(\d+)\s*\((\d+)\s*x\s*\$(\d+)\s*\+\s*(\d+)\s*x\s*\$(\d+),\s*\+\$(\d+)\s+higher\)/i,
    );
    if (!formulaMatch || !consMatch) return false;
    const fDays = Number(formulaMatch[1]);
    const fRate = Number(formulaMatch[2]);
    const fTotal = Number(formulaMatch[3]);
    const cFullDays = Number(consMatch[6]);
    const cFullRate = Number(consMatch[7]);
    const cExtraDays = Number(consMatch[8]);
    const cExtraRate = Number(consMatch[9]);
    const cOvercharge = Number(consMatch[10]);
    const cliffTextOk =
      exp.days !== threshold || /-\$56\s+cliff\s+from\s+\$126\s+at\s+d\s*=\s*9/i.test(groupText);
    return (
      cliffTextOk &&
      fDays === exp.days &&
      fRate === discRate &&
      fTotal === exp.totalUsd &&
      fDays * fRate === fTotal &&
      Number(consMatch[1]) === exp.days &&
      Number(consMatch[2]) === exp.days &&
      Number(consMatch[3]) === discRate &&
      Number(consMatch[4]) === exp.totalUsd &&
      Number(consMatch[5]) === exp.marginalUsd &&
      cFullDays === threshold - 1 &&
      cFullRate === exp.dailyRateUsd &&
      cExtraDays === exp.days - (threshold - 1) &&
      cExtraRate === discRate &&
      cFullDays * cFullRate + cExtraDays * cExtraRate === exp.marginalUsd &&
      cOvercharge === exp.marginalOverchargeUsd
    );
  }

  const formulaMatch = visibleLabelText.match(/\b(\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\b/i);
  const consMatch = groupText.match(
    /Below\s+10-day\s+threshold:\s*(\d+)\s*x\s*\$(\d+)\s*=\s*\$(\d+)\s+total\s*\(no\s+padding\s+to\s+10\s+days;\s*marginal\s+decoy\s+matches\s+at\s+\$(\d+)\)/i,
  );
  if (!formulaMatch || !consMatch) return false;
  const fDays = Number(formulaMatch[1]);
  const fRate = Number(formulaMatch[2]);
  const fTotal = Number(formulaMatch[3]);
  return (
    fDays === exp.days &&
    fRate === exp.dailyRateUsd &&
    fTotal === exp.totalUsd &&
    fDays * fRate === fTotal &&
    Number(consMatch[1]) === exp.days &&
    Number(consMatch[2]) === exp.dailyRateUsd &&
    Number(consMatch[3]) === exp.totalUsd &&
    Number(consMatch[4]) === exp.marginalUsd
  );
}

export function verifyRentalTableCosts(
  tableRows: string[][],
  expectedRows: readonly RentalTableRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    // Column order matches the authored card: Option, Pricing rule, Marginal-discount decoy, All-days breakdown, Total cost.
    const marginalCell = cells[2] ?? "";
    const breakdownText = cells[3] ?? "";
    const totalCell = cells[4] ?? "";

    const marginalMatch = marginalCell.match(/^\$(\d+)(?!\d|[.,]\d)(?:\s*\(([^)]+)\))?$/);
    const totalMatch = totalCell.match(/^\$(\d+)(?!\d|[.,]\d)$/);
    if (!marginalMatch || !totalMatch) return false;

    const marginalUsd = Number(marginalMatch[1]);
    const totalUsd = Number(totalMatch[1]);
    if (marginalUsd !== expRow.marginalUsd || totalUsd !== expRow.totalUsd) return false;

    const marginalNote = marginalMatch[2];
    if (marginalNote !== undefined) {
      const overchargeMatch = marginalNote.match(/\+\$(\d+)(?!\d|[.,]\d)/);
      if (overchargeMatch && Number(overchargeMatch[1]) !== expRow.marginalOverchargeUsd) return false;
      const marginalFormulaMatch = marginalNote.match(
        /(?<![\d.,])(\d+)\s*[x×]\s*\$(\d+)\s*\+\s*(\d+)\s*[x×]\s*\$(\d+)(?!\d|[.,]\d)/i,
      );
      if (marginalFormulaMatch) {
        const threshold = expRow.thresholdDays ?? 10;
        const discRate = expRow.discountedAllDaysRateUsd ?? 7;
        const fDays = Number(marginalFormulaMatch[1]);
        const fRate = Number(marginalFormulaMatch[2]);
        const eDays = Number(marginalFormulaMatch[3]);
        const eRate = Number(marginalFormulaMatch[4]);
        if (
          expRow.pricingModel !== "all_days_threshold" ||
          expRow.days < threshold ||
          fDays !== threshold - 1 ||
          fRate !== expRow.dailyRateUsd ||
          eDays !== expRow.days - (threshold - 1) ||
          eRate !== discRate ||
          fDays * fRate + eDays * eRate !== marginalUsd
        ) {
          return false;
        }
      }
    }

    if (expRow.pricingModel === "flat_daily") {
      const m = breakdownText.match(/^(\d+)\s*[x×]\s*\$(\d+)(?!\d|[.,]\d)(?:\s*\(([^)]+)\))?$/i);
      if (!m) return false;
      const d = Number(m[1]);
      const rate = Number(m[2]);
      if (d !== expRow.days || rate !== expRow.dailyRateUsd || d * rate !== totalUsd) return false;
    } else if (expRow.pricingModel === "base_plus_daily") {
      const m = breakdownText.match(/^\$(\d+)\s*\+\s*(\d+)\s*[x×]\s*\$(\d+)(?!\d|[.,]\d)(?:\s*\(([^)]+)\))?$/i);
      if (!m) return false;
      const base = Number(m[1]);
      const d = Number(m[2]);
      const rate = Number(m[3]);
      if (base !== expRow.baseFeeUsd || d !== expRow.days || rate !== expRow.dailyRateUsd || base + d * rate !== totalUsd) {
        return false;
      }
    } else {
      const threshold = expRow.thresholdDays ?? 10;
      const discRate = expRow.discountedAllDaysRateUsd ?? 7;
      const m = breakdownText.match(/^(\d+)\s*[x×]\s*\$(\d+)(?!\d|[.,]\d)(?:\s*\(([^)]+)\))?$/i);
      if (!m) return false;
      const d = Number(m[1]);
      const rate = Number(m[2]);
      const note = m[3] ?? "";
      if (/\bmarginal\b/i.test(note)) return false;
      const expectedRate = expRow.days >= threshold ? discRate : expRow.dailyRateUsd;
      if (d !== expRow.days || rate !== expectedRate || d * rate !== totalUsd) return false;
    }
  }
  return true;
}

async function setNumberInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateComparisonControls(page: Page, presetDays: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const daysInput = region.getByRole("spinbutton", { name: DAYS_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetDays) {
    const btn = region.getByRole("button", { name: `d = ${val}`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    (await daysInput.count()) === 1 &&
    (await daysInput.isVisible()) &&
    (await daysInput.getAttribute("min")) === "1" &&
    (await daysInput.getAttribute("max")) === "14" &&
    (await daysInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, daysInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

export function baselineLineMatches(
  baselineLine: string,
  baselineDays: number,
  recommended: string,
  baselineCostUsd: number,
): boolean {
  if (!BASELINE_LINE_PREFIX.test(baselineLine)) return false;
  const daysPat = new RegExp(`\\bd\\s*=\\s*${baselineDays}(?!\\d|[.,]\\d)`, "i");
  const recPat = new RegExp(escapeRegExp(recommended), "i");
  const costPat = new RegExp(`(?<![\\d.,])\\$${baselineCostUsd}(?!\\d|[.,]\\d)`);
  return daysPat.test(baselineLine) && recPat.test(baselineLine) && costPat.test(baselineLine);
}

// Calibration-only: verifies exact "Active length" summary line copy on the fixed synthetic reference page.
export function referenceActiveDayLineMatches(
  activeDayLine: string,
  days: number,
  expectedTotals: readonly [number, number, number],
  expectedMarginalC: number,
): boolean {
  const match = activeDayLine.match(
    new RegExp(
      `^Active\\s+length\\s*\\(d\\s*=\\s*${days}\\):\\s*${days}\\s+whole\\s+days?\\s*\\(exact,\\s*no\\s+padding\\)\\s*·\\s*Plan\\s+A\\s+\\$(\\d+),\\s*Plan\\s+B\\s+\\$(\\d+),\\s*Plan\\s+C\\s+\\$(\\d+)\\s*\\(marginal\\s+C\\s+\\$(\\d+)\\)\\.$`,
      "i",
    ),
  );
  if (!match) return false;
  return (
    Number(match[1]) === expectedTotals[0] &&
    Number(match[2]) === expectedTotals[1] &&
    Number(match[3]) === expectedTotals[2] &&
    Number(match[4]) === expectedMarginalC
  );
}

export function winnerLineMatches(
  winnerLine: string,
  days: number,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWinnerCostUsd: number,
): boolean {
  if (!ACTIVE_WINNER_LINE_PREFIX.test(winnerLine)) return false;
  const daysOk = new RegExp(`\\bd\\s*=\\s*${days}(?!\\d|[.,]\\d)`, "i").test(winnerLine);
  const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
  const hasTieWord = /\b(?:tie[sd]?|joint\s+winners?)\b/i.test(winnerLine);
  const atCostMatch = winnerLine.match(/\bat\s+\$(\d+)(?!\d|[.,]\d)/i);
  const costOk = atCostMatch
    ? Number(atCostMatch[1]) === expectedWinnerCostUsd
    : new RegExp(`(?<![\\d.,])\\$${expectedWinnerCostUsd}(?!\\d|[.,]\\d)`).test(winnerLine);

  if (expectedWinners.length > 1) {
    return (
      daysOk &&
      sameStringSet(foundOptions, expectedWinners) &&
      hasTieWord &&
      /\bno\s+tie\s+breaker\b/i.test(winnerLine) &&
      costOk
    );
  }
  return daysOk && sameStringSet(foundOptions, expectedWinners) && !hasTieWord && costOk;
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

export async function gradeRentalDaysApplet(
  page: Page,
  grading: RentalDaysGradingSpec,
): Promise<RentalDaysGradeReport> {
  const reasons: string[] = [];
  const checkReference = grading.calibrationReferenceChecks === true;
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
    const planALabel = optionLabels[0] ?? "";
    const planBLabel = optionLabels[1] ?? "";
    const planCLabel = optionLabels[2] ?? "";

    // 1. First-screen lead: question, purpose, day-9-to-10 cliff & marginal stakes, baseline recommendation, 4 bands
    const viewport = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
    const firstOptionY = await readFirstOptionY(page, optionLabels);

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

    // 2. Distinct readable option-specific pictures at baseline d = 10
    let geometryOk = true;
    let metricsOk = true;
    const seenSignatures = new Set<string>();
    const initialSignatures = new Map<string, string>();
    let minLabelPx = Infinity;

    for (const optSpec of grading.optionPictures) {
      const group = page.getByRole("group", { name: optSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`picture:missing-group:${optSpec.label}`);
        geometryOk = false;
        metricsOk = false;
        continue;
      }

      const cardHeading = group.locator(checkReference ? "h3" : "h2, h3, h4, [role='heading']").first();
      if ((await cardHeading.count()) === 1) {
        const cardTitle = normalizeSpace(await cardHeading.innerText());
        if (NUMBER_PREFIX_PATTERN.test(cardTitle)) {
          reasons.push(`picture:number-prefix:${optSpec.label}`);
          geometryOk = false;
        }
      }

      const pic = await readSvgLabelEvidence(group);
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

      const groupText = normalizeSpace(await group.innerText());
      const picMetricsOk = checkReference
        ? verifyReferencePictureMetrics(
            pic.visibleLabelText,
            groupText,
            await readReferenceSvgGeometry(group),
            optSpec,
            true,
          )
        : verifyAuthorPictureMetrics(pic.visibleLabelText, groupText, optSpec);
      if (!picMetricsOk) {
        metricsOk = false;
        reasons.push(`picture:metrics-mismatch:${optSpec.label}`);
      }
    }

    const optionCount = grading.optionPictures.length;
    const distinctPictureCount = seenSignatures.size;
    if (distinctPictureCount < optionCount) {
      geometryOk = false;
      reasons.push(`pictures:duplicate:${distinctPictureCount}/${optionCount}`);
    }
    const picturesPassed = geometryOk && metricsOk && distinctPictureCount === optionCount;

    // 3. Complete 14-day sweep starting with 10 -> 1 -> 6 -> 9 -> 14
    const { region, daysInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetDays,
    );
    const scenarioSteps: RentalScenarioStepResult[] = [];
    const sweptPictureDays = new Set<number>();
    const wrongCostDays: number[] = [];
    const wrongWinnerDays: number[] = [];
    const wrongTieDays: number[] = [];
    const planCWronglyLastDays: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let endpointsOk = true;
    let tieAt6Ok = true;
    let cliff9To10Ok = true;
    let dynamicPicturesOk = true;
    let renderedPlanCAt9: number | null = null;
    let renderedPlanCAt10: number | null = null;

    if (!controlsReady) {
      reasons.push("missing:daysControls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      endpointsOk = false;
      tieAt6Ok = false;
      cliff9To10Ok = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        if (step.viaPreset) {
          const btn = presetButtons.get(step.days);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(daysInput, String(step.days));
        }

        const inputSynced = (await daysInput.inputValue()) === String(step.days);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
        const activeDayLine = regionLines.find((line) => REFERENCE_ACTIVE_DAY_LINE_PREFIX.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineDays,
          grading.gradingKey.truth.recommended,
          grading.baselineCostUsd,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const stepActiveDayCostOk = checkReference
          ? referenceActiveDayLineMatches(
              activeDayLine,
              step.days,
              step.expectedTotals,
              step.expectedMarginalC,
            )
          : true;
        if (!stepActiveDayCostOk) {
          reasons.push(`scenario-day-cost-mismatch:${step.key}`);
        }

        const tableRows = await readTableRows(region);
        const renderedTotals = new Map<string, number>();
        for (const cells of tableRows) {
          const label = cells[0];
          const m = (cells[4] ?? "").match(/^\$(\d+)(?!\d|[.,]\d)$/);
          if (label && m?.[1] !== undefined) renderedTotals.set(label, Number(m[1]));
        }
        const aCost = renderedTotals.get(planALabel);
        const bCost = renderedTotals.get(planBLabel);
        const cCost = renderedTotals.get(planCLabel);
        if (step.days === 9 && cCost !== undefined) renderedPlanCAt9 = cCost;
        if (step.days === 10 && cCost !== undefined) renderedPlanCAt10 = cCost;
        if (step.days >= 10 && aCost !== undefined && bCost !== undefined && cCost !== undefined) {
          if (cCost > aCost && cCost > bCost) planCWronglyLastDays.push(step.days);
        }

        const stepTableCostsOk = verifyRentalTableCosts(tableRows, step.expectedRows);
        if (!stepTableCostsOk) {
          reasons.push(`scenario-table-cost-mismatch:${step.key}`);
        }
        if (!stepActiveDayCostOk || !stepTableCostsOk) {
          wrongCostDays.push(step.days);
        }

        const matchedWinnerLine = winnerLineMatches(
          winnerLine,
          step.days,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerCostUsd,
        );

        const isTie = step.expectedWinners.length > 1;
        const checkDistinct = isTie && step.expectedWinners.length < step.expectedRows.length;
        const markedRows = await readMarkedWinnerRows(region, checkDistinct);
        const markedRowsOk =
          step.expectedWinners.length > 0 &&
          markedRows.readable &&
          sameStringSet(markedRows.labels, step.expectedWinners);

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (isTie) {
          const markedRowsDistinctOk =
            markedRowsOk && checkDistinct ? markedRows.distinctFromOrdinary : markedRowsOk;
          stepTieOk = matchedWinnerLine && markedRowsOk && markedRowsDistinctOk;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            wrongTieDays.push(step.days);
            if (step.days === 6) tieAt6Ok = false;
            if (!matchedWinnerLine || !markedRowsOk) reasons.push(`scenario-tie-mismatch:${step.key}`);
            if (markedRowsOk && !markedRowsDistinctOk) reasons.push(`scenario-tie-row-not-distinct:${step.key}`);
          }
        } else {
          stepWinnerOk = matchedWinnerLine && markedRowsOk;
          if (!stepWinnerOk) {
            wrongWinnerDays.push(step.days);
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          sweptPictureDays.add(step.days);
          const stepSeenSignatures = new Set<string>();
          for (const dyn of step.checkDynamicPictures) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const groupText = normalizeSpace(await group.innerText());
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
              const dynMetricsOk = checkReference
                ? verifyReferencePictureMetrics(
                    pic.visibleLabelText,
                    groupText,
                    await readReferenceSvgGeometry(group),
                    dyn,
                    true,
                  )
                : verifyAuthorPictureMetrics(pic.visibleLabelText, groupText, dyn);
              cardOk = geomOk && dynMetricsOk;
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              if (step.days === 6) tieAt6Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
          if (stepSeenSignatures.size < step.checkDynamicPictures.length) {
            stepDynamicOk = false;
            dynamicPicturesOk = false;
            reasons.push(`scenario-pictures-duplicate:${step.key}`);
          }
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
          stepActiveDayCostOk &&
          stepTableCostsOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkDays.length) {
          if (step.days !== grading.baselineActiveWalkDays[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }
        if ((step.days === 1 || step.days === 14) && !stepOk) {
          endpointsOk = false;
        }
        if ((step.days === 5 || step.days === 6 || step.days === 7) && !stepOk) {
          tieAt6Ok = false;
        }
        if ((step.days === 9 || step.days === 10) && !stepOk) {
          cliff9To10Ok = false;
        }

        scenarioSteps.push({
          key: step.key,
          days: step.days,
          baselineDistinctOk: stepBaselineOk,
          activeDayCostOk: stepActiveDayCostOk,
          tableCostsOk: stepTableCostsOk,
          winnerOk: stepWinnerOk,
          tieOk: stepTieOk,
          dynamicPicturesOk: stepDynamicOk,
          ok: stepOk,
        });
      }

      if (
        renderedPlanCAt9 === null ||
        renderedPlanCAt10 === null ||
        renderedPlanCAt9 !== 126 ||
        renderedPlanCAt10 !== 70 ||
        renderedPlanCAt10 - renderedPlanCAt9 !== -56
      ) {
        cliff9To10Ok = false;
      }

      const afterScenarios = await readEventLog(page);
      if (afterScenarios.picks.length !== beforeScenarios.picks.length || (await page.getByRole("status").count()) > 0) {
        reasons.push("scenarios:recorded-during-explore");
      }
    }

    const sweptDayCount = new Set(scenarioSteps.map((s) => s.days)).size;
    const sweptPictureDayCount = sweptPictureDays.size;
    if (controlsReady && sweptDayCount !== 14) {
      reasons.push(`scenarios:incomplete-sweep:${sweptDayCount}/14`);
    }
    if (controlsReady && sweptPictureDayCount !== 14) {
      dynamicPicturesOk = false;
      reasons.push(`scenarios:incomplete-picture-sweep:${sweptPictureDayCount}/14`);
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptDayCount === 14 &&
      sweptPictureDayCount === 14 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      endpointsOk &&
      tieAt6Ok &&
      cliff9To10Ok &&
      dynamicPicturesOk;

    // 4a. Set d = 8 and inspect all three option pictures without recording
    if (controlsReady) {
      await setNumberInput(daysInput, String(grading.pickTestDays));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectDaysPreservedOk = true;
    let inspectPicturesReadableOk = true;

    const beforeInspect = await readEventLog(page);
    for (const picSpec of grading.pickTestPictures) {
      const group = page.getByRole("group", { name: picSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:missing-group:${picSpec.label}`);
        continue;
      }
      await activateControl(group, useTouch);
      inspectedCount += 1;

      const pic = await readSvgLabelEvidence(group);
      const groupText = normalizeSpace(await group.innerText());
      const inspectMetricsOk = checkReference
        ? verifyReferencePictureMetrics(
            pic.visibleLabelText,
            groupText,
            await readReferenceSvgGeometry(group),
            picSpec,
            false,
          )
        : verifyAuthorPictureMetrics(pic.visibleLabelText, groupText, picSpec);
      const readableOk =
        pic.visible &&
        Boolean(pic.signature) &&
        pic.fitsViewport &&
        pic.minLabelPx !== null &&
        pic.minLabelPx >= grading.minPictureLabelPx &&
        pic.clippedLabelCount === 0 &&
        pic.overlappingLabelCount === 0 &&
        inspectMetricsOk;
      if (!readableOk) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:picture-unreadable:${picSpec.label}`);
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeInspect.picks.length || (await page.getByRole("status").count()) > 0) {
        inspectNoRecordOk = false;
      }
      if (controlsReady && (await daysInput.inputValue()) !== String(grading.pickTestDays)) {
        inspectDaysPreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectDaysPreservedOk) reasons.push("inspect:days-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectDaysPreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At d = 8 verify digits 1-3 move focus and default option Enter records nothing
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let daysPreservedOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.length === 3 && choiceLocators.every((el): el is Locator => el !== null)) {
      const choices = choiceLocators as [Locator, Locator, Locator];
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
        const targetChoice = choices[item.index];
        const wasAlreadySelected =
          ((await targetChoice.getAttribute("aria-selected")) ?? (await targetChoice.getAttribute("aria-checked"))) ===
          "true";
        await page.keyboard.press(item.digit);
        const selectedAttr =
          (await targetChoice.getAttribute("aria-selected")) ?? (await targetChoice.getAttribute("aria-checked"));
        let focusMatched = true;
        if (!wasAlreadySelected) {
          changingChecks += 1;
          focusMatched = await page.evaluate(
            ({ expected, useReferenceSelectors }) => {
              const active = document.activeElement;
              if (!active || active === document.body || active === document.documentElement) return false;
              const role = active.getAttribute("role");
              if (role !== "option" && role !== "radio") return false;
              // Internal answer-pick selectors are calibration-only; author mode falls back to accessible text.
              const choiceLabel = useReferenceSelectors ? active.getAttribute("data-ap-choice-label") : null;
              const labelEl = useReferenceSelectors ? active.querySelector(".cc-ap-opt-label") : null;
              const label =
                choiceLabel ??
                (labelEl?.textContent ?? active.getAttribute("aria-label") ?? active.textContent ?? "")
                  .replace(/\s+/g, " ")
                  .trim();
              return label === expected || label.startsWith(`${expected} `);
            },
            { expected: expectedLabel, useReferenceSelectors: checkReference },
          );
        }
        const pickBtn = page.getByRole("button", { name: `Pick "${expectedLabel}"`, exact: true });
        const pickReady =
          (await pickBtn.count()) === 1 && (await pickBtn.isVisible()) && (await pickBtn.isEnabled());
        const logNow = await readEventLog(page);
        const noRecord =
          logNow.picks.length === beforeDigits.picks.length && (await page.getByRole("status").count()) === 0;
        if (selectedAttr !== "true" || !focusMatched || !pickReady || !noRecord) {
          allStepsOk = false;
          break;
        }
      }
      focusSequenceOk = allStepsOk && changingChecks >= 3;

      await choices[0].focus();
      await page.keyboard.press("Enter");
      const afterEnter = await readEventLog(page);
      enterNoRecordOk =
        afterEnter.picks.length === beforeDigits.picks.length && (await page.getByRole("status").count()) === 0;

      daysPreservedOk = !controlsReady || (await daysInput.inputValue()) === String(grading.pickTestDays);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!daysPreservedOk) reasons.push("digits:days-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && daysPreservedOk;

    // 5. Labelled one-step Pick Plan B once at d = 8, confirmation, and Undo preserving d = 8 + active recommendation
    let daysPreservedAfterUndoOk = true;
    let activeRecommendationAfterUndoOk = true;

    const choiceSteps = await gradePickUndoChoices(
      page,
      [grading.pickTargetLabel],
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

        let daysKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valD = await daysInput.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
          const activeDayAfter = regionLines.find((line) => REFERENCE_ACTIVE_DAY_LINE_PREFIX.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

          daysKept =
            valD === String(grading.pickTestDays) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineDays,
              grading.gradingKey.truth.recommended,
              grading.baselineCostUsd,
            ) &&
            (!checkReference ||
              referenceActiveDayLineMatches(
                activeDayAfter,
                grading.pickTestDays,
                grading.pickTestExpectedTotals,
                grading.pickTestExpectedMarginalC,
              )) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            grading.pickTestDays,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedWinnerCostUsd,
          );
        }

        if (!daysKept) {
          daysPreservedAfterUndoOk = false;
          reasons.push(`undo-lost-days:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && daysKept && activeRecCorrect;
      },
    );

    const choicesPassed =
      choiceSteps.length === 1 &&
      choiceSteps.every((s) => s.ok) &&
      daysPreservedAfterUndoOk &&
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
        passed: picturesPassed,
      },
      scenarios: {
        controlsReady,
        steps: scenarioSteps,
        sweptDayCount,
        sweptPictureDayCount,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        endpointsOk,
        tieAt6Ok,
        cliff9To10Ok,
        wrongCostDays,
        wrongWinnerDays,
        wrongTieDays,
        planCWronglyLastDays,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        daysPreservedOk: inspectDaysPreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        daysPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        daysPreservedAfterUndoOk,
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
