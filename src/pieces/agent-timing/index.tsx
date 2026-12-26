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

export const DEFAULT_GAP_THRESHOLD_SEC = 60;
export const MISSING_STEPS_TEXT =
  "No recorded step timing data is available for this run.";
export const NO_OUTCOME_RECORDED_TEXT = "No outcome recorded";

export type AgentTimingStepOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped";

/**
 * Recorded step. `startSec` is elapsed seconds from Day 0 midnight (`0` = `12:00:00 AM`,
 * `43200` = `12:00:00 PM`, `86400` = `+1d 12:00:00 AM`). Text fields must be single-line
 * strings without control, bidi, or line/paragraph separator characters; `id` and `tool`
 * are trimmed and non-empty. Omitting `outcome` displays `"No outcome recorded"`.
 */
export interface AgentTimingStep {
  id: string;
  tool: string;
  startSec: number;
  durationSec: number;
  outcome?: AgentTimingStepOutcome;
  outcomeLabel?: string;
}

export interface AgentTimingStepRow {
  kind: "step";
  id: string;
  stepNumber: number;
  tool: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  outcome?: AgentTimingStepOutcome;
  outcomeLabel: string;
}

export type AgentTimingGapPosition = "leading" | "between" | "trailing";

export interface AgentTimingGapRow {
  kind: "gap";
  /** Stable interval ID (`gap:<startSec>:<endSec>`, suffixed `:gap` only on step-id collision). */
  id: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  position: AgentTimingGapPosition;
  /** Rounded minute-window summary; exact bounds are `startSec` and `endSec`. */
  label: string;
  afterTool?: string;
  beforeTool?: string;
}

export type AgentTimingRow = AgentTimingStepRow | AgentTimingGapRow;

export interface AgentTimingSummary {
  runStartSec: number;
  runEndSec: number;
  runDurationSec: number;
  stepCount: number;
  stepsTotalSec: number;
  gapCount: number;
  thresholdSec: number;
  hasSteps: boolean;
}

/**
 * `AgentTiming` props. `runStartSec`/`runEndSec` are non-negative finite elapsed seconds
 * since Day 0 midnight (`runEndSec >= runStartSec`), and `gapThresholdSec` is finite `> 0`
 * (default `60`), all evaluated without rounding. All display strings forbid control, bidi,
 * and line/paragraph separator characters. `selectedId`/`defaultSelectedId` trim surrounding
 * whitespace like `step.id` (blank -> `null`); gap IDs are stable intervals so adding steps
 * elsewhere keeps an open gap selected and a vanished interval selects no other row.
 * Validation throws `TypeError` on invalid objects, numeric bounds, non-array `steps`
 * (except `null`/`undefined`), empty/duplicate trimmed `step.id`, empty `step.tool`, invalid
 * `step.outcome`, or unsafe text; unknown extra keys are ignored.
 */
export interface AgentTimingProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  actor?: string;
  runStartSec: number;
  runEndSec: number;
  steps?: readonly AgentTimingStep[] | null;
  gapThresholdSec?: number;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (row: AgentTimingRow | null) => void;
  className?: string;
}

const OUTCOME_META: Record<
  AgentTimingStepOutcome,
  { label: string; status: AgentStatus }
> = {
  succeeded: { label: "Succeeded", status: "done" },
  failed: { label: "Failed", status: "failed" },
  running: { label: "Running", status: "running" },
  blocked: { label: "Blocked", status: "blocked" },
  stopped: { label: "Stopped", status: "stopped" },
};

const VALID_OUTCOMES = new Set<string>(Object.keys(OUTCOME_META));

