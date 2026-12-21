import type { Browser, Locator, Page } from "playwright-core";

export interface RecordedEvent {
  id: string | null;
  label: string | null;
}

export interface GraderEventLog {
  picks: RecordedEvent[];
  undos: RecordedEvent[];
}

export interface SvgRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface SvgLabelEvidence {
  svg: Locator | null;
  visible: boolean;
  fitsViewport: boolean;
  signature: string | null;
  labelCount: number;
  visibleLabelText: string;
  minLabelPx: number | null;
  clippedLabelCount: number;
  overlappingLabelCount: number;
  labelRects: SvgRect[];
  viewBoxWidth: number;
}

export interface ChoiceStepGradeResult {
  eventMatched: boolean;
  confirmationMatched: boolean;
  undoOk: boolean;
  ok: boolean;
}

export const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const normalizeSpace = (value: string) => value.replace(/\s+/g, " ").trim();

export function recommendationStatementPattern(recommended: string): RegExp {
  const recPattern = escapeRegExp(normalizeSpace(recommended)).replace(/ /g, "\\s+");
  return new RegExp(
    `(?:\\brecommend(?:ed|ation|s)?\\b[\\s\\S]*${recPattern}|${recPattern}[\\s\\S]*\\brecommend(?:ed|ation|s)?\\b)`,
    "i",
  );
}

export async function activateControl(control: Locator, useTouch: boolean): Promise<void> {
  await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (useTouch) await control.tap();
  else await control.click();
}

export async function installEventListeners(page: Page): Promise<void> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.appletGrader.events");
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

export async function readEventLog(page: Page): Promise<GraderEventLog> {
  return page.evaluate(() => {
    const sym = Symbol.for("cc.ui.appletGrader.events");
    const doc = document as unknown as Record<symbol, GraderEventLog | undefined>;
    const log = doc[sym];
    if (!log) return { picks: [], undos: [] };
    return {
      picks: log.picks.map(({ id, label }) => ({ id, label })),
      undos: log.undos.map(({ id, label }) => ({ id, label })),
    };
  });
}

export async function removeEventListeners(page: Page): Promise<void> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.appletGrader.events");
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

export async function readTableRows(container: Locator): Promise<string[][]> {
  const rows = container.locator("tbody tr");
  const count = await rows.count();
  const parsed: string[][] = [];
  for (let i = 0; i < count; i++) {
    const cells = await rows.nth(i).locator("td").allInnerTexts();
    if (cells.length > 0) parsed.push(cells.map(normalizeSpace));
  }
  return parsed;
}

export async function readFirstOptionY(page: Page, optionLabels: readonly string[]): Promise<number | null> {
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
  for (const label of optionLabels) {
    const group = page.getByRole("group", { name: label, exact: true });
    if ((await group.count()) === 1 && (await group.isVisible())) {
      const groupBox = await group.boundingBox();
      if (groupBox) optionTops.push(groupBox.y);
    }
  }
  return optionTops.length > 0 ? Math.min(...optionTops) : null;
}

export async function hasLeadingMatch(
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

export async function readSvgLabelEvidence(group: Locator): Promise<SvgLabelEvidence> {
  const svg = group.locator("svg").first();
  if ((await group.locator("svg").count()) === 0 || !(await svg.isVisible())) {
    return {
      svg: null,
      visible: false,
      fitsViewport: false,
      signature: null,
      labelCount: 0,
      visibleLabelText: "",
      minLabelPx: null,
      clippedLabelCount: 0,
      overlappingLabelCount: 0,
      labelRects: [],
      viewBoxWidth: 1,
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

    return {
      signature: signature || null,
      labelCount: labelParts.length,
      visibleLabelText: labelParts.join(" "),
      minLabelPx: minFont === Infinity ? null : Math.round(minFont * 10) / 10,
      clippedLabelCount,
      overlappingLabelCount,
      labelRects: textRects,
      viewBoxWidth: vbWidth,
    };
  });

  return { svg, visible, fitsViewport, ...metrics };
}

export async function locateDecoratedChoice(page: Page, label: string): Promise<Locator | null> {
  const pattern = new RegExp(`^${escapeRegExp(normalizeSpace(label))}(?:\\s|$)`);
  const options = page.getByRole("option", { name: pattern });
  const radios = page.getByRole("radio", { name: pattern });
  const [optCount, radioCount] = await Promise.all([options.count(), radios.count()]);
  if (optCount + radioCount !== 1) return null;
  const control = optCount === 1 ? options.first() : radios.first();
  return (await control.isVisible()) ? control : null;
}

export async function gradePickUndoChoices(
  page: Page,
  optionLabels: readonly string[],
  useTouch: boolean,
  reasons: string[],
  afterUndoCleared?: (label: string) => Promise<boolean>,
): Promise<ChoiceStepGradeResult[]> {
  const orderedLabels = optionLabels.length > 1 ? [...optionLabels.slice(1), optionLabels[0]!] : optionLabels;
  const choiceSteps: ChoiceStepGradeResult[] = [];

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

        const undoCleared = (await page.getByRole("status").count()) === 0;
        if (!undoCleared) reasons.push(`undo-did-not-clear:${label}`);
        const afterUndoOk = undoCleared && afterUndoCleared ? await afterUndoCleared(label) : true;
        step.undoOk = undoEventCount === 1 && undoIdentityOk && undoCleared && afterUndoOk;
      } else {
        reasons.push(`missing-undo-button:${label}`);
      }
    }

    step.ok = selectRecordedNothing && step.eventMatched && step.confirmationMatched && step.undoOk;
    choiceSteps.push(step);
  }

  return choiceSteps;
}

