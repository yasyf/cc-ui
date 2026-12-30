import {
  buildAgentRecapModel,
  type AgentRecapBucket,
  type AgentRecapCard,
  type AgentRecapModel,
} from "../../pieces/agent-recap/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_RECAP_TITLE = "Orchard T-14 overnight recap";
export const T14_RECAP_CARD_TITLE = "Agent recap";
export const T14_RECAP_SCOPE_LABEL =
  "Builder B1, Reviewer V1, Sorter S2 & Verifier V2";
export const T14_RECAP_WINDOW_LABEL = "May 8, 22:00 – May 9, 07:00";
export const T14_RECAP_TIME_BASIS = "UTC overnight window · 1-hour buckets";
export const T14_RECAP_DEFAULT_BUCKET = "05:00";
export const T14_RECAP_DESCRIPTION =
  "Inspect overnight activity by hour, then act on each card in place.";

export const T14_RECAP_BUCKETS: readonly AgentRecapBucket[] = [
  {
    id: "22:00",
    label: "22:00",
    rangeLabel: "22:00–23:00 UTC",
    completedCount: 5,
    attentionCount: 0,
    failedCount: 0,
  },
  {
    id: "23:00",
    label: "23:00",
    rangeLabel: "23:00–00:00 UTC",
    completedCount: 7,
    attentionCount: 1,
    failedCount: 0,
  },
  {
    id: "00:00",
    label: "00:00",
    rangeLabel: "00:00–01:00 UTC",
    completedCount: 4,
    attentionCount: 0,
    failedCount: 1,
  },
  {
    id: "01:00",
    label: "01:00",
    rangeLabel: "01:00–02:00 UTC",
    completedCount: 3,
    attentionCount: 1,
    failedCount: 0,
  },
  // 02:00–03:00 UTC is an honest quiet hour (0 events).
  {
    id: "02:00",
    label: "02:00",
    rangeLabel: "02:00–03:00 UTC",
    completedCount: 0,
    attentionCount: 0,
    failedCount: 0,
  },
  {
    id: "03:00",
    label: "03:00",
    rangeLabel: "03:00–04:00 UTC",
    completedCount: 2,
    attentionCount: 0,
    failedCount: 1,
  },
  {
    id: "04:00",
    label: "04:00",
    rangeLabel: "04:00–05:00 UTC",
    completedCount: 6,
    attentionCount: 0,
    failedCount: 0,
  },
  {
    id: "05:00",
    label: "05:00",
    rangeLabel: "05:00–06:00 UTC",
    completedCount: 9,
    attentionCount: 0,
    failedCount: 0,
  },
  {
    id: "06:00",
    label: "06:00",
    rangeLabel: "06:00–07:00 UTC",
    completedCount: 3,
    attentionCount: 0,
    failedCount: 0,
  },
];

