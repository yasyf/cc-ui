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

export type ShuttleOptionStatus = "winner" | "tied" | "behind";

export interface ShuttleOutcomeExpectation {
  minutes: number;
  probabilityPct: number;
}

export interface ShuttlePictureExpectation {
  label: string;
  deadlineMin: number;
  outcomes: readonly ShuttleOutcomeExpectation[];
  meanMin: number;
  onTimePct: number;
  latePct: number;
  status: ShuttleOptionStatus;
  expectSignatureChange?: boolean;
}

export interface ShuttleTableRowExpectation {
  label: string;
  outcomes: readonly ShuttleOutcomeExpectation[];
  meanMin: number;
  onTimePct: number;
  latePct: number;
}

export interface ShuttleScenarioStepExpectation {
  key: string;
  deadlineMin: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerOnTimePct: number;
  expectedWinnerLatePct: number;
  expectedRows: readonly ShuttleTableRowExpectation[];
  checkDynamicPictures?: readonly ShuttlePictureExpectation[];
}

export interface ShuttleDeadlineGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineDeadlineMin: number;
  baselineOnTimePct: number;
  baselineLatePct: number;
  pickTestDeadlineMin: number;
  pickTestExpectedWinners: readonly string[];
  pickTestExpectedOnTimePct: number;
  pickTestExpectedLatePct: number;
  pickTargetLabels?: readonly string[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    bands: readonly RegExp[];
  };
  optionPictures: readonly ShuttlePictureExpectation[];
  pickTestPictures: readonly ShuttlePictureExpectation[];
  minPictureLabelPx: number;
  presetDeadlines: readonly number[];
  baselineActiveWalkDeadlines: readonly number[];
  scenarioSteps: readonly ShuttleScenarioStepExpectation[];
}

export interface ShuttleScenarioStepResult {
  key: string;
  deadlineMin: number;
  baselineDistinctOk: boolean;
  activeDeadlineLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface ShuttleDeadlineGradeReport {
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
    steps: ShuttleScenarioStepResult[];
    sweptDeadlineCount: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    bandSwitchesOk: boolean;
    tie30To34Ok: boolean;
    tie35Ok: boolean;
    strictWrongDeadlines: number[];
    incompleteTieDeadlines: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    deadlinePreservedOk: boolean;
    picturesReadableOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    deadlinePreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    deadlinePreservedAfterUndoOk: boolean;
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

interface ShuttleBarRect {
  x: number;
  y: number;
  width: number;
  end: number;
  fill: string;
}

interface ShuttleOutcomeCircle {
  cx: number;
  cy: number;
  r: number;
  fill: string;
}

interface ShuttleMarkerLine {
  x: number;
  y1: number;
  y2: number;
  dashed: boolean;
}

interface ShuttleSvgGeometry {
  timelineRects: ShuttleBarRect[];
  probRects: ShuttleBarRect[];
  circles: ShuttleOutcomeCircle[];
  lines: ShuttleMarkerLine[];
}

const COMPARISON_REGION_NAME = /arrival\s+deadline\s+d\s+and\s+shuttle\s+on-time\s+comparison/i;
const DEADLINE_INPUT_NAME = /arrival\s+deadline\s*\(d\s+minutes\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BAR_ORIGIN_X = 10;
const BAR_MAX_WIDTH = 306;
const TIME_SCALE_MAX = 40;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: ShuttleOptionStatus): boolean {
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

async function readShuttleSvgGeometry(group: Locator): Promise<ShuttleSvgGeometry> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return { timelineRects: [], probRects: [], circles: [], lines: [] };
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

    const circles: Array<{ cx: number; cy: number; r: number; fill: string }> = [];
    for (const node of Array.from(el.querySelectorAll("circle"))) {
      const style = getComputedStyle(node);
      const box = node.getBoundingClientRect();
      const cx = Number(node.getAttribute("cx") ?? "NaN");
      const cy = Number(node.getAttribute("cy") ?? "NaN");
      const r = Number(node.getAttribute("r") ?? "NaN");
      const fill = (node.getAttribute("fill") ?? "").trim().toLowerCase();
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) === 0 ||
        box.width <= 0 ||
        box.height <= 0 ||
        !Number.isFinite(cx) ||
        !Number.isFinite(cy) ||
        !Number.isFinite(r)
      ) {
        continue;
      }
      circles.push({ cx, cy, r, fill });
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

    return { rects, circles, lines };
  });

  const sortedRects = [...raw.rects].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: ShuttleBarRect[][] = [];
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
    timelineRects: rows[0] ?? [],
    probRects: rows[1] ?? [],
    circles: [...raw.circles].sort((a, b) => a.cx - b.cx),
    lines: raw.lines,
  };
}

