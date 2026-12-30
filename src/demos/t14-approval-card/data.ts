import type {
  ApprovalProposal,
} from "../../pieces/approval-card/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice demo · Invented Orchard T-14 data · Local only — no live approvals are sent.";

export const T14_APPROVAL_DEMO_TITLE =
  "Orchard T-14 · action approval practice";

export const T14_APPROVAL_CARD_TITLE = "Authorize proposed agent action";

export const T14_APPROVAL_CARD_DESCRIPTION =
  "Inspect the proposed action, target, and risk before approving or denying. Decisions stay local to this practice page.";

export interface T14ApprovalScenario {
  id: string;
  pickerLabel: string;
  proposal: ApprovalProposal;
}

export const T14_APPROVAL_SCENARIOS: readonly T14ApprovalScenario[] = [
  {
    id: "t14-publish-map-bundle",
    pickerLabel: "Publish T-14 map bundle (High risk)",
    proposal: {
      id: "t14-publish-map-bundle",
      actionTitle: "Merge and publish T-14 map.js bundle",
      actionSummary:
        "Replace the shared phone map bundle after Builder B2 resolved the 390 px label overlap and Verifier V2 passed all layout checks.",
      riskLevel: "high",
      riskSummary:
        "Updates the live preview asset served to all Orchard T-14 views; rolling back requires publishing a follow-up snapshot.",
      toolName: "orchard-release",
      command:
        "orchard release publish --task T-14 --artifact map.js --verified-by V2",
      target: "orchard/dist/map.js · 3 preview routes",
      reversibility: "partially-reversible",
      agentLabel: "Builder B2",
      scopeLabel: "Orchard · T-14 map labels",
      requestedAt: "6:59 AM UTC",
      impacts: [
        {
          label: "Affected surface",
          value: "3 Orchard preview routes loading map.js",
        },
        {
          label: "Verification gate",
          value: "V2 passed at 6:58 AM after V1 caught 390 px overlap",
        },
        {
          label: "Rollback path",
          value: "Re-publish previous T-14 snapshot commit",
        },
        {
          label: "Practice mode",
          value: "Simulated locally — nothing is published",
        },
      ],
      details: [
        {
          label: "Run lineage",
          value: "R1 -> B1 -> V1 (sent back) -> B2 -> V2 (passed)",
        },
        {
          label: "Diff footprint",
          value: "2 files changed (+38 / -14 lines)",
        },
        {
          label: "Checks verified",
          value: "320 px wrap, 390 px overlap, contrast audit",
        },
        {
          label: "Target checksum",
          value: "practice-t14-map-b2-v2-clean",
        },
      ],
    },
  },
  {
    id: "t14-prune-v1-cache",
    pickerLabel: "Prune V1 overlap cache (Medium risk)",
    proposal: {
      id: "t14-prune-v1-cache",
      actionTitle: "Delete 14 cached V1 failure screenshots",
      actionSummary:
        "Remove superseded Verifier V1 overlap captures from the local T-14 scratch directory now that V2 captures passed.",
      riskLevel: "medium",
      riskSummary:
        "Permanently removes V1 before-fix screenshots; reproducing them later requires checking out B1 and re-running capture.",
      toolName: "orchard-cache",
      command:
        "orchard cache prune --task T-14 --run V1 --kind screenshots",
      target: "orchard/.cache/t14/v1-screenshots/",
      reversibility: "irreversible",
      agentLabel: "Verifier V2",
      scopeLabel: "Orchard · T-14 map labels",
      requestedAt: "7:01 AM UTC",
      impacts: [
        {
          label: "Files removed",
          value: "14 PNG captures (4.2 MB scratch)",
        },
        {
          label: "Retained evidence",
          value: "All V2 passing captures remain untouched",
        },
      ],
      details: [
        {
          label: "Directory",
          value: "orchard/.cache/t14/v1-screenshots/",
        },
        {
          label: "Preserved files",
          value: "v2-320-pass.png, v2-390-pass.png, v2-1280-pass.png",
        },
      ],
    },
  },
];

export const DEFAULT_T14_SCENARIO_ID = T14_APPROVAL_SCENARIOS[0]!.id;
