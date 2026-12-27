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
import {
  formatMonitorCost,
  NO_OUTCOME_RECORDED_TEXT,
  type AgentMonitorReportedCost,
} from "../agent-monitor/index.tsx";
import {
  formatClockTime,
  formatClockWindow,
} from "../agent-timing/index.tsx";

export { NO_OUTCOME_RECORDED_TEXT, type AgentMonitorReportedCost };

export const MIN_BAR_WIDTH_PCT = 1.5;
export const MISSING_CALLS_TEXT = "No recorded calls in this run.";
export const START_NOT_RECORDED_TEXT = "Start time not recorded";
export const DURATION_NOT_RECORDED_TEXT = "Duration not recorded";
export const NO_RUN_COST_RECORDED_TEXT = "No run cost recorded";

export type TraceWaterfallScale = "call-time" | "full-run";

export type TraceWaterfallCallOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped";

export interface TraceWaterfallCall {
  id: string;
  tool: string;
  startSec?: number | null;
  durationSec?: number | null;
  outcome?: TraceWaterfallCallOutcome;
  outcomeLabel?: string;
}

export interface TraceWaterfallBarGeometry {
  plotted: boolean;
  isZeroDuration: boolean;
  rawLeftPct: number;
  rawWidthPct: number;
  displayLeftPct: number;
  displayWidthPct: number;
  isMinWidthExaggerated: boolean;
  isLeftShifted: boolean;
  sharePct: number;
  shareText: string;
  unplottedReason?: string;
}

export interface TraceWaterfallResolvedCall {
  id: string;
  callNumber: number;
  tool: string;
  startSec?: number;
  endSec?: number;
  durationSec?: number;
  startText: string;
  endText?: string;
  durationText: string;
  outcome?: TraceWaterfallCallOutcome;
  outcomeLabel: string;
  callTimeBar: TraceWaterfallBarGeometry;
  fullRunBar: TraceWaterfallBarGeometry;
}

export interface TraceWaterfallRunCost {
  isReported: boolean;
  dollars?: number;
  summaryText: string;
  detailText: string;
}

export interface TraceWaterfallModel {
  actor?: string;
  runId?: string;
  taskId?: string;
  runStartSec: number;
  runEndSec: number;
  runDurationSec: number;
  runWindowText: string;
  runCost: TraceWaterfallRunCost;
  calls: readonly TraceWaterfallResolvedCall[];
  plottedCallCount: number;
  timedCallCount: number;
  missingDurationCount: number;
  missingStartCount: number;
  recordedCallsTotalSec: number;
  activeSpanSec: number;
  omittedGapSec: number;
  hasOverlap: boolean;
  slowestCalls: readonly TraceWaterfallResolvedCall[];
  leadText: string;
  callTimeExaggeratedCount: number;
  fullRunExaggeratedCount: number;
}

export interface TraceWaterfallProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  actor?: string;
  runId?: string;
  taskId?: string;
  runStartSec: number;
  runEndSec: number;
  runCost?: AgentMonitorReportedCost | null;
  calls?: readonly TraceWaterfallCall[] | null;
  scale?: TraceWaterfallScale;
  defaultScale?: TraceWaterfallScale;
  onScaleChange?: (scale: TraceWaterfallScale) => void;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (call: TraceWaterfallResolvedCall | null) => void;
  className?: string;
}

const OUTCOME_META: Record<
  TraceWaterfallCallOutcome,
  { label: string; status: AgentStatus }
> = {
  succeeded: { label: "Succeeded", status: "done" },
  failed: { label: "Failed", status: "failed" },
  running: { label: "Running", status: "running" },
  blocked: { label: "Blocked", status: "blocked" },
  stopped: { label: "Stopped", status: "stopped" },
};

const VALID_OUTCOMES = new Set<string>(Object.keys(OUTCOME_META));
const VALID_SCALES = new Set<string>(["call-time", "full-run"]);

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/;

const VIEWPORT_MARGIN_PX = 6;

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
  field = "TraceWaterfall number",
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

function formatCanonicalTicks(ticks: bigint, scale: number): string {
  if (ticks === 0n) return "0";
  const sign = ticks < 0n ? "-" : "";
  const digits = (ticks < 0n ? -ticks : ticks).toString();
  if (scale <= 0) {
    return `${sign}${digits}`;
  }
  const padded =
    digits.length <= scale ? digits.padStart(scale + 1, "0") : digits;
  const split = padded.length - scale;
  const intPart = padded.slice(0, split);
  const fracPart = padded.slice(split).replace(/0+$/, "");
  return fracPart.length > 0
    ? `${sign}${intPart}.${fracPart}`
    : `${sign}${intPart}`;
}

function ticksToNumber(ticks: bigint, scale: number): number {
  return Number(formatCanonicalTicks(ticks, scale));
}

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

function isTraceWaterfallOutcome(
  value: unknown,
): value is TraceWaterfallCallOutcome {
  return typeof value === "string" && VALID_OUTCOMES.has(value);
}

function isTraceWaterfallScale(value: unknown): value is TraceWaterfallScale {
  return typeof value === "string" && VALID_SCALES.has(value);
}

function roundTicksToSixPlaces(dec: ExactDecimal): bigint {
  const shift = dec.scale - 6;
  const divisor = 10n ** BigInt(shift);
  const quotient = dec.ticks / divisor;
  const remainder = dec.ticks % divisor;
  return remainder * 2n >= divisor ? quotient + 1n : quotient;
}

/**
 * Formats a non-negative duration in seconds. Values with up to six decimal places
 * format exactly (`0.04 s`, `12.64 s`, `8 min`, `7m 47.36s`); finer values round to
 * six decimal places and prefix `~` (or `<0.000001 s` below `0.0000005 s`) so
 * approximations are marked explicitly.
 */
