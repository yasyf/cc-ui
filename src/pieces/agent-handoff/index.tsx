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
  Badge,
} from "../agent-shared/index.tsx";
import type {
  HandoffKind,
  ResolvedHandoffLink,
} from "../handoff-swimlanes/index.tsx";

export interface AgentHandoffProps {
  handoff: ResolvedHandoffLink;
  fromLabel?: string;
  toLabel?: string;
  dropped?: string | readonly string[];
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export const UNRECORDED_REASON_TEXT = "No handoff reason recorded.";
export const NOTHING_DROPPED_TEXT = "Nothing dropped.";
export const UNRECORDED_DROPPED_TEXT =
  "Dropped content is not recorded for this handoff.";

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function formatHandoffRoute(
  handoff: Pick<ResolvedHandoffLink, "fromStepId" | "toStepId">,
): string {
  return `${handoff.fromStepId.trim()} → ${handoff.toStepId.trim()}`;
}

export function formatHandoffKindLabel(kind: HandoffKind): string {
  return kind === "send-back" ? "Send-back" : "Handoff";
}

export function resolveCarriedReason(
  handoff: Pick<ResolvedHandoffLink, "reason">,
): string | undefined {
  return normalizeOptionalText(handoff.reason);
}

export function resolveDroppedItems(
  dropped?: string | readonly string[],
): string[] {
  if (dropped === undefined) return [];
  if (typeof dropped === "string") {
    const trimmed = dropped.trim();
    return trimmed.length > 0 ? [trimmed] : [];
  }
  const items: string[] = [];
  for (const entry of dropped) {
    const trimmed = entry.trim();
    if (trimmed.length > 0) items.push(trimmed);
  }
  return items;
}

export function validateAgentHandoffProps(props: AgentHandoffProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("AgentHandoff requires a props object");
  }
  const { handoff, dropped } = props;
  if (!handoff || typeof handoff !== "object") {
    throw new TypeError("AgentHandoff requires a handoff object");
  }
  if (typeof handoff.id !== "string" || handoff.id.trim().length === 0) {
    throw new TypeError("AgentHandoff requires a non-empty handoff.id");
  }
  if (
    typeof handoff.fromStepId !== "string" ||
    handoff.fromStepId.trim().length === 0
  ) {
    throw new TypeError("AgentHandoff requires a non-empty handoff.fromStepId");
  }
  if (
    typeof handoff.toStepId !== "string" ||
    handoff.toStepId.trim().length === 0
  ) {
    throw new TypeError("AgentHandoff requires a non-empty handoff.toStepId");
  }
  if (handoff.kind !== "handoff" && handoff.kind !== "send-back") {
    throw new TypeError(
      `AgentHandoff handoff "${handoff.id}" has invalid kind "${String(handoff.kind)}"`,
    );
  }
  if (handoff.label !== undefined && typeof handoff.label !== "string") {
    throw new TypeError(
      `AgentHandoff handoff "${handoff.id}" label must be a string`,
    );
  }
  if (handoff.reason !== undefined && typeof handoff.reason !== "string") {
    throw new TypeError(
      `AgentHandoff handoff "${handoff.id}" reason must be a string`,
    );
  }
  if (dropped !== undefined && typeof dropped !== "string") {
    if (!Array.isArray(dropped)) {
      throw new TypeError(
        "AgentHandoff dropped must be a string or an array of strings",
      );
    }
    for (const entry of dropped) {
      if (typeof entry !== "string") {
        throw new TypeError("Each AgentHandoff dropped item must be a string");
      }
    }
  }
}

function formatParticipants(
  fromLabel: string | undefined,
  toLabel: string | undefined,
): string | undefined {
  const from = normalizeOptionalText(fromLabel);
  const to = normalizeOptionalText(toLabel);
  if (from && to) return `${from} to ${to}`;
  if (from) return `From ${from}`;
  if (to) return `To ${to}`;
  return undefined;
}

