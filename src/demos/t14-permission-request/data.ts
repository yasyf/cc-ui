import {
  buildPermissionRequestModel,
  type PermissionRequestDetail,
  type PermissionRequestModel,
} from "../../pieces/permission-request/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice · invented Orchard T-14 data · no real permissions granted";
export const T14_PERMISSION_TITLE = "Orchard T-14 permission request";
export const T14_PERMISSION_CARD_TITLE = "Permission request";
export const T14_PERMISSION_DESCRIPTION =
  "Review the exact right requested, grant once, for an hour, or always, then revoke in local practice only.";
export const T14_PERMISSION_AGENT_LABEL = "Field Coordinator B2";
export const T14_PERMISSION_RIGHT_LABEL = "Write irrigation valve schedule";
export const T14_PERMISSION_RIGHT_CODE = "orchard.valves.schedule:write";
export const T14_PERMISSION_SCOPE =
  "Block C · Valve C-3 (north drip row 4)";
export const T14_PERMISSION_TASK_LABEL =
  "T-14 frost-advisory flush · Run B2";
export const T14_PERMISSION_IMPACT_LABEL = "Field hardware write";
export const T14_PERMISSION_REQUESTED_AT = "06:18 UTC";
export const T14_PERMISSION_REASON =
  "North drip row 4 dropped to 18 PSI during the 1.4 °C frost advisory. Field Coordinator B2 asks to write one 15-minute heated flush window on Valve C-3 so emitters do not silt up.";

export const T14_PERMISSION_DETAILS: readonly PermissionRequestDetail[] = [
  {
    label: "Target resource",
    value: "orchard://block-c/valves/c-3/schedule",
  },
  {
    label: "Requested operation",
    value: "PUT 15-minute flush window (06:20–06:35 UTC)",
  },
  {
    label: "Safety boundary",
    value: "Locked to Valve C-3 only; manifold main and other blocks excluded",
  },
  {
    label: "Practice scope",
    value:
      "Invented Orchard T-14 fixture — granting or revoking changes local state only",
  },
];

export const T14_PERMISSION_MODEL: PermissionRequestModel =
  buildPermissionRequestModel({
    title: T14_PERMISSION_CARD_TITLE,
    description: T14_PERMISSION_DESCRIPTION,
    agentLabel: T14_PERMISSION_AGENT_LABEL,
    rightLabel: T14_PERMISSION_RIGHT_LABEL,
    rightCode: T14_PERMISSION_RIGHT_CODE,
    scope: T14_PERMISSION_SCOPE,
    taskLabel: T14_PERMISSION_TASK_LABEL,
    impactLabel: T14_PERMISSION_IMPACT_LABEL,
    requestedAt: T14_PERMISSION_REQUESTED_AT,
    reason: T14_PERMISSION_REASON,
    details: T14_PERMISSION_DETAILS,
  });

/**
 * Documented missing permission model for later new-daemon-only integration
 * (per ruling-675315). This practice demo grants no real permissions, starts
 * no expiry timers, and sends no live mutations.
 */
export const T14_PERMISSION_NEW_DAEMON_BINDING_GAPS: readonly string[] = [
  "Authoritative permission grant and lease store on the new daemon: typed capability descriptors (rightCode, scope, agentId, runId) with server-enforced grant leases — 'once' consumed atomically on one authorized action, 'hour' expiring via daemon clock/timestamp, and 'always' persisted as a revocable policy rule.",
  "Idempotent grantPermission(requestId, duration) and revokePermission(grantId) RPCs returning authoritative lease metadata (grantId, expiresAt, consumed, revokedAt) with conflict detection if the paused run cancelled, timed out, or already consumed a one-time grant.",
  "Structured permission-request event stream from paused runs: emit pending right requests when a tool call blocks on policy, push consumption/expiry/revocation transitions to UI subscribers, and resume or abort the waiting agent step accordingly.",
];
