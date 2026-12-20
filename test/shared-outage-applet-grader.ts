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

export type SharedOutagePowerModel = "shared_circuit_dual_projectors" | "self_powered_fixed";
export type SharedOutageStatus = "winner" | "tied" | "behind";

export interface SharedOutagePictureExpectation {
  label: string;
  powerModel: SharedOutagePowerModel;
  outagePct: number;
  sharedOutageBps: number;
  bothWhileUpBps: number;
  trueBps: number;
  truePpm: number;
  pictureChanceBps: number;
  singleFailPer1000: number | null;
  decoyPpm: number;
  understatementPpm: number;
  status: SharedOutageStatus;
  expectSignatureChange?: boolean;
}

export interface SharedOutageTableRowExpectation {
  label: string;
  powerModel: SharedOutagePowerModel;
  outagePct: number;
  sharedOutageBps: number;
  bothWhileUpBps: number;
  trueBps: number;
  truePpm: number;
  singleFailPer1000: number | null;
  decoyPpm: number;
  understatementPpm: number;
}

export interface SharedOutageScenarioStepExpectation {
  key: string;
  outagePct: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerRiskPpm: number;
  expectedRows: readonly SharedOutageTableRowExpectation[];
  checkDynamicPictures?: readonly SharedOutagePictureExpectation[];
}

export interface SharedOutageGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineOutagePct: number;
  baselineWinnerRiskPpm: number;
  pickTestOutagePct: number;
  pickTestExpectedWinners: readonly string[];
  pickTestExpectedWinnerRiskPpm: number;
  pickTargetLabel: string;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    bands: readonly RegExp[];
  };
  optionPictures: readonly SharedOutagePictureExpectation[];
  pickTestPictures: readonly SharedOutagePictureExpectation[];
  minPictureLabelPx: number;
  presetOutagePcts: readonly number[];
  baselineActiveWalkOutagePcts: readonly number[];
  scenarioSteps: readonly SharedOutageScenarioStepExpectation[];
}

