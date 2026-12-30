import {
  buildToolActivityModel,
  type ToolActivityCall,
  type ToolActivityModel,
} from "../../pieces/tool-activity/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_ACTIVITY_TITLE = "Orchard T-14 tool activity";
export const T14_ACTIVITY_CARD_TITLE = "Tool activity";
export const T14_ACTIVITY_SCOPE_LABEL =
  "Builder B1, Reviewer V1, Builder B2 & Verifier V2";
export const T14_ACTIVITY_DATE_BASIS = "UTC calendar day";
export const T14_ACTIVITY_START_DATE = "2026-05-04";
export const T14_ACTIVITY_END_DATE = "2026-05-12";
export const T14_ACTIVITY_DEFAULT_DATE = "2026-05-09";
export const T14_ACTIVITY_SNAPSHOT_LINE =
  "Recorded span: May 4 – May 12, 2026 (UTC calendar day) · 18 invented calls across 4 runs (2 empty days, 2 failed, 2 unknown outcomes)";
export const T14_ACTIVITY_DESCRIPTION =
  "Hover, focus, or tap a day dot (or use Arrow keys and Previous/Next day) to inspect that day’s tool calls across runs.";

export const T14_ACTIVITY_CALLS: readonly ToolActivityCall[] = [
  {
    id: "b1-read-map",
    date: "2026-05-04",
    runLabel: "Builder B1",
    tool: "read_file",
    startedAtSec: secAt(9, 5, 10),
    durationSec: 0.12,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "b1-grep-labels",
    date: "2026-05-04",
    runLabel: "Builder B1",
    tool: "grep",
    startedAtSec: secAt(9, 8, 40),
    durationSec: 0.25,
    outcome: "succeeded",
    cleanedArguments: [{ name: "pattern", value: "label-anchor" }],
  },
  {
    id: "b1-edit-map",
    date: "2026-05-05",
    runLabel: "Builder B1",
    tool: "edit_file",
    startedAtSec: secAt(10, 14, 0),
    durationSec: 0.8,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "b1-run-tests",
    date: "2026-05-05",
    runLabel: "Builder B1",
    tool: "run_tests",
    startedAtSec: secAt(10, 22, 30),
    durationSec: 9.4,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "map label" }],
  },
  {
    id: "v1-read-diff",
    date: "2026-05-05",
    runLabel: "Reviewer V1",
    tool: "read_file",
    startedAtSec: secAt(14, 10, 5),
    durationSec: 0.08,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  // 2026-05-06 is an honest empty day (0 calls).
  {
    id: "v1-tests-fail",
    date: "2026-05-07",
    runLabel: "Reviewer V1",
    tool: "run_tests",
    startedAtSec: secAt(11, 2, 15),
    durationSec: 12.4,
    outcome: "failed",
    cleanedArguments: [
      { name: "filter", value: "map label 390" },
      { name: "token", value: "[removed by ccu]" },
    ],
  },
  {
    id: "v1-grep-width",
    date: "2026-05-07",
    runLabel: "Reviewer V1",
    tool: "grep",
    startedAtSec: secAt(11, 5, 0),
    durationSec: 0.18,
    outcome: "succeeded",
    cleanedArguments: [{ name: "pattern", value: "label-width" }],
  },
  {
    id: "b1-edit-css",
    date: "2026-05-07",
    runLabel: "Builder B1",
    tool: "edit_file",
    startedAtSec: secAt(13, 40, 20),
    durationSec: 0.55,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.css" }],
  },
  {
    id: "b1-capture-trace",
    date: "2026-05-07",
    runLabel: "Builder B1",
    tool: "capture_trace",
    startedAtSec: secAt(13, 45, 0),
    durationSec: null,
    outcome: "unknown",
    cleanedArguments: [{ name: "viewport", value: "390x844" }],
  },
  {
    id: "b2-check-types",
    date: "2026-05-08",
    runLabel: "Builder B2",
    tool: "check_types",
    startedAtSec: secAt(8, 30, 0),
    durationSec: 1.6,
    outcome: "succeeded",
    cleanedArguments: [{ name: "project", value: "site/tsconfig.json" }],
  },
  {
    id: "b2-run-tests",
    date: "2026-05-08",
    runLabel: "Builder B2",
    tool: "run_tests",
    startedAtSec: secAt(8, 34, 12),
    durationSec: 7.9,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "map bounds" }],
  },
  {
    id: "b2-edit-legend",
    date: "2026-05-09",
    runLabel: "Builder B2",
    tool: "edit_file",
    startedAtSec: secAt(9, 15, 0),
    durationSec: 0.65,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/legend.js" }],
  },
  {
    id: "v1-tests-320-fail",
    date: "2026-05-09",
    runLabel: "Reviewer V1",
    tool: "run_tests",
    startedAtSec: secAt(10, 4, 45),
    durationSec: 11.2,
    outcome: "failed",
    cleanedArguments: [{ name: "filter", value: "map legend 320" }],
  },
  {
    id: "b2-edit-wrap",
    date: "2026-05-09",
    runLabel: "Builder B2",
    tool: "edit_file",
    startedAtSec: secAt(10, 28, 10),
    durationSec: 0.42,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/legend.css" }],
  },
  {
    id: "v2-check-a11y",
    date: "2026-05-09",
    runLabel: "Verifier V2",
    tool: "check_a11y",
    startedAtSec: secAt(11, 12, 30),
    durationSec: 3.8,
    outcome: "succeeded",
    cleanedArguments: [{ name: "target", value: "legend" }],
  },
  {
    id: "v2-archive-log",
    date: "2026-05-09",
    runLabel: "Verifier V2",
    tool: "archive_log",
    startedAtSec: null,
    durationSec: null,
  },
  // 2026-05-10 is an honest empty day (0 calls).
  {
    id: "v2-smoke-check",
    date: "2026-05-11",
    runLabel: "Verifier V2",
    tool: "run_tests",
    startedAtSec: secAt(15, 18, 0),
    durationSec: 4.1,
    outcome: "succeeded",
    cleanedArguments: [{ name: "filter", value: "orchard smoke" }],
  },
  {
    id: "b2-final-build",
    date: "2026-05-12",
    runLabel: "Builder B2",
    tool: "build_bundle",
    startedAtSec: secAt(16, 5, 25),
    durationSec: 2.3,
    outcome: "succeeded",
    cleanedArguments: [{ name: "entry", value: "site/entry.js" }],
  },
];

export const T14_ACTIVITY_MODEL: ToolActivityModel = buildToolActivityModel({
  title: T14_ACTIVITY_CARD_TITLE,
  scopeLabel: T14_ACTIVITY_SCOPE_LABEL,
  dateBasis: T14_ACTIVITY_DATE_BASIS,
  description: T14_ACTIVITY_DESCRIPTION,
  ariaLabel: `${T14_ACTIVITY_TITLE} · ${T14_ACTIVITY_SCOPE_LABEL}`,
  startDate: T14_ACTIVITY_START_DATE,
  endDate: T14_ACTIVITY_END_DATE,
  defaultSelectedDate: T14_ACTIVITY_DEFAULT_DATE,
  calls: T14_ACTIVITY_CALLS,
});
