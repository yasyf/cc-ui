import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";

export type AgentLaneStatus = "working" | "idle" | "blocked";

export interface AgentLane {
  id: string;
  role: string;
  status: AgentLaneStatus;
  runId?: string;
  taskId?: string;
  taskTitle?: string;
  detail?: string;
  reworkCount?: number;
  idleLabel?: string;
}

export interface AgentQueuedTask {
  id: string;
  title?: string;
  waitReason: string;
}

export interface AgentLanesProps {
  title?: string;
  description?: string;
  replayAsOf?: string;
  replayLabel?: string;
  lanes: readonly AgentLane[];
  queued?: readonly AgentQueuedTask[];
  queuedHeading?: string;
  selectedTaskId?: string | null;
  selectedLaneId?: string | null;
  onSelectTask?: (taskId: string, lane: AgentLane) => void;
  onSelectLane?: (lane: AgentLane) => void;
  children?: React.ReactNode;
  className?: string;
}

export function formatReworkCount(count: number): string {
  return count === 1 ? "1 rework" : `${count} reworks`;
}

function laneStatusText(lane: AgentLane): string {
  if (lane.status === "idle") return lane.idleLabel ?? "Idle";
  if (lane.status === "blocked") return "Blocked";
  return "Working";
}

function laneTriggerLabel(lane: AgentLane, selected: boolean): string {
  if (lane.taskId) {
    return `${selected ? "Viewing" : "Open"} ${lane.taskId}`;
  }
  return selected ? "Selected" : `Inspect ${lane.role}`;
}

function laneTriggerAriaLabel(lane: AgentLane, selected: boolean): string {
  const action = laneTriggerLabel(lane, selected);
  const runPart = lane.runId ? ` on ${lane.runId}` : "";
  const titlePart = lane.taskTitle ? ` (${lane.taskTitle})` : "";
  return `${lane.role}${runPart}: ${action}${titlePart}`;
}

export function AgentLanes({
  title = "Agent lanes",
  description,
  replayAsOf,
  replayLabel,
  lanes,
  queued,
  queuedHeading = "Queued",
  selectedTaskId,
  selectedLaneId,
  onSelectTask,
  onSelectLane,
  children,
  className,
}: AgentLanesProps) {
  const resolvedReplayLabel =
    replayLabel ?? (replayAsOf ? `Replay · ${replayAsOf}` : undefined);

  const handleSelect = (lane: AgentLane) => {
    onSelectLane?.(lane);
    if (lane.taskId) {
      onSelectTask?.(lane.taskId, lane);
    }
  };

  return (
    <Card
      data-piece="agent-lanes"
      data-replay-as-of={replayAsOf ?? undefined}
      className={cn("min-w-0 overflow-hidden", className)}
    >
      <CardHeader>
        <CardTitle className="min-w-0 break-words text-base leading-snug">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription className="min-w-0 break-words">
            {description}
          </CardDescription>
        ) : null}
        {resolvedReplayLabel ? (
          <CardAction>
            <span
              data-slot="agent-lanes-replay-badge"
              className="inline-flex shrink-0 items-center rounded-md border bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
            >
              {resolvedReplayLabel}
            </span>
          </CardAction>
        ) : null}
      </CardHeader>

      <CardContent className="grid min-w-0 gap-4">
        <ul
          role="list"
          data-slot="agent-lanes-list"
          className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3"
        >
          {lanes.map((lane) => {
            const isIdle = lane.status === "idle";
            const isSelected = Boolean(
              (selectedTaskId != null && lane.taskId === selectedTaskId) ||
                (selectedLaneId != null && lane.id === selectedLaneId),
            );
            const isInteractive = Boolean(
              (lane.taskId && onSelectTask) || onSelectLane,
            );
            const hasRework =
              typeof lane.reworkCount === "number" && lane.reworkCount > 0;

            return (
              <li
                key={lane.id}
                data-slot="agent-lane"
                data-lane-id={lane.id}
                data-lane-status={lane.status}
                data-selected={isSelected ? "true" : "false"}
                className="min-w-0"
              >
                <div
                  data-slot="agent-lane-surface"
                  onClick={isInteractive ? () => handleSelect(lane) : undefined}
                  className={cn(
                    "flex h-full min-w-0 flex-col justify-between gap-3 rounded-lg border p-3.5 transition-colors",
                    isIdle
                      ? "border-dashed bg-muted/40"
                      : "bg-background shadow-xs",
                    isInteractive && "cursor-pointer hover:border-foreground/30",
                    isSelected && "border-primary bg-accent/40 ring-1 ring-primary/25",
                  )}
                >
                  <div className="grid min-w-0 gap-2">
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                      <span
                        data-slot="agent-lane-role"
                        className="min-w-0 break-words text-sm font-semibold text-foreground"
                      >
                        {lane.role}
                      </span>
                      {lane.runId && !isIdle ? (
                        <span
                          data-slot="agent-lane-run"
                          className="inline-flex shrink-0 items-center rounded-md border bg-secondary px-2 py-0.5 font-mono text-xs font-medium text-secondary-foreground"
                        >
                          {lane.runId}
                        </span>
                      ) : (
                        <span
                          data-slot="agent-lane-status"
                          className="inline-flex shrink-0 items-center rounded-md border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
                        >
                          {laneStatusText(lane)}
                        </span>
                      )}
                    </div>

                    {lane.taskId || lane.taskTitle ? (
                      <div
                        data-slot="agent-lane-task"
                        className="min-w-0 break-words text-sm text-foreground"
                      >
                        {lane.taskId ? (
                          <span className="font-mono text-xs font-medium text-muted-foreground">
                            {lane.taskId}
                          </span>
                        ) : null}
                        {lane.taskId && lane.taskTitle ? (
                          <span aria-hidden="true"> · </span>
                        ) : null}
                        {lane.taskTitle ? <span>{lane.taskTitle}</span> : null}
                      </div>
                    ) : null}

                    {lane.detail ? (
                      <p
                        data-slot="agent-lane-detail"
                        className="min-w-0 break-words text-xs text-muted-foreground"
                      >
                        {lane.detail}
                      </p>
                    ) : null}

                    {hasRework ? (
                      <span
                        data-slot="agent-lane-rework"
                        className="inline-flex w-fit items-center rounded-md border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"
                      >
                        {formatReworkCount(lane.reworkCount!)}
                      </span>
                    ) : null}
                  </div>

                  {isInteractive ? (
                    <Button
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      data-lane-trigger={lane.id}
                      aria-pressed={isSelected}
                      aria-label={laneTriggerAriaLabel(lane, isSelected)}
                      className="w-full cursor-pointer"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleSelect(lane);
                      }}
                    >
                      {laneTriggerLabel(lane, isSelected)}
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>

        {queued && queued.length > 0 ? (
          <section
            aria-label={queuedHeading}
            data-slot="agent-lanes-queued"
            className="min-w-0 rounded-lg border bg-muted/30 p-3.5"
          >
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {queuedHeading}
            </div>
            <ul role="list" className="grid min-w-0 gap-2">
              {queued.map((item) => (
                <li
                  key={item.id}
                  data-slot="agent-queued-item"
                  data-task-id={item.id}
                  className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm"
                >
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {item.id}
                    {item.title ? (
                      <span className="font-sans font-normal text-muted-foreground">
                        {` · ${item.title}`}
                      </span>
                    ) : null}
                  </span>
                  <span
                    data-slot="agent-queued-wait"
                    className="min-w-0 break-words text-sm text-muted-foreground"
                  >
                    {item.waitReason}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {children ? (
          <div data-slot="agent-lanes-detail" className="min-w-0">
            {children}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
