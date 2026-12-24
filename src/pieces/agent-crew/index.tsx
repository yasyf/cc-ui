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

export type AgentCrewStatus =
  | "running"
  | "done"
  | "failed"
  | "waiting"
  | "idle"
  | "queued"
  | "stopped";

export interface AgentCrewDetailRow {
  label: string;
  value: string;
}

export interface AgentCrewLead {
  id?: string;
  label: string;
  role?: string;
  status?: AgentCrewStatus;
  statusLabel?: string;
  runCount?: number;
  costLabel?: string;
  summary?: string;
}

export interface AgentCrewMember {
  id: string;
  label: string;
  role?: string;
  status: AgentCrewStatus;
  statusLabel?: string;
  attempt?: number;
  currentStep?: string;
  summary?: string;
  output?: string;
  outputNote?: string;
  elapsed?: string;
  costLabel?: string;
  details?: readonly AgentCrewDetailRow[];
}

export interface AgentCrewProps {
  lead?: AgentCrewLead;
  members: readonly AgentCrewMember[];
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultSelectedId?: string | null;
  selectedId?: string | null;
  onSelectedIdChange?: (id: string | null, member: AgentCrewMember | null) => void;
  renderMemberDetail?: (member: AgentCrewMember) => React.ReactNode;
  className?: string;
}

const STATUS_LABELS: Record<AgentCrewStatus, string> = {
  running: "Running",
  done: "Done",
  failed: "Failed",
  waiting: "Waiting",
  idle: "Idle",
  queued: "Queued",
  stopped: "Stopped",
};

const STATUS_CLASSES: Record<AgentCrewStatus, string> = {
  running: "border-primary/30 bg-primary text-primary-foreground",
  done: "border-border bg-secondary text-secondary-foreground",
  failed: "border-destructive/40 bg-destructive text-white",
  waiting: "border-border bg-muted text-muted-foreground",
  idle: "border-border bg-muted text-muted-foreground",
  queued: "border-border bg-muted text-muted-foreground",
  stopped: "border-border bg-muted text-muted-foreground",
};

export function formatMemberStatusLine(
  member: Pick<AgentCrewMember, "status" | "statusLabel" | "attempt" | "currentStep">,
): string {
  const parts: string[] = [member.statusLabel ?? STATUS_LABELS[member.status]];
  if (typeof member.attempt === "number" && Number.isFinite(member.attempt)) {
    parts.push(`attempt ${member.attempt}`);
  }
  if (member.currentStep && member.currentStep.trim().length > 0) {
    parts.push(`current step ${member.currentStep.trim()}`);
  }
  return parts.join(" · ");
}

