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

interface MappedFleetTree {
  nodes: readonly AgentTreeNode[];
  rootKeys: ReadonlySet<string>;
  expandableRootKeys: ReadonlySet<string>;
  expandableChildKeys: ReadonlySet<string>;
  nodeByKey: ReadonlyMap<string, AgentTreeNode>;
}

interface FleetExpansionState {
  openRootKey: string | null;
  childKeys: string[];
}

function hasChildren(node: AgentTreeNode): boolean {
  return Boolean(node.children && node.children.length > 0);
}

function collectRawIds(nodes: readonly AgentTreeNode[], out: Set<string>): void {
  for (const node of nodes) {
    out.add(node.id);
    if (node.children && node.children.length > 0) {
      collectRawIds(node.children, out);
    }
  }
}

function mapRequestsForTree(requests: readonly AgentTreeNode[]): MappedFleetTree {
  const rawIds = new Set<string>();
  collectRawIds(requests, rawIds);

  const usedKeys = new Set<string>();
  const nodeByKey = new Map<string, AgentTreeNode>();
  const rootKeys = new Set<string>();
  const expandableRootKeys = new Set<string>();
  const expandableChildKeys = new Set<string>();

  const claimKey = (rawId: string): string => {
    if (!usedKeys.has(rawId)) {
      usedKeys.add(rawId);
      return rawId;
    }
    let suffix = 2;
    let candidate = `${rawId}#${suffix}`;
    while (rawIds.has(candidate) || usedKeys.has(candidate)) {
      suffix += 1;
      candidate = `${rawId}#${suffix}`;
    }
    usedKeys.add(candidate);
    return candidate;
  };

  // Claim root keys first so roots keep their public id ahead of colliding descendants.
  const assignedRoots = requests.map((root) => ({
    root,
    key: claimKey(root.id),
  }));

  const mapNode = (node: AgentTreeNode, assignedKey: string | null): AgentTreeNode => {
    const key = assignedKey ?? claimKey(node.id);
    nodeByKey.set(key, node);
    const children = node.children;
    const branch = Boolean(children && children.length > 0);
    if (assignedKey !== null) {
      rootKeys.add(key);
      if (branch) expandableRootKeys.add(key);
    } else if (branch) {
      expandableChildKeys.add(key);
    }
    if (!children || children.length === 0) {
      return key === node.id ? node : { ...node, id: key };
    }
    let childrenChanged = false;
    const mappedChildren = children.map((child) => {
      const mappedChild = mapNode(child, null);
      if (mappedChild !== child) childrenChanged = true;
      return mappedChild;
    });
    if (key === node.id && !childrenChanged) return node;
    return { ...node, id: key, children: mappedChildren };
  };

  const nodes = assignedRoots.map(({ root, key }) => mapNode(root, key));
  return { nodes, rootKeys, expandableRootKeys, expandableChildKeys, nodeByKey };
}

function initialOpenRootKey(
  mapped: MappedFleetTree,
  defaultOpenRequestId: string | null | undefined,
): string | null {
  if (defaultOpenRequestId === null) return null;
  const openRoot =
    defaultOpenRequestId !== undefined
      ? mapped.nodes.find(
          (root) =>
            (mapped.nodeByKey.get(root.id)?.id ?? root.id) === defaultOpenRequestId &&
            hasChildren(root),
        )
      : mapped.nodes.find(hasChildren);
  return openRoot ? openRoot.id : null;
}

function toPublicExpandedIds(
  keys: readonly string[],
  nodeByKey: ReadonlyMap<string, AgentTreeNode>,
): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const key of keys) {
    const id = nodeByKey.get(key)?.id ?? key;
    if (!seen.has(id)) {
      seen.add(id);
      ids.push(id);
    }
  }
  return ids;
}

export function AgentFleet({
  requests,
  defaultOpenRequestId,
  ariaLabel,
  onExpandedChange,
  onSelect,
  renderNodeMeta,
  className,
  ...treeProps
}: AgentFleetProps) {
  const mapped = React.useMemo(() => mapRequestsForTree(requests), [requests]);

  const [expansion, setExpansion] = React.useState<FleetExpansionState>(() => ({
    openRootKey: initialOpenRootKey(mapped, defaultOpenRequestId),
    childKeys: [],
  }));

  const effectiveOpenRootKey =
    expansion.openRootKey && mapped.expandableRootKeys.has(expansion.openRootKey)
      ? expansion.openRootKey
      : null;

  const effectiveChildKeys = React.useMemo(
    () => expansion.childKeys.filter((key) => mapped.expandableChildKeys.has(key)),
    [expansion.childKeys, mapped.expandableChildKeys],
  );

  const effectiveExpandedKeys = React.useMemo(
    () => (effectiveOpenRootKey ? [effectiveOpenRootKey, ...effectiveChildKeys] : effectiveChildKeys),
    [effectiveChildKeys, effectiveOpenRootKey],
  );

  const handleExpandedChange = React.useCallback(
    (treeExpandedKeys: string[], changedKey: string, expanded: boolean) => {
      const nextOpenRootKey = mapped.rootKeys.has(changedKey)
        ? expanded && mapped.expandableRootKeys.has(changedKey)
          ? changedKey
          : effectiveOpenRootKey === changedKey
            ? null
            : effectiveOpenRootKey
        : effectiveOpenRootKey;
      const nextChildKeys = treeExpandedKeys.filter((key) =>
        mapped.expandableChildKeys.has(key),
      );
      setExpansion({ openRootKey: nextOpenRootKey, childKeys: nextChildKeys });
      const nextKeys = nextOpenRootKey
        ? [nextOpenRootKey, ...nextChildKeys]
        : nextChildKeys;
      const changedPublicId = mapped.nodeByKey.get(changedKey)?.id ?? changedKey;
      onExpandedChange?.(
        toPublicExpandedIds(nextKeys, mapped.nodeByKey),
        changedPublicId,
        expanded,
      );
    },
    [effectiveOpenRootKey, mapped, onExpandedChange],
  );

  const handleSelect = React.useCallback(
    (treeNode: AgentTreeNode) => {
      if (
        mapped.expandableRootKeys.has(treeNode.id) &&
        effectiveOpenRootKey !== treeNode.id
      ) {
        handleExpandedChange([...effectiveExpandedKeys, treeNode.id], treeNode.id, true);
      }
      onSelect?.(mapped.nodeByKey.get(treeNode.id) ?? treeNode);
    },
    [effectiveExpandedKeys, effectiveOpenRootKey, handleExpandedChange, mapped, onSelect],
  );

  const handleRenderNodeMeta = React.useMemo(
    () =>
      renderNodeMeta
        ? (treeNode: AgentTreeNode, state: AgentTreeNodeRenderState) =>
            renderNodeMeta(mapped.nodeByKey.get(treeNode.id) ?? treeNode, state)
        : undefined,
    [mapped.nodeByKey, renderNodeMeta],
  );

  return (
    <AgentTree
      {...treeProps}
      nodes={mapped.nodes}
      ariaLabel={ariaLabel ?? treeProps.title ?? "Agent fleet"}
      expandedIds={effectiveExpandedKeys}
      onExpandedChange={handleExpandedChange}
      onSelect={handleSelect}
      renderNodeMeta={handleRenderNodeMeta}
      className={cn(
        "[&_button]:min-h-11 [&_button]:min-w-11 [&_[data-slot=agent-tree-row]>span[aria-hidden=true]]:size-11",
        className,
      )}
    />
  );
}
