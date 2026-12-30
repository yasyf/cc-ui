import {
  buildAgentIssueStackModel,
  type AgentIssueItem,
  type AgentIssueStackModel,
} from "../../pieces/agent-issue-stack/index.tsx";

export const PRACTICE_BANNER_TEXT =
  "Practice data · Invented Orchard T-14 failing checks · Local stack review only";
export const T14_ISSUE_STACK_TITLE = "Orchard T-14 failing checks";
export const T14_ISSUE_STACK_CARD_TITLE = "Detected check issues";
export const T14_ISSUE_STACK_SCOPE_LABEL = "Orchard · T-14 map labels (build B2)";
export const T14_ISSUE_STACK_TIME_BASIS = "UTC check timestamps · May 9 snapshot";
export const T14_ISSUE_STACK_DESCRIPTION =
  "Review one detected failing check at a time by swiping the card, using Previous / Next, or pressing arrow keys. Marking an issue reviewed updates only local practice state.";

export const T14_ISSUES: readonly AgentIssueItem[] = [
  {
    id: "chk-label-overlap",
    title: "Map label overlaps route badge at 390 px",
    severity: "critical",
    checkName: "layout-clearance-390",
    agentLabel: "Run V1 · Reviewer",
    location: "orchard/map/label-placement.ts:142",
    detectedAt: "06:34 UTC",
    exitCode: "Exit 1",
    summary:
      "South Gate label collides with the North Shed route badge by 6 px on a 390 px phone viewport.",
    remediationHint:
      "Increase vertical leader offset above 12 px and re-run layout-clearance-390.",
    details: [
      { label: "Failing check", value: "layout-clearance-390 · phone-390" },
      { label: "Measured overlap", value: "6 px vertical collision (South Gate / North Shed)" },
      { label: "Artifact snapshot", value: "orchard-t14-b2-390.png (invented fixture)" },
    ],
  },
  {
    id: "chk-contrast-frost-tag",
    title: "Frost-gate status tag contrast drops below 4.5:1",
    severity: "error",
    checkName: "a11y-contrast-audit",
    agentLabel: "Run V1 · Reviewer",
    location: "orchard/map/legend-tokens.css:28",
    detectedAt: "06:35 UTC",
    exitCode: "Exit 1",
    summary:
      "Muted amber tag text over the pale map tint measures 3.6:1 contrast in light mode.",
    remediationHint:
      "Switch the frost-gate chip to high-contrast ink or secondary badge tokens.",
    details: [
      { label: "Measured ratio", value: "3.6:1 foreground #8b6914 on #f3efe1" },
      { label: "Target minimum", value: "4.5:1 WCAG AA normal text" },
      { label: "Affected surface", value: "Legend row · frost-gate tag" },
    ],
  },
  {
    id: "chk-bundle-budget",
    title: "Practice bundle exceeds 400 KB ceiling by 14 KB",
    severity: "error",
    checkName: "asset-budget-gate",
    agentLabel: "Run B1 · Builder",
    location: "orchard/build/bundle-report.json",
    detectedAt: "06:36 UTC",
    exitCode: "Exit 2",
    summary:
      "Unpruned sprite lookup table pushed total served assets to 414,280 bytes.",
    remediationHint:
      "Drop unused map icon glyphs before regenerating the standalone bundle.",
    details: [
      { label: "Total served", value: "414,280 bytes across 3 files" },
      { label: "Budget ceiling", value: "400,000 bytes maximum" },
      { label: "Largest contributor", value: "orchard-glyph-table.json (+19,440 bytes)" },
    ],
  },
  {
    id: "chk-narrow-wrap",
    title: "Long parcel code causes horizontal scroll at 320 px",
    severity: "warning",
    checkName: "narrow-viewport-320",
    agentLabel: "Run V1 · Reviewer",
    location: "orchard/map/parcel-chip.tsx:64",
    detectedAt: null,
    exitCode: "Warn",
    summary:
      "Unbroken parcel token ORCHARD_NORTH_TERRACE_PLOT_19 extends 18 px past the 320 px card edge.",
    remediationHint:
      "Allow anywhere wrapping and min-w-0 on the parcel chip container.",
    details: [
      { label: "Viewport width", value: "320 px · narrow phone audit" },
      { label: "Overflow delta", value: "scrollWidth 338 px > innerWidth 320 px" },
    ],
  },
  {
    id: "chk-snapshot-metadata",
    title: "Missing check duration on cached lint step",
    severity: "info",
    checkName: "trace-completeness",
    agentLabel: "Run B2 · Builder",
    location: "orchard/checks/lint-summary.json",
    detectedAt: "06:42 UTC",
    exitCode: "Info",
    summary:
      "Cached lint runner omitted duration milliseconds; report shows explicit missing timing instead of 0 s.",
    remediationHint:
      "Emit durationMs from the cache wrapper if timing trends are needed.",
    details: [
      { label: "Cached step", value: "lint-tokens · cache hit from B1" },
      { label: "Fallback display", value: "Explicit missing timing label (no invented 0 s)" },
    ],
  },
];

export const T14_ISSUE_STACK_MODEL: AgentIssueStackModel =
  buildAgentIssueStackModel({
    title: T14_ISSUE_STACK_CARD_TITLE,
    scopeLabel: T14_ISSUE_STACK_SCOPE_LABEL,
    timeBasis: T14_ISSUE_STACK_TIME_BASIS,
    description: T14_ISSUE_STACK_DESCRIPTION,
    issues: T14_ISSUES,
  });
