import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AgentStatusBadge,
  Badge,
  getAgentStatusLabel,
} from "../agent-shared/index.tsx";

export type BranchStatus = "done" | "running" | "failed" | "queued" | "blocked";

export interface AgentBranchDetailRow {
  label: string;
  value: string;
}

export interface AgentBranchLane {
  id: string;
  label: string;
  status: BranchStatus;
  attempt?: number;
  at?: string;
  summary?: string;
  detail?: string;
  details?: readonly AgentBranchDetailRow[];
  blocksJoin?: boolean;
  joinNote?: string;
}

export interface AgentBranchesSplit {
  sourceId: string;
  label?: string;
  at?: string;
}

export interface AgentBranchesJoin {
  label?: string;
  waitingOn?: readonly string[];
  note?: string;
}

export interface AgentBranchesSummary {
  total: number;
  done: number;
  running: number;
  failed: number;
  queued: number;
  blocked: number;
}

export interface AgentBranchesProps {
  title: string;
  description?: string;
  split: AgentBranchesSplit;
  branches: readonly AgentBranchLane[];
  join?: AgentBranchesJoin;
  timeLeftNote?: string;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  hideDetailLabel?: string;
  onSelect?: (branch: AgentBranchLane | null) => void;
  className?: string;
}

const VALID_STATUSES = new Set<BranchStatus>([
  "done",
  "running",
  "failed",
  "queued",
  "blocked",
]);

const LANE_ACCENT_CLASS: Record<BranchStatus, string> = {
  done: "border-l-[3px] border-l-secondary-foreground/40",
  running: "border-l-[3px] border-l-primary",
  failed: "border-l-[3px] border-l-destructive",
  queued: "border-l-[3px] border-l-border",
  blocked: "border-l-[3px] border-l-muted-foreground/50",
};

export function summarizeBranches(
  branches: readonly AgentBranchLane[],
): AgentBranchesSummary {
  const counts: AgentBranchesSummary = {
    total: branches.length,
    done: 0,
    running: 0,
    failed: 0,
    queued: 0,
    blocked: 0,
  };
  for (const branch of branches) {
    counts[branch.status] += 1;
  }
  return counts;
}

function formatSummaryCounts(counts: AgentBranchesSummary): string {
  const parts = [
    `${counts.done} done`,
    `${counts.running} running`,
    `${counts.failed} failed`,
  ];
  if (counts.queued > 0) parts.push(`${counts.queued} queued`);
  if (counts.blocked > 0) parts.push(`${counts.blocked} blocked`);
  return parts.join(" · ");
}

export function formatBranchesSummary(
  branches: readonly AgentBranchLane[],
): string {
  return formatSummaryCounts(summarizeBranches(branches));
}

export interface JoinWaiterIndex {
  readonly orderedIds: readonly string[];
  readonly membership: ReadonlySet<string>;
}

export function getJoinWaiters(
  branches: readonly AgentBranchLane[],
  join?: AgentBranchesJoin,
): string[] {
  if (join?.waitingOn) return [...join.waitingOn];
  const explicit: string[] = [];
  const pending: string[] = [];
  for (const branch of branches) {
    if (branch.blocksJoin) {
      explicit.push(branch.id);
    } else if (
      explicit.length === 0 &&
      (branch.status === "running" ||
        branch.status === "queued" ||
        branch.status === "blocked")
    ) {
      pending.push(branch.id);
    }
  }
  return explicit.length > 0 ? explicit : pending;
}

export function createJoinWaiterIndex(
  branches: readonly AgentBranchLane[],
  join?: AgentBranchesJoin,
): JoinWaiterIndex {
  const orderedIds = getJoinWaiters(branches, join);
  return {
    orderedIds,
    membership: new Set(orderedIds),
  };
}

export function getFailedBranches(
  branches: readonly AgentBranchLane[],
): string[] {
  return branches.filter((b) => b.status === "failed").map((b) => b.id);
}

function isJoinWaiter(
  waitingOn: ReadonlySet<string> | readonly string[],
  branchId: string,
): boolean {
  return "has" in waitingOn
    ? waitingOn.has(branchId)
    : waitingOn.includes(branchId);
}

