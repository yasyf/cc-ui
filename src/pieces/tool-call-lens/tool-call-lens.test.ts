import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14ToolCallLensApp } from "../../demos/t14-tool-call-lens/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_LENS_CALLS,
  T14_LENS_DESCRIPTION,
  T14_LENS_MODEL,
  T14_LENS_PRESETS,
  T14_LENS_SCOPE_LABEL,
  T14_LENS_SNAPSHOT_LINE,
  T14_LENS_STEP_SEC,
  T14_LENS_TIMELINE_END_SEC,
  T14_LENS_TIMELINE_START_SEC,
  T14_LENS_TITLE,
} from "../../demos/t14-tool-call-lens/data.ts";
import {
  DEFAULT_TITLE_TEXT,
  EMPTY_CALLS_TEXT,
  EMPTY_WINDOW_TEXT,
  NO_ARGUMENTS_TEXT,
  NO_CALLS_IN_WINDOW_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_KNOWN_DURATIONS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  NO_P95_DRIVERS_TEXT,
  OUTPUT_NOT_KEPT_TEXT,
  PERCENTILE_METHOD_TEXT,
  SELECTION_RULE_TEXT,
  ToolCallLens,
  UNKNOWN_OUTCOME_TEXT,
  buildToolCallLensModel,
  clampToolCallLensWindow,
  computeNearestRankP95,
  evaluateToolCallLensWindow,
  filterLensCalls,
  formatLensShowingCount,
  formatUnknownDurationNote,
  sortLensCalls,
  validateToolCallLensProps,
  type ToolCallLensProps,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const DEMO_FIXTURE: ToolCallLensProps = {
  scopeLabel: T14_LENS_SCOPE_LABEL,
  description: T14_LENS_DESCRIPTION,
  calls: T14_LENS_CALLS,
  timelineStartSec: T14_LENS_TIMELINE_START_SEC,
  timelineEndSec: T14_LENS_TIMELINE_END_SEC,
  stepSec: T14_LENS_STEP_SEC,
  presets: T14_LENS_PRESETS,
};

const TWENTY_CALL_FIXTURE: ToolCallLensProps = {
  scopeLabel: "20-call p95 rank verification",
  timelineStartSec: secAt(7, 0, 0),
  timelineEndSec: secAt(7, 20, 0),
  calls: Array.from({ length: 20 }, (_, i) => ({
    id: `c-${i + 1}`,
    runLabel: i < 10 ? "Builder B1" : "Reviewer V1",
    tool: i >= 18 ? "run_tests" : "read_file",
    startedAtSec: secAt(7, i, 0),
    durationSec: (i + 1) * 0.5,
    outcome: i === 19 ? ("failed" as const) : ("succeeded" as const),
  })),
};

const LONG_NARROW_FIXTURE: ToolCallLensProps = {
  title: "Narrow_320_tool_call_lens_window_header_000001",
  scopeLabel: "Unbroken_scope_label_for_320px_viewport_audit_0001",
  timelineStartSec: secAt(6, 12, 0),
  timelineEndSec: secAt(6, 40, 0),
  defaultSelectedId: "long-driver",
  presets: [
    {
      id: "long-preset",
      label: "Unbroken_preset_window_button_label_000001",
      startSec: secAt(6, 12, 0),
      endSec: secAt(6, 30, 0),
    },
  ],
  calls: [
    {
      id: "long-driver",
      runLabel: "Reviewer_V1_narrow_viewport_run_identifier_000001",
      tool: "run_verification_test_suite_narrow_check_000001",
      startedAtSec: secAt(6, 33, 0),
      durationSec: 12.4,
      outcome: "failed",
      cleanedArguments: [
        {
          name: "filter_expression_key_000001",
          value: "map_label_390_unbroken_narrow_filter_token_0000000001",
        },
      ],
    },
    {
      id: "long-unknown",
      runLabel: "Builder_B2_narrow_viewport_run_identifier_000002",
      tool: "flush_trace_narrow_viewport_unknown_duration_000002",
      startedAtSec: secAt(6, 39, 0),
      durationSec: null,
      outcome: "unknown",
    },
  ],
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

describe("tool-call-lens pure model, p95 math, windowing, and validation", () => {
  test("computes nearest-rank p95 (ceil(0.95 * N)), marks all >= p95 drivers, and separates p95 from max on 20 calls", () => {
    expect(computeNearestRankP95([])).toBeNull();
    expect(computeNearestRankP95([0])).toEqual({ p95Sec: 0, rank: 1 });
    expect(computeNearestRankP95([2.5, 0.5, 1.5])).toEqual({
      p95Sec: 2.5,
      rank: 3,
    });

    const model20 = buildToolCallLensModel(TWENTY_CALL_FIXTURE);
    const stats20 = evaluateToolCallLensWindow(
      model20.calls,
      model20.timelineStartSec,
      model20.timelineEndSec,
    );
    // 20 known calls (0.5..10.0 by 0.5): ceil(0.95 * 20) = 19 -> 9.5 s; calls #19 (9.5s) and #20 (10.0s) are >= p95.
    expect(stats20.knownDurationCount).toBe(20);
    expect(stats20.p95Rank).toBe(19);
    expect(stats20.p95DurationSec).toBe(9.5);
    expect(stats20.p95DurationLabel).toBe("9.5 s");
    expect(stats20.p95DriverIds).toEqual(["c-19", "c-20"]);
    expect(stats20.p95DriverCount).toBe(2);

    const driversOnly = filterLensCalls(
      sortLensCalls(stats20.calls, "longest"),
      "p95",
      new Set(stats20.p95DriverIds),
    );
    expect(driversOnly.map((c) => c.id)).toEqual(["c-20", "c-19"]);
  });

  test("excludes unknown durations from p95, preserves explicit zero, handles empty & unknown-only windows honestly, and enforces exact inclusive bounds", () => {
    const model = buildToolCallLensModel(DEMO_FIXTURE);
    expect(model.title).toBe(DEFAULT_TITLE_TEXT);
    expect(model.calls).toHaveLength(14);

    const fullStats = evaluateToolCallLensWindow(
      model.calls,
      T14_LENS_TIMELINE_START_SEC,
      T14_LENS_TIMELINE_END_SEC,
    );
    expect(fullStats.totalCalls).toBe(14);
    expect(fullStats.knownDurationCount).toBe(11);
    expect(fullStats.unknownDurationCount).toBe(3);
    expect(fullStats.p95Rank).toBe(11);
    expect(fullStats.p95DurationSec).toBe(12.4);
    expect(fullStats.p95DriverIds).toEqual(["v1-tests-fail"]);

    // B1 test burst (6:19:00–6:26:30): 4 calls, 1 unknown duration excluded, p95 = 9.6 s.
    const burst = evaluateToolCallLensWindow(
      model.calls,
      secAt(6, 19, 0),
      secAt(6, 26, 30),
    );
    expect(burst.totalCalls).toBe(4);
    expect(burst.knownDurationCount).toBe(3);
    expect(burst.unknownDurationCount).toBe(1);
    expect(burst.p95DurationSec).toBe(9.6);
    expect(burst.p95DriverIds).toEqual(["b1-tests-1"]);
    expect(formatUnknownDurationNote(burst.unknownDurationCount)).toBe(
      "1 call has an unknown duration (excluded from p95).",
    );

    // Idle gap (6:27:00–6:31:00): honest empty window.
    const empty = evaluateToolCallLensWindow(
      model.calls,
      secAt(6, 27, 0),
      secAt(6, 31, 0),
    );
    expect(empty.totalCalls).toBe(0);
    expect(empty.knownDurationCount).toBe(0);
    expect(empty.p95DurationSec).toBeNull();
    expect(empty.p95DurationLabel).toBe(NO_CALLS_IN_WINDOW_TEXT);
    expect(empty.p95DriverCount).toBe(0);

    // Unknown durations only (6:38:00–6:40:00): 2 calls, 0 known -> never 0 s or NaN.
    const unknownOnly = evaluateToolCallLensWindow(
      model.calls,
      secAt(6, 38, 0),
      secAt(6, 40, 0),
    );
    expect(unknownOnly.totalCalls).toBe(2);
    expect(unknownOnly.knownDurationCount).toBe(0);
    expect(unknownOnly.unknownDurationCount).toBe(2);
    expect(unknownOnly.p95DurationSec).toBeNull();
    expect(unknownOnly.p95DurationLabel).toBe(NO_KNOWN_DURATIONS_TEXT);
    expect(unknownOnly.p95DriverCount).toBe(0);

    // Exact decimal inclusive bounds and explicit 0 s duration.
    const exactModel = buildToolCallLensModel({
      scopeLabel: "Exact decimal check",
      calls: [
        {
          id: "zero-dur",
          runLabel: "B1",
          tool: "check_cache",
          startedAtSec: 0.3,
          durationSec: 0,
          outcome: "succeeded",
        },
        {
          id: "missing-dur",
          runLabel: "B1",
          tool: "flush",
          startedAtSec: 0.3,
          durationSec: null,
        },
      ],
    });
    const exactStats = evaluateToolCallLensWindow(exactModel.calls, 0.3, 0.3);
    expect(exactStats.totalCalls).toBe(2);
    expect(exactStats.knownDurationCount).toBe(1);
    expect(exactStats.unknownDurationCount).toBe(1);
    expect(exactStats.p95DurationSec).toBe(0);
    expect(exactStats.p95DurationLabel).toBe("0 s");
    expect(exactStats.p95DriverIds).toEqual(["zero-dur"]);

    expect(clampToolCallLensWindow(50, 20, 10, 40)).toEqual({
      startSec: 20,
      endSec: 40,
    });
    expect(formatLensShowingCount(1, 4, 14)).toBe(
      "Showing 1 of 4 in window (14 calls total)",
    );
  });

  test("renders selection rule, percentile method, honest empty/unknown states, and validates props strictly", () => {
    const pieceSource = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(pieceSource).toContain('../../shadcn/ui/slider.tsx"');

    const fullHtml = renderToStaticMarkup(
      React.createElement(ToolCallLens, {
        ...DEMO_FIXTURE,
        defaultSelectedId: "b2-trace-flush",
      }),
    );
    expect(fullHtml).toContain('data-piece="tool-call-lens"');
    expect(fullHtml).toContain('data-slot="card"');
    expect(fullHtml).toContain('data-slot="slider"');
    expect(fullHtml).toContain('data-slot="slider-thumb"');
    expect(fullHtml).toContain(SELECTION_RULE_TEXT);
    expect(fullHtml).toContain(PERCENTILE_METHOD_TEXT);
    expect(fullHtml).toContain("12.4 s");
    expect(fullHtml).toContain("3 calls have unknown durations (excluded from p95).");
    expect(fullHtml).toContain(NO_OUTCOME_RECORDED_TEXT);
    expect(fullHtml).toContain(UNKNOWN_OUTCOME_TEXT);
    expect(fullHtml).toContain(NO_ARGUMENTS_TEXT);
    expect(fullHtml).toContain(OUTPUT_NOT_KEPT_TEXT);
    expect(fullHtml).not.toMatch(/\bretry\b|\brerun\b/i);

    const emptyWindowHtml = renderToStaticMarkup(
      React.createElement(ToolCallLens, {
        ...DEMO_FIXTURE,
        defaultWindowStartSec: secAt(6, 27, 0),
        defaultWindowEndSec: secAt(6, 31, 0),
      }),
    );
    expect(emptyWindowHtml).toContain(EMPTY_WINDOW_TEXT);
    expect(emptyWindowHtml).toContain(NO_CALLS_IN_WINDOW_TEXT);
    expect(emptyWindowHtml).toContain(`${NO_CALLS_IN_WINDOW_TEXT}.`);
    expect(emptyWindowHtml).not.toContain(
      "All calls in window have known durations.",
    );

    const unknownOnlyHtml = renderToStaticMarkup(
      React.createElement(ToolCallLens, {
        ...DEMO_FIXTURE,
        defaultWindowStartSec: secAt(6, 38, 0),
        defaultWindowEndSec: secAt(6, 40, 0),
        defaultFilter: "p95",
      }),
    );
    expect(unknownOnlyHtml).toContain(NO_KNOWN_DURATIONS_TEXT);
    expect(unknownOnlyHtml).toContain(NO_P95_DRIVERS_TEXT);

    const emptyScopeHtml = renderToStaticMarkup(
      React.createElement(ToolCallLens, {
        scopeLabel: "Empty scope",
        calls: [],
      }),
    );
    expect(emptyScopeHtml).toContain(EMPTY_CALLS_TEXT);
    expect(emptyScopeHtml).toContain(SELECTION_RULE_TEXT);
    expect(emptyScopeHtml).toContain(PERCENTILE_METHOD_TEXT);

    expect(() =>
      validateToolCallLensProps(null as unknown as ToolCallLensProps),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallLensProps({ scopeLabel: "   ", calls: [] }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallLensProps({
        scopeLabel: "Valid",
        calls: [],
        timelineStartSec: 100,
        timelineEndSec: 50,
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallLensProps({
        scopeLabel: "Valid",
        calls: [
          T14_LENS_CALLS[0]!,
          { ...T14_LENS_CALLS[1]!, id: `  ${T14_LENS_CALLS[0]!.id}  ` },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallLensProps({
        scopeLabel: "Valid",
        calls: [{ ...T14_LENS_CALLS[0]!, durationSec: -1 }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallLensProps({
        scopeLabel: "Valid",
        calls: [{ ...T14_LENS_CALLS[0]!, tool: "bad\nline" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateToolCallLensProps({
        ...DEMO_FIXTURE,
        extraIgnored: true,
      } as ToolCallLensProps),
    ).not.toThrow();
  });

  test("t14-tool-call-lens standalone demo assets exist, are self-contained, and stay within the 400000-byte budget", () => {
    expect(T14_LENS_MODEL.calls).toHaveLength(14);
    const html = renderToStaticMarkup(React.createElement(T14ToolCallLensApp));
    expect(html).toContain('data-t14-tool-call-lens-app=""');
    expect(html).toContain('data-piece="tool-call-lens"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_LENS_TITLE);
    expect(html).toContain(T14_LENS_SNAPSHOT_LINE);
    expect(html).toContain(SELECTION_RULE_TEXT);
    expect(html).toContain(PERCENTILE_METHOD_TEXT);

    const demoSrcDir = resolve(import.meta.dir, "../../demos/t14-tool-call-lens");
    const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-tool-call-lens");
    const bundlePath = resolve(demoOutDir, "t14-tool-call-lens.js");
    const htmlPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-tool-call-lens.THIRD-PARTY-NOTICES.txt",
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
    expect(scan.exports).toContain("mountT14ToolCallLens");
    expect(scan.exports).toContain("mount");
    expect(/@property\b/.test(bundle)).toBe(false);

    const indexHtml = readFileSync(htmlPath, "utf8");
    expect(indexHtml).toContain("./t14-tool-call-lens.js");
    expect(indexHtml).not.toMatch(/https?:\/\//);
    expect(readFileSync(noticesPath, "utf8")).toBe(
      readFileSync(resolve(demoSrcDir, "THIRD-PARTY-NOTICES.txt"), "utf8"),
    );
  });
});

describe("tool-call-lens browser piece interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "tool-call-lens",
      title: "ToolCallLens interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-lens",
      beforeLabel: "Before tool call lens",
      hostId: "lens-host",
      afterId: "after-lens",
      afterLabel: "After tool call lens",
      spacers: true,
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  ToolCallLens,
  type ToolCallLensProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: ToolCallLensProps = ${JSON.stringify(DEMO_FIXTURE)};
const root = createRoot(document.getElementById("lens-host")!);
let version = 0;
const windowLog: Array<{ startSec: number; endSec: number; p95: number | null }> = [];

const renderSpec = (spec: ToolCallLensProps, remount = true) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(
      React.createElement(ToolCallLens, {
        key: version,
        ...spec,
        onWindowChange: (win, stats) =>
          windowLog.push({ startSec: win.startSec, endSec: win.endSec, p95: stats.p95DurationSec }),
      }),
    );
  });
};

renderSpec(DEFAULT_SPEC);
(window as unknown as {
  __renderLensSpec: typeof renderSpec;
  __takeWindowLog: () => typeof windowLog;
}).__renderLensSpec = renderSpec;
(window as unknown as {
  __takeWindowLog: () => typeof windowLog;
}).__takeWindowLog = () => windowLog.splice(0, windowLog.length);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderLensSpec = (page: Page, spec: ToolCallLensProps) =>
    page.evaluate((next: ToolCallLensProps) => {
      (
        window as unknown as {
          __renderLensSpec: (s: ToolCallLensProps, r?: boolean) => void;
        }
      ).__renderLensSpec(next, true);
    }, spec);

  const readLensState = (page: Page) =>
    page.evaluate(() => {
      const card = document.querySelector<HTMLElement>(
        '[data-piece="tool-call-lens"]',
      )!;
      const root = card.querySelector<HTMLElement>('[data-slot="tool-call-lens"]')!;
      const startHandle = card.querySelector<HTMLElement>(
        '[data-lens-handle="start"]',
      );
      const endHandle = card.querySelector<HTMLElement>('[data-lens-handle="end"]');
      const rows = Array.from(
        card.querySelectorAll<HTMLButtonElement>("button[data-lens-row]"),
      ).map((btn) => ({
        id: btn.getAttribute("data-call-id") ?? "",
        tool:
          btn.querySelector('[data-slot="lens-call-tool"]')?.textContent?.trim() ??
          "",
        duration:
          btn
            .querySelector('[data-slot="lens-call-duration"]')
            ?.textContent?.trim() ?? "",
        isDriver: btn.getAttribute("data-p95-driver") === "true",
        tabIndex: btn.getAttribute("tabindex"),
        expanded: btn.getAttribute("aria-expanded"),
      }));
      const active = document.activeElement as HTMLElement | null;
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        windowStart: Number(root.dataset.windowStart),
        windowEnd: Number(root.dataset.windowEnd),
        windowRange:
          card.querySelector('[data-slot="lens-window-range"]')?.textContent?.trim() ??
          null,
        p95Value:
          card.querySelector('[data-slot="lens-p95-value"]')?.textContent?.trim() ??
          null,
        p95Sample:
          card.querySelector('[data-slot="lens-p95-sample"]')?.textContent?.trim() ??
          null,
        driversSummary:
          card
            .querySelector('[data-slot="lens-drivers-summary"]')
            ?.textContent?.trim() ?? null,
        unknownNote:
          card
            .querySelector('[data-slot="lens-unknown-duration-note"]')
            ?.textContent?.trim() ?? null,
        selectionRule:
          card.querySelector('[data-slot="lens-selection-rule"]')?.textContent?.trim() ??
          null,
        percentileMethod:
          card
            .querySelector('[data-slot="lens-percentile-method"]')
            ?.textContent?.trim() ?? null,
        emptyWindowText:
          card.querySelector('[data-slot="lens-empty-window"] p')?.textContent?.trim() ??
          null,
        noDriversText:
          card.querySelector('[data-slot="lens-no-drivers"]')?.textContent?.trim() ??
          null,
        detailCallId:
          card
            .querySelector('[data-slot="lens-detail"]')
            ?.getAttribute("data-call-id") ?? null,
        detailNote:
          card
            .querySelector('[data-slot="lens-detail-p95-note"]')
            ?.textContent?.trim() ?? null,
        startAriaValueText: startHandle?.getAttribute("aria-valuetext") ?? null,
        endAriaValueText: endHandle?.getAttribute("aria-valuetext") ?? null,
        rows,
        activeId: active?.id ?? null,
        activeHandle: active?.getAttribute("data-lens-handle") ?? null,
        activeCallId: active?.getAttribute("data-call-id") ?? null,
        activeIsClose: Boolean(active?.hasAttribute("data-lens-detail-close")),
      };
    });

  test(
    "supports pointer drag, presets, honest empty & unknown-only windows, detail disclosure, and passes 390 and 320 narrow layout audits",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        const initial = await readLensState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.p95Value).toBe("12.4 s");
        expect(initial.selectionRule).toBe(SELECTION_RULE_TEXT);
        expect(initial.percentileMethod).toBe(PERCENTILE_METHOD_TEXT);
        expect(initial.rows[0]?.id).toBe("v1-tests-fail");
        expect(initial.rows[0]?.isDriver).toBe(true);

        // Drag right handle to roughly the midpoint (~6:26 AM) -> excludes Reviewer V1 12.4 s, drops p95 to 9.6 s!
        await page.locator('[data-slot="lens-track"]').scrollIntoViewIfNeeded();
        const endBox = await page
          .locator('[data-lens-handle="end"]')
          .boundingBox();
        const plotBox = await page.locator('[data-slot="lens-plot"]').boundingBox();
        expect(endBox).not.toBeNull();
        expect(plotBox).not.toBeNull();
        await page.mouse.move(
          endBox!.x + endBox!.width / 2,
          endBox!.y + endBox!.height / 2,
        );
        await page.mouse.down();
        await page.mouse.move(
          plotBox!.x + plotBox!.width * 0.52,
          endBox!.y + endBox!.height / 2,
          { steps: 8 },
        );
        await page.mouse.up();

        const afterDrag = await readLensState(page);
        expect(afterDrag.windowEnd).toBeLessThan(T14_LENS_TIMELINE_END_SEC);
        expect(afterDrag.p95Value).toBe("9.6 s");
        expect(afterDrag.rows[0]?.id).toBe("b1-tests-1");

        // Preset: Idle gap (empty) -> honest empty window + recovery button.
        await activateControl(
          page.locator('button[data-lens-preset="idle-gap"]'),
          true,
        );
        const emptyWin = await readLensState(page);
        expect(emptyWin.p95Value).toBe(NO_CALLS_IN_WINDOW_TEXT);
        expect(emptyWin.emptyWindowText).toBe(EMPTY_WINDOW_TEXT);
        expect(emptyWin.unknownNote).toBe(`${NO_CALLS_IN_WINDOW_TEXT}.`);
        expect(emptyWin.unknownNote).not.toContain(
          "All calls in window have known durations",
        );
        expect(emptyWin.rows).toEqual([]);

        // Preset: Unknown durations only -> excludes both unknown durations honestly, never 0 s.
        await activateControl(
          page.locator('button[data-lens-preset="missing-only"]'),
          true,
        );
        const unknownOnly = await readLensState(page);
        expect(unknownOnly.p95Value).toBe(NO_KNOWN_DURATIONS_TEXT);
        expect(unknownOnly.unknownNote).toBe(
          "2 calls have unknown durations (excluded from p95).",
        );
        expect(unknownOnly.rows.map((r) => [r.id, r.duration])).toEqual([
          ["v1-archive-check", NO_DURATION_RECORDED_TEXT],
          ["b2-trace-flush", NO_DURATION_RECORDED_TEXT],
        ]);

        // Filter to p95 drivers in unknown-only window -> honest no-drivers message.
        await activateControl(page.locator('button[data-lens-filter="p95"]'), true);
        expect((await readLensState(page)).noDriversText).toBe(NO_P95_DRIVERS_TEXT);
        await activateControl(page.locator('button[data-lens-filter="all"]'), true);

        // Preset: B1 test burst -> open driver row, then switch to Early setup (closes out-of-window detail).
        await activateControl(
          page.locator('button[data-lens-preset="b1-burst"]'),
          true,
        );
        const burst = await readLensState(page);
        expect(burst.p95Value).toBe("9.6 s");
        expect(burst.unknownNote).toBe(
          "1 call has an unknown duration (excluded from p95).",
        );
        await activateControl(
          page.locator('button[data-call-id="b1-tests-1"]'),
          true,
        );
        expect((await readLensState(page)).detailCallId).toBe("b1-tests-1");

        await activateControl(
          page.locator('button[data-lens-preset="early-setup"]'),
          true,
        );
        const early = await readLensState(page);
        expect(early.p95Value).toBe("1.4 s");
        expect(early.detailCallId).toBeNull();

        // Narrow 320x568 audit with long unbroken tokens: no overflow, no clipping/ellipsis, >= 44px controls.
        await page.setViewportSize({ width: 320, height: 568 });
        await renderLensSpec(page, LONG_NARROW_FIXTURE);
        const narrowAudit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="tool-call-lens"]',
          )!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];
          if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
            violations.push(`card exceeds viewport ${window.innerWidth}`);
          }
          for (const el of [card, ...Array.from(card.querySelectorAll<Element>("*"))]) {
            if (el.namespaceURI === "http://www.w3.org/2000/svg" || el.closest("[hidden]")) {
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
            if (rect.left < cardRect.left - 1 || rect.right > cardRect.right + 1) {
              violations.push(`element ${slot} exceeds card bounds`);
            }
            if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
              violations.push(
                `element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
              );
            }
          }
          const interactive = Array.from(
            card.querySelectorAll<HTMLElement>('button, [role="slider"]'),
          ).filter((el) => !el.closest("[hidden]"));
          const minControl = interactive.reduce(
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
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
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

  test(
    "provides desktop keyboard window adjustment (sliders + steps + forced-colors focus) and roving row keyboard navigation at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const initial = await readLensState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.rows[0]?.tabIndex).toBe("0");
        expect(initial.rows[1]?.tabIndex).toBe("-1");

        // Verify desktop column alignment across header and rows.
        const alignment = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="tool-call-lens"]',
          )!;
          const header = card.querySelector<HTMLElement>('[data-slot="lens-columns"]')!;
          const headerRects = {
            toolLeft: header.querySelector('[data-slot="lens-col-tool"]')!.getBoundingClientRect().left,
            runLeft: header.querySelector('[data-slot="lens-col-run"]')!.getBoundingClientRect().left,
            startLeft: header.querySelector('[data-slot="lens-col-start"]')!.getBoundingClientRect().left,
            durationRight: header.querySelector('[data-slot="lens-col-duration"]')!.getBoundingClientRect().right,
            statusRight: header.querySelector('[data-slot="lens-col-status"]')!.getBoundingClientRect().right,
          };
          const rowRects = Array.from(
            card.querySelectorAll<HTMLButtonElement>("button[data-lens-row]"),
          ).map((btn) => ({
            toolLeft: btn.querySelector('[data-slot="lens-call-tool"]')!.getBoundingClientRect().left,
            runLeft: btn.querySelector('[data-slot="lens-call-run"]')!.getBoundingClientRect().left,
            startLeft: btn.querySelector('[data-slot="lens-call-start"]')!.getBoundingClientRect().left,
            durationRight: btn.querySelector('[data-slot="lens-call-duration"]')!.getBoundingClientRect().right,
            statusRight: btn.querySelector('[data-slot="lens-call-status"]')!.getBoundingClientRect().right,
          }));
          return { headerRects, rowRects };
        });
        for (const r of alignment.rowRects) {
          expect(Math.abs(r.toolLeft - alignment.headerRects.toolLeft)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.runLeft - alignment.headerRects.runLeft)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.startLeft - alignment.headerRects.startLeft)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.durationRight - alignment.headerRects.durationRight)).toBeLessThanOrEqual(1);
          expect(Math.abs(r.statusRight - alignment.headerRects.statusRight)).toBeLessThanOrEqual(1);
        }

        // Tab from #before-lens directly into the Window start slider handle.
        await page.locator("#before-lens").focus();
        await page.keyboard.press("Tab");
        expect((await readLensState(page)).activeHandle).toBe("start");

        // Forced-colors visible outline on focused slider handle.
        await page.emulateMedia({ forcedColors: "active" });
        try {
          const forcedSlider = await page.evaluate(() => {
            const el = document.querySelector<HTMLElement>(
              '[data-lens-handle="start"]',
            )!;
            const style = getComputedStyle(el);
            return {
              focusVisible: el.matches(":focus-visible"),
              outlineStyle: style.outlineStyle,
              outlineWidth: parseFloat(style.outlineWidth),
            };
          });
          expect(forcedSlider.focusVisible).toBe(true);
          expect(forcedSlider.outlineStyle).toBe("solid");
          expect(forcedSlider.outlineWidth).toBeGreaterThanOrEqual(2);
        } finally {
          await page.emulateMedia({ forcedColors: "none" });
        }

        // ArrowRight (+60s) and PageUp (+300s) advance window start via keyboard.
        await page.keyboard.press("ArrowRight");
        expect((await readLensState(page)).windowStart).toBe(
          T14_LENS_TIMELINE_START_SEC + 60,
        );
        await page.keyboard.press("PageUp");
        expect((await readLensState(page)).windowStart).toBe(
          T14_LENS_TIMELINE_START_SEC + 360,
        );
        await page.keyboard.press("Home");
        expect((await readLensState(page)).windowStart).toBe(
          T14_LENS_TIMELINE_START_SEC,
        );

        // Tab to Window end slider, PageDown x3 (-15 min -> 6:25:00 AM) drops p95 from 12.4 s to 9.6 s.
        await page.keyboard.press("Tab");
        expect((await readLensState(page)).activeHandle).toBe("end");
        await page.keyboard.press("PageDown");
        await page.keyboard.press("PageDown");
        await page.keyboard.press("PageDown");
        const afterEndKeys = await readLensState(page);
        expect(afterEndKeys.windowEnd).toBe(T14_LENS_TIMELINE_END_SEC - 900);
        expect(afterEndKeys.p95Value).toBe("9.6 s");
        expect(afterEndKeys.rows[0]?.id).toBe("b1-tests-1");

        // End key restores timelineEndSec -> p95 returns to 12.4 s.
        await page.keyboard.press("End");
        expect((await readLensState(page)).p95Value).toBe("12.4 s");

        // Focus roving call list: ArrowDown, Enter to open detail, Tab to Close, Escape returns focus to row.
        await page.locator('button[data-call-id="v1-tests-fail"]').focus();
        await page.keyboard.press("ArrowDown");
        expect((await readLensState(page)).activeCallId).toBe("b1-tests-1");
        await page.keyboard.press("Home");
        expect((await readLensState(page)).activeCallId).toBe("v1-tests-fail");
        await page.keyboard.press("Enter");
        const opened = await readLensState(page);
        expect(opened.detailCallId).toBe("v1-tests-fail");
        expect(opened.detailNote).toContain("12.4 s");

        await page.keyboard.press("Tab");
        expect((await readLensState(page)).activeIsClose).toBe(true);
        await page.keyboard.press("Escape");
        const closed = await readLensState(page);
        expect(closed.detailCallId).toBeNull();
        expect(closed.activeCallId).toBe("v1-tests-fail");

        // Verify Tab exits the roving list to #after-lens in a single press.
        await page.keyboard.press("Tab");
        expect((await readLensState(page)).activeId).toBe("after-lens");
      });
    },
    30_000,
  );

  test(
    "brushes new range from initial full selection (mouse & touch), pans smaller windows, and preserves V1 selection on 320/390 taps and vertical page scroll swipes",
    async () => {
      const dispatchTouchGesture = async (
        page: Page,
        fromX: number,
        fromY: number,
        toX: number,
        toY: number,
        steps = 8,
      ) => {
        const cdp = await page.context().newCDPSession(page);
        try {
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [{ x: Math.round(fromX), y: Math.round(fromY), id: 1 }],
          });
          for (let i = 1; i <= steps; i += 1) {
            const t = i / steps;
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [
                {
                  x: Math.round(fromX + (toX - fromX) * t),
                  y: Math.round(fromY + (toY - fromY) * t),
                  id: 1,
                },
              ],
            });
          }
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
        } finally {
          await cdp.detach();
        }
      };

      const centerTrack = (page: Page) =>
        page.evaluate(() => {
          const track = document.querySelector<HTMLElement>(
            '[data-slot="lens-track"]',
          );
          if (!track) return;
          const rect = track.getBoundingClientRect();
          window.scrollBy(0, rect.top - Math.round(window.innerHeight * 0.45));
        });

      for (const vp of [
        PHONE_390_VIEWPORT,
        { name: "phone-320", width: 320, height: 568, hasTouch: true },
      ]) {
        await withPiecePage(fixture, vp, async (page) => {
          // Verify shared shadcn/Radix two-thumb slider structure and pan-y touch policy on plot/track.
          const sliderMeta = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>(
              '[data-piece="tool-call-lens"]',
            )!;
            const track = card.querySelector<HTMLElement>(
              '[data-slot="lens-track"]',
            )!;
            const plot = card.querySelector<HTMLElement>(
              '[data-slot="lens-plot"]',
            )!;
            const slider = card.querySelector<HTMLElement>('[data-slot="slider"]');
            const thumbs = card.querySelectorAll<HTMLElement>(
              '[data-slot="slider-thumb"][role="slider"]',
            );
            return {
              hasSlider: slider !== null,
              thumbCount: thumbs.length,
              trackTouchAction: getComputedStyle(track).touchAction,
              plotTouchAction: getComputedStyle(plot).touchAction,
            };
          });
          expect(sliderMeta.hasSlider).toBe(true);
          expect(sliderMeta.thumbCount).toBe(2);
          expect(sliderMeta.trackTouchAction).toBe("pan-y");
          expect(sliderMeta.plotTouchAction).toBe("pan-y");

          // 1. Initial full selection: 30% -> 60% mouse drag brushes a new narrowed range.
          await centerTrack(page);
          const plotBox = await page
            .locator('[data-slot="lens-plot"]')
            .boundingBox();
          expect(plotBox).not.toBeNull();
          const midY = plotBox!.y + plotBox!.height / 2;

          await page.mouse.move(plotBox!.x + plotBox!.width * 0.3, midY);
          await page.mouse.down();
          await page.mouse.move(plotBox!.x + plotBox!.width * 0.6, midY, {
            steps: 8,
          });
          await page.mouse.up();

          const afterMouseBrush = await readLensState(page);
          expect(afterMouseBrush.windowStart).toBeGreaterThan(
            T14_LENS_TIMELINE_START_SEC + 300,
          );
          expect(afterMouseBrush.windowEnd).toBeLessThan(
            T14_LENS_TIMELINE_END_SEC - 400,
          );
          expect(
            afterMouseBrush.windowEnd - afterMouseBrush.windowStart,
          ).toBeGreaterThan(300);

          // 2. Smaller-window pan: dragging horizontally inside selection shifts window keeping width.
          const selBox = await page
            .locator('[data-slot="lens-window-selection"]')
            .boundingBox();
          expect(selBox).not.toBeNull();
          const panStartX = selBox!.x + selBox!.width / 2;
          const panStartY = selBox!.y + selBox!.height / 2;
          const beforePanWidth =
            afterMouseBrush.windowEnd - afterMouseBrush.windowStart;
          await page.mouse.move(panStartX, panStartY);
          await page.mouse.down();
          await page.mouse.move(panStartX + plotBox!.width * 0.15, panStartY, {
            steps: 8,
          });
          await page.mouse.up();

          const afterPan = await readLensState(page);
          expect(afterPan.windowStart).toBeGreaterThan(
            afterMouseBrush.windowStart + 60,
          );
          expect(afterPan.windowEnd).toBeGreaterThan(
            afterMouseBrush.windowEnd + 60,
          );
          expect(
            Math.abs(
              afterPan.windowEnd - afterPan.windowStart - beforePanWidth,
            ),
          ).toBeLessThanOrEqual(2);

          // 3. Reset to full window, then 30% -> 60% touch drag selects a new range.
          await activateControl(
            page.locator("button[data-lens-reset-window]"),
            true,
          );
          await centerTrack(page);
          const touchPlotBox = await page
            .locator('[data-slot="lens-plot"]')
            .boundingBox();
          expect(touchPlotBox).not.toBeNull();
          const touchMidY = touchPlotBox!.y + touchPlotBox!.height / 2;
          await dispatchTouchGesture(
            page,
            touchPlotBox!.x + touchPlotBox!.width * 0.3,
            touchMidY,
            touchPlotBox!.x + touchPlotBox!.width * 0.6,
            touchMidY,
          );

          const afterTouchBrush = await readLensState(page);
          expect(afterTouchBrush.windowStart).toBeGreaterThan(
            T14_LENS_TIMELINE_START_SEC + 300,
          );
          expect(afterTouchBrush.windowEnd).toBeLessThan(
            T14_LENS_TIMELINE_END_SEC - 400,
          );
          expect(
            afterTouchBrush.windowEnd - afterTouchBrush.windowStart,
          ).toBeGreaterThan(300);

          // 4. V1 preset: tap outside selection preserves V1 window (never collapses to one instant).
          // Separate the V1 tap from the instant CDP touch brush above so Chromium's
          // post-gesture tap recognizer does not suppress the synthesized click.
          await page.waitForTimeout(300);
          await activateControl(
            page.locator('button[data-lens-preset="v1-review"]'),
            true,
          );
          const v1Start = secAt(6, 32, 0);
          const v1End = secAt(6, 37, 0);
          const afterV1 = await readLensState(page);
          expect(afterV1.windowStart).toBe(v1Start);
          expect(afterV1.windowEnd).toBe(v1End);

          await centerTrack(page);
          const v1PlotBox = await page
            .locator('[data-slot="lens-plot"]')
            .boundingBox();
          expect(v1PlotBox).not.toBeNull();
          const outsideX = v1PlotBox!.x + v1PlotBox!.width * 0.2;
          const outsideY = v1PlotBox!.y + v1PlotBox!.height * 0.65;

          await page.touchscreen.tap(outsideX, outsideY);
          const afterTap = await readLensState(page);
          expect(afterTap.windowStart).toBe(v1Start);
          expect(afterTap.windowEnd).toBe(v1End);

          // 5. Vertical touch swipe outside selection allows vertical page scroll and preserves V1 window.
          const scrollBefore = await page.evaluate(() => window.scrollY);
          await dispatchTouchGesture(
            page,
            outsideX,
            outsideY,
            outsideX,
            Math.max(24, outsideY - 160),
            10,
          );
          await page.evaluate(
            () =>
              new Promise<void>((resolveFrame) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolveFrame()),
                ),
              ),
          );
          const scrollAfter = await page.evaluate(() => window.scrollY);
          const afterSwipe = await readLensState(page);
          expect(afterSwipe.windowStart).toBe(v1Start);
          expect(afterSwipe.windowEnd).toBe(v1End);
          expect(scrollAfter).toBeGreaterThan(scrollBefore);
        });
      }
    },
    45_000,
  );
});

describe("t14-tool-call-lens standalone demo browser checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-tool-call-lens");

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
        const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
        if (rel.includes("..")) return new Response("Forbidden", { status: 403 });
        const file = join(demoOutDir, rel);
        if (!existsSync(file)) return new Response("Not Found", { status: 404 });
        return new Response(Bun.file(file), {
          headers: {
            "content-type": mime[extname(file)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  for (const vp of [
    { name: "phone-320", width: 320, height: 568, hasTouch: true },
    { name: "phone-390", width: 390, height: 844, hasTouch: true },
    { name: "desktop-1280", width: 1280, height: 800, hasTouch: false },
  ]) {
    test(
      `renders standalone demo cleanly with zero network/storage leaks and interactive window updates at ${vp.name}`,
      async () => {
        const server = startDemoServer();
        const browser = await getBrowser();
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          hasTouch: vp.hasTouch,
        });
        const page = await context.newPage();
        const errors: string[] = [];
        const requests: string[] = [];
        page.on("pageerror", (err) => errors.push(err.message));
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });
        page.on("request", (req) => requests.push(req.url()));

        try {
          const origin = `http://127.0.0.1:${server.port}`;
          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.t14ToolCallLensReady === "yes",
          );

          const readDemo = () =>
            page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-tool-call-lens-host",
              )!.shadowRoot!;
              const controls = Array.from(
                shadow.querySelectorAll<HTMLElement>('button, [role="slider"]'),
              ).filter((el) => {
                if (el.closest("[hidden]")) return false;
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              });
              const undersized = controls
                .map((el) => {
                  const r = el.getBoundingClientRect();
                  return { width: r.width, height: r.height };
                })
                .filter((r) => r.width < 44 || r.height < 44);
              return {
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
                storageCount: localStorage.length + sessionStorage.length,
                undersizedCount: undersized.length,
                banner:
                  shadow
                    .querySelector('[data-slot="practice-banner"]')
                    ?.textContent?.trim() ?? null,
                p95:
                  shadow
                    .querySelector('[data-slot="lens-p95-value"]')
                    ?.textContent?.trim() ?? null,
                selectionRule:
                  shadow
                    .querySelector('[data-slot="lens-selection-rule"]')
                    ?.textContent?.trim() ?? null,
                percentileMethod:
                  shadow
                    .querySelector('[data-slot="lens-percentile-method"]')
                    ?.textContent?.trim() ?? null,
              };
            });

          const first = await readDemo();
          expect(first.overflow).toBe(false);
          expect(first.storageCount).toBe(0);
          expect(first.undersizedCount).toBe(0);
          expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
          expect(first.p95).toBe("12.4 s");
          expect(first.selectionRule).toBe(SELECTION_RULE_TEXT);
          expect(first.percentileMethod).toBe(PERCENTILE_METHOD_TEXT);

          // Interact inside Shadow DOM: pick B1 burst -> 9.6 s, Idle gap -> empty, Reset practice -> 12.4 s.
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-tool-call-lens-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-lens-preset="b1-burst"]',
              )!
              .click();
          });
          expect((await readDemo()).p95).toBe("9.6 s");

          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-tool-call-lens-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-lens-preset="idle-gap"]',
              )!
              .click();
          });
          expect((await readDemo()).p95).toBe(NO_CALLS_IN_WINDOW_TEXT);

          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-tool-call-lens-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
              .click();
          });
          const afterReset = await readDemo();
          expect(afterReset.p95).toBe("12.4 s");
          expect(afterReset.overflow).toBe(false);

          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }
          expect(errors).toEqual([]);
        } finally {
          await context.close();
          server.stop(true);
        }
      },
      30_000,
    );
  }
});
