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

export type OverlapOptionStatus = "winner" | "tied" | "behind";
export type OverlapInputAxis = "none" | "x" | "y";

export interface OverlapPictureExpectation {
  label: string;
  overlapA: number;
  overlapB: number;
  ch1Label: string;
  ch1Readers: number;
  ch2Label: string;
  ch2Readers: number;
  firstOnly: number;
  shared: number;
  secondOnly: number;
  rawTotal: number;
  uniqueReaders: number;
  status: OverlapOptionStatus;
  expectSignatureChange?: boolean;
}

export interface OverlapTableRowExpectation {
  label: string;
  ch1Label: string;
  ch1Readers: number;
  ch2Label: string;
  ch2Readers: number;
  rawTotal: number;
  shared: number;
  firstOnly: number;
  secondOnly: number;
  uniqueReaders: number;
}

export interface OverlapScenarioStepExpectation {
  key: string;
  overlapA: number;
  overlapB: number;
  change: OverlapInputAxis;
  viaPreset?: boolean;
  isCorner?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerUnique: number;
  expectedRows: readonly OverlapTableRowExpectation[];
  checkDynamicPictures?: readonly OverlapPictureExpectation[];
}

export interface ReaderOverlapGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineOverlapA: number;
  baselineOverlapB: number;
  baselineUniqueReaders: number;
  fixedPackageCShared: number;
  pickTestOverlapA: number;
  pickTestOverlapB: number;
  pickTargetLabels?: readonly string[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    flipCaveat: readonly RegExp[];
  };
  optionPictures: readonly OverlapPictureExpectation[];
  minPictureLabelPx: number;
  presetOverlapA: readonly number[];
  presetOverlapB: readonly number[];
  scenarioSteps: readonly OverlapScenarioStepExpectation[];
}

export interface OverlapScenarioStepResult {
  key: string;
  overlapA: number;
  overlapB: number;
  change: OverlapInputAxis;
  otherPreservedOk: boolean;
  baselineDistinctOk: boolean;
  activeInputsLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface ReaderOverlapGradeReport {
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
    steps: OverlapScenarioStepResult[];
    independentInputsOk: boolean;
    cornersOk: boolean;
    twoWayTiesOk: boolean;
    tripleTieOk: boolean;
    flipOk: boolean;
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    bothInputsPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    bothInputsPreservedAfterUndoOk: boolean;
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

interface OverlapBarGeometry {
  rows: BarRect[][];
  markerXs: number[];
}

const COMPARISON_REGION_NAME = /shared\s+reader\s+overlaps\s+x\s+and\s+y\s+comparison/i;
const OVERLAP_A_INPUT_NAME = /package\s+a\s+shared\s+readers\s*\(x\)/i;
const OVERLAP_B_INPUT_NAME = /package\s+b\s+shared\s+readers\s*\(y\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BAR_ORIGIN_X = 10;
const BAR_MAX_WIDTH = 306;
const READER_SCALE_MAX = 120;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: OverlapOptionStatus): boolean {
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

async function readOverlapBarGeometry(group: Locator): Promise<OverlapBarGeometry> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return { rows: [], markerXs: [] };
  }

  const raw = await svg.evaluate((el) => {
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

    const markerXs: number[] = [];
    for (const line of Array.from(el.querySelectorAll("line"))) {
      const style = getComputedStyle(line);
      const x1 = Number(line.getAttribute("x1") ?? "NaN");
      const x2 = Number(line.getAttribute("x2") ?? "NaN");
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) === 0 ||
        !Number.isFinite(x1) ||
        !Number.isFinite(x2)
      ) {
        continue;
      }
      if (Math.abs(x1 - x2) <= 1) markerXs.push(x1);
    }

    return { found, markerXs };
  });

  const sorted = [...raw.found].sort((a, b) => a.y - b.y || a.x - b.x);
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
  for (const row of rows) row.sort((a, b) => a.x - b.x || a.width - b.width);
  return { rows, markerXs: raw.markerXs };
}

