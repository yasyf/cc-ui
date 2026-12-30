import {
  buildHandoffRequestModel,
  type HandoffRequestDetail,
  type HandoffRequestMessage,
  type HandoffRequestModel,
} from "../../pieces/handoff-request/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_HANDOFF_TITLE = "Orchard T-14 handoff request";
export const T14_HANDOFF_CARD_TITLE = "Handoff request";
export const T14_HANDOFF_DESCRIPTION =
  "Review why the agent paused, inspect conversation context, take over locally, and hand control back.";
export const T14_HANDOFF_AGENT_LABEL = "Field Coordinator B2";
export const T14_HANDOFF_HUMAN_LABEL = "You (Orchard Lead)";
export const T14_HANDOFF_REQUESTER_LABEL = "Mina Sato · Block C Crew";
export const T14_HANDOFF_THREAD_LABEL = "Block C frost-gate exception · #T14-084";
export const T14_HANDOFF_REQUESTED_AT = "06:14 UTC";
export const T14_HANDOFF_TRIGGER_LABEL = "Policy exception";
export const T14_HANDOFF_REASON =
  "Block C crew asked to open Valve C-3 two hours early during an active frost advisory. Automated rules lock valve overrides below 2.0 °C, so a person must decide whether to permit a 15-minute supervised flush.";

export const T14_HANDOFF_DETAILS: readonly HandoffRequestDetail[] = [
  {
    label: "Affected scope",
    value: "Block C · Valve C-3 (north drip row 4)",
  },
  {
    label: "Sensor reading",
    value: "1.4 °C at 06:12 UTC (auto-lock below 2.0 °C)",
  },
  {
    label: "Line pressure",
    value: "18 PSI measured vs. 32 PSI nominal",
  },
  {
    label: "Blocked policy",
    value: "Frost-advisory valve override requires human sign-off",
  },
];

export const T14_HANDOFF_MESSAGES: readonly HandoffRequestMessage[] = [
  {
    id: "msg-1",
    role: "requester",
    sender: "Mina Sato · Block C Crew",
    timestamp: "06:09 UTC",
    text: "Line pressure dropped on north drip row 4 after last night's cycle. Can we crack Valve C-3 for 15 minutes now instead of waiting for 08:00?",
  },
  {
    id: "msg-2",
    role: "agent",
    sender: "Field Coordinator B2",
    timestamp: "06:10 UTC",
    text: "Checked Block C telemetry: north row 4 reads 18 PSI (normal 32 PSI). Ambient sensor C-North is at 1.4 °C under an active frost advisory.",
  },
  {
    id: "msg-3",
    role: "requester",
    sender: "Mina Sato · Block C Crew",
    timestamp: "06:12 UTC",
    text: "Crew is already at the manifold with portable heaters on the riser. We only need a 15-minute supervised flush so the emitters do not silt up.",
  },
  {
    id: "msg-4",
    role: "agent",
    sender: "Field Coordinator B2",
    timestamp: "06:14 UTC",
    text: "I cannot override the frost-advisory valve lock automatically. Pausing here and requesting Orchard Lead takeover to decide on the supervised flush.",
  },
];

export const T14_HANDOFF_MODEL: HandoffRequestModel = buildHandoffRequestModel({
  title: T14_HANDOFF_CARD_TITLE,
  description: T14_HANDOFF_DESCRIPTION,
  agentLabel: T14_HANDOFF_AGENT_LABEL,
  humanLabel: T14_HANDOFF_HUMAN_LABEL,
  requesterLabel: T14_HANDOFF_REQUESTER_LABEL,
  threadLabel: T14_HANDOFF_THREAD_LABEL,
  requestedAt: T14_HANDOFF_REQUESTED_AT,
  triggerLabel: T14_HANDOFF_TRIGGER_LABEL,
  reason: T14_HANDOFF_REASON,
  details: T14_HANDOFF_DETAILS,
  messages: T14_HANDOFF_MESSAGES,
});

/**
 * Documented new-daemon integration binding gaps (per ruling-675315).
 * This practice demo assumes no live takeover API and keeps all state local.
 * Track actual wiring separately on the new daemon after demo verification.
 */
export const T14_HANDOFF_NEW_DAEMON_BINDING_GAPS: readonly string[] = [
  "Authoritative takeover/hand-back control lease RPC: acquire exclusive human control (pausing the agent loop) and release control back to the agent with optional guidance, including conflict handling if another operator already took over or the run ended.",
  "Live conversation thread stream and reply delivery API: subscribe to requester/agent/human/control messages with server-assigned IDs, timestamps, and delivery receipts.",
  "Structured escalation payload from paused runs: emit handoff reason, trigger category, request timestamp, thread identifier, and key-value context details from the daemon run state.",
];
