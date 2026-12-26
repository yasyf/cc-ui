import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { T14RunViewsApp } from "../../demos/t14-run-views/app.tsx";
import {
  T14_BUILDER_STEPS,
  T14_GAP_THRESHOLD_SEC,
  T14_LEAD_GAP,
  T14_LEAD_HEADLINE,
  T14_RUN_END_SEC,
  T14_RUN_START_SEC,
  T14_SUMMARY_TEXT,
  T14_TIMING_ROWS,
  T14_TIMING_SUMMARY,
  T14_TRAILING_GAP,
} from "../../demos/t14-run-views/data.ts";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import {
  AgentTiming,
  DEFAULT_GAP_THRESHOLD_SEC,
  MISSING_STEPS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  buildTimingRows,
  formatClockMinute,
  formatClockTime,
  formatClockWindow,
  formatDurationSec,
  formatGapId,
  formatGapLabel,
  formatGapThresholdNote,
  formatStepId,
  formatTimingSummary,
  validateAgentTimingProps,
  type AgentTimingProps,
  type AgentTimingStep,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const SAMPLE_RUN_START_SEC = secAt(6, 12, 0);
const SAMPLE_RUN_END_SEC = secAt(6, 31, 0);

const SAMPLE_GAP_1_ID = formatGapId(secAt(6, 12, 0) + 0.1, secAt(6, 15, 0));
const SAMPLE_GAP_2_ID = formatGapId(secAt(6, 15, 0) + 0.8, secAt(6, 19, 50));
const SAMPLE_GAP_3_ID = formatGapId(secAt(6, 19, 50) + 9.6, secAt(6, 26, 0));
const SAMPLE_GAP_4_ID = formatGapId(secAt(6, 26, 0) + 8.1, secAt(6, 28, 0));
const SAMPLE_GAP_5_ID = formatGapId(secAt(6, 28, 0) + 0.3, SAMPLE_RUN_END_SEC);

const SAMPLE_RUN_STEPS: readonly AgentTimingStep[] = [
  {
    id: "run-1",
    tool: "read_file",
    startSec: secAt(6, 12, 0),
    durationSec: 0.1,
    outcome: "succeeded",
  },
  {
    id: "run-2",
    tool: "edit_file",
    startSec: secAt(6, 15, 0),
    durationSec: 0.8,
    outcome: "succeeded",
  },
  {
    id: "run-3",
    tool: "run_tests",
    startSec: secAt(6, 19, 50),
    durationSec: 9.6,
    outcome: "succeeded",
  },
  {
    id: "run-4",
    tool: "run_tests",
    startSec: secAt(6, 26, 0),
    durationSec: 8.1,
    outcome: "succeeded",
  },
  {
    id: "run-5",
    tool: "grep",
    startSec: secAt(6, 28, 0),
    durationSec: 0.3,
    outcome: "succeeded",
  },
];

const SAMPLE_RUN_FIXTURE: AgentTimingProps = {
  title: "Sample worker run timing",
  actor: "Worker A",
  runStartSec: SAMPLE_RUN_START_SEC,
  runEndSec: SAMPLE_RUN_END_SEC,
  steps: SAMPLE_RUN_STEPS,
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

const NARROW_320_VIEWPORT: PieceViewport = {
  name: "narrow-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const LONG_NARROW_FIXTURE: AgentTimingProps = {
  title: "Narrow_320_agent_timing_verification_header_000001",
  actor: "Worker_A_narrow_viewport_actor_identifier_0001",
  runStartSec: SAMPLE_RUN_START_SEC,
  runEndSec: SAMPLE_RUN_END_SEC,
  defaultSelectedId: formatGapId(secAt(6, 12, 0) + 0.1, secAt(6, 19, 50)),
  steps: [
    {
      id: "narrow-1",
      tool: "read_project_source_file_narrow_check_000001",
      startSec: secAt(6, 12, 0),
      durationSec: 0.1,
      outcome: "succeeded",
    },
    {
      id: "narrow-2",
      tool: "run_verification_test_suite_narrow_check_000002",
      startSec: secAt(6, 19, 50),
      durationSec: 9.6,
      outcome: "succeeded",
    },
  ],
};

describe("agent-timing pure calculation and formatting", () => {
  test("computes sample run chronological rows, 18.9 s step total, and all five gaps >= 60 s including trailing gap", () => {
    expect(DEFAULT_GAP_THRESHOLD_SEC).toBe(60);

    const rows = buildTimingRows({
      runStartSec: SAMPLE_RUN_START_SEC,
      runEndSec: SAMPLE_RUN_END_SEC,
      steps: SAMPLE_RUN_STEPS,
    });

    expect(rows).toHaveLength(10);
    expect(
      rows.map((row) =>
        row.kind === "step"
          ? [row.kind, row.id, row.stepId, row.tool, formatClockTime(row.startSec), formatDurationSec(row.durationSec)]
          : [row.kind, row.id, row.position, row.label, formatDurationSec(row.durationSec)],
      ),
    ).toEqual([
      ["step", "step:run-1", "run-1", "read_file", "6:12:00 AM", "0.1 s"],
      ["gap", SAMPLE_GAP_1_ID, "between", "6:12–6:15 AM no recorded step", "2m 59.9s"],
      ["step", "step:run-2", "run-2", "edit_file", "6:15:00 AM", "0.8 s"],
      ["gap", SAMPLE_GAP_2_ID, "between", "6:15–6:20 AM no recorded step", "4m 49.2s"],
      ["step", "step:run-3", "run-3", "run_tests", "6:19:50 AM", "9.6 s"],
      ["gap", SAMPLE_GAP_3_ID, "between", "6:20–6:26 AM no recorded step", "6m 0.4s"],
      ["step", "step:run-4", "run-4", "run_tests", "6:26:00 AM", "8.1 s"],
      ["gap", SAMPLE_GAP_4_ID, "between", "6:26–6:28 AM no recorded step", "1m 51.9s"],
      ["step", "step:run-5", "run-5", "grep", "6:28:00 AM", "0.3 s"],
      ["gap", SAMPLE_GAP_5_ID, "trailing", "6:28–6:31 AM no recorded step", "2m 59.7s"],
    ]);

    const expectedDurations = [0.1, 179.9, 0.8, 289.2, 9.6, 360.4, 8.1, 111.9, 0.3, 179.7];
    rows.forEach((row, idx) => {
      expect(row.durationSec).toBeCloseTo(expectedDurations[idx]!, 9);
    });

    const sixMinGap = rows[5];
    expect(sixMinGap?.kind).toBe("gap");
    if (sixMinGap?.kind === "gap") {
      expect(formatClockTime(sixMinGap.startSec)).toBe("6:19:59.6 AM");
      expect(formatClockMinute(sixMinGap.startSec)).toBe("6:20 AM");
      expect(formatClockTime(sixMinGap.endSec)).toBe("6:26:00 AM");
      expect(sixMinGap.label).toBe("6:20–6:26 AM no recorded step");
      expect(formatDurationSec(sixMinGap.durationSec)).toBe("6m 0.4s");
    }

    const stepsTotalSec = rows
      .filter((row) => row.kind === "step")
      .reduce((acc, row) => acc + row.durationSec, 0);
    expect(stepsTotalSec).toBeCloseTo(18.9, 9);
    expect(formatClockWindow(SAMPLE_RUN_START_SEC, SAMPLE_RUN_END_SEC)).toBe(
      "6:12–6:31 AM",
    );
    expect(
      formatTimingSummary({
        runStartSec: SAMPLE_RUN_START_SEC,
        runEndSec: SAMPLE_RUN_END_SEC,
        runDurationSec: SAMPLE_RUN_END_SEC - SAMPLE_RUN_START_SEC,
        stepCount: 5,
        stepsTotalSec,
        gapCount: 5,
        thresholdSec: 60,
        hasSteps: true,
      }),
    ).toBe("5 steps (18.9 s) · 5 gaps · 6:12–6:31 AM (19 min)");
    expect(formatGapThresholdNote(60)).toBe(
      "Gaps >= 60 s shown; no unrecorded activity inferred.",
    );
    expect(formatGapLabel(secAt(6, 19, 59.6), secAt(6, 26, 0))).toBe(
      "6:20–6:26 AM no recorded step",
    );
  });

  test("handles missing outcomes, AM/PM/multi-day clocks, exact decimal arithmetic, disjoint stable keys, selection whitespace, and missing step data", () => {
    const boundaryRows = buildTimingRows({
      runStartSec: 100,
      runEndSec: 340,
      steps: [
        { id: "s2", tool: "edit_file", startSec: 220, durationSec: 0.1 },
        { id: "s1", tool: "read_file", startSec: 160, durationSec: 0.1 },
        { id: "s3", tool: "grep", startSec: 280.1, durationSec: 0.2 },
      ],
    });
    expect(
      boundaryRows.map((row) =>
        row.kind === "step"
          ? [row.kind, row.id, row.outcome, row.outcomeLabel]
          : [row.kind, row.position, formatDurationSec(row.durationSec)],
      ),
    ).toEqual([
      ["gap", "leading", "1 min"],
      ["step", "step:s1", undefined, NO_OUTCOME_RECORDED_TEXT],
      ["step", "step:s2", undefined, NO_OUTCOME_RECORDED_TEXT],
      ["gap", "between", "1 min"],
      ["step", "step:s3", undefined, NO_OUTCOME_RECORDED_TEXT],
    ]);
    const missingOutcomeHtml = renderToStaticMarkup(
      React.createElement(AgentTiming, {
        runStartSec: 0,
        runEndSec: 10,
        steps: [
          { id: "u1", tool: "read_file", startSec: 0, durationSec: 1 },
          { id: "u2", tool: "grep", startSec: 2, durationSec: 1, outcomeLabel: "Custom note" },
          { id: "u3", tool: "edit_file", startSec: 4, durationSec: 1, outcomeLabel: "   " },
          { id: "u4", tool: "run_tests", startSec: 6, durationSec: 1, outcome: "failed", outcomeLabel: "Timed out" },
        ],
      }),
    );
    expect(missingOutcomeHtml).toContain(NO_OUTCOME_RECORDED_TEXT);
    expect(missingOutcomeHtml).toContain("Custom note");
    expect(missingOutcomeHtml).toContain("Timed out");
    expect(missingOutcomeHtml).not.toContain("Succeeded");

    // Noon, midnight, and multi-day instants, windows, and gap labels stay distinct
    expect([formatClockTime(0), formatClockTime(secAt(12, 0)), formatClockTime(secAt(24, 0))]).toEqual([
      "12:00:00 AM",
      "12:00:00 PM",
      "+1d 12:00:00 AM",
    ]);
    expect([
      formatClockWindow(0, secAt(12, 0)),
      formatClockWindow(secAt(23, 55), secAt(24, 5)),
      formatClockWindow(0, secAt(24, 0)),
    ]).toEqual(["12:00 AM–12:00 PM", "11:55 PM–+1d 12:05 AM", "12:00 AM–+1d 12:00 AM"]);
    expect(formatGapLabel(0, secAt(12, 0))).toBe("12:00 AM–12:00 PM no recorded step");
    expect(formatGapLabel(secAt(23, 55), secAt(24, 5))).toBe("11:55 PM–+1d 12:05 AM no recorded step");

    // Exact decimal arithmetic without pre-rounding or blanket epsilon
    const subMsGaps = buildTimingRows({
      runStartSec: 0,
      runEndSec: 120,
      steps: [
        { id: "p1", tool: "read_file", startSec: 0, durationSec: 0 },
        { id: "p2", tool: "edit_file", startSec: 59.9996, durationSec: 0 },
        { id: "p3", tool: "grep", startSec: 119.9998, durationSec: 0 },
      ],
    }).filter((row) => row.kind === "gap");
    expect(subMsGaps).toHaveLength(1);
    expect(subMsGaps[0]!.durationSec).toBeCloseTo(60.0002, 6);

    const tinyGaps = buildTimingRows({
      runStartSec: 0,
      runEndSec: 0.0002,
      gapThresholdSec: 0.0001,
      steps: [
        { id: "t1", tool: "read_file", startSec: 0, durationSec: 0 },
        { id: "t2", tool: "edit_file", startSec: 0.00005, durationSec: 0 },
        { id: "t3", tool: "grep", startSec: 0.00016, durationSec: 0 },
      ],
    }).filter((row) => row.kind === "gap");
    expect(tinyGaps).toHaveLength(1);

    const decimalEndSpec: AgentTimingProps = {
      runStartSec: 0.1,
      runEndSec: 0.3,
      gapThresholdSec: 1e-10,
      steps: [{ id: "fp-end", tool: "read_file", startSec: 0.1, durationSec: 0.2 }],
    };
    expect(buildTimingRows(decimalEndSpec).map((row) => [row.id, row.endSec])).toEqual([
      ["step:fp-end", 0.3],
    ]);
    const decimalEndHtml = renderToStaticMarkup(React.createElement(AgentTiming, decimalEndSpec));
    expect(decimalEndHtml).toContain('data-row-id="step:fp-end"');
    expect(decimalEndHtml).not.toContain('data-row-kind="gap"');

    // Exact 0.3 threshold (between, trailing, and sub-threshold) and scale-independent gap IDs
    const pointThreeStep: AgentTimingStep = {
      id: "d1",
      tool: "read_file",
      startSec: 0.1,
      durationSec: 0.2,
    };
    expect(
      buildTimingRows({
        runStartSec: 0,
        runEndSec: 0.6,
        gapThresholdSec: 0.3,
        steps: [pointThreeStep, { id: "d2", tool: "grep", startSec: 0.6, durationSec: 0 }],
      }).flatMap((row) => (row.kind === "gap" ? [[row.position, row.id, row.durationSec]] : [])),
    ).toEqual([["between", "gap:0.3:0.6", 0.3]]);
    expect(
      buildTimingRows({
        runStartSec: 0,
        runEndSec: 0.6,
        gapThresholdSec: 0.3,
        steps: [pointThreeStep],
      }).flatMap((row) => (row.kind === "gap" ? [[row.position, row.id, row.durationSec]] : [])),
    ).toEqual([["trailing", "gap:0.3:0.6", 0.3]]);
    expect(
      buildTimingRows({
        runStartSec: 0,
        runEndSec: 0.599999999999,
        gapThresholdSec: 0.3,
        steps: [pointThreeStep],
      }).filter((row) => row.kind === "gap"),
    ).toEqual([]);
    expect(
      buildTimingRows({
        runStartSec: 0,
        runEndSec: 0.6,
        gapThresholdSec: 0.3,
        steps: [
          { id: "d0", tool: "grep", startSec: 0, durationSec: 1e-10 },
          pointThreeStep,
        ],
      }).flatMap((row) => (row.kind === "gap" ? [row.id] : [])),
    ).toEqual(["gap:0.3:0.6"]);

    // 22260.6 - (22200.2 + 0.4) === 60 s exact (between and trailing) without float tails
    const highStartStep: AgentTimingStep = {
      id: "hs-1",
      tool: "read_file",
      startSec: 22200.2,
      durationSec: 0.4,
    };
    expect(
      buildTimingRows({
        runStartSec: 22200.2,
        runEndSec: 22260.6,
        steps: [highStartStep, { id: "hs-2", tool: "grep", startSec: 22260.6, durationSec: 0 }],
      }).flatMap((row) =>
        row.kind === "gap" ? [[row.position, row.id, row.startSec, row.endSec, row.durationSec]] : [],
      ),
    ).toEqual([["between", "gap:22200.6:22260.6", 22200.6, 22260.6, 60]]);
    expect(
      buildTimingRows({
        runStartSec: 22200.2,
        runEndSec: 22260.6,
        steps: [highStartStep],
      }).flatMap((row) => (row.kind === "gap" ? [[row.position, row.id, row.durationSec]] : [])),
    ).toEqual([["trailing", "gap:22200.6:22260.6", 60]]);

    // 0.7 + 0.1 followed by 0.8 emits no phantom gap at tiny threshold, and exponent notation stays exact
    expect(
      buildTimingRows({
        runStartSec: 0.7,
        runEndSec: 1,
        gapThresholdSec: 1e-16,
        steps: [
          { id: "adj-1", tool: "read_file", startSec: 0.7, durationSec: 0.1 },
          { id: "adj-2", tool: "grep", startSec: 0.8, durationSec: 0.1 },
        ],
      }).map((row) => [row.kind, row.id]),
    ).toEqual([
      ["step", "step:adj-1"],
      ["step", "step:adj-2"],
      ["gap", "gap:0.9:1"],
    ]);
    expect(
      buildTimingRows({
        runStartSec: 0,
        runEndSec: 2e-7,
        gapThresholdSec: 1e-10,
        steps: [
          { id: "exp-1", tool: "read_file", startSec: 1e-7, durationSec: 2.5e-8 },
          { id: "exp-2", tool: "grep", startSec: 1.25e-7, durationSec: 0 },
        ],
      }).flatMap((row) => (row.kind === "gap" ? [row.id] : [])),
    ).toEqual([formatGapId(0, 1e-7), formatGapId(1.25e-7, 2e-7)]);

    expect(formatGapThresholdNote(0.0001)).toBe("Gaps >= 0.0001 s shown; no unrecorded activity inferred.");
    expect([formatDurationSec(59.999), formatDurationSec(59.9996), formatDurationSec(0.0001)]).toEqual([
      "59.999 s",
      "59.9996 s",
      "0.1 ms",
    ]);

    // Disjoint stable keys for both row kinds prevent arbitrary host step IDs from colliding or stealing selection
    expect(formatStepId(" run-1 ")).toBe("step:run-1");
    expect(formatStepId("gap:101:300")).toBe("step:gap:101:300");
    const collisionBaseSteps: readonly AgentTimingStep[] = [
      { id: "s1", tool: "read_file", startSec: 100, durationSec: 1 },
      { id: "s2", tool: "edit_file", startSec: 300, durationSec: 1 },
    ];
    const collidingStep: AgentTimingStep = {
      id: "gap:101:300",
      tool: "grep",
      startSec: 400,
      durationSec: 1,
    };
    const collisionRows = buildTimingRows({
      runStartSec: 0,
      runEndSec: 500,
      steps: [...collisionBaseSteps, collidingStep],
    });
    expect(
      collisionRows.map((row) =>
        row.kind === "step" ? [row.kind, row.id, row.stepId] : [row.kind, row.id],
      ),
    ).toEqual([
      ["gap", "gap:0:100"],
      ["step", "step:s1", "s1"],
      ["gap", "gap:101:300"],
      ["step", "step:s2", "s2"],
      ["gap", "gap:301:400"],
      ["step", "step:gap:101:300", "gap:101:300"],
      ["gap", "gap:401:500"],
    ]);
    for (const selProps of [{ selectedId: "gap:101:300" }, { defaultSelectedId: "gap:101:300" }]) {
      const gapSelectedHtml = renderToStaticMarkup(
        React.createElement(AgentTiming, {
          runStartSec: 0,
          runEndSec: 500,
          steps: [...collisionBaseSteps, collidingStep],
          ...selProps,
        }),
      );
      expect(gapSelectedHtml).toContain('data-slot="timing-detail" data-row-kind="gap" data-row-id="gap:101:300"');
      expect(gapSelectedHtml).not.toContain('data-slot="timing-detail" data-row-kind="step"');

      const gapAbsentHtml = renderToStaticMarkup(
        React.createElement(AgentTiming, {
          runStartSec: 0,
          runEndSec: 500,
          steps: [collisionBaseSteps[0]!, collidingStep],
          ...selProps,
        }),
      );
      expect(gapAbsentHtml).not.toContain('data-slot="timing-detail"');
    }
    for (const selProps of [{ selectedId: "step:gap:101:300" }, { defaultSelectedId: "step:gap:101:300" }]) {
      const stepSelectedHtml = renderToStaticMarkup(
        React.createElement(AgentTiming, {
          runStartSec: 0,
          runEndSec: 500,
          steps: [...collisionBaseSteps, collidingStep],
          ...selProps,
        }),
      );
      expect(stepSelectedHtml).toContain('data-slot="timing-detail" data-row-kind="step" data-row-id="step:gap:101:300"');

      const stepAbsentHtml = renderToStaticMarkup(
        React.createElement(AgentTiming, {
          runStartSec: 0,
          runEndSec: 500,
          steps: collisionBaseSteps,
          ...selProps,
        }),
      );
      expect(stepAbsentHtml).not.toContain('data-slot="timing-detail"');
    }

    // Stable interval gap identity across earlier insertions and vanished intervals
    const withEarlier = buildTimingRows({
      runStartSec: SAMPLE_RUN_START_SEC,
      runEndSec: SAMPLE_RUN_END_SEC,
      steps: [{ id: "run-0", tool: "grep", startSec: secAt(6, 13, 30), durationSec: 1 }, ...SAMPLE_RUN_STEPS],
    });
    expect(withEarlier.some((row) => row.kind === "gap" && row.id === SAMPLE_GAP_3_ID)).toBe(true);
    const vanishedHtml = renderToStaticMarkup(
      React.createElement(AgentTiming, {
        ...SAMPLE_RUN_FIXTURE,
        steps: [...SAMPLE_RUN_STEPS, { id: "run-split", tool: "grep", startSec: secAt(6, 22, 0), durationSec: 1 }],
        selectedId: SAMPLE_GAP_3_ID,
      }),
    );
    expect(vanishedHtml).not.toContain('data-selected="true"');

    // Outer whitespace trimming on selection keys; bare unprefixed step IDs and blank strings select nothing
    for (const selProps of [{ selectedId: " step:run-1 " }, { defaultSelectedId: " step:run-1 " }]) {
      const wsHtml = renderToStaticMarkup(
        React.createElement(AgentTiming, {
          ...SAMPLE_RUN_FIXTURE,
          steps: [{ ...SAMPLE_RUN_STEPS[0]!, id: " run-1 " }],
          ...selProps,
        }),
      );
      expect(wsHtml).toContain('data-slot="timing-detail"');
      expect(wsHtml).toContain('data-row-id="step:run-1"');
      expect(wsHtml).toContain('data-selected="true"');
    }
    for (const unselected of ["   ", "run-1"]) {
      expect(
        renderToStaticMarkup(React.createElement(AgentTiming, { ...SAMPLE_RUN_FIXTURE, selectedId: unselected })),
      ).not.toContain('data-selected="true"');
    }

    const overlappingRows = buildTimingRows({
      runStartSec: 0,
      runEndSec: 120,
      steps: [
        { id: "o1", tool: "run_tests", startSec: 10, durationSec: 40 },
        { id: "o2", tool: "read_file", startSec: 20, durationSec: 5 },
      ],
    });
    expect(
      overlappingRows.map((row) =>
        row.kind === "step"
          ? [row.kind, row.id]
          : [row.kind, row.position, row.durationSec],
      ),
    ).toEqual([
      ["step", "step:o1"],
      ["step", "step:o2"],
      ["gap", "trailing", 70],
    ]);

    for (const missingSteps of [undefined, null, [] as AgentTimingStep[]]) {
      expect(
        buildTimingRows({
          runStartSec: SAMPLE_RUN_START_SEC,
          runEndSec: SAMPLE_RUN_END_SEC,
          steps: missingSteps,
        }),
      ).toEqual([]);

      const missingHtml = renderToStaticMarkup(
        React.createElement(AgentTiming, {
          title: "Sample worker run timing",
          actor: "Worker A",
          runStartSec: SAMPLE_RUN_START_SEC,
          runEndSec: SAMPLE_RUN_END_SEC,
          steps: missingSteps,
        }),
      );
      expect(missingHtml).toContain(MISSING_STEPS_TEXT);
      expect(missingHtml).toContain("6:12–6:31 AM (19 min)");
      expect(missingHtml).not.toContain('data-slot="timing-rows"');
      expect(missingHtml).not.toContain("no recorded step");
      expect(missingHtml).not.toMatch(/thinking/i);
    }

    const collapsedHtml = renderToStaticMarkup(
      React.createElement(AgentTiming, SAMPLE_RUN_FIXTURE),
    );
    expect(collapsedHtml).toContain('data-piece="agent-timing"');
    expect(collapsedHtml).toContain("6:20–6:26 AM no recorded step");
    expect(collapsedHtml).toContain("6:28–6:31 AM no recorded step");
    expect(collapsedHtml).toContain("6:19:59.6 AM–6:26:00 AM");
    expect(collapsedHtml).toContain(
      "Gaps &gt;= 60 s shown; no unrecorded activity inferred.",
    );
    expect(collapsedHtml).not.toMatch(/thinking/i);
  });

  test("rejects control characters and invalid numeric windows", () => {
    expect(() => validateAgentTimingProps(SAMPLE_RUN_FIXTURE)).not.toThrow();

    expect(() =>
      validateAgentTimingProps({
        ...SAMPLE_RUN_FIXTURE,
        runEndSec: SAMPLE_RUN_START_SEC - 1,
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...SAMPLE_RUN_FIXTURE,
        gapThresholdSec: 0,
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...SAMPLE_RUN_FIXTURE,
        steps: [
          SAMPLE_RUN_STEPS[0]!,
          { ...SAMPLE_RUN_STEPS[1]!, id: " run-1 " },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...SAMPLE_RUN_FIXTURE,
        steps: [
          {
            id: "bad-bounds",
            tool: "grep",
            startSec: SAMPLE_RUN_END_SEC - 1,
            durationSec: 1.0004,
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        runStartSec: 0.1,
        runEndSec: 0.3,
        steps: [
          {
            id: "fp-overflow",
            tool: "read_file",
            startSec: 0.1,
            durationSec: 0.200000000001,
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() => formatStepId("   ")).toThrow(TypeError);
    expect(() => formatGapId(Number.NaN, 1)).toThrow(TypeError);

    for (const unsafeText of [
      "\u001b[31mread_file\u001b[0m",
      "line 1\nline 2",
      "read_\u202Eelif",
      "tool\u2066isolate\u2069",
      "line\u2028sep",
      "para\u2029sep",
    ]) {
      expect(() =>
        validateAgentTimingProps({
          ...SAMPLE_RUN_FIXTURE,
          steps: [{ ...SAMPLE_RUN_STEPS[0]!, tool: unsafeText }],
        }),
      ).toThrow(TypeError);
    }
  });

  test("t14-run-views demo renders Orchard T-14 Builder timing fixture with standalone served assets under 400000 bytes", () => {
    expect(T14_RUN_START_SEC).toBe(SAMPLE_RUN_START_SEC);
    expect(T14_RUN_END_SEC).toBe(SAMPLE_RUN_END_SEC);
    expect(T14_GAP_THRESHOLD_SEC).toBe(60);
    expect(
      T14_BUILDER_STEPS.map((s) => [s.tool, s.startSec, s.durationSec, s.outcome]),
    ).toEqual(
      SAMPLE_RUN_STEPS.map((s) => [s.tool, s.startSec, s.durationSec, s.outcome]),
    );
    expect(T14_TIMING_ROWS).toHaveLength(10);
    expect(T14_TIMING_SUMMARY.stepCount).toBe(5);
    expect(T14_TIMING_SUMMARY.stepsTotalSec).toBe(18.9);
    expect(T14_TIMING_SUMMARY.gapCount).toBe(5);
    expect(T14_TRAILING_GAP.position).toBe("trailing");
    expect(T14_TRAILING_GAP.label).toBe("6:28–6:31 AM no recorded step");
    expect(T14_LEAD_GAP.label).toBe("6:20–6:26 AM no recorded step");
    expect(T14_LEAD_HEADLINE).toBe("6:20–6:26 no recorded step");
    expect(T14_SUMMARY_TEXT).toBe(
      "5 steps (18.9 s) · 5 gaps · 6:12–6:31 AM (19 min)",
    );

    const html = renderToStaticMarkup(React.createElement(T14RunViewsApp));
    expect(html).toContain('data-piece="agent-timing"');
    expect(html).toContain("Invented sample data");
    expect(html).toContain("read-only");
    expect(html).toContain("Orchard T-14 Builder run");
    expect(html).toContain("6:12–6:31 AM");
    expect(html).toContain("6:20–6:26 no recorded step");
    expect(html).toContain("6:19:59.6 AM–6:26:00 AM");
    expect(html).toContain("18.9 s");
    expect(html).toContain("6:28–6:31 AM no recorded step");
    expect(html).toContain(
      "Gaps &gt;= 60 s shown; no unrecorded activity inferred.",
    );
    expect(html).not.toMatch(/thinking/i);

    const demoSrcDir = resolve(import.meta.dir, "../../demos/t14-run-views");
    const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-run-views");
    const bundlePath = resolve(demoOutDir, "t14-run-views.js");
    const htmlPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-run-views.THIRD-PARTY-NOTICES.txt",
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
    expect(scan.exports).toContain("mountT14RunViews");
    expect(scan.exports).toContain("mount");
    expect(/@property\b/.test(bundle)).toBe(false);

    const indexHtml = readFileSync(htmlPath, "utf8");
    expect(indexHtml).toContain("./t14-run-views.js");
    expect(indexHtml).not.toMatch(/https?:\/\//);
    expect(readFileSync(noticesPath, "utf8")).toBe(
      readFileSync(resolve(demoSrcDir, "THIRD-PARTY-NOTICES.txt"), "utf8"),
    );
  });
});

describe("agent-timing browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-timing",
      title: "AgentTiming interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-timing",
      beforeLabel: "Before timing",
      hostId: "timing-host",
      afterId: "after-timing",
      afterLabel: "After timing",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentTiming,
  type AgentTimingProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentTimingProps = ${JSON.stringify(SAMPLE_RUN_FIXTURE)};
const root = createRoot(document.getElementById("timing-host")!);
let version = 0;
const selectedLog: Array<string | null> = [];

function ControlledTiming({
  spec,
  onRecordSelect,
}: {
  spec: AgentTimingProps;
  onRecordSelect: (id: string | null) => void;
}) {
  const [selectedId, setSelectedId] = React.useState<string | null>(
    () => spec.selectedId ?? null,
  );
  return (
    <AgentTiming
      {...spec}
      selectedId={selectedId}
      onSelect={(row) => {
        const nextId = row?.id ?? null;
        onRecordSelect(nextId);
        setSelectedId(nextId);
      }}
    />
  );
}

type RenderMode =
  | "uncontrolled"
  | "controlled"
  | "controlled-no-callback"
  | "controlled-ignore";

const renderSpec = (
  spec: AgentTimingProps,
  remount = true,
  mode: RenderMode = "uncontrolled",
) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(
      mode === "controlled" ? (
        <ControlledTiming
          key={version}
          spec={spec}
          onRecordSelect={(id) => {
            selectedLog.push(id);
          }}
        />
      ) : mode === "controlled-no-callback" ? (
        <AgentTiming
          key={version}
          {...spec}
          selectedId={spec.selectedId ?? null}
        />
      ) : mode === "controlled-ignore" ? (
        <AgentTiming
          key={version}
          {...spec}
          selectedId={spec.selectedId ?? null}
          onSelect={(row) => {
            selectedLog.push(row?.id ?? null);
          }}
        />
      ) : (
        <AgentTiming
          key={version}
          {...spec}
          onSelect={(row) => {
            selectedLog.push(row?.id ?? null);
          }}
        />
      ),
    );
  });
};

renderSpec(DEFAULT_SPEC);
const timingWindow = window as unknown as {
  __renderTimingSpec: typeof renderSpec;
  __takeSelectedLog: () => Array<string | null>;
};
timingWindow.__renderTimingSpec = renderSpec;
timingWindow.__takeSelectedLog = () => selectedLog.splice(0, selectedLog.length);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  test(
    "taps chronological step and gap rows at 390x844 with >=44px targets and preserves stable gap selection",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        const initial = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-timing"]',
          )!;
          const rows = Array.from(
            document.querySelectorAll<HTMLElement>('[data-slot="timing-row"]'),
          ).map((rowEl) => {
            const btn = rowEl.querySelector<HTMLButtonElement>(
              "button[data-timing-row]",
            )!;
            const btnRect = btn.getBoundingClientRect();
            const rowRect = rowEl.getBoundingClientRect();
            return {
              kind: rowEl.dataset.rowKind,
              id: rowEl.dataset.rowId,
              time: btn
                .querySelector('[data-slot="timing-time"]')
                ?.textContent?.trim(),
              label:
                btn.querySelector('[data-slot="timing-tool"]')?.textContent?.trim() ??
                btn.querySelector('[data-slot="timing-gap-label"]')?.textContent?.trim(),
              duration: btn
                .querySelector('[data-slot="timing-duration"]')
                ?.textContent?.trim(),
              status: btn
                .querySelector('[data-slot="timing-status"]')
                ?.textContent?.trim(),
              expanded: btn.getAttribute("aria-expanded"),
              width: btnRect.width,
              height: btnRect.height,
              right: btnRect.right,
              top: rowRect.top,
              bottom: rowRect.bottom,
            };
          });

          return {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            actor: document
              .querySelector('[data-slot="timing-actor"]')
              ?.textContent?.trim(),
            summary: document
              .querySelector('[data-slot="timing-summary"]')
              ?.textContent?.trim(),
            threshold: document
              .querySelector('[data-slot="timing-threshold"]')
              ?.textContent?.trim(),
            rows,
            hasDetailOpen:
              document.querySelector('[data-slot="timing-detail"]') !== null,
            cardText: card.textContent ?? "",
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(initial.viewportWidth).toBe(390);
        expect(initial.viewportHeight).toBe(844);
        expect(initial.actor).toBe("Worker A");
        expect(initial.summary).toBe(
          "5 steps (18.9 s) · 5 gaps · 6:12–6:31 AM (19 min)",
        );
        expect(initial.threshold).toBe(
          "Gaps >= 60 s shown; no unrecorded activity inferred.",
        );
        expect(initial.hasDetailOpen).toBe(false);
        expect(initial.cardText).not.toMatch(/thinking/i);
        expect(initial.overflow).toBe(false);

        expect(
          initial.rows.map((r) => [r.kind, r.label, r.duration, r.status]),
        ).toEqual([
          ["step", "read_file", "0.1 s", "Succeeded"],
          ["gap", "6:12–6:15 AM no recorded step", "2m 59.9s", "Gap"],
          ["step", "edit_file", "0.8 s", "Succeeded"],
          ["gap", "6:15–6:20 AM no recorded step", "4m 49.2s", "Gap"],
          ["step", "run_tests", "9.6 s", "Succeeded"],
          ["gap", "6:20–6:26 AM no recorded step", "6m 0.4s", "Gap"],
          ["step", "run_tests", "8.1 s", "Succeeded"],
          ["gap", "6:26–6:28 AM no recorded step", "1m 51.9s", "Gap"],
          ["step", "grep", "0.3 s", "Succeeded"],
          ["gap", "6:28–6:31 AM no recorded step", "2m 59.7s", "Gap"],
        ]);
        expect(initial.rows[5]!.time).toBe("6:19:59.6 AM–6:26:00 AM");

        for (let i = 0; i < initial.rows.length; i += 1) {
          const row = initial.rows[i]!;
          expect(row.expanded).toBe("false");
          expect(row.width).toBeGreaterThanOrEqual(44);
          expect(row.height).toBeGreaterThanOrEqual(44);
          expect(row.right).toBeLessThanOrEqual(PHONE_390_VIEWPORT.width + 1);
          if (i > 0) {
            expect(row.top).toBeGreaterThanOrEqual(
              initial.rows[i - 1]!.bottom - 1,
            );
          }
        }

        // Tap row 6 (6:20–6:26 AM no recorded step)
        await activateControl(
          page.locator('button[data-timing-row="6"]'),
          true,
        );
        await page.waitForFunction(
          (expectedId: string) =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === expectedId,
          SAMPLE_GAP_3_ID,
        );

        const gapDetail = await page.evaluate(() => {
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          )!;
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="timing-detail"]',
          )!;
          const closeBtn = detail.querySelector<HTMLButtonElement>(
            "button[data-timing-detail-close]",
          )!;
          const closeRect = closeBtn.getBoundingClientRect();
          return {
            expanded: trigger.getAttribute("aria-expanded"),
            detailRole: detail.getAttribute("role"),
            labelledBy: detail.getAttribute("aria-labelledby"),
            triggerId: trigger.id,
            windowText: detail
              .querySelector('[data-slot="timing-detail-window"]')
              ?.textContent?.trim(),
            durationText: detail
              .querySelector('[data-slot="timing-detail-duration"]')
              ?.textContent?.trim(),
            positionText: detail
              .querySelector('[data-slot="timing-detail-position"]')
              ?.textContent?.trim(),
            noteText: detail
              .querySelector('[data-slot="timing-detail-note"]')
              ?.textContent?.trim(),
            detailText: detail.textContent ?? "",
            closeSlot: closeBtn.getAttribute("data-slot"),
            closeWidth: closeRect.width,
            closeHeight: closeRect.height,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(gapDetail.expanded).toBe("true");
        expect(gapDetail.detailRole).toBe("region");
        expect(gapDetail.labelledBy).toBe(gapDetail.triggerId);
        expect(gapDetail.windowText).toBe("6:19:59.6 AM–6:26:00 AM");
        expect(gapDetail.durationText).toBe("6m 0.4s");
        expect(gapDetail.positionText).toBe("Between run_tests and run_tests");
        expect(gapDetail.noteText).toContain(">= 60 s");
        expect(gapDetail.detailText).not.toMatch(/thinking/i);
        expect(gapDetail.closeSlot).toBe("button");
        expect(gapDetail.closeWidth).toBeGreaterThanOrEqual(44);
        expect(gapDetail.closeHeight).toBeGreaterThanOrEqual(44);
        expect(gapDetail.overflow).toBe(false);

        // Tap row 10 (trailing gap to run end)
        await activateControl(
          page.locator('button[data-timing-row="10"]'),
          true,
        );
        await page.waitForFunction(
          (expectedId: string) =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === expectedId,
          SAMPLE_GAP_5_ID,
        );
        const trailingDetail = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="timing-detail"]',
          )!;
          return {
            windowText: detail
              .querySelector('[data-slot="timing-detail-window"]')
              ?.textContent?.trim(),
            durationText: detail
              .querySelector('[data-slot="timing-detail-duration"]')
              ?.textContent?.trim(),
            positionText: detail
              .querySelector('[data-slot="timing-detail-position"]')
              ?.textContent?.trim(),
          };
        });
        expect(trailingDetail.windowText).toBe("6:28:00.3 AM–6:31:00 AM");
        expect(trailingDetail.durationText).toBe("2m 59.7s");
        expect(trailingDetail.positionText).toBe("After grep to run end");

        // Close via tap
        await activateControl(
          page.locator("button[data-timing-detail-close]"),
          true,
        );
        await page.waitForFunction(
          () => document.querySelector('[data-slot="timing-detail"]') === null,
        );

        // Tap step 3 (run_tests 6:19:50 AM)
        await activateControl(
          page.locator('button[data-timing-row="5"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === "step:run-3",
        );
        const stepDetail = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="timing-detail"]',
          )!;
          return {
            stepText: detail
              .querySelector('[data-slot="timing-detail-step"]')
              ?.textContent?.trim(),
            windowText: detail
              .querySelector('[data-slot="timing-detail-window"]')
              ?.textContent?.trim(),
            durationText: detail
              .querySelector('[data-slot="timing-detail-duration"]')
              ?.textContent?.trim(),
            outcomeText: detail
              .querySelector('[data-slot="timing-detail-outcome"]')
              ?.textContent?.trim(),
          };
        });
        expect(stepDetail).toEqual({
          stepText: "#3 of 5",
          windowText: "6:19:50 AM–6:19:59.6 AM",
          durationText: "9.6 s",
          outcomeText: "Succeeded",
        });

        // Open gap 3, then update props in place: earlier step keeps selection; splitting vanishes it
        await activateControl(page.locator('button[data-timing-row="6"]'), true);
        await page.waitForFunction(
          (id: string) => document.querySelector('[data-slot="timing-detail"]')?.getAttribute("data-row-id") === id,
          SAMPLE_GAP_3_ID,
        );
        const renderTiming = (
          spec: AgentTimingProps,
          remount = false,
          mode: "uncontrolled" | "controlled" = "uncontrolled",
        ) =>
          page.evaluate(
            ({ next, nextRemount, nextMode }) => {
              (
                window as unknown as {
                  __renderTimingSpec: (
                    s: AgentTimingProps,
                    r?: boolean,
                    m?: "uncontrolled" | "controlled",
                  ) => void;
                }
              ).__renderTimingSpec(next, nextRemount, nextMode);
              const detail = document.querySelector('[data-slot="timing-detail"]');
              return detail
                ? {
                    kind: detail.getAttribute("data-row-kind"),
                    id: detail.getAttribute("data-row-id"),
                  }
                : null;
            },
            { next: spec, nextRemount: remount, nextMode: mode },
          );
        const takeSelectedLog = () =>
          page.evaluate(() =>
            (
              window as unknown as {
                __takeSelectedLog: () => Array<string | null>;
              }
            ).__takeSelectedLog(),
          );
        await takeSelectedLog();

        expect(
          await renderTiming({
            ...SAMPLE_RUN_FIXTURE,
            steps: [{ id: "run-0", tool: "grep", startSec: secAt(6, 13, 30), durationSec: 1 }, ...SAMPLE_RUN_STEPS],
          }),
        ).toEqual({ kind: "gap", id: SAMPLE_GAP_3_ID });
        expect(await takeSelectedLog()).toEqual([]);
        expect(
          await renderTiming({
            ...SAMPLE_RUN_FIXTURE,
            steps: [...SAMPLE_RUN_STEPS, { id: "run-split", tool: "grep", startSec: secAt(6, 22, 0), durationSec: 1 }],
          }),
        ).toBeNull();
        expect(await takeSelectedLog()).toEqual([]);

        // Disjoint keys under insertion/removal in both uncontrolled and controlled modes
        const baseCollisionSteps: readonly AgentTimingStep[] = [
          { id: "s1", tool: "read_file", startSec: 100, durationSec: 1 },
          { id: "s2", tool: "edit_file", startSec: 300, durationSec: 1 },
        ];
        const collidingStep: AgentTimingStep = {
          id: "gap:101:300",
          tool: "grep",
          startSec: 400,
          durationSec: 1,
        };
        for (const mode of ["uncontrolled", "controlled"] as const) {
          const baseSpec: AgentTimingProps = {
            runStartSec: 0,
            runEndSec: 500,
            steps: baseCollisionSteps,
            ...(mode === "controlled" ? { selectedId: null } : {}),
          };
          expect(await renderTiming(baseSpec, true, mode)).toBeNull();
          expect(await takeSelectedLog()).toEqual([]);

          await activateControl(page.locator('button[data-row-id="gap:101:300"]'), true);
          await page.waitForFunction(() => {
            const detail = document.querySelector('[data-slot="timing-detail"]');
            return (
              detail?.getAttribute("data-row-kind") === "gap" &&
              detail?.getAttribute("data-row-id") === "gap:101:300"
            );
          });
          expect(await takeSelectedLog()).toEqual(["gap:101:300"]);

          expect(
            await renderTiming(
              { runStartSec: 0, runEndSec: 500, steps: [...baseCollisionSteps, collidingStep] },
              false,
              mode,
            ),
          ).toEqual({ kind: "gap", id: "gap:101:300" });
          expect(await takeSelectedLog()).toEqual([]);

          expect(
            await renderTiming(
              { runStartSec: 0, runEndSec: 500, steps: [baseCollisionSteps[0]!, collidingStep] },
              false,
              mode,
            ),
          ).toBeNull();
          expect(await takeSelectedLog()).toEqual([]);

          await activateControl(page.locator('button[data-row-id="step:gap:101:300"]'), true);
          await page.waitForFunction(() => {
            const detail = document.querySelector('[data-slot="timing-detail"]');
            return (
              detail?.getAttribute("data-row-kind") === "step" &&
              detail?.getAttribute("data-row-id") === "step:gap:101:300"
            );
          });
          expect(await takeSelectedLog()).toEqual(["step:gap:101:300"]);

          expect(
            await renderTiming(
              { runStartSec: 0, runEndSec: 500, steps: [...baseCollisionSteps, collidingStep] },
              false,
              mode,
            ),
          ).toEqual({ kind: "step", id: "step:gap:101:300" });
          expect(await takeSelectedLog()).toEqual([]);

          expect(
            await renderTiming(
              { runStartSec: 0, runEndSec: 500, steps: baseCollisionSteps },
              false,
              mode,
            ),
          ).toBeNull();
          expect(await takeSelectedLog()).toEqual([]);

          await activateControl(page.locator('button[data-row-id="gap:101:300"]'), true);
          await page.waitForFunction(
            () =>
              document.querySelector('[data-slot="timing-detail"]')?.getAttribute("data-row-id") ===
              "gap:101:300",
          );
          await activateControl(page.locator("button[data-timing-detail-close]"), true);
          await page.waitForFunction(
            () => document.querySelector('[data-slot="timing-detail"]') === null,
          );
          expect(await takeSelectedLog()).toEqual(["gap:101:300", null]);
        }
      });
    },
    25_000,
  );

  test(
    "navigates and inspects rows by Tab, Enter, Escape, and arrows at 1280x800 with visible normal and forced-colors focus",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const baseline = await page.evaluate(() => {
          const row1 = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="1"]',
          )!;
          const row6 = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          )!;
          return {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            row1Shadow: getComputedStyle(row1).boxShadow,
            row6Shadow: getComputedStyle(row6).boxShadow,
            row1Height: row1.getBoundingClientRect().height,
            row6Height: row6.getBoundingClientRect().height,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });
        expect(baseline.viewportWidth).toBe(1280);
        expect(baseline.viewportHeight).toBe(800);
        expect(baseline.row1Height).toBeGreaterThanOrEqual(44);
        expect(baseline.row6Height).toBeGreaterThanOrEqual(44);
        expect(baseline.overflow).toBe(false);

        await page.locator("#before-timing").focus();
        await page.keyboard.press("Tab");
        await page.waitForFunction((unfocusedShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="1"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== unfocusedShadow,
          );
        }, baseline.row1Shadow);

        // Tab directly across chronological rows to row 6 (6:20–6:26 no recorded step)
        for (let step = 0; step < 5; step += 1) {
          await page.keyboard.press("Tab");
        }
        await page.waitForFunction((unfocusedShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== unfocusedShadow,
          );
        }, baseline.row6Shadow);

        await page.keyboard.press("Enter");
        await page.waitForFunction(
          (expectedId: string) =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === expectedId,
          SAMPLE_GAP_3_ID,
        );

        const expectForcedColorsOutline = async (
          activeSelector: string,
          idleSelector: string,
        ) => {
          await page.emulateMedia({ forcedColors: "active" });
          try {
            const state = await page.evaluate(
              ({ activeSel, idleSel }) => {
                const card = document.querySelector<HTMLElement>(
                  '[data-piece="agent-timing"]',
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

        // Tab reaches Close button inside opened gap detail and shows shared Button forced-colors outline
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.hasAttribute(
                "data-timing-detail-close",
              ) ?? false,
          ),
        ).toBe(true);

        await expectForcedColorsOutline(
          "button[data-timing-detail-close]",
          'button[data-timing-row="6"]',
        );

        // Escape closes detail and returns visible focus to row 6 trigger
        await page.keyboard.press("Escape");
        await page.waitForFunction((unfocusedShadow: string) => {
          const detail = document.querySelector('[data-slot="timing-detail"]');
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          );
          return Boolean(
            detail === null &&
              trigger &&
              trigger.getAttribute("aria-expanded") === "false" &&
              document.activeElement === trigger &&
              trigger.matches(":focus-visible") &&
              getComputedStyle(trigger).boxShadow !== unfocusedShadow,
          );
        }, baseline.row6Shadow);

        await expectForcedColorsOutline(
          'button[data-timing-row="6"]',
          'button[data-timing-row="5"]',
        );

        // ArrowDown moves to row 7 (run_tests 6:26:00) and Enter opens its detail
        await page.keyboard.press("ArrowDown");
        await page.waitForFunction(() => {
          const row7 = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="7"]',
          );
          return Boolean(row7 && document.activeElement === row7);
        });
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === "step:run-4",
        );
        const step4Window = await page.evaluate(() =>
          document
            .querySelector('[data-slot="timing-detail-window"]')
            ?.textContent?.trim(),
        );
        expect(step4Window).toBe("6:26:00 AM–6:26:08.1 AM");

        // Narrow phone path: Tab, ArrowDown x5, Enter on 6:20–6:26 brings open detail and focused row into view without moving focus
        await page.setViewportSize({ width: 320, height: 568 });
        for (const mode of ["uncontrolled", "controlled"] as const) {
          await page.evaluate(
            ({ spec, nextMode }) => {
              (
                window as unknown as {
                  __renderTimingSpec: (
                    s: AgentTimingProps,
                    r?: boolean,
                    m?: "uncontrolled" | "controlled",
                  ) => void;
                }
              ).__renderTimingSpec(spec, true, nextMode);
              window.scrollTo(0, 0);
            },
            { spec: SAMPLE_RUN_FIXTURE, nextMode: mode },
          );
          await page.locator("#before-timing").focus();
          await page.keyboard.press("Tab");
          for (let step = 0; step < 5; step += 1) {
            await page.keyboard.press("ArrowDown");
          }
          await page.waitForFunction(
            () =>
              document.activeElement ===
              document.querySelector('button[data-timing-row="6"]'),
          );
          const beforeEnterScrollY = await page.evaluate(() => window.scrollY);
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            (expectedId: string) =>
              document
                .querySelector('[data-slot="timing-detail"]')
                ?.getAttribute("data-row-id") === expectedId,
            SAMPLE_GAP_3_ID,
          );
          const revealed = await page.evaluate(() => {
            const row6 = document.querySelector<HTMLButtonElement>(
              'button[data-timing-row="6"]',
            )!;
            const detail = document.querySelector<HTMLElement>(
              '[data-slot="timing-detail"]',
            )!;
            const closeBtn = detail.querySelector<HTMLButtonElement>(
              "button[data-timing-detail-close]",
            )!;
            const note = detail.querySelector<HTMLElement>(
              '[data-slot="timing-detail-note"]',
            )!;
            const rowRect = row6.getBoundingClientRect();
            const detailRect = detail.getBoundingClientRect();
            const closeRect = closeBtn.getBoundingClientRect();
            const noteRect = note.getBoundingClientRect();
            return {
              focusOnRow6: document.activeElement === row6,
              focusVisible: row6.matches(":focus-visible"),
              scrollY: window.scrollY,
              vh: window.innerHeight,
              rowTop: rowRect.top,
              rowBottom: rowRect.bottom,
              detailBottom: detailRect.bottom,
              closeTop: closeRect.top,
              closeBottom: closeRect.bottom,
              noteTop: noteRect.top,
              noteBottom: noteRect.bottom,
            };
          });
          expect(revealed.focusOnRow6).toBe(true);
          expect(revealed.focusVisible).toBe(true);
          expect(revealed.scrollY).toBeGreaterThan(beforeEnterScrollY);
          expect(revealed.rowTop).toBeGreaterThanOrEqual(4);
          expect(revealed.rowBottom).toBeLessThanOrEqual(revealed.vh);
          expect(revealed.closeTop).toBeGreaterThanOrEqual(0);
          expect(revealed.closeBottom).toBeLessThanOrEqual(revealed.vh);
          expect(revealed.noteTop).toBeGreaterThanOrEqual(0);
          expect(revealed.noteBottom).toBeLessThanOrEqual(revealed.vh);
          expect(revealed.detailBottom).toBeLessThanOrEqual(revealed.vh);
        }

        // Controlled selectedId=null without first-commit acceptance must not scroll on later external selection
        type TimingHarnessWindow = {
          __renderTimingSpec: (
            s: AgentTimingProps,
            r?: boolean,
            m?:
              | "uncontrolled"
              | "controlled"
              | "controlled-no-callback"
              | "controlled-ignore",
          ) => void;
          __takeSelectedLog: () => Array<string | null>;
        };
        for (const mode of [
          "controlled-no-callback",
          "controlled-ignore",
        ] as const) {
          await page.evaluate(
            ({ spec, nextMode }) => {
              const win = window as unknown as TimingHarnessWindow;
              win.__renderTimingSpec(
                { ...spec, selectedId: null },
                true,
                nextMode,
              );
              win.__takeSelectedLog();
              window.scrollTo(0, 0);
            },
            { spec: SAMPLE_RUN_FIXTURE, nextMode: mode },
          );
          await page.locator("#before-timing").focus();
          await page.keyboard.press("Tab");
          for (let step = 0; step < 5; step += 1) {
            await page.keyboard.press("ArrowDown");
          }
          await page.waitForFunction(
            () =>
              document.activeElement ===
              document.querySelector('button[data-timing-row="6"]'),
          );
          const beforePressScrollY = await page.evaluate(() => window.scrollY);
          await page.keyboard.press("Enter");
          const afterIgnored = await page.evaluate(
            ({ spec, nextMode, targetId }) => {
              const win = window as unknown as TimingHarnessWindow;
              const openAfterPress =
                document.querySelector('[data-slot="timing-detail"]') !== null;
              const scrollAfterPress = window.scrollY;
              const logged = win.__takeSelectedLog();
              win.__renderTimingSpec(
                { ...spec, selectedId: targetId },
                false,
                nextMode,
              );
              const detail = document.querySelector<HTMLElement>(
                '[data-slot="timing-detail"]',
              );
              return {
                openAfterPress,
                scrollAfterPress,
                logged,
                openAfterExternal: detail?.getAttribute("data-row-id") ?? null,
                detailBottom: detail?.getBoundingClientRect().bottom ?? 0,
                vh: window.innerHeight,
                scrollAfterExternal: window.scrollY,
              };
            },
            {
              spec: SAMPLE_RUN_FIXTURE,
              nextMode: mode,
              targetId: SAMPLE_GAP_3_ID,
            },
          );
          expect(afterIgnored.openAfterPress).toBe(false);
          expect(afterIgnored.scrollAfterPress).toBe(beforePressScrollY);
          expect(afterIgnored.logged).toEqual(
            mode === "controlled-ignore" ? [SAMPLE_GAP_3_ID] : [],
          );
          expect(afterIgnored.openAfterExternal).toBe(SAMPLE_GAP_3_ID);
          expect(afterIgnored.detailBottom).toBeGreaterThan(afterIgnored.vh);
          expect(afterIgnored.scrollAfterExternal).toBe(beforePressScrollY);
        }

        // Already completely visible row + detail + Close must not scroll even when entry height > viewport - 24 (550 in 568)
        for (const activation of ["keyboard", "pointer"] as const) {
          const beforeTall = await page.evaluate(
            ({ spec, nextActivation }) => {
              (window as unknown as TimingHarnessWindow).__renderTimingSpec(
                spec,
                true,
                "uncontrolled",
              );
              document.getElementById("tall-entry-test-style")?.remove();
              const entry = document.querySelector<HTMLElement>(
                '[data-slot="timing-entry"][data-row-id="step:run-1"]',
              )!;
              const trigger = entry.querySelector<HTMLButtonElement>(
                "button[data-timing-row]",
              )!;
              const triggerHeight = trigger.getBoundingClientRect().height;
              const style = document.createElement("style");
              style.id = "tall-entry-test-style";
              style.textContent = `[data-slot="timing-entry"][data-row-id="step:run-1"] [data-slot="timing-detail"] { box-sizing: border-box; height: ${Math.round(550 - triggerHeight - 2)}px; }`;
              document.head.appendChild(style);
              const docTop =
                entry.getBoundingClientRect().top + window.scrollY;
              window.scrollTo(0, Math.max(0, Math.round(docTop - 16)));
              const rect = trigger.getBoundingClientRect();
              if (nextActivation === "keyboard") {
                trigger.focus({ preventScroll: true });
              }
              return {
                scrollY: window.scrollY,
                entryTop: entry.getBoundingClientRect().top,
                clickX: rect.left + rect.width / 2,
                clickY: rect.top + rect.height / 2,
              };
            },
            { spec: SAMPLE_RUN_FIXTURE, nextActivation: activation },
          );
          expect(beforeTall.scrollY).toBeGreaterThan(0);
          expect(beforeTall.entryTop).toBeGreaterThanOrEqual(15);
          expect(beforeTall.entryTop).toBeLessThanOrEqual(17);

          if (activation === "keyboard") {
            await page.keyboard.press("Enter");
          } else {
            await page.mouse.click(beforeTall.clickX, beforeTall.clickY);
          }

          await page.waitForFunction(
            () =>
              document
                .querySelector('[data-slot="timing-detail"]')
                ?.getAttribute("data-row-id") === "step:run-1",
          );

          const afterTall = await page.evaluate(() => {
            const entry = document.querySelector<HTMLElement>(
              '[data-slot="timing-entry"][data-row-id="step:run-1"]',
            )!;
            const trigger = entry.querySelector<HTMLButtonElement>(
              "button[data-timing-row]",
            )!;
            const detail = entry.querySelector<HTMLElement>(
              '[data-slot="timing-detail"]',
            )!;
            const closeBtn = detail.querySelector<HTMLButtonElement>(
              "button[data-timing-detail-close]",
            )!;
            const scrollY = window.scrollY;
            const vh = window.innerHeight;
            const entryRect = entry.getBoundingClientRect();
            const rowRect = trigger.getBoundingClientRect();
            const detailRect = detail.getBoundingClientRect();
            const closeRect = closeBtn.getBoundingClientRect();
            document.getElementById("tall-entry-test-style")?.remove();
            return {
              scrollY,
              vh,
              entryHeight: entryRect.height,
              entryTop: entryRect.top,
              entryBottom: entryRect.bottom,
              rowTop: rowRect.top,
              rowBottom: rowRect.bottom,
              detailTop: detailRect.top,
              detailBottom: detailRect.bottom,
              closeTop: closeRect.top,
              closeBottom: closeRect.bottom,
            };
          });

          expect(afterTall.entryHeight).toBeGreaterThan(afterTall.vh - 24);
          expect(afterTall.entryHeight).toBeLessThanOrEqual(afterTall.vh);
          expect(afterTall.entryTop).toBeGreaterThanOrEqual(0);
          expect(afterTall.entryBottom).toBeLessThanOrEqual(afterTall.vh);
          expect(afterTall.rowTop).toBeGreaterThanOrEqual(0);
          expect(afterTall.rowBottom).toBeLessThanOrEqual(afterTall.vh);
          expect(afterTall.detailTop).toBeGreaterThanOrEqual(0);
          expect(afterTall.detailBottom).toBeLessThanOrEqual(afterTall.vh);
          expect(afterTall.closeTop).toBeGreaterThanOrEqual(0);
          expect(afterTall.closeBottom).toBeLessThanOrEqual(afterTall.vh);
          expect(afterTall.scrollY).toBe(beforeTall.scrollY);
        }
      });
    },
    25_000,
  );

  test(
    "wraps rows, badges, and open detail cleanly at 320 px without clipping or overflow",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        await page.evaluate((spec: AgentTimingProps) => {
          (
            window as unknown as {
              __renderTimingSpec: (next: AgentTimingProps) => void;
            }
          ).__renderTimingSpec(spec);
        }, LONG_NARROW_FIXTURE);

        const audit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-timing"]',
          )!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];

          if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
            violations.push(
              `card bounds [${cardRect.left.toFixed(1)}, ${cardRect.right.toFixed(1)}] exceed viewport ${window.innerWidth}`,
            );
          }

          const elements = [
            card,
            ...Array.from(card.querySelectorAll<Element>("*")),
          ];
          for (const el of elements) {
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
            const lineClamp = style
              .getPropertyValue("-webkit-line-clamp")
              .trim();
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

          let wrappedTextNodes = 0;
          const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
          let current: Node | null = walker.nextNode();
          while (current) {
            const value = current.nodeValue?.trim() ?? "";
            const parent = current.parentElement;
            if (
              value.length > 0 &&
              parent &&
              parent.namespaceURI !== "http://www.w3.org/2000/svg" &&
              !parent.closest("[hidden]") &&
              getComputedStyle(parent).display !== "none"
            ) {
              const range = document.createRange();
              range.selectNodeContents(current);
              const lineRects = Array.from(range.getClientRects()).filter(
                (r) => r.width > 0.5 && r.height > 0.5,
              );
              if (lineRects.length >= 2) {
                wrappedTextNodes += 1;
              }
              for (const line of lineRects) {
                if (
                  line.left < cardRect.left - 1 ||
                  line.right > cardRect.right + 1
                ) {
                  violations.push(
                    `text "${value.slice(0, 24)}" [${line.left.toFixed(1)}, ${line.right.toFixed(1)}] exceeds card`,
                  );
                }
              }
            }
            current = walker.nextNode();
          }

          const buttons = Array.from(
            card.querySelectorAll<HTMLButtonElement>("button"),
          ).map((btn) => {
            const r = btn.getBoundingClientRect();
            return { width: r.width, height: r.height };
          });

          return {
            viewportWidth: window.innerWidth,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            violations,
            wrappedTextNodes,
            buttons,
          };
        });

        expect(audit.viewportWidth).toBe(320);
        expect(audit.overflow).toBe(false);
        expect(audit.violations).toEqual([]);
        expect(audit.wrappedTextNodes).toBeGreaterThanOrEqual(2);
        expect(audit.buttons.length).toBe(5);
        for (const btn of audit.buttons) {
          expect(btn.width).toBeGreaterThanOrEqual(44);
          expect(btn.height).toBeGreaterThanOrEqual(44);
        }
      });
    },
    25_000,
  );
});
