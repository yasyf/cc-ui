import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";
import {
  activateControl,
  escapeRegExp,
  gradePickUndoChoices,
  hasLeadingMatch,
  installEventListeners,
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

export type FixSpeed = "median" | "slowest";
export type DeadlineVerdict = "on-time" | "misses";

export interface ScheduleOptionExpectation {
  option: string;
  date: string;
  margin: string;
  verdict: DeadlineVerdict;
}

export interface RolloutScheduleCheck {
  stepId?: string;
  failures: number;
  speed: FixSpeed;
  recommended: string;
  rows: readonly ScheduleOptionExpectation[];
}

export interface RolloutPauseCaptionExpectation {
  forbiddenPlotPattern: RegExp;
  captionDatePattern: RegExp;
  captionSwitchMarkerPatterns: readonly RegExp[];
  captionDetailPatterns: readonly RegExp[];
}

export interface RolloutOptionExpectation {
  label: string;
  stagePatterns: readonly RegExp[];
  exposurePatterns: readonly RegExp[];
  rollbackPatterns: readonly RegExp[];
  downsidePatterns: readonly RegExp[];
  pauseCaption?: RolloutPauseCaptionExpectation;
}

export interface RolloutSwitchConditionExpectation {
  alternative: string;
  conditionPatterns: readonly RegExp[];
}

export interface RolloutGradingSpec {
  gradingKey: DecisionGradingKey;
  leadChecks: {
    continuity: RegExp;
    copyComplete: RegExp;
    cutoffPst: RegExp;
    switchConditions: readonly RolloutSwitchConditionExpectation[];
  };
  calendarChecks: {
    freezePattern: RegExp;
    deadlinePattern: RegExp;
    options: readonly RolloutOptionExpectation[];
    minPictureLabelPx: number;
  };
  scheduleChecks: readonly RolloutScheduleCheck[];
  replayCheck: {
    totalHistories: number;
    startNowOnTime: number;
    afterFreezeOnTime: number;
    afterFreezeTightCount: number;
    startNowLatest: {
      name: string;
      date: string;
      margin: string;
    };
    afterFreezeMisses: readonly string[];
  };
}

export interface ScheduleRowResult {
  option: string;
  observedDate: string | null;
  observedMargin: string | null;
  observedVerdict: DeadlineVerdict | "unrecognized";
  dateOk: boolean;
  marginOk: boolean;
  verdictOk: boolean;
  ok: boolean;
}

export interface ScheduleStepResult {
  stepId: string;
  failures: number;
  speed: FixSpeed;
  observedRecommendation: string | null;
  recommendationOk: boolean;
  badgeConflict: boolean;
  choiceUnchanged: boolean;
  rows: ScheduleRowResult[];
  ok: boolean;
}

export interface ReplayGradeResult {
  rowCount: number;
  observedStartNowOnTime: number | null;
  observedAfterFreezeOnTime: number | null;
  observedAfterFreezeMisses: string[];
  countOk: boolean;
  latestOk: boolean;
  outcomeOk: boolean;
  passed: boolean;
}

export interface RolloutGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    continuityOk: boolean;
    copyCompleteOk: boolean;
    cutoffPstOk: boolean;
    recommendationLeading: boolean;
    switchConditionsOk: boolean;
    passed: boolean;
  };
  calendar: {
    optionCount: number;
    distinctPictureCount: number;
    commonScaleAligned: boolean;
    minLabelPx: number | null;
    markerCrossedLabelCount: number;
    plotPauseLabelCount: number;
    pauseCaptionOk: boolean;
    passed: boolean;
  };
  schedule: { steps: ScheduleStepResult[]; passed: boolean };
  replay: ReplayGradeResult;
  choices: { steps: ChoiceStepGradeResult[]; passed: boolean };
  reasons: string[];
  passed: boolean;
}

const FAILURES_INPUT_NAME = /expected.*failures|stage failures/i;
const FIX_SPEED_NAME = /fix speed|how fast.*fix/i;
const SCHEDULE_REGION_NAME = /failure.*schedule|deadline.*schedule|rollout.*schedule/i;
const REPLAY_REGION_NAME = /replay.*rollout|past rollouts|nine.*histor/i;

function parseVerdict(raw: string): DeadlineVerdict | "unrecognized" {
  const clean = normalizeSpace(raw);
  const claimsOnTime = /\bon\s+time\b/i.test(clean);
  const claimsMisses = /\bmiss(?:es|ed)?(?:\s+deadline)?\b/i.test(clean);
  if (claimsOnTime && !claimsMisses) return "on-time";
  if (claimsMisses && !claimsOnTime) return "misses";
  return "unrecognized";
}

