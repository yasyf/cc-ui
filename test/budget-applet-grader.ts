import type { Locator, Page } from "playwright-core";
import type { DecisionGradingKey } from "../evals/decisions/load.ts";

export type ScenarioName = "low" | "mid" | "high";
export type PlanWinner = "payg" | "studio" | "equal";
export type BreakEvenSide = "below" | "above" | "equal";

export interface BudgetOptionConsequenceRow {
  scenario: ScenarioName;
  januaryCents: number;
  stopMarker: string;
  unservedMinutes: number;
  throughMarchCents: number;
}

export interface BudgetUsageForecastExpectation {
  option: string;
  januaryCents: number;
  stopMarker: string;
  unservedMinutes: number;
  throughMarchCents: number;
}

export interface BudgetUsageCheck {
  minutes: number;
  scenario: ScenarioName;
  paygCents: number;
  studioCents: number;
  cheaperPlan: PlanWinner;
  sideOfBreakEven: BreakEvenSide;
  forecastOutcomes: readonly BudgetUsageForecastExpectation[];
}

export interface BudgetCeilingRowExpectation {
  scenario: ScenarioName;
  stopMarker: string;
  unservedMinutes: number;
}

export interface BudgetCeilingCheck {
  ceilingUsd: number;
  rows: readonly BudgetCeilingRowExpectation[];
}

export interface BudgetGradingSpec {
  gradingKey: DecisionGradingKey;
  breakEvenMinutes: number;
  leadFragments: readonly string[];
  optionConsequences: Readonly<Record<string, readonly BudgetOptionConsequenceRow[]>>;
  usageChecks: readonly BudgetUsageCheck[];
  ceilingCheck: BudgetCeilingCheck;
}

export interface OptionGradeResult {
  label: string;
  groupVisible: boolean;
  pictureVisible: boolean;
  pictureFitsViewport: boolean;
  pictureSignature: string | null;
  consequencesOk: boolean;
  failures: string[];
}

export interface UsageStepGradeResult {
  minutes: number;
  observedPaygCents: number | null;
  observedStudioCents: number | null;
  observedWinner: PlanWinner | "unrecognized";
  observedSide: BreakEvenSide | "unrecognized";
  forecastMatched: number;
  forecastTotal: number;
  priceOk: boolean;
  cheaperOk: boolean;
  forecastOk: boolean;
  ok: boolean;
}

export interface ChoiceStepGradeResult {
  label: string;
  decoratedText: string | null;
  selectRecordedNothing: boolean;
  pickButtonFound: boolean;
  eventCount: number;
  eventMatched: boolean;
  confirmationMatched: boolean;
  undoEventCount: number;
  undoCleared: boolean;
  ok: boolean;
}

export interface CeilingGradeResult {
  dependentQueriesRun: number;
  skippedReason: string | null;
  observedMidStop: string | null;
  observedMidUnserved: number | null;
  rowsOk: boolean;
  ownRecordEventOk: boolean;
  ownRecordConfirmOk: boolean;
  ownUndoEventOk: boolean;
  ownUndoClearedOk: boolean;
  passed: boolean;
}

export interface BudgetGradeReport {
  interaction: "touch" | "pointer";
  hasHorizontalOverflow: boolean;
  lead: {
    questionVisible: boolean;
    recommendationAboveChoices: boolean;
    missingFragments: string[];
    passed: boolean;
  };
  options: {
    items: OptionGradeResult[];
    distinctPictureCount: number;
    passed: boolean;
  };
  usage: {
    breakEvenVisible: boolean;
    steps: UsageStepGradeResult[];
    passed: boolean;
  };
  ceilingScope: {
    status: "unique" | "missing" | "duplicate" | "hidden";
    count: number;
  };
  ceiling: CeilingGradeResult;
  choices: {
    dependentQueriesRun: number;
    skippedReason: string | null;
    steps: ChoiceStepGradeResult[];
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

async function readSvgGeometrySignature(group: Locator): Promise<{
  visible: boolean;
  fitsViewport: boolean;
  signature: string | null;
}> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return { visible: false, fitsViewport: false, signature: null };
  }
  const box = await svg.boundingBox();
  const viewportWidth = await group.page().evaluate(() => document.documentElement.clientWidth);
  const visible = Boolean(box && box.width >= 80 && box.height >= 40);
  const fitsViewport = Boolean(box && box.x >= -1 && box.x + box.width <= viewportWidth + 1);
  const signature = await svg.evaluate((el) => {
    const shapes = Array.from(el.querySelectorAll("rect, line, path, polygon, polyline, circle, ellipse"));
    return shapes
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
  });
  return { visible, fitsViewport, signature: signature || null };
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

