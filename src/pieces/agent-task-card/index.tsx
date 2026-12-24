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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";

export type AgentRunOutcome =
  | "completed"
  | "sent-back"
  | "passed"
  | "failed"
  | "running";

export interface AgentTaskRun {
  id: string;
  kind: string;
  window: string;
  cost: string;
  outcome?: AgentRunOutcome;
  outcomeLabel?: string;
  note?: string;
}

export interface AgentTask {
  id: string;
  title: string;
  status?: string;
  historyAsOf: string;
  historyLabel?: string;
  totalDuration: string;
  totalCost: string;
  reworkCount?: number;
  runs: readonly AgentTaskRun[];
}

export interface AgentTaskCardProps {
  task: AgentTask;
  replayAsOf?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  expandLabel?: string;
  collapseLabel?: string;
  onClose?: () => void;
  closeLabel?: string;
  className?: string;
}

export function formatTaskTotals(
  totalDuration: string,
  totalCost: string,
): string {
  return `${totalDuration} · ${totalCost}`;
}

function defaultOutcomeLabel(outcome?: AgentRunOutcome): string | undefined {
  switch (outcome) {
    case "sent-back":
      return "sent back";
    case "passed":
      return "passed";
    case "failed":
      return "failed";
    case "running":
      return "running";
    default:
      return undefined;
  }
}

export function AgentTaskCard({
  task,
  replayAsOf,
  open,
  defaultOpen = false,
  onOpenChange,
  expandLabel,
  collapseLabel = "Hide history",
  onClose,
  closeLabel = "Close",
  className,
}: AgentTaskCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(
    Boolean(defaultOpen),
  );
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : uncontrolledOpen;

  const handleOpenChange = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const totals = formatTaskTotals(task.totalDuration, task.totalCost);
  const runCountLabel = `${task.runs.length} ${task.runs.length === 1 ? "run" : "runs"}`;
  const resolvedExpandLabel =
    expandLabel ?? `Show completed history (${runCountLabel})`;
  const resolvedHistoryLabel =
    task.historyLabel ?? `Completed history · as of ${task.historyAsOf}`;
  const hasRework =
    typeof task.reworkCount === "number" && task.reworkCount > 0;
  const showReplayDistinction =
    Boolean(replayAsOf) && replayAsOf !== task.historyAsOf;

  return (
    <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
      <Card
        data-piece="agent-task-card"
        data-task-id={task.id}
        data-history-as-of={task.historyAsOf}
        className={cn("min-w-0 overflow-hidden", className)}
      >
        <CardHeader>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span
              data-slot="task-card-id"
              className="inline-flex shrink-0 items-center rounded-md border bg-secondary px-2 py-0.5 font-mono text-xs font-semibold text-secondary-foreground"
            >
              {task.id}
            </span>
            <CardTitle className="min-w-0 break-words text-base leading-snug">
              {task.title}
            </CardTitle>
            {hasRework ? (
              <span
                data-slot="task-card-rework"
                className="inline-flex shrink-0 items-center rounded-md border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive"
              >
                {task.reworkCount === 1
                  ? "1 rework"
                  : `${task.reworkCount} reworks`}
              </span>
            ) : null}
          </div>

          <CardDescription className="grid min-w-0 gap-1.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span
                data-slot="task-card-totals"
                className="font-medium text-foreground"
              >
                {totals}
              </span>
              <span aria-hidden="true">·</span>
              <span data-slot="task-card-run-count">{runCountLabel}</span>
              {task.status ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span data-slot="task-card-status">{task.status}</span>
                </>
              ) : null}
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span
                data-slot="task-card-history-scope"
                className="inline-flex items-center rounded-md border bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
              >
                {resolvedHistoryLabel}
              </span>
              {showReplayDistinction ? (
                <span
                  data-slot="task-card-timeframe-note"
                  className="min-w-0 break-words text-xs text-muted-foreground"
                >
                  {`Distinct from ${replayAsOf} replay`}
                </span>
              ) : null}
            </div>
          </CardDescription>

          {onClose ? (
            <CardAction>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                data-task-card-close={task.id}
                aria-label={`${closeLabel} ${task.id}`}
                className="cursor-pointer"
                onClick={onClose}
              >
                {closeLabel}
              </Button>
            </CardAction>
          ) : null}
        </CardHeader>

        <CardContent className="grid min-w-0 gap-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-task-history-trigger={task.id}
                className="w-full cursor-pointer sm:w-auto"
              >
                <span>{isOpen ? collapseLabel : resolvedExpandLabel}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={
                    isOpen
                      ? "size-3.5 rotate-180 transition-transform"
                      : "size-3.5 transition-transform"
                  }
                >
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </Button>
            </CollapsibleTrigger>
          </div>

          <CollapsibleContent>
            <div
              data-slot="task-card-history"
              className="grid min-w-0 gap-3 border-t pt-4"
            >
              <div
                data-slot="task-card-history-header"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
              >
                <span className="font-semibold text-foreground">
                  {resolvedHistoryLabel}
                </span>
                <span data-slot="task-card-history-totals">{totals}</span>
              </div>

              <ol
                data-slot="task-card-runs"
                className="grid min-w-0 gap-2.5"
              >
                {task.runs.map((run) => {
                  const isSentBack = run.outcome === "sent-back";
                  const isPassed = run.outcome === "passed";
                  const outcomeText =
                    run.outcomeLabel ?? defaultOutcomeLabel(run.outcome);

                  return (
                    <li
                      key={run.id}
                      data-slot="task-run"
                      data-run-id={run.id}
                      data-run-outcome={run.outcome ?? "completed"}
                      className={cn(
                        "grid min-w-0 gap-1.5 rounded-lg border p-3 text-sm",
                        isSentBack
                          ? "border-destructive/40 bg-destructive/5"
                          : isPassed
                            ? "border-border bg-secondary/40"
                            : "bg-background",
                      )}
                    >
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <span
                            data-slot="task-run-id"
                            className="font-mono text-xs font-semibold text-foreground"
                          >
                            {run.id}
                          </span>
                          <span
                            data-slot="task-run-kind"
                            className="text-sm font-medium text-foreground"
                          >
                            {run.kind}
                          </span>
                          {outcomeText ? (
                            <span
                              data-slot="task-run-outcome"
                              className={cn(
                                "inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                                isSentBack
                                  ? "border-destructive/40 bg-destructive/10 text-destructive"
                                  : "bg-secondary text-secondary-foreground",
                              )}
                            >
                              {outcomeText}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground">
                          <span data-slot="task-run-window">{run.window}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            data-slot="task-run-cost"
                            className="font-medium text-foreground"
                          >
                            {run.cost}
                          </span>
                        </div>
                      </div>

                      {run.note ? (
                        <p
                          data-slot="task-run-note"
                          className="min-w-0 break-words text-xs text-muted-foreground"
                        >
                          {run.note}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </div>
          </CollapsibleContent>
        </CardContent>
      </Card>
    </Collapsible>
  );
}
