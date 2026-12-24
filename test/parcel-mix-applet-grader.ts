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

export type ParcelMethodStatus = "winner" | "tied" | "behind";

export interface ParcelMethodPictureExpectation {
  label: string;
  fragileSharePct: number;
  stdIntact: number;
  stdTrials: number;
  frgIntact: number;
  frgTrials: number;
  totalIntact: number;
  totalTrials: number;
  pilotFragilePct: number;
  stdRate: Ratio;
  frgRate: Ratio;
  pooledRate: Ratio;
  stdContrib: Ratio;
  frgContrib: Ratio;
  expectedRate: Ratio;
  status: ParcelMethodStatus;
}

export interface ParcelMixRowExpectation {
  label: string;
  stdIntact: number;
  stdTrials: number;
  stdRate: Ratio;
  frgIntact: number;
  frgTrials: number;
  frgRate: Ratio;
  totalIntact: number;
  totalTrials: number;
  pooledRate: Ratio;
  stdContrib: Ratio;
  frgContrib: Ratio;
  expectedRate: Ratio;
}

export interface ParcelMixScenarioStepExpectation {
  key: string;
  fragileSharePct: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerRate: Ratio;
  expectedRows: readonly ParcelMixRowExpectation[];
  checkDynamicPictures?: readonly ParcelMethodPictureExpectation[];
}

export interface ParcelMixGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineFragilePct: number;
  baselineExpectedRate: Ratio;
  pickTestFragilePct: number;
  pickTargetLabels?: readonly string[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    flipCaveat: readonly RegExp[];
  };
  optionPictures: readonly ParcelMethodPictureExpectation[];
  minPictureLabelPx: number;
  presetFragileShares: readonly number[];
  scenarioSteps: readonly ParcelMixScenarioStepExpectation[];
}

