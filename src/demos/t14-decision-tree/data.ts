import {
  buildDecisionTreeModel,
  type DecisionTreeNode,
} from "../../pieces/decision-tree/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice · invented data · nothing is sent";
export const T14_DECISION_TREE_DEMO_TITLE =
  "Orchard T-14 release path · decision tree";
export const T14_DECISION_TREE_DEMO_SUBTITLE =
  "Preview authored consequences down each branch, choose a path in one step, or write your own.";

export const T14_DECISION_TREE_CODE = "TREE-T14";
export const T14_DECISION_TREE_SCOPE_LABEL = "Orchard T-14 · V2 review";
export const T14_DECISION_TREE_CARD_TITLE =
  "Orchard T-14 bay-label decision tree";
export const T14_DECISION_TREE_DESCRIPTION =
  "Explore authored consequences down each branch before recording a local practice choice. No live actions are sent.";
export const T14_DECISION_TREE_SAVED_NOTE =
  "Saved locally in Orchard practice only — nothing is sent. Go back or reset to explore another branch; real daemon decisions may not be reversible.";

export const T14_DECISION_TREE_ROOT: DecisionTreeNode = {
  id: "t14-root",
  prompt:
    "How should Orchard T-14 fix the 390 px bay-label collision before V2 sign-off?",
  context:
    "Reviewer V1 returned T-14 because full bay names overlapped on 390 px phones during morning harvest checks.",
  constraint:
    "Zero label overlap at 390 px width and stay within the $0.50 T-14 rework cap.",
  options: [
    {
      id: "opt-wrap-labels",
      label: "Wrap bay names to two lines",
      summary:
        "Keep full bay names legible and wrap onto a second line on narrow phones.",
      badge: "$0.18",
      recommended: true,
      tone: "positive",
      consequences: [
        {
          label: "Readability",
          detail:
            "Full bay names stay visible with zero collisions at 320 px and 390 px.",
          tone: "positive",
        },
        {
          label: "Card height",
          detail: "Each bay card grows +12 px taller on narrow viewports.",
          tone: "neutral",
        },
        {
          label: "Budget",
          detail: "Adds $0.18 for V2 layout recheck (within the $0.50 cap).",
          tone: "positive",
        },
      ],
      next: {
        id: "t14-wrap-overflow",
        prompt:
          "What should happen if a seasonal bay name exceeds two wrapped lines?",
        context:
          "Two North Slope bays carry 34-character seasonal labels that can reach a third line at 320 px.",
        constraint:
          "Keep every row tap target at least 44 px tall without clipping bay names.",
        options: [
          {
            id: "opt-wrap-allow-third",
            label: "Allow a third line with anywhere-wrap",
            summary:
              "Never truncate bay names; let rare long names expand to a third line.",
            badge: "$0.00",
            recommended: true,
            tone: "positive",
            consequences: [
              {
                label: "Zero truncation",
                detail:
                  "Every seasonal bay name stays readable without hover or extra taps.",
                tone: "positive",
              },
              {
                label: "Row rhythm",
                detail:
                  "Two seasonal cards grow +16 px taller than standard rows at 320 px.",
                tone: "neutral",
              },
            ],
            outcome:
              "Ships two-line wrapping with an unconstrained third-line fallback for long seasonal names ($0.18 total, 0 collisions).",
          },
          {
            id: "opt-wrap-clamp-two",
            label: "Clamp at two lines with inline expand",
            summary:
              "Keep uniform two-line cards and add a tap-to-expand toggle for long names.",
            badge: "+$0.08",
            tone: "caution",
            consequences: [
              {
                label: "Uniform grid",
                detail:
                  "All bay cards share the same height across 320 px and 390 px screens.",
                tone: "positive",
              },
              {
                label: "Extra tap",
                detail:
                  "Crew must tap expand to read the full North Slope suffix; adds +$0.08 V2 check.",
                tone: "caution",
              },
            ],
            outcome:
              "Ships two-line clamping plus an inline expand control for 34-character names ($0.26 total, 1 extra tap on long names).",
          },
        ],
      },
    },
    {
      id: "opt-short-codes",
      label: "Abbreviate bays to short codes",
      summary:
        "Replace full bay names with compact codes (B-A1, B-B2) on phones.",
      badge: "$0.12",
      tone: "caution",
      consequences: [
        {
          label: "Compact height",
          detail:
            "Zero card height increase; fits on one line at 320 px and 390 px.",
          tone: "positive",
        },
        {
          label: "Lookup friction",
          detail:
            "New pickers must check a bay legend to tell North and South benches apart.",
          tone: "caution",
        },
        {
          label: "Budget",
          detail: "Adds $0.12 for code-map validation (within the $0.50 cap).",
          tone: "neutral",
        },
      ],
      next: {
        id: "t14-codes-legend",
        prompt: "Where should the bay-code legend live on 390 px phones?",
        context:
          "Without a nearby legend, short codes failed usability review on the first orchard walk.",
        options: [
          {
            id: "opt-codes-inline-key",
            label: "Pin a collapsible key above the bays",
            summary: "Keep a compact key drawer at the top of the T-14 panel.",
            badge: "+$0.06",
            tone: "neutral",
            consequences: [
              {
                label: "Always reachable",
                detail:
                  "Pickers can check B-A1 meanings inline without leaving the bay list.",
                tone: "positive",
              },
              {
                label: "Header space",
                detail:
                  "Adds one 44 px toggle row above the bay list (+$0.06 edit).",
                tone: "caution",
              },
            ],
            outcome:
              "Ships short codes with a collapsible top legend ($0.18 total, extra toggle to decode names).",
          },
          {
            id: "opt-codes-footer-note",
            label: "Place a static legend below the list",
            summary:
              "List code meanings once in the footer with no extra interactive toggle.",
            badge: "$0.00",
            tone: "caution",
            consequences: [
              {
                label: "Simple layout",
                detail:
                  "No added controls above the bay list and no extra rework cost.",
                tone: "neutral",
              },
              {
                label: "Scroll distance",
                detail:
                  "Readers at the top of the list must scroll past all bays to decode a code.",
                tone: "caution",
              },
            ],
            outcome:
              "Ships short codes with a footer legend ($0.12 total, requires scrolling to decode).",
          },
        ],
      },
    },
    {
      id: "opt-scroll-rail",
      label: "Keep single-line names in a scroll rail",
      summary:
        "Leave full names on one line inside a horizontally scrolling container.",
      badge: "$0.75 · Over cap",
      tone: "danger",
      consequences: [
        {
          label: "Clipped bay",
          detail:
            "Bay C status sits off-screen past 390 px until the reader swipes sideways.",
          tone: "danger",
        },
        {
          label: "Budget overrun",
          detail:
            "Rail touch-gesture rework adds $0.75, exceeding the $0.50 T-14 rework cap.",
          tone: "danger",
        },
      ],
      outcome:
        "Keeps one-line labels in a scroll rail ($0.75 total, exceeds cap and hides Bay C off-screen).",
    },
  ],
};

export const T14_DECISION_TREE_MODEL = buildDecisionTreeModel({
  title: T14_DECISION_TREE_CARD_TITLE,
  code: T14_DECISION_TREE_CODE,
  scopeLabel: T14_DECISION_TREE_SCOPE_LABEL,
  description: T14_DECISION_TREE_DESCRIPTION,
  savedNote: T14_DECISION_TREE_SAVED_NOTE,
  root: T14_DECISION_TREE_ROOT,
});
