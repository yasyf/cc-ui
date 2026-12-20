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

export type MarketStallStatus = "winner" | "tied" | "behind";
export type BindingGap = "sun" | "rain" | "both";

export interface MarketStallPictureExpectation {
  label: string;
  rainProfitC: number;
  sunProfit: number;
  rainProfit: number;
  bestSun: number;
  bestRain: number;
  sunGap: number;
  rainGap: number;
  worstGap: number;
  bindingGap: BindingGap;
  minProfit: number;
  status: MarketStallStatus;
  expectSignatureChange?: boolean;
}

export interface MarketStallTableRowExpectation {
  label: string;
  sunProfit: number;
  rainProfit: number;
  minProfit: number;
  isHighestFloor: boolean;
  sunGap: number;
  rainGap: number;
  worstGap: number;
  bindingGap: BindingGap;
}

export interface MarketStallScenarioStepExpectation {
  key: string;
  rainProfitC: number;
  viaPreset?: boolean;
  expectedBestSun: number;
  expectedBestRain: number;
  expectedSunBenchmarkLeaders: readonly string[];
  expectedRainBenchmarkLeaders: readonly string[];
  expectedWinners: readonly string[];
  expectedWinnerWorstGap: number;
  expectedRows: readonly MarketStallTableRowExpectation[];
  checkDynamicPictures?: readonly MarketStallPictureExpectation[];
}

export interface MarketStallsGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineRainProfitC: number;
  baselineWorstGap: number;
  pickTestRainProfitC: number;
  pickTestExpectedBestSun: number;
  pickTestExpectedBestRain: number;
  pickTestExpectedSunBenchmarkLeaders: readonly string[];
  pickTestExpectedRainBenchmarkLeaders: readonly string[];
  pickTestExpectedWinners: readonly string[];
  pickTestExpectedWorstGap: number;
  pickTargetLabel: string;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    bands: readonly RegExp[];
  };
  optionPictures: readonly MarketStallPictureExpectation[];
  pickTestPictures: readonly MarketStallPictureExpectation[];
  minPictureLabelPx: number;
  presetRainProfits: readonly number[];
  baselineActiveWalkRainProfits: readonly number[];
  scenarioSteps: readonly MarketStallScenarioStepExpectation[];
}

