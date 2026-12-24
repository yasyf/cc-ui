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

export type { ChoiceStepGradeResult, FirstActivationEffectResult };

export type StageBottleneck = "scenery" | "lights" | "both";
export type StageWaitingTrack = "scenery" | "lights" | "none";
export type StagePlanStatus = "winner" | "tied" | "behind";

export interface StageOptionTimelineExpectation {
  label: string;
  sceneryMin: number;
  lightsMin: number;
  joinMin: number;
  finishMin: number;
  waitingMin: number;
  bottleneck: StageBottleneck;
  waitingTrack: StageWaitingTrack;
  workSumMin: number;
  status: StagePlanStatus;
}

export interface StageScheduleRowExpectation {
  label: string;
  sceneryMin: number;
  lightsMin: number;
  bottleneck: StageBottleneck;
  waitingTrack: StageWaitingTrack;
  waitingMin: number;
  joinMin: number;
  finishMin: number;
  workSumMin: number;
}

export interface StageScenarioStepExpectation {
  key: string;
  lightsMin: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerFinishMin: number;
  expectedRows: readonly StageScheduleRowExpectation[];
  checkDynamicTimelines?: readonly StageOptionTimelineExpectation[];
}

export interface StageSetupGradingSpec {
  gradingKey: DecisionGradingKey;
  sceneryBaseMin: number;
  rehearsalMin: number;
  baselineLightsMin: number;
  baselineFinishMin: number;
  pickTestLightsMin: number;
  pickTargetLabels?: readonly string[];
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    flipCaveat: readonly RegExp[];
  };
  optionTimelines: readonly StageOptionTimelineExpectation[];
  minTimelineLabelPx: number;
  presetLights: readonly number[];
  scenarioSteps: readonly StageScenarioStepExpectation[];
}

export interface StageScenarioStepResult {
  key: string;
  lightsMin: number;
  baselineDistinctOk: boolean;
  setupLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
  dynamicTimelinesOk: boolean;
  ok: boolean;
}

export interface StageSetupGradeReport {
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
  timelines: {
    optionCount: number;
    distinctTimelineCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    scheduleOk: boolean;
    passed: boolean;
  };
  scenarios: {
    controlsReady: boolean;
    steps: StageScenarioStepResult[];
    tieAt17Ok: boolean;
    noWaitSplitAt20Ok: boolean;
    tieAt23Ok: boolean;
    flipOk: boolean;
    dynamicTimelinesOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    lightsPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    lightsPreservedAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

export interface StageSetupFirstPresetOptions {
  lightsMin: number;
  expectedConsequence?: string;
}

export interface StageSetupFirstPresetReport {
  lightsMin: number;
  useTouch: boolean;
  initialScrollX: number;
  initialScrollY: number;
  scrollXAfter: number;
  scrollYAfter: number;
  initialInputValue: string;
  inputValueAfter: string;
  initialWinnerLine: string;
  winnerLineAfter: string;
  expectedConsequence: string;
  effect: FirstActivationEffectResult;
  initialDefaultOk: boolean;
  noScrollOk: boolean;
  inputSyncedOk: boolean;
  baselineOk: boolean;
  setupLineOk: boolean;
  winnerOk: boolean;
  tableOk: boolean;
  noRecordOk: boolean;
  reasons: string[];
  passed: boolean;
}

interface TimelineBarRect {
  x: number;
  y: number;
  width: number;
  end: number;
}

const STAGE_REGION_NAME = /lights\s+duration\s+and\s+parallel\s+stage\s+schedule/i;
const LIGHTS_INPUT_NAME = /lights\s+setup\s+duration\s+l\s*\(min\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const TRACK_LABEL_PATTERNS: readonly RegExp[] = [/\bScenery\b/i, /\bLights\b/i, /\bRehearsal\b/i];

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: StagePlanStatus): boolean {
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

async function readParallelTimelineBars(group: Locator): Promise<TimelineBarRect[][]> {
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
        height < 6 ||
        height > 24
      ) {
        continue;
      }
      found.push({ x, y, width, end: x + width });
    }
    return found;
  });

  const sorted = [...rects].sort((a, b) => a.y - b.y || a.x - b.x);
  const rows: TimelineBarRect[][] = [];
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

