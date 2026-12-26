import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AGENT_STATUS,
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";
import { formatDurationSec } from "../agent-timing/index.tsx";

export const NO_CURRENT_STEP_TEXT = "No current step reported.";
export const NO_FINISHED_STEPS_TEXT = "No finished steps recorded.";
export const NO_OUTCOME_RECORDED_TEXT = "No outcome recorded";
export const NO_DURATION_RECORDED_TEXT = "No duration recorded";
export const NO_COST_REPORTED_YET_TEXT = "No cost reported yet";
export const NO_COST_RECORDED_TEXT = "No cost recorded";
export const HIDE_FINISHED_STEPS_TEXT = "Hide finished steps";
export const LIMITS_NOTE_TEXT =
  "Step output is not kept and command approvals are not recorded.";

export type AgentMonitorStepOutcome =
  | "succeeded"
  | "failed"
  | "blocked"
  | "stopped";

export interface AgentMonitorCurrentStep {
  tool: string;
  startedAtSec: number;
}

export interface AgentMonitorFinishedStep {
  id: string;
  tool: string;
  startedAtSec: number;
  durationSec?: number | null;
  outcome?: AgentMonitorStepOutcome;
  outcomeLabel?: string;
}

/**
 * Explicit reported cost for a run. No estimation is performed.
 * When `reported` is `false`, or `dollars` is `null`/`undefined`, or `dollars === 0`
 * without `reported: true` (an unreported zero placeholder), the cost is treated as missing.
 */
export interface AgentMonitorReportedCost {
  dollars?: number | null;
  reported?: boolean;
}

export interface AgentMonitorResolvedCost {
  isReported: boolean;
  dollars?: number;
  text: string;
}

export interface AgentMonitorResolvedStep {
  id: string;
  tool: string;
  startedAtSec: number;
  durationSec?: number;
  durationText: string;
  outcome?: AgentMonitorStepOutcome;
  outcomeLabel: string;
}

export interface AgentMonitorModel {
  agent: string;
  runId?: string;
  taskId?: string;
  status?: AgentStatus;
  statusLabel?: string;
  startedAtSec: number;
  snapshotAtSec: number;
  endedAtSec?: number;
  isEnded: boolean;
  runElapsedSec: number;
  currentStep: {
    tool: string;
    startedAtSec: number;
    elapsedSec: number;
  } | null;
  cost: AgentMonitorResolvedCost;
  finishedSteps: readonly AgentMonitorResolvedStep[];
}

export interface AgentMonitorProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  agent: string;
  runId?: string;
  taskId?: string;
  status?: AgentStatus;
  statusLabel?: string;
  startedAtSec: number;
  snapshotAtSec: number;
  endedAtSec?: number | null;
  currentStep?: AgentMonitorCurrentStep | null;
  cost?: AgentMonitorReportedCost | null;
  finishedSteps?: readonly AgentMonitorFinishedStep[] | null;
  className?: string;
}

const OUTCOME_META: Record<
  AgentMonitorStepOutcome,
  { label: string; status: AgentStatus }
> = {
  succeeded: { label: "Succeeded", status: "done" },
  failed: { label: "Failed", status: "failed" },
  blocked: { label: "Blocked", status: "blocked" },
  stopped: { label: "Stopped", status: "stopped" },
};

const VALID_OUTCOMES = new Set<string>(Object.keys(OUTCOME_META));
const VALID_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const ACTIVE_STATUSES = new Set<AgentStatus>(["working", "running"]);

const DAY_SEC = 86_400;
const DISPLAY_SNAP_EPS = 1e-9;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

interface ExactDecimal {
  ticks: bigint;
  scale: number;
}