export function formatBranchStatusLine(
  branch: AgentBranchLane,
  waitingOn: ReadonlySet<string> | readonly string[],
): string {
  const base = getAgentStatusLabel(branch.status);
  const head =
    branch.attempt !== undefined && branch.attempt > 1
      ? `${base} (attempt ${branch.attempt})`
      : base;
  const parts = [head];
  if (branch.joinNote) {
    parts.push(branch.joinNote);
  } else if (isJoinWaiter(waitingOn, branch.id)) {
    parts.push(`join waits for ${branch.id}`);
  }
  if (branch.at) {
    parts.push(branch.at);
  }
  return parts.join(" · ");
}

export function validateAgentBranchesProps(props: AgentBranchesProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("AgentBranches requires a props object");
  }
  if (typeof props.title !== "string" || props.title.trim().length === 0) {
    throw new TypeError("AgentBranches requires a non-empty title");
  }
  if (
    !props.split ||
    typeof props.split !== "object" ||
    typeof props.split.sourceId !== "string" ||
    props.split.sourceId.trim().length === 0
  ) {
    throw new TypeError("AgentBranches requires split.sourceId");
  }
  if (!Array.isArray(props.branches) || props.branches.length === 0) {
    throw new TypeError("AgentBranches requires a non-empty branches array");
  }
  const seen = new Set<string>();
  for (const branch of props.branches) {
    if (!branch || typeof branch.id !== "string" || branch.id.trim().length === 0) {
      throw new TypeError("Each branch requires a non-empty id");
    }
    if (seen.has(branch.id)) {
      throw new TypeError(`Duplicate branch id "${branch.id}"`);
    }
    seen.add(branch.id);
    if (typeof branch.label !== "string" || branch.label.trim().length === 0) {
      throw new TypeError(`Branch "${branch.id}" requires a non-empty label`);
    }
    if (!VALID_STATUSES.has(branch.status)) {
      throw new TypeError(`Branch "${branch.id}" has invalid status "${String(branch.status)}"`);
    }
  }
}

function getRenderedLaneOrder(
  count: number,
  laneEls: readonly (HTMLButtonElement | null)[],
  win: Window | null,
): number[] {
  const entries = Array.from({ length: count }, (_, index) => {
    const el = laneEls[index] ?? null;
    const parsed =
      el && win ? Number.parseInt(win.getComputedStyle(el).order, 10) : 0;
    return { index, order: Number.isFinite(parsed) ? parsed : 0 };
  });
  entries.sort((a, b) => a.order - b.order || a.index - b.index);
  return entries.map((entry) => entry.index);
}

