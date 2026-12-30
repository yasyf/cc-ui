import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import { Slider } from "../../shadcn/ui/slider.tsx";
import {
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

export const DEFAULT_TITLE_TEXT = "Tool call lens";
export const DEFAULT_STEP_SEC = 60;
export const SELECTION_RULE_TEXT =
  "Selection rule: calls whose start time falls inside [start, end] (inclusive).";
export const PERCENTILE_METHOD_TEXT =
  "Percentile method: nearest-rank p95 (ceil(0.95 × N) of sorted known durations; unknown durations excluded).";
export const EMPTY_CALLS_TEXT = "No tool calls recorded in this scope.";
export const EMPTY_WINDOW_TEXT = "No tool calls started in this time window.";
export const NO_KNOWN_DURATIONS_TEXT = "No known durations in window";
export const NO_CALLS_IN_WINDOW_TEXT = "No calls in window";
export const NO_P95_DRIVERS_TEXT =
  "No calls with known duration at or above p95 in this window.";
export const NO_DURATION_RECORDED_TEXT = "No duration recorded";
export const UNKNOWN_OUTCOME_TEXT = "Unknown";
export const NO_ARGUMENTS_TEXT = "No cleaned arguments recorded.";
export const OUTPUT_NOT_KEPT_TEXT = "Output not kept.";

export type ToolCallLensOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped"
  | "unknown";

export type ToolCallLensSortMode = "longest" | "time";
export type ToolCallLensFilterMode = "all" | "p95";

export interface ToolCallLensArgument {
  name: string;
  value: string;
}

export interface ToolCallLensCall {
  id: string;
  runLabel: string;
  tool: string;
  startedAtSec: number;
  durationSec?: number | null;
  outcome?: ToolCallLensOutcome | null;
  cleanedArguments?: readonly ToolCallLensArgument[] | null;
}

export interface ToolCallLensPreset {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
}

export interface ToolCallLensWindow {
  startSec: number;
  endSec: number;
}

export interface ToolCallLensResolvedCall {
  id: string;
  runLabel: string;
  tool: string;
  startedAtSec: number;
  startedAtLabel: string;
  durationSec?: number;
  durationLabel: string;
  outcome?: ToolCallLensOutcome;
  outcomeLabel: string;
  isFailed: boolean;
  isUnknownOutcome: boolean;
  cleanedArguments: readonly ToolCallLensArgument[];
}

export interface ToolCallLensWindowStats {
  startSec: number;
  endSec: number;
  windowLabel: string;
  totalCalls: number;
  knownDurationCount: number;
  unknownDurationCount: number;
  failedCount: number;
  unknownOutcomeCount: number;
  p95DurationSec: number | null;
  p95DurationLabel: string;
  p95Rank: number | null;
  p95DriverCount: number;
  p95DriverIds: readonly string[];
  calls: readonly ToolCallLensResolvedCall[];
}

export interface ToolCallLensModel {
  title?: string;
  scopeLabel: string;
  description?: string;
  ariaLabel: string;
  timelineStartSec: number;
  timelineEndSec: number;
  stepSec: number;
  coarseStepSec: number;
  maxKnownDurationSec: number | null;
  calls: readonly ToolCallLensResolvedCall[];
  presets: readonly ToolCallLensPreset[];
}

export interface ToolCallLensProps {
  title?: string;
  scopeLabel: string;
  description?: string;
  ariaLabel?: string;
  calls: readonly ToolCallLensCall[];
  timelineStartSec?: number;
  timelineEndSec?: number;
  defaultWindowStartSec?: number;
  defaultWindowEndSec?: number;
  stepSec?: number;
  presets?: readonly ToolCallLensPreset[];
  defaultSort?: ToolCallLensSortMode;
  defaultFilter?: ToolCallLensFilterMode;
  defaultSelectedId?: string | null;
  onWindowChange?: (
    window: ToolCallLensWindow,
    stats: ToolCallLensWindowStats,
  ) => void;
  onSelect?: (call: ToolCallLensResolvedCall | null) => void;
  className?: string;
}

const OUTCOME_META: Record<
  ToolCallLensOutcome,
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

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

const DESKTOP_GRID_CLASS =
  "md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.95fr)_minmax(0,0.9fr)_minmax(0,1.15fr)_auto] md:items-center md:gap-x-3!";

const CONTROL_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere]";

const ACTIVE_FORCED_CUE_CLASS =
  "forced-colors:underline forced-colors:decoration-2 forced-colors:underline-offset-4";

const HORIZONTAL_DRAG_THRESHOLD_PX = 8;
const VERTICAL_CANCEL_THRESHOLD_PX = 6;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

interface ExactDecimal {
  ticks: bigint;
  scale: number;
}

