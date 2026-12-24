import * as React from "react";
import { cn } from "cn";
import {
  AgentTree,
  type AgentTreeNode,
  type AgentTreeNodeRenderState,
  type AgentTreeProps,
  type AgentTreeStatus,
} from "../agent-tree/index.tsx";

export type { AgentTreeNode, AgentTreeNodeRenderState, AgentTreeStatus };

export interface AgentFleetProps
  extends Omit<AgentTreeProps, "nodes" | "defaultExpandedIds" | "expandedIds"> {
  requests: readonly AgentTreeNode[];
  defaultOpenRequestId?: string | null;
}

function hasChildren(node: AgentTreeNode): boolean {
  return Boolean(node.children && node.children.length > 0);
}

function initialExpandedIds(
  requests: readonly AgentTreeNode[],
  defaultOpenRequestId: string | null | undefined,
): string[] {
  if (defaultOpenRequestId === null) return [];
  const openRoot =
    defaultOpenRequestId !== undefined
      ? requests.find((root) => root.id === defaultOpenRequestId && hasChildren(root))
      : requests.find(hasChildren);
  return openRoot ? [openRoot.id] : [];
}

export function AgentFleet({
  requests,
  defaultOpenRequestId,
  ariaLabel,
  onExpandedChange,
  onSelect,
  className,
  ...treeProps
}: AgentFleetProps) {
  const [expandedIds, setExpandedIds] = React.useState<string[]>(() =>
    initialExpandedIds(requests, defaultOpenRequestId),
  );

  const rootIds = React.useMemo(
    () => new Set(requests.map((root) => root.id)),
    [requests],
  );

  const handleExpandedChange = React.useCallback(
    (treeExpandedIds: string[], changedId: string, expanded: boolean) => {
      const next =
        expanded && rootIds.has(changedId)
          ? treeExpandedIds.filter((id) => id === changedId || !rootIds.has(id))
          : treeExpandedIds;
      setExpandedIds(next);
      onExpandedChange?.(next, changedId, expanded);
    },
    [onExpandedChange, rootIds],
  );

  const handleSelect = React.useCallback(
    (node: AgentTreeNode) => {
      if (rootIds.has(node.id) && hasChildren(node) && !expandedIds.includes(node.id)) {
        handleExpandedChange([...expandedIds, node.id], node.id, true);
      }
      onSelect?.(node);
    },
    [expandedIds, handleExpandedChange, onSelect, rootIds],
  );

  return (
    <AgentTree
      {...treeProps}
      nodes={requests}
      ariaLabel={ariaLabel ?? treeProps.title ?? "Agent fleet"}
      expandedIds={expandedIds}
      onExpandedChange={handleExpandedChange}
      onSelect={handleSelect}
      className={cn(
        "[&_button]:min-h-11 [&_button]:min-w-11 [&_[data-slot=agent-tree-row]>span[aria-hidden=true]]:size-11",
        className,
      )}
    />
  );
}
