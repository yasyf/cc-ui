import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  AgentPieceCard,
  AgentStatusBadge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export type MultiAgentRunStatus = AgentStatus;

export interface MultiAgentRunLead {
  id: string;
  label: string;
  summary?: string;
  status?: MultiAgentRunStatus;
}

export interface MultiAgentRunEvent {
  id: string;
  leadId?: string;
  leadLabel?: string;
  title: string;
  timestamp?: string;
  status?: MultiAgentRunStatus;
  leadStatus?: MultiAgentRunStatus;
  summary?: string;
}

export interface MultiAgentRunProps {
  leads?: readonly MultiAgentRunLead[];
  events: readonly MultiAgentRunEvent[];
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultVisibleCount?: number;
  onVisibleCountChange?: (
    visibleCount: number,
    appendedEvent: MultiAgentRunEvent | null,
  ) => void;
  className?: string;
}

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
): MultiAgentRunStatus | undefined {
  let status = lead.status;
  for (const event of visibleEvents) {
    if (event.leadId === lead.id && event.leadStatus) {
      status = event.leadStatus;
    }
  }
  return status;
}

export function resolveLeadStatuses(
  leads: readonly MultiAgentRunLead[] | undefined,
  visibleEvents: readonly MultiAgentRunEvent[],
): Map<string, MultiAgentRunStatus | undefined> {
  const resolved = new Map<string, MultiAgentRunStatus | undefined>();
  if (!leads || leads.length === 0) return resolved;
  for (const lead of leads) {
    resolved.set(lead.id, lead.status);
  }
  for (const event of visibleEvents) {
    const { leadId, leadStatus } = event;
    if (leadId && leadStatus && resolved.has(leadId)) {
      resolved.set(leadId, leadStatus);
    }
  }
  return resolved;
}

export function MultiAgentRun({
  leads,
  events,
  title,
  description,
  ariaLabel,
  defaultVisibleCount,
  onVisibleCountChange,
  className,
}: MultiAgentRunProps) {
  const initialCount = clampVisibleCount(
    defaultVisibleCount ?? events.length,
    events.length,
  );
  const [visibleCount, setVisibleCount] = React.useState<number>(initialCount);

  const activeCount = clampVisibleCount(visibleCount, events.length);
  const visibleEvents = React.useMemo(
    () => events.slice(0, activeCount),
    [events, activeCount],
  );
  const leadStatuses = React.useMemo(
    () => resolveLeadStatuses(leads, visibleEvents),
    [leads, visibleEvents],
  );

  const hasNext = activeCount < events.length;
  const canReset = activeCount !== initialCount;
  const progressText = formatRunProgress(activeCount, events.length);

  const updateCount = React.useCallback(
    (nextCount: number, appended: MultiAgentRunEvent | null) => {
      const clamped = clampVisibleCount(nextCount, events.length);
      setVisibleCount(clamped);
      onVisibleCountChange?.(clamped, appended);
    },
    [events.length, onVisibleCountChange],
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

  return (
    <AgentPieceCard
      piece="multi-agent-run"
      title={title}
      description={description}
      ariaLabel={ariaLabel ?? title ?? "Multi-agent run"}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      {leads && leads.length > 0 ? (
        <ul
          data-slot="multi-agent-run-leads"
          className="m-0 grid min-w-0 list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2"
        >
          {leads.map((lead) => {
            const resolvedStatus = leadStatuses.get(lead.id);
            return (
              <li
                key={lead.id}
                data-slot="multi-agent-run-lead"
                data-lead-id={lead.id}
                data-status={resolvedStatus}
                className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-lg border bg-muted/40 px-3 py-2"
              >
                <span className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span
                    data-slot="multi-agent-run-lead-label"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                  >
                    {lead.label}
                  </span>
                  {lead.summary ? (
                    <span
                      data-slot="multi-agent-run-lead-summary"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
                    >
                      {lead.summary}
                    </span>
                  ) : null}
                </span>
                <AgentStatusBadge
                  status={resolvedStatus}
                  slot="multi-agent-run-lead-status"
                />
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
            Next event
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-multi-agent-run-reset=""
            aria-disabled={!canReset ? "true" : undefined}
            onClick={handleReset}
            className={
              !canReset
                ? "cursor-not-allowed border-dashed text-muted-foreground hover:bg-background hover:text-muted-foreground forced-colors:aria-disabled:[color:GrayText] forced-colors:aria-disabled:[border-color:GrayText]"
                : "cursor-pointer"
            }
          >
            Reset
          </Button>
        </div>
        <span
          data-slot="multi-agent-run-progress"
          aria-live="polite"
          className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-medium tabular-nums text-muted-foreground"
        >
          {progressText}
        </span>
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
            No events shown yet.
          </p>
        ) : (
          <ol
            data-slot="multi-agent-run-events"
            className="m-0 flex min-w-0 list-none flex-col divide-y divide-border p-0"
          >
            {visibleEvents.map((event) => {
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
                    <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                      {showLeadTag ? (
                        <span
                          data-slot="multi-agent-run-event-lead"
                          className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-muted-foreground"
                        >
                          {event.leadLabel}
                        </span>
                      ) : null}
                      <span
                        data-slot="multi-agent-run-event-title"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-foreground"
                      >
                        {event.title}
                      </span>
                      <AgentStatusBadge
                        status={event.status}
                        slot="multi-agent-run-event-status"
                      />
                    </span>
                    {event.timestamp ? (
                      <span
                        data-slot="multi-agent-run-event-time"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs tabular-nums text-muted-foreground"
                      >
                        {event.timestamp}
                      </span>
                    ) : null}
                  </div>
                  {event.summary ? (
                    <p
                      data-slot="multi-agent-run-event-summary"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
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
    </AgentPieceCard>
  );
}
