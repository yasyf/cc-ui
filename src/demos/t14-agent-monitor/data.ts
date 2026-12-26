import {
  buildAgentMonitorModel,
  type AgentMonitorCurrentStep,
  type AgentMonitorFinishedStep,
  type AgentMonitorModel,
  type AgentMonitorReportedCost,
} from "../../pieces/agent-monitor/index.tsx";
import type { AgentStatus } from "../../pieces/agent-shared/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export type T14MonitorSnapshotId = "645" | "652";

export interface T14MonitorSnapshot {
  id: T14MonitorSnapshotId;
  buttonLabel: string;
  snapshotAt: string;
  snapshotAtSec: number;
  endedAtSec?: number;
  status?: AgentStatus;
  snapshotLine: string;
  description: string;
  currentStep: AgentMonitorCurrentStep | null;
  cost: AgentMonitorReportedCost;
  finishedSteps: readonly AgentMonitorFinishedStep[];
  model: AgentMonitorModel;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_MONITOR_TITLE = "Orchard T-14 Builder B2 monitor";
export const T14_MONITOR_CARD_TITLE = "Builder B2 monitor";
export const T14_MONITOR_AGENT = "Builder";
export const T14_MONITOR_RUN_ID = "B2";
export const T14_MONITOR_TASK_ID = "T-14";
export const T14_MONITOR_STARTED_AT_SEC = secAt(6, 41);
export const T14_MONITOR_645_SNAPSHOT_AT_SEC = secAt(6, 45);
export const T14_MONITOR_652_SNAPSHOT_AT_SEC = secAt(6, 52);
export const DEFAULT_T14_MONITOR_SNAPSHOT_ID: T14MonitorSnapshotId = "645";

export const T14_MONITOR_645_CURRENT_STEP: AgentMonitorCurrentStep = {
  tool: "run_tests",
  startedAtSec: secAt(6, 44),
};

export const T14_MONITOR_645_COST: AgentMonitorReportedCost = {
  dollars: 0.72,
  reported: true,
};

export const T14_MONITOR_652_COST: AgentMonitorReportedCost = {
  dollars: 1.2,
  reported: true,
};

export const T14_B2_FINISHED_STEPS_645: readonly AgentMonitorFinishedStep[] = [
  {
    id: "b2-read",
    tool: "read_file",
    startedAtSec: secAt(6, 41),
    durationSec: 0.1,
    outcome: "succeeded",
  },
  {
    id: "b2-grep",
    tool: "grep",
    startedAtSec: secAt(6, 42),
    durationSec: 0.4,
    outcome: "succeeded",
  },
  {
    id: "b2-edit",
    tool: "edit_file",
    startedAtSec: secAt(6, 43),
    durationSec: 1,
    outcome: "succeeded",
  },
];

export const T14_B2_RUN_TESTS_STEP: AgentMonitorFinishedStep = {
  id: "b2-tests",
  tool: "run_tests",
  startedAtSec: secAt(6, 44),
  durationSec: 190,
  outcome: "succeeded",
};

export const T14_B2_FINISHED_STEPS_652: readonly AgentMonitorFinishedStep[] = [
  ...T14_B2_FINISHED_STEPS_645,
  T14_B2_RUN_TESTS_STEP,
];

const MODEL_645 = buildAgentMonitorModel({
  agent: T14_MONITOR_AGENT,
  runId: T14_MONITOR_RUN_ID,
  taskId: T14_MONITOR_TASK_ID,
  status: "running",
  startedAtSec: T14_MONITOR_STARTED_AT_SEC,
  snapshotAtSec: T14_MONITOR_645_SNAPSHOT_AT_SEC,
  currentStep: T14_MONITOR_645_CURRENT_STEP,
  cost: T14_MONITOR_645_COST,
  finishedSteps: T14_B2_FINISHED_STEPS_645,
});

const MODEL_652 = buildAgentMonitorModel({
  agent: T14_MONITOR_AGENT,
  runId: T14_MONITOR_RUN_ID,
  taskId: T14_MONITOR_TASK_ID,
  startedAtSec: T14_MONITOR_STARTED_AT_SEC,
  snapshotAtSec: T14_MONITOR_652_SNAPSHOT_AT_SEC,
  endedAtSec: T14_MONITOR_652_SNAPSHOT_AT_SEC,
  currentStep: null,
  cost: T14_MONITOR_652_COST,
  finishedSteps: T14_B2_FINISHED_STEPS_652,
});

const CARD_DESCRIPTION =
  "Open finished steps with tap, Enter, or Space. With the steps button focused, press Escape to close. Switching snapshots keeps the disclosure open.";

export const T14_MONITOR_SNAPSHOTS: Readonly<
  Record<T14MonitorSnapshotId, T14MonitorSnapshot>
> = {
  "645": {
    id: "645",
    buttonLabel: "6:45 AM",
    snapshotAt: "6:45 AM",
    snapshotAtSec: T14_MONITOR_645_SNAPSHOT_AT_SEC,
    status: "running",
    snapshotLine:
      "Read-only snapshot at 6:45 AM · B2 running run_tests ($0.72 reported so far, not final) · switch to 6:52 AM to see B2 ended",
    description: CARD_DESCRIPTION,
    currentStep: T14_MONITOR_645_CURRENT_STEP,
    cost: T14_MONITOR_645_COST,
    finishedSteps: T14_B2_FINISHED_STEPS_645,
    model: MODEL_645,
  },
  "652": {
    id: "652",
    buttonLabel: "6:52 AM",
    snapshotAt: "6:52 AM",
    snapshotAtSec: T14_MONITOR_652_SNAPSHOT_AT_SEC,
    endedAtSec: T14_MONITOR_652_SNAPSHOT_AT_SEC,
    snapshotLine:
      "Read-only snapshot at 6:52 AM · B2 ended ($1.20 final reported cost; run outcome not inferred) · switch to 6:45 AM to see B2 running",
    description: CARD_DESCRIPTION,
    currentStep: null,
    cost: T14_MONITOR_652_COST,
    finishedSteps: T14_B2_FINISHED_STEPS_652,
    model: MODEL_652,
  },
};

export const T14_MONITOR_SNAPSHOT_LIST: readonly T14MonitorSnapshot[] = [
  T14_MONITOR_SNAPSHOTS["645"],
  T14_MONITOR_SNAPSHOTS["652"],
];
