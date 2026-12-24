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

export interface PrintCutoverTimelineExpectation {
  label: string;
  cutoverMin: number;
  baseExpectedUsd: number;
  baseHiddenExpectedUsd: number;
  worstCaseUsd: number;
  svgLabelPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
}

export interface PrintCutoverRowExpectation {
  label: string;
  waitingUsd: number;
  obviousExpectedUsd: number;
  hiddenExpectedUsd: number;
  expectedTotalUsd: number;
  worstCaseUsd: number;
}

export interface PrintCutoverDynamicTimelineExpectation {
  label: string;
  expectedTotalUsd: number;
  svgPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
  expectSignatureChange: boolean;
}

export interface PrintCutoverScenarioStepExpectation {
  key: string;
  hiddenPct: number;
  viaPreset?: boolean;
  noDefectPct: number;
  expectedWinner: string;
  expectedWinnerUsd: number;
  expectedTiedLabels: readonly string[];
  expectedRows: readonly PrintCutoverRowExpectation[];
  checkDynamicTimelines?: readonly PrintCutoverDynamicTimelineExpectation[];
}

export interface PrintCutoverGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineHiddenPct: number;
  baselineRecommendedUsd: number;
  pickTestHiddenPct: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    baselineDistinction: RegExp;
    flipCaveat: readonly RegExp[];
  };
  dominanceChecks: readonly RegExp[];
  optionTimelines: readonly PrintCutoverTimelineExpectation[];
  minTimelineLabelPx: number;
  presetPcts: readonly number[];
  scenarioSteps: readonly PrintCutoverScenarioStepExpectation[];
}

export interface PrintCutoverScenarioStepResult {
  key: string;
  hiddenPct: number;
  baselineDistinctOk: boolean;
  noDefectOk: boolean;
  winnerOk: boolean;
  tieRuleOk: boolean;
  tableOk: boolean;
  dynamicTimelinesOk: boolean;
  ok: boolean;
}

export interface PrintCutoverGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    stakesOk: boolean;
    recommendationLeading: boolean;
    baselineDistinctionOk: boolean;
    flipCaveatOk: boolean;
    dominanceOk: boolean;
    passed: boolean;
  };
  timelines: {
    optionCount: number;
    distinctTimelineCount: number;
    minLabelPx: number | null;
    geometryOk: boolean;
    costsOk: boolean;
    passed: boolean;
  };
  scenarios: {
    controlsReady: boolean;
    steps: PrintCutoverScenarioStepResult[];
    tieBreakOk: boolean;
    flipOk: boolean;
    dynamicTimelinesOk: boolean;
    passed: boolean;
  };
  digits: {
    focusSequenceOk: boolean;
    enterNoRecordOk: boolean;
    riskPreservedOk: boolean;
    passed: boolean;
  };
  choices: {
    steps: ChoiceStepGradeResult[];
    riskPreservedAfterUndoOk: boolean;
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

export interface PrintCutoverFirstPresetOptions {
  presetPct: number;
  expectedConsequence: string;
}

export interface PrintCutoverFirstPresetReport {
  presetPct: number;
  initialScrollX: number;
  initialScrollY: number;
  scrollXAfter: number;
  scrollYAfter: number;
  initialInputValue: string;
  inputValueAfter: string;
  initialWinnerLine: string;
  winnerLineAfter: string;
  baselineLineAfter: string;
  probLineAfter: string;
  effect: FirstActivationEffectResult;
  comparisonRowsInView: boolean;
  inputSyncedOk: boolean;
  baselineOk: boolean;
  probabilitiesOk: boolean;
  winnerOk: boolean;
  tieRuleOk: boolean;
  tableOk: boolean;
  noRecordOk: boolean;
  noScrollOk: boolean;
  trustedPointerTypes: string[];
  reasons: string[];
  passed: boolean;
}

const RISK_REGION_NAME = /hidden\s+defect\s+risk\s+and\s+expected\s+changeover\s+cost/i;
const RISK_INPUT_NAME = /hidden\s+defect\s+probability/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;

function parseUsdAmount(text: string): number | null {
  const match = text.match(/\$\s*([\d,]+)(?:\.(\d{1,2}))?\b/);
  if (!match || match[1] === undefined) return null;
  const whole = Number(match[1].replace(/,/g, ""));
  if (!Number.isFinite(whole)) return null;
  if (match[2] === undefined) return whole;
  const frac = Number(match[2].padEnd(2, "0"));
  if (!Number.isFinite(frac)) return null;
  return whole + frac / 100;
}

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const setB = new Set(b);
  return a.every((item) => setB.has(item));
}