function verifyOverlapBars(geom: OverlapBarGeometry, exp: OverlapPictureExpectation): boolean {
  if (geom.rows.length !== 2) return false;
  const breakdownRow = geom.rows[0];
  const uniqueRow = geom.rows[1];
  if (!breakdownRow || !uniqueRow) return false;

  const hasTrack1 = breakdownRow.some(
    (r) => Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 && Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasTrack1) return false;

  const segments = breakdownRow.filter((r) => r.width < BAR_MAX_WIDTH - 1).sort((a, b) => a.x - b.x);
  const expectedSegments: Array<{ x: number; width: number }> = [];
  let cursor = BAR_ORIGIN_X;
  for (const count of [exp.firstOnly, exp.shared, exp.secondOnly]) {
    if (count > 0) {
      const width = (count * BAR_MAX_WIDTH) / READER_SCALE_MAX;
      expectedSegments.push({ x: cursor, width });
      cursor += width;
    }
  }
  if (segments.length !== expectedSegments.length) return false;
  for (let i = 0; i < expectedSegments.length; i++) {
    const actual = segments[i];
    const expected = expectedSegments[i];
    if (
      !actual ||
      !expected ||
      Math.abs(actual.x - expected.x) > 1.5 ||
      Math.abs(actual.width - expected.width) > 1.5
    ) {
      return false;
    }
  }

  const expectedUniqueW = (exp.uniqueReaders * BAR_MAX_WIDTH) / READER_SCALE_MAX;
  if (Math.abs(cursor - BAR_ORIGIN_X - expectedUniqueW) > 1.5) return false;

  const hasTrack2 = uniqueRow.some(
    (r) => Math.abs(r.x - BAR_ORIGIN_X) <= 1.5 && Math.abs(r.width - BAR_MAX_WIDTH) <= 1.5,
  );
  if (!hasTrack2) return false;

  const uniqueBars = uniqueRow.filter((r) => r.width < BAR_MAX_WIDTH - 1);
  const uniqueBar = uniqueBars[0];
  const expectedRawMarkerX = BAR_ORIGIN_X + (exp.rawTotal * BAR_MAX_WIDTH) / READER_SCALE_MAX;
  const markerX = geom.markerXs[0];

  return (
    uniqueBars.length === 1 &&
    uniqueBar !== undefined &&
    Math.abs(uniqueBar.x - BAR_ORIGIN_X) <= 1.5 &&
    Math.abs(uniqueBar.width - expectedUniqueW) <= 1.5 &&
    geom.markerXs.length === 1 &&
    markerX !== undefined &&
    Math.abs(markerX - expectedRawMarkerX) <= 1.5
  );
}

