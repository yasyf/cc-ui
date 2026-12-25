import type { AgentTreeNode } from "../../pieces/agent-fleet/index.tsx";
import {
  formatDecisionLabel,
  formatHandoffsSummary,
  resolveChronologicalHandoffs,
  type HandoffDecision,
  type HandoffLink,
  type HandoffStep,
  type HandoffWorkerLane,
} from "../../pieces/handoff-swimlanes/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const UNDO_WINDOW_SECONDS = 600;

export const T14_LANES: readonly HandoffWorkerLane[] = [
  { id: "researcher", label: "Researcher" },
  { id: "builder", label: "Builder" },
  { id: "reviewer", label: "Reviewer" },
];

export const T14_STEPS: readonly HandoffStep[] = [
  {
    id: "R1",
    laneId: "researcher",
    label: "research",
    window: "6:02–6:11",
    status: "done",
  },
  {
    id: "B1",
    laneId: "builder",
    label: "build",
    window: "6:12–6:31",
    status: "done",
  },
  {
    id: "V1",
    laneId: "reviewer",
    label: "review",
    window: "6:32–6:40",
    status: "failed",
    statusLabel: "Sent back",
    note: "label still overlaps at 390 px",
  },
  {
    id: "B2",
    laneId: "builder",
    label: "fix",
    window: "6:41–6:52",
    status: "done",
  },
  {
    id: "V2",
    laneId: "reviewer",
    label: "review passed",
    window: "6:53–6:58",
    status: "done",
    statusLabel: "Passed",
  },
];

export const T14_HANDOFFS: readonly HandoffLink[] = [
  { fromStepId: "R1", toStepId: "B1", kind: "handoff" },
  { fromStepId: "B1", toStepId: "V1", kind: "handoff" },
  {
    fromStepId: "V1",
    toStepId: "B2",
    kind: "send-back",
    reason: "label still overlaps at 390 px",
  },
  { fromStepId: "B2", toStepId: "V2", kind: "handoff" },
];

export const T14_DECISION: HandoffDecision = {
  id: "merge-t14",
  action: "Merge T-14",
  file: "map.js",
  at: "6:58",
  status: "waiting",
  summary:
    "Merge T-14 · map.js is ready after V2 passed at 6:58. Practice only; nothing is sent.",
};

export const T14_RESOLVED_HANDOFFS = resolveChronologicalHandoffs(
  T14_STEPS,
  T14_HANDOFFS,
);

export const T14_SUMMARY_TEXT = formatHandoffsSummary(
  T14_STEPS,
  T14_RESOLVED_HANDOFFS,
);

export const T14_DECISION_LABEL = formatDecisionLabel(T14_DECISION);

export const FLEET_PRACTICE_REQUESTS: readonly AgentTreeNode[] = [
  {
    id: "faster-map",
    label: "Faster map",
    role: "Request",
    status: "running",
    summary: "2 tasks · T-11, T-12",
    children: [
      { id: "t-11", label: "T-11", role: "Tile cache", status: "done" },
      { id: "t-12", label: "T-12", role: "Route index", status: "running" },
    ],
  },
  {
    id: "dark-mode",
    label: "Dark mode",
    role: "Request",
    status: "waiting",
    summary: "1 task · T-13",
    children: [
      { id: "t-13", label: "T-13", role: "Theme tokens", status: "waiting" },
    ],
  },
];
