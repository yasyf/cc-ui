import * as React from "react";
import { cn } from "cn";
import { AgentBranches } from "../../pieces/agent-branches/index.tsx";
import { AgentCrew } from "../../pieces/agent-crew/index.tsx";
import { AgentGroup } from "../../pieces/agent-group/index.tsx";
import { AgentLanes, type AgentLane } from "../../pieces/agent-lanes/index.tsx";
import {
  AgentSequence,
  formatSequenceOutcomeLine,
} from "../../pieces/agent-sequence/index.tsx";
import { AgentStatusBadge, Badge } from "../../pieces/agent-shared/index.tsx";
import { AgentTaskCard } from "../../pieces/agent-task-card/index.tsx";
import {
  AgentTree,
  collectBranchIds,
  type AgentTreeNode,
} from "../../pieces/agent-tree/index.tsx";
import { FanOutGrid } from "../../pieces/fan-out-grid/index.tsx";
import { MultiAgentRun } from "../../pieces/multi-agent-run/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  COORDINATOR_SUMMARY,
  COORDINATOR_TREE_NODES,
  ORCHARD_QUEUED_TASKS,
  PRACTICE_BANNER_TEXT,
  SNAPSHOT_TIME,
  T14_LANES_SNAPSHOT,
  T14_MULTI_AGENT_EVENTS,
  T14_MULTI_AGENT_LEADS,
  T14_REPLAY_AS_OF,
  T14_SUMMARY,
  T14_TASK_CARD_DATA,
  T14_V1_SEQUENCE_ACTOR,
  T14_V1_SEQUENCE_CALLS,
  T15_BRANCH_LANES,
  T15_CREW_LEAD,
  T15_CREW_MEMBERS,
  T15_FAN_OUT_ITEMS,
  T15_GROUP_WORKERS,
  T15_SPLIT_AT,
  T15_SUMMARY,
  T15_WORKER_ROWS,
} from "./data.ts";

export type OrchardStepId =
  | "t15-tree-group"
  | "t15-grid-branches"
  | "t15-crew"
  | "t14-replay"
  | "t14-lanes-card";

export interface OrchardStepMeta {
  id: OrchardStepId;
  shortLabel: string;
  title: string;
  track: "T-15" | "T-14";
}

export const ORCHARD_STEPS: readonly OrchardStepMeta[] = [
  {
    id: "t15-tree-group",
    shortLabel: "1. Tree & group",
    title: "Coordinator tree & T-15 worker group",
    track: "T-15",
  },
  {
    id: "t15-grid-branches",
    shortLabel: "2. Grid & branches",
    title: "T-15 parallel grid & join branches",
    track: "T-15",
  },
  {
    id: "t15-crew",
    shortLabel: "3. Crew",
    title: "T-15 crew & S5 attempt 2",
    track: "T-15",
  },
  {
    id: "t14-replay",
    shortLabel: "4. T-14 replay",
    title: "Separate task T-14 map labels replay",
    track: "T-14",
  },
  {
    id: "t14-lanes-card",
    shortLabel: "5. Lanes & card",
    title: "6:45 AM lanes & 8 AM completed T-14 card",
    track: "T-14",
  },
];

export interface OrchardPracticeState {
  step: OrchardStepId;
  treeSelectedId: string | null;
  gridSelectedId: string | null;
  branchSelectedId: string | null;
  crewSelectedId: string | null;
  selectedLaneTaskId: string | null;
  taskCardOpen: boolean;
  announcement: string;
}

export interface OrchardPracticeAppProps {
  initialStep?: OrchardStepId;
  resetSignal?: number;
  externalStep?: { step: OrchardStepId; seq: number } | null;
  onStateChange?: (state: OrchardPracticeState) => void;
}

const DEFAULT_ANNOUNCEMENT =
  "8 AM overview: T-15 S6 Bay C export failed at 3:40 AM, and T-15 S5 attempt 2 is still running run_tests since 6:30 AM.";

const INITIAL_TREE_EXPANDED = collectBranchIds(COORDINATOR_TREE_NODES);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

const REVEAL_PADDING_PX = 12;
const FOCUS_RING_MARGIN_PX = 4;
const SHORT_VIEWPORT_HEIGHT_PX = 800;

type RevealRequest =
  | { kind: "fan-out-detail"; workerId: string; focusHide: boolean }
  | { kind: "branch-detail"; workerId: string; focusHide: boolean }
  | { kind: "crew-member"; memberId: string }
  | { kind: "task-card"; fromKeyboard: boolean }
  | { kind: "sequence" }
  | { kind: "t14-replay" }
  | { kind: "stage-top" };

type PendingReveal = RevealRequest & { seq: number };

function rangeScrollBounds(
  topRect: DOMRect,
  bottomRect: DOMRect,
  win: Window,
  edgeMargin: number,
): { minTop: number; maxTop: number } {
  return {
    minTop: Math.max(
      0,
      Math.ceil(win.scrollY + bottomRect.bottom + edgeMargin - win.innerHeight),
    ),
    maxTop: Math.floor(win.scrollY + topRect.top - edgeMargin),
  };
}

function revealRangeInView(
  topEl: HTMLElement,
  bottomEl: HTMLElement = topEl,
  edgeMargin = 0,
): void {
  const win = topEl.ownerDocument.defaultView;
  if (!win) return;
  const topRect = topEl.getBoundingClientRect();
  const bottomRect = bottomEl.getBoundingClientRect();
  if (topRect.height <= 0 && bottomRect.height <= 0) return;
  const vh = win.innerHeight;
  if (topRect.top >= edgeMargin && bottomRect.bottom <= vh - edgeMargin) return;
  const span = bottomRect.bottom - topRect.top;
  const pad =
    span <= vh
      ? Math.min(REVEAL_PADDING_PX, Math.max(0, Math.floor((vh - span) / 2)))
      : REVEAL_PADDING_PX;
  let targetTop = Math.max(
    0,
    Math.floor(win.scrollY + topRect.top - pad),
  );
  const { minTop, maxTop } = rangeScrollBounds(
    topRect,
    bottomRect,
    win,
    edgeMargin,
  );
  if (minTop <= maxTop) {
    targetTop = Math.min(maxTop, Math.max(minTop, targetTop));
  }
  win.scrollTo({ top: targetTop, left: win.scrollX, behavior: "instant" });
}