function verifyPictureMetrics(
  visibleLabelText: string,
  groupText: string,
  geom: OverlapBarGeometry,
  exp: OverlapPictureExpectation,
): boolean {
  if (!verifyOverlapBars(geom, exp)) return false;
  if (!statusMatchesSvg(visibleLabelText, exp.status)) return false;

  const chMatch = visibleLabelText.match(
    new RegExp(`${escapeRegExp(exp.ch1Label)}\\s+(\\d+)\\s*\\+\\s*${escapeRegExp(exp.ch2Label)}\\s+(\\d+)`, "i"),
  );
  const splitMatch = visibleLabelText.match(/(\d+)\s+first-only\s*·\s*(\d+)\s+shared\s*·\s*(\d+)\s+second-only/i);
  const headerUniqueMatch = visibleLabelText.match(/\bUnique\s+(\d+)\b/i);
  const uniqueOnceMatch = visibleLabelText.match(/Unique\s+(\d+)\s*\(shared\s+once\)/i);
  const rawMatch = visibleLabelText.match(/Raw\s+(\d+)\s*\(\+(\d+)\s+dup\)/i);
  const activeMatch = visibleLabelText.match(/Active:\s*X\s*=\s*(\d+),\s*Y\s*=\s*(\d+)/i);

  if (!chMatch || !splitMatch || !headerUniqueMatch || !uniqueOnceMatch || !rawMatch || !activeMatch) {
    return false;
  }

  const ch1 = Number(chMatch[1]);
  const ch2 = Number(chMatch[2]);
  const firstOnly = Number(splitMatch[1]);
  const shared = Number(splitMatch[2]);
  const secondOnly = Number(splitMatch[3]);
  const headerUnique = Number(headerUniqueMatch[1]);
  const uniqueOnce = Number(uniqueOnceMatch[1]);
  const rawTotal = Number(rawMatch[1]);
  const dupCount = Number(rawMatch[2]);
  const activeX = Number(activeMatch[1]);
  const activeY = Number(activeMatch[2]);

  const svgNumbersOk =
    ch1 === exp.ch1Readers &&
    ch2 === exp.ch2Readers &&
    firstOnly === exp.firstOnly &&
    shared === exp.shared &&
    secondOnly === exp.secondOnly &&
    firstOnly + shared === ch1 &&
    secondOnly + shared === ch2 &&
    firstOnly + shared + secondOnly === exp.uniqueReaders &&
    headerUnique === exp.uniqueReaders &&
    uniqueOnce === exp.uniqueReaders &&
    rawTotal === exp.rawTotal &&
    ch1 + ch2 === rawTotal &&
    rawTotal - shared === exp.uniqueReaders &&
    dupCount === exp.shared &&
    activeX === exp.overlapA &&
    activeY === exp.overlapB;

  if (!svgNumbersOk) return false;

  const consMatch = groupText.match(
    new RegExp(
      `${escapeRegExp(exp.ch1Label)}\\s*\\((\\d+)\\)\\s*\\+\\s*${escapeRegExp(exp.ch2Label)}\\s*\\((\\d+)\\)\\s*=\\s*(\\d+)\\s+raw\\s+total\\s*\\(\\+(\\d+)\\s+double-counted\\):\\s*(\\d+)\\s+first-only,\\s*(\\d+)\\s+shared\\s*\\(counted\\s+once\\),\\s*(\\d+)\\s+second-only\\s*=\\s*(\\d+)\\s+distinct\\s+readers\\.`,
      "i",
    ),
  );
  if (!consMatch) return false;

  return (
    Number(consMatch[1]) === exp.ch1Readers &&
    Number(consMatch[2]) === exp.ch2Readers &&
    Number(consMatch[3]) === exp.rawTotal &&
    Number(consMatch[4]) === exp.shared &&
    Number(consMatch[5]) === exp.firstOnly &&
    Number(consMatch[6]) === exp.shared &&
    Number(consMatch[7]) === exp.secondOnly &&
    Number(consMatch[8]) === exp.uniqueReaders
  );
}

