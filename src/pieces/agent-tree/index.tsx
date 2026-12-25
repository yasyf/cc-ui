import * as React from "react";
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
  formatRunMetrics,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export type AgentTreeStatus = AgentStatus;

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
  selectRootOnExpand?: boolean;
  reconcileVisibleState?: boolean;
  onReconcileSelect?: (node: AgentTreeNode) => void;
  onSelectionClear?: () => void;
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

export { formatRunMetrics as formatNodeMetrics };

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

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function resolveVisibleId(
  targetId: string | null,
  visibleIds: ReadonlySet<string>,
  parentMap: ReadonlyMap<string, string | null>,
  prevParentMap: ReadonlyMap<string, string | null> | null,
  visibleNodes: readonly VisibleAgentTreeNode[],
): string | null {
  if (!targetId) return null;
  if (visibleIds.has(targetId)) return targetId;

  const visited = new Set<string>([targetId]);
  let cursor = parentMap.get(targetId) ?? null;
  while (cursor && !visited.has(cursor)) {
    if (visibleIds.has(cursor)) return cursor;
    visited.add(cursor);
    cursor = parentMap.get(cursor) ?? null;
  }

  if (!parentMap.has(targetId) && prevParentMap) {
    let prevCursor = prevParentMap.get(targetId) ?? null;
    while (prevCursor && !visited.has(prevCursor)) {
      if (visibleIds.has(prevCursor)) return prevCursor;
      visited.add(prevCursor);
      prevCursor = parentMap.has(prevCursor)
        ? parentMap.get(prevCursor) ?? null
        : prevParentMap.get(prevCursor) ?? null;
    }
  }

  return visibleNodes[0]?.node.id ?? null;
}

