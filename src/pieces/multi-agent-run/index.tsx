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

export type MultiAgentRunStatus =
  | "running"
  | "done"
  | "failed"
  | "waiting"
  | "idle"
  | "queued"
  | "stopped";

export interface MultiAgentRunLead {
  id: string;
  label: string;
  summary?: string;
  status?: MultiAgentRunStatus;
  statusLabel?: string;
}

export interface MultiAgentRunEvent {
  id: string;
  leadId?: string;
  leadLabel?: string;
  title: string;
  timestamp?: string;
  status?: MultiAgentRunStatus;
  statusLabel?: string;
  leadStatus?: MultiAgentRunStatus;
  leadStatusLabel?: string;
  summary?: string;
}

export interface MultiAgentRunProps {
  leads?: readonly MultiAgentRunLead[];
  events: readonly MultiAgentRunEvent[];
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultVisibleCount?: number;
  visibleCount?: number;
  onVisibleCountChange?: (
    visibleCount: number,
    appendedEvent: MultiAgentRunEvent | null,
  ) => void;
  nextLabel?: string;
  resetLabel?: string;
  emptyLabel?: string;
  className?: string;
}

const STATUS_LABELS: Record<MultiAgentRunStatus, string> = {
  running: "Running",
  done: "Done",
  failed: "Failed",
  waiting: "Waiting",
  idle: "Idle",
  queued: "Queued",
  stopped: "Stopped",
};

const STATUS_CLASSES: Record<MultiAgentRunStatus, string> = {
  running: "border-primary/30 bg-primary text-primary-foreground",
  done: "border-border bg-secondary text-secondary-foreground",
  failed: "border-destructive/40 bg-destructive text-white",
  waiting: "border-border bg-muted text-muted-foreground",
  idle: "border-border bg-muted text-muted-foreground",
  queued: "border-border bg-muted text-muted-foreground",
  stopped: "border-border bg-muted text-muted-foreground",
};

export function clampVisibleCount(count: number, total: number): number {
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  if (!Number.isFinite(count)) return safeTotal;
  return Math.min(safeTotal, Math.max(0, Math.floor(count)));
}

export function formatRunProgress(visibleCount: number, totalCount: number): string {
  const safeTotal = Math.max(0, Math.floor(totalCount));
  const safeVisible = clampVisibleCount(visibleCount, safeTotal);
  const noun = safeTotal === 1 ? "event" : "events";
  return `${safeVisible} of ${safeTotal} ${noun}`;
}

export function resolveLeadStatus(
  lead: MultiAgentRunLead,
  visibleEvents: readonly MultiAgentRunEvent[],
): { status?: MultiAgentRunStatus; statusLabel?: string } {
  let status = lead.status;
  let statusLabel = lead.statusLabel;
  for (const event of visibleEvents) {
    if (event.leadId === lead.id && (event.leadStatus || event.leadStatusLabel)) {
      if (event.leadStatus) status = event.leadStatus;
      statusLabel = event.leadStatusLabel;
    }
  }
  return { status, statusLabel };
}

