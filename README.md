# cc-ui

Component vocabulary, framework-free `<cc-page>` renderer, and headless screenshot layout gate for agent pages.

`cc-ui` owns rendering and document validation only. The host application owns persistence, event streaming, scope resolution, tap validation, and mutations.

Live gallery of every block kind: [yasyf.github.io/cc-ui](https://yasyf.github.io/cc-ui/) (also serves `page.schema.json` and `arch-map.schema.json`).

## Claude Code plugin

The repo is a Claude Code plugin and its own marketplace. The plugin's `cc-ui` skill and SessionStart hook teach Claude to answer with a cc-ui page when an answer has structure, and to stay in chat for one-line answers.

```sh
claude plugin marketplace add yasyf/cc-ui
claude plugin install cc-ui@cc-ui
```

`evals/` holds the suite that tunes it; see `evals/README.md`.

## Build artifacts

Run `bun run build` to produce the seven artifacts in `dist/`:

| Artifact | Purpose | Size |
| --- | --- | --- |
| `dist/cc-page.js` | Self-contained ECMAScript module registering `<cc-page>` with Shadow DOM styles and zero runtime dependencies | `334,259` bytes (`103,394` gzipped) |
| `dist/page.schema.json` | Draft 2020-12 schema validating `{ title, summary?, glance?, blocks[] }` | `73,288` bytes |
| `dist/arch-map.js` | Standalone ECMAScript module bundle for interactive `arch/v1` architecture diagrams | `187,345` bytes (`64,810` gzipped) |
| `dist/system-map.js` | Standalone ECMAScript module bundle for the underlying system-map renderer | `173,322` bytes (`59,409` gzipped) |
| `dist/arch-map.schema.json` | Draft 2020-12 schema for `arch/v1` architecture documents | `13,473` bytes |
| `dist/disclosure-card.js` | Standalone ECMAScript module bundle for the `shadcn/ui` disclosure card with shadow-local compiled Tailwind CSS and zero runtime imports | `288,963` bytes (`92,862` gzipped) |
| `dist/disclosure-card.THIRD-PARTY-NOTICES.txt` | Third-party copyright and license notices for software bundled or compiled into `dist/disclosure-card.js` | `24,761` bytes |

Gzipped sizes above are measured with GNU `gzip` at level 6 with filename and mtime headers omitted (`-n`):

```sh
for f in dist/cc-page.js dist/arch-map.js dist/system-map.js dist/disclosure-card.js; do
  printf '%s: %s bytes (%s gzipped)\n' "$f" "$(wc -c < "$f" | tr -d ' ')" "$(gzip -6 -n -c "$f" | wc -c | tr -d ' ')"
done
```

Consumers pin a GitHub release tag, `cc-ui@v<version>`, and copy the needed `dist/` files from that release's assets into their repository. When copying `dist/disclosure-card.js`, copy `dist/disclosure-card.THIRD-PARTY-NOTICES.txt` alongside it.

## Architecture renderer exports

`dist/arch-map.js` and `dist/system-map.js` ship as standalone ECMAScript module bundles with zero runtime imports. `<cc-page>` mounts `arch-map` inside its Shadow DOM for `diagram` blocks that carry an `arch` document.

| Artifact | Package export | Exports |
| --- | --- | --- |
| `dist/arch-map.js` | `cc-ui/arch-map` | `mount`, `validate`, `project`, `toMarkdown` |
| `dist/system-map.js` | `cc-ui/system-map` | `mount`, `validate` |
| `dist/arch-map.schema.json` | `cc-ui/arch-map/schema` | Draft 2020-12 schema for `arch/v1` documents |

## Disclosure card (`shadcn/ui`)

`dist/disclosure-card.js` (package export `cc-ui/disclosure-card`) is a standalone browser ES module built from vendored MIT `shadcn/ui` `Card`, `Collapsible`, and `Button` source under `src/shadcn/ui/` and theme tokens in `src/shadcn/styles.css` (copied from `https://github.com/shadcn-ui/ui` at commit `3f0c4acdb926c227e3d39f500802815f8de261c3`; see `src/shadcn/LICENSE.md`). It renders inside an open Shadow DOM root with shadow-local precompiled Tailwind CSS v4 styles, zero runtime imports, and zero external network requests, leaving `dist/cc-page.js`, `dist/arch-map.js`, and `dist/system-map.js` untouched. When copying `dist/disclosure-card.js` into a host repository or redistributing it from a release, copy `dist/disclosure-card.THIRD-PARTY-NOTICES.txt` beside it.

| Artifact | Package export | Contents / Exports |
| --- | --- | --- |
| `dist/disclosure-card.js` | `cc-ui/disclosure-card` | `mount`, `mountDisclosureCard` |
| `dist/disclosure-card.THIRD-PARTY-NOTICES.txt` | — | Third-party attribution notices to copy alongside `dist/disclosure-card.js` |

```html
<div id="disclosure-host"></div>
<script type="module">
  import { mount } from "./vendor/disclosure-card.js";

  const handle = mount(document.getElementById("disclosure-host"), {
    title: "Warehouse temperature check",
    summary: "Cold room B exceeded the 4 C threshold for 12 minutes.",
    meta: "Resolved",
    body: "Compressor fan restarted automatically after the door seal closed.",
    details: [
      { label: "Sensor", value: "cold-room-b-2" },
      { label: "Peak reading", value: "6.4 C" },
    ],
    onOpenChange(open) {
      console.log("open:", open);
    },
  });

  // Later: handle.setOpen(true), handle.toggle(), handle.update({ meta: "Archived" }), handle.unmount()
</script>
```

- **Minimal interface and custom body lifecycle:** `mount(host, spec)` (aliased as `mountDisclosureCard`) accepts `{ title, summary?, meta?, body?, details?, renderBody?, defaultOpen?, expandLabel?, collapseLabel?, triggerAriaLabel?, disabled?, onOpenChange? }` and returns `{ isOpen(), setOpen(open), toggle(), update(patch), unmount(), destroy() }`. Unrelated `update(patch)` calls preserve the mounted `renderBody` DOM and focus; `renderBody(container, open)` may return a cleanup function `() => void` that runs when `renderBody` is replaced, the card collapses, or the mount is replaced or unmounted.
- **Shadow-local styles, not a JS sandbox:** All compiled styles and `--tw-*` property defaults live inside the host element's open Shadow DOM `<style>` tag; mounting or unmounting never adds styles or `@property` registrations to `document.head` or mutates host CSS custom properties. Because the component runs in the host page's JavaScript realm inside an open Shadow DOM root (not a sandboxed `<iframe>`), it shares the document's JS environment and intentionally reads host dark-mode markers (`class="dark"` or `data-theme="dark"`) and theme overrides (`--card`, `--foreground`, `--border`, `--ring`, `--radius`) from the host element.
- **Single toggle state and keyboard focus:** Radix UI `Collapsible` manages `aria-expanded`, `aria-controls`, `data-state`, and hidden content exclusion from the Tab order while collapsed. Keyboard users reach the trigger button with `Tab`, activate it with `Enter` or `Space`, keep focus on the trigger across toggles, and see the `shadcn/ui` `focus-visible` ring. On coarse-pointer touch screens, the trigger enforces a minimum `44 px` height (`pointer-coarse:min-h-[44px]`).
- **Browser compatibility:** Requires standard ES2022 module scripts served over `http://` or `https://` (browsers block `file://` module imports), Open Shadow DOM v1, and Tailwind CSS v4 primitives (`@layer`, `:has()`, `oklch()`, `color-mix()`): Chrome/Edge 111+, Safari 16.4+ (macOS and iOS), and Firefox 128+. Add `class="dark"` or `data-theme="dark"` on the host element for dark mode, or override `--card`, `--foreground`, `--border`, `--ring`, and `--radius` on the host element.

## Decision applet piece exports

Decision applet pieces ship as typed ECMAScript source modules under `src/pieces/` (not standalone `dist/` release bundles) for authors bundling applets locally:

| Source | Package export | Exports |
| --- | --- | --- |
| `src/pieces/answer-pick/index.js` | `cc-ui/answer-pick` | `mountAnswerPick`, state and validation helpers |
| `src/pieces/compare/compare.js` | `cc-ui/compare` | `mount`, `STYLES`, state and validation helpers |

```ts
import { mountAnswerPick } from "cc-ui/answer-pick";
import { mount as mountCompare } from "cc-ui/compare";
```

- **Bundle locally:** Import `cc-ui/answer-pick` and `cc-ui/compare` in your local applet build. Package specifier imports are not directly available at runtime inside an opaque sandboxed `<cc-page>` `custom` iframe (`<iframe sandbox="allow-scripts">`).
- **Per-option visuals and consequences:** Pass `renderVisual(option, container, role)` to `mount(host, spec, { renderVisual })` from `cc-ui/compare` to draw each option's visual alongside its side-by-side consequences (`"pinned"` and `"compared"`).
- **Host-owned recording:** `mountAnswerPick` manages exploration, filtering, focus, and confirmation callbacks (`onPick` / `cc-pick`, `onUndo`, `onChange`, `setRecordState`); the host application alone records real answers. Pass `showOptionPick: true` (with `showList !== false`) to add a separate per-option Pick button beside each choice so one tap requests that exact choice through the same activation, duplicate-prevention, and host-recording callbacks while row clicks remain focus-only. `showOptionPick` has no changed-choice refocus guard: use it only for practice or static demos, not for live decisions or UIs that swap questions or choices under an active user. Never mutate choice objects or callback inputs in place; replace choices via `setChoices` or `update({ choices })`.
- **Keep editable controls beside their result:** Place the changed result next to the editable control (ahead of longer explanations) so both remain visible without scrolling after the first phone edit (`390×844 px`); practice edits never record a choice. In the archive fixture ([`test/archive-applet-grader.test.ts`](test/archive-applet-grader.test.ts)), placing the computed summary right below the usage inputs keeps both visible at scroll `0, 0` when editing `Restored GB a month` from `1,500` to `3,100` GB/month (with `Purged GB a month` at `3,000` GB/month and base limits unchanged), updating the cheapest fitting tier from `Cold (EU)` at `$252.00/month` to a tie between `Cold (EU)` and `Flat-rate (EU)` at `$300.00/month` (`5 of 11 tiers fit`).
- **Match measurements to each option's actual outcome:** Show what each option actually delivers for the current inputs, attach measurements only for that outcome, and say plainly when no matching measurement exists. For example, if a courier option cannot fulfill express delivery for a `25 kg` parcel and falls back to ground freight, show the ground-freight outcome rather than attaching a measured express delivery time, and note that no ground-freight measurement exists.

### Worker-view React TSX sources (`src/pieces/`)

Composable worker-view React TSX pieces live under `src/pieces/` and build on the vendored `shadcn/ui` primitives in `src/shadcn/ui/` (`Card`, `Button`, `Collapsible`) together with shared status badge and card helpers in `src/pieces/agent-shared/` (`Badge` — a local `shadcn/ui` `Badge` adaptation documented in `src/shadcn/LICENSE.md` — plus `AgentStatusBadge`, `AgentPieceCard`, and `AgentChevron`). They are internal React TSX sources for local bundler consumption rather than unstyled public `package.json` TSX exports or standalone `dist/` bundles:

| Source | Primary exports |
| --- | --- |
| `src/pieces/agent-shared/index.tsx` | `Badge`, `badgeVariants`, `AgentStatusBadge`, `AgentPieceCard`, `AgentChevron`, `AGENT_STATUS`, `getAgentStatusLabel`, `formatRunMetrics` |
| `src/pieces/agent-lanes/index.tsx` | `AgentLanes`, `formatReworkCount` |
| `src/pieces/agent-task-card/index.tsx` | `AgentTaskCard`, `formatTaskTotals` |
| `src/pieces/agent-branches/index.tsx` | `AgentBranches`, `summarizeBranches`, `formatBranchesSummary`, `getJoinWaiters`, `createJoinWaiterIndex`, `getFailedBranches`, `formatBranchStatusLine`, `validateAgentBranchesProps` |
| `src/pieces/fan-out-grid/index.tsx` | `FanOutGrid`, `summarizeFanOut`, `formatFanOutSummary`, `formatFanOutStatusLine`, `moveGridIndex`, `validateFanOutGridProps` |
| `src/pieces/agent-tree/index.tsx` | `AgentTree`, `collectBranchIds`, `flattenVisibleNodes`, `formatNodeMetrics` |
| `src/pieces/decision-tree/index.tsx` | `DecisionTree`, `DEFAULT_DECISION_TREE_TITLE`, `PREVIEW_BADGE_TEXT`, `CHOSEN_BADGE_TEXT`, `CUSTOM_CHOICE_LABEL`, `CUSTOM_CHOICE_SUMMARY`, `CUSTOM_OUTCOME_NOT_MODELED_TEXT`, `CUSTOM_EMPTY_ERROR_TEXT`, `CUSTOM_UNSAFE_ERROR_TEXT`, `UNEXPLORED_FOLLOW_UP_NOTE_TEXT`, `DEFAULT_PRACTICE_SAVED_NOTE`, `DEFAULT_IRREVERSIBLE_SAVED_NOTE`, `DECISION_TREE_TONES`, `DECISION_TREE_TONE_LABELS`, `MAX_TREE_DEPTH`, `MAX_TREE_NODES`, `MAX_OPTIONS_PER_NODE`, `MAX_CUSTOM_CHOICE_LENGTH`, `buildDecisionTreeModel`, `buildAuthoredChoiceDetail`, `buildCustomChoiceDetail`, `formatStepBadge`, `resolveDecisionTrail`, `validateCustomChoiceText`, `validateDecisionTreeProps` |
| `src/pieces/agent-fleet/index.tsx` | `AgentFleet` |
| `src/pieces/agent-crew/index.tsx` | `AgentCrew`, `formatMemberStatusLine` |
| `src/pieces/agent-finder/index.tsx` | `AgentFinder`, `DEFAULT_TITLE_TEXT`, `EMPTY_STEPS_TEXT`, `EMPTY_FOLDER_TEXT`, `NO_DURATION_RECORDED_TEXT`, `TIME_NOT_RECORDED_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `UNKNOWN_OUTCOME_TEXT`, `NO_ARGUMENTS_TEXT`, `OUTPUT_NOT_KEPT_TEXT`, `NO_SELECTION_TEXT`, `buildAgentFinderModel`, `findCallStepId`, `resolveInitialFinderState`, `validateAgentFinderProps` |
| `src/pieces/agent-inbox/index.tsx` | `AgentInbox`, `DEFAULT_AGENT_INBOX_TITLE`, `DEFAULT_SEARCH_PLACEHOLDER`, `EMPTY_INBOX_TEXT`, `EMPTY_FILTER_TEXT`, `NO_ACTIONS_AVAILABLE_TEXT`, `AGENT_INBOX_FILTERS`, `AGENT_INBOX_ACTION_ORDER`, `classifyInboxStatus`, `getDefaultApplicableActions`, `formatInboxClock`, `formatInboxCount`, `buildAgentInboxModel`, `validateAgentInboxProps` |
| `src/pieces/multi-agent-run/index.tsx` | `MultiAgentRun`, `clampVisibleCount`, `formatRunProgress`, `resolveLeadStatus`, `resolveLeadStatuses` |
| `src/pieces/agent-group/index.tsx` | `AgentGroup`, `formatGroupHeading`, `formatWorkerHeadline`, `summarizeGroupStatuses` |
| `src/pieces/handoff-swimlanes/index.tsx` | `HandoffSwimlanes`, `formatDecisionLabel`, `resolveChronologicalHandoffs`, `summarizeHandoffs`, `formatHandoffsSummary`, `validateHandoffSwimlanesProps` |
| `src/pieces/agent-handoff/index.tsx` | `AgentHandoff`, `formatHandoffRoute`, `formatHandoffKindLabel`, `resolveCarriedReason`, `resolveDroppedItems`, `validateAgentHandoffProps` |
| `src/pieces/handoff-relay/index.tsx` | `HandoffRelay` (renders `AgentHandoff`), `buildHandoffRelayStages`, `clampRevealedCount`, `formatRelayProgress`, `formatRelayStageAnnouncement`, `parseStepWindowBounds`, `validateHandoffRelayProps` |
| `src/pieces/handoff-request/index.tsx` | `HandoffRequest`, `HANDOFF_CONTROL_STATES`, `HANDOFF_MESSAGE_ROLES`, `DEFAULT_TITLE_TEXT`, `DEFAULT_HUMAN_LABEL`, `DEFAULT_TAKE_OVER_LABEL`, `DEFAULT_TAKE_OVER_AGAIN_LABEL`, `DEFAULT_HAND_BACK_LABEL`, `DEFAULT_SEND_REPLY_LABEL`, `EMPTY_CONVERSATION_TEXT`, `TIME_NOT_RECORDED_TEXT`, `buildHandoffRequestModel`, `formatMessageCount`, `formatRoleLabel`, `getControlOwnerSummary`, `validateHandoffRequestProps` |
| `src/pieces/agent-metro-map/index.tsx` | `AgentMetroMap`, `buildMetroInterchanges`, `formatInterchangeAction`, `formatInterchangeTime`, `formatMetroSummary`, `resolveStepCost`, `validateAgentMetroMapProps` |
| `src/pieces/agent-sequence/index.tsx` | `AgentSequence`, `formatSequenceOutcomeLine`, `formatSequenceSummary`, `getSequenceOutcomeLabel`, `summarizeSequenceCalls`, `validateAgentSequenceProps` |
| `src/pieces/agent-timing/index.tsx` | `AgentTiming`, `DEFAULT_GAP_THRESHOLD_SEC`, `MISSING_STEPS_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `buildTimingRows`, `formatClockMinute`, `formatClockTime`, `formatClockWindow`, `formatDurationSec`, `formatGapId`, `formatGapLabel`, `formatGapThresholdNote`, `formatStepId`, `formatTimingSummary`, `validateAgentTimingProps` |
| `src/pieces/agent-graph/index.tsx` | `AgentGraph`, `EMPTY_GRAPH_TEXT`, `NO_RECORDED_TOOLS_TEXT`, `NO_RECORDED_AGENTS_TEXT`, `buildAgentGraphModel`, `formatAgentNodeId`, `formatToolNodeId`, `formatGraphSummary`, `formatGraphAnnouncement`, `validateAgentGraphProps` |
| `src/pieces/agent-trail/index.tsx` | `AgentTrail`, `EMPTY_STEPS_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `DURATION_NOT_RECORDED_TEXT`, `TIME_NOT_RECORDED_TEXT`, `OUTPUT_NOT_KEPT_TEXT`, `RECORDED_STEPS_NOTE_TEXT`, `getTrailOutcomeLabel`, `formatTrailStepMeta`, `summarizeTrailSteps`, `formatTrailSummary`, `resolveTrailSteps`, `validateAgentTrailProps` |
| `src/pieces/agent-activity-log/index.tsx` | `AgentActivityLog`, `AGENT_ACTIVITY_ENTRY_KINDS`, `DEFAULT_TITLE_TEXT`, `ALL_LANES_LABEL`, `EMPTY_LOG_TEXT`, `EMPTY_LANE_TEXT`, `TIME_NOT_RECORDED_TEXT`, `NO_STATUS_RECORDED_TEXT`, `ANSWER_RECORDED_STATUS_TEXT`, `READ_ONLY_QUESTION_TEXT`, `MAX_ACTIVITY_LANES`, `MAX_ACTIVITY_ENTRIES`, `buildAgentActivityLogModel`, `filterActivityEntriesByLane`, `formatLaneSelectionSummary`, `formatQuestionCountSummary`, `resolveEffectiveLaneStatus`, `validateAgentActivityLogProps` |
| `src/pieces/agent-monitor/index.tsx` | `AgentMonitor`, `AgentMonitorFinishedRow`, `NO_CURRENT_STEP_TEXT`, `NO_FINISHED_STEPS_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `NO_DURATION_RECORDED_TEXT`, `NO_COST_REPORTED_YET_TEXT`, `NO_COST_RECORDED_TEXT`, `HIDE_FINISHED_STEPS_TEXT`, `LIMITS_NOTE_TEXT`, `buildAgentMonitorModel`, `formatMonitorClock`, `formatMonitorCost`, `formatShowFinishedLabel`, `validateAgentMonitorProps` |
| `src/pieces/agent-island/index.tsx` | `AgentIsland`, `MAX_ISLAND_FINISHED_STEPS`, `ISLAND_NO_CURRENT_STEP_TEXT`, `ISLAND_ENDED_TEXT`, `NO_ACTIVE_STEP_TEXT`, `NO_CURRENT_STEP_TEXT`, `NO_FINISHED_STEPS_TEXT`, `NO_DURATION_RECORDED_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `buildAgentIslandModel`, `formatIslandFinishedHeading`, `formatIslandPillSummary`, `validateAgentIslandProps` |
| `src/pieces/running-now/index.tsx` | `RunningNow`, `DEFAULT_PANEL_TITLE`, `DEFAULT_EMPTY_TEXT`, `NO_CURRENT_STEP_TEXT`, `NO_STEP_STATUS_TEXT`, `buildRunningNowModel`, `formatRunningNowCounts`, `formatRunningNowPillSummary`, `validateRunningNowProps` |
| `src/pieces/tool-calls-network/index.tsx` | `ToolCallsNetwork`, `DEFAULT_TITLE_TEXT`, `EMPTY_CALLS_TEXT`, `NO_FAILED_CALLS_TEXT`, `NO_DURATION_RECORDED_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `UNKNOWN_OUTCOME_TEXT`, `NO_ARGUMENTS_TEXT`, `OUTPUT_NOT_KEPT_TEXT`, `buildToolCallsNetworkModel`, `filterToolCalls`, `sortToolCalls`, `summarizeToolCalls`, `formatShowingCount`, `formatUnknownOutcomeNote`, `validateToolCallsNetworkProps` |
| `src/pieces/tool-call-lens/index.tsx` | `ToolCallLens`, `DEFAULT_TITLE_TEXT`, `DEFAULT_STEP_SEC`, `SELECTION_RULE_TEXT`, `PERCENTILE_METHOD_TEXT`, `EMPTY_CALLS_TEXT`, `EMPTY_WINDOW_TEXT`, `NO_KNOWN_DURATIONS_TEXT`, `NO_CALLS_IN_WINDOW_TEXT`, `NO_P95_DRIVERS_TEXT`, `NO_DURATION_RECORDED_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `UNKNOWN_OUTCOME_TEXT`, `NO_ARGUMENTS_TEXT`, `OUTPUT_NOT_KEPT_TEXT`, `buildToolCallLensModel`, `clampToolCallLensWindow`, `computeNearestRankP95`, `evaluateToolCallLensWindow`, `filterLensCalls`, `formatLensShowingCount`, `formatUnknownDurationNote`, `sortLensCalls`, `validateToolCallLensProps` |
| `src/pieces/tool-activity/index.tsx` | `ToolActivity`, `DEFAULT_TITLE_TEXT`, `EMPTY_ACTIVITY_TEXT`, `NO_FAILED_CALLS_ON_DAY_TEXT`, `TIME_NOT_RECORDED_TEXT`, `NO_DURATION_RECORDED_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `UNKNOWN_OUTCOME_TEXT`, `NO_ARGUMENTS_TEXT`, `OUTPUT_NOT_KEPT_TEXT`, `MAX_SPAN_DAYS`, `buildToolActivityModel`, `computeYAxisScale`, `filterDayCalls`, `formatActivityShowingCount`, `formatCalendarSpan`, `formatEmptyDayText`, `formatFullCalendarDate`, `formatShortCalendarDate`, `formatUnknownOutcomeNote`, `parseIsoCalendarDate`, `validateToolActivityProps` |
| `src/pieces/agent-recap/index.tsx` | `AgentRecap`, `AGENT_RECAP_KIND_ORDER`, `AGENT_RECAP_SECTION_LABELS`, `DEFAULT_TITLE_TEXT`, `EMPTY_ACTIVITY_TEXT`, `EMPTY_CARDS_TEXT`, `TIME_NOT_RECORDED_TEXT`, `NO_CARDS_IN_SECTION_TEXT`, `NO_CARDS_IN_BUCKET_TEXT`, `MAX_RECAP_BUCKETS`, `buildAgentRecapModel`, `computeRecapYAxisScale`, `formatBucketBreakdown`, `formatRecapBucketAriaLabel`, `formatRecapHeaderCount`, `formatRecapSectionCount`, `validateAgentRecapProps` |
| `src/pieces/agent-issue-stack/index.tsx` | `AgentIssueStack`, `AGENT_ISSUE_SEVERITY_ORDER`, `AGENT_ISSUE_SEVERITY_LABELS`, `DEFAULT_TITLE_TEXT`, `EMPTY_ISSUES_TEXT`, `ALL_REVIEWED_HEADING_TEXT`, `ALL_REVIEWED_BODY_TEXT`, `TIME_NOT_RECORDED_TEXT`, `SWIPE_HINT_TEXT`, `MAX_ISSUES`, `SWIPE_COMMIT_THRESHOLD_PX`, `SWIPE_AXIS_LOCK_PX`, `buildAgentIssueStackModel`, `evaluateSwipeGesture`, `formatSeveritySummary`, `formatStackPosition`, `resolveNextStackIndex`, `validateAgentIssueStackProps` |
| `src/pieces/approval-gates/index.tsx` | `ApprovalGates`, `APPROVAL_RISK_ORDER`, `APPROVAL_RISK_LABELS`, `APPROVE_LABEL`, `DENY_LABEL`, `DEFAULT_TITLE_TEXT`, `EMPTY_GATES_TEXT`, `ALL_RESOLVED_HEADING_TEXT`, `ALL_RESOLVED_BODY_TEXT`, `TIME_NOT_RECORDED_TEXT`, `MAX_GATES`, `DOUBLE_TAP_GUARD_MS`, `DOUBLE_TAP_RADIUS_PX`, `buildApprovalGatesModel`, `formatDecisionLabel`, `formatGateQueueStatus`, `formatRiskSummary`, `isGuardedSameSpotRepeat`, `validateApprovalGatesProps` |
| `src/pieces/review-center/index.tsx` | `ReviewCenter`, `REVIEW_RISK_ORDER`, `REVIEW_RISK_LABELS`, `REVIEW_ACTIONS`, `REVIEW_ACTION_META`, `DEFAULT_TITLE_TEXT`, `DEFAULT_RISK_SOURCE_NOTE_TEXT`, `EMPTY_QUEUE_TEXT`, `ALL_REVIEWED_HEADING_TEXT`, `ALL_REVIEWED_BODY_TEXT`, `TIME_NOT_RECORDED_TEXT`, `SHORTCUT_LEGEND_TEXT`, `SHORTCUTS_DISABLED_TEXT`, `MAX_REVIEW_ITEMS`, `DOUBLE_TAP_GUARD_MS`, `DOUBLE_TAP_RADIUS_PX`, `sortReviewItemsByRisk`, `resolveReviewShortcutAction`, `resolveNextPendingItemId`, `formatRiskSummary`, `formatQueuePosition`, `formatCompletionBody`, `formatDecisionSummary`, `isGuardedDuplicatePointerAction`, `buildReviewCenterModel`, `validateReviewCenterProps` |
| `src/pieces/trace-waterfall/index.tsx` | `TraceWaterfall`, `MIN_BAR_WIDTH_PCT`, `MISSING_CALLS_TEXT`, `START_NOT_RECORDED_TEXT`, `DURATION_NOT_RECORDED_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `NO_RUN_COST_RECORDED_TEXT`, `buildTraceWaterfallModel`, `formatWaterfallAxisNote`, `formatWaterfallDuration`, `validateTraceWaterfallProps` |
| `src/pieces/away-summary/index.tsx` | `AwaySummary`, `DEFAULT_AWAY_SUMMARY_TITLE`, `DEFAULT_ROW_ACTION_LABEL`, `EMPTY_CHANGES_HEADING_PREFIX`, `EMPTY_NO_ITEMS_TEXT`, `SELECTION_RULE_TEXT`, `buildAwaySummaryModel`, `formatAwayChangeCount`, `formatAwayClock`, `formatAwayDuration`, `formatEarlierItemsNote`, `validateAwaySummaryProps` |
| `src/pieces/agent-board/index.tsx` | `AgentBoard`, `DEFAULT_AGENT_BOARD_TITLE`, `DEFAULT_SIGN_OFF_BADGE_TEXT`, `DEFAULT_OPEN_SIGN_OFF_LABEL`, `DEFAULT_CLOSE_SIGN_OFF_LABEL`, `DEFAULT_EMPTY_BOARD_TEXT`, `DEFAULT_EMPTY_PROJECT_TEXT`, `DEFAULT_NO_SIGN_OFFS_FILTER_TEXT`, `SIGN_OFF_PANEL_BADGE_TEXT`, `SIGN_OFF_READ_ONLY_NOTE_TEXT`, `buildAgentBoardModel`, `formatAgentCount`, `formatBoardWaitDuration`, `formatProjectCount`, `formatSignOffCount`, `validateAgentBoardProps` |
| `src/pieces/collaboration-stream/index.tsx` | `CollaborationStream`, `COLLABORATION_REF_KINDS`, `DEFAULT_TITLE_TEXT`, `ALL_AGENTS_LABEL`, `BROADCAST_RECIPIENT_TEXT`, `EMPTY_STREAM_TEXT`, `EMPTY_AGENT_FILTER_TEXT`, `TIME_NOT_RECORDED_TEXT`, `NO_STATUS_RECORDED_TEXT`, `NO_CARRIED_ITEMS_TEXT`, `NOTHING_DROPPED_TEXT`, `NO_DROPPED_ITEMS_TEXT`, `AWAITING_ANSWER_TEXT`, `READ_ONLY_OPTIONS_NOTE_TEXT`, `MAX_STREAM_AGENTS`, `MAX_STREAM_REFERENCES`, `MAX_STREAM_MESSAGES`, `buildCollaborationStreamModel`, `filterMessagesByAgent`, `formatRefKindLabel`, `formatReferenceTagLabel`, `formatStreamFilterSummary`, `formatTagSelectionKey`, `validateCollaborationStreamProps` |
| `src/pieces/blocked-on-you/index.tsx` | `BlockedOnYou`, `DEFAULT_BLOCKED_ON_YOU_TITLE`, `DEFAULT_ANSWER_ACTION_LABEL`, `DEFAULT_QUICK_ANSWER_LABEL`, `DEFAULT_QUICK_ANSWER_CHOICE`, `MIN_WAIT_BAR_WIDTH_PCT`, `EMPTY_STRETCHES_TITLE`, `EMPTY_STRETCHES_MESSAGE`, `EMPTY_WAITING_TITLE`, `EMPTY_ANSWERED_TITLE`, `RESUME_NOT_RECORDED_TEXT`, `WAIT_RULE_TEXT`, `buildBlockedOnYouModel`, `filterBlockedOnYouStretches`, `formatWaitClock`, `formatWaitDuration`, `formatWaitingBadgeText`, `validateBlockedOnYouProps` |
| `src/pieces/decision-card/index.tsx` | `DecisionCard`, `MAX_DECISION_SHORTCUT_OPTIONS`, `DEFAULT_OPEN_BADGE_TEXT`, `DEFAULT_SAVED_BADGE_TEXT`, `DEFAULT_RECOMMENDED_BADGE_TEXT`, `DEFAULT_CONSTRAINT_LABEL`, `DEFAULT_CONSEQUENCE_LABEL`, `DEFAULT_UNDO_LABEL`, `DEFAULT_PRACTICE_SAVED_NOTE`, `DEFAULT_IRREVERSIBLE_SAVED_NOTE`, `buildDecisionCardModel`, `formatDecisionShortcutHint`, `validateDecisionCardProps` |

- **Tailwind CSS v4 style compilation paths:** Compile TSX with React (`react`, `react-dom`, `radix-ui`, `class-variance-authority`, `cn`) and compile Tailwind CSS v4 from a stylesheet that imports `src/shadcn/styles.css` and registers `@source` paths for `src/shadcn`, `src/pieces/agent-shared`, and every worker-view directory you render (as in `test/agent-pieces-harness.css`; adjust relative paths to your checkout):

```css
@import "../src/shadcn/styles.css";
@source "../src/shadcn";
@source "../src/pieces/agent-shared";
@source "../src/pieces/agent-lanes";
@source "../src/pieces/agent-task-card";
@source "../src/pieces/agent-branches";
@source "../src/pieces/fan-out-grid";
@source "../src/pieces/agent-tree";
@source "../src/pieces/decision-tree";
@source "../src/pieces/agent-fleet";
@source "../src/pieces/agent-crew";
@source "../src/pieces/agent-finder";
@source "../src/pieces/agent-inbox";
@source "../src/pieces/multi-agent-run";
@source "../src/pieces/agent-group";
@source "../src/pieces/handoff-swimlanes";
@source "../src/pieces/agent-handoff";
@source "../src/pieces/handoff-relay";
@source "../src/pieces/handoff-request";
@source "../src/pieces/agent-metro-map";
@source "../src/pieces/agent-sequence";
@source "../src/pieces/agent-timing";
@source "../src/pieces/agent-graph";
@source "../src/pieces/agent-trail";
@source "../src/pieces/agent-activity-log";
@source "../src/pieces/agent-monitor";
@source "../src/pieces/agent-island";
@source "../src/pieces/running-now";
@source "../src/pieces/tool-calls-network";
@source "../src/pieces/tool-call-lens";
@source "../src/pieces/tool-activity";
@source "../src/pieces/agent-recap";
@source "../src/pieces/agent-issue-stack";
@source "../src/pieces/approval-gates";
@source "../src/pieces/review-center";
@source "../src/pieces/trace-waterfall";
@source "../src/pieces/away-summary";
@source "../src/pieces/agent-board";
@source "../src/pieces/collaboration-stream";
@source "../src/pieces/blocked-on-you";
@source "../src/pieces/decision-card";
```

  Without `src/pieces/agent-shared` and the rendered piece directories in `@source` (including `src/pieces/agent-handoff` when rendering `HandoffRelay`, and `src/pieces/agent-monitor` when rendering `AgentIsland`), Tailwind CSS v4 omits shared `Badge` and piece utility classes. When mounting inside a Shadow DOM root, transform compiled CSS into shadow-local rules (unwrapping `@supports` inside `@layer properties` and stripping `@property` rules, as in `scripts/build.ts` and `test/parallel-piece-fixture.ts`) rather than injecting styles into `document.head`.

- **DecisionTree contract (`src/pieces/decision-tree/index.tsx`):**
  - *Authored branch consequences, preview vs one-step practice choice & honest custom paths:* Wraps shared `AgentPieceCard`, `Card`, `Button`, `Badge`, `Collapsible`, and `Textarea` to let readers preview authored consequences down each branch (`PREVIEW_BADGE_TEXT`: `"Preview · not chosen"`), explore multi-step follow-up nodes (`Explore follow-up →`) with breadcrumb trail jumps, `Back`, and `Reset`, record a one-step practice choice (`Choose this path` / `Choose this branch` / `Choose custom path`, switching to `CHOSEN_BADGE_TEXT`: `"Practice choice recorded"`) with no second confirmation, or write their own choice (`Write a different choice`) with `CUSTOM_OUTCOME_NOT_MODELED_TEXT` and zero fabricated consequences. Supports roving `ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight`/`Home`/`End` option preview, `Escape` exit from the custom `Textarea` and collapsible branch map (in both light DOM and Shadow DOM), focus preservation on `Choose`, `Back`, and `Reset`, `>= 44 px` touch targets, and zero horizontal overflow across `320 px`, `390 px`, and `1280 px`. `DecisionTree`, `buildDecisionTreeModel`, and `validateDecisionTreeProps` throw `TypeError` on invalid shapes, empty option/consequence lists, cycles or depth `> MAX_TREE_DEPTH`, node counts `> MAX_TREE_NODES`, duplicate node/option IDs, invalid tones or default trails, or unsafe control/bidi/newline text while ignoring unknown extra keys.
  - *New-daemon integration gaps (ruling 675315):* Practice state is local-only (no network calls, persistence, or live effects). Live hosts must supply authored multi-step consequence trees, bind async commit/error/stale-version state outside this piece, disable post-commit `Back`/`Reset` (`allowBackAfterChoice={false}`, `allowResetAfterChoice={false}`) unless the daemon supports withdrawal, refocus and reset stale trails if options change (ruling 575753), and route free-text custom choices without fabricating outcomes.

- **AgentFinder contract (`src/pieces/agent-finder/index.tsx`):**
  - *Folder-and-document run browser & in-place quick preview:* Wraps shared `AgentPieceCard`, `Button`, `Dialog` (Radix `Dialog` with `portalContainer` mounted inside the shadow/component root), `Badge`, `AgentStatusBadge`, and `AgentChevron` to browse run steps as folders and their calls as documents (two columns on desktop `md:`, single-pane drill-down with a `Steps` back button on phones). Selecting a call highlights it without leaving the list; activating `Quick preview` (or pressing `Space`/`Enter` or mouse double-clicking a call; touch double-clicks are ignored) opens an in-place modal `Dialog` preview overlay that locks background scroll without shifting scroll position, with `Previous call`/`Next call` stepping inside the active folder. Closing via `Close`, `Escape`, or backdrop restores focus to the selected call without losing folder, selection, or scroll position. Missing durations, timestamps, outcomes, arguments, and empty folders render explicit honest labels with `>= 44 px` controls, roving `tabIndex` keyboard navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`/`ArrowRight`/`ArrowLeft`), and strict `TypeError` prop validation while ignoring unknown keys.

