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

export type RentalPlanPricingModel = "flat_daily" | "base_plus_daily" | "all_days_threshold";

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
}

export interface RentalScenarioStepResult {
  key: string;
  days: number;
  baselineDistinctOk: boolean;
  tableCostsOk: boolean;
  winnerOk: boolean;
  markedWinnerOk: boolean;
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
    wrongMarkedWinnerDays: number[];
    wrongPictureDays: number[];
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

// Author-facing interface conventions documented in evals/decisions/invented-rental-days/{decision,grading}.json.
// Calibration harness readiness (document.documentElement.dataset.ready = "1") belongs to runViewportCasesConcurrently,
// not to this grader or to authored pages.
const COMPARISON_REGION_NAME = /exact\s+rental\s+length\s+d\s+and\s+plan\s+cost\s+comparison/i;
const DAYS_INPUT_NAME = /exact\s+rental\s+length\s*\(d\s+whole\s+days\)/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;
const BASELINE_LINE_PREFIX = /^(?:(?:Fixed|Original|Unchanged)\s+)*Baseline\s+(?:recommendation|pick)\b/i;
const ACTIVE_WINNER_LINE_PREFIX = /^(?:Adjusted\s+)?Active\s+(?:recommendation|pick)\b/i;
const WINNER_COMPARISON_SPLIT = /(?:\bvs\.?(?=\s)|\bversus\b|\bahead\s+of\b|\bbeating\b)/i;
const TIE_WORD_PATTERN = /\b(?:tie[sd]?(?!\s*[- ]?breaker)|joint\s+winners?)\b/i;
const ANY_ANSWER_CONFIRMATION_PATTERN = /\bRecorded:\s*"[^"]+"/;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