export function formatWaterfallDuration(sec: number): string {
  if (typeof sec !== "number" || !Number.isFinite(sec) || sec < 0) {
    throw new TypeError(
      "TraceWaterfall duration must be a non-negative finite number",
    );
  }
  if (sec === 0) return "0 s";
  const dec = parseDecimal(sec, "TraceWaterfall durationSec");
  const isRounded = dec.scale > 6;
  const scale = isRounded ? 6 : dec.scale;
  const ticks = isRounded ? roundTicksToSixPlaces(dec) : dec.ticks;
  if (isRounded && ticks === 0n) {
    return "<0.000001 s";
  }
  const prefix = isRounded ? "~" : "";
  const minuteUnit = 60n * 10n ** BigInt(scale);
  if (ticks < minuteUnit) {
    return `${prefix}${formatCanonicalTicks(ticks, scale)} s`;
  }
  const minutes = ticks / minuteUnit;
  const remTicks = ticks % minuteUnit;
  if (remTicks === 0n) {
    return `${prefix}${minutes.toString()} min`;
  }
  return `${prefix}${minutes.toString()}m ${formatCanonicalTicks(remTicks, scale)}s`;
}

function formatSharePercent(durationTicks: bigint, denomTicks: bigint): string {
  if (durationTicks <= 0n || denomTicks <= 0n) return "0%";
  const scaled = durationTicks * 10_000n;
  if (scaled < denomTicks) return "<0.01%";
  const hundredths = scaled / denomTicks;
  const remainder = scaled % denomTicks;
  if (remainder === 0n) {
    return `${formatCanonicalTicks(hundredths, 2)}%`;
  }
  const rounded = remainder * 2n >= denomTicks ? hundredths + 1n : hundredths;
  return `~${formatCanonicalTicks(rounded, 2)}%`;
}

function buildUnplottedBar(reason: string): TraceWaterfallBarGeometry {
  return {
    plotted: false,
    isZeroDuration: false,
    rawLeftPct: 0,
    rawWidthPct: 0,
    displayLeftPct: 0,
    displayWidthPct: 0,
    isMinWidthExaggerated: false,
    isLeftShifted: false,
    sharePct: 0,
    shareText: "0%",
    unplottedReason: reason,
  };
}

function buildPlottedBar(
  offsetTicks: bigint,
  durationTicks: bigint,
  denomTicks: bigint,
  isZeroDuration: boolean,
): TraceWaterfallBarGeometry {
  const offsetRatio =
    denomTicks > 0n ? Number(offsetTicks) / Number(denomTicks) : 0;
  const rawLeftPct = Math.max(0, Math.min(100, offsetRatio * 100));
  if (isZeroDuration) {
    return {
      plotted: true,
      isZeroDuration: true,
      rawLeftPct,
      rawWidthPct: 0,
      displayLeftPct: rawLeftPct,
      displayWidthPct: 0,
      isMinWidthExaggerated: false,
      isLeftShifted: false,
      sharePct: 0,
      shareText: "0%",
    };
  }
  const widthRatio =
    denomTicks > 0n ? Number(durationTicks) / Number(denomTicks) : 0;
  const rawWidthPct = Math.max(0, Math.min(100, widthRatio * 100));
  const isMinWidthExaggerated =
    denomTicks > 0n
      ? durationTicks * 200n < denomTicks * 3n
      : rawWidthPct < MIN_BAR_WIDTH_PCT;
  const displayWidthPct = isMinWidthExaggerated
    ? MIN_BAR_WIDTH_PCT
    : Math.min(100, rawWidthPct);
  const displayLeftPct = Math.max(
    0,
    Math.min(rawLeftPct, 100 - displayWidthPct),
  );
  const isLeftShifted =
    isMinWidthExaggerated &&
    denomTicks > 0n &&
    offsetTicks * 200n > denomTicks * 197n;
  return {
    plotted: true,
    isZeroDuration: false,
    rawLeftPct,
    rawWidthPct,
    displayLeftPct,
    displayWidthPct,
    isMinWidthExaggerated,
    isLeftShifted,
    sharePct: rawWidthPct,
    shareText: formatSharePercent(durationTicks, denomTicks),
  };
}

interface PreparedCall {
  index: number;
  id: string;
  tool: string;
  startDec?: ExactDecimal;
  durationDec?: ExactDecimal;
  outcome?: TraceWaterfallCallOutcome;
  outcomeLabel: string;
}

interface ActiveCluster {
  startTicks: bigint;
  endTicks: bigint;
  axisOffsetTicks: bigint;
}

function resolveRunCost(
  runCost: AgentMonitorReportedCost | null | undefined,
): TraceWaterfallRunCost {
  const resolved = formatMonitorCost(runCost, true);
  if (!resolved.isReported) {
    return {
      isReported: false,
      summaryText: NO_RUN_COST_RECORDED_TEXT,
      detailText: `${NO_RUN_COST_RECORDED_TEXT} (per-call cost not recorded)`,
    };
  }
  return {
    isReported: true,
    dollars: resolved.dollars,
    summaryText: `${resolved.text} per run (not per call)`,
    detailText: `${resolved.text} for the entire run (not per call)`,
  };
}

