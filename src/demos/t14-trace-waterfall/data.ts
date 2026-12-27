import {
  buildTraceWaterfallModel,
  type AgentMonitorReportedCost,
  type TraceWaterfallCall,
  type TraceWaterfallModel,
  type TraceWaterfallScale,
} from "../../pieces/trace-waterfall/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_WATERFALL_TITLE =
  "Orchard T-14 Reviewer stress trace waterfall";
export const T14_WATERFALL_CARD_TITLE = "Reviewer stress trace waterfall";
export const T14_WATERFALL_CARD_DESCRIPTION =
  "Switch Call time or Full run to compare bars. Open any call row with tap, Enter, or Space (Arrow keys move rows); press Close or Escape to collapse.";
export const T14_WATERFALL_ACTOR = "Reviewer";
export const T14_WATERFALL_RUN_ID = "Stress";
export const T14_WATERFALL_TASK_ID = "T-14";
export const T14_WATERFALL_RUN_START_SEC = 0;
export const T14_WATERFALL_RUN_END_SEC = 100;
export const DEFAULT_T14_WATERFALL_SCALE: TraceWaterfallScale = "call-time";

export const T14_WATERFALL_RUN_COST: AgentMonitorReportedCost = {
  dollars: 0.66,
  reported: true,
};

export const T14_WATERFALL_CALLS: readonly TraceWaterfallCall[] = [
  {
    id: "stress-main",
    tool: "run_tests",
    startSec: 0,
    durationSec: 99.9,
    outcome: "failed",
  },
  {
    id: "stress-tail",
    tool: "verifyorchardbuildartifactchecksumandtailboundarymarkercheck",
    startSec: 99.9,
    durationSec: 0.1,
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
