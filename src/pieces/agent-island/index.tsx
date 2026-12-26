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
} from "../agent-shared/index.tsx";
import {
  AgentMonitorFinishedRow,
  NO_CURRENT_STEP_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_FINISHED_STEPS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  buildAgentMonitorModel,
  formatMonitorClock,
  type AgentMonitorCurrentStep,
  type AgentMonitorFinishedStep,
  type AgentMonitorModel,
  type AgentMonitorProps,
  type AgentMonitorResolvedStep,
  type AgentMonitorStepOutcome,
} from "../agent-monitor/index.tsx";
import { formatDurationSec } from "../agent-timing/index.tsx";

export {
  NO_CURRENT_STEP_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_FINISHED_STEPS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  type AgentMonitorCurrentStep,
  type AgentMonitorFinishedStep,
  type AgentMonitorResolvedStep,
  type AgentMonitorStepOutcome,
};

export const MAX_ISLAND_FINISHED_STEPS = 3;
export const ISLAND_NO_CURRENT_STEP_TEXT = "No current step";
export const ISLAND_ENDED_TEXT = "Ended";
export const NO_ACTIVE_STEP_TEXT = "No active step.";

export interface AgentIslandProps
  extends Omit<AgentMonitorProps, "cost" | "title" | "description"> {
  actions?: React.ReactNode;
  practiceNotice?: string;
}

