import {
  buildAgentActivityLogModel,
  type AgentActivityEntry,
  type AgentActivityLane,
  type AgentActivityLogModel,
} from "../../pieces/agent-activity-log/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_ACTIVITY_LOG_TITLE = "Orchard T-14 run activity log";
export const T14_ACTIVITY_LOG_CARD_TITLE = "Agent activity log";
export const T14_ACTIVITY_LOG_RUN_LABEL =
  "Run R-412 · Pre-dawn frost-gate & crate manifest sweep";
export const T14_ACTIVITY_LOG_WINDOW_LABEL = "May 9, 04:10 – 04:42";
export const T14_ACTIVITY_LOG_TIME_BASIS = "UTC fixed snapshot";
export const T14_ACTIVITY_LOG_DESCRIPTION =
  "Read the run as a chronological story, select a sub-agent lane to follow its updates, and answer waiting questions inline.";

export const T14_ACTIVITY_LOG_LANES: readonly AgentActivityLane[] = [
  {
    id: "lead-coordinator",
    label: "Coordinator C1",
    role: "Run lead",
    isPrimary: true,
    status: "working",
    summary:
      "Coordinates pre-dawn orchard readiness checks and holds final dispatch until sub-agent questions are resolved.",
  },
  {
    id: "sub-irrigation",
    label: "Irrigation Probe P1",
    role: "Frost valve check",
    parentLaneId: "lead-coordinator",
    status: "waiting",
    summary:
      "Inspecting North Row 4 frost valves and pump pressure; waiting on backup loop decision.",
  },
  {
    id: "sub-manifest",
    label: "Manifest Auditor M2",
    role: "Crate checksum verify",
    parentLaneId: "lead-coordinator",
    status: "done",
    summary:
      "Resolved a duplicate pallet lot in the dry-run packing manifest and merged verified totals back to Coordinator C1.",
  },
  {
    id: "sub-weather",
    label: "Weather Sampler W3",
    role: "Ridge wind sensor pull",
    parentLaneId: "lead-coordinator",
    status: "waiting",
    summary:
      "Sampled ridge anemometers and paused misting dispatch after gusts exceeded 18 km/h.",
  },
];

