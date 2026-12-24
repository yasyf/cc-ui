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

export type AgentGroupStatus =
  | "running"
  | "done"
  | "failed"
  | "waiting"
  | "idle"
  | "queued"
  | "stopped";

export interface AgentGroupWorker {
  id: string;
  label: string;
  status: AgentGroupStatus;
  statusLabel?: string;
  headline?: string;
  attempt?: number;
  currentStep?: string;
  timestamp?: string;
}

export interface AgentGroupProps {
  id?: string;
  label: string;
  summary?: string;
  workers: readonly AgentGroupWorker[];
  workerUnit?: string;
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const STATUS_ORDER: readonly AgentGroupStatus[] = [
  "done",
  "running",
  "failed",
  "waiting",
  "queued",
  "idle",
  "stopped",
];

const STATUS_LABELS: Record<AgentGroupStatus, string> = {
  running: "Running",
  done: "Done",
  failed: "Failed",
  waiting: "Waiting",
  idle: "Idle",
  queued: "Queued",
  stopped: "Stopped",
};

const STATUS_CLASSES: Record<AgentGroupStatus, string> = {
  running: "border-primary/30 bg-primary text-primary-foreground",
  done: "border-border bg-secondary text-secondary-foreground",
  failed: "border-destructive/40 bg-destructive text-white",
  waiting: "border-border bg-muted text-muted-foreground",
  idle: "border-border bg-muted text-muted-foreground",
  queued: "border-border bg-muted text-muted-foreground",
  stopped: "border-border bg-muted text-muted-foreground",
};

export function formatGroupHeading(
  label: string,
  workerCount: number,
  unit = "worker",
): string {
  const safeCount = Math.max(0, Math.floor(workerCount));
  const noun = safeCount === 1 ? unit : `${unit}s`;
  return `${label.trim()} · ${safeCount} ${noun}`;
}

export function formatWorkerHeadline(
  worker: Pick<AgentGroupWorker, "headline" | "attempt" | "currentStep">,
): string {
  if (worker.headline && worker.headline.trim().length > 0) {
    return worker.headline.trim();
  }
  const parts: string[] = [];
  if (typeof worker.attempt === "number" && Number.isFinite(worker.attempt)) {
    parts.push(`Attempt ${worker.attempt}`);
  }
  if (worker.currentStep && worker.currentStep.trim().length > 0) {
    parts.push(worker.currentStep.trim());
  }
  return parts.join(" · ");
}

export function summarizeGroupStatuses(
  workers: readonly Pick<AgentGroupWorker, "status">[],
): string {
  const counts = new Map<AgentGroupStatus, number>();
  for (const worker of workers) {
    counts.set(worker.status, (counts.get(worker.status) ?? 0) + 1);
  }
  const parts: string[] = [];
  for (const status of STATUS_ORDER) {
    const count = counts.get(status);
    if (count) {
      parts.push(`${count} ${STATUS_LABELS[status].toLowerCase()}`);
    }
  }
  return parts.join(" · ");
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={open ? "size-3.5 rotate-180 transition-transform" : "size-3.5 transition-transform"}
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

export function AgentGroup({
  id,
  label,
  summary,
  workers,
  workerUnit = "worker",
  title,
  description,
  ariaLabel,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  className,
}: AgentGroupProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(defaultOpen);
  const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  const heading = formatGroupHeading(label, workers.length, workerUnit);
  const rollup = React.useMemo(() => summarizeGroupStatuses(workers), [workers]);

  return (
    <Card
      data-piece="agent-group"
      data-group-id={id}
      aria-label={ariaLabel ?? title ?? heading}
      className={cn("min-w-0 gap-0 overflow-hidden py-4", className)}
    >
      {title || description ? (
        <CardHeader className="gap-1 px-4 pb-3 sm:px-6">
          {title ? (
            <CardTitle className="min-w-0 break-words text-base leading-snug">
              {title}
            </CardTitle>
          ) : null}
          {description ? (
            <CardDescription className="min-w-0 break-words">
              {description}
            </CardDescription>
          ) : null}
        </CardHeader>
      ) : null}

      <CardContent className="px-4 sm:px-6">
        <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
          <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant={isOpen ? "secondary" : "ghost"}
                size="sm"
                data-agent-group-trigger=""
                className="h-auto! min-h-10 w-full min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-none px-3 py-2.5 text-left whitespace-normal! cursor-pointer"
              >
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span
                    data-slot="agent-group-heading"
                    className="min-w-0 break-words text-sm font-semibold text-foreground"
                  >
                    {heading}
                  </span>
                  {summary ? (
                    <span
                      data-slot="agent-group-summary"
                      className="min-w-0 break-words text-xs font-normal text-muted-foreground"
                    >
                      {summary}
                    </span>
                  ) : null}
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {rollup ? (
                    <span
                      data-slot="agent-group-rollup"
                      className="text-xs font-medium tabular-nums text-muted-foreground"
                    >
                      {rollup}
                    </span>
                  ) : null}
                  <ChevronIcon open={isOpen} />
                </span>
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <ul
                data-slot="agent-group-workers"
                className="m-0 flex min-w-0 list-none flex-col divide-y divide-border border-t p-0"
              >
                {workers.map((worker) => {
                  const statusText = worker.statusLabel ?? STATUS_LABELS[worker.status];
                  const statusClass = STATUS_CLASSES[worker.status];
                  const headline = formatWorkerHeadline(worker);
                  return (
                    <li
                      key={worker.id}
                      data-slot="agent-group-worker"
                      data-worker-id={worker.id}
                      data-status={worker.status}
                      className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2"
                    >
                      <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span
                          data-slot="agent-group-worker-label"
                          className="shrink-0 font-mono text-xs font-semibold text-foreground"
                        >
                          {worker.label}
                        </span>
                        {headline ? (
                          <span
                            data-slot="agent-group-worker-headline"
                            className="min-w-0 break-words text-sm text-foreground"
                          >
                            {headline}
                          </span>
                        ) : null}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {worker.timestamp ? (
                          <span
                            data-slot="agent-group-worker-time"
                            className="shrink-0 text-xs tabular-nums text-muted-foreground"
                          >
                            {worker.timestamp}
                          </span>
                        ) : null}
                        <span
                          data-slot="agent-group-worker-status"
                          className={cn(
                            "inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs leading-tight font-medium",
                            statusClass,
                          )}
                        >
                          {statusText}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