export const T14_RECAP_CARDS: readonly AgentRecapCard[] = [
  {
    id: "attn-frost-gate",
    kind: "needs-attention",
    title: "Approve frost-gate irrigation cutover",
    agentLabel: "Builder B1",
    occurredAt: "01:42 UTC",
    bucketId: "01:00",
    durationLabel: "4m 18s",
    meta: "PR #18",
    summary:
      "Dry-run passed on Block C valves; waiting for sign-off before switching the morning schedule.",
    details: [
      { label: "Affected scope", value: "Block C north & east lines" },
      { label: "Checks", value: "14/14 valve pressure checks green" },
      {
        label: "Wait reason",
        value: "Schedule cutover requires human approval",
      },
    ],
    actions: [
      {
        id: "approve",
        label: "Approve cutover",
        tone: "primary",
        resultLabel: "Approved in recap",
      },
      {
        id: "hold",
        label: "Hold until morning check",
        tone: "secondary",
        resultLabel: "Held in recap",
      },
    ],
  },
  {
    id: "attn-crate-schema",
    kind: "needs-attention",
    title: "Confirm crate-tag key rename",
    agentLabel: "Reviewer V1",
    occurredAt: "23:19 UTC",
    bucketId: "23:00",
    durationLabel: "2m 05s",
    meta: "Schema v4",
    summary:
      "Two packing manifests still read lot_id; confirm whether to keep a compatibility alias.",
    details: [
      {
        label: "Affected files",
        value: "packing/manifests/west.json, east.json",
      },
      {
        label: "Proposed change",
        value: "Rename lot_id to crate_lot_id with read alias",
      },
    ],
    actions: [
      {
        id: "keep-alias",
        label: "Keep alias",
        tone: "primary",
        resultLabel: "Compatibility alias selected",
      },
      {
        id: "drop-old-key",
        label: "Drop old key",
        tone: "destructive",
        resultLabel: "Strict rename selected",
      },
    ],
  },
  {
    id: "fail-manifest-checksum",
    kind: "failed",
    title: "Cold-storage manifest sync failed",
    agentLabel: "Sorter S2",
    occurredAt: "00:34 UTC",
    bucketId: "00:00",
    durationLabel: "1m 12s",
    meta: "Exit 2",
    summary:
      "Checksum mismatch on cold-bin-07.csv after retry; previous manifest was kept intact.",
    details: [
      {
        label: "Error",
        value: "sha256 mismatch on row 418 (expected e4a9..., got 71c2...)",
      },
      {
        label: "Fallback",
        value: "Previous evening manifest left untouched",
      },
    ],
    actions: [
      {
        id: "retry",
        label: "Queue retry",
        tone: "primary",
        resultLabel: "Retry queued in recap",
      },
      {
        id: "dismiss",
        label: "Dismiss",
        tone: "secondary",
        resultLabel: "Dismissed in recap",
      },
    ],
  },
  {
    id: "fail-relay-timeout",
    kind: "failed",
    title: "North shed relay upload timed out",
    agentLabel: "Builder B1",
    occurredAt: "03:51 UTC",
    bucketId: "03:00",
    durationLabel: "30s timeout",
    meta: "2/2 attempts",
    summary:
      "Relay endpoint did not answer within 30 s; local report snapshot saved for retry.",
    details: [
      { label: "Endpoint", value: "north-shed-relay.example.invalid" },
      {
        label: "Artifact",
        value: "reports/overnight-0351.json (local copy kept)",
      },
    ],
    actions: [
      {
        id: "retry",
        label: "Retry upload",
        tone: "primary",
        resultLabel: "Upload retry queued in recap",
      },
      {
        id: "skip",
        label: "Skip upload",
        tone: "secondary",
        resultLabel: "Upload skipped in recap",
      },
    ],
  },
  {
    id: "done-packing-ledger",
    kind: "done",
    title: "Reconciled overnight packing ledger",
    agentLabel: "Verifier V2",
    occurredAt: "04:46 UTC",
    bucketId: "04:00",
    durationLabel: "6m 40s",
    meta: "312 crates",
    summary:
      "All 312 crate weigh-ins matched cold-storage intake counts with zero drift.",
    details: [
      { label: "Checked batches", value: "B-204 through B-219" },
      { label: "Drift", value: "0 kg across 312 crates" },
    ],
    actions: [
      {
        id: "ack",
        label: "Mark reviewed",
        tone: "secondary",
        resultLabel: "Marked reviewed",
      },
    ],
  },
  {
    id: "done-sensor-calibration",
    kind: "done",
    title: "Calibrated orchard soil moisture probes",
    agentLabel: "Builder B1",
    occurredAt: "05:28 UTC",
    bucketId: "05:00",
    durationLabel: "8m 15s",
    meta: "18 probes",
    summary:
      "Updated baseline offsets for all 18 probes and archived the pre-shift calibration log.",
    details: [
      { label: "Max offset", value: "+0.4% on probe S-11" },
      { label: "Log", value: "calibration/2026-05-09.log" },
    ],
    actions: [
      {
        id: "ack",
        label: "Mark reviewed",
        tone: "secondary",
        resultLabel: "Marked reviewed",
      },
    ],
  },
  {
    id: "done-morning-digest",
    kind: "done",
    title: "Prepared morning orchard dispatch draft",
    agentLabel: "Reviewer V1",
    occurredAt: null,
    bucketId: "06:00",
    durationLabel: null,
    meta: "Draft only",
    summary:
      "Drafted 07:00 crew handoff notes from overnight logs; kept local with no messages sent.",
    actions: [
      {
        id: "ack",
        label: "Mark reviewed",
        tone: "secondary",
        resultLabel: "Marked reviewed",
      },
    ],
  },
];

export const T14_RECAP_MODEL: AgentRecapModel = buildAgentRecapModel({
  title: T14_RECAP_CARD_TITLE,
  scopeLabel: T14_RECAP_SCOPE_LABEL,
  windowLabel: T14_RECAP_WINDOW_LABEL,
  timeBasis: T14_RECAP_TIME_BASIS,
  description: T14_RECAP_DESCRIPTION,
  defaultSelectedBucketId: T14_RECAP_DEFAULT_BUCKET,
  buckets: T14_RECAP_BUCKETS,
  cards: T14_RECAP_CARDS,
});
