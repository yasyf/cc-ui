import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  AGENT_STATUS,
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";
import {
  NO_OUTCOME_RECORDED_TEXT,
  formatClockTime,
  formatDurationSec,
} from "../agent-timing/index.tsx";

export { NO_OUTCOME_RECORDED_TEXT };

export const DEFAULT_TITLE_TEXT = "Agent finder";
export const EMPTY_STEPS_TEXT = "No run steps recorded in this run.";
export const EMPTY_FOLDER_TEXT = "No tool calls recorded in this step.";
export const NO_DURATION_RECORDED_TEXT = "No duration recorded";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const UNKNOWN_OUTCOME_TEXT = "Unknown";
export const NO_ARGUMENTS_TEXT = "No cleaned arguments recorded.";
export const OUTPUT_NOT_KEPT_TEXT = "Output not kept.";
export const NO_SELECTION_TEXT = "Select a call to quick preview.";

export type AgentFinderOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped"
  | "unknown";

export interface AgentFinderArgument {
  name: string;
  value: string;
}

export interface AgentFinderCall {
  id: string;
  tool: string;
  runLabel?: string | null;
  startedAtSec?: number | null;
  durationSec?: number | null;
  outcome?: AgentFinderOutcome | null;
  summary?: string | null;
  cleanedArguments?: readonly AgentFinderArgument[] | null;
}

export interface AgentFinderStep {
  id: string;
  label: string;
  status?: AgentStatus | null;
  summary?: string | null;
  calls?: readonly AgentFinderCall[] | null;
}

export interface AgentFinderResolvedCall {
  id: string;
  stepId: string;
  tool: string;
  runLabel: string;
  startedAtSec?: number;
  startedAtLabel: string;
  durationSec?: number;
  durationLabel: string;
  outcome?: AgentFinderOutcome;
  outcomeLabel: string;
  outcomeStatus: AgentStatus;
  summary?: string;
  cleanedArguments: readonly AgentFinderArgument[];
}

export interface AgentFinderResolvedStep {
  id: string;
  label: string;
  status?: AgentStatus;
  summary?: string;
  calls: readonly AgentFinderResolvedCall[];
}

export interface AgentFinderSummary {
  stepCount: number;
  callCount: number;
  emptyStepCount: number;
  failedCallCount: number;
}

export interface AgentFinderModel {
  title?: string;
  runLabel: string;
  description?: string;
  ariaLabel: string;
  steps: readonly AgentFinderResolvedStep[];
  summary: AgentFinderSummary;
}

export interface AgentFinderInitialState {
  activeStepId: string | null;
  selectedCallId: string | null;
  previewOpen: boolean;
  mobilePane: "steps" | "calls";
}

export interface AgentFinderProps {
  title?: string;
  runLabel: string;
  description?: string;
  ariaLabel?: string;
  steps: readonly AgentFinderStep[];
  defaultStepId?: string | null;
  defaultCallId?: string | null;
  defaultPreviewOpen?: boolean;
  onStepChange?: (step: AgentFinderResolvedStep | null) => void;
  onSelectCall?: (
    call: AgentFinderResolvedCall | null,
    step: AgentFinderResolvedStep | null,
  ) => void;
  onPreviewChange?: (
    open: boolean,
    call: AgentFinderResolvedCall | null,
  ) => void;
  className?: string;
}

const OUTCOME_META: Record<
  AgentFinderOutcome,
  { label: string; status: AgentStatus }
> = {
  succeeded: { label: "Succeeded", status: "done" },
  failed: { label: "Failed", status: "failed" },
  running: { label: "Running", status: "running" },
  blocked: { label: "Blocked", status: "blocked" },
  stopped: { label: "Stopped", status: "stopped" },
  unknown: { label: UNKNOWN_OUTCOME_TEXT, status: "idle" },
};

const VALID_OUTCOMES = new Set<string>(Object.keys(OUTCOME_META));
const VALID_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

const CONTROL_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]";