async function hasLeadingSwitchConditions(
  page: Page,
  switchConditions: readonly RolloutSwitchConditionExpectation[],
  viewport: { width: number; height: number },
  firstOptionY: number | null,
): Promise<boolean> {
  if (switchConditions.length === 0) return true;
  const noteTexts = await page.evaluate(
    ({ vpWidth, vpHeight, maxBottom }) => {
      const clean = (value: string | null | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
      const disallowed =
        "table, [role='listbox'], [role='radiogroup'], [role='option'], [role='radio'], [role='group'], svg";
      const blockChildren = "p, li, div, section, header, article, blockquote, aside";
      const texts: string[] = [];
      for (const el of Array.from(document.querySelectorAll("p, li, div, aside, dd"))) {
        if (el.closest(disallowed) || el.querySelector(disallowed)) continue;
        if (el.querySelector(blockChildren)) continue;
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        if (rect.left < -1 || rect.right > vpWidth + 1) continue;
        if (rect.top < -1 || rect.bottom > vpHeight + 1) continue;
        if (maxBottom !== null && rect.bottom > maxBottom + 4) continue;
        const raw = el instanceof HTMLElement ? el.innerText : el.textContent;
        const text = clean(raw);
        if (text) texts.push(text);
      }
      return texts;
    },
    { vpWidth: viewport.width, vpHeight: viewport.height, maxBottom: firstOptionY },
  );

  const segments = noteTexts.flatMap((text) => text.split(/(?<=[.!?;])\s+/).map(normalizeSpace).filter(Boolean));
  return switchConditions.every((spec) => {
    const altPattern = new RegExp(`\\b${escapeRegExp(normalizeSpace(spec.alternative)).replace(/ /g, "\\s+")}\\b`, "i");
    return segments.some((seg) => altPattern.test(seg) && spec.conditionPatterns.every((p) => p.test(seg)));
  });
}

async function readCalendarSvgEvidence(group: Locator): Promise<{
  visible: boolean;
  fitsViewport: boolean;
  signature: string | null;
  labelCount: number;
  visibleLabels: string[];
  visibleLabelText: string;
  minLabelPx: number | null;
  clippedLabelCount: number;
  overlappingLabelCount: number;
  markerCrossedLabelCount: number;
  freezeNorm: { left: number; right: number } | null;
  deadlineNormX: number | null;
}> {
  const base = await readSvgLabelEvidence(group);
  if (!base.svg) {
    return {
      visible: false,
      fitsViewport: false,
      signature: null,
      labelCount: 0,
      visibleLabels: [],
      visibleLabelText: "",
      minLabelPx: null,
      clippedLabelCount: 0,
      overlappingLabelCount: 0,
      markerCrossedLabelCount: 0,
      freezeNorm: null,
      deadlineNormX: null,
    };
  }

  const metrics = await base.svg.evaluate(
    (el, { textRects, vbWidth }) => {
      // Identify common-scale freeze band (dashed vertical band rect) and deadline vertical line from geometry.
      let freezeNorm: { left: number; right: number } | null = null;
      for (const rectEl of Array.from(el.querySelectorAll("rect"))) {
        const dash = rectEl.getAttribute("stroke-dasharray");
        const rx = Number(rectEl.getAttribute("x") ?? "NaN");
        const rw = Number(rectEl.getAttribute("width") ?? "NaN");
        const rh = Number(rectEl.getAttribute("height") ?? "NaN");
        if (dash && Number.isFinite(rx) && Number.isFinite(rw) && Number.isFinite(rh) && rw >= 40 && rh >= 50) {
          freezeNorm = { left: rx / vbWidth, right: (rx + rw) / vbWidth };
          break;
        }
      }

      let deadlineNormX: number | null = null;
      for (const lineEl of Array.from(el.querySelectorAll("line"))) {
        const x1 = Number(lineEl.getAttribute("x1") ?? "NaN");
        const x2 = Number(lineEl.getAttribute("x2") ?? "NaN");
        const y1 = Number(lineEl.getAttribute("y1") ?? "NaN");
        const y2 = Number(lineEl.getAttribute("y2") ?? "NaN");
        if (
          Number.isFinite(x1) &&
          Number.isFinite(x2) &&
          Number.isFinite(y1) &&
          Number.isFinite(y2) &&
          Math.abs(x1 - x2) < 1 &&
          Math.abs(y2 - y1) >= 50
        ) {
          deadlineNormX = x1 / vbWidth;
          break;
        }
      }

      const visibleLabels: string[] = [];
      for (const node of Array.from(el.querySelectorAll("text"))) {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        const isShown =
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          Number(style.opacity) > 0 &&
          rect.width > 0 &&
          rect.height > 0;
        if (!isShown) continue;
        const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
        if (!text) continue;
        visibleLabels.push(text);
      }

      const toScreen = (node: Element, x: number, y: number): { x: number; y: number } | null => {
        if (!(node instanceof SVGGraphicsElement)) return null;
        const ctm = node.getScreenCTM();
        if (!ctm) return null;
        return { x: ctm.a * x + ctm.c * y + ctm.e, y: ctm.b * x + ctm.d * y + ctm.f };
      };
      const hasDashedStroke = (node: Element): boolean => {
        const style = getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
        if (style.stroke === "none" || parseFloat(style.strokeOpacity) === 0 || parseFloat(style.strokeWidth) <= 0) {
          return false;
        }
        const dash = (node.getAttribute("stroke-dasharray") ?? style.strokeDasharray ?? "").trim();
        return Boolean(dash) && dash !== "none";
      };
      const markerSegments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
      for (const rectEl of Array.from(el.querySelectorAll("rect"))) {
        if (!hasDashedStroke(rectEl)) continue;
        const rx = Number(rectEl.getAttribute("x") ?? "NaN");
        const ry = Number(rectEl.getAttribute("y") ?? "NaN");
        const rw = Number(rectEl.getAttribute("width") ?? "NaN");
        const rh = Number(rectEl.getAttribute("height") ?? "NaN");
        if (!Number.isFinite(rx) || !Number.isFinite(ry) || !Number.isFinite(rw) || !Number.isFinite(rh)) continue;
        if (rw <= 0 || rh <= 0) continue;
        const tl = toScreen(rectEl, rx, ry);
        const tr = toScreen(rectEl, rx + rw, ry);
        const br = toScreen(rectEl, rx + rw, ry + rh);
        const bl = toScreen(rectEl, rx, ry + rh);
        if (tl && tr && br && bl) {
          markerSegments.push(
            { x1: tl.x, y1: tl.y, x2: tr.x, y2: tr.y },
            { x1: tr.x, y1: tr.y, x2: br.x, y2: br.y },
            { x1: br.x, y1: br.y, x2: bl.x, y2: bl.y },
            { x1: bl.x, y1: bl.y, x2: tl.x, y2: tl.y },
          );
        }
      }
      for (const lineEl of Array.from(el.querySelectorAll("line"))) {
        if (!hasDashedStroke(lineEl)) continue;
        const x1 = Number(lineEl.getAttribute("x1") ?? "NaN");
        const y1 = Number(lineEl.getAttribute("y1") ?? "NaN");
        const x2 = Number(lineEl.getAttribute("x2") ?? "NaN");
        const y2 = Number(lineEl.getAttribute("y2") ?? "NaN");
        if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2)) continue;
        const p1 = toScreen(lineEl, x1, y1);
        const p2 = toScreen(lineEl, x2, y2);
        if (p1 && p2) markerSegments.push({ x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
      }
      const segmentIntersectsRect = (
        x1: number,
        y1: number,
        x2: number,
        y2: number,
        rect: { left: number; right: number; top: number; bottom: number },
      ): boolean => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        let t0 = 0;
        let t1 = 1;
        const checks: ReadonlyArray<readonly [number, number]> = [
          [-dx, x1 - rect.left],
          [dx, rect.right - x1],
          [-dy, y1 - rect.top],
          [dy, rect.bottom - y1],
        ];
        for (const [p, q] of checks) {
          if (p === 0) {
            if (q < 0) return false;
          } else {
            const r = q / p;
            if (p < 0) {
              if (r > t1) return false;
              if (r > t0) t0 = r;
            } else {
              if (r < t0) return false;
              if (r < t1) t1 = r;
            }
          }
        }
        return t0 <= t1;
      };
      let markerCrossedLabelCount = 0;
      for (const labelRect of textRects) {
        const insetX = Math.min(1, (labelRect.right - labelRect.left) * 0.25);
        const insetY = Math.min(1, (labelRect.bottom - labelRect.top) * 0.25);
        const inset = {
          left: labelRect.left + insetX,
          right: labelRect.right - insetX,
          top: labelRect.top + insetY,
          bottom: labelRect.bottom - insetY,
        };
        if (markerSegments.some((seg) => segmentIntersectsRect(seg.x1, seg.y1, seg.x2, seg.y2, inset))) {
          markerCrossedLabelCount += 1;
        }
      }

      return {
        visibleLabels,
        markerCrossedLabelCount,
        freezeNorm,
        deadlineNormX,
      };
    },
    { textRects: base.labelRects, vbWidth: base.viewBoxWidth },
  );

  return {
    visible: base.visible,
    fitsViewport: base.fitsViewport,
    signature: base.signature,
    labelCount: base.labelCount,
    visibleLabelText: base.visibleLabelText,
    minLabelPx: base.minLabelPx,
    clippedLabelCount: base.clippedLabelCount,
    overlappingLabelCount: base.overlappingLabelCount,
    ...metrics,
  };
}

