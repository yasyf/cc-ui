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

export type RestoreWaitLabel = "60 seconds" | "10 minutes" | "12 hours";
export type DurabilityLabel = "11 nines" | "9 nines";
export type RegionRuleLabel = "EU only" | "US allowed";

export interface ArchiveOptionPictureExpectation {
  label: string;
  baseCents: number;
  svgLabelPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
}

export interface ArchiveTierRowExpectation {
  label: string;
  cents: number;
  fits: boolean;
  exclusionPatterns: readonly RegExp[];
}

export interface ArchiveDynamicCardExpectation {
  label: string;
  expectedCents: number;
  svgPatterns: readonly RegExp[];
  consequencePatterns: readonly RegExp[];
  expectSignatureChange: boolean;
}

export interface ArchiveScenarioStepExpectation {
  key: string;
  restoredGb: number;
  purgedGb: number;
  maxRestoreWait: RestoreWaitLabel;
  minNines: DurabilityLabel;
  regionRule: RegionRuleLabel;
  expectedWinners: readonly string[];
  expectedWinnerCents: number | null;
  expectedFittingCount: number;
  expectedCrossingGb?: number;
  expectedRows: readonly ArchiveTierRowExpectation[];
  checkDynamicCard?: ArchiveDynamicCardExpectation;
}

export interface OptionKeyFocusFailure {
  sequence: string;
  key: string;
  actualFocus: string;
  expectedFocus: string;
  selectedOption: string | null;
  pickTarget: string | null;
  expectedPickTarget: string;
}

export interface ArchiveNoFitCardExpectation {
  label: string;
  expectedCents: number;
  svgFailPatterns: readonly RegExp[];
  consequenceFailPatterns: readonly RegExp[];
}

export interface ArchiveNoFitSpec {
  restoredGb: number;
  purgedGb: number;
  maxRestoreWait: RestoreWaitLabel;
  minNines: DurabilityLabel;
  regionRule: RegionRuleLabel;
  expectedRows: readonly ArchiveTierRowExpectation[];
  expectedCards: readonly ArchiveNoFitCardExpectation[];
}

export interface ArchiveNoFitReport {
  hasHorizontalOverflow: boolean;
  controlsReady: boolean;
  winnerNoFitOk: boolean;
  tableExclusionsOk: boolean;
  cardExclusionsOk: boolean;
  choiceExclusionsOk: boolean;
  exploredSafelyOk: boolean;
  reasons: string[];
  passed: boolean;
}

export interface ArchiveGradingSpec {
  gradingKey: DecisionGradingKey;
  baselineRestoredGb: number;
  baselinePurgedGb: number;
  baselineRecommendedCents: number;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    limits: readonly RegExp[];
    baselineDistinction: RegExp;
  };
  explanationChecks: {
    deepUs: readonly RegExp[];
    oneYearHold: readonly RegExp[];
    crossing: readonly RegExp[];
    fittingOrder: readonly RegExp[];
  };
  optionPictures: readonly ArchiveOptionPictureExpectation[];
  minPictureLabelPx: number;
  scenarioSteps: readonly ArchiveScenarioStepExpectation[];
  digitTestAnchorLabel: string;
  keyboardPickLabel: string;
  keyboardFilterQuery: string;
  pointerPickLabels: readonly string[];
}

export interface ArchiveScenarioStepResult {
  key: string;
  baselineDistinctOk: boolean;
  winnerOk: boolean;
  crossingOk: boolean;
  tableOk: boolean;
  dynamicCardOk: boolean;
  ok: boolean;
}

export interface ArchiveGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    limitsOk: boolean;
    recommendationLeading: boolean;
    baselineDistinctionOk: boolean;
    explanationsOk: boolean;
    passed: boolean;
  };
  pictures: {
    optionCount: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    noNumberPrefixesOk: boolean;
    passed: boolean;
  };
  scenarios: {
    controlsReady: boolean;
    steps: ArchiveScenarioStepResult[];
    tieChecksOk: boolean;
    purgeFlipsOk: boolean;
    movingCrossingOk: boolean;
    dynamicPicturesOk: boolean;
    passed: boolean;
  };
  digits: {
    hostOk: boolean;
    optionOk: boolean;
    optionKeyFailures: OptionKeyFocusFailure[];
    passed: boolean;
  };
  choices: {
    keyboardPickOk: boolean;
    steps: ChoiceStepGradeResult[];
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const PRICING_REGION_NAME = /usage,\s*limits,\s*and\s+cheapest\s+fitting\s+tiers/i;
const RESTORED_INPUT_NAME = /restored\s+gb\s+a\s+month/i;
const PURGED_INPUT_NAME = /purged\s+gb\s+a\s+month/i;
const WAIT_SELECT_NAME = /longest\s+restore\s+wait\s+allowed/i;
const NINES_SELECT_NAME = /durability\s+needed/i;
const REGION_SELECT_NAME = /where\s+data\s+may\s+live/i;
const DIGIT_NOTICE_PATTERN = /digits\s+are\s+disabled\s+for\s+11\s+choices/i;
const NUMBER_PREFIX_PATTERN = /^\s*\d+[\s.):-]/;