const ACTIVE_FORCED_CUE_CLASS =
  "forced-colors:underline forced-colors:decoration-2 forced-colors:underline-offset-4";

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
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be single-line text without control or bidi characters`,
    );
  }
  if (required && value.trim().length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
}

function assertOptionalDisplaySafeText(
  value: unknown,
  field: string,
): void {
  if (value === undefined || value === null) return;
  assertDisplaySafeText(value, field, false);
}

function formatCountLabel(
  count: number,
  singular: string,
  plural: string,
): string {
  return count === 1 ? `1 ${singular}` : `${count} ${plural}`;
}

export function validateAgentFinderProps(props: AgentFinderProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("AgentFinder props must be an object");
  }

  assertOptionalDisplaySafeText(props.title, "AgentFinder title");
  assertDisplaySafeText(props.runLabel, "AgentFinder runLabel", true);
  assertOptionalDisplaySafeText(props.description, "AgentFinder description");
  assertOptionalDisplaySafeText(props.ariaLabel, "AgentFinder ariaLabel");
  assertOptionalDisplaySafeText(props.defaultStepId, "AgentFinder defaultStepId");
  assertOptionalDisplaySafeText(props.defaultCallId, "AgentFinder defaultCallId");

  if (
    props.defaultPreviewOpen !== undefined &&
    typeof props.defaultPreviewOpen !== "boolean"
  ) {
    throw new TypeError("AgentFinder defaultPreviewOpen must be a boolean");
  }

  if (!Array.isArray(props.steps)) {
    throw new TypeError("AgentFinder steps must be an array");
  }

  const seenStepIds = new Set<string>();
  const seenCallIds = new Set<string>();

  for (let i = 0; i < props.steps.length; i++) {
    const step = props.steps[i];
    const stepPrefix = `AgentFinder steps[${i}]`;
    if (!step || typeof step !== "object") {
      throw new TypeError(`${stepPrefix} must be an object`);
    }
    assertDisplaySafeText(step.id, `${stepPrefix}.id`, true);
    const trimmedStepId = step.id.trim();
    if (seenStepIds.has(trimmedStepId)) {
      throw new TypeError(
        `AgentFinder duplicate step id "${trimmedStepId}"`,
      );
    }
    seenStepIds.add(trimmedStepId);

    assertDisplaySafeText(step.label, `${stepPrefix}.label`, true);
    assertOptionalDisplaySafeText(step.summary, `${stepPrefix}.summary`);

    if (step.status !== undefined && step.status !== null) {
      if (typeof step.status !== "string" || !VALID_STATUSES.has(step.status)) {
        throw new TypeError(
          `${stepPrefix}.status has invalid value "${String(step.status)}"`,
        );
      }
    }

    if (step.calls !== undefined && step.calls !== null) {
      if (!Array.isArray(step.calls)) {
        throw new TypeError(`${stepPrefix}.calls must be an array`);
      }

      for (let j = 0; j < step.calls.length; j++) {
        const call = step.calls[j];
        const callPrefix = `${stepPrefix}.calls[${j}]`;
        if (!call || typeof call !== "object") {
          throw new TypeError(`${callPrefix} must be an object`);
        }

        assertDisplaySafeText(call.id, `${callPrefix}.id`, true);
        const trimmedCallId = call.id.trim();
        if (seenCallIds.has(trimmedCallId)) {
          throw new TypeError(
            `AgentFinder duplicate call id "${trimmedCallId}"`,
          );
        }
        seenCallIds.add(trimmedCallId);

        assertDisplaySafeText(call.tool, `${callPrefix}.tool`, true);
        assertOptionalDisplaySafeText(call.runLabel, `${callPrefix}.runLabel`);
        assertOptionalDisplaySafeText(call.summary, `${callPrefix}.summary`);

        if (call.startedAtSec !== undefined && call.startedAtSec !== null) {
          if (
            typeof call.startedAtSec !== "number" ||
            !Number.isFinite(call.startedAtSec) ||
            call.startedAtSec < 0
          ) {
            throw new TypeError(
              `${callPrefix}.startedAtSec must be a non-negative finite number`,
            );
          }
        }

        if (call.durationSec !== undefined && call.durationSec !== null) {
          if (
            typeof call.durationSec !== "number" ||
            !Number.isFinite(call.durationSec) ||
            call.durationSec < 0
          ) {
            throw new TypeError(
              `${callPrefix}.durationSec must be a non-negative finite number`,
            );
          }
        }

        if (call.outcome !== undefined && call.outcome !== null) {
          if (
            typeof call.outcome !== "string" ||
            !VALID_OUTCOMES.has(call.outcome)
          ) {
            throw new TypeError(
              `${callPrefix}.outcome has invalid value "${String(call.outcome)}"`,
            );
          }
        }

        if (
          call.cleanedArguments !== undefined &&
          call.cleanedArguments !== null
        ) {
          if (!Array.isArray(call.cleanedArguments)) {
            throw new TypeError(
              `${callPrefix}.cleanedArguments must be an array`,
            );
          }
          for (let k = 0; k < call.cleanedArguments.length; k++) {
            const arg = call.cleanedArguments[k];
            const argPrefix = `${callPrefix}.cleanedArguments[${k}]`;
            if (!arg || typeof arg !== "object") {
              throw new TypeError(`${argPrefix} must be an object`);
            }
            assertDisplaySafeText(arg.name, `${argPrefix}.name`, true);
            assertDisplaySafeText(arg.value, `${argPrefix}.value`, false);
          }
        }
      }
    }
  }
}

export function buildAgentFinderModel(
  props: AgentFinderProps,
): AgentFinderModel {
  validateAgentFinderProps(props);

  const runLabel = props.runLabel.trim();
  const title =
    props.title === undefined
      ? DEFAULT_TITLE_TEXT
      : normalizeOptionalText(props.title);
  const description = normalizeOptionalText(props.description);
  const ariaLabel =
    normalizeOptionalText(props.ariaLabel) ??
    `${title ?? DEFAULT_TITLE_TEXT} · ${runLabel}`;

  let callCount = 0;
  let emptyStepCount = 0;
  let failedCallCount = 0;

  const steps: AgentFinderResolvedStep[] = props.steps.map((step) => {
    const stepId = step.id.trim();
    const rawCalls = step.calls ?? [];
    if (rawCalls.length === 0) {
      emptyStepCount++;
    }

    const calls: AgentFinderResolvedCall[] = rawCalls.map((call) => {
      callCount++;
      const outcome = call.outcome ?? undefined;
      if (outcome === "failed") {
        failedCallCount++;
      }
      const outcomeMeta = outcome ? OUTCOME_META[outcome] : null;
      const startedAtSec =
        typeof call.startedAtSec === "number" ? call.startedAtSec : undefined;
      const durationSec =
        typeof call.durationSec === "number" ? call.durationSec : undefined;

      const cleanedArguments: AgentFinderArgument[] = (
        call.cleanedArguments ?? []
      ).map((arg) => ({
        name: arg.name.trim(),
        value: arg.value,
      }));

      return {
        id: call.id.trim(),
        stepId,
        tool: call.tool.trim(),
        runLabel: normalizeOptionalText(call.runLabel) ?? runLabel,
        startedAtSec,
        startedAtLabel:
          startedAtSec !== undefined
            ? formatClockTime(startedAtSec)
            : TIME_NOT_RECORDED_TEXT,
        durationSec,
        durationLabel:
          durationSec !== undefined
            ? formatDurationSec(durationSec)
            : NO_DURATION_RECORDED_TEXT,
        outcome,
        outcomeLabel: outcomeMeta?.label ?? NO_OUTCOME_RECORDED_TEXT,
        outcomeStatus: outcomeMeta?.status ?? "idle",
        summary: normalizeOptionalText(call.summary),
        cleanedArguments,
      };
    });

    return {
      id: stepId,
      label: step.label.trim(),
      status: step.status ?? undefined,
      summary: normalizeOptionalText(step.summary),
      calls,
    };
  });

  return {
    title,
    runLabel,
    description,
    ariaLabel,
    steps,
    summary: {
      stepCount: steps.length,
      callCount,
      emptyStepCount,
      failedCallCount,
    },
  };
}

export function findCallStepId(
  steps: readonly AgentFinderResolvedStep[],
  callId: string | null | undefined,
): string | null {
  const normalized = normalizeSelectionId(callId);
  if (!normalized) return null;
  for (const step of steps) {
    if (step.calls.some((call) => call.id === normalized)) {
      return step.id;
    }
  }
  return null;
}

export function resolveInitialFinderState(
  model: AgentFinderModel,
  options?: {
    defaultStepId?: string | null;
    defaultCallId?: string | null;
    defaultPreviewOpen?: boolean;
  },
): AgentFinderInitialState {
  if (model.steps.length === 0) {
    return {
      activeStepId: null,
      selectedCallId: null,
      previewOpen: false,
      mobilePane: "steps",
    };
  }

  const requestedCallId = normalizeSelectionId(options?.defaultCallId);
  const callOwnerStepId = findCallStepId(model.steps, requestedCallId);
  if (requestedCallId && callOwnerStepId) {
    return {
      activeStepId: callOwnerStepId,
      selectedCallId: requestedCallId,
      previewOpen: Boolean(options?.defaultPreviewOpen),
      mobilePane: "calls",
    };
  }

  const requestedStepId = normalizeSelectionId(options?.defaultStepId);
  const matchedStep = requestedStepId
    ? model.steps.find((step) => step.id === requestedStepId)
    : undefined;
  const activeStep = matchedStep ?? model.steps[0]!;
  const firstCallId = activeStep.calls[0]?.id ?? null;
  const previewOpen = Boolean(options?.defaultPreviewOpen && firstCallId);

  return {
    activeStepId: activeStep.id,
    selectedCallId: firstCallId,
    previewOpen,
    mobilePane:
      previewOpen || (matchedStep !== undefined && requestedStepId !== null)
        ? "calls"
        : "steps",
  };
}

function getRootActiveElement(node: Element | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if (root && "activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return node.ownerDocument?.activeElement ?? null;
}

function hasFocusOutsideContainer(container: HTMLElement | null): boolean {
  if (!container) return false;
  const active = getRootActiveElement(container);
  if (!active) return false;
  const doc = container.ownerDocument;
  if (active === doc.body || active === doc.documentElement) return false;
  return !container.contains(active);
}

function FolderIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
    >
      {open ? (
        <>
          <path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.8l1.3 1.5H12.5A1.5 1.5 0 0 1 14 6v1H3.2L2 12.5V4.5Z" />
          <path d="M2 12.5 3.3 7h11.1l-1.2 5.5a1 1 0 0 1-1 .8H3a1 1 0 0 1-1-.8Z" />
        </>
      ) : (
        <path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.8l1.3 1.5H12.5A1.5 1.5 0 0 1 14 6v6a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 12V4.5Z" />
      )}
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 size-4 shrink-0 text-muted-foreground"
    >
      <path d="M4 2.25h5.25L12.5 5.5v8.25a.75.75 0 0 1-.75.75h-7.5a.75.75 0 0 1-.75-.75V3a.75.75 0 0 1 .75-.75Z" />
      <path d="M9 2.5v3.25h3.25" />
      <path d="M5.75 8.5h4.5M5.75 11h3" />
    </svg>
  );
}

function PreviewIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d="M1.75 8s2.25-4 6.25-4 6.25 4 6.25 4-2.25 4-6.25 4-6.25-4-6.25-4Z" />
      <circle cx="8" cy="8" r="1.75" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5 shrink-0"
    >
      <path d="M10 3.5 5.5 8 10 12.5" />
    </svg>
  );
}

export function AgentFinder(props: AgentFinderProps) {
  const model = buildAgentFinderModel(props);
  const initial = React.useMemo(
    () =>
      resolveInitialFinderState(model, {
        defaultStepId: props.defaultStepId,
        defaultCallId: props.defaultCallId,
        defaultPreviewOpen: props.defaultPreviewOpen,
      }),
    // Read defaults on mount only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [activeStepId, setActiveStepId] = React.useState<string | null>(
    initial.activeStepId,
  );
  const [selectedCallId, setSelectedCallId] = React.useState<string | null>(
    initial.selectedCallId,
  );
  const [previewOpen, setPreviewOpen] = React.useState<boolean>(
    initial.previewOpen,
  );
  const [mobilePane, setMobilePane] = React.useState<"steps" | "calls">(
    initial.mobilePane,
  );
  const [announcement, setAnnouncement] = React.useState<string>("");

  const lastCallByStepRef = React.useRef<Map<string, string>>(new Map());
  const lastCallClickRef = React.useRef<{ id: string; count: number }>({
    id: "",
    count: 0,
  });
  if (
    initial.activeStepId &&
    initial.selectedCallId &&
    !lastCallByStepRef.current.has(initial.activeStepId)
  ) {
    lastCallByStepRef.current.set(initial.activeStepId, initial.selectedCallId);
  }

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const stepButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const callButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const emptyFolderRef = React.useRef<HTMLParagraphElement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement | null>(null);

  const pendingFocusRef = React.useRef<
    | { kind: "step"; id: string }
    | { kind: "call"; id: string; preventScroll: boolean }
    | { kind: "call-if-step-hidden"; stepId: string; callId: string | null }
    | { kind: "empty-folder" }
    | { kind: "preview-close" }
    | null
  >(null);

  const previewHeadingId = React.useId();
  const previewDescId = React.useId();
  const stepsHeadingId = React.useId();
  const callsHeadingId = React.useId();

  // Reconcile state if steps prop changes dynamically.
  const activeStep = React.useMemo(
    () =>
      model.steps.find((step) => step.id === activeStepId) ??
      model.steps[0] ??
      null,
    [model.steps, activeStepId],
  );

  const activeCalls = activeStep?.calls ?? [];

  const selectedCall = React.useMemo(() => {
    if (!activeStep) return null;
    if (selectedCallId) {
      const found = activeStep.calls.find((call) => call.id === selectedCallId);
      if (found) return found;
    }
    return activeStep.calls[0] ?? null;
  }, [activeStep, selectedCallId]);

  const effectivePreviewOpen = Boolean(previewOpen && selectedCall && activeStep);

  const selectedCallIndex = React.useMemo(() => {
    if (!selectedCall) return -1;
    return activeCalls.findIndex((call) => call.id === selectedCall.id);
  }, [activeCalls, selectedCall]);

  useIsomorphicLayoutEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;

    if (pending.kind === "preview-close") {
      closeButtonRef.current?.focus({ preventScroll: true });
      return;
    }
    if (pending.kind === "call") {
      const btn = callButtonRefs.current.get(pending.id);
      if (btn?.isConnected) {
        btn.focus({ preventScroll: pending.preventScroll });
      }
      return;
    }
    if (pending.kind === "step") {
      const btn = stepButtonRefs.current.get(pending.id);
      if (btn?.isConnected) {
        btn.focus({ preventScroll: true });
      }
      return;
    }
    if (pending.kind === "empty-folder") {
      emptyFolderRef.current?.focus({ preventScroll: true });
      return;
    }
    if (pending.kind === "call-if-step-hidden") {
      const stepBtn = stepButtonRefs.current.get(pending.stepId);
      const stepHidden =
        !stepBtn || !stepBtn.isConnected || stepBtn.getBoundingClientRect().width === 0;
      if (stepHidden) {
        if (pending.callId) {
          const callBtn = callButtonRefs.current.get(pending.callId);
          callBtn?.focus({ preventScroll: true });
        } else {
          emptyFolderRef.current?.focus({ preventScroll: true });
        }
      }
    }
  });

  const rememberCallForStep = (stepId: string, callId: string | null) => {
    if (callId) {
      lastCallByStepRef.current.set(stepId, callId);
    }
  };

  const resolveCallForStep = (step: AgentFinderResolvedStep): AgentFinderResolvedCall | null => {
    const rememberedId = lastCallByStepRef.current.get(step.id);
    if (rememberedId) {
      const remembered = step.calls.find((c) => c.id === rememberedId);
      if (remembered) return remembered;
    }
    return step.calls[0] ?? null;
  };

  const activateStep = (
    step: AgentFinderResolvedStep,
    options?: {
      openMobileCalls?: boolean;
      focusTarget?: "step" | "call" | "call-if-step-hidden";
      announce?: boolean;
    },
  ) => {
    lastCallClickRef.current = { id: "", count: 0 };
    const nextCall = resolveCallForStep(step);
    const stepChanged = activeStep?.id !== step.id;
    const callChanged = selectedCall?.id !== (nextCall?.id ?? null);

    setActiveStepId(step.id);
    setSelectedCallId(nextCall?.id ?? null);
    rememberCallForStep(step.id, nextCall?.id ?? null);
    if (effectivePreviewOpen) {
      setPreviewOpen(false);
      props.onPreviewChange?.(false, null);
    }
    if (options?.openMobileCalls) {
      setMobilePane("calls");
    }

    if (options?.focusTarget === "call") {
      pendingFocusRef.current = nextCall
        ? { kind: "call", id: nextCall.id, preventScroll: false }
        : { kind: "empty-folder" };
    } else if (options?.focusTarget === "call-if-step-hidden") {
      pendingFocusRef.current = {
        kind: "call-if-step-hidden",
        stepId: step.id,
        callId: nextCall?.id ?? null,
      };
    } else if (options?.focusTarget === "step") {
      pendingFocusRef.current = { kind: "step", id: step.id };
    }

    if (options?.announce !== false) {
      setAnnouncement(
        `Opened folder ${step.label}, ${formatCountLabel(step.calls.length, "call", "calls")}.`,
      );
    }
    if (stepChanged) {
      props.onStepChange?.(step);
    }
    if (callChanged) {
      props.onSelectCall?.(nextCall, step);
    }
  };

  const selectCall = (
    call: AgentFinderResolvedCall,
    options?: { focus?: boolean },
  ) => {
    if (!activeStep) return;
    const changed = selectedCall?.id !== call.id;
    setSelectedCallId(call.id);
    rememberCallForStep(activeStep.id, call.id);
    if (options?.focus) {
      pendingFocusRef.current = {
        kind: "call",
        id: call.id,
        preventScroll: false,
      };
    }
    if (changed) {
      props.onSelectCall?.(call, activeStep);
    }
  };

  const openPreviewForCall = (call: AgentFinderResolvedCall) => {
    if (!activeStep) return;
    lastCallClickRef.current = { id: "", count: 0 };
    const callChanged = selectedCall?.id !== call.id;
    setSelectedCallId(call.id);
    rememberCallForStep(activeStep.id, call.id);
    setMobilePane("calls");
    setPreviewOpen(true);
    pendingFocusRef.current = { kind: "preview-close" };
    setAnnouncement(`Opened quick preview for ${call.tool}.`);
    if (callChanged) {
      props.onSelectCall?.(call, activeStep);
    }
    if (!effectivePreviewOpen) {
      props.onPreviewChange?.(true, call);
    }
  };

  const closePreview = React.useCallback(() => {
    if (!effectivePreviewOpen) return;
    lastCallClickRef.current = { id: "", count: 0 };
    const closingCall = selectedCall;
    const outsideFocused = hasFocusOutsideContainer(rootRef.current);
    setPreviewOpen(false);
    if (!outsideFocused && closingCall) {
      pendingFocusRef.current = {
        kind: "call",
        id: closingCall.id,
        preventScroll: true,
      };
    }
    if (closingCall) {
      setAnnouncement(`Closed quick preview for ${closingCall.tool}.`);
    }
    props.onPreviewChange?.(false, closingCall);
  }, [effectivePreviewOpen, selectedCall, props.onPreviewChange]);

  React.useEffect(() => {
    if (!effectivePreviewOpen) return;
    const doc = rootRef.current?.ownerDocument;
    if (!doc) return;
    const onDocKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      closePreview();
    };
    doc.addEventListener("keydown", onDocKeyDown);
    return () => {
      doc.removeEventListener("keydown", onDocKeyDown);
    };
  }, [effectivePreviewOpen, closePreview]);

  const stepPreviewBy = (delta: -1 | 1) => {
    if (!activeStep || selectedCallIndex < 0) return;
    const nextIndex = selectedCallIndex + delta;
    if (nextIndex < 0 || nextIndex >= activeCalls.length) return;
    const nextCall = activeCalls[nextIndex]!;
    setSelectedCallId(nextCall.id);
    rememberCallForStep(activeStep.id, nextCall.id);
    if (
      (delta === -1 && nextIndex === 0) ||
      (delta === 1 && nextIndex === activeCalls.length - 1)
    ) {
      pendingFocusRef.current = { kind: "preview-close" };
    }
    setAnnouncement(
      `Quick preview: ${nextCall.tool}, call ${nextIndex + 1} of ${activeCalls.length}.`,
    );
    props.onSelectCall?.(nextCall, activeStep);
    props.onPreviewChange?.(true, nextCall);
  };

  const returnToStepsPane = () => {
    lastCallClickRef.current = { id: "", count: 0 };
    setMobilePane("steps");
    if (activeStep) {
      pendingFocusRef.current = { kind: "step", id: activeStep.id };
      setAnnouncement(`Returned to run steps. Active folder ${activeStep.label}.`);
    }
  };

  const handleStepKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    stepIndex: number,
    step: AgentFinderResolvedStep,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      activateStep(step, {
        openMobileCalls: true,
        focusTarget: "call",
      });
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      activateStep(step, {
        openMobileCalls: true,
        focusTarget: "call",
      });
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(model.steps.length - 1, stepIndex + 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(0, stepIndex - 1);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = model.steps.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetStep = model.steps[nextIndex];
      if (targetStep) {
        activateStep(targetStep, {
          openMobileCalls: false,
          focusTarget: "step",
          announce: false,
        });
      }
    }
  };

  const handleCallKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    callIndex: number,
    call: AgentFinderResolvedCall,
  ) => {
    if (event.key === " " || event.key === "Enter") {
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      openPreviewForCall(call);
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "Backspace") {
      event.preventDefault();
      returnToStepsPane();
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(activeCalls.length - 1, callIndex + 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(0, callIndex - 1);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = activeCalls.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetCall = activeCalls[nextIndex];
      if (targetCall) {
        selectCall(targetCall, { focus: true });
      }
    }
  };

  const handleDialogKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      closePreview();
      return;
    }

    if (event.key === "Tab" && dialogRef.current) {
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = getRootActiveElement(dialogRef.current);

      if (event.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (active === last || !dialogRef.current.contains(active)) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    }
  };

  const hasSteps = model.steps.length > 0;
  const stepSummaryLabel = formatCountLabel(
    model.summary.stepCount,
    "folder",
    "folders",
  );
  const callSummaryLabel = formatCountLabel(
    model.summary.callCount,
    "call",
    "calls",
  );

  return (
    <div
      ref={rootRef}
      data-slot="agent-finder-root"
      className={cn("min-w-0", props.className)}
    >
      <AgentPieceCard
        piece="agent-finder"
        title={model.title}
        description={model.description}
        ariaLabel={model.ariaLabel}
        contentClassName="flex flex-col gap-3 px-4 sm:px-6"
      >
        <div
          data-slot="finder-bar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2"
        >
          <nav
            aria-label="Finder path"
            data-slot="finder-breadcrumb"
            className="flex min-w-0 flex-wrap items-center gap-1.5"
          >
            {mobilePane === "calls" && hasSteps ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                data-finder-back=""
                onClick={returnToStepsPane}
                className={cn(CONTROL_BUTTON_CLASS, "md:hidden")}
              >
                <BackIcon />
                <span>Steps</span>
              </Button>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              data-finder-root=""
              onClick={returnToStepsPane}
              className={cn(
                CONTROL_BUTTON_CLASS,
                "px-2.5! font-medium text-foreground",
              )}
            >
              <FolderIcon open={mobilePane === "steps"} />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {model.runLabel}
              </span>
            </Button>

            {activeStep ? (
              <span
                data-slot="finder-path-step"
                className={cn(
                  "min-w-0 items-center gap-1.5 text-sm text-muted-foreground",
                  mobilePane === "calls" ? "inline-flex" : "hidden md:inline-flex",
                )}
              >
                <span aria-hidden="true">/</span>
                <span className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                  {activeStep.label}
                </span>
              </span>
            ) : null}
          </nav>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              data-slot="finder-summary-badge"
              className="whitespace-normal text-left"
            >
              {`${stepSummaryLabel} · ${callSummaryLabel}`}
            </Badge>

            <Button
              type="button"
              variant={selectedCall ? "default" : "outline"}
              size="sm"
              disabled={!selectedCall}
              aria-haspopup="dialog"
              aria-expanded={effectivePreviewOpen}
              data-finder-preview-trigger=""
              onClick={() => {
                if (selectedCall) {
                  openPreviewForCall(selectedCall);
                }
              }}
              className={cn(
                CONTROL_BUTTON_CLASS,
                "gap-1.5",
                mobilePane === "steps" && "hidden md:inline-flex",
              )}
            >
              <PreviewIcon />
              <span>Quick preview</span>
              <kbd className="hidden rounded border border-current/25 px-1.5 py-0.5 font-mono text-[11px] leading-none opacity-80 sm:inline-flex">
                Space
              </kbd>
            </Button>
          </div>
        </div>

        {!hasSteps ? (
          <p
            data-slot="finder-empty-run"
            className="m-0 rounded-lg border border-dashed px-4 py-6 text-sm text-muted-foreground"
          >
            {EMPTY_STEPS_TEXT}
          </p>
        ) : (
          <div
            data-slot="finder-browser"
            className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.35fr)]"
          >
            <section
              aria-labelledby={stepsHeadingId}
              data-slot="finder-steps-pane"
              className={cn(
                "min-w-0 flex-col gap-2 rounded-lg border bg-card p-3",
                mobilePane === "calls" ? "hidden md:flex" : "flex",
              )}
            >
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b pb-2">
                <h2
                  id={stepsHeadingId}
                  className="m-0 text-xs font-semibold tracking-wide text-muted-foreground uppercase"
                >
                  Run steps
                </h2>
                <Badge variant="outline" size="compact">
                  {stepSummaryLabel}
                </Badge>
              </div>

              <ul
                data-slot="finder-steps-list"
                className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
              >
                {model.steps.map((step, index) => {
                  const isActive = activeStep?.id === step.id;
                  const stepCallLabel = formatCountLabel(
                    step.calls.length,
                    "call",
                    "calls",
                  );

                  return (
                    <li key={step.id} className="min-w-0">
                      <Button
                        ref={(node) => {
                          if (node) stepButtonRefs.current.set(step.id, node);
                          else stepButtonRefs.current.delete(step.id);
                        }}
                        type="button"
                        variant="ghost"
                        tabIndex={isActive ? 0 : -1}
                        aria-current={isActive ? "true" : undefined}
                        data-finder-step={step.id}
                        data-active={isActive ? "true" : "false"}
                        onClick={() =>
                          activateStep(step, {
                            openMobileCalls: true,
                            focusTarget: "call-if-step-hidden",
                          })
                        }
                        onKeyDown={(event) =>
                          handleStepKeyDown(event, index, step)
                        }
                        className={cn(
                          "h-auto! min-h-11 w-full max-w-full shrink! items-start justify-between gap-2 rounded-lg border px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere] cursor-pointer",
                          isActive
                            ? cn(
                                "border-primary/40 bg-accent/60 text-accent-foreground hover:bg-accent/70",
                                ACTIVE_FORCED_CUE_CLASS,
                              )
                            : "border-transparent hover:border-border hover:bg-accent/35",
                        )}
                      >
                        <span className="flex min-w-0 flex-1 items-start gap-2.5">
                          <FolderIcon open={isActive} />
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="min-w-0 text-sm font-medium leading-snug text-foreground [overflow-wrap:anywhere]">
                              {step.label}
                            </span>
                            {step.summary ? (
                              <span className="min-w-0 text-xs font-normal leading-snug text-muted-foreground [overflow-wrap:anywhere]">
                                {step.summary}
                              </span>
                            ) : null}
                            <span className="flex min-w-0 flex-wrap items-center gap-1.5 pt-0.5">
                              <Badge variant="outline" size="compact">
                                {stepCallLabel}
                              </Badge>
                              {step.status ? (
                                <AgentStatusBadge
                                  status={step.status}
                                  slot="finder-step-status"
                                />
                              ) : null}
                            </span>
                          </span>
                        </span>
                        <span className="mt-0.5 shrink-0 text-muted-foreground">
                          <AgentChevron open={false} direction="right" />
                        </span>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section
              aria-labelledby={callsHeadingId}
              data-slot="finder-calls-pane"
              className={cn(
                "min-w-0 flex-col gap-2 rounded-lg border bg-card p-3",
                mobilePane === "steps" ? "hidden md:flex" : "flex",
              )}
            >
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b pb-2">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h2
                    id={callsHeadingId}
                    className="m-0 min-w-0 text-xs font-semibold tracking-wide text-muted-foreground uppercase [overflow-wrap:anywhere]"
                  >
                    {activeStep ? `Calls in ${activeStep.label}` : "Tool calls"}
                  </h2>
                  {activeStep?.summary ? (
                    <p className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
                      {activeStep.summary}
                    </p>
                  ) : null}
                </div>
                <Badge variant="outline" size="compact">
                  {formatCountLabel(activeCalls.length, "document", "documents")}
                </Badge>
              </div>

              {activeCalls.length === 0 ? (
                <p
                  ref={emptyFolderRef}
                  tabIndex={-1}
                  data-slot="finder-empty-folder"
                  className="m-0 rounded-lg border border-dashed px-4 py-6 text-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {EMPTY_FOLDER_TEXT}
                </p>
              ) : (
                <ul
                  data-slot="finder-calls-list"
                  className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
                >
                  {activeCalls.map((call, index) => {
                    const isSelected = selectedCall?.id === call.id;
                    const argsLabel =
                      call.cleanedArguments.length === 0
                        ? "No args"
                        : formatCountLabel(
                            call.cleanedArguments.length,
                            "arg",
                            "args",
                          );

                    return (
                      <li key={call.id} className="min-w-0">
                        <Button
                          ref={(node) => {
                            if (node) callButtonRefs.current.set(call.id, node);
                            else callButtonRefs.current.delete(call.id);
                          }}
                          type="button"
                          variant="ghost"
                          tabIndex={isSelected ? 0 : -1}
                          aria-pressed={isSelected}
                          data-finder-call={call.id}
                          data-selected={isSelected ? "true" : "false"}
                          onClick={() => {
                            lastCallClickRef.current = {
                              id: call.id,
                              count:
                                lastCallClickRef.current.id === call.id
                                  ? lastCallClickRef.current.count + 1
                                  : 1,
                            };
                            selectCall(call);
                          }}
                          onDoubleClick={() => {
                            if (
                              lastCallClickRef.current.id === call.id &&
                              lastCallClickRef.current.count >= 2
                            ) {
                              openPreviewForCall(call);
                            }
                          }}
                          onKeyDown={(event) =>
                            handleCallKeyDown(event, index, call)
                          }
                          className={cn(
                            "h-auto! min-h-11 w-full max-w-full shrink! items-start justify-start gap-2.5 rounded-lg border px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere] cursor-pointer",
                            isSelected
                              ? cn(
                                  "border-primary/50 bg-accent/70 text-accent-foreground hover:bg-accent/80",
                                  ACTIVE_FORCED_CUE_CLASS,
                                )
                              : "border-transparent hover:border-border hover:bg-accent/35",
                          )}
                        >
                          <DocumentIcon />
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="flex min-w-0 flex-wrap items-center gap-1.5">
                              <span className="min-w-0 font-mono text-sm font-medium leading-snug text-foreground [overflow-wrap:anywhere]">
                                {call.tool}
                              </span>
                              <AgentStatusBadge
                                status={call.outcomeStatus}
                                label={call.outcomeLabel}
                                slot="finder-call-outcome"
                              />
                              {isSelected ? (
                                <Badge
                                  variant="default"
                                  size="compact"
                                  data-slot="finder-selected-badge"
                                >
                                  Selected
                                </Badge>
                              ) : null}
                            </span>

                            <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-normal text-muted-foreground">
                              <span>{call.startedAtLabel}</span>
                              <span>{call.durationLabel}</span>
                              <span>{argsLabel}</span>
                              {call.runLabel !== model.runLabel ? (
                                <span className="[overflow-wrap:anywhere]">
                                  {call.runLabel}
                                </span>
                              ) : null}
                            </span>

                            {call.summary ? (
                              <span className="min-w-0 text-xs font-normal leading-snug text-muted-foreground [overflow-wrap:anywhere]">
                                {call.summary}
                              </span>
                            ) : null}
                          </span>
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              )}

              <p
                data-slot="finder-selection-hint"
                className="m-0 min-w-0 pt-1 text-xs text-muted-foreground [overflow-wrap:anywhere]"
              >
                {selectedCall
                  ? `Selected: ${selectedCall.tool}. Choose Quick preview or press Space to inspect without losing position.`
                  : NO_SELECTION_TEXT}
              </p>
            </section>
          </div>
        )}

        <div
          role="status"
          aria-live="polite"
          data-slot="finder-live-status"
          className="sr-only"
        >
          {announcement}
        </div>
      </AgentPieceCard>

      {effectivePreviewOpen && selectedCall && activeStep ? (
        <div
          data-slot="finder-preview-backdrop"
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/30 p-3 sm:items-center sm:p-6"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closePreview();
            }
          }}
        >
          <Card
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={previewHeadingId}
            aria-describedby={previewDescId}
            data-slot="finder-preview-dialog"
            data-preview-call-id={selectedCall.id}
            onKeyDown={handleDialogKeyDown}
            className="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg min-w-0 gap-0 overflow-y-auto py-0 shadow-lg"
          >
            <CardHeader className="min-w-0 grid-cols-1 gap-2 border-b px-4 py-3.5 [.border-b]:pb-3.5 sm:px-5">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <p
                  data-slot="finder-preview-eyebrow"
                  className="m-0 min-w-0 text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {`${activeStep.label} · Call ${selectedCallIndex + 1} of ${activeCalls.length}`}
                </p>
                <Button
                  ref={closeButtonRef}
                  type="button"
                  variant="outline"
                  size="sm"
                  data-finder-preview-close=""
                  onClick={closePreview}
                  className={CONTROL_BUTTON_CLASS}
                >
                  Close
                </Button>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <CardTitle
                  id={previewHeadingId}
                  className="min-w-0 font-mono text-base leading-snug [overflow-wrap:anywhere]"
                >
                  {selectedCall.tool}
                </CardTitle>
                <AgentStatusBadge
                  status={selectedCall.outcomeStatus}
                  label={selectedCall.outcomeLabel}
                  slot="finder-preview-outcome"
                />
              </div>
              <CardDescription
                id={previewDescId}
                className="min-w-0 [overflow-wrap:anywhere]"
              >
                {selectedCall.summary ??
                  "Quick preview in place. Closing returns directly to this selection."}
              </CardDescription>
            </CardHeader>

            <CardContent className="flex min-w-0 flex-col gap-3 px-4 py-4 sm:px-5">
              <dl
                data-slot="finder-preview-facts"
                className="m-0 grid min-w-0 grid-cols-1 gap-2 rounded-lg border bg-muted/30 p-3 text-sm sm:grid-cols-2"
              >
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Run
                  </dt>
                  <dd className="m-0 min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                    {selectedCall.runLabel}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Step folder
                  </dt>
                  <dd className="m-0 min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                    {activeStep.label}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Started
                  </dt>
                  <dd className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]">
                    {selectedCall.startedAtLabel}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Duration
                  </dt>
                  <dd className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]">
                    {selectedCall.durationLabel}
                  </dd>
                </div>
              </dl>

              <div
                data-slot="finder-preview-args"
                className="flex min-w-0 flex-col gap-1.5"
              >
                <h3 className="m-0 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Cleaned arguments
                </h3>
                {selectedCall.cleanedArguments.length === 0 ? (
                  <p className="m-0 rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
                    {NO_ARGUMENTS_TEXT}
                  </p>
                ) : (
                  <dl className="m-0 flex min-w-0 flex-col gap-1.5 rounded-md border bg-muted/20 p-3">
                    {selectedCall.cleanedArguments.map((arg, idx) => (
                      <div
                        key={`${arg.name}-${idx}`}
                        className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2"
                      >
                        <dt className="shrink-0 font-mono text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">
                          {arg.name}
                        </dt>
                        <dd className="m-0 min-w-0 font-mono text-xs text-foreground [overflow-wrap:anywhere]">
                          {arg.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>

              <p
                data-slot="finder-preview-output-note"
                className="m-0 text-xs text-muted-foreground"
              >
                {OUTPUT_NOT_KEPT_TEXT}
              </p>
            </CardContent>

            <CardFooter className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t px-4 py-3 [.border-t]:pt-3 sm:px-5">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={selectedCallIndex <= 0}
                  data-finder-preview-prev=""
                  onClick={() => stepPreviewBy(-1)}
                  className={CONTROL_BUTTON_CLASS}
                >
                  Previous call
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={
                    selectedCallIndex < 0 ||
                    selectedCallIndex >= activeCalls.length - 1
                  }
                  data-finder-preview-next=""
                  onClick={() => stepPreviewBy(1)}
                  className={CONTROL_BUTTON_CLASS}
                >
                  Next call
                </Button>
              </div>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                Esc to close
              </span>
            </CardFooter>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