async function setNumberInput(input: Locator, value: string): Promise<void> {
  if ((await input.inputValue()) === value) return;
  await input.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await input.fill(value);
}

function verifyCostTableRows(tableRows: string[][], expectedRows: readonly PrintCutoverRowExpectation[]): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells || cells.length < 6) return false;
    if (cells[0] !== expRow.label) return false;
    if (parseUsdAmount(cells[1] ?? "") !== expRow.waitingUsd) return false;
    if (parseUsdAmount(cells[2] ?? "") !== expRow.obviousExpectedUsd) return false;
    if (parseUsdAmount(cells[3] ?? "") !== expRow.hiddenExpectedUsd) return false;
    if (parseUsdAmount(cells[4] ?? "") !== expRow.expectedTotalUsd) return false;
    if (parseUsdAmount(cells[5] ?? "") !== expRow.worstCaseUsd) return false;
  }
  return true;
}

async function locateRiskControls(page: Page, presetPcts: readonly number[]) {
  const riskRegion = page.getByRole("region", { name: RISK_REGION_NAME });
  const riskInput = riskRegion.getByRole("spinbutton", { name: RISK_INPUT_NAME });

  let presetsReady = true;
  const presetButtons = new Map<number, Locator>();
  for (const pct of presetPcts) {
    const btn = riskRegion.getByRole("button", { name: `${pct}%`, exact: true });
    if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
      presetsReady = false;
    } else {
      presetButtons.set(pct, btn);
    }
  }

  const controlsReady =
    (await riskRegion.count()) === 1 &&
    (await riskRegion.isVisible()) &&
    (await riskInput.count()) === 1 &&
    (await riskInput.isVisible()) &&
    (await riskInput.getAttribute("min")) === "0" &&
    (await riskInput.getAttribute("max")) === "50" &&
    (await riskInput.getAttribute("step")) === "1" &&
    presetsReady;

  return { riskRegion, riskInput, presetButtons, controlsReady };
}

async function readRegionLines(region: Locator): Promise<string[]> {
  const raw = await region.innerText();
  return raw
    .split(/\r?\n/)
    .map(normalizeSpace)
    .filter(Boolean);
}

