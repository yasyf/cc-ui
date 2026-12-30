import {
  buildToolCallLensModel,
  type ToolCallLensCall,
  type ToolCallLensModel,
  type ToolCallLensPreset,
} from "../../pieces/tool-call-lens/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_LENS_TITLE = "Orchard T-14 tool call lens";
export const T14_LENS_CARD_TITLE = "Tool call lens";
export const T14_LENS_SCOPE_LABEL = "Builder B1, Reviewer V1 & Builder B2";
export const T14_LENS_SNAPSHOT_LINE =
  "Recorded window: 6:12:00 AM–6:40:00 AM · 14 invented calls (3 unknown durations, 1 quiet gap)";
export const T14_LENS_DESCRIPTION =
  "Drag the time window (or Tab to a handle and use Arrow/Shift+Arrow/PageUp/PageDown keys) to see which calls drive p95.";

export const T14_LENS_TIMELINE_START_SEC = secAt(6, 12, 0);
export const T14_LENS_TIMELINE_END_SEC = secAt(6, 40, 0);
export const T14_LENS_STEP_SEC = 60;

export const T14_LENS_PRESETS: readonly ToolCallLensPreset[] = [
  {
    id: "early-setup",
    label: "Early setup",
    startSec: secAt(6, 12, 0),
    endSec: secAt(6, 17, 0),
  },
  {
    id: "b1-burst",
    label: "B1 test burst",
    startSec: secAt(6, 19, 0),
    endSec: secAt(6, 26, 30),
  },
  {
    id: "idle-gap",
    label: "Idle gap (empty)",
    startSec: secAt(6, 27, 0),
    endSec: secAt(6, 31, 0),
  },
  {
    id: "v1-review",
    label: "V1 review spike",
    startSec: secAt(6, 32, 0),
    endSec: secAt(6, 37, 0),
  },
  {
    id: "missing-only",
    label: "Unknown durations only",
    startSec: secAt(6, 38, 0),
    endSec: secAt(6, 40, 0),
  },
];

export const T14_LENS_CALLS: readonly ToolCallLensCall[] = [
  {
    id: "b1-read-map",
    runLabel: "Builder B1",
    tool: "read_file",
    startedAtSec: secAt(6, 12, 0),
    durationSec: 0.1,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "b1-grep-labels",
    runLabel: "Builder B1",
    tool: "grep",
    startedAtSec: secAt(6, 13, 15),
    durationSec: 0.25,
    outcome: "succeeded",
    cleanedArguments: [{ name: "pattern", value: "label-anchor" }],
  },
  {
    id: "b1-edit-map",
    runLabel: "Builder B1",
    tool: "edit_file",
    startedAtSec: secAt(6, 15, 0),
    durationSec: 0.8,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "b1-typecheck",
    runLabel: "Builder B1",
    tool: "check_types",
    startedAtSec: secAt(6, 16, 20),
    durationSec: 1.4,
    outcome: "succeeded",
    cleanedArguments: [{ name: "project", value: "site/tsconfig.json" }],
  },
  {
    id: "b1-tests-1",
    runLabel: "Builder B1",
    tool: "run_tests",
    startedAtSec: secAt(6, 19, 50),
    durationSec: 9.6,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "map label" }],
  },
  {
    id: "b1-edit-css",
    runLabel: "Builder B1",
    tool: "edit_file",
    startedAtSec: secAt(6, 21, 10),
    durationSec: 0.45,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.css" }],
  },
  {
    id: "b1-trace-gap",
    runLabel: "Builder B1",
    tool: "capture_trace",
    startedAtSec: secAt(6, 22, 30),
    durationSec: null,
    outcome: "unknown",
    cleanedArguments: [{ name: "viewport", value: "390x844" }],
  },
  {
    id: "b1-tests-2",
    runLabel: "Builder B1",
    tool: "run_tests",
    startedAtSec: secAt(6, 26, 0),
    durationSec: 8.1,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "map label 390" }],
  },
  {
    id: "v1-read-map",
    runLabel: "Reviewer V1",
    tool: "read_file",
    startedAtSec: secAt(6, 32, 0),
    durationSec: 0.04,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "v1-tests-fail",
    runLabel: "Reviewer V1",
    tool: "run_tests",
    startedAtSec: secAt(6, 33, 0),
    durationSec: 12.4,
    outcome: "failed",
    cleanedArguments: [
      { name: "filter", value: "map label 390" },
      { name: "token", value: "[removed by ccu]" },
    ],
  },
  {
    id: "v1-grep-width",
    runLabel: "Reviewer V1",
    tool: "grep",
    startedAtSec: secAt(6, 34, 40),
    durationSec: 0.2,
    outcome: "succeeded",
    cleanedArguments: [{ name: "pattern", value: "label-width" }],
  },
  {
    id: "v1-tests-recheck",
    runLabel: "Reviewer V1",
    tool: "run_tests",
    startedAtSec: secAt(6, 36, 10),
    durationSec: 6.8,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "map bounds" }],
  },
  {
    id: "v1-archive-check",
    runLabel: "Reviewer V1",
    tool: "check_snapshot",
    startedAtSec: secAt(6, 38, 20),
  },
  {
    id: "b2-trace-flush",
    runLabel: "Builder B2",
    tool: "flush_trace",
    startedAtSec: secAt(6, 39, 10),
    durationSec: null,
    outcome: "unknown",
  },
];

export const T14_LENS_MODEL: ToolCallLensModel = buildToolCallLensModel({
  title: T14_LENS_CARD_TITLE,
  scopeLabel: T14_LENS_SCOPE_LABEL,
  description: T14_LENS_DESCRIPTION,
  ariaLabel: `${T14_LENS_TITLE} · ${T14_LENS_SCOPE_LABEL}`,
  timelineStartSec: T14_LENS_TIMELINE_START_SEC,
  timelineEndSec: T14_LENS_TIMELINE_END_SEC,
  stepSec: T14_LENS_STEP_SEC,
  presets: T14_LENS_PRESETS,
  calls: T14_LENS_CALLS,
});
