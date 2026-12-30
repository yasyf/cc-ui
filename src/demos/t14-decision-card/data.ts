import type { DecisionCardOption } from "../../pieces/decision-card/index.tsx";

export const PRACTICE_BANNER_TEXT = "Practice · invented data · nothing is sent";
export const T14_DECISION_DEMO_TITLE = "Orchard T-14 decision card";
export const T14_DECISION_DEMO_SUBTITLE =
  "Answer one practice question by option tap or number key, then use local Undo.";

export const T14_DECISION_CODE = "DEC-T14";
export const T14_DECISION_BLOCKING_LABEL = "Blocks V2 review";
export const T14_DECISION_QUESTION =
  "How should T-14 bay labels fit 390 px phones?";
export const T14_DECISION_CONTEXT =
  "Reviewer V1 returned T-14 because full bay names collided on 390 px screens.";
export const T14_DECISION_CONSTRAINT =
  "Zero label overlap at 390 px width and stay within the $0.50 T-14 rework cap.";
export const T14_DECISION_SAVED_NOTE =
  "Saved locally in Orchard practice only — nothing is sent. Undo clears only this practice card; real daemon decisions may not be reversible.";

export const T14_DECISION_OPTIONS: readonly DecisionCardOption[] = [
  {
    id: "wrap-two-line",
    label: "Wrap bay names to two lines",
    recommended: true,
    badge: "$0.18",
    recommendation: "Best fit: clears 0-overlap bar under the $0.50 cap.",
    consequence:
      "Full bay names stay legible; cards grow +12 px taller, +$0.18 V2 recheck.",
    visual: {
      kind: "wrap-preview",
      tone: "positive",
      metric: "+12 px · $0.18",
      rows: [
        { primary: "Bay A · North", secondary: "Orchard Bench" },
        { primary: "Bay B · South", secondary: "Slope Bench" },
      ],
      caption: "Two clean wrapped lines inside 390 px · 0 collisions",
    },
  },
  {
    id: "short-codes",
    label: "Abbreviate bays to short codes",
    badge: "$0.12",
    recommendation: "Pick only if fixed height beats readable bay names.",
    consequence:
      "Zero height gain; replaces names with B-A1 codes needing a key, +$0.12 edit.",
    visual: {
      kind: "chip-preview",
      tone: "caution",
      metric: "0 px · $0.12",
      chips: ["B-A1", "B-B2", "B-C3"],
      caption: "Compact single-line codes · requires legend lookup",
    },
  },
  {
    id: "scroll-rail",
    label: "Keep one line in a scroll rail",
    badge: "$0.75 · Over cap",
    recommendation: "Avoid: hides Bay C off-screen and exceeds $0.50 cap.",
    consequence:
      "No wrap or codes; clips Bay C past 390 px and adds +$0.75 rail rework.",
    visual: {
      kind: "overflow-preview",
      tone: "danger",
      metric: "Clipped · $0.75",
      visibleItems: ["Bay A", "Bay B"],
      boundaryLabel: "Past 390 px",
      clippedItem: "Bay C",
      caption: "Right-edge bay status clipped off 390 px screen",
    },
  },
];
