import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";

export type AgentStatus =
  | "running"
  | "done"
  | "failed"
  | "waiting"
  | "idle"
  | "queued"
  | "stopped";

export const AGENT_STATUS_ORDER: readonly AgentStatus[] = [
  "done",
  "running",
  "failed",
  "waiting",
  "queued",
  "idle",
  "stopped",
];

type AgentStatusTone = "running" | "done" | "failed" | "muted";

export const AGENT_STATUS: Record<
  AgentStatus,
  { label: string; tone: AgentStatusTone }
> = {
  running: { label: "Running", tone: "running" },
  done: { label: "Done", tone: "done" },
  failed: { label: "Failed", tone: "failed" },
  waiting: { label: "Waiting", tone: "muted" },
  idle: { label: "Idle", tone: "muted" },
  queued: { label: "Queued", tone: "muted" },
  stopped: { label: "Stopped", tone: "muted" },
};

const agentStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-md border leading-tight font-medium",
  {
    variants: {
      tone: {
        running: "border-primary/30 bg-primary text-primary-foreground",
        done: "border-border bg-secondary text-secondary-foreground",
        failed: "border-destructive/40 bg-destructive text-white",
        muted: "border-border bg-muted text-muted-foreground",
      },
      size: {
        compact: "px-1.5 py-0.5 text-[11px]",
        default: "px-2 py-0.5 text-xs",
      },
    },
    defaultVariants: {
      tone: "done",
      size: "compact",
    },
  },
);

export function getAgentStatusLabel(status: AgentStatus): string {
  return AGENT_STATUS[status].label;
}

export interface AgentStatusBadgeProps {
  status?: AgentStatus;
  label?: string;
  slot: string;
  size?: "compact" | "default";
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
  const tone: AgentStatusTone = status ? AGENT_STATUS[status].tone : "done";
  return (
    <span
      data-slot={slot}
      className={cn(agentStatusVariants({ tone, size }), className)}
    >
      {text}
    </span>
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
  return (
    <Card
      data-piece={piece}
      data-group-id={groupId}
      aria-label={ariaLabel}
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
      <CardContent className={contentClassName}>{children}</CardContent>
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