function formatLeadMetrics(lead: Pick<AgentCrewLead, "runCount" | "costLabel">): string {
  const parts: string[] = [];
  if (typeof lead.runCount === "number" && Number.isFinite(lead.runCount)) {
    parts.push(lead.runCount === 1 ? "1 run" : `${lead.runCount} runs`);
  }
  if (lead.costLabel && lead.costLabel.trim().length > 0) {
    parts.push(lead.costLabel.trim());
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

export function AgentCrew({
  lead,
  members,
  title,
  description,
  ariaLabel,
  defaultSelectedId = null,
  selectedId: controlledSelectedId,
  onSelectedIdChange,
  renderMemberDetail,
  className,
}: AgentCrewProps) {
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = React.useState<string | null>(
    defaultSelectedId,
  );

  const activeSelectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : uncontrolledSelectedId;

  const setSelectedMember = React.useCallback(
    (member: AgentCrewMember, nextOpen: boolean) => {
      const nextId = nextOpen ? member.id : activeSelectedId === member.id ? null : activeSelectedId;
      if (controlledSelectedId === undefined) {
        setUncontrolledSelectedId(nextId);
      }
      const nextMember = nextId
        ? members.find((entry) => entry.id === nextId) ?? null
        : null;
      onSelectedIdChange?.(nextId, nextMember);
    },
    [activeSelectedId, controlledSelectedId, members, onSelectedIdChange],
  );

  const leadMetrics = lead ? formatLeadMetrics(lead) : "";
  const leadStatusText = lead
    ? lead.statusLabel ?? (lead.status ? STATUS_LABELS[lead.status] : undefined)
    : undefined;
  const leadStatusClass = lead?.status
    ? STATUS_CLASSES[lead.status]
    : "border-border bg-secondary text-secondary-foreground";

  return (
    <Card
      data-piece="agent-crew"
      aria-label={ariaLabel ?? title ?? lead?.label ?? "Agent crew"}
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

      <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-6">
        {lead ? (
          <div
            data-slot="agent-crew-lead"
            data-lead-id={lead.id}
            className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/50 px-3 py-2.5"
          >
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span
                data-slot="agent-crew-lead-label"
                className="min-w-0 break-words text-sm font-semibold text-foreground"
              >
                {lead.label}
              </span>
              {lead.role ? (
                <span
                  data-slot="agent-crew-lead-role"
                  className="text-xs font-medium text-muted-foreground"
                >
                  {lead.role}
                </span>
              ) : null}
              {leadStatusText ? (
                <span
                  data-slot="agent-crew-lead-status"
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[11px] leading-tight font-medium",
                    leadStatusClass,
                  )}
                >
                  {leadStatusText}
                </span>
              ) : null}
            </div>
            {leadMetrics ? (
              <span
                data-slot="agent-crew-lead-metrics"
                className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground"
              >
                {leadMetrics}
              </span>
            ) : null}
            {lead.summary ? (
              <p
                data-slot="agent-crew-lead-summary"
                className="m-0 w-full min-w-0 break-words text-xs text-muted-foreground"
              >
                {lead.summary}
              </p>
            ) : null}
          </div>
        ) : null}

        <ul
          data-slot="agent-crew-members"
          className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
        >
          {members.map((member) => {
            const isOpen = activeSelectedId === member.id;
            const statusText = member.statusLabel ?? STATUS_LABELS[member.status];
            const statusClass = STATUS_CLASSES[member.status];
            const statusLine = formatMemberStatusLine(member);
            const hasElapsed = Boolean(member.elapsed && member.elapsed.trim().length > 0);
            const hasCost = Boolean(member.costLabel && member.costLabel.trim().length > 0);
            const hasOutput = Boolean(member.output && member.output.trim().length > 0);
            const hasOutputNote = Boolean(member.outputNote && member.outputNote.trim().length > 0);
            const extraRows: AgentCrewDetailRow[] = [];
            if (hasElapsed) extraRows.push({ label: "Elapsed", value: member.elapsed!.trim() });
            if (hasCost) extraRows.push({ label: "Cost", value: member.costLabel!.trim() });
            if (member.details) {
              for (const row of member.details) {
                extraRows.push(row);
              }
            }

            return (
              <li
                key={member.id}
                data-slot="agent-crew-member"
                data-member-id={member.id}
                data-status={member.status}
                className="min-w-0"
              >
                <Collapsible
                  open={isOpen}
                  onOpenChange={(next) => setSelectedMember(member, next)}
                >
                  <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
                    <CollapsibleTrigger asChild>
                      <Button
                        type="button"
                        variant={isOpen ? "secondary" : "ghost"}
                        size="sm"
                        data-agent-crew-member={member.id}
                        className="h-auto! min-h-10 w-full min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-none px-3 py-2 text-left whitespace-normal! cursor-pointer"
                      >
                        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                          <span
                            data-slot="agent-crew-member-label"
                            className="min-w-0 break-words text-sm font-medium text-foreground"
                          >
                            {member.label}
                          </span>
                          {member.role ? (
                            <span
                              data-slot="agent-crew-member-role"
                              className="min-w-0 break-words text-xs font-normal text-muted-foreground"
                            >
                              {member.role}
                            </span>
                          ) : null}
                        </span>
                        <span className="flex shrink-0 items-center gap-2">
                          <span
                            data-slot="agent-crew-member-status"
                            className={cn(
                              "inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs leading-tight font-medium",
                              statusClass,
                            )}
                          >
                            {statusText}
                          </span>
                          <ChevronIcon open={isOpen} />
                        </span>
                      </Button>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <div
                        data-slot="agent-crew-detail"
                        className="flex min-w-0 flex-col gap-2 border-t px-3 py-3 text-sm"
                      >
                        <p
                          data-slot="agent-crew-status-line"
                          className="m-0 min-w-0 break-words font-medium text-foreground"
                        >
                          {statusLine}
                        </p>
                        {member.summary ? (
                          <p
                            data-slot="agent-crew-summary"
                            className="m-0 min-w-0 break-words text-xs text-muted-foreground"
                          >
                            {member.summary}
                          </p>
                        ) : null}
                        {hasOutput ? (
                          <pre
                            data-slot="agent-crew-output"
                            className="m-0 min-w-0 overflow-x-auto rounded-md border bg-muted/50 px-2.5 py-2 font-mono text-xs whitespace-pre-wrap break-words text-foreground"
                          >
                            {member.output}
                          </pre>
                        ) : hasOutputNote ? (
                          <p
                            data-slot="agent-crew-output"
                            className="m-0 min-w-0 break-words text-xs text-muted-foreground"
                          >
                            {member.outputNote}
                          </p>
                        ) : null}
                        {extraRows.length > 0 ? (
                          <dl
                            data-slot="agent-crew-details"
                            className="m-0 grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                          >
                            {extraRows.map((row, idx) => (
                              <React.Fragment key={`${row.label}-${idx}`}>
                                <dt className="text-xs font-medium text-muted-foreground">
                                  {row.label}
                                </dt>
                                <dd className="m-0 min-w-0 break-words text-xs tabular-nums text-foreground">
                                  {row.value}
                                </dd>
                              </React.Fragment>
                            ))}
                          </dl>
                        ) : null}
                        {renderMemberDetail ? renderMemberDetail(member) : null}
                      </div>
                    </CollapsibleContent>
                  </div>
                </Collapsible>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
