import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  checkFirstActivationVisibleEffect,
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
  type FirstActivationEffectResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult };

export interface Ratio {
  num: number;
  den: number;
}

export type WorkshopFormatStatus = "winner" | "tied" | "behind";

export interface WorkshopPictureExpectation {
  label: string;
  beginnerSharePct: number;
  begCompleted: number;
  begAttendees: number;
  expCompleted: number;
  expAttendees: number;
  totalCompleted: number;
  totalAttendees: number;
  begRate: Ratio;
  expRate: Ratio;
  pooledRate: Ratio;
  pooledPctText: string;
  begContrib: Ratio;
  expContrib: Ratio;
  expectedRate: Ratio;
  status: WorkshopFormatStatus;
  expectSignatureChange?: boolean;
}

export interface WorkshopTableRowExpectation {
  label: string;
  begCompleted: number;
  begAttendees: number;
  begRate: Ratio;
  expCompleted: number;
  expAttendees: number;
  expRate: Ratio;
  totalCompleted: number;
  totalAttendees: number;
  pooledPctText: string;
  isPooledLeader: boolean;
  begContrib: Ratio;
  expContrib: Ratio;
  expectedRate: Ratio;
}

export interface WorkshopScenarioStepExpectation {
  key: string;
  beginnerSharePct: number;
  viaPreset?: boolean;
  expectedWholeRoundedPcts: readonly [number, number, number];
  expectedWinners: readonly string[];
  expectedWinnerRate: Ratio;
  expectedLastLabel: string;
  expectedRows: readonly WorkshopTableRowExpectation[];
  checkDynamicPictures?: readonly WorkshopPictureExpectation[];
}

export interface WorkshopFirstPresetVisibleCheck {
  fromBeginnerSharePct: number;
  presetBeginnerSharePct: number;
  expectedConsequence: string;
}

export interface WorkshopMixGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineBeginnerSharePct: number;
  baselineExpectedRate: Ratio;
  firstPresetVisibleCheck: WorkshopFirstPresetVisibleCheck;
  pickTestBeginnerSharePct: number;
  pickTestExpectedWholeRoundedPcts: readonly [number, number, number];
  pickTestExpectedWinners: readonly string[];
  pickTestExpectedWinnerRate: Ratio;
  pickTargetLabels?: readonly string[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    bands: readonly RegExp[];
  };
  optionPictures: readonly WorkshopPictureExpectation[];
  pickTestPictures: readonly WorkshopPictureExpectation[];
  minPictureLabelPx: number;
  presetBeginnerShares: readonly number[];
  baselineActiveWalkMixes: readonly number[];
  scenarioSteps: readonly WorkshopScenarioStepExpectation[];
}

