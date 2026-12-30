import * as React from "react";
import { cn } from "cn";
import {
  AgentChevron,
  AgentPieceCard,
  Badge,
  type BadgeVariant,
} from "../agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card, CardContent } from "../../shadcn/ui/card.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";

export const DEFAULT_TITLE_TEXT = "Detected issues";
export const EMPTY_ISSUES_TEXT = "No detected issues in this check snapshot.";
export const ALL_REVIEWED_HEADING_TEXT = "All detected issues reviewed";
export const ALL_REVIEWED_BODY_TEXT =
  "Restore the stack to inspect any failing check again.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const SWIPE_HINT_TEXT =
  "Swipe card left or right, use Previous / Next, or press ← / → to review issues.";
export const MAX_ISSUES = 50;
export const SWIPE_COMMIT_THRESHOLD_PX = 56;
export const SWIPE_AXIS_LOCK_PX = 10;

export type AgentIssueSeverity = "critical" | "error" | "warning" | "info";

export const AGENT_ISSUE_SEVERITY_ORDER: readonly AgentIssueSeverity[] = [
  "critical",
  "error",
  "warning",
  "info",
];

export const AGENT_ISSUE_SEVERITY_LABELS: Record<AgentIssueSeverity, string> = {
  critical: "Critical",
  error: "Error",
  warning: "Warning",
  info: "Info",
};

const VALID_SEVERITIES = new Set<string>(AGENT_ISSUE_SEVERITY_ORDER);

const SEVERITY_BADGE_VARIANT: Record<AgentIssueSeverity, BadgeVariant> = {
  critical: "destructive",
  error: "destructive",
  warning: "secondary",
  info: "muted",
};

const SEVERITY_ACCENT_CLASS: Record<AgentIssueSeverity, string> = {
  critical: "border-l-4 border-l-destructive",
  error: "border-l-4 border-l-destructive/70",
  warning: "border-l-4 border-l-foreground/45",
  info: "border-l-4 border-l-muted-foreground/40",
};

const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;

const MAX_VISUAL_DRAG_PX = 96;

export interface AgentIssueDetailFact {
  label: string;
  value: string;
}

export interface AgentIssueItem {
  id: string;
  title: string;
  severity: AgentIssueSeverity;
  checkName: string;
  summary: string;
  agentLabel?: string | null;
  location?: string | null;
  detectedAt?: string | null;
  exitCode?: string | null;
  remediationHint?: string | null;
  details?: readonly AgentIssueDetailFact[] | null;
}

export interface AgentIssueResolvedItem {
  id: string;
  title: string;
  severity: AgentIssueSeverity;
  severityLabel: string;
  checkName: string;
  summary: string;
  agentLabel?: string;
  location?: string;
  detectedAt?: string;
  exitCode?: string;
  remediationHint?: string;
  details: readonly AgentIssueDetailFact[];
}

export interface AgentIssueStackSummary {
  totalCount: number;
  countsBySeverity: Record<AgentIssueSeverity, number>;
}

export interface AgentIssueStackModel {
  title: string;
  scopeLabel?: string;
  timeBasis?: string;
  description?: string;
  issues: readonly AgentIssueResolvedItem[];
  defaultActiveIssueId: string | null;
  defaultReviewedIds: readonly string[];
  summary: AgentIssueStackSummary;
}

export type AgentIssueNavigationSource =
  | "swipe-left"
  | "swipe-right"
  | "button-next"
  | "button-prev"
  | "keyboard"
  | "picker"
  | "review"
  | "undo"
  | "restore";

export interface AgentIssueNavigationEvent {
  issue: AgentIssueResolvedItem | null;
  index: number;
  remainingCount: number;
  totalCount: number;
  source: AgentIssueNavigationSource;
}

export interface AgentIssueReviewEvent {
  issue: AgentIssueResolvedItem;
  reviewed: boolean;
  remainingCount: number;
  reviewedCount: number;
  totalCount: number;
}

export interface AgentIssueStackProps {
  title?: string;
  scopeLabel?: string;
  timeBasis?: string;
  description?: string;
  ariaLabel?: string;
  issues: readonly AgentIssueItem[];
  defaultActiveIssueId?: string | null;
  defaultReviewedIds?: readonly string[];
  onActiveIssueChange?: (event: AgentIssueNavigationEvent) => void;
  onIssueReviewChange?: (event: AgentIssueReviewEvent) => void;
  className?: string;
}

