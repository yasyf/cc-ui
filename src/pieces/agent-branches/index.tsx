import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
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

declare const __CC_UI_AGENT_BRANCHES_SHADOW_CSS__: string | undefined;
declare const __CC_UI_AGENT_BRANCHES_PROPERTY_CSS__: string | undefined;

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

export type AgentBranchesSpec = AgentBranchesProps;

export interface AgentBranchesMountOptions {
  shadowCss?: string;
  propertyCss?: string;
}

export interface AgentBranchesHandle {
  getSelectedId(): string | null;
  select(id: string | null): void;
  update(patch: Partial<AgentBranchesProps>): void;
  unmount(): void;
  destroy(): void;
}

const VALID_STATUSES = new Set<BranchStatus>([
  "done",
  "running",
  "failed",
  "queued",
  "blocked",
]);

const STATUS_LABEL: Record<BranchStatus, string> = {
  done: "Done",
  running: "Running",
  failed: "Failed",
  queued: "Queued",
  blocked: "Blocked",
};

const STATUS_BADGE_CLASS: Record<BranchStatus, string> = {
  done: "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  running: "border-amber-600/35 bg-amber-500/12 text-amber-800 dark:text-amber-300",
  failed: "border-destructive/40 bg-destructive/10 text-destructive dark:text-red-300",
  queued: "border-border bg-secondary text-secondary-foreground",
  blocked: "border-border bg-muted text-muted-foreground",
};

const LANE_ACCENT_CLASS: Record<BranchStatus, string> = {
  done: "border-l-[3px] border-l-emerald-600/55",
  running: "border-l-[3px] border-l-amber-500",
  failed: "border-l-[3px] border-l-destructive",
  queued: "border-l-[3px] border-l-border",
  blocked: "border-l-[3px] border-l-muted-foreground/50",
};

const PROPERTY_STYLE_ATTR = "data-cc-ui-shadcn-properties";
const activeMounts = new WeakMap<HTMLElement, () => void>();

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

export function formatBranchesSummary(
  branches: readonly AgentBranchLane[],
): string {
  const counts = summarizeBranches(branches);
  const parts = [
    `${counts.done} done`,
    `${counts.running} running`,
    `${counts.failed} failed`,
  ];
  if (counts.queued > 0) parts.push(`${counts.queued} queued`);
  if (counts.blocked > 0) parts.push(`${counts.blocked} blocked`);
  return parts.join(" · ");
}

export function getJoinWaiters(
  branches: readonly AgentBranchLane[],
  join?: AgentBranchesJoin,
): string[] {
  if (join?.waitingOn) return [...join.waitingOn];
  const explicit = branches.filter((b) => b.blocksJoin).map((b) => b.id);
  if (explicit.length > 0) return explicit;
  return branches
    .filter((b) => b.status === "running" || b.status === "queued")
    .map((b) => b.id);
}

