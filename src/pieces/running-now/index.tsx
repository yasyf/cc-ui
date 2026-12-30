import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AgentChevron,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";
import { formatMonitorClock } from "../agent-monitor/index.tsx";
import { formatDurationSec } from "../agent-timing/index.tsx";

export const DEFAULT_PANEL_TITLE = "Running now";
export const DEFAULT_EMPTY_TEXT = "Nothing running right now.";
export const NO_CURRENT_STEP_TEXT = "No current step";
export const NO_STEP_STATUS_TEXT = "No status recorded";

export type RunningNowTaskStatus = "running" | "working" | "waiting";
export type RunningNowStepStatus = "done" | "running" | "waiting" | "failed";

export interface RunningNowStep {
  id: string;
  label: string;
  status?: RunningNowStepStatus | null;
  detail?: string;
  startedAtSec?: number | null;
  durationSec?: number | null;
}

export interface RunningNowTask {
  id: string;
  title: string;
  taskId?: string;
  agent?: string;
  runId?: string;
  status: RunningNowTaskStatus;
  statusLabel?: string;
  startedAtSec?: number | null;
  elapsedSec?: number | null;
  currentStep?: string | null;
  waitingQuestion?: string;
  waitingTargetId?: string;
  waitingTargetLabel?: string;
  steps?: readonly RunningNowStep[] | null;
}

export interface RunningNowResolvedStep {
  id: string;
  label: string;
  status?: RunningNowStepStatus;
  detail?: string;
  startedAtSec?: number;
  durationSec?: number;
}

export interface RunningNowResolvedTask {
  id: string;
  title: string;
  taskId?: string;
  agent?: string;
  runId?: string;
  status: RunningNowTaskStatus;
  statusLabel?: string;
  startedAtSec?: number;
  elapsedSec?: number;
  currentStep?: string;
  waitingQuestion?: string;
  waitingTargetId?: string;
  waitingTargetLabel?: string;
  steps: readonly RunningNowResolvedStep[];
}

export interface RunningNowModel {
  panelTitle: string;
  emptyText: string;
  snapshotAtSec?: number;
  snapshotLabel?: string;
  tasks: readonly RunningNowResolvedTask[];
  runningCount: number;
  waitingCount: number;
  countsSummary: string;
  pillSummary: string;
}

export interface RunningNowProps {
  tasks: readonly RunningNowTask[];
  snapshotAtSec?: number;
  snapshotLabel?: string;
  ariaLabel?: string;
  panelTitle?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onOpenWaiting?: (task: RunningNowResolvedTask) => void;
  closeOnOpenWaiting?: boolean;
  emptyText?: string;
  className?: string;
}

const VALID_TASK_STATUSES = new Set<RunningNowTaskStatus>([
  "running",
  "working",
  "waiting",
]);

const VALID_STEP_STATUSES = new Set<RunningNowStepStatus>([
  "done",
  "running",
  "waiting",
  "failed",
]);

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

const WAITING_BADGE_CLASS =
  "border-amber-600/50 bg-amber-100 text-amber-950 dark:border-amber-400/50 dark:bg-amber-950/60 dark:text-amber-100";

