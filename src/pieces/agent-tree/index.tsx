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

export type AgentTreeStatus =
  | "running"
  | "done"
  | "failed"
  | "waiting"
  | "idle"
  | "queued"
  | "stopped";

export interface AgentTreeNode {
  id: string;
  label: string;
  role?: string;
  status?: AgentTreeStatus;
  statusLabel?: string;
  runCount?: number;
  costLabel?: string;
  meta?: string;
  summary?: string;
  children?: readonly AgentTreeNode[];
}

export interface AgentTreeNodeRenderState {
  expanded: boolean;
  selected: boolean;
  depth: number;
}

export interface AgentTreeProps {
  nodes: readonly AgentTreeNode[];
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultExpandedIds?: readonly string[];
  expandedIds?: readonly string[];
  onExpandedChange?: (
    expandedIds: string[],
    changedId: string,
    expanded: boolean,
  ) => void;
  defaultSelectedId?: string | null;
  selectedId?: string | null;
  onSelect?: (node: AgentTreeNode) => void;
  renderNodeMeta?: (
    node: AgentTreeNode,
    state: AgentTreeNodeRenderState,
  ) => React.ReactNode;
  className?: string;
}

export interface VisibleAgentTreeNode {
  node: AgentTreeNode;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
}

const STATUS_LABELS: Record<AgentTreeStatus, string> = {
  running: "Running",
  done: "Done",
  failed: "Failed",
  waiting: "Waiting",
  idle: "Idle",
  queued: "Queued",
  stopped: "Stopped",
};

const STATUS_CLASSES: Record<AgentTreeStatus, string> = {
  running: "border-primary/30 bg-primary text-primary-foreground",
  done: "border-border bg-secondary text-secondary-foreground",
  failed: "border-destructive/40 bg-destructive text-white",
  waiting: "border-border bg-muted text-muted-foreground",
  idle: "border-border bg-muted text-muted-foreground",
  queued: "border-border bg-muted text-muted-foreground",
  stopped: "border-border bg-muted text-muted-foreground",
};

