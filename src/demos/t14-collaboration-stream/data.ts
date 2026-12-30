import {
  buildCollaborationStreamModel,
  type CollaborationAgent,
  type CollaborationMessage,
  type CollaborationReference,
} from "../../pieces/collaboration-stream/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice only · Invented Orchard T-14 agent conversation — tap any tag to inspect its exact handoff or question inline. No live actions.";

export const T14_STREAM_TITLE = "Orchard T-14 · Agent collaboration stream";
export const T14_STREAM_CARD_TITLE = "Frost-gate conversation";
export const T14_STREAM_SCOPE_LABEL = "Orchard T-14 · Row 6 frost-gate check";
export const T14_STREAM_WINDOW_LABEL = "May 9 · 06:14–06:25 UTC";
export const T14_STREAM_TIME_BASIS = "Fixed practice timestamps (UTC)";
export const T14_STREAM_DESCRIPTION =
  "Follow messages between four agents during a morning frost check, and tap any handoff or question tag to inspect what was carried over or asked.";

export const T14_STREAM_AGENTS: readonly CollaborationAgent[] = [
  {
    id: "orchard-lead",
    label: "Orchard Lead",
    role: "Coordinator",
    monogram: "OL",
    status: "working",
  },
  {
    id: "sensor-scout",
    label: "Sensor Scout",
    role: "Telemetry analyst",
    monogram: "SS",
    status: "done",
  },
  {
    id: "spray-planner",
    label: "Spray Planner",
    role: "Field scheduler",
    monogram: "SP",
    status: "waiting",
  },
  {
    id: "safety-checker",
    label: "Safety Checker",
    role: "Drift verifier",
    monogram: "SC",
    status: "done",
  },
];

export const T14_STREAM_REFERENCES: readonly CollaborationReference[] = [
  {
    id: "handoff-sensor-pack",
    kind: "handoff",
    code: "H-04",
    title: "Row 6 frost-sensor packet",
    fromAgentId: "sensor-scout",
    toAgentId: "spray-planner",
    at: "06:14 UTC",
    status: "done",
    summary:
      "Transferred calibrated 15-minute thermistor readings for Rows 4–7 so scheduling uses the verified Row 6 low.",
    carried: [
      "Calibrated Row 6 low: 1.4 C at 06:05 UTC (probe S6-B)",
      "Rows 4–5 baseline: 2.8 C steady across three intervals",
      "Probe battery and drift checksum for all four sensors",
    ],
    dropped: [
      "Raw uncalibrated 1-second burst log (kept in archive only)",
    ],
    details: [
      { label: "Packet ID", value: "t14-pkt-04" },
      { label: "Probes verified", value: "4 of 4" },
    ],
  },
  {
    id: "question-delay-spray",
    kind: "question",
    code: "Q-11",
    title: "Hold Row 6 spray until 07:00 UTC?",
    askedByAgentId: "spray-planner",
    askedOfAgentId: "orchard-lead",
    at: "06:18 UTC",
    status: "waiting",
    prompt:
      "Row 6 leaf temperature is 1.4 C, which is 0.6 C below our spray floor. Should we hold Row 6 until 07:00 UTC while starting Rows 4–5 on schedule?",
    context:
      "Holding Row 6 avoids frost burn on wet blossoms while keeping the tractor crew inside the 07:30 UTC wind window.",
    options: [
      "Hold Row 6 to 07:00 UTC; start Rows 4–5 at 06:30 UTC",
      "Hold the entire T-14 block until 07:00 UTC",
      "Skip Row 6 spray for today",
    ],
    details: [
      { label: "Spray floor", value: "2.0 C minimum" },
      { label: "Wind window ends", value: "07:30 UTC" },
    ],
  },
  {
    id: "handoff-wind-clearance",
    kind: "handoff",
    code: "H-05",
    title: "Rows 4–5 split-run drift clearance",
    fromAgentId: "safety-checker",
    toAgentId: "orchard-lead",
    at: "06:22 UTC",
    status: "done",
    summary:
      "Cleared Rows 4–5 for an isolated 06:30 UTC start under the 6 km/h drift limit, contingent on Row 6 remaining paused.",
    carried: [
      "North-ditch buffer check passed at 5.2 km/h NW wind",
      "Nozzle pressure cap set to 2.4 bar for split pass",
    ],
    dropped: [],
    details: [
      { label: "Wind reading", value: "5.2 km/h NW" },
      { label: "Scope", value: "Rows 4–5 only" },
    ],
  },
  {
    id: "question-recheck-probe",
    kind: "question",
    code: "Q-12",
    title: "Does east probe S6-E confirm the Row 6 cold pocket?",
    askedByAgentId: "orchard-lead",
    askedOfAgentId: "sensor-scout",
    at: "06:24 UTC",
    status: "done",
    prompt:
      "Did the east-end probe on Row 6 confirm the sub-2.0 C reading, or is the cold pocket limited to the west slope?",
    answer:
      "Confirmed: east probe S6-E read 1.6 C at 06:21 UTC, so the full Row 6 ridge is below the 2.0 C spray floor.",
    answeredAt: "06:25 UTC",
    details: [
      { label: "West probe S6-B", value: "1.4 C" },
      { label: "East probe S6-E", value: "1.6 C" },
    ],
  },
];

