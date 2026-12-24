import * as React from "react";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AGENT_STATUS_ORDER,
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  getAgentStatusLabel,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export type AgentGroupStatus = AgentStatus;

export interface AgentGroupWorker {
  id: string;
  label: string;
  status: AgentGroupStatus;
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
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function formatGroupHeading(label: string, workerCount: number): string {
  const safeCount = Math.max(0, Math.floor(workerCount));
  const noun = safeCount === 1 ? "worker" : "workers";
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
  for (const status of AGENT_STATUS_ORDER) {
    const count = counts.get(status);
    if (count) {
      parts.push(`${count} ${getAgentStatusLabel(status).toLowerCase()}`);
    }
  }
  return parts.join(" · ");
}

export function AgentGroup({
  id,
  label,
  summary,
  workers,
  title,
  description,
  ariaLabel,
  defaultOpen = false,
  onOpenChange,
  className,
}: AgentGroupProps) {
  const [isOpen, setIsOpen] = React.useState<boolean>(defaultOpen);

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      setIsOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  const heading = formatGroupHeading(label, workers.length);
  const rollup = React.useMemo(() => summarizeGroupStatuses(workers), [workers]);

  return (
    <AgentPieceCard
      piece="agent-group"
      groupId={id}
      title={title}
      description={description}
      ariaLabel={ariaLabel ?? title ?? heading}
      className={className}
      contentClassName="px-4 sm:px-6"
    >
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
                <AgentChevron open={isOpen} />
              </span>
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent>
            <ul
              data-slot="agent-group-workers"
              className="m-0 flex min-w-0 list-none flex-col divide-y divide-border border-t p-0"
            >
              {workers.map((worker) => {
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
                      <AgentStatusBadge
                        status={worker.status}
                        slot="agent-group-worker-status"
                        size="default"
                      />
                    </span>
                  </li>
                );
              })}
            </ul>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </AgentPieceCard>
  );
}
