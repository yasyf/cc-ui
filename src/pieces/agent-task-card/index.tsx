import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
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
import {
  AgentChevron,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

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
  note?: string;
}

export interface AgentTask {
  id: string;
  title: string;
  status?: string;
  historyAsOf: string;
  totalDuration: string;
  totalCost: string;
  reworkCount?: number;
  runs: readonly AgentTaskRun[];
}

export interface AgentTaskCardProps {
  task: AgentTask;
  replayAsOf?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  renderRunDetail?: (run: AgentTaskRun) => React.ReactNode;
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

function outcomeStatus(outcome?: AgentRunOutcome): AgentStatus | undefined {
  switch (outcome) {
    case "sent-back":
    case "failed":
      return "failed";
    case "running":
      return "running";
    case "passed":
      return "done";
    default:
      return undefined;
  }
}

export function AgentTaskCard({
  task,
  replayAsOf,
  open,
  onOpenChange,
  renderRunDetail,
}: AgentTaskCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : uncontrolledOpen;

  const handleOpenChange = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const totals = formatTaskTotals(task.totalDuration, task.totalCost);
  const runCountLabel = `${task.runs.length} ${task.runs.length === 1 ? "run" : "runs"}`;
  const hasRunningRun = task.runs.some((run) => run.outcome === "running");
  const expandLabel = hasRunningRun
    ? `Show run history (${runCountLabel})`
    : `Show completed history (${runCountLabel})`;
  const historyLabel = hasRunningRun
    ? `Run history · as of ${task.historyAsOf}`
    : `Completed history · as of ${task.historyAsOf}`;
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
        className="min-w-0"
      >
        <CardHeader className="min-w-0 grid-cols-1 px-4 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              data-slot="task-card-id"
              className="font-mono font-semibold"
            >
              {task.id}
            </Badge>
            <CardTitle className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug">
              {task.title}
            </CardTitle>
            {hasRework ? (
              <Badge
                variant="destructive"
                data-slot="task-card-rework"
              >
                {task.reworkCount === 1
                  ? "1 rework"
                  : `${task.reworkCount} reworks`}
              </Badge>
            ) : null}
          </div>

          <CardDescription className="grid min-w-0 grid-cols-1 gap-1.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span
                data-slot="task-card-totals"
                className="min-w-0 max-w-full [overflow-wrap:anywhere] font-medium text-foreground"
              >
                {totals}
              </span>
              <span aria-hidden="true">·</span>
              <span
                data-slot="task-card-run-count"
                className="min-w-0 max-w-full [overflow-wrap:anywhere]"
              >
                {runCountLabel}
              </span>
              {task.status ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    data-slot="task-card-status"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere]"
                  >
                    {task.status}
                  </span>
                </>
              ) : null}
            </div>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Badge
                variant="muted"
                data-slot="task-card-history-scope"
                className="text-foreground"
              >
                {historyLabel}
              </Badge>
              {showReplayDistinction ? (
                <span
                  data-slot="task-card-timeframe-note"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  {`Distinct from ${replayAsOf} replay`}
                </span>
              ) : null}
            </div>
          </CardDescription>
        </CardHeader>

        <CardContent className="grid min-w-0 grid-cols-1 gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-task-history-trigger={task.id}
                className="h-auto min-h-8 w-full min-w-0 max-w-full shrink cursor-pointer whitespace-normal py-1.5 text-left [overflow-wrap:anywhere] sm:w-auto"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {isOpen ? "Hide history" : expandLabel}
                </span>
                <AgentChevron open={isOpen} />
              </Button>
            </CollapsibleTrigger>
          </div>

          <CollapsibleContent>
            <div
              data-slot="task-card-history"
              className="grid min-w-0 grid-cols-1 gap-3 border-t pt-4"
            >
              <div
                data-slot="task-card-history-header"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
              >
                <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-semibold text-foreground">
                  {historyLabel}
                </span>
                <span
                  data-slot="task-card-history-totals"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere]"
                >
                  {totals}
                </span>
              </div>

              <ol
                data-slot="task-card-runs"
                className="grid min-w-0 grid-cols-1 gap-2.5"
              >
                {task.runs.map((run) => {
                  const isDestructive =
                    run.outcome === "sent-back" || run.outcome === "failed";
                  const isPassed = run.outcome === "passed";
                  const outcomeText = defaultOutcomeLabel(run.outcome);
                  const runDetail = renderRunDetail?.(run);
                  const hasRunDetail =
                    runDetail != null &&
                    typeof runDetail !== "boolean" &&
                    runDetail !== "";

                  return (
                    <li
                      key={run.id}
                      data-slot="task-run"
                      data-run-id={run.id}
                      data-run-outcome={run.outcome ?? "completed"}
                      className={cn(
                        "grid min-w-0 grid-cols-1 gap-1.5 rounded-lg border p-3 text-sm",
                        isDestructive
                          ? "border-destructive/40 bg-destructive/5"
                          : isPassed
                            ? "border-border bg-secondary/40"
                            : "bg-background",
                      )}
                    >
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                          <span
                            data-slot="task-run-id"
                            className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                          >
                            {run.id}
                          </span>
                          <span
                            data-slot="task-run-kind"
                            className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-foreground"
                          >
                            {run.kind}
                          </span>
                          {outcomeText ? (
                            <AgentStatusBadge
                              status={outcomeStatus(run.outcome)}
                              label={outcomeText}
                              slot="task-run-outcome"
                              size="default"
                            />
                          ) : null}
                        </div>

                        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-muted-foreground">
                          <span
                            data-slot="task-run-window"
                            className="min-w-0 max-w-full [overflow-wrap:anywhere]"
                          >
                            {run.window}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            data-slot="task-run-cost"
                            className="min-w-0 max-w-full [overflow-wrap:anywhere] font-medium text-foreground"
                          >
                            {run.cost}
                          </span>
                        </div>
                      </div>

                      {run.note ? (
                        <p
                          data-slot="task-run-note"
                          className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                        >
                          {run.note}
                        </p>
                      ) : null}

                      {hasRunDetail ? (
                        <div
                          data-slot="task-run-detail"
                          className="min-w-0 pt-1"
                        >
                          {runDetail}
                        </div>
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