- **AgentInbox contract (`src/pieces/agent-inbox/index.tsx`):**
  - *Filterable background task inbox & callback-driven unfolded row actions:* Wraps shared `AgentPieceCard`, `Button`, `Badge`, `Collapsible`, `Input`, and `AgentStatusBadge` to present filterable background tasks across `All`, `Approval` (`waiting`/`blocked`), `Failed`, `Running` (`running`/`working`/`queued`), and `Done` (`done`/`idle`/`stopped`) buckets plus optional case-insensitive search filtering. Unfolding a row inline via `Collapsible` reveals task details, optional structured facts, and only the row's applicable actions (`Approve`, `Reject`, `Retry`, `Open`) for which the host supplied callbacks (`onApprove`, `onReject`, `onRetry`, `onOpen`), with no built-in live writes, persistence, or claims of real retry support. Supports controlled and uncontrolled filter, search query, and expanded row state; enforces `>= 44 px` touch targets, zero horizontal overflow across `320 px`, `390 px`, and `1280 px`, `Escape` collapse with focus return, held-repeat key suppression, focus recovery when acted items leave a filtered bucket, and polite `role="status"` announcements. `AgentInbox`, `buildAgentInboxModel`, and `validateAgentInboxProps` throw `TypeError` on invalid shapes, duplicate/blank IDs, invalid statuses/filters/actions, negative or non-finite timestamps, or unsafe control/bidi/newline text while ignoring unknown extra keys.

