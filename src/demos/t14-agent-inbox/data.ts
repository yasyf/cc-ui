import type { AgentInboxItem } from "../../pieces/agent-inbox/index.tsx";

function secAt(hours: number, minutes: number, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

export interface T14InboxRecordDetail {
  id: string;
  taskId: string;
  lane: string;
  actor: string;
  windowText: string;
  summary: string;
  recordedCost: string;
  nextStep: string;
}

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_INBOX_TITLE = "Orchard background task inbox";
export const T14_INBOX_CARD_TITLE = "Background task inbox";
export const T14_INBOX_DESCRIPTION =
  "Filter by status or search, then unfold a row to test applicable Approve, Reject, Retry, or Open callbacks in local practice state.";
export const T14_INBOX_SNAPSHOT_AT_SEC = secAt(8, 0);
export const T14_INBOX_SNAPSHOT_LINE =
  "Fixed 8:00 AM Orchard snapshot · local practice state only — no daemon writes and no live retry support.";

export const INITIAL_T14_INBOX_ITEMS: readonly AgentInboxItem[] = [
  {
    id: "orch-t14-merge",
    title: "Approve T-14 map label merge",
    summary:
      "V2 verified 390 px and 1280 px label clearance on map.js; waiting for merge sign-off.",
    status: "waiting",
    statusLabel: "Needs approval",
    taskId: "T-14",
    actor: "Reviewer V2",
    scope: "Orchard map",
    updatedAtSec: secAt(6, 58),
    detail:
      "Builder B2 resolved the 390 px label overlap caught in V1. Reviewer V2 passed all layout checks and paused before merging map.js into the Orchard branch.",
    facts: [
      { label: "Action", value: "Merge T-14 · map.js" },
      { label: "Checks", value: "390 px and 1280 px passed" },
      { label: "Recorded cost", value: "$0.42" },
    ],
    actions: ["approve", "reject", "open"],
  },
  {
    id: "orch-t17-dock",
    title: "Hold Bay 2 for Honeycrisp morning van",
    summary:
      "Two loading bay slots overlap at 7:15 AM; waiting to confirm Bay 2 hold before locking manifest.",
    status: "waiting",
    statusLabel: "Needs approval",
    taskId: "T-17",
    actor: "Planner P1",
    scope: "West dock",
    updatedAtSec: secAt(7, 5),
    detail:
      "Planner P1 verified both morning manifests and proposes holding Bay 2 for the 7:15 AM Honeycrisp crate van while shifting overflow totes to Bay 4.",
    facts: [
      { label: "Window", value: "7:15 AM – 7:45 AM" },
      { label: "Proposal", value: "Hold Bay 2" },
      { label: "Fallback", value: "Shift overflow to Bay 4" },
    ],
    actions: ["approve", "reject", "open"],
  },
  {
    id: "orch-t15-export",
    title: "Bay C chart bundle export exited 1",
    summary:
      "Export worker hit a missing shade-series column on Bay C; separate from T-14 map labels.",
    status: "failed",
    statusLabel: "Failed",
    taskId: "T-15 · S6",
    actor: "Bay C export",
    scope: "Chart compare",
    updatedAtSec: secAt(6, 40),
    detail:
      "Initial export attempt exited 1 while serializing Bay C daylight readings. Retry here updates local practice state only and does not queue a real daemon retry.",
    facts: [
      { label: "Exit status", value: "1 (missing column)" },
      { label: "Initial cost", value: "$0.60" },
      { label: "Retry cost", value: "Unknown" },
    ],
    retryNote:
      "Practice retry only — live background retry is not supported or sent.",
    actions: ["retry", "open"],
  },
  {
    id: "orch-t15-tests",
    title: "Phone chart layout verification",
    summary:
      "Running narrow-viewport checks on S5 attempt 2; T-15 join waits on this check.",
    status: "running",
    statusLabel: "Running",
    taskId: "T-15 · S5",
    actor: "Test runner",
    scope: "Chart compare",
    updatedAtSec: secAt(7, 12),
    detail:
      "Test runner started attempt 2 at 6:30 AM against the 390 px chart fixture. Live output is not streamed in this fixed snapshot.",
    facts: [
      { label: "Current step", value: "run_tests" },
      { label: "Started", value: "6:30 AM" },
      { label: "Attempt 2 cost", value: "Not reported yet" },
    ],
    actions: ["open"],
  },
  {
    id: "orch-t16-crates",
    title: "Overnight Gala crate tally verified",
    summary:
      "Counted 148 packed crates across North and East lanes with zero discrepancies.",
    status: "done",
    statusLabel: "Done",
    taskId: "T-16",
    actor: "Crate counter",
    scope: "Packing shed",
    updatedAtSec: secAt(6, 50),
    detail:
      "Packing shed tally matched cold-room intake totals across all four pallets. No approval or follow-up action is needed.",
    facts: [
      { label: "Pallets", value: "4 verified" },
      { label: "Crates", value: "148 total" },
      { label: "Recorded cost", value: "$0.18" },
    ],
    actions: ["open"],
  },
  {
    id: "orch-t18-sensors",
    title: "Cold room B drift check passed",
    summary:
      "Overnight temperature logs stayed within the 4 C ceiling after door seal check.",
    status: "done",
    statusLabel: "Done",
    taskId: "T-18",
    actor: "Sensor audit",
    scope: "Cold storage",
    updatedAtSec: secAt(6, 22),
    detail:
      "Audit checked 96 fifteen-minute sensor readings from Cold room B. Peak reading stayed at 3.8 C with zero alerts.",
    facts: [
      { label: "Peak reading", value: "3.8 C" },
      { label: "Readings", value: "96 checked" },
      { label: "Recorded cost", value: "$0.14" },
    ],
    actions: ["open"],
  },
];

export const T14_INBOX_RECORD_DETAILS: Record<string, T14InboxRecordDetail> = {
  "orch-t14-merge": {
    id: "orch-t14-merge",
    taskId: "T-14",
    lane: "Orchard map",
    actor: "Reviewer V2",
    windowText: "6:41 AM – 6:58 AM",
    summary:
      "Invented Orchard record for map.js label spacing after B2 rework. Practice approval updates only this page.",
    recordedCost: "$0.42",
    nextStep: "Approve or reject locally in practice, or reset to restore.",
  },
  "orch-t17-dock": {
    id: "orch-t17-dock",
    taskId: "T-17",
    lane: "West dock",
    actor: "Planner P1",
    windowText: "6:52 AM – 7:05 AM",
    summary:
      "Invented Orchard dispatch record comparing Bay 2 hold vs. Bay 4 overflow for the 7:15 AM Honeycrisp crate van.",
    recordedCost: "$0.21",
    nextStep: "Approve or reject locally in practice, or reset to restore.",
  },
  "orch-t15-export": {
    id: "orch-t15-export",
    taskId: "T-15 · S6",
    lane: "Chart compare",
    actor: "Bay C export",
    windowText: "6:34 AM – 6:40 AM",
    summary:
      "Invented Orchard export failure record. No live retry endpoint exists; Retry simulates local practice state only.",
    recordedCost: "$0.60 initial · retry cost unknown",
    nextStep: "Inspect Bay C export inputs before any future real retry.",
  },
  "orch-t15-tests": {
    id: "orch-t15-tests",
    taskId: "T-15 · S5",
    lane: "Chart compare",
    actor: "Test runner",
    windowText: "6:30 AM – running at 8:00 AM snapshot",
    summary:
      "Invented Orchard background test run still in progress at the 8:00 AM fixed snapshot.",
    recordedCost: "$0.60 initial · attempt 2 not reported yet",
    nextStep: "Read-only in this snapshot until S5 finishes.",
  },
  "orch-t16-crates": {
    id: "orch-t16-crates",
    taskId: "T-16",
    lane: "Packing shed",
    actor: "Crate counter",
    windowText: "6:38 AM – 6:50 AM",
    summary:
      "Invented Orchard completed crate tally across North and East lanes.",
    recordedCost: "$0.18",
    nextStep: "Complete; no further action needed.",
  },
  "orch-t18-sensors": {
    id: "orch-t18-sensors",
    taskId: "T-18",
    lane: "Cold storage",
    actor: "Sensor audit",
    windowText: "6:10 AM – 6:22 AM",
    summary:
      "Invented Orchard overnight cold-room temperature verification log.",
    recordedCost: "$0.14",
    nextStep: "Complete; no further action needed.",
  },
};
