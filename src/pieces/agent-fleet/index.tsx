import * as React from "react";
import { cn } from "cn";
import {
  AgentTree,
  type AgentTreeNode,
  type AgentTreeNodeRenderState,
  type AgentTreeStatus,
} from "../agent-tree/index.tsx";

export type { AgentTreeNode, AgentTreeNodeRenderState, AgentTreeStatus };

export interface AgentFleetProps {
  requests: readonly AgentTreeNode[];
  title?: string;
  description?: string;
  ariaLabel?: string;
  defaultOpenRequestId?: string | null;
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

function hasChildren(node: AgentTreeNode): boolean {
  return Boolean(node.children && node.children.length > 0);
}

function buildBranchOwnerMap(
  requests: readonly AgentTreeNode[],
): Map<string, string> {
  const owners = new Map<string, string>();
  const walk = (list: readonly AgentTreeNode[], rootId: string) => {
    for (const node of list) {
      if (hasChildren(node)) {
        owners.set(node.id, rootId);
        walk(node.children!, rootId);
      }
    }
  };
  for (const root of requests) {
    if (hasChildren(root)) {
      owners.set(root.id, root.id);
      walk(root.children!, root.id);
    }
  }
  return owners;
}

export function normalizeFleetExpandedIds(
  requests: readonly AgentTreeNode[],
  expandedIds: readonly string[],
): string[] {
  const rootIds = new Set(requests.map((root) => root.id));
  const branchOwners = buildBranchOwnerMap(requests);
  const result: string[] = [];
  const seen = new Set<string>();
  let openRootId: string | null = null;

  for (const id of expandedIds) {
    if (seen.has(id) || !branchOwners.has(id)) continue;
    if (rootIds.has(id)) {
      if (openRootId !== null) continue;
      openRootId = id;
    }
    seen.add(id);
    result.push(id);
  }
  return result;
}

export function reconcileFleetExpandedIds(
  requests: readonly AgentTreeNode[],
  currentExpandedIds: readonly string[],
  changedId: string,
  expanded: boolean,
): string[] {
  const rootIds = new Set(requests.map((root) => root.id));
  const branchOwners = buildBranchOwnerMap(requests);
  const ownerRootId = branchOwners.get(changedId);
  if (!ownerRootId) {
    return normalizeFleetExpandedIds(requests, currentExpandedIds);
  }

  if (!expanded) {
    return normalizeFleetExpandedIds(
      requests,
      currentExpandedIds.filter((id) => id !== changedId),
    );
  }

  const next = new Set<string>();
  for (const id of currentExpandedIds) {
    if (!branchOwners.has(id)) continue;
    if (rootIds.has(id) && id !== ownerRootId) continue;
    next.add(id);
  }
  next.add(ownerRootId);
  next.add(changedId);
  return Array.from(next);
}

function resolveInitialExpandedIds(
  requests: readonly AgentTreeNode[],
  defaultOpenRequestId: string | null | undefined,
  defaultExpandedIds: readonly string[] | undefined,
): string[] {
  if (defaultExpandedIds !== undefined) {
    return normalizeFleetExpandedIds(requests, defaultExpandedIds);
  }
  if (defaultOpenRequestId !== undefined) {
    return defaultOpenRequestId === null
      ? []
      : normalizeFleetExpandedIds(requests, [defaultOpenRequestId]);
  }
  const firstExpandable = requests.find(hasChildren);
  return firstExpandable ? [firstExpandable.id] : [];
}

export function AgentFleet({
  requests,
  title,
  description,
  ariaLabel,
  defaultOpenRequestId,
  defaultExpandedIds,
  expandedIds: controlledExpandedIds,
  onExpandedChange,
  defaultSelectedId = null,
  selectedId,
  onSelect,
  renderNodeMeta,
  className,
}: AgentFleetProps) {
  const [uncontrolledExpanded, setUncontrolledExpanded] = React.useState<string[]>(
    () => resolveInitialExpandedIds(requests, defaultOpenRequestId, defaultExpandedIds),
  );

  const rootIds = React.useMemo(
    () => new Set(requests.map((root) => root.id)),
    [requests],
  );

  const activeExpandedIds = React.useMemo(
    () =>
      normalizeFleetExpandedIds(
        requests,
        controlledExpandedIds ?? uncontrolledExpanded,
      ),
    [controlledExpandedIds, requests, uncontrolledExpanded],
  );

  const expandedSet = React.useMemo(
    () => new Set(activeExpandedIds),
    [activeExpandedIds],
  );

  const applyExpandedChange = React.useCallback(
    (changedId: string, expanded: boolean) => {
      const next = reconcileFleetExpandedIds(
        requests,
        activeExpandedIds,
        changedId,
        expanded,
      );
      if (controlledExpandedIds === undefined) {
        setUncontrolledExpanded(next);
      }
      onExpandedChange?.(next, changedId, expanded);
    },
    [activeExpandedIds, controlledExpandedIds, onExpandedChange, requests],
  );

  const handleExpandedChange = React.useCallback(
    (_treeExpandedIds: string[], changedId: string, expanded: boolean) => {
      applyExpandedChange(changedId, expanded);
    },
    [applyExpandedChange],
  );

  const handleSelect = React.useCallback(
    (node: AgentTreeNode) => {
      if (rootIds.has(node.id) && hasChildren(node) && !expandedSet.has(node.id)) {
        applyExpandedChange(node.id, true);
      }
      onSelect?.(node);
    },
    [applyExpandedChange, expandedSet, onSelect, rootIds],
  );

  return (
    <AgentTree
      nodes={requests}
      title={title}
      description={description}
      ariaLabel={ariaLabel ?? title ?? "Agent fleet"}
      expandedIds={activeExpandedIds}
      onExpandedChange={handleExpandedChange}
      defaultSelectedId={defaultSelectedId}
      selectedId={selectedId}
      onSelect={handleSelect}
      renderNodeMeta={renderNodeMeta}
      className={cn("[&_button]:min-h-11 [&_button]:min-w-11", className)}
    />
  );
}