export interface MarketStallScenarioStepResult {
  key: string;
  rainProfitC: number;
  baselineDistinctOk: boolean;
  activeBenchmarksLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface MarketStallsGradeReport {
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
    steps: MarketStallScenarioStepResult[];
    sweptRainProfitCount: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    rainTieAt60Ok: boolean;
    switch79To81Ok: boolean;
    bandBoundary119To121Ok: boolean;
    bandSwitchesOk: boolean;
    tieAt120Ok: boolean;
    strictWrongRainProfits: number[];
    incompleteTieRainProfits: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    rainProfitPreservedOk: boolean;
    picturesReadableOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    rainProfitPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    rainProfitPreservedAfterUndoOk: boolean;
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

interface MarketBarRect {
  x: number;
  y: number;
  width: number;
  end: number;
  fill: string;
}

interface MarketMarkerLine {
  x: number;
  y1: number;
  y2: number;
  dashed: boolean;
}

interface MarketSvgGeometry {
  sunRects: MarketBarRect[];
  rainRects: MarketBarRect[];
  sunLines: MarketMarkerLine[];
  rainLines: MarketMarkerLine[];
}

const COMPARISON_REGION_NAME = /stall\s+c\s+rainy-day\s+profit\s+x\s+and\s+missed-profit\s+comparison/i;
const RAIN_PROFIT_INPUT_NAME = /stall\s+c\s+rainy-day\s+net\s+profit\s*\(x\s+dollars\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BAR_ORIGIN_X = 10;
const BAR_MAX_WIDTH = 306;
const PROFIT_SCALE_MAX = 140;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: MarketStallStatus): boolean {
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

async function readMarketSvgGeometry(group: Locator): Promise<MarketSvgGeometry> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return { sunRects: [], rainRects: [], sunLines: [], rainLines: [] };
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
  const rows: MarketBarRect[][] = [];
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
    sunRects: rows[0] ?? [],
    rainRects: rows[1] ?? [],
    sunLines: raw.lines.filter((l) => l.y1 < 70),
    rainLines: raw.lines.filter((l) => l.y1 >= 70),
  };
}

function verifyWeatherBarRow(
  rects: readonly MarketBarRect[],
  lines: readonly MarketMarkerLine[],
  profit: number,
  gap: number,
  benchmark: number,
  minProfit: number,
  profitFill: string,
  gapIsBinding: boolean,
): boolean {
  const hasTrack = rects.some(
    (r) =>
      r.fill === "#e2e8f0" &&
      Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 &&
      Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasTrack) return false;

  const bars = rects.filter((r) => r.fill !== "#e2e8f0").sort((a, b) => a.x - b.x);
  const profitW = (profit * BAR_MAX_WIDTH) / PROFIT_SCALE_MAX;
  const gapW = (gap * BAR_MAX_WIDTH) / PROFIT_SCALE_MAX;
  const expectedBars: Array<{ x: number; width: number; fill: string }> = [
    { x: BAR_ORIGIN_X, width: profitW, fill: profitFill },
  ];
  if (gap > 0) {
    expectedBars.push({
      x: BAR_ORIGIN_X + profitW,
      width: gapW,
      fill: gapIsBinding ? "#dc2626" : "#f59e0b",
    });
  }
  if (bars.length !== expectedBars.length) return false;
  for (let i = 0; i < expectedBars.length; i++) {
    const actual = bars[i];
    const expected = expectedBars[i];
    if (
      !actual ||
      !expected ||
      Math.abs(actual.x - expected.x) > 1.5 ||
      Math.abs(actual.width - expected.width) > 1.5 ||
      actual.fill !== expected.fill
    ) {
      return false;
    }
  }

  const solidLines = lines.filter((l) => !l.dashed);
  const dashedLines = lines.filter((l) => l.dashed);
  const benchLine = solidLines[0];
  const floorLine = dashedLines[0];
  const expectedBenchX = BAR_ORIGIN_X + (benchmark * BAR_MAX_WIDTH) / PROFIT_SCALE_MAX;
  const expectedFloorX = BAR_ORIGIN_X + (minProfit * BAR_MAX_WIDTH) / PROFIT_SCALE_MAX;

  return (
    solidLines.length === 1 &&
    dashedLines.length === 1 &&
    benchLine !== undefined &&
    floorLine !== undefined &&
    Math.abs(benchLine.x - expectedBenchX) <= 1.5 &&
    Math.abs(floorLine.x - expectedFloorX) <= 1.5
  );
}

function verifyMarketGeometry(geom: MarketSvgGeometry, exp: MarketStallPictureExpectation): boolean {
  const sunOk = verifyWeatherBarRow(
    geom.sunRects,
    geom.sunLines,
    exp.sunProfit,
    exp.sunGap,
    exp.bestSun,
    exp.minProfit,
    "#0284c7",
    exp.bindingGap === "sun" || exp.bindingGap === "both",
  );
  const rainOk = verifyWeatherBarRow(
    geom.rainRects,
    geom.rainLines,
    exp.rainProfit,
    exp.rainGap,
    exp.bestRain,
    exp.minProfit,
    "#0d9488",
    exp.bindingGap === "rain" || exp.bindingGap === "both",
  );
  return sunOk && rainOk;
}

function verifyPictureMetrics(
  visibleLabelText: string,
  groupText: string,
  geom: MarketSvgGeometry,
  exp: MarketStallPictureExpectation,
  checkStatus = true,
): boolean {
  if (!verifyMarketGeometry(geom, exp)) return false;
  if (checkStatus && !statusMatchesSvg(visibleLabelText, exp.status)) return false;

  const headerProfitsMatch = visibleLabelText.match(/\bSun\s+\$(\d+)\s*·\s*Rain\s+\$(\d+)\b/i);
  const worstHeaderMatch = visibleLabelText.match(/\bWorst\s+gap\s+\$(\d+)\b/i);
  const sunRowMatch = visibleLabelText.match(/\bSun:\s*\$(\d+)\s+vs\s+\$(\d+)\s+best\b/i);
  const sunGapMatch = visibleLabelText.match(/\bSun\s+gap\s+\$(\d+)\b/i);
  const rainRowMatch = visibleLabelText.match(/\bRain:\s*\$(\d+)\s+vs\s+\$(\d+)\s+best\b/i);
  const rainGapMatch = visibleLabelText.match(/\bRain\s+gap\s+\$(\d+)\b/i);
  const activeMatch = visibleLabelText.match(/Active:\s*X\s*=\s*\$(\d+)\b/i);
  const bindingMatch = visibleLabelText.match(/Binding:\s*(sun|rain|both)\s*\(\$(\d+)\)/i);
  const floorMatch = visibleLabelText.match(/\bFloor\s+\$(\d+)\s*\(decoy\)/i);

  if (
    !headerProfitsMatch ||
    !worstHeaderMatch ||
    !sunRowMatch ||
    !sunGapMatch ||
    !rainRowMatch ||
    !rainGapMatch ||
    !activeMatch ||
    !bindingMatch ||
    !floorMatch
  ) {
    return false;
  }

  const svgNumbersOk =
    Number(headerProfitsMatch[1]) === exp.sunProfit &&
    Number(headerProfitsMatch[2]) === exp.rainProfit &&
    Number(worstHeaderMatch[1]) === exp.worstGap &&
    Number(sunRowMatch[1]) === exp.sunProfit &&
    Number(sunRowMatch[2]) === exp.bestSun &&
    Number(sunGapMatch[1]) === exp.sunGap &&
    Number(rainRowMatch[1]) === exp.rainProfit &&
    Number(rainRowMatch[2]) === exp.bestRain &&
    Number(rainGapMatch[1]) === exp.rainGap &&
    Number(activeMatch[1]) === exp.rainProfitC &&
    (bindingMatch[1] ?? "").toLowerCase() === exp.bindingGap &&
    Number(bindingMatch[2]) === exp.worstGap &&
    Number(floorMatch[1]) === exp.minProfit;

  if (!svgNumbersOk) return false;

  const bindingPhrase =
    exp.bindingGap === "both"
      ? `sun\\s+and\\s+rain\\s+tie\\s+at\\s+\\$${exp.worstGap}`
      : `${exp.bindingGap}\\s+gap\\s+binds\\s+at\\s+\\$${exp.worstGap}`;
  const consMatch = groupText.match(
    new RegExp(
      `Profits:\\s*\\$(\\d+)\\s+sun,\\s*\\$(\\d+)\\s+rain\\s*\\(guaranteed\\s+min\\s+\\$(\\d+)\\)\\.\\s*Benchmarks:\\s*\\$(\\d+)\\s+sun,\\s*\\$(\\d+)\\s+rain\\.\\s*Gaps:\\s*\\$(\\d+)\\s+sun,\\s*\\$(\\d+)\\s+rain;\\s*${bindingPhrase}\\.`,
      "i",
    ),
  );
  if (!consMatch) return false;

  const sunProfit = Number(consMatch[1]);
  const rainProfit = Number(consMatch[2]);
  const minProfit = Number(consMatch[3]);
  const bestSun = Number(consMatch[4]);
  const bestRain = Number(consMatch[5]);
  const sunGap = Number(consMatch[6]);
  const rainGap = Number(consMatch[7]);

  return (
    sunProfit === exp.sunProfit &&
    rainProfit === exp.rainProfit &&
    minProfit === exp.minProfit &&
    bestSun === exp.bestSun &&
    bestRain === exp.bestRain &&
    sunGap === exp.sunGap &&
    rainGap === exp.rainGap &&
    sunProfit + sunGap === bestSun &&
    rainProfit + rainGap === bestRain &&
    Math.max(sunGap, rainGap) === exp.worstGap &&
    Math.min(sunProfit, rainProfit) === minProfit
  );
}

function verifyMarketTableRows(
  tableRows: string[][],
  expectedRows: readonly MarketStallTableRowExpectation[],
  expectedBestSun: number,
  expectedBestRain: number,
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    const profitMatch = (cells[1] ?? "").match(/^\$(\d+)\s*\/\s*\$(\d+)$/);
    const floorMatch = (cells[2] ?? "").match(/^\$(\d+)(\s*\(highest\))?$/i);
    const gapMatch = (cells[3] ?? "").match(/^\$(\d+)\s*\/\s*\$(\d+)$/);
    const worstMatch = (cells[4] ?? "").match(/^\$(\d+)\s*\((sun|rain|both)\)$/i);
    if (!profitMatch || !floorMatch || !gapMatch || !worstMatch) return false;

    const sunProfit = Number(profitMatch[1]);
    const rainProfit = Number(profitMatch[2]);
    const minProfit = Number(floorMatch[1]);
    const isHighestFloor = Boolean(floorMatch[2]);
    const sunGap = Number(gapMatch[1]);
    const rainGap = Number(gapMatch[2]);
    const worstGap = Number(worstMatch[1]);
    const bindingGap = (worstMatch[2] ?? "").toLowerCase();

    if (
      sunProfit !== expRow.sunProfit ||
      rainProfit !== expRow.rainProfit ||
      minProfit !== expRow.minProfit ||
      isHighestFloor !== expRow.isHighestFloor ||
      sunGap !== expRow.sunGap ||
      rainGap !== expRow.rainGap ||
      worstGap !== expRow.worstGap ||
      bindingGap !== expRow.bindingGap ||
      sunProfit + sunGap !== expectedBestSun ||
      rainProfit + rainGap !== expectedBestRain ||
      Math.max(sunGap, rainGap) !== worstGap ||
      Math.min(sunProfit, rainProfit) !== minProfit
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

async function locateComparisonControls(page: Page, presetRainProfits: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const rainProfitInput = region.getByRole("spinbutton", { name: RAIN_PROFIT_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetRainProfits) {
    const btn = region.getByRole("button", { name: `X = $${val}`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    (await rainProfitInput.count()) === 1 &&
    (await rainProfitInput.isVisible()) &&
    (await rainProfitInput.getAttribute("min")) === "60" &&
    (await rainProfitInput.getAttribute("max")) === "140" &&
    (await rainProfitInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, rainProfitInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

function baselineLineMatches(
  baselineLine: string,
  baselineRainProfitC: number,
  recommended: string,
  baselineWorstGap: number,
): boolean {
  const recPat = new RegExp(
    `^Baseline\\s+recommendation\\s*\\(X\\s*=\\s*\\$${baselineRainProfitC}\\)[\\s\\S]*${escapeRegExp(recommended)}[\\s\\S]*\\$${baselineWorstGap}\\s+worst\\s+missed\\s+profit`,
    "i",
  );
  return recPat.test(baselineLine);
}

function activeBenchmarksLineMatches(
  activeLine: string,
  optionLabels: readonly string[],
  rainProfitC: number,
  expectedBestSun: number,
  expectedBestRain: number,
  expectedSunLeaders: readonly string[],
  expectedRainLeaders: readonly string[],
): boolean {
  if (!new RegExp(`^Active\\s+X\\s*=\\s*\\$${rainProfitC}:`, "i").test(activeLine)) return false;
  const parts = activeLine.split("·");
  if (parts.length !== 2) return false;
  const sunPart = parts[0] ?? "";
  const rainPart = parts[1] ?? "";

  const sunBenchOk = new RegExp(`Sun\\s+benchmark\\s+\\$${expectedBestSun}\\b`, "i").test(sunPart);
  const rainBenchOk = new RegExp(`Rain\\s+benchmark\\s+\\$${expectedBestRain}\\b`, "i").test(rainPart);
  const sunLeadersFound = optionLabels.filter((label) => sunPart.includes(label));
  const rainLeadersFound = optionLabels.filter((label) => rainPart.includes(label));
  const rainHasTie = /\btie\b/i.test(rainPart);

  return (
    sunBenchOk &&
    rainBenchOk &&
    sameStringSet(sunLeadersFound, expectedSunLeaders) &&
    sameStringSet(rainLeadersFound, expectedRainLeaders) &&
    (expectedRainLeaders.length > 1 ? rainHasTie : !rainHasTie)
  );
}

function winnerLineMatches(
  winnerLine: string,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWorstGap: number,
): boolean {
  const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
  const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
  const worstMatch = winnerLine.match(/\bat\s+\$(\d+)\s+worst\s+missed\s+profit\b/i);
  const parsedWorst = worstMatch?.[1] !== undefined ? Number(worstMatch[1]) : null;
  const worstOk = parsedWorst !== null && parsedWorst === expectedWorstGap;

  if (expectedWinners.length > 1) {
    return (
      sameStringSet(foundOptions, expectedWinners) &&
      hasTieWord &&
      /\bno\s+tie\s+breaker\b/i.test(winnerLine) &&
      worstOk
    );
  }
  return sameStringSet(foundOptions, expectedWinners) && !hasTieWord && worstOk;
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
      const dec = s.textDecorationLine === "none" ? "none" : `${s.textDecorationLine} ${s.textDecorationStyle} ${s.textDecorationColor}`;
      return [
        s.backgroundColor, s.backgroundImage, s.color,
        s.fontWeight, s.fontStyle, s.fontSize, dec, s.textTransform, s.textShadow, s.letterSpacing,
        s.boxShadow, s.opacity, s.filter,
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

export async function gradeMarketStallsApplet(
  page: Page,
  grading: MarketStallsGradingSpec,
): Promise<MarketStallsGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen purpose, question, guaranteed-min stakes, baseline recommendation, and three winner bands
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

    // 2. Readable distinct stall pictures at baseline X = 130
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

      const geom = await readMarketSvgGeometry(group);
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

    // 3. Complete 81-setting sweep starting with 130->60->120->140
    const { region, rainProfitInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetRainProfits,
    );
    const scenarioSteps: MarketStallScenarioStepResult[] = [];
    const strictWrongRainProfits: number[] = [];
    const incompleteTieRainProfits: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let rainTieAt60Ok = true;
    let switch79To81Ok = true;
    let bandBoundary119To121Ok = true;
    let bandSwitchesOk = true;
    let tieAt120Ok = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:rainProfitControls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      rainTieAt60Ok = false;
      switch79To81Ok = false;
      bandBoundary119To121Ok = false;
      bandSwitchesOk = false;
      tieAt120Ok = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        if (step.viaPreset) {
          const btn = presetButtons.get(step.rainProfitC);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(rainProfitInput, String(step.rainProfitC));
        }

        const inputSynced = (await rainProfitInput.inputValue()) === String(step.rainProfitC);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
        const activeBenchmarksLine = regionLines.find((line) => /^Active\s+X\b/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineRainProfitC,
          grading.gradingKey.truth.recommended,
          grading.baselineWorstGap,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const stepActiveBenchmarksOk = activeBenchmarksLineMatches(
          activeBenchmarksLine,
          optionLabels,
          step.rainProfitC,
          step.expectedBestSun,
          step.expectedBestRain,
          step.expectedSunBenchmarkLeaders,
          step.expectedRainBenchmarkLeaders,
        );
        if (!stepActiveBenchmarksOk) reasons.push(`scenario-benchmarks-mismatch:${step.key}`);

        const matchedWinner = winnerLineMatches(
          winnerLine,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerWorstGap,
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
          stepTieOk = matchedWinner && markedRowsOk && markedRowsDistinctOk;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            incompleteTieRainProfits.push(step.rainProfitC);
            if (step.rainProfitC === 120) tieAt120Ok = false;
            if (!matchedWinner || !markedRowsOk) reasons.push(`scenario-tie-mismatch:${step.key}`);
            if (markedRowsOk && !markedRowsDistinctOk) reasons.push(`scenario-tie-row-not-distinct:${step.key}`);
          }
        } else {
          stepWinnerOk = matchedWinner && markedRowsOk;
          if (!stepWinnerOk) {
            strictWrongRainProfits.push(step.rainProfitC);
            bandSwitchesOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        const tableRows = await readTableRows(region);
        const stepTableOk = verifyMarketTableRows(
          tableRows,
          step.expectedRows,
          step.expectedBestSun,
          step.expectedBestRain,
        );
        if (!stepTableOk) {
          bandSwitchesOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          for (const dyn of step.checkDynamicPictures) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const geom = await readMarketSvgGeometry(group);
              const groupText = normalizeSpace(await group.innerText());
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
              if (step.rainProfitC === 120) tieAt120Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
          stepActiveBenchmarksOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepTableOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkRainProfits.length) {
          if (step.rainProfitC !== grading.baselineActiveWalkRainProfits[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }
        if (step.rainProfitC === 60 && !stepOk) rainTieAt60Ok = false;
        if ((step.rainProfitC === 79 || step.rainProfitC === 80 || step.rainProfitC === 81) && !stepOk) {
          switch79To81Ok = false;
        }
        if ((step.rainProfitC === 119 || step.rainProfitC === 120 || step.rainProfitC === 121) && !stepOk) {
          bandBoundary119To121Ok = false;
        }

        scenarioSteps.push({
          key: step.key,
          rainProfitC: step.rainProfitC,
          baselineDistinctOk: stepBaselineOk,
          activeBenchmarksLineOk: stepActiveBenchmarksOk,
          winnerOk: stepWinnerOk,
          tieOk: stepTieOk,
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

    const sweptRainProfitCount = new Set(scenarioSteps.map((s) => s.rainProfitC)).size;
    if (controlsReady && sweptRainProfitCount !== 81) {
      reasons.push(`scenarios:incomplete-sweep:${sweptRainProfitCount}/81`);
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptRainProfitCount === 81 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      rainTieAt60Ok &&
      switch79To81Ok &&
      bandBoundary119To121Ok &&
      bandSwitchesOk &&
      tieAt120Ok &&
      dynamicPicturesOk;

    // 4a. Move to X = 90 and verify picture inspection without recording
    if (controlsReady) {
      await setNumberInput(rainProfitInput, String(grading.pickTestRainProfitC));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => /^Active\s+recommendation\b/i.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectRainProfitPreservedOk = true;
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
      const geom = await readMarketSvgGeometry(group);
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
      if (controlsReady && (await rainProfitInput.inputValue()) !== String(grading.pickTestRainProfitC)) {
        inspectRainProfitPreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectRainProfitPreservedOk) reasons.push("inspect:rain-profit-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectRainProfitPreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At X = 90 verify digits 1-3 target focus and default option Enter without recording
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let rainProfitPreservedOk = false;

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

      rainProfitPreservedOk =
        !controlsReady || (await rainProfitInput.inputValue()) === String(grading.pickTestRainProfitC);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!rainProfitPreservedOk) reasons.push("digits:rain-profit-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && rainProfitPreservedOk;

    // 5. Labelled one-step Pick B once at X = 90, confirmation, and Undo preserving X = 90 + recommendation
    let rainProfitPreservedAfterUndoOk = true;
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

        let rainProfitKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valX = await rainProfitInput.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
          const activeBenchmarksAfter = regionLines.find((line) => /^Active\s+X\b/i.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

          rainProfitKept =
            valX === String(grading.pickTestRainProfitC) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineRainProfitC,
              grading.gradingKey.truth.recommended,
              grading.baselineWorstGap,
            ) &&
            activeBenchmarksLineMatches(
              activeBenchmarksAfter,
              optionLabels,
              grading.pickTestRainProfitC,
              grading.pickTestExpectedBestSun,
              grading.pickTestExpectedBestRain,
              grading.pickTestExpectedSunBenchmarkLeaders,
              grading.pickTestExpectedRainBenchmarkLeaders,
            ) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedWorstGap,
          );
        }

        if (!rainProfitKept) {
          rainProfitPreservedAfterUndoOk = false;
          reasons.push(`undo-lost-rain-profit:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && rainProfitKept && activeRecCorrect;
      },
    );

    const choicesPassed =
      choiceSteps.length === 1 &&
      choiceSteps.every((s) => s.ok) &&
      rainProfitPreservedAfterUndoOk &&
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
        sweptRainProfitCount,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        rainTieAt60Ok,
        switch79To81Ok,
        bandBoundary119To121Ok,
        bandSwitchesOk,
        tieAt120Ok,
        strictWrongRainProfits,
        incompleteTieRainProfits,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        rainProfitPreservedOk: inspectRainProfitPreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        rainProfitPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        rainProfitPreservedAfterUndoOk,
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
