import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  T14_RUN_ROWS,
  T14_V1_SEQUENCE_ACTOR,
  parseClockMinutes,
} from "../../demos/orchard-practice/data.ts";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import {
  DURATION_NOT_RECORDED_TEXT,
  MIN_BAR_WIDTH_PCT,
  MISSING_CALLS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  NO_RUN_COST_RECORDED_TEXT,
  START_NOT_RECORDED_TEXT,
  TraceWaterfall,
  buildTraceWaterfallModel,
  formatWaterfallAxisNote,
  formatWaterfallDuration,
  validateTraceWaterfallProps,
  type TraceWaterfallCall,
  type TraceWaterfallProps,
  type TraceWaterfallScale,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const T14_V1_ROW = T14_RUN_ROWS.find((row) => row.id === "V1")!;
const V1_RUN_START_SEC = parseClockMinutes(T14_V1_ROW.start) * 60;
const V1_RUN_END_SEC = parseClockMinutes(T14_V1_ROW.end) * 60;
const V1_RUN_COST_DOLLARS = T14_V1_ROW.costCents / 100;

const V1_CALLS: readonly TraceWaterfallCall[] = [
  {
    id: "v1-read",
    tool: "read_file",
    startSec: secAt(6, 32, 0),
    durationSec: 0.04,
    outcome: "succeeded",
  },
  {
    id: "v1-tests",
    tool: "run_tests",
    startSec: secAt(6, 33, 0),
    durationSec: 12.4,
    outcome: "failed",
  },
  {
    id: "v1-grep",
    tool: "grep",
    startSec: secAt(6, 39, 0),
    durationSec: 0.2,
    outcome: "succeeded",
  },
];

const V1_FIXTURE: TraceWaterfallProps = {
  title: "T-14 Reviewer V1 trace waterfall",
  actor: T14_V1_SEQUENCE_ACTOR,
  runId: T14_V1_ROW.id,
  taskId: "T-14",
  runStartSec: V1_RUN_START_SEC,
  runEndSec: V1_RUN_END_SEC,
  runCost: { dollars: V1_RUN_COST_DOLLARS, reported: true },
  calls: V1_CALLS,
};

const LONG_NARROW_FIXTURE: TraceWaterfallProps = {
  title: "Narrow_320_trace_waterfall_verification_header_000001",
  actor: "Reviewer_V1_narrow_viewport_actor_identifier_000001",
  runId: "V1_narrow_run_id_000001",
  taskId: "T14_narrow_task_id_000001",
  runStartSec: V1_RUN_START_SEC,
  runEndSec: V1_RUN_END_SEC,
  runCost: { dollars: 0, reported: true },
  defaultSelectedId: "narrow-1",
  calls: [
    {
      id: "narrow-1",
      tool: "read_project_source_file_narrow_check_000001",
      startSec: secAt(6, 32, 0),
      durationSec: 0.04,
      outcome: "succeeded",
    },
    {
      id: "narrow-2",
      tool: "instant_zero_duration_marker_narrow_check_000002",
      startSec: secAt(6, 33, 0),
      durationSec: 0,
      outcome: "succeeded",
    },
    {
      id: "narrow-3",
      tool: "unrecorded_duration_tool_narrow_check_000003",
      startSec: secAt(6, 39, 0),
      durationSec: null,
    },
  ],
};

const NARROW_320_VIEWPORT: PieceViewport = {
  name: "narrow-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const DESKTOP_1280_VIEWPORT: PieceViewport = {
  name: "desktop-1280",
  width: 1280,
  height: 800,
  hasTouch: false,
};

describe("trace-waterfall pure model, layout, and validation", () => {
  test("reuses T-14 Reviewer V1 fixture, leads with slowest call and 12.64 s in 8 min, and computes both axes with min-width disclosure", () => {
    expect(V1_RUN_START_SEC).toBe(secAt(6, 32, 0));
    expect(V1_RUN_END_SEC).toBe(secAt(6, 40, 0));
    expect(V1_RUN_COST_DOLLARS).toBe(0.66);

    const model = buildTraceWaterfallModel({
      ...V1_FIXTURE,
      // Out-of-order input still sorts chronologically by startSec.
      calls: [V1_CALLS[2]!, V1_CALLS[0]!, V1_CALLS[1]!],
    });

    expect(model.runWindowText).toBe("6:32–6:40 AM");
    expect(model.runDurationSec).toBe(480);
    expect(formatWaterfallDuration(model.runDurationSec)).toBe("8 min");
    expect(model.recordedCallsTotalSec).toBe(12.64);
    expect(model.activeSpanSec).toBe(12.64);
    expect(model.omittedGapSec).toBe(467.36);
    expect(model.hasOverlap).toBe(false);
    expect(model.leadText).toBe(
      "Slowest call: run_tests (12.4 s, failed) · 12.64 s of calls in 8 min",
    );
    expect(model.runCost).toEqual({
      isReported: true,
      dollars: 0.66,
      summaryText: "$0.66 per run (not per call)",
      detailText: "$0.66 for the entire run (not per call)",
    });

    expect(
      model.calls.map((c) => [
        c.id,
        c.tool,
        c.startText,
        c.durationText,
        c.outcomeLabel,
      ]),
    ).toEqual([
      ["v1-read", "read_file", "6:32:00 AM", "0.04 s", "Succeeded"],
      ["v1-tests", "run_tests", "6:33:00 AM", "12.4 s", "Failed"],
      ["v1-grep", "grep", "6:39:00 AM", "0.2 s", "Succeeded"],
    ]);

    const [readCall, testsCall, grepCall] = model.calls;
    expect(readCall).toBeDefined();
    expect(testsCall).toBeDefined();
    expect(grepCall).toBeDefined();

    // Call time axis omits idle gaps: 0.04 s, 12.4 s, 0.2 s across 12.64 s active span.
    expect(readCall!.callTimeBar.rawLeftPct).toBeCloseTo(0, 6);
    expect(readCall!.callTimeBar.rawWidthPct).toBeCloseTo(
      (0.04 / 12.64) * 100,
      6,
    );
    expect(readCall!.callTimeBar.displayWidthPct).toBe(MIN_BAR_WIDTH_PCT);
    expect(readCall!.callTimeBar.isMinWidthExaggerated).toBe(true);
    expect(readCall!.callTimeBar.isLeftShifted).toBe(false);
    expect(readCall!.callTimeBar.shareText).toBe("~0.32%");

    expect(testsCall!.callTimeBar.rawLeftPct).toBeCloseTo(
      (0.04 / 12.64) * 100,
      6,
    );
    expect(testsCall!.callTimeBar.rawWidthPct).toBeCloseTo(
      (12.4 / 12.64) * 100,
      6,
    );
    expect(testsCall!.callTimeBar.isMinWidthExaggerated).toBe(false);

    expect(grepCall!.callTimeBar.rawLeftPct).toBeCloseTo(
      (12.44 / 12.64) * 100,
      6,
    );
    expect(grepCall!.callTimeBar.rawWidthPct).toBeCloseTo(
      (0.2 / 12.64) * 100,
      6,
    );
    expect(grepCall!.callTimeBar.isMinWidthExaggerated).toBe(false);
    expect(model.callTimeExaggeratedCount).toBe(1);

    // Full run axis places calls on the actual 8 min (480 s) run clock.
    expect(readCall!.fullRunBar.rawLeftPct).toBeCloseTo(0, 6);
    expect(readCall!.fullRunBar.rawWidthPct).toBeCloseTo((0.04 / 480) * 100, 6);
    expect(readCall!.fullRunBar.displayWidthPct).toBe(MIN_BAR_WIDTH_PCT);
    expect(readCall!.fullRunBar.isMinWidthExaggerated).toBe(true);
    expect(readCall!.fullRunBar.isLeftShifted).toBe(false);
    expect(readCall!.fullRunBar.shareText).toBe("<0.01%");

    expect(testsCall!.fullRunBar.rawLeftPct).toBeCloseTo(12.5, 6);
    expect(testsCall!.fullRunBar.rawWidthPct).toBeCloseTo(
      (12.4 / 480) * 100,
      6,
    );
    expect(testsCall!.fullRunBar.isMinWidthExaggerated).toBe(false);

    expect(grepCall!.fullRunBar.rawLeftPct).toBeCloseTo(87.5, 6);
    expect(grepCall!.fullRunBar.rawWidthPct).toBeCloseTo((0.2 / 480) * 100, 6);
    expect(grepCall!.fullRunBar.displayWidthPct).toBe(MIN_BAR_WIDTH_PCT);
    expect(grepCall!.fullRunBar.isMinWidthExaggerated).toBe(true);
    expect(grepCall!.fullRunBar.isLeftShifted).toBe(false);
    expect(grepCall!.fullRunBar.shareText).toBe("~0.04%");
    expect(model.fullRunExaggeratedCount).toBe(2);

    const callTimeNote = formatWaterfallAxisNote(model, "call-time");
    expect(callTimeNote).toContain("omits 7m 47.36s of idle gaps");
    expect(callTimeNote).toContain("preserves overlaps");
    expect(callTimeNote).toContain(
      `1 tiny bar under ${MIN_BAR_WIDTH_PCT}% width is widened to ${MIN_BAR_WIDTH_PCT}% minimum`,
    );
    expect(callTimeNote).toContain("edges may shift");
    expect(callTimeNote).toContain("apparent overlaps may be artificial");
    expect(callTimeNote.toLowerCase()).not.toContain("exact");

    const fullRunNote = formatWaterfallAxisNote(model, "full-run");
    expect(fullRunNote).toContain("actual run clock");
    expect(fullRunNote).toContain("6:32:00 AM–6:40:00 AM, 8 min");
    expect(fullRunNote).toContain(
      `2 tiny bars under ${MIN_BAR_WIDTH_PCT}% width are widened to ${MIN_BAR_WIDTH_PCT}% minimum`,
    );
    expect(fullRunNote).toContain("edges may shift");
    expect(fullRunNote).toContain("apparent overlaps may be artificial");
    expect(fullRunNote.toLowerCase()).not.toContain("exact");
  });

  test("preserves overlapping call geometry while omitting idle gaps on Call time axis", () => {
    const model = buildTraceWaterfallModel({
      runStartSec: 0,
      runEndSec: 120,
      calls: [
        { id: "c1", tool: "lint", startSec: 10, durationSec: 10, outcome: "succeeded" },
        { id: "c2", tool: "typecheck", startSec: 15, durationSec: 10, outcome: "succeeded" },
        { id: "c3", tool: "grep", startSec: 100, durationSec: 5, outcome: "succeeded" },
      ],
    });

    expect(model.recordedCallsTotalSec).toBe(25);
    expect(model.activeSpanSec).toBe(20);
    expect(model.omittedGapSec).toBe(100);
    expect(model.hasOverlap).toBe(true);
    expect(model.leadText).toBe(
      "Slowest calls (tied): lint, typecheck (10 s each) · 25 s of calls in 2 min",
    );

    const [c1, c2, c3] = model.calls;
    expect([
      [c1!.callTimeBar.rawLeftPct, c1!.callTimeBar.rawWidthPct],
      [c2!.callTimeBar.rawLeftPct, c2!.callTimeBar.rawWidthPct],
      [c3!.callTimeBar.rawLeftPct, c3!.callTimeBar.rawWidthPct],
    ]).toEqual([
      [0, 50],
      [25, 50],
      [75, 25],
    ]);

    // On Full run, the 75 s gap between 25 s and 100 s stays proportional.
    expect(c1!.fullRunBar.rawLeftPct).toBeCloseTo((10 / 120) * 100, 6);
    expect(c2!.fullRunBar.rawLeftPct).toBeCloseTo((15 / 120) * 100, 6);
    expect(c3!.fullRunBar.rawLeftPct).toBeCloseTo((100 / 120) * 100, 6);
  });

  test("distinguishes missing from zero across duration, start time, run cost, outcomes, and empty runs without inventing values", () => {
    const reportedZeroCost = buildTraceWaterfallModel({
      runStartSec: 0,
      runEndSec: 10,
      runCost: { dollars: 0, reported: true },
      calls: [
        { id: "z0", tool: "ping", startSec: 2, durationSec: 0, outcome: "succeeded" },
        { id: "m-dur", tool: "read_file", startSec: 4, durationSec: null },
        {
          id: "m-start",
          tool: "grep",
          startSec: null,
          durationSec: 2.5,
          outcomeLabel: "Succeeded",
        },
        { id: "m-both", tool: "edit_file" },
      ],
    });

    expect(reportedZeroCost.runCost).toEqual({
      isReported: true,
      dollars: 0,
      summaryText: "$0.00 per run (not per call)",
      detailText: "$0.00 for the entire run (not per call)",
    });

    const [zeroDur, missingDur, missingStart, missingBoth] =
      reportedZeroCost.calls;
    expect(zeroDur!.durationSec).toBe(0);
    expect(zeroDur!.durationText).toBe("0 s");
    expect(zeroDur!.callTimeBar.plotted).toBe(true);
    expect(zeroDur!.callTimeBar.isZeroDuration).toBe(true);
    expect(zeroDur!.callTimeBar.isMinWidthExaggerated).toBe(false);

    expect(missingDur!.durationSec).toBeUndefined();
    expect(missingDur!.durationText).toBe(DURATION_NOT_RECORDED_TEXT);
    expect(missingDur!.outcome).toBeUndefined();
    expect(missingDur!.outcomeLabel).toBe(NO_OUTCOME_RECORDED_TEXT);
    expect(missingDur!.callTimeBar.plotted).toBe(false);
    expect(missingDur!.callTimeBar.unplottedReason).toBe(
      DURATION_NOT_RECORDED_TEXT,
    );

    // Missing start time is never coerced to 12:00:00 AM, and omitted outcome never infers Succeeded.
    expect(missingStart!.startSec).toBeUndefined();
    expect(missingStart!.startText).toBe(START_NOT_RECORDED_TEXT);
    expect(missingStart!.durationSec).toBe(2.5);
    expect(missingStart!.outcome).toBeUndefined();
    expect(missingStart!.outcomeLabel).toBe(NO_OUTCOME_RECORDED_TEXT);
    expect(missingStart!.callTimeBar.plotted).toBe(false);
    expect(missingStart!.fullRunBar.plotted).toBe(false);

    expect(missingBoth!.startText).toBe(START_NOT_RECORDED_TEXT);
    expect(missingBoth!.durationText).toBe(DURATION_NOT_RECORDED_TEXT);
    expect(missingBoth!.callTimeBar.plotted).toBe(false);
    expect(missingBoth!.callTimeBar.unplottedReason).toBe(
      "Start time and duration not recorded",
    );

    // Unreported zero placeholder and missing/false cost stay missing.
    for (const missingCost of [
      undefined,
      null,
      { dollars: 0 },
      { dollars: null },
      { dollars: 0.66, reported: false },
    ]) {
      const m = buildTraceWaterfallModel({
        runStartSec: 0,
        runEndSec: 10,
        runCost: missingCost,
        calls: [],
      });
      expect(m.runCost.isReported).toBe(false);
      expect(m.runCost.summaryText).toBe(NO_RUN_COST_RECORDED_TEXT);
      expect(m.runCost.detailText).toBe(
        `${NO_RUN_COST_RECORDED_TEXT} (per-call cost not recorded)`,
      );
    }

    // Exact decimal arithmetic fits 0.1 + 0.2 <= 0.3 without float overflow.
    const exactDec = buildTraceWaterfallModel({
      runStartSec: 0.1,
      runEndSec: 0.3,
      calls: [{ id: "fp", tool: "read_file", startSec: 0.1, durationSec: 0.2 }],
    });
    expect(exactDec.recordedCallsTotalSec).toBe(0.2);
    expect(exactDec.calls[0]!.endSec).toBe(0.3);

    // Empty run renders empty state cleanly without inferring cost or outcomes.
    const emptyHtml = renderToStaticMarkup(
      React.createElement(TraceWaterfall, {
        runStartSec: V1_RUN_START_SEC,
        runEndSec: V1_RUN_END_SEC,
        calls: [],
      }),
    );
    expect(emptyHtml).toContain('data-piece="trace-waterfall"');
    expect(emptyHtml).toContain(MISSING_CALLS_TEXT);
    expect(emptyHtml).toContain(NO_RUN_COST_RECORDED_TEXT);
    expect(emptyHtml).not.toContain("Succeeded");

    // Non-matching or blank selection ID leaves all rows collapsed; outer whitespace trims.
    for (const unselected of ["   ", "missing-id"]) {
      const html = renderToStaticMarkup(
        React.createElement(TraceWaterfall, {
          ...V1_FIXTURE,
          selectedId: unselected,
        }),
      );
      expect(html).not.toContain('data-slot="waterfall-detail"');
    }
    const trimmedSelectedHtml = renderToStaticMarkup(
      React.createElement(TraceWaterfall, {
        ...V1_FIXTURE,
        selectedId: " v1-tests ",
      }),
    );
    expect(trimmedSelectedHtml).toContain(
      'data-slot="waterfall-detail" data-call-id="v1-tests"',
    );
  });

  test("discloses shifted widened markers on both scales, removes false exactness on rounded shares, and reconciles rounded durations with totals", () => {
    const tailSpec: TraceWaterfallProps = {
      runStartSec: 0,
      runEndSec: 100,
      selectedId: "tail",
      calls: [
        {
          id: "main",
          tool: "run_tests",
          startSec: 0,
          durationSec: 99.9,
          outcome: "succeeded",
        },
        {
          id: "tail",
          tool: "read_file",
          startSec: 99.9,
          durationSec: 0.1,
          outcome: "succeeded",
        },
      ],
    };
    const tailModel = buildTraceWaterfallModel(tailSpec);
    expect(tailModel.hasOverlap).toBe(false);
    expect(tailModel.omittedGapSec).toBe(0);
    expect(tailModel.callTimeExaggeratedCount).toBe(1);
    expect(tailModel.fullRunExaggeratedCount).toBe(1);

    const tailCall = tailModel.calls[1]!;
    for (const bar of [tailCall.callTimeBar, tailCall.fullRunBar]) {
      expect(bar.rawLeftPct).toBeCloseTo(99.9, 6);
      expect(bar.rawWidthPct).toBeCloseTo(0.1, 6);
      expect(bar.displayLeftPct).toBe(98.5);
      expect(bar.displayWidthPct).toBe(MIN_BAR_WIDTH_PCT);
      expect(bar.isMinWidthExaggerated).toBe(true);
      expect(bar.isLeftShifted).toBe(true);
      expect(bar.shareText).toBe("0.1%");
    }

    for (const scale of ["call-time", "full-run"] as const) {
      const html = renderToStaticMarkup(
        React.createElement(TraceWaterfall, { ...tailSpec, scale }),
      );
      expect(html).toContain(
        'data-min-width-exaggerated="true" data-left-shifted="true"',
      );
      expect(html).toContain(
        'data-display-left-pct="98.5" data-display-width-pct="1.5"',
      );
      expect(html).toContain("border-dashed");
      expect(html).toContain("forced-colors:[background:Canvas]");
      expect(html).toContain(
        "Widened marker (1.5% min, shifted left to fit): edges may shift; apparent overlaps may be artificial.",
      );
      expect(html).toContain(
        "shifted left to fit (share: 0.1% of 1m 40s); edges may shift and apparent overlaps may be artificial.",
      );
      if (scale === "call-time") {
        expect(html).toContain("(no idle gaps omitted)");
        expect(html).toContain(">1m 40s active call time</span>");
        expect(html).not.toContain("(gaps omitted)");
      }
      expect(html.toLowerCase()).not.toContain("exact");
    }

    const v1ReadCallTimeHtml = renderToStaticMarkup(
      React.createElement(TraceWaterfall, {
        ...V1_FIXTURE,
        scale: "call-time",
        selectedId: "v1-read",
      }),
    );
    expect(v1ReadCallTimeHtml).toContain("omits 7m 47.36s of idle gaps");
    expect(v1ReadCallTimeHtml).toContain(">12.64 s active call time</span>");
    expect(v1ReadCallTimeHtml).not.toContain("(gaps omitted)");
    expect(v1ReadCallTimeHtml).toContain(
      "Widened marker (1.5% min): edges may shift; apparent overlaps may be artificial.",
    );
    expect(v1ReadCallTimeHtml).toContain(
      "(share: ~0.32% of 12.64 s); edges may shift and apparent overlaps may be artificial.",
    );
    expect(v1ReadCallTimeHtml.toLowerCase()).not.toContain("exact");

    const v1ReadFullRunHtml = renderToStaticMarkup(
      React.createElement(TraceWaterfall, {
        ...V1_FIXTURE,
        scale: "full-run",
        selectedId: "v1-read",
      }),
    );
    expect(v1ReadFullRunHtml).toContain("(share: &lt;0.01% of 8 min)");
    expect(v1ReadFullRunHtml.toLowerCase()).not.toContain("exact");

    // Six-place duration rounding marks approximations explicitly and reconciles summed totals.
    expect(formatWaterfallDuration(0.000001)).toBe("0.000001 s");
    expect(formatWaterfallDuration(0.0000006)).toBe("~0.000001 s");
    expect(formatWaterfallDuration(0.0000012)).toBe("~0.000001 s");
    expect(formatWaterfallDuration(0.0000004)).toBe("<0.000001 s");
    expect(formatWaterfallDuration(59.9999996)).toBe("~1 min");
    expect(formatWaterfallDuration(60.0000006)).toBe("~1m 0.000001s");

    const roundedTwo = buildTraceWaterfallModel({
      runStartSec: 0,
      runEndSec: 1,
      calls: [
        {
          id: "r1",
          tool: "call_a",
          startSec: 0,
          durationSec: 0.0000006,
          outcome: "succeeded",
        },
        {
          id: "r2",
          tool: "call_b",
          startSec: 0.5,
          durationSec: 0.0000006,
          outcome: "succeeded",
        },
      ],
    });
    expect(roundedTwo.recordedCallsTotalSec).toBe(0.0000012);
    expect(roundedTwo.calls.map((c) => c.durationText)).toEqual([
      "~0.000001 s",
      "~0.000001 s",
    ]);
    expect(roundedTwo.leadText).toBe(
      "Slowest calls (tied): call_a, call_b (~0.000001 s each) · ~0.000001 s of calls (summed before rounding) in 1 s",
    );
    expect(formatWaterfallAxisNote(roundedTwo, "call-time")).toContain(
      "omits ~0.999999 s of idle gaps",
    );

    const roundedFive = buildTraceWaterfallModel({
      runStartSec: 0,
      runEndSec: 1,
      calls: [0, 0.1, 0.2, 0.3, 0.4].map((startSec, idx) => ({
        id: `f${idx}`,
        tool: `t${idx}`,
        startSec,
        durationSec: 0.0000006,
        outcome: "succeeded" as const,
      })),
    });
    expect(roundedFive.recordedCallsTotalSec).toBe(0.000003);
    expect(roundedFive.leadText).toContain(
      "0.000003 s of calls (summed before rounding) in 1 s",
    );
  });

  test("rejects invalid bounds, duplicate IDs, invalid outcomes/scales, and unsafe text", () => {
    expect(() => validateTraceWaterfallProps(V1_FIXTURE)).not.toThrow();

    const invalidCases: TraceWaterfallProps[] = [
      { ...V1_FIXTURE, runStartSec: -1 },
      { ...V1_FIXTURE, runEndSec: V1_RUN_START_SEC - 1 },
      { ...V1_FIXTURE, scale: "invalid" as TraceWaterfallScale },
      { ...V1_FIXTURE, defaultScale: "invalid" as TraceWaterfallScale },
      { ...V1_FIXTURE, runCost: { dollars: -0.1, reported: true } },
      {
        ...V1_FIXTURE,
        calls: [V1_CALLS[0]!, { ...V1_CALLS[1]!, id: " v1-read " }],
      },
      {
        ...V1_FIXTURE,
        calls: [{ id: "   ", tool: "read_file", startSec: V1_RUN_START_SEC }],
      },
      {
        ...V1_FIXTURE,
        calls: [{ id: "c1", tool: "   ", startSec: V1_RUN_START_SEC }],
      },
      {
        ...V1_FIXTURE,
        calls: [
          {
            id: "oob-start",
            tool: "read_file",
            startSec: V1_RUN_END_SEC + 1,
            durationSec: 0,
          },
        ],
      },
      {
        runStartSec: 0.1,
        runEndSec: 0.3,
        calls: [
          {
            id: "fp-overflow",
            tool: "read_file",
            startSec: 0.1,
            durationSec: 0.200000000001,
          },
        ],
      },
      {
        ...V1_FIXTURE,
        calls: [
          {
            id: "neg-dur",
            tool: "read_file",
            startSec: V1_RUN_START_SEC,
            durationSec: -0.01,
          },
        ],
      },
      {
        ...V1_FIXTURE,
        calls: [
          {
            id: "bad-outcome",
            tool: "read_file",
            startSec: V1_RUN_START_SEC,
            durationSec: 1,
            outcome: "passed" as TraceWaterfallCall["outcome"],
          },
        ],
      },
    ];

    for (const invalid of invalidCases) {
      expect(() => validateTraceWaterfallProps(invalid)).toThrow(TypeError);
    }

    for (const unsafeText of [
      "\u001b[31mread_file\u001b[0m",
      "line 1\nline 2",
      "tool_\u202Eelif",
      "tool\u2066isolate\u2069",
      "line\u2028sep",
      "para\u2029sep",
    ]) {
      expect(() =>
        validateTraceWaterfallProps({
          ...V1_FIXTURE,
          calls: [{ ...V1_CALLS[0]!, tool: unsafeText }],
        }),
      ).toThrow(TypeError);
    }
  });
});

describe("trace-waterfall shared-browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "trace-waterfall",
      title: "TraceWaterfall interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-waterfall",
      beforeLabel: "Before waterfall",
      hostId: "waterfall-host",
      afterId: "after-waterfall",
      afterLabel: "After waterfall",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  TraceWaterfall,
  type TraceWaterfallProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: TraceWaterfallProps = ${JSON.stringify(V1_FIXTURE)};
const root = createRoot(document.getElementById("waterfall-host")!);
let version = 0;

const renderSpec = (spec: TraceWaterfallProps, remount = true) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(React.createElement(TraceWaterfall, { key: version, ...spec }));
  });
};

