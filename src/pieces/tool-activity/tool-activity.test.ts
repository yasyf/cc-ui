import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14ToolActivityApp } from "../../demos/t14-tool-activity/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_CALLS,
  T14_ACTIVITY_DATE_BASIS,
  T14_ACTIVITY_DEFAULT_DATE,
  T14_ACTIVITY_DESCRIPTION,
  T14_ACTIVITY_END_DATE,
  T14_ACTIVITY_MODEL,
  T14_ACTIVITY_SCOPE_LABEL,
  T14_ACTIVITY_START_DATE,
  T14_ACTIVITY_TITLE,
} from "../../demos/t14-tool-activity/data.ts";
import {
  DEFAULT_TITLE_TEXT,
  EMPTY_ACTIVITY_TEXT,
  NO_ARGUMENTS_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_FAILED_CALLS_ON_DAY_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  OUTPUT_NOT_KEPT_TEXT,
  TIME_NOT_RECORDED_TEXT,
  ToolActivity,
  UNKNOWN_OUTCOME_TEXT,
  buildToolActivityModel,
  computeYAxisScale,
  filterDayCalls,
  formatActivityShowingCount,
  formatCalendarSpan,
  formatEmptyDayText,
  formatUnknownOutcomeNote,
  parseIsoCalendarDate,
  validateToolActivityProps,
  type ToolActivityProps,
} from "./index.tsx";

const DEMO_FIXTURE: ToolActivityProps = {
  scopeLabel: T14_ACTIVITY_SCOPE_LABEL,
  dateBasis: T14_ACTIVITY_DATE_BASIS,
  description: T14_ACTIVITY_DESCRIPTION,
  startDate: T14_ACTIVITY_START_DATE,
  endDate: T14_ACTIVITY_END_DATE,
  defaultSelectedDate: T14_ACTIVITY_DEFAULT_DATE,
  calls: T14_ACTIVITY_CALLS,
};

const LONG_NARROW_FIXTURE: ToolActivityProps = {
  title: "Narrow_320_tool_activity_calendar_card_header_000001",
  scopeLabel: "Unbroken_scope_label_for_320px_viewport_audit_0001",
  dateBasis: "UTC_calendar_day_unbroken_basis_token_0001",
  startDate: "2026-05-04",
  endDate: "2026-05-12",
  defaultSelectedDate: "2026-05-09",
  defaultSelectedCallId: "long-call",
  calls: [
    {
      id: "long-call",
      date: "2026-05-09",
      runLabel: "Unbroken_worker_run_identifier_for_narrow_viewport_audit",
      tool: "run_very_long_unbroken_tool_name_for_320px_wrapping_check",
      startedAtSec: 36_120,
      durationSec: 12.5,
      outcome: "failed",
      cleanedArguments: [
        {
          name: "unbroken_argument_key_name",
          value:
            "https://example.invalid/extremely_long_unbroken_path_segment_for_320px_audit",
        },
      ],
    },
  ],
};

const PHONE_320_VIEWPORT: PieceViewport = {
  name: "phone-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const PHONE_390_VIEWPORT: PieceViewport = {
  name: "phone-390",
  width: 390,
  height: 844,
  hasTouch: true,
};

const DESKTOP_1280_VIEWPORT: PieceViewport = {
  name: "desktop-1280",
  width: 1280,
  height: 800,
  hasTouch: false,
};