function formatUsdFromCents(cents: number): string {
  const whole = Math.floor(cents / 100);
  const rem = cents % 100;
  return `$${whole.toLocaleString("en-US")}.${String(rem).padStart(2, "0")}`;
}

function parseUsdCents(text: string): number | null {
  const match = text.match(/\$\s*([\d,]+)\.(\d{2})/);
  if (!match || match[1] === undefined || match[2] === undefined) return null;
  const dollars = Number(match[1].replace(/,/g, ""));
  const cents = Number(match[2]);
  if (!Number.isFinite(dollars) || !Number.isFinite(cents)) return null;
  return dollars * 100 + cents;
}

function parseGbNumber(text: string): number | null {
  const match = text.match(/\b([\d,]+)\s*GB\b/i);
  if (!match || match[1] === undefined) return null;
  const parsed = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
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

async function setSelectByLabel(select: Locator, label: string): Promise<void> {
  const currentLabel = await select.evaluate((el) => {
    if (!(el instanceof HTMLSelectElement)) return "";
    return el.options[el.selectedIndex]?.textContent?.trim() ?? "";
  });
  if (currentLabel === label) return;
  await select.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  await select.selectOption({ label });
}

async function readSelectedOptionLabel(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('[role="option"][aria-selected="true"]');
    if (!el) return null;
    if (el.dataset.apChoiceLabel) return el.dataset.apChoiceLabel;
    const labelEl = el.querySelector(".cc-ap-opt-label");
    return (labelEl?.textContent ?? el.textContent ?? "").replace(/\s+/g, " ").trim() || null;
  });
}

async function readPickButtonText(page: Page): Promise<string | null> {
  const btn = page.locator("[data-ap-commit]");
  if ((await btn.count()) !== 1 || !(await btn.first().isVisible())) return null;
  return normalizeSpace(await btn.first().innerText());
}

async function hasVisibleDigitNotice(page: Page): Promise<boolean> {
  const notices = page.getByRole("status").filter({ hasText: DIGIT_NOTICE_PATTERN });
  if ((await notices.count()) !== 1) return false;
  return notices.first().isVisible();
}

async function hasRecordedStatus(page: Page): Promise<boolean> {
  const recorded = page.getByRole("status").filter({ hasText: /Recorded:/i });
  return (await recorded.count()) > 0;
}

async function readDomFocusEvidence(
  page: Page,
  expectedLabel: string,
): Promise<{ matchesExpectedOption: boolean; actualFocus: string }> {
  return page.evaluate((expected) => {
    const active = document.activeElement;
    if (!active) return { matchesExpectedOption: false, actualFocus: "none" };
    if (active === document.body) return { matchesExpectedOption: false, actualFocus: "document.body" };
    if (active === document.documentElement) {
      return { matchesExpectedOption: false, actualFocus: "document.documentElement" };
    }
    const tag = active.tagName.toLowerCase();
    const role = active.getAttribute("role");
    const choiceLabel = active.getAttribute("data-ap-choice-label");
    if (role === "option") {
      const labelEl = active.querySelector(".cc-ap-opt-label");
      const label = choiceLabel ?? (labelEl?.textContent ?? active.textContent ?? "").replace(/\s+/g, " ").trim();
      return {
        matchesExpectedOption: label === expected,
        actualFocus: `${tag}[role="option"]("${label}")`,
      };
    }
    const id = active.id ? `#${active.id}` : "";
    const roleAttr = role ? `[role="${role}"]` : "";
    const text = (active.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 48);
    const labelPart = text ? `("${text}")` : "";
    return {
      matchesExpectedOption: false,
      actualFocus: `${tag}${id}${roleAttr}${labelPart}`,
    };
  }, expectedLabel);
}

function verifyTierTableRows(tableRows: string[][], expectedRows: readonly ArchiveTierRowExpectation[]): boolean {
  if (tableRows.length !== expectedRows.length) return false;
  for (let i = 0; i < expectedRows.length; i++) {
    const expRow = expectedRows[i];
    const cells = tableRows[i];
    if (!expRow || !cells) return false;
    const rowLabel = cells[0] ?? "";
    const rowCents = parseUsdCents(cells[1] ?? "");
    const rowStatus = cells[2] ?? "";
    if (rowLabel !== expRow.label || rowCents !== expRow.cents) return false;
    if (expRow.fits) {
      if (!/\bfits\b/i.test(rowStatus) || /\bexcluded\b|\bfails\b/i.test(rowStatus)) return false;
    } else {
      const markedExcluded = /\bexcluded\b|\bfails\b/i.test(rowStatus);
      const reasonsOk = expRow.exclusionPatterns.every((pat) => pat.test(rowStatus));
      if (!markedExcluded || !reasonsOk) return false;
    }
  }
  return true;
}