- **AgentTiming contract (`src/pieces/agent-timing/index.tsx`):**
  - *Time coordinate, exact arithmetic & display precision:* `runStartSec`, `runEndSec`, and each step's `startSec` are non-negative finite elapsed seconds since Day 0 midnight (`0` = `12:00:00 AM`, `43200` = `12:00:00 PM`, `86400` = `+1d 12:00:00 AM`); `durationSec` (`>= 0`) and `gapThresholdSec` (`> 0`, default `60`) are finite seconds. Bounds, step ends, gap detection, and threshold checks parse exact recorded decimals (including exponent notation) onto a common integer tick scale with no pre-rounding and no blanket epsilon, so `0.1 + 0.2` fits `0.3`, genuine overflow throws `TypeError`, and adjacent decimals like `0.7 + 0.1` followed by `0.8` never emit phantom gaps. For display, `formatClockMinute`, `formatClockWindow`, and `formatGapLabel` are rounded-minute summaries (nearest minute); `formatClockTime` shows `AM`/`PM`, `+Nd` day prefixes, and up to six decimal places of display precision (each gap row and its detail panel show the bounds as clock readouts to up to six decimal places); `formatDurationSec` expands up to six decimal places below `60` s so sub-60 s durations never display as `1 min`; and `formatGapThresholdNote` formats fractional thresholds `>= 1e-6` up to six decimal places.
  - *Outcomes & `outcomeLabel` override:* `step.outcome` is optional—omitting it displays `"No outcome recorded"` (`NO_OUTCOME_RECORDED_TEXT`) with idle badge styling and never infers success. Optional `step.outcomeLabel` overrides the displayed outcome text when non-blank after trimming (blank values fall back to the outcome's default label or `"No outcome recorded"`), while the badge status still follows `step.outcome` (or `"idle"` when omitted).
  - *Disjoint selection keys, absent rows & `onSelect`:* Both row kinds use disjoint stable selection keys with no collision-based renaming: step rows use `formatStepId(step.id)` (`step:<trimmed step.id>`, with the trimmed host ID preserved on `row.stepId`), and gap rows use `formatGapId(startSec, endSec)` (`gap:<canonical start>:<canonical end>`, stripping trailing fractional zeros independently of the run's decimal scale). Arbitrary host `step.id` values (including `"gap:..."`) cannot collide with or steal selection from a gap row. `row.id` is the authoritative selection key; rebuilding a gap key from numeric row bounds via `formatGapId` is not guaranteed at extreme precision. Pass `selectedId` for controlled mode or `defaultSelectedId` (read on mount) for uncontrolled mode; outer whitespace is trimmed and blank strings normalize to `null`. If the active key matches no rendered row (for example after a step is removed or a gap is split or disappears), all rows render collapsed without falling back to another row. `onSelect` fires only on user-initiated open, close (`null`), or switch interactions that change the active key—never on mount or prop updates (including when a selected row disappears or reappears).
  - *Text restrictions & runtime validation:* Display text fields (`title`, `description`, `ariaLabel`, `actor`, `selectedId`, `defaultSelectedId`, `step.id`, `step.tool`, `step.outcomeLabel`) must be single-line strings without ASCII/C1 control characters, bidi controls (`U+061C`, `U+200E`–`U+200F`, `U+202A`–`U+202E`, `U+2066`–`U+2069`), or Unicode line/paragraph separators (`U+2028`–`U+2029`). `AgentTiming`, `validateAgentTimingProps`, and `buildTimingRows` throw `TypeError` on non-object props/steps, invalid numeric windows or durations (`runStartSec < 0`, `runEndSec < runStartSec`, `gapThresholdSec <= 0`, `step.startSec` outside `[runStartSec, runEndSec]`, `step.durationSec < 0`, or exact `step.startSec + step.durationSec > runEndSec`), non-array `steps` (other than `null`/`undefined`), empty or duplicate trimmed `step.id`, empty `step.tool`, invalid `step.outcome`, or unsafe text; extra unknown keys are ignored because only named fields are read and drawn.

- **AgentGraph contract (`src/pieces/agent-graph/index.tsx`):**
  - *Read-only agent-to-tool bipartite graph & supported size:* Accepts `{ agents, tools, uses }` (plus optional `title`, `description`, `ariaLabel`, `selectedId`, `defaultSelectedId`, `onSelect`, `className`). The summary badge reports distinct agent-tool **connections** (`N connections`), while optional positive integer `use.count` displays per-edge use totals inside the detail region without changing the connection count. Designed and verified for modest graphs up to **6 agents, 8 tools, and 16 connections** with complete keyboard traversal and accessible data; larger inputs render without silent truncation, though desktop curves grow busier. Desktop (`>= 768 px`) draws agent and tool buttons in paired columns connected by SVG curves using four non-color stroke patterns (`solid`, `dashed`, `dotted`, `dash-dot`) matched by inline agent swatches; every edge keeps its agent's legend pattern while selected (highlighting uses stroke width and contrast rather than replacing patterns), and patterns repeat cyclically beyond four agents (`index % 4`), with inline labels, selection highlighting, and the detail region disambiguating edges. Narrow viewports render a vertical list with explicit `Uses:` / `Used by:` text, `>= 44 px` touch targets, and full text wrapping.
  - *Explicit task waiting only & no guessed state:* Optional `agent.taskWait` renders an amber `"Task waiting"` badge on that agent and an amber callout with the supplied text inside its detail region. Omitted or blank `taskWait` renders no amber wait indicator; tools and unrelated agents never inherit another agent's wait, and no agent run status or live actions are guessed or offered.
  - *Detail panel position, focus, repeat keys, announcements & validation:* Node selection keys are disjoint (`formatAgentNodeId` -> `agent:<id>`, `formatToolNodeId` -> `tool:<id>`), and edge pair keys use unambiguous `JSON.stringify([agentNodeId, toolNodeId])` identity so valid IDs containing separator characters (`->`, `:`, quotes, commas) never collide across distinct pairs in validation or rendering. Activating a node by tap or keyboard (`Enter`/`Space`) opens a `role="region"` detail panel **below the graph canvas** with a compact first row holding the short detail heading (`Agent details` / `Tool details`) beside the shared `Button` `Close` control before the unbounded wrapping node label and optional role (no silent truncation). User-initiated opens move visible shared `Button` focus to `Close` and scroll so both the identifiable detail start and the entire focused `Close` control and focus indicator remain in view without manual scrolling for any accepted text length (including at `320 px` from far-apart rows); viewport resizes keep them in view while already in view without pulling back a reader who scrolled away or scrolling on host-only selection switches. Holding `Enter` or `Space` on any control performs one action even when focus moves. `Escape` or `Close` closes details and requests returning visible shared `Button` focus to the trigger unless another control outside the graph holds focus at close time (checked across shadow roots and same-origin `frameElement` ancestors), so a pointer `Close` while focus remains on an outside control does not request focus restoration, whereas closing when nothing is focused (`document.body`) still returns focus to the trigger (in controlled mode, `Escape` and `Close` request closure via `onSelect(null)` and depend on the host applying that update). On host-driven selection clears or data removal, same-document focus recovers to a surviving visible trigger—or, when the graph empties, to the visible empty-state message as a programmatic `tabIndex={-1}` target (adding no tab stop)—when focus was inside the graph before commit, and stale trigger refs are deleted on removal; detail-in-view scrolling, resize tracking, blur handling, and host-driven recovery remain scoped to the component's own document/window rather than providing general cross-frame focus or geometry guarantees. The polite `role="status"` live announcement always reflects the actual selection or close transition (`Closed details for <label>.`), including after host-driven switches, clears, or removals. `onSelect` fires only on user-initiated changes. `validateAgentGraphProps` and `buildAgentGraphModel` throw `TypeError` on invalid shapes, duplicate node IDs or `(agentId, toolId)` pairs, unknown edge references, non-positive/non-integer `use.count`, or unsafe control/bidi/newline text; unknown extra keys are ignored.

- **AgentTrail contract (`src/pieces/agent-trail/index.tsx`):**
  - *Fixed snapshot trail, current step & explicit later/wait sections:* Renders a compact chronological step list built on shared `AgentPieceCard`, `Button`, `Collapsible`, and `AgentStatusBadge` using a required fixed `snapshotAt` timestamp (never reading the real clock). Each step displays its tool name, optional recorded time, outcome badge derived strictly from `outcome` (no `outcomeLabel` override; omitting `outcome` renders `"No outcome recorded"` with `idle` styling, never inferring success), and optional recorded duration. Marking at most one step `current: true` displays visible `"Current"` text alongside `aria-current="step"`. Explicit optional `laterNote` and dashed `taskWait` (`{ text, askedAt? }`) render strictly read-only sections below the step list (never as interactive actions) and stay absent when omitted. The toolbar notes `"Steps are recorded, not sub-steps."`; inline detail panels lead with a heading of outcome and optional duration, followed by a fact list showing step position, optional summary, `"Output not kept."`, and `"Time not recorded"` / `"Duration not recorded"` only when `at` or `duration` is omitted (omitting recorded time, outcome, duration, snapshot, and provenance note from the fact list, and never inferring zero duration, sub-steps, or output).
  - *Uncontrolled inline details, roving focus, repeat guards & validation:* Selection is uncontrolled (`defaultSelectedId` read on mount, optional `onSelect` callback for user-initiated changes; no controlled `selectedId` mode or live step-removal recovery for this fixed snapshot). Roving `tabIndex` on step triggers starts on the `current` step when present (otherwise the initial selected step or first step), while an open step's inline `Close` button remains a native tab stop in DOM order—so if `defaultSelectedId` initially opens a step earlier than the `current` step, `Tab` reaches that earlier `Close` button before the `current` step trigger; `ArrowUp`/`ArrowDown`/`Home`/`End` move focus across step triggers without toggling. Tap, `Enter`, or `Space` toggles inline `Collapsible` details (`role="region"`, `aria-labelledby` the step trigger) and scrolls any scrollable ancestor pane and the page only when needed so the opened step row, whole detail text, and inline `Close` button stay visible together when they fit (prioritizing the step start and `Close` when the opened entry is taller than the pane or viewport), at `320×568` with `>= 44 px` touch targets and no horizontal overflow. Held `Enter`/`Space`/`Escape` repeats are suppressed at the trail root so one hold performs one action; `Escape` or `Close` collapses the detail and returns focus to the step trigger unless an outside control holds focus at close time. `AgentTrail` and `validateAgentTrailProps` throw `TypeError` on non-object props, missing/blank `snapshotAt`, invalid `taskWait` or other top-level text props (including control/bidi/newline characters), and any `steps` error, whereas `resolveTrailSteps` validates `steps` only—accepting omitted or `null` `steps` as `[]` and throwing `TypeError` on non-array `steps`, invalid step objects/fields/outcomes, duplicate step IDs, multiple `current: true` steps, or control/bidi/newline characters; unknown extra keys are ignored.

- **AgentActivityLog contract (`src/pieces/agent-activity-log/index.tsx`):**
  - *Narrative run log, sub-agent lane selection & inline questions:* Wraps shared `AgentPieceCard`, `Card`, `Button`, `Badge`, `AgentStatusBadge`, `AgentChevron`, and `Collapsible` to display a run as a chronological narrative timeline where sub-agent lanes branch off and merge back in (`"update"`, `"branch"`, `"merge"`, `"question"`, `"milestone"`). Non-amber lane colors and border patterns (`solid`/`dashed`/`dotted`/`double`) apply strictly to the left rail of cards and the lane banner, reserving amber exclusively for unanswered waiting questions. A roving-tabindex lane toolbar (`All lanes` plus lead and sub-agent lanes with live waiting/answered pills, `ArrowLeft`/`ArrowRight`/`Home`/`End`), inline `Follow <lane>` buttons, and `Show all lanes` filter the timeline to one sub-agent's updates and inline question; returning via `Show all lanes` after entering from an entry's `Follow <lane>` button restores focus and scrolls the viewport back to that originating entry by stable ID (or focuses `All lanes` when entered from the toolbar). Answering an inline `kind: "question"` entry updates header/lane counts, replaces waiting indicators with neutral answer-aware status (`"Question answered"` / `"Answer recorded"`, without claiming work resumed and while preserving unrelated waits), clears amber waiting styling, moves focus cleanly between choice and `Undo` (restoring waiting state on `Undo`), and announces via polite `role="status"`. Entry `Collapsible` details close cleanly on `Escape` or `Close details` with Shadow DOM-safe focus return to the trigger, honest `TIME_NOT_RECORDED_TEXT` and empty states, zero horizontal overflow across `320 px`, `390 px`, and `1280 px`, and strict `TypeError` validation while ignoring unknown extra keys.

- **AgentMonitor contract (`src/pieces/agent-monitor/index.tsx`):**
  - *Read-only single-agent card & deterministic clocks:* Accepts `{ agent, startedAtSec, snapshotAtSec, endedAtSec?, currentStep?, cost?, finishedSteps?, runId?, taskId?, status?, statusLabel?, title?, description?, ariaLabel?, className? }` with internally managed disclosure (no caller-controlled disclosure API), no logos, and no actions beyond the finished-steps toggle. Run elapsed time (`(endedAtSec ?? snapshotAtSec) - startedAtSec`) and current-step elapsed time (`snapshotAtSec - currentStep.startedAtSec`) are derived strictly from the fixed timestamps in elapsed seconds since Day 0 midnight without reading a live clock, formatted with `AgentTiming`'s `formatDurationSec`. At most one `currentStep` is allowed, and passing `currentStep` or an active status (`"working"`/`"running"`) on an ended run throws `TypeError`; omitting `currentStep` on an active run displays `NO_CURRENT_STEP_TEXT`, and omitting `status` on an ended run displays `"Ended"` without inferring success.
  - *Explicit reported cost & honest missing fields:* Cost uses only explicitly reported `cost.dollars` with no estimation: active runs append `"reported so far"` (never claiming final or lower-bound totals), ended runs show the recorded dollar figure, and absent values—including `null`, `reported: false`, or an unreported zero placeholder (`dollars: 0` without `reported: true`)—display `NO_COST_REPORTED_YET_TEXT` (`"No cost reported yet"`) while running or `NO_COST_RECORDED_TEXT` (`"No cost recorded"`) when ended. Finished steps render as plain oldest-first rows inside a single `Collapsible` with internally managed open state, no per-step panels, and no extra tab stops; missing `durationSec` and `outcome` display `NO_DURATION_RECORDED_TEXT` and `NO_OUTCOME_RECORDED_TEXT` (`idle` badge). Empty `finishedSteps` omit the toggle completely. One limits note (`LIMITS_NOTE_TEXT`) appears beneath the expanded list. `Escape` closes the list while keeping shared `Button` focus on the toggle, and held `Enter`/`Space`/`Escape` repeats act once.

- **AgentIsland contract (`src/pieces/agent-island/index.tsx`):**
  - *Compact wrapping pill & inline disclosure:* Renders one content-sized wrapping pill using the shared `shadcn/ui` `Button` (`variant="outline"`) as a `CollapsibleTrigger`, showing `AgentStatusBadge`, the run identifier (`runId ?? agent`), current tool (or `"No current step"` while active between steps, or `"Ended"` when ended), explicit run elapsed time (`run <duration>`, never step time), and `AgentChevron`. Opens inline via `CollapsibleContent` with internally managed open state while keeping shared `Button` focus on the pill trigger; `Escape` closes the panel and returns focus to the trigger, and held `Enter`/`Space` on the trigger or held `Escape` anywhere inside the island act once.
  - *Shared `AgentMonitor` model, last three chronological rows, no cost, optional caller slots:* Builds on `buildAgentMonitorModel`, `formatMonitorClock`, `formatDurationSec`, and `AgentMonitorFinishedRow` for fixed snapshot timestamps, validation, and missing-data semantics while omitting cost completely and never inferring success. The expanded inline panel shows current-step elapsed time and start clock (`since ...`), a finished-steps heading (`"Last 3 of N finished steps"` when `N > 3`, or accurate smaller counts `"0 finished steps"`, `"1 finished step"`, `"2 finished steps"`, `"3 finished steps"`), and up to the last three finished steps as plain oldest-first chronological rows with zero extra tab stops. Accepts optional caller-supplied `actions` and single-line display-safe `practiceNotice` only, with no built-in live controls, clock, network, or custom animations.

- **ToolCallsNetwork contract (`src/pieces/tool-calls-network/index.tsx`):**
  - *Cross-run call comparison, honest missing fields & sorting/filtering:* Renders a read-only wrapping list inside shared `AgentPieceCard` titled `"Tool calls"` by default with a required `scopeLabel` and calls `{ id, runLabel, tool, startedAtSec, durationSec?, outcome?, cleanedArguments? }`. Each row displays tool, run label, start clock (`AgentTiming`'s `formatClockTime`), duration (`formatDurationSec` or explicit `NO_DURATION_RECORDED_TEXT`, never guessing zero), and outcome badge (`NO_OUTCOME_RECORDED_TEXT` when omitted/null, `UNKNOWN_OUTCOME_TEXT` for `"unknown"`, never inferring success or counting unknown outcomes as failures). Rows align in a six-column grid on desktop (`md:`) and wrap without horizontal overflow on phones (`320 px`/`390 px`), distinguishing repeated tools by run and start time. Controls use shared `shadcn/ui` `Button` (`aria-pressed` with forced-colors underline): `"Time order"` (default, exact decimal `startedAtSec` ascending) vs `"Longest first"` (exact decimal `durationSec` descending, ties chronological, missing durations last), and `"All N"` vs `"Failed N"` with a live `"Showing X of N calls"` badge. Whenever any call has a missing or `"unknown"` outcome, an explicit note states the unknown count and that it is not counted as failed. Empty `calls` (`EMPTY_CALLS_TEXT`) and zero-failure filter results (`NO_FAILED_CALLS_TEXT`) render honest messages.
  - *Inline detail, keyboard list & reveal semantics:* At most one call detail opens inline via shared `Collapsible` (`role="region"`, `aria-labelledby` the row trigger), showing only cleaned arguments (or `NO_ARGUMENTS_TEXT`: `"No cleaned arguments recorded."`), `OUTPUT_NOT_KEPT_TEXT` (`"Output not kept."`), and a shared `Button` `"Close"` control. Follows `AgentSequence`'s roving `tabIndex` keyboard list (one list `Tab` entry, `ArrowUp`/`ArrowDown`/`Home`/`End` across rows, `Escape` in an open row or detail and `"Close"` returning focus to that row trigger, held `Enter`/`Space`/`Escape` repeats suppressed) and `AgentTiming`'s viewport reveal effect on user-initiated opens without scrolling already-visible entries. Sorting preserves the open detail by `id`; switching a filter that hides the open call closes it permanently (it stays closed if the filter is cleared); focus stays on the activated sort or filter button. `ToolCallsNetwork`, `buildToolCallsNetworkModel`, and `validateToolCallsNetworkProps` throw `TypeError` on non-object props/calls/arguments, missing/blank `scopeLabel`, non-array `calls`, duplicate trimmed `call.id`, negative/non-finite `startedAtSec` or `durationSec`, invalid `outcome`/`defaultSort`/`defaultFilter`, or unsafe control/bidi/newline text; unknown extra keys are ignored.

- **ToolCallLens contract (`src/pieces/tool-call-lens/index.tsx`):**
  - *Windowed p95 latency lens, explicit methodology & honest missing/empty states:* Wraps shared `AgentPieceCard`, `Button`, `Collapsible`, and `AgentStatusBadge` with an interactive timeline strip (pointer drag on handles, selection body pan, or track brush) plus keyboard-accessible `role="slider"` start/end handles (`Arrow`/`Shift+Arrow`/`PageUp`/`PageDown`/`Home`/`End`), step buttons, optional presets, and a `Full window` reset. Always renders `SELECTION_RULE_TEXT` (inclusive `[start, end]` on `startedAtSec` using exact decimal comparison) and `PERCENTILE_METHOD_TEXT` (nearest-rank `ceil(0.95 × N)` over sorted known durations, explicitly excluding unknown durations from p95 and flagging all calls `>= p95` as `p95 driver`). Empty scopes, empty windows (`EMPTY_WINDOW_TEXT` / `NO_CALLS_IN_WINDOW_TEXT`), and unknown-durations-only windows (`NO_KNOWN_DURATIONS_TEXT`) render honest readouts without fabricating `0 s`. Calls in the window sort `Longest first` by default with roving `tabIndex` keyboard navigation, inline `Collapsible` cleaned-argument details, `>= 44 px` controls, forced-colors focus outlines, and strict `TypeError` prop validation while ignoring unknown keys.

- **ToolActivity contract (`src/pieces/tool-activity/index.tsx`):**
  - *Daily cross-run tool activity chart, explicit date basis & honest empty days:* Wraps shared `AgentPieceCard`, `Button`, `Collapsible`, and `AgentStatusBadge` to plot daily tool-call counts across every inclusive calendar day in `[startDate, endDate]` (`YYYY-MM-DD`, strictly validated with no date rollover) under a required, always-visible `dateBasis` (for example `"UTC calendar day"`), with integer Y-axis ticks aligned directly to plotted gridlines and values (including odd maxima). Chart dot hover (`pointerType === "mouse"` only) previews a day inside the chart and height-stable summary strip without unmounting or shifting the selected day panel or open call detail, reverting on pointer leave or wheel scroll; explicit click/tap on chart dots or day-strip buttons, keyboard focus + roving `ArrowLeft`/`ArrowRight`/`Home`/`End`, or `Previous day`/`Next day` commits selection without relying on hover. Inspects that day’s calls across runs with per-run counts, `All`/`Failed` filtering, honest empty-day readouts (`formatEmptyDayText`), honest missing times/durations/outcomes without counting unknown outcomes as failed, and inline `Collapsible` cleaned-argument details with roving row navigation, `Escape`/`Close` focus return, `>= 44 px` touch targets, and zero horizontal overflow across `320 px`, `390 px`, and `1280 px`. `ToolActivity`, `buildToolActivityModel`, and `validateToolActivityProps` throw `TypeError` on invalid objects, dates, spans (`> MAX_SPAN_DAYS` or calls outside `[startDate, endDate]`), duplicate IDs, invalid times/durations/outcomes, or unsafe control/bidi/newline text while ignoring unknown extra keys.

- **AgentRecap contract (`src/pieces/agent-recap/index.tsx`):**
  - *Overnight activity chart & in-place card actions:* Wraps shared `AgentPieceCard`, `Card`, `Button`, `Badge`, and `Collapsible` to show an explicit overnight window (`windowLabel`) and always-visible `timeBasis` above an accessible stacked bar chart of time buckets (preserving honest quiet `0`-event slots and integer Y-axis ticks via `computeRecapYAxisScale`, mouse hover preview, roving `ArrowLeft`/`ArrowRight`/`Home`/`End` bucket strip, `Previous slot`/`Next slot`, and optional slot filtering), followed by priority-ordered `Needs attention`, `Failed`, and `Done` cards. Each card supports inline `Collapsible` details (`Escape` returns focus to trigger) and direct in-place action buttons that record the chosen local outcome on the card with `Undo` (moving focus cleanly between action and `Undo`, updating remaining/acted counts, and announcing transitions via polite `role="status"`), `>= 44 px` touch targets, and zero horizontal overflow across `320 px`, `390 px`, and `1280 px`. `AgentRecap`, `buildAgentRecapModel`, and `validateAgentRecapProps` throw `TypeError` on invalid shapes, blank/unsafe text, invalid counts/kinds/tones, duplicate IDs, or unknown bucket/action references while ignoring unknown extra keys.

- **AgentIssueStack contract (`src/pieces/agent-issue-stack/index.tsx`):**
  - *One-card-at-a-time detected issue stack with swipe, keyboard & button alternatives:* Wraps shared `AgentPieceCard`, `Card`, `Button`, `Badge`, and `Collapsible` to present detected failing checks one card at a time atop a stacked card deck (`issue-stack-depth-card`) with live position and severity counts, honest missing timestamps (`TIME_NOT_RECORDED_TEXT`), and inline `Collapsible` check evidence (`Escape` returns focus to the evidence trigger inside both light DOM and Shadow DOM). Supports horizontal touch/pointer swipe (`touch-action: pan-y` so vertical page scrolling stays uninterrupted; swipe left advances to the next issue, swipe right returns to the previous issue via `evaluateSwipeGesture`), accessible `Previous` / `Next issue` and direct numbered picker `Button` controls (`>= 44 px` touch targets), keyboard navigation (`ArrowRight`/`ArrowLeft`/`PageDown`/`PageUp`/`Home`/`End`) on the focusable stack region, and local-only `Mark reviewed` triage with `Undo`, `Restore all`, and polite `role="status"` announcements across `320 px`, `390 px`, and `1280 px` with zero horizontal overflow. `AgentIssueStack`, `buildAgentIssueStackModel`, and `validateAgentIssueStackProps` throw `TypeError` on invalid shapes, unknown severities, duplicate IDs, out-of-range counts (`> MAX_ISSUES`), unknown defaults, or unsafe control/bidi/newline text while ignoring unknown extra keys.

- **ApprovalGates contract (`src/pieces/approval-gates/index.tsx`):**
  - *Stacked pending approval queue with top-gate decisions, next-item rising preview, safe focus handoff, double-tap/double-click & held-key protection:* Wraps shared `AgentPieceCard`, `Card`, `Button`, `Badge`, and `Collapsible` to stack pending approval requests (`gate-stack-depth-card`) and expose the next queued item in a read-only `Up next` preview (`gate-up-next`) while the active top card presents clear target (`gate-card-target`), risk badge and rationale (`gate-card-risk`, `gate-card-risk-reason`), honest missing request times (`TIME_NOT_RECORDED_TEXT`), optional reversibility, and inline `Collapsible` request details (`Escape` returns focus to the details trigger in both light DOM and Shadow DOM). Deliberate `Deny` / `Approve` `Button` controls (`>= 44 px`, no swipe-to-approve) decide only the top request, bring the next request to the top, move focus safely to the newly risen gate's non-destructive heading anchor (`gate-focus-anchor`, or `gate-complete-focus-anchor` on completion) so focus never stays on a decision button, guard the gate-change decision boundary against same-spot rapid double-taps (`DOUBLE_TAP_GUARD_MS` / `DOUBLE_TAP_RADIUS_PX` via `isGuardedSameSpotRepeat`) and mouse multi-clicks (`detail >= 2`) for both `Approve` and `Deny` while keeping the first action immediate and preserving deliberate subsequent decisions, keyboard, and assistive activations, suppress held `Enter`/`Space` repeats so one key hold never decides the next item, announce transitions via polite `role="status"`, and provide `Undo`, completion ledger (`gate-decision-log`), and `Reset stack` across `320 px`, `390 px`, and `1280 px` with zero horizontal overflow. `ApprovalGates`, `buildApprovalGatesModel`, and `validateApprovalGatesProps` throw `TypeError` on invalid shapes, unknown risks/decisions, duplicate IDs, out-of-range counts (`> MAX_GATES`), unknown defaults, or unsafe control/bidi/newline text while ignoring unknown extra keys.
  - *New-daemon integration bindings (tracked separately after demo review per ruling 675315):* `ApprovalGates` performs no live approvals, daemon transport, or persistence. A future new-daemon host binds its pending approval queue snapshot to `gates`, `scopeLabel`, and `timeBasis`, handles `onDecide({ gate, decision, nextGate, remainingCount, approvedCount, deniedCount, totalCount })` to submit live mutations, and omits or scopes `onUndo` / `onReset` to local draft practice when backing gates are irreversible.

- **ReviewCenter contract (`src/pieces/review-center/index.tsx`):**
  - *Risk-sorted triage queue with visible A/E/R/S advance actions (row 41, distinct from row 39 approval-gates):* Wraps shared `AgentPieceCard`, `Card`, `Button`, `Badge`, `Collapsible`, and `Textarea` to triage a multi-item backlog sorted deterministically by explicit fixture `riskLevel` (`critical` -> `high` -> `medium` -> `low`, preserving input order on ties; no daemon risk score or inferred severity) with explicit `riskReason`, honest missing timestamps (`TIME_NOT_RECORDED_TEXT`), collapsible proposed change & facts (`Escape` returns focus to the trigger in both light DOM and Shadow DOM), optional per-item review/edit note, and four visible actions (`A` Approve, `E` Edit, `R` Reject, `S` Skip) plus a clear shortcut legend. Distinct from `approval-gates` (row 39), which models per-action blocking policy checkpoints before sensitive execution, `ReviewCenter` triages a queued backlog with immediate advance to the next pending item, completion breakdown that honestly distinguishes skipped items (no substantive decision and no automatic return) from decided items, and `Reset queue`.
  - *Duplicate pointer guards, phone reveal, shortcut focus safety, validation & new-daemon integration gaps:* Guards duplicate pointer actions across item transitions (`DOUBLE_TAP_GUARD_MS` / `DOUBLE_TAP_RADIUS_PX` via `isGuardedDuplicatePointerAction` and mouse multi-clicks `detail >= 2`) so rapid double-taps and double-clicks never decide an unseen rising item while preserving immediate first actions and deliberate subsequent actions. Reveals the new item's risk badge, title, and risk reason after advance on phones (`320 px`/`390 px`) rather than leaving the card top offscreen or clipped. Guards held keys (`event.repeat` and trusted held-key tracking on `A`/`E`/`R`/`S` and button `Enter`/`Space`), modifier combos, IME composition, typing inside `<input>`, `<textarea>`, `<select>`, `[contenteditable]`, and textbox/searchbox/combobox roles across light DOM and Shadow DOM (`shortcutScope: "document" | "card"`, multi-instance safe), and unrelated focus (pressing `A`/`E`/`R`/`S` while focused on an inactive queue row or outside button does not act on the active item). Keeps focus inside the piece on every advance (moving to the matching action button so focus never drops when a queue row or detail unmounts), moves focus to `Reset queue` on completion, and returns focus to `Approve` on reset with polite `role="status"` announcements, `>= 44 px` targets, and zero overflow across `320 px`, `390 px`, and `1280 px`. Throws `TypeError` on invalid shapes, missing/invalid `riskLevel`, blank/duplicate IDs, out-of-range counts (`> MAX_REVIEW_ITEMS`), unknown `defaultActiveItemId`, invalid `shortcutScope`, or unsafe control/bidi text while ignoring unknown extra keys. Practice-only today; later new-daemon-only integration (per ruling 675315) requires daemon-supplied risk tiers/reasons, persistent decision mutations, stale-item refocus guards for streaming queues (ruling 575753), agent edit-revision delivery for `Edit (E)`, and `allowReset={false}` unless withdrawal is supported.

- **TraceWaterfall contract (`src/pieces/trace-waterfall/index.tsx`):**
  - *Two-scale single-run call comparison, display precision & widened-marker disclosure:* Compares calls in one run by duration and start time inside shared `AgentPieceCard`, `Button`, `Collapsible`, and `AgentStatusBadge` primitives. Leads in words with the slowest call (or tied slowest calls) and total recorded call duration across the run window. The default `Call time` axis (`"call-time"`) omits idle gaps via exact-decimal interval merging while preserving overlapping call positions; `Full run` (`"full-run"`) places every plotted bar on the actual `[runStartSec, runEndSec]` run clock. Bounds and sums use exact decimal arithmetic internally; for display, run-window summaries use `AgentTiming`'s rounded-minute `formatClockWindow`, start/end clocks use `AgentTiming`'s `formatClockTime` (up to six decimal places, rounded beyond six places), and `formatWaterfallDuration` prints values with up to six decimal places exactly while rounding finer values to six decimal places with an explicit `~` prefix (or `<0.000001 s` below `0.0000005 s`), noting `(summed before rounding)` in multi-call totals whenever any call duration is rounded so totals do not contradict rounded rows. Positive bars narrower than `MIN_BAR_WIDTH_PCT` (`1.5%`) render as distinct dashed markers clamped within `[0%, 100%]` (so tail markers can shift left) and disclose locally on each widened row, in the axis note, and in the opened detail panel that edges may shift and apparent overlaps may be artificial; detail share readouts mark rounded two-decimal percentages explicitly (`~...%` or `<0.01%`) rather than labeling them exact, and zero-duration calls (`0 s`) render as a distinct vertical marker rather than missing or widened bars.
  - *Honest missing fields, per-run cost scope, single detail & keyboard/touch ergonomics:* Missing start times, durations, outcomes, and run costs (including unreported zero cost placeholders without `reported: true`) render explicit missing labels (`START_NOT_RECORDED_TEXT`, `DURATION_NOT_RECORDED_TEXT`, `NO_OUTCOME_RECORDED_TEXT`, `NO_RUN_COST_RECORDED_TEXT`) with no invented values or inferred success. Run cost is always labeled as per-run and never per call. Whole-row `Collapsible` triggers keep at most one detail region open (showing start, length, outcome, and per-run cost), preserve both the open detail and current focus when switching scales, provide roving `ArrowUp`/`ArrowDown`/`Home`/`End` navigation, `Enter`/`Space` activation with key-repeat suppression, `Close` focus return (unless another control outside the waterfall holds focus), `Escape` close-and-return scoped to focus inside the open entry (`waterfall-entry`, not scale buttons or closed rows), and scroll-into-view reveal across `320 px`, `390 px`, and desktop widths with `>= 44 px` touch targets and no horizontal overflow. `TraceWaterfall`, `buildTraceWaterfallModel`, and `validateTraceWaterfallProps` throw `TypeError` on invalid bounds, duplicate/blank IDs, invalid outcomes or scales, or unsafe single-line control/bidi/newline text; unknown extra keys are ignored.

- **AwaySummary contract (`src/pieces/away-summary/index.tsx`):**
  - *Supplied last-look window, row open actions & honest empty state:* Renders changes strictly after a caller-supplied `lastLookAtSec` (up to `snapshotAtSec`, using exact decimal comparison with no live clock, tracking, or persistence) inside shared `AgentPieceCard`, `Button`, `Badge`, and `AgentStatusBadge`. Summarizes away duration (`formatAwayDuration`, expressing `>= 1 h` windows in hours/minutes such as `2 h`, `5 h`, `1 h 15 min` while preserving shorter durations), total change count, priority-ordered status counts, and any earlier items at or before `lastLookAtSec`. Each changed row exposes a `>= 44 px` shared `Button` action (`onOpenItem`) with a distinct accessible label, held-repeat key guard, polite `role="status"` live announcement, and `openedItemId` highlight. When no items changed after `lastLookAtSec`, renders an explicit empty state noting the supplied last-look time and earlier count. `AwaySummary`, `buildAwaySummaryModel`, and `validateAwaySummaryProps` throw `TypeError` on invalid bounds (`snapshotAtSec < lastLookAtSec` or `changedAtSec > snapshotAtSec`), duplicate/blank IDs, invalid statuses or sort orders, or unsafe control/bidi/newline text.

- **AgentBoard contract (`src/pieces/agent-board/index.tsx`):**
  - *Agents grouped by project, red text-labeled sign-offs & exact sign-off inspection:* Groups agents inside responsive project columns using shared `AgentPieceCard`, `Card`, `Button`, `Badge`, and `AgentStatusBadge` (no shared `Dialog` dependency). Pending sign-offs are highlighted in red (`variant="destructive"`) and always distinguished in text (`"Sign-off needed"`, project sign-off counts, sign-off code, wait duration, and `"Open sign-off"`). Tap, click, or `Enter`/`Space` (with held-repeat suppression) opens that exact sign-off in an inline `role="region"` detail panel (uncontrolled or controlled via `openedSignOffId`, `onOpenSignOff`, `onCloseSignOff`), moves focus to `Close sign-off`, announces changes via polite `role="status"`, and returns focus cleanly to the exact triggering sign-off button on `Close sign-off` or `Escape` scoped to the open panel. Supports `All agents` / `Needs sign-off` filtering, `>= 44 px` touch targets, and zero horizontal overflow across `320 px`, `390 px`, and `1280 px`. `AgentBoard`, `buildAgentBoardModel`, and `validateAgentBoardProps` throw `TypeError` on duplicate/blank project, agent, or sign-off IDs, invalid statuses or negative wait durations, invalid filters, or unsafe single-line control/bidi/newline text while ignoring unknown extra keys.

- **CollaborationStream contract (`src/pieces/collaboration-stream/index.tsx`):**
  - *Agent-to-agent conversation stream & inline handoff/question tag inspection:* Distinct from a single-run event timeline, wraps shared `AgentPieceCard`, `Card`, `Button`, `Badge`, `AgentStatusBadge`, `AgentChevron`, and `Collapsible` to present agent-to-agent messages (`fromAgentId` → `toAgentId` or `"All agents"`, optional `replyToMessageId` cue, and clickable `handoff` / `question` reference tags). A roving-`tabIndex` participant filter bar (`All agents` plus each participating agent with distinct non-color monogram borders cycling across `index % 4`, `ArrowLeft`/`ArrowRight`/`Home`/`End`) narrows the stream to exchanges involving one agent. Tapping or pressing `Enter`/`Space` on any tag opens that exact handoff (route, summary, carried items, explicit dropped vs `"Nothing dropped."` vs `"Dropped content not recorded."`, facts) or question (route, prompt, context, read-only options note, recorded answer or `"No answer recorded yet."`, facts) inline beneath the message via `Collapsible` (`role="region"`), with `Escape` and `Close` returning focus to the exact triggering tag button (Shadow DOM-safe), held-key repeat suppression, polite `role="status"` announcements, `>= 44 px` touch targets, zero horizontal overflow across `320 px`, `390 px`, and `1280 px`, and strict `TypeError` validation while ignoring unknown extra keys. *Reuse & new daemon binding gaps:* reusable directly in the future daemon UI once the new daemon exposes inter-agent notes/messages, sender/recipient identities, and stable foreign keys to exact handoff records and decision/question records (inter-agent notes are not currently exposed in daemon snapshots or SSE row streams; no daemon integration is wired here).

- **BlockedOnYou contract (`src/pieces/blocked-on-you/index.tsx`):**
  - *Growing unanswered waits vs fixed answered stretches:* Renders elapsed waiting stretches derived strictly from supplied timestamps (`snapshotAtSec`, optional `windowStartSec`, per-stretch `askedAtSec`, optional `answeredAtSec`, and optional `resumedAtSec`) using shared exact-decimal clock and duration helpers (`src/pieces/agent-shared/time.ts`) with no live clock, network, or persistence inside shared `AgentPieceCard`, `Button`, `Badge`, `AgentStatusBadge`, and `Collapsible`. Unanswered stretches (`answeredAtSec == null`) grow as `snapshotAtSec` advances (`snapshotAtSec - askedAtSec`); answered stretches freeze their elapsed duration at `answeredAtSec - askedAtSec` (while bars scale proportionally to the wider window) and show when work resumed (or explicit `RESUME_NOT_RECORDED_TEXT` when `resumedAtSec` is omitted). Supports `All`/`Waiting`/`Answered` filtering, optional inline `Collapsible` local answer choices (`onAnswer`) with `Escape`/`Cancel` focus restoration, held-repeat suppression, `>= 44 px` touch targets, polite live announcements, and strict `TypeError` prop validation while ignoring unknown extra keys.

- **HandoffRequest contract (`src/pieces/handoff-request/index.tsx`):**
  - *Human takeover & hand-back control loop:* Wraps shared `AgentPieceCard`, `Button`, `Collapsible`, `Input`, `Textarea`, `Badge`, `AgentStatusBadge`, and `AgentChevron` to present a paused conversation awaiting a person (`"awaiting-human"`), explicit control ownership (`getControlOwnerSummary`) with takeover/hand-back controls placed next to ownership above the transcript, why help is needed (with optional collapsible structured details supporting Shadow DOM-safe `Escape` focus return), chronological conversation context (with honest `EMPTY_CONVERSATION_TEXT` / `TIME_NOT_RECORDED_TEXT` fallbacks), and local take-over (`"human-in-control"`), optional human replies/guidance, and hand-back (`"handed-back"`, with `"Take over again"`). Every control transition updates the conversation thread, announces via polite `role="status"` (matching displayed conversation message counts excluding control events and without duplicating `reason` in the initial status), suppresses held `Enter`/`Space`/`Escape` repeats across focus transfers without breaking normal multiline typing, and moves focus synchronously in `useLayoutEffect` without transient drops to `document.body` (take-over -> reply input or hand-back button; send reply -> reply input; hand-back -> take-over-again button), with `>= 44 px` touch targets and zero horizontal overflow across `320 px`, `390 px`, and `1280 px`. `HandoffRequest`, `buildHandoffRequestModel`, and `validateHandoffRequestProps` throw `TypeError` on invalid shapes, blank/unsafe text, duplicate message IDs, or invalid states/roles while ignoring unknown extra keys.
  - *New-daemon integration binding gaps (ruling 675315):* Assumes no live takeover API today; wiring on the new daemon requires (1) an authoritative takeover/hand-back lease RPC that pauses/resumes the agent loop with conflict detection, (2) a live conversation message stream and human reply delivery API with server-assigned IDs/timestamps, and (3) a structured escalation payload (`reason`, `triggerLabel`, `requestedAt`, `threadLabel`, `details`) emitted by paused runs.

- **DecisionCard contract (`src/pieces/decision-card/index.tsx`):**
  - *Single-question one-step choice, distinct option visuals & local Undo:* Wraps shared `AgentPieceCard`, `Button`, and `Badge` (inline UI only, no `Dialog`) to lead with the required `constraint` (`"Key constraint"`), optional `code` and `blockingLabel`, concise recommendation cue (`recommended`, `recommendation`), `consequence`, and optional structured inline `visual` (`"wrap-preview"`, `"chip-preview"`, `"overflow-preview"`, or `"metric-bars"`) per option. Users answer in one step by tapping/clicking an option, pressing `Enter`/`Space` on a focused option, or pressing its number key (`1`–`N` when `enableNumberShortcuts` is enabled and `options.length <= 9`), immediately transitioning to a `role="region"` saved-choice view with local `Undo` (moving focus cleanly to `Undo` on save—or the saved heading when `allowUndo` is `false`—and returning focus to the undone option button on `Undo`, with polite `role="status"` announcements). Suppresses held `Enter`/`Space`/digit key repeats, ignores number keys while saved or while any editable target (`input`, `textarea`, `select`, `contenteditable`, `role="textbox"|"searchbox"|"combobox"|"spinbutton"`, including inside Shadow DOM via `composedPath()` and deep `activeElement`) is active, coordinates multi-card `"document"` scope to avoid ambiguous misfires (or restricts via `shortcutScope="card"`), keeps `>= 44 px` touch targets, and avoids horizontal overflow across `320 px`, `390 px`, and `1280 px`. `DecisionCard`, `buildDecisionCardModel`, and `validateDecisionCardProps` throw `TypeError` on non-object props/options/visuals, `< 2` options, duplicate/blank IDs, multiple `recommended: true` options, unknown `selectedId`/`defaultSelectedId`, invalid visual shapes/tones/`pct`, invalid `shortcutScope`, or unsafe control/bidi/newline text while ignoring unknown extra keys.
  - *New-daemon integration bindings & limitations (per ruling 675315):* Built for local practice demos with zero network calls or persistence. Separately tracked new-daemon integration binds `selectedId` from daemon state and handles `onSelect(option, { source })` / `onUndo(option)` asynchronously (tracking pending, error, and stale-question states outside this piece). Local `Undo` (`allowUndo={true}` by default) resets only client-side practice state and must not imply real daemon decisions are reversible: live hosts must pass `allowUndo={false}` (with an accurate `savedNote`) unless the daemon explicitly confirms a withdrawal window, and live hosts that swap questions under a user should disable `enableNumberShortcuts` or guard stale questions before committing.

## Host embedding

Load `dist/cc-page.js` as a standard module script and feed the element a document plus scoped live rows. Live updates patch the Shadow DOM in place by key so open `<details>`, typed drafts, checkboxes, and active tabs survive streamed updates.

```html
<cc-page id="page"></cc-page>
<script type="module">
  import "./vendor/cc-page.js";

  const el = document.getElementById("page");
  el.rows = {
    "ask:ask-1072": { tasks: [] },
    "lane:shopdb-v2": { decisions: [], prs: [], items: [] },
  };
  el.doc = pageDoc;

  // Call when SSE delivers updated rows for a scope
  sse.addEventListener("rows", (e) => {
    const { scope, rows } = JSON.parse(e.data);
    el.updateRows(scope, rows);
  });

  el.loadSteps = async (runId, after) => {
    const query = after != null ? `?after=${after}` : "";
    const res = await fetch(`/api/run/${encodeURIComponent(runId)}/steps${query}`);
    return res.json();
  };

  // Forward user taps and inputs to the host server
  el.addEventListener("cc-answer", (e) => postAnswer(e.detail));
  el.addEventListener("cc-answers", (e) => postBatchAnswers(e.detail.picks));
  el.addEventListener("cc-open", (e) => navigate(e.detail.route));
  el.addEventListener("cc-ask", (e) => postFollowUp(e.detail));
  el.addEventListener("cc-input", (e) => trackDraft(e.detail));
  el.addEventListener("cc-model", async (e) => {
    for await (const delta of streamCompletion(e.detail.messages)) {
      el.completeResponse(e.detail.id, { delta });
    }
    el.completeResponse(e.detail.id, { done: true });
  });
</script>
```

To render decision and pull-request cards with the host's own card UI instead of cc-ui's built-in cards, assign `el.cardRenderer = (card, container) => void`. When set, `cards`, `change`, and `options` blocks draw bare without cc-ui's outer block frame, mount a slotted light-DOM container, and pass each `HostCard` payload with `kind: "decision" | "pr"`, `blockKind`, and the card's fields to the callback. Because cc-ui draws no card markup of its own and projects the container from light DOM, host stylesheets and event handlers apply directly. Leaving `cardRenderer` unset keeps cc-ui's built-in card rendering, and answers emitted from sandboxed `custom` frames always retain `fromCustom: true`.

On `el.updateRows(...)`, `<cc-page>` hashes the serialized `HostCard` per slot. When a slot's digest is unchanged, `<cc-page>` leaves its `.cc-card-host` children untouched and skips calling `cardRenderer`. When the digest changes (or `cardRenderer` is replaced), `<cc-page>` clears the reused container with `container.replaceChildren()` before invoking `cardRenderer(card, container)`. A host that caches its previous rendered markup must therefore treat `container.childNodes.length === 0` as a cache miss and repopulate `container`.

### Properties and methods

| Member | Type | Purpose |
| --- | --- | --- |
| `el.doc` | `PageDoc \| null` | Document matching `dist/page.schema.json`. |
| `el.rows` | `RowsMap` | Map from a scope key or block `id` to `ScopeRows`. Rows under `all` reach every block, and every host-supplied key passes through to blocks and `custom` frames. |
| `el.updateRows(scope, patch)` | `(string \| RowsMap, ScopeRows?) => void` | Merges live row slices and patches rendered blocks without losing UI state. Re-invokes `cardRenderer` only for slots whose serialized `HostCard` digest changed, after emptying the slot's `.cc-card-host`. |
| `el.now` | `number \| null` | Optional reference timestamp in milliseconds for deterministic `tasks` timelines and screenshots. |
| `headless` attribute | `boolean` | Omits the page title, for a host that already shows it above the element; the summary and blocks still draw. |
| `el.cardRenderer` | `CardRenderer \| null` | Optional host hook `(card, el) => void` to render decision and PR cards inside a slotted light-DOM container instead of cc-ui drawing its own. Because `<cc-page>` calls `el.replaceChildren()` before every re-render, caching hosts must repopulate when `el.childNodes.length === 0`. |
| `el.visualRenderer` | `VisualRenderer \| null` | Host hook `(host, kind, source) => void` that draws every `diagram` block and `change` diagram entry with a `source`, where `kind` is its `format` (`mermaid` or `dot`) and `host` is the `<figure>`. Unset, each source shows as a code block. |
| `el.loadSteps` | `RunStepsLoader \| null` | Host callback `(runId, after?) => Promise<RunStep[] \| RunStepsPage>` invoked when a `run` block's collapsed tool-call fold opens, loads more calls, or refreshes on host row updates while a live run's fold is open. |
| `el.completeResponse(id, chunk)` | `(string, CompletionChunk) => void` | Streams completion chunks back into a sandboxed `custom` iframe after a `cc-model` event. |

### DOM events

All events bubble and cross Shadow DOM with `composed: true`. `<cc-page>` never sends network requests. Events emitted from a sandboxed `custom` frame (including `kit.answer` and `kit.answers`) set `detail.fromCustom = true` so the host can refuse or gate them. The package exports `CcPageEventDetail`, a map from each event name to its detail type, and `CcPageEvent`, their union tagged by `type`.

| Event | Detail | Trigger |
| --- | --- | --- |
| `cc-answer` | `{ card, label, head?, fromCustom? }` | Single decision choice, PR card option, or `kit.answer(...)`. |
| `cc-answers` | `{ picks: [{ card, label }], fromCustom? }` | `kit.answers(...)` from a `custom` frame. |
| `cc-open` | `{ route, fromCustom? }` | Internal link, `{target\|words}` subject link, external URL, or `kit.open(...)`. |
| `cc-ask` | `{ text, about?, fromCustom? }` | Inline follow-up input or `kit.ask(...)`. |
| `cc-input` | `{ name, value, blockId? }` | User typing into a follow-up input. |
| `cc-load-steps` | `{ runId, after? }` | Emitted when opening a `run` block's collapsed tool-call transcript or requesting the next page. |
| `cc-model` | `{ id, messages, fromCustom: true }` | Sandboxed `custom` block calling `kit.model(messages, onToken)`. |

### Host row shapes (`ScopeRows`)

`el.rows` maps a scope key (or block `id`, or `"all"` for every block) to a `ScopeRows` object. Each key feeds the live block kinds listed below; full TypeScript definitions live in `src/types.ts`.

| Key | Consumed by | Row fields (`?` optional) |
| --- | --- | --- |
| `tasks` | `tasks` | `{ id, title, role, state, queued?, started?, finished?, dollars?, record?: { kind?, title, path?, url?, href?, body? }, progress?, reason?, href?, attempts?: [{ id, role, status, reason? }] }` |
| `decisions` | `cards`, `options` | `{ id, card?, title, why?, body?, happened?, matters?, rulings?, options: (string \| { label, detail?, cost? })[], recommended?, answered?: { label, at?, error? }, facts?: [{ label, value }], href?, since?, rank?, blocks?: [{ id, title }] }` |
| `prs` | `cards`, `change` | `{ id, key?, repo?, number?, card?, title, headline?, url?, href?, author?, base?, branch?, head?, askedHead?, carried?, status?, tone?, checks?, review?, options?, answered?, lead?, risk?, blocker?, sections?, media?, diagrams?, stack?, files?, labels?, additions?, deletions?, changedFiles?, refused?, since?, group? }` |
| `items` | `cards`, `live`, `progress`, `path` | `{ id, kind?, title, status, open?, reason?, progress?, answer?, brief?, href?, attempts? }` |
| `moments` | `timeline` | `{ id?, at: number \| string, kind, text, detail?, url?, href? }` |
| `diffs` | `diff` | `{ id, title?, head?, files: [{ path, status?, was?, added, removed, url?, hunks? }], comments?, more? }` |
| `runs` | `run` | `{ id, role, title?, model?, host?, about?, attach?, status, reason?, progress?, started?, finished?, dollars?, tokens?, result?, produced?, steps?, has_steps?, step_count?, href? }` |
| `at` | `tasks`, `custom` | Optional `number` (epoch ms or seconds) recording when the snapshot was taken. |

## CLI: screenshots and layout gate

```bash
# Audit at 1280px and 390px and write desktop-1280.png + mobile-390.png
bun run shot page.json --rows rows.json --out ./shots

# Serve media referenced outside the document's directory (../ or absolute paths under the root)
bun run shot docs/page.json --assets-root . --out ./shots

# Single PNG for Slack (1200px @ 2x)
bun run shot page.json --rows rows.json --width 1200 --out ./shots/slack.png

# Validate a document against dist/page.schema.json
bun run bin/cc-ui.ts validate page.json
```

`cc-ui shot` validates the document, serves `dist/cc-page.js` and a built-in Mermaid `visualRenderer` locally, and renders inside headless Chromium driven by `playwright-core` using system Chrome or Playwright's cached Chromium, overridable with `CHROME`. Pass `--assets-root <dir>` when the document references images or videos outside its own folder (either via `../` or absolute filesystem paths inside that root). When a document contains grouped tabs, `shot` switches through every tab at every width, audits each tab against the same layout gate, and saves `<stem>--tab-<group>-<tab>.png` beside the primary screenshot. It exits non-zero if any width or tab overflows horizontally, clips a block, logs console or page errors, renders blank, or fails to settle a `custom` iframe.

## Document shape and vocabulary

Every document has `{ title, summary?, glance?, blocks[] }`. Optional `glance` adds a top status strip (`{ tone, status, changed?, next, why? }`), `scope` binds live data blocks to the rows under that key, any non-empty string the host picks (rows under `all` reach every block), `fold` collapses a block behind a `<details>` disclosure, `group` merges matching blocks into one tabbed card (with optional `tab` setting a compact tab label), markdown links accept `https:`, `#/` routes, and local/relative file paths, and `{target|words}` creates inline subject links emitted through `cc-open`. When authoring for the `ccu` dashboard, omit `glance.why` and omit `fold`, `group`, and intro `text` on `custom` blocks (all remain supported in standalone `<cc-page>`, and `fold`/`group`/intro `text` remain supported on other block kinds).

### Block kinds

| Group | Kinds |
| --- | --- |
| Narrative and decision | `text`, `story`, `callout`, `risk`, `compare`, `before_after`, `table`, `options`, `status`, `change` |
| Media, visuals, and code | `video`, `image`, `diagram`, `chart`, `code`, `diff` |
| Live work and progress | `tasks`, `cards`, `live`, `progress`, `path` |
| Activity and runs | `timeline`, `run` |
| Custom sandbox | `custom` (`<iframe sandbox="allow-scripts">` with `window.kit` bridge) |

### Sandboxed `custom` block runtime

`custom` renders HTML, CSS, and JavaScript inside `<iframe sandbox="allow-scripts">` with an opaque origin, no cookies, no parent DOM access, and no top-level navigation. Inside the iframe, `window.kit` exposes `live(fn)`, `patch(el, html)`, `prose(md)`, `ring(done, total, label)`, `counter(el, to)`, `esc(s)`, `time(at)`, `answer(card, label)`, `answers(picks)`, `ask(text, about)`, `open(route)`, and `model(messages, onToken)`.

## Example documents

Each example in `src/examples.ts` validates against `dist/page.schema.json`, renders at `1280px` and `390px` in `test/`, and publishes to the hosted gallery at `https://yasyf.github.io/cc-ui/`.

### `text`

Renders as unframed page prose so multi-paragraph stories read as one narrative around framed exhibit blocks (`compare`, `diagram`, `table`, `custom`, `risk`, `cards`).

```json
{
  "title": "ShopDB v2 Rollout Note",
  "blocks": [
    {
      "kind": "text",
      "title": "Summary",
      "text": "The WAL split landed on `staging-1` with **zero regressions**. See {run-1092|the verifier benchmark} before approving the stack.\n\n- Linearizable reads verified across 3 replicas\n- Snapshot compaction stayed under `18ms` p99"
    }
  ]
}
```

### `story`

Accepts either stepped `beats[]` or structured `happened` / `matters` / `rulings[]`:

```json
{
  "title": "Why We Are Splitting the WAL Core",
  "blocks": [
    {
      "kind": "story",
      "title": "The story in three beats",
      "beats": [
        { "label": "Why", "text": "Async I/O lived inside the WAL transition loop, blocking deterministic formal proofs." },
        { "label": "Where it stands", "text": "Pure state transitions now live in `wal_core.rs` and pass 14 Verus invariants in 4.2 seconds." },
        { "label": "At stake", "text": "Approving `shop#9801` unblocks two waiting builder lanes before Friday's cutover." }
      ]
    }
  ]
}
```

### `callout`

```json
{
  "title": "Release Window Notice",
  "blocks": [
    {
      "kind": "callout",
      "title": "Window opens at 2:00 PM Pacific",
      "text": "Staging passed on f3a6f23; both migration PRs are ready to land together.",
      "tone": "good"
    }
  ]
}
```

### `risk`

```json
{
  "title": "Migration Risk",
  "blocks": [
    {
      "kind": "risk",
      "title": "WAL format compatibility during rolling restart",
      "text": "Check two ordering constraints before cutover:\n\n1. Deploy v2-capable readers before enabling writers.\n2. Keep `wal_v2_write` off until every replica finishes restarting.",
      "tone": "warn"
    }
  ]
}
```

### `compare`

```json
{
  "title": "Formal Verifier Tradeoffs",
  "blocks": [
    {
      "kind": "compare",
      "title": "Compare verifiers",
      "options": [
        {
          "title": "Verus",
          "recommended": true,
          "consequence": "Proves unbounded invariants on pure Rust modules in seconds.",
          "points": ["+ 4.2s proof runtime in CI", "+ Zero runtime overhead", "- Requires isolating pure core from async I/O"]
        },
        {
          "title": "Kani",
          "consequence": "Model-checks arbitrary Rust with bounded unwinding.",
          "points": ["+ Works on existing code without refactor", "- State explosion on queue depth > 4"]
        }
      ]
    }
  ]
}
```

### `before_after`

Accepts either prose strings or image objects (`{ src, alt, caption?, label? }`) on each side, with optional block `caption`:

```json
{
  "title": "Cutover Impact",
  "blocks": [
    {
      "kind": "before_after",
      "title": "What changes for operators",
      "before": "WAL invariants are only checked by nightly fuzzers; regressions surface hours after merge.",
      "after": "Every PR touching `wal_core` runs 14 mathematical proofs in 4.2s before merge."
    }
  ]
}
```

```json
{
  "title": "WAL Latency Before and After",
  "blocks": [
    {
      "kind": "before_after",
      "title": "Replay latency profile",
      "before": {
        "src": "./before.png",
        "alt": "Before extraction: 210 ms p99 append latency",
        "caption": "Coupled lock held across fsync"
      },
      "after": {
        "src": "./after.png",
        "alt": "After extraction: 38 ms p99 append latency",
        "caption": "Pure wal_core verified in 4.2s"
      },
      "caption": "Synthetic write replay measured on staging-1."
    }
  ]
}
```

### `table`

Each row is either an array of cells or `{ cells, tone? }`, and each cell is either a string or `{ text, tone? }` (`plain`, `info`, `good`, `warn`, or `bad`):

```json
{
  "title": "Rollout Health by Service",
  "blocks": [
    {
      "kind": "table",
      "title": "Canary status",
      "columns": ["Service", "Canary", "p99", "State"],
      "rows": [
        ["checkout-api", "100%", "18ms", { "text": "Healthy", "tone": "good" }],
        ["billing-worker", "60%", "24ms", { "text": "Rolling", "tone": "info" }],
        ["inventory-sync", "50%", "42ms", { "text": "Watching", "tone": "warn" }],
        { "cells": ["search-index", "10%", "290ms", { "text": "Held", "tone": "bad" }], "tone": "bad" },
        ["reports-export", "0%", "—", { "text": "Not started", "tone": "plain" }]
      ]
    }
  ]
}
```

### `options`

```json
{
  "title": "Choose the CI Proof Policy",
  "blocks": [
    {
      "kind": "options",
      "title": "How should Verus run on pull requests?",
      "card": "dec-401",
      "recommended": "Gate core modules",
      "options": [
        { "label": "Gate core modules", "detail": "Block merge if any proof in wal_core or mvcc fails.", "cost": "+4s CI time" },
        { "label": "Advisory only", "detail": "Post warnings on the PR without blocking merge.", "cost": "Zero merge delay" }
      ]
    }
  ]
}
```

### `status`

Renders either a single status line (`{ state, text }`) or a compact multi-item status card (`{ items: [{ label?, state, text }] }`), where `state` is `todo`, `pending`, `working`, `waiting`, `blocked`, `failed`, `done`, `skipped`, or `stopped`:

```json
{
  "title": "Cutover Readiness",
  "blocks": [
    {
      "kind": "status",
      "title": "Subsystem checks",
      "items": [
        { "label": "WAL core", "state": "done", "text": "14 Verus proofs green in 4.2s." },
        { "label": "Staging replay", "state": "working", "text": "Replaying 120k writes on staging-1." },
        { "label": "Merge gate", "state": "waiting", "text": "Waits on verifier choice." },
        { "label": "Prod cutover", "state": "todo", "text": "Starts after staging holds clean for 30 minutes." }
      ]
    }
  ]
}
```

### `change`

Renders either a live-bound PR reference (`{ "kind": "change", "change": "shop#9801" }`) or a full standalone PR review card with lead, PR body sections, video-first media strip, interactive `arch-map` and `visualRenderer` diagrams, checks, reviews, stack position, and action buttons:

```json
{
  "title": "WAL Extraction Pull Request",
  "blocks": [
    {
      "kind": "change",
      "repo": "acme/shop",
      "number": 9801,
      "title": "Extract pure WAL state machine for verification",
      "head": "f3a6f2391b02",
      "status": "Ready to land",
      "tone": "good",
      "lead": {
        "why": "I/O callbacks blocked deterministic formal proofs.",
        "what": "Moves pure frame sequencing into `wal_core`.",
        "downstream": "Unblocks `shop#9804` and CI proofs."
      },
      "checks": "pass",
      "review": "approved",
      "media": [
        { "kind": "video", "src": "./demo.webm", "poster": "./poster.png", "chapters": [{ "at": 0, "label": "Split" }] }
      ],
      "diagrams": [
        { "title": "Verification gate", "format": "mermaid", "source": "flowchart LR\n  A[Diff] --> B[Verus] --> C[Staging]" }
      ],
      "sections": {
        "summary": "Splits pure WAL state transitions into `wal_core`.",
        "staging": "Live on `staging-1` at `f3a6f23` with 0 drift."
      },
      "stack": {
        "position": 1,
        "total": 3,
        "decides": true,
        "items": [
          { "key": "shop#9801", "title": "Extract pure WAL state machine", "head": "f3a6f2391b02", "current": true },
          { "key": "shop#9804", "title": "Add linearizable read barrier", "head": "9c12ab448e11" }
        ]
      },
      "options": ["Approve", "Hold"]
    }
  ]
}
```

### `video`

Plays local or remote video sources (`https:`, `http:`, `blob:`, `data:video/...`, relative paths, or paths under `--assets-root`) with optional `poster`, `alt`, `caption`, and clickable `chapters` that seek and track playback position. When `poster` is omitted, `<cc-page>` preloads the first frame (`preload="auto"`) and captures it into a default `poster` data URL once decoded (same-origin/data videos), so videos show a thumbnail instead of a black frame:

```json
{
  "title": "WAL Extraction Walkthrough",
  "blocks": [
    {
      "kind": "video",
      "title": "Staging verification walkthrough",
      "src": "./walkthrough.webm",
      "poster": "./poster.png",
      "alt": "Walkthrough of ShopDB WAL split and staging verification",
      "caption": "Recorded on staging-1 after extracting wal_core.",
      "chapters": [
        { "at": 0, "label": "WAL core split" },
        { "at": 1.5, "label": "Verus proof suite" },
        { "at": 3, "label": "Staging replay green" }
      ]
    }
  ]
}
```

### `image`

Renders a local or remote image with `alt`, optional `caption`, and a click-to-zoom native `<dialog>` lightbox:

```json
{
  "title": "Staging Replay Snapshot",
  "blocks": [
    {
      "kind": "image",
      "title": "staging-1 steady-state metrics",
      "src": "./staging-metrics.png",
      "alt": "Staging verification dashboard showing 14 of 14 Verus invariants verified",
      "caption": "Click the image to inspect full size."
    }
  ]
}
```

### `diagram`

A `diagram` carries either Mermaid or Graphviz DOT `source` with its `format` (default `mermaid`), drawn by the host's `visualRenderer`, or an `arch` document that `<cc-page>` mounts with `arch-map`. Without a `visualRenderer`, the source shows as a code block.

```json
{
  "title": "Proof Pipeline Flow",
  "blocks": [
    {
      "kind": "diagram",
      "title": "PR verification pipeline",
      "format": "mermaid",
      "source": "flowchart LR\n  A[Open PR] --> B[Extract wal_core]\n  B --> C{Verus proofs}\n  C -->|Pass| D[Staging deploy]\n  C -.->|Fail| E[Block merge]",
      "caption": "Every PR touching wal_core runs proofs before staging."
    }
  ]
}
```

```json
{
  "title": "ShopDB Verification Architecture",
  "blocks": [
    {
      "kind": "diagram",
      "title": "System boundaries",
      "caption": "Click any component to inspect its role.",
      "arch": {
        "arch": 1,
        "name": "shopdb-wal",
        "title": "ShopDB WAL",
        "groups": [
          { "id": "host", "label": "Storage Host", "kind": "machine" },
          { "id": "runtime", "label": "Runtime Process", "kind": "process", "in": "host" },
          { "id": "storage", "label": "Durable Layer", "kind": "zone" }
        ],
        "nodes": [
          { "id": "client", "name": "Query Client", "role": "Submits transactional writes", "kind": "actor" },
          { "id": "wal-core", "name": "WAL Core", "role": "Pure verified state transitions", "kind": "service", "group": "runtime" },
          { "id": "io-worker", "name": "I/O Worker", "role": "Flushes frames to disk", "kind": "worker", "group": "runtime" },
          { "id": "wal-log", "name": "Segment Log", "role": "Append-only WAL frames", "kind": "log", "medium": "disk", "group": "storage" }
        ],
        "edges": [
          { "from": "client", "to": "wal-core", "kind": "sync", "label": "append" },
          { "from": "wal-core", "to": "io-worker", "kind": "async", "label": "frame" },
          { "from": "io-worker", "to": "wal-log", "kind": "copy", "label": "fsync" }
        ]
      }
    }
  ]
}
```

### `chart`

Use `bar` (default), `line`, or `area` with categorical `x` and linear `y` from zero. Supply direct `data` rows (`{ x, y, series? }`) and `chartType`, or a `spec` with top-level `data.values`, `mark`, and `encoding`. Map `x.field` and `y.field` (default: `x` and `y`); `color.field` groups bars or separates lines and areas.

The schema accepts any `spec` object, but this is not full Vega-Lite. `layer`, `rule` overlays, `xOffset`, and log scales are ignored. If field mappings are only inside `layer`, rows without `x` and `y` can leave empty axes.

```json
{
  "title": "Proof Verification Latency",
  "blocks": [
    {
      "kind": "chart",
      "title": "Verification time by module (seconds)",
      "chartType": "bar",
      "xLabel": "Module",
      "yLabel": "Seconds",
      "data": [
        { "x": "wal_core", "y": 4.2 },
        { "x": "mvcc_lock", "y": 2.8 },
        { "x": "btree_key", "y": 5.6 },
        { "x": "txn_log", "y": 3.1 }
      ]
    }
  ]
}
```

Grouped bars using the top-level `spec` subset:

```json
{
  "title": "Proof Verification Latency (Top-Level Spec)",
  "blocks": [
    {
      "kind": "chart",
      "title": "Verification time by module (seconds)",
      "spec": {
        "data": {
          "values": [
            { "module": "wal_core", "seconds": 4.2, "run": "Before" },
            { "module": "wal_core", "seconds": 2.9, "run": "After" },
            { "module": "mvcc_lock", "seconds": 2.8, "run": "Before" },
            { "module": "mvcc_lock", "seconds": 2.1, "run": "After" },
            { "module": "btree_key", "seconds": 5.6, "run": "Before" },
            { "module": "btree_key", "seconds": 3.4, "run": "After" }
          ]
        },
        "mark": "bar",
        "encoding": {
          "x": { "field": "module", "title": "Module" },
          "y": { "field": "seconds", "title": "Seconds" },
          "color": { "field": "run" }
        }
      }
    }
  ]
}
```

### `code`

```json
{
  "title": "Verified LSN Transition",
  "blocks": [
    {
      "kind": "code",
      "title": "wal_core.rs",
      "language": "rust",
      "source": "pub fn next_lsn(prev: u64) -> Option<u64> {\n    prev.checked_add(1)\n}",
      "caption": "Pure transition proven overflow-free."
    }
  ]
}
```

### `diff`

```json
{
  "title": "PR Diff Preview",
  "blocks": [
    { "kind": "diff", "title": "Changes in shop#9801", "scope": "lane:shopdb-v2" }
  ]
}
```

### `tasks`

Accepts either a host `scope` (rendering a shared start/finish timeline axis, role swimlanes, done/total ring, spend, and produced records) or an inline `tasks` checklist (`state`: `todo`, `pending`, `working`, `waiting`, `blocked`, `failed`, `done`, `skipped`, or `stopped`) with no host rows required:

```json
{
  "title": "Cutover Checklist",
  "blocks": [
    {
      "kind": "tasks",
      "title": "Pre-cutover tasks",
      "tasks": [
        { "title": "Isolate pure WAL state machine", "state": "done", "role": "Builder" },
        { "title": "Flip wal_v2_write on canary shard", "state": "working", "role": "Operator", "detail": "Monitoring p99 append latency" },
        { "title": "Approve verifier policy on main", "state": "waiting", "detail": "Waits on sign-off for CI gate mode" },
        { "title": "Enable CI proof gate on main", "state": "todo", "detail": "Not started; follows canary hold window" }
      ]
    }
  ]
}
```

### `cards`

```json
{
  "title": "Scoped Cards",
  "blocks": [
    { "kind": "cards", "title": "Open items", "scope": "lane:shopdb-v2" }
  ]
}
```

### `live`

```json
{
  "title": "Active Workstream Items",
  "blocks": [
    { "kind": "live", "title": "Live work", "scope": "lane:shopdb-v2" }
  ]
}
```

### `progress`

Accepts either host-bound `steps` referencing `items` under a `scope`, or inline `steps` with `state` (`todo`, `pending`, `working`, `waiting`, `blocked`, `failed`, `done`, `skipped`, or `stopped`) and optional `done`/`total`/`text`:

```json
{
  "title": "Migration Progress",
  "blocks": [
    {
      "kind": "progress",
      "title": "Rollout stages",
      "steps": [
        { "label": "Schema", "state": "done", "done": 3, "total": 3 },
        { "label": "Backfill", "state": "working", "done": 2, "total": 4 },
        { "label": "Approval", "state": "waiting", "text": "Waiting on verifier pick" },
        { "label": "Cutover", "state": "todo", "done": 0, "total": 2 }
      ]
    }
  ]
}
```

### `path`

Renders either host-bound milestone columns (when steps reference `items` or `orders`) or a numbered inline walkthrough with prose, optional `state` (`todo`, `pending`, `working`, `waiting`, `blocked`, `failed`, `done`, `skipped`, or `stopped`), and optional `image` per step:

```json
{
  "title": "Try the WAL Verifier Locally",
  "blocks": [
    {
      "kind": "path",
      "title": "Try it in three steps",
      "steps": [
        { "label": "Run the Verus proof suite", "state": "done", "text": "Run `cargo verus verify --crate wal_core`." },
        { "label": "Replay the v1 crash fixture", "state": "working", "text": "Confirm byte-identical recovery.", "image": { "src": "./metrics.png", "alt": "Verification dashboard" } },
        { "label": "Enable the CI gate", "state": "todo", "text": "Turn on `wal_v2_gate` after staging passes." }
      ]
    }
  ]
}
```

### `timeline`

Renders either host-fed `moments` under a `scope` or inline dated `events` (`{ at, text, kind?, detail?, tone?, url? }`, with `tone`: `plain`, `info`, `good`, `warn`, or `bad`):

```json
{
  "title": "Rollout Log",
  "blocks": [
    {
      "kind": "timeline",
      "title": "Key milestones",
      "events": [
        { "at": "2026-12-16", "kind": "live", "tone": "good", "text": "Staging replay clean at 38ms p99 across 120k writes" },
        { "at": "2026-12-15", "kind": "deploy", "tone": "info", "text": "Started 50% canary replay on staging-1" },
        { "at": "2026-12-14", "kind": "merged", "tone": "good", "text": "shop#9801: Extract pure WAL state machine", "url": "https://github.com/acme/shop/pull/9801" },
        { "at": "2026-12-12", "kind": "failed", "tone": "warn", "detail": "Kani", "text": "Bounded queue unwind timed out after 10 minutes" }
      ]
    }
  ]
}
```

### `run`

Renders an agent run's final answer as open-by-default markdown (or a `Job` run as a one-line verdict plus its raw output tail in a collapsed `<pre>`), produced records and PRs as links with repo paths and folded inline record bodies, a collapsed narrated tool-call transcript loaded lazily through `el.loadSteps` (refetching from the loaded count on host frame updates while the run is working and the fold is open), primary facts below, and `tokens` and `attach` behind a collapsed `Details` toggle. Accepts either bound rows (`{ "kind": "run", "run": "run-1092", "scope": "lane:shopdb-v2" }`) or inline fields:

```json
{
  "title": "Run Output · run-1092",
  "blocks": [
    {
      "kind": "run",
      "run": "run-1092",
      "title": "Formal verification tooling study",
      "role": "Operator",
      "status": "done",
      "started": "2026-12-07T18:02:00Z",
      "finished": "2026-12-07T18:19:00Z",
      "result": "I wrote the record to `~/notes/shopdb-v2/research/RS-tooling-fv.md`.\n\nRecommend **Verus** for the pure I/O-free ShopDB WAL and MVCC core.\n\n- Proved monotonicity and crash-recovery invariants in `4.2s`.\n- Zero runtime overhead in production builds.\n- Keep Kani only for small FFI boundary harnesses.",
      "produced": [
        {
          "kind": "record",
          "title": "RS-tooling-fv.md",
          "path": "context/shopdb-v2/research/RS-tooling-fv.md",
          "url": "https://github.com/acme/shop-docs/pull/522",
          "body": "### Recommendation\nAdopt Verus on pure Rust modules under `crates/shopdb/src/core/`.\n\n- Keep async I/O outside verified state transitions.\n- Gate `wal_core` and `mvcc_lock` in CI."
        },
        {
          "kind": "pr",
          "title": "shop#9801",
          "path": "crates/shopdb/src/wal_core.rs",
          "url": "https://github.com/acme/shop/pull/9801"
        }
      ],
      "has_steps": true,
      "step_count": 3,
      "dollars": 1.84,
      "model": "claude-opus-5-5",
      "host": "build-mac-1",
      "tokens": { "input": 142800, "output": 11420, "cached": 98400 }
    }
  ]
}
```

### `custom`

```json
{
  "title": "Interactive Budget Simulator",
  "blocks": [
    {
      "kind": "custom",
      "title": "Live scope widget",
      "scope": "ask:ask-1072",
      "height": 150,
      "html": "<div id=\"app\" data-kit-component=\"custom\"></div>",
      "css": ".wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px;border:1px solid var(--line);border-radius:10px;background:#fff}",
      "code": "const root = document.getElementById(\"app\"); kit.live((rows) => { const tasks = rows.tasks || []; const done = tasks.filter((t) => t.state === \"done\").length; kit.patch(root, `<div class=\"wrap\" data-key=\"sim\">${kit.ring(done, tasks.length, \"tasks\")}<div><strong>${done} of ${tasks.length} complete</strong><p style=\"margin:4px 0 0;color:var(--muted);font-size:12px\">Rendered inside an opaque sandboxed iframe.</p></div><button class=\"kit-btn primary\" data-kit-answer=\"dec-401\" data-label=\"Adopt Verus\">Approve Verus</button></div>`); });"
    }
  ]
}
```

## Dependencies

All built bundles (`dist/cc-page.js`, `dist/arch-map.js`, `dist/system-map.js`, `dist/disclosure-card.js`) carry zero runtime imports. Packages in `dependencies` serve only validation, screenshot gating, and gallery Mermaid rendering. The `shadcn/ui` components and theme tokens are vendored source files under `src/shadcn/` (not an npm package), while the React, Radix UI, `class-variance-authority`, `cn`, and Tailwind CSS v4 packages stay in `devDependencies` and feed exclusively into `dist/disclosure-card.js`.

| Package | Role | Justification |
| --- | --- | --- |
| `ajv` | Schema validation (`validatePageDoc`, `cc-ui validate`, `cc-ui shot`) | Official Draft 2020-12 JSON Schema validator used to verify every document before render. |
| `mermaid` | Offline Mermaid rendering in `cc-ui shot` and the gallery (`scripts/gallery.ts`) | Supplies `mermaid/dist/mermaid.min.js` as the built-in `visualRenderer` without adding any runtime dependency to `dist/cc-page.js`. |
| `playwright-core` | Headless browser control (`cc-ui shot`, render tests) | Drives an already-installed Chrome/Chromium binary without bundling a browser download. |
| `react`, `react-dom` (dev) | Bundled into `dist/disclosure-card.js` | Required runtime for the vendored `shadcn/ui` React components under `src/shadcn/ui/`; bundled only into `dist/disclosure-card.js`. |
| `radix-ui` (dev) | Bundled into `dist/disclosure-card.js` | Radix UI `Collapsible` and `Slot` primitives used by `src/shadcn/ui/collapsible.tsx` and `src/shadcn/ui/button.tsx` (tree-shaken by `Bun.build`). |
| `class-variance-authority`, `cn` (dev) | Bundled into `dist/disclosure-card.js` | Variant and Tailwind class-merge helpers imported by the vendored `src/shadcn/ui/card.tsx` and `src/shadcn/ui/button.tsx` components. |
| `tailwindcss`, `@tailwindcss/cli` (dev) | Build-time CSS compilation (`scripts/build.ts`) | Compiles `src/shadcn/styles.css` into shadow-local minified CSS at build time so `dist/disclosure-card.js` ships static styles with no runtime CSS engine, no `document.head` mutations, and no external requests. |
| `@types/react`, `@types/react-dom` (dev) | Type checking (`bun run typecheck`) | React types for `src/shadcn/**/*.tsx`; omitted from `dist/types/disclosure-card.d.ts` so consumers need no React types. |
| `typescript` (dev) | Type checking (`bun run typecheck`) | Static verification of the schema, renderer, and CLI types. |
| `@types/bun` (dev) | Bun runtime types | Types for `Bun.build`, `Bun.serve`, and `bun:test`. |

## Development

```bash
bun install
bun run typecheck
bun run build
bun run gallery
bun test
```