export interface IsolatedViewportSpec {
  readonly label: string;
  readonly width: number;
  readonly height: number;
  readonly hasTouch: boolean;
}

export async function runViewportCasesConcurrently<TCase, TReport>(options: {
  browser: Browser;
  viewports: readonly IsolatedViewportSpec[];
  cases: readonly TCase[];
  allowedUrls: ReadonlySet<string>;
  concurrencyPerViewport: number;
  caseUrl: (item: TCase) => string;
  caseName: (item: TCase) => string;
  grade: (page: Page, item: TCase) => Promise<TReport>;
}): Promise<Array<{ viewport: IsolatedViewportSpec; results: Array<{ item: TCase; report: TReport }> }>> {
  if (options.cases.length === 0) {
    return options.viewports.map((viewport) => ({ viewport, results: [] }));
  }
  const workerCount = Math.max(1, Math.min(Math.floor(options.concurrencyPerViewport), options.cases.length));
  let aborted = false;

  const settledViewports = await Promise.allSettled(
    options.viewports.map(async (viewport) => {
      const reports: Array<TReport | undefined> = new Array(options.cases.length);
      let nextIndex = 0;

      const settledWorkers = await Promise.allSettled(
        Array.from({ length: workerCount }, async () => {
          let context: Awaited<ReturnType<Browser["newContext"]>> | null = null;
          try {
            context = await options.browser.newContext({
              viewport: { width: viewport.width, height: viewport.height },
              hasTouch: viewport.hasTouch,
            });
            await context.route("**/*", async (route) => {
              if (options.allowedUrls.has(route.request().url())) {
                await route.continue();
                return;
              }
              await route.abort("blockedbyclient");
            });

            while (!aborted) {
              const idx = nextIndex;
              if (idx >= options.cases.length) break;
              nextIndex += 1;
              const item = options.cases[idx];
              if (item === undefined) break;

              const page = await context.newPage();
              const errors: string[] = [];
              page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
              page.on("console", (msg) => {
                if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
              });

              let caseFailed = false;
              try {
                await page.goto(options.caseUrl(item), { waitUntil: "load" });
                await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
                await page.evaluate(() => window.scrollTo(0, 0));
                const report = await options.grade(page, item);
                if (errors.length > 0) {
                  throw new Error(
                    `Unexpected browser errors on ${options.caseName(item)} (${viewport.label}):\n${errors.join("\n")}`,
                  );
                }
                reports[idx] = report;
              } catch (err) {
                caseFailed = true;
                throw err;
              } finally {
                if (!page.isClosed()) {
                  await page.close().catch((closeErr) => {
                    if (!caseFailed) throw closeErr;
                  });
                }
              }
            }
          } catch (err) {
            aborted = true;
            throw err;
          } finally {
            if (context) {
              await context.close().catch((closeErr) => {
                if (!aborted) throw closeErr;
              });
            }
          }
        }),
      );

      const rejectedWorker = settledWorkers.find(
        (entry): entry is PromiseRejectedResult => entry.status === "rejected",
      );
      if (rejectedWorker) throw rejectedWorker.reason;

      const results: Array<{ item: TCase; report: TReport }> = [];
      for (let i = 0; i < options.cases.length; i += 1) {
        const item = options.cases[i];
        const report = reports[i];
        if (item === undefined || report === undefined) {
          throw new Error(`Missing grade report at index ${i} (${viewport.label})`);
        }
        results.push({ item, report });
      }
      return { viewport, results };
    }),
  );

  const rejectedViewport = settledViewports.find(
    (entry): entry is PromiseRejectedResult => entry.status === "rejected",
  );
  if (rejectedViewport) throw rejectedViewport.reason;

  return settledViewports.map((entry) => {
    if (entry.status !== "fulfilled") throw entry.reason;
    return entry.value;
  });
}

