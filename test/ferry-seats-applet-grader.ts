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

export type FerrySplitStatus = "winner" | "tied" | "behind";

export interface FerrySeatsPictureExpectation {
  label: string;
  seatsA: number;
  seatsB: number;
  baseLowerRatio: string;
  baseLowerPct: string;
  baseTotalServed: number;
  baseTotalWaiting: number;
  baseTotalUnused: number;
  baseStatus: FerrySplitStatus;
  svgLabelPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
}

export interface FerrySeatsRowExpectation {
  label: string;
  servedA: number;
  demandA: number;
  waitingA: number;
  unusedA: number;
  servedB: number;
  demandB: number;
  waitingB: number;
  unusedB: number;
  lowerRatio: string;
  lowerPct: string;
  totalServed: number;
  totalUnused: number;
}

export interface FerrySeatsDynamicPictureExpectation {
  label: string;
  lowerRatio: string;
  lowerPct: string;
  expectStatus: FerrySplitStatus;
  svgPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
  expectSignatureChange: boolean;
}

export interface FerrySeatsScenarioStepExpectation {
  key: string;
  demandB: number;
  viaPreset?: boolean;
  expectedWinners: readonly string[];
  expectedWinnerLowerRatio: string;
  expectedWinnerLowerPct: string;
  expectedWinnerTotalServed: number;
  expectedWinnerUnused: number;
  expectedRows: readonly FerrySeatsRowExpectation[];
  checkDynamicPictures?: readonly FerrySeatsDynamicPictureExpectation[];
}

export interface FerrySeatsGradingSpec {
  gradingKey: DecisionGradingKey;
  demandA: number;
  baselineDemandB: number;
  baselineLowerRatio: string;
  baselineLowerPct: string;
  pickTestDemandB: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    flipCaveat: readonly RegExp[];
  };
  optionPictures: readonly FerrySeatsPictureExpectation[];
  minPictureLabelPx: number;
  presetDemands: readonly number[];
  scenarioSteps: readonly FerrySeatsScenarioStepExpectation[];
}

export interface FerrySeatsScenarioStepResult {
  key: string;
  demandB: number;
  baselineDistinctOk: boolean;
  demandLineOk: boolean;
  winnerOk: boolean;
  tieOk: boolean;
  tableOk: boolean;
  dynamicPicturesOk: boolean;
  ok: boolean;
}

export interface FerrySeatsGradeReport {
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
    steps: FerrySeatsScenarioStepResult[];
    tieAt48Ok: boolean;
    flipOk: boolean;
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    demandPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    demandPreservedAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const DEMAND_REGION_NAME = /island\s+b\s+demand\s+and\s+seat\s+allocation/i;
const DEMAND_INPUT_NAME = /island\s+b\s+passenger\s+requests/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

function statusMatchesSvg(visibleLabelText: string, expected: FerrySplitStatus): boolean {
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

function parseIslandCell(text: string): { served: number; demand: number; waiting: number; unused: number } | null {
  const match = text.match(/^(\d+)\s*\/\s*(\d+)\s*\(\s*(\d+)\s*w(?:ait(?:ing)?)?\s*,\s*(\d+)\s*u(?:nused)?\s*\)$/i);
  if (!match || !match[1] || !match[2] || !match[3] || !match[4]) return null;
  return {
    served: Number(match[1]),
    demand: Number(match[2]),
    waiting: Number(match[3]),
    unused: Number(match[4]),
  };
}

function parseLowerCell(text: string): { ratio: string; pct: string } | null {
  const match = text.match(/^(\d+\/\d+)\s*\(\s*(\d+(?:\.\d)?%)\s*\)$/);
  if (!match || !match[1] || !match[2]) return null;
  return { ratio: match[1], pct: match[2] };
}

function parseTotalCell(text: string): { totalServed: number; totalUnused: number } | null {
  const match = text.match(/^(\d+)\s*\/\s*(\d+)\s*unused$/i);
  if (!match || !match[1] || !match[2]) return null;
  return { totalServed: Number(match[1]), totalUnused: Number(match[2]) };
}

function verifyAllocationTableRows(
  tableRows: string[][],
  expectedRows: readonly FerrySeatsRowExpectation[],
): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 5) return false;
    if (cells[0] !== expRow.label) return false;
    const islandA = parseIslandCell(cells[1] ?? "");
    const islandB = parseIslandCell(cells[2] ?? "");
    const lower = parseLowerCell(cells[3] ?? "");
    const total = parseTotalCell(cells[4] ?? "");
    if (!islandA || !islandB || !lower || !total) return false;
    if (
      islandA.served !== expRow.servedA ||
      islandA.demand !== expRow.demandA ||
      islandA.waiting !== expRow.waitingA ||
      islandA.unused !== expRow.unusedA
    ) {
      return false;
    }
    if (
      islandB.served !== expRow.servedB ||
      islandB.demand !== expRow.demandB ||
      islandB.waiting !== expRow.waitingB ||
      islandB.unused !== expRow.unusedB
    ) {
      return false;
    }
    if (lower.ratio !== expRow.lowerRatio || lower.pct !== expRow.lowerPct) return false;
    if (total.totalServed !== expRow.totalServed || total.totalUnused !== expRow.totalUnused) return false;
  }
  return true;
}