export interface ParcelMixScenarioStepResult {
  key: string;
  fragileSharePct: number;
  baselineDistinctOk: boolean;
  mixLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface ParcelMixGradeReport {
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
    steps: ParcelMixScenarioStepResult[];
    tieAt25Ok: boolean;
    tieAt50Ok: boolean;
    flipOk: boolean;
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    mixPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    mixPreservedAfterUndoOk: boolean;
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

const MIX_REGION_NAME = /upcoming\s+fragile\s+parcel\s+share\s+and\s+method\s+comparison/i;
const MIX_INPUT_NAME = /upcoming\s+fragile\s+parcel\s+share\s*\(%\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BAR_MAX_WIDTH = 306;
const BAR_ORIGIN_X = 10;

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

export function mulRatios(a: Ratio, b: Ratio): Ratio {
  return reduceRatio(a.num * b.num, a.den * b.den);
}

export function addRatios(a: Ratio, b: Ratio): Ratio {
  const g = gcd(a.den, b.den);
  return reduceRatio(a.num * (b.den / g) + b.num * (a.den / g), (a.den / g) * b.den);
}

export function compareRatios(a: Ratio, b: Ratio): number {
  return a.num * b.den - b.num * a.den;
}

export function parsePctToRatio(text: string): Ratio | null {
  const match = text.trim().match(/^(\d+)(?:\.(\d+))?%$/);
  if (!match || !match[1]) return null;
  const whole = Number(match[1]);
  const fracStr = match[2] ?? "";
  if (fracStr.length > 4) return null;
  const scale = 10 ** fracStr.length;
  const frac = fracStr.length > 0 ? Number(fracStr) : 0;
  return reduceRatio(whole * scale + frac, 100 * scale);
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: ParcelMethodStatus): boolean {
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

async function readMethodBarRows(group: Locator): Promise<BarRect[][]> {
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
        Number(style.opacity) === 0 ||
        box.width <= 0 ||
        box.height <= 0 ||
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(width) ||
        !Number.isFinite(height) ||
        height < 10 ||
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

function verifyMethodBars(rows: readonly BarRect[][], exp: ParcelMethodPictureExpectation): boolean {
  if (rows.length !== 2) return false;
  const pilotRow = rows[0];
  const contribRow = rows[1];
  if (!pilotRow || !contribRow || pilotRow.length !== 4) return false;

  const expectedPilotWidths = [
    (exp.stdIntact * BAR_MAX_WIDTH) / exp.totalTrials,
    ((exp.stdTrials - exp.stdIntact) * BAR_MAX_WIDTH) / exp.totalTrials,
    (exp.frgIntact * BAR_MAX_WIDTH) / exp.totalTrials,
    ((exp.frgTrials - exp.frgIntact) * BAR_MAX_WIDTH) / exp.totalTrials,
  ];
  let cursorX = BAR_ORIGIN_X;
  for (let i = 0; i < 4; i++) {
    const rect = pilotRow[i];
    const targetW = expectedPilotWidths[i];
    if (!rect || targetW === undefined) return false;
    if (Math.abs(rect.x - cursorX) > 1.5 || Math.abs(rect.width - targetW) > 1.5) return false;
    cursorX += targetW;
  }

  const hasTrack = contribRow.some(
    (r) => Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 && Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasTrack) return false;

  const segments = contribRow.filter((r) => r.width < BAR_MAX_WIDTH - 1);
  const stdW = (exp.stdContrib.num * BAR_MAX_WIDTH) / exp.stdContrib.den;
  const frgW = (exp.frgContrib.num * BAR_MAX_WIDTH) / exp.frgContrib.den;

  if (exp.stdContrib.num > 0 && exp.frgContrib.num > 0) {
    const stdRect = segments[0];
    const frgRect = segments[1];
    return (
      segments.length === 2 &&
      stdRect !== undefined &&
      frgRect !== undefined &&
      Math.abs(stdRect.x - BAR_ORIGIN_X) <= 1.5 &&
      Math.abs(stdRect.width - stdW) <= 1.5 &&
      Math.abs(frgRect.x - (BAR_ORIGIN_X + stdW)) <= 1.5 &&
      Math.abs(frgRect.width - frgW) <= 1.5
    );
  }
  const singleRect = segments[0];
  const expectedSingleW = exp.stdContrib.num > 0 ? stdW : frgW;
  return (
    segments.length === 1 &&
    singleRect !== undefined &&
    Math.abs(singleRect.x - BAR_ORIGIN_X) <= 1.5 &&
    Math.abs(singleRect.width - expectedSingleW) <= 1.5
  );
}

function verifyPictureMetrics(
  visibleLabelText: string,
  groupText: string,
  barRows: readonly BarRect[][],
  exp: ParcelMethodPictureExpectation,
): boolean {
  if (!verifyMethodBars(barRows, exp)) return false;
  if (!statusMatchesSvg(visibleLabelText, exp.status)) return false;

  const pilotHeaderMatch = visibleLabelText.match(/Pilot:\s*(\d+)%\s+fragile\s*\((\d+(?:\.\d+)?%)\s+pooled\)/i);
  const expectedHeaderMatch = visibleLabelText.match(/Expected\s+(\d+(?:\.\d+)?%)/i);
  const stdPilotMatch = visibleLabelText.match(/Std\s+(\d+)\/(\d+)\s*\((\d+(?:\.\d+)?%)\)/i);
  const frgPilotMatch = visibleLabelText.match(/Frg\s+(\d+)\/(\d+)\s*\((\d+(?:\.\d+)?%)\)/i);
  const mixMatch = visibleLabelText.match(/Upcoming\s+mix:\s*(\d+)%\s+std\s*\/\s*(\d+)%\s+frg/i);
  const pooledDenomMatch = visibleLabelText.match(/Pooled\s+(\d+)\/(\d+)/i);
  const stdContribMatch = visibleLabelText.match(/Std\s+contrib\s+(\d+(?:\.\d+)?%)/i);
  const frgContribMatch = visibleLabelText.match(/Frg\s+contrib\s+(\d+(?:\.\d+)?%)/i);
  const sumMatch = visibleLabelText.match(
    /(\d+(?:\.\d+)?%)\s*\+\s*(\d+(?:\.\d+)?%)\s*=\s*(\d+(?:\.\d+)?%)\s+expected/i,
  );
  const vsPooledMatch = visibleLabelText.match(/vs\s+(\d+(?:\.\d+)?%)\s+pooled/i);

  if (
    !pilotHeaderMatch ||
    !expectedHeaderMatch ||
    !stdPilotMatch ||
    !frgPilotMatch ||
    !mixMatch ||
    !pooledDenomMatch ||
    !stdContribMatch ||
    !frgContribMatch ||
    !sumMatch ||
    !vsPooledMatch
  ) {
    return false;
  }

  const pooledHeaderPct = parsePctToRatio(pilotHeaderMatch[2] ?? "");
  const expectedHeaderPct = parsePctToRatio(expectedHeaderMatch[1] ?? "");
  const stdPilotPct = parsePctToRatio(stdPilotMatch[3] ?? "");
  const frgPilotPct = parsePctToRatio(frgPilotMatch[3] ?? "");
  const stdContribPct = parsePctToRatio(stdContribMatch[1] ?? "");
  const frgContribPct = parsePctToRatio(frgContribMatch[1] ?? "");
  const sumStdPct = parsePctToRatio(sumMatch[1] ?? "");
  const sumFrgPct = parsePctToRatio(sumMatch[2] ?? "");
  const sumExpPct = parsePctToRatio(sumMatch[3] ?? "");
  const vsPooledPct = parsePctToRatio(vsPooledMatch[1] ?? "");

  if (
    !pooledHeaderPct ||
    !expectedHeaderPct ||
    !stdPilotPct ||
    !frgPilotPct ||
    !stdContribPct ||
    !frgContribPct ||
    !sumStdPct ||
    !sumFrgPct ||
    !sumExpPct ||
    !vsPooledPct
  ) {
    return false;
  }

  const svgNumbersOk =
    Number(pilotHeaderMatch[1]) === exp.pilotFragilePct &&
    compareRatios(pooledHeaderPct, exp.pooledRate) === 0 &&
    compareRatios(expectedHeaderPct, exp.expectedRate) === 0 &&
    Number(stdPilotMatch[1]) === exp.stdIntact &&
    Number(stdPilotMatch[2]) === exp.stdTrials &&
    compareRatios(stdPilotPct, exp.stdRate) === 0 &&
    Number(frgPilotMatch[1]) === exp.frgIntact &&
    Number(frgPilotMatch[2]) === exp.frgTrials &&
    compareRatios(frgPilotPct, exp.frgRate) === 0 &&
    Number(mixMatch[1]) === 100 - exp.fragileSharePct &&
    Number(mixMatch[2]) === exp.fragileSharePct &&
    Number(pooledDenomMatch[1]) === exp.totalIntact &&
    Number(pooledDenomMatch[2]) === exp.totalTrials &&
    compareRatios(stdContribPct, exp.stdContrib) === 0 &&
    compareRatios(frgContribPct, exp.frgContrib) === 0 &&
    compareRatios(sumStdPct, exp.stdContrib) === 0 &&
    compareRatios(sumFrgPct, exp.frgContrib) === 0 &&
    compareRatios(sumExpPct, exp.expectedRate) === 0 &&
    compareRatios(addRatios(sumStdPct, sumFrgPct), sumExpPct) === 0 &&
    compareRatios(vsPooledPct, exp.pooledRate) === 0;

  if (!svgNumbersOk) return false;

  const consMatch = groupText.match(
    /Pilot:\s*(\d+)\/(\d+)\s+standard\s*\((\d+(?:\.\d+)?%)\)\s+and\s+(\d+)\/(\d+)\s+fragile\s*\((\d+(?:\.\d+)?%)\),\s*(\d+)%\s+fragile\s+pilot,\s+pooled\s+(\d+)\/(\d+)\s*\((\d+(?:\.\d+)?%)\)\.\s*On\s+(\d+)%\s+standard\s*\/\s*(\d+)%\s+fragile:\s*(\d+(?:\.\d+)?%)\s+standard\s*\+\s*(\d+(?:\.\d+)?%)\s+fragile\s*=\s*(\d+(?:\.\d+)?%)\s+expected\s+intact\./i,
  );
  if (!consMatch) return false;

  const cStdRate = parsePctToRatio(consMatch[3] ?? "");
  const cFrgRate = parsePctToRatio(consMatch[6] ?? "");
  const cPooled = parsePctToRatio(consMatch[10] ?? "");
  const cStdContrib = parsePctToRatio(consMatch[13] ?? "");
  const cFrgContrib = parsePctToRatio(consMatch[14] ?? "");
  const cExpected = parsePctToRatio(consMatch[15] ?? "");
  if (!cStdRate || !cFrgRate || !cPooled || !cStdContrib || !cFrgContrib || !cExpected) return false;

  return (
    Number(consMatch[1]) === exp.stdIntact &&
    Number(consMatch[2]) === exp.stdTrials &&
    compareRatios(cStdRate, exp.stdRate) === 0 &&
    Number(consMatch[4]) === exp.frgIntact &&
    Number(consMatch[5]) === exp.frgTrials &&
    compareRatios(cFrgRate, exp.frgRate) === 0 &&
    Number(consMatch[7]) === exp.pilotFragilePct &&
    Number(consMatch[8]) === exp.totalIntact &&
    Number(consMatch[9]) === exp.totalTrials &&
    compareRatios(cPooled, exp.pooledRate) === 0 &&
    Number(consMatch[11]) === 100 - exp.fragileSharePct &&
    Number(consMatch[12]) === exp.fragileSharePct &&
    compareRatios(cStdContrib, exp.stdContrib) === 0 &&
    compareRatios(cFrgContrib, exp.frgContrib) === 0 &&
    compareRatios(cExpected, exp.expectedRate) === 0
  );
}

function verifyMixTableRows(tableRows: string[][], expectedRows: readonly ParcelMixRowExpectation[]): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    const pilotMatch = (cells[1] ?? "").match(
      /^(\d+)\/(\d+)\s*\((\d+(?:\.\d+)?%)\)\s*\/\s*(\d+)\/(\d+)\s*\((\d+(?:\.\d+)?%)\)$/,
    );
    const pooledMatch = (cells[2] ?? "").match(/^(\d+)\/(\d+)\s*\((\d+(?:\.\d+)?%)\)$/);
    const contribMatch = (cells[3] ?? "").match(/^(\d+(?:\.\d+)?%)\s*\+\s*(\d+(?:\.\d+)?%)$/);
    const expectedRate = parsePctToRatio(cells[4] ?? "");
    if (!pilotMatch || !pooledMatch || !contribMatch || !expectedRate) return false;

    const stdRate = parsePctToRatio(pilotMatch[3] ?? "");
    const frgRate = parsePctToRatio(pilotMatch[6] ?? "");
    const pooledRate = parsePctToRatio(pooledMatch[3] ?? "");
    const stdContrib = parsePctToRatio(contribMatch[1] ?? "");
    const frgContrib = parsePctToRatio(contribMatch[2] ?? "");
    if (!stdRate || !frgRate || !pooledRate || !stdContrib || !frgContrib) return false;

    if (
      Number(pilotMatch[1]) !== expRow.stdIntact ||
      Number(pilotMatch[2]) !== expRow.stdTrials ||
      compareRatios(stdRate, expRow.stdRate) !== 0 ||
      Number(pilotMatch[4]) !== expRow.frgIntact ||
      Number(pilotMatch[5]) !== expRow.frgTrials ||
      compareRatios(frgRate, expRow.frgRate) !== 0 ||
      Number(pooledMatch[1]) !== expRow.totalIntact ||
      Number(pooledMatch[2]) !== expRow.totalTrials ||
      compareRatios(pooledRate, expRow.pooledRate) !== 0 ||
      compareRatios(stdContrib, expRow.stdContrib) !== 0 ||
      compareRatios(frgContrib, expRow.frgContrib) !== 0 ||
      compareRatios(expectedRate, expRow.expectedRate) !== 0 ||
      compareRatios(addRatios(stdContrib, frgContrib), expectedRate) !== 0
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

async function locateMixControls(page: Page, presetFragileShares: readonly number[]) {
  const mixRegion = page.getByRole("region", { name: MIX_REGION_NAME });
  const mixInput = mixRegion.getByRole("spinbutton", { name: MIX_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetFragileShares) {
    const btn = mixRegion.getByRole("button", { name: `${val}%`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await mixRegion.count()) === 1 &&
    (await mixRegion.isVisible()) &&
    (await mixInput.count()) === 1 &&
    (await mixInput.isVisible()) &&
    (await mixInput.getAttribute("min")) === "0" &&
    (await mixInput.getAttribute("max")) === "100" &&
    (await mixInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { mixRegion, mixInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

function parseWinnerRate(winnerLine: string): Ratio | null {
  const match = winnerLine.match(/\bat\s+(\d+(?:\.\d+)?%)\s+expected\s+intact\b/i);
  return match?.[1] ? parsePctToRatio(match[1]) : null;
}

export function baselineLineMatches(
  baselineLine: string,
  baselineFragilePct: number,
  recommended: string,
  expectedRate: Ratio,
): boolean {
  const recPat = new RegExp(
    `^Baseline\\s+recommendation[\\s\\S]*(?<![\\d.,])${baselineFragilePct}%\\s+fragile[\\s\\S]*${escapeRegExp(recommended)}[\\s\\S]*?(?<![\\d.,])(\\d+(?:\\.\\d+)?%)\\s+expected\\s+intact`,
    "i",
  );
  const match = baselineLine.match(recPat);
  if (!match?.[1]) return false;
  const parsed = parsePctToRatio(match[1]);
  return parsed !== null && compareRatios(parsed, expectedRate) === 0;
}

export async function gradeParcelMixApplet(
  page: Page,
  grading: ParcelMixGradingSpec,
): Promise<ParcelMixGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen stakes, purpose, baseline recommendation, and flip caveats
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

    // 2. Distinct per-method pictures at base 40% fragile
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

      const barRows = await readMethodBarRows(group);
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

    // 3. Interactive upcoming fragile share sweep (40%, 0%, 24/25/26%, 49/50/51%, 100%, 60%)
    const { mixRegion, mixInput, presetButtons, controlsReady } = await locateMixControls(
      page,
      grading.presetFragileShares,
    );
    const scenarioSteps: ParcelMixScenarioStepResult[] = [];
    let tieAt25Ok = true;
    let tieAt50Ok = true;
    let flipOk = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:mixControls");
      tieAt25Ok = false;
      tieAt50Ok = false;
      flipOk = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (const step of grading.scenarioSteps) {
        if (step.viaPreset) {
          const btn = presetButtons.get(step.fragileSharePct);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(mixInput, String(step.fragileSharePct));
        }

        const inputSynced = (await mixInput.inputValue()) === String(step.fragileSharePct);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(mixRegion);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
        const mixLine = regionLines.find((line) => /^Active\s+upcoming\s+mix/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineFragilePct,
          grading.gradingKey.truth.recommended,
          grading.baselineExpectedRate,
        );
        if (!stepBaselineOk) reasons.push(`scenario-baseline-missing:${step.key}`);

        const stepMixLineOk =
          new RegExp(`\\b${step.fragileSharePct}%\\s+fragile\\b`, "i").test(mixLine) &&
          new RegExp(`\\b${100 - step.fragileSharePct}%\\s+standard\\b`, "i").test(mixLine);
        if (!stepMixLineOk) reasons.push(`scenario-mix-mismatch:${step.key}`);

        const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
        const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
        const parsedRate = parseWinnerRate(winnerLine);
        const rateMatched = parsedRate !== null && compareRatios(parsedRate, step.expectedWinnerRate) === 0;

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (step.expectedWinners.length > 1) {
          stepTieOk = sameStringSet(foundOptions, step.expectedWinners) && hasTieWord && rateMatched;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            if (step.fragileSharePct === 25) tieAt25Ok = false;
            if (step.fragileSharePct === 50) tieAt50Ok = false;
            reasons.push(`scenario-tie-mismatch:${step.key}`);
          }
        } else {
          stepWinnerOk = sameStringSet(foundOptions, step.expectedWinners) && !hasTieWord && rateMatched;
          if (!stepWinnerOk) {
            if (step.fragileSharePct >= 26) flipOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        const tableRows = await readTableRows(mixRegion);
        const stepTableOk = verifyMixTableRows(tableRows, step.expectedRows);
        if (!stepTableOk) {
          if (step.fragileSharePct >= 26) flipOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          for (const dyn of step.checkDynamicPictures) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const barRows = await readMethodBarRows(group);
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
              if (step.fragileSharePct === 25) tieAt25Ok = false;
              if (step.fragileSharePct === 50) tieAt50Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        scenarioSteps.push({
          key: step.key,
          fragileSharePct: step.fragileSharePct,
          baselineDistinctOk: stepBaselineOk,
          mixLineOk: stepMixLineOk,
          winnerOk: stepWinnerOk,
          tieOk: stepTieOk,
          tableOk: stepTableOk,
          dynamicPicturesOk: stepDynamicOk,
          ok:
            inputSynced &&
            stepBaselineOk &&
            stepMixLineOk &&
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
      tieAt50Ok &&
      flipOk &&
      dynamicPicturesOk;

    // 4. Digits 1-3 move actual target focus without recording (at 60%) + Enter no-record
    if (controlsReady) {
      await setNumberInput(mixInput, String(grading.pickTestFragilePct));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(mixRegion)).find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? ""
      : "";

    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let mixPreservedOk = false;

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

      mixPreservedOk = !controlsReady || (await mixInput.inputValue()) === String(grading.pickTestFragilePct);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!mixPreservedOk) reasons.push("digits:mix-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && mixPreservedOk;

    // 5. Labelled one-step Pick and Undo across all three methods by default at 60%, retaining 60%, baseline and active lines, and chooser
    let mixPreservedAfterUndoOk = true;
    const pickTargetLabels =
      grading.pickTargetLabels && grading.pickTargetLabels.length > 0 ? grading.pickTargetLabels : optionLabels;

    const choiceSteps = await gradePickUndoChoices(page, pickTargetLabels, useTouch, reasons, async (label) => {
      const restoredChoices = await Promise.all(optionLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
      const allVisible = restoredChoices.length === optionLabels.length && restoredChoices.every((el) => el !== null);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();

      let mixKept = true;
      if (controlsReady) {
        const inputVal = await mixInput.inputValue();
        const regionLines = await readRegionLines(mixRegion);
        const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
        const mixLineAfter = regionLines.find((line) => /^Active\s+upcoming\s+mix/i.test(line)) ?? "";
        const winnerLineAfter = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";
        mixKept =
          inputVal === String(grading.pickTestFragilePct) &&
          baselineLineMatches(
            baselineLineAfter,
            grading.baselineFragilePct,
            grading.gradingKey.truth.recommended,
            grading.baselineExpectedRate,
          ) &&
          new RegExp(`\\b${grading.pickTestFragilePct}%\\s+fragile\\b`, "i").test(mixLineAfter) &&
          new RegExp(`\\b${100 - grading.pickTestFragilePct}%\\s+standard\\b`, "i").test(mixLineAfter) &&
          winnerLineBeforePick.length > 0 &&
          winnerLineAfter === winnerLineBeforePick;
      }

      if (!mixKept) {
        mixPreservedAfterUndoOk = false;
        reasons.push(`undo-lost-mix:${label}`);
      }
      const chooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
      return chooserOk && mixKept;
    });

    const choicesPassed =
      choiceSteps.length === pickTargetLabels.length && choiceSteps.every((s) => s.ok) && mixPreservedAfterUndoOk;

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
        tieAt50Ok,
        flipOk,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        mixPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        mixPreservedAfterUndoOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