function verifyOverlapTableRows(tableRows: string[][], expectedRows: readonly OverlapTableRowExpectation[]): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    const chMatch = (cells[1] ?? "").match(
      new RegExp(`^${escapeRegExp(expRow.ch1Label)}\\s+(\\d+)\\s*\\+\\s*${escapeRegExp(expRow.ch2Label)}\\s+(\\d+)$`),
    );
    const rawMatch = (cells[2] ?? "").match(/^(\d+)\s*\(\+(\d+)\)$/);
    const splitMatch = (cells[3] ?? "").match(/^(\d+)\s*\/\s*(\d+)\s*\/\s*(\d+)$/);
    const uniqueMatch = (cells[4] ?? "").match(/^(\d+)$/);
    if (!chMatch || !rawMatch || !splitMatch || !uniqueMatch) return false;

    const ch1 = Number(chMatch[1]);
    const ch2 = Number(chMatch[2]);
    const rawTotal = Number(rawMatch[1]);
    const dupCount = Number(rawMatch[2]);
    const firstOnly = Number(splitMatch[1]);
    const shared = Number(splitMatch[2]);
    const secondOnly = Number(splitMatch[3]);
    const uniqueReaders = Number(uniqueMatch[1]);

    if (
      ch1 !== expRow.ch1Readers ||
      ch2 !== expRow.ch2Readers ||
      rawTotal !== expRow.rawTotal ||
      ch1 + ch2 !== rawTotal ||
      dupCount !== expRow.shared ||
      firstOnly !== expRow.firstOnly ||
      shared !== expRow.shared ||
      secondOnly !== expRow.secondOnly ||
      firstOnly + shared !== ch1 ||
      secondOnly + shared !== ch2 ||
      firstOnly + shared + secondOnly !== uniqueReaders ||
      rawTotal - shared !== uniqueReaders ||
      uniqueReaders !== expRow.uniqueReaders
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

async function locateComparisonControls(
  page: Page,
  presetOverlapA: readonly number[],
  presetOverlapB: readonly number[],
) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const overlapAInput = region.getByRole("spinbutton", { name: OVERLAP_A_INPUT_NAME });
  const overlapBInput = region.getByRole("spinbutton", { name: OVERLAP_B_INPUT_NAME });

  let presetsReady = true;
  const presetAButtons = new Map<number, Locator>();
  for (const val of presetOverlapA) {
    const btn = region.getByRole("button", { name: `X = ${val}`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetAButtons.set(val, btn);
    }
  }

  const presetBButtons = new Map<number, Locator>();
  for (const val of presetOverlapB) {
    const btn = region.getByRole("button", { name: `Y = ${val}`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetBButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    (await overlapAInput.count()) === 1 &&
    (await overlapAInput.isVisible()) &&
    (await overlapAInput.getAttribute("min")) === "0" &&
    (await overlapAInput.getAttribute("max")) === "50" &&
    (await overlapAInput.getAttribute("step")) === "1" &&
    (await overlapBInput.count()) === 1 &&
    (await overlapBInput.isVisible()) &&
    (await overlapBInput.getAttribute("min")) === "0" &&
    (await overlapBInput.getAttribute("max")) === "45" &&
    (await overlapBInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, overlapAInput, overlapBInput, presetAButtons, presetBButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

function parseWinnerUniqueReaders(winnerLine: string): number | null {
  const match = winnerLine.match(/\bat\s+(\d+)\s+distinct\s+readers\b/i);
  return match?.[1] ? Number(match[1]) : null;
}

export function baselineLineMatches(
  baselineLine: string,
  baselineOverlapA: number,
  baselineOverlapB: number,
  recommended: string,
  baselineUniqueReaders: number,
): boolean {
  const recPat = new RegExp(
    `^Baseline\\s+recommendation\\s*\\(X\\s*=\\s*${baselineOverlapA},\\s*Y\\s*=\\s*${baselineOverlapB}\\)[\\s\\S]*${escapeRegExp(recommended)}[\\s\\S]*(?<![\\d.,])\\b${baselineUniqueReaders}\\s+distinct\\s+readers\\b`,
    "i",
  );
  return recPat.test(baselineLine);
}

function activeInputsLineMatches(
  activeInputsLine: string,
  overlapA: number,
  overlapB: number,
  fixedPackageCShared: number,
): boolean {
  return (
    new RegExp(`\\bX\\s*=\\s*${overlapA}\\b`, "i").test(activeInputsLine) &&
    new RegExp(`\\bY\\s*=\\s*${overlapB}\\b`, "i").test(activeInputsLine) &&
    new RegExp(`\\bfixed\\s+at\\s+${fixedPackageCShared}\\b`, "i").test(activeInputsLine)
  );
}

export async function gradeReaderOverlapApplet(
  page: Page,
  grading: ReaderOverlapGradingSpec,
): Promise<ReaderOverlapGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen purpose, question, raw-total stakes, baseline recommendation, and flip/tie summary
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

    // 2. Readable distinct overlap pictures per package at baseline (35, 10)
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

      const geom = await readOverlapBarGeometry(group);
      const groupText = normalizeSpace(await group.innerText());
      if (!verifyPictureMetrics(pic.visibleLabelText, groupText, geom, optSpec)) {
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

    // 3. Independent X and Y scenario sweep (corners, all two-way tie families, triple tie and neighbors)
    const { region, overlapAInput, overlapBInput, presetAButtons, presetBButtons, controlsReady } =
      await locateComparisonControls(page, grading.presetOverlapA, grading.presetOverlapB);
    const scenarioSteps: OverlapScenarioStepResult[] = [];
    let independentInputsOk = true;
    let cornersOk = true;
    let twoWayTiesOk = true;
    let tripleTieOk = true;
    let flipOk = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:overlapControls");
      independentInputsOk = false;
      cornersOk = false;
      twoWayTiesOk = false;
      tripleTieOk = false;
      flipOk = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (const step of grading.scenarioSteps) {
        const beforeX = await overlapAInput.inputValue();
        const beforeY = await overlapBInput.inputValue();

        if (step.change === "x") {
          if (step.viaPreset) {
            const btn = presetAButtons.get(step.overlapA);
            if (btn) await activateControl(btn, useTouch);
          } else {
            await setNumberInput(overlapAInput, String(step.overlapA));
          }
        } else if (step.change === "y") {
          if (step.viaPreset) {
            const btn = presetBButtons.get(step.overlapB);
            if (btn) await activateControl(btn, useTouch);
          } else {
            await setNumberInput(overlapBInput, String(step.overlapB));
          }
        }

        const afterX = await overlapAInput.inputValue();
        const afterY = await overlapBInput.inputValue();
        const inputSynced = afterX === String(step.overlapA) && afterY === String(step.overlapB);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const otherPreservedOk =
          step.change === "x"
            ? afterY === beforeY && afterY === String(step.overlapB)
            : step.change === "y"
              ? afterX === beforeX && afterX === String(step.overlapA)
              : inputSynced;
        if (!otherPreservedOk) {
          independentInputsOk = false;
          reasons.push(`scenario-other-input-changed:${step.key}`);
        }

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
        const activeInputsLine = regionLines.find((line) => /^Active\s+overlaps\b/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineOverlapA,
          grading.baselineOverlapB,
          grading.gradingKey.truth.recommended,
          grading.baselineUniqueReaders,
        );
        if (!stepBaselineOk) reasons.push(`scenario-baseline-missing:${step.key}`);

        const stepActiveInputsOk = activeInputsLineMatches(
          activeInputsLine,
          step.overlapA,
          step.overlapB,
          grading.fixedPackageCShared,
        );
        if (!stepActiveInputsOk) reasons.push(`scenario-active-inputs-mismatch:${step.key}`);

        const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
        const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
        const parsedUnique = parseWinnerUniqueReaders(winnerLine);
        const uniqueMatched = parsedUnique !== null && parsedUnique === step.expectedWinnerUnique;

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (step.expectedWinners.length > 1) {
          stepTieOk = sameStringSet(foundOptions, step.expectedWinners) && hasTieWord && uniqueMatched;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            if (step.expectedWinners.length === 3) tripleTieOk = false;
            else twoWayTiesOk = false;
            reasons.push(`scenario-tie-mismatch:${step.key}`);
          }
        } else {
          stepWinnerOk = sameStringSet(foundOptions, step.expectedWinners) && !hasTieWord && uniqueMatched;
          if (!stepWinnerOk) {
            flipOk = false;
            if (step.isCorner) cornersOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        const tableRows = await readTableRows(region);
        const stepTableOk = verifyOverlapTableRows(tableRows, step.expectedRows);
        if (!stepTableOk) {
          flipOk = false;
          if (step.isCorner) cornersOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          for (const dyn of step.checkDynamicPictures) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const geom = await readOverlapBarGeometry(group);
              const groupText = normalizeSpace(await group.innerText());
              const sigChanged = pic.signature !== initialSignatures.get(dyn.label);
              const sigMatchesExpectation =
                dyn.expectSignatureChange === undefined ? true : sigChanged === dyn.expectSignatureChange;
              const geomOk =
                pic.visible &&
                Boolean(pic.signature) &&
                pic.clippedLabelCount === 0 &&
                pic.overlappingLabelCount === 0 &&
                sigMatchesExpectation;
              cardOk = geomOk && verifyPictureMetrics(pic.visibleLabelText, groupText, geom, dyn);
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              if (step.expectedWinners.length === 3) tripleTieOk = false;
              else if (step.expectedWinners.length === 2) twoWayTiesOk = false;
              if (step.isCorner) cornersOk = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        scenarioSteps.push({
          key: step.key,
          overlapA: step.overlapA,
          overlapB: step.overlapB,
          change: step.change,
          otherPreservedOk,
          baselineDistinctOk: stepBaselineOk,
          activeInputsLineOk: stepActiveInputsOk,
          winnerOk: stepWinnerOk,
          tieOk: stepTieOk,
          tableOk: stepTableOk,
          dynamicPicturesOk: stepDynamicOk,
          ok:
            inputSynced &&
            otherPreservedOk &&
            stepBaselineOk &&
            stepActiveInputsOk &&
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
      independentInputsOk &&
      cornersOk &&
      twoWayTiesOk &&
      tripleTieOk &&
      flipOk &&
      dynamicPicturesOk;

    // 4. Move to (40, 25) one input at a time, then test digits 1-3 focus without recording + Enter no-record
    let pickSetupPreservedOk = true;
    if (controlsReady) {
      const yBeforePickX = await overlapBInput.inputValue();
      await setNumberInput(overlapAInput, String(grading.pickTestOverlapA));
      if ((await overlapBInput.inputValue()) !== yBeforePickX) pickSetupPreservedOk = false;

      const xBeforePickY = await overlapAInput.inputValue();
      await setNumberInput(overlapBInput, String(grading.pickTestOverlapB));
      if ((await overlapAInput.inputValue()) !== xBeforePickY) pickSetupPreservedOk = false;
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => /^Active\s+recommendation\b/i.test(line)) ?? ""
      : "";

    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let bothInputsPreservedOk = false;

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

      bothInputsPreservedOk =
        pickSetupPreservedOk &&
        (!controlsReady ||
          ((await overlapAInput.inputValue()) === String(grading.pickTestOverlapA) &&
            (await overlapBInput.inputValue()) === String(grading.pickTestOverlapB)));
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!bothInputsPreservedOk) reasons.push("digits:inputs-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && bothInputsPreservedOk;

    // 5. Labelled one-step Pick and Undo across all three packages by default at (40, 25), retaining both X = 40 and Y = 25
    let bothInputsPreservedAfterUndoOk = true;
    const pickTargetLabels =
      grading.pickTargetLabels && grading.pickTargetLabels.length > 0 ? grading.pickTargetLabels : optionLabels;

    const choiceSteps = await gradePickUndoChoices(page, pickTargetLabels, useTouch, reasons, async (label) => {
      const restoredChoices = await Promise.all(optionLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
      const allVisible = restoredChoices.length === optionLabels.length && restoredChoices.every((el) => el !== null);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();

      let bothInputsKept = true;
      if (controlsReady) {
        const valA = await overlapAInput.inputValue();
        const valB = await overlapBInput.inputValue();
        const regionLines = await readRegionLines(region);
        const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation\b/i.test(line)) ?? "";
        const activeInputsAfter = regionLines.find((line) => /^Active\s+overlaps\b/i.test(line)) ?? "";
        const winnerLineAfter = regionLines.find((line) => /^Active\s+recommendation\b/i.test(line)) ?? "";
        bothInputsKept =
          valA === String(grading.pickTestOverlapA) &&
          valB === String(grading.pickTestOverlapB) &&
          baselineLineMatches(
            baselineLineAfter,
            grading.baselineOverlapA,
            grading.baselineOverlapB,
            grading.gradingKey.truth.recommended,
            grading.baselineUniqueReaders,
          ) &&
          activeInputsLineMatches(
            activeInputsAfter,
            grading.pickTestOverlapA,
            grading.pickTestOverlapB,
            grading.fixedPackageCShared,
          ) &&
          winnerLineBeforePick.length > 0 &&
          winnerLineAfter === winnerLineBeforePick;
      }

      if (!bothInputsKept) {
        bothInputsPreservedAfterUndoOk = false;
        reasons.push(`undo-lost-inputs:${label}`);
      }
      const chooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
      return chooserOk && bothInputsKept;
    });

    const choicesPassed =
      choiceSteps.length === pickTargetLabels.length && choiceSteps.every((s) => s.ok) && bothInputsPreservedAfterUndoOk;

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
        independentInputsOk,
        cornersOk,
        twoWayTiesOk,
        tripleTieOk,
        flipOk,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        bothInputsPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        bothInputsPreservedAfterUndoOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
