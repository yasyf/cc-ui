import {
  buildAgentFinderModel,
  type AgentFinderModel,
  type AgentFinderStep,
} from "../../pieces/agent-finder/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_FINDER_TITLE = "Orchard T-14 agent finder";
export const T14_FINDER_CARD_TITLE = "Agent finder";
export const T14_FINDER_RUN_LABEL = "Builder B1 · Orchard T-14";
export const T14_FINDER_SNAPSHOT_LINE =
  "Recorded run: 6:12:00 AM–6:36:18 AM · 5 step folders · 11 invented calls (1 empty folder, 2 missing durations, 1 failed call)";
export const T14_FINDER_DESCRIPTION =
  "Browse run steps as folders and tool calls as documents. Open Quick preview (or press Space) to inspect a call without losing your place.";

export const T14_FINDER_STEPS: readonly AgentFinderStep[] = [
  {
    id: "step-01-inspect",
    label: "01 · Inspect map layout",
    status: "done",
    summary: "Read current map layout and search anchor hooks.",
    calls: [
      {
        id: "call-01-read-map",
        tool: "read_file",
        startedAtSec: secAt(6, 12, 0),
        durationSec: 0.1,
        outcome: "succeeded",
        summary: "Loaded map rendering source before editing.",
        cleanedArguments: [{ name: "path", value: "site/map.js" }],
      },
      {
        id: "call-02-grep-anchor",
        tool: "grep",
        startedAtSec: secAt(6, 13, 15),
        durationSec: 0.25,
        outcome: "succeeded",
        summary: "Located label anchor styles across map files.",
        cleanedArguments: [
          { name: "pattern", value: "label-anchor" },
          { name: "dir", value: "site/" },
        ],
      },
      {
        id: "call-03-read-css",
        tool: "read_file",
        startedAtSec: secAt(6, 14, 5),
        durationSec: 0.08,
        outcome: "succeeded",
        cleanedArguments: [{ name: "path", value: "site/map.css" }],
      },
    ],
  },
  {
    id: "step-02-edit",
    label: "02 · Edit map anchors",
    status: "done",
    summary: "Adjusted label anchor offsets and checked types.",
    calls: [
      {
        id: "call-04-edit-map",
        tool: "edit_file",
        startedAtSec: secAt(6, 15, 0),
        durationSec: 0.8,
        outcome: "succeeded",
        summary: "Clamped horizontal label anchor width to container bounds.",
        cleanedArguments: [
          { name: "path", value: "site/map.js" },
          { name: "lines", value: "118-142" },
        ],
      },
      {
        id: "call-05-edit-css",
        tool: "edit_file",
        startedAtSec: secAt(6, 15, 50),
        durationSec: 0.45,
        outcome: "succeeded",
        cleanedArguments: [
          { name: "path", value: "site/map.css" },
          { name: "lines", value: "44-63" },
        ],
      },
      {
        id: "call-06-check-types",
        tool: "check_types",
        startedAtSec: secAt(6, 16, 20),
        durationSec: 1.4,
        outcome: "succeeded",
        cleanedArguments: [{ name: "project", value: "site/tsconfig.json" }],
      },
    ],
  },
  {
    id: "step-03-verify-phone",
    label: "03 · Verify on 390px phone",
    status: "failed",
    summary: "Ran phone checks and captured a trace after one label collision.",
    calls: [
      {
        id: "call-07-tests-fail",
        tool: "run_tests",
        runLabel: "Reviewer V1 · Orchard T-14",
        startedAtSec: secAt(6, 33, 0),
        durationSec: 12.4,
        outcome: "failed",
        summary: "One label collided with the right edge at 390 px.",
        cleanedArguments: [
          { name: "filter", value: "map label 390" },
          { name: "viewport", value: "390x844" },
          { name: "token", value: "[removed by ccu]" },
        ],
      },
      {
        id: "call-08-capture-trace",
        tool: "capture_trace",
        startedAtSec: secAt(6, 33, 45),
        durationSec: null,
        outcome: "unknown",
        summary: "Trace flush stopped before a final duration was recorded.",
        cleanedArguments: [{ name: "viewport", value: "390x844" }],
      },
      {
        id: "call-09-grep-width",
        tool: "grep",
        startedAtSec: secAt(6, 34, 40),
        durationSec: 0.2,
        outcome: "succeeded",
        cleanedArguments: [{ name: "pattern", value: "label-width" }],
      },
    ],
  },
  {
    id: "step-04-review-pause",
    label: "04 · Pause for review note",
    status: "waiting",
    summary: "Waited for confirmation on narrow-screen wrapping before re-running.",
    calls: [],
  },
  {
    id: "step-05-rerun",
    label: "05 · Re-run verification",
    status: "done",
    summary: "Confirmed bounds check passed after adjusting narrow-screen width.",
    calls: [
      {
        id: "call-10-tests-pass",
        tool: "run_tests",
        startedAtSec: secAt(6, 35, 30),
        durationSec: 6.8,
        outcome: "succeeded",
        summary: "All 320 px, 390 px, and 1280 px map bounds checks passed.",
        cleanedArguments: [{ name: "filter", value: "map bounds" }],
      },
      {
        id: "call-11-check-snapshot",
        tool: "check_snapshot",
        startedAtSec: secAt(6, 36, 18),
      },
    ],
  },
];

export const T14_FINDER_MODEL: AgentFinderModel = buildAgentFinderModel({
  title: T14_FINDER_CARD_TITLE,
  runLabel: T14_FINDER_RUN_LABEL,
  description: T14_FINDER_DESCRIPTION,
  ariaLabel: `${T14_FINDER_TITLE} · ${T14_FINDER_RUN_LABEL}`,
  steps: T14_FINDER_STEPS,
});