function parseDecimal(value: number, field = "ToolCallLens number"): ExactDecimal {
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

function compareExactNumbers(a: number, b: number, field: string): number {
  const da = parseDecimal(a, field);
  const db = parseDecimal(b, field);
  const scale = Math.max(da.scale, db.scale);
  const sa = scaleDecimal(da, scale);
  const sb = scaleDecimal(db, scale);
  if (sa === sb) return 0;
  return sa < sb ? -1 : 1;
}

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

function assertNonNegativeFinite(value: unknown, field: string): asserts value is number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${field} must be a non-negative finite number`);
  }
  parseDecimal(value, field);
}

function isCallOutcome(value: unknown): value is ToolCallLensOutcome {
  return typeof value === "string" && VALID_OUTCOMES.has(value);
}

export function clampToolCallLensWindow(
  startSec: number,
  endSec: number,
  minSec: number,
  maxSec: number,
): ToolCallLensWindow {
  const lo = Math.min(minSec, maxSec);
  const hi = Math.max(minSec, maxSec);
  const rawStart = Math.min(Math.max(startSec, lo), hi);
  const rawEnd = Math.min(Math.max(endSec, lo), hi);
  return rawStart <= rawEnd
    ? { startSec: rawStart, endSec: rawEnd }
    : { startSec: rawEnd, endSec: rawStart };
}

export function computeNearestRankP95(
  knownDurations: readonly number[],
): { p95Sec: number; rank: number } | null {
  if (knownDurations.length === 0) return null;
  let maxScale = 0;
  const parsed = knownDurations.map((duration, idx) => {
    assertNonNegativeFinite(duration, `knownDurations[${idx}]`);
    const dec = parseDecimal(duration, `knownDurations[${idx}]`);
    if (dec.scale > maxScale) maxScale = dec.scale;
    return { duration, dec };
  });
  parsed.sort((a, b) => {
    const sa = scaleDecimal(a.dec, maxScale);
    const sb = scaleDecimal(b.dec, maxScale);
    return sa === sb ? 0 : sa < sb ? -1 : 1;
  });
  const rank = Math.floor((95 * parsed.length + 99) / 100);
  const chosen = parsed[rank - 1];
  if (!chosen) return null;
  return { p95Sec: chosen.duration, rank };
}

export function evaluateToolCallLensWindow(
  calls: readonly ToolCallLensResolvedCall[],
  startSec: number,
  endSec: number,
): ToolCallLensWindowStats {
  assertNonNegativeFinite(startSec, "ToolCallLens window startSec");
  assertNonNegativeFinite(endSec, "ToolCallLens window endSec");
  const orderedStart =
    compareExactNumbers(startSec, endSec, "ToolCallLens window") <= 0
      ? startSec
      : endSec;
  const orderedEnd =
    compareExactNumbers(startSec, endSec, "ToolCallLens window") <= 0
      ? endSec
      : startSec;

  const inWindow: ToolCallLensResolvedCall[] = [];
  const knownDurations: number[] = [];
  let unknownDurationCount = 0;
  let failedCount = 0;
  let unknownOutcomeCount = 0;

  for (const call of calls) {
    const geStart =
      compareExactNumbers(
        call.startedAtSec,
        orderedStart,
        `ToolCallLens call "${call.id}" startedAtSec`,
      ) >= 0;
    const leEnd =
      compareExactNumbers(
        call.startedAtSec,
        orderedEnd,
        `ToolCallLens call "${call.id}" startedAtSec`,
      ) <= 0;
    if (!geStart || !leEnd) continue;

    inWindow.push(call);
    if (call.durationSec !== undefined) {
      knownDurations.push(call.durationSec);
    } else {
      unknownDurationCount += 1;
    }
    if (call.isFailed) failedCount += 1;
    if (call.isUnknownOutcome) unknownOutcomeCount += 1;
  }

  const p95 = computeNearestRankP95(knownDurations);
  const p95DurationSec = p95?.p95Sec ?? null;
  const p95Rank = p95?.rank ?? null;

  const p95DriverIds: string[] = [];
  if (p95DurationSec !== null) {
    for (const call of inWindow) {
      if (
        call.durationSec !== undefined &&
        compareExactNumbers(
          call.durationSec,
          p95DurationSec,
          `ToolCallLens call "${call.id}" durationSec`,
        ) >= 0
      ) {
        p95DriverIds.push(call.id);
      }
    }
  }

  const p95DurationLabel =
    inWindow.length === 0
      ? NO_CALLS_IN_WINDOW_TEXT
      : p95DurationSec === null
        ? NO_KNOWN_DURATIONS_TEXT
        : formatDurationSec(p95DurationSec);

  return {
    startSec: orderedStart,
    endSec: orderedEnd,
    windowLabel: `${formatClockTime(orderedStart)} – ${formatClockTime(orderedEnd)}`,
    totalCalls: inWindow.length,
    knownDurationCount: knownDurations.length,
    unknownDurationCount,
    failedCount,
    unknownOutcomeCount,
    p95DurationSec,
    p95DurationLabel,
    p95Rank,
    p95DriverCount: p95DriverIds.length,
    p95DriverIds,
    calls: inWindow,
  };
}

export function sortLensCalls(
  calls: readonly ToolCallLensResolvedCall[],
  mode: ToolCallLensSortMode,
): ToolCallLensResolvedCall[] {
  let startScale = 0;
  let durationScale = 0;
  const indexed = calls.map((call, index) => {
    const startDec = parseDecimal(
      call.startedAtSec,
      `ToolCallLens call "${call.id}" startedAtSec`,
    );
    if (startDec.scale > startScale) startScale = startDec.scale;
    const durationDec =
      call.durationSec !== undefined
        ? parseDecimal(
            call.durationSec,
            `ToolCallLens call "${call.id}" durationSec`,
          )
        : null;
    if (durationDec && durationDec.scale > durationScale) {
      durationScale = durationDec.scale;
    }
    return { call, index, startDec, durationDec };
  });

  const compareChronological = (
    a: (typeof indexed)[number],
    b: (typeof indexed)[number],
  ): number => {
    const aStart = scaleDecimal(a.startDec, startScale);
    const bStart = scaleDecimal(b.startDec, startScale);
    if (aStart !== bStart) return aStart < bStart ? -1 : 1;
    return a.index - b.index;
  };

  indexed.sort((a, b) => {
    if (mode === "longest") {
      if (a.durationDec === null && b.durationDec === null) {
        return compareChronological(a, b);
      }
      if (a.durationDec === null) return 1;
      if (b.durationDec === null) return -1;
      const aDur = scaleDecimal(a.durationDec, durationScale);
      const bDur = scaleDecimal(b.durationDec, durationScale);
      if (aDur !== bDur) return aDur > bDur ? -1 : 1;
    }
    return compareChronological(a, b);
  });

  return indexed.map((entry) => entry.call);
}

export function filterLensCalls(
  calls: readonly ToolCallLensResolvedCall[],
  mode: ToolCallLensFilterMode,
  driverIds: ReadonlySet<string>,
): ToolCallLensResolvedCall[] {
  if (mode === "p95") {
    return calls.filter((call) => driverIds.has(call.id));
  }
  return [...calls];
}

export function formatLensShowingCount(
  visibleCount: number,
  windowCount: number,
  scopeCount: number,
): string {
  const unit = scopeCount === 1 ? "call" : "calls";
  return `Showing ${visibleCount} of ${windowCount} in window (${scopeCount} ${unit} total)`;
}

export function formatUnknownDurationNote(unknownCount: number): string | null {
  if (unknownCount <= 0) return null;
  return unknownCount === 1
    ? "1 call has an unknown duration (excluded from p95)."
    : `${unknownCount} calls have unknown durations (excluded from p95).`;
}

export function buildToolCallLensModel(
  props: ToolCallLensProps,
): ToolCallLensModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("ToolCallLens requires a props object");
  }
  if (props.title !== undefined) {
    assertDisplaySafeText(props.title, "ToolCallLens title", false);
  }
  assertDisplaySafeText(props.scopeLabel, "ToolCallLens scopeLabel", true);
  if (props.description !== undefined) {
    assertDisplaySafeText(props.description, "ToolCallLens description", false);
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "ToolCallLens ariaLabel", false);
  }
  if (
    props.defaultSort !== undefined &&
    props.defaultSort !== "longest" &&
    props.defaultSort !== "time"
  ) {
    throw new TypeError(
      `ToolCallLens defaultSort has invalid value "${String(props.defaultSort)}"`,
    );
  }
  if (
    props.defaultFilter !== undefined &&
    props.defaultFilter !== "all" &&
    props.defaultFilter !== "p95"
  ) {
    throw new TypeError(
      `ToolCallLens defaultFilter has invalid value "${String(props.defaultFilter)}"`,
    );
  }
  if (
    props.defaultSelectedId !== undefined &&
    props.defaultSelectedId !== null
  ) {
    assertDisplaySafeText(
      props.defaultSelectedId,
      "ToolCallLens defaultSelectedId",
      false,
    );
  }
  if (!Array.isArray(props.calls)) {
    throw new TypeError("ToolCallLens requires a calls array");
  }
  if (props.timelineStartSec !== undefined) {
    assertNonNegativeFinite(
      props.timelineStartSec,
      "ToolCallLens timelineStartSec",
    );
  }
  if (props.timelineEndSec !== undefined) {
    assertNonNegativeFinite(
      props.timelineEndSec,
      "ToolCallLens timelineEndSec",
    );
  }
  if (props.defaultWindowStartSec !== undefined) {
    assertNonNegativeFinite(
      props.defaultWindowStartSec,
      "ToolCallLens defaultWindowStartSec",
    );
  }
  if (props.defaultWindowEndSec !== undefined) {
    assertNonNegativeFinite(
      props.defaultWindowEndSec,
      "ToolCallLens defaultWindowEndSec",
    );
  }
  if (props.stepSec !== undefined) {
    if (
      typeof props.stepSec !== "number" ||
      !Number.isFinite(props.stepSec) ||
      props.stepSec <= 0
    ) {
      throw new TypeError("ToolCallLens stepSec must be a positive finite number");
    }
    parseDecimal(props.stepSec, "ToolCallLens stepSec");
  }

  const seenIds = new Set<string>();
  const resolved: ToolCallLensResolvedCall[] = [];
  let minCallStart: number | null = null;
  let maxCallStart: number | null = null;
  let maxKnownDurationSec: number | null = null;

  for (const call of props.calls) {
    if (!call || typeof call !== "object" || Array.isArray(call)) {
      throw new TypeError("Each ToolCallLens call must be an object");
    }
    assertDisplaySafeText(call.id, "ToolCallLens call.id", true);
    const id = call.id.trim();
    if (seenIds.has(id)) {
      throw new TypeError(`Duplicate ToolCallLens call id "${id}"`);
    }
    seenIds.add(id);

    assertDisplaySafeText(
      call.runLabel,
      `ToolCallLens call "${id}" runLabel`,
      true,
    );
    assertDisplaySafeText(call.tool, `ToolCallLens call "${id}" tool`, true);
    assertNonNegativeFinite(
      call.startedAtSec,
      `ToolCallLens call "${id}" startedAtSec`,
    );

    if (
      minCallStart === null ||
      compareExactNumbers(call.startedAtSec, minCallStart, "startedAtSec") < 0
    ) {
      minCallStart = call.startedAtSec;
    }
    if (
      maxCallStart === null ||
      compareExactNumbers(call.startedAtSec, maxCallStart, "startedAtSec") > 0
    ) {
      maxCallStart = call.startedAtSec;
    }

    let durationSec: number | undefined;
    if (call.durationSec !== undefined && call.durationSec !== null) {
      const knownDuration: unknown = call.durationSec;
      assertNonNegativeFinite(
        knownDuration,
        `ToolCallLens call "${id}" durationSec`,
      );
      durationSec = knownDuration;
      if (
        maxKnownDurationSec === null ||
        compareExactNumbers(knownDuration, maxKnownDurationSec, "durationSec") > 0
      ) {
        maxKnownDurationSec = knownDuration;
      }
    }

    let outcome: ToolCallLensOutcome | undefined;
    if (call.outcome !== undefined && call.outcome !== null) {
      if (!isCallOutcome(call.outcome)) {
        throw new TypeError(
          `ToolCallLens call "${id}" has invalid outcome "${String(call.outcome)}"`,
        );
      }
      outcome = call.outcome;
    }

    const cleanedArguments: ToolCallLensArgument[] = [];
    if (
      call.cleanedArguments !== undefined &&
      call.cleanedArguments !== null
    ) {
      if (!Array.isArray(call.cleanedArguments)) {
        throw new TypeError(
          `ToolCallLens call "${id}" cleanedArguments must be an array`,
        );
      }
      for (const arg of call.cleanedArguments) {
        if (!arg || typeof arg !== "object" || Array.isArray(arg)) {
          throw new TypeError(
            `Each cleaned argument in call "${id}" must be an object`,
          );
        }
        assertDisplaySafeText(
          arg.name,
          `ToolCallLens call "${id}" argument name`,
          true,
        );
        assertDisplaySafeText(
          arg.value,
          `ToolCallLens call "${id}" argument "${arg.name.trim()}" value`,
          false,
        );
        cleanedArguments.push({
          name: arg.name.trim(),
          value: arg.value,
        });
      }
    }

    const isFailed = outcome === "failed";
    const isUnknownOutcome = outcome === undefined || outcome === "unknown";
    const outcomeLabel =
      outcome !== undefined
        ? OUTCOME_META[outcome].label
        : NO_OUTCOME_RECORDED_TEXT;
    const durationLabel =
      durationSec !== undefined
        ? formatDurationSec(durationSec)
        : NO_DURATION_RECORDED_TEXT;

    resolved.push({
      id,
      runLabel: call.runLabel.trim(),
      tool: call.tool.trim(),
      startedAtSec: call.startedAtSec,
      startedAtLabel: formatClockTime(call.startedAtSec),
      durationSec,
      durationLabel,
      outcome,
      outcomeLabel,
      isFailed,
      isUnknownOutcome,
      cleanedArguments,
    });
  }

  const timelineStartSec = props.timelineStartSec ?? minCallStart ?? 0;
  const timelineEndSec = props.timelineEndSec ?? maxCallStart ?? timelineStartSec;

  if (
    compareExactNumbers(
      timelineEndSec,
      timelineStartSec,
      "ToolCallLens timeline bounds",
    ) < 0
  ) {
    throw new TypeError(
      "ToolCallLens timelineEndSec must be greater than or equal to timelineStartSec",
    );
  }

  if (
    props.defaultWindowStartSec !== undefined &&
    props.defaultWindowEndSec !== undefined &&
    compareExactNumbers(
      props.defaultWindowEndSec,
      props.defaultWindowStartSec,
      "ToolCallLens default window bounds",
    ) < 0
  ) {
    throw new TypeError(
      "ToolCallLens defaultWindowEndSec must be greater than or equal to defaultWindowStartSec",
    );
  }

  const presets: ToolCallLensPreset[] = [];
  if (props.presets !== undefined) {
    if (!Array.isArray(props.presets)) {
      throw new TypeError("ToolCallLens presets must be an array");
    }
    const seenPresetIds = new Set<string>();
    for (const preset of props.presets) {
      if (!preset || typeof preset !== "object" || Array.isArray(preset)) {
        throw new TypeError("Each ToolCallLens preset must be an object");
      }
      assertDisplaySafeText(preset.id, "ToolCallLens preset.id", true);
      const pid = preset.id.trim();
      if (seenPresetIds.has(pid)) {
        throw new TypeError(`Duplicate ToolCallLens preset id "${pid}"`);
      }
      seenPresetIds.add(pid);
      assertDisplaySafeText(
        preset.label,
        `ToolCallLens preset "${pid}" label`,
        true,
      );
      assertNonNegativeFinite(
        preset.startSec,
        `ToolCallLens preset "${pid}" startSec`,
      );
      assertNonNegativeFinite(
        preset.endSec,
        `ToolCallLens preset "${pid}" endSec`,
      );
      if (
        compareExactNumbers(
          preset.endSec,
          preset.startSec,
          `ToolCallLens preset "${pid}"`,
        ) < 0
      ) {
        throw new TypeError(
          `ToolCallLens preset "${pid}" endSec must be >= startSec`,
        );
      }
      presets.push({
        id: pid,
        label: preset.label.trim(),
        startSec: Math.max(timelineStartSec, Math.min(timelineEndSec, preset.startSec)),
        endSec: Math.max(timelineStartSec, Math.min(timelineEndSec, preset.endSec)),
      });
    }
  }

  const spanSec = timelineEndSec - timelineStartSec;
  const stepSec =
    props.stepSec ??
    (spanSec > 0 && spanSec < DEFAULT_STEP_SEC
      ? Math.max(1, Math.round(spanSec / 10))
      : DEFAULT_STEP_SEC);
  const coarseStepSec = stepSec * 5;

  const rawTitle = props.title === undefined ? DEFAULT_TITLE_TEXT : props.title;
  const title = normalizeOptionalText(rawTitle);
  const scopeLabel = props.scopeLabel.trim();
  const description = normalizeOptionalText(props.description);
  const ariaLabel =
    normalizeOptionalText(props.ariaLabel) ?? title ?? DEFAULT_TITLE_TEXT;

  return {
    title,
    scopeLabel,
    description,
    ariaLabel,
    timelineStartSec,
    timelineEndSec,
    stepSec,
    coarseStepSec,
    maxKnownDurationSec,
    calls: resolved,
    presets,
  };
}

export function validateToolCallLensProps(props: ToolCallLensProps): void {
  buildToolCallLensModel(props);
}

function resolveDefaultFocusId(
  calls: readonly ToolCallLensResolvedCall[],
  openId: string | null,
): string | null {
  if (calls.length === 0) return null;
  if (openId !== null && calls.some((call) => call.id === openId)) {
    return openId;
  }
  return calls[0]?.id ?? null;
}

type PlotGestureState =
  | {
      mode: "pan";
      pointerId: number;
      startX: number;
      startY: number;
      anchorSec: number;
      initialStartSec: number;
      initialEndSec: number;
      committed: boolean;
    }
  | {
      mode: "brush";
      pointerId: number;
      startX: number;
      startY: number;
      anchorSec: number;
      committed: boolean;
    };

export function ToolCallLens(props: ToolCallLensProps) {
  const {
    defaultWindowStartSec,
    defaultWindowEndSec,
    defaultSort = "longest",
    defaultFilter = "all",
    defaultSelectedId = null,
    onWindowChange,
    onSelect,
    className,
  } = props;

  const model = buildToolCallLensModel(props);
  const timelineSpan = model.timelineEndSec - model.timelineStartSec;

  const [windowRange, setWindowRange] = React.useState<ToolCallLensWindow>(() =>
    clampToolCallLensWindow(
      defaultWindowStartSec ?? model.timelineStartSec,
      defaultWindowEndSec ?? model.timelineEndSec,
      model.timelineStartSec,
      model.timelineEndSec,
    ),
  );
  const [sortMode, setSortMode] =
    React.useState<ToolCallLensSortMode>(defaultSort);
  const [filterMode, setFilterMode] =
    React.useState<ToolCallLensFilterMode>(defaultFilter);
  const [activeHandle, setActiveHandle] = React.useState<"start" | "end">(
    "start",
  );

  const clampedWindow = clampToolCallLensWindow(
    windowRange.startSec,
    windowRange.endSec,
    model.timelineStartSec,
    model.timelineEndSec,
  );

  const windowStats = evaluateToolCallLensWindow(
    model.calls,
    clampedWindow.startSec,
    clampedWindow.endSec,
  );

  const driverIdSet = React.useMemo(
    () => new Set(windowStats.p95DriverIds),
    [windowStats.p95DriverIds],
  );

  const visibleCalls = sortLensCalls(
    filterLensCalls(windowStats.calls, filterMode, driverIdSet),
    sortMode,
  );

  const [openId, setOpenId] = React.useState<string | null>(() => {
    const initialId = normalizeSelectionId(defaultSelectedId);
    if (initialId === null) return null;
    return visibleCalls.some((call) => call.id === initialId)
      ? initialId
      : null;
  });

  const activeOpenCall =
    openId !== null
      ? (visibleCalls.find((call) => call.id === openId) ?? null)
      : null;
  const activeOpenId = activeOpenCall?.id ?? null;

  const [focusedCallId, setFocusedCallId] = React.useState<string | null>(() =>
    resolveDefaultFocusId(visibleCalls, activeOpenId),
  );

  const rowRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const activeEntryRef = React.useRef<HTMLDivElement | null>(null);
  const pendingRevealIdRef = React.useRef<string | null>(null);
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const dragRef = React.useRef<PlotGestureState | null>(null);
  const windowRef = React.useRef<ToolCallLensWindow>(clampedWindow);
  windowRef.current = clampedWindow;
  const instanceId = React.useId();

  const resolvedFocusId =
    focusedCallId !== null &&
    visibleCalls.some((call) => call.id === focusedCallId)
      ? focusedCallId
      : resolveDefaultFocusId(visibleCalls, activeOpenId);

  React.useEffect(() => {
    if (openId !== null && activeOpenId === null) {
      pendingRevealIdRef.current = null;
      setOpenId(null);
    }
  }, [openId, activeOpenId]);

  useIsomorphicLayoutEffect(() => {
    const pendingId = pendingRevealIdRef.current;
    if (pendingId === null) return;
    pendingRevealIdRef.current = null;
    const entry = activeEntryRef.current;
    if (
      activeOpenId !== pendingId ||
      !entry ||
      entry.dataset.callId !== pendingId ||
      typeof entry.scrollIntoView !== "function"
    ) {
      return;
    }
    const doc = entry.ownerDocument;
    const viewportHeight =
      doc.documentElement?.clientHeight || doc.defaultView?.innerHeight || 0;
    const viewportWidth =
      doc.documentElement?.clientWidth || doc.defaultView?.innerWidth || 0;
    const entryRect = entry.getBoundingClientRect();
    const isRectVisible = (rect: DOMRect) =>
      rect.top >= 0 &&
      rect.bottom <= viewportHeight &&
      (viewportWidth <= 0 || (rect.left >= 0 && rect.right <= viewportWidth));
    const trigger = entry.querySelector<HTMLElement>("button[data-lens-row]");
    const detail = entry.querySelector<HTMLElement>('[data-slot="lens-detail"]');
    const closeBtn = detail?.querySelector<HTMLElement>(
      "button[data-lens-detail-close]",
    );
    if (
      viewportHeight > 0 &&
      isRectVisible(entryRect) &&
      (!trigger || isRectVisible(trigger.getBoundingClientRect())) &&
      (!detail || isRectVisible(detail.getBoundingClientRect())) &&
      (!closeBtn || isRectVisible(closeBtn.getBoundingClientRect()))
    ) {
      return;
    }
    entry.scrollIntoView({
      block:
        viewportHeight > 0 && entryRect.height > viewportHeight - 24
          ? "start"
          : "nearest",
      inline: "nearest",
    });
  });

  const commitWindow = (nextStart: number, nextEnd: number) => {
    const next = clampToolCallLensWindow(
      nextStart,
      nextEnd,
      model.timelineStartSec,
      model.timelineEndSec,
    );
    const current = windowRef.current;
    if (
      next.startSec === current.startSec &&
      next.endSec === current.endSec
    ) {
      return;
    }
    windowRef.current = next;
    pendingRevealIdRef.current = null;
    setWindowRange(next);
    const nextStats = evaluateToolCallLensWindow(
      model.calls,
      next.startSec,
      next.endSec,
    );
    onWindowChange?.(next, nextStats);
    if (activeOpenId !== null) {
      const nextDriverIds = new Set(nextStats.p95DriverIds);
      const nextVisible = filterLensCalls(
        nextStats.calls,
        filterMode,
        nextDriverIds,
      );
      if (!nextVisible.some((call) => call.id === activeOpenId)) {
        setOpenId(null);
        onSelect?.(null);
      }
    }
  };

  const clientXToSec = (clientX: number): number => {
    const plot = plotRef.current;
    if (!plot || timelineSpan <= 0) return model.timelineStartSec;
    const rect = plot.getBoundingClientRect();
    if (rect.width <= 0) return model.timelineStartSec;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const raw = model.timelineStartSec + ratio * timelineSpan;
    const snapped =
      timelineSpan >= 60 ? Math.round(raw) : Math.round(raw * 10) / 10;
    return Math.min(
      Math.max(snapped, model.timelineStartSec),
      model.timelineEndSec,
    );
  };

  const beginPlotGesture = (
    event: React.PointerEvent<HTMLElement>,
    state: PlotGestureState,
  ) => {
    if (timelineSpan <= 0) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = state;
  };

  const handlePlotPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (timelineSpan <= 0) return;
    const anchorSec = clientXToSec(event.clientX);
    beginPlotGesture(event, {
      mode: "brush",
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      anchorSec,
      committed: false,
    });
  };

  const handleSelectionPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (timelineSpan <= 0) return;
    event.stopPropagation();
    const anchorSec = clientXToSec(event.clientX);
    beginPlotGesture(event, {
      mode: "pan",
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      anchorSec,
      initialStartSec: clampedWindow.startSec,
      initialEndSec: clampedWindow.endSec,
      committed: false,
    });
  };

  const handlePlotPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (
      event.pointerType === "mouse" &&
      event.isTrusted &&
      (event.buttons & 1) === 0
    ) {
      dragRef.current = null;
      return;
    }

    if (!drag.committed) {
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (absY >= VERTICAL_CANCEL_THRESHOLD_PX && absY > absX) {
        dragRef.current = null;
        return;
      }
      if (absX < HORIZONTAL_DRAG_THRESHOLD_PX || absX <= absY) {
        return;
      }
      drag.committed = true;
      if (event.pointerType !== "touch") {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Synthetic pointer events without an active pointer id still work via move/up.
        }
      }
    }

    event.preventDefault();
    const sec = clientXToSec(event.clientX);
    if (drag.mode === "brush") {
      commitWindow(Math.min(drag.anchorSec, sec), Math.max(drag.anchorSec, sec));
    } else {
      const width = drag.initialEndSec - drag.initialStartSec;
      const delta = sec - drag.anchorSec;
      const maxStart = model.timelineEndSec - width;
      const nextStart = Math.min(
        Math.max(drag.initialStartSec + delta, model.timelineStartSec),
        maxStart,
      );
      commitWindow(nextStart, nextStart + width);
    }
  };

  const endPlotGesture = (event: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore synthetic pointer capture release errors.
    }
  };

  const handleSliderValueChange = (nextValues: number[]) => {
    const nextStart = nextValues[0];
    const nextEnd = nextValues[1];
    if (nextStart === undefined || nextEnd === undefined) return;
    commitWindow(nextStart, nextEnd);
  };

  const handleSliderKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    handle: "start" | "end",
  ) => {
    if (timelineSpan <= 0) return;
    const delta = event.shiftKey ? model.coarseStepSec : model.stepSec;
    let nextStart = clampedWindow.startSec;
    let nextEnd = clampedWindow.endSec;

    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      if (handle === "start") {
        nextStart = Math.max(model.timelineStartSec, clampedWindow.startSec - delta);
      } else {
        nextEnd = Math.max(clampedWindow.startSec, clampedWindow.endSec - delta);
      }
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      if (handle === "start") {
        nextStart = Math.min(clampedWindow.endSec, clampedWindow.startSec + delta);
      } else {
        nextEnd = Math.min(model.timelineEndSec, clampedWindow.endSec + delta);
      }
    } else if (event.key === "PageDown") {
      if (handle === "start") {
        nextStart = Math.max(
          model.timelineStartSec,
          clampedWindow.startSec - model.coarseStepSec,
        );
      } else {
        nextEnd = Math.max(
          clampedWindow.startSec,
          clampedWindow.endSec - model.coarseStepSec,
        );
      }
    } else if (event.key === "PageUp") {
      if (handle === "start") {
        nextStart = Math.min(
          clampedWindow.endSec,
          clampedWindow.startSec + model.coarseStepSec,
        );
      } else {
        nextEnd = Math.min(
          model.timelineEndSec,
          clampedWindow.endSec + model.coarseStepSec,
        );
      }
    } else if (event.key === "Home") {
      if (handle === "start") {
        nextStart = model.timelineStartSec;
      } else {
        nextEnd = clampedWindow.startSec;
      }
    } else if (event.key === "End") {
      if (handle === "start") {
        nextStart = clampedWindow.endSec;
      } else {
        nextEnd = model.timelineEndSec;
      }
    } else {
      return;
    }

    event.preventDefault();
    setActiveHandle(handle);
    commitWindow(nextStart, nextEnd);
  };

  const commitOpenChange = (
    call: ToolCallLensResolvedCall,
    nextOpen: boolean,
  ) => {
    const nextId = nextOpen
      ? call.id
      : activeOpenId === call.id
        ? null
        : activeOpenId;
    const shouldReveal = nextOpen && nextId !== activeOpenId;
    pendingRevealIdRef.current = shouldReveal ? nextId : null;
    setOpenId(nextId);
    if (nextId !== activeOpenId) {
      onSelect?.(nextId ? call : null);
    }
  };

  const closeAndFocusTrigger = (call: ToolCallLensResolvedCall) => {
    setFocusedCallId(call.id);
    rowRefs.current.get(call.id)?.focus();
    commitOpenChange(call, false);
  };

  const handleSortChange = (nextSort: ToolCallLensSortMode) => {
    if (nextSort === sortMode) return;
    pendingRevealIdRef.current = null;
    setSortMode(nextSort);
  };

  const handleFilterChange = (nextFilter: ToolCallLensFilterMode) => {
    if (nextFilter === filterMode) return;
    pendingRevealIdRef.current = null;
    setFilterMode(nextFilter);
    if (activeOpenId !== null) {
      const nextVisible = filterLensCalls(
        windowStats.calls,
        nextFilter,
        driverIdSet,
      );
      if (!nextVisible.some((call) => call.id === activeOpenId)) {
        setOpenId(null);
        onSelect?.(null);
      }
    }
  };

  const handleRootKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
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
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") {
      nextIndex = Math.min(index + 1, visibleCalls.length - 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = visibleCalls.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const targetCall = visibleCalls[nextIndex];
    if (!targetCall) return;
    setFocusedCallId(targetCall.id);
    rowRefs.current.get(targetCall.id)?.focus();
  };

  const handleEntryKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    call: ToolCallLensResolvedCall,
    isOpen: boolean,
  ) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocusTrigger(call);
    }
  };

  const startRatio =
    timelineSpan > 0
      ? (clampedWindow.startSec - model.timelineStartSec) / timelineSpan
      : 0;
  const endRatio =
    timelineSpan > 0
      ? (clampedWindow.endSec - model.timelineStartSec) / timelineSpan
      : 1;
  const isFullWindow =
    clampedWindow.startSec === model.timelineStartSec &&
    clampedWindow.endSec === model.timelineEndSec;
  const canPanWindow =
    timelineSpan > 0 &&
    !isFullWindow &&
    clampedWindow.endSec > clampedWindow.startSec;
  const pointerStepSec =
    timelineSpan >= 60
      ? 1
      : timelineSpan >= 1
        ? 0.1
        : timelineSpan > 0
          ? Math.max(0.001, Number((timelineSpan / 100).toPrecision(2)))
          : 1;
  const sliderMax =
    timelineSpan > 0 ? model.timelineEndSec : model.timelineStartSec + 1;
  const sliderValues =
    timelineSpan > 0
      ? [clampedWindow.startSec, clampedWindow.endSec]
      : [model.timelineStartSec, model.timelineStartSec + 1];
  const stepLabel = formatDurationSec(model.stepSec);
  const showingText = formatLensShowingCount(
    visibleCalls.length,
    windowStats.totalCalls,
    model.calls.length,
  );
  const unknownDurationNote = formatUnknownDurationNote(
    windowStats.unknownDurationCount,
  );
  const midpointSec = model.timelineStartSec + Math.round(timelineSpan / 2);
  const p95LineBottomPct =
    windowStats.p95DurationSec !== null &&
    model.maxKnownDurationSec !== null &&
    model.maxKnownDurationSec > 0
      ? Math.min(
          100,
          Math.max(
            4,
            (windowStats.p95DurationSec / model.maxKnownDurationSec) * 100,
          ),
        )
      : null;

  return (
    <AgentPieceCard
      piece="tool-call-lens"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="tool-call-lens"
        data-window-start={String(clampedWindow.startSec)}
        data-window-end={String(clampedWindow.endSec)}
        onKeyDown={handleRootKeyDown}
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="lens-meta"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            <Badge variant="outline" size="compact" data-slot="lens-scope">
              {model.scopeLabel}
            </Badge>
            <Badge
              variant="secondary"
              size="compact"
              role="status"
              data-slot="lens-showing"
            >
              {showingText}
            </Badge>
          </div>
        </div>

        {model.calls.length === 0 ? (
          <div className="flex min-w-0 flex-col gap-2">
            <p
              data-slot="lens-empty-scope"
              className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-muted-foreground"
            >
              {EMPTY_CALLS_TEXT}
            </p>
            <div
              data-slot="lens-methodology"
              className="flex min-w-0 flex-col gap-0.5 text-xs text-foreground/75"
            >
              <p
                data-slot="lens-selection-rule"
                className="m-0 min-w-0 [overflow-wrap:anywhere]"
              >
                {SELECTION_RULE_TEXT}
              </p>
              <p
                data-slot="lens-percentile-method"
                className="m-0 min-w-0 [overflow-wrap:anywhere]"
              >
                {PERCENTILE_METHOD_TEXT}
              </p>
            </div>
          </div>
        ) : (
          <>
            <div
              data-slot="lens-readout"
              className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3"
            >
              <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border bg-muted/30 px-3 py-2">
                <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground/70">
                  Selected window
                </span>
                <span
                  data-slot="lens-window-range"
                  className="min-w-0 [overflow-wrap:anywhere] font-mono text-sm font-semibold tabular-nums text-foreground"
                >
                  {windowStats.windowLabel}
                </span>
                <span
                  data-slot="lens-window-counts"
                  className="min-w-0 [overflow-wrap:anywhere] text-xs text-foreground/75"
                >
                  {windowStats.totalCalls === 1
                    ? "1 call in window"
                    : `${windowStats.totalCalls} calls in window`}
                </span>
              </div>

              <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border bg-muted/30 px-3 py-2">
                <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground/70">
                  Window p95
                </span>
                <span
                  data-slot="lens-p95-value"
                  className="min-w-0 [overflow-wrap:anywhere] font-mono text-sm font-semibold tabular-nums text-foreground"
                >
                  {windowStats.p95DurationLabel}
                </span>
                <span
                  data-slot="lens-p95-sample"
                  className="min-w-0 [overflow-wrap:anywhere] text-xs text-foreground/75"
                >
                  {windowStats.p95Rank !== null
                    ? `Rank ${windowStats.p95Rank} of ${windowStats.knownDurationCount} known`
                    : windowStats.totalCalls === 0
                      ? "0 known durations"
                      : `0 of ${windowStats.totalCalls} have known duration`}
                </span>
              </div>

              <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border bg-muted/30 px-3 py-2">
                <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground/70">
                  p95 drivers
                </span>
                <span
                  data-slot="lens-drivers-summary"
                  className="min-w-0 [overflow-wrap:anywhere] font-mono text-sm font-semibold tabular-nums text-foreground"
                >
                  {windowStats.p95DurationSec === null
                    ? "0 drivers"
                    : windowStats.p95DriverCount === 1
                      ? "1 call >= p95"
                      : `${windowStats.p95DriverCount} calls >= p95`}
                </span>
                <span
                  data-slot="lens-unknown-duration-note"
                  className="min-w-0 [overflow-wrap:anywhere] text-xs text-foreground/75"
                >
                  {windowStats.totalCalls === 0
                    ? `${NO_CALLS_IN_WINDOW_TEXT}.`
                    : (unknownDurationNote ??
                      "All calls in window have known durations.")}
                </span>
              </div>
            </div>

            <div
              data-slot="lens-methodology"
              className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-border/70 bg-muted/20 px-3 py-2 text-xs text-foreground/75"
            >
              <p
                data-slot="lens-selection-rule"
                className="m-0 min-w-0 [overflow-wrap:anywhere]"
              >
                {SELECTION_RULE_TEXT}
              </p>
              <p
                data-slot="lens-percentile-method"
                className="m-0 min-w-0 [overflow-wrap:anywhere]"
              >
                {PERCENTILE_METHOD_TEXT}
              </p>
            </div>

            <section
              aria-label="Time window selector"
              data-slot="lens-timeline"
              className="flex min-w-0 flex-col gap-2 rounded-lg border bg-card p-3"
            >
              <div
                data-slot="lens-legend"
                className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground/75"
              >
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs bg-destructive"
                  />
                  <span>p95 driver</span>
                </span>
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs bg-foreground/70"
                  />
                  <span>In window</span>
                </span>
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs border border-dashed border-foreground/80 bg-background"
                  />
                  <span>Unknown duration (excluded)</span>
                </span>
                <span className="inline-flex min-w-0 items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs bg-muted-foreground/30"
                  />
                  <span>Outside window</span>
                </span>
              </div>

              <div
                data-slot="lens-track"
                onPointerMove={handlePlotPointerMove}
                onPointerUp={endPlotGesture}
                onPointerCancel={endPlotGesture}
                onLostPointerCapture={(event) => {
                  if (event.target === event.currentTarget) {
                    endPlotGesture(event);
                  }
                }}
                className="relative h-28 w-full min-w-0 select-none touch-pan-y rounded-md border bg-muted/20"
              >
                <div
                  ref={plotRef}
                  data-slot="lens-plot"
                  onPointerDown={handlePlotPointerDown}
                  className="absolute inset-y-2 left-[22px] right-[22px] cursor-crosshair touch-pan-y border-b border-border"
                >
                  <div
                    data-slot="lens-window-selection"
                    onPointerDown={
                      canPanWindow ? handleSelectionPointerDown : undefined
                    }
                    style={{
                      left: `${startRatio * 100}%`,
                      width: `${Math.max((endRatio - startRatio) * 100, 0)}%`,
                      boxShadow:
                        endRatio > startRatio
                          ? "inset 2px 0 0 var(--primary), inset -2px 0 0 var(--primary)"
                          : undefined,
                    }}
                    className={cn(
                      "absolute inset-y-0 z-10 touch-pan-y bg-primary/10",
                      canPanWindow
                        ? "cursor-grab active:cursor-grabbing"
                        : "pointer-events-none",
                    )}
                  >
                    {p95LineBottomPct !== null ? (
                      <div
                        aria-hidden="true"
                        data-slot="lens-p95-line"
                        style={{ bottom: `${p95LineBottomPct}%` }}
                        className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-destructive/80"
                      />
                    ) : null}
                  </div>

                  {model.calls.map((call) => {
                    if (
                      compareExactNumbers(
                        call.startedAtSec,
                        model.timelineStartSec,
                        "bar timeline start",
                      ) < 0 ||
                      compareExactNumbers(
                        call.startedAtSec,
                        model.timelineEndSec,
                        "bar timeline end",
                      ) > 0
                    ) {
                      return null;
                    }
                    const ratio =
                      timelineSpan > 0
                        ? Math.min(
                            Math.max(
                              (call.startedAtSec - model.timelineStartSec) /
                                timelineSpan,
                              0,
                            ),
                            1,
                          )
                        : 0.5;
                    const inWin =
                      compareExactNumbers(
                        call.startedAtSec,
                        clampedWindow.startSec,
                        "bar start",
                      ) >= 0 &&
                      compareExactNumbers(
                        call.startedAtSec,
                        clampedWindow.endSec,
                        "bar end",
                      ) <= 0;
                    const isDriver = inWin && driverIdSet.has(call.id);
                    const isUnknown = call.durationSec === undefined;
                    const heightPct =
                      call.durationSec === undefined
                        ? 14
                        : model.maxKnownDurationSec !== null &&
                            model.maxKnownDurationSec > 0
                          ? Math.max(
                              8,
                              Math.round(
                                (call.durationSec / model.maxKnownDurationSec) *
                                  100,
                              ),
                            )
                          : 12;

                    return (
                      <span
                        key={call.id}
                        aria-hidden="true"
                        data-slot="lens-bar"
                        data-call-id={call.id}
                        data-in-window={inWin ? "true" : "false"}
                        data-p95-driver={isDriver ? "true" : "false"}
                        data-unknown-duration={isUnknown ? "true" : "false"}
                        style={{
                          left: `calc((100% - 6px) * ${ratio})`,
                          height: `${heightPct}%`,
                        }}
                        className={cn(
                          "pointer-events-none absolute bottom-0 z-10 w-1.5 rounded-t-xs",
                          !inWin
                            ? "bg-muted-foreground/30"
                            : isUnknown
                              ? "border border-dashed border-foreground/80 bg-background"
                              : isDriver
                                ? "bg-destructive"
                                : "bg-foreground/70",
                        )}
                      />
                    );
                  })}
                </div>

                <Slider
                  aria-label="Time window range"
                  min={model.timelineStartSec}
                  max={sliderMax}
                  step={pointerStepSec}
                  value={sliderValues}
                  disabled={timelineSpan <= 0}
                  preserveThumbOrder
                  thumbAlignment="edge"
                  onValueChange={handleSliderValueChange}
                  style={{ touchAction: "pan-y" }}
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full [&>span:has([data-active='true'])]:z-20 [&>span:has(:focus-visible)]:z-30"
                  trackClassName="pointer-events-none h-full w-full rounded-none bg-transparent"
                  rangeClassName="pointer-events-none rounded-none bg-transparent"
                  thumbProps={[
                    {
                      "aria-label": "Window start time",
                      "aria-valuemin": model.timelineStartSec,
                      "aria-valuemax": clampedWindow.endSec,
                      "aria-valuenow": clampedWindow.startSec,
                      "aria-valuetext": formatClockTime(clampedWindow.startSec),
                      "data-lens-handle": "start",
                      "data-active": activeHandle === "start" ? "true" : "false",
                      onFocus: () => setActiveHandle("start"),
                      onPointerDown: () => setActiveHandle("start"),
                      onKeyDown: (e) => handleSliderKeyDown(e, "start"),
                      className:
                        "pointer-events-auto flex h-24 w-11 cursor-ew-resize touch-none items-center justify-center rounded-md border-0 bg-transparent shadow-none hover:ring-0",
                      children: (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none flex h-8 w-3.5 items-center justify-center rounded-sm border-2 border-primary bg-background shadow-xs"
                        >
                          <span className="h-3.5 w-0.5 rounded-full bg-primary" />
                        </span>
                      ),
                    },
                    {
                      "aria-label": "Window end time",
                      "aria-valuemin": clampedWindow.startSec,
                      "aria-valuemax": model.timelineEndSec,
                      "aria-valuenow": clampedWindow.endSec,
                      "aria-valuetext": formatClockTime(clampedWindow.endSec),
                      "data-lens-handle": "end",
                      "data-active": activeHandle === "end" ? "true" : "false",
                      onFocus: () => setActiveHandle("end"),
                      onPointerDown: () => setActiveHandle("end"),
                      onKeyDown: (e) => handleSliderKeyDown(e, "end"),
                      className:
                        "pointer-events-auto flex h-24 w-11 cursor-ew-resize touch-none items-center justify-center rounded-md border-0 bg-transparent shadow-none hover:ring-0",
                      children: (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none flex h-8 w-3.5 items-center justify-center rounded-sm border-2 border-primary bg-background shadow-xs"
                        >
                          <span className="h-3.5 w-0.5 rounded-full bg-primary" />
                        </span>
                      ),
                    },
                  ]}
                />
              </div>

              <div
                data-slot="lens-axis"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums text-foreground/70"
              >
                <span data-slot="lens-axis-start">
                  {formatClockTime(model.timelineStartSec)}
                </span>
                {timelineSpan > 0 ? (
                  <span
                    data-slot="lens-axis-mid"
                    className="hidden sm:inline"
                  >
                    {formatClockTime(midpointSec)}
                  </span>
                ) : null}
                <span data-slot="lens-axis-end">
                  {formatClockTime(model.timelineEndSec)}
                </span>
              </div>

              <div
                data-slot="lens-window-controls"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 pt-1"
              >
                <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                  <div
                    role="group"
                    aria-label="Adjust window start"
                    className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      data-lens-step="start-earlier"
                      aria-label={`Move window start earlier by ${stepLabel}`}
                      disabled={clampedWindow.startSec <= model.timelineStartSec}
                      onClick={() =>
                        commitWindow(
                          Math.max(
                            model.timelineStartSec,
                            clampedWindow.startSec - model.stepSec,
                          ),
                          clampedWindow.endSec,
                        )
                      }
                      className={CONTROL_BUTTON_CLASS}
                    >
                      Start −
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      data-lens-step="start-later"
                      aria-label={`Move window start later by ${stepLabel}`}
                      disabled={clampedWindow.startSec >= clampedWindow.endSec}
                      onClick={() =>
                        commitWindow(
                          Math.min(
                            clampedWindow.endSec,
                            clampedWindow.startSec + model.stepSec,
                          ),
                          clampedWindow.endSec,
                        )
                      }
                      className={CONTROL_BUTTON_CLASS}
                    >
                      Start +
                    </Button>
                  </div>

                  <div
                    role="group"
                    aria-label="Adjust window end"
                    className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      data-lens-step="end-earlier"
                      aria-label={`Move window end earlier by ${stepLabel}`}
                      disabled={clampedWindow.endSec <= clampedWindow.startSec}
                      onClick={() =>
                        commitWindow(
                          clampedWindow.startSec,
                          Math.max(
                            clampedWindow.startSec,
                            clampedWindow.endSec - model.stepSec,
                          ),
                        )
                      }
                      className={CONTROL_BUTTON_CLASS}
                    >
                      End −
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      data-lens-step="end-later"
                      aria-label={`Move window end later by ${stepLabel}`}
                      disabled={clampedWindow.endSec >= model.timelineEndSec}
                      onClick={() =>
                        commitWindow(
                          clampedWindow.startSec,
                          Math.min(
                            model.timelineEndSec,
                            clampedWindow.endSec + model.stepSec,
                          ),
                        )
                      }
                      className={CONTROL_BUTTON_CLASS}
                    >
                      End +
                    </Button>
                  </div>
                </div>

                <Button
                  type="button"
                  variant={isFullWindow ? "default" : "outline"}
                  aria-pressed={isFullWindow}
                  data-lens-reset-window=""
                  onClick={() =>
                    commitWindow(model.timelineStartSec, model.timelineEndSec)
                  }
                  className={cn(
                    CONTROL_BUTTON_CLASS,
                    isFullWindow && ACTIVE_FORCED_CUE_CLASS,
                  )}
                >
                  Full window
                </Button>
              </div>

              {model.presets.length > 0 ? (
                <div
                  role="group"
                  aria-label="Window presets"
                  data-slot="lens-presets"
                  className="flex min-w-0 flex-wrap items-center gap-1.5 border-t border-border/70 pt-2"
                >
                  {model.presets.map((preset) => {
                    const isActive =
                      clampedWindow.startSec === preset.startSec &&
                      clampedWindow.endSec === preset.endSec;
                    return (
                      <Button
                        key={preset.id}
                        type="button"
                        variant={isActive ? "default" : "outline"}
                        aria-pressed={isActive}
                        data-lens-preset={preset.id}
                        onClick={() =>
                          commitWindow(preset.startSec, preset.endSec)
                        }
                        className={cn(
                          CONTROL_BUTTON_CLASS,
                          isActive && ACTIVE_FORCED_CUE_CLASS,
                        )}
                      >
                        {preset.label}
                      </Button>
                    );
                  })}
                </div>
              ) : null}
            </section>

            <div
              data-slot="lens-list-controls"
              className="flex min-w-0 flex-wrap items-center justify-between gap-2"
            >
              <div
                role="group"
                aria-label="Sort calls in window"
                data-slot="lens-sort-group"
                className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5"
              >
                <Button
                  type="button"
                  variant={sortMode === "longest" ? "default" : "outline"}
                  aria-pressed={sortMode === "longest"}
                  data-lens-sort="longest"
                  onClick={() => handleSortChange("longest")}
                  className={cn(
                    CONTROL_BUTTON_CLASS,
                    sortMode === "longest" && ACTIVE_FORCED_CUE_CLASS,
                  )}
                >
                  Longest first
                </Button>
                <Button
                  type="button"
                  variant={sortMode === "time" ? "default" : "outline"}
                  aria-pressed={sortMode === "time"}
                  data-lens-sort="time"
                  onClick={() => handleSortChange("time")}
                  className={cn(
                    CONTROL_BUTTON_CLASS,
                    sortMode === "time" && ACTIVE_FORCED_CUE_CLASS,
                  )}
                >
                  Time order
                </Button>
              </div>

              <div
                role="group"
                aria-label="Filter calls in window"
                data-slot="lens-filter-group"
                className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5"
              >
                <Button
                  type="button"
                  variant={filterMode === "all" ? "default" : "outline"}
                  aria-pressed={filterMode === "all"}
                  data-lens-filter="all"
                  onClick={() => handleFilterChange("all")}
                  className={cn(
                    CONTROL_BUTTON_CLASS,
                    filterMode === "all" && ACTIVE_FORCED_CUE_CLASS,
                  )}
                >
                  {`In window ${windowStats.totalCalls}`}
                </Button>
                <Button
                  type="button"
                  variant={filterMode === "p95" ? "default" : "outline"}
                  aria-pressed={filterMode === "p95"}
                  data-lens-filter="p95"
                  onClick={() => handleFilterChange("p95")}
                  className={cn(
                    CONTROL_BUTTON_CLASS,
                    filterMode === "p95" && ACTIVE_FORCED_CUE_CLASS,
                  )}
                >
                  {`p95 drivers ${windowStats.p95DriverCount}`}
                </Button>
              </div>
            </div>

            {windowStats.totalCalls === 0 ? (
              <div
                data-slot="lens-empty-window"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-foreground/75"
              >
                <p className="m-0 min-w-0 [overflow-wrap:anywhere]">
                  {EMPTY_WINDOW_TEXT}
                </p>
                {!isFullWindow ? (
                  <Button
                    type="button"
                    variant="outline"
                    data-lens-empty-reset=""
                    onClick={() =>
                      commitWindow(model.timelineStartSec, model.timelineEndSec)
                    }
                    className={CONTROL_BUTTON_CLASS}
                  >
                    Show full window
                  </Button>
                ) : null}
              </div>
            ) : visibleCalls.length === 0 ? (
              <p
                data-slot="lens-no-drivers"
                className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-foreground/75"
              >
                {NO_P95_DRIVERS_TEXT}
              </p>
            ) : (
              <div className="flex min-w-0 flex-col gap-1.5">
                <div
                  aria-hidden="true"
                  data-slot="lens-columns"
                  className={cn(
                    "hidden min-w-0 border border-transparent border-l-[3px] px-3 text-xs font-medium text-muted-foreground md:grid",
                    DESKTOP_GRID_CLASS,
                  )}
                >
                  <span data-slot="lens-col-tool" className="min-w-0">
                    Tool
                  </span>
                  <span data-slot="lens-col-run" className="min-w-0">
                    Run
                  </span>
                  <span data-slot="lens-col-start" className="min-w-0">
                    Start
                  </span>
                  <span
                    data-slot="lens-col-duration"
                    className="min-w-0 text-right"
                  >
                    Duration
                  </span>
                  <span
                    data-slot="lens-col-status"
                    className="min-w-0 text-right"
                  >
                    Status / p95
                  </span>
                  <span className="size-3.5" />
                </div>

                <ol
                  aria-label="Tool calls in selected window"
                  data-slot="lens-rows"
                  className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
                >
                  {visibleCalls.map((call, index) => {
                    const rowNumber = index + 1;
                    const isOpen = activeOpenId === call.id;
                    const isFocused = call.id === resolvedFocusId;
                    const isDriver = driverIdSet.has(call.id);
                    const isUnknownDuration = call.durationSec === undefined;
                    const triggerId = `${instanceId}-lens-row-${index}`;
                    const badgeStatus: AgentStatus = call.outcome
                      ? OUTCOME_META[call.outcome].status
                      : "idle";

                    return (
                      <li
                        key={call.id}
                        data-slot="lens-row"
                        data-row-index={rowNumber}
                        data-call-id={call.id}
                        data-p95-driver={isDriver ? "true" : "false"}
                        data-unknown-duration={
                          isUnknownDuration ? "true" : "false"
                        }
                        className="min-w-0"
                      >
                        <Collapsible
                          open={isOpen}
                          onOpenChange={(nextOpen) => {
                            setFocusedCallId(call.id);
                            commitOpenChange(call, nextOpen);
                          }}
                        >
                          <div
                            ref={isOpen ? activeEntryRef : undefined}
                            data-slot="lens-entry"
                            data-call-id={call.id}
                            data-p95-driver={isDriver ? "true" : "false"}
                            onKeyDown={(event) =>
                              handleEntryKeyDown(event, call, isOpen)
                            }
                            className={cn(
                              "min-w-0 scroll-my-3 rounded-lg border bg-card",
                              isDriver || call.isFailed
                                ? "border-destructive/40 border-l-[3px] border-l-destructive bg-destructive/5"
                                : "border-border border-l-[3px] border-l-secondary-foreground/40",
                            )}
                          >
                            <CollapsibleTrigger asChild>
                              <Button
                                ref={(el) => {
                                  if (el) {
                                    rowRefs.current.set(call.id, el);
                                  } else {
                                    rowRefs.current.delete(call.id);
                                  }
                                }}
                                id={triggerId}
                                type="button"
                                variant="ghost"
                                tabIndex={isFocused ? 0 : -1}
                                data-lens-row={String(rowNumber)}
                                data-call-id={call.id}
                                data-p95-driver={isDriver ? "true" : "false"}
                                data-selected={isOpen ? "true" : "false"}
                                onFocus={() => setFocusedCallId(call.id)}
                                onKeyDown={(event) =>
                                  handleTriggerKeyDown(event, index)
                                }
                                className={cn(
                                  "relative h-auto! min-h-11 min-w-11 w-full max-w-full shrink! scroll-my-3 cursor-pointer flex-wrap items-center justify-start! gap-x-2.5 gap-y-1.5 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere] focus-visible:z-10 forced-colors:focus-visible:outline-offset-4! md:grid!",
                                  DESKTOP_GRID_CLASS,
                                  isOpen
                                    ? "rounded-t-lg rounded-b-none"
                                    : "rounded-lg",
                                  isOpen &&
                                    (isDriver || call.isFailed
                                      ? "bg-accent/50"
                                      : "bg-secondary/40"),
                                )}
                              >
                                <span
                                  data-slot="lens-call-tool"
                                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                                >
                                  {call.tool}
                                </span>

                                <span
                                  data-slot="lens-call-run"
                                  className="flex min-w-0 max-w-full items-center"
                                >
                                  <Badge
                                    variant="outline"
                                    size="compact"
                                    data-slot="lens-call-run-badge"
                                  >
                                    {call.runLabel}
                                  </Badge>
                                </span>

                                <span
                                  data-slot="lens-call-start"
                                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground/75"
                                >
                                  {call.startedAtLabel}
                                </span>

                                <span
                                  data-slot="lens-call-duration"
                                  className={cn(
                                    "min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums md:text-right",
                                    isUnknownDuration
                                      ? "text-foreground/75"
                                      : "font-medium text-foreground",
                                  )}
                                >
                                  {call.durationLabel}
                                </span>

                                <span
                                  data-slot="lens-call-status"
                                  className="flex min-w-0 max-w-full flex-wrap items-center gap-1 md:justify-end"
                                >
                                  {isDriver ? (
                                    <Badge
                                      variant="destructive"
                                      size="compact"
                                      data-slot="lens-driver-badge"
                                    >
                                      p95 driver
                                    </Badge>
                                  ) : isUnknownDuration ? (
                                    <Badge
                                      variant="muted"
                                      size="compact"
                                      data-slot="lens-excluded-badge"
                                    >
                                      Excluded from p95
                                    </Badge>
                                  ) : null}
                                  <AgentStatusBadge
                                    status={badgeStatus}
                                    label={call.outcomeLabel}
                                    slot="lens-outcome-badge"
                                    size="compact"
                                  />
                                </span>

                                <span className="ml-auto flex shrink-0 items-center md:ml-0">
                                  <AgentChevron open={isOpen} />
                                </span>
                              </Button>
                            </CollapsibleTrigger>

                            <CollapsibleContent>
                              <div
                                role="region"
                                aria-labelledby={triggerId}
                                data-slot="lens-detail"
                                data-call-id={call.id}
                                className="min-w-0 scroll-my-3 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3 py-3 text-sm sm:px-3.5"
                              >
                                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                                  <p
                                    data-slot="lens-detail-heading"
                                    className={cn(
                                      "m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums",
                                      isDriver || call.isFailed
                                        ? "text-destructive"
                                        : "text-foreground",
                                    )}
                                  >
                                    {`${call.tool} · ${call.runLabel} · ${call.startedAtLabel}`}
                                  </p>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    data-lens-detail-close=""
                                    onClick={() => closeAndFocusTrigger(call)}
                                    className="h-auto! min-h-11 min-w-11 shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                                  >
                                    Close
                                  </Button>
                                </div>

                                <p
                                  data-slot="lens-detail-p95-note"
                                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-foreground/75"
                                >
                                  {isUnknownDuration
                                    ? "Duration not recorded; excluded from window p95."
                                    : isDriver
                                      ? `Included in window p95 (${windowStats.p95DurationLabel}) and at or above the p95 threshold.`
                                      : `Included in window p95 (${windowStats.p95DurationLabel}); below the p95 threshold.`}
                                </p>

                                {call.cleanedArguments.length > 0 ? (
                                  <div className="min-w-0 space-y-1.5">
                                    <p
                                      data-slot="lens-detail-args-heading"
                                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
                                    >
                                      Cleaned arguments
                                    </p>
                                    <dl
                                      data-slot="lens-detail-args"
                                      className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 rounded-md border bg-muted/30 px-3 py-2 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                                    >
                                      {call.cleanedArguments.map(
                                        (arg, argIdx) => (
                                          <React.Fragment
                                            key={`${arg.name}-${argIdx}`}
                                          >
                                            <dt
                                              data-slot="lens-arg-name"
                                              className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs font-medium text-muted-foreground"
                                            >
                                              {arg.name}
                                            </dt>
                                            <dd
                                              data-slot="lens-arg-value"
                                              className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs text-foreground"
                                            >
                                              {arg.value}
                                            </dd>
                                          </React.Fragment>
                                        ),
                                      )}
                                    </dl>
                                  </div>
                                ) : (
                                  <p
                                    data-slot="lens-detail-args-empty"
                                    className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                                  >
                                    {NO_ARGUMENTS_TEXT}
                                  </p>
                                )}

                                <p
                                  data-slot="lens-detail-output-note"
                                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                                >
                                  {OUTPUT_NOT_KEPT_TEXT}
                                </p>
                              </div>
                            </CollapsibleContent>
                          </div>
                        </Collapsible>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </>
        )}
      </div>
    </AgentPieceCard>
  );
}