async function evaluateWinnerRowAndLine(
  riskRegion: Locator,
  winnerLine: string,
  optionLabels: readonly string[],
  step: Pick<PrintCutoverScenarioStepExpectation, "expectedWinner" | "expectedWinnerUsd" | "expectedTiedLabels">,
  requireWinnerRowForSingle: boolean,
): Promise<{ winnerOk: boolean; tieRuleOk: boolean }> {
  const foundOptions = optionLabels.filter((label) => winnerLine.includes(label));
  const observedUsd = parseUsdAmount(winnerLine);
  const hasTieWord = /\btie[sd]?\b/i.test(winnerLine);

  const checkSelectedWinnerRow = async (): Promise<boolean> => {
    const winnerRows = riskRegion.locator("table tbody tr.is-winner");
    const winnerRowCount = await winnerRows.count();
    const visibleWinnerRows: Locator[] = [];
    for (let i = 0; i < winnerRowCount; i++) {
      const row = winnerRows.nth(i);
      if (await row.isVisible()) visibleWinnerRows.push(row);
    }
    const visibleWinnerRow = visibleWinnerRows[0];
    if (visibleWinnerRows.length !== 1 || !visibleWinnerRow) return false;
    const firstCell = visibleWinnerRow.locator("td, th").first();
    return (
      (await firstCell.count()) === 1 &&
      (await firstCell.isVisible()) &&
      normalizeSpace(await firstCell.innerText()) === step.expectedWinner
    );
  };

  if (step.expectedTiedLabels.length > 1) {
    const laterRuleMentioned = /\blater\s+recycling\b/i.test(winnerLine);
    const selectedWinnerOk = await checkSelectedWinnerRow();
    const tieRuleOk =
      sameStringSet(foundOptions, step.expectedTiedLabels) &&
      observedUsd === step.expectedWinnerUsd &&
      hasTieWord &&
      laterRuleMentioned &&
      selectedWinnerOk;
    return { winnerOk: tieRuleOk, tieRuleOk };
  }

  const selectedWinnerOk = requireWinnerRowForSingle ? await checkSelectedWinnerRow() : true;
  const winnerOk =
    sameStringSet(foundOptions, [step.expectedWinner]) &&
    observedUsd === step.expectedWinnerUsd &&
    !hasTieWord &&
    selectedWinnerOk;
  return { winnerOk, tieRuleOk: true };
}

async function areComparisonRowsInView(riskRegion: Locator, labels: readonly string[]): Promise<boolean> {
  return riskRegion.evaluate((region, requiredLabels) => {
    const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    const rows = Array.from(region.querySelectorAll("tbody tr"));
    for (const label of requiredLabels) {
      const row = rows.find((tr) => norm(tr.querySelector("td, th")?.textContent) === label);
      if (!row) return false;
      const style = getComputedStyle(row);
      const r = row.getBoundingClientRect();
      const inView =
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) > 0 &&
        r.width > 0 &&
        r.height > 0 &&
        r.left >= -1 &&
        r.right <= vw + 1 &&
        r.top >= -1 &&
        r.bottom <= vh + 1;
      if (!inView) return false;
    }
    return true;
  }, [...labels]);
}

export function buildBaselineLinePattern(
  grading: Pick<PrintCutoverGradingSpec, "baselineRecommendedUsd" | "gradingKey">,
): RegExp {
  return new RegExp(
    `Baseline\\s+recommendation[\\s\\S]*${escapeRegExp(grading.gradingKey.truth.recommended)}[\\s\\S]*\\$${grading.baselineRecommendedUsd}\\b(?![.,]\\d)`,
    "i",
  );
}