export function AgentBranches({
  title,
  description,
  split,
  branches,
  join,
  timeLeftNote,
  selectedId,
  defaultSelectedId = null,
  hideDetailLabel = "Hide",
  onSelect,
  className,
}: AgentBranchesProps) {
  const isControlled = selectedId !== undefined;
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    defaultSelectedId,
  );
  const activeSelectedId = isControlled ? selectedId : uncontrolledId;

  const initialFocusIndex = Math.max(
    0,
    branches.findIndex((b) => b.id === activeSelectedId),
  );
  const [focusedIndex, setFocusedIndex] = React.useState<number>(initialFocusIndex);
  const laneRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const clampedFocusIndex =
    branches.length > 0 ? Math.min(focusedIndex, branches.length - 1) : 0;

  const waiterIndex = React.useMemo(
    () => createJoinWaiterIndex(branches, join),
    [branches, join],
  );
  const waitingOnIds = waiterIndex.orderedIds;
  const waitingOnSet = waiterIndex.membership;
  const failedIds = React.useMemo(
    () => getFailedBranches(branches),
    [branches],
  );
  const summary = React.useMemo(
    () => summarizeBranches(branches),
    [branches],
  );
  const summaryText = React.useMemo(
    () => formatSummaryCounts(summary),
    [summary],
  );
  const selectedBranch = React.useMemo(
    () => branches.find((b) => b.id === activeSelectedId) ?? null,
    [branches, activeSelectedId],
  );

  const commitSelection = React.useCallback(
    (branch: AgentBranchLane | null, restoreFocus = false) => {
      const nextId = branch?.id ?? null;
      if (!isControlled) {
        setUncontrolledId(nextId);
      }
      if (nextId !== activeSelectedId) {
        onSelect?.(branch);
      }
      if (restoreFocus) {
        laneRefs.current[clampedFocusIndex]?.focus();
      }
    },
    [activeSelectedId, clampedFocusIndex, isControlled, onSelect],
  );

  const handleLaneKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (branches.length === 0) return;
    if (event.key === "Escape" && selectedBranch !== null) {
      event.preventDefault();
      commitSelection(null, true);
      return;
    }
    if (
      event.key !== "ArrowDown" &&
      event.key !== "ArrowUp" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }

    const ordered = getRenderedLaneOrder(
      branches.length,
      laneRefs.current,
      event.currentTarget.ownerDocument?.defaultView ?? null,
    );
    const pos = ordered.indexOf(index);
    if (pos === -1) return;

    let nextPos = pos;
    if (event.key === "ArrowDown") {
      nextPos = Math.min(pos + 1, ordered.length - 1);
    } else if (event.key === "ArrowUp") {
      nextPos = Math.max(pos - 1, 0);
    } else if (event.key === "Home") {
      nextPos = 0;
    } else if (event.key === "End") {
      nextPos = ordered.length - 1;
    }

    const nextIndex = ordered[nextPos];
    if (nextIndex === undefined) return;
    event.preventDefault();
    setFocusedIndex(nextIndex);
    laneRefs.current[nextIndex]?.focus();
  };

  const allBranchesDone =
    summary.total > 0 && summary.done === summary.total;
  const joinLabel = join?.label ?? "Join";
  const joinStatusText =
    join?.note ??
    (waitingOnIds.length > 0
      ? `join waits for ${waitingOnIds.join(", ")}`
      : allBranchesDone
        ? "All branches joined"
        : "No active waiters");

  const splitLine =
    description ??
    `${split.sourceId} splits${split.at ? ` at ${split.at}` : ""} into ${branches.length} branches`;

  return (
    <Card
      data-piece="agent-branches"
      className={cn("min-w-0 gap-0! py-4!", className)}
    >
      <CardHeader className="min-w-0 grid-cols-1 gap-x-3 gap-y-1.5 px-4! sm:px-6!">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <CardTitle className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug">
            {title}
          </CardTitle>
          <Badge variant="secondary" data-slot="branches-summary">
            {summaryText}
          </Badge>
        </div>
        <CardDescription className="min-w-0 [overflow-wrap:anywhere]">
          {splitLine}
        </CardDescription>
      </CardHeader>

      <CardContent className="mt-3 min-w-0 space-y-2.5 px-4! sm:px-6!">
        <div
          data-slot="branch-split"
          className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs"
        >
          <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono font-semibold text-foreground">
            {split.sourceId}
          </span>
          <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-muted-foreground">
            {split.label ?? "Split"}
            {split.at ? ` · ${split.at}` : ""}
          </span>
        </div>

        <div
          role="group"
          aria-label="Parallel branch lanes"
          data-slot="branch-lanes"
          className="ml-2 min-w-0 space-y-2 border-l-2 border-border pl-3"
        >
          {branches.map((branch, index) => {
            const isSelected = selectedBranch?.id === branch.id;
            const isFocused = index === clampedFocusIndex;
            const holdsJoin = waitingOnSet.has(branch.id);

            return (
              <Button
                key={branch.id}
                ref={(el) => {
                  laneRefs.current[index] = el;
                }}
                type="button"
                variant="outline"
                tabIndex={isFocused ? 0 : -1}
                aria-pressed={isSelected}
                data-branch-id={branch.id}
                data-status={branch.status}
                data-selected={isSelected ? "true" : "false"}
                onFocus={() => setFocusedIndex(index)}
                onKeyDown={(e) => handleLaneKeyDown(e, index)}
                onClick={() => {
                  setFocusedIndex(index);
                  commitSelection(branch);
                }}
                className={cn(
                  "h-auto! min-h-11 w-full min-w-0 max-w-full shrink flex-wrap cursor-pointer justify-between! gap-2 px-3! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]",
                  LANE_ACCENT_CLASS[branch.status],
                  isSelected && "bg-accent/60!",
                )}
              >
                <span className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground">
                    {branch.id}
                  </span>
                  <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-foreground">
                    {branch.label}
                  </span>
                </span>
                <span className="flex min-w-0 max-w-full flex-wrap items-center justify-end gap-1.5">
                  {branch.attempt !== undefined && branch.attempt > 1 ? (
                    <Badge
                      variant="outline"
                      size="compact"
                      data-slot="branch-attempt"
                    >
                      Attempt {branch.attempt}
                    </Badge>
                  ) : null}
                  {holdsJoin ? (
                    <Badge
                      variant="outline"
                      size="compact"
                      data-slot="branch-holds-join"
                      className="text-muted-foreground"
                    >
                      Waits at join
                    </Badge>
                  ) : null}
                  <AgentStatusBadge
                    status={branch.status}
                    slot="branch-status"
                    size="default"
                  />
                  {branch.at ? (
                    <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground tabular-nums">
                      {branch.at}
                    </span>
                  ) : null}
                </span>
              </Button>
            );
          })}
        </div>

        <div
          data-slot="branch-join"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs"
        >
          <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-semibold text-foreground">
            {joinLabel}
          </span>
          <span className="flex min-w-0 max-w-full flex-wrap items-center justify-end gap-x-2 gap-y-1">
            <span
              data-slot="branch-join-waiters"
              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-muted-foreground"
            >
              {joinStatusText}
            </span>
            {failedIds.length > 0 ? (
              <AgentStatusBadge
                status="failed"
                label={`Failed: ${failedIds.join(", ")}`}
                slot="branch-join-failed"
                size="default"
              />
            ) : null}
          </span>
        </div>

        <Collapsible
          open={selectedBranch !== null}
          onOpenChange={(open) => {
            if (!open) commitSelection(null, true);
          }}
        >
          <CollapsibleContent>
            {selectedBranch ? (
              <div
                data-slot="branch-detail"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    commitSelection(null, true);
                  }
                }}
                className="mt-2 min-w-0 rounded-lg border bg-muted/40 p-3 sm:p-4"
              >
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 max-w-full space-y-1">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                      <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground">
                        {selectedBranch.id}
                      </span>
                      <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground">
                        {selectedBranch.label}
                      </span>
                    </div>
                    <p
                      data-slot="branch-detail-status"
                      className="min-w-0 [overflow-wrap:anywhere] text-sm font-medium text-foreground"
                    >
                      {formatBranchStatusLine(selectedBranch, waitingOnSet)}
                    </p>
                  </div>
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      data-hide-detail=""
                      aria-label={`Hide ${selectedBranch.id} details`}
                      className="h-auto min-h-6 min-w-0 max-w-full shrink cursor-pointer whitespace-normal py-0.5 [overflow-wrap:anywhere]"
                    >
                      {hideDetailLabel}
                    </Button>
                  </CollapsibleTrigger>
                </div>

                {selectedBranch.detail ? (
                  <p
                    data-slot="branch-detail-body"
                    className="mt-2 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                  >
                    {selectedBranch.detail}
                  </p>
                ) : null}

                {selectedBranch.details && selectedBranch.details.length > 0 ? (
                  <dl
                    data-slot="branch-detail-rows"
                    className="mt-3 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 border-t pt-2.5 sm:grid-cols-[minmax(7rem,auto)_1fr]"
                  >
                    {selectedBranch.details.map((row, idx) => (
                      <React.Fragment key={`${row.label}-${idx}`}>
                        <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 [overflow-wrap:anywhere] text-sm text-foreground">
                          {row.value}
                        </dd>
                      </React.Fragment>
                    ))}
                  </dl>
                ) : null}
              </div>
            ) : null}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>

      {timeLeftNote ? (
        <CardFooter className="mt-3 min-w-0 border-t px-4! pt-3 sm:px-6!">
          <p
            data-slot="time-left-note"
            className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            {timeLeftNote}
          </p>
        </CardFooter>
      ) : null}
    </Card>
  );
}