const isPhoneTouchScreen = (viewport: IsolatedViewportSpec): boolean =>
  viewport.width === 390 && viewport.height === 844 && viewport.hasTouch === true;

const isDesktopScreen = (viewport: IsolatedViewportSpec): boolean =>
  viewport.width === 1280 && viewport.height === 900 && viewport.hasTouch === false;

export function assertRequiredScreenRuns<TRun extends { readonly viewport: IsolatedViewportSpec }>(
  runs: readonly TRun[],
  grader: string,
): readonly TRun[] {
  const phoneRuns = runs.filter((run) => isPhoneTouchScreen(run.viewport));
  const desktopRuns = runs.filter((run) => isDesktopScreen(run.viewport));
  const issues: string[] = [];

  if (phoneRuns.length !== 1) {
    issues.push(
      phoneRuns.length === 0
        ? "missing phone screen (390x844 touch)"
        : `expected 1 phone screen (390x844 touch), got ${phoneRuns.length}`,
    );
  }
  if (desktopRuns.length !== 1) {
    issues.push(
      desktopRuns.length === 0
        ? "missing desktop screen (1280x900 non-touch desktop)"
        : `expected 1 desktop screen (1280x900 non-touch desktop), got ${desktopRuns.length}`,
    );
  }
  if (runs.length !== phoneRuns.length + desktopRuns.length) {
    issues.push(`unexpected viewport result(s) (total=${runs.length})`);
  }

  if (issues.length > 0) {
    throw new Error(`[${grader}] incomplete screen results: ${issues.join("; ")}`);
  }
  return runs;
}

export function guardRequiredScreenRuns<TRun extends { readonly viewport: IsolatedViewportSpec }>(
  runs: readonly TRun[],
  grader: string,
  proveOmissions = true,
): readonly TRun[] {
  const checked = assertRequiredScreenRuns(runs, grader);
  if (proveOmissions) {
    const omissions: ReadonlyArray<{
      readonly missingWidth: 390 | 1280;
      readonly screenName: "phone" | "desktop";
      readonly otherScreenName: "phone" | "desktop";
      readonly remaining: readonly TRun[];
    }> = [
      {
        missingWidth: 390,
        screenName: "phone",
        otherScreenName: "desktop",
        remaining: checked.filter((run) => !isPhoneTouchScreen(run.viewport)),
      },
      {
        missingWidth: 1280,
        screenName: "desktop",
        otherScreenName: "phone",
        remaining: checked.filter((run) => !isDesktopScreen(run.viewport)),
      },
    ];

    for (const omission of omissions) {
      if (omission.remaining.length !== checked.length - 1) {
        throw new Error(
          `[${grader}] omission setup for ${omission.screenName} (${omission.missingWidth}) expected ${checked.length - 1} remaining run(s), got ${omission.remaining.length}`,
        );
      }
      let thrownMessage: string | null = null;
      try {
        assertRequiredScreenRuns(omission.remaining, grader);
      } catch (err) {
        thrownMessage = err instanceof Error ? err.message : String(err);
      }
      if (thrownMessage === null) {
        throw new Error(
          `[${grader}] screen guard unexpectedly passed when omitting ${omission.screenName} (${omission.missingWidth})`,
        );
      }
      if (
        !new RegExp(`\\b${omission.screenName}\\b`, "i").test(thrownMessage) ||
        new RegExp(`\\b${omission.otherScreenName}\\b`, "i").test(thrownMessage)
      ) {
        throw new Error(
          `[${grader}] screen guard failure did not exclusively name ${omission.screenName} (${omission.missingWidth}): ${thrownMessage}`,
        );
      }
      console.log(
        `[${grader}] screen-guard omit-${omission.missingWidth} (${omission.screenName}): rejected | ${thrownMessage}`,
      );
    }
  }
  return checked;
}

export interface ViewportRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

export type FirstActivationEffectReason =
  | "control-missing"
  | "control-ambiguous"
  | "control-not-visible"
  | "control-disabled"
  | "control-out-of-view"
  | "control-obscured"
  | "consequence-already-visible"
  | "consequence-missing"
  | "consequence-not-visible"
  | "consequence-out-of-view"
  | "consequence-obscured";

