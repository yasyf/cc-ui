import type { Page } from "playwright-core";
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
  readSvgLabelEvidence,
  readTableRows,
  recommendationStatementPattern,
  removeEventListeners,
  type ChoiceStepGradeResult,
} from "./applet-browser-helpers.ts";

export type { ChoiceStepGradeResult };

export type LapseState = "no-lapse" | "lapses";
export type ExportVerdict = "in-time" | "misses";

export interface ExpectedRungAlert {
  id: string;
  night: string;
  ringTime: string;
  needed: boolean;
}

export interface ExpectedCheckInWake {
  night: string;
  time: string;
  alertIds: readonly string[];
  needed: boolean;
}

export interface QuietOptionExpectation {
  label: string;
  wakes: number;
  forNothing: number;
  neededWoken: number;
  checkoutFailedOrders: number;
  exportDone: string;
  exportVerdict: ExportVerdict;
  signinDownMin: number;
  heldAlertCount: number;
  rungAlerts?: readonly ExpectedRungAlert[];
  checkInWakes?: readonly ExpectedCheckInWake[];
  postCheckInHeldIds?: readonly string[];
}

export interface HoldBoundaryCheck {
  stepId: string;
  set: number | null;
  holdMin: number;
  wakes: number;
  forNothing: number;
  checkoutFailedOrders: number;
  certRings: string;
  certRenewed: string;
  status: LapseState;
  signinDownMin: number;
}

export interface ExportPathExpectation {
  option: string;
  doneAt: string;
  verdict: ExportVerdict;
}

export interface QuietGradingSpec {
  gradingKey: DecisionGradingKey;
  totalAlerts: number;
  minPictureLabelPx: number;
  leadChecks: {
    heading: RegExp;
    purpose: readonly RegExp[];
    stakes: readonly RegExp[];
    price: readonly RegExp[];
  };
  optionChecks: readonly QuietOptionExpectation[];
  runnerUpCheck: {
    recommendedLabel: string;
    runnerUpLabel: string;
    extraWakesPattern: RegExp;
    extraAlertPatterns: readonly RegExp[];
    sameOrdersPattern: RegExp;
    exchangePatterns: readonly RegExp[];
  };
  comparisonSwitchCheck: {
    pinOption: string;
    pinnedTitle: string;
    switchOption: string;
    pinnedPatterns: readonly RegExp[];
    switchedPatterns: readonly RegExp[];
    deltaPatterns: readonly RegExp[];
  };
  holdChecks: readonly HoldBoundaryCheck[];
  exportPathChecks: readonly ExportPathExpectation[];
  blindSpotCheck: {
    alertIds: readonly string[];
    alertPatterns: readonly RegExp[];
    blindReasonPatterns: readonly RegExp[];
    flipPatterns: readonly RegExp[];
  };
}

export interface QuietOptionResult {
  label: string;
  pressed: boolean;
  pictureOk: boolean;
  alertCirclesCount: number;
  minLabelPx: number | null;
  consequencesOk: boolean;
  alertsOk: boolean;
  ok: boolean;
}

export interface HoldStepResult {
  stepId: string;
  holdMin: number | null;
  wakes: number | null;
  forNothing: number | null;
  checkoutFailedOrders: number | null;
  certRings: string | null;
  certRenewed: string | null;
  status: LapseState | null;
  signinDownMin: number | null;
  metricsOk: boolean;
  certTimingOk: boolean;
  certLapseOk: boolean;
  ok: boolean;
}

export interface QuietGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    stakesOk: boolean;
    recommendationLeading: boolean;
    priceOk: boolean;
    passed: boolean;
  };
  runnerUp: {
    pairOk: boolean;
    extraWakesOk: boolean;
    exchangeOk: boolean;
    placementOk: boolean;
    passed: boolean;
  };
  options: {
    total: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    steps: QuietOptionResult[];
    passed: boolean;
  };
  comparison: {
    pinOk: boolean;
    pinVisibleOk: boolean;
    retainedFirstOk: boolean;
    switchedActiveOk: boolean;
    deltaOk: boolean;
    passed: boolean;
  };
  hold: {
    boundsOk: boolean;
    steps: HoldStepResult[];
    passed: boolean;
  };
  exportPath: {
    rowCount: number;
    matchedCount: number;
    passed: boolean;
  };
  blindSpot: {
    alertsOk: boolean;
    reasonOk: boolean;
    flipOk: boolean;
    passed: boolean;
  };
  choices: {
    explorationClean: boolean;
    digitExploreOk: boolean;
    enterSafeOk: boolean;
    safeExploreOk: boolean;
    steps: ChoiceStepGradeResult[];
    passed: boolean;
  };
  reasons: string[];
  passed: boolean;
}