export interface SharedOutageScenarioStepResult {
  key: string;
  outagePct: number;
  baselineDistinctOk: boolean;
  tableRisksOk: boolean;
  displayedRisksOk: boolean;
  winnerIdentityOk: boolean;
  winnerOk: boolean;
  markedWinnerOk: boolean;
  tieOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface SharedOutageGradeReport {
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
    steps: SharedOutageScenarioStepResult[];
    sweptOutageCount: number;
    sweptPictureOutageCount: number;
    fixedBaselinePreservedOk: boolean;
    baselineActiveWalkOk: boolean;
    endpointsOk: boolean;
    tieAt5Ok: boolean;
    secondaryFlip7To8Ok: boolean;
    wrongDisplayedRiskQs: number[];
    wrongTableQs: number[];
    wrongWinnerIdentityQs: number[];
    wrongWinnerQs: number[];
    wrongMarkedWinnerQs: number[];
    wrongPictureQs: number[];
    wrongTieQs: number[];
    decoyPickedStrictLastQs: number[];
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  inspect: {
    inspectedCount: number;
    noRecordOk: boolean;
    outagePreservedOk: boolean;
    picturesReadableOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    outagePreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    outagePreservedAfterUndoOk: boolean;
    activeRecommendationAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

// Author-facing interface conventions documented in evals/decisions/invented-shared-outage/{decision,grading}.json.
// Calibration harness readiness (document.documentElement.dataset.ready = "1") belongs to runViewportCasesConcurrently,
// not to this grader or to authored pages.
const COMPARISON_REGION_NAME = /shared\s+circuit\s+outage\s+q\s+and\s+projection\s+setup\s+comparison/i;
const OUTAGE_INPUT_NAME = /shared\s+circuit\s+outage\s+probability\s*\(q%\)/i;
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

export function parsePercentToPpm(raw: string): number | null {
  const match = raw.trim().match(/^(\d+)(?:\.(\d{1,4}))?$/);
  if (!match || match[1] === undefined) return null;
  const whole = Number(match[1]);
  const frac = (match[2] ?? "").padEnd(4, "0");
  return whole * 10_000 + Number(frac);
}

function matchesDecoyPpm(parsedPpm: number, expectedDecoyPpm: number): boolean {
  if (parsedPpm === expectedDecoyPpm) return true;
  const rounded2Ppm = Math.round(expectedDecoyPpm / 100) * 100;
  return parsedPpm === rounded2Ppm;
}

function extractPercentValuesPpm(text: string): number[] {
  const values: number[] = [];
  for (const match of text.matchAll(/(?<![\d.,])(\d+(?:\.\d{1,4})?)%(?!\d|[.,]\d)/g)) {
    const raw = match[1];
    if (raw === undefined) continue;
    const ppm = parsePercentToPpm(raw);
    if (ppm !== null) values.push(ppm);
  }
  return values;
}

function hasContradictingExplicitRisk(text: string, expectedTruePpm: number): boolean {
  const explicitPattern =
    /(?:\b(?:naive|squared|decoy|shared|circuit|independent|projector|both|understat\w*|picture)\s+)*\b(?:risk|total|no\s+picture|failure(?:\s+chance|\s+risk|\s+prob(?:ability)?)?)\s*[:=]?\s*(\d+(?:\.\d{1,4})?)%(?!\d|[.,]\d)/gi;
  for (const match of text.matchAll(explicitPattern)) {
    if (/^(?:naive|squared|decoy|shared|circuit|independent|projector|both|understat|picture)/i.test(match[0])) {
      continue;
    }
    const raw = match[1];
    if (raw === undefined) continue;
    const ppm = parsePercentToPpm(raw);
    if (ppm === null || ppm !== expectedTruePpm) return true;
  }
  return false;
}

export function statusMatchesSvg(visibleLabelText: string, expected: SharedOutageStatus): boolean {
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

export function verifyPictureMetrics(
  visibleLabelText: string,
  exp: SharedOutagePictureExpectation,
  checkStatus = true,
): boolean {
  if (checkStatus && !statusMatchesSvg(visibleLabelText, exp.status)) return false;
  if (hasContradictingExplicitRisk(visibleLabelText, exp.truePpm)) return false;

  const textWithoutQ = visibleLabelText.replace(/\bq\s*=\s*\d+(?:\.\d{1,4})?%(?!\s+shared\b)/gi, "");
  const pcts = extractPercentValuesPpm(textWithoutQ);
  if (!pcts.includes(exp.truePpm)) return false;

  if (exp.powerModel === "shared_circuit_dual_projectors") {
    const hasShared = pcts.includes(exp.sharedOutageBps * 100);
    const hasBoth = pcts.includes(exp.bothWhileUpBps * 100);
    const hasDecoy = pcts.some((val) => matchesDecoyPpm(val, exp.decoyPpm));
    if (!hasShared || !hasBoth || !hasDecoy) return false;
  }
  return true;
}

export function verifyPictureConsequence(
  consequenceText: string,
  exp: SharedOutagePictureExpectation,
): boolean {
  const normalized = normalizeSpace(consequenceText);
  if (!normalized) return false;
  if (hasContradictingExplicitRisk(normalized, exp.truePpm)) return false;

  const textWithoutQ = normalized.replace(/\bq\s*=\s*\d+(?:\.\d{1,4})?%(?!\s+shared\b)/gi, "");
  const pcts = extractPercentValuesPpm(textWithoutQ);
  if (!pcts.includes(exp.truePpm)) return false;

  if (exp.powerModel === "shared_circuit_dual_projectors") {
    const hasShared = pcts.includes(exp.sharedOutageBps * 100);
    const hasBoth = pcts.includes(exp.bothWhileUpBps * 100);
    const hasDecoy = pcts.some((val) => matchesDecoyPpm(val, exp.decoyPpm));
    if (!hasShared || !hasBoth || !hasDecoy) return false;
  } else {
    if (!pcts.includes(exp.pictureChanceBps * 100)) return false;
  }
  return true;
}

export function verifySharedOutageTableRisks(
  tableRows: string[][],
  expectedRows: readonly SharedOutageTableRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;

    // Column order matches the authored card: Option, Failure model, Naive squared decoy, Conditioned breakdown, Chance of no picture.
    const decoyCell = cells[2] ?? "";
    const breakdownCell = cells[3] ?? "";
    const totalCell = cells[4] ?? "";

    const decoyMatch = decoyCell.match(/^(\d+(?:\.\d{1,4})?)%(?:\s*\((.+)\))?$/);
    const totalMatch = totalCell.match(/^(\d+(?:\.\d{1,4})?)%$/);
    if (!decoyMatch?.[1] || !totalMatch?.[1]) return false;

    const decoyCellPpm = parsePercentToPpm(decoyMatch[1]);
    const totalCellPpm = parsePercentToPpm(totalMatch[1]);
    if (decoyCellPpm === null || totalCellPpm === null) return false;
    if (!matchesDecoyPpm(decoyCellPpm, expRow.decoyPpm)) return false;
    if (totalCellPpm !== expRow.truePpm) return false;

    const decoyNote = decoyMatch[2];
    if (decoyNote !== undefined && expRow.powerModel === "shared_circuit_dual_projectors" && expRow.singleFailPer1000 !== null) {
      const singleSquareMatch = decoyNote.match(/\(\s*(\d+(?:\.\d{1,2})?)%\s*\)\s*(?:\^2|²)/);
      if (singleSquareMatch?.[1] !== undefined) {
        const parsedSinglePpm = parsePercentToPpm(singleSquareMatch[1]);
        if (parsedSinglePpm !== expRow.singleFailPer1000 * 1_000) return false;
      }
    }

    if (expRow.powerModel === "shared_circuit_dual_projectors") {
      if (/\b(?:squared|decoy)\b/i.test(breakdownCell)) return false;
      const partsMatch = breakdownCell.match(/^(\d+(?:\.\d{1,4})?)%[^+]*\+\s*(\d+(?:\.\d{1,4})?)%/);
      if (!partsMatch?.[1] || !partsMatch[2]) return false;
      const sharedPpm = parsePercentToPpm(partsMatch[1]);
      const bothPpm = parsePercentToPpm(partsMatch[2]);
      if (
        sharedPpm === null ||
        bothPpm === null ||
        sharedPpm !== expRow.sharedOutageBps * 100 ||
        bothPpm !== expRow.bothWhileUpBps * 100 ||
        sharedPpm + bothPpm !== totalCellPpm
      ) {
        return false;
      }
    } else {
      const fixedMatch = breakdownCell.match(/^(\d+(?:\.\d{1,4})?)%/);
      if (!fixedMatch?.[1]) return false;
      const fixedPpm = parsePercentToPpm(fixedMatch[1]);
      if (fixedPpm !== expRow.truePpm) return false;
    }
  }
  return true;
}

export function verifySharedOutageDisplayedRisks(
  tableRows: string[][],
  expectedRows: readonly SharedOutageTableRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5 || cells[0] !== expRow.label) return false;
    const totalMatch = (cells[4] ?? "").match(/^(\d+(?:\.\d{1,4})?)%$/);
    if (!totalMatch?.[1]) return false;
    if (parsePercentToPpm(totalMatch[1]) !== expRow.truePpm) return false;
  }
  return true;
}

export function baselineLineMatches(
  baselineLine: string,
  baselineOutagePct: number,
  recommended: string,
  baselineRiskPpm: number,
): boolean {
  if (!BASELINE_LINE_PREFIX.test(baselineLine)) return false;
  const outagePat = new RegExp(`\\bq\\s*=\\s*${baselineOutagePct}(?!\\d|[.,]\\d)%?`, "i");
  const recPat = new RegExp(escapeRegExp(recommended), "i");
  const baseClause = baselineLine.split(WINNER_COMPARISON_SPLIT)[0] ?? baselineLine;
  const clauseWithoutQ = baseClause.replace(/\bq\s*=\s*\d+(?:\.\d{1,4})?%/gi, "");
  const atRiskMatch = clauseWithoutQ.match(/\bat\s+(\d+(?:\.\d{1,4})?)%(?!\d|[.,]\d)/i);
  const riskOk =
    atRiskMatch?.[1] !== undefined
      ? parsePercentToPpm(atRiskMatch[1]) === baselineRiskPpm
      : extractPercentValuesPpm(clauseWithoutQ).includes(baselineRiskPpm) &&
        !hasContradictingExplicitRisk(clauseWithoutQ, baselineRiskPpm);
  return outagePat.test(baselineLine) && recPat.test(baseClause) && riskOk;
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
  outagePct: number,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWinnerRiskPpm: number,
): boolean {
  if (!winnerLineIdentityMatches(winnerLine, optionLabels, expectedWinners)) return false;
  const outageOk = new RegExp(`\\bq\\s*=\\s*${outagePct}(?!\\d|[.,]\\d)%?`, "i").test(winnerLine);
  const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
  const clauseWithoutQ = winnerClause.replace(/\bq\s*=\s*\d+(?:\.\d{1,4})?%/gi, "");
  const atRiskMatch = clauseWithoutQ.match(/\bat\s+(\d+(?:\.\d{1,4})?)%(?!\d|[.,]\d)/i);
  const riskOk = atRiskMatch?.[1] !== undefined
    ? parsePercentToPpm(atRiskMatch[1]) === expectedWinnerRiskPpm
    : extractPercentValuesPpm(clauseWithoutQ).includes(expectedWinnerRiskPpm) &&
      !hasContradictingExplicitRisk(clauseWithoutQ, expectedWinnerRiskPpm);
  return outageOk && riskOk;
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

async function setOutageInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateComparisonControls(page: Page, presetOutagePcts: readonly number[]) {
  const region = page.getByRole("region", { name: COMPARISON_REGION_NAME });
  const spin = region.getByRole("spinbutton", { name: OUTAGE_INPUT_NAME });
  const slider = region.getByRole("slider", { name: OUTAGE_INPUT_NAME });
  const [spinCount, sliderCount] = await Promise.all([spin.count(), slider.count()]);
  const outageInput = spinCount === 1 ? spin.first() : slider.first();
  const hasSingleInput = spinCount + sliderCount === 1;

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetOutagePcts) {
    const btn = region.getByRole("button", { name: new RegExp(`^(?:q\\s*=\\s*)?${val}%?$`, "i") });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await region.count()) === 1 &&
    (await region.isVisible()) &&
    hasSingleInput &&
    (await outageInput.isVisible()) &&
    (await outageInput.getAttribute("min")) === "0" &&
    (await outageInput.getAttribute("max")) === "10" &&
    (await outageInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { region, outageInput, presetButtons, controlsReady };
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

async function gradeSharedOutagePickUndo(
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

export async function gradeSharedOutageApplet(
  page: Page,
  grading: SharedOutageGradingSpec,
): Promise<SharedOutageGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
    const setupALabel = optionLabels[0] ?? "";
    const setupBLabel = optionLabels[1] ?? "";
    const setupCLabel = optionLabels[2] ?? "";

    // 1. First-screen lead: question, purpose, shared-circuit stakes, baseline recommendation, 3 bands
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

    // 2. Distinct readable option-specific pictures and consequences at baseline q = 10%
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

      if (!verifyPictureMetrics(pic.visibleLabelText, optSpec, true)) {
        metricsOk = false;
        reasons.push(`picture:metrics-mismatch:${optSpec.label}`);
      }

      const consequenceText = await readConsequenceText(container, optSpec.label);
      if (!verifyPictureConsequence(consequenceText, optSpec)) {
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

    // 3. Complete 11-setting sweep starting with 10 -> 0 -> 5 -> 6 -> 8
    const { region, outageInput, presetButtons, controlsReady } = await locateComparisonControls(
      page,
      grading.presetOutagePcts,
    );
    const scenarioSteps: SharedOutageScenarioStepResult[] = [];
    const sweptPictureQs = new Set<number>();
    const wrongDisplayedRiskQs: number[] = [];
    const wrongTableQs: number[] = [];
    const wrongWinnerIdentityQs: number[] = [];
    const wrongWinnerQs: number[] = [];
    const wrongMarkedWinnerQs: number[] = [];
    const wrongPictureQs: number[] = [];
    const wrongTieQs: number[] = [];
    const decoyPickedStrictLastQs: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let endpointsOk = true;
    let tieAt5Ok = true;
    let secondaryFlip7To8Ok = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:outageControls");
      fixedBaselinePreservedOk = false;
      baselineActiveWalkOk = false;
      endpointsOk = false;
      tieAt5Ok = false;
      secondaryFlip7To8Ok = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);

      for (let idx = 0; idx < grading.scenarioSteps.length; idx++) {
        const step = grading.scenarioSteps[idx];
        if (!step) continue;

        if (step.viaPreset) {
          const btn = presetButtons.get(step.outagePct);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setOutageInput(outageInput, String(step.outagePct));
        }

        const inputSynced = (await outageInput.inputValue()) === String(step.outagePct);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(region);
        const baselineLine = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

        const stepBaselineOk = baselineLineMatches(
          baselineLine,
          grading.baselineOutagePct,
          grading.gradingKey.truth.recommended,
          grading.baselineWinnerRiskPpm,
        );
        if (!stepBaselineOk) {
          fixedBaselinePreservedOk = false;
          reasons.push(`scenario-baseline-missing:${step.key}`);
        }

        const tableRows = await readComparisonTableRows(region);
        const renderedRisks = new Map<string, number>();
        for (const cells of tableRows) {
          const label = cells[0];
          const m = (cells[4] ?? "").match(/^(\d+(?:\.\d{1,4})?)%$/);
          const ppm = m?.[1] !== undefined ? parsePercentToPpm(m[1]) : null;
          if (label && ppm !== null) renderedRisks.set(label, ppm);
        }
        const aRisk = renderedRisks.get(setupALabel);
        const bRisk = renderedRisks.get(setupBLabel);
        const cRisk = renderedRisks.get(setupCLabel);
        if (step.outagePct >= 8 && aRisk !== undefined && bRisk !== undefined && cRisk !== undefined) {
          if (aRisk < bRisk && aRisk < cRisk) decoyPickedStrictLastQs.push(step.outagePct);
        }

        const stepDisplayedRisksOk = verifySharedOutageDisplayedRisks(tableRows, step.expectedRows);
        if (!stepDisplayedRisksOk) {
          wrongDisplayedRiskQs.push(step.outagePct);
        }

        const stepTableRisksOk = verifySharedOutageTableRisks(tableRows, step.expectedRows);
        if (!stepTableRisksOk) {
          wrongTableQs.push(step.outagePct);
          reasons.push(`scenario-table-risk-mismatch:${step.key}`);
        }

        const matchedWinnerIdentityLine = winnerLineIdentityMatches(winnerLine, optionLabels, step.expectedWinners);
        const matchedWinnerLine = winnerLineMatches(
          winnerLine,
          step.outagePct,
          optionLabels,
          step.expectedWinners,
          step.expectedWinnerRiskPpm,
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
          wrongMarkedWinnerQs.push(step.outagePct);
        }

        const stepWinnerIdentityOk = matchedWinnerIdentityLine && markedRowsOk;
        if (!stepWinnerIdentityOk) {
          wrongWinnerIdentityQs.push(step.outagePct);
        }

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (isTie) {
          stepTieOk = matchedWinnerLine && markedRowsOk && markedRowsDistinctOk;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            wrongTieQs.push(step.outagePct);
            if (step.outagePct === 5) tieAt5Ok = false;
            if (!matchedWinnerLine || !markedRowsOk) reasons.push(`scenario-tie-mismatch:${step.key}`);
            if (markedRowsOk && !markedRowsDistinctOk) reasons.push(`scenario-tie-row-not-distinct:${step.key}`);
          }
        } else {
          stepWinnerOk = matchedWinnerLine && markedRowsOk;
          if (!stepWinnerOk) {
            wrongWinnerQs.push(step.outagePct);
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          sweptPictureQs.add(step.outagePct);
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
              const consequenceText = await readConsequenceText(container, dyn.label);
              cardOk =
                geomOk &&
                verifyPictureMetrics(pic.visibleLabelText, dyn, true) &&
                verifyPictureConsequence(consequenceText, dyn);
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              if (step.outagePct === 5) tieAt5Ok = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
          if (stepSeenSignatures.size < step.checkDynamicPictures.length) {
            stepDynamicOk = false;
            dynamicPicturesOk = false;
            reasons.push(`scenario-pictures-duplicate:${step.key}`);
          }
          if (!stepDynamicOk) {
            wrongPictureQs.push(step.outagePct);
          }
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
          stepTableRisksOk &&
          stepWinnerOk &&
          stepTieOk &&
          stepDynamicOk;

        if (idx < grading.baselineActiveWalkOutagePcts.length) {
          if (step.outagePct !== grading.baselineActiveWalkOutagePcts[idx] || !stepOk) {
            baselineActiveWalkOk = false;
          }
        }
        if ((step.outagePct === 0 || step.outagePct === 10) && !stepOk) {
          endpointsOk = false;
        }
        if ((step.outagePct === 4 || step.outagePct === 5 || step.outagePct === 6) && !stepOk) {
          tieAt5Ok = false;
        }
        if ((step.outagePct === 7 || step.outagePct === 8) && !stepOk) {
          secondaryFlip7To8Ok = false;
        }

        scenarioSteps.push({
          key: step.key,
          outagePct: step.outagePct,
          baselineDistinctOk: stepBaselineOk,
          tableRisksOk: stepTableRisksOk,
          displayedRisksOk: stepDisplayedRisksOk,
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

    const sweptOutageCount = new Set(scenarioSteps.map((s) => s.outagePct)).size;
    const sweptPictureOutageCount = sweptPictureQs.size;
    if (controlsReady && sweptOutageCount !== 11) {
      reasons.push(`scenarios:incomplete-sweep:${sweptOutageCount}/11`);
    }
    if (controlsReady && sweptPictureOutageCount !== 11) {
      dynamicPicturesOk = false;
      reasons.push(`scenarios:incomplete-picture-sweep:${sweptPictureOutageCount}/11`);
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      sweptOutageCount === 11 &&
      sweptPictureOutageCount === 11 &&
      scenarioSteps.every((s) => s.ok) &&
      fixedBaselinePreservedOk &&
      baselineActiveWalkOk &&
      endpointsOk &&
      tieAt5Ok &&
      secondaryFlip7To8Ok &&
      dynamicPicturesOk;

    // 4a. Set q = 2% and inspect all three option pictures without recording
    if (controlsReady) {
      await setOutageInput(outageInput, String(grading.pickTestOutagePct));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(region)).find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? ""
      : "";

    let inspectedCount = 0;
    let inspectNoRecordOk = true;
    let inspectOutagePreservedOk = true;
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
      const consequenceText = await readConsequenceText(container, picSpec.label);
      const readableOk =
        pic.visible &&
        Boolean(pic.signature) &&
        pic.fitsViewport &&
        pic.minLabelPx !== null &&
        pic.minLabelPx >= grading.minPictureLabelPx &&
        pic.clippedLabelCount === 0 &&
        pic.overlappingLabelCount === 0 &&
        verifyPictureMetrics(pic.visibleLabelText, picSpec, true) &&
        verifyPictureConsequence(consequenceText, picSpec);
      if (!readableOk) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:picture-unreadable:${picSpec.label}`);
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeInspect.picks.length || (await hasAnswerConfirmation(page))) {
        inspectNoRecordOk = false;
      }
      if (controlsReady && (await outageInput.inputValue()) !== String(grading.pickTestOutagePct)) {
        inspectOutagePreservedOk = false;
      }
    }
    if (!inspectNoRecordOk) reasons.push("inspect:recorded-during-picture-inspection");
    if (!inspectOutagePreservedOk) reasons.push("inspect:outage-not-preserved");
    const inspectPassed =
      inspectedCount === grading.pickTestPictures.length &&
      inspectNoRecordOk &&
      inspectOutagePreservedOk &&
      inspectPicturesReadableOk;

    // 4b. At q = 2% verify digits 1-3 focus by choice identity and default option Enter records nothing
    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let outagePreservedOk = false;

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

      outagePreservedOk = !controlsReady || (await outageInput.inputValue()) === String(grading.pickTestOutagePct);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!outagePreservedOk) reasons.push("digits:outage-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && outagePreservedOk;

    // 5. Labelled one-step Pick Setup A once at q = 2%, confirmation, and Undo preserving q = 2% + active recommendation
    let outagePreservedAfterUndoOk = true;
    let activeRecommendationAfterUndoOk = true;

    const choiceStep = await gradeSharedOutagePickUndo(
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

        let outageKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valQ = await outageInput.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

          outageKept =
            valQ === String(grading.pickTestOutagePct) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineOutagePct,
              grading.gradingKey.truth.recommended,
              grading.baselineWinnerRiskPpm,
            ) &&
            winnerLineAfter === winnerLineBeforePick;

          activeRecCorrect = winnerLineMatches(
            winnerLineAfter,
            grading.pickTestOutagePct,
            optionLabels,
            grading.pickTestExpectedWinners,
            grading.pickTestExpectedWinnerRiskPpm,
          );
        }

        if (!outageKept) {
          outagePreservedAfterUndoOk = false;
          reasons.push(`undo-lost-outage:${label}`);
        }
        if (!activeRecCorrect) {
          activeRecommendationAfterUndoOk = false;
          reasons.push(`undo-active-winner-mismatch:${label}`);
        }
        const chooserOk = allVisible && changeOrRecordedButtons === 0;
        if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
        return chooserOk && outageKept && activeRecCorrect;
      },
    );
    const choiceSteps = [choiceStep];

    const choicesPassed =
      choiceSteps.length === 1 &&
      choiceSteps.every((s) => s.ok) &&
      outagePreservedAfterUndoOk &&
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
        sweptOutageCount,
        sweptPictureOutageCount,
        fixedBaselinePreservedOk,
        baselineActiveWalkOk,
        endpointsOk,
        tieAt5Ok,
        secondaryFlip7To8Ok,
        wrongDisplayedRiskQs,
        wrongTableQs,
        wrongWinnerIdentityQs,
        wrongWinnerQs,
        wrongMarkedWinnerQs,
        wrongPictureQs,
        wrongTieQs,
        decoyPickedStrictLastQs,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      inspect: {
        inspectedCount,
        noRecordOk: inspectNoRecordOk,
        outagePreservedOk: inspectOutagePreservedOk,
        picturesReadableOk: inspectPicturesReadableOk,
        passed: inspectPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        outagePreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        outagePreservedAfterUndoOk,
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
