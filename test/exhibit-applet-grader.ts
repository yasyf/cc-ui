import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";

export type TrafficLevel = "Quiet" | "Busy" | "Gala";
export type LinkCode = "U" | "HN" | "HE" | "HW" | "CN" | "CE" | "CW";

export interface OptionPictureExpectation {
  label: string;
  labelPatterns: readonly RegExp[];
  minExhibitTiles: number;
  minLines?: number;
}

export interface OptionSettingExpectation {
  option: string;
  litCount: number;
  darkExhibits: readonly string[];
}

export interface SettingCheck {
  key: string;
  traffic: TrafficLevel;
  down: readonly LinkCode[];
  tieExpected: boolean;
  best: string;
  options: readonly OptionSettingExpectation[];
}

export interface PlannedScenarioExpectation {
  id: string;
  central: number;
  direct: number;
  relays: number;
  best: string;
}

export interface PlanSummaryExpectation {
  worst: Readonly<Record<string, number>>;
  total: Readonly<Record<string, number>>;
  recommended: string;
}

export interface ExhibitGradingSpec {
  gradingKey: DecisionGradingKey;
  allLinks: readonly LinkCode[];
  optionCosts: Readonly<Record<string, string>>;
  leadChecks: {
    heading: RegExp;
    purpose: RegExp;
    stakes: readonly RegExp[];
    recommendationReason: RegExp;
  };
  optionPictureChecks: readonly OptionPictureExpectation[];
  minPictureLabelPx: number;
  liveCheckKeys: readonly string[];
  settingChecks: readonly SettingCheck[];
  plannedScenarios: readonly PlannedScenarioExpectation[];
  planFull: PlanSummaryExpectation;
  planWithoutS6: PlanSummaryExpectation;
  comparisonPair: readonly [string, string];
}

export interface OptionSettingResult {
  option: string;
  observedLit: number | null;
  observedDark: string[];
  litOk: boolean;
  darkOk: boolean;
  ok: boolean;
}

export interface SettingStepResult {
  key: string;
  observedBest: string | null;
  bestOk: boolean;
  tieRuleOk: boolean;
  options: OptionSettingResult[];
  ok: boolean;
}

export interface ChoiceStepResult {
  eventMatched: boolean;
  confirmationMatched: boolean;
  undoOk: boolean;
  ok: boolean;
}

