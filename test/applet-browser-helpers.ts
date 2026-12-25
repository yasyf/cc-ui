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
  confirmationStatus: Locator = page.getByRole("status"),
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
      (await confirmationStatus.count()) === 0;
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

    step.confirmationMatched = Boolean(
      (await confirmationStatus.count()) === 1 &&
        (await confirmationStatus.isVisible()) &&
        (await confirmationStatus.getByText(`Recorded: "${label}"`, { exact: true }).count()) === 1 &&
        (await confirmationStatus.getByText(`Recorded: "${label}"`, { exact: true }).isVisible()),
    );
    if (!step.confirmationMatched) reasons.push(`confirmation-mismatch:${label}`);

    if ((await confirmationStatus.count()) === 1 && (await confirmationStatus.isVisible())) {
      const undoBtn = confirmationStatus.getByRole("button", { name: /^Undo(?:\s*u)?$/i });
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

        const undoCleared = (await confirmationStatus.count()) === 0;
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

export type FirstActivationEffectReason = "consequence-already-visible" | "consequence-missing" | "consequence-out-of-view";

export interface FirstActivationEffectOptions {
  control: Locator;
  expectedConsequence: string;
  useTouch: boolean;
}

export interface FirstActivationEffectResult {
  passed: boolean;
  reason: FirstActivationEffectReason | null;
  consequenceRect: ViewportRect | null;
}

async function readViewportRect(locator: Locator): Promise<{ rect: ViewportRect; inView: boolean } | null> {
  return locator.evaluate((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) <= 0 || r.width <= 0 || r.height <= 0) {
      return null;
    }
    const n = (v: number) => Math.round(v * 10) / 10;
    const { clientWidth: vw, clientHeight: vh } = document.documentElement;
    return {
      rect: { left: n(r.left), right: n(r.right), top: n(r.top), bottom: n(r.bottom), width: n(r.width), height: n(r.height) },
      inView: r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 1,
    };
  });
}

async function readSingleViewportRect(locator: Locator): Promise<{ rect: ViewportRect; inView: boolean } | null> {
  return (await locator.count()) === 1 && (await locator.isVisible()) ? readViewportRect(locator) : null;
}

const formatViewportRect = (r: ViewportRect | null): string =>
  r ? `l=${r.left},r=${r.right},t=${r.top},b=${r.bottom},w=${r.width},h=${r.height}` : "none";

async function inspectConsequence(page: Page, expected: string) {
  const matches = page.getByText(expected);
  const count = await matches.count();
  let outOfViewRect: ViewportRect | null = null;
  for (let i = 0; i < count; i += 1) {
    const candidate = matches.nth(i);
    if (!(await candidate.isVisible())) continue;
    const box = await readViewportRect(candidate);
    if (!box) continue;
    if (box.inView) return { status: "in-view" as const, rect: box.rect };
    outOfViewRect ??= box.rect;
  }
  return outOfViewRect ? { status: "out-of-view" as const, rect: outOfViewRect } : { status: "missing" as const, rect: null };
}

export async function checkFirstActivationVisibleEffect(
  options: FirstActivationEffectOptions,
): Promise<FirstActivationEffectResult> {
  const { control, expectedConsequence, useTouch } = options;
  if (!expectedConsequence.trim()) throw new Error("expectedConsequence must not be empty");
  const controlCount = await control.count();
  if (controlCount !== 1) throw new Error(`Expected 1 control match, got ${controlCount}`);
  if (!(await control.isVisible()) || !(await control.isEnabled())) throw new Error("Control must be visible and enabled");
  const controlBox = await readViewportRect(control);
  if (!controlBox || !controlBox.inView) throw new Error("Control must be within the viewport before activation");

  const page = control.page();
  const before = await inspectConsequence(page, expectedConsequence);
  if (before.status === "in-view") return { passed: false, reason: "consequence-already-visible", consequenceRect: before.rect };

  const { left, right, top, bottom } = controlBox.rect;
  if (useTouch) await page.touchscreen.tap((left + right) / 2, (top + bottom) / 2);
  else await page.mouse.click((left + right) / 2, (top + bottom) / 2);
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

  const after = await inspectConsequence(page, expectedConsequence);
  const reason: FirstActivationEffectReason | null =
    after.status === "in-view" ? null : after.status === "out-of-view" ? "consequence-out-of-view" : "consequence-missing";
  return { passed: reason === null, reason, consequenceRect: after.rect };
}

export type FirstActivationMeasurement = Awaited<ReturnType<typeof measureFirstActivationVisibleEffect>>;