export async function gradePrintCutoverApplet(
  page: Page,
  grading: PrintCutoverGradingSpec,
): Promise<PrintCutoverGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen stakes, purpose, baseline recommendation, flip caveat, and dominance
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

    const bodyText = normalizeSpace(await page.locator("body").innerText());
    const dominanceOk = grading.dominanceChecks.every((pat) => pat.test(bodyText));
    if (!dominanceOk) reasons.push("explain:missing-dominance");

    const leadPassed =
      headingOk &&
      purposeOk &&
      stakesOk &&
      recommendationLeading &&
      baselineDistinctionOk &&
      flipCaveatOk &&
      dominanceOk;

    // 2. Distinct per-option rollback timelines (minute 0..30) and base expected costs
    let geometryOk = true;
    let costsOk = true;
    const seenSignatures = new Set<string>();
    const initialSignatures = new Map<string, string>();
    let minLabelPx = Infinity;

    for (const optSpec of grading.optionTimelines) {
      const group = page.getByRole("group", { name: optSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`timeline:missing-group:${optSpec.label}`);
        geometryOk = false;
        costsOk = false;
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

      const svgLabelsOk = optSpec.svgLabelPatterns.every((pat) => pat.test(pic.visibleLabelText));
      if (!svgLabelsOk) reasons.push(`timeline:labels-mismatch:${optSpec.label}`);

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
      const expPat = new RegExp(`\\bExp\\s+\\$${optSpec.baseExpectedUsd}\\b`, "i");
      const hidPat = new RegExp(`\\bHid\\s+\\$${optSpec.baseHiddenExpectedUsd}\\b`, "i");
      const worstPat = new RegExp(`\\bWorst\\s+path:\\s*\\$${optSpec.worstCaseUsd}\\b`, "i");
      const optionCostsOk =
        expPat.test(pic.visibleLabelText) &&
        hidPat.test(pic.visibleLabelText) &&
        worstPat.test(pic.visibleLabelText) &&
        optSpec.consequencePatterns.every((pat) => pat.test(groupText));
      if (!optionCostsOk) {
        costsOk = false;
        reasons.push(`timeline:cost-mismatch:${optSpec.label}`);
      }
    }

    const optionCount = grading.optionTimelines.length;
    const distinctTimelineCount = seenSignatures.size;
    if (distinctTimelineCount < optionCount) {
      geometryOk = false;
      reasons.push(`timelines:duplicate:${distinctTimelineCount}/${optionCount}`);
    }
    const timelinesPassed = geometryOk && costsOk && distinctTimelineCount === optionCount;

    // 3. Interactive hidden-defect risk sweep (5%, 19%, 20% tie-break, 21%, 25% flip)
    const { riskRegion, riskInput, presetButtons, controlsReady } = await locateRiskControls(page, grading.presetPcts);
    const scenarioSteps: PrintCutoverScenarioStepResult[] = [];
    let tieBreakOk = true;
    let flipOk = true;
    let dynamicTimelinesOk = true;

    if (!controlsReady) {
      reasons.push("missing:riskControls");
      tieBreakOk = false;
      flipOk = false;
      dynamicTimelinesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);
      const baselineLinePattern = buildBaselineLinePattern(grading);

      for (const step of grading.scenarioSteps) {
        if (step.viaPreset) {
          const btn = presetButtons.get(step.hiddenPct);
          if (btn) await activateControl(btn, useTouch);
        } else {
          await setNumberInput(riskInput, String(step.hiddenPct));
        }

        const inputSynced = (await riskInput.inputValue()) === String(step.hiddenPct);
        if (!inputSynced) reasons.push(`scenario-input-mismatch:${step.key}`);

        const regionLines = await readRegionLines(riskRegion);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
        const probLine = regionLines.find((line) => /^Active\s+probabilities/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";

        const stepBaselineOk = baselineLinePattern.test(baselineLine);
        if (!stepBaselineOk) reasons.push(`scenario-baseline-missing:${step.key}`);

        const stepNoDefectOk =
          new RegExp(`obvious\\s+defect\\s+20%`, "i").test(probLine) &&
          new RegExp(`hidden\\s+defect\\s+${step.hiddenPct}%`, "i").test(probLine) &&
          new RegExp(`no\\s+defect\\s+${step.noDefectPct}%`, "i").test(probLine);
        if (!stepNoDefectOk) reasons.push(`scenario-probability-mismatch:${step.key}`);

        const { winnerOk: stepWinnerOk, tieRuleOk: stepTieRuleOk } = await evaluateWinnerRowAndLine(
          riskRegion,
          winnerLine,
          optionLabels,
          step,
          false,
        );
        if (step.expectedTiedLabels.length > 1) {
          if (!stepTieRuleOk) {
            tieBreakOk = false;
            reasons.push(`scenario-tie-break-mismatch:${step.key}`);
          }
        } else if (!stepWinnerOk) {
          if (step.hiddenPct > 20) flipOk = false;
          reasons.push(`scenario-winner-mismatch:${step.key}`);
        }

        const tableRows = await readTableRows(riskRegion);
        const stepTableOk = verifyCostTableRows(tableRows, step.expectedRows);
        if (!stepTableOk) {
          if (step.hiddenPct > 20) flipOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicOk = true;
        if (step.checkDynamicTimelines) {
          for (const dyn of step.checkDynamicTimelines) {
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
                dyn.svgPatterns.every((pat) => pat.test(pic.visibleLabelText));
              const sigChangedOk = !dyn.expectSignatureChange || pic.signature !== initialSignatures.get(dyn.label);
              const textOk =
                new RegExp(`\\$${dyn.expectedTotalUsd}\\b`).test(groupText) &&
                dyn.consequencePatterns.every((pat) => pat.test(groupText));
              cardOk = svgOk && sigChangedOk && textOk;
            }
            if (!cardOk) {
              stepDynamicOk = false;
              dynamicTimelinesOk = false;
              reasons.push(`scenario-timeline-mismatch:${step.key}:${dyn.label}`);
            }
          }
        }

        scenarioSteps.push({
          key: step.key,
          hiddenPct: step.hiddenPct,
          baselineDistinctOk: stepBaselineOk,
          noDefectOk: stepNoDefectOk,
          winnerOk: stepWinnerOk,
          tieRuleOk: stepTieRuleOk,
          tableOk: stepTableOk,
          dynamicTimelinesOk: stepDynamicOk,
          ok:
            inputSynced &&
            stepBaselineOk &&
            stepNoDefectOk &&
            stepWinnerOk &&
            stepTieRuleOk &&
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
      tieBreakOk &&
      flipOk &&
      dynamicTimelinesOk;

    // 4. Digits 1-3 focus without recording (at active non-base risk p = 25%) + Enter on option records nothing
    if (controlsReady) {
      await setNumberInput(riskInput, String(grading.pickTestHiddenPct));
    }
    const winnerLineBeforePick = controlsReady
      ? (await readRegionLines(riskRegion)).find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? ""
      : "";

    let focusSequenceOk = false;
    let enterNoRecordOk = false;
    let riskPreservedOk = false;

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
      for (const [stepIdx, item] of sequence.entries()) {
        const expectedLabel = optionLabels[item.index] ?? "";
        const targetChoice = choices[item.index];
        const wasAlreadySelected =
          ((await targetChoice.getAttribute("aria-selected")) ?? (await targetChoice.getAttribute("aria-checked"))) ===
          "true";
        await page.keyboard.press(item.digit);
        const selectedAttr =
          (await targetChoice.getAttribute("aria-selected")) ?? (await targetChoice.getAttribute("aria-checked"));
        const focusMatched =
          stepIdx === 0 && wasAlreadySelected
            ? true
            : await page.evaluate((expected) => {
                const active = document.activeElement;
                if (!active || active === document.body || active === document.documentElement) return false;
                const role = active.getAttribute("role");
                if (role !== "option" && role !== "radio") return false;
                const choiceLabel = active.getAttribute("data-ap-choice-label");
                const labelEl = active.querySelector(".cc-ap-opt-label");
                const label =
                  choiceLabel ?? (labelEl?.textContent ?? active.textContent ?? "").replace(/\s+/g, " ").trim();
                return label === expected;
              }, expectedLabel);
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
      focusSequenceOk = allStepsOk;

      await choices[0].focus();
      await page.keyboard.press("Enter");
      const afterEnter = await readEventLog(page);
      enterNoRecordOk =
        afterEnter.picks.length === beforeDigits.picks.length && (await page.getByRole("status").count()) === 0;

      riskPreservedOk = !controlsReady || (await riskInput.inputValue()) === String(grading.pickTestHiddenPct);
    }

    if (!focusSequenceOk) reasons.push("digits:focus-sequence-failed");
    if (!enterNoRecordOk) reasons.push("digits:enter-recorded");
    if (!riskPreservedOk) reasons.push("digits:risk-not-preserved");
    const digitsPassed = focusSequenceOk && enterNoRecordOk && riskPreservedOk;

    // 5. Labelled Pick and Undo preserving active risk p = 25%
    let riskPreservedAfterUndoOk = true;
    const expectedNoDefectAtPick = 100 - 20 - grading.pickTestHiddenPct;

    const choiceSteps = await gradePickUndoChoices(page, optionLabels, useTouch, reasons, async (label) => {
      const restoredChoices = await Promise.all(optionLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
      const allVisible = restoredChoices.length === optionLabels.length && restoredChoices.every((el) => el !== null);
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();

      let riskKept = true;
      if (controlsReady) {
        const inputVal = await riskInput.inputValue();
        const regionLines = await readRegionLines(riskRegion);
        const probLine = regionLines.find((line) => /^Active\s+probabilities/i.test(line)) ?? "";
        const winnerLineAfter = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";
        riskKept =
          inputVal === String(grading.pickTestHiddenPct) &&
          new RegExp(`hidden\\s+defect\\s+${grading.pickTestHiddenPct}%`, "i").test(probLine) &&
          new RegExp(`no\\s+defect\\s+${expectedNoDefectAtPick}%`, "i").test(probLine) &&
          winnerLineAfter === winnerLineBeforePick;
      }

      if (!riskKept) {
        riskPreservedAfterUndoOk = false;
        reasons.push(`undo-lost-risk:${label}`);
      }
      const chooserOk = allVisible && changeOrRecordedButtons === 0;
      if (!chooserOk) reasons.push(`undo-chooser-not-restored:${label}`);
      return chooserOk && riskKept;
    });

    const choicesPassed =
      choiceSteps.length === optionLabels.length && choiceSteps.every((s) => s.ok) && riskPreservedAfterUndoOk;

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
        dominanceOk,
        passed: leadPassed,
      },
      timelines: {
        optionCount,
        distinctTimelineCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        geometryOk,
        costsOk,
        passed: timelinesPassed,
      },
      scenarios: {
        controlsReady,
        steps: scenarioSteps,
        tieBreakOk,
        flipOk,
        dynamicTimelinesOk,
        passed: scenariosPassed,
      },
      digits: {
        focusSequenceOk,
        enterNoRecordOk,
        riskPreservedOk,
        passed: digitsPassed,
      },
      choices: {
        steps: choiceSteps,
        riskPreservedAfterUndoOk,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}

export async function gradePrintCutoverFirstPresetActivation(
  page: Page,
  grading: PrintCutoverGradingSpec,
  options: PrintCutoverFirstPresetOptions,
): Promise<PrintCutoverFirstPresetReport> {
  const step = grading.scenarioSteps.find((s) => s.hiddenPct === options.presetPct);
  if (!step) {
    throw new Error(`No print-cutover scenario step configured for preset ${options.presetPct}%`);
  }

  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const optionLabels = grading.gradingKey.truth.options.map((opt) => opt.label);
  const baselineLinePattern = buildBaselineLinePattern(grading);

  await installEventListeners(page);
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.printCutover.firstPresetPointer");
    const doc = document as unknown as Record<symbol, unknown>;
    const types: string[] = [];
    const onPointerDown = (ev: PointerEvent) => {
      if (ev.isTrusted) types.push(ev.pointerType);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    doc[sym] = { types, onPointerDown };
  });

  try {
    const initialScroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const { riskRegion, riskInput, presetButtons, controlsReady } = await locateRiskControls(page, grading.presetPcts);
    const presetBtn = presetButtons.get(options.presetPct);
    if (!controlsReady || !presetBtn) {
      throw new Error(`Missing visible print-cutover preset control for ${options.presetPct}%`);
    }

    const initialInputValue = await riskInput.inputValue();
    const initialLines = await readRegionLines(riskRegion);
    const initialWinnerLine = initialLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";
    const beforeLog = await readEventLog(page);

    const effect = await checkFirstActivationVisibleEffect({
      control: presetBtn,
      expectedConsequence: options.expectedConsequence,
      useTouch,
    });

    const scrollAfter = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
    const inputValueAfter = await riskInput.inputValue();
    const regionLines = await readRegionLines(riskRegion);
    const baselineLineAfter = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
    const probLineAfter = regionLines.find((line) => /^Active\s+probabilities/i.test(line)) ?? "";
    const winnerLineAfter = regionLines.find((line) => /^Current\s+computed\s+winner/i.test(line)) ?? "";

    const noScrollOk =
      initialScroll.x === 0 && initialScroll.y === 0 && scrollAfter.x === 0 && scrollAfter.y === 0;
    if (!noScrollOk) reasons.push("first-activation:scrolled");

    const inputSyncedOk = inputValueAfter === String(step.hiddenPct);
    if (!inputSyncedOk) reasons.push(`first-activation:input-mismatch:${step.key}`);

    const baselineOk = baselineLinePattern.test(baselineLineAfter);
    if (!baselineOk) reasons.push(`first-activation:baseline-missing:${step.key}`);

    const probabilitiesOk =
      new RegExp(`obvious\\s+defect\\s+20%`, "i").test(probLineAfter) &&
      new RegExp(`hidden\\s+defect\\s+${step.hiddenPct}%`, "i").test(probLineAfter) &&
      new RegExp(`no\\s+defect\\s+${step.noDefectPct}%`, "i").test(probLineAfter);
    if (!probabilitiesOk) reasons.push(`first-activation:probability-mismatch:${step.key}`);

    const { winnerOk, tieRuleOk } = await evaluateWinnerRowAndLine(
      riskRegion,
      winnerLineAfter,
      optionLabels,
      step,
      true,
    );
    if (!tieRuleOk) reasons.push(`first-activation:tie-break-mismatch:${step.key}`);
    else if (!winnerOk) reasons.push(`first-activation:winner-mismatch:${step.key}`);

    const tableRows = await readTableRows(riskRegion);
    const tableOk = verifyCostTableRows(tableRows, step.expectedRows);
    if (!tableOk) reasons.push(`first-activation:table-mismatch:${step.key}`);

    const comparisonLabels = Array.from(
      new Set([grading.gradingKey.truth.recommended, step.expectedWinner, ...step.expectedTiedLabels]),
    );
    const comparisonRowsInView = await areComparisonRowsInView(riskRegion, comparisonLabels);

    if (!effect.passed && effect.reason) {
      reasons.push(effect.reason);
    } else if (!comparisonRowsInView) {
      reasons.push("consequence-out-of-view");
    }

    const afterLog = await readEventLog(page);
    const noRecordOk =
      afterLog.picks.length === beforeLog.picks.length && (await page.getByRole("status").count()) === 0;
    if (!noRecordOk) reasons.push("first-activation:recorded-during-explore");

    const trustedPointerTypes = await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.printCutover.firstPresetPointer");
      const doc = document as unknown as Record<symbol, { types: string[] } | undefined>;
      return [...(doc[sym]?.types ?? [])];
    });

    const passed =
      reasons.length === 0 &&
      effect.passed &&
      comparisonRowsInView &&
      noScrollOk &&
      inputSyncedOk &&
      baselineOk &&
      probabilitiesOk &&
      winnerOk &&
      tieRuleOk &&
      tableOk &&
      noRecordOk;

    return {
      presetPct: options.presetPct,
      initialScrollX: initialScroll.x,
      initialScrollY: initialScroll.y,
      scrollXAfter: scrollAfter.x,
      scrollYAfter: scrollAfter.y,
      initialInputValue,
      inputValueAfter,
      initialWinnerLine,
      winnerLineAfter,
      baselineLineAfter,
      probLineAfter,
      effect,
      comparisonRowsInView,
      inputSyncedOk,
      baselineOk,
      probabilitiesOk,
      winnerOk,
      tieRuleOk,
      tableOk,
      noRecordOk,
      noScrollOk,
      trustedPointerTypes,
      reasons,
      passed,
    };
  } finally {
    await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.printCutover.firstPresetPointer");
      const doc = document as unknown as Record<
        symbol,
        { onPointerDown: (ev: PointerEvent) => void } | undefined
      >;
      const entry = doc[sym];
      if (!entry) return;
      document.removeEventListener("pointerdown", entry.onPointerDown, true);
      delete doc[sym];
    });
    await removeEventListeners(page);
  }
}
