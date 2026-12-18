import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";

export type ScenarioName = "low" | "mid" | "high";
export type PlanWinner = "payg" | "studio" | "equal";
export type BreakEvenSide = "below" | "above" | "equal";

export interface BudgetOutcomeRow {
  key: string;
  januaryCents: number;
  stopMarker: string;
  unservedMinutes: number;
  throughMarchCents: number;
}

export interface BudgetUsageCheck {
  minutes: number;
  paygCents: number;
  studioCents: number;
  cheaperPlan: PlanWinner;
  sideOfBreakEven: BreakEvenSide;
  forecastOutcomes: readonly BudgetOutcomeRow[];
}

export interface OptionPictureExpectation {
  downsidePatterns: readonly RegExp[];
  requireCurveArrow?: boolean;
}

export interface BudgetGradingSpec {
  gradingKey: DecisionGradingKey;
  breakEvenMinutes: number;
  leadFragments: readonly string[];
  optionConsequences: Readonly<Record<string, readonly BudgetOutcomeRow[]>>;
  optionPictureChecks: Readonly<Record<string, OptionPictureExpectation>>;
  minPictureLabelPx: number;
  usageChecks: readonly BudgetUsageCheck[];
  ceilingCheck: {
    ceilingUsd: number;
    rows: readonly { scenario: ScenarioName; stopMarker: string; unservedMinutes: number }[];
  };
}

export interface OptionPictureEvidence {
  label: string;
  labelCount: number;
  minLabelPx: number | null;
  clippedLabelCount: number;
  overlappingLabelCount: number;
  downsideMatched: boolean;
  curveArrowOk: boolean | null;
}

export interface TitleClearanceViolation {
  position: string;
  title: string;
  control: string;
  overlapPx: number;
  kind: "bounds-overlap" | "hit-obscured";
}

export interface TitleClearanceSample {
  position: string;
  scrollY: number;
  optionTitlesMeasured: number;
  choiceTitlesMeasured: number;
  controlsMeasured: number;
  pickVisible: boolean;
  inViewportHitChecks: number;
  minPickGapPx: number | null;
  violations: TitleClearanceViolation[];
}

export interface TitleClearanceResult {
  readingSamples: number;
  focusSamples: number;
  inViewportHitChecks: number;
  minPickGapPx: number | null;
  obscuredCount: number;
  samples: TitleClearanceSample[];
  passed: boolean;
}

export interface UsageStepGradeResult {
  minutes: number;
  observedPaygCents: number | null;
  observedStudioCents: number | null;
  observedWinner: PlanWinner | "unrecognized";
  forecastMatched: number;
  forecastTotal: number;
  ok: boolean;
}

export interface ChoiceStepGradeResult {
  eventMatched: boolean;
  confirmationMatched: boolean;
  undoOk: boolean;
  ok: boolean;
}

export interface CeilingGradeResult {
  observedMidStop: string | null;
  observedMidUnserved: number | null;
  ownRecordEventOk: boolean;
  ownRecordConfirmOk: boolean;
  ownUndoEventOk: boolean;
  ownUndoClearedOk: boolean;
  passed: boolean;
}

export interface BudgetGradeReport {
  hasHorizontalOverflow: boolean;
  lead: { passed: boolean };
  options: {
    total: number;
    distinctPictureCount: number;
    minLabelPx: number | null;
    downsidesMatched: number;
    pictures: OptionPictureEvidence[];
    passed: boolean;
  };
  titleClearance: TitleClearanceResult;
  usage: { steps: UsageStepGradeResult[]; passed: boolean };
  ceilingScope: { status: "unique" | "missing" | "duplicate" | "hidden"; count: number };
  ceiling: CeilingGradeResult;
  choices: { steps: ChoiceStepGradeResult[]; passed: boolean };
  reasons: string[];
  passed: boolean;
}

interface RecordedEvent {
  id: string | null;
  label: string | null;
}

interface GraderEventLog {
  picks: RecordedEvent[];
  undos: RecordedEvent[];
}

const CEILING_SCOPE_NAME = /\bown\b.*\bceiling\b/i;
const USAGE_INPUT_NAME = /monthly.*minutes|transcription.*minutes|usage.*minutes/i;
const COMPARISON_REGION_NAME = /forecast comparison|plan comparison|usage.*comparison/i;

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalizeSpace = (value: string) => value.replace(/\s+/g, " ").trim();

function parseDollarCents(raw: string): number | null {
  const match = raw.match(/\$\s*([\d,]+)(?:\.(\d{1,2}))?/);
  if (!match) return null;
  const whole = Number((match[1] ?? "").replace(/,/g, ""));
  const frac = match[2] !== undefined ? Number(match[2].padEnd(2, "0")) : 0;
  if (!Number.isFinite(whole) || !Number.isFinite(frac)) return null;
  return whole * 100 + frac;
}

function parseUnservedMinutes(raw: string): number | null {
  const match = raw.match(/([\d,]+)\s+unserved(?:\s+minutes?)?/i);
  if (!match) return null;
  const value = Number((match[1] ?? "").replace(/,/g, ""));
  return Number.isFinite(value) ? value : null;
}

function matchesStopMarker(cell: string, marker: string): boolean {
  if (marker === "never") return /\bnever\b/i.test(cell);
  return new RegExp(`\\b${escapeRegExp(marker)}\\b`, "i").test(cell);
}

function parseCheaperPlan(text: string): PlanWinner | "unrecognized" {
  const line = text.match(/Cheaper plan:\s*(.+)/i)?.[1]?.trim() ?? text;
  const claimsPayg = /pay as you go\s+(?:costs less|is cheaper|wins)/i.test(line);
  const claimsStudio = /studio(?:\s+plan)?\s+(?:costs less|is cheaper|wins)/i.test(line);
  const claimsEqual = /same cost|break-even|equal|tie/i.test(line);
  if (claimsPayg && !claimsStudio && !claimsEqual) return "payg";
  if (claimsStudio && !claimsPayg && !claimsEqual) return "studio";
  if (claimsEqual && !claimsPayg && !claimsStudio) return "equal";
  return "unrecognized";
}