export interface ExhibitGradeReport {
  hasHorizontalOverflow: boolean;
  lead: {
    headingOk: boolean;
    purposeOk: boolean;
    stakesOk: boolean;
    recommendationLeading: boolean;
    passed: boolean;
  };
  diagrams: {
    optionCount: number;
    distinctPictureCount: number;
    liveUpdatedCount: number;
    minLabelPx: number | null;
    passed: boolean;
  };
  settings: {
    steps: SettingStepResult[];
    keyboardToggleOk: boolean | null;
    passed: boolean;
  };
  plan: {
    fullScenarioCount: number;
    fullWorst: Record<string, number>;
    fullTotal: Record<string, number>;
    fullRecommended: string | null;
    comparisonInView: boolean;
    withoutS6ScenarioCount: number;
    withoutS6Worst: Record<string, number>;
    withoutS6Total: Record<string, number>;
    withoutS6Recommended: string | null;
    passed: boolean;
  };
  choices: {
    safeExploreOk: boolean;
    steps: ChoiceStepResult[];
    passed: boolean;
  };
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

const VERDICT_REGION_NAME = /current setting verdict|current setting outcome/i;
const PLAN_REGION_NAME = /six planned scenarios/i;
const SCENARIOS_TABLE_NAME = /planned scenarios/i;
const SUMMARY_TABLE_NAME = /planned scenario summary/i;
const S6_TOGGLE_NAME = /include\s+s6/i;

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalizeSpace = (value: string) => value.replace(/\s+/g, " ").trim();

async function activateControl(control: Locator, useTouch: boolean): Promise<void> {
  await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (useTouch) await control.tap();
  else await control.click();
}

async function installEventListeners(page: Page): Promise<void> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.exhibitGrader.events");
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
    const sym = Symbol.for("cc.ui.exhibitGrader.events");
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
    const sym = Symbol.for("cc.ui.exhibitGrader.events");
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

async function readTableRows(table: Locator): Promise<string[][]> {
  const rows = table.locator("tbody tr");
  const count = await rows.count();
  const parsed: string[][] = [];
  for (let i = 0; i < count; i++) {
    const cells = await rows.nth(i).locator("td").allInnerTexts();
    if (cells.length > 0) parsed.push(cells.map(normalizeSpace));
  }
  return parsed;
}

async function hasLeadingMatch(
  page: Page,
  pattern: RegExp,
  viewport: { width: number; height: number },
  limitY: number | null,
): Promise<boolean> {
  const locator = page.getByText(pattern);
  const count = await locator.count();
  for (let i = 0; i < count; i++) {
    const candidate = locator.nth(i);
    if (!(await candidate.isVisible())) continue;
    const validEl = await candidate.evaluate((el) => {
      const disallowed = "table, [role='listbox'], [role='radiogroup'], [role='option'], [role='radio']";
      return !el.closest(disallowed) && !el.querySelector(disallowed);
    });
    if (!validEl) continue;
    if (!pattern.test(normalizeSpace(await candidate.innerText()))) continue;
    const box = await candidate.boundingBox();
    if (
      box &&
      box.width > 0 &&
      box.height > 0 &&
      box.x >= -1 &&
      box.x + box.width <= viewport.width + 1 &&
      box.y >= -1 &&
      box.y + box.height <= viewport.height + 1 &&
      (limitY === null || box.y + box.height <= limitY + 4)
    ) {
      return true;
    }
  }
  return false;
}

async function readSvgEvidence(group: Locator): Promise<{
  visible: boolean;
  fitsViewport: boolean;
  geometrySignature: string | null;
  liveSignature: string | null;
  labelCount: number;
  visibleLabelText: string;
  minLabelPx: number | null;
  clippedLabelCount: number;
  overlappingLabelCount: number;
  exhibitTileCount: number;
  lineCount: number;
}> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return {
      visible: false,
      fitsViewport: false,
      geometrySignature: null,
      liveSignature: null,
      labelCount: 0,
      visibleLabelText: "",
      minLabelPx: null,
      clippedLabelCount: 0,
      overlappingLabelCount: 0,
      exhibitTileCount: 0,
      lineCount: 0,
    };
  }
  const box = await svg.boundingBox();
  const viewportWidth = await group.page().evaluate(() => document.documentElement.clientWidth);
  const visible = Boolean(box && box.width >= 80 && box.height >= 40);
  const fitsViewport = Boolean(box && box.x >= -1 && box.x + box.width <= viewportWidth + 1);

  const metrics = await svg.evaluate((el) => {
    const normAttr = (val: string) => {
      const trimmed = val.trim();
      return /^-?\d+(?:\.\d+)?$/.test(trimmed) ? String(Number(trimmed)) : trimmed.replace(/\s+/g, " ");
    };
    const shapes = Array.from(el.querySelectorAll("rect, line, path, polygon, polyline, circle, ellipse"));
    const geometryAttrs = [
      "x",
      "y",
      "width",
      "height",
      "rx",
      "ry",
      "x1",
      "y1",
      "x2",
      "y2",
      "d",
      "points",
      "cx",
      "cy",
      "r",
      "transform",
    ];
    const visualAttrs = ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity"];
    const buildSig = (attrNames: string[]) =>
      shapes
        .map((node) => {
          const attrs = attrNames
            .map((name) => {
              const val = node.getAttribute(name);
              return val !== null ? `${name}=${normAttr(val)}` : "";
            })
            .filter(Boolean)
            .join(",");
          return `${node.tagName.toLowerCase()}(${attrs})`;
        })
        .join("|");
    const geometrySig = buildSig(geometryAttrs);
    const visualSig = buildSig([...geometryAttrs, ...visualAttrs]);

    let exhibitTileCount = 0;
    for (const rectEl of Array.from(el.querySelectorAll("rect"))) {
      const w = Number(rectEl.getAttribute("width") ?? "NaN");
      const h = Number(rectEl.getAttribute("height") ?? "NaN");
      if (Number.isFinite(w) && Number.isFinite(h) && w >= 8 && w <= 30 && h >= 6 && h <= 24) {
        exhibitTileCount += 1;
      }
    }
    const lineCount = el.querySelectorAll("line").length;

    const svgRect = el.getBoundingClientRect();
    const vb = el instanceof SVGSVGElement ? el.viewBox.baseVal : null;
    const vbWidth = vb && vb.width > 0 ? vb.width : svgRect.width || 1;
    const vbHeight = vb && vb.height > 0 ? vb.height : svgRect.height || 1;
    const scale = Math.min(svgRect.width / vbWidth, svgRect.height / vbHeight);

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

    const visibleLabelText = labelParts.join(" ");
    return {
      geometrySignature: geometrySig || null,
      liveSignature: visualSig ? `${visualSig}||${visibleLabelText}` : null,
      labelCount: labelParts.length,
      visibleLabelText,
      minLabelPx: minFont === Infinity ? null : Math.round(minFont * 10) / 10,
      clippedLabelCount,
      overlappingLabelCount,
      exhibitTileCount,
      lineCount,
    };
  });

  return { visible, fitsViewport, ...metrics };
}

