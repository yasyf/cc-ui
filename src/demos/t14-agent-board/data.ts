import type { AgentBoardProject } from "../../pieces/agent-board/index.tsx";

export type T14AgentBoardSnapshotId = "morning" | "clear";

export interface T14AgentBoardSnapshot {
  id: T14AgentBoardSnapshotId;
  label: string;
  snapshotLine: string;
  projects: readonly AgentBoardProject[];
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_AGENT_BOARD_TITLE = "Orchard agents by project";
export const T14_AGENT_BOARD_SUBTITLE =
  "Scan active Orchard agents across projects and open any red sign-off holding up work.";
export const T14_AGENT_BOARD_CARD_TITLE = "Morning agent board";
export const T14_AGENT_BOARD_CARD_DESCRIPTION =
  "Red sign-offs are also marked in text. Tap or activate any sign-off to inspect what it holds up.";
export const DEFAULT_T14_AGENT_BOARD_SNAPSHOT_ID: T14AgentBoardSnapshotId =
  "morning";

export const T14_MORNING_PROJECTS: readonly AgentBoardProject[] = [
  {
    id: "orchard-map-t14",
    name: "Orchard Map · T-14",
    subtitle: "Lane: orchard-map · Phone & desktop labels",
    agents: [
      {
        id: "agent-map-reviewer",
        name: "Map Reviewer",
        role: "Reviewer",
        status: "waiting",
        taskCode: "T-14 · V2",
        taskTitle: "Verify 390 px map label wrap rule before publish",
        meta: "2 review passes",
        signOffs: [
          {
            id: "so-t14-label-wrap",
            code: "SO-14",
            title: "Lock 390 px map label cutoff before V2 ships",
            summary:
              "Two-line wrapping cleared all bay collisions at 390 px, but tightens the Row 4 margin by 2 px. Confirm whether to keep 2-line wrap or shorten Row 4 labels.",
            holdingUp: "T-14 · V2 final sign-off and bundle publish",
            waitingSec: 1620,
            options: [
              "Keep 2-line wrap with 2 px tighter Row 4 margin",
              "Shorten Row 4 labels to keep full gutter",
            ],
            detail:
              "Screenshots verified at 390 px and 1280 px; Row 4 is the only label group affected.",
          },
        ],
      },
      {
        id: "agent-map-builder",
        name: "Map Builder",
        role: "Builder",
        status: "done",
        taskCode: "T-14 · B2",
        taskTitle: "Applied phone label offsets across Bays A–C",
        meta: "Finished 6:52 AM",
      },
      {
        id: "agent-shot-checker",
        name: "Shot Checker",
        role: "Verifier",
        status: "running",
        taskCode: "T-14 · S2",
        taskTitle: "Checking 320 px and 1280 px contrast snapshots",
        meta: "Step 3 of 4",
      },
    ],
  },
  {
    id: "shade-charts-t15",
    name: "Shade Charts · T-15",
    subtitle: "Lane: shade-charts · Bay daylight exports",
    agents: [
      {
        id: "agent-bayc-exporter",
        name: "Bay C Exporter",
        role: "Builder",
        status: "blocked",
        taskCode: "T-15 · S6",
        taskTitle: "Retry Bay C daylight export after exit 1",
        meta: "Attempt 1 failed",
        signOffs: [
          {
            id: "so-t15-bayc-fallback",
            code: "SO-15",
            title: "Publish Bays A–B now or hold T-15 join for Bay C",
            summary:
              "Bay C sensor log stops at 5:40 AM. Choose whether to publish Bays A–B now with an explicit Bay C gap note or hold the join for a manual rerun.",
            holdingUp: "T-15 daylight chart join across Bays A–C",
            waitingSec: 4500,
            options: [
              "Publish Bays A–B now with explicit Bay C gap note",
              "Hold T-15 join until Bay C sensor log is rerun",
            ],
            detail:
              "Bays A and B finished cleanly at 5:45 AM; Bay C export remains paused until answered.",
          },
        ],
      },
      {
        id: "agent-test-runner",
        name: "Test Runner",
        role: "Runner",
        status: "working",
        taskCode: "T-15 · S5",
        taskTitle: "Running phone chart layout retry (attempt 2)",
        meta: "Active since 6:30 AM",
      },
    ],
  },
  {
    id: "dock-schedule-t17",
    name: "Dock Schedule · T-17",
    subtitle: "Lane: dock-schedule · Morning crate slots",
    agents: [
      {
        id: "agent-slot-planner",
        name: "Slot Planner",
        role: "Planner",
        status: "waiting",
        taskCode: "T-17 · D3",
        taskTitle: "Confirm north dock cold-storage slot swap",
        meta: "Waits on dispatch",
        signOffs: [
          {
            id: "so-t17-dock-swap",
            code: "SO-17",
            title: "Move Berry Crate #4 to North Dock 8:30 AM slot",
            summary:
              "Cold-storage trailer arrived 15 min early. Swapping the 8:30 AM slot keeps berries shaded but shifts Apple Crate #9 back by 20 min.",
            holdingUp: "T-17 morning loading sheet generation",
            waitingSec: 720,
            options: [
              "Approve 8:30 AM swap for Berry Crate #4",
              "Keep original order and stage berries in Bay A",
            ],
            detail:
              "North Dock 8:30 AM slot stays shaded through 9:15 AM; Apple Crate #9 moves to 8:50 AM.",
          },
        ],
      },
      {
        id: "agent-manifest-writer",
        name: "Manifest Writer",
        role: "Drafting",
        status: "idle",
        taskCode: "T-17 · D4",
        taskTitle: "Ready to print final crate manifest once D3 clears",
        meta: "Idle",
      },
    ],
  },
];

export const T14_CLEAR_PROJECTS: readonly AgentBoardProject[] = [
  {
    id: "orchard-map-t14",
    name: "Orchard Map · T-14",
    subtitle: "Lane: orchard-map · Phone & desktop labels",
    agents: [
      {
        id: "agent-map-reviewer-clear",
        name: "Map Reviewer",
        role: "Reviewer",
        status: "done",
        taskCode: "T-14 · V2",
        taskTitle: "V2 phone & desktop labels verified",
        meta: "Cleared 8:14 AM",
      },
      {
        id: "agent-shot-checker-clear",
        name: "Shot Checker",
        role: "Verifier",
        status: "done",
        taskCode: "T-14 · S2",
        taskTitle: "All contrast snapshots passed",
        meta: "4 of 4 passed",
      },
    ],
  },
  {
    id: "shade-charts-t15",
    name: "Shade Charts · T-15",
    subtitle: "Lane: shade-charts · Bay daylight exports",
    agents: [
      {
        id: "agent-bayc-exporter-clear",
        name: "Bay C Exporter",
        role: "Builder",
        status: "running",
        taskCode: "T-15 · S6",
        taskTitle: "Publishing Bays A–B with Bay C gap note",
        meta: "Step 2 of 3",
      },
      {
        id: "agent-test-runner-clear",
        name: "Test Runner",
        role: "Runner",
        status: "done",
        taskCode: "T-15 · S5",
        taskTitle: "Phone chart layout retry passed",
        meta: "Finished 8:10 AM",
      },
    ],
  },
  {
    id: "dock-schedule-t17",
    name: "Dock Schedule · T-17",
    subtitle: "Lane: dock-schedule · Morning crate slots",
    agents: [
      {
        id: "agent-manifest-writer-clear",
        name: "Manifest Writer",
        role: "Drafting",
        status: "working",
        taskCode: "T-17 · D4",
        taskTitle: "Printing final morning crate manifest",
        meta: "Active since 8:16 AM",
      },
    ],
  },
];

export const T14_AGENT_BOARD_SNAPSHOTS: Record<
  T14AgentBoardSnapshotId,
  T14AgentBoardSnapshot
> = {
  morning: {
    id: "morning",
    label: "Morning holds (3 sign-offs)",
    snapshotLine: "Fixed 8:00 AM Orchard snapshot · 3 projects · 3 sign-offs",
    projects: T14_MORNING_PROJECTS,
  },
  clear: {
    id: "clear",
    label: "All clear (0 sign-offs)",
    snapshotLine: "Fixed 8:20 AM Orchard snapshot · 3 projects · 0 sign-offs",
    projects: T14_CLEAR_PROJECTS,
  },
};

export const T14_AGENT_BOARD_SNAPSHOT_LIST: readonly T14AgentBoardSnapshot[] = [
  T14_AGENT_BOARD_SNAPSHOTS.morning,
  T14_AGENT_BOARD_SNAPSHOTS.clear,
];

export function getT14AgentBoardSnapshot(
  id: T14AgentBoardSnapshotId,
): T14AgentBoardSnapshot {
  return T14_AGENT_BOARD_SNAPSHOTS[id];
}
