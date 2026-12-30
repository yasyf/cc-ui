import {
  buildReviewCenterModel,
  type ReviewCenterItem,
  type ReviewCenterModel,
} from "../../pieces/review-center/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice data · Invented Orchard T-14 review queue · Local triage only";
export const T14_REVIEW_CENTER_TITLE = "Orchard T-14 review center";
export const T14_REVIEW_CENTER_CARD_TITLE = "Risk-sorted review queue";
export const T14_REVIEW_CENTER_SCOPE_LABEL =
  "Orchard · T-14 map labels (build B2)";
export const T14_REVIEW_CENTER_TIME_BASIS =
  "UTC submission timestamps · May 9 snapshot";
export const T14_REVIEW_CENTER_RISK_SOURCE_NOTE =
  "Risk tiers come from explicit Orchard T-14 fixture labels only (no live daemon risk score).";
export const T14_REVIEW_CENTER_DESCRIPTION =
  "Review proposed Orchard T-14 changes ordered from highest explicit risk to lowest. Decisions and notes stay in local practice state only.";

/**
 * Deliberately supplied in non-risk order so ReviewCenter proves deterministic
 * risk sorting (critical -> high -> high -> medium -> low) while preserving
 * input order among equal-risk items.
 */
export const T14_REVIEW_ITEMS: readonly ReviewCenterItem[] = [
  {
    id: "rev-route-badge-offset",
    title: "Raise South Gate leader offset from 10 px to 14 px",
    riskLevel: "medium",
    riskReason:
      "Explicit fixture tier: medium (adjusts label clearance in one map sector).",
    category: "Label geometry",
    agentLabel: "Run B1 · Builder",
    target: "orchard/map/label-placement.ts",
    submittedAt: null,
    summary:
      "Increases South Gate vertical leader offset by 4 px so the label clears the North Shed route badge at 390 px.",
    proposedChange:
      "- const SOUTH_GATE_OFFSET_PX = 10;\n+ const SOUTH_GATE_OFFSET_PX = 14;",
    details: [
      { label: "Affected viewport", value: "390 px phone layout" },
      { label: "Fixture check", value: "layout-clearance-390 (invented)" },
    ],
  },
  {
    id: "rev-frost-gate-override",
    title: "Disable frost-gate publish hold on North Terrace",
    riskLevel: "critical",
    riskReason:
      "Explicit fixture tier: critical (bypasses pre-publish layout clearance gate).",
    category: "Gate policy",
    agentLabel: "Run B2 · Builder",
    target: "orchard/release/publish-policy.json",
    submittedAt: "06:41 UTC",
    summary:
      "Turns off the North Terrace layout clearance hold so build B2 can ship without waiting on frost-gate verification.",
    proposedChange:
      '- "requireFrostGateClearance": true\n+ "requireFrostGateClearance": false',
    details: [
      { label: "Blast radius", value: "All T-14 publish previews" },
      { label: "Fixture check", value: "publish-hold-policy (invented)" },
      { label: "Rollback cost", value: "Requires republishing T-14 snapshot" },
    ],
  },
  {
    id: "rev-readme-snapshot-note",
    title: "Document May 9 T-14 fixture snapshot clock basis",
    riskLevel: "low",
    riskReason:
      "Explicit fixture tier: low (documentation copy update only).",
    category: "Docs copy",
    agentLabel: "Run D1 · Scribe",
    target: "orchard/docs/t14-notes.md",
    submittedAt: "06:31 UTC",
    summary:
      "Adds one sentence stating that Orchard T-14 fixture timestamps use UTC with missing times shown explicitly.",
    proposedChange:
      "+ All T-14 practice fixture times are recorded in UTC.",
    details: [
      { label: "Surface", value: "Practice notes markdown only" },
    ],
  },
  {
    id: "rev-legend-contrast-tokens",
    title: "Darken frost-gate legend ink tokens for AA contrast",
    riskLevel: "high",
    riskReason:
      "Explicit fixture tier: high (changes shared map legend palette across all views).",
    category: "Token change",
    agentLabel: "Run B2 · Builder",
    target: "orchard/map/legend-tokens.css",
    submittedAt: "06:38 UTC",
    summary:
      "Replaces pale amber legend text with high-contrast dark ink to lift contrast from 3.6:1 to 6.2:1.",
    proposedChange:
      "- --frost-gate-ink: #8b6914;\n+ --frost-gate-ink: #5c4308;",
    details: [
      { label: "Contrast change", value: "3.6:1 -> 6.2:1 on #f3efe1" },
      { label: "Shared consumers", value: "Desktop legend and phone legend drawer" },
    ],
  },
  {
    id: "rev-parcel-chip-wrap",
    title: "Allow parcel code chips to wrap on 320 px screens",
    riskLevel: "high",
    riskReason:
      "Explicit fixture tier: high (changes overlay chip bounding boxes on narrow viewports).",
    category: "Layout fix",
    agentLabel: "Run V1 · Reviewer",
    target: "orchard/map/parcel-chip.tsx",
    submittedAt: "06:36 UTC",
    summary:
      "Adds anywhere line wrapping and min-w-0 to prevent long parcel tokens from pushing past 320 px card bounds.",
    proposedChange:
      '- className="whitespace-nowrap px-2"\n+ className="min-w-0 whitespace-normal [overflow-wrap:anywhere] px-2"',
    details: [
      { label: "Overflow fix", value: "338 px -> 320 px at narrow phone width" },
      { label: "Sample token", value: "ORCHARD_NORTH_TERRACE_PLOT_19" },
    ],
  },
];

export const T14_REVIEW_CENTER_MODEL: ReviewCenterModel = buildReviewCenterModel({
  title: T14_REVIEW_CENTER_CARD_TITLE,
  scopeLabel: T14_REVIEW_CENTER_SCOPE_LABEL,
  timeBasis: T14_REVIEW_CENTER_TIME_BASIS,
  riskSourceNote: T14_REVIEW_CENTER_RISK_SOURCE_NOTE,
  description: T14_REVIEW_CENTER_DESCRIPTION,
  items: T14_REVIEW_ITEMS,
});
