import * as React from "react";
import { cn } from "cn";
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
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export const EMPTY_STEPS_TEXT = "No recorded steps in this snapshot.";
export const NO_OUTCOME_RECORDED_TEXT = "No outcome recorded";
export const DURATION_NOT_RECORDED_TEXT = "Duration not recorded";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const OUTPUT_NOT_KEPT_TEXT = "Output not kept.";
export const RECORDED_STEPS_NOTE_TEXT = "Steps are recorded, not sub-steps.";

export type AgentTrailStepOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped";

export interface AgentTrailStep {
  id: string;
  tool: string;
  at?: string;
  outcome?: AgentTrailStepOutcome;
  duration?: string;
  current?: boolean;
  summary?: string;
}

export interface AgentTrailResolvedStep {
  id: string;
  stepNumber: number;
  tool: string;
  at?: string;
  outcome?: AgentTrailStepOutcome;
  outcomeLabel: string;
  duration?: string;
  current: boolean;
  summary?: string;
}

export interface AgentTrailTaskWait {
  text: string;
  askedAt?: string;
}

export interface AgentTrailSummary {
  total: number;
  succeeded: number;
  failed: number;
  running: number;
  blocked: number;
  stopped: number;
  unrecorded: number;
  hasCurrent: boolean;
}

export interface AgentTrailProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  actor?: string;
  runId?: string;
  taskId?: string;
  snapshotAt: string;
  steps?: readonly AgentTrailStep[] | null;
  laterNote?: string | null;
  taskWait?: AgentTrailTaskWait | null;
  defaultSelectedId?: string | null;
  onSelect?: (step: AgentTrailResolvedStep | null) => void;
  className?: string;
}

const OUTCOME_META: Record<
  AgentTrailStepOutcome,
  { label: string; status: AgentStatus }
> = {
  succeeded: { label: "Succeeded", status: "done" },
  failed: { label: "Failed", status: "failed" },
  running: { label: "Running", status: "running" },
  blocked: { label: "Blocked", status: "blocked" },
  stopped: { label: "Stopped", status: "stopped" },
};

const VALID_OUTCOMES = new Set<string>(Object.keys(OUTCOME_META));

function isTrailStepOutcome(value: unknown): value is AgentTrailStepOutcome {
  return typeof value === "string" && VALID_OUTCOMES.has(value);
}

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

const AMBER_BADGE_CLASS =
  "border-amber-600/60! bg-amber-50! text-amber-950! dark:border-amber-500/60! dark:bg-amber-950/60! dark:text-amber-200!";

const VIEWPORT_MARGIN_PX = 6;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