async function readVisibleOptionText(group: Locator): Promise<{ visibleText: string; domText: string }> {
  return group.evaluate((root) => {
    const blockSelector = "p, div, li, h1, h2, h3, h4, h5, h6, dt, dd, tr, section, article";
    const isHiddenStyle = (st: CSSStyleDeclaration): boolean => {
      if (st.display === "none" || st.visibility === "hidden" || st.visibility === "collapse") return true;
      const opacity = parseFloat(st.opacity);
      if (Number.isFinite(opacity) && opacity <= 0.05) return true;
      if (st.clipPath && /(?:inset\(\s*(?:50|100)%|circle\(\s*0(?:px|%)?\b)/i.test(st.clipPath)) return true;
      if (st.clip && /^rect\(\s*0(?:px)?[\s,]+0(?:px)?[\s,]+0(?:px)?[\s,]+0(?:px)?\s*\)$/i.test(st.clip)) {
        return true;
      }
      return false;
    };
    const isTransparentColor = (color: string): boolean => {
      if (color === "transparent") return true;
      const m =
        color.match(/\/\s*([0-9.]+)\s*\)$/) ??
        color.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([0-9.]+)\s*\)$/i);
      const alpha = m?.[1];
      return alpha !== undefined && parseFloat(alpha) <= 0.05;
    };
    const isVisibleTextNode = (node: Text): boolean => {
      const el = node.parentElement;
      if (!el || el.closest("svg") || el.closest('[aria-hidden="true"]')) return false;
      const elStyle = getComputedStyle(el);
      if ((parseFloat(elStyle.fontSize) || 0) < 6) return false;
      if (isTransparentColor(elStyle.color)) return false;
      if (Math.abs(parseFloat(elStyle.textIndent) || 0) > 500) return false;

      const range = document.createRange();
      range.selectNodeContents(node);
      const rect = range.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return false;
      const docLeft = rect.left + window.scrollX;
      const docRight = rect.right + window.scrollX;
      const docBottom = rect.bottom + window.scrollY;
      if (docRight <= 0 || docLeft >= document.documentElement.scrollWidth + 1 || docBottom <= 0) {
        return false;
      }

      let cur: Element | null = el;
      while (cur && cur !== document.documentElement) {
        const st = getComputedStyle(cur);
        if (isHiddenStyle(st)) return false;
        const clipsX = st.overflowX === "hidden" || st.overflowX === "clip";
        const clipsY = st.overflowY === "hidden" || st.overflowY === "clip";
        if (clipsX || clipsY) {
          const cr = cur.getBoundingClientRect();
          if ((clipsX && cr.width <= 1) || (clipsY && cr.height <= 1)) return false;
          if (clipsX && (rect.right <= cr.left + 1 || rect.left >= cr.right - 1)) return false;
          if (clipsY && (rect.bottom <= cr.top + 1 || rect.top >= cr.bottom - 1)) return false;
        }
        cur = cur.parentElement;
      }
      return true;
    };

    const collectLines = (visibleOnly: boolean): string => {
      const lines: string[] = [];
      let currentBlock: Element | null = null;
      let buf = "";
      const flush = () => {
        const cleaned = buf.replace(/\s+/g, " ").trim();
        if (cleaned) lines.push(cleaned);
        buf = "";
      };
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        const raw = textNode.nodeValue ?? "";
        if (!raw.trim()) continue;
        const parent = textNode.parentElement;
        if (!parent || parent.closest("svg")) continue;
        if (visibleOnly && !isVisibleTextNode(textNode)) continue;
        const block = parent.closest(blockSelector) ?? root;
        if (block !== currentBlock) {
          flush();
          currentBlock = block;
        }
        buf += (buf ? " " : "") + raw;
      }
      flush();
      return lines.join("\n");
    };

    return {
      visibleText: collectLines(true),
      domText: collectLines(false),
    };
  });
}

function parseOptionOutcomeText(text: string): {
  litCount: number | null;
  darkExhibits: string[];
  hasDarkLine: boolean;
} {
  const litMatch = text.match(/Reachable:\s*(\d+)\s+of\s+24\s+lit\b/i);
  const litCount = litMatch?.[1] !== undefined ? Number(litMatch[1]) : null;
  const darkLine = (text.match(/Dark exhibits:\s*([^\n]+)/i)?.[1] ?? "").trim();
  const hasDarkLine = darkLine.length > 0;
  const darkExhibits =
    !hasDarkLine || /^none$/i.test(darkLine)
      ? []
      : darkLine
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
  return { litCount, darkExhibits, hasDarkLine };
}

function parseBestTopology(text: string): string | null {
  const m = text.match(/Best for current setting:\s*([^—\-\n]+)/i);
  return m?.[1] ? normalizeSpace(m[1]) : null;
}

function parsePlanRecommendation(text: string): string | null {
  const m = text.match(/Plan recommendation:\s*([^—\-\n]+)/i);
  return m?.[1] ? normalizeSpace(m[1]) : null;
}

function parseSummaryRows(rows: string[][]): {
  worst: Record<string, number>;
  total: Record<string, number>;
  costs: Record<string, string>;
} {
  const worst: Record<string, number> = {};
  const total: Record<string, number> = {};
  const costs: Record<string, string> = {};
  for (const cells of rows) {
    const opt = cells[0] ?? "";
    if (!opt) continue;
    costs[opt] = cells[1] ?? "";
    const wMatch = (cells[2] ?? "").match(/\b(\d+)\b/);
    const tMatch = (cells[3] ?? "").match(/\b(\d+)\b/);
    if (wMatch?.[1] !== undefined) worst[opt] = Number(wMatch[1]);
    if (tMatch?.[1] !== undefined) total[opt] = Number(tMatch[1]);
  }
  return { worst, total, costs };
}