function formatLeadSentence(options: {
  calls: readonly TraceWaterfallResolvedCall[];
  slowestCalls: readonly TraceWaterfallResolvedCall[];
  timedCallCount: number;
  missingDurationCount: number;
  recordedCallsTotalSec: number;
  runDurationSec: number;
  hasRoundedCallDuration: boolean;
}): string {
  const {
    calls,
    slowestCalls,
    timedCallCount,
    missingDurationCount,
    recordedCallsTotalSec,
    runDurationSec,
    hasRoundedCallDuration,
  } = options;
  const runDurText = formatWaterfallDuration(runDurationSec);

  if (calls.length === 0) {
    return `No recorded calls in ${runDurText}`;
  }
  if (timedCallCount === 0 || slowestCalls.length === 0) {
    const countLabel = calls.length === 1 ? "1 call" : `${calls.length} calls`;
    return `No recorded call durations · ${countLabel} in ${runDurText}`;
  }

  const firstSlowest = slowestCalls[0]!;
  const slowestPart =
    slowestCalls.length === 1
      ? firstSlowest.outcome
        ? `Slowest call: ${firstSlowest.tool} (${firstSlowest.durationText}, ${firstSlowest.outcomeLabel.toLowerCase()})`
        : `Slowest call: ${firstSlowest.tool} (${firstSlowest.durationText})`
      : `Slowest calls (tied): ${slowestCalls.map((c) => c.tool).join(", ")} (${firstSlowest.durationText} each)`;

  const totalText = formatWaterfallDuration(recordedCallsTotalSec);
  const summedBeforeRounding = timedCallCount > 1 && hasRoundedCallDuration;
  if (missingDurationCount === 0) {
    const sumNote = summedBeforeRounding ? " (summed before rounding)" : "";
    return `${slowestPart} · ${totalText} of calls${sumNote} in ${runDurText}`;
  }
  const timedLabel =
    timedCallCount === 1 ? "1 timed call" : `${timedCallCount} timed calls`;
  const missingLabel = `${missingDurationCount} missing duration`;
  const detailNote = summedBeforeRounding
    ? `summed before rounding, ${missingLabel}`
    : missingLabel;
  return `${slowestPart} · ${totalText} across ${timedLabel} (${detailNote}) in ${runDurText}`;
}

export function formatWaterfallAxisNote(
  model: TraceWaterfallModel,
  scale: TraceWaterfallScale,
): string {
  if (model.calls.length === 0) {
    return "No recorded calls to plot on this run's axis.";
  }
  if (model.plottedCallCount === 0) {
    return "No calls have both recorded start time and duration to plot on this axis.";
  }

  const exaggeratedCount =
    scale === "call-time"
      ? model.callTimeExaggeratedCount
      : model.fullRunExaggeratedCount;

  const hasUnplotted = model.plottedCallCount < model.calls.length;
  const baseNote =
    scale === "call-time"
      ? hasUnplotted
        ? `Call time omits gaps between plotted calls across ${model.runWindowText} and preserves overlaps.`
        : model.omittedGapSec > 0
          ? `Call time omits ${formatWaterfallDuration(model.omittedGapSec)} of idle gaps across ${model.runWindowText} and preserves overlaps.`
          : `Call time shows the active call span across ${model.runWindowText} (no idle gaps omitted) and preserves overlaps.`
      : `Full run places calls on the actual run clock (${formatClockTime(model.runStartSec)}–${formatClockTime(model.runEndSec)}, ${formatWaterfallDuration(model.runDurationSec)}).`;

  if (exaggeratedCount === 0) {
    return baseNote;
  }
  const barSubject =
    exaggeratedCount === 1
      ? `1 tiny bar under ${MIN_BAR_WIDTH_PCT}% width is`
      : `${exaggeratedCount} tiny bars under ${MIN_BAR_WIDTH_PCT}% width are`;
  const markerNoun = exaggeratedCount === 1 ? "dashed marker" : "dashed markers";
  return `${baseNote} ${barSubject} widened to ${MIN_BAR_WIDTH_PCT}% minimum for visibility (${markerNoun}); edges may shift and apparent overlaps may be artificial—read printed times and durations.`;
}