export async function measureFirstActivationVisibleEffect(
  options: FirstActivationEffectOptions & { consequence: Locator },
) {
  const startedAt = performance.now();
  const page = options.control.page();
  const symKey = "cc.ui.appletGrader.firstActivationPointer";
  const readState = async () => {
    const [scroll, count] = await Promise.all([
      page.evaluate(() => [Math.round(window.scrollX * 10) / 10, Math.round(window.scrollY * 10) / 10] as const),
      options.consequence.count(),
    ]);
    const text = count === 1 && (await options.consequence.isVisible()) ? normalizeSpace(await options.consequence.innerText()) : "";
    return { scroll, text };
  };
  await page.evaluate((k) => {
    const types: string[] = [];
    const onPointerDown = (ev: PointerEvent) => { if (ev.isTrusted) types.push(ev.pointerType); };
    document.addEventListener("pointerdown", onPointerDown, true);
    (document as unknown as Record<symbol, unknown>)[Symbol.for(k)] = { types, onPointerDown };
  }, symKey);
  try {
    const before = await readState();
    const effect = await checkFirstActivationVisibleEffect(options);
    const after = await readState();
    const trustedPointerTypes = await page.evaluate(
      (k) => [...((document as unknown as Record<symbol, { types: string[] } | undefined>)[Symbol.for(k)]?.types ?? [])],
      symKey,
    );
    const reasons: string[] = [];
    if (before.scroll[0] !== 0 || before.scroll[1] !== 0) reasons.push("initial-scroll-nonzero");
    if (after.scroll[0] !== 0 || after.scroll[1] !== 0) reasons.push("scrolled-on-activation");
    const expectedPointer = options.useTouch ? "touch" : "mouse";
    if (trustedPointerTypes.length !== 1 || trustedPointerTypes[0] !== expectedPointer) {
      reasons.push(`unexpected-pointer:${trustedPointerTypes.join(",") || "none"}`);
    }
    if (before.text.includes(options.expectedConsequence)) reasons.push("initial-consequence-already-matches");
    if (after.text === before.text || !after.text.includes(options.expectedConsequence)) reasons.push("consequence-text-mismatch");
    if (!effect.passed) reasons.push(effect.reason ?? "first-activation-failed");
    const elapsedMs = Math.round((performance.now() - startedAt) * 10) / 10;
    return {
      beforeConsequence: before.text,
      afterConsequence: after.text,
      scrollBefore: before.scroll,
      scrollAfter: after.scroll,
      effect,
      trustedPointerTypes,
      elapsedMs,
      reasons,
      passed: reasons.length === 0 && effect.passed,
    };
  } finally {
    await page.evaluate((k) => {
      const sym = Symbol.for(k);
      const doc = document as unknown as Record<symbol, { onPointerDown: (ev: PointerEvent) => void } | undefined>;
      const entry = doc[sym];
      if (!entry) return;
      document.removeEventListener("pointerdown", entry.onPointerDown, true);
      delete doc[sym];
    }, symKey).catch(() => {});
  }
}