export interface AgentIslandModel extends Omit<AgentMonitorModel, "cost"> {
  runLabel: string;
  activityLabel: string;
  runElapsedLabel: string;
  pillSummary: string;
  totalFinishedSteps: number;
  recentFinishedSteps: readonly AgentMonitorResolvedStep[];
  finishedHeading: string;
  practiceNotice?: string;
}

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function assertOptionalDisplaySafeText(
  value: unknown,
  field: string,
): asserts value is string | undefined {
  if (value === undefined) return;
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a display-safe string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be display-safe single-line text without control characters`,
    );
  }
}

function hasRenderableActions(actions: React.ReactNode): boolean {
  if (
    actions === undefined ||
    actions === null ||
    typeof actions === "boolean"
  ) {
    return false;
  }
  if (typeof actions === "string") {
    return actions.trim().length > 0;
  }
  if (Array.isArray(actions)) {
    return actions.some(hasRenderableActions);
  }
  return true;
}

export function formatIslandFinishedHeading(totalCount: number): string {
  if (
    typeof totalCount !== "number" ||
    !Number.isInteger(totalCount) ||
    totalCount < 0
  ) {
    throw new TypeError(
      "AgentIsland finished step count must be a non-negative integer",
    );
  }
  if (totalCount > MAX_ISLAND_FINISHED_STEPS) {
    return `Last ${MAX_ISLAND_FINISHED_STEPS} of ${totalCount} finished steps`;
  }
  return `${totalCount} finished ${totalCount === 1 ? "step" : "steps"}`;
}

export function formatIslandPillSummary(
  model: Pick<
    AgentMonitorModel,
    "agent" | "runId" | "currentStep" | "isEnded" | "runElapsedSec"
  >,
): string {
  const runLabel = model.runId ?? model.agent;
  const activityLabel = model.currentStep
    ? model.currentStep.tool
    : model.isEnded
      ? ISLAND_ENDED_TEXT
      : ISLAND_NO_CURRENT_STEP_TEXT;
  const runElapsedLabel = `run ${formatDurationSec(model.runElapsedSec)}`;
  return `${runLabel} · ${activityLabel} · ${runElapsedLabel}`;
}

export function buildAgentIslandModel(
  props: AgentIslandProps,
): AgentIslandModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("AgentIsland requires a props object");
  }
  assertOptionalDisplaySafeText(
    props.practiceNotice,
    "AgentIsland practiceNotice",
  );

  const monitor = buildAgentMonitorModel({
    ariaLabel: props.ariaLabel,
    agent: props.agent,
    runId: props.runId,
    taskId: props.taskId,
    status: props.status,
    statusLabel: props.statusLabel,
    startedAtSec: props.startedAtSec,
    snapshotAtSec: props.snapshotAtSec,
    endedAtSec: props.endedAtSec,
    currentStep: props.currentStep,
    finishedSteps: props.finishedSteps,
  });

  const { cost: _omittedCost, ...base } = monitor;
  const runLabel = base.runId ?? base.agent;
  const activityLabel = base.currentStep
    ? base.currentStep.tool
    : base.isEnded
      ? ISLAND_ENDED_TEXT
      : ISLAND_NO_CURRENT_STEP_TEXT;
  const runElapsedLabel = `run ${formatDurationSec(base.runElapsedSec)}`;
  const pillSummary = `${runLabel} · ${activityLabel} · ${runElapsedLabel}`;
  const totalFinishedSteps = base.finishedSteps.length;
  const recentFinishedSteps = base.finishedSteps.slice(
    -MAX_ISLAND_FINISHED_STEPS,
  );
  const finishedHeading = formatIslandFinishedHeading(totalFinishedSteps);

  return {
    ...base,
    runLabel,
    activityLabel,
    runElapsedLabel,
    pillSummary,
    totalFinishedSteps,
    recentFinishedSteps,
    finishedHeading,
    practiceNotice: normalizeOptionalText(props.practiceNotice),
  };
}

export function validateAgentIslandProps(props: AgentIslandProps): void {
  buildAgentIslandModel(props);
}

export function AgentIsland(props: AgentIslandProps) {
  const { ariaLabel, className, actions } = props;
  const model = buildAgentIslandModel(props);
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);

  const defaultAriaParts = [model.agent];
  if (model.runId) defaultAriaParts.push(model.runId);
  if (model.taskId) defaultAriaParts.push(model.taskId);
  const islandAriaLabel =
    normalizeOptionalText(ariaLabel) ?? defaultAriaParts.join(" ");

  const runWindowText = model.isEnded
    ? `Started ${formatMonitorClock(model.startedAtSec)} · Ended ${formatMonitorClock(model.endedAtSec!)}`
    : `Started ${formatMonitorClock(model.startedAtSec)} · Snapshot ${formatMonitorClock(model.snapshotAtSec)}`;

  const showActions = hasRenderableActions(actions);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.repeat &&
      (event.key === "Escape" ||
        (event.target === triggerRef.current &&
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
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div
      role="group"
      aria-label={islandAriaLabel}
      data-piece="agent-island"
      data-slot="agent-island"
      onKeyDown={handleKeyDown}
      className={cn("min-w-0 max-w-full", className)}
    >
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="flex min-w-0 max-w-full flex-col items-start"
      >
        <CollapsibleTrigger asChild>
          <Button
            ref={triggerRef}
            type="button"
            variant="outline"
            data-island-trigger=""
            className="h-auto! min-h-11 min-w-11 w-fit max-w-full shrink! scroll-my-3 cursor-pointer flex-wrap items-center justify-start! gap-x-2 gap-y-1 rounded-3xl! px-4! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]"
          >
            <AgentStatusBadge
              status={model.status}
              label={model.statusLabel}
              slot="island-status"
              size="compact"
            />
            <span
              data-slot="island-summary"
              className="flex min-w-0 max-w-full flex-wrap items-center gap-x-1.5 gap-y-0.5 text-sm [overflow-wrap:anywhere]"
            >
              <span
                data-slot="island-run-id"
                className="min-w-0 max-w-full font-mono font-semibold text-foreground [overflow-wrap:anywhere]"
              >
                {model.runLabel}
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                {" · "}
              </span>
              <span
                data-slot="island-activity"
                className={cn(
                  "min-w-0 max-w-full [overflow-wrap:anywhere]",
                  model.currentStep
                    ? "font-mono font-medium text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {model.activityLabel}
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                {" · "}
              </span>
              <span
                data-slot="island-run-elapsed"
                className="min-w-0 max-w-full font-mono text-xs tabular-nums text-muted-foreground [overflow-wrap:anywhere]"
              >
                {model.runElapsedLabel}
              </span>
            </span>
            <AgentChevron open={open} />
          </Button>
        </CollapsibleTrigger>

        <CollapsibleContent className="w-full min-w-0 max-w-md">
          <div
            role="region"
            aria-label={`${model.runLabel} details`}
            data-slot="island-panel"
            className="mt-2 flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-xs"
          >
            <div
              data-slot="island-panel-header"
              className="flex min-w-0 flex-col gap-1"
            >
              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                <span
                  data-slot="island-agent"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                >
                  {model.agent}
                </span>
                {model.runId ? (
                  <Badge
                    variant="outline"
                    size="compact"
                    data-slot="island-panel-run-id"
                    className="font-mono"
                  >
                    {model.runId}
                  </Badge>
                ) : null}
                {model.taskId ? (
                  <Badge
                    variant="secondary"
                    size="compact"
                    data-slot="island-task-id"
                    className="font-mono"
                  >
                    {model.taskId}
                  </Badge>
                ) : null}
              </div>
              <span
                data-slot="island-run-window"
                className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
              >
                {runWindowText}
              </span>
            </div>

            <div
              data-slot="island-current-step"
              className="min-w-0 rounded-lg border border-border bg-muted/30 px-3 py-2"
            >
              <p
                data-slot="island-current-label"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
              >
                Current step
              </p>
              {model.currentStep ? (
                <div className="mt-1 flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span
                    data-slot="island-current-tool"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                  >
                    {model.currentStep.tool}
                  </span>
                  <span
                    data-slot="island-step-clock"
                    className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-mono text-xs tabular-nums"
                  >
                    <span
                      data-slot="island-step-elapsed"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] font-semibold text-foreground"
                    >
                      {formatDurationSec(model.currentStep.elapsedSec)}
                    </span>
                    <span
                      data-slot="island-step-since"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] text-muted-foreground"
                    >
                      {`since ${formatMonitorClock(model.currentStep.startedAtSec)}`}
                    </span>
                  </span>
                </div>
              ) : model.isEnded ? (
                <p
                  data-slot="island-current-ended"
                  className="m-0 mt-1 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                >
                  {NO_ACTIVE_STEP_TEXT}
                </p>
              ) : (
                <p
                  data-slot="island-current-missing"
                  className="m-0 mt-1 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                >
                  {NO_CURRENT_STEP_TEXT}
                </p>
              )}
            </div>

            <div data-slot="island-finished" className="min-w-0 space-y-2">
              <p
                data-slot="island-finished-heading"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
              >
                {model.finishedHeading}
              </p>
              {model.recentFinishedSteps.length === 0 ? (
                <p
                  data-slot="island-finished-empty"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                >
                  {NO_FINISHED_STEPS_TEXT}
                </p>
              ) : (
                <ol
                  data-slot="island-finished-list"
                  className="m-0 flex min-w-0 list-none flex-col divide-y divide-border p-0"
                >
                  {model.recentFinishedSteps.map((step) => (
                    <AgentMonitorFinishedRow key={step.id} step={step} />
                  ))}
                </ol>
              )}
            </div>

            {showActions ? (
              <div
                data-slot="island-actions"
                className="flex min-w-0 flex-wrap items-center gap-2 border-t border-border/80 pt-2.5"
              >
                {actions}
              </div>
            ) : null}

            {model.practiceNotice ? (
              <p
                data-slot="island-practice-notice"
                className="m-0 min-w-0 border-t border-border/80 pt-2 text-xs text-muted-foreground [overflow-wrap:anywhere]"
              >
                {model.practiceNotice}
              </p>
            ) : null}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
