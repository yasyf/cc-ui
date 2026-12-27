import {
  formatTrailSummary,
  resolveTrailSteps,
  type AgentTrailResolvedStep,
  type AgentTrailStep,
  type AgentTrailTaskWait,
} from "../../pieces/agent-trail/index.tsx";

export type T14TrailSnapshotId = "645" | "800";

export interface T14TrailSnapshot {
  id: T14TrailSnapshotId;
  buttonLabel: string;
  snapshotAt: string;
  snapshotLine: string;
  description: string;
  steps: readonly AgentTrailStep[];
  resolvedSteps: readonly AgentTrailResolvedStep[];
  summaryText: string;
  laterNote: string | null;
  taskWait: AgentTrailTaskWait | null;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_TRAIL_TITLE = "Orchard T-14 Builder B2 trail";
export const T14_TRAIL_CARD_TITLE = "Builder B2 trail";
export const T14_TRAIL_ACTOR = "Builder";
export const T14_TRAIL_RUN_ID = "B2";
export const T14_TRAIL_TASK_ID = "T-14";
export const DEFAULT_T14_TRAIL_SNAPSHOT_ID: T14TrailSnapshotId = "645";

export const T14_TRAIL_800_LATER_NOTE =
  "B2 ended 6:52 AM · V2 passed 6:58 AM (no steps recorded)";
export const T14_TRAIL_800_WAIT_TEXT = "Waiting on you: dec-B Merge T-14";
export const T14_TRAIL_800_WAIT_ASKED_AT = "6:58 AM";

const T14_TRAIL_645_STEPS: readonly AgentTrailStep[] = [
  {
    id: "b2-read",
    tool: "read_file",
    at: "6:41 AM",
    outcome: "succeeded",
    duration: "0.1 s",
  },
  {
    id: "b2-grep",
    tool: "grep",
    at: "6:42 AM",
    outcome: "succeeded",
    duration: "0.4 s",
  },
  {
    id: "b2-edit",
    tool: "edit_file",
    at: "6:43 AM",
    outcome: "succeeded",
    duration: "1 s",
  },
  {
    id: "b2-tests",
    tool: "run_tests",
    at: "6:44 AM",
    outcome: "running",
    duration: "1 min so far",
    current: true,
  },
];

const T14_TRAIL_800_STEPS: readonly AgentTrailStep[] = [
  {
    id: "b2-read",
    tool: "read_file",
    at: "6:41 AM",
    outcome: "succeeded",
    duration: "0.1 s",
  },
  {
    id: "b2-grep",
    tool: "grep",
    at: "6:42 AM",
    outcome: "succeeded",
    duration: "0.4 s",
  },
  {
    id: "b2-edit",
    tool: "edit_file",
    at: "6:43 AM",
    outcome: "succeeded",
    duration: "1 s",
  },
  {
    id: "b2-tests",
    tool: "run_tests",
    at: "6:44 AM",
    outcome: "succeeded",
    duration: "3 min 10 s",
  },
];

const RESOLVED_645_STEPS = resolveTrailSteps(T14_TRAIL_645_STEPS);
const RESOLVED_800_STEPS = resolveTrailSteps(T14_TRAIL_800_STEPS);

export const T14_TRAIL_SNAPSHOTS: Readonly<
  Record<T14TrailSnapshotId, T14TrailSnapshot>
> = {
  "645": {
    id: "645",
    buttonLabel: "6:45 AM",
    snapshotAt: "6:45 AM",
    snapshotLine:
      "Read-only snapshot at 6:45 AM · B2 running run_tests · switch to 8:00 AM to see when dec-B waits after V2 review",
    description:
      "Tap a step—or Tab to Current run_tests, use Arrow keys, and press Enter—for details, then Close or Escape to return focus.",
    steps: T14_TRAIL_645_STEPS,
    resolvedSteps: RESOLVED_645_STEPS,
    summaryText: formatTrailSummary(RESOLVED_645_STEPS),
    laterNote: null,
    taskWait: null,
  },
  "800": {
    id: "800",
    buttonLabel: "8:00 AM",
    snapshotAt: "8:00 AM",
    snapshotLine:
      "Read-only snapshot at 8:00 AM · B2 ended, V2 passed (no steps recorded), and dec-B waits on you below",
    description:
      "Tap a step—or Tab, use Arrow keys, and press Enter—for details, then Close or Escape to return focus. The dashed wait below is read-only.",
    steps: T14_TRAIL_800_STEPS,
    resolvedSteps: RESOLVED_800_STEPS,
    summaryText: formatTrailSummary(RESOLVED_800_STEPS),
    laterNote: T14_TRAIL_800_LATER_NOTE,
    taskWait: {
      text: T14_TRAIL_800_WAIT_TEXT,
      askedAt: T14_TRAIL_800_WAIT_ASKED_AT,
    },
  },
};

export const T14_TRAIL_SNAPSHOT_LIST: readonly T14TrailSnapshot[] = [
  T14_TRAIL_SNAPSHOTS["645"],
  T14_TRAIL_SNAPSHOTS["800"],
];