describe("tool-activity pure model, date basis, empty days, and validation", () => {
  test("buckets calls across runs by calendar day, materializes honest empty days, and never counts unknown outcomes as failed", () => {
    const model = buildToolActivityModel(DEMO_FIXTURE);
    expect(model.title).toBe(DEFAULT_TITLE_TEXT);
    expect(model.dateBasis).toBe("UTC calendar day");
    expect(model.spanLabel).toBe("May 4 – May 12, 2026");
    expect(model.days).toHaveLength(9);
    expect(model.defaultSelectedDate).toBe("2026-05-09");
    expect(model.summary).toEqual({
      totalCalls: 18,
      totalDays: 9,
      activeDays: 7,
      emptyDays: 2,
      runCount: 4,
      failedCount: 2,
      unknownOutcomeCount: 2,
      maxCallsPerDay: 5,
    });

    const emptyDay = model.days.find((d) => d.date === "2026-05-06")!;
    expect(emptyDay.isEmpty).toBe(true);
    expect(emptyDay.callCount).toBe(0);
    expect(emptyDay.runs).toEqual([]);
    expect(emptyDay.ariaLabel).toBe("May 6, 2026: 0 tool calls (empty day)");

    const peakDay = model.days.find((d) => d.date === "2026-05-09")!;
    expect(peakDay.callCount).toBe(5);
    expect(peakDay.runCount).toBe(3);
    expect(peakDay.failedCount).toBe(1);
    expect(peakDay.unknownOutcomeCount).toBe(1);
    expect(peakDay.runs.map((r) => `${r.runLabel}:${r.callCount}`)).toEqual([
      "Builder B2:2",
      "Verifier V2:2",
      "Reviewer V1:1",
    ]);
    // Missing start time sorts last within the day.
    expect(peakDay.calls[peakDay.calls.length - 1]?.id).toBe("v2-archive-log");
    expect(peakDay.calls[peakDay.calls.length - 1]?.startedAtLabel).toBe(
      TIME_NOT_RECORDED_TEXT,
    );
    expect(peakDay.calls[peakDay.calls.length - 1]?.durationLabel).toBe(
      NO_DURATION_RECORDED_TEXT,
    );
    expect(peakDay.calls[peakDay.calls.length - 1]?.outcomeLabel).toBe(
      NO_OUTCOME_RECORDED_TEXT,
    );

    expect(filterDayCalls(peakDay.calls, "failed").map((c) => c.id)).toEqual([
      "v1-tests-320-fail",
    ]);
    expect(formatActivityShowingCount(1, 5)).toBe("Showing 1 of 5 calls");
    expect(formatUnknownOutcomeNote(1)).toBe(
      "1 call on this day has an unknown outcome (not counted as failed).",
    );
    expect(formatCalendarSpan("2025-12-29", "2026-01-04")).toBe(
      "Dec 29, 2025 – Jan 4, 2026",
    );

    // Y-axis scale aligns ticks honestly to plotted values including odd maxima.
    expect(computeYAxisScale(0).ticks.map((t) => t.value)).toEqual([1, 0]);
    expect(computeYAxisScale(1).ticks.map((t) => t.value)).toEqual([1, 0]);
    expect(computeYAxisScale(2).ticks.map((t) => t.value)).toEqual([2, 1, 0]);
    expect(computeYAxisScale(5)).toEqual({
      topValue: 6,
      ticks: [
        { value: 6, yPct: 14 },
        { value: 3, yPct: 50 },
        { value: 0, yPct: 86 },
      ],
    });
    expect(computeYAxisScale(3).ticks).toEqual([
      { value: 4, yPct: 14 },
      { value: 2, yPct: 50 },
      { value: 0, yPct: 86 },
    ]);

    // Explicit all-empty span preserves honest empty days.
    const allEmpty = buildToolActivityModel({
      scopeLabel: "Quiet week",
      dateBasis: "UTC calendar day",
      startDate: "2026-05-01",
      endDate: "2026-05-03",
      calls: [],
    });
    expect(allEmpty.days).toHaveLength(3);
    expect(allEmpty.summary.emptyDays).toBe(3);
    expect(allEmpty.defaultSelectedDate).toBe("2026-05-03");
  });

  test("renders shared shadcn Card and controls, date basis, honest empty states, and validates props strictly", () => {
    const pieceSource = readFileSync(
      resolve(import.meta.dir, "index.tsx"),
      "utf8",
    );
    expect(pieceSource).toContain("../../shadcn/ui/button.tsx");
    expect(pieceSource).toContain("../../shadcn/ui/collapsible.tsx");
    expect(pieceSource).toContain("AgentPieceCard");

    const peakHtml = renderToStaticMarkup(
      React.createElement(ToolActivity, {
        ...DEMO_FIXTURE,
        defaultSelectedCallId: "v2-archive-log",
      }),
    );
    expect(peakHtml).toContain('data-piece="tool-activity"');
    expect(peakHtml).toContain('data-slot="card"');
    expect(peakHtml).toContain("Date basis: UTC calendar day");
    expect(peakHtml).toContain(TIME_NOT_RECORDED_TEXT);
    expect(peakHtml).toContain(NO_DURATION_RECORDED_TEXT);
    expect(peakHtml).toContain(NO_OUTCOME_RECORDED_TEXT);
    expect(peakHtml).toContain(NO_ARGUMENTS_TEXT);
    expect(peakHtml).toContain(OUTPUT_NOT_KEPT_TEXT);

    const emptyDayHtml = renderToStaticMarkup(
      React.createElement(ToolActivity, {
        ...DEMO_FIXTURE,
        defaultSelectedDate: "2026-05-06",
      }),
    );
    expect(emptyDayHtml).toContain(
      formatEmptyDayText("May 6, 2026", "UTC calendar day"),
    );

    const noFailedHtml = renderToStaticMarkup(
      React.createElement(ToolActivity, {
        ...DEMO_FIXTURE,
        defaultSelectedDate: "2026-05-04",
        defaultFilter: "failed",
      }),
    );
    expect(noFailedHtml).toContain(NO_FAILED_CALLS_ON_DAY_TEXT);

    const unknownOutcomeHtml = renderToStaticMarkup(
      React.createElement(ToolActivity, {
        ...DEMO_FIXTURE,
        defaultSelectedDate: "2026-05-07",
      }),
    );
    expect(unknownOutcomeHtml).toContain(UNKNOWN_OUTCOME_TEXT);

    const emptyScopeHtml = renderToStaticMarkup(
      React.createElement(ToolActivity, {
        scopeLabel: "Empty scope",
        dateBasis: "UTC calendar day",
        calls: [],
      }),
    );
    expect(emptyScopeHtml).toContain(EMPTY_ACTIVITY_TEXT);
    expect(emptyScopeHtml).toContain("Date basis: UTC calendar day");

    expect(() => parseIsoCalendarDate("2026-02-29")).toThrow(TypeError);
    expect(() => parseIsoCalendarDate("2026-04-31")).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps(null as unknown as ToolActivityProps),
    ).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps({
        scopeLabel: "Valid",
        dateBasis: "   ",
        calls: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps({
        scopeLabel: "Valid",
        dateBasis: "UTC calendar day",
        startDate: "2026-05-10",
        endDate: "2026-05-04",
        calls: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps({
        scopeLabel: "Valid",
        dateBasis: "UTC calendar day",
        startDate: "2026-05-05",
        endDate: "2026-05-10",
        calls: [T14_ACTIVITY_CALLS[0]!], // 2026-05-04 < startDate
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps({
        scopeLabel: "Valid",
        dateBasis: "UTC calendar day",
        calls: [
          T14_ACTIVITY_CALLS[0]!,
          { ...T14_ACTIVITY_CALLS[1]!, id: `  ${T14_ACTIVITY_CALLS[0]!.id}  ` },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps({
        scopeLabel: "Valid",
        dateBasis: "UTC calendar day",
        calls: [{ ...T14_ACTIVITY_CALLS[0]!, startedAtSec: 86_400 }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps({
        scopeLabel: "Valid",
        dateBasis: "UTC calendar day",
        calls: [{ ...T14_ACTIVITY_CALLS[0]!, tool: "bad\nline" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolActivityProps({
        ...DEMO_FIXTURE,
        extraIgnored: true,
      } as ToolActivityProps),
    ).not.toThrow();
  });

  test("t14-tool-activity standalone demo assets exist, are self-contained, and stay within the 400000-byte budget", () => {
    expect(T14_ACTIVITY_MODEL.days).toHaveLength(9);
    const html = renderToStaticMarkup(React.createElement(T14ToolActivityApp));
    expect(html).toContain('data-t14-tool-activity-app=""');
    expect(html).toContain('data-piece="tool-activity"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_ACTIVITY_TITLE);
    expect(html).toContain("Date basis: UTC calendar day");

    const demoSrcDir = resolve(import.meta.dir, "../../demos/t14-tool-activity");
    const demoOutDir = resolve(
      import.meta.dir,
      "../../../demos/t14-tool-activity",
    );
    const bundlePath = resolve(demoOutDir, "t14-tool-activity.js");
    const htmlPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-tool-activity.THIRD-PARTY-NOTICES.txt",
    );
    for (const filePath of [bundlePath, htmlPath, noticesPath]) {
      expect(existsSync(filePath)).toBe(true);
    }
    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(htmlPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);

    const bundle = readFileSync(bundlePath, "utf8");
    const scan = new Bun.Transpiler({ loader: "js" }).scan(bundle);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14ToolActivity");
    expect(scan.exports).toContain("mount");
    expect(/@property\b/.test(bundle)).toBe(false);

    const indexHtml = readFileSync(htmlPath, "utf8");
    expect(indexHtml).toContain("./t14-tool-activity.js");
    expect(indexHtml).not.toMatch(/https?:\/\//);
    expect(readFileSync(noticesPath, "utf8")).toBe(
      readFileSync(resolve(demoSrcDir, "THIRD-PARTY-NOTICES.txt"), "utf8"),
    );
  });
});

describe("tool-activity browser piece interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "tool-activity",
      title: "ToolActivity interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-activity",
      beforeLabel: "Before tool activity",
      hostId: "activity-host",
      afterId: "after-activity",
      afterLabel: "After tool activity",
      spacers: true,
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  ToolActivity,
  type ToolActivityProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: ToolActivityProps = ${JSON.stringify(DEMO_FIXTURE)};
const root = createRoot(document.getElementById("activity-host")!);
let version = 0;
const dayLog: string[] = [];

const renderSpec = (spec: ToolActivityProps, remount = true) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(
      React.createElement(ToolActivity, {
        key: version,
        ...spec,
        onDaySelect: (day) => {
          if (day) dayLog.push(day.date);
        },
      }),
    );
  });
};

(window as unknown as Record<string, unknown>).__renderActivitySpec = renderSpec;
(window as unknown as Record<string, unknown>).__dayLog = dayLog;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  });

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderActivitySpec = (page: Page, spec: ToolActivityProps) =>
    page.evaluate((next: ToolActivityProps) => {
      (
        window as unknown as {
          __renderActivitySpec: (s: ToolActivityProps, r?: boolean) => void;
        }
      ).__renderActivitySpec(next, true);
    }, spec);

  const readActivityState = (page: Page) =>
    page.evaluate(() => {
      const card = document.querySelector<HTMLElement>(
        '[data-piece="tool-activity"]',
      )!;
      const root = card.querySelector<HTMLElement>('[data-slot="tool-activity"]')!;
      const heading = card.querySelector<HTMLElement>(
        '[data-slot="activity-day-heading"]',
      )?.textContent?.trim();
      const emptyDay = card.querySelector<HTMLElement>(
        '[data-slot="activity-empty-day"]',
      )?.textContent?.trim() ?? null;
      const rows = Array.from(
        card.querySelectorAll<HTMLButtonElement>('[data-slot="activity-call-trigger"]'),
      ).map((btn) => ({
        id: btn.getAttribute("data-activity-call")!,
        tabIndex: btn.getAttribute("tabindex"),
        expanded: btn.getAttribute("aria-expanded"),
      }));
      const openEntry = card.querySelector<HTMLElement>(
        '[data-slot="activity-entry"][data-open="true"]',
      );
      const runs = Array.from(
        card.querySelectorAll<HTMLElement>('[data-slot="activity-run-chip"]'),
      ).map((el) => el.textContent?.trim() ?? "");
      const summaryText =
        card
          .querySelector<HTMLElement>('[data-slot="activity-selected-summary"]')
          ?.textContent?.trim() ?? "";
      const detailEl = openEntry?.querySelector<HTMLElement>(
        '[data-slot="activity-call-detail"]',
      );
      return {
        selectedDate: root.getAttribute("data-selected-date"),
        previewDate: root.getAttribute("data-preview-date"),
        summaryText,
        heading,
        emptyDay,
        runs,
        rows,
        openCallId: openEntry?.getAttribute("data-activity-entry") ?? null,
        detailText: detailEl?.textContent?.trim() ?? null,
        detailTop: detailEl ? detailEl.getBoundingClientRect().top : null,
        scrollY: window.scrollY,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        activeElDay:
          document.activeElement?.getAttribute("data-activity-day") ?? null,
        activeElCall:
          document.activeElement?.getAttribute("data-activity-call") ?? null,
      };
    });

  test(
    "supports desktop preview-only chart hover without layout/scroll shift or flicker, realistic pointer travel & wheel scroll, aligned Y-axis ticks, keyboard roving navigation, and column alignment at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const initial = await readActivityState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.selectedDate).toBe("2026-05-09");
        expect(initial.rows).toHaveLength(5);
        expect(initial.runs).toEqual([
          "Builder B2 · 2",
          "Verifier V2 · 2",
          "Reviewer V1 · 1 (1 failed)",
        ]);

        // Verify desktop column alignment AND Y-axis tick alignment to plotted gridlines & dots (max=5 -> 6/3/0).
        const alignment = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="tool-activity"]',
          )!;
          const header = card.querySelector<HTMLElement>(
            '[data-slot="activity-columns"]',
          )!;
          const row = card.querySelector<HTMLElement>(
            '[data-slot="activity-call-trigger"]',
          )!;
          const centerY = (el: Element) => {
            const r = el.getBoundingClientRect();
            return r.top + r.height / 2;
          };
          const tick6 = card.querySelector('[data-y-tick="6"]')!;
          const tick3 = card.querySelector('[data-y-tick="3"]')!;
          const tick0 = card.querySelector('[data-y-tick="0"]')!;
          const grid6 = card.querySelector('[data-y-grid="6"]')!;
          const grid3 = card.querySelector('[data-y-grid="3"]')!;
          const grid0 = card.querySelector('[data-y-grid="0"]')!;
          const may5Marker = card.querySelector('[data-marker-date="2026-05-05"]')!; // 3 calls
          const may6Marker = card.querySelector('[data-marker-date="2026-05-06"]')!; // 0 calls
          return {
            toolDelta: Math.abs(
              header
                .querySelector('[data-slot="activity-col-tool"]')!
                .getBoundingClientRect().left -
                row
                  .querySelector('[data-slot="activity-cell-tool"]')!
                  .getBoundingClientRect().left,
            ),
            runDelta: Math.abs(
              header
                .querySelector('[data-slot="activity-col-run"]')!
                .getBoundingClientRect().left -
                row
                  .querySelector('[data-slot="activity-cell-run"]')!
                  .getBoundingClientRect().left,
            ),
            durationDelta: Math.abs(
              header
                .querySelector('[data-slot="activity-col-duration"]')!
                .getBoundingClientRect().right -
                row
                  .querySelector('[data-slot="activity-cell-duration"]')!
                  .getBoundingClientRect().right,
            ),
            tick6Delta: Math.abs(centerY(tick6) - centerY(grid6)),
            tick3Delta: Math.abs(centerY(tick3) - centerY(grid3)),
            tick0Delta: Math.abs(centerY(tick0) - centerY(grid0)),
            may5ToTick3Delta: Math.abs(centerY(may5Marker) - centerY(tick3)),
            may6ToTick0Delta: Math.abs(centerY(may6Marker) - centerY(tick0)),
          };
        });
        expect(alignment.toolDelta).toBeLessThanOrEqual(2);
        expect(alignment.runDelta).toBeLessThanOrEqual(2);
        expect(alignment.durationDelta).toBeLessThanOrEqual(2);
        expect(alignment.tick6Delta).toBeLessThanOrEqual(2);
        expect(alignment.tick3Delta).toBeLessThanOrEqual(2);
        expect(alignment.tick0Delta).toBeLessThanOrEqual(2);
        expect(alignment.may5ToTick3Delta).toBeLessThanOrEqual(2);
        expect(alignment.may6ToTick0Delta).toBeLessThanOrEqual(2);

        // Open May 9 failure call and scroll so the chart sits near the top of the 1280x800 viewport.
        await page.click('[data-activity-call="v1-tests-320-fail"]');
        const plotScrollTarget = await page.evaluate(() => {
          const plot = document.querySelector<HTMLElement>(
            '[data-slot="activity-plot-canvas"]',
          )!;
          const top = Math.max(0, Math.round(plot.getBoundingClientRect().top + window.scrollY - 2));
          window.scrollTo(0, top);
          return window.scrollY;
        });
        expect(plotScrollTarget).toBeGreaterThan(100);
        const beforeHover = await readActivityState(page);
        expect(beforeHover.openCallId).toBe("v1-tests-320-fail");
        expect(beforeHover.detailTop).not.toBeNull();

        // Hover May 6 empty day dot on chart: previews in stable summary only; selected May 9 list, open detail, and scrollY do NOT shift.
        await page.hover('[data-activity-plot-dot="2026-05-06"]');
        const emptyPreview = await readActivityState(page);
        expect(emptyPreview.selectedDate).toBe("2026-05-09");
        expect(emptyPreview.previewDate).toBe("2026-05-06");
        expect(emptyPreview.summaryText).toContain("Preview · May 6, 2026 · 0 calls (empty day)");
        expect(emptyPreview.openCallId).toBe("v1-tests-320-fail");
        expect(Math.abs(emptyPreview.scrollY - beforeHover.scrollY)).toBeLessThanOrEqual(1);
        expect(
          Math.abs((emptyPreview.detailTop ?? 0) - (beforeHover.detailTop ?? 0)),
        ).toBeLessThanOrEqual(1);

        // Stationary pointer near top edge (y=5) of May 7 must stay stable with zero flicker.
        const may7TopBox = await page
          .locator('[data-activity-plot-dot="2026-05-07"]')
          .boundingBox();
        expect(may7TopBox).not.toBeNull();
        await page.mouse.move(may7TopBox!.x + may7TopBox!.width / 2, Math.max(5, may7TopBox!.y + 3));
        const flickerCount = await page.evaluate(
          () =>
            new Promise<number>((resolveCount) => {
              const root = document.querySelector<HTMLElement>(
                '[data-slot="tool-activity"]',
              )!;
              let changes = 0;
              const obs = new MutationObserver(() => {
                changes += 1;
              });
              obs.observe(root, {
                attributes: true,
                attributeFilter: ["data-preview-date"],
              });
              setTimeout(() => {
                obs.disconnect();
                resolveCount(changes);
              }, 300);
            }),
        );
        expect(flickerCount).toBe(0);
        const duringMay7Hover = await readActivityState(page);
        expect(duringMay7Hover.previewDate).toBe("2026-05-07");
        expect(duringMay7Hover.selectedDate).toBe("2026-05-09");
        expect(duringMay7Hover.openCallId).toBe("v1-tests-320-fail");
        expect(Math.abs(duringMay7Hover.scrollY - beforeHover.scrollY)).toBeLessThanOrEqual(1);
        expect(
          Math.abs((duringMay7Hover.detailTop ?? 0) - (beforeHover.detailTop ?? 0)),
        ).toBeLessThanOrEqual(1);

        // Moving pointer off the chart reverts preview cleanly and keeps May 9 + open failure call intact.
        await page.hover('[data-slot="activity-day-heading"]');
        const afterLeave = await readActivityState(page);
        expect(afterLeave.selectedDate).toBe("2026-05-09");
        expect(afterLeave.previewDate).toBe("");
        expect(afterLeave.openCallId).toBe("v1-tests-320-fail");
        expect(Math.abs(afterLeave.scrollY - beforeHover.scrollY)).toBeLessThanOrEqual(1);
        expect(
          Math.abs((afterLeave.detailTop ?? 0) - (beforeHover.detailTop ?? 0)),
        ).toBeLessThanOrEqual(1);

        // Wheel scroll through chart keeps selected May 9 and open failure intact.
        const chartBox = await page
          .locator('[data-activity-plot-dot="2026-05-06"]')
          .boundingBox();
        expect(chartBox).not.toBeNull();
        await page.mouse.move(
          chartBox!.x + chartBox!.width / 2,
          chartBox!.y + chartBox!.height / 2,
        );
        await page.mouse.wheel(0, 180);
        await page.mouse.wheel(0, -180);
        const afterWheel = await readActivityState(page);
        expect(afterWheel.selectedDate).toBe("2026-05-09");
        expect(afterWheel.previewDate).toBe("");
        expect(afterWheel.openCallId).toBe("v1-tests-320-fail");

        // Click May 4 on chart, then travel diagonally across May 5 chart + day-strip to calls: stays on May 4.
        await page.click('[data-activity-plot-dot="2026-05-04"]');
        expect((await readActivityState(page)).selectedDate).toBe("2026-05-04");
        const may5PlotBox = await page
          .locator('[data-activity-plot-dot="2026-05-05"]')
          .boundingBox();
        const may5BtnBox = await page
          .locator('[data-activity-day="2026-05-05"]')
          .boundingBox();
        const firstCallBox = await page
          .locator('[data-activity-call="b1-read-map"]')
          .boundingBox();
        await page.mouse.move(
          may5PlotBox!.x + may5PlotBox!.width / 2,
          may5PlotBox!.y + may5PlotBox!.height - 4,
          { steps: 4 },
        );
        await page.mouse.move(
          may5BtnBox!.x + may5BtnBox!.width / 2,
          may5BtnBox!.y + may5BtnBox!.height / 2,
          { steps: 4 },
        );
        // Hovering May 5 day-strip button must NOT select or preview May 5.
        const onDayStripHover = await readActivityState(page);
        expect(onDayStripHover.selectedDate).toBe("2026-05-04");
        expect(onDayStripHover.previewDate).toBe("");

        await page.mouse.move(
          firstCallBox!.x + firstCallBox!.width / 2,
          firstCallBox!.y + firstCallBox!.height / 2,
          { steps: 4 },
        );
        const atCalls = await readActivityState(page);
        expect(atCalls.selectedDate).toBe("2026-05-04");
        expect(atCalls.previewDate).toBe("");

        // Explicit click on May 6 empty day commits empty day panel honestly.
        await page.click('[data-activity-plot-dot="2026-05-06"]');
        const may6Empty = await readActivityState(page);
        expect(may6Empty.selectedDate).toBe("2026-05-06");
        expect(may6Empty.emptyDay).toBe(
          formatEmptyDayText("May 6, 2026", "UTC calendar day"),
        );

        // Explicit click on May 7 plot dot selects May 7 and allows inspecting its redacted failure call.
        await page.click('[data-activity-plot-dot="2026-05-07"]');
        const may7 = await readActivityState(page);
        expect(may7.selectedDate).toBe("2026-05-07");
        expect(may7.rows.map((r) => r.id)).toEqual([
          "v1-tests-fail",
          "v1-grep-width",
          "b1-edit-css",
          "b1-capture-trace",
        ]);

        await page.click('[data-activity-call="v1-tests-fail"]');
        const opened = await readActivityState(page);
        expect(opened.selectedDate).toBe("2026-05-07");
        expect(opened.openCallId).toBe("v1-tests-fail");
        expect(opened.detailText).toContain("[removed by ccu]");
        expect(opened.detailText).toContain(OUTPUT_NOT_KEPT_TEXT);

        // Escape closes open call and returns focus to its row trigger.
        await page.keyboard.press("Escape");
        const afterEscape = await readActivityState(page);
        expect(afterEscape.openCallId).toBeNull();
        expect(afterEscape.activeElCall).toBe("v1-tests-fail");

        // Roving keyboard navigation across day dots without hover: ArrowRight -> May 8, End -> May 12, Home -> May 4.
        await page.focus('[data-activity-day="2026-05-07"]');
        await page.keyboard.press("ArrowRight");
        expect((await readActivityState(page)).selectedDate).toBe("2026-05-08");
        expect((await readActivityState(page)).activeElDay).toBe("2026-05-08");

        await page.keyboard.press("End");
        expect((await readActivityState(page)).selectedDate).toBe("2026-05-12");

        await page.keyboard.press("Home");
        expect((await readActivityState(page)).selectedDate).toBe("2026-05-04");
      });
    },
    30_000,
  );

  test(
    "supports touch tap day inspection without hover at 390x844 and passes 320x568 narrow layout/touch-target audit",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        const initial = await readActivityState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.selectedDate).toBe("2026-05-09");

        // Tap an honest empty day dot on touch phone without hover.
        await page.tap('[data-activity-day="2026-05-10"]');
        const emptyTapped = await readActivityState(page);
        expect(emptyTapped.selectedDate).toBe("2026-05-10");
        expect(emptyTapped.emptyDay).toBe(
          formatEmptyDayText("May 10, 2026", "UTC calendar day"),
        );

        // Step with Previous day button back to May 9, filter to Failed, and inspect call detail.
        await page.tap('[data-activity-step="prev"]');
        expect((await readActivityState(page)).selectedDate).toBe("2026-05-09");

        await page.tap('[data-activity-filter="failed"]');
        const filtered = await readActivityState(page);
        expect(filtered.rows.map((r) => r.id)).toEqual(["v1-tests-320-fail"]);

        await page.tap('[data-activity-call="v1-tests-320-fail"]');
        expect((await readActivityState(page)).openCallId).toBe(
          "v1-tests-320-fail",
        );

        await page.tap("[data-activity-close]");
        expect((await readActivityState(page)).openCallId).toBeNull();

        // Narrow 320x568 audit with long unbroken tokens: no overflow, no clipping/ellipsis, >= 44px controls.
        await page.setViewportSize({
          width: PHONE_320_VIEWPORT.width,
          height: PHONE_320_VIEWPORT.height,
        });
        await renderActivitySpec(page, LONG_NARROW_FIXTURE);
        const narrowAudit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="tool-activity"]',
          )!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];
          if (
            cardRect.left < -0.5 ||
            cardRect.right > window.innerWidth + 0.5
          ) {
            violations.push(`card exceeds viewport ${window.innerWidth}`);
          }
          for (const el of [
            card,
            ...Array.from(card.querySelectorAll<Element>("*")),
          ]) {
            if (
              el.namespaceURI === "http://www.w3.org/2000/svg" ||
              el.closest("[hidden]")
            ) {
              continue;
            }
            const style = getComputedStyle(el);
            if (style.display === "none") continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;
            const slot = el.getAttribute("data-slot") ?? el.tagName.toLowerCase();
            if (style.overflowX === "hidden" || style.overflowX === "clip") {
              violations.push(`overflow-x=${style.overflowX} on ${slot}`);
            }
            if (style.textOverflow === "ellipsis") {
              violations.push(`text-overflow=ellipsis on ${slot}`);
            }
            if (
              rect.left < cardRect.left - 1 ||
              rect.right > cardRect.right + 1
            ) {
              violations.push(`element ${slot} exceeds card bounds`);
            }
            if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
              violations.push(
                `element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
              );
            }
          }
          const buttons = Array.from(
            card.querySelectorAll<HTMLElement>("button"),
          ).filter((el) => !el.closest("[hidden]"));
          const minControl = buttons.reduce(
            (acc, el) => {
              const r = el.getBoundingClientRect();
              return {
                width: Math.min(acc.width, r.width),
                height: Math.min(acc.height, r.height),
              };
            },
            { width: Infinity, height: Infinity },
          );
          return {
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            violations,
            minControl,
          };
        });
        expect(narrowAudit.overflow).toBe(false);
        expect(narrowAudit.violations).toEqual([]);
        expect(narrowAudit.minControl.width).toBeGreaterThanOrEqual(44);
        expect(narrowAudit.minControl.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );
});

describe("t14-tool-activity standalone demo browser checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-tool-activity",
  );

  const startDemoServer = () => {
    const mime: Record<string, string> = {
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".txt": "text/plain; charset=utf-8",
    };
    return Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req) {
        const pathname = new URL(req.url).pathname;
        const name =
          pathname === "/" || pathname === "/index.html"
            ? "index.html"
            : pathname.replace(/^\/+/, "");
        if (name.includes("..") || name.includes("/")) {
          return new Response("Not Found", { status: 404 });
        }
        const filePath = resolve(demoOutDir, name);
        if (!existsSync(filePath)) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(readFileSync(filePath), {
          headers: {
            "content-type":
              mime[extname(name)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  test(
    "loads standalone Shadow DOM demo cleanly at 320, 390, and 1280 with working day inspection and reset",
    async () => {
      const browser = await getBrowser();
      const server = startDemoServer();

      try {
        for (const vp of [
          PHONE_320_VIEWPORT,
          PHONE_390_VIEWPORT,
          DESKTOP_1280_VIEWPORT,
        ]) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            hasTouch: vp.hasTouch,
          });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
          });

          try {
            const origin = `http://127.0.0.1:${server.port}`;
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset.t14ToolActivityReady === "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-tool-activity-host",
                )!.shadowRoot!;
                const buttons = Array.from(
                  shadow.querySelectorAll<HTMLElement>("button"),
                ).filter((el) => {
                  if (el.closest("[hidden]")) return false;
                  const r = el.getBoundingClientRect();
                  return r.width > 0 && r.height > 0;
                });
                const minControl = buttons.reduce(
                  (acc, el) => {
                    const r = el.getBoundingClientRect();
                    return {
                      width: Math.min(acc.width, r.width),
                      height: Math.min(acc.height, r.height),
                    };
                  },
                  { width: Infinity, height: Infinity },
                );
                const plotRect = shadow
                  .querySelector('[data-slot="activity-plot"]')!
                  .getBoundingClientRect();
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  plotTop: plotRect.top,
                  plotBottom: plotRect.bottom,
                  dateBasis:
                    shadow
                      .querySelector('[data-slot="activity-date-basis"]')
                      ?.textContent?.trim() ?? "",
                  selectedDate:
                    shadow
                      .querySelector('[data-slot="tool-activity"]')
                      ?.getAttribute("data-selected-date") ?? "",
                  emptyDay:
                    shadow
                      .querySelector('[data-slot="activity-empty-day"]')
                      ?.textContent?.trim() ?? null,
                  rowCount: shadow.querySelectorAll(
                    '[data-slot="activity-call-trigger"]',
                  ).length,
                };
              });

            const first = await readDemo();
            expect(errors).toEqual([]);
            expect(first.overflow).toBe(false);
            expect(first.minControl.width).toBeGreaterThanOrEqual(44);
            expect(first.minControl.height).toBeGreaterThanOrEqual(44);
            expect(first.plotTop).toBeLessThan(vp.height);
            expect(first.dateBasis).toBe("Date basis: UTC calendar day");
            expect(first.selectedDate).toBe("2026-05-09");
            expect(first.rowCount).toBe(5);

            // Inspect empty day -> May 6, then May 7 multi-run day, then Reset practice -> May 9.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-tool-activity-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-activity-day="2026-05-06"]',
                )!
                .click();
            });
            const emptyState = await readDemo();
            expect(emptyState.selectedDate).toBe("2026-05-06");
            expect(emptyState.emptyDay).toBe(
              formatEmptyDayText("May 6, 2026", "UTC calendar day"),
            );

            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-tool-activity-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-activity-day="2026-05-07"]',
                )!
                .click();
            });
            const may7State = await readDemo();
            expect(may7State.selectedDate).toBe("2026-05-07");
            expect(may7State.rowCount).toBe(4);

            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-tool-activity-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const resetState = await readDemo();
            expect(resetState.selectedDate).toBe("2026-05-09");
            expect(resetState.rowCount).toBe(5);
            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );
});