function revealDetailInView(
  detail: HTMLElement,
  tile: HTMLElement | null,
  actionBar: HTMLElement | null,
  focusHide: boolean,
  focusHideOnShort = false,
): void {
  const win = detail.ownerDocument.defaultView;
  if (!win) return;
  const vh = win.innerHeight;
  const detailRect = detail.getBoundingClientRect();
  const rawTileRect = tile?.getBoundingClientRect() ?? null;
  const validTile =
    tile && rawTileRect && rawTileRect.height > 0 && rawTileRect.top <= detailRect.top
      ? { el: tile, rect: rawTileRect }
      : null;
  const rawActionRect = actionBar?.getBoundingClientRect() ?? null;
  const validAction =
    actionBar && rawActionRect && rawActionRect.height > 0
      ? { el: actionBar, rect: rawActionRect }
      : null;
  const hideBtn = detail.querySelector<HTMLButtonElement>(
    "button[data-hide-detail]",
  );

  if (
    validTile &&
    validAction &&
    validAction.rect.bottom - validTile.rect.top <= vh - 2
  ) {
    revealRangeInView(validTile.el, validAction.el);
  } else if (
    validAction &&
    validAction.rect.bottom - detailRect.top <= vh - 2
  ) {
    revealRangeInView(detail, validAction.el);
  } else if (validTile && detailRect.bottom - validTile.rect.top <= vh - 2) {
    revealRangeInView(validTile.el, detail);
  } else {
    revealRangeInView(detail);
  }

  const tileRectAfter = validTile?.el.getBoundingClientRect() ?? null;
  const tileVisibleAfter =
    tileRectAfter !== null &&
    tileRectAfter.top >= -1 &&
    tileRectAfter.bottom <= vh + 1;

  if (
    focusHide ||
    (focusHideOnShort && vh < SHORT_VIEWPORT_HEIGHT_PX) ||
    (validTile !== null && !tileVisibleAfter)
  ) {
    (hideBtn ?? tile)?.focus({ preventScroll: true });
  }
}

function revealReplayInView(wrap: HTMLElement): void {
  const win = wrap.ownerDocument.defaultView;
  if (!win) return;
  const card = wrap.querySelector<HTMLElement>(
    '[data-piece="multi-agent-run"]',
  );
  const leads = card?.querySelector<HTMLElement>(
    '[data-slot="multi-agent-run-leads"]',
  );
  const controls = card?.querySelector<HTMLElement>(
    '[data-slot="multi-agent-run-controls"]',
  );
  const log = card?.querySelector<HTMLElement>(
    '[data-slot="multi-agent-run-log"]',
  );
  const bottomEl = log ?? controls ?? card;
  if (!bottomEl) return;
  const bottomRect = bottomEl.getBoundingClientRect();
  const maxSpan = win.innerHeight - REVEAL_PADDING_PX * 2;
  const candidates = [card, leads, controls].filter(
    (el): el is HTMLElement => el !== null && el !== undefined,
  );
  let anchor: HTMLElement = controls ?? card ?? bottomEl;
  for (const candidate of candidates) {
    if (bottomRect.bottom - candidate.getBoundingClientRect().top <= maxSpan) {
      anchor = candidate;
      break;
    }
  }
  revealRangeInView(anchor, bottomEl);
  card
    ?.querySelector<HTMLButtonElement>("button[data-multi-agent-run-next]")
    ?.focus({ preventScroll: true });
}

function scrollLogEventIntoView(wrap: HTMLElement, eventId: string): void {
  const log = wrap.querySelector<HTMLElement>(
    '[data-slot="multi-agent-run-log"]',
  );
  if (!log) return;
  const target = Array.from(
    log.querySelectorAll<HTMLElement>('[data-slot="multi-agent-run-event"]'),
  ).find((el) => el.getAttribute("data-event-id") === eventId);
  if (!target) return;
  const logRect = log.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const viewTop = logRect.top + log.clientTop;
  const viewBottom = viewTop + log.clientHeight;
  if (targetRect.height >= log.clientHeight || targetRect.top < viewTop) {
    log.scrollTop += Math.round(targetRect.top - viewTop);
  } else if (targetRect.bottom > viewBottom) {
    log.scrollTop += Math.ceil(targetRect.bottom - viewBottom);
  }
}