export interface WorkshopScenarioStepResult {
  key: string;
  beginnerSharePct: number;
  baselineDistinctOk: boolean;
  activeMixLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  recommendedStrictlyLast: boolean;
  tableOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface WorkshopMixGradeReport {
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
    steps: WorkshopScenarioStepResult[];
    sweptMixCount: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    firstPresetVisibleOk: boolean;
    endpointsOk: boolean;
    falseRoundedTie49Ok: boolean;
    trueTie50Ok: boolean;
    falseRoundedTie51Ok: boolean;
    bandSwitchesOk: boolean;
    strictWrongMixes: number[];
    wrongTieMixes: number[];
    strictlyLastRecommendedMixes: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    mixPreservedOk: boolean;
    picturesReadableOk: boolean;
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
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

interface WorkshopBarRect {
  x: number;
  y: number;
  width: number;
  end: number;
  fill: string;
}

interface WorkshopMarkerLine {
  x: number;
  y1: number;
  y2: number;
  dashed: boolean;
}

interface WorkshopSvgGeometry {
  pilotRects: WorkshopBarRect[];
  contribRects: WorkshopBarRect[];
  pilotLines: WorkshopMarkerLine[];
  contribLines: WorkshopMarkerLine[];
}

const COMPARISON_REGION_NAME = /next-audience\s+beginner\s+share\s+x\s+and\s+workshop\s+format\s+comparison/i;
const MIX_INPUT_NAME = /next-audience\s+beginner\s+share\s*\(x%\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BAR_ORIGIN_X = 10;
const BAR_MAX_WIDTH = 306;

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

export function formatPooledPct2(r: Ratio): string {
  const bps = Math.round((r.num * 10000) / r.den);
  return `${Math.floor(bps / 100)}.${String(bps % 100).padStart(2, "0")}%`;
}

export function wholeRoundedPct(r: Ratio): number {
  const bps = Math.round((r.num * 10000) / r.den);
  return Math.floor((bps + 50) / 100);
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: WorkshopFormatStatus): boolean {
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

async function readWorkshopSvgGeometry(group: Locator): Promise<WorkshopSvgGeometry> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return { pilotRects: [], contribRects: [], pilotLines: [], contribLines: [] };
  }

  const raw = await svg.evaluate((el) => {
    const rects: Array<{ x: number; y: number; width: number; end: number; fill: string }> = [];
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
      rects.push({ x, y, width, end: x + width, fill });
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
  const rows: WorkshopBarRect[][] = [];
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
    pilotRects: rows[0] ?? [],
    contribRects: rows[1] ?? [],
    pilotLines: raw.lines.filter((l) => l.y1 < 80),
    contribLines: raw.lines.filter((l) => l.y1 >= 80),
  };
}

function verifyWorkshopGeometry(geom: WorkshopSvgGeometry, exp: WorkshopPictureExpectation): boolean {
  if (geom.pilotRects.length !== 4) return false;
  const expectedPilot: ReadonlyArray<{ width: number; fill: string }> = [
    { width: (exp.begCompleted * BAR_MAX_WIDTH) / exp.totalAttendees, fill: "#2563eb" },
    { width: ((exp.begAttendees - exp.begCompleted) * BAR_MAX_WIDTH) / exp.totalAttendees, fill: "#bfdbfe" },
    { width: (exp.expCompleted * BAR_MAX_WIDTH) / exp.totalAttendees, fill: "#0d9488" },
    { width: ((exp.expAttendees - exp.expCompleted) * BAR_MAX_WIDTH) / exp.totalAttendees, fill: "#99f6e4" },
  ];

  let cursorX = BAR_ORIGIN_X;
  for (let i = 0; i < 4; i++) {
    const actual = geom.pilotRects[i];
    const target = expectedPilot[i];
    if (
      !actual ||
      !target ||
      Math.abs(actual.x - cursorX) > 1.5 ||
      Math.abs(actual.width - target.width) > 1.5 ||
      actual.fill !== target.fill
    ) {
      return false;
    }
    cursorX += target.width;
  }

  const solidPilotLines = geom.pilotLines.filter((l) => !l.dashed);
  const dividerLine = solidPilotLines[0];
  const expectedDividerX = BAR_ORIGIN_X + (exp.begAttendees * BAR_MAX_WIDTH) / exp.totalAttendees;
  if (solidPilotLines.length !== 1 || !dividerLine || Math.abs(dividerLine.x - expectedDividerX) > 1.5) {
    return false;
  }

  const hasTrack = geom.contribRects.some(
    (r) =>
      r.fill === "#e2e8f0" &&
      Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 &&
      Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasTrack) return false;

  const bars = geom.contribRects.filter((r) => r.fill !== "#e2e8f0").sort((a, b) => a.x - b.x);
  const begW = (exp.begContrib.num * BAR_MAX_WIDTH) / exp.begContrib.den;
  const expW = (exp.expContrib.num * BAR_MAX_WIDTH) / exp.expContrib.den;
  const expectedBars: Array<{ x: number; width: number; fill: string }> = [];
  if (exp.begContrib.num > 0) {
    expectedBars.push({ x: BAR_ORIGIN_X, width: begW, fill: "#2563eb" });
  }
  if (exp.expContrib.num > 0) {
    expectedBars.push({ x: BAR_ORIGIN_X + begW, width: expW, fill: "#0d9488" });
  }
  if (bars.length !== expectedBars.length) return false;
  for (let i = 0; i < expectedBars.length; i++) {
    const actual = bars[i];
    const target = expectedBars[i];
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

  const dashedContribLines = geom.contribLines.filter((l) => l.dashed);
  const pooledLine = dashedContribLines[0];
  const expectedPooledX = BAR_ORIGIN_X + (exp.pooledRate.num * BAR_MAX_WIDTH) / exp.pooledRate.den;
  return (
    dashedContribLines.length === 1 &&
    pooledLine !== undefined &&
    Math.abs(pooledLine.x - expectedPooledX) <= 1.5
  );
}

function verifyPictureMetrics(
  visibleLabelText: string,
  groupText: string,
  geom: WorkshopSvgGeometry,
  exp: WorkshopPictureExpectation,
  checkStatus = true,
): boolean {
  if (!verifyWorkshopGeometry(geom, exp)) return false;
  if (checkStatus && !statusMatchesSvg(visibleLabelText, exp.status)) return false;

  const histHeaderMatch = visibleLabelText.match(/\bHist\s+(\d+)\/(\d+)\s*\((\d+\.\d{2}%)\)/i);
  const projHeaderMatch = visibleLabelText.match(/\bProj\s+(\d+\.\d{2}%)/i);
  const begRateMatch = visibleLabelText.match(/\bBeg\s+(\d+)\/(\d+)\s*\((\d+%)\)/i);
  const expRateMatch = visibleLabelText.match(/\bExp\s+(\d+)\/(\d+)\s*\((\d+%)\)/i);
  const targetMixMatch = visibleLabelText.match(/\bTarget:\s*(\d+)%\s+beg\s*\/\s*(\d+)%\s+exp\b/i);
  const activeXMatch = visibleLabelText.match(/\bX\s*=\s*(\d+)%/i);
  const begContribMatch = visibleLabelText.match(/\bBeg\s+contrib\s+(\d+\.\d{2}%)/i);
  const expContribMatch = visibleLabelText.match(/\bExp\s+contrib\s+(\d+\.\d{2}%)/i);
  const sumMatch = visibleLabelText.match(/(\d+\.\d{2}%)\s*\+\s*(\d+\.\d{2}%)\s*=\s*(\d+\.\d{2}%)/i);
  const vsHistMatch = visibleLabelText.match(/\bvs\s+(\d+\.\d{2}%)\s+hist\b/i);

  if (
    !histHeaderMatch ||
    !projHeaderMatch ||
    !begRateMatch ||
    !expRateMatch ||
    !targetMixMatch ||
    !activeXMatch ||
    !begContribMatch ||
    !expContribMatch ||
    !sumMatch ||
    !vsHistMatch
  ) {
    return false;
  }

  const projHeaderPct = parsePctToRatio(projHeaderMatch[1] ?? "");
  const begRatePct = parsePctToRatio(begRateMatch[3] ?? "");
  const expRatePct = parsePctToRatio(expRateMatch[3] ?? "");
  const begContribPct = parsePctToRatio(begContribMatch[1] ?? "");
  const expContribPct = parsePctToRatio(expContribMatch[1] ?? "");
  const sumBegPct = parsePctToRatio(sumMatch[1] ?? "");
  const sumExpPct = parsePctToRatio(sumMatch[2] ?? "");
  const sumProjPct = parsePctToRatio(sumMatch[3] ?? "");

  if (
    !projHeaderPct ||
    !begRatePct ||
    !expRatePct ||
    !begContribPct ||
    !expContribPct ||
    !sumBegPct ||
    !sumExpPct ||
    !sumProjPct
  ) {
    return false;
  }

  const svgNumbersOk =
    Number(histHeaderMatch[1]) === exp.totalCompleted &&
    Number(histHeaderMatch[2]) === exp.totalAttendees &&
    histHeaderMatch[3] === exp.pooledPctText &&
    compareRatios(projHeaderPct, exp.expectedRate) === 0 &&
    Number(begRateMatch[1]) === exp.begCompleted &&
    Number(begRateMatch[2]) === exp.begAttendees &&
    compareRatios(begRatePct, exp.begRate) === 0 &&
    Number(expRateMatch[1]) === exp.expCompleted &&
    Number(expRateMatch[2]) === exp.expAttendees &&
    compareRatios(expRatePct, exp.expRate) === 0 &&
    Number(targetMixMatch[1]) === exp.beginnerSharePct &&
    Number(targetMixMatch[2]) === 100 - exp.beginnerSharePct &&
    Number(activeXMatch[1]) === exp.beginnerSharePct &&
    compareRatios(begContribPct, exp.begContrib) === 0 &&
    compareRatios(expContribPct, exp.expContrib) === 0 &&
    compareRatios(sumBegPct, exp.begContrib) === 0 &&
    compareRatios(sumExpPct, exp.expContrib) === 0 &&
    compareRatios(sumProjPct, exp.expectedRate) === 0 &&
    compareRatios(addRatios(sumBegPct, sumExpPct), sumProjPct) === 0 &&
    vsHistMatch[1] === exp.pooledPctText;

  if (!svgNumbersOk) return false;

  const consMatch = groupText.match(
    /Pilot:\s*(\d+)\/(\d+)\s+beginners\s*\((\d+%)\)\s+and\s+(\d+)\/(\d+)\s+experienced\s*\((\d+%)\),\s+historical\s+pooled\s+(\d+)\/(\d+)\s*\((\d+\.\d{2}%)\)\.\s*For\s+X\s*=\s*(\d+)%\s+beginners\s*\/\s*(\d+)%\s+experienced:\s*(\d+\.\d{2}%)\s+beginners\s*\+\s*(\d+\.\d{2}%)\s+experienced\s*=\s*(\d+\.\d{2}%)\s+projected\s+completion\./i,
  );
  if (!consMatch) return false;

  const cBegRate = parsePctToRatio(consMatch[3] ?? "");
  const cExpRate = parsePctToRatio(consMatch[6] ?? "");
  const cBegContrib = parsePctToRatio(consMatch[12] ?? "");
  const cExpContrib = parsePctToRatio(consMatch[13] ?? "");
  const cProj = parsePctToRatio(consMatch[14] ?? "");
  if (!cBegRate || !cExpRate || !cBegContrib || !cExpContrib || !cProj) return false;

  return (
    Number(consMatch[1]) === exp.begCompleted &&
    Number(consMatch[2]) === exp.begAttendees &&
    compareRatios(cBegRate, exp.begRate) === 0 &&
    Number(consMatch[4]) === exp.expCompleted &&
    Number(consMatch[5]) === exp.expAttendees &&
    compareRatios(cExpRate, exp.expRate) === 0 &&
    Number(consMatch[7]) === exp.totalCompleted &&
    Number(consMatch[8]) === exp.totalAttendees &&
    consMatch[9] === exp.pooledPctText &&
    Number(consMatch[10]) === exp.beginnerSharePct &&
    Number(consMatch[11]) === 100 - exp.beginnerSharePct &&
    compareRatios(cBegContrib, exp.begContrib) === 0 &&
    compareRatios(cExpContrib, exp.expContrib) === 0 &&
    compareRatios(cProj, exp.expectedRate) === 0 &&
    compareRatios(addRatios(cBegContrib, cExpContrib), cProj) === 0
  );
}

function verifyWorkshopTableRows(
  tableRows: string[][],
  expectedRows: readonly WorkshopTableRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    const pilotMatch = (cells[1] ?? "").match(/^(\d+)\/(\d+)\s*\((\d+%)\)\s*\/\s*(\d+)\/(\d+)\s*\((\d+%)\)$/);
    const pooledMatch = (cells[2] ?? "").match(/^(\d+)\/(\d+)\s*\((\d+\.\d{2}%)(,\s*pooled\s+leader)?\)$/i);
    const contribMatch = (cells[3] ?? "").match(/^(\d+\.\d{2}%)\s*\+\s*(\d+\.\d{2}%)$/);
    const projText = cells[4] ?? "";
    const projRate = /^\d+\.\d{2}%$/.test(projText) ? parsePctToRatio(projText) : null;
    if (!pilotMatch || !pooledMatch || !contribMatch || !projRate) return false;

    const begRate = parsePctToRatio(pilotMatch[3] ?? "");
    const expRate = parsePctToRatio(pilotMatch[6] ?? "");
    const begContrib = parsePctToRatio(contribMatch[1] ?? "");
    const expContrib = parsePctToRatio(contribMatch[2] ?? "");
    if (!begRate || !expRate || !begContrib || !expContrib) return false;

    if (
      Number(pilotMatch[1]) !== expRow.begCompleted ||
      Number(pilotMatch[2]) !== expRow.begAttendees ||
      compareRatios(begRate, expRow.begRate) !== 0 ||
      Number(pilotMatch[4]) !== expRow.expCompleted ||
      Number(pilotMatch[5]) !== expRow.expAttendees ||
      compareRatios(expRate, expRow.expRate) !== 0 ||
      Number(pooledMatch[1]) !== expRow.totalCompleted ||
      Number(pooledMatch[2]) !== expRow.totalAttendees ||
      pooledMatch[3] !== expRow.pooledPctText ||
      Boolean(pooledMatch[4]) !== expRow.isPooledLeader ||
      compareRatios(begContrib, expRow.begContrib) !== 0 ||
      compareRatios(expContrib, expRow.expContrib) !== 0 ||
      compareRatios(projRate, expRow.expectedRate) !== 0 ||
      compareRatios(addRatios(begContrib, expContrib), projRate) !== 0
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

async function locateComparisonControls(page: Page, presetBeginnerShares: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const mixInput = region.getByRole("spinbutton", { name: MIX_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetBeginnerShares) {
    const btn = region.getByRole("button", { name: `X = ${val}%`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible()) || !(await btn.isEnabled())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    (await mixInput.count()) === 1 &&
    (await mixInput.isVisible()) &&
    (await mixInput.getAttribute("min")) === "0" &&
    (await mixInput.getAttribute("max")) === "100" &&
    (await mixInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, mixInput, presetButtons, controlsReady };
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
  baselineBeginnerSharePct: number,
  recommended: string,
  expectedRate: Ratio,
): boolean {
  const recPat = new RegExp(
    `^Baseline\\s+recommendation\\s*\\(X\\s*=\\s*${baselineBeginnerSharePct}%\\)[\\s\\S]*${escapeRegExp(recommended)}[\\s\\S]*?(?<![\\d.,])(\\d+\\.\\d{2}%)\\s+projected\\s+completion`,
    "i",
  );
  const match = baselineLine.match(recPat);
  if (!match?.[1]) return false;
  const parsed = parsePctToRatio(match[1]);
  return parsed !== null && compareRatios(parsed, expectedRate) === 0;
}

function activeMixLineMatches(
  activeMixLine: string,
  beginnerSharePct: number,
  expectedWholeRoundedPcts: readonly [number, number, number],
): boolean {
  const match = activeMixLine.match(
    new RegExp(
      `^Active\\s+mix\\s*\\(X\\s*=\\s*${beginnerSharePct}%\\):\\s*${beginnerSharePct}%\\s+beginners,\\s*${100 - beginnerSharePct}%\\s+experienced\\s*·\\s*Whole-%\\s+display:\\s*Format\\s+A\\s+(\\d+)%,\\s*Format\\s+B\\s+(\\d+)%,\\s*Format\\s+C\\s+(\\d+)%\\.$`,
      "i",
    ),
  );
  if (!match) return false;
  return (
    Number(match[1]) === expectedWholeRoundedPcts[0] &&
    Number(match[2]) === expectedWholeRoundedPcts[1] &&
    Number(match[3]) === expectedWholeRoundedPcts[2]
  );
}

function winnerLineMatches(
  winnerLine: string,
  beginnerSharePct: number,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWinnerRate: Ratio,
): { matched: boolean; foundOptions: string[]; hasTieWord: boolean } {
  const prefixOk = new RegExp(`^Active\\s+recommendation\\s*\\(X\\s*=\\s*${beginnerSharePct}%\\):`, "i").test(
    winnerLine,
  );
  const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
  const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
  const rateMatch = winnerLine.match(/\bat\s+(\d+\.\d{2}%)\s+projected\s+completion\b/i);
  const parsedRate = rateMatch?.[1] ? parsePctToRatio(rateMatch[1]) : null;
  const rateOk = parsedRate !== null && compareRatios(parsedRate, expectedWinnerRate) === 0;

  if (expectedWinners.length > 1) {
    return {
      matched:
        prefixOk &&
        sameStringSet(foundOptions, expectedWinners) &&
        hasTieWord &&
        /\bjoint\s+winners\b/i.test(winnerLine) &&
        /\bno\s+tie\s+breaker\b/i.test(winnerLine) &&
        rateOk,
      foundOptions,
      hasTieWord,
    };
  }
  return {
    matched: prefixOk && sameStringSet(foundOptions, expectedWinners) && !hasTieWord && rateOk,
    foundOptions,
    hasTieWord,
  };
}

export async function gradeWorkshopMixApplet(
  page: Page,
  grading: WorkshopMixGradingSpec,
): Promise<WorkshopMixGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen purpose, question, pooled-count stakes, baseline recommendation, and three winner bands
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

    // 2. Distinct readable per-format pictures at baseline X = 75%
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

      const geom = await readWorkshopSvgGeometry(group);
      const groupText = normalizeSpace(await group.innerText());
      if (!verifyPictureMetrics(pic.visibleLabelText, groupText, geom, optSpec, true)) {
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

    // 3. Complete 101-mix sweep starting with 75 -> 0 -> 50 -> 51 -> 100
    const { region, mixInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetBeginnerShares,
    );
    const scenarioSteps: WorkshopScenarioStepResult[] = [];
    const strictWrongMixes: number[] = [];
    const wrongTieMixes: number[] = [];
    const strictlyLastRecommendedMixes: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let firstPresetVisibleOk = false;
    let endpointsOk = true;
    let falseRoundedTie49Ok = true;
    let trueTie50Ok = true;
    let falseRoundedTie51Ok = true;
    let bandSwitchesOk = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:mixControls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      firstPresetVisibleOk = false;
      endpointsOk = false;
      falseRoundedTie49Ok = false;
      trueTie50Ok = false;
      falseRoundedTie51Ok = false;
      bandSwitchesOk = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        const isFirstPresetCheck =
          idx === 1 &&
          step.viaPreset === true &&
          step.beginnerSharePct === grading.firstPresetVisibleCheck.presetBeginnerSharePct;
        let firstPresetFromBaselineOk = false;
        let firstPresetEffect: FirstActivationEffectResult | null = null;

        if (isFirstPresetCheck) {
          const btn = presetButtons.get(step.beginnerSharePct);
          firstPresetFromBaselineOk =
            (await mixInput.inputValue()) === String(grading.firstPresetVisibleCheck.fromBeginnerSharePct);
          if (btn) {
            await btn.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
            firstPresetEffect = await checkFirstActivationVisibleEffect({
              control: btn,
              expectedConsequence: grading.firstPresetVisibleCheck.expectedConsequence,
              useTouch,
            });
          }
        } else if (step.viaPreset) {
          const btn = presetButtons.get(step.beginnerSharePct);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(mixInput, String(step.beginnerSharePct));
        }

        const inputSynced = (await mixInput.inputValue()) === String(step.beginnerSharePct);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
        const activeMixLine = regionLines.find((line) => /^Active\s+mix\b/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineBeginnerSharePct,
          grading.gradingKey.truth.recommended,
          grading.baselineExpectedRate,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const stepActiveMixOk = activeMixLineMatches(
          activeMixLine,
          step.beginnerSharePct,
          step.expectedWholeRoundedPcts,
        );
        if (!stepActiveMixOk) reasons.push(`scenario-mix-mismatch:${step.key}`);

        const { matched, foundOptions, hasTieWord } = winnerLineMatches(
          winnerLine,
          step.beginnerSharePct,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerRate,
        );

        const recommendedStrictlyLast =
          foundOptions.length === 1 && foundOptions[0] === step.expectedLastLabel && !hasTieWord;
        if (recommendedStrictlyLast) {
          strictlyLastRecommendedMixes.push(step.beginnerSharePct);
        }

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (step.expectedWinners.length > 1) {
          stepTieOk = matched;
          stepWinnerOk = matched;
          if (!stepTieOk) {
            wrongTieMixes.push(step.beginnerSharePct);
            if (step.beginnerSharePct === 50) trueTie50Ok = false;
            reasons.push(`scenario-tie-mismatch:${step.key}`);
          }
        } else {
          stepWinnerOk = matched;
          if (!stepWinnerOk) {
            strictWrongMixes.push(step.beginnerSharePct);
            bandSwitchesOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        if (isFirstPresetCheck) {
          firstPresetVisibleOk = firstPresetFromBaselineOk && Boolean(firstPresetEffect?.passed);
          if (stepWinnerOk && !firstPresetVisibleOk) {
            const detail = !firstPresetFromBaselineOk
              ? "not-from-baseline"
              : firstPresetEffect?.reason ?? "winner-not-visible";
            reasons.push(`scenarios:${detail}`);
          }
        }

        const tableRows = await readTableRows(region);
        const stepTableOk = verifyWorkshopTableRows(tableRows, step.expectedRows);
        if (!stepTableOk) {
          bandSwitchesOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          const stepSeenSignatures = new Set<string>();
          for (const dyn of step.checkDynamicPictures) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const geom = await readWorkshopSvgGeometry(group);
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
              cardOk = geomOk && verifyPictureMetrics(pic.visibleLabelText, groupText, geom, dyn, true);
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              if (step.beginnerSharePct === 50) trueTie50Ok = false;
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
          stepActiveMixOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepTableOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkMixes.length) {
          if (step.beginnerSharePct !== grading.baselineActiveWalkMixes[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }
        if ((step.beginnerSharePct === 0 || step.beginnerSharePct === 100) && !stepOk) {
          endpointsOk = false;
        }
        if (step.beginnerSharePct === 49) {
          const roundedACMatch =
            step.expectedWholeRoundedPcts[0] === 85 && step.expectedWholeRoundedPcts[2] === 85;
          if (!roundedACMatch || !stepOk) falseRoundedTie49Ok = false;
        }
        if (step.beginnerSharePct === 50 && !stepOk) {
          trueTie50Ok = false;
        }
        if (step.beginnerSharePct === 51) {
          const roundedACMatch =
            step.expectedWholeRoundedPcts[0] === 85 && step.expectedWholeRoundedPcts[2] === 85;
          if (!roundedACMatch || !stepOk) falseRoundedTie51Ok = false;
        }

        scenarioSteps.push({
          key: step.key,
          beginnerSharePct: step.beginnerSharePct,
          baselineDistinctOk: stepBaselineOk,
          activeMixLineOk: stepActiveMixOk,
          winnerOk: stepWinnerOk,
          tieOk: stepTieOk,
          recommendedStrictlyLast,
          tableOk: stepTableOk,
          dynamicPicturesOk: stepDynamicOk,
          ok: stepOk,
        });
      }

      const afterScenarios = await readEventLog(page);
      if (afterScenarios.picks.length !== beforeScenarios.picks.length || (await page.getByRole("status").count()) > 0) {
        reasons.push("scenarios:recorded-during-explore");
      }
    }

    const sweptMixCount = new Set(scenarioSteps.map((s) => s.beginnerSharePct)).size;
    if (controlsReady && sweptMixCount !== 101) {
      reasons.push(`scenarios:incomplete-sweep:${sweptMixCount}/101`);
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptMixCount === 101 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      firstPresetVisibleOk &&
      endpointsOk &&
      falseRoundedTie49Ok &&
      trueTie50Ok &&
      falseRoundedTie51Ok &&
      bandSwitchesOk &&
      dynamicPicturesOk;

    // 4a. Move to X = 25% and inspect all three format pictures without recording
    if (controlsReady) {
      await setNumberInput(mixInput, String(grading.pickTestBeginnerSharePct));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => /^Active\s+recommendation\b/i.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectMixPreservedOk = true;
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
      const geom = await readWorkshopSvgGeometry(group);
      const groupText = normalizeSpace(await group.innerText());
      const readableOk =
        pic.visible &&
        Boolean(pic.signature) &&
        pic.fitsViewport &&
        pic.minLabelPx !== null &&
        pic.minLabelPx >= grading.minPictureLabelPx &&
        pic.clippedLabelCount === 0 &&
        pic.overlappingLabelCount === 0 &&
        verifyPictureMetrics(pic.visibleLabelText, groupText, geom, picSpec, false);
      if (!readableOk) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:picture-unreadable:${picSpec.label}`);
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeInspect.picks.length || (await page.getByRole("status").count()) > 0) {
        inspectNoRecordOk = false;
      }
      if (controlsReady && (await mixInput.inputValue()) !== String(grading.pickTestBeginnerSharePct)) {
        inspectMixPreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectMixPreservedOk) reasons.push("inspect:mix-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectMixPreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At X = 25% verify digits 1-3 move focus and default option Enter records nothing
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

      mixPreservedOk = !controlsReady || (await mixInput.inputValue()) === String(grading.pickTestBeginnerSharePct);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!mixPreservedOk) reasons.push("digits:mix-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && mixPreservedOk;

    // 5. Labelled one-step Pick and Undo across all three formats by default at X = 25%, preserving X = 25% + active recommendation
    let mixPreservedAfterUndoOk = true;
    let activeRecommendationAfterUndoOk = true;
    const pickTargetLabels =
      grading.pickTargetLabels && grading.pickTargetLabels.length > 0 ? grading.pickTargetLabels : optionLabels;

    const choiceSteps = await gradePickUndoChoices(
      page,
      pickTargetLabels,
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

        let mixKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valX = await mixInput.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
          const activeMixAfter = regionLines.find((line) => /^Active\s+mix\b/i.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

          mixKept =
            valX === String(grading.pickTestBeginnerSharePct) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineBeginnerSharePct,
              grading.gradingKey.truth.recommended,
              grading.baselineExpectedRate,
            ) &&
            activeMixLineMatches(
              activeMixAfter,
              grading.pickTestBeginnerSharePct,
              grading.pickTestExpectedWholeRoundedPcts,
            ) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            grading.pickTestBeginnerSharePct,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedWinnerRate,
          ).matched;
        }

        if (!mixKept) {
          mixPreservedAfterUndoOk = false;
          reasons.push(`undo-lost-mix:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && mixKept && activeRecCorrect;
      },
    );

    const choicesPassed =
      choiceSteps.length === pickTargetLabels.length &&
      choiceSteps.every((s) => s.ok) &&
      mixPreservedAfterUndoOk &&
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
        sweptMixCount,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        firstPresetVisibleOk,
        endpointsOk,
        falseRoundedTie49Ok,
        trueTie50Ok,
        falseRoundedTie51Ok,
        bandSwitchesOk,
        strictWrongMixes,
        wrongTieMixes,
        strictlyLastRecommendedMixes,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        mixPreservedOk: inspectMixPreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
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