export function verifyPictureMetrics(
  visibleLabelText: string,
  exp: RentalPictureExpectation,
): boolean {
  const totalPat = new RegExp(`(?<![\\d.,])\\$${exp.totalUsd}(?!\\d|[.,]\\d)`);
  if (!totalPat.test(visibleLabelText)) return false;

  const explicitTotals = visibleLabelText.matchAll(
    /(?:\bmarginal(?:\s+decoy)?\s+)?\bTotal\s*[:=]?\s*\$(\d+)(?!\d|[.,]\d)/gi,
  );
  for (const match of explicitTotals) {
    if (/^marginal/i.test(match[0])) continue;
    if (Number(match[1]) !== exp.totalUsd) return false;
  }

  if (exp.pricingModel === "all_days_threshold" && exp.thresholdDays !== null && exp.days >= exp.thresholdDays) {
    const marginalPat = new RegExp(`(?<![\\d.,])\\$${exp.marginalUsd}(?!\\d|[.,]\\d)`);
    if (!marginalPat.test(visibleLabelText)) return false;
  }
  return true;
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

export function winnerLineMatches(
  winnerLine: string,
  days: number,
  optionLabels: readonly string[],
  expectedWinners: readonly string[],
  expectedWinnerCostUsd: number,
): boolean {
  if (!ACTIVE_WINNER_LINE_PREFIX.test(winnerLine)) return false;
  const daysOk = new RegExp(`\\bd\\s*=\\s*${days}(?!\\d|[.,]\\d)`, "i").test(winnerLine);
  const winnerClause = winnerLine.split(WINNER_COMPARISON_SPLIT)[0] ?? winnerLine;
  const foundOptions = optionLabels.filter((label) => winnerClause.includes(label));
  const hasTieWord = TIE_WORD_PATTERN.test(winnerClause);
  const atCostMatch = winnerClause.match(/\bat\s+\$(\d+)(?!\d|[.,]\d)/i);
  const costOk = atCostMatch
    ? Number(atCostMatch[1]) === expectedWinnerCostUsd
    : new RegExp(`(?<![\\d.,])\\$${expectedWinnerCostUsd}(?!\\d|[.,]\\d)`).test(winnerClause);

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

async function gradeRentalPickUndo(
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

  const pickBtn = page.getByRole("button", { name: `Pick "${label}"`, exact: true });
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

export async function gradeRentalDaysApplet(
  page: Page,
  grading: RentalDaysGradingSpec,
): Promise<RentalDaysGradeReport> {
  const reasons: string[] = [];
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

      const cardHeading = group.locator("h2, h3, h4, [role='heading']").first();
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

      if (!verifyPictureMetrics(pic.visibleLabelText, optSpec)) {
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
    const wrongMarkedWinnerDays: number[] = [];
    const wrongPictureDays: number[] = [];
    const wrongTieDays: number[] = [];
    const planCWronglyLastDays: number[] = [];
    let fixedBaselinePreservedOk = true;
    let baselineActiveWalkOk = true;
    let endpointsOk = true;
    let tieAt6Ok = true;
    let cliff9To10Ok = true;
    let dynamicPicturesOk = true;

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

        const tableRows = await readComparisonTableRows(region);
        const renderedTotals = new Map<string, number>();
        for (const cells of tableRows) {
          const label = cells[0];
          const m = (cells[4] ?? "").match(/^\$(\d+)(?!\d|[.,]\d)$/);
          if (label && m?.[1] !== undefined) renderedTotals.set(label, Number(m[1]));
        }
        const aCost = renderedTotals.get(planALabel);
        const bCost = renderedTotals.get(planBLabel);
        const cCost = renderedTotals.get(planCLabel);
        if (step.days >= 10 && aCost !== undefined && bCost !== undefined && cCost !== undefined) {
          if (cCost > aCost && cCost > bCost) planCWronglyLastDays.push(step.days);
        }

        const stepTableCostsOk = verifyRentalTableCosts(tableRows, step.expectedRows);
        if (!stepTableCostsOk) {
          wrongCostDays.push(step.days);
          reasons.push(`scenario-table-cost-mismatch:${step.key}`);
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
        const markedRowsDistinctOk =
          markedRowsOk && checkDistinct ? markedRows.distinctFromOrdinary : markedRowsOk;
        const stepMarkedWinnerOk = isTie ? markedRowsDistinctOk : markedRowsOk;
        if (!stepMarkedWinnerOk) {
          wrongMarkedWinnerDays.push(step.days);
        }

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (isTie) {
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
              cardOk = geomOk && verifyPictureMetrics(pic.visibleLabelText, dyn);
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
          if (!stepDynamicOk) {
            wrongPictureDays.push(step.days);
          }
        }

        const stepOk =
          inputSynced &&
          stepBaselineOk &&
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
          tableCostsOk: stepTableCostsOk,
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
      const readableOk =
        pic.visible &&
        Boolean(pic.signature) &&
        pic.fitsViewport &&
        pic.minLabelPx !== null &&
        pic.minLabelPx >= grading.minPictureLabelPx &&
        pic.clippedLabelCount === 0 &&
        pic.overlappingLabelCount === 0 &&
        verifyPictureMetrics(pic.visibleLabelText, picSpec);
      if (!readableOk) {
        inspectPicturesReadableOk = false;
        reasons.push(`inspect:picture-unreadable:${picSpec.label}`);
      }

      const logNow = await readEventLog(page);
      if (logNow.picks.length !== beforeInspect.picks.length || (await hasAnswerConfirmation(page))) {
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
        const pickBtn = page.getByRole("button", { name: `Pick "${expectedLabel}"`, exact: true });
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

      await choices[0].focus();
      await page.keyboard.press("Enter");
      const afterEnter = await readEventLog(page);
      enterNoRecordOk =
        afterEnter.picks.length === beforeDigits.picks.length && !(await hasAnswerConfirmation(page));

      daysPreservedOk = !controlsReady || (await daysInput.inputValue()) === String(grading.pickTestDays);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!daysPreservedOk) reasons.push("digits:days-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && daysPreservedOk;

    // 5. Labelled one-step Pick Plan B once at d = 8, confirmation, and Undo preserving d = 8 + active recommendation
    let daysPreservedAfterUndoOk = true;
    let activeRecommendationAfterUndoOk = true;

    const choiceStep = await gradeRentalPickUndo(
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

        let daysKept = true;
        let activeRecCorrect = true;
        if (controlsReady) {
          const valD = await daysInput.inputValue();
          const regionLines = await readRegionLines(region);
          const baselineLineAfter = regionLines.find((line) => BASELINE_LINE_PREFIX.test(line)) ?? "";
          const winnerLineAfter = regionLines.find((line) => ACTIVE_WINNER_LINE_PREFIX.test(line)) ?? "";

          daysKept =
            valD === String(grading.pickTestDays) &&
            baselineLineMatches(
              baselineLineAfter,
              grading.baselineDays,
              grading.gradingKey.truth.recommended,
              grading.baselineCostUsd,
            ) &&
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
    const choiceSteps = [choiceStep];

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
        wrongMarkedWinnerDays,
        wrongPictureDays,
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