export function AgentHandoff(props: AgentHandoffProps) {
  const {
    handoff,
    fromLabel,
    toLabel,
    dropped,
    title,
    description,
    ariaLabel,
    defaultOpen = false,
    onOpenChange,
    className,
  } = props;

  const [isOpen, setIsOpen] = React.useState<boolean>(defaultOpen);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const triggerId = `${React.useId()}-handoff-trigger`;

  validateAgentHandoffProps(props);

  const normalizedId = handoff.id.trim();
  const routeLabel = formatHandoffRoute(handoff);
  const isSendBack = handoff.kind === "send-back";
  const kindLabel = formatHandoffKindLabel(handoff.kind);
  const customLabel = normalizeOptionalText(handoff.label);
  const showCustomLabel = Boolean(
    customLabel && customLabel.toLowerCase() !== kindLabel.toLowerCase(),
  );
  const participants = formatParticipants(fromLabel, toLabel);
  const carriedReason = resolveCarriedReason(handoff);
  const droppedItems = resolveDroppedItems(dropped);
  const hasExplicitEmptyDropped =
    Array.isArray(dropped) && dropped.length === 0;
  const normalizedTitle = normalizeOptionalText(title);
  const defaultAriaLabel = `${routeLabel} ${kindLabel.toLowerCase()}`;
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? defaultAriaLabel;

  const handleOpenChange = (nextOpen: boolean) => {
    setIsOpen(nextOpen);
    if (nextOpen !== isOpen) {
      onOpenChange?.(nextOpen);
    }
  };

  const closeAndFocusTrigger = () => {
    triggerRef.current?.focus();
    handleOpenChange(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocusTrigger();
    }
  };

  return (
    <AgentPieceCard
      piece="agent-handoff"
      title={normalizedTitle}
      description={description}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="px-4 sm:px-6"
    >
      <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
        <div
          data-slot="agent-handoff"
          data-handoff-id={normalizedId}
          data-handoff-kind={handoff.kind}
          data-from-step={handoff.fromStepId.trim()}
          data-to-step={handoff.toStepId.trim()}
          onKeyDown={handleKeyDown}
          className={cn(
            "min-w-0 rounded-lg border bg-card",
            isSendBack
              ? "border-destructive/40 bg-destructive/5"
              : "border-border",
          )}
        >
          <CollapsibleTrigger asChild>
            <Button
              ref={triggerRef}
              id={triggerId}
              type="button"
              variant="ghost"
              data-agent-handoff-trigger=""
              data-handoff-id={normalizedId}
              className={cn(
                "h-auto! min-h-11 w-full min-w-0 max-w-full shrink scroll-my-3 flex-wrap items-center justify-between! gap-x-3 gap-y-1.5 px-3.5! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere] cursor-pointer",
                isOpen ? "rounded-t-lg rounded-b-none" : "rounded-lg",
                isOpen && (isSendBack ? "bg-accent/50" : "bg-secondary/40"),
              )}
            >
              <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  data-slot="agent-handoff-route"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                >
                  {routeLabel}
                </span>
                {isSendBack ? (
                  <AgentStatusBadge
                    status="failed"
                    label={kindLabel}
                    slot="agent-handoff-kind"
                    size="compact"
                  />
                ) : (
                  <Badge
                    variant="secondary"
                    size="compact"
                    data-slot="agent-handoff-kind"
                  >
                    {kindLabel}
                  </Badge>
                )}
                {showCustomLabel ? (
                  <span
                    data-slot="agent-handoff-label"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-medium text-foreground"
                  >
                    {customLabel}
                  </span>
                ) : null}
                {participants ? (
                  <span
                    data-slot="agent-handoff-participants"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-normal text-muted-foreground"
                  >
                    {participants}
                  </span>
                ) : null}
              </span>

              <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <span data-slot="agent-handoff-cue">
                  {isOpen ? "Hide" : "Inspect"}
                </span>
                <AgentChevron open={isOpen} />
              </span>
            </Button>
          </CollapsibleTrigger>

          <CollapsibleContent>
            <div
              role="region"
              aria-labelledby={triggerId}
              data-slot="agent-handoff-panel"
              className="min-w-0 scroll-my-3 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3.5 py-3 text-sm sm:px-4"
            >
              {carriedReason !== undefined ? (
                <p
                  data-slot="agent-handoff-carried"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-foreground"
                >
                  <span className="font-semibold text-foreground">
                    Carried:
                  </span>{" "}
                  <span data-slot="agent-handoff-carried-value">
                    {`‘${carriedReason}’`}
                  </span>
                </p>
              ) : (
                <p
                  data-slot="agent-handoff-reason-missing"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                >
                  {UNRECORDED_REASON_TEXT}
                </p>
              )}

              {hasExplicitEmptyDropped ? (
                <p
                  data-slot="agent-handoff-dropped-none"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  {NOTHING_DROPPED_TEXT}
                </p>
              ) : droppedItems.length === 0 ? (
                <p
                  data-slot="agent-handoff-dropped-missing"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  {UNRECORDED_DROPPED_TEXT}
                </p>
              ) : droppedItems.length === 1 ? (
                <p
                  data-slot="agent-handoff-dropped"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  <span className="font-semibold text-foreground">
                    Dropped:
                  </span>{" "}
                  <span data-slot="agent-handoff-dropped-value">
                    {droppedItems[0]}
                  </span>
                </p>
              ) : (
                <div
                  data-slot="agent-handoff-dropped"
                  className="min-w-0 space-y-1 text-xs text-muted-foreground"
                >
                  <p className="m-0 font-semibold text-foreground">Dropped:</p>
                  <ul className="m-0 list-disc space-y-0.5 pl-4">
                    {droppedItems.map((item, idx) => (
                      <li
                        key={`${idx}-${item}`}
                        data-slot="agent-handoff-dropped-item"
                        className="min-w-0 [overflow-wrap:anywhere]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div
                data-slot="agent-handoff-actions"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 pt-1"
              >
                <Button
                  type="button"
                  variant="outline"
                  data-agent-handoff-close=""
                  onClick={closeAndFocusTrigger}
                  className="h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                >
                  Close
                </Button>
                <span
                  data-slot="agent-handoff-hint"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  Press Escape to close
                </span>
              </div>
            </div>
          </CollapsibleContent>
        </div>
      </Collapsible>
    </AgentPieceCard>
  );
}
