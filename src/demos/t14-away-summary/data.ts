import {
  buildAwaySummaryModel,
  type AwaySummaryItem,
  type AwaySummaryModel,
} from "../../pieces/away-summary/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export type T14AwayCheckpointId = "300" | "600" | "645" | "730";

export interface T14AwayCheckpoint {
  id: T14AwayCheckpointId;
  label: string;
  lastLookAtSec: number;
  note: string;
}

export interface T14AwayInventedDetail {
  id: string;
  taskId: string;
  runId: string;
  windowText: string;
  outcomeText: string;
  costText: string;
  notes: string;
  nextStep: string;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_AWAY_TITLE = "Orchard overnight away summary";
export const T14_AWAY_CARD_TITLE = "Changes since your last look";
export const T14_AWAY_DESCRIPTION =
  "Switch the supplied last-look time above or open any changed item below to inspect its invented Orchard record.";
export const T14_AWAY_SNAPSHOT_AT_SEC = secAt(8, 0);
export const T14_AWAY_SNAPSHOT_LINE =
  "Fixed 8:00 AM Orchard snapshot · supplied last-look checkpoints only, with no tracking or storage.";
export const DEFAULT_T14_AWAY_CHECKPOINT_ID: T14AwayCheckpointId = "600";

export const T14_AWAY_CHECKPOINTS: readonly T14AwayCheckpoint[] = [
  {
    id: "300",
    label: "3:00 AM",
    lastLookAtSec: secAt(3, 0),
    note: "Full overnight window (7 changes)",
  },
  {
    id: "600",
    label: "6:00 AM",
    lastLookAtSec: secAt(6, 0),
    note: "Morning check-in (5 changes)",
  },
  {
    id: "645",
    label: "6:45 AM",
    lastLookAtSec: secAt(6, 45),
    note: "After rework started (2 changes)",
  },
  {
    id: "730",
    label: "7:30 AM",
    lastLookAtSec: secAt(7, 30),
    note: "Already caught up (empty state)",
  },
];

export const T14_AWAY_ITEMS: readonly AwaySummaryItem[] = [
  {
    id: "t15-s4",
    title: "Shade daylight chart passed",
    summary:
      "S1–S4 initial bay charts completed cleanly before Bay C export ran.",
    changedAtSec: secAt(3, 22),
    status: "done",
    statusLabel: "Passed",
    scope: "T-15 · S4",
    actor: "Shade chart",
    actionLabel: "Open S4",
  },
  {
    id: "t15-s6",
    title: "Bay C export failed",
    summary:
      "Exited 1 during T-15 chart comparison; separate from T-14 map labels.",
    changedAtSec: secAt(3, 40),
    status: "failed",
    scope: "T-15 · S6",
    actor: "Bay C export",
    actionLabel: "Open S6",
  },
  {
    id: "t15-s5",
    title: "S5 attempt 2 started run_tests",
    summary:
      "Phone chart layout retry is still running; T-15 join waits on S5.",
    changedAtSec: secAt(6, 30),
    status: "running",
    scope: "T-15 · S5",
    actor: "Test runner",
    actionLabel: "Open S5",
  },
  {
    id: "t14-b1",
    title: "B1 initial map label pass finished",
    summary:
      "Updated Orchard map label wrapping and offsets across phone and desktop.",
    changedAtSec: secAt(6, 31),
    status: "done",
    scope: "T-14 · B1",
    actor: "Builder",
    actionLabel: "Open B1",
  },
  {
    id: "t14-v1",
    title: "V1 review sent T-14 back for rework",
    summary:
      "Map label still overlapped at 390 px; returned to Builder for B2.",
    changedAtSec: secAt(6, 40),
    status: "blocked",
    statusLabel: "Sent back",
    scope: "T-14 · V1",
    actor: "Reviewer",
    actionLabel: "Open V1",
  },
  {
    id: "t14-b2",
    title: "B2 390 px label rework completed",
    summary:
      "Adjusted narrow-screen label clearance and passed run_tests (3m 10s).",
    changedAtSec: secAt(6, 52),
    status: "done",
    scope: "T-14 · B2",
    actor: "Builder",
    actionLabel: "Open B2",
  },
  {
    id: "t14-v2",
    title: "V2 review passed T-14 map labels",
    summary: "Verified map label clearance at 390 px and 1280 px.",
    changedAtSec: secAt(6, 58),
    status: "done",
    statusLabel: "Passed",
    scope: "T-14 · V2",
    actor: "Reviewer",
    actionLabel: "Open V2",
  },
];

export const T14_AWAY_ITEM_DETAILS: Readonly<
  Record<string, T14AwayInventedDetail>
> = {
  "t15-s4": {
    id: "t15-s4",
    taskId: "T-15",
    runId: "S4",
    windowText: "3:11 AM – 3:22 AM",
    outcomeText: "Passed (attempt 1)",
    costText: "$0.60 recorded",
    notes:
      "Completed initial comparison for the shade-cloth daylight series alongside S1, S2, and S3.",
    nextStep: "No follow-up needed; waiting on S5 and S6 for T-15 join.",
  },
  "t15-s6": {
    id: "t15-s6",
    taskId: "T-15",
    runId: "S6",
    windowText: "Failed at 3:40 AM",
    outcomeText: "Failed (attempt 1, exit 1)",
    costText: "$0.60 recorded",
    notes:
      "Bay C export exited 1 during T-15 chart comparison. Unrelated to T-14 map label rework.",
    nextStep: "Inspect Bay C export inputs before scheduling a retry.",
  },
  "t15-s5": {
    id: "t15-s5",
    taskId: "T-15",
    runId: "S5",
    windowText: "Running since 6:30 AM",
    outcomeText: "Running (attempt 2 · run_tests)",
    costText: "$0.60 initial · retry cost unknown",
    notes:
      "Attempt 2 output is not kept while run_tests is active. T-15 join remains blocked on S5.",
    nextStep: "Watch for test completion or stop attempt 2 if it stalls.",
  },
  "t14-b1": {
    id: "t14-b1",
    taskId: "T-14",
    runId: "B1",
    windowText: "6:12 AM – 6:31 AM",
    outcomeText: "Completed",
    costText: "$2.10 recorded",
    notes:
      "First build pass after R1 map label audit. Handed off to Reviewer V1 for layout check.",
    nextStep: "Superseded by B2 rework after V1 caught a 390 px overlap.",
  },
  "t14-v1": {
    id: "t14-v1",
    taskId: "T-14",
    runId: "V1",
    windowText: "6:32 AM – 6:40 AM",
    outcomeText: "Sent back for rework",
    costText: "$0.66 recorded",
    notes:
      "Flagged an orchard bay label overlapping at 390 px phone width and routed T-14 back to Builder.",
    nextStep: "Resolved by B2 rework and confirmed in V2.",
  },
  "t14-b2": {
    id: "t14-b2",
    taskId: "T-14",
    runId: "B2",
    windowText: "6:41 AM – 6:52 AM",
    outcomeText: "Completed",
    costText: "$1.20 recorded",
    notes:
      "Adjusted narrow-screen label clearance and ran read_file, grep, edit_file, and run_tests (3m 10s).",
    nextStep: "Handed off to Reviewer V2 for verification.",
  },
  "t14-v2": {
    id: "t14-v2",
    taskId: "T-14",
    runId: "V2",
    windowText: "6:53 AM – 6:58 AM",
    outcomeText: "Passed",
    costText: "$0.48 recorded",
    notes:
      "Confirmed zero map label overlap on 390 px phone and 1280 px desktop snapshots after B2 rework.",
    nextStep: "Ready for final sign-off.",
  },
};

export function getT14AwayCheckpoint(
  id: T14AwayCheckpointId,
): T14AwayCheckpoint {
  return (
    T14_AWAY_CHECKPOINTS.find((cp) => cp.id === id) ?? T14_AWAY_CHECKPOINTS[1]!
  );
}

export const T14_AWAY_DEFAULT_MODEL: AwaySummaryModel = buildAwaySummaryModel({
  title: T14_AWAY_CARD_TITLE,
  description: T14_AWAY_DESCRIPTION,
  lastLookAtSec: getT14AwayCheckpoint(DEFAULT_T14_AWAY_CHECKPOINT_ID)
    .lastLookAtSec,
  snapshotAtSec: T14_AWAY_SNAPSHOT_AT_SEC,
  items: T14_AWAY_ITEMS,
});