export const T14_ACTIVITY_LOG_ENTRIES: readonly AgentActivityEntry[] = [
  {
    id: "evt-run-open",
    laneId: "lead-coordinator",
    kind: "milestone",
    at: "04:10 UTC",
    title: "Started pre-dawn readiness sweep for Orchard T-14",
    summary:
      "Queued frost-valve telemetry, cold-store crate checksums, and ridge wind checks before the 06:00 truck window.",
    status: "working",
    taskId: "task-orchard-t14-sweep",
    eventId: "ev-412-01",
    details: [
      { label: "Run scope", value: "North Row 4, Cold Store B, Ridge Station 2" },
      { label: "Snapshot mode", value: "Fixed practice replay (no live calls)" },
    ],
  },
  {
    id: "evt-branch-irrigation",
    laneId: "sub-irrigation",
    kind: "branch",
    at: "04:12 UTC",
    relatedLaneId: "lead-coordinator",
    title: "Branched off to verify North Row 4 frost valves",
    summary:
      "Polling pressure gauges and auxiliary drip valves along the north fence line.",
    taskId: "task-orchard-valve",
    eventId: "ev-412-02",
  },
  {
    id: "evt-branch-manifest",
    laneId: "sub-manifest",
    kind: "branch",
    at: "04:13 UTC",
    relatedLaneId: "lead-coordinator",
    title: "Branched off to reconcile 48 cold-store crate manifests",
    summary:
      "Comparing dock barcode scans against overnight packing-sheet checksums.",
    taskId: "task-orchard-manifest",
    eventId: "ev-412-03",
  },
  {
    id: "evt-irrigation-reading",
    laneId: "sub-irrigation",
    kind: "update",
    at: "04:16 UTC",
    title: "Measured 2.1 °C at North Row 4; auxiliary valve B3 stuck at 40%",
    summary:
      "Primary drip line holds 3.4 bar, but auxiliary valve B3 failed two open pulses and is limiting flow to rows 4–6.",
    status: "blocked",
    taskId: "task-orchard-valve",
    eventId: "ev-412-04",
    details: [
      { label: "Block temperature", value: "2.1 °C (frost threshold 2.5 °C)" },
      { label: "Valve B3 position", value: "40% open after 2 retries" },
      { label: "Backup loop pressure", value: "3.6 bar (standby ready)" },
    ],
  },
  {
    id: "evt-manifest-mismatch",
    laneId: "sub-manifest",
    kind: "update",
    at: "04:18 UTC",
    title: "Flagged duplicate lot LOT-884 on cold-store pallet 7",
    summary:
      "Paused dry-run export to strip the duplicate scan line and re-hash all 48 pallets.",
    status: "failed",
    taskId: "task-orchard-manifest",
    eventId: "ev-412-05",
    details: [
      { label: "Manifest file", value: "dry-run/cold-store-b-pallets.csv" },
      { label: "Duplicate key", value: "LOT-884 (rows 19 and 20)" },
    ],
  },
  {
    id: "evt-irrigation-question",
    laneId: "sub-irrigation",
    kind: "question",
    at: "04:21 UTC",
    title: "Waiting on frost-loop routing decision for North Row 4",
    summary:
      "Switching to the backup frost loop restores full pressure within 90 seconds but bypasses the north cistern meter.",
    status: "waiting",
    taskId: "task-orchard-valve",
    eventId: "ev-412-06",
    question: {
      prompt: "Switch North Row 4 to the backup frost loop before dawn?",
      context:
        "Valve B3 stayed at 40% after two retries while row temperature dropped to 2.1 °C.",
      options: [
        {
          id: "switch-backup",
          label: "Switch to backup loop",
          tone: "primary",
          resultLabel: "Selected backup frost loop for North Row 4 (practice)",
        },
        {
          id: "hold-primary",
          label: "Hold on primary line",
          tone: "secondary",
          resultLabel: "Kept primary line and scheduled manual valve check (practice)",
        },
        {
          id: "pause-north",
          label: "Pause north-block sweep",
          tone: "destructive",
          resultLabel: "Paused north-block sweep pending field inspection (practice)",
        },
      ],
    },
  },
  {
    id: "evt-manifest-clean",
    laneId: "sub-manifest",
    kind: "update",
    at: "04:24 UTC",
    title: "Re-verified all 48 pallet checksums after deduplicating LOT-884",
    summary:
      "Dry-run manifest matches dock scale weights within 0.2 kg across all six apple varieties.",
    status: "done",
    taskId: "task-orchard-manifest",
    eventId: "ev-412-07",
  },
  {
    id: "evt-manifest-merge",
    laneId: "sub-manifest",
    kind: "merge",
    at: "04:27 UTC",
    relatedLaneId: "lead-coordinator",
    title: "Merged verified crate manifest back into Coordinator C1",
    summary:
      "All 48 pallets passed checksum validation; manifest lane completed with no open questions.",
    status: "done",
    taskId: "task-orchard-manifest",
    eventId: "ev-412-08",
    details: [
      { label: "Verified pallets", value: "48 of 48 matched" },
      { label: "Rework steps", value: "1 duplicate scan removed" },
    ],
  },
  {
    id: "evt-branch-weather",
    laneId: "sub-weather",
    kind: "branch",
    at: "04:30 UTC",
    relatedLaneId: "lead-coordinator",
    title: "Branched off to sample ridge wind gusts for morning misting",
    summary:
      "Reading 10-minute rolling gust averages from Ridge Station 2.",
    taskId: "task-orchard-spray",
    eventId: "ev-412-09",
  },
  {
    id: "evt-weather-question",
    laneId: "sub-weather",
    kind: "question",
    at: "04:38 UTC",
    title: "Ridge gusts hit 19 km/h; misting schedule needs confirmation",
    summary:
      "Sustained gusts above 18 km/h risk drift across the east hedgerow.",
    status: "waiting",
    taskId: "task-orchard-spray",
    eventId: "ev-412-10",
    question: {
      prompt: "Defer the 06:00 orchard misting pass by 2 hours?",
      context:
        "Forecast shows ridge wind dropping below 11 km/h by 07:45 UTC.",
      options: [
        {
          id: "defer-2h",
          label: "Defer misting 2 hours",
          tone: "primary",
          resultLabel: "Deferred orchard misting pass to 08:00 UTC (practice)",
        },
        {
          id: "keep-schedule",
          label: "Keep 06:00 schedule",
          tone: "secondary",
          resultLabel: "Kept 06:00 UTC misting window with drift watch (practice)",
        },
      ],
    },
  },
  {
    id: "evt-lead-hold",
    laneId: "lead-coordinator",
    kind: "update",
    at: "04:42 UTC",
    title: "Holding final dawn dispatch until sub-agent questions are answered",
    summary:
      "Manifest Auditor M2 has merged cleanly; awaiting answers for Irrigation Probe P1 and Weather Sampler W3.",
    status: "waiting",
    taskId: "task-orchard-t14-sweep",
    eventId: "ev-412-11",
  },
];

export const T14_ACTIVITY_LOG_MODEL: AgentActivityLogModel =
  buildAgentActivityLogModel({
    title: T14_ACTIVITY_LOG_CARD_TITLE,
    runLabel: T14_ACTIVITY_LOG_RUN_LABEL,
    windowLabel: T14_ACTIVITY_LOG_WINDOW_LABEL,
    timeBasis: T14_ACTIVITY_LOG_TIME_BASIS,
    description: T14_ACTIVITY_LOG_DESCRIPTION,
    status: "working",
    lanes: T14_ACTIVITY_LOG_LANES,
    entries: T14_ACTIVITY_LOG_ENTRIES,
  });