function verifyShuttleGeometry(geom: ShuttleSvgGeometry, exp: ShuttlePictureExpectation): boolean {
  const hasTimelineTrack = geom.timelineRects.some(
    (r) =>
      r.fill === "#e2e8f0" &&
      Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 &&
      Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  const expectedWindowW = (exp.deadlineMin * BAR_MAX_WIDTH) / TIME_SCALE_MAX;
  const hasSafeWindow = geom.timelineRects.some(
    (r) =>
      r.fill === "#dbeafe" &&
      Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 &&
      Math.abs(r.width - expectedWindowW) <= 1.5,
  );
  if (!hasTimelineTrack || !hasSafeWindow) return false;

  const solidLines = geom.lines.filter((l) => !l.dashed);
  const dashedLines = geom.lines.filter((l) => l.dashed);
  const deadlineLine = solidLines[0];
  const meanLine = dashedLines[0];
  const expectedDeadlineX = BAR_ORIGIN_X + (exp.deadlineMin * BAR_MAX_WIDTH) / TIME_SCALE_MAX;
  const expectedMeanX = BAR_ORIGIN_X + (exp.meanMin * BAR_MAX_WIDTH) / TIME_SCALE_MAX;
  if (
    solidLines.length !== 1 ||
    dashedLines.length !== 1 ||
    !deadlineLine ||
    !meanLine ||
    Math.abs(deadlineLine.x - expectedDeadlineX) > 1.5 ||
    Math.abs(meanLine.x - expectedMeanX) > 1.5
  ) {
    return false;
  }

  const sortedOutcomes = [...exp.outcomes].sort((a, b) => a.minutes - b.minutes);
  if (geom.circles.length !== sortedOutcomes.length) return false;
  for (let i = 0; i < sortedOutcomes.length; i++) {
    const circle = geom.circles[i];
    const outcome = sortedOutcomes[i];
    if (!circle || !outcome) return false;
    const expectedCx = BAR_ORIGIN_X + (outcome.minutes * BAR_MAX_WIDTH) / TIME_SCALE_MAX;
    const expectedR = 4 + (outcome.probabilityPct / 100) * 5;
    const expectedFill = outcome.minutes <= exp.deadlineMin ? "#15803d" : "#dc2626";
    if (
      Math.abs(circle.cx - expectedCx) > 1.5 ||
      Math.abs(circle.r - expectedR) > 0.6 ||
      circle.fill !== expectedFill
    ) {
      return false;
    }
  }

  const hasProbTrack = geom.probRects.some(
    (r) =>
      r.fill === "#e2e8f0" &&
      Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 &&
      Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasProbTrack) return false;

  const probBars = geom.probRects.filter((r) => r.fill !== "#e2e8f0").sort((a, b) => a.x - b.x);
  const expectedBars: Array<{ x: number; width: number; fills: readonly string[] }> = [];
  const onTimeW = (exp.onTimePct * BAR_MAX_WIDTH) / 100;
  const lateW = (exp.latePct * BAR_MAX_WIDTH) / 100;
  if (exp.onTimePct > 0) {
    expectedBars.push({ x: BAR_ORIGIN_X, width: onTimeW, fills: ["#15803d", "#2563eb"] });
  }
  if (exp.latePct > 0) {
    expectedBars.push({ x: BAR_ORIGIN_X + onTimeW, width: lateW, fills: ["#f87171"] });
  }
  if (probBars.length !== expectedBars.length) return false;
  for (let i = 0; i < expectedBars.length; i++) {
    const actual = probBars[i];
    const expected = expectedBars[i];
    if (
      !actual ||
      !expected ||
      Math.abs(actual.x - expected.x) > 1.5 ||
      Math.abs(actual.width - expected.width) > 1.5 ||
      !expected.fills.includes(actual.fill)
    ) {
      return false;
    }
  }

  return true;
}

function verifyPictureMetrics(
  visibleLabelText: string,
  groupText: string,
  geom: ShuttleSvgGeometry,
  exp: ShuttlePictureExpectation,
  checkStatus = true,
): boolean {
  if (!verifyShuttleGeometry(geom, exp)) return false;
  if (checkStatus && !statusMatchesSvg(visibleLabelText, exp.status)) return false;

  const outcomesHeaderPat = new RegExp(
    exp.outcomes.map((o) => `${o.minutes}\\s+min\\s*\\(${o.probabilityPct}%\\)`).join("\\s*·\\s*"),
    "i",
  );
  const outcomeSplitPat = new RegExp(
    exp.outcomes
      .map((o) => `${o.minutes}m\\s+${o.probabilityPct}%\\s+${o.minutes <= exp.deadlineMin ? "on-time" : "late"}`)
      .join("\\s*·\\s*"),
    "i",
  );
  const headerOnTimeMatch = visibleLabelText.match(/\bOn-time\s+(\d+)%/i);
  const shortMeanMatch = visibleLabelText.match(/\bMean\s+(\d+(?:\.\d+)?)m\b/i);
  const deadlineTagMatch = visibleLabelText.match(/Deadline\s+D\s*=\s*(\d+)m/i);
  const onTimeRelMatch = visibleLabelText.match(/On-time\s+(\d+)%\s*\(<=\s*(\d+)m\)/i);
  const lateRelMatch = visibleLabelText.match(/Late\s+(\d+)%\s*\(>\s*(\d+)m\)/i);
  const decoyMeanMatch = visibleLabelText.match(/Mean\s+(\d+(?:\.\d+)?)\s+min\s*\(decoy\)/i);
  const activeMatch = visibleLabelText.match(/Active:\s*D\s*=\s*(\d+)\s+min/i);

  if (
    !outcomesHeaderPat.test(visibleLabelText) ||
    !outcomeSplitPat.test(visibleLabelText) ||
    !headerOnTimeMatch ||
    !shortMeanMatch ||
    !deadlineTagMatch ||
    !onTimeRelMatch ||
    !lateRelMatch ||
    !decoyMeanMatch ||
    !activeMatch
  ) {
    return false;
  }

  const svgNumbersOk =
    Number(headerOnTimeMatch[1]) === exp.onTimePct &&
    Number(shortMeanMatch[1]) === exp.meanMin &&
    Number(deadlineTagMatch[1]) === exp.deadlineMin &&
    Number(onTimeRelMatch[1]) === exp.onTimePct &&
    Number(onTimeRelMatch[2]) === exp.deadlineMin &&
    Number(lateRelMatch[1]) === exp.latePct &&
    Number(lateRelMatch[2]) === exp.deadlineMin &&
    Number(onTimeRelMatch[1]) + Number(lateRelMatch[1]) === 100 &&
    Number(decoyMeanMatch[1]) === exp.meanMin &&
    Number(activeMatch[1]) === exp.deadlineMin;

  if (!svgNumbersOk) return false;

  const outcomeConsParts = exp.outcomes
    .map(
      (o) =>
        `${o.minutes}\\s+min\\s*\\(${o.probabilityPct}%,\\s*${o.minutes <= exp.deadlineMin ? "on-time" : "late"}\\)`,
    )
    .join(",\\s*");
  const consMatch = groupText.match(
    new RegExp(
      `Outcomes:\\s*${outcomeConsParts}\\.\\s*Mean\\s+(\\d+(?:\\.\\d+)?)\\s+min\\s*\\(decoy\\);\\s*at\\s+inclusive\\s+D\\s*=\\s*(\\d+)\\s+min:\\s*(\\d+)%\\s+on-time,\\s*(\\d+)%\\s+late\\.`,
      "i",
    ),
  );
  if (!consMatch) return false;

  return (
    Number(consMatch[1]) === exp.meanMin &&
    Number(consMatch[2]) === exp.deadlineMin &&
    Number(consMatch[3]) === exp.onTimePct &&
    Number(consMatch[4]) === exp.latePct &&
    Number(consMatch[3]) + Number(consMatch[4]) === 100
  );
}

function verifyShuttleTableRows(
  tableRows: string[][],
  expectedRows: readonly ShuttleTableRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    const expectedOutcomesText = expRow.outcomes
      .map((o) => `${o.minutes} min (${o.probabilityPct}%)`)
      .join(", ");
    if (cells[1] !== expectedOutcomesText) return false;

    const meanMatch = (cells[2] ?? "").match(/^(\d+(?:\.\d+)?)\s+min$/i);
    const splitMatch = (cells[3] ?? "").match(/^(\d+)%\s+on-time\s*\/\s*(\d+)%\s+late$/i);
    const onTimeMatch = (cells[4] ?? "").match(/^(\d+)%$/);
    if (!meanMatch || !splitMatch || !onTimeMatch) return false;

    const meanMin = Number(meanMatch[1]);
    const splitOnTime = Number(splitMatch[1]);
    const splitLate = Number(splitMatch[2]);
    const onTimePct = Number(onTimeMatch[1]);

    if (
      meanMin !== expRow.meanMin ||
      splitOnTime !== expRow.onTimePct ||
      splitLate !== expRow.latePct ||
      splitOnTime + splitLate !== 100 ||
      onTimePct !== expRow.onTimePct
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

async function locateComparisonControls(page: Page, presetDeadlines: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const deadlineInput = region.getByRole("spinbutton", { name: DEADLINE_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetDeadlines) {
    const btn = region.getByRole("button", { name: `D = ${val}`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    (await deadlineInput.count()) === 1 &&
    (await deadlineInput.isVisible()) &&
    (await deadlineInput.getAttribute("min")) === "10" &&
    (await deadlineInput.getAttribute("max")) === "35" &&
    (await deadlineInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, deadlineInput, presetButtons, controlsReady };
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
  baselineDeadlineMin: number,
  recommended: string,
  baselineOnTimePct: number,
  baselineLatePct: number,
): boolean {
  const recPat = new RegExp(
    `^Baseline\\s+recommendation\\s*\\(D\\s*=\\s*${baselineDeadlineMin}\\s+min\\)[\\s\\S]*${escapeRegExp(recommended)}[\\s\\S]*(?<![\\d.,])\\b${baselineOnTimePct}%\\s+on-time\\s*\\/\\s*${baselineLatePct}%\\s+late\\b`,
    "i",
  );
  return recPat.test(baselineLine);
}

function activeDeadlineLineMatches(activeLine: string, deadlineMin: number): boolean {
  return new RegExp(
    `^Active\\s+deadline:[\\s\\S]*\\bD\\s*=\\s*${deadlineMin}\\s+min\\b[\\s\\S]*minutes\\s*<=\\s*${deadlineMin}\\b`,
    "i",
  ).test(activeLine);
}

function winnerLineMatches(
  winnerLine: string,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedOnTimePct: number,
  expectedLatePct: number,
): boolean {
  const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
  const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
  const chancesMatch = winnerLine.match(/\bat\s+(\d+)%\s+on-time\s*\/\s*(\d+)%\s+late\b/i);
  const parsedOnTime = chancesMatch?.[1] !== undefined ? Number(chancesMatch[1]) : null;
  const parsedLate = chancesMatch?.[2] !== undefined ? Number(chancesMatch[2]) : null;
  const chancesOk =
    parsedOnTime !== null &&
    parsedLate !== null &&
    parsedOnTime === expectedOnTimePct &&
    parsedLate === expectedLatePct &&
    parsedOnTime + parsedLate === 100;

  if (expectedWinners.length > 1) {
    return sameStringSet(foundOptions, expectedWinners) && hasTieWord && chancesOk;
  }
  return sameStringSet(foundOptions, expectedWinners) && !hasTieWord && chancesOk;
}

export async function gradeShuttleDeadlineApplet(
  page: Page,
  grading: ShuttleDeadlineGradingSpec,
): Promise<ShuttleDeadlineGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen purpose, question, shortest-mean stakes, baseline recommendation, and five deadline bands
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
    if (!bandsOk) reasons.push("lead:missing-deadline-bands");

    const leadPassed =
      headingOk && purposeOk && stakesOk && recommendationLeading && baselineDistinctionOk && bandsOk;

    // 2. Readable distinct shuttle pictures at baseline D = 20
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

      const geom = await readShuttleSvgGeometry(group);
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

    // 3. Complete 26-deadline sweep starting with 20->12->17->32->35
    const { region, deadlineInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetDeadlines,
    );
    const scenarioSteps: ShuttleScenarioStepResult[] = [];
    const strictWrongDeadlines: number[] = [];
    const incompleteTieDeadlines: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let bandSwitchesOk = true;
    let tie30To34Ok = true;
    let tie35Ok = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:deadlineControls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      bandSwitchesOk = false;
      tie30To34Ok = false;
      tie35Ok = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        if (step.viaPreset) {
          const btn = presetButtons.get(step.deadlineMin);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(deadlineInput, String(step.deadlineMin));
        }

        const inputSynced = (await deadlineInput.inputValue()) === String(step.deadlineMin);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
        const activeDeadlineLine = regionLines.find((line) => /^Active\s+deadline\b/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineDeadlineMin,
          grading.gradingKey.truth.recommended,
          grading.baselineOnTimePct,
          grading.baselineLatePct,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const stepActiveDeadlineOk = activeDeadlineLineMatches(activeDeadlineLine, step.deadlineMin);
        if (!stepActiveDeadlineOk) reasons.push(`scenario-deadline-mismatch:${step.key}`);

        const matchedWinner = winnerLineMatches(
          winnerLine,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerOnTimePct,
          step.expectedWinnerLatePct,
        );

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (step.expectedWinners.length > 1) {
          stepTieOk = matchedWinner;
          stepWinnerOk = matchedWinner;
          if (!stepTieOk) {
            incompleteTieDeadlines.push(step.deadlineMin);
            if (step.deadlineMin === 35) tie35Ok = false;
            else tie30To34Ok = false;
            reasons.push(`scenario-tie-mismatch:${step.key}`);
          }
        } else {
          stepWinnerOk = matchedWinner;
          if (!stepWinnerOk) {
            strictWrongDeadlines.push(step.deadlineMin);
            bandSwitchesOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        const tableRows = await readTableRows(region);
        const stepTableOk = verifyShuttleTableRows(tableRows, step.expectedRows);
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
              const geom = await readShuttleSvgGeometry(group);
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
              if (step.deadlineMin === 35) tie35Ok = false;
              else if (step.deadlineMin >= 30 && step.deadlineMin <= 34) tie30To34Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
          stepActiveDeadlineOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepTableOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkDeadlines.length) {
          if (step.deadlineMin !== grading.baselineActiveWalkDeadlines[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }

        scenarioSteps.push({
          key: step.key,
          deadlineMin: step.deadlineMin,
          baselineDistinctOk: stepBaselineOk,
          activeDeadlineLineOk: stepActiveDeadlineOk,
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

    const sweptDeadlineCount = new Set(scenarioSteps.map((s) => s.deadlineMin)).size;
    if (controlsReady && sweptDeadlineCount !== 26) {
      reasons.push(`scenarios:incomplete-sweep:${sweptDeadlineCount}/26`);
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptDeadlineCount === 26 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      bandSwitchesOk &&
      tie30To34Ok &&
      tie35Ok &&
      dynamicPicturesOk;

    // 4a. Move to D = 17 and verify picture inspection without recording
    if (controlsReady) {
      await setNumberInput(deadlineInput, String(grading.pickTestDeadlineMin));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => /^Active\s+recommendation\b/i.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectDeadlinePreservedOk = true;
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
      const geom = await readShuttleSvgGeometry(group);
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
      if (controlsReady && (await deadlineInput.inputValue()) !== String(grading.pickTestDeadlineMin)) {
        inspectDeadlinePreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectDeadlinePreservedOk) reasons.push("inspect:deadline-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectDeadlinePreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At D = 17 verify digits 1-3 target focus and default option Enter without recording
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let deadlinePreservedOk = false;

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

      deadlinePreservedOk =
        !controlsReady || (await deadlineInput.inputValue()) === String(grading.pickTestDeadlineMin);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!deadlinePreservedOk) reasons.push("digits:deadline-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && deadlinePreservedOk;

    // 5. Labelled one-step Pick and Undo across all three shuttles by default at D = 17, preserving D = 17 + active recommendation
    let deadlinePreservedAfterUndoOk = true;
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

        let deadlineKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valD = await deadlineInput.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
          const activeDeadlineAfter = regionLines.find((line) => /^Active\s+deadline\b/i.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

          deadlineKept =
            valD === String(grading.pickTestDeadlineMin) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineDeadlineMin,
              grading.gradingKey.truth.recommended,
              grading.baselineOnTimePct,
              grading.baselineLatePct,
            ) &&
            activeDeadlineLineMatches(activeDeadlineAfter, grading.pickTestDeadlineMin) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedOnTimePct,
            grading.pickTestExpectedLatePct,
          );
        }

        if (!deadlineKept) {
          deadlinePreservedAfterUndoOk = false;
          reasons.push(`undo-lost-deadline:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && deadlineKept && activeRecCorrect;
      },
    );

    const choicesPassed =
      choiceSteps.length === pickTargetLabels.length &&
      choiceSteps.every((s) => s.ok) &&
      deadlinePreservedAfterUndoOk &&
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
        sweptDeadlineCount,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        bandSwitchesOk,
        tie30To34Ok,
        tie35Ok,
        strictWrongDeadlines,
        incompleteTieDeadlines,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        deadlinePreservedOk: inspectDeadlinePreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        deadlinePreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        deadlinePreservedAfterUndoOk,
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