function verifyParallelBars(rows: readonly TimelineBarRect[][], exp: StageOptionTimelineExpectation): boolean {
  if (rows.length !== 3) return false;
  const row0 = rows[0];
  const row1 = rows[1];
  const row2 = rows[2];
  const sceneryBar = row0?.[0];
  const lightsBar = row1?.[0];
  const rehearsalBar = row2?.[0];
  if (!row0 || !row1 || !row2 || !sceneryBar || !lightsBar || !rehearsalBar) return false;
  if (row2.length !== 1 || rehearsalBar.width <= 4) return false;

  // Both parallel tracks start together at minute 0; rehearsal starts only after both finish.
  if (Math.abs(sceneryBar.x - lightsBar.x) > 1.5) return false;
  const joinEnd = Math.max(sceneryBar.end, lightsBar.end);
  if (Math.abs(rehearsalBar.x - joinEnd) > 1.5) return false;

  if (exp.waitingMin === 0) {
    return row0.length === 1 && row1.length === 1 && Math.abs(sceneryBar.end - lightsBar.end) <= 1.5;
  }
  if (exp.waitingTrack === "scenery") {
    const waitBar = row0[1];
    return (
      row0.length === 2 &&
      row1.length === 1 &&
      waitBar !== undefined &&
      sceneryBar.end < lightsBar.end - 1 &&
      Math.abs(waitBar.x - sceneryBar.end) <= 1.5 &&
      Math.abs(waitBar.end - lightsBar.end) <= 1.5
    );
  }
  if (exp.waitingTrack === "lights") {
    const waitBar = row1[1];
    return (
      row1.length === 2 &&
      row0.length === 1 &&
      waitBar !== undefined &&
      lightsBar.end < sceneryBar.end - 1 &&
      Math.abs(waitBar.x - lightsBar.end) <= 1.5 &&
      Math.abs(waitBar.end - sceneryBar.end) <= 1.5
    );
  }
  return false;
}

function verifyTimelineSchedule(
  visibleLabelText: string,
  groupText: string,
  barRows: readonly TimelineBarRect[][],
  exp: StageOptionTimelineExpectation,
  rehearsalMin: number,
): boolean {
  const bottleneckSvgPat =
    exp.bottleneck === "both"
      ? /\bBoth\s+critical\b/i
      : exp.bottleneck === "scenery"
        ? /\bBottleneck:\s*Scenery\b/i
        : /\bBottleneck:\s*Lights\b/i;

  const waitSvgPat =
    exp.waitingMin === 0
      ? /\bNo\s+wait\s*\(\s*0m\s*\)/i
      : exp.waitingTrack === "scenery"
        ? new RegExp(`Scenery\\s+waits\\s+${exp.waitingMin}m\\b`, "i")
        : new RegExp(`Lights\\s+waits\\s+${exp.waitingMin}m\\b`, "i");

  const svgOk =
    verifyParallelBars(barRows, exp) &&
    statusMatchesSvg(visibleLabelText, exp.status) &&
    new RegExp(`Scenery\\s+${exp.sceneryMin}m\\s*·\\s*Lights\\s+${exp.lightsMin}m`, "i").test(visibleLabelText) &&
    new RegExp(`Finish\\s+${exp.finishMin}\\s*min\\b`, "i").test(visibleLabelText) &&
    bottleneckSvgPat.test(visibleLabelText) &&
    waitSvgPat.test(visibleLabelText) &&
    new RegExp(`Rehearsal\\s+${exp.joinMin}[–-]${exp.finishMin}m\\s*\\(${rehearsalMin}m\\)`, "i").test(
      visibleLabelText,
    ) &&
    new RegExp(`Work\\s+sum\\s+${exp.workSumMin}m\\b`, "i").test(visibleLabelText);

  const bottleneckTextPat =
    exp.bottleneck === "both"
      ? /both\s+critical[\s\S]*0\s*min\s+wait/i
      : exp.bottleneck === "scenery"
        ? new RegExp(`Scenery\\s+bottleneck[\\s\\S]*lights\\s+waits\\s+${exp.waitingMin}\\s*min`, "i")
        : new RegExp(`Lights\\s+bottleneck[\\s\\S]*scenery\\s+waits\\s+${exp.waitingMin}\\s*min`, "i");

  const textOk =
    new RegExp(`Scenery\\s+${exp.sceneryMin}\\s*min[\\s\\S]*Lights\\s+${exp.lightsMin}\\s*min`, "i").test(groupText) &&
    bottleneckTextPat.test(groupText) &&
    new RegExp(
      `rehearsal\\s+${exp.joinMin}[–-]${exp.finishMin}\\s*min[\\s\\S]*finish\\s+${exp.finishMin}\\s*min[\\s\\S]*work\\s+sum\\s+${exp.workSumMin}\\s*min`,
      "i",
    ).test(groupText);

  return svgOk && textOk;
}