export function buildTraceWaterfallModel(
  props: TraceWaterfallProps,
): TraceWaterfallModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("TraceWaterfall requires a props object");
  }
  if (props.title !== undefined) {
    assertDisplaySafeText(props.title, "TraceWaterfall title", false);
  }
  if (props.description !== undefined) {
    assertDisplaySafeText(
      props.description,
      "TraceWaterfall description",
      false,
    );
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "TraceWaterfall ariaLabel", false);
  }
  if (props.actor !== undefined) {
    assertDisplaySafeText(props.actor, "TraceWaterfall actor", false);
  }
  if (props.runId !== undefined) {
    assertDisplaySafeText(props.runId, "TraceWaterfall runId", false);
  }
  if (props.taskId !== undefined) {
    assertDisplaySafeText(props.taskId, "TraceWaterfall taskId", false);
  }
  if (props.scale !== undefined && !isTraceWaterfallScale(props.scale)) {
    throw new TypeError(
      `TraceWaterfall scale must be "call-time" or "full-run"`,
    );
  }
  if (
    props.defaultScale !== undefined &&
    !isTraceWaterfallScale(props.defaultScale)
  ) {
    throw new TypeError(
      `TraceWaterfall defaultScale must be "call-time" or "full-run"`,
    );
  }
  if (props.selectedId !== undefined && props.selectedId !== null) {
    assertDisplaySafeText(props.selectedId, "TraceWaterfall selectedId", false);
  }
  if (
    props.defaultSelectedId !== undefined &&
    props.defaultSelectedId !== null
  ) {
    assertDisplaySafeText(
      props.defaultSelectedId,
      "TraceWaterfall defaultSelectedId",
      false,
    );
  }

  if (
    typeof props.runStartSec !== "number" ||
    !Number.isFinite(props.runStartSec) ||
    props.runStartSec < 0
  ) {
    throw new TypeError(
      "TraceWaterfall runStartSec must be a non-negative finite number",
    );
  }
  if (
    typeof props.runEndSec !== "number" ||
    !Number.isFinite(props.runEndSec) ||
    props.runEndSec < props.runStartSec
  ) {
    throw new TypeError(
      "TraceWaterfall runEndSec must be a finite number >= runStartSec",
    );
  }

  const runCost = resolveRunCost(props.runCost);
  const runStartDec = parseDecimal(
    props.runStartSec,
    "TraceWaterfall runStartSec",
  );
  const runEndDec = parseDecimal(props.runEndSec, "TraceWaterfall runEndSec");
  let commonScale = Math.max(runStartDec.scale, runEndDec.scale);

  const preparedCalls: PreparedCall[] = [];
  if (props.calls !== undefined && props.calls !== null) {
    if (!Array.isArray(props.calls)) {
      throw new TypeError(
        "TraceWaterfall calls must be an array, null, or undefined",
      );
    }
    const seenIds = new Set<string>();
    for (let index = 0; index < props.calls.length; index += 1) {
      const call = props.calls[index];
      if (!call || typeof call !== "object" || Array.isArray(call)) {
        throw new TypeError("Each TraceWaterfall call must be an object");
      }
      assertDisplaySafeText(call.id, "TraceWaterfall call.id", true);
      const trimmedId = call.id.trim();
      if (seenIds.has(trimmedId)) {
        throw new TypeError(`Duplicate TraceWaterfall call id "${trimmedId}"`);
      }
      seenIds.add(trimmedId);

      assertDisplaySafeText(
        call.tool,
        `TraceWaterfall call "${trimmedId}" tool`,
        true,
      );

      let startDec: ExactDecimal | undefined;
      if (call.startSec !== undefined && call.startSec !== null) {
        if (
          typeof call.startSec !== "number" ||
          !Number.isFinite(call.startSec) ||
          call.startSec < props.runStartSec ||
          call.startSec > props.runEndSec
        ) {
          throw new TypeError(
            `TraceWaterfall call "${trimmedId}" startSec must be within [runStartSec, runEndSec]`,
          );
        }
        startDec = parseDecimal(
          call.startSec,
          `TraceWaterfall call "${trimmedId}" startSec`,
        );
        commonScale = Math.max(commonScale, startDec.scale);
      }

      let durationDec: ExactDecimal | undefined;
      if (call.durationSec !== undefined && call.durationSec !== null) {
        if (
          typeof call.durationSec !== "number" ||
          !Number.isFinite(call.durationSec) ||
          call.durationSec < 0
        ) {
          throw new TypeError(
            `TraceWaterfall call "${trimmedId}" durationSec must be a non-negative finite number`,
          );
        }
        durationDec = parseDecimal(
          call.durationSec,
          `TraceWaterfall call "${trimmedId}" durationSec`,
        );
        commonScale = Math.max(commonScale, durationDec.scale);
        if (startDec) {
          const boundScale = Math.max(
            startDec.scale,
            durationDec.scale,
            runEndDec.scale,
          );
          if (
            scaleDecimal(startDec, boundScale) +
              scaleDecimal(durationDec, boundScale) >
            scaleDecimal(runEndDec, boundScale)
          ) {
            throw new TypeError(
              `TraceWaterfall call "${trimmedId}" durationSec exceeds runEndSec`,
            );
          }
        }
      }

      let outcome: TraceWaterfallCallOutcome | undefined;
      if (call.outcome !== undefined) {
        if (!isTraceWaterfallOutcome(call.outcome)) {
          throw new TypeError(
            `TraceWaterfall call "${trimmedId}" has invalid outcome "${String(call.outcome)}"`,
          );
        }
        outcome = call.outcome;
      }
      if (call.outcomeLabel !== undefined) {
        assertDisplaySafeText(
          call.outcomeLabel,
          `TraceWaterfall call "${trimmedId}" outcomeLabel`,
          false,
        );
      }

      const outcomeLabel = outcome
        ? (normalizeOptionalText(call.outcomeLabel) ??
          OUTCOME_META[outcome].label)
        : NO_OUTCOME_RECORDED_TEXT;

      preparedCalls.push({
        index,
        id: trimmedId,
        tool: call.tool.trim(),
        startDec,
        durationDec,
        outcome,
        outcomeLabel,
      });
    }
  }

  const runStartTicks = scaleDecimal(runStartDec, commonScale);
  const runEndTicks = scaleDecimal(runEndDec, commonScale);
  const runDurationTicks = runEndTicks - runStartTicks;
  const runDurationSec = ticksToNumber(runDurationTicks, commonScale);

  const scaledCalls = preparedCalls
    .map((entry) => {
      const startTicks = entry.startDec
        ? scaleDecimal(entry.startDec, commonScale)
        : undefined;
      const durationTicks = entry.durationDec
        ? scaleDecimal(entry.durationDec, commonScale)
        : undefined;
      const endTicks =
        startTicks !== undefined && durationTicks !== undefined
          ? startTicks + durationTicks
          : undefined;
      return {
        ...entry,
        startTicks,
        durationTicks,
        endTicks,
      };
    })
    .sort((a, b) => {
      if (a.startTicks !== undefined && b.startTicks !== undefined) {
        if (a.startTicks < b.startTicks) return -1;
        if (a.startTicks > b.startTicks) return 1;
        return a.index - b.index;
      }
      if (a.startTicks !== undefined) return -1;
      if (b.startTicks !== undefined) return 1;
      return a.index - b.index;
    });

  // Merge overlapping/adjacent timed intervals to omit idle gaps while preserving overlaps.
  const plottedEntries = scaledCalls.filter(
    (entry) => entry.startTicks !== undefined && entry.endTicks !== undefined,
  );
  const clusters: ActiveCluster[] = [];
  for (const entry of plottedEntries) {
    const startTicks = entry.startTicks!;
    const endTicks = entry.endTicks!;
    const last = clusters[clusters.length - 1];
    if (!last || startTicks > last.endTicks) {
      const prevOffset = last
        ? last.axisOffsetTicks + (last.endTicks - last.startTicks)
        : 0n;
      clusters.push({
        startTicks,
        endTicks,
        axisOffsetTicks: prevOffset,
      });
    } else if (endTicks > last.endTicks) {
      last.endTicks = endTicks;
    }
  }

  let activeSpanTicks = 0n;
  for (const cluster of clusters) {
    activeSpanTicks += cluster.endTicks - cluster.startTicks;
  }

  let recordedCallsTotalTicks = 0n;
  let timedCallCount = 0;
  let missingDurationCount = 0;
  let missingStartCount = 0;
  let maxDurationTicks: bigint | null = null;
  let hasRoundedCallDuration = false;

  for (const entry of scaledCalls) {
    if (entry.startTicks === undefined) {
      missingStartCount += 1;
    }
    if (entry.durationTicks === undefined) {
      missingDurationCount += 1;
    } else {
      timedCallCount += 1;
      recordedCallsTotalTicks += entry.durationTicks;
      if (entry.durationDec && entry.durationDec.scale > 6) {
        hasRoundedCallDuration = true;
      }
      if (maxDurationTicks === null || entry.durationTicks > maxDurationTicks) {
        maxDurationTicks = entry.durationTicks;
      }
    }
  }

  const activeSpanSec = ticksToNumber(activeSpanTicks, commonScale);
  const recordedCallsTotalSec = ticksToNumber(
    recordedCallsTotalTicks,
    commonScale,
  );
  const omittedGapTicks =
    runDurationTicks > activeSpanTicks
      ? runDurationTicks - activeSpanTicks
      : 0n;
  const omittedGapSec = ticksToNumber(omittedGapTicks, commonScale);
  const hasOverlap = recordedCallsTotalTicks > activeSpanTicks;

  const mapToClusterOffset = (startTicks: bigint): bigint => {
    for (const cluster of clusters) {
      if (startTicks >= cluster.startTicks && startTicks <= cluster.endTicks) {
        return cluster.axisOffsetTicks + (startTicks - cluster.startTicks);
      }
    }
    return 0n;
  };

  let callTimeExaggeratedCount = 0;
  let fullRunExaggeratedCount = 0;

  const resolvedCalls: TraceWaterfallResolvedCall[] = scaledCalls.map(
    (entry, idx) => {
      const startSec =
        entry.startTicks !== undefined
          ? ticksToNumber(entry.startTicks, commonScale)
          : undefined;
      const durationSec =
        entry.durationTicks !== undefined
          ? ticksToNumber(entry.durationTicks, commonScale)
          : undefined;
      const endSec =
        entry.endTicks !== undefined
          ? ticksToNumber(entry.endTicks, commonScale)
          : undefined;

      const startText =
        startSec !== undefined
          ? formatClockTime(startSec)
          : START_NOT_RECORDED_TEXT;
      const endText =
        endSec !== undefined ? formatClockTime(endSec) : undefined;
      const durationText =
        durationSec !== undefined
          ? formatWaterfallDuration(durationSec)
          : DURATION_NOT_RECORDED_TEXT;

      let callTimeBar: TraceWaterfallBarGeometry;
      let fullRunBar: TraceWaterfallBarGeometry;

      if (entry.startTicks === undefined && entry.durationTicks === undefined) {
        const reason = "Start time and duration not recorded";
        callTimeBar = buildUnplottedBar(reason);
        fullRunBar = buildUnplottedBar(reason);
      } else if (entry.startTicks === undefined) {
        callTimeBar = buildUnplottedBar(START_NOT_RECORDED_TEXT);
        fullRunBar = buildUnplottedBar(START_NOT_RECORDED_TEXT);
      } else if (entry.durationTicks === undefined) {
        callTimeBar = buildUnplottedBar(DURATION_NOT_RECORDED_TEXT);
        fullRunBar = buildUnplottedBar(DURATION_NOT_RECORDED_TEXT);
      } else {
        const isZeroDuration = entry.durationTicks === 0n;
        const callOffsetTicks = mapToClusterOffset(entry.startTicks);
        callTimeBar = buildPlottedBar(
          callOffsetTicks,
          entry.durationTicks,
          activeSpanTicks,
          isZeroDuration,
        );

        const runOffsetTicks = entry.startTicks - runStartTicks;
        fullRunBar = buildPlottedBar(
          runOffsetTicks,
          entry.durationTicks,
          runDurationTicks,
          isZeroDuration,
        );
      }

      if (callTimeBar.isMinWidthExaggerated) {
        callTimeExaggeratedCount += 1;
      }
      if (fullRunBar.isMinWidthExaggerated) {
        fullRunExaggeratedCount += 1;
      }

      return {
        id: entry.id,
        callNumber: idx + 1,
        tool: entry.tool,
        startSec,
        endSec,
        durationSec,
        startText,
        endText,
        durationText,
        outcome: entry.outcome,
        outcomeLabel: entry.outcomeLabel,
        callTimeBar,
        fullRunBar,
      };
    },
  );

  const slowestCalls =
    maxDurationTicks === null
      ? []
      : resolvedCalls.filter((call, idx) => {
          const entry = scaledCalls[idx];
          return (
            entry !== undefined &&
            entry.durationTicks !== undefined &&
            entry.durationTicks === maxDurationTicks
          );
        });

  const leadText = formatLeadSentence({
    calls: resolvedCalls,
    slowestCalls,
    timedCallCount,
    missingDurationCount,
    recordedCallsTotalSec,
    runDurationSec,
    hasRoundedCallDuration,
  });

  return {
    actor: normalizeOptionalText(props.actor),
    runId: normalizeOptionalText(props.runId),
    taskId: normalizeOptionalText(props.taskId),
    runStartSec: props.runStartSec,
    runEndSec: props.runEndSec,
    runDurationSec,
    runWindowText: formatClockWindow(props.runStartSec, props.runEndSec),
    runCost,
    calls: resolvedCalls,
    plottedCallCount: plottedEntries.length,
    timedCallCount,
    missingDurationCount,
    missingStartCount,
    recordedCallsTotalSec,
    activeSpanSec,
    omittedGapSec,
    hasOverlap,
    slowestCalls,
    leadText,
    callTimeExaggeratedCount,
    fullRunExaggeratedCount,
  };
}