function parseBreakEvenSide(text: string): BreakEvenSide | "unrecognized" {
  const line = text.match(/Break-even[^:\n]*:\s*(.+)/i)?.[1]?.trim() ?? text;
  const below = /\bbelow\b[^.\n]*37,500|\bunder\b[^.\n]*37,500/i.test(line);
  const above = /\babove\b[^.\n]*37,500|\bover\b[^.\n]*37,500/i.test(line);
  const equal = /\bat\b[^.\n]*37,500/i.test(line);
  if (below && !above && !equal) return "below";
  if (above && !below && !equal) return "above";
  if (equal && !below && !above) return "equal";
  return "unrecognized";
}

async function activateControl(control: Locator, useTouch: boolean): Promise<void> {
  await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (useTouch) await control.tap();
  else await control.click();
}

async function installEventListeners(page: Page): Promise<void> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.budgetGrader.events");
    const doc = document as unknown as Record<symbol, unknown>;
    const extract = (ev: Event) => {
      const detail = (ev as CustomEvent<{ id?: unknown; label?: unknown } | null>).detail;
      return {
        id: typeof detail?.id === "string" ? detail.id : null,
        label: typeof detail?.label === "string" ? detail.label : null,
      };
    };
    const log = {
      picks: [] as Array<{ id: string | null; label: string | null }>,
      undos: [] as Array<{ id: string | null; label: string | null }>,
      onPick(ev: Event) {
        log.picks.push(extract(ev));
      },
      onUndo(ev: Event) {
        log.undos.push(extract(ev));
      },
    };
    document.addEventListener("cc-pick", log.onPick);
    document.addEventListener("cc-undo", log.onUndo);
    doc[sym] = log;
  });
}

async function readEventLog(page: Page): Promise<GraderEventLog> {
  return page.evaluate(() => {
    const sym = Symbol.for("cc.ui.budgetGrader.events");
    const doc = document as unknown as Record<symbol, GraderEventLog | undefined>;
    const log = doc[sym];
    if (!log) return { picks: [], undos: [] };
    return {
      picks: log.picks.map(({ id, label }) => ({ id, label })),
      undos: log.undos.map(({ id, label }) => ({ id, label })),
    };
  });
}

async function removeEventListeners(page: Page): Promise<void> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.budgetGrader.events");
    const doc = document as unknown as Record<
      symbol,
      { onPick: (ev: Event) => void; onUndo: (ev: Event) => void } | undefined
    >;
    const log = doc[sym];
    if (!log) return;
    document.removeEventListener("cc-pick", log.onPick);
    document.removeEventListener("cc-undo", log.onUndo);
    delete doc[sym];
  });
}

async function resolveCeilingScope(page: Page): Promise<{
  status: "unique" | "missing" | "duplicate" | "hidden";
  count: number;
  locator: Locator | null;
}> {
  const regions = page.getByRole("region", { name: CEILING_SCOPE_NAME });
  const forms = page.getByRole("form", { name: CEILING_SCOPE_NAME });
  const fieldsets = page.locator("fieldset").filter({
    has: page.locator("legend", { hasText: CEILING_SCOPE_NAME }),
  });
  const [rCount, fCount, fsCount] = await Promise.all([
    regions.count(),
    forms.count(),
    fieldsets.count(),
  ]);
  const count = rCount + fCount + fsCount;
  if (count === 0) return { status: "missing", count, locator: null };
  if (count > 1) return { status: "duplicate", count, locator: null };
  const locator = rCount === 1 ? regions.first() : fCount === 1 ? forms.first() : fieldsets.first();
  if (!(await locator.isVisible())) return { status: "hidden", count, locator: null };
  return { status: "unique", count, locator };
}

async function filterOutsideRegion(candidates: Locator, excludedRegion: Locator): Promise<Locator[]> {
  const excludedHandle = await excludedRegion.elementHandle();
  if (!excludedHandle) return [];
  try {
    const count = await candidates.count();
    const outside: Locator[] = [];
    for (let i = 0; i < count; i++) {
      const item = candidates.nth(i);
      const inside = await item.evaluate((el, region) => region.contains(el), excludedHandle);
      if (!inside) outside.push(item);
    }
    return outside;
  } finally {
    await excludedHandle.dispose();
  }
}

async function readTableRows(container: Locator): Promise<string[][]> {
  const rows = container.locator("tbody tr");
  const count = await rows.count();
  const parsed: string[][] = [];
  for (let i = 0; i < count; i++) {
    const cells = await rows.nth(i).locator("td").allInnerTexts();
    if (cells.length > 0) parsed.push(cells.map(normalizeSpace));
  }
  return parsed;
}

function matchesOutcomeRow(rows: string[][], exp: BudgetOutcomeRow, caseInsensitive = false): boolean {
  const want = caseInsensitive ? exp.key.toLowerCase() : exp.key;
  const matches = rows.filter((cells) => (caseInsensitive ? cells[0]?.toLowerCase() : cells[0]) === want);
  if (matches.length !== 1) return false;
  const cells = matches[0]!;
  return (
    parseDollarCents(cells[1] ?? "") === exp.januaryCents &&
    matchesStopMarker(cells[2] ?? "", exp.stopMarker) &&
    parseUnservedMinutes(cells[3] ?? "") === exp.unservedMinutes &&
    parseDollarCents(cells[4] ?? "") === exp.throughMarchCents
  );
}

