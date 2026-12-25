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
  extends Omit<
    AgentTreeProps,
    | "nodes"
    | "defaultExpandedIds"
    | "expandedIds"
    | "selectRootOnExpand"
    | "reconcileVisibleState"
    | "onReconcileSelect"
  > {
  /** Request roots and descendants; every node must have a non-blank, globally unique public `id`. */
  requests: readonly AgentTreeNode[];
  /** Optional public root `id` to open initially (`null` starts collapsed; `undefined` opens the first expandable root). */
  defaultOpenRequestId?: string | null;
}

interface FleetRequestIndex {
  expandableRootIds: ReadonlySet<string>;
  expandableChildIds: ReadonlySet<string>;
}

interface FleetExpansionState {
  openRootId: string | null;
  childIds: string[];
}

function indexRequests(requests: readonly AgentTreeNode[]): FleetRequestIndex {
  if (!Array.isArray(requests)) {
    throw new TypeError("AgentFleet requires a requests array");
  }

  const seenIds = new Set<string>();
  const expandableRootIds = new Set<string>();
  const expandableChildIds = new Set<string>();

  const visit = (node: AgentTreeNode, isRoot: boolean): void => {
    if (!node || typeof node.id !== "string" || node.id.trim().length === 0) {
      throw new TypeError("AgentFleet requires every node to have a non-empty id");
    }
    if (seenIds.has(node.id)) {
      throw new TypeError(`AgentFleet received duplicate node id "${node.id}"`);
    }
    seenIds.add(node.id);
    if (node.children && node.children.length > 0) {
      (isRoot ? expandableRootIds : expandableChildIds).add(node.id);
      for (const child of node.children) {
        visit(child, false);
      }
    }
  };

  for (const root of requests) {
    visit(root, true);
  }

  return { expandableRootIds, expandableChildIds };
}

function initialOpenRootId(
  requests: readonly AgentTreeNode[],
  expandableRootIds: ReadonlySet<string>,
  defaultOpenRequestId: string | null | undefined,
): string | null {
  if (defaultOpenRequestId === null) return null;
  if (defaultOpenRequestId !== undefined) {
    return expandableRootIds.has(defaultOpenRequestId) ? defaultOpenRequestId : null;
  }
  const openRoot = requests.find((root) => expandableRootIds.has(root.id));
  return openRoot ? openRoot.id : null;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function ignoreReconcileSelect(_node: AgentTreeNode | null): void {}

export function AgentFleet({
  requests,
  defaultOpenRequestId,
  ariaLabel,
  onExpandedChange,
  onSelect,
  className,
  ...treeProps
}: AgentFleetProps) {
  const index = React.useMemo(() => indexRequests(requests), [requests]);

  const [expansion, setExpansion] = React.useState<FleetExpansionState>(() => ({
    openRootId: initialOpenRootId(requests, index.expandableRootIds, defaultOpenRequestId),
    childIds: [],
  }));

  const effectiveOpenRootId =
    expansion.openRootId && index.expandableRootIds.has(expansion.openRootId)
      ? expansion.openRootId
      : null;

  const effectiveChildIds = React.useMemo(
    () => expansion.childIds.filter((id) => index.expandableChildIds.has(id)),
    [expansion.childIds, index.expandableChildIds],
  );

  const effectiveExpandedIds = React.useMemo(
    () => (effectiveOpenRootId ? [effectiveOpenRootId, ...effectiveChildIds] : effectiveChildIds),
    [effectiveChildIds, effectiveOpenRootId],
  );

  const openRootIdRef = React.useRef<string | null>(effectiveOpenRootId);
  useIsomorphicLayoutEffect(() => {
    openRootIdRef.current = effectiveOpenRootId;
  }, [effectiveOpenRootId]);

  const handleExpandedChange = React.useCallback(
    (treeExpandedIds: string[], changedId: string, expanded: boolean) => {
      const nextOpenRootId = index.expandableRootIds.has(changedId)
        ? expanded
          ? changedId
          : effectiveOpenRootId === changedId
            ? null
            : effectiveOpenRootId
        : effectiveOpenRootId;
      const nextChildIds = treeExpandedIds.filter((id) =>
        index.expandableChildIds.has(id),
      );
      openRootIdRef.current = nextOpenRootId;
      setExpansion({ openRootId: nextOpenRootId, childIds: nextChildIds });
      onExpandedChange?.(
        nextOpenRootId ? [nextOpenRootId, ...nextChildIds] : nextChildIds,
        changedId,
        expanded,
      );
    },
    [effectiveOpenRootId, index, onExpandedChange],
  );

  const handleSelect = React.useCallback(
    (node: AgentTreeNode | null) => {
      if (
        node &&
        index.expandableRootIds.has(node.id) &&
        openRootIdRef.current !== node.id
      ) {
        handleExpandedChange([...effectiveExpandedIds, node.id], node.id, true);
      }
      onSelect?.(node);
    },
    [
      effectiveExpandedIds,
      handleExpandedChange,
      index.expandableRootIds,
      onSelect,
    ],
  );

  return (
    <AgentTree
      {...treeProps}
      nodes={requests}
      ariaLabel={ariaLabel ?? treeProps.title ?? "Agent fleet"}
      expandedIds={effectiveExpandedIds}
      onExpandedChange={handleExpandedChange}
      onSelect={handleSelect}
      onReconcileSelect={onSelect ?? ignoreReconcileSelect}
      selectRootOnExpand
      reconcileVisibleState
      className={cn(
        "[&_button]:min-h-11 [&_button]:min-w-11 [&_[data-slot=agent-tree-row]>span[aria-hidden=true]]:size-11",
        className,
      )}
    />
  );
}
