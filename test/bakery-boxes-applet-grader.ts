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

export interface Ratio {
  num: number;
  den: number;
}

export type BakeryOptionStatus = "winner" | "tied" | "behind";

export interface BakeryPictureExpectation {
  label: string;
  peopleCount: number;
  rollsPerBox: number;
  priceUsd: number;
  boxes: number;
  totalRolls: number;
  servedRolls: number;
  extraRolls: number;
  actualCostUsd: number;
  unitPrice: Ratio;
  proratedCost: Ratio;
  gapCost: Ratio;
  status: BakeryOptionStatus;
}

export interface BakeryTableRowExpectation {
  label: string;
  rollsPerBox: number;
  priceUsd: number;
  unitPrice: Ratio;
  boxes: number;
  totalRolls: number;
  servedRolls: number;
  extraRolls: number;
  actualCostUsd: number;
  proratedCost: Ratio;
}

export interface BakeryScenarioStepExpectation {
  key: string;
  peopleCount: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerCostUsd: number;
  expectedRows: readonly BakeryTableRowExpectation[];
  checkDynamicPictures?: readonly BakeryPictureExpectation[];
}

export interface BakeryBoxesGradingSpec {
  gradingKey: DecisionGradingKey;
  baselinePeopleCount: number;
  baselineCostUsd: number;
  pickTestPeopleCount: number;
  pickTargetLabels?: readonly string[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    flipCaveat: readonly RegExp[];
  };
  optionPictures: readonly BakeryPictureExpectation[];
  minPictureLabelPx: number;
  presetPeopleCounts: readonly number[];
  scenarioSteps: readonly BakeryScenarioStepExpectation[];
}

export interface BakeryScenarioStepResult {
  key: string;
  peopleCount: number;
  baselineDistinctOk: boolean;
  headcountLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface BakeryBoxesGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    stakesOk: boolean;
    recommendationLeading: boolean;
    baselineDistinctionOk: boolean;
    flipCaveatOk: boolean;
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
    steps: BakeryScenarioStepResult[];
    tieAt25Ok: boolean;
    tieAt30Ok: boolean;
    flipOk: boolean;
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    headcountPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    headcountPreservedAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

interface BarRect {
  x: number;
  y: number;
  width: number;
  end: number;
}

const COMPARISON_REGION_NAME = /headcount\s+n\s+and\s+whole-box\s+bakery\s+comparison/i;
const PEOPLE_INPUT_NAME = /people\s+attending\s*\(n\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BAR_ORIGIN_X = 10;
const BAR_MAX_WIDTH = 306;
const ROLL_UNIT_PX = 6.9;
const BOX_GAP_PX = 6;
const COST_SCALE_MAX_USD = 60;

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

export function reduceRatio(num: number, den: number): Ratio {
  const g = gcd(num, den);
  return { num: num / g, den: den / g };
}

export function compareRatios(a: Ratio, b: Ratio): number {
  return a.num * b.den - b.num * a.den;
}

export function subRatios(a: Ratio, b: Ratio): Ratio {
  const g = gcd(a.den, b.den);
  return reduceRatio(a.num * (b.den / g) - b.num * (a.den / g), (a.den / g) * b.den);
}

export function parseUsdToRatio(text: string): Ratio | null {
  const match = text.trim().match(/^\$(\d+)(?:\.(\d+))?$/);
  if (!match || !match[1]) return null;
  const whole = Number(match[1]);
  const fracStr = match[2] ?? "";
  if (fracStr.length > 4) return null;
  const scale = 10 ** fracStr.length;
  const frac = fracStr.length > 0 ? Number(fracStr) : 0;
  return reduceRatio(whole * scale + frac, scale);
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: BakeryOptionStatus): boolean {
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

async function readBakeryBarRows(group: Locator): Promise<BarRect[][]> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) return [];

  const rects = await svg.evaluate((el) => {
    const found: Array<{ x: number; y: number; width: number; end: number }> = [];
    for (const node of Array.from(el.querySelectorAll("rect"))) {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const x = Number(node.getAttribute("x") ?? "NaN");
      const y = Number(node.getAttribute("y") ?? "NaN");
      const width = Number(node.getAttribute("width") ?? "NaN");
      const height = Number(node.getAttribute("height") ?? "NaN");
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.fill === "none" ||
        node.getAttribute("fill") === "none" ||
        Number(style.opacity) === 0 ||
        box.width <= 0 ||
        box.height <= 0 ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        height < 12 ||
        height > 20
      ) {
        continue;
      }
      found.push({ x, y, width, end: x + width });
    }
    return found;
  });