function parseDecimal(
  value: number,
  field = "AgentMonitor number",
): ExactDecimal {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(`${field} must be a finite number`);
  }
  if (value === 0) {
    return { ticks: 0n, scale: 0 };
  }
  const raw = String(value);
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(raw);
  if (!match) {
    throw new TypeError(`${field} has unsupported numeric format "${raw}"`);
  }
  const sign = match[1] ?? "";
  const intPart = match[2] ?? "0";
  const fracPart = match[3] ?? "";
  const exp = match[4] ? Number(match[4]) : 0;
  const combined = `${intPart}${fracPart}`.replace(/^0+/, "");
  if (combined.length === 0) {
    return { ticks: 0n, scale: 0 };
  }
  const trimmed = combined.replace(/0+$/, "");
  const netExp = exp - fracPart.length + (combined.length - trimmed.length);
  if (netExp >= 0) {
    return {
      ticks: BigInt(`${sign}${trimmed}`) * 10n ** BigInt(netExp),
      scale: 0,
    };
  }
  return {
    ticks: BigInt(`${sign}${trimmed}`),
    scale: -netExp,
  };
}

function scaleDecimal(value: ExactDecimal, targetScale: number): bigint {
  return value.scale === targetScale
    ? value.ticks
    : value.ticks * 10n ** BigInt(targetScale - value.scale);
}

function subtractDecimal(end: ExactDecimal, start: ExactDecimal): number {
  const scale = Math.max(end.scale, start.scale);
  const diffTicks = scaleDecimal(end, scale) - scaleDecimal(start, scale);
  if (diffTicks === 0n) return 0;
  const sign = diffTicks < 0n ? "-" : "";
  const digits = (diffTicks < 0n ? -diffTicks : diffTicks).toString();
  if (scale <= 0) {
    return Number(`${sign}${digits}`);
  }
  const padded =
    digits.length <= scale ? digits.padStart(scale + 1, "0") : digits;
  const split = padded.length - scale;
  const intPart = padded.slice(0, split);
  const fracPart = padded.slice(split).replace(/0+$/, "");
  return Number(
    fracPart.length > 0 ? `${sign}${intPart}.${fracPart}` : `${sign}${intPart}`,
  );
}