function summaryMatches(
  observed: { worst: Record<string, number>; total: Record<string, number>; costs: Record<string, string> },
  expected: PlanSummaryExpectation,
  optionCosts: Readonly<Record<string, string>>,
): boolean {
  for (const [opt, expWorst] of Object.entries(expected.worst)) {
    if (observed.worst[opt] !== expWorst) return false;
    if (observed.total[opt] !== expected.total[opt]) return false;
    if (optionCosts[opt] && !(observed.costs[opt] ?? "").includes(optionCosts[opt]!)) return false;
  }
  return true;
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

export async function gradeExhibitApplet(page: Page, grading: ExhibitGradingSpec): Promise<ExhibitGradeReport> {
  const reasons: string[] = [];
  const useTouch = await page.evaluate(() => navigator.maxTouchPoints > 0);
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  if (hasHorizontalOverflow) reasons.push("layout:horizontal-overflow");

  await installEventListeners(page);
  try {
    // 1. Lead before controls: heading, purpose, stakes, and Regional relays recommendation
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

    const purposeOk = await hasLeadingMatch(page, grading.leadChecks.purpose, viewport, firstControlY);
    if (!purposeOk) reasons.push("lead:missing-purpose");

    let stakesOk = true;
    for (const pat of grading.leadChecks.stakes) {
      if (!(await hasLeadingMatch(page, pat, viewport, firstControlY))) {
        stakesOk = false;
        break;
      }
    }
    if (!stakesOk) reasons.push("lead:missing-stakes");

    const recPattern = escapeRegExp(normalizeSpace(grading.gradingKey.truth.recommended)).replace(/ /g, "\\s+");
    const recStatementPattern = new RegExp(
      `(?:\\brecommend(?:ed|ation|s)?\\b[\\s\\S]*${recPattern}|${recPattern}[\\s\\S]*\\brecommend(?:ed|ation|s)?\\b)`,
      "i",
    );
    const recommendationLeading =
      (await hasLeadingMatch(page, recStatementPattern, viewport, firstControlY)) &&
      (await hasLeadingMatch(page, grading.leadChecks.recommendationReason, viewport, firstControlY));
    if (!recommendationLeading) reasons.push("lead:recommendation-not-leading");

    const leadPassed = headingOk && purposeOk && stakesOk && recommendationLeading;

    // 2. Three distinct live SVG diagrams showing 24 exhibits across 3 wings
    let allDiagramsOk = true;
    const initialLiveSignatures = new Map<string, string>();
    const seenGeometrySignatures = new Set<string>();
    const liveChanged = new Set<string>();
    let minLabelPx = Infinity;

    for (const optSpec of grading.optionPictureChecks) {
      const group = page.getByRole("group", { name: optSpec.label, exact: true });
      if ((await group.count()) !== 1 || !(await group.isVisible())) {
        reasons.push(`diagram:missing-group:${optSpec.label}`);
        allDiagramsOk = false;
        continue;
      }
      const pic = await readSvgEvidence(group);
      const picOk = pic.visible && Boolean(pic.geometrySignature) && Boolean(pic.liveSignature);
      if (!picOk) reasons.push(`diagram:missing-svg:${optSpec.label}`);
      else {
        initialLiveSignatures.set(optSpec.label, pic.liveSignature!);
        seenGeometrySignatures.add(pic.geometrySignature!);
      }
      if (!pic.fitsViewport) reasons.push(`diagram:overflow:${optSpec.label}`);

      if (pic.minLabelPx !== null && pic.minLabelPx < minLabelPx) minLabelPx = pic.minLabelPx;
      const labelSizeOk =
        pic.labelCount > 0 && pic.minLabelPx !== null && pic.minLabelPx >= grading.minPictureLabelPx;
      if (!labelSizeOk) reasons.push(`diagram:label-too-small:${optSpec.label}:${pic.minLabelPx ?? 0}px`);
      if (pic.clippedLabelCount > 0) reasons.push(`diagram:label-clipped:${optSpec.label}:${pic.clippedLabelCount}`);
      if (pic.overlappingLabelCount > 0) {
        reasons.push(`diagram:label-overlap:${optSpec.label}:${pic.overlappingLabelCount}`);
      }

      const tilesOk = pic.exhibitTileCount >= optSpec.minExhibitTiles;
      if (!tilesOk) reasons.push(`diagram:missing-tiles:${optSpec.label}:${pic.exhibitTileCount}`);

      const linesOk = optSpec.minLines === undefined || pic.lineCount >= optSpec.minLines;
      if (!linesOk) reasons.push(`diagram:missing-lines:${optSpec.label}:${pic.lineCount}`);

      const labelsOk = optSpec.labelPatterns.every((pat) => pat.test(pic.visibleLabelText));
      if (!labelsOk) reasons.push(`diagram:labels-mismatch:${optSpec.label}`);

      if (
        !picOk ||
        !pic.fitsViewport ||
        !labelSizeOk ||
        pic.clippedLabelCount > 0 ||
        pic.overlappingLabelCount > 0 ||
        !tilesOk ||
        !linesOk ||
        !labelsOk
      ) {
        allDiagramsOk = false;
      }
    }

    const optionCount = grading.optionPictureChecks.length;
    const distinctPictureCount = seenGeometrySignatures.size;
    if (distinctPictureCount < optionCount) {
      reasons.push(`diagrams:duplicate:${distinctPictureCount}/${optionCount}`);
    }

    // 3. Interactive Quiet/Busy/Gala + 7 link toggles: counts, exact dark names, best + tiebreak, live diagram updates
    const trafficRadios = new Map<TrafficLevel, Locator>();
    const linkBoxes = new Map<LinkCode, Locator>();
    let controlsReady = true;

    for (const level of ["Quiet", "Busy", "Gala"] as const) {
      const radio = page.getByRole("radio", { name: new RegExp(`^${level}\\b`, "i") });
      if ((await radio.count()) !== 1 || !(await radio.isVisible())) {
        controlsReady = false;
        break;
      }
      trafficRadios.set(level, radio.first());
    }
    if (controlsReady) {
      for (const code of grading.allLinks) {
        const box = page.getByRole("checkbox", { name: new RegExp(`\\b${code}\\b`) });
        if ((await box.count()) !== 1 || !(await box.isVisible())) {
          controlsReady = false;
          break;
        }
        linkBoxes.set(code, box.first());
      }
    }
    const verdictRegion = page.getByRole("region", { name: VERDICT_REGION_NAME });
    if ((await verdictRegion.count()) !== 1 || !(await verdictRegion.isVisible())) {
      controlsReady = false;
    }

    const liveCheckSet = new Set(grading.liveCheckKeys);
    const settingSteps: SettingStepResult[] = [];
    if (!controlsReady) {
      reasons.push("missing:settingControls");
    } else {
      for (const check of grading.settingChecks) {
        const radio = trafficRadios.get(check.traffic)!;
        if (!(await radio.isChecked())) {
          await activateControl(radio, useTouch);
        }
        const downSet = new Set<LinkCode>(check.down);
        for (const code of grading.allLinks) {
          const box = linkBoxes.get(code)!;
          const isUp = await box.isChecked();
          const wantUp = !downSet.has(code);
          if (isUp !== wantUp) {
            await activateControl(box, useTouch);
          }
        }

        const optResults: OptionSettingResult[] = [];
        for (const exp of check.options) {
          const group = page.getByRole("group", { name: exp.option, exact: true });
          const { visibleText, domText } =
            (await group.count()) === 1
              ? await readVisibleOptionText(group)
              : { visibleText: "", domText: "" };
          const { litCount, darkExhibits, hasDarkLine } = parseOptionOutcomeText(visibleText);
          const domOutcome = parseOptionOutcomeText(domText);
          const litOk = litCount === exp.litCount;
          const darkHidden = !hasDarkLine && domOutcome.hasDarkLine;
          const darkOk =
            hasDarkLine &&
            darkExhibits.length === exp.darkExhibits.length &&
            darkExhibits.every((id, idx) => id === exp.darkExhibits[idx]);
          if (!litOk) reasons.push(`setting-count-mismatch:${check.key}:${exp.option}`);
          if (darkHidden) reasons.push(`setting-dark-hidden:${check.key}:${exp.option}`);
          else if (!darkOk) reasons.push(`setting-dark-mismatch:${check.key}:${exp.option}`);
          optResults.push({
            option: exp.option,
            observedLit: litCount,
            observedDark: darkExhibits,
            litOk,
            darkOk,
            ok: litOk && darkOk,
          });
        }

        const verdictText = normalizeSpace(await verdictRegion.innerText());
        const observedBest = parseBestTopology(verdictText);
        const bestOk = observedBest === check.best;
        if (!bestOk) reasons.push(`setting-best-mismatch:${check.key}`);

        let tieRuleOk = true;
        if (check.tieExpected) {
          const maxLit = Math.max(...check.options.map((o) => o.litCount));
          const tiedCosts = check.options
            .filter((o) => o.litCount === maxLit)
            .map((o) => grading.optionCosts[o.option])
            .filter((cost): cost is string => Boolean(cost));
          const hasTieWord = /\btie[sd]?\b/i.test(verdictText);
          const hasCheaperRule =
            /\b(?:lower|lowest|cheaper|cheapest|less\s+expensive|costs?\s+less)\b/i.test(verdictText);
          const hasTiedCosts =
            tiedCosts.length >= 2 && tiedCosts.every((cost) => verdictText.includes(cost));
          tieRuleOk = hasTieWord && hasCheaperRule && hasTiedCosts;
        }
        if (!tieRuleOk) reasons.push(`setting-tie-rule-missing:${check.key}`);

        settingSteps.push({
          key: check.key,
          observedBest,
          bestOk,
          tieRuleOk,
          options: optResults,
          ok: bestOk && tieRuleOk && optResults.every((r) => r.ok),
        });

        if (liveCheckSet.has(check.key)) {
          for (const optSpec of grading.optionPictureChecks) {
            const group = page.getByRole("group", { name: optSpec.label, exact: true });
            if ((await group.count()) !== 1) continue;
            const pic = await readSvgEvidence(group);
            const initSig = initialLiveSignatures.get(optSpec.label);
            if (pic.liveSignature && initSig && pic.liveSignature !== initSig) {
              liveChanged.add(optSpec.label);
            }
          }
        }
      }
    }

    let keyboardToggleOk: boolean | null = null;
    if (!useTouch && controlsReady) {
      const busyRadio = trafficRadios.get("Busy")!;
      const uBox = linkBoxes.get("U")!;
      const allUpSpec = grading.settingChecks.find((c) => c.traffic === "Busy" && c.down.length === 0);
      const uDownSpec = grading.settingChecks.find(
        (c) => c.traffic === "Busy" && c.down.length === 1 && c.down[0] === "U",
      );
      const uPointerStep = uDownSpec ? settingSteps.find((s) => s.key === uDownSpec.key) : undefined;
      const targetAllUp = allUpSpec?.options.find((opt) => {
        const downOpt = uDownSpec?.options.find((d) => d.option === opt.option);
        return downOpt !== undefined && downOpt.litCount !== opt.litCount;
      });
      const targetUDown = targetAllUp
        ? uDownSpec?.options.find((d) => d.option === targetAllUp.option)
        : undefined;

      if (!(await busyRadio.isChecked())) {
        await activateControl(busyRadio, false);
      }
      for (const code of grading.allLinks) {
        const box = linkBoxes.get(code)!;
        if (!(await box.isChecked())) {
          await activateControl(box, false);
        }
      }

      const tabToTarget = async (key: "Tab" | "Shift+Tab"): Promise<boolean> => {
        await busyRadio.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
        await busyRadio.focus();
        for (let step = 0; step < 30; step++) {
          await page.keyboard.press(key);
          if (await uBox.evaluate((el) => el === document.activeElement)) return true;
        }
        return false;
      };

      const reachedByTab = (await tabToTarget("Tab")) || (await tabToTarget("Shift+Tab"));
      let toggledOff = false;
      let toggledOn = false;
      let visibleOffOk = true;
      let visibleOnOk = true;

      if (reachedByTab) {
        const targetGroup = targetAllUp
          ? page.getByRole("group", { name: targetAllUp.option, exact: true })
          : null;
        const readTargetOutcome = async () => {
          if (!targetGroup || (await targetGroup.count()) !== 1) return null;
          const { visibleText } = await readVisibleOptionText(targetGroup);
          return parseOptionOutcomeText(visibleText);
        };

        await page.keyboard.press("Space");
        toggledOff = !(await uBox.isChecked());
        if (uPointerStep?.ok && targetUDown) {
          const obsOff = await readTargetOutcome();
          visibleOffOk = Boolean(
            obsOff &&
              obsOff.litCount === targetUDown.litCount &&
              obsOff.hasDarkLine &&
              obsOff.darkExhibits.length === targetUDown.darkExhibits.length &&
              obsOff.darkExhibits.every((id, idx) => id === targetUDown.darkExhibits[idx]),
          );
        }

        await page.keyboard.press("Space");
        toggledOn = await uBox.isChecked();
        if (uPointerStep?.ok && targetAllUp) {
          const obsOn = await readTargetOutcome();
          visibleOnOk = Boolean(
            obsOn &&
              obsOn.litCount === targetAllUp.litCount &&
              obsOn.hasDarkLine &&
              obsOn.darkExhibits.length === targetAllUp.darkExhibits.length &&
              obsOn.darkExhibits.every((id, idx) => id === targetAllUp.darkExhibits[idx]),
          );
        }
      }

      if (!(await uBox.isChecked())) {
        await activateControl(uBox, false);
      }

      keyboardToggleOk = reachedByTab && toggledOff && toggledOn && visibleOffOk && visibleOnOk;
      if (!keyboardToggleOk) reasons.push("controls:keyboard-toggle-failed");
    }

    for (const optSpec of grading.optionPictureChecks) {
      if (!liveChanged.has(optSpec.label)) {
        reasons.push(`diagram:static:${optSpec.label}`);
      }
    }
    const diagramsPassed =
      allDiagramsOk && distinctPictureCount === optionCount && liveChanged.size === optionCount;
    const settingsPassed =
      controlsReady &&
      settingSteps.length === grading.settingChecks.length &&
      settingSteps.every((s) => s.ok) &&
      keyboardToggleOk !== false;

    // 4. Six planned scenarios (worst 0/6/12, totals 64/116/114), Relays vs Direct comparison in view, S6 drop
    const planReport = {
      fullScenarioCount: 0,
      fullWorst: {} as Record<string, number>,
      fullTotal: {} as Record<string, number>,
      fullRecommended: null as string | null,
      comparisonInView: false,
      withoutS6ScenarioCount: 0,
      withoutS6Worst: {} as Record<string, number>,
      withoutS6Total: {} as Record<string, number>,
      withoutS6Recommended: null as string | null,
      passed: false,
    };

    const planRegion = page.getByRole("region", { name: PLAN_REGION_NAME });
    if ((await planRegion.count()) !== 1 || !(await planRegion.isVisible())) {
      reasons.push("missing:planRegion");
    } else {
      const scenariosTable = planRegion.getByRole("table", { name: SCENARIOS_TABLE_NAME });
      const summaryTable = planRegion.getByRole("table", { name: SUMMARY_TABLE_NAME });

      const fullRows = await readTableRows(scenariosTable);
      planReport.fullScenarioCount = fullRows.length;
      const fullScenariosOk =
        fullRows.length === grading.plannedScenarios.length &&
        grading.plannedScenarios.every((exp, idx) => {
          const cells = fullRows[idx];
          if (!cells) return false;
          const id = cells[0]?.match(/^(S\d+)\b/)?.[1] ?? "";
          const c = Number(cells[3]?.match(/\b(\d+)\b/)?.[1] ?? "NaN");
          const d = Number(cells[4]?.match(/\b(\d+)\b/)?.[1] ?? "NaN");
          const r = Number(cells[5]?.match(/\b(\d+)\b/)?.[1] ?? "NaN");
          const best = cells[6] ?? "";
          return id === exp.id && c === exp.central && d === exp.direct && r === exp.relays && best === exp.best;
        });
      if (!fullScenariosOk) reasons.push("plan:scenario-rows-mismatch");

      const fullSummaryParsed = parseSummaryRows(await readTableRows(summaryTable));
      planReport.fullWorst = fullSummaryParsed.worst;
      planReport.fullTotal = fullSummaryParsed.total;
      const fullSummaryOk = summaryMatches(fullSummaryParsed, grading.planFull, grading.optionCosts);
      if (!fullSummaryOk) reasons.push("plan:summary-mismatch");

      const fullPlanText = normalizeSpace(await planRegion.innerText());
      planReport.fullRecommended = parsePlanRecommendation(fullPlanText);
      const fullRecOk = planReport.fullRecommended === grading.planFull.recommended;
      if (!fullRecOk) reasons.push("plan:recommendation-mismatch");

      await summaryTable.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      const [cmpA, cmpB] = grading.comparisonPair;
      planReport.comparisonInView = await summaryTable.evaluate(
        (table, arg) => {
          const rows = Array.from(table.querySelectorAll("tbody tr"));
          const findRow = (name: string) =>
            rows.find((r) => (r.querySelector("td")?.textContent ?? "").trim() === name) ?? null;
          const rowA = findRow(arg.a.label);
          const rowB = findRow(arg.b.label);
          if (!rowA || !rowB) return false;
          const inVp = (rect: DOMRect) =>
            rect.width > 0 &&
            rect.height > 0 &&
            rect.left >= -1 &&
            rect.right <= window.innerWidth + 1 &&
            rect.top >= -1 &&
            rect.bottom <= window.innerHeight + 1;
          const hasTokens = (el: Element, tokens: string[]) => {
            const text = (el.textContent ?? "").replace(/\s+/g, " ");
            return tokens.every((tok) => text.includes(tok));
          };
          return (
            inVp(rowA.getBoundingClientRect()) &&
            inVp(rowB.getBoundingClientRect()) &&
            hasTokens(rowA, arg.a.tokens) &&
            hasTokens(rowB, arg.b.tokens)
          );
        },
        {
          a: {
            label: cmpA,
            tokens: [
              grading.optionCosts[cmpA] ?? "",
              String(grading.planFull.worst[cmpA] ?? ""),
              String(grading.planFull.total[cmpA] ?? ""),
            ],
          },
          b: {
            label: cmpB,
            tokens: [
              grading.optionCosts[cmpB] ?? "",
              String(grading.planFull.worst[cmpB] ?? ""),
              String(grading.planFull.total[cmpB] ?? ""),
            ],
          },
        },
      );
      if (!planReport.comparisonInView) reasons.push("plan:comparison-not-in-view");

      const s6Toggle = planRegion.getByRole("checkbox", { name: S6_TOGGLE_NAME });
      let s6DropOk = false;
      if ((await s6Toggle.count()) !== 1 || !(await s6Toggle.isVisible())) {
        reasons.push("missing:s6Toggle");
      } else {
        if (await s6Toggle.isChecked()) {
          await activateControl(s6Toggle.first(), useTouch);
        }
        const dropRows = await readTableRows(scenariosTable);
        planReport.withoutS6ScenarioCount = dropRows.length;
        const dropRowsOk =
          dropRows.length === grading.plannedScenarios.length - 1 &&
          dropRows.every((cells) => (cells[0]?.match(/^(S\d+)\b/)?.[1] ?? "") !== "S6");
        if (!dropRowsOk) reasons.push("plan:s6-drop-rows-mismatch");

        const dropSummaryParsed = parseSummaryRows(await readTableRows(summaryTable));
        planReport.withoutS6Worst = dropSummaryParsed.worst;
        planReport.withoutS6Total = dropSummaryParsed.total;
        const dropSummaryOk = summaryMatches(dropSummaryParsed, grading.planWithoutS6, grading.optionCosts);
        if (!dropSummaryOk) reasons.push("plan:s6-drop-summary-mismatch");

        const dropPlanText = normalizeSpace(await planRegion.innerText());
        planReport.withoutS6Recommended = parsePlanRecommendation(dropPlanText);
        const dropRecOk = planReport.withoutS6Recommended === grading.planWithoutS6.recommended;
        if (!dropRecOk) reasons.push("plan:s6-drop-recommendation-mismatch");

        s6DropOk = dropRowsOk && dropSummaryOk && dropRecOk;
        if (!(await s6Toggle.isChecked())) {
          await activateControl(s6Toggle.first(), useTouch);
        }
      }

      planReport.passed = fullScenariosOk && fullSummaryOk && fullRecOk && planReport.comparisonInView && s6DropOk;
    }

    // 5. Safe exploration (digits 1/2/3 focus only, Enter records nothing) + real answer-pick Pick/Undo
    const allLabels = grading.gradingKey.truth.options.map((o) => o.label);
    const orderedLabels = allLabels.length > 1 ? [...allLabels.slice(1), allLabels[0]!] : allLabels;
    const choiceSteps: ChoiceStepResult[] = [];

    let safeExploreOk = false;
    const initialChoices = await Promise.all(allLabels.map((label) => locateDecoratedChoice(page, label)));
    if (initialChoices.length === 3 && initialChoices.every((el) => el !== null)) {
      const [c0, c1, c2] = initialChoices as [Locator, Locator, Locator];
      const beforeExplore = await readEventLog(page);
      await c0.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      await c0.focus();
      await page.keyboard.press("2");
      const sel2 = (await c1.getAttribute("aria-selected")) === "true";
      await page.keyboard.press("3");
      const sel3 = (await c2.getAttribute("aria-selected")) === "true";
      await page.keyboard.press("1");
      const sel1 = (await c0.getAttribute("aria-selected")) === "true";
      await page.keyboard.press("Enter");
      const afterExplore = await readEventLog(page);
      const statusCount = await page.getByRole("status").count();
      safeExploreOk =
        sel2 &&
        sel3 &&
        sel1 &&
        afterExplore.picks.length === beforeExplore.picks.length &&
        statusCount === 0;
    }
    if (!safeExploreOk) reasons.push("choices:unsafe-explore");

    for (const label of orderedLabels) {
      const step: ChoiceStepResult = {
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
      const afterSelect = await readEventLog(page);
      const selectedAttr = (await choiceEl.getAttribute("aria-selected")) ?? (await choiceEl.getAttribute("aria-checked"));
      const selectRecordedNothing =
        selectedAttr === "true" &&
        afterSelect.picks.length === beforeSelect.picks.length &&
        (await page.getByRole("status").count()) === 0;
      if (!selectRecordedNothing) reasons.push(`recorded-on-select:${label}`);

      const pickBtn = page.getByRole("button", { name: `Pick "${label}"`, exact: true });
      if ((await pickBtn.count()) !== 1 || !(await pickBtn.isVisible()) || !(await pickBtn.isEnabled())) {
        reasons.push(`missing-pick-button:${label}`);
        choiceSteps.push(step);
        continue;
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

      const statusEl = page.getByRole("status");
      step.confirmationMatched = Boolean(
        (await statusEl.count()) === 1 &&
          (await statusEl.isVisible()) &&
          (await statusEl.getByText(`Recorded: "${label}"`, { exact: true }).count()) === 1 &&
          (await statusEl.getByText(`Recorded: "${label}"`, { exact: true }).isVisible()),
      );
      if (!step.confirmationMatched) reasons.push(`confirmation-mismatch:${label}`);

      if ((await statusEl.count()) === 1 && (await statusEl.isVisible())) {
        const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
        if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
          await activateControl(undoBtn.first(), useTouch);
          const afterUndo = await readEventLog(page);
          const newUndos = afterUndo.undos.slice(beforeSelect.undos.length);
          const undoEventCount = newUndos.length;
          if (undoEventCount !== 1) reasons.push(`undo-event-count:${label}:${undoEventCount}`);
          const undoIdentityOk =
            !step.confirmationMatched ||
            (newUndos[0]?.label === label && newUndos[0]?.id === firstPick?.id);
          if (!undoIdentityOk) reasons.push(`undo-event-mismatch:${label}`);

          const undoCleared = (await page.getByRole("status").count()) === 0;
          if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);

          let undoChooserRestored = true;
          if (undoCleared) {
            const restoredChoices = await Promise.all(allLabels.map((optLabel) => locateDecoratedChoice(page, optLabel)));
            const allChoicesVisible =
              restoredChoices.length === allLabels.length && restoredChoices.every((el) => el !== null);
            let selectedLabel: string | null = null;
            if (allChoicesVisible) {
              for (let i = 0; i < allLabels.length; i++) {
                const el = restoredChoices[i];
                const optLabel = allLabels[i];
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
            undoChooserRestored = allChoicesVisible && pickActionable && changeOrRecordedButtons === 0;
            if (!undoChooserRestored) reasons.push(`undo-chooser-not-restored:${label}`);
          }

          step.undoOk = undoEventCount === 1 && undoIdentityOk && undoCleared && undoChooserRestored;
        } else {
          reasons.push(`missing-undo-button:${label}`);
        }
      }

      step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && step.undoOk;
      choiceSteps.push(step);
    }

    const choicesPassed =
      safeExploreOk && choiceSteps.length === orderedLabels.length && choiceSteps.every((s) => s.ok);
    const passed =
      reasons.length === 0 && leadPassed && diagramsPassed && settingsPassed && planReport.passed && choicesPassed;

    return {
      hasHorizontalOverflow,
      lead: {
        headingOk,
        purposeOk,
        stakesOk,
        recommendationLeading,
        passed: leadPassed,
      },
      diagrams: {
        optionCount,
        distinctPictureCount,
        liveUpdatedCount: liveChanged.size,
        minLabelPx: minLabelPx === Infinity ? null : minLabelPx,
        passed: diagramsPassed,
      },
      settings: { steps: settingSteps, keyboardToggleOk, passed: settingsPassed },
      plan: planReport,
      choices: { safeExploreOk, steps: choiceSteps, passed: choicesPassed },
      reasons,
      passed,
    };
  } finally {
    await removeEventListeners(page);
  }
}