export async function finalizeFirstActivationMeasurement(
  page: Page,
  measured: FirstActivationMeasurement,
  options: {
    expectedBefore: string;
    expectedAfter: string;
    recordedByEvents: boolean;
    extraReasons?: readonly string[];
  },
): Promise<FirstActivationMeasurement> {
  const recordedStatus = await page.getByRole("status").filter({ hasText: /\bRecorded:\s*"[^"]+"/ }).count();
  const reasons = [...measured.reasons];
  if (measured.beforeConsequence !== options.expectedBefore) reasons.push("initial-summary-mismatch");
  if (measured.afterConsequence !== options.expectedAfter && !reasons.includes("consequence-text-mismatch")) {
    reasons.push("consequence-text-mismatch");
  }
  if (options.extraReasons) reasons.push(...options.extraReasons);
  if (options.recordedByEvents || recordedStatus !== 0) reasons.push("recorded-during-first-activation");
  return { ...measured, reasons, passed: reasons.length === 0 && measured.passed };
}

export function formatFirstActivationMeasurement(tag: string, viewportLabel: string, m: FirstActivationMeasurement): string {
  return `[${tag}] ${viewportLabel} | ${m.passed ? "PASS" : "FAIL"} | consequence=${JSON.stringify(m.beforeConsequence)}->${JSON.stringify(m.afterConsequence)} | bounds=${formatViewportRect(m.effect.consequenceRect)} | scroll=${m.scrollBefore.join(",")}->${m.scrollAfter.join(",")} | touch=${m.trustedPointerTypes.join(",") || "none"} | reason=${m.reasons.join(",") || "none"} | elapsed=${m.elapsedMs}ms`;
}

export interface FirstNumericEditOptions {
  input: Locator;
  expectedInputBefore: string;
  targetValue: string;
  otherInput?: { locator: Locator; expectedBefore: string; expectedAfter: string };
  result: Locator;
  expectedBefore: string;
  expectedAfter: string;
}

export type FirstNumericEditMeasurement = Awaited<ReturnType<typeof measureFirstNumericEditVisibleEffect>>;

export async function measureFirstNumericEditVisibleEffect(options: FirstNumericEditOptions) {
  if (!options.expectedBefore.trim() || !options.expectedAfter.trim()) {
    throw new Error("expectedBefore and expectedAfter must not be empty");
  }
  if (options.expectedBefore === options.expectedAfter) {
    throw new Error("expectedAfter must differ from expectedBefore");
  }
  const startedAt = performance.now();
  const page = options.input.page();
  const other = options.otherInput;
  const readScroll = (): Promise<readonly [number, number]> =>
    page.evaluate((): [number, number] => [Math.round(window.scrollX * 10) / 10, Math.round(window.scrollY * 10) / 10]);
  const readResultState = async () => {
    const matches = page.getByText(options.expectedAfter);
    const [count, matchCount] = await Promise.all([options.result.count(), matches.count()]);
    const text = count === 1 && (await options.result.isVisible()) ? normalizeSpace(await options.result.innerText()) : "";
    const box = await readSingleViewportRect(options.result);
    let inViewMatchRect: ViewportRect | null = null;
    for (let i = 0; i < matchCount; i += 1) {
      const matchBox = await readSingleViewportRect(matches.nth(i));
      if (matchBox?.inView) {
        inViewMatchRect = matchBox.rect;
        break;
      }
    }
    return { text, box, matchCount, inViewMatchRect };
  };

  await installEventListeners(page);
  try {
    const [viewport, scrollBefore, inputCount, otherCount, inputBox, beforeResult, beforeEvents] = await Promise.all([
      page.evaluate(() => ({ width: document.documentElement.clientWidth, height: document.documentElement.clientHeight })),
      readScroll(),
      options.input.count(),
      other ? other.locator.count() : Promise.resolve(0),
      readSingleViewportRect(options.input),
      readResultState(),
      readEventLog(page),
    ]);
    const inputUsable = inputCount === 1 && (await options.input.isVisible()) && (await options.input.isEnabled());
    const [inputBefore, otherInputBefore] = await Promise.all([
      inputCount === 1 ? options.input.inputValue() : Promise.resolve(""),
      other ? (otherCount === 1 ? other.locator.inputValue() : Promise.resolve("")) : Promise.resolve(null),
    ]);
    const inputInView = Boolean(inputBox?.inView) && scrollBefore[0] === 0 && scrollBefore[1] === 0;

    let scrollAfter = scrollBefore;
    let inputAfter = inputBefore;
    let otherInputAfter = otherInputBefore;
    let afterResult = beforeResult;

    if (inputUsable && inputInView && !beforeResult.inViewMatchRect) {
      await options.input.fill(options.targetValue);
      await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
      [scrollAfter, inputAfter, otherInputAfter, afterResult] = await Promise.all([
        readScroll(),
        options.input.inputValue(),
        other ? (otherCount === 1 ? other.locator.inputValue() : Promise.resolve("")) : Promise.resolve(null),
        readResultState(),
      ]);
    }

    const [afterEvents, statusCount] = await Promise.all([readEventLog(page), page.getByRole("status").count()]);
    const inViewBefore = Boolean(beforeResult.box?.inView) && scrollBefore[0] === 0 && scrollBefore[1] === 0;
    const inViewAfter = Boolean(afterResult.box?.inView) && scrollAfter[0] === 0 && scrollAfter[1] === 0;
    const answerRecorded =
      afterEvents.picks.length !== beforeEvents.picks.length ||
      afterEvents.undos.length !== beforeEvents.undos.length ||
      statusCount !== 0;

    const reasons: string[] = [];
    if (scrollBefore[0] !== 0 || scrollBefore[1] !== 0) reasons.push("initial-scroll-nonzero");
    if (!inputUsable) reasons.push("input-unusable");
    else if (!inputInView) reasons.push("input-out-of-view");
    if (inputBefore !== options.expectedInputBefore) reasons.push(`input-before-mismatch:${inputBefore}`);
    if (inputAfter !== options.targetValue) reasons.push(`input-after-mismatch:${inputAfter}`);
    if (other && otherInputBefore !== other.expectedBefore) reasons.push(`other-input-before-mismatch:${otherInputBefore ?? ""}`);
    if (other && otherInputAfter !== other.expectedAfter) reasons.push(`other-input-after-mismatch:${otherInputAfter ?? ""}`);
    if (beforeResult.text !== options.expectedBefore) reasons.push("before-text-mismatch");
    if (beforeResult.inViewMatchRect) reasons.push("result-already-visible");
    else if (beforeResult.matchCount !== 0) reasons.push("result-not-unique-before");
    if (afterResult.text !== options.expectedAfter) reasons.push("after-text-mismatch");
    if (afterResult.matchCount > 1) reasons.push("result-not-unique-after");
    if (scrollAfter[0] !== 0 || scrollAfter[1] !== 0) reasons.push("scrolled-on-edit");
    if (!beforeResult.inViewMatchRect) {
      if (afterResult.text !== options.expectedAfter || !afterResult.box) reasons.push("result-missing");
      else if (!inViewAfter) reasons.push("result-out-of-view");
    }
    if (answerRecorded) reasons.push("answer-recorded");

    return {
      viewport,
      inputUsable,
      inputRect: inputBox?.rect ?? null,
      inputInView,
      inputBefore,
      inputAfter,
      otherInputBefore,
      otherInputAfter,
      beforeText: beforeResult.text,
      afterText: afterResult.text,
      boundsBefore: beforeResult.box?.rect ?? null,
      boundsAfter: afterResult.box?.rect ?? null,
      inViewBefore,
      inViewAfter,
      scrollBefore,
      scrollAfter,
      answerRecorded,
      elapsedMs: Math.round((performance.now() - startedAt) * 10) / 10,
      reasons,
      passed: reasons.length === 0,
    };
  } finally {
    await removeEventListeners(page);
    if (other && (await other.locator.count()) === 1) {
      await other.locator.evaluate((el, value) => {
        if (el instanceof HTMLInputElement) el.value = value;
      }, other.expectedBefore);
    }
    if ((await options.input.count()) === 1) {
      await options.input.evaluate((el, value) => {
        if (el instanceof HTMLInputElement) {
          el.value = value;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }, options.expectedInputBefore);
    }
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      window.scrollTo(0, 0);
    });
  }
}