export interface FirstActivationEffectOptions {
  control: Locator;
  expectedConsequence: string | RegExp;
  useTouch: boolean;
  consequenceScope?: Locator;
}

export interface FirstActivationEffectResult {
  passed: boolean;
  reason: FirstActivationEffectReason | null;
  controlRect: ViewportRect | null;
  consequenceRect: ViewportRect | null;
  consequenceText: string | null;
  viewport: { width: number; height: number };
  scrollBefore: { x: number; y: number };
  scrollAfter: { x: number; y: number };
}

interface ElementViewMetrics {
  visibleByStyle: boolean;
  rect: ViewportRect;
  inView: boolean;
  hitOk: boolean;
  hitPoint: { x: number; y: number };
}

type ConsequenceStatus = "missing" | "not-visible" | "out-of-view" | "obscured" | "in-view";

interface ConsequenceInspection {
  status: ConsequenceStatus;
  rect: ViewportRect | null;
  text: string | null;
}

const toConsequencePattern = (expected: string | RegExp): RegExp => {
  if (expected instanceof RegExp) return new RegExp(expected.source, expected.flags.replace(/[gy]/g, ""));
  const normalized = normalizeSpace(expected);
  if (!normalized) throw new Error("expectedConsequence must not be empty");
  return new RegExp(escapeRegExp(normalized).replace(/ /g, "\\s+"));
};

async function readElementViewMetrics(locator: Locator, allowAncestorHit: boolean): Promise<ElementViewMetrics> {
  return locator.evaluate((el, allowAncestor) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const round1 = (n: number) => Math.round(n * 10) / 10;
    let visibleByStyle =
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.visibility !== "collapse" &&
      Number(style.opacity) > 0 &&
      rect.width > 0 &&
      rect.height > 0;

    let clipLeft = rect.left;
    let clipRight = rect.right;
    let clipTop = rect.top;
    let clipBottom = rect.bottom;
    const clipsAxis = (v: string) => v === "hidden" || v === "clip" || v === "scroll" || v === "auto";
    const nextAncestor = (node: Element): Element | null => {
      if (node.parentElement) return node.parentElement;
      const root = node.getRootNode();
      return root instanceof ShadowRoot ? root.host : null;
    };

    let clipByAncestors = style.position !== "fixed";
    for (let anc = nextAncestor(el); anc; anc = nextAncestor(anc)) {
      const ancStyle = getComputedStyle(anc);
      if (Number(ancStyle.opacity) <= 0) visibleByStyle = false;
      if (clipByAncestors && anc !== document.documentElement && anc !== document.body) {
        const ancRect = anc.getBoundingClientRect();
        if (clipsAxis(ancStyle.overflowX)) {
          clipLeft = Math.max(clipLeft, ancRect.left);
          clipRight = Math.min(clipRight, ancRect.right);
        }
        if (clipsAxis(ancStyle.overflowY)) {
          clipTop = Math.max(clipTop, ancRect.top);
          clipBottom = Math.min(clipBottom, ancRect.bottom);
        }
      }
      if (ancStyle.position === "fixed") clipByAncestors = false;
    }

    const vw = document.documentElement.clientWidth;
    const vh = document.documentElement.clientHeight;
    const inView =
      visibleByStyle &&
      Math.max(0, clipRight - clipLeft) >= rect.width - 1 &&
      Math.max(0, clipBottom - clipTop) >= rect.height - 1 &&
      clipLeft >= -1 &&
      clipRight <= vw + 1 &&
      clipTop >= -1 &&
      clipBottom <= vh + 1;

    const cx = Math.min(Math.max((clipLeft + clipRight) / 2, 0), Math.max(0, vw - 1));
    const cy = Math.min(Math.max((clipTop + clipBottom) / 2, 0), Math.max(0, vh - 1));
    let hit: Element | null = inView ? document.elementFromPoint(cx, cy) : null;
    while (hit && hit.shadowRoot && typeof hit.shadowRoot.elementFromPoint === "function") {
      const inner = hit.shadowRoot.elementFromPoint(cx, cy);
      if (!inner || inner === hit) break;
      hit = inner;
    }

    return {
      visibleByStyle,
      rect: {
        left: round1(rect.left),
        right: round1(rect.right),
        top: round1(rect.top),
        bottom: round1(rect.bottom),
        width: round1(rect.width),
        height: round1(rect.height),
      },
      inView,
      hitOk: hit !== null && (el.contains(hit) || (allowAncestor && hit.contains(el))),
      hitPoint: { x: cx, y: cy },
    };
  }, allowAncestorHit);
}