export function validateTraceWaterfallProps(props: TraceWaterfallProps): void {
  buildTraceWaterfallModel(props);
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

function ensureCallDetailInView(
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
    triggerEl.closest<HTMLElement>('[data-slot="waterfall-entry"]') ??
    triggerEl;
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

function resolveDefaultFocusId(
  calls: readonly TraceWaterfallResolvedCall[],
  selectedId: string | null,
): string | null {
  if (calls.length === 0) return null;
  if (selectedId !== null && calls.some((c) => c.id === selectedId)) {
    return selectedId;
  }
  return calls[0]!.id;
}

function getBarColorClass(
  outcome: TraceWaterfallCallOutcome | undefined,
  isExaggerated: boolean,
): string {
  if (isExaggerated) {
    const marker =
      outcome === "failed"
        ? "bg-destructive/15 border-destructive"
        : outcome === "succeeded"
          ? "bg-primary/15 border-primary"
          : outcome === "running"
            ? "bg-foreground/15 border-foreground"
            : "bg-foreground/10 border-foreground/80";
    return `${marker} border-dashed forced-colors:[background:Canvas] forced-colors:[border-color:CanvasText]`;
  }
  const base =
    outcome === "failed"
      ? "bg-destructive border-destructive"
      : outcome === "succeeded"
        ? "bg-primary border-primary"
        : outcome === "running"
          ? "bg-foreground/80 border-foreground"
          : "bg-foreground/55 border-foreground/70";
  return `${base} forced-colors:[background:CanvasText]`;
}

export function TraceWaterfall(props: TraceWaterfallProps) {
  const {
    title = "Trace waterfall",
    description,
    ariaLabel,
    scale,
    defaultScale = "call-time",
    onScaleChange,
    selectedId,
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  const model = buildTraceWaterfallModel(props);

  const isScaleControlled = scale !== undefined;
  const [uncontrolledScale, setUncontrolledScale] =
    React.useState<TraceWaterfallScale>(defaultScale);
  const activeScale: TraceWaterfallScale =
    scale !== undefined ? scale : uncontrolledScale;

  const isSelectionControlled = selectedId !== undefined;
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = React.useState<
    string | null
  >(() => normalizeSelectionId(defaultSelectedId));
  const activeSelectedId = isSelectionControlled
    ? normalizeSelectionId(selectedId)
    : uncontrolledSelectedId;
  const activeSelectedCall =
    activeSelectedId !== null
      ? (model.calls.find((call) => call.id === activeSelectedId) ?? null)
      : null;

  const [focusedCallId, setFocusedCallId] = React.useState<string | null>(() =>
    resolveDefaultFocusId(model.calls, activeSelectedCall?.id ?? null),
  );
  const [, setRevealTick] = React.useState(0);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const rowRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const detailRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const closeRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingRevealCallIdRef = React.useRef<string | null>(null);
  const restoreFocusCallIdRef = React.useRef<string | null>(null);
  const instanceId = React.useId();

  const resolvedFocusId =
    focusedCallId !== null &&
    model.calls.some((call) => call.id === focusedCallId)
      ? focusedCallId
      : resolveDefaultFocusId(model.calls, activeSelectedCall?.id ?? null);

  useIsomorphicLayoutEffect(() => {
    const revealId = pendingRevealCallIdRef.current;
    pendingRevealCallIdRef.current = null;
    const restoreId = restoreFocusCallIdRef.current;
    restoreFocusCallIdRef.current = null;

    const openId = activeSelectedCall?.id ?? null;
    if (revealId !== null && openId === revealId) {
      ensureCallDetailInView(
        rowRefs.current.get(revealId) ?? null,
        detailRefs.current.get(revealId) ?? null,
        closeRefs.current.get(revealId) ?? null,
      );
    } else if (restoreId !== null && openId === null) {
      const target = rowRefs.current.get(restoreId) ?? null;
      if (target && target.isConnected) {
        if (getActiveElement(target) !== target) {
          target.focus({ preventScroll: true });
        }
        if (typeof target.scrollIntoView === "function") {
          target.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }
    }
  });

  const handleScaleSelect = (nextScale: TraceWaterfallScale) => {
    if (nextScale === activeScale) return;
    if (!isScaleControlled) {
      setUncontrolledScale(nextScale);
    }
    onScaleChange?.(nextScale);
  };

  const commitOpenChange = (
    call: TraceWaterfallResolvedCall,
    nextOpen: boolean,
    restoreFocus = false,
  ) => {
    const prevId = activeSelectedCall?.id ?? null;
    const nextId = nextOpen
      ? call.id
      : prevId === call.id
        ? null
        : prevId;
    if (nextId === prevId) return;

    const shouldReveal = nextOpen && nextId !== prevId;
    const shouldRestore =
      !nextOpen && restoreFocus && !isFocusHeldOutside(rootRef.current);

    if (!isSelectionControlled) {
      pendingRevealCallIdRef.current = shouldReveal ? call.id : null;
      restoreFocusCallIdRef.current = shouldRestore ? call.id : null;
      setUncontrolledSelectedId(nextId);
    } else {
      pendingRevealCallIdRef.current =
        shouldReveal && onSelect ? call.id : null;
      restoreFocusCallIdRef.current =
        shouldRestore && onSelect ? call.id : null;
    }

    try {
      onSelect?.(nextOpen ? call : null);
    } catch (error) {
      pendingRevealCallIdRef.current = null;
      restoreFocusCallIdRef.current = null;
      throw error;
    }

    if (
      isSelectionControlled &&
      onSelect &&
      (pendingRevealCallIdRef.current !== null ||
        restoreFocusCallIdRef.current !== null)
    ) {
      setRevealTick((count) => count + 1);
    }
  };

  const closeCall = (call: TraceWaterfallResolvedCall) => {
    setFocusedCallId(call.id);
    commitOpenChange(call, false, true);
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
      nextIndex = Math.min(index + 1, model.calls.length - 1);
    } else if (event.key === "ArrowUp") {
      nextIndex = Math.max(index - 1, 0);
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = model.calls.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    const nextCall = model.calls[nextIndex];
    if (!nextCall) return;
    setFocusedCallId(nextCall.id);
    rowRefs.current.get(nextCall.id)?.focus();
  };

  const handleEntryKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    call: TraceWaterfallResolvedCall,
    isOpen: boolean,
  ) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeCall(call);
    }
  };

  const normalizedTitle = normalizeOptionalText(title);
  const normalizedDescription = normalizeOptionalText(description);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Trace waterfall";

  const contextParts = [model.actor, model.runId, model.taskId].filter(
    (part): part is string => part !== undefined,
  );
  const contextLabel =
    contextParts.length > 0 ? contextParts.join(" · ") : undefined;
  const axisNote = formatWaterfallAxisNote(model, activeScale);
  const scaleLabel = activeScale === "call-time" ? "Call time" : "Full run";
  const axisSpanLabel =
    activeScale === "call-time"
      ? `${formatWaterfallDuration(model.activeSpanSec)} active call time (gaps omitted)`
      : `${formatClockTime(model.runEndSec)} (${formatWaterfallDuration(model.runDurationSec)})`;
  const axisStartLabel =
    activeScale === "call-time" ? "0 s" : formatClockTime(model.runStartSec);

  return (
    <AgentPieceCard
      piece="trace-waterfall"
      title={normalizedTitle}
      description={normalizedDescription}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="trace-waterfall"
        data-scale={activeScale}
        onKeyDown={handleRootKeyDown}
        className="flex min-w-0 flex-col gap-3"
      >
        <p
          data-slot="waterfall-lead"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
        >
          {model.leadText}
        </p>

        <div
          data-slot="waterfall-toolbar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            {contextLabel ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="waterfall-context"
              >
                {contextLabel}
              </Badge>
            ) : null}
            <Badge
              variant="secondary"
              size="compact"
              data-slot="waterfall-run-window"
              className="font-mono tabular-nums"
            >
              {model.runWindowText}
            </Badge>
            <Badge
              variant="secondary"
              size="compact"
              data-slot="waterfall-run-cost"
            >
              {model.runCost.summaryText}
            </Badge>
          </div>

          <div
            role="group"
            aria-label="Time axis scale"
            data-slot="waterfall-scale-controls"
            className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5"
          >
            {(
              [
                { value: "call-time", label: "Call time" },
                { value: "full-run", label: "Full run" },
              ] as const
            ).map((option) => {
              const pressed = activeScale === option.value;
              return (
                <Button
                  key={option.value}
                  type="button"
                  variant={pressed ? "default" : "outline"}
                  aria-pressed={pressed}
                  data-waterfall-scale={option.value}
                  onClick={() => handleScaleSelect(option.value)}
                  className={cn(
                    "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere]",
                    pressed && "underline decoration-2 underline-offset-4",
                  )}
                >
                  {option.label}
                </Button>
              );
            })}
          </div>
        </div>

        <p
          data-slot="waterfall-axis-note"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-foreground/75"
        >
          {axisNote}
        </p>

        {model.calls.length === 0 ? (
          <p
            data-slot="waterfall-empty"
            className="m-0 min-w-0 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-foreground/75 [overflow-wrap:anywhere]"
          >
            {MISSING_CALLS_TEXT}
          </p>
        ) : (
          <div className="flex min-w-0 flex-col gap-1.5">
            <div
              data-slot="waterfall-axis-header"
              className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-1 font-mono text-xs tabular-nums text-foreground/75"
            >
              <span
                data-slot="waterfall-axis-start"
                className="min-w-0 max-w-full [overflow-wrap:anywhere]"
              >
                {axisStartLabel}
              </span>
              <span
                data-slot="waterfall-axis-end"
                className="min-w-0 max-w-full [overflow-wrap:anywhere]"
              >
                {axisSpanLabel}
              </span>
            </div>

            <ol
              aria-label="Run calls"
              data-slot="waterfall-rows"
              className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
            >
              {model.calls.map((call, index) => {
                const isOpen = activeSelectedCall?.id === call.id;
                const isFocused = call.id === resolvedFocusId;
                const isFailed = call.outcome === "failed";
                const bar =
                  activeScale === "call-time"
                    ? call.callTimeBar
                    : call.fullRunBar;
                const triggerId = `${instanceId}-waterfall-call-${index}`;
                const axisDenomText =
                  activeScale === "call-time"
                    ? formatWaterfallDuration(model.activeSpanSec)
                    : formatWaterfallDuration(model.runDurationSec);

                return (
                  <li
                    key={call.id}
                    data-slot="waterfall-row"
                    data-call-id={call.id}
                    data-call-index={call.callNumber}
                    data-outcome={call.outcome ?? "unrecorded"}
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
                        data-slot="waterfall-entry"
                        data-call-id={call.id}
                        onKeyDown={(event) =>
                          handleEntryKeyDown(event, call, isOpen)
                        }
                        className={cn(
                          "min-w-0 scroll-my-3 rounded-lg border bg-card",
                          isFailed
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
                            data-waterfall-row={String(call.callNumber)}
                            data-call-id={call.id}
                            data-selected={isOpen ? "true" : "false"}
                            onFocus={() => setFocusedCallId(call.id)}
                            onKeyDown={(event) =>
                              handleTriggerKeyDown(event, index)
                            }
                            className={cn(
                              "h-auto! min-h-11 min-w-11 w-full max-w-full shrink! scroll-my-3 cursor-pointer flex-col items-stretch! justify-start! gap-2 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere]",
                              isOpen
                                ? "rounded-t-lg rounded-b-none"
                                : "rounded-lg",
                              isOpen &&
                                (isFailed ? "bg-accent/50" : "bg-secondary/40"),
                            )}
                          >
                            <span className="flex w-full min-w-0 flex-wrap items-center justify-between gap-x-2.5 gap-y-1">
                              <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span
                                  data-slot="waterfall-tool"
                                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                                >
                                  {call.tool}
                                </span>
                                <span
                                  data-slot="waterfall-start"
                                  className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground/75"
                                >
                                  {call.startText}
                                </span>
                              </span>

                              <span className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span
                                  data-slot="waterfall-duration"
                                  className={cn(
                                    "min-w-0 max-w-full [overflow-wrap:anywhere] text-xs",
                                    call.durationSec !== undefined
                                      ? "font-mono font-semibold tabular-nums text-foreground"
                                      : "text-foreground/75",
                                  )}
                                >
                                  {call.durationText}
                                </span>
                                <AgentStatusBadge
                                  status={
                                    call.outcome
                                      ? OUTCOME_META[call.outcome].status
                                      : "idle"
                                  }
                                  label={call.outcomeLabel}
                                  slot="waterfall-outcome"
                                  size="compact"
                                />
                                <AgentChevron open={isOpen} />
                              </span>
                            </span>

                            {bar.plotted ? (
                              <>
                                <span
                                  aria-hidden="true"
                                  data-slot="waterfall-track"
                                  data-scale={activeScale}
                                  className="relative block h-3 w-full min-w-0 rounded-sm border border-border bg-muted/60"
                                >
                                  {bar.isZeroDuration ? (
                                    <span
                                      data-slot="waterfall-bar-zero"
                                      data-zero-duration="true"
                                      data-raw-left-pct={String(bar.rawLeftPct)}
                                      style={{
                                        left: `clamp(0px, ${bar.displayLeftPct}%, calc(100% - 2px))`,
                                      }}
                                      className="absolute inset-y-0 w-0.5 bg-foreground forced-colors:[background:CanvasText]"
                                    />
                                  ) : (
                                    <span
                                      data-slot="waterfall-bar"
                                      data-min-width-exaggerated={
                                        bar.isMinWidthExaggerated
                                          ? "true"
                                          : "false"
                                      }
                                      data-left-shifted={
                                        bar.isLeftShifted ? "true" : "false"
                                      }
                                      data-raw-left-pct={String(bar.rawLeftPct)}
                                      data-raw-width-pct={String(
                                        bar.rawWidthPct,
                                      )}
                                      data-display-left-pct={String(
                                        bar.displayLeftPct,
                                      )}
                                      data-display-width-pct={String(
                                        bar.displayWidthPct,
                                      )}
                                      style={{
                                        left: `${bar.displayLeftPct}%`,
                                        width: `${bar.displayWidthPct}%`,
                                      }}
                                      className={cn(
                                        "absolute inset-y-0 rounded-xs border",
                                        getBarColorClass(
                                          call.outcome,
                                          bar.isMinWidthExaggerated,
                                        ),
                                      )}
                                    />
                                  )}
                                </span>
                                {bar.isMinWidthExaggerated ? (
                                  <span
                                    data-slot="waterfall-bar-widened"
                                    className="block w-full min-w-0 [overflow-wrap:anywhere] text-xs font-normal text-foreground/75"
                                  >
                                    {bar.isLeftShifted
                                      ? `Widened marker (${MIN_BAR_WIDTH_PCT}% min, shifted left to fit): edges may shift; apparent overlaps may be artificial.`
                                      : `Widened marker (${MIN_BAR_WIDTH_PCT}% min): edges may shift; apparent overlaps may be artificial.`}
                                  </span>
                                ) : null}
                              </>
                            ) : (
                              <span
                                data-slot="waterfall-unplotted"
                                className="block w-full min-w-0 rounded-sm border border-dashed border-border bg-muted/30 px-2 py-0.5 text-xs text-foreground/75 [overflow-wrap:anywhere]"
                              >
                                {`Not plotted: ${bar.unplottedReason}`}
                              </span>
                            )}
                          </Button>
                        </CollapsibleTrigger>

                        <CollapsibleContent>
                          <div
                            ref={(el) => {
                              if (el) {
                                detailRefs.current.set(call.id, el);
                              } else {
                                detailRefs.current.delete(call.id);
                              }
                            }}
                            role="region"
                            aria-labelledby={triggerId}
                            data-slot="waterfall-detail"
                            data-call-id={call.id}
                            className="min-w-0 scroll-my-3 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3 py-3 text-sm sm:px-3.5"
                          >
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                              <p
                                data-slot="waterfall-detail-heading"
                                className={cn(
                                  "m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums",
                                  isFailed
                                    ? "text-destructive"
                                    : "text-foreground",
                                )}
                              >
                                {`${call.tool} · ${call.outcomeLabel} · ${call.durationText}`}
                              </p>
                              <Button
                                ref={(el) => {
                                  if (el) {
                                    closeRefs.current.set(call.id, el);
                                  } else {
                                    closeRefs.current.delete(call.id);
                                  }
                                }}
                                type="button"
                                variant="outline"
                                data-waterfall-detail-close=""
                                onClick={() => closeCall(call)}
                                className="h-auto! min-h-11 min-w-11 shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                              >
                                Close
                              </Button>
                            </div>

                            <dl
                              data-slot="waterfall-detail-facts"
                              className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 rounded-md border bg-muted/30 px-3 py-2 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                            >
                              {[
                                {
                                  label: "Start",
                                  slot: "waterfall-detail-start",
                                  value: call.startText,
                                  mono: call.startSec !== undefined,
                                },
                                {
                                  label: "Length",
                                  slot: "waterfall-detail-length",
                                  value: call.durationText,
                                  mono: call.durationSec !== undefined,
                                },
                                {
                                  label: "Outcome",
                                  slot: "waterfall-detail-outcome",
                                  value: call.outcomeLabel,
                                  mono: false,
                                },
                                {
                                  label: "Run cost",
                                  slot: "waterfall-detail-run-cost",
                                  value: model.runCost.detailText,
                                  mono: false,
                                },
                              ].map((fact) => (
                                <React.Fragment key={fact.slot}>
                                  <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground/75">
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

                            {bar.isMinWidthExaggerated ? (
                              <p
                                data-slot="waterfall-detail-bar-note"
                                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-foreground/75"
                              >
                                {`Bar width on ${scaleLabel} is widened to ${MIN_BAR_WIDTH_PCT}% minimum for visibility${bar.isLeftShifted ? " and shifted left to fit" : ""} (share: ${bar.shareText} of ${axisDenomText}); edges may shift and apparent overlaps may be artificial.`}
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
          </div>
        )}
      </div>
    </AgentPieceCard>
  );
}
