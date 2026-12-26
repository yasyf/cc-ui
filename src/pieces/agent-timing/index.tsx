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
 * `43200` = `12:00:00 PM`, `86400` = `+1d 12:00:00 AM`), and `durationSec` is finite `>= 0`;
 * window and gap bounds are compared as exact recorded decimals without pre-rounding or epsilon.
 * Text fields must be single-line strings without control, bidi, or line/paragraph separator
 * characters; `id` and `tool` are trimmed and non-empty. `outcome` is optional: omitting it
 * displays `"No outcome recorded"` (`NO_OUTCOME_RECORDED_TEXT`) and never infers success.
 * Optional `outcomeLabel` overrides the displayed outcome text when non-blank after trimming
 * (badge status still follows `outcome`, or idle when omitted).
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
  /** Disjoint stable selection key (`step:<stepId>`), never colliding with `gap:` keys. */
  id: string;
  /** Trimmed host `step.id`. */
  stepId: string;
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
  /** Disjoint canonical interval key (`gap:<start>:<end>`), independent of scale or step IDs. */
  id: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  position: AgentTimingGapPosition;
  /** Rounded-minute window summary; exact bounds are `startSec` and `endSec`. */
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
 * (default `60`). Bounds, step ends, and threshold comparisons use exact recorded decimal
 * arithmetic without pre-rounding or epsilon. Display formatting uses rounded-minute summaries
 * (`formatClockMinute`, `formatClockWindow`, `formatGapLabel`) and up to six decimal places of
 * precision on clock instants (`formatClockTime`) and sub-minute/threshold readouts.
 *
 * Selection uses disjoint stable keys for both row kinds (`step:<trimmed step.id>` via
 * `formatStepId` and `gap:<canonical start>:<canonical end>` via `formatGapId`), with no
 * collision-based renaming. Pass `selectedId` for controlled mode or `defaultSelectedId`
 * (read on mount) for uncontrolled mode; outer whitespace is trimmed and blank strings
 * normalize to `null`. When the active key matches no rendered row (for example after a step
 * is removed or a gap vanishes), all rows render collapsed without selecting any other row.
 * `onSelect` fires only on user-initiated open, close (`null`), or switch actions that change
 * the active key—never on mount or prop updates.
 *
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
  field = "AgentTiming number",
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

/** Rounded-minute clock summary (nearest minute) with AM/PM and `+Nd` day prefix for `sec >= 86400`. */
export function formatClockMinute(sec: number): string {
  const parts = resolveClockMinuteParts(sec);
  return `${formatDayPrefix(parts.dayOffset)}${parts.clock} ${parts.period}`;
}

/** Clock instant from elapsed seconds since Day 0 midnight, with AM/PM, `+Nd` day prefix, and up to six decimal places of display precision. */
export function formatClockTime(sec: number): string {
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
  let secPart = String(second).padStart(2, "0");
  if (frac >= DISPLAY_SNAP_EPS) {
    const fixed = frac.toFixed(6).replace(/\.?0+$/, "");
    if (fixed.startsWith("0.")) {
      secPart += fixed.slice(1);
    } else if (fixed === "1") {
      secPart += ".999999";
    }
  }
  return `${formatDayPrefix(dayOffset)}${hour12}:${String(minute).padStart(2, "0")}:${secPart} ${period}`;
}

/** Rounded-minute clock window summary preserving AM/PM and `+Nd` day offsets across noon, midnight, and days. */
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

/** Human-readable duration (up to six decimal places below 60 s) that never rounds sub-60 s values into `1 min` or positive ms values into `0 ms`. */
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
  if (remSec < DISPLAY_SNAP_EPS || Math.round(remSec * 10) === 0) {
    return `${minutes} min`;
  }
  if (60 - remSec < DISPLAY_SNAP_EPS) {
    return `${minutes + 1} min`;
  }
  return `${minutes}m ${formatSubMinuteSeconds(remSec)}s`;
}