async function inspectConsequence(scope: Page | Locator, pattern: RegExp): Promise<ConsequenceInspection> {
  const matches = scope.getByText(pattern);
  const count = await matches.count();
  if (count === 0) return { status: "missing", rect: null, text: null };

  let firstOutOfView: { rect: ViewportRect; text: string } | null = null;
  let firstObscured: { rect: ViewportRect; text: string } | null = null;
  let sawNotVisible = false;

  for (let i = 0; i < count; i += 1) {
    const candidate = matches.nth(i);
    if (!(await candidate.isVisible())) {
      sawNotVisible = true;
      continue;
    }
    const text = normalizeSpace(await candidate.innerText());
    if (!pattern.test(text)) {
      sawNotVisible = true;
      continue;
    }
    const metrics = await readElementViewMetrics(candidate, true);
    if (!metrics.visibleByStyle) {
      sawNotVisible = true;
      continue;
    }
    if (!metrics.inView) {
      if (!firstOutOfView) firstOutOfView = { rect: metrics.rect, text };
      continue;
    }
    if (!metrics.hitOk) {
      if (!firstObscured) firstObscured = { rect: metrics.rect, text };
      continue;
    }
    return { status: "in-view", rect: metrics.rect, text };
  }

  if (firstObscured) return { status: "obscured", ...firstObscured };
  if (firstOutOfView) return { status: "out-of-view", ...firstOutOfView };
  return { status: sawNotVisible ? "not-visible" : "missing", rect: null, text: null };
}

export async function checkFirstActivationVisibleEffect(
  options: FirstActivationEffectOptions,
): Promise<FirstActivationEffectResult> {
  const { control, expectedConsequence, useTouch, consequenceScope } = options;
  const page = control.page();
  const scope: Page | Locator = consequenceScope ?? page;
  const pattern = toConsequencePattern(expectedConsequence);

  const readState = () =>
    page.evaluate(() => ({
      viewport: { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
      scroll: { x: window.scrollX, y: window.scrollY },
    }));

  const beforeState = await readState();
  const finish = (
    reason: FirstActivationEffectReason | null,
    extra: Partial<Pick<FirstActivationEffectResult, "controlRect" | "consequenceRect" | "consequenceText" | "viewport" | "scrollAfter">> = {},
  ): FirstActivationEffectResult => ({
    passed: reason === null,
    reason,
    controlRect: extra.controlRect ?? null,
    consequenceRect: extra.consequenceRect ?? null,
    consequenceText: extra.consequenceText ?? null,
    viewport: extra.viewport ?? beforeState.viewport,
    scrollBefore: beforeState.scroll,
    scrollAfter: extra.scrollAfter ?? beforeState.scroll,
  });

  const controlCount = await control.count();
  if (controlCount === 0) return finish("control-missing");
  if (controlCount > 1) return finish("control-ambiguous");
  if (!(await control.isVisible())) return finish("control-not-visible");
  if (!(await control.isEnabled())) return finish("control-disabled");

  const controlMetrics = await readElementViewMetrics(control, false);
  if (!controlMetrics.visibleByStyle) return finish("control-not-visible", { controlRect: controlMetrics.rect });
  if (!controlMetrics.inView) return finish("control-out-of-view", { controlRect: controlMetrics.rect });
  if (!controlMetrics.hitOk) return finish("control-obscured", { controlRect: controlMetrics.rect });

  const beforeConsequence = await inspectConsequence(scope, pattern);
  if (beforeConsequence.status === "in-view") {
    return finish("consequence-already-visible", {
      controlRect: controlMetrics.rect,
      consequenceRect: beforeConsequence.rect,
      consequenceText: beforeConsequence.text,
    });
  }

  if (useTouch) await page.touchscreen.tap(controlMetrics.hitPoint.x, controlMetrics.hitPoint.y);
  else await page.mouse.click(controlMetrics.hitPoint.x, controlMetrics.hitPoint.y);

  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

  const afterState = await readState();
  const afterConsequence = await inspectConsequence(scope, pattern);
  const failureReason: FirstActivationEffectReason | null =
    afterConsequence.status === "in-view"
      ? null
      : afterConsequence.status === "missing"
        ? "consequence-missing"
        : afterConsequence.status === "not-visible"
          ? "consequence-not-visible"
          : afterConsequence.status === "out-of-view"
            ? "consequence-out-of-view"
            : "consequence-obscured";

  return finish(failureReason, {
    controlRect: controlMetrics.rect,
    consequenceRect: afterConsequence.rect,
    consequenceText: afterConsequence.text,
    viewport: afterState.viewport,
    scrollAfter: afterState.scroll,
  });
}