  const sorted = [...rects].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: BarRect[][] = [];
  for (const rect of sorted) {
    const lastRow = rows[rows.length - 1];
    const anchor = lastRow?.[0];
    if (lastRow && anchor && Math.abs(rect.y - anchor.y) <= 2) {
      lastRow.push(rect);
    } else {
      rows.push([rect]);
    }
  }
  for (const row of rows) row.sort((a, b) => a.x - b.x);
  return rows;
}

function verifyBakeryBars(rows: readonly BarRect[][], exp: BakeryPictureExpectation): boolean {
  if (rows.length !== 2) return false;
  const boxesRow = rows[0];
  const costRow = rows[1];
  if (!boxesRow || !costRow || boxesRow.length === 0) return false;

  const clusters: BarRect[][] = [];
  for (const rect of boxesRow) {
    const lastCluster = clusters[clusters.length - 1];
    const prev = lastCluster?.[lastCluster.length - 1];
    if (lastCluster && prev && rect.x - prev.end <= 2) {
      lastCluster.push(rect);
    } else {
      clusters.push([rect]);
    }
  }
  if (clusters.length !== exp.boxes) return false;

  const boxWidth = exp.rollsPerBox * ROLL_UNIT_PX;
  for (let b = 0; b < exp.boxes; b++) {
    const cluster = clusters[b];
    if (!cluster) return false;
    const expectedX = BAR_ORIGIN_X + b * (boxWidth + BOX_GAP_PX);
    const servedInBox = Math.max(0, Math.min(exp.rollsPerBox, exp.peopleCount - b * exp.rollsPerBox));
    const extraInBox = exp.rollsPerBox - servedInBox;
    const servedW = servedInBox * ROLL_UNIT_PX;
    const extraW = extraInBox * ROLL_UNIT_PX;

    if (extraInBox > 0) {
      const servedRect = cluster[0];
      const extraRect = cluster[1];
      if (
        cluster.length !== 2 ||
        !servedRect ||
        !extraRect ||
        Math.abs(servedRect.x - expectedX) > 1.5 ||
        Math.abs(servedRect.width - servedW) > 1.5 ||
        Math.abs(extraRect.x - (expectedX + servedW)) > 1.5 ||
        Math.abs(extraRect.width - extraW) > 1.5
      ) {
        return false;
      }
    } else {
      const fullRect = cluster[0];
      if (
        cluster.length !== 1 ||
        !fullRect ||
        Math.abs(fullRect.x - expectedX) > 1.5 ||
        Math.abs(fullRect.width - boxWidth) > 1.5
      ) {
        return false;
      }
    }
  }

  const hasTrack = costRow.some(
    (r) => Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 && Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasTrack) return false;

  const costBars = costRow.filter((r) => r.width < BAR_MAX_WIDTH - 1);
  const costBar = costBars[0];
  const expectedCostW = (exp.actualCostUsd * BAR_MAX_WIDTH) / COST_SCALE_MAX_USD;
  return (
    costBars.length === 1 &&
    costBar !== undefined &&
    Math.abs(costBar.x - BAR_ORIGIN_X) <= 1.5 &&
    Math.abs(costBar.width - expectedCostW) <= 1.5
  );
}