function getActiveElement(node: Element | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if ("activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

function isPageActiveElement(active: Element | null): boolean {
  if (!active) return true;
  const doc = active.ownerDocument;
  return active === doc?.body || active === doc?.documentElement;
}

function didFocusFallToPage(rootEl: HTMLElement): boolean {
  if (!rootEl.isConnected) return false;
  let root: Node = rootEl.getRootNode();
  let active = getActiveElement(rootEl);
  if (!isPageActiveElement(active)) return false;

  while (true) {
    const isShadow = "host" in root;
    const container: Element | null = isShadow
      ? (root as ShadowRoot).host
      : "defaultView" in root
        ? ((root as Document).defaultView?.frameElement ?? null)
        : null;
    if (!container) return true;

    const nextRoot = container.getRootNode();
    if (nextRoot === root) return true;

    const parentActive = getActiveElement(container);
    if (parentActive === container) {
      if (isShadow && !active) return false;
    } else if (!isPageActiveElement(parentActive)) {
      return false;
    }
    root = nextRoot;
    active = parentActive;
  }
}

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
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

export function formatMonitorClock(sec: number): string {
  if (typeof sec !== "number" || !Number.isFinite(sec) || sec < 0) {
    throw new TypeError("AgentMonitor clock seconds must be a non-negative finite number");
  }
  const nearestInt = Math.round(sec);
  const snapped =
    Math.abs(sec - nearestInt) < DISPLAY_SNAP_EPS ? nearestInt : sec;
  const wholeSeconds = Math.floor(snapped);
  const frac = snapped - wholeSeconds;
  const dayOffset = Math.floor(wholeSeconds / DAY_SEC);
  const secOfDay = wholeSeconds - dayOffset * DAY_SEC;
  const hour24 = Math.floor(secOfDay / 3600);
  const minute = Math.floor((secOfDay % 3600) / 60);
  const second = secOfDay % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = hour24 < 12 ? "AM" : "PM";
  const prefix = dayOffset === 0 ? "" : `+${dayOffset}d `;
  const minPart = String(minute).padStart(2, "0");

  if (second === 0 && frac < DISPLAY_SNAP_EPS) {
    return `${prefix}${hour12}:${minPart} ${period}`;
  }

  let secPart = String(second).padStart(2, "0");
  if (frac >= DISPLAY_SNAP_EPS) {
    const fixed = frac.toFixed(6).replace(/\.?0+$/, "");
    if (fixed.startsWith("0.")) {
      secPart += fixed.slice(1);
    } else if (fixed === "1") {
      secPart += ".999999";
    }
  }
  return `${prefix}${hour12}:${minPart}:${secPart} ${period}`;
}

function formatUsd(dollars: number): string {
  if (dollars > 0 && dollars < 0.000001) {
    return "<$0.000001";
  }
  if (dollars > 0 && dollars < 0.01) {
    return `$${dollars.toFixed(6).replace(/\.?0+$/, "")}`;
  }
  return `$${dollars.toFixed(2)}`;
}

export function formatMonitorCost(
  cost: AgentMonitorReportedCost | null | undefined,
  isEnded: boolean,
): AgentMonitorResolvedCost {
  const missingText = isEnded ? NO_COST_RECORDED_TEXT : NO_COST_REPORTED_YET_TEXT;
  if (cost === undefined || cost === null) {
    return { isReported: false, text: missingText };
  }
  if (typeof cost !== "object" || Array.isArray(cost)) {
    throw new TypeError("AgentMonitor cost must be an object, null, or undefined");
  }
  if (cost.reported !== undefined && typeof cost.reported !== "boolean") {
    throw new TypeError("AgentMonitor cost.reported must be a boolean");
  }
  if (cost.dollars !== undefined && cost.dollars !== null) {
    if (
      typeof cost.dollars !== "number" ||
      !Number.isFinite(cost.dollars) ||
      cost.dollars < 0
    ) {
      throw new TypeError("AgentMonitor cost.dollars must be a non-negative finite number");
    }
  }
  const dollars = cost.dollars;
  if (dollars === undefined || dollars === null || cost.reported === false) {
    return { isReported: false, text: missingText };
  }
  // A bare zero without `reported: true` represents an unreported zero placeholder.
  if (dollars === 0 && cost.reported !== true) {
    return { isReported: false, text: missingText };
  }
  const formatted = formatUsd(dollars);
  return {
    isReported: true,
    dollars,
    text: isEnded ? formatted : `${formatted} reported so far`,
  };
}

export function formatShowFinishedLabel(count: number): string {
  return `Show ${count} finished ${count === 1 ? "step" : "steps"}`;
}

export function buildAgentMonitorModel(
  props: AgentMonitorProps,
): AgentMonitorModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("AgentMonitor requires a props object");
  }
  if (props.title !== undefined) {
    assertDisplaySafeText(props.title, "AgentMonitor title", false);
  }
  if (props.description !== undefined) {
    assertDisplaySafeText(props.description, "AgentMonitor description", false);
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "AgentMonitor ariaLabel", false);
  }
  assertDisplaySafeText(props.agent, "AgentMonitor agent", true);
  if (props.runId !== undefined) {
    assertDisplaySafeText(props.runId, "AgentMonitor runId", false);
  }
  if (props.taskId !== undefined) {
    assertDisplaySafeText(props.taskId, "AgentMonitor taskId", false);
  }
  if (props.statusLabel !== undefined) {
    assertDisplaySafeText(props.statusLabel, "AgentMonitor statusLabel", false);
  }
  if (
    props.status !== undefined &&
    (typeof props.status !== "string" || !VALID_STATUSES.has(props.status))
  ) {
    throw new TypeError(
      `AgentMonitor has invalid status "${String(props.status)}"`,
    );
  }

  if (
    typeof props.startedAtSec !== "number" ||
    !Number.isFinite(props.startedAtSec) ||
    props.startedAtSec < 0
  ) {
    throw new TypeError(
      "AgentMonitor startedAtSec must be a non-negative finite number",
    );
  }
  if (
    typeof props.snapshotAtSec !== "number" ||
    !Number.isFinite(props.snapshotAtSec) ||
    props.snapshotAtSec < props.startedAtSec
  ) {
    throw new TypeError(
      "AgentMonitor snapshotAtSec must be a finite number >= startedAtSec",
    );
  }

  let endedAtSec: number | undefined;
  if (props.endedAtSec !== undefined && props.endedAtSec !== null) {
    if (
      typeof props.endedAtSec !== "number" ||
      !Number.isFinite(props.endedAtSec) ||
      props.endedAtSec < props.startedAtSec ||
      props.endedAtSec > props.snapshotAtSec
    ) {
      throw new TypeError(
        "AgentMonitor endedAtSec must be within [startedAtSec, snapshotAtSec]",
      );
    }
    endedAtSec = props.endedAtSec;
  }

  const isEnded = endedAtSec !== undefined;
  if (isEnded && props.status && ACTIVE_STATUSES.has(props.status)) {
    throw new TypeError(
      `Ended AgentMonitor run cannot have active status "${props.status}"`,
    );
  }

  const effectiveEndSec = endedAtSec ?? props.snapshotAtSec;
  const startedDec = parseDecimal(
    props.startedAtSec,
    "AgentMonitor startedAtSec",
  );
  const effectiveEndDec = parseDecimal(
    effectiveEndSec,
    "AgentMonitor effectiveEndSec",
  );
  const runElapsedSec = subtractDecimal(effectiveEndDec, startedDec);

  let currentStep: AgentMonitorModel["currentStep"] = null;
  if (props.currentStep !== undefined && props.currentStep !== null) {
    if (isEnded) {
      throw new TypeError("Ended AgentMonitor run cannot have a currentStep");
    }
    if (
      typeof props.currentStep !== "object" ||
      Array.isArray(props.currentStep)
    ) {
      throw new TypeError("AgentMonitor currentStep must be an object");
    }
    assertDisplaySafeText(
      props.currentStep.tool,
      "AgentMonitor currentStep.tool",
      true,
    );
    if (
      typeof props.currentStep.startedAtSec !== "number" ||
      !Number.isFinite(props.currentStep.startedAtSec) ||
      props.currentStep.startedAtSec < props.startedAtSec ||
      props.currentStep.startedAtSec > props.snapshotAtSec
    ) {
      throw new TypeError(
        "AgentMonitor currentStep.startedAtSec must be within [startedAtSec, snapshotAtSec]",
      );
    }
    const currentStepStartDec = parseDecimal(
      props.currentStep.startedAtSec,
      "AgentMonitor currentStep.startedAtSec",
    );
    currentStep = {
      tool: props.currentStep.tool.trim(),
      startedAtSec: props.currentStep.startedAtSec,
      elapsedSec: subtractDecimal(effectiveEndDec, currentStepStartDec),
    };
  }

  const cost = formatMonitorCost(props.cost, isEnded);

  const finishedSteps: AgentMonitorResolvedStep[] = [];

  if (props.finishedSteps !== undefined && props.finishedSteps !== null) {
    if (!Array.isArray(props.finishedSteps)) {
      throw new TypeError(
        "AgentMonitor finishedSteps must be an array, null, or undefined",
      );
    }
    const rawSteps: readonly AgentMonitorFinishedStep[] = props.finishedSteps;
    const seenIds = new Set<string>();
    for (let index = 0; index < rawSteps.length; index += 1) {
      const step = rawSteps[index];
      if (!step || typeof step !== "object" || Array.isArray(step)) {
        throw new TypeError("Each AgentMonitor finished step must be an object");
      }
      assertDisplaySafeText(step.id, "AgentMonitor finishedStep.id", true);
      const trimmedId = step.id.trim();
      if (seenIds.has(trimmedId)) {
        throw new TypeError(
          `Duplicate AgentMonitor finished step id "${trimmedId}"`,
        );
      }
      seenIds.add(trimmedId);
      assertDisplaySafeText(
        step.tool,
        `AgentMonitor finishedStep "${trimmedId}" tool`,
        true,
      );
      if (
        typeof step.startedAtSec !== "number" ||
        !Number.isFinite(step.startedAtSec) ||
        step.startedAtSec < props.startedAtSec ||
        step.startedAtSec > effectiveEndSec
      ) {
        throw new TypeError(
          `AgentMonitor finishedStep "${trimmedId}" startedAtSec must be within run bounds`,
        );
      }

      let durationSec: number | undefined;
      if (step.durationSec !== undefined && step.durationSec !== null) {
        if (
          typeof step.durationSec !== "number" ||
          !Number.isFinite(step.durationSec) ||
          step.durationSec < 0
        ) {
          throw new TypeError(
            `AgentMonitor finishedStep "${trimmedId}" durationSec must be >= 0`,
          );
        }
        const startDec = parseDecimal(
          step.startedAtSec,
          `AgentMonitor finishedStep "${trimmedId}" startedAtSec`,
        );
        const durationDec = parseDecimal(
          step.durationSec,
          `AgentMonitor finishedStep "${trimmedId}" durationSec`,
        );
        const boundScale = Math.max(
          startDec.scale,
          durationDec.scale,
          effectiveEndDec.scale,
        );
        if (
          scaleDecimal(startDec, boundScale) +
            scaleDecimal(durationDec, boundScale) >
          scaleDecimal(effectiveEndDec, boundScale)
        ) {
          throw new TypeError(
            `AgentMonitor finishedStep "${trimmedId}" durationSec exceeds run end`,
          );
        }
        durationSec = step.durationSec;
      }

      if (
        step.outcome !== undefined &&
        (typeof step.outcome !== "string" || !VALID_OUTCOMES.has(step.outcome))
      ) {
        throw new TypeError(
          `AgentMonitor finishedStep "${trimmedId}" has invalid outcome "${String(step.outcome)}"`,
        );
      }
      if (step.outcomeLabel !== undefined) {
        assertDisplaySafeText(
          step.outcomeLabel,
          `AgentMonitor finishedStep "${trimmedId}" outcomeLabel`,
          false,
        );
      }

      const outcome: AgentMonitorStepOutcome | undefined = step.outcome;
      const outcomeLabel = outcome
        ? (normalizeOptionalText(step.outcomeLabel) ??
          OUTCOME_META[outcome].label)
        : NO_OUTCOME_RECORDED_TEXT;

      finishedSteps.push({
        id: trimmedId,
        tool: step.tool.trim(),
        startedAtSec: step.startedAtSec,
        durationSec,
        durationText:
          durationSec !== undefined
            ? formatDurationSec(durationSec)
            : NO_DURATION_RECORDED_TEXT,
        outcome,
        outcomeLabel,
      });
    }
  }

  finishedSteps.sort((a, b) => a.startedAtSec - b.startedAtSec);

  const resolvedStatus: AgentStatus | undefined =
    props.status ?? (isEnded ? undefined : "working");
  const resolvedStatusLabel =
    normalizeOptionalText(props.statusLabel) ??
    (isEnded && resolvedStatus === undefined ? "Ended" : undefined);

  return {
    agent: props.agent.trim(),
    runId: normalizeOptionalText(props.runId),
    taskId: normalizeOptionalText(props.taskId),
    status: resolvedStatus,
    statusLabel: resolvedStatusLabel,
    startedAtSec: props.startedAtSec,
    snapshotAtSec: props.snapshotAtSec,
    endedAtSec,
    isEnded,
    runElapsedSec,
    currentStep,
    cost,
    finishedSteps,
  };
}

