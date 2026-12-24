import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import { AgentStatusBadge, Badge } from "../agent-shared/index.tsx";

export type AgentLaneStatus = "working" | "idle";

export interface AgentLane {
  id: string;
  role: string;
  status: AgentLaneStatus;
  runId?: string;
  taskId?: string;
  taskTitle?: string;
  detail?: string;
  reworkCount?: number;
}

export interface AgentQueuedTask {
  id: string;
  title?: string;
  waitReason: string;
}

export interface AgentLanesProps {
  title?: string;
  replayAsOf?: string;
  lanes: readonly AgentLane[];
  queued?: readonly AgentQueuedTask[];
  selectedTaskId?: string | null;
  onSelectTask?: (taskId: string, lane: AgentLane) => void;
  children?: React.ReactNode;
}

export function formatReworkCount(count: number): string {
  return count === 1 ? "1 rework" : `${count} reworks`;
}

function laneTriggerLabel(taskId: string, selected: boolean): string {
  return `${selected ? "Viewing" : "Open"} ${taskId}`;
}

function laneTriggerAriaLabel(
  lane: AgentLane,
  taskId: string,
  selected: boolean,
): string {
  const action = laneTriggerLabel(taskId, selected);
  const runPart = lane.runId ? ` on ${lane.runId}` : "";
  const titlePart = lane.taskTitle ? ` (${lane.taskTitle})` : "";
  return `${lane.role}${runPart}: ${action}${titlePart}`;
}

export function AgentLanes({
  title = "Agent lanes",
  replayAsOf,
  lanes,
  queued,
  selectedTaskId,
  onSelectTask,
  children,
}: AgentLanesProps) {
  const replayBadge = replayAsOf ? `Replay · ${replayAsOf}` : undefined;

  return (
    <Card
      data-piece="agent-lanes"
      data-replay-as-of={replayAsOf ?? undefined}
      className="min-w-0"
    >
      <CardHeader className="flex min-w-0 flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
        <CardTitle className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug">
          {title}
        </CardTitle>
        {replayBadge ? (
          <CardAction className="min-w-0 max-w-full">
            <Badge
              variant="secondary"
              data-slot="agent-lanes-replay-badge"
              className="px-2.5"
            >
              {replayBadge}
            </Badge>
          </CardAction>
        ) : null}
      </CardHeader>

      <CardContent className="grid min-w-0 grid-cols-1 gap-4 px-4 sm:px-6">
        <ul
          role="list"
          data-slot="agent-lanes-list"
          className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3"
        >
          {lanes.map((lane) => {
            const taskId = lane.taskId;
            const isIdle = lane.status === "idle";
            const isSelected = Boolean(
              selectedTaskId != null && taskId === selectedTaskId,
            );
            const isInteractive = Boolean(taskId && onSelectTask);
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
                  onClick={
                    taskId && onSelectTask
                      ? () => onSelectTask(taskId, lane)
                      : undefined
                  }
                  className={cn(
                    "flex h-full min-w-0 flex-col justify-between gap-3 rounded-lg border p-3.5 transition-colors",
                    isIdle
                      ? "border-dashed bg-muted/40"
                      : "bg-background shadow-xs",
                    isInteractive && "cursor-pointer hover:border-foreground/30",
                    isSelected && "border-primary bg-accent/40 ring-1 ring-primary/25",
                  )}
                >
                  <div className="grid min-w-0 grid-cols-1 gap-2">
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                      <span
                        data-slot="agent-lane-role"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                      >
                        {lane.role}
                      </span>
                      <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                        <AgentStatusBadge
                          status={lane.status}
                          slot="agent-lane-status"
                          size="default"
                        />
                        {lane.runId && !isIdle ? (
                          <Badge
                            variant="secondary"
                            data-slot="agent-lane-run"
                            className="font-mono"
                          >
                            {lane.runId}
                          </Badge>
                        ) : null}
                      </span>
                    </div>

                    {taskId || lane.taskTitle ? (
                      <div
                        data-slot="agent-lane-task"
                        className="min-w-0 [overflow-wrap:anywhere] text-sm text-foreground"
                      >
                        {taskId ? (
                          <span className="font-mono text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">
                            {taskId}
                          </span>
                        ) : null}
                        {taskId && lane.taskTitle ? (
                          <span aria-hidden="true"> · </span>
                        ) : null}
                        {lane.taskTitle ? <span>{lane.taskTitle}</span> : null}
                      </div>
                    ) : null}

                    {lane.detail ? (
                      <p
                        data-slot="agent-lane-detail"
                        className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                      >
                        {lane.detail}
                      </p>
                    ) : null}

                    {hasRework ? (
                      <Badge
                        variant="destructive"
                        data-slot="agent-lane-rework"
                      >
                        {formatReworkCount(lane.reworkCount!)}
                      </Badge>
                    ) : null}
                  </div>

                  {taskId && onSelectTask ? (
                    <Button
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      data-lane-trigger={lane.id}
                      aria-pressed={isSelected}
                      aria-label={laneTriggerAriaLabel(lane, taskId, isSelected)}
                      className="h-auto min-h-8 w-full min-w-0 max-w-full shrink cursor-pointer whitespace-normal py-1.5 text-center [overflow-wrap:anywhere]"
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectTask(taskId, lane);
                      }}
                    >
                      {laneTriggerLabel(taskId, isSelected)}
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>

        {queued && queued.length > 0 ? (
          <section
            aria-label="Queued"
            data-slot="agent-lanes-queued"
            className="min-w-0 rounded-lg border bg-muted/30 p-3.5"
          >
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Queued
            </div>
            <ul role="list" className="grid min-w-0 grid-cols-1 gap-2">
              {queued.map((item) => (
                <li
                  key={item.id}
                  data-slot="agent-queued-item"
                  data-task-id={item.id}
                  className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm"
                >
                  <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground">
                    {item.id}
                    {item.title ? (
                      <span className="font-sans font-normal text-muted-foreground">
                        {` · ${item.title}`}
                      </span>
                    ) : null}
                  </span>
                  <span
                    data-slot="agent-queued-wait"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm text-muted-foreground"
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
