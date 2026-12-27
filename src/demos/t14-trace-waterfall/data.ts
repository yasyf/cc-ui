import {
  buildTraceWaterfallModel,
  type AgentMonitorReportedCost,
  type TraceWaterfallCall,
  type TraceWaterfallModel,
  type TraceWaterfallScale,
} from "../../pieces/trace-waterfall/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_WATERFALL_TITLE = "Orchard T-14 Reviewer V1 trace waterfall";
export const T14_WATERFALL_CARD_TITLE = "Reviewer V1 trace waterfall";
export const T14_WATERFALL_CARD_DESCRIPTION =
  "Switch Call time or Full run to compare bars. Open any call row with tap, Enter, or Space (Arrow keys move rows); press Close or Escape to collapse.";
export const T14_WATERFALL_ACTOR = "Reviewer";
export const T14_WATERFALL_RUN_ID = "V1";
export const T14_WATERFALL_TASK_ID = "T-14";
export const T14_WATERFALL_RUN_START_SEC = secAt(6, 32, 0);
export const T14_WATERFALL_RUN_END_SEC = secAt(6, 40, 0);
export const DEFAULT_T14_WATERFALL_SCALE: TraceWaterfallScale = "call-time";

export const T14_WATERFALL_RUN_COST: AgentMonitorReportedCost = {
  dollars: 0.66,
  reported: true,
};

export const T14_WATERFALL_CALLS: readonly TraceWaterfallCall[] = [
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

export const T14_WATERFALL_MODEL: TraceWaterfallModel = buildTraceWaterfallModel({
  actor: T14_WATERFALL_ACTOR,
  runId: T14_WATERFALL_RUN_ID,
  taskId: T14_WATERFALL_TASK_ID,
  runStartSec: T14_WATERFALL_RUN_START_SEC,
  runEndSec: T14_WATERFALL_RUN_END_SEC,
  runCost: T14_WATERFALL_RUN_COST,
  calls: T14_WATERFALL_CALLS,
});