const DAY_SEC = 86_400;
const FLOAT_EPS = 1e-9;

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeSelectionId(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function formatDayPrefix(dayOffset: number): string {
  return dayOffset === 0 ? "" : `${dayOffset > 0 ? "+" : ""}${dayOffset}d `;
}

function resolveClockMinuteParts(sec: number) {
  const totalMinutes = Math.round(sec / 60);
  const dayOffset = Math.floor(totalMinutes / 1440);
  const minOfDay = totalMinutes - dayOffset * 1440;
  const hour24 = Math.floor(minOfDay / 60);
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return {
    dayOffset,
    period: hour24 < 12 ? "AM" : "PM",
    clock: `${hour12}:${String(minOfDay % 60).padStart(2, "0")}`,
  };
}

function formatSubMinuteSeconds(sec: number): string {
  const tenths = Math.round(sec * 10);
  if (tenths < 600) {
    return tenths % 10 === 0 ? String(tenths / 10) : (tenths / 10).toFixed(1);
  }
  for (const digits of [2, 3, 4, 6]) {
    const factor = 10 ** digits;
    if (Math.round(sec * factor) < 60 * factor) {
      return String(Number(sec.toFixed(digits)));
    }
  }
  return String(Math.floor(sec * 1000) / 1000);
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

/** Rounded-minute clock summary with AM/PM and `+Nd` day prefix for `sec >= 86400`. */
export function formatClockMinute(sec: number): string {
  const parts = resolveClockMinuteParts(sec);
  return `${formatDayPrefix(parts.dayOffset)}${parts.clock} ${parts.period}`;
}

/** Exact clock instant from elapsed seconds since Day 0 midnight, with AM/PM and `+Nd` day prefix. */
export function formatClockTime(sec: number): string {
  const nearestInt = Math.round(sec);
  const snapped = Math.abs(sec - nearestInt) < FLOAT_EPS ? nearestInt : sec;
  const wholeSeconds = Math.floor(snapped);
  const frac = snapped - wholeSeconds;
  const dayOffset = Math.floor(wholeSeconds / DAY_SEC);
  const secOfDay = wholeSeconds - dayOffset * DAY_SEC;
  const hour24 = Math.floor(secOfDay / 3600);
  const minute = Math.floor((secOfDay % 3600) / 60);
  const second = secOfDay % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = hour24 < 12 ? "AM" : "PM";
  let secPart = String(second).padStart(2, "0");
  if (frac >= FLOAT_EPS) {
    const fixed = frac.toFixed(6).replace(/\.?0+$/, "");
    if (fixed.startsWith("0.")) {
      secPart += fixed.slice(1);
    } else if (fixed === "1") {
      secPart += ".999999";
    }
  }
  return `${formatDayPrefix(dayOffset)}${hour12}:${String(minute).padStart(2, "0")}:${secPart} ${period}`;
}

/** Rounded-minute clock window preserving AM/PM and `+Nd` day offsets across noon, midnight, and days. */
export function formatClockWindow(startSec: number, endSec: number): string {
  const start = resolveClockMinuteParts(startSec);
  const end = resolveClockMinuteParts(endSec);
  const startPrefix = formatDayPrefix(start.dayOffset);
  const endPrefix = formatDayPrefix(end.dayOffset);
  if (start.dayOffset === end.dayOffset && start.period === end.period) {
    return `${startPrefix}${start.clock}–${end.clock} ${end.period}`;
  }
  if (start.dayOffset === end.dayOffset) {
    return `${startPrefix}${start.clock} ${start.period}–${end.clock} ${end.period}`;
  }
  return `${startPrefix}${start.clock} ${start.period}–${endPrefix}${end.clock} ${end.period}`;
}

/** Human-readable duration that never rounds sub-60 s values into `1 min` or positive ms values into `0 ms`. */
export function formatDurationSec(sec: number): string {
  if (sec > 0 && sec < 0.05) {
    const ms = sec * 1000;
    if (ms >= 1) {
      return `${Math.round(ms)} ms`;
    }
    return `${Number(ms.toPrecision(3))} ms`;
  }
  if (sec < 60) {
    return `${formatSubMinuteSeconds(sec)} s`;
  }
  const minutes = Math.floor(sec / 60);
  const remSec = sec - minutes * 60;
  if (remSec < FLOAT_EPS || Math.round(remSec * 10) === 0) {
    return `${minutes} min`;
  }
  if (60 - remSec < FLOAT_EPS) {
    return `${minutes + 1} min`;
  }
  return `${minutes}m ${formatSubMinuteSeconds(remSec)}s`;
}

/** Rounded-minute summary label for an unrecorded gap; pair with `formatClockTime` for exact bounds. */
export function formatGapLabel(startSec: number, endSec: number): string {
  return `${formatClockWindow(startSec, endSec)} no recorded step`;
}

/** Stable interval ID for a gap spanning `[startSec, endSec]`. */
export function formatGapId(startSec: number, endSec: number): string {
  const start = startSec === 0 ? 0 : startSec;
  const end = endSec === 0 ? 0 : endSec;
  return `gap:${start}:${end}`;
}

function formatThresholdSec(thresholdSec: number): string {
  if (Number.isInteger(thresholdSec)) return `${thresholdSec} s`;
  if (thresholdSec >= 1e-6) {
    return `${thresholdSec.toFixed(6).replace(/\.?0+$/, "")} s`;
  }
  return `${thresholdSec} s`;
}

export function formatGapThresholdNote(
  thresholdSec: number = DEFAULT_GAP_THRESHOLD_SEC,
): string {
  return `Gaps >= ${formatThresholdSec(thresholdSec)} shown; no unrecorded activity inferred.`;
}

function formatGapPositionText(row: AgentTimingGapRow): string {
  if (row.position === "leading") {
    return row.beforeTool
      ? `Run start to ${row.beforeTool}`
      : "Run start to first recorded step";
  }
  if (row.position === "trailing") {
    return row.afterTool
      ? `After ${row.afterTool} to run end`
      : "After last recorded step to run end";
  }
  return row.afterTool && row.beforeTool
    ? `Between ${row.afterTool} and ${row.beforeTool}`
    : "Between recorded steps";
}

function validateTimingData(options: {
  runStartSec: number;
  runEndSec: number;
  steps?: readonly AgentTimingStep[] | null;
  gapThresholdSec?: number;
}): void {
  if (
    typeof options.runStartSec !== "number" ||
    !Number.isFinite(options.runStartSec) ||
    options.runStartSec < 0
  ) {
    throw new TypeError(
      "AgentTiming runStartSec must be a non-negative finite number",
    );
  }
  if (
    typeof options.runEndSec !== "number" ||
    !Number.isFinite(options.runEndSec) ||
    options.runEndSec < options.runStartSec
  ) {
    throw new TypeError(
      "AgentTiming runEndSec must be a finite number >= runStartSec",
    );
  }
  if (options.gapThresholdSec !== undefined) {
    if (
      typeof options.gapThresholdSec !== "number" ||
      !Number.isFinite(options.gapThresholdSec) ||
      options.gapThresholdSec <= 0
    ) {
      throw new TypeError(
        "AgentTiming gapThresholdSec must be a positive finite number",
      );
    }
  }
  if (options.steps === undefined || options.steps === null) return;
  if (!Array.isArray(options.steps)) {
    throw new TypeError(
      "AgentTiming steps must be an array, null, or undefined",
    );
  }

  const seenIds = new Set<string>();
  for (const step of options.steps) {
    if (!step || typeof step !== "object" || Array.isArray(step)) {
      throw new TypeError("Each AgentTiming step must be an object");
    }
    assertDisplaySafeText(step.id, "AgentTiming step.id", true);
    const trimmedId = step.id.trim();
    if (seenIds.has(trimmedId)) {
      throw new TypeError(`Duplicate AgentTiming step id "${trimmedId}"`);
    }
    seenIds.add(trimmedId);
    assertDisplaySafeText(
      step.tool,
      `AgentTiming step "${trimmedId}" tool`,
      true,
    );
    if (
      typeof step.startSec !== "number" ||
      !Number.isFinite(step.startSec) ||
      step.startSec < options.runStartSec ||
      step.startSec > options.runEndSec
    ) {
      throw new TypeError(
        `AgentTiming step "${trimmedId}" startSec must be within [runStartSec, runEndSec]`,
      );
    }
    if (
      typeof step.durationSec !== "number" ||
      !Number.isFinite(step.durationSec) ||
      step.durationSec < 0 ||
      step.startSec + step.durationSec > options.runEndSec
    ) {
      throw new TypeError(
        `AgentTiming step "${trimmedId}" durationSec must be >= 0 and fit within runEndSec`,
      );
    }
    if (
      step.outcome !== undefined &&
      (typeof step.outcome !== "string" || !VALID_OUTCOMES.has(step.outcome))
    ) {
      throw new TypeError(
        `AgentTiming step "${trimmedId}" has invalid outcome "${String(step.outcome)}"`,
      );
    }
    if (step.outcomeLabel !== undefined) {
      assertDisplaySafeText(
        step.outcomeLabel,
        `AgentTiming step "${trimmedId}" outcomeLabel`,
        false,
      );
    }
  }
}

export function validateAgentTimingProps(props: AgentTimingProps): void {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("AgentTiming requires a props object");
  }
  if (props.title !== undefined) {
    assertDisplaySafeText(props.title, "AgentTiming title", false);
  }
  if (props.description !== undefined) {
    assertDisplaySafeText(props.description, "AgentTiming description", false);
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "AgentTiming ariaLabel", false);
  }
  if (props.actor !== undefined) {
    assertDisplaySafeText(props.actor, "AgentTiming actor", false);
  }
  if (props.selectedId !== undefined && props.selectedId !== null) {
    assertDisplaySafeText(props.selectedId, "AgentTiming selectedId", false);
  }
  if (
    props.defaultSelectedId !== undefined &&
    props.defaultSelectedId !== null
  ) {
    assertDisplaySafeText(
      props.defaultSelectedId,
      "AgentTiming defaultSelectedId",
      false,
    );
  }
  validateTimingData(props);
}

