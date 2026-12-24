import * as React from "react";
import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  Badge,
  badgeVariants,
  type BadgeSize,
  type BadgeVariant,
} from "./badge.tsx";

export { Badge, badgeVariants, type BadgeSize, type BadgeVariant };

export type AgentStatus =
  | "running"
  | "working"
  | "done"
  | "failed"
  | "waiting"
  | "idle"
  | "queued"
  | "blocked"
  | "stopped";

export const AGENT_STATUS_ORDER: readonly AgentStatus[] = [
  "done",
  "running",
  "working",
  "failed",
  "waiting",
  "queued",
  "blocked",
  "idle",
  "stopped",
];

export const AGENT_STATUS: Record<
  AgentStatus,
  { label: string; variant: BadgeVariant }
> = {
  running: { label: "Running", variant: "default" },
  working: { label: "Working", variant: "default" },
  done: { label: "Done", variant: "secondary" },
  failed: { label: "Failed", variant: "destructive" },
  waiting: { label: "Waiting", variant: "muted" },
  idle: { label: "Idle", variant: "muted" },
  queued: { label: "Queued", variant: "muted" },
  blocked: { label: "Blocked", variant: "muted" },
  stopped: { label: "Stopped", variant: "muted" },
};

export function getAgentStatusLabel(status: AgentStatus): string {
  return AGENT_STATUS[status].label;
}

export interface AgentStatusBadgeProps {
  status?: AgentStatus;
  label?: string;
  slot: string;
  size?: BadgeSize;
  className?: string;
}

export function AgentStatusBadge({
  status,
  label,
  slot,
  size = "compact",
  className,
}: AgentStatusBadgeProps) {
  const text = label ?? (status ? AGENT_STATUS[status].label : undefined);
  if (!text) return null;
  const variant: BadgeVariant = status ? AGENT_STATUS[status].variant : "secondary";
  return (
    <Badge
      variant={variant}
      size={size}
      data-slot={slot}
      className={className}
    >
      {text}
    </Badge>
  );
}

export function AgentChevron({
  open,
  direction = "down",
}: {
  open: boolean;
  direction?: "down" | "right";
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "size-3.5 transition-transform",
        open && (direction === "right" ? "rotate-90" : "rotate-180"),
      )}
    >
      <path d={direction === "right" ? "m6 4 4 4-4 4" : "m4 6 4 4 4-4"} />
    </svg>
  );
}

export interface AgentPieceCardProps {
  piece: string;
  title?: string;
  description?: string;
  ariaLabel?: string;
  groupId?: string;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
}

export function AgentPieceCard({
  piece,
  title,
  description,
  ariaLabel,
  groupId,
  className,
  contentClassName,
  children,
}: AgentPieceCardProps) {
  const normalizedAriaLabel = ariaLabel?.trim() || undefined;

  return (
    <Card
      role={normalizedAriaLabel ? "group" : undefined}
      data-piece={piece}
      data-group-id={groupId}
      aria-label={normalizedAriaLabel}
      className={cn("min-w-0 gap-0 py-4", className)}
    >
      {title || description ? (
        <CardHeader className="min-w-0 grid-cols-1 gap-1 px-4 pb-3 sm:px-6">
          {title ? (
            <CardTitle className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug">
              {title}
            </CardTitle>
          ) : null}
          {description ? (
            <CardDescription className="min-w-0 [overflow-wrap:anywhere]">
              {description}
            </CardDescription>
          ) : null}
        </CardHeader>
      ) : null}
      <CardContent className={cn("min-w-0", contentClassName)}>
        {children}
      </CardContent>
    </Card>
  );
}

export function formatRunMetrics(item: {
  runCount?: number;
  costLabel?: string;
  meta?: string;
}): string {
  const parts: string[] = [];
  if (typeof item.runCount === "number" && Number.isFinite(item.runCount)) {
    parts.push(item.runCount === 1 ? "1 run" : `${item.runCount} runs`);
  }
  if (item.costLabel && item.costLabel.trim().length > 0) {
    parts.push(item.costLabel.trim());
  }
  if (item.meta && item.meta.trim().length > 0) {
    parts.push(item.meta.trim());
  }
  return parts.join(" · ");
}