function parseTracksCell(text: string): { sceneryMin: number; lightsMin: number } | null {
  const match = text.match(/^(\d+)\s*m(?:in)?\s*\/\s*(\d+)\s*m(?:in)?$/i);
  if (!match || !match[1] || !match[2]) return null;
  return { sceneryMin: Number(match[1]), lightsMin: Number(match[2]) };
}

function parseBottleneckWaitCell(
  text: string,
): { bottleneck: StageBottleneck; waitingTrack: StageWaitingTrack; waitingMin: number } | null {
  if (/^Both\s+critical\s*\(\s*0\s*m(?:in)?\s+wait\s*\)$/i.test(text)) {
    return { bottleneck: "both", waitingTrack: "none", waitingMin: 0 };
  }
  const match = text.match(/^(Scenery|Lights)\s*\(\s*(scenery|lights)\s+waits\s+(\d+)\s*m(?:in)?\s*\)$/i);
  if (!match || !match[1] || !match[2] || !match[3]) return null;
  return {
    bottleneck: match[1].toLowerCase() as "scenery" | "lights",
    waitingTrack: match[2].toLowerCase() as "scenery" | "lights",
    waitingMin: Number(match[3]),
  };
}

function parseRehearsalCell(text: string): { joinMin: number; finishMin: number } | null {
  const match = text.match(/^(\d+)\s*(?:[–-]|to)\s*(\d+)\s*m(?:in)?$/i);
  if (!match || !match[1] || !match[2]) return null;
  return { joinMin: Number(match[1]), finishMin: Number(match[2]) };
}

function parseFinishSumCell(text: string): { finishMin: number; workSumMin: number } | null {
  const match = text.match(/^(\d+)\s*m(?:in)?\s*\(\s*(\d+)\s*m(?:in)?\s+sum\s*\)$/i);
  if (!match || !match[1] || !match[2]) return null;
  return { finishMin: Number(match[1]), workSumMin: Number(match[2]) };
}

function verifyScheduleTableRows(
  tableRows: string[][],
  expectedRows: readonly StageScheduleRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;
    const tracks = parseTracksCell(cells[1] ?? "");
    const bw = parseBottleneckWaitCell(cells[2] ?? "");
    const reh = parseRehearsalCell(cells[3] ?? "");
    const fin = parseFinishSumCell(cells[4] ?? "");
    if (!tracks || !bw || !reh || !fin) return false;
    if (tracks.sceneryMin !== expRow.sceneryMin || tracks.lightsMin !== expRow.lightsMin) return false;
    if (
      bw.bottleneck !== expRow.bottleneck ||
      bw.waitingTrack !== expRow.waitingTrack ||
      bw.waitingMin !== expRow.waitingMin
    ) {
      return false;
    }
    if (reh.joinMin !== expRow.joinMin || reh.finishMin !== expRow.finishMin) return false;
    if (fin.finishMin !== expRow.finishMin || fin.workSumMin !== expRow.workSumMin) return false;
  }
  return true;
}