function getRootActiveElement(el: Element | null): Element | null {
  if (!el) return null;
  const root = el.getRootNode();
  if (root && "activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return el.ownerDocument?.activeElement ?? null;
}

function getFocusedElementInTree(treeEl: HTMLUListElement | null): HTMLElement | null {
  if (!treeEl || typeof HTMLElement === "undefined") return null;
  const active = getRootActiveElement(treeEl);
  return active instanceof HTMLElement && treeEl.contains(active) ? active : null;
}

function isFocusLostToDocument(treeEl: HTMLUListElement): boolean {
  const root = treeEl.getRootNode();
  const doc = treeEl.ownerDocument;
  if (typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot) {
    if (root.activeElement !== null) return false;
    const docActive = doc.activeElement;
    return (
      !docActive ||
      docActive === doc.body ||
      docActive === doc.documentElement ||
      docActive === root.host
    );
  }
  const docActive = doc.activeElement;
  return !docActive || docActive === doc.body || docActive === doc.documentElement;
}

function findNodeButton(
  treeEl: HTMLUListElement | null,
  nodeRefs: ReadonlyMap<string, HTMLButtonElement>,
  id: string,
): HTMLButtonElement | null {
  const refEl = nodeRefs.get(id);
  if (refEl?.isConnected) return refEl;
  if (!treeEl) return null;
  return (
    Array.from(
      treeEl.querySelectorAll<HTMLButtonElement>("button[data-agent-tree-node]"),
    ).find((btn) => btn.getAttribute("data-agent-tree-node") === id) ?? null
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
  selectedId: rawControlledSelectedId,
  onSelect,
  selectRootOnExpand = false,
  reconcileVisibleState = false,
  onReconcileSelect,
  onSelectionClear,
  renderNodeMeta,
  className,
}: AgentTreeProps) {
  const initialSelectedId =
    reconcileVisibleState && defaultSelectedId === "" ? null : defaultSelectedId;
  const controlledSelectedId =
    reconcileVisibleState && rawControlledSelectedId === ""
      ? null
      : rawControlledSelectedId;
  const [uncontrolledExpanded, setUncontrolledExpanded] = React.useState<string[]>(
    () => (defaultExpandedIds ? [...defaultExpandedIds] : collectBranchIds(nodes)),
  );
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = React.useState<string | null>(
    initialSelectedId,
  );
  const [focusedId, setFocusedId] = React.useState<string | null>(
    () => initialSelectedId ?? nodes[0]?.id ?? null,
  );

  const treeRef = React.useRef<HTMLUListElement | null>(null);
  const nodeRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const prevParentMapRef = React.useRef<Map<string, string | null> | null>(null);
  const prevFocusedElRef = React.useRef<HTMLElement | null>(null);
  const lastReconciledControlledRef = React.useRef<{
    selectedId: string;
    resolvedId: string | null;
  } | null>(null);
  const lastReconciledUncontrolledRef = React.useRef<{
    fromId: string | null;
    toId: string | null;
  } | null>(null);

  const activeExpandedIds = controlledExpandedIds ?? uncontrolledExpanded;
  const expandedSet = React.useMemo(
    () => new Set(activeExpandedIds),
    [activeExpandedIds],
  );

  const visibleNodes = React.useMemo(
    () => flattenVisibleNodes(nodes, expandedSet),
    [nodes, expandedSet],
  );
  const visibleIds = React.useMemo(
    () => new Set(visibleNodes.map((entry) => entry.node.id)),
    [visibleNodes],
  );
  const parentMap = React.useMemo(() => buildParentMap(nodes), [nodes]);
  const prevParentMap = reconcileVisibleState ? prevParentMapRef.current : null;

  const effectiveUncontrolledSelectedId = React.useMemo(
    () =>
      !reconcileVisibleState || uncontrolledSelectedId === null
        ? uncontrolledSelectedId
        : resolveVisibleId(
            uncontrolledSelectedId,
            visibleIds,
            parentMap,
            prevParentMap,
            visibleNodes,
          ),
    [
      reconcileVisibleState,
      uncontrolledSelectedId,
      visibleIds,
      parentMap,
      prevParentMap,
      visibleNodes,
    ],
  );

  const activeSelectedId =
    controlledSelectedId !== undefined
      ? controlledSelectedId
      : effectiveUncontrolledSelectedId;

  const effectiveFocusedId = React.useMemo(
    () =>
      resolveVisibleId(
        focusedId,
        visibleIds,
        parentMap,
        prevParentMap,
        visibleNodes,
      ) ?? visibleNodes[0]?.node.id ?? null,
    [focusedId, visibleIds, parentMap, prevParentMap, visibleNodes],
  );

  if (reconcileVisibleState) {
    const currentFocusedInTree = getFocusedElementInTree(treeRef.current);
    if (currentFocusedInTree) {
      prevFocusedElRef.current = currentFocusedInTree;
    } else if (prevFocusedElRef.current?.isConnected) {
      prevFocusedElRef.current = null;
    }
  }

  useIsomorphicLayoutEffect(() => {
    const prevParents = prevParentMapRef.current;
    prevParentMapRef.current = parentMap;

    if (!reconcileVisibleState) {
      prevFocusedElRef.current = null;
      lastReconciledControlledRef.current = null;
      lastReconciledUncontrolledRef.current = null;
      return;
    }

    const reconcileHandler = onReconcileSelect ?? onSelect;

    const notifyReconciled = (resolvedId: string | null) => {
      if (resolvedId === null) {
        if (prevParents !== null && prevParents.size > 0) {
          onSelectionClear?.();
        }
        return;
      }
      if (!reconcileHandler) return;
      const targetNode = visibleNodes.find(
        (entry) => entry.node.id === resolvedId,
      )?.node;
      if (targetNode) {
        reconcileHandler(targetNode);
      }
    };

    if (controlledSelectedId === undefined) {
      lastReconciledControlledRef.current = null;
      if (uncontrolledSelectedId === effectiveUncontrolledSelectedId) {
        lastReconciledUncontrolledRef.current = null;
      } else {
        setUncontrolledSelectedId(effectiveUncontrolledSelectedId);
        const last = lastReconciledUncontrolledRef.current;
        const alreadyNotified =
          last !== null &&
          last.fromId === uncontrolledSelectedId &&
          last.toId === effectiveUncontrolledSelectedId;
        if (!alreadyNotified) {
          lastReconciledUncontrolledRef.current = {
            fromId: uncontrolledSelectedId,
            toId: effectiveUncontrolledSelectedId,
          };
          notifyReconciled(effectiveUncontrolledSelectedId);
        }
      }
    } else {
      lastReconciledUncontrolledRef.current = null;
      if (controlledSelectedId === null || visibleIds.has(controlledSelectedId)) {
        lastReconciledControlledRef.current = null;
      } else {
        const last = lastReconciledControlledRef.current;
        const keepLast =
          last !== null &&
          last.selectedId === controlledSelectedId &&
          (last.resolvedId === null
            ? visibleNodes.length === 0
            : visibleIds.has(last.resolvedId));
        if (!keepLast) {
          const anchorId =
            last !== null && last.selectedId === controlledSelectedId && last.resolvedId
              ? last.resolvedId
              : controlledSelectedId;
          const resolvedId = resolveVisibleId(
            anchorId,
            visibleIds,
            parentMap,
            prevParents,
            visibleNodes,
          );
          lastReconciledControlledRef.current = {
            selectedId: controlledSelectedId,
            resolvedId,
          };
          notifyReconciled(resolvedId);
        }
      }
    }

    if (focusedId !== effectiveFocusedId) {
      setFocusedId(effectiveFocusedId);
    }

    const prevFocused = prevFocusedElRef.current;
    const treeEl = treeRef.current;
    if (prevFocused && !prevFocused.isConnected) {
      prevFocusedElRef.current = null;
      if (treeEl && effectiveFocusedId && isFocusLostToDocument(treeEl)) {
        findNodeButton(treeEl, nodeRefs.current, effectiveFocusedId)?.focus();
      }
    }
  }, [
    controlledSelectedId,
    effectiveFocusedId,
    effectiveUncontrolledSelectedId,
    focusedId,
    onReconcileSelect,
    onSelect,
    onSelectionClear,
    parentMap,
    reconcileVisibleState,
    uncontrolledSelectedId,
    visibleIds,
    visibleNodes,
  ]);

  const focusNode = React.useCallback(
    (id: string) => {
      setFocusedId(id);
      const target = reconcileVisibleState
        ? findNodeButton(treeRef.current, nodeRefs.current, id)
        : nodeRefs.current.get(id);
      target?.focus();
    },
    [reconcileVisibleState],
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

  const setNodeExpanded = React.useCallback(
    (node: AgentTreeNode, nextOpen: boolean, isRoot: boolean) => {
      const next = new Set(activeExpandedIds);
      if (nextOpen) {
        next.add(node.id);
      } else {
        next.delete(node.id);
      }
      const nextList = Array.from(next);
      if (controlledExpandedIds === undefined) {
        setUncontrolledExpanded(nextList);
      }
      onExpandedChange?.(nextList, node.id, nextOpen);
      if (nextOpen && isRoot && selectRootOnExpand) {
        selectNode(node);
      }
    },
    [
      activeExpandedIds,
      controlledExpandedIds,
      onExpandedChange,
      selectNode,
      selectRootOnExpand,
    ],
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
            setNodeExpanded(node, false, parentId === null);
            focusNode(node.id);
          } else if (parentId) {
            focusNode(parentId);
          }
          break;
        }
        case "ArrowRight": {
          event.preventDefault();
          if (hasChildren && !isExpanded) {
            setNodeExpanded(node, true, parentId === null);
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
    const metrics = formatRunMetrics(node);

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
        className="h-auto! min-h-9 min-w-0 max-w-full flex-1 shrink flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2.5 py-1.5 text-left whitespace-normal! [overflow-wrap:anywhere] cursor-pointer"
      >
        <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
          <span
            data-slot="agent-tree-label"
            className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-foreground"
          >
            {node.label}
          </span>
          {node.role && node.role !== node.label ? (
            <span
              data-slot="agent-tree-role"
              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-normal text-muted-foreground"
            >
              {node.role}
            </span>
          ) : null}
          <AgentStatusBadge
            status={node.status}
            label={node.statusLabel}
            slot="agent-tree-status"
          />
        </span>
        {metrics ? (
          <span
            data-slot="agent-tree-metrics"
            className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-medium tabular-nums text-muted-foreground"
          >
            {metrics}
          </span>
        ) : null}
        {node.summary ? (
          <span
            data-slot="agent-tree-summary"
            className="w-full min-w-0 [overflow-wrap:anywhere] text-xs font-normal text-muted-foreground"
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
          <div data-slot="agent-tree-row" className="flex min-w-0 items-start gap-1">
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
        <Collapsible open={isExpanded} onOpenChange={(next) => setNodeExpanded(node, next, depth === 0)}>
          <div data-slot="agent-tree-row" className="flex min-w-0 items-start gap-1">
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
                <AgentChevron open={isExpanded} direction="right" />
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
    <AgentPieceCard
      piece="agent-tree"
      title={title}
      description={description}
      className={className}
      contentClassName="px-3 sm:px-6"
    >
      <ul
        ref={treeRef}
        role="tree"
        aria-label={ariaLabel ?? title ?? "Agent tree"}
        data-slot="agent-tree-list"
        className="m-0 flex min-w-0 list-none flex-col gap-1 p-0"
      >
        {nodes.map((node) => renderNode(node, 0, null))}
      </ul>
    </AgentPieceCard>
  );
}