/** Rounded-minute summary label for an unrecorded gap; pair with `formatClockTime` for six-decimal clock bounds. */
export function formatGapLabel(startSec: number, endSec: number): string {
  return `${formatClockWindow(startSec, endSec)} no recorded step`;
}

/** Disjoint stable selection key for a step (`step:<trimmed step.id>`). */
export function formatStepId(stepId: string): string {
  assertDisplaySafeText(stepId, "AgentTiming step.id", true);
  return `step:${stepId.trim()}`;
}

/** Disjoint canonical interval key for a gap spanning `[startSec, endSec]` (`gap:<start>:<end>`). */
export function formatGapId(startSec: number, endSec: number): string {
  const start = parseDecimal(startSec, "AgentTiming gap startSec");
  const end = parseDecimal(endSec, "AgentTiming gap endSec");
  return `gap:${formatCanonicalTicks(start.ticks, start.scale)}:${formatCanonicalTicks(end.ticks, end.scale)}`;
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

interface PreparedStep {
  step: AgentTimingStep;
  index: number;
  trimmedId: string;
  tool: string;
  startDec: ExactDecimal;
  durationDec: ExactDecimal;
}

interface PreparedTimingData {
  runStartDec: ExactDecimal;
  runEndDec: ExactDecimal;
  thresholdDec: ExactDecimal;
  commonScale: number;
  steps: PreparedStep[];
}

function prepareTimingData(options: {
  runStartSec: number;
  runEndSec: number;
  steps?: readonly AgentTimingStep[] | null;
  gapThresholdSec?: number;
}): PreparedTimingData {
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
  const thresholdSec =
    options.gapThresholdSec === undefined
      ? DEFAULT_GAP_THRESHOLD_SEC
      : options.gapThresholdSec;
  if (
    typeof thresholdSec !== "number" ||
    !Number.isFinite(thresholdSec) ||
    thresholdSec <= 0
  ) {
    throw new TypeError(
      "AgentTiming gapThresholdSec must be a positive finite number",
    );
  }

  const runStartDec = parseDecimal(
    options.runStartSec,
    "AgentTiming runStartSec",
  );
  const runEndDec = parseDecimal(options.runEndSec, "AgentTiming runEndSec");
  const thresholdDec = parseDecimal(thresholdSec, "AgentTiming gapThresholdSec");
  let commonScale = Math.max(
    runStartDec.scale,
    runEndDec.scale,
    thresholdDec.scale,
  );

  if (options.steps === undefined || options.steps === null) {
    return { runStartDec, runEndDec, thresholdDec, commonScale, steps: [] };
  }
  if (!Array.isArray(options.steps)) {
    throw new TypeError(
      "AgentTiming steps must be an array, null, or undefined",
    );
  }

  const seenIds = new Set<string>();
  const preparedSteps: PreparedStep[] = [];
  for (let index = 0; index < options.steps.length; index += 1) {
    const step = options.steps[index];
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
      step.durationSec < 0
    ) {
      throw new TypeError(
        `AgentTiming step "${trimmedId}" durationSec must be >= 0 and fit within runEndSec`,
      );
    }
    const startDec = parseDecimal(
      step.startSec,
      `AgentTiming step "${trimmedId}" startSec`,
    );
    const durationDec = parseDecimal(
      step.durationSec,
      `AgentTiming step "${trimmedId}" durationSec`,
    );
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
    commonScale = Math.max(commonScale, startDec.scale, durationDec.scale);
    preparedSteps.push({
      step,
      index,
      trimmedId,
      tool: step.tool.trim(),
      startDec,
      durationDec,
    });
  }

  return {
    runStartDec,
    runEndDec,
    thresholdDec,
    commonScale,
    steps: preparedSteps,
  };
}

function validateTimingTextProps(props: AgentTimingProps): void {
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
}

export function validateAgentTimingProps(props: AgentTimingProps): void {
  validateTimingTextProps(props);
  prepareTimingData(props);
}