async function setNumberInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateLightsControls(page: Page, presetLights: readonly number[]) {
  const stageRegion = page.getByRole("region", { name: STAGE_REGION_NAME });
  const lightsInput = stageRegion.getByRole("spinbutton", { name: LIGHTS_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetLights) {
    const btn = stageRegion.getByRole("button", { name: String(val), exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible()) || !(await btn.isEnabled())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await stageRegion.count()) === 1 &&
    (await stageRegion.isVisible()) &&
    (await lightsInput.count()) === 1 &&
    (await lightsInput.isVisible()) &&
    (await lightsInput.getAttribute("min")) === "10" &&
    (await lightsInput.getAttribute("max")) === "30" &&
    (await lightsInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { stageRegion, lightsInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

export function buildBaselineLinePattern(
  grading: Pick<StageSetupGradingSpec, "baselineLightsMin" | "baselineFinishMin" | "gradingKey">,
): RegExp {
  return new RegExp(
    `Baseline\\s+recommendation[\\s\\S]*L\\s*=\\s*${grading.baselineLightsMin}(?!\\d|[.,]\\d)[\\s\\S]*${escapeRegExp(grading.gradingKey.truth.recommended)}[\\s\\S]*(?<![\\d.,])${grading.baselineFinishMin}\\s*min`,
    "i",
  );
}

interface EvaluatedStageScenarioStep {
  inputValue: string;
  inputSynced: boolean;
  winnerLine: string;
  baselineOk: boolean;
  setupLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
}

async function evaluateStageScenarioStep(
  stageRegion: Locator,
  lightsInput: Locator,
  optionLabels: readonly string[],
  baselineLinePattern: RegExp,
  grading: Pick<StageSetupGradingSpec, "sceneryBaseMin" | "rehearsalMin">,
  step: StageScenarioStepExpectation,
): Promise<EvaluatedStageScenarioStep> {
  const inputValue = await lightsInput.inputValue();
  const inputSynced = inputValue === String(step.lightsMin);

  const regionLines = await readRegionLines(stageRegion);
  const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
  const setupLine = regionLines.find((line) => /^Active\s+setup/i.test(line)) ?? "";
  const winnerLine = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";

  const baselineOk = baselineLinePattern.test(baselineLine);
  const setupLineOk =
    new RegExp(`Scenery\\s+${grading.sceneryBaseMin}\\s*min`, "i").test(setupLine) &&
    new RegExp(`Lights\\s+L\\s*=\\s*${step.lightsMin}\\s*min`, "i").test(setupLine) &&
    new RegExp(`Rehearsal\\s+${grading.rehearsalMin}\\s*min`, "i").test(setupLine);

  const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
  const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
  const finishMatched = new RegExp(`\\bat\\s+${step.expectedWinnerFinishMin}\\s*min\\b`, "i").test(winnerLine);

  let winnerOk = false;
  let tieOk = true;
  if (step.expectedWinners.length > 1) {
    tieOk = sameStringSet(foundOptions, step.expectedWinners) && hasTieWord && finishMatched;
    winnerOk = tieOk;
  } else {
    winnerOk = sameStringSet(foundOptions, step.expectedWinners) && !hasTieWord && finishMatched;
  }

  const tableRows = await readTableRows(stageRegion);
  const tableOk = verifyScheduleTableRows(tableRows, step.expectedRows);

  return {
    inputValue,
    inputSynced,
    winnerLine,
    baselineOk,
    setupLineOk,
    winnerOk,
    tieOk,
    tableOk,
  };
}

export async function gradeStageSetupApplet(
  page: Page,
  grading: StageSetupGradingSpec,
): Promise<StageSetupGradeReport> {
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

    // 2. Distinct per-option parallel timelines at base lighting L = 16
    let geometryOk = true;
    let scheduleOk = true;
    const seenSignatures = new Set<string>();
    const initialSignatures = new Map<string, string>();
    let minLabelPx = Infinity;

    for (const optSpec of grading.optionTimelines) {
      const group = page.getByRole("group", { name: optSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`timeline:missing-group:${optSpec.label}`);
        geometryOk = false;
        scheduleOk = false;
        continue;
      }

      const cardHeading = group.locator("h3").first();
      if ((await cardHeading.count()) === 1) {
        const cardTitle = normalizeSpace(await cardHeading.innerText());
        if (NUMBER_PREFIX_PATTERN.test(cardTitle)) {
          reasons.push(`timeline:number-prefix:${optSpec.label}`);
          geometryOk = false;
        }
      }

      const pic = await readSvgLabelEvidence(group);
      const picOk = pic.visible && Boolean(pic.signature);
      if (!picOk) reasons.push(`timeline:missing-svg:${optSpec.label}`);
      else {
        seenSignatures.add(pic.signature!);
        initialSignatures.set(optSpec.label, pic.signature!);
      }
      if (!pic.fitsViewport) reasons.push(`timeline:overflow:${optSpec.label}`);

      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minTimelineLabelPx;
      if (!labelSizeOk) reasons.push(`timeline:label-too-small:${optSpec.label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`timeline:label-clipped:${optSpec.label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) {
        reasons.push(`timeline:label-overlap:${optSpec.label}:${pic.overlappingLabelCount}`);
      }

      const trackLabelsOk = TRACK_LABEL_PATTERNS.every((pat) => pat.test(pic.visibleLabelText));
      if (!trackLabelsOk) reasons.push(`timeline:track-labels-missing:${optSpec.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        !trackLabelsOk
      ) {
        geometryOk = false;
      }

      const barRows = await readParallelTimelineBars(group);
      const groupText = normalizeSpace(await group.innerText());
      const optionSchedOk = verifyTimelineSchedule(
        pic.visibleLabelText,
        groupText,
        barRows,
        optSpec,
        grading.rehearsalMin,
      );
      if (!optionSchedOk) {
        scheduleOk = false;
        reasons.push(`timeline:schedule-mismatch:${optSpec.label}`);
      }
    }

    const optionCount = grading.optionTimelines.length;
    const distinctTimelineCount = seenSignatures.size;
    if (distinctTimelineCount < optionCount) {
      geometryOk = false;
      reasons.push(`timelines:duplicate:${distinctTimelineCount}/${optionCount}`);
    }
    const timelinesPassed = geometryOk && scheduleOk && distinctTimelineCount === optionCount;

    // 3. Interactive lighting duration sweep (L = 16, 17, 18, 20, 22, 23, 24)
    const { stageRegion, lightsInput, presetButtons, controlsReady } = await locateLightsControls(
      page,
      grading.presetLights,
    );
    const baselineLinePattern = buildBaselineLinePattern(grading);
    const scenarioSteps: StageScenarioStepResult[] = [];
    let tieAt17Ok = true;
    let noWaitSplitAt20Ok = true;
    let tieAt23Ok = true;
    let flipOk = true;
    let dynamicTimelinesOk = true;

    if (!controlsReady) {
      reasons.push("missing:lightsControls");
      tieAt17Ok = false;
      noWaitSplitAt20Ok = false;
      tieAt23Ok = false;
      flipOk = false;
      dynamicTimelinesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (const step of grading.scenarioSteps) {
        if (step.viaPreset) {
          const btn = presetButtons.get(step.lightsMin);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(lightsInput, String(step.lightsMin));
        }

        const evaluated = await evaluateStageScenarioStep(
          stageRegion,
          lightsInput,
          optionLabels,
          baselineLinePattern,
          grading,
          step,
        );
        if (!evaluated.inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);
        if (!evaluated.baselineOk) reasons.push(`scenario-baseline-missing:${step.key}`);
        if (!evaluated.setupLineOk) reasons.push(`scenario-setup-mismatch:${step.key}`);

        if (step.expectedWinners.length > 1) {
          if (!evaluated.tieOk) {
            if (step.lightsMin === 17) tieAt17Ok = false;
            if (step.lightsMin === 23) tieAt23Ok = false;
            reasons.push(`scenario-tie-mismatch:${step.key}`);
          }
        } else if (!evaluated.winnerOk) {
          if (step.lightsMin >= 18) flipOk = false;
          if (step.lightsMin === 20) noWaitSplitAt20Ok = false;
          reasons.push(`scenario-winner-mismatch:${step.key}`);
        }

        if (!evaluated.tableOk) {
          if (step.lightsMin >= 18) flipOk = false;
          if (step.lightsMin === 20) noWaitSplitAt20Ok = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicTimelines) {
          for (const dyn of step.checkDynamicTimelines) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const barRows = await readParallelTimelineBars(group);
              const groupText = normalizeSpace(await group.innerText());
              const geomOk =
                pic.visible &&
                Boolean(pic.signature) &&
                pic.clippedLabelCount === 0 &&
                pic.overlappingLabelCount === 0 &&
                pic.signature !== initialSignatures.get(dyn.label);
              cardOk =
                geomOk &&
                verifyTimelineSchedule(pic.visibleLabelText, groupText, barRows, dyn, grading.rehearsalMin);
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicTimelinesOk = false;
              if (step.lightsMin === 17) tieAt17Ok = false;
              if (step.lightsMin === 20 && dyn.waitingMin === 0) noWaitSplitAt20Ok = false;
              if (step.lightsMin === 23) tieAt23Ok = false;
              reasons.push(`scenario-timeline-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        scenarioSteps.push({
          key: step.key,
          lightsMin: step.lightsMin,
          baselineDistinctOk: evaluated.baselineOk,
          setupLineOk: evaluated.setupLineOk,
          winnerOk: evaluated.winnerOk,
          tieOk: evaluated.tieOk,
          tableOk: evaluated.tableOk,
          dynamicTimelinesOk: stepDynamicOk,
          ok:
            evaluated.inputSynced &&
            evaluated.baselineOk &&
            evaluated.setupLineOk &&
            evaluated.winnerOk &&
            evaluated.tieOk &&
            evaluated.tableOk &&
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
      tieAt17Ok &&
      noWaitSplitAt20Ok &&
      tieAt23Ok &&
      flipOk &&
      dynamicTimelinesOk;

    // 4. Digits 1-3 move actual focus on changing digits without recording (at active L = 20) + Enter no-record
    if (controlsReady) {
      await setNumberInput(lightsInput, String(grading.pickTestLightsMin));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(stageRegion)).find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? ""
      : "";

    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let lightsPreservedOk = false;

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

      lightsPreservedOk = !controlsReady || (await lightsInput.inputValue()) === String(grading.pickTestLightsMin);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!lightsPreservedOk) reasons.push("digits:lights-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && lightsPreservedOk;

    // 5. Labelled one-step Pick and Undo across all three crew plans by default at L = 20, retaining L = 20, baseline and Current computed winner lines, and chooser
    let lightsPreservedAfterUndoOk = true;
    const pickTargetLabels =
      grading.pickTargetLabels && grading.pickTargetLabels.length > 0 ? grading.pickTargetLabels : optionLabels;

    const choiceSteps = await gradePickUndoChoices(page, pickTargetLabels, useTouch, reasons, async (label) => {
      const restoredChoices = await Promise.all(optionLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
      const allVisible = restoredChoices.length === optionLabels.length && restoredChoices.every((el) => el !== null);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();

      let lightsKept = true;
      if (controlsReady) {
        const inputVal = await lightsInput.inputValue();
        const regionLines = await readRegionLines(stageRegion);
        const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
        const setupLineAfter = regionLines.find((line) => /^Active\s+setup/i.test(line)) ?? "";
        const winnerLineAfter = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";
        lightsKept =
          inputVal === String(grading.pickTestLightsMin) &&
          baselineLinePattern.test(baselineLineAfter) &&
          new RegExp(`Scenery\\s+${grading.sceneryBaseMin}\\s*min`, "i").test(setupLineAfter) &&
          new RegExp(`Lights\\s+L\\s*=\\s*${grading.pickTestLightsMin}\\s*min`, "i").test(setupLineAfter) &&
          new RegExp(`Rehearsal\\s+${grading.rehearsalMin}\\s*min`, "i").test(setupLineAfter) &&
          winnerLineBeforePick.length > 0 &&
          winnerLineAfter === winnerLineBeforePick;
      }

      if (!lightsKept) {
        lightsPreservedAfterUndoOk = false;
        reasons.push(`undo-lost-lights:${label}`);
      }
      const chooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
      return chooserOk && lightsKept;
    });

    const choicesPassed =
      choiceSteps.length === pickTargetLabels.length && choiceSteps.every((s) => s.ok) && lightsPreservedAfterUndoOk;

    const passed =
      reasons.length === 0 && leadPassed && timelinesPassed && scenariosPassed && digitsPassed && choicesPassed;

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
      timelines: {
        optionCount,
        distinctTimelineCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        scheduleOk,
        passed: timelinesPassed,
      },
      scenarios: {
        controlsReady,
        steps: scenarioSteps,
        tieAt17Ok,
        noWaitSplitAt20Ok,
        tieAt23Ok,
        flipOk,
        dynamicTimelinesOk,
        passed: scenariosPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        lightsPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        lightsPreservedAfterUndoOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}

export async function gradeStageSetupFirstPresetActivation(
  page: Page,
  grading: StageSetupGradingSpec,
  options: StageSetupFirstPresetOptions,
): Promise<StageSetupFirstPresetReport> {
  const step = grading.scenarioSteps.find((s) => s.lightsMin === options.lightsMin && s.viaPreset);
  const newWinner = step?.expectedWinners[0];
  if (!step || step.expectedWinners.length !== 1 || !newWinner) {
    throw new Error(`No single-winner stage-setup preset step configured for L = ${options.lightsMin}`);
  }
  if (newWinner === grading.gradingKey.truth.recommended) {
    throw new Error(`Stage-setup preset L = ${options.lightsMin} does not change the baseline winner`);
  }

  const expectedConsequence =
    options.expectedConsequence ??
    `Current computed winner (L = ${step.lightsMin}): ${newWinner} wins at ${step.expectedWinnerFinishMin} min`;
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const baselineLinePattern = buildBaselineLinePattern(grading);

  await installEventListeners(page);
  try {
    const initialScroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const { stageRegion, lightsInput, presetButtons, controlsReady } = await locateLightsControls(
      page,
      grading.presetLights,
    );
    const presetBtn = presetButtons.get(options.lightsMin);
    if (!controlsReady || !presetBtn) {
      throw new Error(`Missing visible stage-setup preset control for L = ${options.lightsMin}`);
    }

    const initialInputValue = await lightsInput.inputValue();
    const initialLines = await readRegionLines(stageRegion);
    const initialWinnerLine = initialLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";
    const beforeLog = await readEventLog(page);

    const initialDefaultOk =
      initialInputValue === String(grading.baselineLightsMin) &&
      initialWinnerLine.includes(grading.gradingKey.truth.recommended) &&
      new RegExp(`\\bat\\s+${grading.baselineFinishMin}\\s*min\\b`, "i").test(initialWinnerLine);
    if (!initialDefaultOk) reasons.push("first-activation:not-fresh-baseline");

    const effect = await checkFirstActivationVisibleEffect({
      control: presetBtn,
      expectedConsequence,
      useTouch,
    });

    const scrollAfter = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const evaluated = await evaluateStageScenarioStep(
      stageRegion,
      lightsInput,
      optionLabels,
      baselineLinePattern,
      grading,
      step,
    );

    const noScrollOk =
      initialScroll.x === 0 && initialScroll.y === 0 && scrollAfter.x === 0 && scrollAfter.y === 0;
    if (!noScrollOk) reasons.push("first-activation:scrolled");
    if (!evaluated.inputSynced) reasons.push(`first-activation:input-mismatch:${step.key}`);
    if (!evaluated.baselineOk) reasons.push(`first-activation:baseline-missing:${step.key}`);
    if (!evaluated.setupLineOk) reasons.push(`first-activation:setup-mismatch:${step.key}`);
    if (!evaluated.winnerOk) reasons.push(`first-activation:winner-mismatch:${step.key}`);
    if (!evaluated.tableOk) reasons.push(`first-activation:table-mismatch:${step.key}`);
    if (!effect.passed && effect.reason) reasons.push(effect.reason);

    const afterLog = await readEventLog(page);
    const noRecordOk =
      afterLog.picks.length === beforeLog.picks.length && (await page.getByRole("status").count()) === 0;
    if (!noRecordOk) reasons.push("first-activation:recorded-during-explore");

    const passed =
      reasons.length === 0 &&
      initialDefaultOk &&
      effect.passed &&
      noScrollOk &&
      evaluated.inputSynced &&
      evaluated.baselineOk &&
      evaluated.setupLineOk &&
      evaluated.winnerOk &&
      evaluated.tableOk &&
      noRecordOk;

    return {
      lightsMin: options.lightsMin,
      useTouch,
      initialScrollX: initialScroll.x,
      initialScrollY: initialScroll.y,
      scrollXAfter: scrollAfter.x,
      scrollYAfter: scrollAfter.y,
      initialInputValue,
      inputValueAfter: evaluated.inputValue,
      initialWinnerLine,
      winnerLineAfter: evaluated.winnerLine,
      expectedConsequence,
      effect,
      initialDefaultOk,
      noScrollOk,
      inputSyncedOk: evaluated.inputSynced,
      baselineOk: evaluated.baselineOk,
      setupLineOk: evaluated.setupLineOk,
      winnerOk: evaluated.winnerOk,
      tableOk: evaluated.tableOk,
      noRecordOk,
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