function verifyPictureMetrics(
  visibleLabelText: string,
  groupText: string,
  barRows: readonly BarRect[][],
  exp: BakeryPictureExpectation,
): boolean {
  if (!verifyBakeryBars(barRows, exp)) return false;
  if (!statusMatchesSvg(visibleLabelText, exp.status)) return false;

  const specMatch = visibleLabelText.match(/(\d+)\s+rolls\/box\s*·\s*\$(\d+)\/box/i);
  const boxesMatch = visibleLabelText.match(/(\d+)\s+box(?:es)?\s*=\s*(\d+)\s+rolls/i);
  const rollsMatch = visibleLabelText.match(/(\d+)\s+served\s*·\s*(\d+)\s+extra/i);
  const headcountMatch = visibleLabelText.match(/N\s*=\s*(\d+)\s*·\s*(\d+)\s+whole\s+box(?:es)?/i);
  const unitMatch = visibleLabelText.match(/Unit\s+(\$\d+(?:\.\d+)?)\/roll/i);
  const actualMatch = visibleLabelText.match(/Actual\s+\$(\d+)\s*\((\d+)\s*×\s*\$(\d+)\)/i);
  const proratedMatch = visibleLabelText.match(/Prorated\s+(\$\d+(?:\.\d+)?)/i);
  const gapMatch = visibleLabelText.match(/Gap\s+\+(\$\d+(?:\.\d+)?)/i);

  if (
    !specMatch ||
    !boxesMatch ||
    !rollsMatch ||
    !headcountMatch ||
    !unitMatch ||
    !actualMatch ||
    !proratedMatch ||
    !gapMatch
  ) {
    return false;
  }

  const unitRatio = parseUsdToRatio(unitMatch[1] ?? "");
  const proratedRatio = parseUsdToRatio(proratedMatch[1] ?? "");
  const gapRatio = parseUsdToRatio(gapMatch[1] ?? "");
  if (!unitRatio || !proratedRatio || !gapRatio) return false;

  const actualRatio = reduceRatio(exp.actualCostUsd, 1);
  const svgNumbersOk =
    Number(specMatch[1]) === exp.rollsPerBox &&
    Number(specMatch[2]) === exp.priceUsd &&
    Number(boxesMatch[1]) === exp.boxes &&
    Number(boxesMatch[2]) === exp.totalRolls &&
    Number(rollsMatch[1]) === exp.servedRolls &&
    Number(rollsMatch[2]) === exp.extraRolls &&
    Number(headcountMatch[1]) === exp.peopleCount &&
    Number(headcountMatch[2]) === exp.boxes &&
    compareRatios(unitRatio, exp.unitPrice) === 0 &&
    Number(actualMatch[1]) === exp.actualCostUsd &&
    Number(actualMatch[2]) === exp.boxes &&
    Number(actualMatch[3]) === exp.priceUsd &&
    compareRatios(proratedRatio, exp.proratedCost) === 0 &&
    compareRatios(gapRatio, exp.gapCost) === 0 &&
    compareRatios(subRatios(actualRatio, proratedRatio), gapRatio) === 0;

  if (!svgNumbersOk) return false;

  const consMatch = groupText.match(
    /(\d+)\s+whole\s+box(?:es)?\s*\((\d+)\s+rolls\s+at\s+\$(\d+)\s+each\s*=\s*(\d+)\s+rolls\):\s*(\d+)\s+served,\s*(\d+)\s+extra,\s*actual\s+cost\s+\$(\d+)\s*\(vs\s+(\$\d+(?:\.\d+)?)\s+prorated\s+at\s+(\$\d+(?:\.\d+)?)\/roll\)\./i,
  );
  if (!consMatch) return false;

  const cProrated = parseUsdToRatio(consMatch[8] ?? "");
  const cUnit = parseUsdToRatio(consMatch[9] ?? "");
  if (!cProrated || !cUnit) return false;

  return (
    Number(consMatch[1]) === exp.boxes &&
    Number(consMatch[2]) === exp.rollsPerBox &&
    Number(consMatch[3]) === exp.priceUsd &&
    Number(consMatch[4]) === exp.totalRolls &&
    Number(consMatch[5]) === exp.servedRolls &&
    Number(consMatch[6]) === exp.extraRolls &&
    Number(consMatch[7]) === exp.actualCostUsd &&
    compareRatios(cProrated, exp.proratedCost) === 0 &&
    compareRatios(cUnit, exp.unitPrice) === 0
  );
}