export type SwipeGestureOutcome = "next" | "prev" | "vertical" | "none";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateRequiredText(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(
      `${field} must not contain control, newline, or bidi characters`,
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  return trimmed;
}

function validateOptionalText(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  return validateRequiredText(value, field);
}

function validateDetails(
  value: unknown,
  field: string,
): readonly AgentIssueDetailFact[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array`);
  }
  return value.map((entry, idx) => {
    if (!isPlainObject(entry)) {
      throw new TypeError(`${field}[${idx}] must be an object`);
    }
    return {
      label: validateRequiredText(entry.label, `${field}[${idx}].label`),
      value: validateRequiredText(entry.value, `${field}[${idx}].value`),
    };
  });
}

export function resolveNextStackIndex(
  currentIndex: number,
  count: number,
  delta: number,
): number {
  if (count <= 0) return -1;
  return (((currentIndex + delta) % count) + count) % count;
}

export function evaluateSwipeGesture(
  dx: number,
  dy: number,
  thresholdPx: number = SWIPE_COMMIT_THRESHOLD_PX,
): SwipeGestureOutcome {
  if (
    Math.abs(dy) >= SWIPE_AXIS_LOCK_PX &&
    Math.abs(dy) > Math.abs(dx)
  ) {
    return "vertical";
  }
  if (dx <= -thresholdPx) return "next";
  if (dx >= thresholdPx) return "prev";
  return "none";
}

export function formatStackPosition(
  index: number,
  remainingCount: number,
  totalCount: number,
): string {
  if (totalCount <= 0) return "0 issues";
  if (remainingCount <= 0) return `0 remaining (${totalCount} total)`;
  const clamped = Math.min(Math.max(index, 0), remainingCount - 1) + 1;
  if (remainingCount === totalCount) {
    return `Issue ${clamped} of ${totalCount}`;
  }
  return `Issue ${clamped} of ${remainingCount} remaining (${totalCount} total)`;
}

export function formatSeveritySummary(
  severity: AgentIssueSeverity,
  remaining: number,
  total: number,
): string {
  const label = AGENT_ISSUE_SEVERITY_LABELS[severity];
  return remaining === total
    ? `${label}: ${total}`
    : `${label}: ${remaining}/${total}`;
}

export function validateAgentIssueStackProps(
  props: AgentIssueStackProps,
): AgentIssueStackModel {
  if (!isPlainObject(props)) {
    throw new TypeError("AgentIssueStack props must be an object");
  }

  const title =
    validateOptionalText(props.title, "title") ?? DEFAULT_TITLE_TEXT;
  const scopeLabel = validateOptionalText(props.scopeLabel, "scopeLabel");
  const timeBasis = validateOptionalText(props.timeBasis, "timeBasis");
  const description = validateOptionalText(props.description, "description");
  validateOptionalText(props.ariaLabel, "ariaLabel");

  if (
    props.onActiveIssueChange !== undefined &&
    typeof props.onActiveIssueChange !== "function"
  ) {
    throw new TypeError("onActiveIssueChange must be a function");
  }
  if (
    props.onIssueReviewChange !== undefined &&
    typeof props.onIssueReviewChange !== "function"
  ) {
    throw new TypeError("onIssueReviewChange must be a function");
  }

  if (!Array.isArray(props.issues)) {
    throw new TypeError("issues must be an array");
  }
  if (props.issues.length > MAX_ISSUES) {
    throw new TypeError(`issues must contain at most ${MAX_ISSUES} items`);
  }

  const seenIds = new Set<string>();
  const countsBySeverity: Record<AgentIssueSeverity, number> = {
    critical: 0,
    error: 0,
    warning: 0,
    info: 0,
  };

  const resolvedIssues: AgentIssueResolvedItem[] = props.issues.map(
    (item, idx) => {
      if (!isPlainObject(item)) {
        throw new TypeError(`issues[${idx}] must be an object`);
      }
      const id = validateRequiredText(item.id, `issues[${idx}].id`);
      if (seenIds.has(id)) {
        throw new TypeError(`Duplicate issue id "${id}"`);
      }
      seenIds.add(id);

      if (
        typeof item.severity !== "string" ||
        !VALID_SEVERITIES.has(item.severity)
      ) {
        throw new TypeError(
          `issues[${idx}].severity must be one of ${AGENT_ISSUE_SEVERITY_ORDER.join(", ")}`,
        );
      }
      const severity = item.severity as AgentIssueSeverity;
      countsBySeverity[severity] += 1;

      return {
        id,
        title: validateRequiredText(item.title, `issues[${idx}].title`),
        severity,
        severityLabel: AGENT_ISSUE_SEVERITY_LABELS[severity],
        checkName: validateRequiredText(
          item.checkName,
          `issues[${idx}].checkName`,
        ),
        summary: validateRequiredText(item.summary, `issues[${idx}].summary`),
        agentLabel: validateOptionalText(
          item.agentLabel,
          `issues[${idx}].agentLabel`,
        ),
        location: validateOptionalText(
          item.location,
          `issues[${idx}].location`,
        ),
        detectedAt: validateOptionalText(
          item.detectedAt,
          `issues[${idx}].detectedAt`,
        ),
        exitCode: validateOptionalText(
          item.exitCode,
          `issues[${idx}].exitCode`,
        ),
        remediationHint: validateOptionalText(
          item.remediationHint,
          `issues[${idx}].remediationHint`,
        ),
        details: validateDetails(item.details, `issues[${idx}].details`),
      };
    },
  );

  let defaultReviewedIds: string[] = [];
  if (props.defaultReviewedIds !== undefined) {
    if (!Array.isArray(props.defaultReviewedIds)) {
      throw new TypeError("defaultReviewedIds must be an array");
    }
    const seenReviewed = new Set<string>();
    defaultReviewedIds = props.defaultReviewedIds.map((rawId, idx) => {
      const id = validateRequiredText(rawId, `defaultReviewedIds[${idx}]`);
      if (!seenIds.has(id)) {
        throw new TypeError(
          `defaultReviewedIds[${idx}] references unknown issue "${id}"`,
        );
      }
      if (seenReviewed.has(id)) {
        throw new TypeError(`Duplicate defaultReviewedIds entry "${id}"`);
      }
      seenReviewed.add(id);
      return id;
    });
  }

  let defaultActiveIssueId: string | null = null;
  if (
    props.defaultActiveIssueId !== undefined &&
    props.defaultActiveIssueId !== null
  ) {
    const requestedId = validateRequiredText(
      props.defaultActiveIssueId,
      "defaultActiveIssueId",
    );
    if (!seenIds.has(requestedId)) {
      throw new TypeError(
        `defaultActiveIssueId references unknown issue "${requestedId}"`,
      );
    }
    defaultActiveIssueId = requestedId;
  } else if (resolvedIssues.length > 0) {
    const reviewedSet = new Set(defaultReviewedIds);
    const firstRemaining = resolvedIssues.find((i) => !reviewedSet.has(i.id));
    defaultActiveIssueId = firstRemaining ? firstRemaining.id : null;
  }

  return {
    title,
    scopeLabel,
    timeBasis,
    description,
    issues: resolvedIssues,
    defaultActiveIssueId,
    defaultReviewedIds,
    summary: {
      totalCount: resolvedIssues.length,
      countsBySeverity,
    },
  };
}

export function buildAgentIssueStackModel(
  props: AgentIssueStackProps,
): AgentIssueStackModel {
  return validateAgentIssueStackProps(props);
}

function getActiveElementInRoot(node: Node | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if (root instanceof ShadowRoot || root instanceof Document) {
    return root.activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "button, a, input, textarea, select, [role='button'], [data-no-swipe]",
    ),
  );
}

interface SwipePointerState {
  pointerId: number;
  startX: number;
  startY: number;
  axis: "undecided" | "horizontal" | "vertical";
  dx: number;
  dy: number;
}

export function AgentIssueStack(props: AgentIssueStackProps) {
  const model = buildAgentIssueStackModel(props);
  const { onActiveIssueChange, onIssueReviewChange, ariaLabel, className } =
    props;

  const [reviewedIds, setReviewedIds] = React.useState<string[]>(() => [
    ...model.defaultReviewedIds,
  ]);

  const reviewedSet = React.useMemo(() => new Set(reviewedIds), [reviewedIds]);

  const remainingIssues = React.useMemo(
    () => model.issues.filter((item) => !reviewedSet.has(item.id)),
    [model.issues, reviewedSet],
  );

  const [activeIssueId, setActiveIssueId] = React.useState<string | null>(
    () => model.defaultActiveIssueId,
  );

  const activeIndex = React.useMemo(() => {
    if (remainingIssues.length === 0) return -1;
    if (activeIssueId) {
      const idx = remainingIssues.findIndex((i) => i.id === activeIssueId);
      if (idx !== -1) return idx;
    }
    return 0;
  }, [remainingIssues, activeIssueId]);

  const activeIssue =
    activeIndex >= 0 ? (remainingIssues[activeIndex] ?? null) : null;

  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [liveMessage, setLiveMessage] = React.useState("");
  const [dragOffsetPx, setDragOffsetPx] = React.useState(0);
  const [swipeDirection, setSwipeDirection] = React.useState<
    "idle" | "left" | "right"
  >("idle");

  const swipeRef = React.useRef<SwipePointerState | null>(null);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const detailsTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const restoreAllRef = React.useRef<HTMLButtonElement | null>(null);
  const reviewButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = React.useRef<
    "restore-all" | "review-btn" | "stage" | null
  >(null);

  React.useEffect(() => {
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;
    if (target === "restore-all") {
      restoreAllRef.current?.focus();
    } else if (target === "review-btn") {
      reviewButtonRef.current?.focus();
    } else if (target === "stage") {
      stageRef.current?.focus();
    }
  }, [remainingIssues.length, activeIssue?.id]);

  const remainingBySeverity = React.useMemo(() => {
    const counts: Record<AgentIssueSeverity, number> = {
      critical: 0,
      error: 0,
      warning: 0,
      info: 0,
    };
    for (const issue of remainingIssues) {
      counts[issue.severity] += 1;
    }
    return counts;
  }, [remainingIssues]);

  const selectIssueAtIndex = React.useCallback(
    (nextIndex: number, source: AgentIssueNavigationSource) => {
      if (remainingIssues.length === 0) return;
      const normalized = resolveNextStackIndex(
        nextIndex,
        remainingIssues.length,
        0,
      );
      const nextIssue = remainingIssues[normalized] ?? null;
      if (!nextIssue) return;
      setActiveIssueId(nextIssue.id);
      setDetailsOpen(false);
      setLiveMessage(
        `${formatStackPosition(normalized, remainingIssues.length, model.summary.totalCount)}: ${nextIssue.title} (${nextIssue.severityLabel})`,
      );
      onActiveIssueChange?.({
        issue: nextIssue,
        index: normalized,
        remainingCount: remainingIssues.length,
        totalCount: model.summary.totalCount,
        source,
      });
    },
    [remainingIssues, model.summary.totalCount, onActiveIssueChange],
  );

  const stepStack = React.useCallback(
    (delta: number, source: AgentIssueNavigationSource) => {
      if (remainingIssues.length <= 1) return;
      const nextIdx = resolveNextStackIndex(
        activeIndex,
        remainingIssues.length,
        delta,
      );
      selectIssueAtIndex(nextIdx, source);
    },
    [activeIndex, remainingIssues.length, selectIssueAtIndex],
  );

  const handleMarkReviewed = React.useCallback(() => {
    if (!activeIssue) return;
    const nextReviewed = [...reviewedIds, activeIssue.id];
    const nextRemaining = remainingIssues.filter(
      (i) => i.id !== activeIssue.id,
    );
    const nextIndex =
      nextRemaining.length === 0
        ? -1
        : Math.min(activeIndex, nextRemaining.length - 1);
    const nextIssue = nextIndex >= 0 ? (nextRemaining[nextIndex] ?? null) : null;

    setReviewedIds(nextReviewed);
    setActiveIssueId(nextIssue ? nextIssue.id : null);
    setDetailsOpen(false);
    pendingFocusRef.current =
      nextRemaining.length === 0 ? "restore-all" : "review-btn";

    setLiveMessage(
      nextIssue
        ? `Marked reviewed: ${activeIssue.title}. Showing ${formatStackPosition(nextIndex, nextRemaining.length, model.summary.totalCount)}: ${nextIssue.title}.`
        : `Marked reviewed: ${activeIssue.title}. ${ALL_REVIEWED_HEADING_TEXT}.`,
    );

    onIssueReviewChange?.({
      issue: activeIssue,
      reviewed: true,
      remainingCount: nextRemaining.length,
      reviewedCount: nextReviewed.length,
      totalCount: model.summary.totalCount,
    });
    onActiveIssueChange?.({
      issue: nextIssue,
      index: nextIndex,
      remainingCount: nextRemaining.length,
      totalCount: model.summary.totalCount,
      source: "review",
    });
  }, [
    activeIssue,
    activeIndex,
    reviewedIds,
    remainingIssues,
    model.summary.totalCount,
    onIssueReviewChange,
    onActiveIssueChange,
  ]);

  const handleUndoReview = React.useCallback(() => {
    if (reviewedIds.length === 0) return;
    const restoredId = reviewedIds[reviewedIds.length - 1]!;
    const restoredIssue = model.issues.find((i) => i.id === restoredId);
    if (!restoredIssue) return;

    const nextReviewed = reviewedIds.slice(0, -1);
    const nextReviewedSet = new Set(nextReviewed);
    const nextRemaining = model.issues.filter(
      (i) => !nextReviewedSet.has(i.id),
    );
    const nextIndex = nextRemaining.findIndex((i) => i.id === restoredId);

    setReviewedIds(nextReviewed);
    setActiveIssueId(restoredId);
    setDetailsOpen(false);
    pendingFocusRef.current = "review-btn";

    setLiveMessage(
      `Restored ${restoredIssue.title}. ${formatStackPosition(nextIndex, nextRemaining.length, model.summary.totalCount)}.`,
    );

    onIssueReviewChange?.({
      issue: restoredIssue,
      reviewed: false,
      remainingCount: nextRemaining.length,
      reviewedCount: nextReviewed.length,
      totalCount: model.summary.totalCount,
    });
    onActiveIssueChange?.({
      issue: restoredIssue,
      index: nextIndex,
      remainingCount: nextRemaining.length,
      totalCount: model.summary.totalCount,
      source: "undo",
    });
  }, [
    reviewedIds,
    model.issues,
    model.summary.totalCount,
    onIssueReviewChange,
    onActiveIssueChange,
  ]);

  const handleRestoreAll = React.useCallback(() => {
    if (reviewedIds.length === 0) return;
    const firstIssue = model.issues[0] ?? null;
    setReviewedIds([]);
    setActiveIssueId(firstIssue ? firstIssue.id : null);
    setDetailsOpen(false);
    pendingFocusRef.current = "stage";

    setLiveMessage(
      firstIssue
        ? `Restored all ${model.summary.totalCount} issues. ${formatStackPosition(0, model.summary.totalCount, model.summary.totalCount)}: ${firstIssue.title}.`
        : EMPTY_ISSUES_TEXT,
    );

    onActiveIssueChange?.({
      issue: firstIssue,
      index: firstIssue ? 0 : -1,
      remainingCount: model.summary.totalCount,
      totalCount: model.summary.totalCount,
      source: "restore",
    });
  }, [
    reviewedIds.length,
    model.issues,
    model.summary.totalCount,
    onActiveIssueChange,
  ]);

  const clearSwipeGesture = React.useCallback(() => {
    swipeRef.current = null;
    setDragOffsetPx(0);
    setSwipeDirection("idle");
  }, []);

  const handleCardPointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (remainingIssues.length <= 1) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (isInteractiveTarget(event.target)) return;
      swipeRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        axis: "undecided",
        dx: 0,
        dy: 0,
      };
    },
    [remainingIssues.length],
  );

  const handleCardPointerMove = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const state = swipeRef.current;
      if (!state || state.pointerId !== event.pointerId) return;
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      state.dx = dx;
      state.dy = dy;

      if (state.axis === "undecided") {
        if (
          Math.abs(dy) >= SWIPE_AXIS_LOCK_PX &&
          Math.abs(dy) > Math.abs(dx)
        ) {
          state.axis = "vertical";
          setDragOffsetPx(0);
          setSwipeDirection("idle");
          return;
        }
        if (
          Math.abs(dx) >= SWIPE_AXIS_LOCK_PX &&
          Math.abs(dx) >= Math.abs(dy)
        ) {
          state.axis = "horizontal";
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {
            // Synthetic events or detached pointers may not support capture.
          }
        }
      }

      if (state.axis === "horizontal") {
        const clamped = Math.max(
          -MAX_VISUAL_DRAG_PX,
          Math.min(MAX_VISUAL_DRAG_PX, dx),
        );
        setDragOffsetPx(clamped);
        if (clamped <= -18) setSwipeDirection("left");
        else if (clamped >= 18) setSwipeDirection("right");
        else setSwipeDirection("idle");
      }
    },
    [],
  );

  const handleCardPointerUp = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const state = swipeRef.current;
      if (!state || state.pointerId !== event.pointerId) return;
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      const axis = state.axis;
      clearSwipeGesture();

      if (axis === "vertical") return;
      if (axis === "horizontal" || Math.abs(dx) >= SWIPE_COMMIT_THRESHOLD_PX) {
        const outcome = evaluateSwipeGesture(dx, dy);
        if (outcome === "next") {
          stepStack(1, "swipe-left");
        } else if (outcome === "prev") {
          stepStack(-1, "swipe-right");
        }
      }
    },
    [clearSwipeGesture, stepStack],
  );

  const handleStageKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.matches("input, textarea, select")
      ) {
        return;
      }

      if (event.key === "Escape" && detailsOpen) {
        const activeEl = getActiveElementInRoot(stageRef.current);
        if (
          activeEl &&
          stageRef.current &&
          stageRef.current.contains(activeEl)
        ) {
          event.preventDefault();
          event.stopPropagation();
          setDetailsOpen(false);
          detailsTriggerRef.current?.focus();
          return;
        }
      }

      if (remainingIssues.length <= 1) return;

      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        stepStack(1, "keyboard");
      } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        stepStack(-1, "keyboard");
      } else if (event.key === "Home") {
        event.preventDefault();
        if (activeIndex !== 0) {
          selectIssueAtIndex(0, "keyboard");
        }
      } else if (event.key === "End") {
        event.preventDefault();
        const last = remainingIssues.length - 1;
        if (activeIndex !== last) {
          selectIssueAtIndex(last, "keyboard");
        }
      }
    },
    [
      detailsOpen,
      remainingIssues.length,
      activeIndex,
      stepStack,
      selectIssueAtIndex,
    ],
  );

  const lastReviewedIssue =
    reviewedIds.length > 0
      ? model.issues.find(
          (item) => item.id === reviewedIds[reviewedIds.length - 1],
        ) ?? null
      : null;

  const stackDepthLayers =
    remainingIssues.length >= 3 ? 2 : remainingIssues.length === 2 ? 1 : 0;

  const positionText = formatStackPosition(
    activeIndex,
    remainingIssues.length,
    model.summary.totalCount,
  );

  const dragRotateDeg =
    dragOffsetPx !== 0 ? Number((dragOffsetPx / 28).toFixed(2)) : 0;

  return (
    <AgentPieceCard
      piece="agent-issue-stack"
      title={model.title}
      description={model.description}
      ariaLabel={ariaLabel ?? model.title}
      className={className}
      contentClassName="px-4 sm:px-6"
    >
      <div
        data-slot="agent-issue-stack"
        data-active-issue={activeIssue?.id ?? ""}
        data-active-index={String(activeIndex)}
        data-remaining-count={String(remainingIssues.length)}
        data-reviewed-count={String(reviewedIds.length)}
        data-total-count={String(model.summary.totalCount)}
        className="flex min-w-0 flex-col gap-3"
      >
        {model.scopeLabel || model.timeBasis ? (
          <div
            data-slot="issue-stack-context"
            className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
          >
            {model.scopeLabel ? (
              <span
                data-slot="issue-stack-scope"
                className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]"
              >
                {model.scopeLabel}
              </span>
            ) : null}
            {model.timeBasis ? (
              <span
                data-slot="issue-stack-time-basis"
                className="min-w-0 [overflow-wrap:anywhere]"
              >
                Time basis: {model.timeBasis}
              </span>
            ) : null}
          </div>
        ) : null}

        <div
          data-slot="issue-stack-summary"
          className="flex min-w-0 flex-wrap items-center gap-1.5"
        >
          <Badge
            variant="outline"
            size="default"
            data-slot="issue-stack-position"
          >
            {positionText}
          </Badge>
          {AGENT_ISSUE_SEVERITY_ORDER.map((severity) => {
            const total = model.summary.countsBySeverity[severity];
            if (total === 0) return null;
            const remaining = remainingBySeverity[severity];
            return (
              <Badge
                key={severity}
                variant={
                  remaining === 0 ? "muted" : SEVERITY_BADGE_VARIANT[severity]
                }
                size="compact"
                data-slot="issue-severity-count"
                data-severity={severity}
              >
                {formatSeveritySummary(severity, remaining, total)}
              </Badge>
            );
          })}
          {reviewedIds.length > 0 ? (
            <Badge
              variant="secondary"
              size="compact"
              data-slot="issue-reviewed-count"
            >
              {reviewedIds.length} reviewed
            </Badge>
          ) : null}
        </div>

        {model.summary.totalCount === 0 ? (
          <div
            data-slot="issue-stack-empty"
            className="rounded-lg border border-dashed bg-muted/30 px-4 py-6 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_ISSUES_TEXT}
          </div>
        ) : remainingIssues.length === 0 ? (
          <Card
            data-slot="issue-stack-all-reviewed"
            className="gap-0 border-dashed bg-muted/25 py-5 shadow-none"
          >
            <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-5">
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="m-0 min-w-0 text-sm font-semibold text-foreground [overflow-wrap:anywhere]">
                  {ALL_REVIEWED_HEADING_TEXT}
                </h3>
                <p className="m-0 min-w-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                  {ALL_REVIEWED_BODY_TEXT}
                </p>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Button
                  ref={restoreAllRef}
                  type="button"
                  variant="default"
                  data-stack-restore-all=""
                  onClick={handleRestoreAll}
                  className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                >
                  Restore all {model.summary.totalCount} issues
                </Button>
                {lastReviewedIssue ? (
                  <Button
                    type="button"
                    variant="outline"
                    data-stack-undo=""
                    onClick={handleUndoReview}
                    className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                  >
                    Undo last
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ) : activeIssue ? (
          <div
            ref={stageRef}
            role="region"
            aria-roledescription="issue stack"
            aria-label={`${model.title} · ${positionText}`}
            tabIndex={0}
            data-slot="issue-stack-stage"
            onKeyDown={handleStageKeyDown}
            className="flex min-w-0 flex-col gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <div
              data-slot="issue-stack-deck"
              className={cn(
                "relative min-w-0",
                stackDepthLayers === 2 && "pb-3.5",
                stackDepthLayers === 1 && "pb-2",
              )}
            >
              {stackDepthLayers >= 2 ? (
                <div
                  aria-hidden="true"
                  data-slot="issue-stack-depth-card"
                  data-depth="2"
                  className="pointer-events-none absolute inset-x-4 bottom-0 top-3 rounded-xl border bg-muted/55"
                />
              ) : null}
              {stackDepthLayers >= 1 ? (
                <div
                  aria-hidden="true"
                  data-slot="issue-stack-depth-card"
                  data-depth="1"
                  className="pointer-events-none absolute inset-x-2 bottom-1.5 top-1.5 rounded-xl border bg-muted/35"
                />
              ) : null}

              <div
                data-slot="issue-swipe-surface"
                data-swipe-direction={swipeDirection}
                data-drag-offset={String(Math.round(dragOffsetPx))}
                onPointerDown={handleCardPointerDown}
                onPointerMove={handleCardPointerMove}
                onPointerUp={handleCardPointerUp}
                onPointerCancel={clearSwipeGesture}
                style={
                  dragOffsetPx !== 0
                    ? {
                        transform: `translate3d(${dragOffsetPx}px, 0, 0) rotate(${dragRotateDeg}deg)`,
                      }
                    : undefined
                }
                className={cn(
                  "relative z-10 min-w-0 touch-pan-y",
                  dragOffsetPx === 0
                    ? "transition-transform duration-150 ease-out"
                    : "cursor-grabbing",
                )}
              >
                <Card
                  data-slot="issue-active-card"
                  data-issue-id={activeIssue.id}
                  data-issue-severity={activeIssue.severity}
                  className={cn(
                    "min-w-0 gap-0 py-4 shadow-sm",
                    SEVERITY_ACCENT_CLASS[activeIssue.severity],
                  )}
                >
                  <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-5">
                    {swipeDirection !== "idle" ? (
                      <div
                        data-slot="issue-swipe-cue"
                        className="flex min-w-0 items-center justify-between gap-2 text-xs font-medium text-muted-foreground"
                      >
                        <Badge variant="outline" size="compact">
                          {swipeDirection === "left"
                            ? "Release for next issue →"
                            : "← Release for previous issue"}
                        </Badge>
                      </div>
                    ) : null}

                    <div
                      data-slot="issue-card-header"
                      className="flex min-w-0 flex-wrap items-center justify-between gap-2"
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <Badge
                          variant={SEVERITY_BADGE_VARIANT[activeIssue.severity]}
                          size="default"
                          data-slot="issue-card-severity"
                        >
                          {activeIssue.severityLabel}
                        </Badge>
                        <Badge
                          variant="outline"
                          size="compact"
                          data-slot="issue-card-check"
                        >
                          {activeIssue.checkName}
                        </Badge>
                        {activeIssue.agentLabel ? (
                          <Badge
                            variant="secondary"
                            size="compact"
                            data-slot="issue-card-agent"
                          >
                            {activeIssue.agentLabel}
                          </Badge>
                        ) : null}
                      </div>
                      <span
                        data-slot="issue-card-counter"
                        className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground"
                      >
                        {activeIndex + 1} / {remainingIssues.length}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col gap-1.5">
                      <h3
                        data-slot="issue-card-title"
                        className="m-0 min-w-0 text-base font-semibold leading-snug text-foreground [overflow-wrap:anywhere]"
                      >
                        {activeIssue.title}
                      </h3>

                      <div
                        data-slot="issue-card-meta"
                        className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
                      >
                        {activeIssue.location ? (
                          <span
                            data-slot="issue-card-location"
                            className="min-w-0 font-mono text-xs text-foreground/85 [overflow-wrap:anywhere]"
                          >
                            {activeIssue.location}
                          </span>
                        ) : null}
                        {activeIssue.exitCode ? (
                          <span
                            data-slot="issue-card-exit"
                            className="min-w-0 font-medium [overflow-wrap:anywhere]"
                          >
                            {activeIssue.exitCode}
                          </span>
                        ) : null}
                        <span
                          data-slot="issue-card-detected-at"
                          className="min-w-0 [overflow-wrap:anywhere]"
                        >
                          Detected:{" "}
                          {activeIssue.detectedAt ?? TIME_NOT_RECORDED_TEXT}
                        </span>
                      </div>
                    </div>

                    <p
                      data-slot="issue-card-summary"
                      className="m-0 min-w-0 text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]"
                    >
                      {activeIssue.summary}
                    </p>

                    {activeIssue.remediationHint ? (
                      <div
                        data-slot="issue-card-hint"
                        className="min-w-0 rounded-md border bg-muted/35 px-3 py-2 text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]"
                      >
                        <span className="font-medium text-foreground">
                          Suggested next check:{" "}
                        </span>
                        {activeIssue.remediationHint}
                      </div>
                    ) : null}

                    {activeIssue.details.length > 0 ? (
                      <div
                        data-slot="issue-details-container"
                        className="min-w-0"
                      >
                        <Collapsible
                          open={detailsOpen}
                          onOpenChange={setDetailsOpen}
                        >
                          <CollapsibleTrigger asChild>
                            <Button
                              ref={detailsTriggerRef}
                              type="button"
                              variant="ghost"
                              data-issue-details-trigger={activeIssue.id}
                              className="h-auto! min-h-11 min-w-11 max-w-full shrink! justify-start cursor-pointer px-3! py-2! text-xs font-medium whitespace-normal! [overflow-wrap:anywhere]"
                            >
                              <AgentChevron open={detailsOpen} />
                              <span>
                                {detailsOpen
                                  ? "Hide check evidence"
                                  : `Show check evidence (${activeIssue.details.length})`}
                              </span>
                            </Button>
                          </CollapsibleTrigger>
                          <CollapsibleContent
                            data-slot="issue-details-panel"
                            className="mt-2 min-w-0 rounded-lg border bg-muted/25 px-3 py-2.5"
                          >
                            <dl className="m-0 grid min-w-0 gap-2 text-xs">
                              {activeIssue.details.map((fact, idx) => (
                                <div
                                  key={`${activeIssue.id}-fact-${idx}`}
                                  className="grid min-w-0 gap-0.5 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-2"
                                >
                                  <dt className="min-w-0 font-medium text-muted-foreground [overflow-wrap:anywhere]">
                                    {fact.label}
                                  </dt>
                                  <dd className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]">
                                    {fact.value}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </CollapsibleContent>
                        </Collapsible>
                      </div>
                    ) : null}

                    <div
                      data-slot="issue-card-actions"
                      className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t pt-3"
                    >
                      <Button
                        ref={reviewButtonRef}
                        type="button"
                        variant="outline"
                        data-issue-review={activeIssue.id}
                        onClick={handleMarkReviewed}
                        className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                      >
                        Mark reviewed
                      </Button>
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          disabled={remainingIssues.length <= 1}
                          data-stack-nav="prev"
                          onClick={() => stepStack(-1, "button-prev")}
                          className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                        >
                          Previous
                        </Button>
                        <Button
                          type="button"
                          variant="default"
                          disabled={remainingIssues.length <= 1}
                          data-stack-nav="next"
                          onClick={() => stepStack(1, "button-next")}
                          className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                        >
                          Next issue
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {remainingIssues.length > 1 ? (
              <div
                role="group"
                aria-label="Jump to detected issue"
                data-slot="issue-stack-picker"
                className="flex min-w-0 flex-wrap items-center gap-1.5"
              >
                {remainingIssues.map((issue, idx) => {
                  const isCurrent = issue.id === activeIssue.id;
                  return (
                    <Button
                      key={issue.id}
                      type="button"
                      variant={isCurrent ? "default" : "outline"}
                      aria-current={isCurrent ? "true" : undefined}
                      aria-label={`Issue ${idx + 1} of ${remainingIssues.length}: ${issue.title} (${issue.severityLabel})`}
                      data-stack-pick={issue.id}
                      onClick={() => selectIssueAtIndex(idx, "picker")}
                      className="h-auto! min-h-11 min-w-11 shrink! cursor-pointer px-3! py-2! text-xs tabular-nums"
                    >
                      {idx + 1}
                    </Button>
                  );
                })}
              </div>
            ) : null}

            <p
              data-slot="issue-stack-hint"
              className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
            >
              {SWIPE_HINT_TEXT}
            </p>
          </div>
        ) : null}

        {reviewedIds.length > 0 && remainingIssues.length > 0 ? (
          <div
            data-slot="issue-stack-review-bar"
            className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/25 px-3 py-2 text-xs text-muted-foreground"
          >
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {lastReviewedIssue
                ? `Reviewed: ${lastReviewedIssue.title}`
                : `${reviewedIds.length} reviewed`}
            </span>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                data-stack-undo=""
                onClick={handleUndoReview}
                className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
              >
                Undo
              </Button>
              <Button
                type="button"
                variant="ghost"
                data-stack-restore-all=""
                onClick={handleRestoreAll}
                className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
              >
                Restore all
              </Button>
            </div>
          </div>
        ) : null}

        <div
          data-slot="issue-stack-live-region"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {liveMessage}
        </div>
      </div>
    </AgentPieceCard>
  );
}