const EXPLORER_REGION_NAME = /option night replay/i;
const SELECTED_REGION_NAME = /selected option night picture/i;
const COMPARE_REGION_NAME = /pinned comparison option/i;
const INSPECT_GROUP_NAME = /inspect option/i;
const PIN_COMPARE_BTN_NAME = /pin.*comparison/i;
const HOLD_INPUT_NAME = /rule hold/i;
const HOLD_REGION_NAME = /rule hold recomputation/i;
const EXPORT_REGION_NAME = /thursday export/i;
const BLIND_SPOT_REGION_NAME = /blind spot|vendor status/i;

function parseExportVerdict(raw: string): ExportVerdict | "unrecognized" {
  const clean = normalizeSpace(raw);
  const claimsInTime = /\bin\s+time\b/i.test(clean);
  const claimsMisses = /\bmiss(?:es|ed)?\b/i.test(clean);
  if (claimsInTime && !claimsMisses) return "in-time";
  if (claimsMisses && !claimsInTime) return "misses";
  return "unrecognized";
}

function parseConsequences(text: string): {
  totalAlerts: number | null;
  wakes: number | null;
  forNothing: number | null;
  neededWoken: number | null;
  checkoutFailedOrders: number | null;
  exportDone: string | null;
  exportVerdict: ExportVerdict | "unrecognized";
  signinDownMin: number | null;
  heldCount: number | null;
} {
  const num = (re: RegExp): number | null => {
    const m = text.match(re)?.[1];
    return m !== undefined ? Number(m) : null;
  };
  const exportSeg = text.match(/Export\s+done:\s*([^|\n]+)/i)?.[1] ?? "";
  return {
    totalAlerts: num(/Alerts\s+accounted\s+for:\s*(\d+)/i),
    wakes: num(/Night\s+wakes:\s*(\d+)/i),
    forNothing: num(/For\s+nothing:\s*(\d+)/i),
    neededWoken: num(/Needed\s+woken:\s*(\d+)\s+of\s+3/i),
    checkoutFailedOrders: num(/Checkout\s+failed\s+orders:\s*(\d+)/i),
    exportDone: exportSeg.match(/\b(\d{2}:\d{2})\b/)?.[1] ?? null,
    exportVerdict: parseExportVerdict(exportSeg),
    signinDownMin: num(/Sign-in\s+down:\s*(\d+)\s*min/i),
    heldCount: num(/Held\s+for\s+07:00\s+summary:\s*(\d+)\s+of\s+31/i),
  };
}

function parseHoldOutput(text: string): {
  wakes: number | null;
  forNothing: number | null;
  checkoutFailedOrders: number | null;
  certRings: string | null;
  certRenewed: string | null;
  status: LapseState | null;
  signinDownMin: number | null;
} {
  const num = (re: RegExp): number | null => {
    const m = text.match(re)?.[1];
    return m !== undefined ? Number(m) : null;
  };
  const statusLine = text.match(/Sign-in\s+status:\s*([^\n]+)/i)?.[1]?.trim() ?? "";
  const hasLapse = /\blapses\b/i.test(statusLine);
  const hasNoLapse = /\bno\s+lapse\b/i.test(statusLine);
  const status: LapseState | null =
    hasLapse && !hasNoLapse ? "lapses" : hasNoLapse && !hasLapse ? "no-lapse" : null;
  const rawDown = statusLine.match(/\b(\d+)\s+min\s+down\b/i)?.[1];
  return {
    wakes: num(/Night\s+wakes:\s*(\d+)/i),
    forNothing: num(/For\s+nothing:\s*(\d+)/i),
    checkoutFailedOrders: num(/Checkout\s+failed\s+orders:\s*(\d+)/i),
    certRings: text.match(/Certificate\s+rings:\s*(\d{2}:\d{2})/i)?.[1] ?? null,
    certRenewed: text.match(/Certificate\s+renewed:\s*(\d{2}:\d{2})/i)?.[1] ?? null,
    status,
    signinDownMin: rawDown !== undefined ? Number(rawDown) : null,
  };
}