export const T14_STREAM_MESSAGES: readonly CollaborationMessage[] = [
  {
    id: "msg-01",
    fromAgentId: "sensor-scout",
    toAgentId: "spray-planner",
    at: "06:14 UTC",
    body: "Finished checking all four frost probes on T-14. Row 6 dipped to 1.4 C, so I handed over the calibrated readings for your schedule pass.",
    refIds: ["handoff-sensor-pack"],
  },
  {
    id: "msg-02",
    fromAgentId: "spray-planner",
    toAgentId: "orchard-lead",
    at: "06:18 UTC",
    replyToMessageId: "msg-01",
    body: "Using Sensor Scout's packet, Rows 4–5 are clear for 06:30 UTC, but Row 6 is below our 2.0 C floor. Raised a question on whether to split the block.",
    refIds: ["handoff-sensor-pack", "question-delay-spray"],
  },
  {
    id: "msg-03",
    fromAgentId: "orchard-lead",
    toAgentId: "safety-checker",
    at: "06:20 UTC",
    replyToMessageId: "msg-02",
    body: "Before I answer the split question, can you confirm Rows 4–5 still pass drift limits if we run them alone at 06:30 UTC?",
    refIds: ["question-delay-spray"],
  },
  {
    id: "msg-04",
    fromAgentId: "safety-checker",
    toAgentId: "orchard-lead",
    at: "06:22 UTC",
    replyToMessageId: "msg-03",
    body: "Checked the north-ditch buffer and current 5.2 km/h wind. Rows 4–5 are cleared to run alone as long as Row 6 stays paused.",
    refIds: ["handoff-wind-clearance"],
  },
  {
    id: "msg-05",
    fromAgentId: "orchard-lead",
    toAgentId: "sensor-scout",
    at: "06:24 UTC",
    body: "One quick check before I lock the split — did the east probe confirm Row 6 is cold all the way across, or only on the west slope?",
    refIds: ["question-recheck-probe"],
  },
  {
    id: "msg-06",
    fromAgentId: "sensor-scout",
    at: "06:25 UTC",
    replyToMessageId: "msg-05",
    body: "East probe S6-E is 1.6 C as well, so the whole Row 6 ridge needs the 07:00 UTC hold. Keeping both probes on five-minute watch.",
    refIds: ["question-recheck-probe"],
  },
];

export const T14_STREAM_MODEL = buildCollaborationStreamModel({
  title: T14_STREAM_CARD_TITLE,
  scopeLabel: T14_STREAM_SCOPE_LABEL,
  windowLabel: T14_STREAM_WINDOW_LABEL,
  timeBasis: T14_STREAM_TIME_BASIS,
  description: T14_STREAM_DESCRIPTION,
  agents: T14_STREAM_AGENTS,
  references: T14_STREAM_REFERENCES,
  messages: T14_STREAM_MESSAGES,
});
