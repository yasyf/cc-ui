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
  outcomeLabel?: string;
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
  selectedId?: string | null;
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

function isNoFocusedControl(active: Element | null): boolean {
  if (!active) return true;
  const doc = active.ownerDocument;
  return active === doc?.body || active === doc?.documentElement;
}

function shouldRestoreFocusOnClose(rootEl: HTMLElement | null): boolean {
  if (!rootEl || !rootEl.isConnected) return false;
  let root: Node = rootEl.getRootNode();
  let active = getActiveElement(rootEl);
  let heldOutside = !isNoFocusedControl(active) && !rootEl.contains(active);

  while (true) {
    const isShadow = "host" in root;
    const container: Element | null = isShadow
      ? (root as ShadowRoot).host
      : "defaultView" in root
        ? ((root as Document).defaultView?.frameElement ?? null)
        : null;
    if (!container) return !heldOutside;

    const nextRoot = container.getRootNode();
    if (nextRoot === root) return !heldOutside;

    const parentActive = getActiveElement(container);
    if (parentActive === container) {
      if (isShadow && !active) heldOutside = true;
    } else {
      heldOutside = !isNoFocusedControl(parentActive);
    }
    root = nextRoot;
    active = parentActive;
  }
}

function isVisibleFocusTarget(el: HTMLElement | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  if ("disabled" in el && (el as HTMLButtonElement).disabled) return false;
  if (el.hidden || el.closest("[hidden]")) return false;
  if (typeof window !== "undefined") {
    const style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
  }
  return el.getClientRects().length > 0;
}

