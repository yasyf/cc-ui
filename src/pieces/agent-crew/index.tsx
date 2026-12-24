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
  AgentPieceCard,
  AgentStatusBadge,
  formatRunMetrics,
  getAgentStatusLabel,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export type AgentCrewStatus = AgentStatus;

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

export function formatMemberStatusLine(
  member: Pick<AgentCrewMember, "status" | "statusLabel" | "attempt" | "currentStep">,
): string {
  const parts: string[] = [member.statusLabel ?? getAgentStatusLabel(member.status)];
  if (typeof member.attempt === "number" && Number.isFinite(member.attempt)) {
    parts.push(`attempt ${member.attempt}`);
  }
  if (member.currentStep && member.currentStep.trim().length > 0) {
    parts.push(`current step ${member.currentStep.trim()}`);
  }
  return parts.join(" · ");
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

  const leadMetrics = lead ? formatRunMetrics(lead) : "";

  return (
    <AgentPieceCard
      piece="agent-crew"
      title={title}
      description={description}
      ariaLabel={ariaLabel ?? title ?? lead?.label ?? "Agent crew"}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      {lead ? (
        <div
          data-slot="agent-crew-lead"
          data-lead-id={lead.id}
          className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/50 px-3 py-2.5"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
            <span
              data-slot="agent-crew-lead-label"
              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
            >
              {lead.label}
            </span>
            {lead.role ? (
              <span
                data-slot="agent-crew-lead-role"
                className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
              >
                {lead.role}
              </span>
            ) : null}
            <AgentStatusBadge
              status={lead.status}
              label={lead.statusLabel}
              slot="agent-crew-lead-status"
            />
          </div>
          {leadMetrics ? (
            <span
              data-slot="agent-crew-lead-metrics"
              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-medium tabular-nums text-muted-foreground"
            >
              {leadMetrics}
            </span>
          ) : null}
          {lead.summary ? (
            <p
              data-slot="agent-crew-lead-summary"
              className="m-0 w-full min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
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
              <Collapsible open={isOpen} onOpenChange={(next) => setSelectedMember(member, next)}>
                <div className="min-w-0 rounded-lg border bg-card">
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant={isOpen ? "secondary" : "ghost"}
                      size="sm"
                      data-agent-crew-member={member.id}
                      className={cn(
                        "h-auto! min-h-10 w-full min-w-0 max-w-full shrink flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2 text-left whitespace-normal! [overflow-wrap:anywhere] cursor-pointer",
                        isOpen ? "rounded-t-lg rounded-b-none" : "rounded-lg",
                      )}
                    >
                      <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                        <span
                          data-slot="agent-crew-member-label"
                          className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-foreground"
                        >
                          {member.label}
                        </span>
                        {member.role ? (
                          <span
                            data-slot="agent-crew-member-role"
                            className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-normal text-muted-foreground"
                          >
                            {member.role}
                          </span>
                        ) : null}
                      </span>
                      <span className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                        <AgentStatusBadge
                          status={member.status}
                          label={member.statusLabel}
                          slot="agent-crew-member-status"
                          size="default"
                        />
                        <AgentChevron open={isOpen} />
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
                        className="m-0 min-w-0 [overflow-wrap:anywhere] font-medium text-foreground"
                      >
                        {statusLine}
                      </p>
                      {member.summary ? (
                        <p
                          data-slot="agent-crew-summary"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                        >
                          {member.summary}
                        </p>
                      ) : null}
                      {hasOutput ? (
                        <pre
                          data-slot="agent-crew-output"
                          className="m-0 min-w-0 max-w-full rounded-md border bg-muted/50 px-2.5 py-2 font-mono text-xs whitespace-pre-wrap [overflow-wrap:anywhere] text-foreground"
                        >
                          {member.output}
                        </pre>
                      ) : hasOutputNote ? (
                        <p
                          data-slot="agent-crew-output"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                        >
                          {member.outputNote}
                        </p>
                      ) : null}
                      {extraRows.length > 0 ? (
                        <dl
                          data-slot="agent-crew-details"
                          className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                        >
                          {extraRows.map((row, idx) => (
                            <React.Fragment key={`${row.label}-${idx}`}>
                              <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
                                {row.label}
                              </dt>
                              <dd className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs tabular-nums text-foreground">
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
    </AgentPieceCard>
  );
}