export function formatFirstNumericEditMeasurement(
  tag: string,
  viewportLabel: string,
  m: FirstNumericEditMeasurement,
): string {
  const other =
    m.otherInputBefore !== null || m.otherInputAfter !== null
      ? `,other=${m.otherInputBefore ?? ""}->${m.otherInputAfter ?? ""}`
      : "";
  return `[${tag}] ${viewportLabel} | ${m.passed ? "PASS" : "FAIL"} | method=direct-fill | vp=${m.viewport.width}x${m.viewport.height} | input=${m.inputBefore}->${m.inputAfter}${other}(usable=${m.inputUsable},inView=${m.inputInView},bounds=${formatViewportRect(m.inputRect)}) | result=${JSON.stringify(m.beforeText)}->${JSON.stringify(m.afterText)} | boundsBefore=${formatViewportRect(m.boundsBefore)}(inView=${m.inViewBefore}) | boundsAfter=${formatViewportRect(m.boundsAfter)}(inView=${m.inViewAfter}) | scroll=${m.scrollBefore.join(",")}->${m.scrollAfter.join(",")} | recorded=${m.answerRecorded} | reasons=${m.reasons.join(",") || "none"} | elapsed=${m.elapsedMs}ms`;
}

export async function recordPickedLabels<T>(page: Page, run: () => Promise<T>): Promise<{ report: T; pickedLabels: string[] }> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.test.pickedLabels");
    const doc = document as unknown as Record<symbol, unknown>;
    const picked: string[] = [];
    const onPick = (ev: Event) => {
      const label = (ev as CustomEvent<{ label?: unknown } | null>).detail?.label;
      if (typeof label === "string") picked.push(label);
    };
    document.addEventListener("cc-pick", onPick);
    doc[sym] = { picked, onPick };
  });
  try {
    const report = await run();
    const pickedLabels = await page.evaluate(() => {
      const sym = Symbol.for("cc.ui.test.pickedLabels");
      const doc = document as unknown as Record<symbol, { picked: string[] } | undefined>;
      return doc[sym]?.picked ?? [];
    });
    return { report, pickedLabels };
  } finally {
    await page
      .evaluate(() => {
        const sym = Symbol.for("cc.ui.test.pickedLabels");
        const doc = document as unknown as Record<symbol, { onPick: (ev: Event) => void } | undefined>;
        const entry = doc[sym];
        if (!entry) return;
        document.removeEventListener("cc-pick", entry.onPick);
        delete doc[sym];
      })
      .catch(() => {});
  }
}
