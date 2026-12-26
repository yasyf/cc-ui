import {
  DEFAULT_GAP_THRESHOLD_SEC,
  buildTimingRows,
  formatClockTime,
  formatClockWindow,
  formatDurationSec,
  formatGapThresholdNote,
  formatTimingSummary,
  type AgentTimingGapRow,
  type AgentTimingRow,
  type AgentTimingStep,
  type AgentTimingStepRow,
  type AgentTimingSummary,
} from "../../pieces/agent-timing/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export const SAMPLE_BANNER_TEXT = "Sample data · read-only · nothing is sent";
export const T14_RUN_TITLE = "Orchard T-14 Builder run";
export const T14_RUN_ACTOR = "Builder (B1)";
export const T14_RUN_START_SEC = secAt(6, 12, 0);
export const T14_RUN_END_SEC = secAt(6, 31, 0);
export const T14_GAP_THRESHOLD_SEC = DEFAULT_GAP_THRESHOLD_SEC;

export const T14_BUILDER_STEPS: readonly AgentTimingStep[] = [
  {
    id: "b1-read-file",
    tool: "read_file",
    startSec: secAt(6, 12, 0),
    durationSec: 0.1,
    outcome: "succeeded",
  },
  {
    id: "b1-edit-file",
    tool: "edit_file",
    startSec: secAt(6, 15, 0),
    durationSec: 0.8,
    outcome: "succeeded",
  },
  {
    id: "b1-run-tests-1",
    tool: "run_tests",
    startSec: secAt(6, 19, 50),
    durationSec: 9.6,
    outcome: "succeeded",
  },
  {
    id: "b1-run-tests-2",
    tool: "run_tests",
    startSec: secAt(6, 26, 0),
    durationSec: 8.1,
    outcome: "succeeded",
  },
  {
    id: "b1-grep",
    tool: "grep",
    startSec: secAt(6, 28, 0),
    durationSec: 0.3,
    outcome: "succeeded",
  },
];

export const T14_TIMING_ROWS: readonly AgentTimingRow[] = buildTimingRows({
  runStartSec: T14_RUN_START_SEC,
  runEndSec: T14_RUN_END_SEC,
  steps: T14_BUILDER_STEPS,
  gapThresholdSec: T14_GAP_THRESHOLD_SEC,
});

export const T14_STEP_ROWS: readonly AgentTimingStepRow[] =
  T14_TIMING_ROWS.filter(
    (row): row is AgentTimingStepRow => row.kind === "step",
  );

export const T14_GAP_ROWS: readonly AgentTimingGapRow[] =
  T14_TIMING_ROWS.filter(
    (row): row is AgentTimingGapRow => row.kind === "gap",
  );

export const T14_STEPS_TOTAL_SEC =
  Math.round(
    T14_STEP_ROWS.reduce((total, row) => total + row.durationSec, 0) * 10,
  ) / 10;

export const T14_TIMING_SUMMARY: AgentTimingSummary = {
  runStartSec: T14_RUN_START_SEC,
  runEndSec: T14_RUN_END_SEC,
  runDurationSec: T14_RUN_END_SEC - T14_RUN_START_SEC,
  stepCount: T14_STEP_ROWS.length,
  stepsTotalSec: T14_STEPS_TOTAL_SEC,
  gapCount: T14_GAP_ROWS.length,
  thresholdSec: T14_GAP_THRESHOLD_SEC,
  hasSteps: T14_STEP_ROWS.length > 0,
};

export const T14_SUMMARY_TEXT = formatTimingSummary(T14_TIMING_SUMMARY);
export const T14_RUN_WINDOW_TEXT = formatClockWindow(
  T14_RUN_START_SEC,
  T14_RUN_END_SEC,
);
export const T14_RUN_DURATION_TEXT = formatDurationSec(
  T14_TIMING_SUMMARY.runDurationSec,
);
export const T14_STEPS_TOTAL_TEXT = formatDurationSec(T14_STEPS_TOTAL_SEC);
export const T14_THRESHOLD_NOTE = formatGapThresholdNote(T14_GAP_THRESHOLD_SEC);

const leadGap = T14_GAP_ROWS.reduce<AgentTimingGapRow | undefined>(
  (longest, row) =>
    longest === undefined || row.durationSec > longest.durationSec
      ? row
      : longest,
  undefined,
);
if (!leadGap) {
  throw new Error("Expected at least one gap in T-14 Builder timing fixture");
}

const trailingGap = T14_GAP_ROWS.find((row) => row.position === "trailing");
if (!trailingGap) {
  throw new Error("Expected a trailing gap in T-14 Builder timing fixture");
}

export const T14_LEAD_GAP: AgentTimingGapRow = leadGap;
export const T14_TRAILING_GAP: AgentTimingGapRow = trailingGap;

export const T14_LEAD_HEADLINE = `${formatClockWindow(
  T14_LEAD_GAP.startSec,
  T14_LEAD_GAP.endSec,
).replace(/\s+(AM|PM)$/, "")} no recorded step`;

export const T14_LEAD_GAP_BOUNDS = `${formatClockTime(
  T14_LEAD_GAP.startSec,
)}–${formatClockTime(T14_LEAD_GAP.endSec)}`;

export const T14_LEAD_GAP_DURATION = formatDurationSec(
  T14_LEAD_GAP.durationSec,
);

export const T14_TRAILING_WINDOW_TEXT = formatClockWindow(
  T14_TRAILING_GAP.startSec,
  T14_TRAILING_GAP.endSec,
);