export function validateAgentMonitorProps(props: AgentMonitorProps): void {
  buildAgentMonitorModel(props);
}

export function AgentMonitor(props: AgentMonitorProps) {
  const { title, description, ariaLabel, className } = props;
  const model = buildAgentMonitorModel(props);

  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const toggleRef = React.useRef<HTMLButtonElement | null>(null);
  const emptyStateRef = React.useRef<HTMLParagraphElement | null>(null);
  const hasFinishedSteps = model.finishedSteps.length > 0;
  const isOpen = hasFinishedSteps && open;

  const focusedBeforeCommit = (() => {
    const rootEl = rootRef.current;
    if (!rootEl || !rootEl.isConnected) return null;
    const active = getActiveElement(rootEl);
    return active && rootEl.contains(active) ? active : null;
  })();

  useIsomorphicLayoutEffect(() => {
    if (!hasFinishedSteps && open) {
      setOpen(false);
    }
    const rootEl = rootRef.current;
    if (
      !focusedBeforeCommit ||
      focusedBeforeCommit.isConnected ||
      !rootEl ||
      !didFocusFallToPage(rootEl)
    ) {
      return;
    }
    const recoveryTarget = hasFinishedSteps
      ? toggleRef.current
      : emptyStateRef.current;
    recoveryTarget?.focus({ preventScroll: true });
  });

  const normalizedTitle = normalizeOptionalText(title);
  const normalizedDescription = normalizeOptionalText(description);
  const defaultAriaParts = [model.agent];
  if (model.runId) defaultAriaParts.push(model.runId);
  if (model.taskId) defaultAriaParts.push(model.taskId);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ??
    normalizedTitle ??
    defaultAriaParts.join(" ");

  const runWindowText = model.isEnded
    ? `Started ${formatMonitorClock(model.startedAtSec)} · Ended ${formatMonitorClock(model.endedAtSec!)}`
    : `Started ${formatMonitorClock(model.startedAtSec)} · Snapshot ${formatMonitorClock(model.snapshotAtSec)}`;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.repeat &&
      (event.key === "Enter" ||
        event.key === " " ||
        event.key === "Spacebar" ||
        event.key === "Escape")
    ) {
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      toggleRef.current?.focus();
    }
  };

  return (
    <AgentPieceCard
      piece="agent-monitor"
      title={normalizedTitle}
      description={normalizedDescription}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="agent-monitor"
        onKeyDown={handleKeyDown}
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="monitor-header"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            <span
              data-slot="monitor-agent"
              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-base font-semibold text-foreground"
            >
              {model.agent}
            </span>
            {model.runId ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="monitor-run-id"
                className="font-mono"
              >
                {model.runId}
              </Badge>
            ) : null}
            {model.taskId ? (
              <Badge
                variant="secondary"
                size="compact"
                data-slot="monitor-task-id"
                className="font-mono"
              >
                {model.taskId}
              </Badge>
            ) : null}
          </div>
          <AgentStatusBadge
            status={model.status}
            label={model.statusLabel}
            slot="monitor-status"
            size="compact"
          />
        </div>

        <div
          data-slot="monitor-current-step"
          className="min-w-0 rounded-lg border border-border bg-muted/30 px-3 py-2.5"
        >
          <p
            data-slot="monitor-current-label"
            className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
          >
            Current step
          </p>
          {model.currentStep ? (
            <div className="mt-1 flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span
                data-slot="monitor-current-tool"
                className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
              >
                {model.currentStep.tool}
              </span>
              <span
                data-slot="monitor-step-clock"
                className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-mono text-xs tabular-nums"
              >
                <span
                  data-slot="monitor-step-elapsed"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-semibold text-foreground"
                >
                  {formatDurationSec(model.currentStep.elapsedSec)}
                </span>
                <span
                  data-slot="monitor-step-since"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] text-muted-foreground"
                >
                  {`since ${formatMonitorClock(model.currentStep.startedAtSec)}`}
                </span>
              </span>
            </div>
          ) : model.isEnded ? (
            <p
              data-slot="monitor-current-ended"
              className="m-0 mt-1 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
            >
              No active step.
            </p>
          ) : (
            <p
              data-slot="monitor-current-missing"
              className="m-0 mt-1 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
            >
              {NO_CURRENT_STEP_TEXT}
            </p>
          )}
        </div>

        <dl
          data-slot="monitor-metrics"
          className="m-0 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2"
        >
          <div
            data-slot="monitor-run-clock"
            className="min-w-0 rounded-lg border border-border bg-card px-3 py-2"
          >
            <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
              {model.isEnded ? "Run duration" : "Run clock"}
            </dt>
            <dd className="m-0 mt-0.5 flex min-w-0 flex-col gap-0.5">
              <span
                data-slot="monitor-run-elapsed"
                className="min-w-0 [overflow-wrap:anywhere] font-mono text-sm font-semibold tabular-nums text-foreground"
              >
                {formatDurationSec(model.runElapsedSec)}
              </span>
              <span
                data-slot="monitor-run-window"
                className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
              >
                {runWindowText}
              </span>
            </dd>
          </div>

          <div
            data-slot="monitor-cost"
            className="min-w-0 rounded-lg border border-border bg-card px-3 py-2"
          >
            <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
              {model.isEnded ? "Reported cost" : "Cost"}
            </dt>
            <dd
              data-slot="monitor-cost-value"
              className={cn(
                "m-0 mt-0.5 min-w-0 [overflow-wrap:anywhere] text-sm",
                model.cost.isReported
                  ? "font-mono font-semibold tabular-nums text-foreground"
                  : "text-muted-foreground",
              )}
            >
              {model.cost.text}
            </dd>
          </div>
        </dl>

        {!hasFinishedSteps ? (
          <p
            ref={emptyStateRef}
            tabIndex={-1}
            data-slot="monitor-finished-empty"
            className="m-0 min-w-0 scroll-my-3 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2.5 text-sm text-muted-foreground [overflow-wrap:anywhere] focus:[outline:2px_solid_var(--foreground)] focus:outline-offset-2 forced-colors:focus:[outline:2px_solid_Highlight] forced-colors:focus:outline-offset-2"
          >
            {NO_FINISHED_STEPS_TEXT}
          </p>
        ) : (
          <Collapsible open={isOpen} onOpenChange={setOpen} className="min-w-0">
            <div data-slot="monitor-finished" className="min-w-0">
              <CollapsibleTrigger asChild>
                <Button
                  ref={toggleRef}
                  type="button"
                  variant="outline"
                  data-monitor-toggle=""
                  className="h-auto! min-h-11 w-full min-w-0 max-w-full shrink scroll-my-3 cursor-pointer flex-wrap items-center justify-between! gap-2 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere]"
                >
                  <span
                    data-slot="monitor-toggle-label"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere]"
                  >
                    {isOpen
                      ? HIDE_FINISHED_STEPS_TEXT
                      : formatShowFinishedLabel(model.finishedSteps.length)}
                  </span>
                  <AgentChevron open={isOpen} />
                </Button>
              </CollapsibleTrigger>

              <CollapsibleContent className="min-w-0">
                <div
                  role="region"
                  aria-label="Finished steps"
                  data-slot="monitor-finished-panel"
                  className="mt-2 min-w-0 space-y-2 rounded-lg border border-border bg-card p-3"
                >
                  <ol
                    data-slot="monitor-finished-list"
                    className="m-0 flex min-w-0 list-none flex-col divide-y divide-border p-0"
                  >
                    {model.finishedSteps.map((step) => (
                      <li
                        key={step.id}
                        data-slot="monitor-finished-row"
                        data-step-id={step.id}
                        className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 first:pt-0 last:pb-0"
                      >
                        <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            data-slot="monitor-step-time"
                            className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                          >
                            {formatMonitorClock(step.startedAtSec)}
                          </span>
                          <span
                            data-slot="monitor-step-tool"
                            className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                          >
                            {step.tool}
                          </span>
                        </span>
                        <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span
                            data-slot="monitor-step-duration"
                            className={cn(
                              "min-w-0 max-w-full [overflow-wrap:anywhere] text-xs",
                              step.durationSec !== undefined
                                ? "font-mono tabular-nums text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            {step.durationText}
                          </span>
                          <AgentStatusBadge
                            status={
                              step.outcome
                                ? OUTCOME_META[step.outcome].status
                                : "idle"
                            }
                            label={step.outcomeLabel}
                            slot="monitor-step-outcome"
                            size="compact"
                          />
                        </span>
                      </li>
                    ))}
                  </ol>

                  <p
                    data-slot="monitor-limits-note"
                    className="m-0 min-w-0 border-t border-border/80 pt-2 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    {LIMITS_NOTE_TEXT}
                  </p>
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        )}
      </div>
    </AgentPieceCard>
  );
}