export function OrchardPracticeApp({
  initialStep = "t15-tree-group",
  resetSignal = 0,
  externalStep = null,
  onStateChange,
}: OrchardPracticeAppProps) {
  const [step, setStep] = React.useState<OrchardStepId>(initialStep);
  const [resetEpoch, setResetEpoch] = React.useState<number>(0);
  const [gridJumpEpoch, setGridJumpEpoch] = React.useState<number>(0);
  const [branchJumpEpoch, setBranchJumpEpoch] = React.useState<number>(0);

  const [treeExpandedIds, setTreeExpandedIds] = React.useState<string[]>(
    () => [...INITIAL_TREE_EXPANDED],
  );
  const [treeSelectedId, setTreeSelectedId] = React.useState<string | null>(null);
  const [gridSelectedId, setGridSelectedId] = React.useState<string | null>(null);
  const [branchSelectedId, setBranchSelectedId] = React.useState<string | null>(null);
  const [crewSelectedId, setCrewSelectedId] = React.useState<string | null>(null);
  const [selectedLaneTaskId, setSelectedLaneTaskId] = React.useState<string | null>(null);
  const [taskCardOpen, setTaskCardOpen] = React.useState<boolean>(false);
  const [announcement, setAnnouncement] = React.useState<string>(DEFAULT_ANNOUNCEMENT);
  const [pendingReveal, setPendingReveal] = React.useState<PendingReveal | null>(null);
  const [pendingReplayEvent, setPendingReplayEvent] = React.useState<{
    id: string;
    seq: number;
  } | null>(null);

  const stageRef = React.useRef<HTMLElement | null>(null);
  const treeWrapRef = React.useRef<HTMLDivElement | null>(null);
  const crewWrapRef = React.useRef<HTMLDivElement | null>(null);
  const lanesWrapRef = React.useRef<HTMLDivElement | null>(null);
  const revealSeqRef = React.useRef<number>(0);
  const replayEventSeqRef = React.useRef<number>(0);
  const laneKeyboardClickRef = React.useRef<boolean>(false);
  const lastExternalResetRef = React.useRef<number>(resetSignal);
  const lastExternalStepSeqRef = React.useRef<number>(externalStep?.seq ?? 0);

  const requestReveal = React.useCallback((target: RevealRequest) => {
    revealSeqRef.current += 1;
    setPendingReveal({ ...target, seq: revealSeqRef.current });
  }, []);

  const resetAll = React.useCallback(
    (message = "Practice reset to the 8 AM overview.") => {
      setStep(initialStep);
      setTreeExpandedIds([...INITIAL_TREE_EXPANDED]);
      setTreeSelectedId(null);
      setGridSelectedId(null);
      setBranchSelectedId(null);
      setCrewSelectedId(null);
      setSelectedLaneTaskId(null);
      setTaskCardOpen(false);
      setPendingReveal(null);
      setPendingReplayEvent(null);
      setResetEpoch((n) => n + 1);
      setAnnouncement(message);
    },
    [initialStep],
  );

  React.useEffect(() => {
    if (resetSignal !== lastExternalResetRef.current) {
      lastExternalResetRef.current = resetSignal;
      resetAll();
    }
  }, [resetSignal, resetAll]);

  React.useEffect(() => {
    if (externalStep && externalStep.seq !== lastExternalStepSeqRef.current) {
      lastExternalStepSeqRef.current = externalStep.seq;
      const meta = ORCHARD_STEPS.find((s) => s.id === externalStep.step);
      setStep(externalStep.step);
      if (meta) {
        setAnnouncement(`Opened ${meta.title}.`);
      }
    }
  }, [externalStep]);

  React.useEffect(() => {
    onStateChange?.({
      step,
      treeSelectedId,
      gridSelectedId,
      branchSelectedId,
      crewSelectedId,
      selectedLaneTaskId,
      taskCardOpen,
      announcement,
    });
  }, [
    announcement,
    branchSelectedId,
    crewSelectedId,
    gridSelectedId,
    onStateChange,
    selectedLaneTaskId,
    step,
    taskCardOpen,
    treeSelectedId,
  ]);

  const stepIndex = ORCHARD_STEPS.findIndex((entry) => entry.id === step);
  const currentStepMeta = ORCHARD_STEPS[stepIndex] ?? ORCHARD_STEPS[0]!;
  const isFirstStep = stepIndex <= 0;
  const isLastStep = stepIndex >= ORCHARD_STEPS.length - 1;

  const goToStep = React.useCallback((target: OrchardStepId, note?: string) => {
    const meta = ORCHARD_STEPS.find((entry) => entry.id === target);
    setStep(target);
    setAnnouncement(note ?? (meta ? `Opened ${meta.title}.` : `Opened ${target}.`));
  }, []);

  const handleBack = React.useCallback(() => {
    if (isFirstStep) return;
    const prev = ORCHARD_STEPS[stepIndex - 1];
    if (prev) goToStep(prev.id, `Back to ${prev.title}.`);
  }, [goToStep, isFirstStep, stepIndex]);

  const handleNext = React.useCallback(() => {
    if (isLastStep) return;
    const next = ORCHARD_STEPS[stepIndex + 1];
    if (next) goToStep(next.id, `Next: ${next.title}.`);
  }, [goToStep, isLastStep, stepIndex]);

  const jumpToFailedS6 = React.useCallback(() => {
    setStep("t15-grid-branches");
    setGridSelectedId("S6");
    setBranchSelectedId(null);
    setGridJumpEpoch((n) => n + 1);
    setAnnouncement(
      "Opened T-15 parallel grid with S6 selected: Bay C export failed at 3:40 AM.",
    );
    requestReveal({ kind: "fan-out-detail", workerId: "S6", focusHide: true });
  }, [requestReveal]);

  const jumpToRunningS5 = React.useCallback(() => {
    setStep("t15-grid-branches");
    setBranchSelectedId("S5");
    setGridSelectedId(null);
    setBranchJumpEpoch((n) => n + 1);
    setAnnouncement(
      "Opened T-15 branches with S5 selected: attempt 2 running run_tests since 6:30 AM; join waits on S5.",
    );
    requestReveal({ kind: "branch-detail", workerId: "S5", focusHide: true });
  }, [requestReveal]);

  const jumpToCrewWorker = React.useCallback(
    (workerId: string) => {
      const key = workerId.toLowerCase();
      const row = T15_WORKER_ROWS.find((w) => w.key === key || w.id === workerId);
      setStep("t15-crew");
      setCrewSelectedId(key);
      setAnnouncement(
        row?.id === "S5"
          ? "Opened T-15 crew with S5 selected: attempt 2 running run_tests since 6:30 AM, output not kept."
          : `Opened T-15 crew with ${row?.id ?? workerId} selected.`,
      );
      requestReveal({ kind: "crew-member", memberId: key });
    },
    [requestReveal],
  );

  const jumpToSeparateT14 = React.useCallback(() => {
    setStep("t14-replay");
    setAnnouncement(
      "Opened separate task T-14 map labels replay (completed before 8 AM; unrelated to T-15 S6).",
    );
    requestReveal({ kind: "t14-replay" });
  }, [requestReveal]);

  const jumpToStep = React.useCallback(
    (target: OrchardStepId) => {
      goToStep(target);
      requestReveal({ kind: "stage-top" });
    },
    [goToStep, requestReveal],
  );

  useIsomorphicLayoutEffect(() => {
    if (!pendingReveal) return;
    const stage = stageRef.current;
    if (!stage) return;
    const q = (sel: string) => stage.querySelector<HTMLElement>(sel);
    const actionBar = q('[data-slot="demo-selection-result"]');
    const findByAttr = (prefix: string, attr: string, value: string) =>
      Array.from(stage.querySelectorAll<HTMLElement>(`${prefix}[${attr}]`)).find(
        (el) => el.getAttribute(attr) === value,
      ) ?? null;
    if (
      pendingReveal.kind === "fan-out-detail" ||
      pendingReveal.kind === "branch-detail"
    ) {
      const isBranch = pendingReveal.kind === "branch-detail";
      const scope = isBranch
        ? '[data-piece="agent-branches"]'
        : '[data-piece="fan-out-grid"]';
      const prefix = isBranch ? "branch" : "fan-out";
      const detail = q(`${scope} [data-slot="${prefix}-detail"]`);
      const tile = findByAttr(
        `${scope} button`,
        `data-${prefix}-id`,
        pendingReveal.workerId,
      );
      if (detail) {
        revealDetailInView(
          detail,
          tile,
          actionBar,
          pendingReveal.focusHide,
          isBranch,
        );
      }
    } else if (pendingReveal.kind === "crew-member") {
      const member = findByAttr(
        '[data-piece="agent-crew"] ',
        "data-member-id",
        pendingReveal.memberId,
      );
      if (member) {
        revealRangeInView(member);
        const trigger = member.querySelector<HTMLButtonElement>(
          "button[data-agent-crew-member]",
        );
        if (trigger) {
          revealRangeInView(trigger);
          trigger.focus({ preventScroll: true });
        }
      }
    } else if (pendingReveal.kind === "task-card") {
      const card = q('[data-piece="agent-task-card"]');
      const trigger = q("button[data-task-history-trigger]");
      if (card && trigger) {
        const builder = q('button[data-lane-trigger="builder"]');
        const win = card.ownerDocument.defaultView;
        const bRect = builder?.getBoundingClientRect();
        const fitBounds =
          win && builder && bRect && bRect.height > 0
            ? rangeScrollBounds(
                bRect,
                trigger.getBoundingClientRect(),
                win,
                FOCUS_RING_MARGIN_PX,
              )
            : null;
        if (builder && fitBounds && fitBounds.minTop <= fitBounds.maxTop) {
          revealRangeInView(builder, trigger, FOCUS_RING_MARGIN_PX);
        } else {
          revealRangeInView(card, trigger, FOCUS_RING_MARGIN_PX);
          if (
            builder &&
            (builder.matches(":focus-visible") ||
              (pendingReveal.fromKeyboard && builder.matches(":focus")))
          ) {
            trigger.focus({ preventScroll: true });
          }
        }
      }
    } else if (pendingReveal.kind === "sequence") {
      const trigger = q('button[data-sequence-step][data-selected="true"]');
      const outcome = q('[data-slot="sequence-detail-outcome"]');
      if (trigger && outcome) {
        revealRangeInView(trigger, outcome);
      }
    } else if (pendingReveal.kind === "t14-replay") {
      revealReplayInView(stage);
    } else if (pendingReveal.kind === "stage-top") {
      const first = stage.firstElementChild as HTMLElement | null;
      if (first) {
        revealRangeInView(first);
        const target = first.querySelector<HTMLButtonElement>(
          'button:not([disabled]):not([tabindex="-1"])',
        );
        if (target) {
          revealRangeInView(target);
          target.focus({ preventScroll: true });
        }
      }
    }
  }, [pendingReveal]);

  useIsomorphicLayoutEffect(() => {
    if (!pendingReplayEvent) return;
    const stage = stageRef.current;
    if (!stage) return;
    scrollLogEventIntoView(stage, pendingReplayEvent.id);
  }, [pendingReplayEvent]);

  const handleTreeSelect = React.useCallback((node: AgentTreeNode) => {
    setTreeSelectedId(node.id);
    if (node.id === "t-15-s6") {
      setAnnouncement(
        "Selected T-15 S6: Bay C export failed at 3:40 AM ($0.60 initial attempt).",
      );
    } else if (node.id === "t-15-s5") {
      setAnnouncement(
        "Selected T-15 S5: attempt 2 running run_tests since 6:30 AM; output not kept; retry cost unknown.",
      );
    } else if (node.id === "t-14") {
      setAnnouncement(
        `Selected separate task T-14 map labels: ${T14_SUMMARY.totalDuration}, ${T14_SUMMARY.totalCost}, ${T14_SUMMARY.reworkCount} rework; unrelated to T-15 S6.`,
      );
    } else if (node.id === "t-15") {
      setAnnouncement(
        `Selected T-15 Compare chart libraries: ${T15_SUMMARY.recordedRunCount} initial attempts at ${T15_SUMMARY.initialAttemptCost} (${T15_SUMMARY.totalCost}); retry cost unknown.`,
      );
    } else {
      setAnnouncement(
        `Selected Coordinator: ${COORDINATOR_SUMMARY.runCount} runs, ${COORDINATOR_SUMMARY.totalCost} across T-15 and separate task T-14.`,
      );
    }
  }, []);

  const handleTreeKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape" && treeSelectedId !== null) {
        event.preventDefault();
        const prev = treeSelectedId;
        setTreeSelectedId(null);
        setAnnouncement("Cleared tree selection; focus returned to tree node.");
        treeWrapRef.current
          ?.querySelector<HTMLButtonElement>(`button[data-agent-tree-node="${prev}"]`)
          ?.focus();
      }
    },
    [treeSelectedId],
  );

  const handleCrewKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape" && crewSelectedId !== null) {
        event.preventDefault();
        const prev = crewSelectedId;
        setCrewSelectedId(null);
        setAnnouncement(
          `Closed ${prev.toUpperCase()} crew details; focus returned to ${prev.toUpperCase()}.`,
        );
        crewWrapRef.current
          ?.querySelector<HTMLButtonElement>(
            `button[data-agent-crew-member="${prev}"]`,
          )
          ?.focus();
      }
    },
    [crewSelectedId],
  );

  const handleLanesKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key !== "Escape") return;
      if (selectedLaneTaskId === "T-14" && taskCardOpen) {
        event.preventDefault();
        setTaskCardOpen(false);
        setAnnouncement(
          "Collapsed T-14 completed history; focus returned to history button.",
        );
        lanesWrapRef.current
          ?.querySelector<HTMLButtonElement>(
            'button[data-task-history-trigger="T-14"]',
          )
          ?.focus();
        return;
      }
      if (selectedLaneTaskId !== null) {
        event.preventDefault();
        const laneId = selectedLaneTaskId === "T-14" ? "builder" : "researcher";
        setSelectedLaneTaskId(null);
        setTaskCardOpen(false);
        setAnnouncement(
          `Closed ${selectedLaneTaskId} drill-down; focus returned to ${laneId} lane.`,
        );
        lanesWrapRef.current
          ?.querySelector<HTMLButtonElement>(`button[data-lane-trigger="${laneId}"]`)
          ?.focus();
      }
    },
    [selectedLaneTaskId, taskCardOpen],
  );

  const handleLaneSelect = React.useCallback((taskId: string, lane: AgentLane) => {
    const fromKeyboard = laneKeyboardClickRef.current;
    laneKeyboardClickRef.current = false;
    if (taskId === "T-14" && selectedLaneTaskId === "T-14") {
      if (!taskCardOpen) return;
      setTaskCardOpen(false);
      setAnnouncement("Collapsed T-14 completed history.");
      requestReveal({ kind: "task-card", fromKeyboard });
      return;
    }
    setSelectedLaneTaskId(taskId);
    setTaskCardOpen(false);
    if (taskId === "T-14") {
      setAnnouncement(
        `Opened T-14 map labels completed task card as of ${SNAPSHOT_TIME} (${T14_SUMMARY.totalDuration} · ${T14_SUMMARY.totalCost} · ${T14_SUMMARY.reworkCount} rework).`,
      );
      requestReveal({ kind: "task-card", fromKeyboard });
    } else {
      setAnnouncement(
        `Selected ${lane.role} lane on separate task T-15 Compare chart libraries (unrelated to T-14 rework).`,
      );
    }
  }, [requestReveal, selectedLaneTaskId, taskCardOpen]);

  const renderTreeDrilldown = () => {
    if (!treeSelectedId) {
      return (
        <div
          data-slot="demo-selection-result"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3.5 py-2.5 text-sm"
        >
          <p className="m-0 min-w-0 break-words text-muted-foreground">
            Select any node in the Coordinator tree to inspect its linked drill-down, or expand{" "}
            <span className="font-medium text-foreground">T-15 · 6 workers</span> below.
          </p>
        </div>
      );
    }

    if (treeSelectedId === "t-15-s6") {
      return (
        <div
          data-slot="demo-selection-result"
          className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/5 px-3.5 py-3 text-sm"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="m-0 font-semibold text-foreground">
              T-15 · S6 Bay C export failed at 3:40 AM
            </p>
            <p className="m-0 text-xs text-muted-foreground">
              Initial attempt $0.60. Part of T-15 Compare chart libraries only — separate from T-14 map labels.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-demo-drilldown-action="open-s6-grid"
            onClick={jumpToFailedS6}
            className="shrink-0 cursor-pointer"
          >
            Inspect S6 in grid
          </Button>
        </div>
      );
    }

    if (treeSelectedId === "t-15-s5") {
      return (
        <div
          data-slot="demo-selection-result"
          className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-3.5 py-3 text-sm"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="m-0 font-semibold text-foreground">
              T-15 · S5 attempt 2 running run_tests since 6:30 AM
            </p>
            <p className="m-0 text-xs text-muted-foreground">
              Join waits on S5. Output not kept; retry cost unknown (initial attempt $0.60).
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-demo-drilldown-action="open-s5-crew"
            onClick={() => jumpToCrewWorker("S5")}
            className="shrink-0 cursor-pointer"
          >
            Inspect S5 in crew
          </Button>
        </div>
      );
    }

    if (treeSelectedId === "t-14") {
      return (
        <div
          data-slot="demo-selection-result"
          className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-3.5 py-3 text-sm"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="m-0 font-semibold text-foreground">
              Separate task: T-14 map labels ({T14_SUMMARY.totalDuration} · {T14_SUMMARY.totalCost} ·{" "}
              {T14_SUMMARY.reworkCount} rework)
            </p>
            <p className="m-0 text-xs text-muted-foreground">
              Completed before {SNAPSHOT_TIME} after V1 sent back “label still overlaps at 390 px”. Unrelated to T-15 S6.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-demo-drilldown-action="open-t14-replay"
            onClick={jumpToSeparateT14}
            className="shrink-0 cursor-pointer"
          >
            Open T-14 replay
          </Button>
        </div>
      );
    }

    return (
      <div
        data-slot="demo-selection-result"
        className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 px-3.5 py-3 text-sm"
      >
        <div className="min-w-0 space-y-0.5">
          <p className="m-0 font-semibold text-foreground">
            {treeSelectedId === "t-15"
              ? `T-15 Compare chart libraries · ${T15_SUMMARY.recordedRunCount} runs · ${T15_SUMMARY.totalCost}`
              : `Coordinator · ${COORDINATOR_SUMMARY.runCount} runs · ${COORDINATOR_SUMMARY.totalCost}`}
          </p>
          <p className="m-0 text-xs text-muted-foreground">
            Six initial T-15 attempts at {T15_SUMMARY.initialAttemptCost}; S5 retry cost unknown. T-14 is tracked separately ({T14_SUMMARY.runCount} runs · {T14_SUMMARY.totalCost}).
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-demo-drilldown-action="open-t15-grid"
          onClick={() => jumpToStep("t15-grid-branches")}
          className="shrink-0 cursor-pointer"
        >
          Open T-15 grid &amp; branches
        </Button>
      </div>
    );
  };

  const activeParallelWorkerId = gridSelectedId ?? branchSelectedId;
  const activeParallelWorker = activeParallelWorkerId
    ? T15_WORKER_ROWS.find((w) => w.id === activeParallelWorkerId) ?? null
    : null;

  const activeCrewWorker = crewSelectedId
    ? T15_WORKER_ROWS.find((w) => w.key === crewSelectedId) ?? null
    : null;

  const parallelSelectionResult = (
    <div
      data-slot="demo-selection-result"
      className={cn(
        "flex min-w-0 flex-wrap items-center justify-between rounded-lg border bg-muted/30 text-sm",
        activeParallelWorker
          ? "gap-x-3 gap-y-1 px-3 py-1.5 sm:gap-y-1.5 sm:px-3.5 sm:py-2.5"
          : "gap-3 px-3.5 py-3",
      )}
    >
      {activeParallelWorker ? (
        <>
          <div className="min-w-0 space-y-0.5">
            <p className="m-0 font-semibold text-foreground">
              {`${activeParallelWorker.id} · ${activeParallelWorker.label}`}
            </p>
            <p className="m-0 hidden text-xs text-muted-foreground sm:block">
              {activeParallelWorker.detail}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-demo-drilldown-action={`open-crew-${activeParallelWorker.key}`}
            onClick={() => jumpToCrewWorker(activeParallelWorker.id)}
            className="shrink-0 cursor-pointer"
          >
            {`Inspect ${activeParallelWorker.id} in crew`}
          </Button>
        </>
      ) : (
        <p className="m-0 min-w-0 break-words text-muted-foreground">
          Select any worker tile or branch lane above to inspect its status, or press{" "}
          <span className="font-medium text-foreground">Next</span> for the T-15 crew view.
        </p>
      )}
    </div>
  );

  return (
    <div
      data-orchard-practice-app=""
      className="flex min-w-0 flex-col gap-4 text-foreground"
    >
      {/* Top Practice Bar */}
      <header className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border bg-card px-4 py-3 shadow-xs">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Badge
            variant="secondary"
            data-slot="practice-banner"
            className="whitespace-normal text-left"
          >
            {PRACTICE_BANNER_TEXT}
          </Badge>
          <span className="text-xs font-medium text-muted-foreground">
            Orchard worker views
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-demo-reset=""
          onClick={() => resetAll()}
          className="shrink-0 cursor-pointer"
        >
          Reset practice
        </Button>
      </header>

      {/* 8 AM Lead Summary: what failed and what is still running */}
      <Card
        data-slot="demo-lead-summary"
        className="min-w-0 gap-0 overflow-hidden py-4"
      >
        <CardHeader className="gap-1.5 px-4 pb-3 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <CardTitle className="min-w-0 break-words text-base leading-snug">
              Orchard morning check · {SNAPSHOT_TIME}
            </CardTitle>
            <Badge variant="outline" data-slot="demo-derived-totals">
              {`${COORDINATOR_SUMMARY.runCount} runs · ${COORDINATOR_SUMMARY.totalCost}`}
            </Badge>
          </div>
          <CardDescription className="min-w-0 break-words">
            One check failed and one retry is still running on T-15. T-14 is a separate completed task.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid min-w-0 gap-2.5 px-4 sm:px-6">
          <div className="grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div
              data-slot="lead-failed-item"
              className="flex min-w-0 flex-col justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <AgentStatusBadge status="failed" slot="lead-failed-badge" size="default" />
                  <span className="font-mono text-xs font-semibold text-foreground">
                    T-15 · S6
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    3:40 AM
                  </span>
                </div>
                <p className="m-0 min-w-0 break-words text-sm font-medium text-foreground">
                  Bay C export failed
                </p>
                <p className="m-0 min-w-0 break-words text-xs text-muted-foreground">
                  Compare chart libraries ({T15_SUMMARY.totalCost} for six initial attempts at {T15_SUMMARY.initialAttemptCost}).
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-demo-jump="t15-s6"
                onClick={jumpToFailedS6}
                className="w-full cursor-pointer sm:w-auto"
              >
                Inspect failed S6
              </Button>
            </div>

            <div
              data-slot="lead-running-item"
              className="flex min-w-0 flex-col justify-between gap-2 rounded-lg border bg-muted/40 p-3"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <AgentStatusBadge status="running" slot="lead-running-badge" size="default" />
                  <span className="font-mono text-xs font-semibold text-foreground">
                    T-15 · S5
                  </span>
                  <span className="text-xs tabular-nums text-muted-foreground">
                    since 6:30 AM
                  </span>
                </div>
                <p className="m-0 min-w-0 break-words text-sm font-medium text-foreground">
                  Attempt 2 running run_tests · join waits on S5
                </p>
                <p className="m-0 min-w-0 break-words text-xs text-muted-foreground">
                  Output not kept; retry cost unknown.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-demo-jump="t15-s5"
                onClick={jumpToRunningS5}
                className="w-full cursor-pointer sm:w-auto"
              >
                Inspect running S5
              </Button>
            </div>
          </div>

          <div
            data-slot="lead-separate-task"
            className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed bg-background px-3 py-2.5"
          >
            <div className="min-w-0 space-y-0.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <AgentStatusBadge status="done" slot="lead-t14-badge" />
                <span className="font-mono text-xs font-semibold text-foreground">
                  Separate task · T-14
                </span>
                <span className="text-xs text-muted-foreground">
                  {`map labels · ${T14_SUMMARY.totalDuration} · ${T14_SUMMARY.totalCost} · ${T14_SUMMARY.reworkCount} rework`}
                </span>
              </div>
              <p className="m-0 min-w-0 break-words text-xs text-muted-foreground">
                Finished before {SNAPSHOT_TIME} after a 390 px label overlap review; unrelated to T-15 S6.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-demo-jump="t14-replay"
              onClick={jumpToSeparateT14}
              className="w-full shrink-0 cursor-pointer sm:w-auto"
            >
              Replay separate T-14
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Step & Track Controls + Live Announcement */}
      <nav
        aria-label="Practice steps"
        data-slot="demo-nav"
        className="flex min-w-0 flex-col gap-2.5 rounded-xl border bg-card px-4 py-3 shadow-xs"
      >
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Badge variant="outline" data-slot="demo-track-badge">
              {currentStepMeta.track === "T-15"
                ? "T-15 · Compare chart libraries"
                : "Separate task · T-14 map labels"}
            </Badge>
            <span
              data-slot="demo-step-label"
              className="min-w-0 break-words text-xs font-medium text-muted-foreground"
            >
              {`Step ${stepIndex + 1} of ${ORCHARD_STEPS.length} · ${currentStepMeta.title}`}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-demo-back=""
              aria-disabled={isFirstStep ? "true" : undefined}
              onClick={handleBack}
              className={cn(
                "cursor-pointer",
                isFirstStep &&
                  "cursor-not-allowed opacity-50 forced-colors:aria-disabled:opacity-100 forced-colors:aria-disabled:[color:GrayText] forced-colors:aria-disabled:[border-color:GrayText]",
              )}
            >
              Back
            </Button>
            <Button
              type="button"
              variant="default"
              size="sm"
              data-demo-next=""
              aria-disabled={isLastStep ? "true" : undefined}
              onClick={handleNext}
              className={cn(
                "cursor-pointer",
                isLastStep && "cursor-not-allowed opacity-50 hover:bg-primary",
              )}
            >
              Next
            </Button>
          </div>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          {ORCHARD_STEPS.map((entry) => {
            const active = entry.id === step;
            return (
              <Button
                key={entry.id}
                type="button"
                variant={active ? "secondary" : "ghost"}
                size="sm"
                data-demo-step={entry.id}
                aria-current={active ? "step" : undefined}
                onClick={() => goToStep(entry.id)}
                className="cursor-pointer text-xs"
              >
                {entry.shortLabel}
              </Button>
            );
          })}
        </div>

        <p
          role="status"
          aria-live="polite"
          data-slot="demo-announcement"
          className="m-0 min-h-[4.75rem] min-w-0 break-words rounded-md bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground sm:min-h-[2.75rem]"
        >
          {announcement}
        </p>
      </nav>

      {/* Active View Stage */}
      <section
        ref={stageRef}
        aria-label={currentStepMeta.title}
        data-slot="demo-stage"
        data-active-step={step}
        className="flex min-w-0 flex-col gap-4"
      >
        {step === "t15-tree-group" ? (
          <>
            <div ref={treeWrapRef} onKeyDown={handleTreeKeyDown} className="min-w-0">
              <AgentTree
                key={`tree-${resetEpoch}`}
                title={`Coordinator tree · ${SNAPSHOT_TIME}`}
                description={`Derived totals: ${COORDINATOR_SUMMARY.runCount} runs · ${COORDINATOR_SUMMARY.totalCost} (${T15_SUMMARY.recordedRunCount} T-15 initial attempts at ${T15_SUMMARY.initialAttemptCost} + ${T14_SUMMARY.runCount} separate T-14 runs).`}
                nodes={COORDINATOR_TREE_NODES}
                expandedIds={treeExpandedIds}
                onExpandedChange={(next, changedId, expanded) => {
                  setTreeExpandedIds(next);
                  setAnnouncement(
                    `${expanded ? "Expanded" : "Collapsed"} ${changedId} in Coordinator tree.`,
                  );
                }}
                selectedId={treeSelectedId}
                onSelect={handleTreeSelect}
              />
            </div>

            {renderTreeDrilldown()}

            <AgentGroup
              key={`group-${resetEpoch}`}
              id="t-15"
              title="T-15 worker group"
              description={`Expand to check all ${T15_SUMMARY.workerCount} Compare chart libraries workers (S1–S4 done, S5 running attempt 2, S6 failed at 3:40 AM).`}
              label="T-15"
              summary="Compare chart libraries"
              workers={T15_GROUP_WORKERS}
              defaultOpen={false}
              onOpenChange={(open) => {
                setAnnouncement(
                  open
                    ? "Expanded T-15 worker group: 4 done, 1 running (S5), 1 failed (S6)."
                    : "Collapsed T-15 worker group.",
                );
              }}
            />
          </>
        ) : null}

        {step === "t15-grid-branches" ? (
          <>
            <div
              data-parallel-panel="fan-out"
              data-selection-active={gridSelectedId !== null ? "true" : "false"}
              className="flex min-w-0 flex-col gap-1.5 sm:gap-3"
            >
              <FanOutGrid
                key={`grid-${resetEpoch}-${gridJumpEpoch}`}
                title="T-15 Compare chart libraries · fan-out grid"
                sourceId="T-15"
                splitAt={T15_SPLIT_AT}
                items={T15_FAN_OUT_ITEMS}
                selectedId={gridSelectedId}
                onSelect={(item) => {
                  setGridSelectedId(item?.id ?? null);
                  if (item) {
                    setBranchSelectedId(null);
                    setAnnouncement(
                      `Opened ${item.id} (${item.label}) in fan-out grid: ${item.status}${item.at ? ` · ${item.at}` : ""}.`,
                    );
                    requestReveal({
                      kind: "fan-out-detail",
                      workerId: item.id,
                      focusHide: false,
                    });
                  } else {
                    setAnnouncement(
                      "Closed fan-out grid details; focus returned to worker tile.",
                    );
                  }
                }}
                timeLeftNote={`Six initial attempts at ${T15_SUMMARY.initialAttemptCost} (${T15_SUMMARY.totalCost}); S5 retry cost unknown. Time left is not estimated.`}
              />
              {gridSelectedId !== null ? parallelSelectionResult : null}
            </div>

            <div
              data-parallel-panel="branches"
              data-selection-active={branchSelectedId !== null ? "true" : "false"}
              className="flex min-w-0 flex-col gap-1.5 sm:gap-3"
            >
              <AgentBranches
                key={`branches-${resetEpoch}-${branchJumpEpoch}`}
                title="T-15 Compare chart libraries · split and join"
                split={{ sourceId: "T-15", label: "Split", at: T15_SPLIT_AT }}
                branches={T15_BRANCH_LANES}
                join={{ label: "Join", waitingOn: ["S5"] }}
                selectedId={branchSelectedId}
                onSelect={(branch) => {
                  setBranchSelectedId(branch?.id ?? null);
                  if (branch) {
                    setGridSelectedId(null);
                    setAnnouncement(
                      branch.id === "S5"
                        ? "Opened S5 branch details: Running (attempt 2) · join waits for S5 · since 6:30 AM."
                        : `Opened ${branch.id} branch details: ${branch.status}${branch.at ? ` · ${branch.at}` : ""}.`,
                    );
                    requestReveal({
                      kind: "branch-detail",
                      workerId: branch.id,
                      focusHide: false,
                    });
                  } else {
                    setAnnouncement(
                      "Closed branch details; focus returned to branch lane.",
                    );
                  }
                }}
                timeLeftNote="Join waits on S5 (attempt 2 running run_tests since 6:30 AM). S6 failed at 3:40 AM."
              />
              {gridSelectedId === null ? parallelSelectionResult : null}
            </div>
          </>
        ) : null}

        {step === "t15-crew" ? (
          <>
            <div ref={crewWrapRef} onKeyDown={handleCrewKeyDown} className="min-w-0">
              <AgentCrew
                key={`crew-${resetEpoch}`}
                title="T-15 Compare chart libraries · crew"
                description="Inspect S5 attempt 2 (running run_tests since 6:30 AM, output not kept) or S6 (Bay C export failed at 3:40 AM)."
                lead={T15_CREW_LEAD}
                members={T15_CREW_MEMBERS}
                selectedId={crewSelectedId}
                onSelectedIdChange={(id, member) => {
                  setCrewSelectedId(id);
                  if (member) {
                    setAnnouncement(
                      member.id === "s5"
                        ? "Opened S5 in crew: Running · attempt 2 · current step run_tests · Output not kept."
                        : `Opened ${member.label} (${member.role ?? ""}) in T-15 crew.`,
                    );
                  } else {
                    setAnnouncement("Closed crew member details.");
                  }
                }}
              />
            </div>

            <div
              data-slot="demo-selection-result"
              className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3.5 py-3 text-sm"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="m-0 font-semibold text-foreground">
                  {activeCrewWorker
                    ? `Inspecting T-15 · ${activeCrewWorker.id} (${activeCrewWorker.label})`
                    : "End of T-15 Compare chart libraries views"}
                </p>
                <p className="m-0 text-xs text-muted-foreground">
                  Want to replay the separate completed task? T-14 map labels had its own 390 px label overlap review, unrelated to T-15 S6.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-demo-drilldown-action="open-t14-replay"
                onClick={jumpToSeparateT14}
                className="shrink-0 cursor-pointer"
              >
                Open separate T-14 replay
              </Button>
            </div>
          </>
        ) : null}

        {step === "t14-replay" ? (
          <>
            <MultiAgentRun
              key={`replay-${resetEpoch}`}
              title="T-14 map labels · replay (separate task)"
              description={`Completed before ${SNAPSHOT_TIME} (${T14_SUMMARY.totalDuration} · ${T14_SUMMARY.totalCost} · ${T14_SUMMARY.reworkCount} rework). Unrelated to T-15 S6. Press Next event to step through V2 pass.`}
              leads={T14_MULTI_AGENT_LEADS}
              events={T14_MULTI_AGENT_EVENTS}
              defaultVisibleCount={4}
              onVisibleCountChange={(count, appended) => {
                if (appended) {
                  replayEventSeqRef.current += 1;
                  setPendingReplayEvent({
                    id: appended.id,
                    seq: replayEventSeqRef.current,
                  });
                  setAnnouncement(
                    `Replayed ${appended.title} (${appended.timestamp ?? ""}) — ${count} of ${T14_MULTI_AGENT_EVENTS.length} events shown.`,
                  );
                } else {
                  setAnnouncement(
                    `Reset T-14 replay to ${count} of ${T14_MULTI_AGENT_EVENTS.length} events.`,
                  );
                }
              }}
            />

            <div
              data-slot="demo-selection-result"
              className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3.5 py-3 text-sm"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="m-0 font-semibold text-foreground">
                  Next in T-14: {T14_REPLAY_AS_OF} worker lanes &amp; {SNAPSHOT_TIME} completed card
                </p>
                <p className="m-0 text-xs text-muted-foreground">
                  See Builder working on B2 at {T14_REPLAY_AS_OF} and open T-14’s full 5-run history as of {SNAPSHOT_TIME}.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-demo-drilldown-action="open-t14-lanes"
                onClick={() => jumpToStep("t14-lanes-card")}
                className="shrink-0 cursor-pointer"
              >
                Open 6:45 AM lanes
              </Button>
            </div>
          </>
        ) : null}

        {step === "t14-lanes-card" ? (
          <div
            ref={lanesWrapRef}
            onClickCapture={(e) => {
              laneKeyboardClickRef.current =
                e.detail === 0 && !(e.nativeEvent as PointerEvent).pointerType;
            }}
            onKeyDown={handleLanesKeyDown}
            className="min-w-0 space-y-3 [&_[data-piece=agent-lanes]>[data-slot=card-content]]:gap-3 [&_[data-piece=agent-task-card]]:gap-4 [&_[data-piece=agent-task-card]]:py-4 [&_[data-lane-trigger]]:border [&_[data-lane-trigger][data-variant=default]:not(:focus-visible)]:border-transparent"
          >
            <AgentLanes
              key={`lanes-${resetEpoch}`}
              title="Worker lanes · Orchard replay"
              replayAsOf={T14_REPLAY_AS_OF}
              lanes={T14_LANES_SNAPSHOT}
              queued={ORCHARD_QUEUED_TASKS}
              selectedTaskId={selectedLaneTaskId}
              onSelectTask={handleLaneSelect}
            >
              {selectedLaneTaskId === "T-14" ? (
                <AgentTaskCard
                  key={`task-t14-${resetEpoch}`}
                  task={T14_TASK_CARD_DATA}
                  replayAsOf={T14_REPLAY_AS_OF}
                  open={taskCardOpen}
                  onOpenChange={(open) => {
                    setTaskCardOpen(open);
                    setAnnouncement(
                      open
                        ? `Expanded T-14 completed history (${T14_SUMMARY.runCount} runs · ${T14_SUMMARY.totalDuration} · ${T14_SUMMARY.totalCost}).`
                        : "Collapsed T-14 completed history.",
                    );
                  }}
                  renderRunDetail={(run) =>
                    run.id === "V1" ? (
                      <AgentSequence
                        title="V1 tool calls"
                        description="Step 2 (run_tests) failed."
                        actor={T14_V1_SEQUENCE_ACTOR}
                        calls={T14_V1_SEQUENCE_CALLS}
                        onSelect={(call) => {
                          setAnnouncement(
                            call
                              ? `Opened V1 ${call.tool} (${call.at}): ${formatSequenceOutcomeLine(call)}.`
                              : "Closed V1 call details.",
                          );
                          if (call) {
                            requestReveal({ kind: "sequence" });
                          }
                        }}
                      />
                    ) : null
                  }
                />
              ) : selectedLaneTaskId === "T-15" ? (
                <div
                  data-slot="demo-selection-result"
                  className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/40 p-3.5 text-sm"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="m-0 font-semibold text-foreground">
                      T-15 Compare chart libraries is a separate task
                    </p>
                    <p className="m-0 text-xs text-muted-foreground">
                      At {T14_REPLAY_AS_OF}, Researcher is running S5 attempt 2 (run_tests since 6:30 AM). S6 failed earlier at 3:40 AM and did not cause T-14’s map rework.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    data-demo-drilldown-action="open-s5-crew-from-lanes"
                    onClick={() => jumpToCrewWorker("S5")}
                    className="shrink-0 cursor-pointer"
                  >
                    Open T-15 S5 in crew
                  </Button>
                </div>
              ) : (
                <div
                  data-slot="demo-selection-result"
                  className="rounded-lg border border-dashed bg-muted/20 px-3.5 py-2.5 text-xs text-muted-foreground"
                >
                  Select <span className="font-medium text-foreground">Builder (Open T-14)</span> to inspect T-14’s completed history as of {SNAPSHOT_TIME}, or{" "}
                  <span className="font-medium text-foreground">Researcher (Open T-15)</span> to jump back to separate task T-15.
                </div>
              )}
            </AgentLanes>
          </div>
        ) : null}
      </section>
    </div>
  );
}