export function formatBranchStatusLine(
  branch: AgentBranchLane,
  waitingOnIds: readonly string[],
): string {
  const base = STATUS_LABEL[branch.status];
  const head =
    branch.attempt !== undefined && branch.attempt > 1
      ? `${base} (attempt ${branch.attempt})`
      : base;
  const parts = [head];
  if (branch.joinNote) {
    parts.push(branch.joinNote);
  } else if (waitingOnIds.includes(branch.id)) {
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

function ensureDocumentProperties(
  doc: Document | null | undefined,
  explicitPropertyCss?: string,
): void {
  const css =
    explicitPropertyCss ??
    (typeof __CC_UI_AGENT_BRANCHES_PROPERTY_CSS__ === "string"
      ? __CC_UI_AGENT_BRANCHES_PROPERTY_CSS__
      : "");
  if (!css || !doc?.head) return;
  if (doc.head.querySelector(`style[${PROPERTY_STYLE_ATTR}]`)) return;
  const style = doc.createElement("style");
  style.setAttribute(PROPERTY_STYLE_ATTR, "");
  style.textContent = css;
  doc.head.appendChild(style);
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

  const waitingOnIds = React.useMemo(
    () => getJoinWaiters(branches, join),
    [branches, join],
  );
  const summaryText = React.useMemo(
    () => formatBranchesSummary(branches),
    [branches],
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
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(index + 1, branches.length - 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = branches.length - 1;
    } else if (event.key === "Escape" && selectedBranch !== null) {
      event.preventDefault();
      commitSelection(null, true);
      return;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setFocusedIndex(nextIndex);
      laneRefs.current[nextIndex]?.focus();
    }
  };

  const joinLabel = join?.label ?? "Join";
  const joinStatusText =
    join?.note ??
    (waitingOnIds.length > 0
      ? `join waits for ${waitingOnIds.join(", ")}`
      : "All branches joined");

  const splitLine =
    description ??
    `${split.sourceId} splits${split.at ? ` at ${split.at}` : ""} into ${branches.length} branches`;

  return (
    <Card
      data-piece="agent-branches"
      className={cn("min-w-0 gap-0! overflow-hidden py-4!", className)}
    >
      <CardHeader className="gap-x-3 gap-y-1.5 px-4! sm:px-6!">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <CardTitle className="min-w-0 break-words text-base leading-snug">
            {title}
          </CardTitle>
          <span
            data-slot="branches-summary"
            className="inline-flex shrink-0 items-center rounded-md border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
          >
            {summaryText}
          </span>
        </div>
        <CardDescription className="min-w-0 break-words">
          {splitLine}
        </CardDescription>
      </CardHeader>

      <CardContent className="mt-3 space-y-2.5 px-4! sm:px-6!">
        <div
          data-slot="branch-split"
          className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs"
        >
          <span className="font-mono font-semibold text-foreground">
            {split.sourceId}
          </span>
          <span className="text-muted-foreground">
            {split.label ?? "Split"}
            {split.at ? ` · ${split.at}` : ""}
          </span>
        </div>

        <div
          role="group"
          aria-label="Parallel branch lanes"
          data-slot="branch-lanes"
          className="ml-2 space-y-2 border-l-2 border-border pl-3"
        >
          {branches.map((branch, index) => {
            const isSelected = selectedBranch?.id === branch.id;
            const isFocused = index === clampedFocusIndex;
            const holdsJoin = waitingOnIds.includes(branch.id);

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
                  "h-auto! min-h-11 w-full min-w-0 cursor-pointer justify-between! gap-2 px-3! py-2! text-left whitespace-normal!",
                  LANE_ACCENT_CLASS[branch.status],
                  isSelected && "bg-accent/60!",
                )}
              >
                <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="shrink-0 font-mono text-xs font-semibold text-foreground">
                    {branch.id}
                  </span>
                  <span className="min-w-0 break-words text-sm font-medium text-foreground">
                    {branch.label}
                  </span>
                </span>
                <span className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  {branch.attempt !== undefined && branch.attempt > 1 ? (
                    <span
                      data-slot="branch-attempt"
                      className="inline-flex items-center rounded border border-amber-600/35 bg-amber-500/12 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300"
                    >
                      Attempt {branch.attempt}
                    </span>
                  ) : null}
                  {holdsJoin ? (
                    <span
                      data-slot="branch-holds-join"
                      className="inline-flex items-center rounded border border-border bg-background px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                    >
                      Waits at join
                    </span>
                  ) : null}
                  <span
                    data-slot="branch-status"
                    className={cn(
                      "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                      STATUS_BADGE_CLASS[branch.status],
                    )}
                  >
                    {STATUS_LABEL[branch.status]}
                  </span>
                  {branch.at ? (
                    <span className="text-xs text-muted-foreground tabular-nums">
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
          <span className="font-semibold text-foreground">{joinLabel}</span>
          <span className="min-w-0 break-words text-muted-foreground">
            {joinStatusText}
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
                className="mt-2 rounded-lg border bg-muted/40 p-3 sm:p-4"
              >
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                      <span className="font-mono text-xs font-semibold text-foreground">
                        {selectedBranch.id}
                      </span>
                      <span className="min-w-0 break-words text-sm font-semibold text-foreground">
                        {selectedBranch.label}
                      </span>
                    </div>
                    <p
                      data-slot="branch-detail-status"
                      className="min-w-0 break-words text-sm font-medium text-foreground"
                    >
                      {formatBranchStatusLine(selectedBranch, waitingOnIds)}
                    </p>
                  </div>
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      data-hide-detail=""
                      aria-label={`Hide ${selectedBranch.id} details`}
                      className="shrink-0 cursor-pointer"
                    >
                      {hideDetailLabel}
                    </Button>
                  </CollapsibleTrigger>
                </div>

                {selectedBranch.detail ? (
                  <p
                    data-slot="branch-detail-body"
                    className="mt-2 min-w-0 break-words text-sm text-muted-foreground"
                  >
                    {selectedBranch.detail}
                  </p>
                ) : null}

                {selectedBranch.details && selectedBranch.details.length > 0 ? (
                  <dl
                    data-slot="branch-detail-rows"
                    className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1.5 border-t pt-2.5 sm:grid-cols-[minmax(7rem,auto)_1fr]"
                  >
                    {selectedBranch.details.map((row, idx) => (
                      <React.Fragment key={`${row.label}-${idx}`}>
                        <dt className="text-xs font-medium text-muted-foreground">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 break-words text-sm text-foreground">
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
        <CardFooter className="mt-3 border-t px-4! pt-3 sm:px-6!">
          <p
            data-slot="time-left-note"
            className="min-w-0 break-words text-xs text-muted-foreground"
          >
            {timeLeftNote}
          </p>
        </CardFooter>
      ) : null}
    </Card>
  );
}

export function mountAgentBranches(
  host: HTMLElement,
  spec: AgentBranchesProps,
  options?: AgentBranchesMountOptions,
): AgentBranchesHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountAgentBranches requires an HTMLElement host");
  }
  validateAgentBranchesProps(spec);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  ensureDocumentProperties(doc, options?.propertyCss);

  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-agent-branches-styles", "");
  style.textContent =
    options?.shadowCss ??
    (typeof __CC_UI_AGENT_BRANCHES_SHADOW_CSS__ === "string"
      ? __CC_UI_AGENT_BRANCHES_SHADOW_CSS__
      : "");

  const container = doc.createElement("div");
  container.setAttribute("data-cc-ui-agent-branches-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let currentSpec: AgentBranchesProps = { ...spec };
  let currentSelectedId: string | null =
    spec.selectedId !== undefined
      ? spec.selectedId
      : (spec.defaultSelectedId ?? null);
  let destroyed = false;
  let rendering = false;

  const renderTree = (sync: boolean) => {
    if (destroyed) return;
    const node = (
      <AgentBranches
        {...currentSpec}
        selectedId={currentSelectedId}
        onSelect={(branch) => {
          if (destroyed) return;
          const nextId = branch?.id ?? null;
          const changed = nextId !== currentSelectedId;
          currentSelectedId = nextId;
          renderTree(false);
          if (changed) currentSpec.onSelect?.(branch);
        }}
      />
    );
    if (sync && !rendering) {
      rendering = true;
      try {
        flushSync(() => {
          root.render(node);
        });
      } finally {
        rendering = false;
      }
    } else {
      root.render(node);
    }
  };

  const unmount = () => {
    if (destroyed) return;
    destroyed = true;
    if (activeMounts.get(host) === unmount) {
      activeMounts.delete(host);
    }
    root.unmount();
    shadow.replaceChildren();
  };

  activeMounts.set(host, unmount);
  renderTree(true);

  return {
    getSelectedId: () => currentSelectedId,
    select(id: string | null) {
      if (destroyed) return;
      const target =
        id === null
          ? null
          : (currentSpec.branches.find((b) => b.id === id) ?? null);
      const nextId = target?.id ?? null;
      const changed = nextId !== currentSelectedId;
      currentSelectedId = nextId;
      renderTree(true);
      if (changed) currentSpec.onSelect?.(target);
    },
    update(patch: Partial<AgentBranchesProps>) {
      if (destroyed) return;
      const nextSpec: AgentBranchesProps = { ...currentSpec, ...patch };
      validateAgentBranchesProps(nextSpec);
      currentSpec = nextSpec;
      if (patch.selectedId !== undefined) {
        currentSelectedId = patch.selectedId;
      }
      renderTree(true);
    },
    unmount,
    destroy: unmount,
  };
}

export { mountAgentBranches as mount };
