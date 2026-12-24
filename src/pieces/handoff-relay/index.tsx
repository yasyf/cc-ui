import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  AGENT_STATUS,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";
import {
  AgentHandoff,
  formatHandoffKindLabel,
  formatHandoffRoute,
  resolveCarriedReason,
} from "../agent-handoff/index.tsx";
import {
  formatDecisionLabel,
  resolveChronologicalHandoffs,
  validateHandoffSwimlanesProps,
  type HandoffDecision,
  type HandoffLink,
  type HandoffStep,
  type HandoffWorkerLane,
  type ResolvedHandoffLink,
} from "../handoff-swimlanes/index.tsx";

export const DEFAULT_RELAY_INTERVAL_MS = 900;

export type HandoffRelayStageKind =
  | "brief"
  | "handoff"
  | "send-back"
  | "decision";

export type HandoffRelayAnnouncementMode =
  | "step"
  | "pause"
  | "reset"
  | "reduced-motion";

export interface HandoffRelayBrief {
  label?: string;
  summary?: string;
  at?: string;
}

export interface HandoffRelayBriefStage {
  kind: "brief";
  id: string;
  at?: string;
  step: HandoffStep;
  lane: HandoffWorkerLane;
  label: string;
  summary?: string;
}

export interface HandoffRelayHandoffStage {
  kind: "handoff" | "send-back";
  id: string;
  at?: string;
  handoff: ResolvedHandoffLink;
  fromStep: HandoffStep;
  toStep: HandoffStep;
  fromLane: HandoffWorkerLane;
  toLane: HandoffWorkerLane;
  dropped?: string | readonly string[];
}

export interface HandoffRelayDecisionStage {
  kind: "decision";
  id: string;
  at?: string;
  decision: HandoffDecision;
  fromStep: HandoffStep;
  fromLane: HandoffWorkerLane;
  label: string;
  decisionStatus: AgentStatus;
  statusLabel: string;
}

export type HandoffRelayStage =
  | HandoffRelayBriefStage
  | HandoffRelayHandoffStage
  | HandoffRelayDecisionStage;