function buildTimingRowsFromPrepared(
  prepared: PreparedTimingData,
): AgentTimingRow[] {
  if (prepared.steps.length === 0) return [];

  const { commonScale } = prepared;
  const runStartTicks = scaleDecimal(prepared.runStartDec, commonScale);
  const runEndTicks = scaleDecimal(prepared.runEndDec, commonScale);
  const thresholdTicks = scaleDecimal(prepared.thresholdDec, commonScale);

  const ordered = prepared.steps
    .map((entry) => {
      const startTicks = scaleDecimal(entry.startDec, commonScale);
      const durationTicks = scaleDecimal(entry.durationDec, commonScale);
      return {
        ...entry,
        startTicks,
        durationTicks,
        endTicks: startTicks + durationTicks,
      };
    })
    .sort((a, b) =>
      a.startTicks < b.startTicks
        ? -1
        : a.startTicks > b.startTicks
          ? 1
          : a.index - b.index,
    );

  const formatGapKey = (startTicks: bigint, endTicks: bigint): string =>
    `gap:${formatCanonicalTicks(startTicks, commonScale)}:${formatCanonicalTicks(endTicks, commonScale)}`;

  const rows: AgentTimingRow[] = [];
  let cursorTicks = runStartTicks;
  let previousTool: string | undefined;

  for (let i = 0; i < ordered.length; i += 1) {
    const entry = ordered[i]!;
    const gapDurationTicks = entry.startTicks - cursorTicks;
    if (gapDurationTicks >= thresholdTicks) {
      const gapStartSec = ticksToNumber(cursorTicks, commonScale);
      const gapEndSec = ticksToNumber(entry.startTicks, commonScale);
      const gapDurationSec = ticksToNumber(gapDurationTicks, commonScale);
      rows.push({
        kind: "gap",
        id: formatGapKey(cursorTicks, entry.startTicks),
        startSec: gapStartSec,
        endSec: gapEndSec,
        durationSec: gapDurationSec,
        position: i === 0 ? "leading" : "between",
        label: formatGapLabel(gapStartSec, gapEndSec),
        afterTool: previousTool,
        beforeTool: entry.tool,
      });
    }

    const outcome = entry.step.outcome;
    const outcomeLabel =
      normalizeOptionalText(entry.step.outcomeLabel) ??
      (outcome ? OUTCOME_META[outcome].label : NO_OUTCOME_RECORDED_TEXT);
    const stepStartSec = ticksToNumber(entry.startTicks, commonScale);
    const stepEndSec = ticksToNumber(entry.endTicks, commonScale);
    const stepDurationSec = ticksToNumber(entry.durationTicks, commonScale);
    rows.push({
      kind: "step",
      id: `step:${entry.trimmedId}`,
      stepId: entry.trimmedId,
      stepNumber: i + 1,
      tool: entry.tool,
      startSec: stepStartSec,
      endSec: stepEndSec,
      durationSec: stepDurationSec,
      outcome,
      outcomeLabel,
    });

    if (entry.endTicks > cursorTicks) {
      cursorTicks = entry.endTicks;
      previousTool = entry.tool;
    } else if (previousTool === undefined) {
      previousTool = entry.tool;
    }
  }

  const trailingGapTicks = runEndTicks - cursorTicks;
  if (trailingGapTicks >= thresholdTicks) {
    const gapStartSec = ticksToNumber(cursorTicks, commonScale);
    const gapEndSec = ticksToNumber(runEndTicks, commonScale);
    const gapDurationSec = ticksToNumber(trailingGapTicks, commonScale);
    rows.push({
      kind: "gap",
      id: formatGapKey(cursorTicks, runEndTicks),
      startSec: gapStartSec,
      endSec: gapEndSec,
      durationSec: gapDurationSec,
      position: "trailing",
      label: formatGapLabel(gapStartSec, gapEndSec),
      afterTool: previousTool,
    });
  }

  return rows;
}

export function buildTimingRows(options: {
  runStartSec: number;
  runEndSec: number;
  steps?: readonly AgentTimingStep[] | null;
  gapThresholdSec?: number;
}): AgentTimingRow[] {
  return buildTimingRowsFromPrepared(prepareTimingData(options));
}