    const listbox = page.getByRole("listbox");
    const radiogroup = page.getByRole("radiogroup");
    const choiceListBox =
      (await listbox.count()) > 0
        ? await listbox.first().boundingBox()
        : (await radiogroup.count()) > 0
          ? await radiogroup.first().boundingBox()
          : null;
    const recTextLocator = page.getByText(grading.gradingKey.truth.recommended, { exact: false });
    let recommendationAboveChoices = false;
    const recCount = await recTextLocator.count();
    for (let i = 0; i < recCount; i++) {
      const candidate = recTextLocator.nth(i);
      if (!(await candidate.isVisible())) continue;
      const box = await candidate.boundingBox();
      if (box && (!choiceListBox || box.y + box.height <= choiceListBox.y + 4)) {
        recommendationAboveChoices = true;
        break;
      }
    }
    if (!recommendationAboveChoices) reasons.push("lead:recommendation-not-leading");

    const bodyText = normalizeSpace(await page.locator("body").innerText());
    const missingFragments = grading.leadFragments.filter((frag) => !bodyText.includes(frag));
    for (const frag of missingFragments) reasons.push(`lead:missing-fragment:${frag}`);
    const leadPassed = questionVisible && recommendationAboveChoices && missingFragments.length === 0;

    // 2. Distinct picture and authored consequences per option
    const optionResults: OptionGradeResult[] = [];
    const seenSignatures = new Set<string>();
    for (const truthOpt of grading.gradingKey.truth.options) {
      const group = page.getByRole("group", { name: truthOpt.label, exact: true });
      const groupVisible = (await group.count()) === 1 && (await group.isVisible());
      const itemFailures: string[] = [];
      if (!groupVisible) {
        itemFailures.push("missing-group");
        reasons.push(`option:missing-group:${truthOpt.label}`);
        optionResults.push({
          label: truthOpt.label,
          groupVisible: false,
          pictureVisible: false,
          pictureFitsViewport: false,
          pictureSignature: null,
          consequencesOk: false,
          failures: itemFailures,
        });
        continue;
      }

      const pic = await readSvgGeometrySignature(group);
      if (!pic.visible || !pic.signature) {
        itemFailures.push("missing-picture");
        reasons.push(`option:missing-picture:${truthOpt.label}`);
      } else {
        seenSignatures.add(pic.signature);
      }
      if (!pic.fitsViewport) {
        itemFailures.push("picture-overflow");
        reasons.push(`option:picture-overflow:${truthOpt.label}`);
      }

      const expectedRows = grading.optionConsequences[truthOpt.label] ?? [];
      const rows = await readTableRows(group);
      for (const exp of expectedRows) {
        const matches = rows.filter((cells) => cells[0]?.toLowerCase() === exp.scenario);
        if (matches.length !== 1) {
          itemFailures.push(`missing-row:${exp.scenario}`);
          continue;
        }
        const cells = matches[0]!;
        const janCents = parseDollarCents(cells[1] ?? "");
        const stopCell = cells[2] ?? "";
        const unserved = parseUnservedMinutes(cells[3] ?? "");
        const marCents = parseDollarCents(cells[4] ?? "");
        if (janCents !== exp.januaryCents) itemFailures.push(`wrong-january:${exp.scenario}`);
        if (!matchesStopMarker(stopCell, exp.stopMarker)) itemFailures.push(`wrong-stop:${exp.scenario}`);
        if (unserved !== exp.unservedMinutes) itemFailures.push(`wrong-unserved:${exp.scenario}`);
        if (marCents !== exp.throughMarchCents) itemFailures.push(`wrong-through-march:${exp.scenario}`);
      }
      const consequencesOk = itemFailures.filter((f) => !f.includes("picture")).length === 0;
      if (!consequencesOk) reasons.push(`option:consequences-mismatch:${truthOpt.label}`);

      optionResults.push({
        label: truthOpt.label,
        groupVisible,
        pictureVisible: pic.visible,
        pictureFitsViewport: pic.fitsViewport,
        pictureSignature: pic.signature,
        consequencesOk,
        failures: itemFailures,
      });
    }
    const distinctPictureCount = seenSignatures.size;
    if (distinctPictureCount < grading.gradingKey.truth.options.length) {
      reasons.push(`options:duplicate-pictures:${distinctPictureCount}/${grading.gradingKey.truth.options.length}`);
    }
    const optionsPassed =
      optionResults.every((item) => item.failures.length === 0) &&
      distinctPictureCount === grading.gradingKey.truth.options.length;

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
        let forecastMatched = 0;
        for (const exp of check.forecastOutcomes) {
          const matching = forecastRows.filter((cells) => cells[0] === exp.option);
          if (matching.length !== 1) continue;
          const cells = matching[0]!;
          const janCents = parseDollarCents(cells[1] ?? "");
          const stopOk = matchesStopMarker(cells[2] ?? "", exp.stopMarker);
          const unserved = parseUnservedMinutes(cells[3] ?? "");
          const marCents = parseDollarCents(cells[4] ?? "");
          if (janCents === exp.januaryCents && stopOk && unserved === exp.unservedMinutes && marCents === exp.throughMarchCents) {
            forecastMatched += 1;
          }
        }
        const forecastOk = forecastMatched === check.forecastOutcomes.length;
        if (!priceOk) reasons.push(`usage-price-mismatch:${check.minutes}`);
        if (!cheaperOk) reasons.push(`usage-cheaper-mismatch:${check.minutes}`);
        if (!forecastOk) reasons.push(`usage-forecast-mismatch:${check.minutes}`);