function verifyBakeryTableRows(tableRows: string[][], expectedRows: readonly BakeryTableRowExpectation[]): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    const specMatch = (cells[1] ?? "").match(/^(\d+)\s*\/\s*\$(\d+)\s*\((\$\d+(?:\.\d+)?)\/roll\)$/);
    const boxesMatch = (cells[2] ?? "").match(/^(\d+)\s+box(?:es)?$/);
    const rollsMatch = (cells[3] ?? "").match(/^(\d+)\s*\((\d+)\s+served,\s*(\d+)\s+extra\)$/);
    const costMatch = (cells[4] ?? "").match(/^\$(\d+)\s*\((\$\d+(?:\.\d+)?)\)$/);
    if (!specMatch || !boxesMatch || !rollsMatch || !costMatch) return false;

    const unitPrice = parseUsdToRatio(specMatch[3] ?? "");
    const proratedCost = parseUsdToRatio(costMatch[2] ?? "");
    if (!unitPrice || !proratedCost) return false;

    const boxes = Number(boxesMatch[1]);
    const totalRolls = Number(rollsMatch[1]);
    const servedRolls = Number(rollsMatch[2]);
    const extraRolls = Number(rollsMatch[3]);
    const actualCostUsd = Number(costMatch[1]);

    if (
      Number(specMatch[1]) !== expRow.rollsPerBox ||
      Number(specMatch[2]) !== expRow.priceUsd ||
      compareRatios(unitPrice, expRow.unitPrice) !== 0 ||
      boxes !== expRow.boxes ||
      totalRolls !== expRow.totalRolls ||
      servedRolls !== expRow.servedRolls ||
      extraRolls !== expRow.extraRolls ||
      servedRolls + extraRolls !== totalRolls ||
      boxes * expRow.rollsPerBox !== totalRolls ||
      actualCostUsd !== expRow.actualCostUsd ||
      boxes * expRow.priceUsd !== actualCostUsd ||
      compareRatios(proratedCost, expRow.proratedCost) !== 0
    ) {
      return false;
    }
  }
  return true;
}