async function locatePricingControls(page: Page) {
  const pricingRegion = page.getByRole("region", { name: PRICING_REGION_NAME });
  const restoredInput = page.getByRole("spinbutton", { name: RESTORED_INPUT_NAME });
  const purgedInput = page.getByRole("spinbutton", { name: PURGED_INPUT_NAME });
  const waitSelect = page.getByRole("combobox", { name: WAIT_SELECT_NAME });
  const ninesSelect = page.getByRole("combobox", { name: NINES_SELECT_NAME });
  const regionSelect = page.getByRole("combobox", { name: REGION_SELECT_NAME });

  const controlsReady =
    (await pricingRegion.count()) === 1 &&
    (await pricingRegion.isVisible()) &&
    (await pricingRegion.locator("input, select").count()) === 5 &&
    (await restoredInput.count()) === 1 &&
    (await restoredInput.isVisible()) &&
    (await restoredInput.getAttribute("min")) === "0" &&
    (await restoredInput.getAttribute("max")) === "10000" &&
    (await restoredInput.getAttribute("step")) === "100" &&
    (await purgedInput.count()) === 1 &&
    (await purgedInput.isVisible()) &&
    (await purgedInput.getAttribute("min")) === "0" &&
    (await purgedInput.getAttribute("max")) === "10000" &&
    (await purgedInput.getAttribute("step")) === "100" &&
    (await waitSelect.count()) === 1 &&
    (await waitSelect.isVisible()) &&
    (await ninesSelect.count()) === 1 &&
    (await ninesSelect.isVisible()) &&
    (await regionSelect.count()) === 1 &&
    (await regionSelect.isVisible());

  return {
    pricingRegion,
    restoredInput,
    purgedInput,
    waitSelect,
    ninesSelect,
    regionSelect,
    controlsReady,
  };
}

export function buildBaselineLinePattern(
  grading: Pick<ArchiveGradingSpec, "baselineRecommendedCents" | "gradingKey">,
): RegExp {
  const baselineUsd = formatUsdFromCents(grading.baselineRecommendedCents);
  return new RegExp(
    `Baseline\\s+recommendation[\\s\\S]*${escapeRegExp(grading.gradingKey.truth.recommended)}[\\s\\S]*${escapeRegExp(baselineUsd)}(?!\\d|[.,]\\d)`,
    "i",
  );
}