export function buildTimingRows(options: {
  runStartSec: number;
  runEndSec: number;
  steps?: readonly AgentTimingStep[] | null;
  gapThresholdSec?: number;
}): AgentTimingRow[] {
  validateTimingData(options);
  const steps = options.steps;
  if (!steps || steps.length === 0) return [];

  const thresholdSec = options.gapThresholdSec ?? DEFAULT_GAP_THRESHOLD_SEC;
  const ordered = steps
    .map((step, index) => ({ step, index }))
    .sort((a, b) => a.step.startSec - b.step.startSec || a.index - b.index);

  const stepIds = new Set(ordered.map(({ step }) => step.id.trim()));
  const resolveGapId = (startSec: number, endSec: number): string => {
    let candidate = formatGapId(startSec, endSec);
    while (stepIds.has(candidate)) {
      candidate = `${candidate}:gap`;
    }
    return candidate;
  };

  const rows: AgentTimingRow[] = [];
  let cursorSec = options.runStartSec;
  let previousTool: string | undefined;

  for (let i = 0; i < ordered.length; i += 1) {
    const entry = ordered[i]!;
    const step = entry.step;
    const stepStartSec = step.startSec;
    const stepDurationSec = step.durationSec;
    const stepEndSec = stepStartSec + stepDurationSec;
    const tool = step.tool.trim();

    const gapDurationSec = stepStartSec - cursorSec;
    if (gapDurationSec >= thresholdSec) {
      rows.push({
        kind: "gap",
        id: resolveGapId(cursorSec, stepStartSec),
        startSec: cursorSec,
        endSec: stepStartSec,
        durationSec: gapDurationSec,
        position: i === 0 ? "leading" : "between",
        label: formatGapLabel(cursorSec, stepStartSec),
        afterTool: previousTool,
        beforeTool: tool,
      });
    }

    const outcome = step.outcome;
    const outcomeLabel =
      normalizeOptionalText(step.outcomeLabel) ??
      (outcome ? OUTCOME_META[outcome].label : NO_OUTCOME_RECORDED_TEXT);
    rows.push({
      kind: "step",
      id: step.id.trim(),
      stepNumber: i + 1,
      tool,
      startSec: stepStartSec,
      endSec: stepEndSec,
      durationSec: stepDurationSec,
      outcome,
      outcomeLabel,
    });

    if (stepEndSec > cursorSec) {
      cursorSec = stepEndSec;
      previousTool = tool;
    } else if (previousTool === undefined) {
      previousTool = tool;
    }
  }

  const trailingGapSec = options.runEndSec - cursorSec;
  if (trailingGapSec >= thresholdSec) {
    rows.push({
      kind: "gap",
      id: resolveGapId(cursorSec, options.runEndSec),
      startSec: cursorSec,
      endSec: options.runEndSec,
      durationSec: trailingGapSec,
      position: "trailing",
      label: formatGapLabel(cursorSec, options.runEndSec),
      afterTool: previousTool,
    });
  }

  return rows;
}