function ensureStepAndCloseInView(
  triggerEl: HTMLElement | null,
  closeEl: HTMLElement | null,
): void {
  if (!triggerEl || !closeEl || typeof window === "undefined") return;
  const viewportHeight =
    document.documentElement.clientHeight || window.innerHeight;
  if (viewportHeight <= 0) return;

  const readBounds = () => ({
    top: triggerEl.getBoundingClientRect().top,
    bottom: closeEl.getBoundingClientRect().bottom,
  });

  const { top, bottom } = readBounds();
  if (
    top >= VIEWPORT_MARGIN_PX &&
    bottom <= viewportHeight - VIEWPORT_MARGIN_PX
  ) {
    return;
  }

  const span = bottom - top;
  let deltaY = 0;
  if (span <= viewportHeight - VIEWPORT_MARGIN_PX * 2) {
    if (bottom > viewportHeight - VIEWPORT_MARGIN_PX) {
      deltaY = bottom - (viewportHeight - VIEWPORT_MARGIN_PX);
    } else if (top < VIEWPORT_MARGIN_PX) {
      deltaY = top - VIEWPORT_MARGIN_PX;
    }
  } else {
    deltaY = top - VIEWPORT_MARGIN_PX;
  }

  if (Math.abs(deltaY) > 0.5) {
    const beforeY = window.scrollY;
    window.scrollBy(0, deltaY);
    const after = readBounds();
    const stillOut =
      after.top < -0.5 || after.bottom > viewportHeight + 0.5;
    if (stillOut && Math.abs(window.scrollY - beforeY) < 0.5) {
      closeEl.scrollIntoView({ block: "nearest", inline: "nearest" });
      triggerEl.scrollIntoView({ block: "nearest", inline: "nearest" });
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

  const seenIds = new Set<string>();
  let currentCount = 0;
  const resolved: AgentTrailResolvedStep[] = [];

  for (let index = 0; index < steps.length; index += 1) {
    const step = steps[index];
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
    if (
      step.outcome !== undefined &&
      (typeof step.outcome !== "string" || !VALID_OUTCOMES.has(step.outcome))
    ) {
      throw new TypeError(
        `AgentTrail step "${trimmedId}" has invalid outcome "${String(step.outcome)}"`,
      );
    }
    if (step.outcomeLabel !== undefined) {
      assertDisplaySafeText(
        step.outcomeLabel,
        `AgentTrail step "${trimmedId}" outcomeLabel`,
        false,
      );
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

    const outcome = step.outcome;
    const outcomeLabel =
      normalizeOptionalText(step.outcomeLabel) ??
      (outcome ? OUTCOME_META[outcome].label : NO_OUTCOME_RECORDED_TEXT);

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
  if (props.selectedId !== undefined && props.selectedId !== null) {
    assertDisplaySafeText(props.selectedId, "AgentTrail selectedId", false);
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
  if (selectedId !== null && steps.some((step) => step.id === selectedId)) {
    return selectedId;
  }
  const currentStep = steps.find((step) => step.current);
  return currentStep ? currentStep.id : steps[0]!.id;
}

export function AgentTrail(props: AgentTrailProps) {
  const {
    title = "Agent trail",
    description,
    ariaLabel,
    actor,
    runId,
    taskId,
    selectedId,
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  const { snapshotAt, laterNote, taskWait } =
    validateTrailTextAndWaitProps(props);
  const steps = resolveTrailSteps(props.steps);

  const isControlled = selectedId !== undefined;
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(() =>
    normalizeSelectionId(defaultSelectedId),
  );
  const activeSelectedId = isControlled
    ? normalizeSelectionId(selectedId)
    : uncontrolledId;
  const activeSelectedStep =
    activeSelectedId !== null
      ? (steps.find((step) => step.id === activeSelectedId) ?? null)
      : null;

  const [focusedStepId, setFocusedStepId] = React.useState<string | null>(() =>
    resolveDefaultFocusId(steps, activeSelectedStep?.id ?? null),
  );

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const stepRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const closeRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const emptyStateRef = React.useRef<HTMLParagraphElement | null>(null);
  const pendingRevealStepIdRef = React.useRef<string | null>(null);
  const restoreFocusStepIdRef = React.useRef<string | null>(null);
  const prevStepIdsRef = React.useRef<readonly string[]>([]);
  const instanceId = React.useId();

  const resolvedFocusId =
    focusedStepId !== null && steps.some((step) => step.id === focusedStepId)
      ? focusedStepId
      : resolveDefaultFocusId(steps, activeSelectedStep?.id ?? null);

  const currentStepIds = steps.map((step) => step.id);

  const focusBeforeCommit = (() => {
    const rootEl = rootRef.current;
    if (!rootEl) return { inside: false, stepId: null as string | null };
    const active = getActiveElement(rootEl);
    if (!(active instanceof HTMLElement) || !rootEl.contains(active)) {
      return { inside: false, stepId: null as string | null };
    }
    const triggerBtn = active.closest<HTMLButtonElement>("button[data-trail-step]");
    if (triggerBtn && rootEl.contains(triggerBtn) && triggerBtn.dataset.stepId) {
      return { inside: true, stepId: triggerBtn.dataset.stepId };
    }
    const detailEl = active.closest<HTMLElement>('[data-slot="trail-detail"]');
    if (detailEl && rootEl.contains(detailEl) && detailEl.dataset.stepId) {
      return { inside: true, stepId: detailEl.dataset.stepId };
    }
    return { inside: true, stepId: resolvedFocusId };
  })();

  const findRecoveryTarget = (preferredId: string | null): HTMLElement | null => {
    if (preferredId) {
      const exact = stepRefs.current.get(preferredId) ?? null;
      if (isVisibleFocusTarget(exact)) return exact;
    }

    const prevIds = prevStepIdsRef.current;
    const preferredIdx = preferredId ? prevIds.indexOf(preferredId) : -1;
    if (preferredIdx >= 0 && currentStepIds.length > 0) {
      for (let offset = 1; offset < prevIds.length; offset += 1) {
        const forwardId = prevIds[preferredIdx + offset];
        if (forwardId) {
          const candidate = stepRefs.current.get(forwardId) ?? null;
          if (isVisibleFocusTarget(candidate)) return candidate;
        }
        const backwardId = prevIds[preferredIdx - offset];
        if (backwardId) {
          const candidate = stepRefs.current.get(backwardId) ?? null;
          if (isVisibleFocusTarget(candidate)) return candidate;
        }
      }
    }

    for (const id of currentStepIds) {
      const candidate = stepRefs.current.get(id) ?? null;
      if (isVisibleFocusTarget(candidate)) return candidate;
    }

    return isVisibleFocusTarget(emptyStateRef.current)
      ? emptyStateRef.current
      : null;
  };

  useIsomorphicLayoutEffect(() => {
    for (const [id, el] of stepRefs.current) {
      if (!el.isConnected || !steps.some((step) => step.id === id)) {
        stepRefs.current.delete(id);
      }
    }
    for (const [id, el] of closeRefs.current) {
      if (!el.isConnected || !steps.some((step) => step.id === id)) {
        closeRefs.current.delete(id);
      }
    }

    const nextSelectedId = activeSelectedStep?.id ?? null;

    if (
      nextSelectedId !== null &&
      pendingRevealStepIdRef.current === nextSelectedId
    ) {
      pendingRevealStepIdRef.current = null;
      restoreFocusStepIdRef.current = null;
      ensureStepAndCloseInView(
        stepRefs.current.get(nextSelectedId) ?? null,
        closeRefs.current.get(nextSelectedId) ?? null,
      );
    } else if (nextSelectedId === null && restoreFocusStepIdRef.current !== null) {
      const restoreId = restoreFocusStepIdRef.current;
      restoreFocusStepIdRef.current = null;
      pendingRevealStepIdRef.current = null;
      const target = findRecoveryTarget(restoreId);
      if (target) {
        if (target.dataset.stepId) {
          setFocusedStepId(target.dataset.stepId);
        }
        if (getActiveElement(target) !== target) {
          target.focus({ preventScroll: true });
        }
        if (typeof target.scrollIntoView === "function") {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }
    } else if (focusBeforeCommit.inside && rootRef.current) {
      const currentActive = getActiveElement(rootRef.current);
      const focusStillInside =
        currentActive instanceof HTMLElement &&
        rootRef.current.contains(currentActive);
      if (!focusStillInside) {
        const target = findRecoveryTarget(focusBeforeCommit.stepId);
        if (target) {
          if (target.dataset.stepId) {
            setFocusedStepId(target.dataset.stepId);
          }
          target.focus({ preventScroll: true });
        }
      }
    }

    prevStepIdsRef.current = currentStepIds;
  });

  const commitOpenChange = (
    step: AgentTrailResolvedStep,
    nextOpen: boolean,
  ) => {
    const nextId = nextOpen
      ? step.id
      : activeSelectedId === step.id
        ? null
        : activeSelectedId;
    if (nextOpen) {
      restoreFocusStepIdRef.current = null;
      pendingRevealStepIdRef.current = step.id;
    } else {
      pendingRevealStepIdRef.current = null;
    }
    if (!isControlled) {
      setUncontrolledId(nextId);
    }
    if (nextId !== activeSelectedId) {
      const nextStep = nextId
        ? (steps.find((entry) => entry.id === nextId) ?? null)
        : null;
      onSelect?.(nextStep);
    }
  };

  const closeStep = (step: AgentTrailResolvedStep) => {
    setFocusedStepId(step.id);
    pendingRevealStepIdRef.current = null;
    restoreFocusStepIdRef.current = shouldRestoreFocusOnClose(rootRef.current)
      ? step.id
      : null;
    commitOpenChange(step, false);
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
    }
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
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

  const handleStepKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    step: AgentTrailResolvedStep,
    isOpen: boolean,
  ) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) {
        closeStep(step);
      }
    }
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
            ref={emptyStateRef}
            tabIndex={-1}
            data-slot="trail-empty"
            className="m-0 min-w-0 scroll-my-3 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-muted-foreground [overflow-wrap:anywhere] focus:[outline:2px_solid_var(--foreground)] focus:outline-offset-2 forced-colors:focus:[outline:2px_solid_Highlight] forced-colors:focus:outline-offset-2"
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
                        onKeyDown={(event) =>
                          handleStepKeyDown(event, step, isOpen)
                        }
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
                                {
                                  label: "Time",
                                  slot: "trail-detail-time",
                                  value: step.at ?? TIME_NOT_RECORDED_TEXT,
                                  mono: step.at !== undefined,
                                },
                                {
                                  label: "Outcome",
                                  slot: "trail-detail-outcome",
                                  value: step.outcomeLabel,
                                  mono: false,
                                },
                                {
                                  label: "Duration",
                                  slot: "trail-detail-duration",
                                  value:
                                    step.duration ?? DURATION_NOT_RECORDED_TEXT,
                                  mono: step.duration !== undefined,
                                },
                                {
                                  label: "Snapshot",
                                  slot: "trail-detail-snapshot",
                                  value: snapshotAt,
                                  mono: true,
                                },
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

                            <p
                              data-slot="trail-detail-note"
                              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                            >
                              {RECORDED_STEPS_NOTE_TEXT}
                            </p>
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