function buildSummaryFromPrepared(
  prepared: PreparedTimingData,
  rows: readonly AgentTimingRow[],
): AgentTimingSummary {
  const { commonScale } = prepared;
  const runStartTicks = scaleDecimal(prepared.runStartDec, commonScale);
  const runEndTicks = scaleDecimal(prepared.runEndDec, commonScale);
  let stepsTotalTicks = 0n;
  for (const entry of prepared.steps) {
    stepsTotalTicks += scaleDecimal(entry.durationDec, commonScale);
  }
  let gapCount = 0;
  for (const row of rows) {
    if (row.kind === "gap") {
      gapCount += 1;
    }
  }
  return {
    runStartSec: ticksToNumber(
      prepared.runStartDec.ticks,
      prepared.runStartDec.scale,
    ),
    runEndSec: ticksToNumber(
      prepared.runEndDec.ticks,
      prepared.runEndDec.scale,
    ),
    runDurationSec: ticksToNumber(runEndTicks - runStartTicks, commonScale),
    stepCount: prepared.steps.length,
    stepsTotalSec: ticksToNumber(stepsTotalTicks, commonScale),
    gapCount,
    thresholdSec: ticksToNumber(
      prepared.thresholdDec.ticks,
      prepared.thresholdDec.scale,
    ),
    hasSteps: prepared.steps.length > 0,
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
    selectedId,
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  const isControlled = selectedId !== undefined;
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    () => normalizeSelectionId(defaultSelectedId),
  );
  const [, setRevealAttempt] = React.useState(0);
  const activeSelectedId = isControlled
    ? normalizeSelectionId(selectedId)
    : uncontrolledId;
  const rowRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const activeEntryRef = React.useRef<HTMLDivElement | null>(null);
  const pendingRevealIdRef = React.useRef<string | null>(null);
  const instanceId = React.useId();

  useIsomorphicLayoutEffect(() => {
    const pendingId = pendingRevealIdRef.current;
    if (pendingId === null) return;
    pendingRevealIdRef.current = null;
    const entry = activeEntryRef.current;
    if (
      activeSelectedId !== pendingId ||
      !entry ||
      entry.dataset.rowId !== pendingId ||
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
    const trigger = entry.querySelector<HTMLElement>("button[data-timing-row]");
    const detail = entry.querySelector<HTMLElement>(
      '[data-slot="timing-detail"]',
    );
    const closeBtn = detail?.querySelector<HTMLElement>(
      "button[data-timing-detail-close]",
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

  validateTimingTextProps(props);
  const prepared = prepareTimingData(props);
  const rows = buildTimingRowsFromPrepared(prepared);
  const summary = buildSummaryFromPrepared(prepared, rows);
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
    const shouldReveal = nextOpen && nextId !== activeSelectedId;
    if (!isControlled) {
      pendingRevealIdRef.current = shouldReveal ? nextId : null;
      setUncontrolledId(nextId);
    } else {
      pendingRevealIdRef.current = shouldReveal && onSelect ? nextId : null;
    }
    if (nextId !== activeSelectedId) {
      const nextRow = nextId
        ? rows.find((entry) => entry.id === nextId) ?? null
        : null;
      try {
        onSelect?.(nextRow);
      } catch (error) {
        pendingRevealIdRef.current = null;
        throw error;
      }
      if (
        isControlled &&
        shouldReveal &&
        onSelect &&
        pendingRevealIdRef.current === nextId
      ) {
        setRevealAttempt((count) => count + 1);
      }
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
                      ref={isOpen ? activeEntryRef : undefined}
                      data-slot="timing-entry"
                      data-row-kind={row.kind}
                      data-row-id={row.id}
                      onKeyDown={(event) =>
                        handleEntryKeyDown(event, row, index, isOpen)
                      }
                      className={cn(
                        "min-w-0 scroll-my-3 rounded-lg border",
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