export function collectBranchIds(nodes: readonly AgentTreeNode[]): string[] {
  const ids: string[] = [];
  const walk = (list: readonly AgentTreeNode[]) => {
    for (const node of list) {
      if (node.children && node.children.length > 0) {
        ids.push(node.id);
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return ids;
}

export function flattenVisibleNodes(
  nodes: readonly AgentTreeNode[],
  expandedSet: ReadonlySet<string>,
): VisibleAgentTreeNode[] {
  const result: VisibleAgentTreeNode[] = [];
  const walk = (
    list: readonly AgentTreeNode[],
    depth: number,
    parentId: string | null,
  ) => {
    for (const node of list) {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      result.push({ node, depth, parentId, hasChildren });
      if (hasChildren && expandedSet.has(node.id)) {
        walk(node.children!, depth + 1, node.id);
      }
    }
  };
  walk(nodes, 0, null);
  return result;
}

export function formatNodeMetrics(node: Pick<AgentTreeNode, "runCount" | "costLabel" | "meta">): string {
  const parts: string[] = [];
  if (typeof node.runCount === "number" && Number.isFinite(node.runCount)) {
    parts.push(node.runCount === 1 ? "1 run" : `${node.runCount} runs`);
  }
  if (node.costLabel && node.costLabel.trim().length > 0) {
    parts.push(node.costLabel.trim());
  }
  if (node.meta && node.meta.trim().length > 0) {
    parts.push(node.meta.trim());
  }
  return parts.join(" · ");
}

function buildParentMap(nodes: readonly AgentTreeNode[]): Map<string, string | null> {
  const parents = new Map<string, string | null>();
  const walk = (list: readonly AgentTreeNode[], parentId: string | null) => {
    for (const node of list) {
      parents.set(node.id, parentId);
      if (node.children && node.children.length > 0) {
        walk(node.children, node.id);
      }
    }
  };
  walk(nodes, null);
  return parents;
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
      className={open ? "size-3.5 rotate-90 transition-transform" : "size-3.5 transition-transform"}
    >
      <path d="m6 4 4 4-4 4" />
    </svg>
  );
}

export function AgentTree({
  nodes,
  title,
  description,
  ariaLabel,
  defaultExpandedIds,
  expandedIds: controlledExpandedIds,
  onExpandedChange,
  defaultSelectedId = null,
  selectedId: controlledSelectedId,
  onSelect,
  renderNodeMeta,
  className,
}: AgentTreeProps) {
  const [uncontrolledExpanded, setUncontrolledExpanded] = React.useState<string[]>(
    () => (defaultExpandedIds ? [...defaultExpandedIds] : collectBranchIds(nodes)),
  );
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = React.useState<string | null>(
    defaultSelectedId,
  );
  const [focusedId, setFocusedId] = React.useState<string | null>(
    () => defaultSelectedId ?? nodes[0]?.id ?? null,
  );

  const nodeRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());

  const activeExpandedIds = controlledExpandedIds ?? uncontrolledExpanded;
  const expandedSet = React.useMemo(
    () => new Set(activeExpandedIds),
    [activeExpandedIds],
  );
  const activeSelectedId =
    controlledSelectedId !== undefined ? controlledSelectedId : uncontrolledSelectedId;

  const visibleNodes = React.useMemo(
    () => flattenVisibleNodes(nodes, expandedSet),
    [nodes, expandedSet],
  );
  const parentMap = React.useMemo(() => buildParentMap(nodes), [nodes]);

  const effectiveFocusedId = React.useMemo(() => {
    const visibleIds = new Set(visibleNodes.map((entry) => entry.node.id));
    if (focusedId && visibleIds.has(focusedId)) return focusedId;
    let cursor = focusedId ? parentMap.get(focusedId) ?? null : null;
    while (cursor) {
      if (visibleIds.has(cursor)) return cursor;
      cursor = parentMap.get(cursor) ?? null;
    }
    return visibleNodes[0]?.node.id ?? null;
  }, [focusedId, parentMap, visibleNodes]);

  const focusNode = React.useCallback((id: string) => {
    setFocusedId(id);
    nodeRefs.current.get(id)?.focus();
  }, []);

  const setNodeExpanded = React.useCallback(
    (id: string, nextOpen: boolean) => {
      const next = new Set(activeExpandedIds);
      if (nextOpen) {
        next.add(id);
      } else {
        next.delete(id);
      }
      const nextList = Array.from(next);
      if (controlledExpandedIds === undefined) {
        setUncontrolledExpanded(nextList);
      }
      onExpandedChange?.(nextList, id, nextOpen);
    },
    [activeExpandedIds, controlledExpandedIds, onExpandedChange],
  );

  const selectNode = React.useCallback(
    (node: AgentTreeNode) => {
      setFocusedId(node.id);
      if (controlledSelectedId === undefined) {
        setUncontrolledSelectedId(node.id);
      }
      onSelect?.(node);
    },
    [controlledSelectedId, onSelect],
  );

  const handleNodeKeyDown = React.useCallback(
    (
      event: React.KeyboardEvent<HTMLButtonElement>,
      node: AgentTreeNode,
      parentId: string | null,
    ) => {
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const isExpanded = hasChildren && expandedSet.has(node.id);
      const idx = visibleNodes.findIndex((entry) => entry.node.id === node.id);

      switch (event.key) {
        case "ArrowLeft": {
          event.preventDefault();
          if (hasChildren && isExpanded) {
            setNodeExpanded(node.id, false);
            focusNode(node.id);
          } else if (parentId) {
            focusNode(parentId);
          }
          break;
        }
        case "ArrowRight": {
          event.preventDefault();
          if (hasChildren && !isExpanded) {
            setNodeExpanded(node.id, true);
            focusNode(node.id);
          } else if (hasChildren && isExpanded) {
            const firstChild = node.children?.[0];
            if (firstChild) focusNode(firstChild.id);
          }
          break;
        }
        case "ArrowDown": {
          event.preventDefault();
          const next = idx >= 0 ? visibleNodes[idx + 1] : undefined;
          if (next) focusNode(next.node.id);
          break;
        }
        case "ArrowUp": {
          event.preventDefault();
          const prev = idx > 0 ? visibleNodes[idx - 1] : undefined;
          if (prev) focusNode(prev.node.id);
          break;
        }
        case "Home": {
          event.preventDefault();
          const first = visibleNodes[0];
          if (first) focusNode(first.node.id);
          break;
        }
        case "End": {
          event.preventDefault();
          const last = visibleNodes[visibleNodes.length - 1];
          if (last) focusNode(last.node.id);
          break;
        }
      }
    },
    [expandedSet, focusNode, setNodeExpanded, visibleNodes],
  );

  const registerNodeRef = React.useCallback(
    (id: string, el: HTMLButtonElement | null) => {
      if (el) {
        nodeRefs.current.set(id, el);
      } else {
        nodeRefs.current.delete(id);
      }
    },
    [],
  );

  const renderNode = (
    node: AgentTreeNode,
    depth: number,
    parentId: string | null,
  ): React.ReactNode => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isExpanded = hasChildren && expandedSet.has(node.id);
    const isSelected = activeSelectedId === node.id;
    const isTabTarget = effectiveFocusedId === node.id;
    const metrics = formatNodeMetrics(node);
    const statusText =
      node.statusLabel ?? (node.status ? STATUS_LABELS[node.status] : undefined);
    const statusClass = node.status
      ? STATUS_CLASSES[node.status]
      : "border-border bg-secondary text-secondary-foreground";

    const nodeButton = (
      <Button
        ref={(el) => registerNodeRef(node.id, el)}
        type="button"
        variant={isSelected ? "secondary" : "ghost"}
        size="sm"
        tabIndex={isTabTarget ? 0 : -1}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-current={isSelected ? "true" : undefined}
        data-agent-tree-node={node.id}
        data-selected={isSelected ? "true" : "false"}
        onFocus={() => setFocusedId(node.id)}
        onClick={() => selectNode(node)}
        onKeyDown={(event) => handleNodeKeyDown(event, node, parentId)}
        className="h-auto! min-h-9 min-w-0 flex-1 flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 py-1.5 text-left whitespace-normal! cursor-pointer"
      >
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span
            data-slot="agent-tree-label"
            className="min-w-0 break-words text-sm font-medium text-foreground"
          >
            {node.label}
          </span>
          {node.role && node.role !== node.label ? (
            <span
              data-slot="agent-tree-role"
              className="text-xs font-normal text-muted-foreground"
            >
              {node.role}
            </span>
          ) : null}
          {statusText ? (
            <span
              data-slot="agent-tree-status"
              className={cn(
                "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[11px] leading-tight font-medium",
                statusClass,
              )}
            >
              {statusText}
            </span>
          ) : null}
        </span>
        {metrics ? (
          <span
            data-slot="agent-tree-metrics"
            className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground"
          >
            {metrics}
          </span>
        ) : null}
        {node.summary ? (
          <span
            data-slot="agent-tree-summary"
            className="w-full min-w-0 break-words text-xs font-normal text-muted-foreground"
          >
            {node.summary}
          </span>
        ) : null}
        {renderNodeMeta
          ? renderNodeMeta(node, { expanded: isExpanded, selected: isSelected, depth })
          : null}
      </Button>
    );

    if (!hasChildren) {
      return (
        <li
          key={node.id}
          role="treeitem"
          aria-selected={isSelected}
          aria-level={depth + 1}
          data-slot="agent-tree-item"
          data-node-id={node.id}
          data-state="leaf"
          className="min-w-0"
        >
          <div
            data-slot="agent-tree-row"
            className="flex min-w-0 items-start gap-1"
          >
            <span aria-hidden="true" className="inline-block size-8 shrink-0" />
            {nodeButton}
          </div>
        </li>
      );
    }

    return (
      <li
        key={node.id}
        role="treeitem"
        aria-expanded={isExpanded}
        aria-selected={isSelected}
        aria-level={depth + 1}
        data-slot="agent-tree-item"
        data-node-id={node.id}
        data-state={isExpanded ? "open" : "closed"}
        className="min-w-0"
      >
        <Collapsible
          open={isExpanded}
          onOpenChange={(next) => setNodeExpanded(node.id, next)}
        >
          <div
            data-slot="agent-tree-row"
            className="flex min-w-0 items-start gap-1"
          >
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                tabIndex={-1}
                aria-label={`${isExpanded ? "Collapse" : "Expand"} ${node.label}`}
                data-agent-tree-fold={node.id}
                onKeyDown={(event) => handleNodeKeyDown(event, node, parentId)}
                className="mt-0.5 shrink-0 cursor-pointer"
              >
                <ChevronIcon open={isExpanded} />
              </Button>
            </CollapsibleTrigger>
            {nodeButton}
          </div>
          <CollapsibleContent>
            <ul
              role="group"
              data-slot="agent-tree-group"
              className="mt-1 ml-3.5 flex min-w-0 list-none flex-col gap-1 border-l pl-2.5 sm:ml-4 sm:pl-3"
            >
              {node.children!.map((child) => renderNode(child, depth + 1, node.id))}
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </li>
    );
  };

  return (
    <Card
      data-piece="agent-tree"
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
      <CardContent className="px-3 sm:px-6">
        <ul
          role="tree"
          aria-label={ariaLabel ?? title ?? "Agent tree"}
          data-slot="agent-tree-list"
          className="m-0 flex min-w-0 list-none flex-col gap-1 p-0"
        >
          {nodes.map((node) => renderNode(node, 0, null))}
        </ul>
      </CardContent>
    </Card>
  );
}
