import {
  buildApprovalGatesModel,
  type ApprovalGateItem,
  type ApprovalGatesModel,
} from "../../pieces/approval-gates/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice data · Invented Orchard T-14 approval gates · Local decisions only — no live actions";
export const T14_APPROVAL_GATES_TITLE = "Orchard T-14 approval gates";
export const T14_APPROVAL_GATES_CARD_TITLE = "Pending approval gates";
export const T14_APPROVAL_GATES_SCOPE_LABEL =
  "Orchard · T-14 map labels (build B2)";
export const T14_APPROVAL_GATES_TIME_BASIS =
  "UTC request timestamps · May 9 practice snapshot";
export const T14_APPROVAL_GATES_DESCRIPTION =
  "Stacked pending requests from the Orchard T-14 practice run. Decide the top gate to bring the next request forward; all outcomes stay local.";

export const T14_APPROVAL_GATES: readonly ApprovalGateItem[] = [
  {
    id: "gate-publish-staging-map",
    title: "Publish T-14 map labels to staging kiosk",
    target: "staging://orchard-kiosk/t14/map-labels.json",
    risk: "high",
    agentLabel: "Run B2 · Builder",
    requestedAt: "06:41 UTC",
    reversibility: "Reversible via staging snapshot rollback",
    actionSummary:
      "Overwrites the active staging kiosk label manifest with 14 updated South Gate and North Shed coordinates.",
    riskReason:
      "Immediately updates shared field-crew staging tablets for the T-14 route walkthrough.",
    details: [
      { label: "Payload", value: "map-labels.json (14 parcels, +62 / -18 lines)" },
      {
        label: "Pre-flight checks",
        value: "layout-clearance-390 passed · a11y-contrast-audit passed",
      },
      {
        label: "Rollback command",
        value: "orchard-ctl restore staging map-labels@b1",
      },
    ],
  },
  {
    id: "gate-prune-legacy-sprites",
    title: "Delete 19 unused glyph files from sprite archive",
    target: "orchard/assets/glyphs/legacy/*.svg (19 files)",
    risk: "high",
    agentLabel: "Run B2 · Builder",
    requestedAt: "06:43 UTC",
    reversibility: "Destructive in workspace until restored from VCS",
    actionSummary:
      "Removes 19 unreferenced map glyph SVGs to bring the standalone bundle 14 KB below the 400 KB ceiling.",
    riskReason:
      "Deletes files on disk; older Orchard T-12 route maps could break if any glyph is loaded dynamically.",
    details: [
      {
        label: "Bundle reduction",
        value: "19,440 bytes removed from glyph lookup table",
      },
      {
        label: "Reference scan",
        value: "0 static imports found across src/orchard-t14/",
      },
      {
        label: "Archive note",
        value: "No backup tarball created unless approved separately",
      },
    ],
  },
  {
    id: "gate-update-frost-tokens",
    title: "Apply high-contrast frost-gate legend tokens",
    target: "orchard/map/legend-tokens.css",
    risk: "medium",
    agentLabel: "Run V1 · Reviewer",
    requestedAt: null,
    reversibility: "Reversible single-file CSS patch",
    actionSummary:
      "Switches the frost-gate chip foreground token from muted amber to high-contrast ink (contrast 3.6:1 to 7.2:1).",
    riskReason:
      "Modifies shared legend tokens imported by both Orchard T-14 and T-15 demo views.",
    details: [
      {
        label: "Contrast ratio",
        value: "3.6:1 -> 7.2:1 (meets WCAG AA/AAA normal text)",
      },
      { label: "Scope", value: "1 stylesheet (orchard/map/legend-tokens.css)" },
    ],
  },
  {
    id: "gate-emit-cache-timings",
    title: "Write lint duration metadata to practice summary",
    target: "orchard/checks/lint-summary.json",
    risk: "low",
    agentLabel: "Run B2 · Builder",
    requestedAt: "06:46 UTC",
    reversibility: "Reversible local report regeneration",
    actionSummary:
      "Appends recorded lint step milliseconds to the local build B2 check report.",
    riskReason:
      "Appends diagnostic timing fields to a local practice artifact with no external side effects.",
    details: [
      {
        label: "Schema impact",
        value: "Additive optional integer field durationMs",
      },
      { label: "Scope", value: "Local build B2 summary file only" },
    ],
  },
];

export const T14_APPROVAL_GATES_MODEL: ApprovalGatesModel =
  buildApprovalGatesModel({
    title: T14_APPROVAL_GATES_CARD_TITLE,
    scopeLabel: T14_APPROVAL_GATES_SCOPE_LABEL,
    timeBasis: T14_APPROVAL_GATES_TIME_BASIS,
    description: T14_APPROVAL_GATES_DESCRIPTION,
    gates: T14_APPROVAL_GATES,
  });