export interface HandoffRelayProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  lanes: readonly HandoffWorkerLane[];
  steps: readonly HandoffStep[];
  handoffs?: readonly HandoffLink[];
  decision: HandoffDecision;
  brief?: string | HandoffRelayBrief;
  droppedByHandoffId?: Readonly<Record<string, string | readonly string[]>>;
  stepIntervalMs?: number;
  defaultRevealedCount?: number;
  reducedMotion?: boolean;
  onStageChange?: (
    stage: HandoffRelayStage,
    revealedCount: number,
    totalStages: number,
  ) => void;
  className?: string;
}

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function parseStepWindowBounds(windowText: string): {
  start?: string;
  end?: string;
} {
  const trimmed = windowText.trim();
  if (trimmed.length === 0) return {};
  const dashParts = trimmed
    .split(/\s*[–—]\s*|\s+-\s+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (dashParts.length >= 2) {
    return {
      start: dashParts[0],
      end: dashParts[dashParts.length - 1],
    };
  }
  const hyphenParts = trimmed
    .split(/\s*-\s*/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  if (hyphenParts.length === 2) {
    return { start: hyphenParts[0], end: hyphenParts[1] };
  }
  return { start: trimmed, end: trimmed };
}

export function clampRevealedCount(count: number, totalStages: number): number {
  const safeTotal = Number.isFinite(totalStages)
    ? Math.max(0, Math.floor(totalStages))
    : 0;
  if (safeTotal === 0) return 0;
  if (!Number.isFinite(count)) return 1;
  return Math.min(safeTotal, Math.max(1, Math.floor(count)));
}

function resolveRelayDecisionStatus(decision: HandoffDecision): {
  status: AgentStatus;
  label: string;
} {
  if (decision.approved === true || decision.status === "done") {
    return { status: "done", label: "Approved" };
  }
  const status: AgentStatus = decision.status ?? "waiting";
  if (status === "waiting") {
    return { status: "waiting", label: "Waiting on you" };
  }
  return { status, label: AGENT_STATUS[status].label };
}

export function validateHandoffRelayProps(props: HandoffRelayProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("HandoffRelay requires a props object");
  }
  validateHandoffSwimlanesProps({
    lanes: props.lanes,
    steps: props.steps,
    handoffs: props.handoffs,
    decision: props.decision,
  });
  const resolvedHandoffs = resolveChronologicalHandoffs(
    props.steps,
    props.handoffs,
  );
  const seenHandoffIds = new Set<string>();
  for (const link of resolvedHandoffs) {
    const normalizedId = link.id.trim();
    if (seenHandoffIds.has(normalizedId)) {
      throw new TypeError(
        `HandoffRelay received duplicate handoff id "${normalizedId}"`,
      );
    }
    seenHandoffIds.add(normalizedId);
  }
  if (
    props.stepIntervalMs !== undefined &&
    (typeof props.stepIntervalMs !== "number" ||
      !Number.isFinite(props.stepIntervalMs) ||
      props.stepIntervalMs <= 0)
  ) {
    throw new TypeError("HandoffRelay stepIntervalMs must be a positive number");
  }
  if (props.brief !== undefined && typeof props.brief !== "string") {
    if (!props.brief || typeof props.brief !== "object" || Array.isArray(props.brief)) {
      throw new TypeError("HandoffRelay brief must be a string or an object");
    }
    if (props.brief.label !== undefined && typeof props.brief.label !== "string") {
      throw new TypeError("HandoffRelay brief.label must be a string");
    }
    if (
      props.brief.summary !== undefined &&
      typeof props.brief.summary !== "string"
    ) {
      throw new TypeError("HandoffRelay brief.summary must be a string");
    }
    if (props.brief.at !== undefined && typeof props.brief.at !== "string") {
      throw new TypeError("HandoffRelay brief.at must be a string");
    }
  }
  if (props.droppedByHandoffId !== undefined) {
    if (
      !props.droppedByHandoffId ||
      typeof props.droppedByHandoffId !== "object" ||
      Array.isArray(props.droppedByHandoffId)
    ) {
      throw new TypeError("HandoffRelay droppedByHandoffId must be an object");
    }
    for (const value of Object.values(props.droppedByHandoffId)) {
      if (value === undefined || typeof value === "string") continue;
      if (!Array.isArray(value)) {
        throw new TypeError(
          "Each HandoffRelay droppedByHandoffId value must be a string or string array",
        );
      }
      for (const entry of value) {
        if (typeof entry !== "string") {
          throw new TypeError(
            "Each HandoffRelay droppedByHandoffId item must be a string",
          );
        }
      }
    }
  }
}

export function buildHandoffRelayStages(
  input: Pick<
    HandoffRelayProps,
    "lanes" | "steps" | "handoffs" | "decision" | "brief" | "droppedByHandoffId"
  >,
): HandoffRelayStage[] {
  validateHandoffRelayProps(input);

  const laneById = new Map<string, HandoffWorkerLane>();
  for (const lane of input.lanes) {
    laneById.set(lane.id, lane);
  }
  const stepById = new Map<string, HandoffStep>();
  for (const step of input.steps) {
    stepById.set(step.id, step);
  }

  const firstStep = input.steps[0]!;
  const firstLane = laneById.get(firstStep.laneId)!;
  const briefObj =
    typeof input.brief === "object" && input.brief !== null
      ? input.brief
      : undefined;
  const briefLabel =
    normalizeOptionalText(briefObj?.label) ?? "Initial brief";
  const briefSummary =
    typeof input.brief === "string"
      ? normalizeOptionalText(input.brief)
      : normalizeOptionalText(briefObj?.summary);
  const briefAt =
    normalizeOptionalText(briefObj?.at) ??
    parseStepWindowBounds(firstStep.window).start;

  const stages: HandoffRelayStage[] = [
    {
      kind: "brief",
      id: `brief:${firstStep.id}`,
      at: briefAt,
      step: firstStep,
      lane: firstLane,
      label: briefLabel,
      summary: briefSummary,
    },
  ];

  const resolvedHandoffs = resolveChronologicalHandoffs(
    input.steps,
    input.handoffs,
  );
  for (const link of resolvedHandoffs) {
    const fromStep = stepById.get(link.fromStepId)!;
    const toStep = stepById.get(link.toStepId)!;
    const fromLane = laneById.get(fromStep.laneId)!;
    const toLane = laneById.get(toStep.laneId)!;
    const dropped =
      input.droppedByHandoffId !== undefined &&
      Object.hasOwn(input.droppedByHandoffId, link.id)
        ? input.droppedByHandoffId[link.id]
        : undefined;
    stages.push({
      kind: link.kind,
      id: `handoff:${link.id}`,
      at: parseStepWindowBounds(fromStep.window).end,
      handoff: link,
      fromStep,
      toStep,
      fromLane,
      toLane,
      dropped,
    });
  }

  const lastStep = input.steps[input.steps.length - 1]!;
  const lastLane = laneById.get(lastStep.laneId)!;
  const decisionState = resolveRelayDecisionStatus(input.decision);
  stages.push({
    kind: "decision",
    id: `decision:${input.decision.id}`,
    at:
      normalizeOptionalText(input.decision.at) ??
      parseStepWindowBounds(lastStep.window).end,
    decision: input.decision,
    fromStep: lastStep,
    fromLane: lastLane,
    label: formatDecisionLabel(input.decision),
    decisionStatus: decisionState.status,
    statusLabel: decisionState.label,
  });

  return stages;
}

export function formatRelayProgress(
  revealedCount: number,
  totalStages: number,
): string {
  const safeTotal = Math.max(0, Math.floor(totalStages));
  const safeRevealed = clampRevealedCount(revealedCount, safeTotal);
  return `Stage ${safeRevealed} of ${safeTotal}`;
}

export function formatRelayStageAnnouncement(
  stage: HandoffRelayStage,
  revealedCount: number,
  totalStages: number,
  mode: HandoffRelayAnnouncementMode = "step",
): string {
  const safeTotal = Math.max(0, Math.floor(totalStages));
  const safeRevealed = clampRevealedCount(revealedCount, safeTotal);
  const progress = formatRelayProgress(safeRevealed, safeTotal);
  let detail: string;
  if (stage.kind === "brief") {
    detail = `${stage.label}${stage.at ? ` at ${stage.at}` : ""} — ${stage.step.id} (${stage.lane.label} · ${stage.step.label})`;
  } else if (stage.kind === "decision") {
    detail = `${stage.statusLabel} — ${stage.label}${stage.at ? ` at ${stage.at}` : ""}`;
  } else {
    const reason = resolveCarriedReason(stage.handoff);
    detail = `${formatHandoffKindLabel(stage.handoff.kind)} ${formatHandoffRoute(stage.handoff)} (${stage.fromLane.label} to ${stage.toLane.label})${stage.at ? ` at ${stage.at}` : ""}${reason ? ` — ${reason}` : ""}`;
  }

  if (mode === "reduced-motion") {
    return safeRevealed >= safeTotal
      ? `Reduced motion active: showing all ${safeTotal} stages through ${detail}.`
      : `Reduced motion active (${progress}): ${detail}.`;
  }
  if (mode === "pause") {
    return `Paused at ${progress}: ${detail}.`;
  }
  if (mode === "reset") {
    return `Reset to ${progress}: ${detail}.`;
  }
  return `${progress}: ${detail}.`;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

function readPrefersReducedMotion(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function HandoffRelay(props: HandoffRelayProps) {
  const {
    title = "Handoff relay",
    description,
    ariaLabel,
    lanes,
    steps,
    handoffs,
    decision,
    brief,
    droppedByHandoffId,
    stepIntervalMs = DEFAULT_RELAY_INTERVAL_MS,
    defaultRevealedCount,
    reducedMotion,
    onStageChange,
    className,
  } = props;

  validateHandoffRelayProps(props);

  const stages = React.useMemo(
    () =>
      buildHandoffRelayStages({
        lanes,
        steps,
        handoffs,
        decision,
        brief,
        droppedByHandoffId,
      }),
    [lanes, steps, handoffs, decision, brief, droppedByHandoffId],
  );
  const totalStages = stages.length;

  const [systemReducedMotion, setSystemReducedMotion] = React.useState<boolean>(
    () => readPrefersReducedMotion(),
  );
  const effectiveReducedMotion = reducedMotion ?? systemReducedMotion;

  const [revealedCount, setRevealedCount] = React.useState<number>(() =>
    effectiveReducedMotion
      ? totalStages
      : clampRevealedCount(defaultRevealedCount ?? 1, totalStages),
  );
  const [isPlaying, setIsPlaying] = React.useState<boolean>(false);
  const [announcementMode, setAnnouncementMode] =
    React.useState<HandoffRelayAnnouncementMode>(() =>
      effectiveReducedMotion ? "reduced-motion" : "step",
    );
  const [prevReducedMotion, setPrevReducedMotion] = React.useState<boolean>(
    effectiveReducedMotion,
  );

  let nextRevealedCount = revealedCount;
  let nextIsPlaying = isPlaying;
  let nextAnnouncementMode = announcementMode;

  if (prevReducedMotion !== effectiveReducedMotion) {
    setPrevReducedMotion(effectiveReducedMotion);
    if (effectiveReducedMotion) {
      nextRevealedCount = totalStages;
      nextIsPlaying = false;
      nextAnnouncementMode = "reduced-motion";
    } else if (nextAnnouncementMode === "reduced-motion") {
      nextAnnouncementMode = "step";
    }
  }

  if (effectiveReducedMotion && nextAnnouncementMode === "reduced-motion") {
    nextRevealedCount = totalStages;
    nextIsPlaying = false;
  } else {
    nextRevealedCount = clampRevealedCount(nextRevealedCount, totalStages);
    if (nextRevealedCount !== revealedCount && nextAnnouncementMode === "pause") {
      nextAnnouncementMode = "step";
    }
    if (nextRevealedCount >= totalStages) {
      nextIsPlaying = false;
    }
  }

  if (nextRevealedCount !== revealedCount) {
    setRevealedCount(nextRevealedCount);
  }
  if (nextIsPlaying !== isPlaying) {
    setIsPlaying(nextIsPlaying);
  }
  if (nextAnnouncementMode !== announcementMode) {
    setAnnouncementMode(nextAnnouncementMode);
  }

  const activeRevealedCount = nextRevealedCount;
  const activeIsPlaying = nextIsPlaying;
  const activeAnnouncementMode = nextAnnouncementMode;
  const isComplete = activeRevealedCount >= totalStages;
  const hasNext = activeRevealedCount < totalStages;
  const canReset = activeIsPlaying || activeRevealedCount > 1;
  const currentStage = stages[activeRevealedCount - 1] ?? stages[0]!;

  React.useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReducedMotion(mql.matches);
    const onChange = (event: MediaQueryListEvent) => {
      setSystemReducedMotion(event.matches);
    };
    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    return undefined;
  }, []);

  const onStageChangeRef = React.useRef(onStageChange);
  onStageChangeRef.current = onStageChange;

  const stagesRef = React.useRef(stages);
  stagesRef.current = stages;

  const isPlayingRef = React.useRef(activeIsPlaying);
  isPlayingRef.current = activeIsPlaying;

  const playTimerRef = React.useRef<number | null>(null);
  const clearPlayTimer = React.useCallback(() => {
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
  }, []);

  const lastReportedRef = React.useRef<{
    stageId: string;
    revealedCount: number;
  }>({
    stageId: currentStage.id,
    revealedCount: activeRevealedCount,
  });

  useIsomorphicLayoutEffect(() => {
    const prev = lastReportedRef.current;
    if (
      prev.stageId === currentStage.id &&
      prev.revealedCount === activeRevealedCount
    ) {
      return;
    }
    lastReportedRef.current = {
      stageId: currentStage.id,
      revealedCount: activeRevealedCount,
    };
    onStageChangeRef.current?.(currentStage, activeRevealedCount, totalStages);
  }, [activeRevealedCount, currentStage, totalStages]);

  React.useEffect(() => {
    if (!activeIsPlaying || effectiveReducedMotion || !hasNext) {
      clearPlayTimer();
      return;
    }
    clearPlayTimer();
    playTimerRef.current = window.setTimeout(() => {
      playTimerRef.current = null;
      if (!isPlayingRef.current) return;
      const latestTotal = stagesRef.current.length;
      const nextCount = clampRevealedCount(
        activeRevealedCount + 1,
        latestTotal,
      );
      setRevealedCount(nextCount);
      setAnnouncementMode("step");
      if (nextCount >= latestTotal) {
        setIsPlaying(false);
      }
    }, stepIntervalMs);
    return clearPlayTimer;
  }, [
    activeIsPlaying,
    activeRevealedCount,
    clearPlayTimer,
    effectiveReducedMotion,
    hasNext,
    stepIntervalMs,
  ]);

  const handlePlayToggle = () => {
    if (effectiveReducedMotion) {
      if (!hasNext) return;
      clearPlayTimer();
      setIsPlaying(false);
      setRevealedCount(totalStages);
      setAnnouncementMode("reduced-motion");
      return;
    }
    if (activeIsPlaying) {
      clearPlayTimer();
      setIsPlaying(false);
      setAnnouncementMode("pause");
      return;
    }
    if (isComplete) {
      clearPlayTimer();
      setRevealedCount(1);
      setAnnouncementMode("step");
      setIsPlaying(true);
      return;
    }
    setAnnouncementMode("step");
    setIsPlaying(true);
  };

  // Soft-disabled via aria-disabled so activating the final stage or reset keeps focus on the control.
  const handleStep = () => {
    clearPlayTimer();
    if (activeIsPlaying) setIsPlaying(false);
    if (!hasNext) return;
    const nextCount = clampRevealedCount(activeRevealedCount + 1, totalStages);
    setRevealedCount(nextCount);
    setAnnouncementMode("step");
  };

  const handleReset = () => {
    if (!canReset) return;
    clearPlayTimer();
    setIsPlaying(false);
    setRevealedCount(1);
    setAnnouncementMode("reset");
  };

  const visibleStages = stages.slice(0, activeRevealedCount);
  const progressText = formatRelayProgress(activeRevealedCount, totalStages);
  const announcementText = formatRelayStageAnnouncement(
    currentStage,
    activeRevealedCount,
    totalStages,
    activeAnnouncementMode,
  );
  const playDisabled = effectiveReducedMotion && isComplete;
  const playLabel = effectiveReducedMotion
    ? "Show all"
    : activeIsPlaying
      ? "Pause"
      : isComplete
        ? "Replay"
        : "Play";

  const normalizedTitle = normalizeOptionalText(title);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Handoff relay";

  return (
    <AgentPieceCard
      piece="handoff-relay"
      title={normalizedTitle}
      description={description}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="handoff-relay-controls"
        className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-2"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="default"
            data-handoff-relay-play=""
            aria-disabled={playDisabled ? "true" : undefined}
            onClick={handlePlayToggle}
            className={cn(
              "h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2.5! whitespace-normal! [overflow-wrap:anywhere] motion-reduce:transition-none",
              playDisabled &&
                "cursor-not-allowed opacity-50 hover:bg-primary",
            )}
          >
            {playLabel}
          </Button>
          <Button
            type="button"
            variant="outline"
            data-handoff-relay-step=""
            aria-disabled={!hasNext ? "true" : undefined}
            onClick={handleStep}
            className={cn(
              "h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] motion-reduce:transition-none",
              !hasNext &&
                "cursor-not-allowed opacity-50 hover:bg-background hover:text-foreground",
            )}
          >
            Step
          </Button>
          <Button
            type="button"
            variant="outline"
            data-handoff-relay-reset=""
            aria-disabled={!canReset ? "true" : undefined}
            onClick={handleReset}
            className={cn(
              "h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] motion-reduce:transition-none",
              !canReset &&
                "cursor-not-allowed opacity-50 hover:bg-background hover:text-foreground",
            )}
          >
            Reset
          </Button>
        </div>

        <Badge
          variant="secondary"
          data-slot="handoff-relay-progress"
          className="shrink-0 tabular-nums"
        >
          {progressText}
        </Badge>
      </div>

      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-slot="handoff-relay-announcement"
        className="m-0 min-w-0 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground [overflow-wrap:anywhere]"
      >
        {announcementText}
      </p>

      <ol
        aria-label="Handoff relay stages"
        data-slot="handoff-relay-stages"
        className="m-0 flex min-w-0 list-none flex-col gap-2.5 p-0"
      >
        {visibleStages.map((stage, index) => {
          const isCurrent = index === activeRevealedCount - 1;
          if (stage.kind === "brief") {
            return (
              <li
                key={stage.id}
                data-slot="handoff-relay-stage"
                data-stage-kind="brief"
                data-stage-index={index}
                data-current={isCurrent ? "true" : "false"}
                className="min-w-0 scroll-my-3"
              >
                <div
                  data-slot="handoff-relay-brief"
                  className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-secondary/40 px-3.5 py-3 sm:px-4"
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                      <Badge
                        variant="secondary"
                        size="compact"
                        data-slot="handoff-relay-brief-badge"
                      >
                        {stage.label}
                      </Badge>
                      <span
                        data-slot="handoff-relay-brief-step"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                      >
                        {stage.step.id}
                      </span>
                      <span
                        data-slot="handoff-relay-brief-lane"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-normal text-muted-foreground"
                      >
                        {`${stage.lane.label} · ${stage.step.label}`}
                      </span>
                    </span>
                    {stage.at ? (
                      <span
                        data-slot="handoff-relay-stage-time"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                      >
                        {stage.at}
                      </span>
                    ) : null}
                  </div>
                  {stage.summary ? (
                    <p
                      data-slot="handoff-relay-brief-summary"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-foreground"
                    >
                      {stage.summary}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          }

          if (stage.kind === "decision") {
            return (
              <li
                key={stage.id}
                data-slot="handoff-relay-stage"
                data-stage-kind="decision"
                data-stage-index={index}
                data-current={isCurrent ? "true" : "false"}
                className="min-w-0 scroll-my-3"
              >
                <section
                  aria-label={stage.statusLabel}
                  data-slot="handoff-relay-decision"
                  data-decision-id={stage.decision.id}
                  className={cn(
                    "min-w-0 rounded-lg border-2 bg-card",
                    stage.decisionStatus === "failed"
                      ? "border-destructive/40 bg-destructive/5"
                      : "border-primary/40",
                  )}
                >
                  <div
                    data-slot="handoff-relay-decision-header"
                    className="flex min-w-0 flex-wrap items-center justify-between! gap-x-3 gap-y-1.5 rounded-t-lg rounded-b-none bg-accent/50 px-3.5 py-2.5 sm:px-4"
                  >
                    <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                      <AgentStatusBadge
                        status={stage.decisionStatus}
                        label={stage.statusLabel}
                        slot="handoff-relay-decision-status"
                        size="default"
                      />
                      <span
                        data-slot="handoff-relay-decision-route"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-normal text-muted-foreground"
                      >
                        {`After ${stage.fromStep.id} (${stage.fromLane.label})`}
                      </span>
                    </span>
                    {stage.at ? (
                      <span
                        data-slot="handoff-relay-stage-time"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                      >
                        {stage.at}
                      </span>
                    ) : null}
                  </div>
                  <div
                    data-slot="handoff-relay-decision-body"
                    className="min-w-0 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3.5 py-3 text-sm sm:px-4"
                  >
                    <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span
                        data-slot="handoff-relay-decision-action"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                      >
                        {stage.decision.action}
                      </span>
                      <span
                        data-slot="handoff-relay-decision-file"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-medium text-muted-foreground"
                      >
                        {stage.decision.file}
                      </span>
                    </div>
                    {stage.decision.summary ? (
                      <p
                        data-slot="handoff-relay-decision-summary"
                        className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                      >
                        {stage.decision.summary}
                      </p>
                    ) : null}
                    <p
                      data-slot="handoff-relay-decision-note"
                      className="m-0 min-w-0 pt-1 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                    >
                      Replay only — no live action is taken here.
                    </p>
                  </div>
                </section>
              </li>
            );
          }

          return (
            <li
              key={stage.id}
              data-slot="handoff-relay-stage"
              data-stage-kind={stage.kind}
              data-stage-index={index}
              data-handoff-id={stage.handoff.id}
              data-current={isCurrent ? "true" : "false"}
              className="min-w-0 scroll-my-3"
            >
              <div
                data-slot="handoff-relay-handoff"
                data-handoff-id={stage.handoff.id}
                data-handoff-kind={stage.handoff.kind}
                className="flex min-w-0 flex-col gap-1"
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 px-1">
                  <span
                    data-slot="handoff-relay-handoff-meta"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
                  >
                    {`${stage.fromStep.label} → ${stage.toStep.label}`}
                  </span>
                  {stage.at ? (
                    <span
                      data-slot="handoff-relay-stage-time"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                    >
                      {stage.at}
                    </span>
                  ) : null}
                </div>
                <AgentHandoff
                  handoff={stage.handoff}
                  fromLabel={stage.fromLane.label}
                  toLabel={stage.toLane.label}
                  dropped={stage.dropped}
                  defaultOpen={stage.kind === "send-back"}
                  className="border-0! bg-transparent! py-0! shadow-none! [&>[data-slot=card-content]]:px-0!"
                />
              </div>
            </li>
          );
        })}
      </ol>
    </AgentPieceCard>
  );
}