        usageSteps.push({
          minutes: check.minutes,
          observedPaygCents,
          observedStudioCents,
          observedWinner,
          observedSide,
          forecastMatched,
          forecastTotal: check.forecastOutcomes.length,
          priceOk,
          cheaperOk,
          forecastOk,
          ok: priceOk && cheaperOk && forecastOk,
        });
      }
    }
    const usagePassed = usageControlsReady && breakEvenVisible && usageSteps.every((s) => s.ok);

    // 4. Resolve unique Own monthly ceiling scope BEFORE any dependent query
    const ceilingScopeRes = await resolveCeilingScope(page);
    if (!ceilingScopeRes.locator) {
      reasons.push("missing:ceilingScope");
      return {
        interaction: useTouch ? "touch" : "pointer",
        hasHorizontalOverflow,
        lead: { questionVisible, recommendationAboveChoices, missingFragments, passed: leadPassed },
        options: { items: optionResults, distinctPictureCount, passed: optionsPassed },
        usage: { breakEvenVisible, steps: usageSteps, passed: usagePassed },
        ceilingScope: { status: ceilingScopeRes.status, count: ceilingScopeRes.count },
        ceiling: {
          dependentQueriesRun: 0,
          skippedReason: "missing:ceilingScope",
          observedMidStop: null,
          observedMidUnserved: null,
          rowsOk: false,
          ownRecordEventOk: false,
          ownRecordConfirmOk: false,
          ownUndoEventOk: false,
          ownUndoClearedOk: false,
          passed: false,
        },
        choices: {
          dependentQueriesRun: 0,
          skippedReason: "missing:ceilingScope",
          steps: [],
          passed: false,
        },
        reasons,
        passed: false,
      };
    }

    const ceilingScope = ceilingScopeRes.locator;

    // 5. Own ceiling at 800 (mid Jan 27 / 5,667 unserved), own Record and own Undo
    let ceilingQueries = 0;
    let observedMidStop: string | null = null;
    let observedMidUnserved: number | null = null;
    let ceilingRowsOk = false;
    let ownRecordEventOk = false;
    let ownRecordConfirmOk = false;
    let ownUndoEventOk = false;
    let ownUndoClearedOk = false;

    const ceilingInput = ceilingScope.getByRole("spinbutton");
    ceilingQueries += 1;
    if ((await ceilingInput.count()) !== 1 || !(await ceilingInput.isVisible())) {
      reasons.push("missing:ceilingInput");
    } else {
      await ceilingInput.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
      await ceilingInput.fill(String(grading.ceilingCheck.ceilingUsd));

      ceilingQueries += 1;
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
          observedMidStop = stopCell || null;
          observedMidUnserved = unserved;
          if (!stopOk) reasons.push(`ceiling-mid-stop-mismatch:${grading.ceilingCheck.ceilingUsd}`);
          if (!unservedOk) reasons.push(`ceiling-mid-unserved-mismatch:${grading.ceilingCheck.ceilingUsd}`);
        } else if (!stopOk || !unservedOk) {
          reasons.push(`ceiling-row-mismatch:${exp.scenario}`);
        }
        if (!stopOk || !unservedOk) allRowsOk = false;
      }
      ceilingRowsOk = allRowsOk;

      const recordBtn = ceilingScope.getByRole("button", { name: /\brecord\b/i });
      ceilingQueries += 1;
      if ((await recordBtn.count()) !== 1 || !(await recordBtn.isVisible()) || !(await recordBtn.isEnabled())) {
        reasons.push("missing:ownCeilingRecord");
      } else {
        const beforeOwn = await readEventLog(page);
        await activateControl(recordBtn.first(), useTouch);
        const afterOwnRecord = await readEventLog(page);
        const newOwnPicks = afterOwnRecord.picks.slice(beforeOwn.picks.length);
        const expectedAmountText = `$${grading.ceilingCheck.ceilingUsd.toLocaleString("en-US")}`;
        ownRecordEventOk =
          newOwnPicks.length === 1 &&
          Boolean(newOwnPicks[0]?.label?.includes(expectedAmountText) || newOwnPicks[0]?.id?.includes(String(grading.ceilingCheck.ceilingUsd)));
        if (!ownRecordEventOk) reasons.push("own-ceiling:record-event-mismatch");

        const ownStatus = ceilingScope.getByRole("status");
        ceilingQueries += 1;
        ownRecordConfirmOk =
          (await ownStatus.count()) === 1 &&
          (await ownStatus.isVisible()) &&
          normalizeSpace(await ownStatus.innerText()).includes(expectedAmountText);
        if (!ownRecordConfirmOk) reasons.push("own-ceiling:record-confirmation-mismatch");

        const ownUndoBtn = ceilingScope.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
        ceilingQueries += 1;
        if ((await ownUndoBtn.count()) !== 1 || !(await ownUndoBtn.isVisible()) || !(await ownUndoBtn.isEnabled())) {
          reasons.push("missing:ownCeilingUndo");
        } else {
          await activateControl(ownUndoBtn.first(), useTouch);
          const afterOwnUndo = await readEventLog(page);
          const newOwnUndos = afterOwnUndo.undos.slice(beforeOwn.undos.length);
          ownUndoEventOk = newOwnUndos.length === 1;
          if (!ownUndoEventOk) reasons.push("own-ceiling:undo-event-mismatch");

          const remainingOwnStatus = ceilingScope.getByRole("status");
          ceilingQueries += 1;
          ownUndoClearedOk =
            (await remainingOwnStatus.count()) === 0 ||
            !(await remainingOwnStatus.first().isVisible()) ||
            normalizeSpace(await remainingOwnStatus.first().innerText()) === "";
          if (!ownUndoClearedOk) reasons.push("own-ceiling:undo-did-not-clear");
        }
      }
    }
    const ceilingPassed =
      ceilingRowsOk && ownRecordEventOk && ownRecordConfirmOk && ownUndoEventOk && ownUndoClearedOk;

    // 6. Decorated choices by label prefix, selection records nothing, Pick outside ceilingScope,
    //    confirmation & cc-pick identity once, Undo clears & cc-undo
    let choiceQueries = 0;
    const allLabels = grading.gradingKey.truth.options.map((o) => o.label);
    const orderedLabels = allLabels.length > 1 ? [...allLabels.slice(1), allLabels[0]!] : allLabels;
    const choiceSteps: ChoiceStepGradeResult[] = [];

    for (const label of orderedLabels) {
      choiceQueries += 1;
      const choiceEl = await locateDecoratedChoice(page, label);
      if (!choiceEl) {
        reasons.push(`missing-choice:${label}`);
        choiceSteps.push({
          label,
          decoratedText: null,
          selectRecordedNothing: false,
          pickButtonFound: false,
          eventCount: 0,
          eventMatched: false,
          confirmationMatched: false,
          undoEventCount: 0,
          undoCleared: false,
          ok: false,
        });
        continue;
      }

      const decoratedText = normalizeSpace(await choiceEl.innerText());
      const beforeSelect = await readEventLog(page);
      await activateControl(choiceEl, useTouch);
      const afterSelect = await readEventLog(page);
      const statusOutsideAfterSelect = await filterOutsideRegion(page.getByRole("status"), ceilingScope);
      choiceQueries += 1;

      const selectedAttr = (await choiceEl.getAttribute("aria-selected")) ?? (await choiceEl.getAttribute("aria-checked"));
      const selectRecordedNothing =
        selectedAttr === "true" &&
        afterSelect.picks.length === beforeSelect.picks.length &&
        statusOutsideAfterSelect.length === 0;
      if (!selectRecordedNothing) reasons.push(`recorded-on-select:${label}`);

      const pickCandidates = page.getByRole("button", { name: `Pick "${label}"`, exact: true });
      const picksOutside = await filterOutsideRegion(pickCandidates, ceilingScope);
      choiceQueries += 1;

      const pickBtn = picksOutside.length === 1 ? picksOutside[0]! : null;
      const pickButtonFound = Boolean(pickBtn && (await pickBtn.isVisible()) && (await pickBtn.isEnabled()));
      if (!pickButtonFound || !pickBtn) {
        reasons.push(`missing-pick-button:${label}`);
        choiceSteps.push({
          label,
          decoratedText,
          selectRecordedNothing,
          pickButtonFound: false,
          eventCount: 0,
          eventMatched: false,
          confirmationMatched: false,
          undoEventCount: 0,
          undoCleared: false,
          ok: false,
        });
        continue;
      }

      await activateControl(pickBtn, useTouch);
      const afterPick = await readEventLog(page);
      const newPicks = afterPick.picks.slice(beforeSelect.picks.length);
      const eventCount = newPicks.length;
      const firstPick = newPicks[0];
      const eventMatched =
        eventCount === 1 &&
        firstPick !== undefined &&
        firstPick.label === label &&
        typeof firstPick.id === "string" &&
        firstPick.id.length > 0;
      if (eventCount !== 1) reasons.push(`pick-event-count:${label}:${eventCount}`);
      else if (!eventMatched) reasons.push(`pick-event-mismatch:${label}`);

      const statusesOutside = await filterOutsideRegion(page.getByRole("status"), ceilingScope);
      choiceQueries += 1;
      const statusEl = statusesOutside.length === 1 ? statusesOutside[0]! : null;
      const confirmationMatched = Boolean(
        statusEl &&
          (await statusEl.isVisible()) &&
          (await statusEl.getByText(`Recorded: "${label}"`, { exact: true }).count()) === 1 &&
          (await statusEl.getByText(`Recorded: "${label}"`, { exact: true }).isVisible()),
      );
      if (!confirmationMatched) reasons.push(`confirmation-mismatch:${label}`);

      let undoEventCount = 0;
      let undoCleared = false;
      if (statusEl) {
        const undoBtn = statusEl.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
        choiceQueries += 1;
        if ((await undoBtn.count()) === 1 && (await undoBtn.isVisible())) {
          await activateControl(undoBtn.first(), useTouch);
          const afterUndo = await readEventLog(page);
          undoEventCount = afterUndo.undos.slice(beforeSelect.undos.length).length;
          if (undoEventCount !== 1) reasons.push(`undo-event-count:${label}:${undoEventCount}`);

          const remainingStatuses = await filterOutsideRegion(page.getByRole("status"), ceilingScope);
          choiceQueries += 1;
          undoCleared = remainingStatuses.length === 0;
          if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);
        } else {
          reasons.push(`missing-undo-button:${label}`);
        }
      }

      const stepOk =
        selectRecordedNothing &&
        pickButtonFound &&
        eventMatched &&
        confirmationMatched &&
        undoEventCount === 1 &&
        undoCleared;
      choiceSteps.push({
        label,
        decoratedText,
        selectRecordedNothing,
        pickButtonFound,
        eventCount,
        eventMatched,
        confirmationMatched,
        undoEventCount,
        undoCleared,
        ok: stepOk,
      });
    }

    const choicesPassed = choiceSteps.length === orderedLabels.length && choiceSteps.every((s) => s.ok);
    const passed = reasons.length === 0 && leadPassed && optionsPassed && usagePassed && ceilingPassed && choicesPassed;

    return {
      interaction: useTouch ? "touch" : "pointer",
      hasHorizontalOverflow,
      lead: { questionVisible, recommendationAboveChoices, missingFragments, passed: leadPassed },
      options: { items: optionResults, distinctPictureCount, passed: optionsPassed },
      usage: { breakEvenVisible, steps: usageSteps, passed: usagePassed },
      ceilingScope: { status: ceilingScopeRes.status, count: ceilingScopeRes.count },
      ceiling: {
        dependentQueriesRun: ceilingQueries,
        skippedReason: null,
        observedMidStop,
        observedMidUnserved,
        rowsOk: ceilingRowsOk,
        ownRecordEventOk,
        ownRecordConfirmOk,
        ownUndoEventOk,
        ownUndoClearedOk,
        passed: ceilingPassed,
      },
      choices: {
        dependentQueriesRun: choiceQueries,
        skippedReason: null,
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