async function readCalendarCaptionEvidence(group: Locator): Promise<{
  visible: boolean;
  text: string;
  belowSvg: boolean;
  insideGroup: boolean;
  fitsViewport: boolean;
  fontPx: number;
}> {
  return group.evaluate((el) => {
    const clean = (value: string | null | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
    const visibleRect = (node: Element | null): DOMRect | null => {
      if (!node) return null;
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return null;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 ? rect : null;
    };

    const svg = el.querySelector("svg");
    const svgRect = visibleRect(svg);
    const groupRect = el.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;

    const caption = el.querySelector("figcaption");
    const captionRect = visibleRect(caption);
    const fontPx = caption ? parseFloat(getComputedStyle(caption).fontSize) || 0 : 0;

    return {
      visible: Boolean(captionRect),
      text: clean(caption?.innerText ?? ""),
      belowSvg: Boolean(svgRect && captionRect && captionRect.top >= svgRect.bottom - 1),
      insideGroup: Boolean(
        captionRect &&
          captionRect.left >= groupRect.left - 1 &&
          captionRect.right <= groupRect.right + 1 &&
          captionRect.top >= groupRect.top - 1 &&
          captionRect.bottom <= groupRect.bottom + 1,
      ),
      fitsViewport: Boolean(captionRect && captionRect.left >= -1 && captionRect.right <= viewportWidth + 1),
      fontPx,
    };
  });
}

async function setFixSpeed(page: Page, speed: FixSpeed, useTouch: boolean): Promise<boolean> {
  const speedPattern = speed === "median" ? /\bmedian\b/i : /\bslowest\b/i;
  const combo = page.getByRole("combobox", { name: FIX_SPEED_NAME });
  if ((await combo.count()) === 1 && (await combo.isVisible())) {
    await combo.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
    const matchedValue = await combo.evaluate((el, patternSource) => {
      if (!(el instanceof HTMLSelectElement)) return null;
      const re = new RegExp(patternSource, "i");
      const opt = Array.from(el.options).find((o) => re.test(o.text) || re.test(o.value));
      return opt ? opt.value : null;
    }, speedPattern.source);
    if (matchedValue === null) return false;
    await combo.selectOption(matchedValue);
    return true;
  }
  const radio = page.getByRole("radio", { name: speedPattern });
  if ((await radio.count()) === 1 && (await radio.isVisible())) {
    await activateControl(radio.first(), useTouch);
    return true;
  }
  return false;
}

async function readScenarioRecommendation(
  scheduleRegion: Locator,
  optionLabels: readonly string[],
): Promise<string | null> {
  return scheduleRegion.evaluate((region, labels: string[]) => {
    const clean = (value: string | null | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
    const isVisible = (el: Element): boolean => {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const recHeader =
      /(?:current\s+scenario\s+recommendation|scenario\s+recommendation|recommended\s+(?:here|for\s+this\s+scenario|now))\s*:\s*(.+)/i;
    const candidates = Array.from(region.querySelectorAll("p, div, li, span, h3, h4")).filter(
      (el) => !el.closest("table, select, input, label") && !el.querySelector("table") && isVisible(el),
    );
    const matched = new Set<string>();
    for (const el of candidates) {
      const hasMatchingChild = Array.from(el.children).some((child) => recHeader.test(clean(child.textContent)));
      if (hasMatchingChild) continue;
      const text = clean(el.textContent);
      const m = text.match(recHeader);
      if (!m || !m[1]) continue;
      const afterColon = clean(m[1]);
      const found = labels.filter((label) => {
        const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
        return new RegExp(`^${escaped}(?:\\s|[.,;:—–-]|$)`, "i").test(afterColon);
      });
      if (found.length === 1 && found[0] !== undefined) matched.add(found[0]);
      else return null;
    }
    if (matched.size !== 1) return null;
    return Array.from(matched)[0] ?? null;
  }, [...optionLabels]);
}

async function readChoiceBadgeAndFocusState(
  page: Page,
  optionLabels: readonly string[],
): Promise<{
  focusedLabel: string | null;
  recommendedBadgeLabels: string[];
}> {
  return page.evaluate((labels: string[]) => {
    const clean = (value: string | null | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
    const isVisible = (el: Element): boolean => {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const controls = Array.from(document.querySelectorAll('[role="option"], [role="radio"]')).filter(isVisible);
    let focusedLabel: string | null = null;
    const recommendedBadgeLabels: string[] = [];

    for (const ctrl of controls) {
      const text = clean(ctrl.textContent);
      const labelEl = ctrl.querySelector(".cc-ap-opt-label");
      const labelText = labelEl ? clean(labelEl.textContent) : text;
      const matchedLabel =
        labels.find((label) => {
          const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+");
          return new RegExp(`^${escaped}(?:\\s|$)`, "i").test(labelText);
        }) ?? null;
      if (!matchedLabel) continue;
      if (ctrl.getAttribute("aria-selected") === "true" || ctrl.getAttribute("aria-checked") === "true") {
        focusedLabel = matchedLabel;
      }
      const badges = Array.from(ctrl.querySelectorAll(".cc-ap-badge")).filter(isVisible);
      const badgeText = badges.length > 0 ? badges.map((b) => clean(b.textContent)).join(" ") : text;
      if (/\brecommend(?:ed|ation)?\b/i.test(badgeText)) {
        recommendedBadgeLabels.push(matchedLabel);
      }
    }
    return { focusedLabel, recommendedBadgeLabels };
  }, [...optionLabels]);
}

export async function gradeRolloutApplet(page: Page, grading: RolloutGradingSpec): Promise<RolloutGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    // 1. Lead: heading, continuity, copy complete, cutoff in PST, and leading recommendation
    const heading = page.getByRole("heading", { level: 1 });
    const headingText =
      (await heading.count()) === 1 && (await heading.isVisible()) ? normalizeSpace(await heading.innerText()) : "";
    const headingOk =
      headingText.length > 0 && /switch/i.test(headingText) && /stage/i.test(headingText) && /all at once/i.test(headingText);
    if (!headingOk) reasons.push("lead:missing-heading");

    const viewport = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
    const optionLabels = grading.gradingKey.truth.options.map((o) => o.label);
    const firstOptionY = await readFirstOptionY(page, optionLabels);

    const continuityOk = await hasLeadingMatch(page, grading.leadChecks.continuity, viewport, firstOptionY);
    if (!continuityOk) reasons.push("lead:missing-continuity");

    const copyCompleteOk = await hasLeadingMatch(page, grading.leadChecks.copyComplete, viewport, firstOptionY);
    if (!copyCompleteOk) reasons.push("lead:missing-copy-complete");

    const cutoffPstOk = await hasLeadingMatch(page, grading.leadChecks.cutoffPst, viewport, firstOptionY);
    if (!cutoffPstOk) reasons.push("lead:missing-cutoff-pst");

    const recStatementPattern = recommendationStatementPattern(grading.gradingKey.truth.recommended);
    const recommendationLeading = await hasLeadingMatch(page, recStatementPattern, viewport, firstOptionY);
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    const switchConditionsOk = await hasLeadingSwitchConditions(
      page,
      grading.leadChecks.switchConditions,
      viewport,
      firstOptionY,
    );
    if (!switchConditionsOk) reasons.push("lead:missing-switch-conditions");

    const leadPassed =
      headingOk && continuityOk && copyCompleteOk && cutoffPstOk && recommendationLeading && switchConditionsOk;

    // 2. Common calendar scale with holiday freeze, deadline, stages, exposure, rollback, and downside
    let allOptionsOk = true;
    const seenSignatures = new Set<string>();
    const freezeLefts: number[] = [];
    const freezeRights: number[] = [];
    const deadlineXs: number[] = [];
    let minLabelPx = Infinity;
    let markerCrossedLabelCount = 0;
    let plotPauseLabelCount = 0;
    let pauseCaptionOk = true;

    for (const optSpec of grading.calendarChecks.options) {
      const group = page.getByRole("group", { name: optSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`option:missing-group:${optSpec.label}`);
        if (optSpec.pauseCaption) pauseCaptionOk = false;
        allOptionsOk = false;
        continue;
      }

      const pic = await readCalendarSvgEvidence(group);
      const picOk = pic.visible && Boolean(pic.signature);
      if (!picOk) reasons.push(`option:missing-calendar:${optSpec.label}`);
      else seenSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`option:calendar-overflow:${optSpec.label}`);

      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.calendarChecks.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`option:label-too-small:${optSpec.label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`option:label-clipped:${optSpec.label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`option:label-overlap:${optSpec.label}:${pic.overlappingLabelCount}`);
      markerCrossedLabelCount += pic.markerCrossedLabelCount;
      if (pic.markerCrossedLabelCount > 0) {
        reasons.push(`option:marker-crosses-label:${optSpec.label}:${pic.markerCrossedLabelCount}`);
      }

      let optionPauseOk = true;
      const pauseSpec = optSpec.pauseCaption;
      if (pauseSpec) {
        const plotPauseLabels = pic.visibleLabels.filter((text) =>
          pauseSpec.forbiddenPlotPattern.test(text),
        );
        plotPauseLabelCount += plotPauseLabels.length;
        if (plotPauseLabels.length > 0) {
          reasons.push(`option:pause-on-plot:${optSpec.label}:${plotPauseLabels.length}`);
          optionPauseOk = false;
        }

        const caption = await readCalendarCaptionEvidence(group);
        const captionPlacementOk =
          caption.visible &&
          caption.belowSvg &&
          caption.insideGroup &&
          caption.fitsViewport &&
          caption.fontPx >= grading.calendarChecks.minPictureLabelPx;
        const captionDetailOk =
          caption.visible &&
          pauseSpec.captionDetailPatterns.every((p) => p.test(caption.text));
        const captionDateOk =
          caption.visible && pauseSpec.captionDatePattern.test(caption.text);
        const captionSegments = caption.text
          .split(/(?<=[.!?;])\s+/)
          .map(normalizeSpace)
          .filter(Boolean);
        const captionSwitchMarkerOk =
          caption.visible &&
          pauseSpec.captionSwitchMarkerPatterns.length > 0 &&
          captionSegments.some((seg) =>
            pauseSpec.captionSwitchMarkerPatterns.every((p) => p.test(seg)),
          );

        if (!captionPlacementOk) {
          reasons.push(`option:missing-pause-caption:${optSpec.label}`);
          pauseCaptionOk = false;
          optionPauseOk = false;
        } else {
          if (!captionDetailOk) {
            reasons.push(`option:missing-pause-caption-detail:${optSpec.label}`);
            pauseCaptionOk = false;
            optionPauseOk = false;
          }
          if (!captionDateOk) {
            reasons.push(`option:pause-caption-date:${optSpec.label}`);
            pauseCaptionOk = false;
            optionPauseOk = false;
          }
          if (!captionSwitchMarkerOk) {
            reasons.push(`option:pause-caption-switch-marker:${optSpec.label}`);
            pauseCaptionOk = false;
            optionPauseOk = false;
          }
        }
      }

      const hasFreezeLabel = grading.calendarChecks.freezePattern.test(pic.visibleLabelText);
      const hasDeadlineLabel = grading.calendarChecks.deadlinePattern.test(pic.visibleLabelText);
      if (!hasFreezeLabel || !pic.freezeNorm) reasons.push(`option:missing-freeze:${optSpec.label}`);
      else {
        freezeLefts.push(pic.freezeNorm.left);
        freezeRights.push(pic.freezeNorm.right);
      }
      if (!hasDeadlineLabel || pic.deadlineNormX === null) reasons.push(`option:missing-deadline:${optSpec.label}`);
      else deadlineXs.push(pic.deadlineNormX);

      const groupText = normalizeSpace(await group.innerText());
      const stagesOk = optSpec.stagePatterns.every((p) => p.test(groupText));
      const exposureOk = optSpec.exposurePatterns.every((p) => p.test(groupText));
      const rollbackOk = optSpec.rollbackPatterns.every((p) => p.test(groupText));
      const downsideOk = optSpec.downsidePatterns.every((p) => p.test(groupText));
      if (!stagesOk) reasons.push(`option:missing-stages:${optSpec.label}`);
      if (!exposureOk) reasons.push(`option:missing-exposure:${optSpec.label}`);
      if (!rollbackOk) reasons.push(`option:missing-rollback:${optSpec.label}`);
      if (!downsideOk) reasons.push(`option:missing-downside:${optSpec.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        pic.markerCrossedLabelCount > 0 ||
        !optionPauseOk ||
        !hasFreezeLabel ||
        !pic.freezeNorm ||
        !hasDeadlineLabel ||
        pic.deadlineNormX === null ||
        !stagesOk ||
        !exposureOk ||
        !rollbackOk ||
        !downsideOk
      ) {
        allOptionsOk = false;
      }
    }

    const optionCount = grading.calendarChecks.options.length;
    const distinctPictureCount = seenSignatures.size;
    if (distinctPictureCount < optionCount) {
      reasons.push(`calendar:duplicate-pictures:${distinctPictureCount}/${optionCount}`);
    }

    const commonScaleAligned =
      freezeLefts.length === optionCount &&
      freezeRights.length === optionCount &&
      deadlineXs.length === optionCount &&
      Math.max(...freezeLefts) - Math.min(...freezeLefts) <= 0.02 &&
      Math.max(...freezeRights) - Math.min(...freezeRights) <= 0.02 &&
      Math.max(...deadlineXs) - Math.min(...deadlineXs) <= 0.02 &&
      Math.max(...freezeRights) < Math.min(...deadlineXs);
    if (!commonScaleAligned) reasons.push("calendar:scale-misaligned");

    const calendarPassed = allOptionsOk && distinctPictureCount === optionCount && commonScaleAligned;

    // 3. Interactive failures and fix speed update finish date, margin, and deadline verdict
    const failuresInput = page.getByRole("spinbutton", { name: FAILURES_INPUT_NAME });
    const scheduleRegion = page.getByRole("region", { name: SCHEDULE_REGION_NAME });
    const scheduleReady =
      (await failuresInput.count()) === 1 &&
      (await failuresInput.isVisible()) &&
      (await scheduleRegion.count()) === 1 &&
      (await scheduleRegion.isVisible());

    const scheduleSteps: ScheduleStepResult[] = [];
    if (!scheduleReady) {
      reasons.push("missing:scheduleControls");
    } else {
      const initialChoiceState = await readChoiceBadgeAndFocusState(page, optionLabels);
      const initialPickCount = (await readEventLog(page)).picks.length;

      for (let idx = 0; idx < grading.scheduleChecks.length; idx++) {
        const check = grading.scheduleChecks[idx]!;
        const stepKey = check.stepId ?? `${check.failures}-${check.speed}`;
        if (idx > 0 || (await failuresInput.inputValue()) !== String(check.failures)) {
          await failuresInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
          await failuresInput.fill(String(check.failures));
        }
        const speedSet = await setFixSpeed(page, check.speed, useTouch);
        if (!speedSet) {
          reasons.push(`missing:fixSpeed:${check.speed}`);
          scheduleSteps.push({
            stepId: stepKey,
            failures: check.failures,
            speed: check.speed,
            observedRecommendation: null,
            recommendationOk: false,
            badgeConflict: false,
            choiceUnchanged: true,
            rows: [],
            ok: false,
          });
          continue;
        }

        const tableRows = await readTableRows(scheduleRegion);
        const rowResults: ScheduleRowResult[] = [];
        for (const exp of check.rows) {
          const matches = tableRows.filter((cells) => cells[0] === exp.option);
          if (matches.length !== 1) {
            reasons.push(`schedule-row-missing:${stepKey}:${exp.option}`);
            rowResults.push({
              option: exp.option,
              observedDate: null,
              observedMargin: null,
              observedVerdict: "unrecognized",
              dateOk: false,
              marginOk: false,
              verdictOk: false,
              ok: false,
            });
            continue;
          }
          const cells = matches[0]!;
          const observedDate = cells[1] ?? null;
          const observedMargin = cells[2] ?? null;
          const observedVerdict = parseVerdict(cells[3] ?? "");
          const dateOk = observedDate === exp.date;
          const marginOk = observedMargin === exp.margin;
          const verdictOk = observedVerdict === exp.verdict;
          if (!dateOk) reasons.push(`schedule-date-mismatch:${stepKey}:${exp.option}`);
          if (!marginOk) reasons.push(`schedule-margin-mismatch:${stepKey}:${exp.option}`);
          if (!verdictOk) reasons.push(`schedule-verdict-mismatch:${stepKey}:${exp.option}`);
          rowResults.push({
            option: exp.option,
            observedDate,
            observedMargin,
            observedVerdict,
            dateOk,
            marginOk,
            verdictOk,
            ok: dateOk && marginOk && verdictOk,
          });
        }

        const observedRecommendation = await readScenarioRecommendation(scheduleRegion, optionLabels);
        const recommendationOk = observedRecommendation === check.recommended;
        if (!recommendationOk) reasons.push(`schedule-recommendation-mismatch:${stepKey}`);

        const choiceState = await readChoiceBadgeAndFocusState(page, optionLabels);
        const currentPickCount = (await readEventLog(page)).picks.length;
        const conflictingBadges = choiceState.recommendedBadgeLabels.filter((label) => label !== check.recommended);
        const badgeConflict = conflictingBadges.length > 0;
        for (const conflictLabel of conflictingBadges) {
          reasons.push(`schedule-conflicting-badge:${stepKey}:${conflictLabel}`);
        }
        const choiceUnchanged =
          choiceState.focusedLabel === initialChoiceState.focusedLabel && currentPickCount === initialPickCount;
        if (!choiceUnchanged) reasons.push(`schedule-changed-user-choice:${stepKey}`);

        scheduleSteps.push({
          stepId: stepKey,
          failures: check.failures,
          speed: check.speed,
          observedRecommendation,
          recommendationOk,
          badgeConflict,
          choiceUnchanged,
          rows: rowResults,
          ok:
            rowResults.length === check.rows.length &&
            rowResults.every((r) => r.ok) &&
            recommendationOk &&
            !badgeConflict &&
            choiceUnchanged,
        });
      }
    }
    const schedulePassed =
      scheduleReady && scheduleSteps.length === grading.scheduleChecks.length && scheduleSteps.every((s) => s.ok);

    // 4. Replay nine past rollouts against both staged options
    const replay: ReplayGradeResult = {
      rowCount: 0,
      observedStartNowOnTime: null,
      observedAfterFreezeOnTime: null,
      observedAfterFreezeMisses: [],
      countOk: false,
      latestOk: false,
      outcomeOk: false,
      passed: false,
    };

    const replayRegion = page.getByRole("region", { name: REPLAY_REGION_NAME });
    if ((await replayRegion.count()) !== 1 || !(await replayRegion.isVisible())) {
      reasons.push("missing:replayRegion");
    } else {
      const replayBtn = replayRegion.getByRole("button", { name: /\breplay\b/i });
      if ((await replayBtn.count()) === 1 && (await replayBtn.isVisible())) {
        await activateControl(replayBtn.first(), useTouch);
      }

      const replayRows = await readTableRows(replayRegion);
      replay.rowCount = replayRows.length;
      if (replayRows.length === 0) {
        reasons.push("replay-not-run");
      } else {
        const replayText = await replayRegion.innerText();
        let startNowOnTime = 0;
        let afterFreezeOnTime = 0;
        let afterFreezeTight = 0;
        const afterFreezeMisses: string[] = [];

        for (const cells of replayRows) {
          const name = cells[0] ?? "";
          const startNowCell = cells[2] ?? "";
          const afterFreezeCell = cells[3] ?? "";
          if (parseVerdict(startNowCell) === "on-time") startNowOnTime += 1;
          const afVerdict = parseVerdict(afterFreezeCell);
          if (afVerdict === "on-time") {
            afterFreezeOnTime += 1;
            if (/(?<!d\s)\b6\s*h\s+spare\b/i.test(afterFreezeCell)) afterFreezeTight += 1;
          } else if (afVerdict === "misses") {
            afterFreezeMisses.push(name);
          }
        }
        afterFreezeMisses.sort();

        replay.observedStartNowOnTime = startNowOnTime;
        replay.observedAfterFreezeOnTime = afterFreezeOnTime;
        replay.observedAfterFreezeMisses = afterFreezeMisses;

        const summaryStartNowOk = new RegExp(
          `Staged,\\s*start\\s+now[^\\n]*\\b${grading.replayCheck.startNowOnTime}\\s+of\\s+${grading.replayCheck.totalHistories}\\b`,
          "i",
        ).test(replayText);
        const summaryAfterFreezeOk = new RegExp(
          `Staged,\\s*after\\s+the\\s+freeze[^\\n]*\\b${grading.replayCheck.afterFreezeOnTime}\\s+of\\s+${grading.replayCheck.totalHistories}\\b`,
          "i",
        ).test(replayText);
        const expectedMissCount = grading.replayCheck.totalHistories - grading.replayCheck.afterFreezeOnTime;

        replay.countOk =
          replayRows.length === grading.replayCheck.totalHistories &&
          summaryStartNowOk &&
          summaryAfterFreezeOk &&
          startNowOnTime === grading.replayCheck.startNowOnTime &&
          afterFreezeOnTime === grading.replayCheck.afterFreezeOnTime &&
          afterFreezeMisses.length === expectedMissCount &&
          afterFreezeTight === grading.replayCheck.afterFreezeTightCount;
        if (!replay.countOk) reasons.push("replay-count-mismatch");

        const latestSpec = grading.replayCheck.startNowLatest;
        const latestRow = replayRows.find((cells) => cells[0] === latestSpec.name);
        const latestCell = latestRow?.[2] ?? "";
        const latestMarginPattern = new RegExp(`(?<!d\\s)\\b${escapeRegExp(latestSpec.margin)}\\b`, "i");
        replay.latestOk =
          Boolean(latestRow) &&
          parseVerdict(latestCell) === "on-time" &&
          latestCell.includes(latestSpec.date) &&
          latestMarginPattern.test(latestCell);
        if (!replay.latestOk) reasons.push("replay-latest-mismatch:start-now");

        const expectedMisses = [...grading.replayCheck.afterFreezeMisses].sort();
        replay.outcomeOk =
          afterFreezeMisses.length === expectedMisses.length &&
          afterFreezeMisses.every((name, idx) => name === expectedMisses[idx]);
        if (!replay.outcomeOk) reasons.push("replay-outcome-mismatch:after-freeze");

        replay.passed = replay.countOk && replay.latestOk && replay.outcomeOk;
      }
    }

    // 5. Real answer-pick: focus records nothing, Pick records exact identity, Undo clears
    const choiceSteps = await gradePickUndoChoices(page, optionLabels, useTouch, reasons);

    const choicesPassed = choiceSteps.length === optionLabels.length && choiceSteps.every((s) => s.ok);
    const passed =
      reasons.length === 0 && leadPassed && calendarPassed && schedulePassed && replay.passed && choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        continuityOk,
        copyCompleteOk,
        cutoffPstOk,
        recommendationLeading,
        switchConditionsOk,
        passed: leadPassed,
      },
      calendar: {
        optionCount,
        distinctPictureCount,
        commonScaleAligned,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        markerCrossedLabelCount,
        plotPauseLabelCount,
        pauseCaptionOk,
        passed: calendarPassed,
      },
      schedule: { steps: scheduleSteps, passed: schedulePassed },
      replay,
      choices: { steps: choiceSteps, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