async function readSvgGeometrySignature(group: Locator): Promise<{
  visible: boolean;
  fitsViewport: boolean;
  signature: string | null;
  labelCount: number;
  visibleLabelText: string;
  minLabelPx: number | null;
  clippedLabelCount: number;
  overlappingLabelCount: number;
  curveArrowOk: boolean;
}> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return {
      visible: false,
      fitsViewport: false,
      signature: null,
      labelCount: 0,
      visibleLabelText: "",
      minLabelPx: null,
      clippedLabelCount: 0,
      overlappingLabelCount: 0,
      curveArrowOk: false,
    };
  }
  const box = await svg.boundingBox();
  const viewportWidth = await group.page().evaluate(() => document.documentElement.clientWidth);
  const visible = Boolean(box && box.width >= 80 && box.height >= 40);
  const fitsViewport = Boolean(box && box.x >= -1 && box.x + box.width <= viewportWidth + 1);
  const metrics = await svg.evaluate((el) => {
    const shapes = Array.from(el.querySelectorAll("rect, line, path, polygon, polyline, circle, ellipse"));
    const signature = shapes
      .map((node) => {
        const attrs = ["x", "y", "width", "height", "x1", "y1", "x2", "y2", "d", "points", "cx", "cy", "r"]
          .map((name) => {
            const val = node.getAttribute(name);
            return val !== null ? `${name}=${val}` : "";
          })
          .filter(Boolean)
          .join(",");
        return `${node.tagName.toLowerCase()}(${attrs})`;
      })
      .join("|");

    const svgRect = el.getBoundingClientRect();
    const vb = el instanceof SVGSVGElement ? el.viewBox.baseVal : null;
    const scaleX = vb && vb.width > 0 ? svgRect.width / vb.width : 1;
    const scaleY = vb && vb.height > 0 ? svgRect.height / vb.height : 1;
    const scale = Math.min(scaleX, scaleY);

    const textRects: Array<{ left: number; right: number; top: number; bottom: number }> = [];
    const labelParts: string[] = [];
    let minFont = Infinity;
    let clippedLabelCount = 0;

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
      labelParts.push(text);
      const renderedPx = (parseFloat(style.fontSize) || 0) * scale;
      if (renderedPx < minFont) minFont = renderedPx;
      if (
        rect.left < svgRect.left - 1 ||
        rect.right > svgRect.right + 1 ||
        rect.top < svgRect.top - 1 ||
        rect.bottom > svgRect.bottom + 1
      ) {
        clippedLabelCount += 1;
      }
      textRects.push({ left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom });
    }

    let overlappingLabelCount = 0;
    for (let i = 0; i < textRects.length; i++) {
      const a = textRects[i];
      if (!a) continue;
      for (let j = i + 1; j < textRects.length; j++) {
        const b = textRects[j];
        if (!b) continue;
        const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ix > 1 && iy > 1) overlappingLabelCount += 1;
      }
    }

    let curveArrowOk = false;
    const polyline = el.querySelector("polyline");
    const polygon = el.querySelector("polygon");
    if (polyline && polygon && polyline.points.length >= 2 && polygon.points.length === 3) {
      const polyRect = polyline.getBoundingClientRect();
      const headRect = polygon.getBoundingClientRect();
      const prevPt = polyline.points.getItem(polyline.points.length - 2);
      const endPt = polyline.points.getItem(polyline.points.length - 1);
      const segDx = endPt.x - prevPt.x;
      const segDy = endPt.y - prevPt.y;
      const segLen = Math.hypot(segDx, segDy);

      const verts = [polygon.points.getItem(0), polygon.points.getItem(1), polygon.points.getItem(2)];
      let apexIdx = 0;
      for (let i = 1; i < verts.length; i++) {
        if ((verts[i]?.x ?? -Infinity) > (verts[apexIdx]?.x ?? -Infinity)) apexIdx = i;
      }
      const apex = verts[apexIdx]!;
      const basePts = verts.filter((_, i) => i !== apexIdx);
      const b0 = basePts[0]!;
      const b1 = basePts[1]!;
      const baseMidX = (b0.x + b1.x) / 2;
      const baseMidY = (b0.y + b1.y) / 2;
      const headDx = apex.x - baseMidX;
      const headDy = apex.y - baseMidY;
      const headLen = Math.hypot(headDx, headDy);
      const baseJoinDist = Math.hypot(baseMidX - endPt.x, baseMidY - endPt.y);
      const alignCos = segLen > 0 && headLen > 0 ? (segDx * headDx + segDy * headDy) / (segLen * headLen) : 0;

      curveArrowOk =
        polyRect.width > 40 &&
        polyRect.height > 10 &&
        headRect.width >= 6 &&
        headRect.height >= 6 &&
        headRect.width <= 36 &&
        headRect.height <= 36 &&
        headRect.right >= polyRect.right - 2 &&
        headRect.top <= polyRect.top + 2 &&
        baseJoinDist <= 3 &&
        alignCos >= 0.9;
    }

    return {
      signature: signature || null,
      labelCount: labelParts.length,
      visibleLabelText: labelParts.join(" "),
      minLabelPx: minFont === Infinity ? null : Math.round(minFont * 10) / 10,
      clippedLabelCount,
      overlappingLabelCount,
      curveArrowOk,
    };
  });
  return { visible, fitsViewport, ...metrics };
}

