import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import { Input } from "../../shadcn/ui/input.tsx";
import {
  AGENT_STATUS,
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export const DEFAULT_AGENT_INBOX_TITLE = "Background task inbox";
export const DEFAULT_SEARCH_PLACEHOLDER = "Filter tasks by title, ID, or agent";
export const EMPTY_INBOX_TEXT = "No background tasks in this inbox.";
export const EMPTY_FILTER_TEXT = "No tasks match the current filter.";
export const NO_ACTIONS_AVAILABLE_TEXT =
  "No actions available for this task.";

export const AGENT_INBOX_FILTERS = [
  "all",
  "needs-approval",
  "failed",
  "active",
  "done",
] as const;

export type AgentInboxFilter = (typeof AGENT_INBOX_FILTERS)[number];

export const AGENT_INBOX_ACTION_ORDER = [
  "approve",
  "reject",
  "retry",
  "open",
] as const;

export type AgentInboxActionKind = (typeof AGENT_INBOX_ACTION_ORDER)[number];

export interface AgentInboxDetailFact {
  label: string;
  value: string;
}

export interface AgentInboxItem {
  id: string;
  title: string;
  summary: string;
  status: AgentStatus;
  statusLabel?: string;
  taskId?: string;
  actor?: string;
  scope?: string;
  updatedAtSec?: number;
  detail?: string;
  facts?: readonly AgentInboxDetailFact[];
  actions?: readonly AgentInboxActionKind[];
  actionLabels?: Partial<Record<AgentInboxActionKind, string>>;
  decisionNote?: string;
  retryNote?: string;
}

export interface AgentInboxResolvedAction {
  kind: AgentInboxActionKind;
  label: string;
}

export interface AgentInboxResolvedItem {
  id: string;
  title: string;
  summary: string;
  status: AgentStatus;
  statusLabel: string;
  bucket: Exclude<AgentInboxFilter, "all">;
  taskId?: string;
  actor?: string;
  scope?: string;
  updatedAtSec?: number;
  updatedAtText?: string;
  detail?: string;
  facts: readonly AgentInboxDetailFact[];
  applicableActions: readonly AgentInboxActionKind[];
  availableActions: readonly AgentInboxResolvedAction[];
  decisionNote?: string;
  retryNote?: string;
}

export interface AgentInboxFilterCount {
  filter: AgentInboxFilter;
  label: string;
  count: number;
}

export interface AgentInboxModel {
  title: string;
  description?: string;
  snapshotAtSec?: number;
  snapshotAtText?: string;
  items: readonly AgentInboxResolvedItem[];
  visibleItems: readonly AgentInboxResolvedItem[];
  activeFilter: AgentInboxFilter;
  query: string;
  filterCounts: readonly AgentInboxFilterCount[];
  totalCount: number;
  visibleCount: number;
  isEmpty: boolean;
  isFilteredEmpty: boolean;
}

export interface AgentInboxProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  snapshotAtSec?: number;
  items: readonly AgentInboxItem[];
  filter?: AgentInboxFilter;
  defaultFilter?: AgentInboxFilter;
  onFilterChange?: (filter: AgentInboxFilter) => void;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  showSearch?: boolean;
  searchPlaceholder?: string;
  expandedId?: string | null;
  defaultExpandedId?: string | null;
  onExpandedChange?: (id: string | null) => void;
  onApprove?: (item: AgentInboxResolvedItem) => void;
  onReject?: (item: AgentInboxResolvedItem) => void;
  onRetry?: (item: AgentInboxResolvedItem) => void;
  onOpen?: (item: AgentInboxResolvedItem) => void;
  emptyText?: string;
  emptyFilterText?: string;
  className?: string;
}

const VALID_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const VALID_FILTERS = new Set<string>(AGENT_INBOX_FILTERS);
const VALID_ACTIONS = new Set<string>(AGENT_INBOX_ACTION_ORDER);
const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;
const DAY_SEC = 86_400;
const DISPLAY_SNAP_EPS = 1e-9;
const ACTIVE_FORCED_CUE_CLASS =
  "forced-colors:underline forced-colors:decoration-2 forced-colors:underline-offset-4";

const FILTER_LABELS: Record<AgentInboxFilter, string> = {
  all: "All",
  "needs-approval": "Approval",
  failed: "Failed",
  active: "Running",
  done: "Done",
};

const DEFAULT_ACTION_LABELS: Record<AgentInboxActionKind, string> = {
  approve: "Approve",
  reject: "Reject",
  retry: "Retry",
  open: "Open",
};

