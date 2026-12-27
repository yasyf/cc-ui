import {
  buildToolCallsNetworkModel,
  type ToolCallsNetworkCall,
  type ToolCallsNetworkModel,
} from "../../pieces/tool-calls-network/index.tsx";
import { T14_BUILDER_STEPS } from "../t14-run-views/data.ts";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_TOOL_CALLS_TITLE = "Orchard T-14 tool calls";
export const T14_TOOL_CALLS_CARD_TITLE = "Tool calls";
export const T14_TOOL_CALLS_SCOPE_LABEL = "First build and first review only";
export const T14_TOOL_CALLS_BUILDER_RUN_LABEL = "Builder B1";
export const T14_TOOL_CALLS_REVIEWER_RUN_LABEL = "Reviewer V1";

export const T14_TOOL_CALLS_SNAPSHOT_LINE =
  "Read-only practice view · Builder B1 (6:12–6:28 AM) and Reviewer V1 (6:32–6:39 AM) · Reset practice returns initial state";

export const T14_TOOL_CALLS_DESCRIPTION =
  "Compare calls by time or duration, filter to failures, or tap a row—or Tab, Arrow keys, and Enter—to inspect cleaned arguments, then Close or Escape.";

export const T14_BUILDER_B1_CALLS: readonly ToolCallsNetworkCall[] =
  T14_BUILDER_STEPS.map((step) => ({
    id: step.id,
    runLabel: T14_TOOL_CALLS_BUILDER_RUN_LABEL,
    tool: step.tool,
    startedAtSec: step.startSec,
    durationSec: step.durationSec,
    outcome: step.outcome,
  }));

export const T14_REVIEWER_V1_CALLS: readonly ToolCallsNetworkCall[] = [
  {
    id: "v1-read-file",
    runLabel: T14_TOOL_CALLS_REVIEWER_RUN_LABEL,
    tool: "read_file",
    startedAtSec: secAt(6, 32, 0),
    durationSec: 0.04,
    outcome: "succeeded",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "v1-run-tests",
    runLabel: T14_TOOL_CALLS_REVIEWER_RUN_LABEL,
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
    id: "v1-grep",
    runLabel: T14_TOOL_CALLS_REVIEWER_RUN_LABEL,
    tool: "grep",
    startedAtSec: secAt(6, 39, 0),
    durationSec: 0.2,
    outcome: "succeeded",
    cleanedArguments: [{ name: "pattern", value: "label-width" }],
  },
];

export const T14_TOOL_CALLS: readonly ToolCallsNetworkCall[] = [
  ...T14_BUILDER_B1_CALLS,
  ...T14_REVIEWER_V1_CALLS,
];

export const T14_TOOL_CALLS_MODEL: ToolCallsNetworkModel =
  buildToolCallsNetworkModel({
    title: T14_TOOL_CALLS_CARD_TITLE,
    scopeLabel: T14_TOOL_CALLS_SCOPE_LABEL,
    description: T14_TOOL_CALLS_DESCRIPTION,
    ariaLabel: `${T14_TOOL_CALLS_TITLE} · ${T14_TOOL_CALLS_SCOPE_LABEL}`,
    calls: T14_TOOL_CALLS,
  });