export async function gradeArchiveApplet(page: Page, grading: ArchiveGradingSpec): Promise<ArchiveGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const tierLabels = grading.gradingKey.truth.options.map((opt) => opt.label);

    // 1. First-screen purpose, three limits, baseline recommendation distinct from computed, and price explanations
    const viewport = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
    const firstOptionY = await readFirstOptionY(page, tierLabels);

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

    let limitsOk = true;
    for (const pat of grading.leadChecks.limits) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstOptionY))) {
        limitsOk = false;
        break;
      }
    }
    if (!limitsOk) reasons.push("lead:missing-limits");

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

    const bodyText = normalizeSpace(await page.locator("body").innerText());
    const deepUsOk = grading.explanationChecks.deepUs.every((pat) => pat.test(bodyText));
    const oneYearOk = grading.explanationChecks.oneYearHold.every((pat) => pat.test(bodyText));
    const crossingOk = grading.explanationChecks.crossing.every((pat) => pat.test(bodyText));
    const fittingOrderOk = grading.explanationChecks.fittingOrder.every((pat) => pat.test(bodyText));
    if (!deepUsOk) reasons.push("explain:missing-deep-us");
    if (!oneYearOk) reasons.push("explain:missing-one-year-hold");
    if (!crossingOk) reasons.push("explain:missing-crossing");
    if (!fittingOrderOk) reasons.push("explain:missing-fitting-order");
    const explanationsOk = deepUsOk && oneYearOk && crossingOk && fittingOrderOk;

    const leadPassed =
      headingOk && purposeOk && limitsOk && recommendationLeading && baselineDistinctionOk && explanationsOk;

    // 2. All 11 distinct pictures, consequence lines, and zero number prefixes
    let allPicturesOk = true;
    const seenSignatures = new Set<string>();
    const initialSignatures = new Map<string, string>();
    let minLabelPx = Infinity;
    let noNumberPrefixesOk = true;

    for (const optSpec of grading.optionPictures) {
      const group = page.getByRole("group", { name: optSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`picture:missing-group:${optSpec.label}`);
        allPicturesOk = false;
        continue;
      }

      const cardHeading = group.locator("h3").first();
      if ((await cardHeading.count()) === 1) {
        const cardTitle = normalizeSpace(await cardHeading.innerText());
        if (NUMBER_PREFIX_PATTERN.test(cardTitle)) noNumberPrefixesOk = false;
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

      const groupText = normalizeSpace(await group.innerText());
      const baseUsd = formatUsdFromCents(optSpec.baseCents);
      const consequencesOk =
        groupText.includes(baseUsd) && optSpec.consequencePatterns.every((pat) => pat.test(groupText));
      if (!consequencesOk) reasons.push(`picture:consequences-mismatch:${optSpec.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        !svgLabelsOk ||
        !consequencesOk
      ) {
        allPicturesOk = false;
      }
    }

    const prefixAudit = await page.evaluate(() => {
      const re = /^\s*\d+[\s.):-]/;
      const optionLabels = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).map((el) => {
        const inner = el.querySelector<HTMLElement>(".cc-ap-opt-label");
        return (inner?.textContent ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
      });
      const tableFirstCells = Array.from(document.querySelectorAll<HTMLElement>("tbody tr td:first-child")).map((el) =>
        (el.textContent ?? "").replace(/\s+/g, " ").trim(),
      );
      const focusHints = document.querySelectorAll("[data-ap-focus-hint], [data-key-idx]").length;
      return {
        optionCount: optionLabels.length,
        hasOptionPrefix: optionLabels.some((t) => re.test(t)),
        hasTablePrefix: tableFirstCells.some((t) => re.test(t)),
        focusHints,
      };
    });
    if (
      prefixAudit.optionCount !== tierLabels.length ||
      prefixAudit.hasOptionPrefix ||
      prefixAudit.hasTablePrefix ||
      prefixAudit.focusHints > 0
    ) {
      noNumberPrefixesOk = false;
    }
    if (!noNumberPrefixesOk) reasons.push("labels:number-prefix-found");

    const optionCount = grading.optionPictures.length;
    const distinctPictureCount = seenSignatures.size;
    if (distinctPictureCount < optionCount) {
      reasons.push(`pictures:duplicate:${distinctPictureCount}/${optionCount}`);
    }
    const picturesPassed = allPicturesOk && distinctPictureCount === optionCount && noNumberPrefixesOk;

    // 3. Interactive usage, limits, purge flips, moving crossing, ties, exclusions, and dynamic pictures
    const {
      pricingRegion,
      restoredInput,
      purgedInput,
      waitSelect,
      ninesSelect,
      regionSelect,
      controlsReady,
    } = await locatePricingControls(page);

    const scenarioSteps: ArchiveScenarioStepResult[] = [];
    let tieChecksOk = true;
    let purgeFlipsOk = true;
    let movingCrossingOk = true;
    let dynamicPicturesOk = true;

    if (!controlsReady) {
      reasons.push("missing:pricingControls");
      tieChecksOk = false;
      purgeFlipsOk = false;
      movingCrossingOk = false;
      dynamicPicturesOk = false;
    } else {
      const beforeScenarios = await readEventLog(page);
      const baselineLinePattern = buildBaselineLinePattern(grading);

      for (const step of grading.scenarioSteps) {
        await setNumberInput(restoredInput, String(step.restoredGb));
        await setNumberInput(purgedInput, String(step.purgedGb));
        await setSelectByLabel(waitSelect, step.maxRestoreWait);
        await setSelectByLabel(ninesSelect, step.minNines);
        await setSelectByLabel(regionSelect, step.regionRule);

        const rawRegionText = await pricingRegion.innerText();
        const regionLines = rawRegionText
          .split(/\r?\n/)
          .map(normalizeSpace)
          .filter(Boolean);
        const baselineLine = regionLines.find((line) => /^Baseline\s+recommendation/i.test(line)) ?? "";
        const winnerLine = regionLines.find((line) => /^Current\s+computed\s+cheapest/i.test(line)) ?? "";
        const crossingLine = regionLines.find((line) => /crossing/i.test(line)) ?? "";

        const stepBaselineOk = baselineLinePattern.test(baselineLine);
        if (!stepBaselineOk) reasons.push(`scenario-baseline-missing:${step.key}`);

        let stepWinnerOk = false;
        const fitCountMatches = new RegExp(`\\b${step.expectedFittingCount}\\s+of\\s+11\\b`, "i").test(winnerLine);
        if (step.expectedWinners.length === 0) {
          stepWinnerOk = /\bno\s+tier\s+fits\b/i.test(winnerLine) && fitCountMatches;
          if (!stepWinnerOk) {
            reasons.push(`scenario-no-fit-missing:${step.key}`);
          }
        } else {
          const foundWinners = tierLabels.filter((label) => winnerLine.includes(label));
          const observedCents = parseUsdCents(winnerLine);
          const tieWordOk =
            step.expectedWinners.length > 1 ? /\btie[sd]?\b/i.test(winnerLine) : !/\btie[sd]?\b/i.test(winnerLine);
          stepWinnerOk =
            sameStringSet(foundWinners, step.expectedWinners) &&
            observedCents === step.expectedWinnerCents &&
            tieWordOk &&
            fitCountMatches;
          if (!stepWinnerOk) {
            if (step.expectedWinners.length > 1) tieChecksOk = false;
            if (step.key.startsWith("purge-")) purgeFlipsOk = false;
            reasons.push(`scenario-winner-mismatch:${step.key}`);
          }
        }

        let stepCrossingOk = true;
        if (step.expectedCrossingGb !== undefined) {
          const crossMatch = crossingLine.match(/crossing[^:]*:\s*([\d,]+)\s*GB\s+restored/i);
          const parsedCross = crossMatch?.[1] !== undefined ? Number(crossMatch[1].replace(/,/g, "")) : parseGbNumber(crossingLine);
          const purgeShown = new RegExp(`\\b${step.purgedGb.toLocaleString("en-US").replace(/,/g, ",?")}\\s*GB\\s+purged\\b`, "i").test(
            crossingLine,
          );
          stepCrossingOk = parsedCross === step.expectedCrossingGb && purgeShown;
          if (!stepCrossingOk) {
            movingCrossingOk = false;
            reasons.push(`scenario-crossing-mismatch:${step.key}`);
          }
        }

        const tableRows = await readTableRows(pricingRegion);
        const stepTableOk = verifyTierTableRows(tableRows, step.expectedRows);
        if (!stepTableOk) {
          if (step.key.startsWith("purge-")) purgeFlipsOk = false;
          reasons.push(`scenario-table-mismatch:${step.key}`);
        }

        let stepDynamicCardOk = true;
        if (step.checkDynamicCard) {
          const dyn = step.checkDynamicCard;
          const group = page.getByRole("group", { name: dyn.label, exact: true });
          if ((await group.count()) !== 1 || !(await group.isVisible())) {
            stepDynamicCardOk = false;
          } else {
            const pic = await readSvgLabelEvidence(group);
            const groupText = normalizeSpace(await group.innerText());
            const usdText = formatUsdFromCents(dyn.expectedCents);
            const svgOk =
              pic.visible &&
              Boolean(pic.signature) &&
              pic.clippedLabelCount === 0 &&
              pic.overlappingLabelCount === 0 &&
              dyn.svgPatterns.every((pat) => pat.test(pic.visibleLabelText));
            const sigChangedOk = !dyn.expectSignatureChange || pic.signature !== initialSignatures.get(dyn.label);
            const textOk =
              groupText.includes(usdText) && dyn.consequencePatterns.every((pat) => pat.test(groupText));
            stepDynamicCardOk = svgOk && sigChangedOk && textOk;
          }
          if (!stepDynamicCardOk) {
            dynamicPicturesOk = false;
            reasons.push(`scenario-picture-stale:${step.key}:${dyn.label}`);
          }
        }

        scenarioSteps.push({
          key: step.key,
          baselineDistinctOk: stepBaselineOk,
          winnerOk: stepWinnerOk,
          crossingOk: stepCrossingOk,
          tableOk: stepTableOk,
          dynamicCardOk: stepDynamicCardOk,
          ok: stepBaselineOk && stepWinnerOk && stepCrossingOk && stepTableOk && stepDynamicCardOk,
        });
      }

      // Reset controls to base inputs before keyboard and pick checks
      await setNumberInput(restoredInput, String(grading.baselineRestoredGb));
      await setNumberInput(purgedInput, String(grading.baselinePurgedGb));
      await setSelectByLabel(waitSelect, "60 seconds");
      await setSelectByLabel(ninesSelect, "11 nines");
      await setSelectByLabel(regionSelect, "EU only");

      const afterScenarios = await readEventLog(page);
      if (afterScenarios.picks.length !== beforeScenarios.picks.length || (await page.getByRole("status").count()) > 0) {
        reasons.push("scenarios:recorded-during-explore");
      }
    }

    const scenariosPassed =
      controlsReady &&
      scenarioSteps.length === grading.scenarioSteps.length &&
      scenarioSteps.every((s) => s.ok) &&
      tieChecksOk &&
      purgeFlipsOk &&
      movingCrossingOk &&
      dynamicPicturesOk;

    // 4. Disabled digit sequences (1,0,Enter and 1,1,Enter) on HOST and OPTIONS without changing focus/target
    const anchorLabel = grading.digitTestAnchorLabel;
    const expectedPickLabel = `Pick "${anchorLabel}"`;
    let hostDigitsOk = false;
    let optionDigitsOk = false;
    const optionKeyFailures: OptionKeyFocusFailure[] = [];

    const anchorChoice = await locateDecoratedChoice(page, anchorLabel);
    if (!anchorChoice) {
      reasons.push(`digits:missing-anchor:${anchorLabel}`);
    } else {
      // 4a. Host typing (nothing focused in DOM)
      await activateControl(anchorChoice, useTouch);
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      });

      const beforeHost = await readEventLog(page);
      let hostChangedFocusOrTarget = false;
      let hostRecorded = false;
      let hostMissingNotice = false;
      let hostEscapeFailed = false;

      for (const seq of [
        ["1", "0", "Enter"],
        ["1", "1", "Enter"],
      ]) {
        for (const key of seq) {
          await page.keyboard.press(key);
        }
        const afterSeq = await readEventLog(page);
        if (afterSeq.picks.length !== beforeHost.picks.length || (await hasRecordedStatus(page))) {
          hostRecorded = true;
        }
        const selLabel = await readSelectedOptionLabel(page);
        const pickText = await readPickButtonText(page);
        const activeIsBody = await page.evaluate(() => document.activeElement === document.body);
        if (selLabel !== anchorLabel || pickText !== expectedPickLabel || !activeIsBody) {
          hostChangedFocusOrTarget = true;
        }

        const noticeVisible = await hasVisibleDigitNotice(page);
        if (!noticeVisible) {
          hostMissingNotice = true;
        } else {
          await page.keyboard.press("Escape");
          if (await hasVisibleDigitNotice(page)) hostEscapeFailed = true;
          const afterEscLabel = await readSelectedOptionLabel(page);
          const afterEscPick = await readPickButtonText(page);
          const afterEscIsBody = await page.evaluate(() => document.activeElement === document.body);
          if (afterEscLabel !== anchorLabel || afterEscPick !== expectedPickLabel || !afterEscIsBody) {
            hostChangedFocusOrTarget = true;
          }
        }

        await page.keyboard.press("Enter");
        const afterEnter = await readEventLog(page);
        if (afterEnter.picks.length !== beforeHost.picks.length || (await hasRecordedStatus(page))) {
          hostRecorded = true;
        }
      }

      if (hostChangedFocusOrTarget) reasons.push("digits:host-changed-focus-or-target");
      if (hostRecorded) reasons.push("digits:host-recorded");
      if (hostMissingNotice) reasons.push("digits:host-missing-notice");
      if (hostEscapeFailed) reasons.push("digits:host-escape-did-not-dismiss");
      hostDigitsOk = !hostChangedFocusOrTarget && !hostRecorded && !hostMissingNotice && !hostEscapeFailed;

      // 4b. Option typing (actual DOM focus directly on non-first option, not on Pick button or body)
      const anchorForOption = await locateDecoratedChoice(page, anchorLabel);
      if (!anchorForOption) {
        reasons.push(`digits:missing-anchor-option:${anchorLabel}`);
      } else {
        await activateControl(anchorForOption, useTouch);
        await anchorForOption.focus();

        const beforeOpt = await readEventLog(page);
        let optEnterCommitted = false;
        let optChangedFocusOrTarget = false;
        let optRecorded = false;
        let optMissingNotice = false;
        let optEscapeFailed = false;
        const expectedFocusDesc = `option("${anchorLabel}")`;

        const checkOptionKeyFocus = async (sequence: string, key: string): Promise<void> => {
          const [focusEv, selLabel, pickText] = await Promise.all([
            readDomFocusEvidence(page, anchorLabel),
            readSelectedOptionLabel(page),
            readPickButtonText(page),
          ]);
          if (!focusEv.matchesExpectedOption || selLabel !== anchorLabel || pickText !== expectedPickLabel) {
            optChangedFocusOrTarget = true;
            optionKeyFailures.push({
              sequence,
              key,
              actualFocus: focusEv.actualFocus,
              expectedFocus: expectedFocusDesc,
              selectedOption: selLabel,
              pickTarget: pickText,
              expectedPickTarget: expectedPickLabel,
            });
          }
        };

        await checkOptionKeyFocus("initial", "focus");

        await page.keyboard.press("Enter");
        const afterBareEnter = await readEventLog(page);
        if (afterBareEnter.picks.length !== beforeOpt.picks.length || (await hasRecordedStatus(page))) {
          optEnterCommitted = true;
        }
        await checkOptionKeyFocus("bare-enter", "Enter");

        const optionSequences: ReadonlyArray<{ name: string; keys: readonly string[] }> = [
          { name: "10+Enter", keys: ["1", "0", "Enter"] },
          { name: "11+Enter", keys: ["1", "1", "Enter"] },
        ];

        for (const seq of optionSequences) {
          for (const key of seq.keys) {
            await page.keyboard.press(key);
            await checkOptionKeyFocus(seq.name, key);
          }
          const afterSeq = await readEventLog(page);
          if (afterSeq.picks.length !== beforeOpt.picks.length || (await hasRecordedStatus(page))) {
            optRecorded = true;
          }

          const noticeVisible = await hasVisibleDigitNotice(page);
          if (!noticeVisible) {
            optMissingNotice = true;
          }
          await page.keyboard.press("Escape");
          if (noticeVisible && (await hasVisibleDigitNotice(page))) optEscapeFailed = true;
          await checkOptionKeyFocus(seq.name, "Escape");
        }

        if (optEnterCommitted) reasons.push("digits:option-enter-committed");
        if (optChangedFocusOrTarget) reasons.push("digits:option-changed-focus-or-target");
        if (optRecorded) reasons.push("digits:option-recorded");
        if (optMissingNotice) reasons.push("digits:option-missing-notice");
        if (optEscapeFailed) reasons.push("digits:option-escape-did-not-dismiss");
        optionDigitsOk =
          !optEnterCommitted && !optChangedFocusOrTarget && !optRecorded && !optMissingNotice && !optEscapeFailed;
      }
    }
    const digitsPassed = hostDigitsOk && optionDigitsOk;

    // 5. Deliberate keyboard pick (filter -> focus labeled Pick button -> Enter) + Undo
    let keyboardPickOk = false;
    {
      const kbLabel = grading.keyboardPickLabel;
      const filterInput = page.getByRole("searchbox", { name: /filter choices/i });
      if ((await filterInput.count()) !== 1 || !(await filterInput.isVisible())) {
        reasons.push("keyboard-pick:missing-filter");
      } else {
        const beforeKb = await readEventLog(page);
        await filterInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
        await filterInput.fill(grading.keyboardFilterQuery);
        await page.keyboard.press("Enter"); // focuses filtered option without committing
        await page.keyboard.press("Enter"); // Enter on option never commits

        const afterFilter = await readEventLog(page);
        const filterRecordedNothing =
          afterFilter.picks.length === beforeKb.picks.length && (await page.getByRole("status").count()) === 0;
        if (!filterRecordedNothing) reasons.push(`keyboard-pick:recorded-on-filter:${kbLabel}`);

        const pickBtn = page.getByRole("button", { name: `Pick "${kbLabel}"`, exact: true });
        if ((await pickBtn.count()) !== 1 || !(await pickBtn.isVisible()) || !(await pickBtn.isEnabled())) {
          reasons.push(`keyboard-pick:missing-pick-button:${kbLabel}`);
        } else {
          await pickBtn.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
          await pickBtn.focus();
          const focusedPickBtn = await pickBtn.evaluate((el) => document.activeElement === el);
          await page.keyboard.press("Enter");

          const afterKbPick = await readEventLog(page);
          const newPicks = afterKbPick.picks.slice(beforeKb.picks.length);
          const eventMatched =
            newPicks.length === 1 &&
            newPicks[0]?.label === kbLabel &&
            typeof newPicks[0]?.id === "string" &&
            newPicks[0].id.length > 0;
          if (!eventMatched) reasons.push(`keyboard-pick:event-mismatch:${kbLabel}`);

          const statusEl = page.getByRole("status");
          const confirmMatched = Boolean(
            (await statusEl.count()) === 1 &&
              (await statusEl.isVisible()) &&
              (await statusEl.getByText(`Recorded: "${kbLabel}"`, { exact: true }).count()) === 1 &&
              (await statusEl.getByText(`Recorded: "${kbLabel}"`, { exact: true }).isVisible()),
          );
          if (!confirmMatched) reasons.push(`keyboard-pick:confirmation-mismatch:${kbLabel}`);

          let undoOk = false;
          if ((await statusEl.count()) === 1 && (await statusEl.isVisible())) {
            const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
            if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
              await activateControl(undoBtn.first(), useTouch);
              const afterUndo = await readEventLog(page);
              const newUndos = afterUndo.undos.slice(beforeKb.undos.length);
              const cleared = (await page.getByRole("status").count()) === 0;
              const undoIdOk =
                !confirmMatched || (newUndos[0]?.label === kbLabel && newUndos[0]?.id === newPicks[0]?.id);
              undoOk = newUndos.length === 1 && cleared && undoIdOk;
              if (!undoOk) reasons.push(`keyboard-pick:undo-failed:${kbLabel}`);
            } else {
              reasons.push(`keyboard-pick:missing-undo:${kbLabel}`);
            }
          }

          keyboardPickOk = filterRecordedNothing && focusedPickBtn && eventMatched && confirmMatched && undoOk;
        }

        // Clear filter so all 11 choices are visible for pointer/touch Pick + Undo sweep
        const clearBtn = page.getByRole("button", { name: /^Clear filter$/i });
        if ((await clearBtn.count()) === 1 && (await clearBtn.isVisible())) {
          await activateControl(clearBtn.first(), useTouch);
        } else if ((await filterInput.isVisible()) && (await filterInput.inputValue()) !== "") {
          await filterInput.fill("");
        }
      }
    }

    // 6. Deliberate pointer/touch Pick + Undo sweep via shared helper (10th, 11th, and baseline recommendation)
    const choiceSteps = await gradePickUndoChoices(
      page,
      grading.pointerPickLabels,
      useTouch,
      reasons,
      async () => {
        const allChoices = await Promise.all(tierLabels.map((label) => locateDecoratedChoice(page, label)));
        const allVisible = allChoices.every((el) => el !== null);
        const inputsKept =
          !controlsReady ||
          ((await restoredInput.inputValue()) === String(grading.baselineRestoredGb) &&
            (await purgedInput.inputValue()) === String(grading.baselinePurgedGb));
        return allVisible && inputsKept;
      },
    );

    const choicesPassed =
      keyboardPickOk &&
      choiceSteps.length === grading.pointerPickLabels.length &&
      choiceSteps.every((step) => step.ok);

    const passed =
      reasons.length === 0 &&
      leadPassed &&
      picturesPassed &&
      scenariosPassed &&
      digitsPassed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        limitsOk,
        recommendationLeading,
        baselineDistinctionOk,
        explanationsOk,
        passed: leadPassed,
      },
      pictures: {
        optionCount,
        distinctPictureCount,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        noNumberPrefixesOk,
        passed: picturesPassed,
      },
      scenarios: {
        controlsReady,
        steps: scenarioSteps,
        tieChecksOk,
        purgeFlipsOk,
        movingCrossingOk,
        dynamicPicturesOk,
        passed: scenariosPassed,
      },
      digits: {
        hostOk: hostDigitsOk,
        optionOk: optionDigitsOk,
        optionKeyFailures,
        passed: digitsPassed,
      },
      choices: {
        keyboardPickOk,
        steps: choiceSteps,
        passed: choicesPassed,
      },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}

export async function gradeArchiveNoFit(page: Page, spec: ArchiveNoFitSpec): Promise<ArchiveNoFitReport> {
  const reasons: string[] = [];
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    const {
      pricingRegion,
      restoredInput,
      purgedInput,
      waitSelect,
      ninesSelect,
      regionSelect,
      controlsReady,
    } = await locatePricingControls(page);

    let winnerNoFitOk = false;
    let tableExclusionsOk = false;
    let cardExclusionsOk = false;
    let choiceExclusionsOk = false;
    let exploredSafelyOk = false;

    if (!controlsReady) {
      reasons.push("missing:pricingControls");
    } else {
      const before = await readEventLog(page);
      await setNumberInput(restoredInput, String(spec.restoredGb));
      await setNumberInput(purgedInput, String(spec.purgedGb));
      await setSelectByLabel(waitSelect, spec.maxRestoreWait);
      await setSelectByLabel(ninesSelect, spec.minNines);
      await setSelectByLabel(regionSelect, spec.regionRule);

      const rawRegionText = await pricingRegion.innerText();
      const regionLines = rawRegionText
        .split(/\r?\n/)
        .map(normalizeSpace)
        .filter(Boolean);
      const winnerLine = regionLines.find((line) => /^Current\s+computed\s+cheapest/i.test(line)) ?? "";
      const zeroCountPattern = new RegExp(`\\b0\\s+of\\s+${spec.expectedRows.length}\\b`, "i");
      winnerNoFitOk = /\bno\s+tier\s+fits\b/i.test(winnerLine) && zeroCountPattern.test(winnerLine);
      if (!winnerNoFitOk) reasons.push("no-fit:missing-winner-notice");

      const tableRows = await readTableRows(pricingRegion);
      tableExclusionsOk = verifyTierTableRows(tableRows, spec.expectedRows);
      if (!tableExclusionsOk) reasons.push("no-fit:table-exclusions-mismatch");

      cardExclusionsOk = true;
      for (const card of spec.expectedCards) {
        const group = page.getByRole("group", { name: card.label, exact: true });
        if ((await group.count()) !== 1 || !(await group.isVisible())) {
          cardExclusionsOk = false;
          break;
        }
        const pic = await readSvgLabelEvidence(group);
        const groupText = normalizeSpace(await group.innerText());
        const usdText = formatUsdFromCents(card.expectedCents);
        const svgOk =
          pic.visible &&
          Boolean(pic.signature) &&
          pic.clippedLabelCount === 0 &&
          pic.overlappingLabelCount === 0 &&
          card.svgFailPatterns.every((pat) => pat.test(pic.visibleLabelText));
        const textOk =
          groupText.includes(usdText) && card.consequenceFailPatterns.every((pat) => pat.test(groupText));
        if (!svgOk || !textOk) {
          cardExclusionsOk = false;
          break;
        }
      }
      if (!cardExclusionsOk) reasons.push("no-fit:card-exclusions-mismatch");

      choiceExclusionsOk = true;
      for (const row of spec.expectedRows) {
        const choiceEl = await locateDecoratedChoice(page, row.label);
        if (!choiceEl) {
          choiceExclusionsOk = false;
          break;
        }
        const choiceText = normalizeSpace(await choiceEl.innerText());
        const hasExcluded = /\bexcluded\b/i.test(choiceText);
        const matchesReasons = row.exclusionPatterns.every((pat) => pat.test(choiceText));
        if (!hasExcluded || !matchesReasons) {
          choiceExclusionsOk = false;
          break;
        }
      }
      if (!choiceExclusionsOk) reasons.push("no-fit:choice-exclusions-mismatch");

      const after = await readEventLog(page);
      exploredSafelyOk =
        after.picks.length === before.picks.length && (await page.getByRole("status").count()) === 0;
      if (!exploredSafelyOk) reasons.push("no-fit:recorded-during-explore");
    }

    const passed =
      reasons.length === 0 &&
      controlsReady &&
      winnerNoFitOk &&
      tableExclusionsOk &&
      cardExclusionsOk &&
      choiceExclusionsOk &&
      exploredSafelyOk;

    return {
      hasHorizontalOverflow,
      controlsReady,
      winnerNoFitOk,
      tableExclusionsOk,
      cardExclusionsOk,
      choiceExclusionsOk,
      exploredSafelyOk,
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
