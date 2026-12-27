import {
  buildAgentIslandModel,
  type AgentIslandModel,
  type AgentMonitorCurrentStep,
  type AgentMonitorFinishedStep,
} from "../../pieces/agent-island/index.tsx";
import type { AgentStatus } from "../../pieces/agent-shared/index.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_B2_FINISHED_STEPS_645,
  T14_B2_FINISHED_STEPS_652,
  T14_MONITOR_645_CURRENT_STEP,
  T14_MONITOR_645_SNAPSHOT_AT_SEC,
  T14_MONITOR_652_SNAPSHOT_AT_SEC,
  T14_MONITOR_AGENT,
  T14_MONITOR_RUN_ID,
  T14_MONITOR_STARTED_AT_SEC,
  T14_MONITOR_TASK_ID,
} from "../t14-agent-monitor/data.ts";

export {
  PRACTICE_BANNER_TEXT,
  T14_B2_FINISHED_STEPS_645,
  T14_B2_FINISHED_STEPS_652,
  T14_MONITOR_645_CURRENT_STEP,
};

export type T14IslandReadingId = "645" | "648" | "652";
export type T14IslandPracticeState = "running" | "paused" | "stopped";

export interface T14IslandReading {
  id: T14IslandReadingId;
  buttonLabel: string;
  snapshotAt: string;
  snapshotAtSec: number;
  endedAtSec?: number;
  status?: AgentStatus;
  isRunning: boolean;
  readingLine: string;
  practiceNotice: string;
  currentStep: AgentMonitorCurrentStep | null;
  finishedSteps: readonly AgentMonitorFinishedStep[];
  model: AgentIslandModel;
}

export const T14_ISLAND_TITLE = "Orchard T-14 Builder B2 island";
export const T14_ISLAND_AGENT = T14_MONITOR_AGENT;
export const T14_ISLAND_RUN_ID = T14_MONITOR_RUN_ID;
export const T14_ISLAND_TASK_ID = T14_MONITOR_TASK_ID;
export const T14_ISLAND_STARTED_AT_SEC = T14_MONITOR_STARTED_AT_SEC;
export const T14_ISLAND_645_SNAPSHOT_AT_SEC = T14_MONITOR_645_SNAPSHOT_AT_SEC;
export const T14_ISLAND_648_SNAPSHOT_AT_SEC =
  T14_MONITOR_645_SNAPSHOT_AT_SEC + 3 * 60;
export const T14_ISLAND_652_SNAPSHOT_AT_SEC = T14_MONITOR_652_SNAPSHOT_AT_SEC;
export const DEFAULT_T14_ISLAND_READING_ID: T14IslandReadingId = "645";

export const T14_ISLAND_RUNNING_PRACTICE_NOTICE =
  "Practice controls stay local; recorded facts remain unchanged and nothing is sent.";
export const T14_ISLAND_ENDED_PRACTICE_NOTICE =
  "Ended reading (run outcome not inferred); practice pause and stop apply to running readings only.";

const MODEL_645 = buildAgentIslandModel({
  agent: T14_ISLAND_AGENT,
  runId: T14_ISLAND_RUN_ID,
  taskId: T14_ISLAND_TASK_ID,
  status: "running",
  startedAtSec: T14_ISLAND_STARTED_AT_SEC,
  snapshotAtSec: T14_ISLAND_645_SNAPSHOT_AT_SEC,
  currentStep: T14_MONITOR_645_CURRENT_STEP,
  finishedSteps: T14_B2_FINISHED_STEPS_645,
  practiceNotice: T14_ISLAND_RUNNING_PRACTICE_NOTICE,
});

const MODEL_648 = buildAgentIslandModel({
  agent: T14_ISLAND_AGENT,
  runId: T14_ISLAND_RUN_ID,
  taskId: T14_ISLAND_TASK_ID,
  status: "running",
  startedAtSec: T14_ISLAND_STARTED_AT_SEC,
  snapshotAtSec: T14_ISLAND_648_SNAPSHOT_AT_SEC,
  currentStep: null,
  finishedSteps: T14_B2_FINISHED_STEPS_652,
  practiceNotice: T14_ISLAND_RUNNING_PRACTICE_NOTICE,
});

const MODEL_652 = buildAgentIslandModel({
  agent: T14_ISLAND_AGENT,
  runId: T14_ISLAND_RUN_ID,
  taskId: T14_ISLAND_TASK_ID,
  startedAtSec: T14_ISLAND_STARTED_AT_SEC,
  snapshotAtSec: T14_ISLAND_652_SNAPSHOT_AT_SEC,
  endedAtSec: T14_ISLAND_652_SNAPSHOT_AT_SEC,
  currentStep: null,
  finishedSteps: T14_B2_FINISHED_STEPS_652,
  practiceNotice: T14_ISLAND_ENDED_PRACTICE_NOTICE,
});

export const T14_ISLAND_READINGS: Readonly<
  Record<T14IslandReadingId, T14IslandReading>
> = {
  "645": {
    id: "645",
    buttonLabel: "6:45 AM",
    snapshotAt: "6:45 AM",
    snapshotAtSec: T14_ISLAND_645_SNAPSHOT_AT_SEC,
    status: "running",
    isRunning: true,
    readingLine:
      "6:45 AM · B2 running 4 min · run_tests step 1 min · open pill for local practice controls",
    practiceNotice: T14_ISLAND_RUNNING_PRACTICE_NOTICE,
    currentStep: T14_MONITOR_645_CURRENT_STEP,
    finishedSteps: T14_B2_FINISHED_STEPS_645,
    model: MODEL_645,
  },
  "648": {
    id: "648",
    buttonLabel: "6:48 AM",
    snapshotAt: "6:48 AM",
    snapshotAtSec: T14_ISLAND_648_SNAPSHOT_AT_SEC,
    status: "running",
    isRunning: true,
    readingLine:
      "6:48 AM · B2 running 7 min · No current step · open pill for local practice controls",
    practiceNotice: T14_ISLAND_RUNNING_PRACTICE_NOTICE,
    currentStep: null,
    finishedSteps: T14_B2_FINISHED_STEPS_652,
    model: MODEL_648,
  },
  "652": {
    id: "652",
    buttonLabel: "6:52 AM",
    snapshotAt: "6:52 AM",
    snapshotAtSec: T14_ISLAND_652_SNAPSHOT_AT_SEC,
    endedAtSec: T14_ISLAND_652_SNAPSHOT_AT_SEC,
    isRunning: false,
    readingLine:
      "6:52 AM · B2 ended 11 min (outcome not inferred) · practice controls unavailable",
    practiceNotice: T14_ISLAND_ENDED_PRACTICE_NOTICE,
    currentStep: null,
    finishedSteps: T14_B2_FINISHED_STEPS_652,
    model: MODEL_652,
  },
};

export const T14_ISLAND_READING_LIST: readonly T14IslandReading[] = [
  T14_ISLAND_READINGS["645"],
  T14_ISLAND_READINGS["648"],
  T14_ISLAND_READINGS["652"],
];