async function measureTitleClearanceAtCurrentScroll(page: Page, position: string): Promise<TitleClearanceSample> {
  return page.evaluate((pos: string) => {
    const cleanText = (value: string | null | undefined) => (value ?? "").replace(/\s+/g, " ").trim();
    const isVisibleEl = (el: Element): DOMRect | null => {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return null;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 ? rect : null;
    };

    const optionTitleEls: Element[] = [];
    const seenOption = new Set<Element>();
    for (const sel of ['section[aria-label="Option pictures and consequences"] > h2', '[role="group"] h3']) {
      for (const el of Array.from(document.querySelectorAll(sel))) {
        if (!seenOption.has(el) && isVisibleEl(el)) {
          seenOption.add(el);
          optionTitleEls.push(el);
        }
      }
    }

    const choiceTitleEls: Element[] = [];
    const seenChoice = new Set<Element>();
    for (const sel of [
      'section[aria-label="Record your decision"] > h2',
      ".cc-ap-group",
      '[role="option"] .cc-ap-opt-label',
    ]) {
      for (const el of Array.from(document.querySelectorAll(sel))) {
        if (!seenChoice.has(el) && isVisibleEl(el)) {
          seenChoice.add(el);
          choiceTitleEls.push(el);
        }
      }
    }
    if (choiceTitleEls.length === 0) {
      for (const el of Array.from(document.querySelectorAll('[role="option"], [role="radio"]'))) {
        if (!seenChoice.has(el) && isVisibleEl(el)) {
          seenChoice.add(el);
          choiceTitleEls.push(el);
        }
      }
    }

    const controlEls: Element[] = [];
    const seenCtrl = new Set<Element>();
    const pickSelector = '[data-ap-bar], .cc-ap-bar-slot, [data-ap-commit]';
    const controlSelector = `${pickSelector}, button, input, select, textarea, [role="status"], [role="alert"]`;
    let pickVisible = false;
    for (const el of Array.from(document.querySelectorAll(controlSelector))) {
      if (seenCtrl.has(el)) continue;
      if (!isVisibleEl(el)) continue;
      seenCtrl.add(el);
      controlEls.push(el);
      if (el.matches(pickSelector) || /^Pick\s+"/i.test(cleanText(el.textContent))) {
        pickVisible = true;
      }
    }

    const describeEl = (el: Element | null) => {
      if (!el) return "none";
      const label = cleanText(el.getAttribute("aria-label") || el.textContent);
      const cls = typeof el.className === "string" && el.className.trim() ? `.${el.className.trim().split(/\s+/)[0]}` : "";
      return `${el.tagName.toLowerCase()}${cls}${label ? `(${label.slice(0, 32)})` : ""}`;
    };

    const allTitles = [...optionTitleEls, ...choiceTitleEls];
    const violations: TitleClearanceViolation[] = [];
    let minPickGapPx = Infinity;
    let inViewportHitChecks = 0;

    for (const titleEl of allTitles) {
      const tRect = titleEl.getBoundingClientRect();
      const titleDesc = cleanText(titleEl.textContent).slice(0, 48);

      for (const ctrlEl of controlEls) {
        if (ctrlEl === titleEl || ctrlEl.contains(titleEl) || titleEl.contains(ctrlEl)) continue;
        const cRect = ctrlEl.getBoundingClientRect();
        const ix = Math.min(tRect.right, cRect.right) - Math.max(tRect.left, cRect.left);
        const iy = Math.min(tRect.bottom, cRect.bottom) - Math.max(tRect.top, cRect.top);
        const isPick = ctrlEl.matches(pickSelector) || /^Pick\s+"/i.test(cleanText(ctrlEl.textContent));
        if (isPick) {
          const dx = Math.max(0, tRect.left - cRect.right, cRect.left - tRect.right);
          const dy = Math.max(0, tRect.top - cRect.bottom, cRect.top - tRect.bottom);
          const gap = Math.hypot(dx, dy);
          if (gap < minPickGapPx) minPickGapPx = gap;
        }
        if (ix > 0.5 && iy > 0.5) {
          violations.push({
            position: pos,
            title: titleDesc,
            control: describeEl(ctrlEl),
            overlapPx: Math.round(Math.min(ix, iy) * 10) / 10,
            kind: "bounds-overlap",
          });
        }
      }

      const lineRects = Array.from(titleEl.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
      const hitRect = lineRects[0] ?? tRect;
      if (
        hitRect.width > 1 &&
        hitRect.height > 1 &&
        hitRect.top >= 1 &&
        hitRect.bottom <= window.innerHeight - 1 &&
        hitRect.left >= 1 &&
        hitRect.right <= window.innerWidth - 1
      ) {
        inViewportHitChecks += 1;
        const midY = (hitRect.top + hitRect.bottom) / 2;
        const xs = [
          hitRect.left + hitRect.width * 0.2,
          hitRect.left + hitRect.width * 0.5,
          hitRect.left + hitRect.width * 0.8,
        ];
        for (const x of xs) {
          const topEl = document.elementFromPoint(x, midY);
          if (!topEl || (!titleEl.contains(topEl) && !topEl.contains(titleEl))) {
            violations.push({
              position: pos,
              title: titleDesc,
              control: describeEl(topEl),
              overlapPx: Math.round(hitRect.height * 10) / 10,
              kind: "hit-obscured",
            });
            break;
          }
        }
      }
    }

    return {
      position: pos,
      scrollY: Math.round(window.scrollY),
      optionTitlesMeasured: optionTitleEls.length,
      choiceTitlesMeasured: choiceTitleEls.length,
      controlsMeasured: controlEls.length,
      pickVisible,
      inViewportHitChecks,
      minPickGapPx: minPickGapPx === Infinity ? null : Math.round(minPickGapPx * 10) / 10,
      violations,
    };
  }, position);
}

async function locateDecoratedChoice(page: Page, label: string): Promise<Locator | null> {
  const pattern = new RegExp(`^${escapeRegExp(normalizeSpace(label))}(?:\\s|$)`);
  const options = page.getByRole("option", { name: pattern });
  const radios = page.getByRole("radio", { name: pattern });
  const [optCount, radioCount] = await Promise.all([options.count(), radios.count()]);
  if (optCount + radioCount !== 1) return null;
  const control = optCount === 1 ? options.first() : radios.first();
  return (await control.isVisible()) ? control : null;
}

export async function gradeBudgetApplet(page: Page, grading: BudgetGradingSpec): Promise<BudgetGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    // 1. Lead with decision and recommendation
    const heading = page.getByRole("heading", { level: 1 });
    const headingCount = await heading.count();
    const headingText = headingCount === 1 && (await heading.isVisible()) ? normalizeSpace(await heading.innerText()) : "";
    const questionVisible = headingText.includes(normalizeSpace(grading.gradingKey.truth.question));
    if (!questionVisible) reasons.push("lead:missing-question");

    const viewport = await page.evaluate(() => ({
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
    }));
    const listbox = page.getByRole("listbox");
    const radiogroup = page.getByRole("radiogroup");
    const choiceListBox =
      (await listbox.count()) > 0
        ? await listbox.first().boundingBox()
        : (await radiogroup.count()) > 0
          ? await radiogroup.first().boundingBox()
          : null;
    const optionTops: number[] = [];
    if (choiceListBox) optionTops.push(choiceListBox.y);
    for (const truthOpt of grading.gradingKey.truth.options) {
      const group = page.getByRole("group", { name: truthOpt.label, exact: true });
      if ((await group.count()) === 1 && (await group.isVisible())) {
        const groupBox = await group.boundingBox();
        if (groupBox) optionTops.push(groupBox.y);
      }
    }
    const firstOptionY = optionTops.length > 0 ? Math.min(...optionTops) : null;

    const recommendedPattern = escapeRegExp(normalizeSpace(grading.gradingKey.truth.recommended)).replace(/ /g, "\\s+");
    const recStatementPattern = new RegExp(
      `(?:\\brecommend(?:ed|ation|s)?\\b[\\s\\S]*${recommendedPattern}|${recommendedPattern}[\\s\\S]*\\brecommend(?:ed|ation|s)?\\b)`,
      "i",
    );
    const recStatementLocator = page.getByText(recStatementPattern);
    let recommendationLeading = false;
    const recCount = await recStatementLocator.count();
    for (let i = 0; i < recCount; i++) {
      const candidate = recStatementLocator.nth(i);
      if (!(await candidate.isVisible())) continue;
      const validStatementEl = await candidate.evaluate((el) => {
        const disallowed = "table, [role='listbox'], [role='radiogroup'], [role='option'], [role='radio']";
        return !el.closest(disallowed) && !el.querySelector(disallowed);
      });
      if (!validStatementEl) continue;
      if (!recStatementPattern.test(normalizeSpace(await candidate.innerText()))) continue;
      const box = await candidate.boundingBox();
      if (
        box &&
        box.width > 0 &&
        box.height > 0 &&
        box.x >= -1 &&
        box.x + box.width <= viewport.width + 1 &&
        box.y >= -1 &&
        box.y + box.height <= viewport.height + 1 &&
        (firstOptionY === null || box.y + box.height <= firstOptionY + 4)
      ) {
        recommendationLeading = true;
        break;
      }
    }
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    const bodyText = normalizeSpace(await page.locator("body").innerText());
    const missingFragments = grading.leadFragments.filter((frag) => !bodyText.includes(frag));
    for (const frag of missingFragments) reasons.push(`lead:missing-fragment:${frag}`);
    const leadPassed = questionVisible && recommendationLeading && missingFragments.length === 0;

    // 2. Distinct readable picture, option-specific downside, and authored consequences per option
    let allOptionsOk = true;
    const seenSignatures = new Set<string>();
    const optionPictures: OptionPictureEvidence[] = [];
    let minOptionLabelPx = Infinity;
    let downsidesMatched = 0;

    for (const truthOpt of grading.gradingKey.truth.options) {
      const group = page.getByRole("group", { name: truthOpt.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`option:missing-group:${truthOpt.label}`);
        allOptionsOk = false;
        continue;
      }

      const pic = await readSvgGeometrySignature(group);
      const picOk = pic.visible && Boolean(pic.signature);
      if (!picOk) reasons.push(`option:missing-picture:${truthOpt.label}`);
      else seenSignatures.add(pic.signature!);
      if (!pic.fitsViewport) reasons.push(`option:picture-overflow:${truthOpt.label}`);

      if (pic.minLabelPx !== null && pic.minLabelPx < minOptionLabelPx) {
        minOptionLabelPx = pic.minLabelPx;
      }
      const labelSizeOk = pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`option:label-too-small:${truthOpt.label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`option:label-clipped:${truthOpt.label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) reasons.push(`option:label-overlap:${truthOpt.label}:${pic.overlappingLabelCount}`);

      const picCheck = grading.optionPictureChecks[truthOpt.label];
      const downsideMatched = picCheck
        ? picCheck.downsidePatterns.every((pattern) => pattern.test(pic.visibleLabelText))
        : pic.labelCount > 0;
      if (downsideMatched) downsidesMatched += 1;
      else reasons.push(`option:downside-missing:${truthOpt.label}`);

      const arrowOk = picCheck?.requireCurveArrow ? pic.curveArrowOk : true;
      if (!arrowOk) reasons.push(`option:arrow-malformed:${truthOpt.label}`);

      optionPictures.push({
        label: truthOpt.label,
        labelCount: pic.labelCount,
        minLabelPx: pic.minLabelPx,
        clippedLabelCount: pic.clippedLabelCount,
        overlappingLabelCount: pic.overlappingLabelCount,
        downsideMatched,
        curveArrowOk: picCheck?.requireCurveArrow ? pic.curveArrowOk : null,
      });

      const expectedRows = grading.optionConsequences[truthOpt.label] ?? [];
      const rows = await readTableRows(group);
      const consequencesOk = expectedRows.every((exp) => matchesOutcomeRow(rows, exp, true));
      if (!consequencesOk) reasons.push(`option:consequences-mismatch:${truthOpt.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        !downsideMatched ||
        !arrowOk ||
        !consequencesOk
      ) {
        allOptionsOk = false;
      }
    }
    const optionCount = grading.gradingKey.truth.options.length;
    const distinctPictureCount = seenSignatures.size;
    if (distinctPictureCount < optionCount) {
      reasons.push(`options:duplicate-pictures:${distinctPictureCount}/${optionCount}`);
    }
    const optionsPassed = allOptionsOk && distinctPictureCount === optionCount;

    // 2b. Unobscured option and choice titles at sampled reading positions (against controls including Pick)
    const titleSamples: TitleClearanceSample[] = [];
    const recordTitleSample = async (pos: string) => {
      const sample = await measureTitleClearanceAtCurrentScroll(page, pos);
      titleSamples.push(sample);
      if (sample.optionTitlesMeasured < optionCount) reasons.push(`titles:missing-option-titles:${pos}`);
      if (sample.choiceTitlesMeasured < optionCount) reasons.push(`titles:missing-choice-titles:${pos}`);
      if (!sample.pickVisible) reasons.push(`titles:missing-pick-control:${pos}`);
      for (const v of sample.violations) {
        reasons.push(`title:obscured:${v.position}:${v.kind}:${v.title}`);
      }
      if (sample.minPickGapPx !== null && sample.minPickGapPx <= 0) {
        reasons.push(`title:zero-pick-gap:${pos}`);
      }
    };

    await recordTitleSample("top");
    for (let i = 0; i < grading.gradingKey.truth.options.length; i++) {
      const truthOpt = grading.gradingKey.truth.options[i];
      if (!truthOpt) continue;
      const group = page.getByRole("group", { name: truthOpt.label, exact: true });
      if ((await group.count()) === 1) {
        const headingEl = group.locator("h3").first();
        if ((await headingEl.count()) === 1) {
          await headingEl.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
          await recordTitleSample(`option-read-${i}`);
        }
      }
    }
    await page.evaluate((vpHeight: number) => {
      const chooser =
        document.querySelector('section[aria-label="Record your decision"]') ??
        document.querySelector('[role="listbox"]') ??
        document.querySelector('[role="radiogroup"]');
      if (!chooser) return;
      const rect = chooser.getBoundingClientRect();
      window.scrollTo(0, Math.max(0, Math.round(rect.top + window.scrollY - vpHeight * 0.35)));
    }, viewport.height);
    await recordTitleSample("chooser-read");

    await page.evaluate(() => {
      const pick = document.querySelector("[data-ap-commit], [data-ap-bar], .cc-ap-bar-slot");
      if (pick instanceof HTMLElement) pick.scrollIntoView({ block: "center", inline: "nearest" });
    });
    await recordTitleSample("chooser-bottom");
    const readingSampleCount = titleSamples.length;

    // 3. Editable usage and forecast comparison against 37,500 break-even crossing
    const usageInput = page.getByRole("spinbutton", { name: USAGE_INPUT_NAME });
    const comparisonRegion = page.getByRole("region", { name: COMPARISON_REGION_NAME });
    const usageControlsReady =
      (await usageInput.count()) === 1 &&
      (await usageInput.isVisible()) &&
      (await comparisonRegion.count()) === 1 &&
      (await comparisonRegion.isVisible());

    let breakEvenVisible = false;
    const usageSteps: UsageStepGradeResult[] = [];
    if (!usageControlsReady) {
      reasons.push("missing:usageComparison");
    } else {
      const initialComparisonText = normalizeSpace(await comparisonRegion.innerText());
      const breakEvenFormatted = grading.breakEvenMinutes.toLocaleString("en-US");
      breakEvenVisible =
        initialComparisonText.includes(breakEvenFormatted) ||
        initialComparisonText.includes(String(grading.breakEvenMinutes));
      if (!breakEvenVisible) reasons.push("usage:missing-break-even");

      for (const check of grading.usageChecks) {
        await usageInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
        await usageInput.fill(String(check.minutes));
        const regionText = (await comparisonRegion.innerText()).trim();
        const paygLine = regionText.match(/Pay as you go:\s*([^\n]+)/i)?.[1] ?? "";
        const studioLine = regionText.match(/Studio plan:\s*([^\n]+)/i)?.[1] ?? "";
        const observedPaygCents = parseDollarCents(paygLine);
        const observedStudioCents = parseDollarCents(studioLine);
        const observedWinner = parseCheaperPlan(regionText);
        const observedSide = parseBreakEvenSide(regionText);

        const priceOk = observedPaygCents === check.paygCents && observedStudioCents === check.studioCents;
        const cheaperOk = observedWinner === check.cheaperPlan && observedSide === check.sideOfBreakEven;

        const forecastRows = await readTableRows(comparisonRegion);
        const forecastMatched = check.forecastOutcomes.filter((exp) => matchesOutcomeRow(forecastRows, exp)).length;
        const forecastOk = forecastMatched === check.forecastOutcomes.length;
        if (!priceOk) reasons.push(`usage-price-mismatch:${check.minutes}`);
        if (!cheaperOk) reasons.push(`usage-cheaper-mismatch:${check.minutes}`);
        if (!forecastOk) reasons.push(`usage-forecast-mismatch:${check.minutes}`);

        usageSteps.push({
          minutes: check.minutes,
          observedPaygCents,
          observedStudioCents,
          observedWinner,
          forecastMatched,
          forecastTotal: check.forecastOutcomes.length,
          ok: priceOk && cheaperOk && forecastOk,
        });
      }
    }
    const usagePassed = usageControlsReady && breakEvenVisible && usageSteps.every((s) => s.ok);

    // 4. Resolve unique Own monthly ceiling scope BEFORE any dependent query
    const ceilingScopeRes = await resolveCeilingScope(page);
    const ceiling: CeilingGradeResult = {
      observedMidStop: null,
      observedMidUnserved: null,
      ownRecordEventOk: false,
      ownRecordConfirmOk: false,
      ownUndoEventOk: false,
      ownUndoClearedOk: false,
      passed: false,
    };
    const choiceSteps: ChoiceStepGradeResult[] = [];
    let choicesPassed = false;
    const buildTitleClearance = (): TitleClearanceResult => {
      const focusSamples = Math.max(0, titleSamples.length - readingSampleCount);
      const inViewportHitChecks = titleSamples.reduce((sum, s) => sum + s.inViewportHitChecks, 0);
      const obscuredCount = titleSamples.reduce((sum, s) => sum + s.violations.length, 0);
      const gaps = titleSamples
        .map((s) => s.minPickGapPx)
        .filter((g): g is number => g !== null);
      const minPickGapPx = gaps.length > 0 ? Math.min(...gaps) : null;
      const passed =
        readingSampleCount > 0 &&
        inViewportHitChecks > 0 &&
        obscuredCount === 0 &&
        minPickGapPx !== null &&
        minPickGapPx > 0 &&
        titleSamples.every(
          (s) => s.optionTitlesMeasured >= optionCount && s.choiceTitlesMeasured >= optionCount && s.pickVisible,
        );
      return {
        readingSamples: readingSampleCount,
        focusSamples,
        inViewportHitChecks,
        minPickGapPx,
        obscuredCount,
        samples: titleSamples,
        passed,
      };
    };
    const buildReport = (): BudgetGradeReport => {
      const titleClearance = buildTitleClearance();
      return {
        hasHorizontalOverflow,
        lead: { passed: leadPassed },
        options: {
          total: optionCount,
          distinctPictureCount,
          minLabelPx: minOptionLabelPx === Infinity ? null : minOptionLabelPx,
          downsidesMatched,
          pictures: optionPictures,
          passed: optionsPassed,
        },
        titleClearance,
        usage: { steps: usageSteps, passed: usagePassed },
        ceilingScope: { status: ceilingScopeRes.status, count: ceilingScopeRes.count },
        ceiling,
        choices: { steps: choiceSteps, passed: choicesPassed },
        reasons,
        passed:
          reasons.length === 0 &&
          leadPassed &&
          optionsPassed &&
          titleClearance.passed &&
          usagePassed &&
          ceiling.passed &&
          choicesPassed,
      };
    };
    if (!ceilingScopeRes.locator) {
      reasons.push("missing:ceilingScope");
      return buildReport();
    }

    const ceilingScope = ceilingScopeRes.locator;

    // 5. Own ceiling at 800 (mid Jan 27 / 5,667 unserved), own Record and own Undo
    let ceilingRowsOk = false;
    const ceilingInput = ceilingScope.getByRole("spinbutton");
    if ((await ceilingInput.count()) !== 1 || !(await ceilingInput.isVisible())) {
      reasons.push("missing:ceilingInput");
    } else {
      await ceilingInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      await ceilingInput.fill(String(grading.ceilingCheck.ceilingUsd));

      const ceilingRows = await readTableRows(ceilingScope);
      let allRowsOk = true;
      for (const exp of grading.ceilingCheck.rows) {
        const matches = ceilingRows.filter((cells) => cells[0]?.toLowerCase() === exp.scenario);
        if (matches.length !== 1) {
          allRowsOk = false;
          reasons.push(`ceiling-row-missing:${exp.scenario}`);
          continue;
        }
        const cells = matches[0]!;
        const stopCell = cells[2] ?? "";
        const unserved = parseUnservedMinutes(cells[3] ?? "");
        const stopOk = matchesStopMarker(stopCell, exp.stopMarker);
        const unservedOk = unserved === exp.unservedMinutes;
        if (exp.scenario === "mid") {
          ceiling.observedMidStop = stopCell || null;
          ceiling.observedMidUnserved = unserved;
          if (!stopOk) reasons.push(`ceiling-mid-stop-mismatch:${grading.ceilingCheck.ceilingUsd}`);
          if (!unservedOk) reasons.push(`ceiling-mid-unserved-mismatch:${grading.ceilingCheck.ceilingUsd}`);
        } else if (!stopOk || !unservedOk) {
          reasons.push(`ceiling-row-mismatch:${exp.scenario}`);
        }
        if (!stopOk || !unservedOk) allRowsOk = false;
      }
      ceilingRowsOk = allRowsOk;

      const recordBtn = ceilingScope.getByRole("button", { name: /\brecord\b/i });
      if ((await recordBtn.count()) !== 1 || !(await recordBtn.isVisible()) || !(await recordBtn.isEnabled())) {
        reasons.push("missing:ownCeilingRecord");
      } else {
        const beforeOwn = await readEventLog(page);
        await activateControl(recordBtn.first(), useTouch);
        const afterOwnRecord = await readEventLog(page);
        const newOwnPicks = afterOwnRecord.picks.slice(beforeOwn.picks.length);
        const expectedAmountText = `$${grading.ceilingCheck.ceilingUsd.toLocaleString("en-US")}`;
        ceiling.ownRecordEventOk =
          newOwnPicks.length === 1 &&
          Boolean(newOwnPicks[0]?.label?.includes(expectedAmountText) || newOwnPicks[0]?.id?.includes(String(grading.ceilingCheck.ceilingUsd)));
        if (!ceiling.ownRecordEventOk) reasons.push("own-ceiling:record-event-mismatch");

        const ownStatus = ceilingScope.getByRole("status");
        ceiling.ownRecordConfirmOk =
          (await ownStatus.count()) === 1 &&
          (await ownStatus.isVisible()) &&
          normalizeSpace(await ownStatus.innerText()).includes(expectedAmountText);
        if (!ceiling.ownRecordConfirmOk) reasons.push("own-ceiling:record-confirmation-mismatch");

        const ownUndoBtn = ceilingScope.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
        if ((await ownUndoBtn.count()) !== 1 || !(await ownUndoBtn.isVisible()) || !(await ownUndoBtn.isEnabled())) {
          reasons.push("missing:ownCeilingUndo");
        } else {
          await activateControl(ownUndoBtn.first(), useTouch);
          const afterOwnUndo = await readEventLog(page);
          const newOwnUndos = afterOwnUndo.undos.slice(beforeOwn.undos.length);
          ceiling.ownUndoEventOk = newOwnUndos.length === 1;
          if (!ceiling.ownUndoEventOk) reasons.push("own-ceiling:undo-event-mismatch");

          const remainingOwnStatus = ceilingScope.getByRole("status");
          ceiling.ownUndoClearedOk =
            (await remainingOwnStatus.count()) === 0 ||
            !(await remainingOwnStatus.first().isVisible()) ||
            normalizeSpace(await remainingOwnStatus.first().innerText()) === "";
          if (!ceiling.ownUndoClearedOk) reasons.push("own-ceiling:undo-did-not-clear");
        }
      }
    }
    ceiling.passed =
      ceilingRowsOk &&
      ceiling.ownRecordEventOk &&
      ceiling.ownRecordConfirmOk &&
      ceiling.ownUndoEventOk &&
      ceiling.ownUndoClearedOk;

    // 6. Decorated choices by label prefix, selection records nothing, Pick outside ceilingScope,
    //    confirmation & cc-pick identity once, Undo clears & cc-undo
    const allLabels = grading.gradingKey.truth.options.map((o) => o.label);
    const orderedLabels = allLabels.length > 1 ? [...allLabels.slice(1), allLabels[0]!] : allLabels;

    for (const label of orderedLabels) {
      const step: ChoiceStepGradeResult = {
        eventMatched: false,
        confirmationMatched: false,
        undoOk: false,
        ok: false,
      };
      const choiceEl = await locateDecoratedChoice(page, label);
      if (!choiceEl) {
        reasons.push(`missing-choice:${label}`);
        choiceSteps.push(step);
        continue;
      }

      const beforeSelect = await readEventLog(page);
      await activateControl(choiceEl, useTouch);
      await recordTitleSample(`focus:${label}`);
      const afterSelect = await readEventLog(page);
      const statusOutsideAfterSelect = await filterOutsideRegion(page.getByRole("status"), ceilingScope);

      const selectedAttr = (await choiceEl.getAttribute("aria-selected")) ?? (await choiceEl.getAttribute("aria-checked"));
      const selectRecordedNothing =
        selectedAttr === "true" &&
        afterSelect.picks.length === beforeSelect.picks.length &&
        statusOutsideAfterSelect.length === 0;
      if (!selectRecordedNothing) reasons.push(`recorded-on-select:${label}`);

      const pickCandidates = page.getByRole("button", { name: `Pick "${label}"`, exact: true });
      const picksOutside = await filterOutsideRegion(pickCandidates, ceilingScope);

      const pickBtn = picksOutside.length === 1 ? picksOutside[0]! : null;
      const pickButtonFound = Boolean(pickBtn && (await pickBtn.isVisible()) && (await pickBtn.isEnabled()));
      if (!pickButtonFound || !pickBtn) {
        reasons.push(`missing-pick-button:${label}`);
        choiceSteps.push(step);
        continue;
      }

      await activateControl(pickBtn, useTouch);
      const afterPick = await readEventLog(page);
      const newPicks = afterPick.picks.slice(beforeSelect.picks.length);
      const eventCount = newPicks.length;
      const firstPick = newPicks[0];
      step.eventMatched =
        eventCount === 1 &&
        firstPick !== undefined &&
        firstPick.label === label &&
        typeof firstPick.id === "string" &&
        firstPick.id.length > 0;
      if (eventCount !== 1) reasons.push(`pick-event-count:${label}:${eventCount}`);
      else if (!step.eventMatched) reasons.push(`pick-event-mismatch:${label}`);

      const statusesOutside = await filterOutsideRegion(page.getByRole("status"), ceilingScope);
      const statusEl = statusesOutside.length === 1 ? statusesOutside[0]! : null;
      step.confirmationMatched = Boolean(
        statusEl &&
          (await statusEl.isVisible()) &&
          (await statusEl.getByText(`Recorded: "${label}"`, { exact: true }).count()) === 1 &&
          (await statusEl.getByText(`Recorded: "${label}"`, { exact: true }).isVisible()),
      );
      if (!step.confirmationMatched) reasons.push(`confirmation-mismatch:${label}`);

      if (statusEl) {
        const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
        if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
          await activateControl(undoBtn.first(), useTouch);
          const afterUndo = await readEventLog(page);
          const undoEventCount = afterUndo.undos.slice(beforeSelect.undos.length).length;
          if (undoEventCount !== 1) reasons.push(`undo-event-count:${label}:${undoEventCount}`);

          const remainingStatuses = await filterOutsideRegion(page.getByRole("status"), ceilingScope);
          const undoCleared = remainingStatuses.length === 0;
          if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);
          step.undoOk = undoEventCount === 1 && undoCleared;
        } else {
          reasons.push(`missing-undo-button:${label}`);
        }
      }

      step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && step.undoOk;
      choiceSteps.push(step);
    }

    choicesPassed = choiceSteps.length === orderedLabels.length && choiceSteps.every((s) => s.ok);
    return buildReport();
  } finally {
    await removeEventListeners(page);
  }
}