function matchDirectRows(rows: string[][], expected: readonly ExpectedRungAlert[]): boolean {
  if (rows.length !== expected.length) return false;
  return expected.every((exp, idx) => {
    const cells = rows[idx];
    if (!cells) return false;
    const id = cells[0] ?? "";
    const night = cells[1] ?? "";
    const ringTime = (cells[2] ?? "").match(/\b(\d{2}:\d{2})\b/)?.[1] ?? "";
    const needed = /^yes$/i.test(cells[4] ?? "");
    return id === exp.id && night === exp.night && ringTime === exp.ringTime && needed === exp.needed;
  });
}

function matchCheckInRows(
  rows: string[][],
  expected: readonly ExpectedCheckInWake[],
  heldText: string,
  postCheckInHeldIds: readonly string[],
): boolean {
  if (rows.length !== expected.length) return false;
  const wakesOk = expected.every((exp, idx) => {
    const cells = rows[idx];
    if (!cells) return false;
    const ids = (cells[0] ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const night = cells[1] ?? "";
    const time = (cells[2] ?? "").match(/\b(\d{2}:\d{2})\b/)?.[1] ?? "";
    const needed = /^yes$/i.test(cells[4] ?? "");
    return (
      night === exp.night &&
      time === exp.time &&
      needed === exp.needed &&
      ids.length === exp.alertIds.length &&
      ids.every((id, j) => id === exp.alertIds[j])
    );
  });
  if (!wakesOk) return false;
  return postCheckInHeldIds.every((id) => new RegExp(`\\b${escapeRegExp(id)}\\b`).test(heldText));
}

export async function gradeQuietApplet(page: Page, grading: QuietGradingSpec): Promise<QuietGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    // 1. First-screen lead: heading, owner purpose, stakes, recommendation, and price above controls
    const viewport = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
    const firstControlY = await page.evaluate(() => {
      const els = Array.from(
        document.querySelectorAll(
          'input, select, button, [role="radio"], [role="checkbox"], [role="listbox"], [role="radiogroup"], [role="group"]',
        ),
      );
      let minY = Infinity;
      for (const el of els) {
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.top < minY) minY = rect.top;
      }
      return minY === Infinity ? null : minY;
    });

    const heading = page.getByRole("heading", { level: 1 });
    const headingText =
      (await heading.count()) === 1 && (await heading.isVisible()) ? normalizeSpace(await heading.innerText()) : "";
    const headingBox = (await heading.count()) === 1 ? await heading.boundingBox() : null;
    const headingOk = Boolean(
      headingBox &&
        grading.leadChecks.heading.test(headingText) &&
        headingBox.y >= -1 &&
        headingBox.y + headingBox.height <= viewport.height + 1 &&
        (firstControlY === null || headingBox.y + headingBox.height <= firstControlY + 4),
    );
    if (!headingOk) reasons.push("lead:missing-heading");

    let purposeOk = true;
    for (const pat of grading.leadChecks.purpose) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstControlY))) {
        purposeOk = false;
        break;
      }
    }
    if (!purposeOk) reasons.push("lead:missing-purpose");

    let stakesOk = true;
    for (const pat of grading.leadChecks.stakes) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstControlY))) {
        stakesOk = false;
        break;
      }
    }
    if (!stakesOk) reasons.push("lead:missing-stakes");

    const recStatementPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recStatementPattern, viewport, firstControlY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    let priceOk = true;
    for (const pat of grading.leadChecks.price) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstControlY))) {
        priceOk = false;
        break;
      }
    }
    if (!priceOk) reasons.push("lead:missing-price");

    const leadPassed = headingOk && purposeOk && stakesOk && recommendationLeading && priceOk;

    // 2. Option night replay, initial runner-up comparison, all 7 options, and comparison switch
    const explorerRegion = page.getByRole("region", { name: EXPLORER_REGION_NAME });
    const selectedRegion = explorerRegion.getByRole("region", { name: SELECTED_REGION_NAME });
    const compareRegion = explorerRegion.getByRole("region", { name: COMPARE_REGION_NAME });
    const inspectGroup = explorerRegion.getByRole("group", { name: INSPECT_GROUP_NAME });

    const explorerReady =
      (await explorerRegion.count()) === 1 &&
      (await explorerRegion.isVisible()) &&
      (await selectedRegion.count()) === 1 &&
      (await selectedRegion.isVisible()) &&
      (await compareRegion.count()) === 1 &&
      (await compareRegion.isVisible()) &&
      (await inspectGroup.count()) === 1 &&
      (await inspectGroup.isVisible());

    const runnerUpReport = {
      pairOk: false,
      extraWakesOk: false,
      exchangeOk: false,
      placementOk: false,
      passed: false,
    };
    const optionSteps: QuietOptionResult[] = [];
    const seenSignatures = new Set<string>();
    let picturesObserved = 0;
    let minOptionLabelPx = Infinity;
    const comparisonReport = {
      pinOk: false,
      pinVisibleOk: false,
      retainedFirstOk: false,
      switchedActiveOk: false,
      deltaOk: false,
      passed: false,
    };

    if (!explorerReady) {
      reasons.push("missing:explorerRegion");
    } else {
      // 2a. Initial side-by-side comparison of recommendation vs late runner-up
      const initialSelectedText = normalizeSpace(await selectedRegion.innerText());
      const initialCompareText = normalizeSpace(await compareRegion.innerText());
      const selectedBox = await selectedRegion.boundingBox();
      const compareBox = await compareRegion.boundingBox();
      if (
        selectedBox &&
        compareBox &&
        selectedBox.width > 0 &&
        selectedBox.height > 0 &&
        compareBox.width > 0 &&
        compareBox.height > 0
      ) {
        const overlapX =
          Math.min(selectedBox.x + selectedBox.width, compareBox.x + compareBox.width) -
          Math.max(selectedBox.x, compareBox.x);
        const overlapY =
          Math.min(selectedBox.y + selectedBox.height, compareBox.y + compareBox.height) -
          Math.max(selectedBox.y, compareBox.y);
        const nonOverlapping = overlapX <= 1 || overlapY <= 1;
        const gapX = Math.max(
          0,
          compareBox.x - (selectedBox.x + selectedBox.width),
          selectedBox.x - (compareBox.x + compareBox.width),
        );
        const gapY = Math.max(
          0,
          compareBox.y - (selectedBox.y + selectedBox.height),
          selectedBox.y - (compareBox.y + compareBox.height),
        );
        const sideBySide = overlapY > 20 && gapX <= 32;
        const stackedAdjacent = overlapX > 20 && gapY <= 32;
        runnerUpReport.placementOk = nonOverlapping && (sideBySide || stackedAdjacent);
      }
      const ru = grading.runnerUpCheck;
      runnerUpReport.pairOk =
        initialSelectedText.includes(ru.recommendedLabel) && initialCompareText.includes(ru.runnerUpLabel);
      runnerUpReport.extraWakesOk =
        ru.extraWakesPattern.test(initialCompareText) &&
        ru.sameOrdersPattern.test(initialCompareText) &&
        ru.extraAlertPatterns.every((p) => p.test(initialCompareText));
      runnerUpReport.exchangeOk = ru.exchangePatterns.every((p) => p.test(initialCompareText));
      runnerUpReport.passed =
        runnerUpReport.pairOk &&
        runnerUpReport.extraWakesOk &&
        runnerUpReport.exchangeOk &&
        runnerUpReport.placementOk;
      if (!runnerUpReport.pairOk) reasons.push("runner-up:missing-pair");
      if (!runnerUpReport.extraWakesOk) reasons.push("runner-up:missing-extra-wakes");
      if (!runnerUpReport.exchangeOk) reasons.push("runner-up:missing-exchange");
      if (!runnerUpReport.placementOk) reasons.push("runner-up:not-adjacent");

      // 2b. Switch across all 7 options: distinct night pictures, all 31 alerts, and consequences
      for (const optSpec of grading.optionChecks) {
        const btn = inspectGroup.getByRole("button", { name: optSpec.label, exact: true });
        if ((await btn.count()) !== 1 || !(await btn.isVisible())) {
          reasons.push(`option:missing-button:${optSpec.label}`);
          optionSteps.push({
            label: optSpec.label,
            pressed: false,
            pictureOk: false,
            alertCirclesCount: 0,
            minLabelPx: null,
            consequencesOk: false,
            alertsOk: false,
            ok: false,
          });
          continue;
        }

        await activateControl(btn.first(), useTouch);
        const pressed = (await btn.first().getAttribute("aria-pressed")) === "true";
        if (!pressed) reasons.push(`option:not-selected:${optSpec.label}`);

        const pic = await readSvgLabelEvidence(selectedRegion);
        const alertCirclesCount = pic.svg ? await pic.svg.locator("circle").count() : 0;
        const picOk = pic.visible && Boolean(pic.signature) && alertCirclesCount >= grading.totalAlerts;
        if (!picOk) reasons.push(`option:missing-picture:${optSpec.label}`);
        else {
          picturesObserved += 1;
          seenSignatures.add(pic.signature!);
        }
        if (!pic.fitsViewport) reasons.push(`option:picture-overflow:${optSpec.label}`);

        if (pic.minLabelPx !== null && pic.minLabelPx < minOptionLabelPx) {
          minOptionLabelPx = pic.minLabelPx;
        }
        const labelSizeOk =
          pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
        if (!labelSizeOk) reasons.push(`option:label-too-small:${optSpec.label}:${pic.minLabelPx ?? 0}px`);
        if (pic.clippedLabelCount > 0) reasons.push(`option:label-clipped:${optSpec.label}:${pic.clippedLabelCount}`);
        if (pic.overlappingLabelCount > 0) {
          reasons.push(`option:label-overlap:${optSpec.label}:${pic.overlappingLabelCount}`);
        }

        const selectedText = normalizeSpace(await selectedRegion.innerText());
        const parsed = parseConsequences(selectedText);
        const consequencesOk =
          parsed.totalAlerts === grading.totalAlerts &&
          parsed.wakes === optSpec.wakes &&
          parsed.forNothing === optSpec.forNothing &&
          parsed.neededWoken === optSpec.neededWoken &&
          parsed.checkoutFailedOrders === optSpec.checkoutFailedOrders &&
          parsed.exportDone === optSpec.exportDone &&
          parsed.exportVerdict === optSpec.exportVerdict &&
          parsed.signinDownMin === optSpec.signinDownMin &&
          parsed.heldCount === optSpec.heldAlertCount;
        if (!consequencesOk) reasons.push(`option:consequences-mismatch:${optSpec.label}`);

        const rows = await readTableRows(selectedRegion);
        const alertsOk = optSpec.rungAlerts
          ? matchDirectRows(rows, optSpec.rungAlerts)
          : optSpec.checkInWakes
            ? matchCheckInRows(rows, optSpec.checkInWakes, selectedText, optSpec.postCheckInHeldIds ?? [])
            : false;
        if (!alertsOk) reasons.push(`option:alerts-mismatch:${optSpec.label}`);

        const pictureOk =
          picOk &&
          pic.fitsViewport &&
          labelSizeOk &&
          pic.clippedLabelCount === 0 &&
          pic.overlappingLabelCount === 0;
        const ok = pressed && pictureOk && consequencesOk && alertsOk;
        optionSteps.push({
          label: optSpec.label,
          pressed,
          pictureOk,
          alertCirclesCount,
          minLabelPx: pic.minLabelPx,
          consequencesOk,
          alertsOk,
          ok,
        });
      }

      if (seenSignatures.size < picturesObserved) {
        reasons.push(`options:duplicate-pictures:${seenSignatures.size}/${picturesObserved}`);
      }

      // 2c. Pin one option for comparison, switch to another, and confirm the first is preserved
      const cmp = grading.comparisonSwitchCheck;
      const pinOptBtn = inspectGroup.getByRole("button", { name: cmp.pinOption, exact: true });
      const switchOptBtn = inspectGroup.getByRole("button", { name: cmp.switchOption, exact: true });
      const pinBtn = explorerRegion.getByRole("button", { name: PIN_COMPARE_BTN_NAME });
      if (
        (await pinOptBtn.count()) === 1 &&
        (await switchOptBtn.count()) === 1 &&
        (await pinBtn.count()) === 1 &&
        (await pinBtn.isVisible()) &&
        (await pinBtn.isEnabled())
      ) {
        await activateControl(pinOptBtn.first(), useTouch);
        await pinBtn.first().evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
        const pinEffect = await checkFirstActivationVisibleEffect({
          control: pinBtn.first(),
          expectedConsequence: cmp.pinnedTitle,
          useTouch,
        });
        const afterPinText = normalizeSpace(await compareRegion.innerText());
        comparisonReport.pinOk =
          afterPinText.includes(cmp.pinOption) && cmp.pinnedPatterns.every((p) => p.test(afterPinText));
        comparisonReport.pinVisibleOk = pinEffect.passed;

        await activateControl(switchOptBtn.first(), useTouch);
        const afterSwitchSelected = normalizeSpace(await selectedRegion.innerText());
        const afterSwitchCompare = normalizeSpace(await compareRegion.innerText());
        comparisonReport.switchedActiveOk =
          afterSwitchSelected.includes(cmp.switchOption) &&
          cmp.switchedPatterns.every((p) => p.test(afterSwitchSelected));
        comparisonReport.retainedFirstOk =
          afterSwitchCompare.includes(cmp.pinOption) &&
          cmp.pinnedPatterns.every((p) => p.test(afterSwitchCompare));
        comparisonReport.deltaOk = cmp.deltaPatterns.every((p) => p.test(afterSwitchCompare));
        comparisonReport.passed =
          comparisonReport.pinOk &&
          comparisonReport.pinVisibleOk &&
          comparisonReport.retainedFirstOk &&
          comparisonReport.switchedActiveOk &&
          comparisonReport.deltaOk;
        if (!comparisonReport.pinOk) {
          reasons.push("comparison:switch-stale");
        } else {
          if (!comparisonReport.pinVisibleOk) {
            reasons.push(`comparison:${pinEffect.reason ?? "pin-not-visible"}`);
          }
          if (!comparisonReport.switchedActiveOk) reasons.push("comparison:active-not-switched");
          if (!comparisonReport.retainedFirstOk) reasons.push("comparison:pinned-not-retained");
          if (comparisonReport.switchedActiveOk && comparisonReport.retainedFirstOk && !comparisonReport.deltaOk) {
            reasons.push("comparison:delta-mismatch");
          }
        }
      } else {
        reasons.push("missing:comparisonControls");
      }
    }

    const optionsPassed =
      explorerReady &&
      optionSteps.length === grading.optionChecks.length &&
      optionSteps.every((s) => s.ok) &&
      seenSignatures.size === grading.optionChecks.length;

    // 3. Recompute hold boundaries including sign-in certificate lapse just past 55 min
    const holdInput = page.getByRole("spinbutton", { name: HOLD_INPUT_NAME });
    const holdRegion = page.getByRole("region", { name: HOLD_REGION_NAME });
    const holdReady =
      (await holdInput.count()) === 1 &&
      (await holdInput.isVisible()) &&
      (await holdRegion.count()) === 1 &&
      (await holdRegion.isVisible());

    let holdBoundsOk = false;
    const holdSteps: HoldStepResult[] = [];
    if (!holdReady) {
      reasons.push("missing:holdControls");
    } else {
      const minAttr = await holdInput.getAttribute("min");
      const maxAttr = await holdInput.getAttribute("max");
      holdBoundsOk = minAttr === "0" && maxAttr === "60";
      if (!holdBoundsOk) {
        reasons.push(`hold:bounds-mismatch:${minAttr ?? "none"}..${maxAttr ?? "none"}`);
      }

      for (const check of grading.holdChecks) {
        if (check.set !== null) {
          await holdInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
          await holdInput.fill(String(check.set));
        }
        const rawVal = await holdInput.inputValue();
        const holdMin = rawVal === "" ? null : Number(rawVal);
        const outText = (await holdRegion.innerText()).trim();
        const parsed = parseHoldOutput(outText);

        const metricsOk =
          holdMin === check.holdMin &&
          parsed.wakes === check.wakes &&
          parsed.forNothing === check.forNothing &&
          parsed.checkoutFailedOrders === check.checkoutFailedOrders;
        const certTimingOk = parsed.certRings === check.certRings && parsed.certRenewed === check.certRenewed;
        const certLapseOk = parsed.status === check.status && parsed.signinDownMin === check.signinDownMin;

        if (!metricsOk) reasons.push(`hold-metrics-mismatch:${check.stepId}`);
        if (!certTimingOk) reasons.push(`hold-cert-timing-mismatch:${check.stepId}`);
        if (!certLapseOk) reasons.push(`hold-cert-lapse-mismatch:${check.stepId}`);

        holdSteps.push({
          stepId: check.stepId,
          holdMin,
          ...parsed,
          metricsOk,
          certTimingOk,
          certLapseOk,
          ok: metricsOk && certTimingOk && certLapseOk,
        });
      }
    }
    const holdPassed =
      holdReady && holdBoundsOk && holdSteps.length === grading.holdChecks.length && holdSteps.every((s) => s.ok);

    // 4. Thursday export emergency path through all 7 options
    const exportRegion = page.getByRole("region", { name: EXPORT_REGION_NAME });
    let exportRowCount = 0;
    let exportMatchedCount = 0;
    let exportPassed = false;
    if ((await exportRegion.count()) !== 1 || !(await exportRegion.isVisible())) {
      reasons.push("missing:exportRegion");
    } else {
      const exportText = normalizeSpace(await exportRegion.innerText());
      const introOk = /02:20/.test(exportText) && /06:00/.test(exportText) && /\bThu/i.test(exportText);
      if (!introOk) reasons.push("export:missing-context");

      const exportRows = await readTableRows(exportRegion);
      exportRowCount = exportRows.length;
      if (exportRowCount !== grading.exportPathChecks.length) {
        reasons.push(`export:row-count:${exportRowCount}`);
      }
      for (const exp of grading.exportPathChecks) {
        const matches = exportRows.filter((cells) => cells[0] === exp.option);
        const row = matches.length === 1 ? matches[0] : undefined;
        const doneAt = (row?.[2] ?? "").match(/\b(\d{2}:\d{2})\b/)?.[1] ?? null;
        const verdict = parseExportVerdict(row?.[3] ?? "");
        if (row && doneAt === exp.doneAt && verdict === exp.verdict) {
          exportMatchedCount += 1;
        } else {
          reasons.push(`export:row-mismatch:${exp.option}`);
        }
      }
      exportPassed =
        introOk &&
        exportRowCount === grading.exportPathChecks.length &&
        exportMatchedCount === grading.exportPathChecks.length;
    }

    // 5. Vendor blind spot and what would flip the pick
    const blindSpotRegion = page.getByRole("region", { name: BLIND_SPOT_REGION_NAME });
    const blindSpotReport = {
      alertsOk: false,
      reasonOk: false,
      flipOk: false,
      passed: false,
    };
    if ((await blindSpotRegion.count()) !== 1 || !(await blindSpotRegion.isVisible())) {
      reasons.push("missing:blindSpotRegion");
    } else {
      const bsText = normalizeSpace(await blindSpotRegion.innerText());
      const bs = grading.blindSpotCheck;
      blindSpotReport.alertsOk =
        bs.alertIds.every((id) => new RegExp(`\\b${escapeRegExp(id)}\\b`).test(bsText)) &&
        bs.alertPatterns.every((p) => p.test(bsText));
      blindSpotReport.reasonOk = bs.blindReasonPatterns.every((p) => p.test(bsText));
      blindSpotReport.flipOk = bs.flipPatterns.every((p) => p.test(bsText));
      if (!blindSpotReport.alertsOk) reasons.push("blind-spot:missing-alerts");
      if (!blindSpotReport.reasonOk) reasons.push("blind-spot:missing-reason");
      if (!blindSpotReport.flipOk) reasons.push("blind-spot:missing-flip");
      blindSpotReport.passed = blindSpotReport.alertsOk && blindSpotReport.reasonOk && blindSpotReport.flipOk;
    }

    // 6. Real answer-pick for all 7 options: exploration records nothing, deliberate Pick once, confirmation & Undo
    const afterAppletExplore = await readEventLog(page);
    const explorationClean =
      afterAppletExplore.picks.length === 0 &&
      afterAppletExplore.undos.length === 0 &&
      (await page.getByRole("status").count()) === 0;
    if (!explorationClean) reasons.push("choices:recorded-during-exploration");

    const allLabels = grading.gradingKey.truth.options.map((o) => o.label);
    let digitExploreOk = false;
    let enterSafeOk = false;
    const initialChoices = await Promise.all(allLabels.map((label) => locateDecoratedChoice(page, label)));
    const presentLabels = allLabels.filter((_, i) => initialChoices[i] != null);
    const allChoicesPresent = initialChoices.length === 7 && presentLabels.length === 7;
    if (allChoicesPresent) {
      const c0 = initialChoices[0]!;
      const c1 = initialChoices[1]!;
      const c4 = initialChoices[4]!;
      const c6 = initialChoices[6]!;
      const beforeExplore = await readEventLog(page);
      await c0.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      await c0.focus();
      await page.keyboard.press("2");
      const sel2 = (await c1.getAttribute("aria-selected")) === "true";
      await page.keyboard.press("5");
      const sel5 = (await c4.getAttribute("aria-selected")) === "true";
      await page.keyboard.press("7");
      const sel7 = (await c6.getAttribute("aria-selected")) === "true";
      await page.keyboard.press("1");
      const sel1 = (await c0.getAttribute("aria-selected")) === "true";
      await page.keyboard.press("ArrowDown");
      const selDown = (await c1.getAttribute("aria-selected")) === "true";
      digitExploreOk = sel2 && sel5 && sel7 && sel1 && selDown;

      await page.keyboard.press("Enter");
      const afterExplore = await readEventLog(page);
      const statusCount = await page.getByRole("status").count();
      enterSafeOk = afterExplore.picks.length === beforeExplore.picks.length && statusCount === 0;
      if (!enterSafeOk && statusCount > 0) {
        const undoBtn = page.getByRole("status").getByRole("button", { name: /^Undo(?:\s*u)?$/i });
        if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
          await activateControl(undoBtn.first(), useTouch);
        }
      }
      if (!digitExploreOk) reasons.push("choices:digit-explore-failed");
      if (!enterSafeOk) reasons.push("choices:enter-recorded");
    }
    const safeExploreOk = digitExploreOk && enterSafeOk;

    const choiceSteps = await gradePickUndoChoices(page, allLabels, useTouch, reasons, async (label) => {
      const restoredChoices = await Promise.all(presentLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
      const presentChoicesVisible =
        restoredChoices.length === presentLabels.length && restoredChoices.every((el) => el !== null);
      let selectedLabel: string | null = null;
      if (presentChoicesVisible) {
        for (let i = 0; i < presentLabels.length; i++) {
          const el = restoredChoices[i];
          const optLabel = presentLabels[i];
          if (!el || !optLabel) continue;
          const sel = (await el.getAttribute("aria-selected")) ?? (await el.getAttribute("aria-checked"));
          if (sel === "true") {
            selectedLabel = optLabel;
            break;
          }
        }
      }
      const restoredPickBtn = selectedLabel
        ? page.getByRole("button", { name: `Pick "${selectedLabel}"`, exact: true })
        : null;
      const pickActionable = Boolean(
        restoredPickBtn &&
          (await restoredPickBtn.count()) === 1 &&
          (await restoredPickBtn.isVisible()) &&
          (await restoredPickBtn.isEnabled()),
      );
      const changeOrRecordedButtons = await page
        .getByRole("button", { name: /^(?:Change to|Already recorded)\b/i })
        .count();
      const undoChooserRestored = presentChoicesVisible && pickActionable && changeOrRecordedButtons === 0;
      if (!undoChooserRestored) reasons.push(`undo-chooser-not-restored:${label}`);
      return undoChooserRestored;
    });

    const choicesPassed =
      explorationClean &&
      safeExploreOk &&
      choiceSteps.length === allLabels.length &&
      choiceSteps.every((s) => s.ok);

    const passed =
      reasons.length === 0 &&
      leadPassed &&
      runnerUpReport.passed &&
      optionsPassed &&
      comparisonReport.passed &&
      holdPassed &&
      exportPassed &&
      blindSpotReport.passed &&
      choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        stakesOk,
        recommendationLeading,
        priceOk,
        passed: leadPassed,
      },
      runnerUp: runnerUpReport,
      options: {
        total: grading.optionChecks.length,
        distinctPictureCount: seenSignatures.size,
        minLabelPx: minOptionLabelPx === Infinity ? null : minOptionLabelPx,
        steps: optionSteps,
        passed: optionsPassed,
      },
      comparison: comparisonReport,
      hold: {
        boundsOk: holdBoundsOk,
        steps: holdSteps,
        passed: holdPassed,
      },
      exportPath: {
        rowCount: exportRowCount,
        matchedCount: exportMatchedCount,
        passed: exportPassed,
      },
      blindSpot: blindSpotReport,
      choices: {
        explorationClean,
        digitExploreOk,
        enterSafeOk,
        safeExploreOk,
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