function buildSummaryFromRows(
  runStartSec: number,
  runEndSec: number,
  thresholdSec: number,
  rows: readonly AgentTimingRow[],
  hasSteps: boolean,
): AgentTimingSummary {
  let stepCount = 0;
  let stepsTotalSec = 0;
  let gapCount = 0;
  for (const row of rows) {
    if (row.kind === "step") {
      stepCount += 1;
      stepsTotalSec += row.durationSec;
    } else {
      gapCount += 1;
    }
  }
  return {
    runStartSec,
    runEndSec,
    runDurationSec: runEndSec - runStartSec,
    stepCount,
    stepsTotalSec,
    gapCount,
    thresholdSec,
    hasSteps,
  };
}

export function formatTimingSummary(summary: AgentTimingSummary): string {
  const runWindow = `${formatClockWindow(summary.runStartSec, summary.runEndSec)} (${formatDurationSec(summary.runDurationSec)})`;
  if (!summary.hasSteps) {
    return runWindow;
  }
  const stepsPart = `${summary.stepCount} ${summary.stepCount === 1 ? "step" : "steps"} (${formatDurationSec(summary.stepsTotalSec)})`;
  const gapsPart = `${summary.gapCount} ${summary.gapCount === 1 ? "gap" : "gaps"}`;
  return `${stepsPart} · ${gapsPart} · ${runWindow}`;
}