async function setNumberInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateComparisonControls(page: Page, presetPeopleCounts: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const peopleInput = region.getByRole("spinbutton", { name: PEOPLE_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetPeopleCounts) {
    const btn = region.getByRole("button", { name: `N = ${val}`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    (await peopleInput.count()) === 1 &&
    (await peopleInput.isVisible()) &&
    (await peopleInput.getAttribute("min")) === "1" &&
    (await peopleInput.getAttribute("max")) === "32" &&
    (await peopleInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, peopleInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

function parseWinnerCostUsd(winnerLine: string): number | null {
  const match = winnerLine.match(/\bat\s+\$(\d+)\b/i);
  return match?.[1] ? Number(match[1]) : null;
}

export function baselineLineMatches(
  baselineLine: string,
  baselinePeopleCount: number,
  recommended: string,
  baselineCostUsd: number,
): boolean {
  const recPat = new RegExp(
    `^Baseline\\s+recommendation\\s*\\(N\\s*=\\s*${baselinePeopleCount}\\)[\\s\\S]*${escapeRegExp(recommended)}[\\s\\S]*\\$${baselineCostUsd}\\b(?![.,]\\d)`,
    "i",
  );
  return recPat.test(baselineLine);
}

function headcountLineMatches(headcountLine: string, peopleCount: number): boolean {
  const personWord = peopleCount === 1 ? "person" : "people";
  const rollWord = peopleCount === 1 ? "roll" : "rolls";
  return (
    new RegExp(`\\bN\\s*=\\s*${peopleCount}\\b`, "i").test(headcountLine) &&
    new RegExp(`\\b${peopleCount}\\s+${personWord}\\b`, "i").test(headcountLine) &&
    new RegExp(`\\b${peopleCount}\\s+${rollWord}\\b`, "i").test(headcountLine)
  );
}

export async function gradeBakeryBoxesApplet(
  page: Page,
  grading: BakeryBoxesGradingSpec,
): Promise<BakeryBoxesGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen purpose, question, 16->17 jump, baseline recommendation, and winner ranges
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

    let flipCaveatOk = true;
    for (const pat of grading.leadChecks.flipCaveat) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        flipCaveatOk = false;
        break;
      }
    }
    if (!flipCaveatOk) reasons.push("lead:missing-flip-caveat");

    const leadPassed =
      headingOk && purposeOk && stakesOk && recommendationLeading && baselineDistinctionOk && flipCaveatOk;

    // 2. Readable distinct whole-box pictures per bakery at baseline N = 17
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

      const cardHeading = group.locator("h3").first();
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

      const barRows = await readBakeryBarRows(group);
      const groupText = normalizeSpace(await group.innerText());
      if (!verifyPictureMetrics(pic.visibleLabelText, groupText, barRows, optSpec)) {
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

    // 3. Interactive headcount N sweep across boundaries and tie band
    const { region, peopleInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetPeopleCounts,
    );
    const scenarioSteps: BakeryScenarioStepResult[] = [];
    let tieAt25Ok = true;
    let tieAt30Ok = true;
    let flipOk = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:headcountControls");
      tieAt25Ok = false;
      tieAt30Ok = false;
      flipOk = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (const step of grading.scenarioSteps) {
        if (step.viaPreset) {
          const btn = presetButtons.get(step.peopleCount);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(peopleInput, String(step.peopleCount));
        }

        const inputSynced = (await peopleInput.inputValue()) === String(step.peopleCount);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
        const headcountLine = regionLines.find((line) => /^Active\s+headcount\b/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselinePeopleCount,
          grading.gradingKey.truth.recommended,
          grading.baselineCostUsd,
        );
        if (!stepBaselineOk) reasons.push(`scenario-baseline-missing:${step.key}`);

        const stepHeadcountLineOk = headcountLineMatches(headcountLine, step.peopleCount);
        if (!stepHeadcountLineOk) reasons.push(`scenario-headcount-mismatch:${step.key}`);

        const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
        const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
        const parsedCost = parseWinnerCostUsd(winnerLine);
        const costMatched = parsedCost !== null && parsedCost === step.expectedWinnerCostUsd;

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (step.expectedWinners.length > 1) {
          const winnerRows = region.locator("table tbody tr.is-winner");
          const winnerRowCount = await winnerRows.count();
          const markedWinnerLabels: string[] = [];
          let markedRowsReadable = true;
          for (let i = 0; i < winnerRowCount; i++) {
            const row = winnerRows.nth(i);
            if (!(await row.isVisible())) continue;
            const firstCell = row.locator("td, th").first();
            if ((await firstCell.count()) !== 1 || !(await firstCell.isVisible())) {
              markedRowsReadable = false;
              break;
            }
            markedWinnerLabels.push(normalizeSpace(await firstCell.innerText()));
          }
          const markedRowsOk = markedRowsReadable && sameStringSet(markedWinnerLabels, step.expectedWinners);
          stepTieOk = sameStringSet(foundOptions, step.expectedWinners) && hasTieWord && costMatched && markedRowsOk;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            if (step.peopleCount === 25) tieAt25Ok = false;
            if (step.peopleCount === 30) tieAt30Ok = false;
            reasons.push(`scenario-tie-mismatch:${step.key}`);
          }
        } else {
          stepWinnerOk = sameStringSet(foundOptions, step.expectedWinners) && !hasTieWord && costMatched;
          if (!stepWinnerOk) {
            flipOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        const tableRows = await readTableRows(region);
        const stepTableOk = verifyBakeryTableRows(tableRows, step.expectedRows);
        if (!stepTableOk) {
          flipOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          for (const dyn of step.checkDynamicPictures) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const barRows = await readBakeryBarRows(group);
              const groupText = normalizeSpace(await group.innerText());
              const geomOk =
                pic.visible &&
                Boolean(pic.signature) &&
                pic.clippedLabelCount === 0 &&
                pic.overlappingLabelCount === 0 &&
                pic.signature !== initialSignatures.get(dyn.label);
              cardOk = geomOk && verifyPictureMetrics(pic.visibleLabelText, groupText, barRows, dyn);
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              if (step.peopleCount === 25) tieAt25Ok = false;
              if (step.peopleCount === 30) tieAt30Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        scenarioSteps.push({
          key: step.key,
          peopleCount: step.peopleCount,
          baselineDistinctOk: stepBaselineOk,
          headcountLineOk: stepHeadcountLineOk,
          winnerOk: stepWinnerOk,
          tieOk: stepTieOk,
          tableOk: stepTableOk,
          dynamicPicturesOk: stepDynamicOk,
          ok:
            inputSynced &&
            stepBaselineOk &&
            stepHeadcountLineOk &&
            stepWinnerOk &&
            stepTieOk &&
            stepTableOk &&
            stepDynamicOk,
        });
      }

      const afterScenarios = await readEventLog(page);
      if (afterScenarios.picks.length !== beforeScenarios.picks.length || (await page.getByRole("status").count()) > 0) {
        reasons.push("scenarios:recorded-during-explore");
      }
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      scenarioSteps.every((s) => s.ok) &&
      tieAt25Ok &&
      tieAt30Ok &&
      flipOk &&
      dynamicPicturesOk;

    // 4. Digits 1-3 move actual target focus without recording (at N = 19) + Enter no-record
    if (controlsReady) {
      await setNumberInput(peopleInput, String(grading.pickTestPeopleCount));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => /^Active\s+recommendation\b/i.test(line)) ?? ""
      : "";

    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let headcountPreservedOk = false;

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
          focusMatched = await page.evaluate((expected) => {
            const active = document.activeElement;
            if (!active || active === document.body || active === document.documentElement) return false;
            const role = active.getAttribute("role");
            if (role !== "option" && role !== "radio") return false;
            const choiceLabel = active.getAttribute("data-ap-choice-label");
            const labelEl = active.querySelector(".cc-ap-opt-label");
            const label =
              choiceLabel ?? (labelEl?.textContent ?? active.textContent ?? "").replace(/\s+/g, " ").trim();
            return label === expected || label.startsWith(`${expected} `);
          }, expectedLabel);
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

      headcountPreservedOk = !controlsReady || (await peopleInput.inputValue()) === String(grading.pickTestPeopleCount);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!headcountPreservedOk) reasons.push("digits:headcount-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && headcountPreservedOk;

    // 5. Labelled one-step Pick and Undo across all three bakeries by default at N = 19, retaining N = 19
    let headcountPreservedAfterUndoOk = true;
    const pickTargetLabels =
      grading.pickTargetLabels && grading.pickTargetLabels.length > 0 ? grading.pickTargetLabels : optionLabels;

    const choiceSteps = await gradePickUndoChoices(page, pickTargetLabels, useTouch, reasons, async (label) => {
      const restoredChoices = await Promise.all(optionLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
      const allVisible = restoredChoices.length === optionLabels.length && restoredChoices.every((el) => el !== null);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();

      let headcountKept = true;
      if (controlsReady) {
        const inputVal = await peopleInput.inputValue();
        const regionLines = await readRegionLines(region);
        const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
        const headcountLineAfter = regionLines.find((line) => /^Active\s+headcount\b/i.test(line)) ?? "";
        const winnerLineAfter = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";
        headcountKept =
          inputVal === String(grading.pickTestPeopleCount) &&
          baselineLineMatches(
            baselineLineAfter,
            grading.baselinePeopleCount,
            grading.gradingKey.truth.recommended,
            grading.baselineCostUsd,
          ) &&
          headcountLineMatches(headcountLineAfter, grading.pickTestPeopleCount) &&
          winnerLineBeforePick.length > 0 &&
          winnerLineAfter === winnerLineBeforePick;
      }

      if (!headcountKept) {
        headcountPreservedAfterUndoOk = false;
        reasons.push(`undo-lost-headcount:${label}`);
      }
      const chooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
      return chooserOk && headcountKept;
    });

    const choicesPassed =
      choiceSteps.length === pickTargetLabels.length && choiceSteps.every((s) => s.ok) && headcountPreservedAfterUndoOk;

    const passed =
      reasons.length === 0 && leadPassed && picturesPassed && scenariosPassed && digitsPassed && choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        stakesOk,
        recommendationLeading,
        baselineDistinctionOk,
        flipCaveatOk,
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
        tieAt25Ok,
        tieAt30Ok,
        flipOk,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        headcountPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        headcountPreservedAfterUndoOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
