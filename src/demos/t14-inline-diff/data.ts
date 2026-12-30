import {
  buildInlineDiffModel,
  buildResultingText,
  type InlineDiffModel,
  type InlineDiffSegment,
} from "../../pieces/inline-diff/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice · invented data · nothing is written";
export const T14_INLINE_DIFF_TITLE = "Orchard T-14 inline diff";
export const T14_INLINE_DIFF_CARD_TITLE = "Inline diff";
export const T14_INLINE_DIFF_DESCRIPTION =
  "Accept or reject each proposed edit word by word using tap or scoped shortcuts, inspect the resulting text without color alone, and undo any choice locally.";
export const T14_INLINE_DIFF_DOCUMENT_LABEL =
  "Block C frost-gate crew brief · #T14-091";
export const T14_INLINE_DIFF_AUTHOR_LABEL = "Field Editor B4";
export const T14_INLINE_DIFF_SNAPSHOT_AT = "06:18 UTC";

export const T14_INLINE_DIFF_SEGMENTS: readonly InlineDiffSegment[] = [
  { kind: "text", text: "Open Valve C-3 at " },
  {
    kind: "edit",
    id: "edit-1",
    original: "08:00",
    proposed: "06:15",
    reason: "Matches the early frost-flush window requested by Block C crew.",
  },
  { kind: "text", text: " UTC for a " },
  {
    kind: "edit",
    id: "edit-2",
    proposed: "supervised",
    reason: "Policy requires an on-site crew lead below 2.0 °C.",
  },
  { kind: "text", text: " " },
  {
    kind: "edit",
    id: "edit-3",
    original: "45-minute",
    proposed: "15-minute",
    reason: "Limits cold-line exposure while clearing north row 4 silt.",
  },
  {
    kind: "text",
    text: " flush along north drip row 4. Keep portable heaters on the riser and hold line pressure at ",
  },
  {
    kind: "edit",
    id: "edit-4",
    original: "24 PSI",
    proposed: "32 PSI",
    reason: "Restores nominal manifold pressure after clearing the drop.",
  },
  { kind: "text", text: " before " },
  {
    kind: "edit",
    id: "edit-5",
    original: "unattended",
    reason:
      "Remove unattended wording while the frost advisory remains active.",
  },
  { kind: "text", text: " hand-back to the morning shift." },
];

export const T14_INLINE_DIFF_MODEL: InlineDiffModel = buildInlineDiffModel({
  title: T14_INLINE_DIFF_CARD_TITLE,
  description: T14_INLINE_DIFF_DESCRIPTION,
  documentLabel: T14_INLINE_DIFF_DOCUMENT_LABEL,
  authorLabel: T14_INLINE_DIFF_AUTHOR_LABEL,
  snapshotAt: T14_INLINE_DIFF_SNAPSHOT_AT,
  segments: T14_INLINE_DIFF_SEGMENTS,
});

export const T14_INLINE_DIFF_INITIAL_TEXT: string = buildResultingText(
  T14_INLINE_DIFF_MODEL.segments,
  T14_INLINE_DIFF_MODEL.defaultDecisions,
);

export const T14_INLINE_DIFF_ALL_ACCEPTED_TEXT: string = buildResultingText(
  T14_INLINE_DIFF_MODEL.segments,
  Object.fromEntries(
    T14_INLINE_DIFF_MODEL.edits.map((edit) => [edit.id, "accepted"]),
  ),
);

/**
 * Documented new-daemon integration binding gaps (per ruling-675315).
 * This practice demo performs zero live writes and keeps all edit choices local.
 * Per-edit write persistence will be wired only on the new daemon after demo verification.
 */
export const T14_INLINE_DIFF_NEW_DAEMON_BINDING_GAPS: readonly string[] = [
  "Per-edit accept/reject/undo write RPC: persist or revert a single edit ID against a versioned draft revision with optimistic concurrency checks so stale edits cannot overwrite newer agent revisions.",
  "Draft revision & diff snapshot stream: deliver stable segment and edit IDs, base revision token, edit reasons, and server-confirmed decision state over the new daemon snapshot/SSE channel.",
  "Finalized artifact commit boundary: record when an operator applies reviewed inline edits to the target brief or run artifact rather than mutating state on local practice clicks.",
];