function validateSafeText(
  value: unknown,
  field: string,
  required: boolean,
): string | undefined {
  if (value === undefined) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(`${field} must not contain control or bidi characters`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  return trimmed;
}

function validateQueryText(value: unknown, field: string): string {
  if (value === undefined) return "";
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(`${field} must not contain control or bidi characters`);
  }
  return value;
}

function validateNonNegativeSec(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${field} must be a non-negative finite number`);
  }
  return value;
}

function validateFilterValue(
  value: unknown,
  field: string,
): AgentInboxFilter | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !VALID_FILTERS.has(value)) {
    throw new TypeError(`${field} must be a valid AgentInboxFilter`);
  }
  return value as AgentInboxFilter;
}

function validateOptionalExpandedId(
  value: unknown,
  field: string,
): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string or null`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(`${field} must not contain control or bidi characters`);
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function classifyInboxStatus(
  status: AgentStatus,
): Exclude<AgentInboxFilter, "all"> {
  if (status === "waiting" || status === "blocked") return "needs-approval";
  if (status === "failed") return "failed";
  if (status === "running" || status === "working" || status === "queued") {
    return "active";
  }
  return "done";
}

export function getDefaultApplicableActions(
  status: AgentStatus,
): readonly AgentInboxActionKind[] {
  if (status === "waiting" || status === "blocked") {
    return ["approve", "reject", "open"];
  }
  if (status === "failed") {
    return ["retry", "open"];
  }
  return ["open"];
}

export function formatInboxClock(sec: number): string {
  validateNonNegativeSec(sec, "AgentInbox clock");
  const snapped =
    Math.abs(sec - Math.round(sec)) < DISPLAY_SNAP_EPS ? Math.round(sec) : sec;
  const day = Math.floor(snapped / DAY_SEC);
  const withinDay = snapped - day * DAY_SEC;
  const hours24 = Math.floor(withinDay / 3600);
  const minutes = Math.floor((withinDay - hours24 * 3600) / 60);
  const seconds = withinDay - hours24 * 3600 - minutes * 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minStr = String(minutes).padStart(2, "0");
  const secStr =
    Math.abs(seconds) < DISPLAY_SNAP_EPS
      ? ""
      : `:${String(Math.floor(seconds)).padStart(2, "0")}`;
  const prefix = day > 0 ? `+${day}d ` : "";
  return `${prefix}${hours12}:${minStr}${secStr} ${period}`;
}

export function formatInboxCount(
  visibleCount: number,
  totalCount: number,
): string {
  if (totalCount === 0) return "No tasks";
  if (visibleCount === totalCount) {
    return totalCount === 1 ? "1 task" : `${totalCount} tasks`;
  }
  return `${visibleCount} of ${totalCount} ${totalCount === 1 ? "task" : "tasks"}`;
}

function resolveAvailableActions(
  applicable: readonly AgentInboxActionKind[],
  labels: Partial<Record<AgentInboxActionKind, string>>,
  callbacks: {
    onApprove?: (item: AgentInboxResolvedItem) => void;
    onReject?: (item: AgentInboxResolvedItem) => void;
    onRetry?: (item: AgentInboxResolvedItem) => void;
    onOpen?: (item: AgentInboxResolvedItem) => void;
  },
): readonly AgentInboxResolvedAction[] {
  const applicableSet = new Set<AgentInboxActionKind>(applicable);
  const resolved: AgentInboxResolvedAction[] = [];
  for (const kind of AGENT_INBOX_ACTION_ORDER) {
    if (!applicableSet.has(kind)) continue;
    const hasCallback =
      (kind === "approve" && typeof callbacks.onApprove === "function") ||
      (kind === "reject" && typeof callbacks.onReject === "function") ||
      (kind === "retry" && typeof callbacks.onRetry === "function") ||
      (kind === "open" && typeof callbacks.onOpen === "function");
    if (!hasCallback) continue;
    resolved.push({
      kind,
      label: labels[kind] ?? DEFAULT_ACTION_LABELS[kind],
    });
  }
  return resolved;
}

function matchesSearchQuery(
  item: AgentInboxResolvedItem,
  normalizedQuery: string,
): boolean {
  if (normalizedQuery.length === 0) return true;
  const haystacks = [
    item.title,
    item.summary,
    item.statusLabel,
    item.taskId,
    item.actor,
    item.scope,
    item.detail,
    item.decisionNote,
  ];
  return haystacks.some(
    (part) => part !== undefined && part.toLowerCase().includes(normalizedQuery),
  );
}

export function buildAgentInboxModel(props: AgentInboxProps): AgentInboxModel {
  if (!props || typeof props !== "object") {
    throw new TypeError("AgentInbox props must be an object");
  }

  const title =
    validateSafeText(props.title, "AgentInbox title", false) ??
    DEFAULT_AGENT_INBOX_TITLE;
  const description = validateSafeText(
    props.description,
    "AgentInbox description",
    false,
  );
  validateSafeText(props.ariaLabel, "AgentInbox ariaLabel", false);
  validateSafeText(
    props.searchPlaceholder,
    "AgentInbox searchPlaceholder",
    false,
  );
  validateSafeText(props.emptyText, "AgentInbox emptyText", false);
  validateSafeText(props.emptyFilterText, "AgentInbox emptyFilterText", false);

  let snapshotAtSec: number | undefined;
  let snapshotAtText: string | undefined;
  if (props.snapshotAtSec !== undefined) {
    snapshotAtSec = validateNonNegativeSec(
      props.snapshotAtSec,
      "AgentInbox snapshotAtSec",
    );
    snapshotAtText = formatInboxClock(snapshotAtSec);
  }

  const activeFilter =
    validateFilterValue(props.filter, "AgentInbox filter") ??
    validateFilterValue(props.defaultFilter, "AgentInbox defaultFilter") ??
    "all";

  const query =
    props.query !== undefined
      ? validateQueryText(props.query, "AgentInbox query")
      : validateQueryText(props.defaultQuery, "AgentInbox defaultQuery");

  validateOptionalExpandedId(props.expandedId, "AgentInbox expandedId");
  validateOptionalExpandedId(
    props.defaultExpandedId,
    "AgentInbox defaultExpandedId",
  );

  if (
    props.showSearch !== undefined &&
    typeof props.showSearch !== "boolean"
  ) {
    throw new TypeError("AgentInbox showSearch must be a boolean");
  }

  if (!Array.isArray(props.items)) {
    throw new TypeError("AgentInbox items must be an array");
  }

  const seenIds = new Set<string>();
  const resolvedItems: AgentInboxResolvedItem[] = [];

  for (let i = 0; i < props.items.length; i++) {
    const raw = props.items[i];
    if (!raw || typeof raw !== "object") {
      throw new TypeError(`AgentInbox item[${i}] must be an object`);
    }
    const id = validateSafeText(raw.id, `AgentInbox item[${i}].id`, true)!;
    if (seenIds.has(id)) {
      throw new TypeError(`AgentInbox item id "${id}" is duplicated`);
    }
    seenIds.add(id);

    const itemTitle = validateSafeText(
      raw.title,
      `AgentInbox item "${id}" title`,
      true,
    )!;
    const summary = validateSafeText(
      raw.summary,
      `AgentInbox item "${id}" summary`,
      true,
    )!;

    if (typeof raw.status !== "string" || !VALID_STATUSES.has(raw.status)) {
      throw new TypeError(
        `AgentInbox item "${id}" status must be a valid AgentStatus`,
      );
    }
    const status = raw.status as AgentStatus;
    const statusLabel =
      validateSafeText(
        raw.statusLabel,
        `AgentInbox item "${id}" statusLabel`,
        false,
      ) ?? AGENT_STATUS[status].label;

    const taskId = validateSafeText(
      raw.taskId,
      `AgentInbox item "${id}" taskId`,
      false,
    );
    const actor = validateSafeText(
      raw.actor,
      `AgentInbox item "${id}" actor`,
      false,
    );
    const scope = validateSafeText(
      raw.scope,
      `AgentInbox item "${id}" scope`,
      false,
    );
    const detail = validateSafeText(
      raw.detail,
      `AgentInbox item "${id}" detail`,
      false,
    );
    const decisionNote = validateSafeText(
      raw.decisionNote,
      `AgentInbox item "${id}" decisionNote`,
      false,
    );
    const retryNote = validateSafeText(
      raw.retryNote,
      `AgentInbox item "${id}" retryNote`,
      false,
    );

    let updatedAtSec: number | undefined;
    let updatedAtText: string | undefined;
    if (raw.updatedAtSec !== undefined) {
      updatedAtSec = validateNonNegativeSec(
        raw.updatedAtSec,
        `AgentInbox item "${id}" updatedAtSec`,
      );
      updatedAtText = formatInboxClock(updatedAtSec);
    }

    const facts: AgentInboxDetailFact[] = [];
    if (raw.facts !== undefined) {
      if (!Array.isArray(raw.facts)) {
        throw new TypeError(`AgentInbox item "${id}" facts must be an array`);
      }
      for (let f = 0; f < raw.facts.length; f++) {
        const fact = raw.facts[f];
        if (!fact || typeof fact !== "object") {
          throw new TypeError(
            `AgentInbox item "${id}" facts[${f}] must be an object`,
          );
        }
        facts.push({
          label: validateSafeText(
            fact.label,
            `AgentInbox item "${id}" facts[${f}].label`,
            true,
          )!,
          value: validateSafeText(
            fact.value,
            `AgentInbox item "${id}" facts[${f}].value`,
            true,
          )!,
        });
      }
    }

    let applicableActions: readonly AgentInboxActionKind[];
    if (raw.actions !== undefined) {
      if (!Array.isArray(raw.actions)) {
        throw new TypeError(`AgentInbox item "${id}" actions must be an array`);
      }
      const seenActions = new Set<string>();
      const canonicalSet = new Set<AgentInboxActionKind>();
      for (let a = 0; a < raw.actions.length; a++) {
        const kind = raw.actions[a];
        if (typeof kind !== "string" || !VALID_ACTIONS.has(kind)) {
          throw new TypeError(
            `AgentInbox item "${id}" actions[${a}] must be a valid action kind`,
          );
        }
        if (seenActions.has(kind)) {
          throw new TypeError(
            `AgentInbox item "${id}" action "${kind}" is duplicated`,
          );
        }
        seenActions.add(kind);
        canonicalSet.add(kind as AgentInboxActionKind);
      }
      applicableActions = AGENT_INBOX_ACTION_ORDER.filter((k) =>
        canonicalSet.has(k),
      );
    } else {
      applicableActions = getDefaultApplicableActions(status);
    }

    const actionLabels: Partial<Record<AgentInboxActionKind, string>> = {};
    if (raw.actionLabels !== undefined) {
      if (
        !raw.actionLabels ||
        typeof raw.actionLabels !== "object" ||
        Array.isArray(raw.actionLabels)
      ) {
        throw new TypeError(
          `AgentInbox item "${id}" actionLabels must be an object`,
        );
      }
      for (const [key, val] of Object.entries(raw.actionLabels)) {
        if (!VALID_ACTIONS.has(key)) {
          throw new TypeError(
            `AgentInbox item "${id}" actionLabels contains unsupported key "${key}"`,
          );
        }
        if (val !== undefined) {
          actionLabels[key as AgentInboxActionKind] = validateSafeText(
            val,
            `AgentInbox item "${id}" actionLabels.${key}`,
            true,
          );
        }
      }
    }

    const availableActions = resolveAvailableActions(
      applicableActions,
      actionLabels,
      {
        onApprove: props.onApprove,
        onReject: props.onReject,
        onRetry: props.onRetry,
        onOpen: props.onOpen,
      },
    );

    resolvedItems.push({
      id,
      title: itemTitle,
      summary,
      status,
      statusLabel,
      bucket: classifyInboxStatus(status),
      taskId,
      actor,
      scope,
      updatedAtSec,
      updatedAtText,
      detail,
      facts,
      applicableActions,
      availableActions,
      decisionNote,
      retryNote,
    });
  }

  const normalizedQuery = query.trim().toLowerCase();
  const queryMatched = resolvedItems.filter((item) =>
    matchesSearchQuery(item, normalizedQuery),
  );

  const countsByBucket: Record<Exclude<AgentInboxFilter, "all">, number> = {
    "needs-approval": 0,
    failed: 0,
    active: 0,
    done: 0,
  };
  for (const item of queryMatched) {
    countsByBucket[item.bucket]++;
  }

  const filterCounts: AgentInboxFilterCount[] = AGENT_INBOX_FILTERS.map(
    (filter) => ({
      filter,
      label: FILTER_LABELS[filter],
      count:
        filter === "all" ? queryMatched.length : countsByBucket[filter],
    }),
  );

  const visibleItems =
    activeFilter === "all"
      ? queryMatched
      : queryMatched.filter((item) => item.bucket === activeFilter);

  return {
    title,
    description,
    snapshotAtSec,
    snapshotAtText,
    items: resolvedItems,
    visibleItems,
    activeFilter,
    query,
    filterCounts,
    totalCount: resolvedItems.length,
    visibleCount: visibleItems.length,
    isEmpty: resolvedItems.length === 0,
    isFilteredEmpty: resolvedItems.length > 0 && visibleItems.length === 0,
  };
}

export function validateAgentInboxProps(props: AgentInboxProps): void {
  buildAgentInboxModel(props);
}

function getActionVariant(
  kind: AgentInboxActionKind,
): "default" | "destructive" | "secondary" | "outline" {
  if (kind === "approve") return "default";
  if (kind === "reject") return "destructive";
  if (kind === "retry") return "secondary";
  return "outline";
}

function getDeepActiveElement(doc: Document): Element | null {
  let active: Element | null = doc.activeElement;
  while (active && "shadowRoot" in active && active.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

function ensureElementInView(el: HTMLElement): void {
  el.scrollIntoView({ block: "nearest", inline: "nearest" });
  const win = el.ownerDocument?.defaultView;
  if (!win) return;
  const rect = el.getBoundingClientRect();
  const margin = 12;
  if (rect.top < margin) {
    win.scrollBy(0, rect.top - margin);
  } else if (rect.bottom > win.innerHeight - margin) {
    win.scrollBy(0, rect.bottom - (win.innerHeight - margin));
  }
}

export function AgentInbox(props: AgentInboxProps) {
  const {
    ariaLabel,
    filter: controlledFilter,
    defaultFilter = "all",
    onFilterChange,
    query: controlledQuery,
    defaultQuery = "",
    onQueryChange,
    showSearch = true,
    searchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER,
    expandedId: controlledExpandedId,
    defaultExpandedId = null,
    onExpandedChange,
    onApprove,
    onReject,
    onRetry,
    onOpen,
    emptyText = EMPTY_INBOX_TEXT,
    emptyFilterText = EMPTY_FILTER_TEXT,
    className,
  } = props;

  const [uncontrolledFilter, setUncontrolledFilter] =
    React.useState<AgentInboxFilter>(defaultFilter);
  const [uncontrolledQuery, setUncontrolledQuery] =
    React.useState<string>(defaultQuery);
  const [uncontrolledExpandedId, setUncontrolledExpandedId] = React.useState<
    string | null
  >(defaultExpandedId);
  const [announcement, setAnnouncement] = React.useState<string>("");

  const activeFilter = controlledFilter ?? uncontrolledFilter;
  const activeQuery = controlledQuery ?? uncontrolledQuery;
  const activeExpandedId =
    controlledExpandedId !== undefined
      ? controlledExpandedId
      : uncontrolledExpandedId;

  const model = buildAgentInboxModel({
    ...props,
    filter: activeFilter,
    query: activeQuery,
    expandedId: activeExpandedId,
  });

  const normalizedExpandedId =
    activeExpandedId &&
    model.visibleItems.some((item) => item.id === activeExpandedId)
      ? activeExpandedId
      : null;

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const triggerRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const rowRefs = React.useRef<Map<string, HTMLLIElement>>(new Map());
  const pendingScrollRowRef = React.useRef<string | null>(null);
  const pendingFocusRestoreRef = React.useRef<string | null>(null);
  const pendingFocusFilterRef = React.useRef<AgentInboxFilter | null>(null);
  const idPrefix = React.useId();

  // Clean up stale refs and recover focus if an acted/filtered item leaves the view
  React.useEffect(() => {
    const visibleIds = new Set(model.visibleItems.map((i) => i.id));
    for (const key of Array.from(triggerRefs.current.keys())) {
      if (!visibleIds.has(key)) triggerRefs.current.delete(key);
    }
    for (const key of Array.from(rowRefs.current.keys())) {
      if (!visibleIds.has(key)) rowRefs.current.delete(key);
    }

    const scrollTargetId = pendingScrollRowRef.current;
    if (scrollTargetId && normalizedExpandedId === scrollTargetId) {
      pendingScrollRowRef.current = null;
      const rowEl = rowRefs.current.get(scrollTargetId);
      if (rowEl) {
        ensureElementInView(rowEl);
      }
    }

    const focusFilter = pendingFocusFilterRef.current;
    if (focusFilter) {
      pendingFocusFilterRef.current = null;
      const root = rootRef.current;
      const filterBtn = root?.querySelector<HTMLButtonElement>(
        `button[data-inbox-filter="${focusFilter}"]`,
      );
      if (filterBtn) {
        filterBtn.focus({ preventScroll: true });
        ensureElementInView(filterBtn);
      }
      return;
    }

    const restoreId = pendingFocusRestoreRef.current;
    if (restoreId) {
      pendingFocusRestoreRef.current = null;
      const root = rootRef.current;
      const doc = root?.ownerDocument;
      if (root && doc) {
        const currentActive = getDeepActiveElement(doc);
        const insideInboxOrBody =
          !currentActive ||
          currentActive === doc.body ||
          currentActive === doc.documentElement ||
          root.contains(currentActive);
        if (insideInboxOrBody) {
          const trigger = triggerRefs.current.get(restoreId);
          if (trigger) {
            trigger.focus({ preventScroll: true });
            ensureElementInView(trigger);
          } else {
            const firstVisible = model.visibleItems[0];
            const fallback =
              (firstVisible && triggerRefs.current.get(firstVisible.id)) ??
              root.querySelector<HTMLButtonElement>(
                `button[data-inbox-filter="${model.activeFilter}"]`,
              );
            if (fallback) {
              fallback.focus({ preventScroll: true });
              ensureElementInView(fallback);
            }
          }
        }
      }
    }
  }, [model.visibleItems, model.activeFilter, normalizedExpandedId]);

  const setFilter = React.useCallback(
    (nextFilter: AgentInboxFilter) => {
      if (controlledFilter === undefined) {
        setUncontrolledFilter(nextFilter);
      }
      if (nextFilter !== activeFilter) {
        onFilterChange?.(nextFilter);
      }
      const nextCount =
        model.filterCounts.find((fc) => fc.filter === nextFilter)?.count ?? 0;
      const label = FILTER_LABELS[nextFilter];
      setAnnouncement(
        `Showing ${nextCount} ${nextCount === 1 ? "task" : "tasks"} in ${label}.`,
      );
    },
    [controlledFilter, activeFilter, onFilterChange, model.filterCounts],
  );

  const setQuery = React.useCallback(
    (nextQuery: string) => {
      if (controlledQuery === undefined) {
        setUncontrolledQuery(nextQuery);
      }
      if (nextQuery !== activeQuery) {
        onQueryChange?.(nextQuery);
      }
    },
    [controlledQuery, activeQuery, onQueryChange],
  );

  const setExpanded = React.useCallback(
    (nextId: string | null, itemTitle?: string) => {
      if (controlledExpandedId === undefined) {
        setUncontrolledExpandedId(nextId);
      }
      if (nextId !== activeExpandedId) {
        onExpandedChange?.(nextId);
      }
      if (nextId) {
        pendingScrollRowRef.current = nextId;
        if (itemTitle) {
          setAnnouncement(`Expanded ${itemTitle}.`);
        }
      } else if (itemTitle) {
        setAnnouncement(`Collapsed ${itemTitle}.`);
      }
    },
    [controlledExpandedId, activeExpandedId, onExpandedChange],
  );

  const handleRowOpenChange = React.useCallback(
    (item: AgentInboxResolvedItem, nextOpen: boolean) => {
      if (nextOpen) {
        setExpanded(item.id, item.title);
      } else if (normalizedExpandedId === item.id) {
        setExpanded(null, item.title);
      }
    },
    [normalizedExpandedId, setExpanded],
  );

  const handleActionClick = React.useCallback(
    (item: AgentInboxResolvedItem, action: AgentInboxResolvedAction) => {
      if (action.kind === "approve") {
        pendingFocusRestoreRef.current = item.id;
        setAnnouncement(`Requested ${action.label} for ${item.title}.`);
        onApprove?.(item);
      } else if (action.kind === "reject") {
        pendingFocusRestoreRef.current = item.id;
        setAnnouncement(`Requested ${action.label} for ${item.title}.`);
        onReject?.(item);
      } else if (action.kind === "retry") {
        pendingFocusRestoreRef.current = item.id;
        setAnnouncement(`Requested ${action.label} for ${item.title}.`);
        onRetry?.(item);
      } else if (action.kind === "open") {
        setAnnouncement(`Opened ${item.title}.`);
        onOpen?.(item);
      }
    },
    [onApprove, onReject, onRetry, onOpen],
  );

  const handleResetFilters = React.useCallback(() => {
    pendingFocusFilterRef.current = "all";
    if (controlledFilter === undefined) {
      setUncontrolledFilter("all");
    }
    if (activeFilter !== "all") {
      onFilterChange?.("all");
    }
    if (controlledQuery === undefined) {
      setUncontrolledQuery("");
    }
    if (activeQuery !== "") {
      onQueryChange?.("");
    }
    setAnnouncement(
      `Filters cleared. Showing all ${model.totalCount} ${model.totalCount === 1 ? "task" : "tasks"}.`,
    );
  }, [
    controlledFilter,
    activeFilter,
    onFilterChange,
    controlledQuery,
    activeQuery,
    onQueryChange,
    model.totalCount,
  ]);

  const handleRootKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (
        event.repeat &&
        (event.key === "Enter" || event.key === " " || event.key === "Escape")
      ) {
        const target = event.target as HTMLElement | null;
        if (!target || target.tagName !== "INPUT") {
          event.preventDefault();
          return;
        }
      }

      if (event.key === "Escape" && normalizedExpandedId) {
        const expandedItem = model.visibleItems.find(
          (i) => i.id === normalizedExpandedId,
        );
        if (!expandedItem) return;
        const rowEl = rowRefs.current.get(normalizedExpandedId);
        const target = event.target as Node | null;
        if (rowEl && target && rowEl.contains(target)) {
          event.preventDefault();
          event.stopPropagation();
          pendingFocusRestoreRef.current = normalizedExpandedId;
          setExpanded(null, expandedItem.title);
        }
      }
    },
    [normalizedExpandedId, model.visibleItems, setExpanded],
  );

  return (
    <div
      ref={rootRef}
      onKeyDown={handleRootKeyDown}
      className="min-w-0"
    >
      <AgentPieceCard
        piece="agent-inbox"
        title={model.title}
        description={model.description}
        ariaLabel={ariaLabel ?? model.title}
        className={className}
        contentClassName="flex flex-col gap-3 px-4 sm:px-6"
      >
        <div
          data-slot="inbox-summary-bar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
        >
          <span
            data-slot="inbox-count"
            className="font-medium text-foreground [overflow-wrap:anywhere]"
          >
            {formatInboxCount(model.visibleCount, model.totalCount)}
          </span>
          {model.snapshotAtText ? (
            <span
              data-slot="inbox-snapshot"
              className="[overflow-wrap:anywhere]"
            >
              {`Snapshot ${model.snapshotAtText}`}
            </span>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Filter tasks by status"
          data-slot="inbox-filter-bar"
          className="flex min-w-0 flex-wrap items-center gap-2"
        >
          {model.filterCounts.map((fc) => {
            const active = fc.filter === model.activeFilter;
            return (
              <Button
                key={fc.filter}
                type="button"
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                data-inbox-filter={fc.filter}
                onClick={() => setFilter(fc.filter)}
                className={cn(
                  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]",
                  active && ACTIVE_FORCED_CUE_CLASS,
                )}
              >
                <span
                  data-inbox-filter-label={fc.filter}
                  className={cn(active && ACTIVE_FORCED_CUE_CLASS)}
                >
                  {fc.label}
                </span>
                <span
                  data-inbox-filter-count={fc.filter}
                  className={cn(
                    "rounded-sm px-1.5 py-0.5 text-[11px] font-semibold tabular-nums",
                    active
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {fc.count}
                </span>
              </Button>
            );
          })}
        </div>

        {showSearch ? (
          <div
            data-slot="inbox-search-row"
            className="flex min-w-0 flex-wrap items-center gap-2"
          >
            <Input
              ref={searchInputRef}
              type="search"
              value={model.query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              aria-label="Filter background tasks"
              data-inbox-search=""
              className="h-auto min-h-11 min-w-0 flex-1 py-2 text-sm"
            />
            {model.query.trim().length > 0 ? (
              <Button
                type="button"
                variant="outline"
                data-inbox-clear-search=""
                onClick={() => {
                  setQuery("");
                  setAnnouncement("Cleared task search filter.");
                  searchInputRef.current?.focus({ preventScroll: true });
                }}
                className="h-auto! min-h-11 min-w-11 shrink! cursor-pointer px-3! py-2! text-xs whitespace-normal!"
              >
                Clear
              </Button>
            ) : null}
          </div>
        ) : null}

        {model.isEmpty ? (
          <div
            data-slot="inbox-empty-state"
            className="rounded-lg border border-dashed bg-muted/30 px-4 py-5 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {emptyText}
          </div>
        ) : model.isFilteredEmpty ? (
          <div
            data-slot="inbox-empty-filter"
            className="flex min-w-0 flex-col items-start gap-3 rounded-lg border border-dashed bg-muted/30 px-4 py-4"
          >
            <p className="m-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {emptyFilterText}
            </p>
            <Button
              type="button"
              variant="outline"
              data-inbox-reset-filters=""
              onClick={handleResetFilters}
              className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
            >
              Show all tasks
            </Button>
          </div>
        ) : (
          <ul
            data-slot="inbox-list"
            className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
          >
            {model.visibleItems.map((item) => {
              const isExpanded = normalizedExpandedId === item.id;
              const triggerId = `${idPrefix}-trigger-${item.id}`;
              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    if (el) rowRefs.current.set(item.id, el);
                    else rowRefs.current.delete(item.id);
                  }}
                  data-slot="inbox-row"
                  data-inbox-item={item.id}
                  data-inbox-bucket={item.bucket}
                  data-expanded={isExpanded ? "true" : "false"}
                  className={cn(
                    "min-w-0 rounded-lg border bg-background transition-colors",
                    isExpanded ? "border-foreground/30 shadow-xs" : "border-border",
                  )}
                >
                  <Collapsible
                    open={isExpanded}
                    onOpenChange={(nextOpen) =>
                      handleRowOpenChange(item, nextOpen)
                    }
                  >
                    <CollapsibleTrigger asChild>
                      <Button
                        ref={(el) => {
                          if (el) triggerRefs.current.set(item.id, el);
                          else triggerRefs.current.delete(item.id);
                        }}
                        id={triggerId}
                        type="button"
                        variant="ghost"
                        data-inbox-row-trigger={item.id}
                        className="h-auto! min-h-11 w-full min-w-0 shrink! scroll-my-3 cursor-pointer flex-col items-stretch justify-start gap-1.5 rounded-lg px-3! py-3! text-left font-normal whitespace-normal! [overflow-wrap:anywhere] hover:bg-muted/40"
                      >
                        <span className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                          <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                            <AgentStatusBadge
                              status={item.status}
                              label={item.statusLabel}
                              slot="inbox-row-status"
                            />
                            {item.taskId ? (
                              <Badge
                                variant="outline"
                                size="compact"
                                data-slot="inbox-row-task-id"
                              >
                                {item.taskId}
                              </Badge>
                            ) : null}
                            {item.actor ? (
                              <span className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
                                {item.actor}
                              </span>
                            ) : null}
                            {item.scope ? (
                              <span className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
                                {`· ${item.scope}`}
                              </span>
                            ) : null}
                          </span>
                          <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                            {item.updatedAtText ? (
                              <span data-slot="inbox-row-time">
                                {item.updatedAtText}
                              </span>
                            ) : null}
                            <AgentChevron open={isExpanded} />
                          </span>
                        </span>

                        <span
                          data-slot="inbox-row-title"
                          className="min-w-0 text-sm font-medium leading-snug text-foreground [overflow-wrap:anywhere]"
                        >
                          {item.title}
                        </span>

                        <span
                          data-slot="inbox-row-summary"
                          className="min-w-0 text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]"
                        >
                          {item.summary}
                        </span>
                      </Button>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <div
                        role="region"
                        aria-labelledby={triggerId}
                        data-slot="inbox-row-panel"
                        data-inbox-panel-for={item.id}
                        className="flex min-w-0 flex-col gap-3 border-t border-border/80 bg-muted/20 px-3 py-3"
                      >
                        {item.detail ? (
                          <p
                            data-slot="inbox-row-detail"
                            className="m-0 min-w-0 text-xs leading-relaxed text-foreground [overflow-wrap:anywhere]"
                          >
                            {item.detail}
                          </p>
                        ) : null}

                        {item.facts.length > 0 ? (
                          <dl
                            data-slot="inbox-row-facts"
                            className="m-0 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3"
                          >
                            {item.facts.map((fact) => (
                              <div
                                key={`${fact.label}:${fact.value}`}
                                className="min-w-0 rounded-md border border-border/70 bg-background px-2.5 py-2"
                              >
                                <dt className="text-[11px] font-medium text-muted-foreground [overflow-wrap:anywhere]">
                                  {fact.label}
                                </dt>
                                <dd className="m-0 mt-0.5 text-xs font-medium text-foreground [overflow-wrap:anywhere]">
                                  {fact.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        ) : null}

                        {item.decisionNote ? (
                          <p
                            data-slot="inbox-row-decision-note"
                            className="m-0 min-w-0 rounded-md border border-border bg-secondary/50 px-2.5 py-2 text-xs font-medium text-secondary-foreground [overflow-wrap:anywhere]"
                          >
                            {item.decisionNote}
                          </p>
                        ) : null}

                        {item.retryNote ? (
                          <p
                            data-slot="inbox-row-retry-note"
                            className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                          >
                            {item.retryNote}
                          </p>
                        ) : null}

                        {item.availableActions.length > 0 ? (
                          <div
                            data-slot="inbox-action-bar"
                            className="flex min-w-0 flex-wrap items-center gap-2 pt-0.5"
                          >
                            {item.availableActions.map((action) => (
                              <Button
                                key={action.kind}
                                type="button"
                                variant={getActionVariant(action.kind)}
                                data-inbox-action={action.kind}
                                data-inbox-action-item={item.id}
                                onClick={() => handleActionClick(item, action)}
                                className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
                              >
                                {action.label}
                              </Button>
                            ))}
                          </div>
                        ) : (
                          <p
                            data-slot="inbox-no-actions"
                            className="m-0 text-xs text-muted-foreground"
                          >
                            {NO_ACTIONS_AVAILABLE_TEXT}
                          </p>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </li>
              );
            })}
          </ul>
        )}

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="inbox-live-status"
          className="sr-only"
        >
          {announcement}
        </div>
      </AgentPieceCard>
    </div>
  );
}