export function MultiAgentRun({
  leads,
  events,
  title,
  description,
  ariaLabel,
  defaultVisibleCount,
  visibleCount: controlledVisibleCount,
  onVisibleCountChange,
  nextLabel = "Next event",
  resetLabel = "Reset",
  emptyLabel = "No events shown yet.",
  className,
}: MultiAgentRunProps) {
  const initialCount = clampVisibleCount(
    defaultVisibleCount ?? events.length,
    events.length,
  );
  const [uncontrolledCount, setUncontrolledCount] = React.useState<number>(initialCount);

  const activeCount = clampVisibleCount(
    controlledVisibleCount !== undefined ? controlledVisibleCount : uncontrolledCount,
    events.length,
  );

  const visibleEvents = React.useMemo(
    () => events.slice(0, activeCount),
    [events, activeCount],
  );

  const hasNext = activeCount < events.length;
  const canReset = activeCount !== initialCount;
  const progressText = formatRunProgress(activeCount, events.length);

  const updateCount = React.useCallback(
    (nextCount: number, appended: MultiAgentRunEvent | null) => {
      const clamped = clampVisibleCount(nextCount, events.length);
      if (controlledVisibleCount === undefined) {
        setUncontrolledCount(clamped);
      }
      onVisibleCountChange?.(clamped, appended);
    },
    [controlledVisibleCount, events.length, onVisibleCountChange],
  );

  // Soft-disabled via aria-disabled so activating the final event keeps focus on the control.
  const handleNext = React.useCallback(() => {
    if (!hasNext) return;
    const nextCount = activeCount + 1;
    const appended = events[nextCount - 1] ?? null;
    updateCount(nextCount, appended);
  }, [activeCount, events, hasNext, updateCount]);

  const handleReset = React.useCallback(() => {
    if (!canReset) return;
    updateCount(initialCount, null);
  }, [canReset, initialCount, updateCount]);

  const showHeader = Boolean(title || description);

  return (
    <Card
      data-piece="multi-agent-run"
      aria-label={ariaLabel ?? title ?? "Multi-agent run"}
      className={cn("min-w-0 gap-0 overflow-hidden py-4", className)}
    >
      {showHeader ? (
        <CardHeader className="gap-x-3 gap-y-1 px-4 pb-3 sm:px-6">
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
          <CardAction>
            <span
              data-slot="multi-agent-run-progress"
              aria-live="polite"
              className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-muted-foreground"
            >
              {progressText}
            </span>
          </CardAction>
        </CardHeader>
      ) : null}

      <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-6">
        {leads && leads.length > 0 ? (
          <ul
            data-slot="multi-agent-run-leads"
            className="m-0 grid min-w-0 list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2"
          >
            {leads.map((lead) => {
              const resolved = resolveLeadStatus(lead, visibleEvents);
              const statusText =
                resolved.statusLabel ??
                (resolved.status ? STATUS_LABELS[resolved.status] : undefined);
              const statusClass = resolved.status
                ? STATUS_CLASSES[resolved.status]
                : "border-border bg-secondary text-secondary-foreground";
              return (
                <li
                  key={lead.id}
                  data-slot="multi-agent-run-lead"
                  data-lead-id={lead.id}
                  data-status={resolved.status}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-lg border bg-muted/40 px-3 py-2"
                >
                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span
                      data-slot="multi-agent-run-lead-label"
                      className="shrink-0 text-sm font-semibold text-foreground"
                    >
                      {lead.label}
                    </span>
                    {lead.summary ? (
                      <span
                        data-slot="multi-agent-run-lead-summary"
                        className="min-w-0 break-words text-xs text-muted-foreground"
                      >
                        {lead.summary}
                      </span>
                    ) : null}
                  </span>
                  {statusText ? (
                    <span
                      data-slot="multi-agent-run-lead-status"
                      className={cn(
                        "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[11px] leading-tight font-medium",
                        statusClass,
                      )}
                    >
                      {statusText}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}

        <div
          data-slot="multi-agent-run-controls"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="default"
              size="sm"
              data-multi-agent-run-next=""
              aria-disabled={!hasNext ? "true" : undefined}
              onClick={handleNext}
              className={cn(
                "cursor-pointer",
                !hasNext && "cursor-not-allowed opacity-50 hover:bg-primary",
              )}
            >
              {nextLabel}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              data-multi-agent-run-reset=""
              aria-disabled={!canReset ? "true" : undefined}
              onClick={handleReset}
              className={cn(
                "cursor-pointer",
                !canReset && "cursor-not-allowed opacity-50",
              )}
            >
              {resetLabel}
            </Button>
          </div>
          {!showHeader ? (
            <span
              data-slot="multi-agent-run-progress"
              aria-live="polite"
              className="shrink-0 whitespace-nowrap text-xs font-medium tabular-nums text-muted-foreground"
            >
              {progressText}
            </span>
          ) : null}
        </div>

        <div
          data-slot="multi-agent-run-log"
          style={{ overflowAnchor: "none" }}
          className="max-h-48 min-w-0 overflow-y-auto rounded-lg border bg-card"
        >
          {visibleEvents.length === 0 ? (
            <p
              data-slot="multi-agent-run-empty"
              className="m-0 px-3 py-4 text-xs text-muted-foreground"
            >
              {emptyLabel}
            </p>
          ) : (
            <ol
              data-slot="multi-agent-run-events"
              className="m-0 flex min-w-0 list-none flex-col divide-y divide-border p-0"
            >
              {visibleEvents.map((event) => {
                const statusText =
                  event.statusLabel ??
                  (event.status ? STATUS_LABELS[event.status] : undefined);
                const statusClass = event.status
                  ? STATUS_CLASSES[event.status]
                  : "border-border bg-secondary text-secondary-foreground";
                const showLeadTag =
                  typeof event.leadLabel === "string" &&
                  event.leadLabel.length > 0 &&
                  !event.title.startsWith(event.leadLabel);
                return (
                  <li
                    key={event.id}
                    data-slot="multi-agent-run-event"
                    data-event-id={event.id}
                    data-lead-id={event.leadId}
                    data-status={event.status}
                    className="flex min-w-0 flex-col gap-1 px-3 py-2.5"
                  >
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        {showLeadTag ? (
                          <span
                            data-slot="multi-agent-run-event-lead"
                            className="shrink-0 font-mono text-xs font-semibold text-muted-foreground"
                          >
                            {event.leadLabel}
                          </span>
                        ) : null}
                        <span
                          data-slot="multi-agent-run-event-title"
                          className="min-w-0 break-words text-sm font-medium text-foreground"
                        >
                          {event.title}
                        </span>
                        {statusText ? (
                          <span
                            data-slot="multi-agent-run-event-status"
                            className={cn(
                              "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[11px] leading-tight font-medium",
                              statusClass,
                            )}
                          >
                            {statusText}
                          </span>
                        ) : null}
                      </span>
                      {event.timestamp ? (
                        <span
                          data-slot="multi-agent-run-event-time"
                          className="shrink-0 text-xs tabular-nums text-muted-foreground"
                        >
                          {event.timestamp}
                        </span>
                      ) : null}
                    </div>
                    {event.summary ? (
                      <p
                        data-slot="multi-agent-run-event-summary"
                        className="m-0 min-w-0 break-words text-xs text-muted-foreground"
                      >
                        {event.summary}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