function normalizeOptionalText(
  value: string | null | undefined,
): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeSelectionId(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function assertDisplaySafeText(
  value: unknown,
  field: string,
  required: boolean,
): asserts value is string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a display-safe string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be display-safe single-line text without control characters`,
    );
  }
  if (required && value.trim().length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
}

function getActiveElement(node: Element | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if ("activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

function isFocusHeldOutside(rootEl: HTMLElement | null): boolean {
  if (!rootEl || !rootEl.isConnected) return true;
  const active = getActiveElement(rootEl);
  if (active && rootEl.contains(active)) return false;
  const docActive =
    typeof document !== "undefined" ? document.activeElement : null;
  if (
    !docActive ||
    docActive === document.body ||
    docActive === document.documentElement
  ) {
    return false;
  }
  return !rootEl.contains(docActive);
}

interface VerticalBounds {
  top: number;
  fullBottom: number;
  priorityBottom: number;
  detailTop: number;
}

function getParentElement(node: Element): HTMLElement | null {
  if (node.parentElement) return node.parentElement;
  const root = node.getRootNode();
  if (
    typeof ShadowRoot !== "undefined" &&
    root instanceof ShadowRoot &&
    root.host instanceof HTMLElement
  ) {
    return root.host;
  }
  return null;
}

function getVerticalScrollPanes(startEl: HTMLElement): HTMLElement[] {
  const doc = startEl.ownerDocument;
  const win = doc.defaultView;
  if (!win) return [];
  const docScroller = doc.scrollingElement ?? doc.documentElement;
  const panes: HTMLElement[] = [];
  let node = getParentElement(startEl);
  while (node) {
    if (node !== doc.documentElement && node !== docScroller) {
      const overflowY = win.getComputedStyle(node).overflowY;
      if (
        (overflowY === "auto" ||
          overflowY === "scroll" ||
          overflowY === "overlay") &&
        node.scrollHeight > node.clientHeight + 1
      ) {
        panes.push(node);
      }
    }
    node = getParentElement(node);
  }
  return panes;
}

function computeVerticalRevealDelta(
  bounds: VerticalBounds,
  frameTop: number,
  frameBottom: number,
): number {
  const frameHeight = frameBottom - frameTop;
  if (frameHeight <= 0) return 0;

  const { top, fullBottom, priorityBottom, detailTop } = bounds;
  if (top >= frameTop - 0.5 && fullBottom <= frameBottom + 0.5) {
    return 0;
  }

  const fullSpan = fullBottom - top;
  if (fullSpan <= frameHeight) {
    const pad = Math.min(
      VIEWPORT_MARGIN_PX,
      Math.max(0, Math.floor((frameHeight - fullSpan) / 2)),
    );
    if (fullBottom > frameBottom - pad) {
      return fullBottom - (frameBottom - pad);
    }
    if (top < frameTop + pad) {
      return top - (frameTop + pad);
    }
    return 0;
  }

  const prioritySpan = priorityBottom - top;
  if (prioritySpan <= frameHeight) {
    const pad = Math.min(
      VIEWPORT_MARGIN_PX,
      Math.max(0, Math.floor((frameHeight - prioritySpan) / 2)),
    );
    if (
      top >= frameTop - 0.5 &&
      top <= frameTop + pad + 0.5 &&
      priorityBottom <= frameBottom + 0.5
    ) {
      return 0;
    }
    return top - (frameTop + pad);
  }

  const closeSpan = priorityBottom - detailTop;
  if (closeSpan <= frameHeight) {
    if (detailTop >= frameTop - 0.5 && priorityBottom <= frameBottom + 0.5) {
      return 0;
    }
    return priorityBottom - frameBottom;
  }

  if (top >= frameTop - 0.5 && top <= frameTop + VIEWPORT_MARGIN_PX + 0.5) {
    return 0;
  }
  return top - frameTop;
}

function applyPaneScroll(pane: HTMLElement, deltaY: number): void {
  if (Math.abs(deltaY) <= 0.5) return;
  const maxTop = Math.max(0, pane.scrollHeight - pane.clientHeight);
  const nextTop = Math.min(
    maxTop,
    Math.max(0, Math.round(pane.scrollTop + deltaY)),
  );
  if (Math.abs(nextTop - pane.scrollTop) <= 0.5) return;
  if (typeof pane.scrollTo === "function") {
    pane.scrollTo({ top: nextTop, behavior: "instant" });
  } else {
    pane.scrollTop = nextTop;
  }
}

function applyWindowScroll(win: Window, deltaY: number): void {
  if (Math.abs(deltaY) <= 0.5) return;
  const nextY = Math.max(0, Math.round(win.scrollY + deltaY));
  if (Math.abs(nextY - win.scrollY) <= 0.5) return;
  if (typeof win.scrollTo === "function") {
    win.scrollTo({ left: win.scrollX, top: nextY, behavior: "instant" });
  } else {
    win.scrollBy(0, deltaY);
  }
}

function clampBoundsToFrame(
  bounds: VerticalBounds,
  frameTop: number,
  frameBottom: number,
): VerticalBounds {
  return {
    top: Math.min(frameBottom, Math.max(frameTop, bounds.top)),
    fullBottom: Math.max(frameTop, Math.min(frameBottom, bounds.fullBottom)),
    priorityBottom: Math.max(
      frameTop,
      Math.min(frameBottom, bounds.priorityBottom),
    ),
    detailTop: Math.min(frameBottom, Math.max(frameTop, bounds.detailTop)),
  };
}

function ensureStepDetailInView(
  triggerEl: HTMLElement | null,
  detailEl: HTMLElement | null,
  closeEl: HTMLElement | null,
): void {
  if (!triggerEl || !detailEl || !closeEl) return;
  const doc = triggerEl.ownerDocument;
  const win = doc.defaultView;
  if (!win) return;
  const viewportHeight = doc.documentElement?.clientHeight || win.innerHeight;
  if (viewportHeight <= 0) return;

  const entryEl =
    triggerEl.closest<HTMLElement>('[data-slot="trail-entry"]') ?? triggerEl;
  const headerEl = closeEl.parentElement;

  const readBounds = (): VerticalBounds => {
    const entryRect = entryEl.getBoundingClientRect();
    const triggerRect = triggerEl.getBoundingClientRect();
    const detailRect = detailEl.getBoundingClientRect();
    const closeRect = closeEl.getBoundingClientRect();
    const headerBottom = headerEl
      ? headerEl.getBoundingClientRect().bottom
      : closeRect.bottom;
    return {
      top: Math.min(entryRect.top, triggerRect.top),
      fullBottom: Math.max(
        entryRect.bottom,
        detailRect.bottom,
        closeRect.bottom,
      ),
      priorityBottom: Math.max(
        triggerRect.bottom,
        closeRect.bottom,
        headerBottom,
      ),
      detailTop: detailRect.top,
    };
  };

  const getPaneFrame = (pane: HTMLElement) => {
    const rect = pane.getBoundingClientRect();
    const top = rect.top + pane.clientTop;
    return { top, bottom: top + pane.clientHeight };
  };

  const panes = getVerticalScrollPanes(entryEl);

  const readClampedBounds = (paneCount: number): VerticalBounds => {
    let bounds = readBounds();
    for (let i = 0; i < paneCount; i += 1) {
      const pane = panes[i];
      if (!pane) continue;
      const frame = getPaneFrame(pane);
      bounds = clampBoundsToFrame(bounds, frame.top, frame.bottom);
    }
    return bounds;
  };

  for (let i = 0; i < panes.length; i += 1) {
    const pane = panes[i];
    if (!pane) continue;
    const frame = getPaneFrame(pane);
    const deltaY = computeVerticalRevealDelta(
      readClampedBounds(i),
      frame.top,
      frame.bottom,
    );
    applyPaneScroll(pane, deltaY);
  }

  const pageDeltaY = computeVerticalRevealDelta(
    readClampedBounds(panes.length),
    0,
    viewportHeight,
  );
  applyWindowScroll(win, pageDeltaY);

  if (panes.length > 0) {
    const clamped = readClampedBounds(panes.length);
    if (clamped.top < -0.5 || clamped.fullBottom > viewportHeight + 0.5) {
      for (let i = 0; i < panes.length; i += 1) {
        const pane = panes[i];
        if (!pane) continue;
        const frame = getPaneFrame(pane);
        const clippedTop = Math.max(0, frame.top);
        const clippedBottom = Math.min(viewportHeight, frame.bottom);
        if (clippedBottom > clippedTop) {
          const deltaY = computeVerticalRevealDelta(
            readClampedBounds(i),
            clippedTop,
            clippedBottom,
          );
          applyPaneScroll(pane, deltaY);
        }
      }
    }
  }
}

export function getTrailOutcomeLabel(outcome: AgentTrailStepOutcome): string {
  return OUTCOME_META[outcome].label;
}

export function formatTrailStepMeta(
  step: Pick<AgentTrailResolvedStep, "outcomeLabel" | "duration">,
): string {
  return step.duration
    ? `${step.outcomeLabel} · ${step.duration}`
    : step.outcomeLabel;
}

export function summarizeTrailSteps(
  steps: readonly Pick<AgentTrailResolvedStep, "outcome" | "current">[],
): AgentTrailSummary {
  const counts: AgentTrailSummary = {
    total: steps.length,
    succeeded: 0,
    failed: 0,
    running: 0,
    blocked: 0,
    stopped: 0,
    unrecorded: 0,
    hasCurrent: false,
  };
  for (const step of steps) {
    if (step.current) counts.hasCurrent = true;
    if (step.outcome === undefined) {
      counts.unrecorded += 1;
    } else {
      counts[step.outcome] += 1;
    }
  }
  return counts;
}

export function formatTrailSummary(
  steps: readonly Pick<AgentTrailResolvedStep, "outcome" | "current">[],
): string {
  const summary = summarizeTrailSteps(steps);
  const parts = [
    `${summary.total} ${summary.total === 1 ? "step" : "steps"}`,
  ];
  if (summary.succeeded > 0) parts.push(`${summary.succeeded} succeeded`);
  if (summary.running > 0) parts.push(`${summary.running} running`);
  if (summary.failed > 0) parts.push(`${summary.failed} failed`);
  if (summary.blocked > 0) parts.push(`${summary.blocked} blocked`);
  if (summary.stopped > 0) parts.push(`${summary.stopped} stopped`);
  if (summary.unrecorded > 0) parts.push(`${summary.unrecorded} unrecorded`);
  return parts.join(" · ");
}

export function resolveTrailSteps(
  steps?: readonly AgentTrailStep[] | null,
): AgentTrailResolvedStep[] {
  if (steps === undefined || steps === null) return [];
  if (!Array.isArray(steps)) {
    throw new TypeError("AgentTrail steps must be an array, null, or undefined");
  }

  const stepList: readonly AgentTrailStep[] = steps;
  const seenIds = new Set<string>();
  let currentCount = 0;
  const resolved: AgentTrailResolvedStep[] = [];

  for (let index = 0; index < stepList.length; index += 1) {
    const step = stepList[index];
    if (!step || typeof step !== "object" || Array.isArray(step)) {
      throw new TypeError("Each AgentTrail step must be an object");
    }
    assertDisplaySafeText(step.id, "AgentTrail step.id", true);
    const trimmedId = step.id.trim();
    if (seenIds.has(trimmedId)) {
      throw new TypeError(`Duplicate AgentTrail step id "${trimmedId}"`);
    }
    seenIds.add(trimmedId);

    assertDisplaySafeText(
      step.tool,
      `AgentTrail step "${trimmedId}" tool`,
      true,
    );
    if (step.at !== undefined) {
      assertDisplaySafeText(step.at, `AgentTrail step "${trimmedId}" at`, false);
    }
    let outcome: AgentTrailStepOutcome | undefined;
    if (step.outcome !== undefined) {
      if (!isTrailStepOutcome(step.outcome)) {
        throw new TypeError(
          `AgentTrail step "${trimmedId}" has invalid outcome "${String(step.outcome)}"`,
        );
      }
      outcome = step.outcome;
    }
    if (step.duration !== undefined) {
      assertDisplaySafeText(
        step.duration,
        `AgentTrail step "${trimmedId}" duration`,
        false,
      );
    }
    if (step.current !== undefined && typeof step.current !== "boolean") {
      throw new TypeError(
        `AgentTrail step "${trimmedId}" current must be a boolean`,
      );
    }
    if (step.current === true) {
      currentCount += 1;
      if (currentCount > 1) {
        throw new TypeError("AgentTrail allows at most one current step");
      }
    }
    if (step.summary !== undefined) {
      assertDisplaySafeText(
        step.summary,
        `AgentTrail step "${trimmedId}" summary`,
        false,
      );
    }

    const outcomeLabel = outcome
      ? OUTCOME_META[outcome].label
      : NO_OUTCOME_RECORDED_TEXT;

    resolved.push({
      id: trimmedId,
      stepNumber: index + 1,
      tool: step.tool.trim(),
      at: normalizeOptionalText(step.at),
      outcome,
      outcomeLabel,
      duration: normalizeOptionalText(step.duration),
      current: step.current === true,
      summary: normalizeOptionalText(step.summary),
    });
  }

  return resolved;
}

function validateTrailTextAndWaitProps(
  props: AgentTrailProps,
): {
  snapshotAt: string;
  laterNote?: string;
  taskWait?: AgentTrailTaskWait;
} {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("AgentTrail requires a props object");
  }
  if (props.title !== undefined) {
    assertDisplaySafeText(props.title, "AgentTrail title", false);
  }
  if (props.description !== undefined) {
    assertDisplaySafeText(props.description, "AgentTrail description", false);
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "AgentTrail ariaLabel", false);
  }
  if (props.actor !== undefined) {
    assertDisplaySafeText(props.actor, "AgentTrail actor", false);
  }
  if (props.runId !== undefined) {
    assertDisplaySafeText(props.runId, "AgentTrail runId", false);
  }
  if (props.taskId !== undefined) {
    assertDisplaySafeText(props.taskId, "AgentTrail taskId", false);
  }
  assertDisplaySafeText(props.snapshotAt, "AgentTrail snapshotAt", true);

  if (props.laterNote !== undefined && props.laterNote !== null) {
    assertDisplaySafeText(props.laterNote, "AgentTrail laterNote", false);
  }
  if (
    props.defaultSelectedId !== undefined &&
    props.defaultSelectedId !== null
  ) {
    assertDisplaySafeText(
      props.defaultSelectedId,
      "AgentTrail defaultSelectedId",
      false,
    );
  }

  let taskWait: AgentTrailTaskWait | undefined;
  if (props.taskWait !== undefined && props.taskWait !== null) {
    if (typeof props.taskWait !== "object" || Array.isArray(props.taskWait)) {
      throw new TypeError("AgentTrail taskWait must be an object, null, or undefined");
    }
    assertDisplaySafeText(props.taskWait.text, "AgentTrail taskWait.text", true);
    if (props.taskWait.askedAt !== undefined) {
      assertDisplaySafeText(
        props.taskWait.askedAt,
        "AgentTrail taskWait.askedAt",
        false,
      );
    }
    taskWait = {
      text: props.taskWait.text.trim(),
      askedAt: normalizeOptionalText(props.taskWait.askedAt),
    };
  }

  return {
    snapshotAt: props.snapshotAt.trim(),
    laterNote: normalizeOptionalText(props.laterNote),
    taskWait,
  };
}

export function validateAgentTrailProps(props: AgentTrailProps): void {
  validateTrailTextAndWaitProps(props);
  resolveTrailSteps(props.steps);
}

function resolveDefaultFocusId(
  steps: readonly AgentTrailResolvedStep[],
  selectedId: string | null,
): string | null {
  if (steps.length === 0) return null;
  const currentStep = steps.find((step) => step.current);
  if (currentStep) return currentStep.id;
  if (selectedId !== null && steps.some((step) => step.id === selectedId)) {
    return selectedId;
  }
  return steps[0]!.id;
}

export function AgentTrail(props: AgentTrailProps) {
  const {
    title = "Agent trail",
    description,
    ariaLabel,
    actor,
    runId,
    taskId,
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  const { snapshotAt, laterNote, taskWait } =
    validateTrailTextAndWaitProps(props);
  const steps = resolveTrailSteps(props.steps);

  const [selectedId, setSelectedId] = React.useState<string | null>(() =>
    normalizeSelectionId(defaultSelectedId),
  );
  const activeSelectedStep =
    selectedId !== null
      ? (steps.find((step) => step.id === selectedId) ?? null)
      : null;

  const [focusedStepId, setFocusedStepId] = React.useState<string | null>(() =>
    resolveDefaultFocusId(steps, activeSelectedStep?.id ?? null),
  );

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const stepRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const detailRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const closeRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingRevealStepIdRef = React.useRef<string | null>(null);
  const restoreFocusStepIdRef = React.useRef<string | null>(null);
  const instanceId = React.useId();

  const resolvedFocusId =
    focusedStepId !== null && steps.some((step) => step.id === focusedStepId)
      ? focusedStepId
      : resolveDefaultFocusId(steps, activeSelectedStep?.id ?? null);

  useIsomorphicLayoutEffect(() => {
    const revealId = pendingRevealStepIdRef.current;
    pendingRevealStepIdRef.current = null;
    const restoreId = restoreFocusStepIdRef.current;
    restoreFocusStepIdRef.current = null;

    const openId = activeSelectedStep?.id ?? null;
    if (revealId !== null && openId === revealId) {
      ensureStepDetailInView(
        stepRefs.current.get(revealId) ?? null,
        detailRefs.current.get(revealId) ?? null,
        closeRefs.current.get(revealId) ?? null,
      );
    } else if (restoreId !== null && openId === null) {
      const target = stepRefs.current.get(restoreId) ?? null;
      if (target && target.isConnected) {
        if (getActiveElement(target) !== target) {
          target.focus({ preventScroll: true });
        }
        if (typeof target.scrollIntoView === "function") {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }
    }
  }, [activeSelectedStep?.id]);

  const commitOpenChange = (
    step: AgentTrailResolvedStep,
    nextOpen: boolean,
    restoreFocus = false,
  ) => {
    const prevId = activeSelectedStep?.id ?? null;
    const nextId = nextOpen
      ? step.id
      : prevId === step.id
        ? null
        : prevId;
    if (nextId === prevId) return;
    pendingRevealStepIdRef.current = nextOpen ? step.id : null;
    restoreFocusStepIdRef.current =
      !nextOpen && restoreFocus && !isFocusHeldOutside(rootRef.current)
        ? step.id
        : null;
    setSelectedId(nextId);
    onSelect?.(nextOpen ? step : null);
  };

  const closeStep = (step: AgentTrailResolvedStep) => {
    setFocusedStepId(step.id);
    commitOpenChange(step, false, true);
  };

  const handleRootKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (
      event.repeat &&
      (event.key === "Enter" ||
        event.key === " " ||
        event.key === "Spacebar" ||
        event.key === "Escape")
    ) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.key === "Escape" && activeSelectedStep !== null) {
      event.preventDefault();
      event.stopPropagation();
      closeStep(activeSelectedStep);
    }
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(index + 1, steps.length - 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = steps.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextStep = steps[nextIndex];
    if (!nextStep) return;
    setFocusedStepId(nextStep.id);
    stepRefs.current.get(nextStep.id)?.focus();
  };

  const normalizedTitle = normalizeOptionalText(title);
  const normalizedDescription = normalizeOptionalText(description);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Agent trail";
  const contextParts = [
    normalizeOptionalText(actor),
    normalizeOptionalText(runId),
    normalizeOptionalText(taskId),
  ].filter((part): part is string => part !== undefined);
  const contextLabel =
    contextParts.length > 0 ? contextParts.join(" · ") : undefined;
  const summaryText = formatTrailSummary(steps);

  return (
    <AgentPieceCard
      piece="agent-trail"
      title={normalizedTitle}
      description={normalizedDescription}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="agent-trail"
        onKeyDown={handleRootKeyDown}
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="trail-toolbar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            {contextLabel ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="trail-context"
              >
                {contextLabel}
              </Badge>
            ) : null}
            <Badge
              variant="secondary"
              size="compact"
              data-slot="trail-snapshot"
            >
              {`Snapshot ${snapshotAt}`}
            </Badge>
            <Badge variant="secondary" size="compact" data-slot="trail-summary">
              {summaryText}
            </Badge>
          </div>
          <span
            data-slot="trail-provenance-note"
            className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            {RECORDED_STEPS_NOTE_TEXT}
          </span>
        </div>

        {steps.length === 0 ? (
          <p
            data-slot="trail-empty"
            className="m-0 min-w-0 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_STEPS_TEXT}
          </p>
        ) : (
          <ol
            aria-label="Chronological steps"
            data-slot="trail-steps"
            className="m-0 flex min-w-0 list-none flex-col p-0"
          >
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1;
              const isOpen = activeSelectedStep?.id === step.id;
              const isFocused = step.id === resolvedFocusId;
              const isFailed = step.outcome === "failed";
              const triggerId = `${instanceId}-trail-step-${index}`;

              return (
                <li
                  key={step.id}
                  data-slot="trail-step"
                  data-step-index={step.stepNumber}
                  data-step-id={step.id}
                  data-current={step.current ? "true" : "false"}
                  data-outcome={step.outcome ?? "unrecorded"}
                  className="flex min-w-0 items-stretch gap-2.5"
                >
                  <div
                    aria-hidden="true"
                    data-slot="trail-rail"
                    className="flex w-6 shrink-0 flex-col items-center pt-2.5"
                  >
                    <span
                      data-slot="trail-node"
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold tabular-nums",
                        isFailed
                          ? "border-destructive bg-destructive text-white"
                          : step.current || isOpen
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-secondary text-secondary-foreground",
                      )}
                    >
                      {step.stepNumber}
                    </span>
                    {!isLast ? (
                      <span
                        data-slot="trail-connector"
                        className={cn(
                          "my-1 min-h-3 w-0.5 flex-1",
                          isFailed
                            ? "bg-destructive/50"
                            : step.current
                              ? "bg-primary/50"
                              : "bg-border",
                        )}
                      />
                    ) : null}
                  </div>

                  <div className={cn("min-w-0 flex-1", !isLast && "pb-2")}>
                    <Collapsible
                      open={isOpen}
                      onOpenChange={(nextOpen) => {
                        setFocusedStepId(step.id);
                        commitOpenChange(step, nextOpen);
                      }}
                    >
                      <div
                        data-slot="trail-entry"
                        data-step-id={step.id}
                        data-current={step.current ? "true" : "false"}
                        className={cn(
                          "min-w-0 rounded-lg border bg-card",
                          isFailed
                            ? "border-destructive/40 border-l-[3px] border-l-destructive bg-destructive/5"
                            : step.current
                              ? "border-primary/60 border-l-[3px] border-l-primary bg-primary/5"
                              : "border-border border-l-[3px] border-l-secondary-foreground/40",
                        )}
                      >
                        <CollapsibleTrigger asChild>
                          <Button
                            ref={(el) => {
                              if (el) {
                                stepRefs.current.set(step.id, el);
                              } else {
                                stepRefs.current.delete(step.id);
                              }
                            }}
                            id={triggerId}
                            type="button"
                            variant="ghost"
                            tabIndex={isFocused ? 0 : -1}
                            aria-current={step.current ? "step" : undefined}
                            data-trail-step={String(step.stepNumber)}
                            data-step-id={step.id}
                            data-current={step.current ? "true" : "false"}
                            data-selected={isOpen ? "true" : "false"}
                            onFocus={() => setFocusedStepId(step.id)}
                            onKeyDown={(event) =>
                              handleTriggerKeyDown(event, index)
                            }
                            className={cn(
                              "h-auto! min-h-11 min-w-11 w-full max-w-full shrink! scroll-my-3 cursor-pointer flex-wrap items-center justify-between! gap-x-2.5 gap-y-1.5 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere]",
                              isOpen
                                ? "rounded-t-lg rounded-b-none"
                                : "rounded-lg",
                              isOpen &&
                                (isFailed
                                  ? "bg-accent/50"
                                  : "bg-secondary/40"),
                            )}
                          >
                            <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                              <span
                                data-slot="trail-tool"
                                className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                              >
                                {step.tool}
                              </span>
                              {step.current ? (
                                <Badge
                                  variant="default"
                                  size="compact"
                                  data-slot="trail-current"
                                >
                                  Current
                                </Badge>
                              ) : null}
                            </span>

                            <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                              {step.at ? (
                                <span
                                  data-slot="trail-time"
                                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                                >
                                  {step.at}
                                </span>
                              ) : null}
                              <AgentStatusBadge
                                status={
                                  step.outcome
                                    ? OUTCOME_META[step.outcome].status
                                    : "idle"
                                }
                                label={step.outcomeLabel}
                                slot="trail-outcome"
                                size="compact"
                              />
                              {step.duration ? (
                                <span
                                  data-slot="trail-duration"
                                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                                >
                                  {step.duration}
                                </span>
                              ) : null}
                              <AgentChevron open={isOpen} />
                            </span>
                          </Button>
                        </CollapsibleTrigger>

                        <CollapsibleContent>
                          <div
                            ref={(el) => {
                              if (el) {
                                detailRefs.current.set(step.id, el);
                              } else {
                                detailRefs.current.delete(step.id);
                              }
                            }}
                            role="region"
                            aria-labelledby={triggerId}
                            data-slot="trail-detail"
                            data-step-id={step.id}
                            className="min-w-0 scroll-my-3 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3 py-2.5 text-sm sm:px-3.5"
                          >
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                              <p
                                data-slot="trail-detail-heading"
                                className={cn(
                                  "m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums",
                                  isFailed
                                    ? "text-destructive"
                                    : "text-foreground",
                                )}
                              >
                                {formatTrailStepMeta(step)}
                              </p>
                              <Button
                                ref={(el) => {
                                  if (el) {
                                    closeRefs.current.set(step.id, el);
                                  } else {
                                    closeRefs.current.delete(step.id);
                                  }
                                }}
                                type="button"
                                variant="outline"
                                data-trail-detail-close=""
                                onClick={() => closeStep(step)}
                                className="h-auto! min-h-11 min-w-11 shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                              >
                                Close
                              </Button>
                            </div>

                            <dl
                              data-slot="trail-detail-facts"
                              className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 rounded-md border bg-muted/30 px-3 py-2 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                            >
                              {[
                                {
                                  label: "Step",
                                  slot: "trail-detail-step",
                                  value: step.current
                                    ? `#${step.stepNumber} of ${steps.length} · Current`
                                    : `#${step.stepNumber} of ${steps.length}`,
                                  mono: true,
                                },
                                ...(step.at === undefined
                                  ? [
                                      {
                                        label: "Time",
                                        slot: "trail-detail-time",
                                        value: TIME_NOT_RECORDED_TEXT,
                                        mono: false,
                                      },
                                    ]
                                  : []),
                                ...(step.duration === undefined
                                  ? [
                                      {
                                        label: "Duration",
                                        slot: "trail-detail-duration",
                                        value: DURATION_NOT_RECORDED_TEXT,
                                        mono: false,
                                      },
                                    ]
                                  : []),
                                ...(step.summary
                                  ? [
                                      {
                                        label: "Summary",
                                        slot: "trail-detail-summary",
                                        value: step.summary,
                                        mono: false,
                                      },
                                    ]
                                  : []),
                                {
                                  label: "Output",
                                  slot: "trail-detail-output",
                                  value: OUTPUT_NOT_KEPT_TEXT,
                                  mono: false,
                                },
                              ].map((fact) => (
                                <React.Fragment key={fact.slot}>
                                  <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
                                    {fact.label}
                                  </dt>
                                  <dd
                                    data-slot={fact.slot}
                                    className={cn(
                                      "m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-foreground",
                                      fact.mono && "font-mono tabular-nums",
                                    )}
                                  >
                                    {fact.value}
                                  </dd>
                                </React.Fragment>
                              ))}
                            </dl>
                          </div>
                        </CollapsibleContent>
                      </div>
                    </Collapsible>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {laterNote ? (
          <div
            data-slot="trail-later-note"
            className="min-w-0 rounded-lg border border-border/80 bg-muted/30 px-3 py-2 text-xs text-muted-foreground [overflow-wrap:anywhere]"
          >
            <span
              data-slot="trail-later-note-label"
              className="font-semibold text-foreground"
            >
              Later:
            </span>{" "}
            <span
              data-slot="trail-later-note-text"
              className="min-w-0 [overflow-wrap:anywhere]"
            >
              {laterNote}
            </span>
          </div>
        ) : null}

        {taskWait ? (
          <div
            data-slot="trail-task-wait"
            className="min-w-0 rounded-lg border border-dashed border-amber-600/70 bg-amber-50/80 px-3 py-2.5 text-amber-950 dark:border-amber-500/70 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
              <Badge
                variant="outline"
                size="compact"
                data-slot="trail-task-wait-badge"
                className={AMBER_BADGE_CLASS}
              >
                Task wait
              </Badge>
              {taskWait.askedAt ? (
                <span
                  data-slot="trail-task-wait-asked"
                  className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-amber-900 dark:text-amber-200"
                >
                  {`Asked ${taskWait.askedAt}`}
                </span>
              ) : null}
            </div>
            <p
              data-slot="trail-task-wait-text"
              className="m-0 mt-1 min-w-0 text-sm font-medium [overflow-wrap:anywhere]"
            >
              {taskWait.text}
            </p>
          </div>
        ) : null}
      </div>
    </AgentPieceCard>
  );
}