async function setNumberInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

async function locateDemandControls(page: Page, presetDemands: readonly number[]) {
  const demandRegion = page.getByRole("region", { name: DEMAND_REGION_NAME });
  const demandInput = demandRegion.getByRole("spinbutton", { name: DEMAND_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const val of presetDemands) {
    const btn = demandRegion.getByRole("button", { name: String(val), exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(val, btn);
    }
  }

  const controlsReady =
    (await demandRegion.count()) === 1 &&
    (await demandRegion.isVisible()) &&
    (await demandInput.count()) === 1 &&
    (await demandInput.isVisible()) &&
    (await demandInput.getAttribute("min")) === "20" &&
    (await demandInput.getAttribute("max")) === "80" &&
    (await demandInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { demandRegion, demandInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

export function buildBaselineLinePattern(
  grading: Pick<FerrySeatsGradingSpec, "baselineDemandB" | "baselineLowerRatio" | "baselineLowerPct" | "gradingKey">,
): RegExp {
  return new RegExp(
    `Baseline\\s+recommendation[\\s\\S]*(?<![\\d.,])${grading.baselineDemandB}(?!\\d|[.,]\\d)[\\s\\S]*${escapeRegExp(grading.gradingKey.truth.recommended)}[\\s\\S]*(?<![\\d.,])${escapeRegExp(grading.baselineLowerRatio)}\\s*\\(${escapeRegExp(grading.baselineLowerPct)}\\)`,
    "i",
  );
}

export async function gradeFerrySeatsApplet(
  page: Page,
  grading: FerrySeatsGradingSpec,
): Promise<FerrySeatsGradeReport> {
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

    // 2. Distinct per-split seat-allocation pictures at base demand (B = 40)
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

      const svgLabelsOk = optSpec.svgLabelPatterns.every((pat) => pat.test(pic.visibleLabelText));
      if (!svgLabelsOk) reasons.push(`picture:labels-mismatch:${optSpec.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        !svgLabelsOk
      ) {
        geometryOk = false;
      }

      const groupText = normalizeSpace(await group.innerText());
      const lowerPat = new RegExp(
        `Lower\\s+${escapeRegExp(optSpec.baseLowerRatio)}\\s*\\(${escapeRegExp(optSpec.baseLowerPct)}\\)`,
        "i",
      );
      const totalsPat = new RegExp(
        `Total:\\s*${optSpec.baseTotalServed}\\s+served\\b[\\s\\S]*\\b${optSpec.baseTotalWaiting}\\s+waiting\\b[\\s\\S]*\\b${optSpec.baseTotalUnused}\\s+unused\\b`,
        "i",
      );
      const optionMetricsOk =
        lowerPat.test(pic.visibleLabelText) &&
        totalsPat.test(pic.visibleLabelText) &&
        statusMatchesSvg(pic.visibleLabelText, optSpec.baseStatus) &&
        optSpec.consequencePatterns.every((pat) => pat.test(groupText));
      if (!optionMetricsOk) {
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

    // 3. Interactive Island B demand sweep (20, 26, 27, 40, 47, 48 tie, 49, 80)
    const { demandRegion, demandInput, presetButtons, controlsReady } = await locateDemandControls(
      page,
      grading.presetDemands,
    );
    const scenarioSteps: FerrySeatsScenarioStepResult[] = [];
    let tieAt48Ok = true;
    let flipOk = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:demandControls");
      tieAt48Ok = false;
      flipOk = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);
      const baselineLinePattern = buildBaselineLinePattern(grading);

      for (const step of grading.scenarioSteps) {
        if (step.viaPreset) {
          const btn = presetButtons.get(step.demandB);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(demandInput, String(step.demandB));
        }

        const inputSynced = (await demandInput.inputValue()) === String(step.demandB);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(demandRegion);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
        const demandLine = regionLines.find((line) => /^Active\s+demand/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";

        const stepBaselineOk = baselineLinePattern.test(baselineLine);
        if (!stepBaselineOk) reasons.push(`scenario-baseline-missing:${step.key}`);

        const stepDemandLineOk =
          new RegExp(`Island\\s+A\\s+${grading.demandA}\\b`, "i").test(demandLine) &&
          new RegExp(`Island\\s+B\\s+${step.demandB}\\b`, "i").test(demandLine);
        if (!stepDemandLineOk) reasons.push(`scenario-demand-mismatch:${step.key}`);

        const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
        const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);
        const lowerShareMatched = new RegExp(
          `lower\\s+share\\s+${escapeRegExp(step.expectedWinnerLowerRatio)}\\s*\\(${escapeRegExp(step.expectedWinnerLowerPct)}\\)`,
          "i",
        ).test(winnerLine);
        const totalsMatched = new RegExp(
          `\\b${step.expectedWinnerTotalServed}\\s+total\\s+served\\b[\\s\\S]*\\b${step.expectedWinnerUnused}\\s+unused\\b`,
          "i",
        ).test(winnerLine);

        let stepWinnerOk = false;
        let stepTieOk = true;
        if (step.expectedWinners.length > 1) {
          stepTieOk =
            sameStringSet(foundOptions, step.expectedWinners) && hasTieWord && lowerShareMatched && totalsMatched;
          stepWinnerOk = stepTieOk;
          if (!stepTieOk) {
            tieAt48Ok = false;
            reasons.push(`scenario-tie-mismatch:${step.key}`);
          }
        } else {
          stepWinnerOk =
            sameStringSet(foundOptions, step.expectedWinners) && !hasTieWord && lowerShareMatched && totalsMatched;
          if (!stepWinnerOk) {
            if (step.demandB >= 27) flipOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        const tableRows = await readTableRows(demandRegion);
        const stepTableOk = verifyAllocationTableRows(tableRows, step.expectedRows);
        if (!stepTableOk) {
          if (step.demandB >= 27) flipOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicPictures) {
          for (const dyn of step.checkDynamicPictures) {
            const group = page.getByRole("group", { name: dyn.label, exact: true });
            let cardOk = false;
            if ((await group.count()) === 1 && (await group.isVisible())) {
              const pic = await readSvgLabelEvidence(group);
              const groupText = normalizeSpace(await group.innerText());
              const svgOk =
                pic.visible &&
                Boolean(pic.signature) &&
                pic.clippedLabelCount === 0 &&
                pic.overlappingLabelCount === 0 &&
                statusMatchesSvg(pic.visibleLabelText, dyn.expectStatus) &&
                dyn.svgPatterns.every((pat) => pat.test(pic.visibleLabelText));
              const sigChangedOk = !dyn.expectSignatureChange || pic.signature !== initialSignatures.get(dyn.label);
              const textOk =
                new RegExp(
                  `Lower\\s+share\\s+${escapeRegExp(dyn.lowerRatio)}\\s*\\(${escapeRegExp(dyn.lowerPct)}\\)`,
                  "i",
                ).test(groupText) && dyn.consequencePatterns.every((pat) => pat.test(groupText));
              cardOk = svgOk && sigChangedOk && textOk;
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicPicturesOk = false;
              reasons.push(`scenario-picture-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        scenarioSteps.push({
          key: step.key,
          demandB: step.demandB,
          baselineDistinctOk: stepBaselineOk,
          demandLineOk: stepDemandLineOk,
          winnerOk: stepWinnerOk,
          tieOk: stepTieOk,
          tableOk: stepTableOk,
          dynamicPicturesOk: stepDynamicOk,
          ok:
            inputSynced &&
            stepBaselineOk &&
            stepDemandLineOk &&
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
      tieAt48Ok &&
      flipOk &&
      dynamicPicturesOk;

    // 4. Digits 1-3 move actual focus on changing digits without recording (at active B = 80) + Enter no-record
    if (controlsReady) {
      await setNumberInput(demandInput, String(grading.pickTestDemandB));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(demandRegion)).find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? ""
      : "";

    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let demandPreservedOk = false;

    const choiceLocators = await Promise.all(optionLabels.map((label) => locateDecoratedChoice(page, label)));
    if (choiceLocators.length === 3 && choiceLocators.every((el) => el !== null)) {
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

      demandPreservedOk = !controlsReady || (await demandInput.inputValue()) === String(grading.pickTestDemandB);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!demandPreservedOk) reasons.push("digits:demand-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && demandPreservedOk;

    // 5. Labelled Pick once and Undo preserving active demand B = 80
    let demandPreservedAfterUndoOk = true;

    const choiceSteps = await gradePickUndoChoices(page, optionLabels, useTouch, reasons, async (label) => {
      const restoredChoices = await Promise.all(optionLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
      const allVisible = restoredChoices.length === optionLabels.length && restoredChoices.every((el) => el !== null);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();

      let demandKept = true;
      if (controlsReady) {
        const inputVal = await demandInput.inputValue();
        const regionLines = await readRegionLines(demandRegion);
        const demandLineAfter = regionLines.find((line) => /^Active\s+demand/i.test(line)) ?? "";
        const winnerLineAfter = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";
        demandKept =
          inputVal === String(grading.pickTestDemandB) &&
          new RegExp(`Island\\s+A\\s+${grading.demandA}\\b`, "i").test(demandLineAfter) &&
          new RegExp(`Island\\s+B\\s+${grading.pickTestDemandB}\\b`, "i").test(demandLineAfter) &&
          winnerLineAfter === winnerLineBeforePick;
      }

      if (!demandKept) {
        demandPreservedAfterUndoOk = false;
        reasons.push(`undo-lost-demand:${label}`);
      }
      const chooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
      return chooserOk && demandKept;
    });

    const choicesPassed =
      choiceSteps.length === optionLabels.length && choiceSteps.every((s) => s.ok) && demandPreservedAfterUndoOk;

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
        tieAt48Ok,
        flipOk,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        demandPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        demandPreservedAfterUndoOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