function assertRequiredDisplayText(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a non-empty display-safe string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be display-safe single-line text without control characters`,
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new TypeError(`${field} must be a non-empty display-safe string`);
  }
  return trimmed;
}

function assertOptionalDisplayText(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a display-safe string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be display-safe single-line text without control characters`,
    );
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function assertOptionalNonNegativeSec(
  value: unknown,
  field: string,
): number | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${field} must be a non-negative finite number`);
  }
  return value;
}

function getActiveElementInDocument(node: Element | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if ("activeElement" in root) {
    const active = (root as Document | ShadowRoot).activeElement;
    if (active) return active;
  }
  return node.ownerDocument?.activeElement ?? null;
}

export function formatRunningNowCounts(
  runningCount: number,
  waitingCount: number,
): string {
  if (
    typeof runningCount !== "number" ||
    !Number.isInteger(runningCount) ||
    runningCount < 0
  ) {
    throw new TypeError(
      "RunningNow runningCount must be a non-negative integer",
    );
  }
  if (
    typeof waitingCount !== "number" ||
    !Number.isInteger(waitingCount) ||
    waitingCount < 0
  ) {
    throw new TypeError(
      "RunningNow waitingCount must be a non-negative integer",
    );
  }
  const parts: string[] = [];
  if (runningCount > 0) parts.push(`${runningCount} running`);
  if (waitingCount > 0) parts.push(`${waitingCount} waiting`);
  return parts.length > 0 ? parts.join(" · ") : "Idle";
}

export function formatRunningNowPillSummary(
  model: Pick<RunningNowModel, "panelTitle" | "countsSummary">,
): string {
  return `${model.panelTitle} · ${model.countsSummary}`;
}

export function buildRunningNowModel(props: RunningNowProps): RunningNowModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("RunningNow requires a props object");
  }
  if (!Array.isArray(props.tasks)) {
    throw new TypeError("RunningNow requires a tasks array");
  }

  const panelTitle =
    assertOptionalDisplayText(props.panelTitle, "RunningNow panelTitle") ??
    DEFAULT_PANEL_TITLE;
  const emptyText =
    assertOptionalDisplayText(props.emptyText, "RunningNow emptyText") ??
    DEFAULT_EMPTY_TEXT;
  const snapshotAtSec = assertOptionalNonNegativeSec(
    props.snapshotAtSec,
    "RunningNow snapshotAtSec",
  );
  const snapshotLabel = assertOptionalDisplayText(
    props.snapshotLabel,
    "RunningNow snapshotLabel",
  );
  assertOptionalDisplayText(props.ariaLabel, "RunningNow ariaLabel");

  const seenTaskIds = new Set<string>();
  const resolvedTasks: RunningNowResolvedTask[] = [];
  let runningCount = 0;
  let waitingCount = 0;

  for (let i = 0; i < props.tasks.length; i++) {
    const raw = props.tasks[i];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new TypeError(`RunningNow tasks[${i}] must be an object`);
    }

    const id = assertRequiredDisplayText(raw.id, `RunningNow tasks[${i}].id`);
    if (seenTaskIds.has(id)) {
      throw new TypeError(`RunningNow received duplicate task id "${id}"`);
    }
    seenTaskIds.add(id);

    const title = assertRequiredDisplayText(
      raw.title,
      `RunningNow tasks[${i}].title`,
    );
    if (!VALID_TASK_STATUSES.has(raw.status)) {
      throw new TypeError(
        `RunningNow tasks[${i}].status must be "running", "working", or "waiting"`,
      );
    }

    const taskId = assertOptionalDisplayText(
      raw.taskId,
      `RunningNow tasks[${i}].taskId`,
    );
    const agent = assertOptionalDisplayText(
      raw.agent,
      `RunningNow tasks[${i}].agent`,
    );
    const runId = assertOptionalDisplayText(
      raw.runId,
      `RunningNow tasks[${i}].runId`,
    );
    const statusLabel = assertOptionalDisplayText(
      raw.statusLabel,
      `RunningNow tasks[${i}].statusLabel`,
    );
    const startedAtSec = assertOptionalNonNegativeSec(
      raw.startedAtSec,
      `RunningNow tasks[${i}].startedAtSec`,
    );
    const explicitElapsedSec = assertOptionalNonNegativeSec(
      raw.elapsedSec,
      `RunningNow tasks[${i}].elapsedSec`,
    );
    if (
      startedAtSec !== undefined &&
      snapshotAtSec !== undefined &&
      startedAtSec > snapshotAtSec
    ) {
      throw new TypeError(
        `RunningNow tasks[${i}].startedAtSec cannot exceed snapshotAtSec`,
      );
    }
    const elapsedSec =
      explicitElapsedSec !== undefined
        ? explicitElapsedSec
        : startedAtSec !== undefined && snapshotAtSec !== undefined
          ? snapshotAtSec - startedAtSec
          : undefined;

    const currentStep = assertOptionalDisplayText(
      raw.currentStep,
      `RunningNow tasks[${i}].currentStep`,
    );
    const waitingQuestion = assertOptionalDisplayText(
      raw.waitingQuestion,
      `RunningNow tasks[${i}].waitingQuestion`,
    );
    const rawTargetId = assertOptionalDisplayText(
      raw.waitingTargetId,
      `RunningNow tasks[${i}].waitingTargetId`,
    );
    const waitingTargetLabel = assertOptionalDisplayText(
      raw.waitingTargetLabel,
      `RunningNow tasks[${i}].waitingTargetLabel`,
    );

    if (
      raw.steps !== undefined &&
      raw.steps !== null &&
      !Array.isArray(raw.steps)
    ) {
      throw new TypeError(`RunningNow tasks[${i}].steps must be an array`);
    }

    const seenStepIds = new Set<string>();
    const resolvedSteps: RunningNowResolvedStep[] = [];
    if (Array.isArray(raw.steps)) {
      for (let j = 0; j < raw.steps.length; j++) {
        const rawStep = raw.steps[j];
        if (!rawStep || typeof rawStep !== "object" || Array.isArray(rawStep)) {
          throw new TypeError(
            `RunningNow tasks[${i}].steps[${j}] must be an object`,
          );
        }
        const stepId = assertRequiredDisplayText(
          rawStep.id,
          `RunningNow tasks[${i}].steps[${j}].id`,
        );
        if (seenStepIds.has(stepId)) {
          throw new TypeError(
            `RunningNow tasks[${i}] received duplicate step id "${stepId}"`,
          );
        }
        seenStepIds.add(stepId);

        const label = assertRequiredDisplayText(
          rawStep.label,
          `RunningNow tasks[${i}].steps[${j}].label`,
        );
        let stepStatus: RunningNowStepStatus | undefined;
        if (rawStep.status !== undefined && rawStep.status !== null) {
          if (!VALID_STEP_STATUSES.has(rawStep.status)) {
            throw new TypeError(
              `RunningNow tasks[${i}].steps[${j}].status must be "done", "running", "waiting", or "failed"`,
            );
          }
          stepStatus = rawStep.status;
        }

        const detail = assertOptionalDisplayText(
          rawStep.detail,
          `RunningNow tasks[${i}].steps[${j}].detail`,
        );
        const stepStartedAtSec = assertOptionalNonNegativeSec(
          rawStep.startedAtSec,
          `RunningNow tasks[${i}].steps[${j}].startedAtSec`,
        );
        const stepDurationSec = assertOptionalNonNegativeSec(
          rawStep.durationSec,
          `RunningNow tasks[${i}].steps[${j}].durationSec`,
        );

        resolvedSteps.push({
          id: stepId,
          label,
          status: stepStatus,
          detail,
          startedAtSec: stepStartedAtSec,
          durationSec: stepDurationSec,
        });
      }
    }

    if (raw.status === "waiting") {
      waitingCount += 1;
    } else {
      runningCount += 1;
    }

    resolvedTasks.push({
      id,
      title,
      taskId,
      agent,
      runId,
      status: raw.status,
      statusLabel,
      startedAtSec,
      elapsedSec,
      currentStep,
      waitingQuestion,
      waitingTargetId:
        raw.status === "waiting" ? (rawTargetId ?? id) : undefined,
      waitingTargetLabel:
        raw.status === "waiting" ? waitingTargetLabel : undefined,
      steps: resolvedSteps,
    });
  }

  const countsSummary = formatRunningNowCounts(runningCount, waitingCount);
  const pillSummary = formatRunningNowPillSummary({
    panelTitle,
    countsSummary,
  });

  return {
    panelTitle,
    emptyText,
    snapshotAtSec,
    snapshotLabel,
    tasks: resolvedTasks,
    runningCount,
    waitingCount,
    countsSummary,
    pillSummary,
  };
}

export function validateRunningNowProps(props: RunningNowProps): void {
  buildRunningNowModel(props);
}

function getStepBadgeStatus(status?: RunningNowStepStatus): AgentStatus {
  return status ?? "idle";
}

function getStepBadgeLabel(status?: RunningNowStepStatus): string {
  switch (status) {
    case "done":
      return "Done";
    case "running":
      return "Running";
    case "waiting":
      return "Waiting";
    case "failed":
      return "Failed";
    default:
      return NO_STEP_STATUS_TEXT;
  }
}

export function RunningNow(props: RunningNowProps) {
  const {
    ariaLabel,
    open: controlledOpen,
    defaultOpen = false,
    onOpenChange,
    onOpenWaiting,
    closeOnOpenWaiting = true,
    className,
  } = props;
  const model = buildRunningNowModel(props);
  const isControlled = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const panelRef = React.useRef<HTMLDivElement | null>(null);

  const setOpenState = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      if (nextOpen !== open) {
        onOpenChange?.(nextOpen);
      }
    },
    [isControlled, onOpenChange, open],
  );

  const closeAndReturnFocus = React.useCallback(() => {
    const active = getActiveElementInDocument(rootRef.current);
    const shouldRestoreFocus =
      !active ||
      active === rootRef.current?.ownerDocument?.body ||
      Boolean(rootRef.current?.contains(active));
    setOpenState(false);
    if (shouldRestoreFocus) {
      triggerRef.current?.focus();
    }
  }, [setOpenState]);

  const handleOpenWaiting = React.useCallback(
    (task: RunningNowResolvedTask) => {
      onOpenWaiting?.(task);
      if (closeOnOpenWaiting) {
        const activeAfterCallback = getActiveElementInDocument(rootRef.current);
        const focusStillInsidePanel =
          !activeAfterCallback ||
          activeAfterCallback === rootRef.current?.ownerDocument?.body ||
          Boolean(panelRef.current?.contains(activeAfterCallback));
        setOpenState(false);
        if (focusStillInsidePanel) {
          triggerRef.current?.focus({ preventScroll: true });
        }
      }
    },
    [closeOnOpenWaiting, onOpenWaiting, setOpenState],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (
      event.repeat &&
      (event.key === "Escape" ||
        (target?.tagName === "BUTTON" &&
          (event.key === "Enter" ||
            event.key === " " ||
            event.key === "Spacebar")))
    ) {
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      closeAndReturnFocus();
    }
  };

  const groupAriaLabel =
    assertOptionalDisplayText(ariaLabel, "RunningNow ariaLabel") ??
    model.panelTitle;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={groupAriaLabel}
      data-piece="running-now"
      data-slot="running-now"
      onKeyDown={handleKeyDown}
      className={cn("min-w-0 max-w-full", className)}
    >
      <Collapsible
        open={open}
        onOpenChange={setOpenState}
        className="flex min-w-0 max-w-full flex-col items-start"
      >
        <CollapsibleTrigger asChild>
          <Button
            ref={triggerRef}
            type="button"
            variant="outline"
            data-running-now-trigger=""
            className="h-auto! min-h-11 min-w-11 w-fit max-w-full shrink! scroll-my-3 cursor-pointer flex-wrap items-center justify-start! gap-x-2 gap-y-1 rounded-3xl! px-3.5! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]"
          >
            <span
              data-slot="running-now-pill-title"
              className="min-w-0 max-w-full text-sm font-semibold text-foreground [overflow-wrap:anywhere]"
            >
              {model.panelTitle}
            </span>
            {model.tasks.length === 0 ? (
              <Badge
                variant="muted"
                size="compact"
                data-slot="running-now-pill-idle"
              >
                Idle
              </Badge>
            ) : (
              <>
                {model.runningCount > 0 ? (
                  <Badge
                    variant="default"
                    size="compact"
                    data-slot="running-now-pill-running"
                  >
                    {`${model.runningCount} running`}
                  </Badge>
                ) : null}
                {model.waitingCount > 0 ? (
                  <Badge
                    variant="outline"
                    size="compact"
                    data-slot="running-now-pill-waiting"
                    className={WAITING_BADGE_CLASS}
                  >
                    {`${model.waitingCount} waiting`}
                  </Badge>
                ) : null}
              </>
            )}
            <AgentChevron open={open} />
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent className="w-full min-w-0 max-w-xl">
          <div
            ref={panelRef}
            role="region"
            aria-label={`${model.panelTitle} tasks`}
            data-slot="running-now-panel"
            className="mt-2 flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4"
          >
            <div
              data-slot="running-now-panel-header"
              className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2.5"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <span
                    data-slot="running-now-panel-heading"
                    className="min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                  >
                    {model.panelTitle}
                  </span>
                  <span
                    data-slot="running-now-panel-counts"
                    className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
                  >
                    {model.countsSummary}
                  </span>
                </div>
                {model.snapshotLabel ? (
                  <span
                    data-slot="running-now-snapshot"
                    className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs text-muted-foreground"
                  >
                    {model.snapshotLabel}
                  </span>
                ) : null}
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                data-running-now-close=""
                aria-label={`Close ${model.panelTitle}`}
                onClick={closeAndReturnFocus}
                className="h-auto! min-h-11 min-w-11 shrink-0 cursor-pointer px-3! py-2!"
              >
                Close
              </Button>
            </div>

            {model.tasks.length === 0 ? (
              <p
                data-slot="running-now-empty"
                className="m-0 min-w-0 [overflow-wrap:anywhere] py-1 text-sm text-muted-foreground"
              >
                {model.emptyText}
              </p>
            ) : (
              <ol
                data-slot="running-now-list"
                className="m-0 flex min-w-0 list-none flex-col gap-2.5 p-0"
              >
                {model.tasks.map((task) => {
                  const isWaiting = task.status === "waiting";
                  const metaParts: string[] = [];
                  if (task.agent) metaParts.push(task.agent);
                  if (task.runId) metaParts.push(task.runId);
                  if (task.elapsedSec !== undefined) {
                    metaParts.push(formatDurationSec(task.elapsedSec));
                  }

                  return (
                    <li
                      key={task.id}
                      data-slot="running-now-task"
                      data-task-id={task.id}
                      data-task-status={task.status}
                      className={cn(
                        "flex min-w-0 flex-col gap-2 rounded-lg border p-3",
                        isWaiting
                          ? "border-amber-500/50 bg-amber-50/60 dark:border-amber-400/40 dark:bg-amber-950/25"
                          : "border-border bg-muted/25",
                      )}
                    >
                      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                            <AgentStatusBadge
                              status={task.status}
                              label={task.statusLabel}
                              slot="running-now-task-status"
                              size="compact"
                              className={
                                isWaiting ? WAITING_BADGE_CLASS : undefined
                              }
                            />
                            {task.taskId ? (
                              <Badge
                                variant="outline"
                                size="compact"
                                data-slot="running-now-task-id"
                                className="font-mono"
                              >
                                {task.taskId}
                              </Badge>
                            ) : null}
                            <span
                              data-slot="running-now-task-title"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                            >
                              {task.title}
                            </span>
                          </div>
                          {metaParts.length > 0 ? (
                            <span
                              data-slot="running-now-task-meta"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                            >
                              {metaParts.join(" · ")}
                            </span>
                          ) : null}
                        </div>

                        {isWaiting ? (
                          <Button
                            type="button"
                            variant="default"
                            size="sm"
                            data-running-now-open={task.waitingTargetId}
                            aria-label={`Open ${task.waitingTargetLabel ?? task.title}`}
                            onClick={() => handleOpenWaiting(task)}
                            className="h-auto! min-h-11 min-w-11 shrink-0 cursor-pointer px-3.5! py-2!"
                          >
                            Open
                          </Button>
                        ) : null}
                      </div>

                      {isWaiting && task.waitingQuestion ? (
                        <p
                          data-slot="running-now-waiting-question"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-amber-950 dark:text-amber-100"
                        >
                          {task.waitingQuestion}
                        </p>
                      ) : null}

                      {task.currentStep ? (
                        <p
                          data-slot="running-now-current-step"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                        >
                          <span className="font-medium text-foreground">
                            Current step:{" "}
                          </span>
                          <span className="font-mono">{task.currentStep}</span>
                        </p>
                      ) : !isWaiting ? (
                        <p
                          data-slot="running-now-current-step"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                        >
                          {NO_CURRENT_STEP_TEXT}
                        </p>
                      ) : null}

                      {task.steps.length > 0 ? (
                        <ol
                          data-slot="running-now-steps"
                          className="m-0 flex min-w-0 list-none flex-col divide-y divide-border/70 rounded-md border border-border/70 bg-background/80 p-0"
                        >
                          {task.steps.map((step) => (
                            <li
                              key={step.id}
                              data-slot="running-now-step"
                              data-step-id={step.id}
                              className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-1 px-2.5 py-1.5 text-xs"
                            >
                              <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                                {step.startedAtSec !== undefined ? (
                                  <span
                                    data-slot="running-now-step-time"
                                    className="font-mono tabular-nums text-muted-foreground"
                                  >
                                    {formatMonitorClock(step.startedAtSec)}
                                  </span>
                                ) : null}
                                <span
                                  data-slot="running-now-step-label"
                                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono font-medium text-foreground"
                                >
                                  {step.label}
                                </span>
                                {step.detail ? (
                                  <span
                                    data-slot="running-now-step-detail"
                                    className="min-w-0 max-w-full [overflow-wrap:anywhere] text-muted-foreground"
                                  >
                                    {step.detail}
                                  </span>
                                ) : null}
                              </div>

                              <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-1.5">
                                {step.durationSec !== undefined ? (
                                  <span
                                    data-slot="running-now-step-duration"
                                    className="font-mono tabular-nums text-muted-foreground"
                                  >
                                    {formatDurationSec(step.durationSec)}
                                  </span>
                                ) : null}
                                <AgentStatusBadge
                                  status={getStepBadgeStatus(step.status)}
                                  label={getStepBadgeLabel(step.status)}
                                  slot="running-now-step-status"
                                  size="compact"
                                  className={
                                    step.status === "waiting"
                                      ? WAITING_BADGE_CLASS
                                      : undefined
                                  }
                                />
                              </div>
                            </li>
                          ))}
                        </ol>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