export function AgentTiming(props: AgentTimingProps) {
  const {
    title = "Agent timing",
    description,
    ariaLabel,
    actor,
    runStartSec,
    runEndSec,
    steps,
    gapThresholdSec = DEFAULT_GAP_THRESHOLD_SEC,
    selectedId,
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  const isControlled = selectedId !== undefined;
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    () => normalizeSelectionId(defaultSelectedId),
  );
  const activeSelectedId = isControlled
    ? normalizeSelectionId(selectedId)
    : uncontrolledId;
  const rowRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const instanceId = React.useId();

  validateAgentTimingProps(props);

  const hasSteps = Array.isArray(steps) && steps.length > 0;
  const rows = hasSteps
    ? buildTimingRows({ runStartSec, runEndSec, steps, gapThresholdSec })
    : [];
  const summary = buildSummaryFromRows(
    runStartSec,
    runEndSec,
    gapThresholdSec,
    rows,
    hasSteps,
  );
  rowRefs.current.length = rows.length;

  const normalizedTitle = normalizeOptionalText(title);
  const normalizedDescription = normalizeOptionalText(description);
  const actorLabel = normalizeOptionalText(actor);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Agent timing";
  const summaryText = formatTimingSummary(summary);
  const thresholdNote = formatGapThresholdNote(summary.thresholdSec);

  const commitOpenChange = (row: AgentTimingRow, nextOpen: boolean) => {
    const nextId = nextOpen
      ? row.id
      : activeSelectedId === row.id
        ? null
        : activeSelectedId;
    if (!isControlled) {
      setUncontrolledId(nextId);
    }
    if (nextId !== activeSelectedId) {
      const nextRow = nextId
        ? rows.find((entry) => entry.id === nextId) ?? null
        : null;
      onSelect?.(nextRow);
    }
  };

  const closeAndFocusTrigger = (row: AgentTimingRow, index: number) => {
    rowRefs.current[index]?.focus();
    commitOpenChange(row, false);
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(index + 1, rows.length - 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = rows.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    rowRefs.current[nextIndex]?.focus();
  };

  const handleEntryKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    row: AgentTimingRow,
    index: number,
    isOpen: boolean,
  ) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocusTrigger(row, index);
    }
  };

  return (
    <AgentPieceCard
      piece="agent-timing"
      title={normalizedTitle}
      description={normalizedDescription}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div data-slot="agent-timing" className="flex min-w-0 flex-col gap-3">
        <div
          data-slot="timing-toolbar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            {actorLabel ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="timing-actor"
              >
                {actorLabel}
              </Badge>
            ) : null}
            <Badge variant="secondary" data-slot="timing-summary">
              {summaryText}
            </Badge>
          </div>
          {summary.hasSteps ? (
            <span
              data-slot="timing-threshold"
              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
            >
              {thresholdNote}
            </span>
          ) : null}
        </div>

        {!summary.hasSteps ? (
          <p
            data-slot="timing-empty"
            className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-muted-foreground"
          >
            {MISSING_STEPS_TEXT}
          </p>
        ) : (
          <ol
            aria-label="Chronological run timing"
            data-slot="timing-rows"
            className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
          >
            {rows.map((row, index) => {
              const rowNumber = index + 1;
              const isOpen = activeSelectedId === row.id;
              const isFailed = row.kind === "step" && row.outcome === "failed";
              const triggerId = `${instanceId}-timing-row-${index}`;

              return (
                <li
                  key={row.id}
                  data-slot="timing-row"
                  data-row-kind={row.kind}
                  data-row-id={row.id}
                  data-row-index={rowNumber}
                  className="min-w-0"
                >
                  <Collapsible
                    open={isOpen}
                    onOpenChange={(nextOpen) => commitOpenChange(row, nextOpen)}
                  >
                    <div
                      data-slot="timing-entry"
                      data-row-kind={row.kind}
                      data-row-id={row.id}
                      onKeyDown={(event) =>
                        handleEntryKeyDown(event, row, index, isOpen)
                      }
                      className={cn(
                        "min-w-0 rounded-lg border",
                        row.kind === "gap"
                          ? "border-dashed border-border border-l-[3px] border-l-muted-foreground/50 bg-muted/30"
                          : isFailed
                            ? "border-destructive/40 border-l-[3px] border-l-destructive bg-destructive/5"
                            : "border-border border-l-[3px] border-l-secondary-foreground/40 bg-card",
                      )}
                    >
                      <CollapsibleTrigger asChild>
                        <Button
                          ref={(el) => {
                            rowRefs.current[index] = el;
                          }}
                          id={triggerId}
                          type="button"
                          variant="ghost"
                          data-timing-row={String(rowNumber)}
                          data-row-kind={row.kind}
                          data-row-id={row.id}
                          data-selected={isOpen ? "true" : "false"}
                          onKeyDown={(event) =>
                            handleTriggerKeyDown(event, index)
                          }
                          className={cn(
                            "h-auto! min-h-11 w-full min-w-0 max-w-full shrink scroll-my-3 cursor-pointer flex-wrap items-center justify-between! gap-x-3 gap-y-1.5 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere]",
                            isOpen
                              ? "rounded-t-lg rounded-b-none"
                              : "rounded-lg",
                            isOpen &&
                              (isFailed ? "bg-accent/50" : "bg-secondary/40"),
                          )}
                        >
                          {row.kind === "step" ? (
                            <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                              <span
                                data-slot="timing-time"
                                className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                              >
                                {formatClockTime(row.startSec)}
                              </span>
                              <span
                                data-slot="timing-tool"
                                className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                              >
                                {row.tool}
                              </span>
                            </span>
                          ) : (
                            <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                              <span
                                data-slot="timing-time"
                                className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                              >
                                {`${formatClockTime(row.startSec)}–${formatClockTime(row.endSec)}`}
                              </span>
                              <span
                                data-slot="timing-gap-label"
                                className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-muted-foreground"
                              >
                                {row.label}
                              </span>
                            </span>
                          )}

                          <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
                            <span
                              data-slot="timing-duration"
                              className={cn(
                                "min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums",
                                row.kind === "step"
                                  ? "text-foreground"
                                  : "text-muted-foreground",
                              )}
                            >
                              {formatDurationSec(row.durationSec)}
                            </span>
                            <AgentStatusBadge
                              status={
                                row.kind === "step" && row.outcome
                                  ? OUTCOME_META[row.outcome].status
                                  : "idle"
                              }
                              label={
                                row.kind === "step" ? row.outcomeLabel : "Gap"
                              }
                              slot="timing-status"
                              size="compact"
                            />
                            <AgentChevron open={isOpen} />
                          </span>
                        </Button>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div
                          role="region"
                          aria-labelledby={triggerId}
                          data-slot="timing-detail"
                          data-row-kind={row.kind}
                          data-row-id={row.id}
                          className="min-w-0 scroll-my-3 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3 py-3 text-sm sm:px-3.5"
                        >
                          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                            <p
                              data-slot="timing-detail-heading"
                              className={cn(
                                "m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums",
                                isFailed
                                  ? "text-destructive"
                                  : "text-foreground",
                              )}
                            >
                              {row.kind === "step"
                                ? `${row.tool} · ${row.outcomeLabel} · ${formatDurationSec(row.durationSec)}`
                                : `${row.label} · ${formatDurationSec(row.durationSec)}`}
                            </p>
                            <Button
                              type="button"
                              variant="outline"
                              data-timing-detail-close=""
                              onClick={() => closeAndFocusTrigger(row, index)}
                              className="h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                            >
                              Close
                            </Button>
                          </div>

                          <dl
                            data-slot="timing-detail-facts"
                            className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 rounded-md border bg-muted/30 px-3 py-2 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                          >
                            {(row.kind === "step"
                              ? [
                                  {
                                    label: "Step",
                                    slot: "timing-detail-step",
                                    value: `#${row.stepNumber} of ${summary.stepCount}`,
                                    mono: true,
                                  },
                                  {
                                    label: "Recorded window",
                                    slot: "timing-detail-window",
                                    value: `${formatClockTime(row.startSec)}–${formatClockTime(row.endSec)}`,
                                    mono: true,
                                  },
                                  {
                                    label: "Duration",
                                    slot: "timing-detail-duration",
                                    value: formatDurationSec(row.durationSec),
                                    mono: true,
                                  },
                                  {
                                    label: "Outcome",
                                    slot: "timing-detail-outcome",
                                    value: row.outcomeLabel,
                                    mono: false,
                                  },
                                ]
                              : [
                                  {
                                    label: "Recorded bounds",
                                    slot: "timing-detail-window",
                                    value: `${formatClockTime(row.startSec)}–${formatClockTime(row.endSec)}`,
                                    mono: true,
                                  },
                                  {
                                    label: "Gap duration",
                                    slot: "timing-detail-duration",
                                    value: formatDurationSec(row.durationSec),
                                    mono: true,
                                  },
                                  {
                                    label: "Position",
                                    slot: "timing-detail-position",
                                    value: formatGapPositionText(row),
                                    mono: false,
                                  },
                                ]
                            ).map((fact) => (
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

                          {row.kind === "gap" ? (
                            <p
                              data-slot="timing-detail-note"
                              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                            >
                              {`No step was recorded during this interval (threshold >= ${formatThresholdSec(summary.thresholdSec)}). No unrecorded activity is inferred.`}
                            </p>
                          ) : null}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </AgentPieceCard>
  );
}