renderSpec(DEFAULT_SPEC);
(window as unknown as { __renderWaterfallSpec: typeof renderSpec }).__renderWaterfallSpec = renderSpec;
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderWaterfall = (
    page: Page,
    spec: TraceWaterfallProps,
    remount = true,
  ) =>
    page.evaluate(
      ({ next, doRemount }) => {
        (
          window as unknown as {
            __renderWaterfallSpec: (
              s: TraceWaterfallProps,
              r?: boolean,
            ) => void;
          }
        ).__renderWaterfallSpec(next, doRemount);
      },
      { next: spec, doRemount: remount },
    );

  const runNarrowAudit = (page: Page) =>
    page.evaluate(() => {
      const card = document.querySelector<HTMLElement>(
        '[data-piece="trace-waterfall"]',
      )!;
      const cardRect = card.getBoundingClientRect();
      const violations: string[] = [];

      if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
        violations.push(
          `card bounds [${cardRect.left.toFixed(1)}, ${cardRect.right.toFixed(1)}] exceed viewport ${window.innerWidth}`,
        );
      }

      for (const el of [card, ...Array.from(card.querySelectorAll<Element>("*"))]) {
        if (el.namespaceURI === "http://www.w3.org/2000/svg") continue;
        if (el.closest("[hidden]")) continue;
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
        const lineClamp = style.getPropertyValue("-webkit-line-clamp").trim();
        if (lineClamp && lineClamp !== "none") {
          violations.push(`line-clamp=${lineClamp} on ${slot}`);
        }
        if (rect.left < cardRect.left - 1 || rect.right > cardRect.right + 1) {
          violations.push(
            `element ${slot} [${rect.left.toFixed(1)}, ${rect.right.toFixed(1)}] exceeds card [${cardRect.left.toFixed(1)}, ${cardRect.right.toFixed(1)}]`,
          );
        }
        if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
          violations.push(
            `element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
          );
        }
      }

      const buttons = Array.from(
        card.querySelectorAll<HTMLButtonElement>("button"),
      ).map((btn) => {
        const r = btn.getBoundingClientRect();
        return { width: r.width, height: r.height };
      });

      return {
        viewportWidth: window.innerWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        violations,
        buttons,
      };
    });

  test(
    "handles whole-row touch disclosure, scale switch preserving detail, and clean wrapping at 320x568 and 390x844",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        const initial = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="trace-waterfall"]',
          )!;
          const rows = Array.from(
            root.querySelectorAll<HTMLButtonElement>(
              "button[data-waterfall-row]",
            ),
          ).map((btn) => {
            const bar = btn.querySelector<HTMLElement>(
              '[data-slot="waterfall-bar"]',
            );
            const r = btn.getBoundingClientRect();
            return {
              id: btn.dataset.callId,
              tool: btn
                .querySelector('[data-slot="waterfall-tool"]')
                ?.textContent?.trim(),
              start: btn
                .querySelector('[data-slot="waterfall-start"]')
                ?.textContent?.trim(),
              duration: btn
                .querySelector('[data-slot="waterfall-duration"]')
                ?.textContent?.trim(),
              outcome: btn
                .querySelector('[data-slot="waterfall-outcome"]')
                ?.textContent?.trim(),
              exaggerated: bar?.dataset.minWidthExaggerated ?? null,
              widenedNote:
                btn
                  .querySelector('[data-slot="waterfall-bar-widened"]')
                  ?.textContent?.trim() ?? null,
              width: r.width,
              height: r.height,
            };
          });
          return {
            scale: root.dataset.scale,
            lead: root
              .querySelector('[data-slot="waterfall-lead"]')
              ?.textContent?.trim(),
            context: root
              .querySelector('[data-slot="waterfall-context"]')
              ?.textContent?.trim(),
            runWindow: root
              .querySelector('[data-slot="waterfall-run-window"]')
              ?.textContent?.trim(),
            runCost: root
              .querySelector('[data-slot="waterfall-run-cost"]')
              ?.textContent?.trim(),
            axisNote: root
              .querySelector('[data-slot="waterfall-axis-note"]')
              ?.textContent?.trim(),
            callTimePressed: root
              .querySelector('[data-waterfall-scale="call-time"]')
              ?.getAttribute("aria-pressed"),
            fullRunPressed: root
              .querySelector('[data-waterfall-scale="full-run"]')
              ?.getAttribute("aria-pressed"),
            openDetails: root.querySelectorAll('[data-slot="waterfall-detail"]')
              .length,
            rows,
          };
        });

        expect(initial.scale).toBe("call-time");
        expect(initial.lead).toBe(
          "Slowest call: run_tests (12.4 s, failed) · 12.64 s of calls in 8 min",
        );
        expect(initial.context).toBe("Reviewer V1 · V1 · T-14");
        expect(initial.runWindow).toBe("6:32–6:40 AM");
        expect(initial.runCost).toBe("$0.66 per run (not per call)");
        expect(initial.axisNote).toContain("omits 7m 47.36s of idle gaps");
        expect(initial.axisNote).toContain("1 tiny bar under 1.5% width");
        expect(initial.callTimePressed).toBe("true");
        expect(initial.fullRunPressed).toBe("false");
        expect(initial.openDetails).toBe(0);
        expect(
          initial.rows.map((r) => [
            r.id,
            r.tool,
            r.start,
            r.duration,
            r.outcome,
            r.exaggerated,
            r.widenedNote,
          ]),
        ).toEqual([
          [
            "v1-read",
            "read_file",
            "6:32:00 AM",
            "0.04 s",
            "Succeeded",
            "true",
            "Widened marker (1.5% min): edges may shift; apparent overlaps may be artificial.",
          ],
          ["v1-tests", "run_tests", "6:33:00 AM", "12.4 s", "Failed", "false", null],
          ["v1-grep", "grep", "6:39:00 AM", "0.2 s", "Succeeded", "false", null],
        ]);

        const audit320Initial = await runNarrowAudit(page);
        expect(audit320Initial.overflow).toBe(false);
        expect(audit320Initial.violations).toEqual([]);
        for (const btn of audit320Initial.buttons) {
          expect(btn.width).toBeGreaterThanOrEqual(44);
          expect(btn.height).toBeGreaterThanOrEqual(44);
        }

        // Tap whole row 2 (run_tests) at 320x568.
        await activateControl(
          page.locator('button[data-call-id="v1-tests"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="waterfall-detail"]')
              ?.getAttribute("data-call-id") === "v1-tests",
        );

        const testsDetail = await page.evaluate(() => {
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-tests"]',
          )!;
          const details = Array.from(
            document.querySelectorAll<HTMLElement>(
              '[data-slot="waterfall-detail"]',
            ),
          );
          const detail = details[0]!;
          const closeBtn = detail.querySelector<HTMLButtonElement>(
            "button[data-waterfall-detail-close]",
          )!;
          const vh = window.innerHeight;
          const tRect = trigger.getBoundingClientRect();
          const dRect = detail.getBoundingClientRect();
          const cRect = closeBtn.getBoundingClientRect();
          return {
            openCount: details.length,
            role: detail.getAttribute("role"),
            labelledBy: detail.getAttribute("aria-labelledby"),
            triggerId: trigger.id,
            start: detail
              .querySelector('[data-slot="waterfall-detail-start"]')
              ?.textContent?.trim(),
            length: detail
              .querySelector('[data-slot="waterfall-detail-length"]')
              ?.textContent?.trim(),
            outcome: detail
              .querySelector('[data-slot="waterfall-detail-outcome"]')
              ?.textContent?.trim(),
            runCost: detail
              .querySelector('[data-slot="waterfall-detail-run-cost"]')
              ?.textContent?.trim(),
            inView:
              tRect.top >= -1 &&
              dRect.bottom <= vh + 1 &&
              cRect.top >= -1 &&
              cRect.bottom <= vh + 1,
          };
        });
        expect(testsDetail).toEqual({
          openCount: 1,
          role: "region",
          labelledBy: testsDetail.triggerId,
          triggerId: testsDetail.triggerId,
          start: "6:33:00 AM",
          length: "12.4 s",
          outcome: "Failed",
          runCost: "$0.66 for the entire run (not per call)",
          inView: true,
        });

        // Switch to Full run via touch: detail stays open and bars shift to run clock.
        await activateControl(
          page.locator('button[data-waterfall-scale="full-run"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trace-waterfall"]')
              ?.getAttribute("data-scale") === "full-run",
        );

        const afterFullRun = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="trace-waterfall"]',
          )!;
          const bars = Array.from(
            root.querySelectorAll<HTMLElement>('[data-slot="waterfall-bar"]'),
          ).map((bar) => ({
            rawLeft: Number(bar.dataset.rawLeftPct),
            exaggerated: bar.dataset.minWidthExaggerated,
          }));
          return {
            openCallId: root
              .querySelector('[data-slot="waterfall-detail"]')
              ?.getAttribute("data-call-id"),
            axisNote: root
              .querySelector('[data-slot="waterfall-axis-note"]')
              ?.textContent?.trim(),
            bars,
          };
        });
        expect(afterFullRun.openCallId).toBe("v1-tests");
        expect(afterFullRun.axisNote).toContain("actual run clock");
        expect(afterFullRun.axisNote).toContain("2 tiny bars under 1.5% width");
        expect(afterFullRun.bars.map((b) => b.rawLeft)).toEqual([0, 12.5, 87.5]);
        expect(afterFullRun.bars.map((b) => b.exaggerated)).toEqual([
          "true",
          "false",
          "true",
        ]);

        // Resize same touch context to 390x844: open row 1 (closes row 2), check exaggeration note & Close.
        await page.setViewportSize({ width: 390, height: 844 });
        await activateControl(
          page.locator('button[data-call-id="v1-read"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="waterfall-detail"]')
              ?.getAttribute("data-call-id") === "v1-read",
        );
        const readDetail390 = await page.evaluate(() => {
          const details = document.querySelectorAll(
            '[data-slot="waterfall-detail"]',
          );
          const detail = details[0]!;
          return {
            openCount: details.length,
            start: detail
              .querySelector('[data-slot="waterfall-detail-start"]')
              ?.textContent?.trim(),
            length: detail
              .querySelector('[data-slot="waterfall-detail-length"]')
              ?.textContent?.trim(),
            outcome: detail
              .querySelector('[data-slot="waterfall-detail-outcome"]')
              ?.textContent?.trim(),
            runCost: detail
              .querySelector('[data-slot="waterfall-detail-run-cost"]')
              ?.textContent?.trim(),
            barNote: detail
              .querySelector('[data-slot="waterfall-detail-bar-note"]')
              ?.textContent?.trim(),
          };
        });
        expect(readDetail390.openCount).toBe(1);
        expect(readDetail390.start).toBe("6:32:00 AM");
        expect(readDetail390.length).toBe("0.04 s");
        expect(readDetail390.outcome).toBe("Succeeded");
        expect(readDetail390.runCost).toBe(
          "$0.66 for the entire run (not per call)",
        );
        expect(readDetail390.barNote).toContain("widened to 1.5% minimum");
        expect(readDetail390.barNote).toContain("(share: <0.01% of 8 min)");
        expect(readDetail390.barNote).toContain("edges may shift");
        expect(readDetail390.barNote).toContain(
          "apparent overlaps may be artificial",
        );
        expect(readDetail390.barNote?.toLowerCase()).not.toContain("exact");

        const audit390 = await runNarrowAudit(page);
        expect(audit390.overflow).toBe(false);
        expect(audit390.violations).toEqual([]);

        await activateControl(
          page.locator("button[data-waterfall-detail-close]"),
          true,
        );
        await page.waitForFunction(
          () => document.querySelector('[data-slot="waterfall-detail"]') === null,
        );

        // Long narrow 320 px strings, zero duration, missing duration, and $0.00 reported cost wrap cleanly.
        await page.setViewportSize({ width: 320, height: 568 });
        await renderWaterfall(page, LONG_NARROW_FIXTURE);
        const auditLong320 = await runNarrowAudit(page);
        expect(auditLong320.overflow).toBe(false);
        expect(auditLong320.violations).toEqual([]);
        for (const btn of auditLong320.buttons) {
          expect(btn.width).toBeGreaterThanOrEqual(44);
          expect(btn.height).toBeGreaterThanOrEqual(44);
        }
      });
    },
    25_000,
  );

  test(
    "supports roving arrows/Home/End, Enter/Space, scale switch preserving detail and focus, Close/Escape return, and normal + forced-colors focus at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const baseline = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="trace-waterfall"]',
          )!;
          const row1 = card.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-read"]',
          )!;
          const row2 = card.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-tests"]',
          )!;
          const row3 = card.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-grep"]',
          )!;
          const fullRunBtn = card.querySelector<HTMLButtonElement>(
            'button[data-waterfall-scale="full-run"]',
          )!;
          return {
            cardSlot: card.getAttribute("data-slot"),
            collapsibleCount: card.querySelectorAll('[data-slot="collapsible"]')
              .length,
            row1Tab: row1.getAttribute("tabindex"),
            row2Tab: row2.getAttribute("tabindex"),
            row3Tab: row3.getAttribute("tabindex"),
            row1Shadow: getComputedStyle(row1).boxShadow,
            row2Shadow: getComputedStyle(row2).boxShadow,
            fullRunShadow: getComputedStyle(fullRunBtn).boxShadow,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(baseline.cardSlot).toBe("card");
        expect(baseline.collapsibleCount).toBe(3);
        expect([baseline.row1Tab, baseline.row2Tab, baseline.row3Tab]).toEqual([
          "0",
          "-1",
          "-1",
        ]);
        expect(baseline.overflow).toBe(false);

        const expectForcedColorsOutline = async (
          activeSelector: string,
          idleSelector: string,
        ) => {
          await page.emulateMedia({ forcedColors: "active" });
          try {
            const state = await page.evaluate(
              ({ activeSel, idleSel }) => {
                const card = document.querySelector<HTMLElement>(
                  '[data-piece="trace-waterfall"]',
                )!;
                const activeEl =
                  document.querySelector<HTMLButtonElement>(activeSel)!;
                const idleEl =
                  document.querySelector<HTMLButtonElement>(idleSel)!;
                const style = getComputedStyle(activeEl);
                return {
                  forced: window.matchMedia("(forced-colors: active)").matches,
                  focusVisible: activeEl.matches(":focus-visible"),
                  boxShadow: style.boxShadow,
                  outlineStyle: style.outlineStyle,
                  outlineWidth: parseFloat(style.outlineWidth),
                  outlineOffset: parseFloat(style.outlineOffset),
                  outlineColor: style.outlineColor,
                  cardBg: getComputedStyle(card).backgroundColor,
                  idleOutlineStyle: getComputedStyle(idleEl).outlineStyle,
                };
              },
              { activeSel: activeSelector, idleSel: idleSelector },
            );
            expect(state.forced).toBe(true);
            expect(state.focusVisible).toBe(true);
            expect(state.boxShadow).toBe("none");
            expect(state.outlineStyle).toBe("solid");
            expect(state.outlineWidth).toBeGreaterThanOrEqual(2);
            expect(state.outlineOffset).toBeGreaterThanOrEqual(2);
            expect(state.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
            expect(state.outlineColor).not.toBe("transparent");
            expect(state.outlineColor).not.toBe(state.cardBg);
            expect(state.idleOutlineStyle).toBe("none");
          } finally {
            await page.emulateMedia({ forcedColors: "none" });
          }
        };

        // Tab past Call time and Full run onto the roving row trigger (v1-read).
        await page.locator("#before-waterfall").focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        await page.waitForFunction((baseShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-read"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== baseShadow,
          );
        }, baseline.row1Shadow);

        // Roving keyboard navigation: ArrowDown, End, ArrowUp, Home, ArrowDown.
        await page.keyboard.press("ArrowDown");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.callId,
          ),
        ).toBe("v1-tests");

        await page.keyboard.press("End");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.callId,
          ),
        ).toBe("v1-grep");

        await page.keyboard.press("ArrowUp");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.callId,
          ),
        ).toBe("v1-tests");

        await page.keyboard.press("Home");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.callId,
          ),
        ).toBe("v1-read");

        await page.keyboard.press("ArrowDown");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.callId,
          ),
        ).toBe("v1-tests");

        // Held Enter opens v1-tests once.
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="waterfall-detail"]')
              ?.getAttribute("data-call-id") === "v1-tests",
        );

        // Shift+Tab to Full run and Space switches scale while preserving BOTH open detail AND focus on Full run.
        await page.keyboard.press("Shift+Tab");
        expect(
          await page.evaluate(
            () =>
              (document.activeElement as HTMLElement | null)?.dataset
                .waterfallScale,
          ),
        ).toBe("full-run");

        await page.keyboard.press("Space");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trace-waterfall"]')
              ?.getAttribute("data-scale") === "full-run",
        );

        const afterScaleKey = await page.evaluate((baseShadow: string) => {
          const fullRunBtn = document.querySelector<HTMLButtonElement>(
            'button[data-waterfall-scale="full-run"]',
          )!;
          return {
            focusOnFullRun: document.activeElement === fullRunBtn,
            focusVisible: fullRunBtn.matches(":focus-visible"),
            shadowChanged: getComputedStyle(fullRunBtn).boxShadow !== baseShadow,
            pressed: fullRunBtn.getAttribute("aria-pressed"),
            openCallId: document
              .querySelector('[data-slot="waterfall-detail"]')
              ?.getAttribute("data-call-id"),
          };
        }, baseline.fullRunShadow);
        expect(afterScaleKey).toEqual({
          focusOnFullRun: true,
          focusVisible: true,
          shadowChanged: true,
          pressed: "true",
          openCallId: "v1-tests",
        });

        await expectForcedColorsOutline(
          'button[data-waterfall-scale="full-run"]',
          'button[data-waterfall-scale="call-time"]',
        );

        // Tab returns directly to roving v1-tests row, then Tab reaches Close inside open detail.
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.callId,
          ),
        ).toBe("v1-tests");

        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.hasAttribute(
                "data-waterfall-detail-close",
              ) ?? false,
          ),
        ).toBe(true);

        await expectForcedColorsOutline(
          "button[data-waterfall-detail-close]",
          'button[data-call-id="v1-tests"]',
        );

        // Escape closes detail and returns visible focus to v1-tests row trigger.
        await page.keyboard.press("Escape");
        await page.waitForFunction((baseShadow: string) => {
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-call-id="v1-tests"]',
          );
          return Boolean(
            document.querySelector('[data-slot="waterfall-detail"]') === null &&
              trigger &&
              trigger.getAttribute("aria-expanded") === "false" &&
              document.activeElement === trigger &&
              trigger.matches(":focus-visible") &&
              getComputedStyle(trigger).boxShadow !== baseShadow,
          );
        }, baseline.row2Shadow);

        await expectForcedColorsOutline(
          'button[data-call-id="v1-tests"]',
          'button[data-call-id="v1-read"]',
        );

        // Space opens v1-tests again; activating Close via Enter closes and returns focus to v1-tests.
        await page.keyboard.press("Space");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="waterfall-detail"]')
              ?.getAttribute("data-call-id") === "v1-tests",
        );
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document.querySelector('[data-slot="waterfall-detail"]') === null &&
            document.activeElement ===
              document.querySelector('button[data-call-id="v1-tests"]'),
        );

        // Next Tab exits the waterfall directly to #after-waterfall (roving tabIndex leaves no extra stops).
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(() => document.activeElement?.id ?? null),
        ).toBe("after-waterfall");
      });
    },
    25_000,
  );
});
