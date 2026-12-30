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
  NO_OUTCOME_RECORDED_TEXT,
  formatClockTime,
  formatDurationSec,
} from "../agent-timing/index.tsx";

export { NO_OUTCOME_RECORDED_TEXT };

export const DEFAULT_TITLE_TEXT = "Tool activity";
export const EMPTY_ACTIVITY_TEXT = "No tool calls recorded in this scope.";
export const NO_FAILED_CALLS_ON_DAY_TEXT =
  "No failed calls recorded on this day.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const NO_DURATION_RECORDED_TEXT = "No duration recorded";
export const UNKNOWN_OUTCOME_TEXT = "Unknown";
export const NO_ARGUMENTS_TEXT = "No cleaned arguments recorded.";
export const OUTPUT_NOT_KEPT_TEXT = "Output not kept.";
export const MAX_SPAN_DAYS = 90;

export type ToolActivityOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped"
  | "unknown";

export type ToolActivityFilterMode = "all" | "failed";

export interface ToolActivityArgument {
  name: string;
  value: string;
}

export interface ToolActivityCall {
  id: string;
  /** Canonical ISO calendar date (`YYYY-MM-DD`) in the stated `dateBasis`. */
  date: string;
  runLabel: string;
  tool: string;
  /** Elapsed seconds since midnight of `date` (`0 <= startedAtSec < 86400`), or omitted/null if unrecorded. */
  startedAtSec?: number | null;
  /** Recorded duration in seconds (`>= 0`), or omitted/null if unrecorded. */
  durationSec?: number | null;
  outcome?: ToolActivityOutcome | null;
  cleanedArguments?: readonly ToolActivityArgument[] | null;
}

export interface ToolActivityResolvedCall {
  id: string;
  date: string;
  runLabel: string;
  tool: string;
  startedAtSec?: number;
  startedAtLabel: string;
  durationSec?: number;
  durationLabel: string;
  outcome?: ToolActivityOutcome;
  outcomeLabel: string;
  isFailed: boolean;
  isUnknownOutcome: boolean;
  cleanedArguments: readonly ToolActivityArgument[];
}

export interface ToolActivityRunCount {
  runLabel: string;
  callCount: number;
  failedCount: number;
}

export interface ToolActivityDay {
  date: string;
  shortDateLabel: string;
  fullDateLabel: string;
  calls: readonly ToolActivityResolvedCall[];
  callCount: number;
  runCount: number;
  runs: readonly ToolActivityRunCount[];
  failedCount: number;
  unknownOutcomeCount: number;
  isEmpty: boolean;
  ariaLabel: string;
}

export interface ToolActivitySummary {
  totalCalls: number;
  totalDays: number;
  activeDays: number;
  emptyDays: number;
  runCount: number;
  failedCount: number;
  unknownOutcomeCount: number;
  maxCallsPerDay: number;
}

export interface ToolActivityModel {
  title: string;
  scopeLabel: string;
  dateBasis: string;
  description?: string;
  ariaLabel: string;
  startDate?: string;
  endDate?: string;
  spanLabel?: string;
  days: readonly ToolActivityDay[];
  defaultSelectedDate: string | null;
  summary: ToolActivitySummary;
}

export interface ToolActivityProps {
  title?: string;
  scopeLabel: string;
  /** Explicit timezone or calendar-day bucketing rule (for example `"UTC calendar day"`). */
  dateBasis: string;
  description?: string;
  ariaLabel?: string;
  calls: readonly ToolActivityCall[];
  startDate?: string;
  endDate?: string;
  defaultSelectedDate?: string | null;
  defaultFilter?: ToolActivityFilterMode;
  defaultSelectedCallId?: string | null;
  onDaySelect?: (day: ToolActivityDay | null) => void;
  onCallSelect?: (call: ToolActivityResolvedCall | null) => void;
  className?: string;
}

const OUTCOME_META: Record<
  ToolActivityOutcome,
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

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const DAY_SECONDS = 86_400;
const MS_PER_DAY = 86_400_000;
const PLOT_TOP = 14;
const PLOT_BOTTOM = 86;
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP;

const DESKTOP_GRID_CLASS =
  "md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.15fr)_auto] md:items-center md:gap-x-3!";

const CONTROL_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]";

const ACTIVE_FORCED_CUE_CLASS =
  "forced-colors:underline forced-colors:decoration-2 forced-colors:underline-offset-4";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

interface ParsedIsoDate {
  iso: string;
  year: number;
  month: number;
  day: number;
  dayNumber: number;
}

export interface ToolActivityYAxisTick {
  value: number;
  yPct: number;
}

export interface ToolActivityYAxisScale {
  topValue: number;
  ticks: readonly ToolActivityYAxisTick[];
}

function assertSingleLineText(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be single-line text without control or bidi characters`,
    );
  }
  return value.trim();
}

function assertRequiredText(value: unknown, field: string): string {
  const trimmed = assertSingleLineText(value, field);
  if (trimmed.length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  return trimmed;
}

function normalizeOptionalText(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  const trimmed = assertSingleLineText(value, field);
  return trimmed.length > 0 ? trimmed : undefined;
}

function assertNonNegativeFinite(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${field} must be a finite number >= 0`);
  }
  return Object.is(value, -0) ? 0 : value;
}

export function parseIsoCalendarDate(
  value: unknown,
  field = "date",
): ParsedIsoDate {
  const trimmed = assertRequiredText(value, field);
  const match = ISO_DATE_RE.exec(trimmed);
  if (!match) {
    throw new TypeError(`${field} must be a valid YYYY-MM-DD calendar date`);
  }
  const year = Number.parseInt(match[1]!, 10);
  const month = Number.parseInt(match[2]!, 10);
  const day = Number.parseInt(match[3]!, 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new TypeError(`${field} must be a valid YYYY-MM-DD calendar date`);
  }
  const utcMs = Date.UTC(year, month - 1, day);
  const check = new Date(utcMs);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new TypeError(`${field} must be a valid YYYY-MM-DD calendar date`);
  }
  return {
    iso: trimmed,
    year,
    month,
    day,
    dayNumber: Math.floor(utcMs / MS_PER_DAY),
  };
}

function formatIsoFromDayNumber(dayNumber: number): string {
  const d = new Date(dayNumber * MS_PER_DAY);
  const year = String(d.getUTCFullYear()).padStart(4, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatShortCalendarDate(iso: string): string {
  const parsed = parseIsoCalendarDate(iso, "date");
  return `${MONTH_NAMES[parsed.month - 1]} ${parsed.day}`;
}

export function formatFullCalendarDate(iso: string): string {
  const parsed = parseIsoCalendarDate(iso, "date");
  return `${MONTH_NAMES[parsed.month - 1]} ${parsed.day}, ${parsed.year}`;
}

export function formatCalendarSpan(startIso: string, endIso: string): string {
  const start = parseIsoCalendarDate(startIso, "startDate");
  const end = parseIsoCalendarDate(endIso, "endDate");
  if (start.iso === end.iso) {
    return `${MONTH_NAMES[start.month - 1]} ${start.day}, ${start.year}`;
  }
  if (start.year === end.year) {
    return `${MONTH_NAMES[start.month - 1]} ${start.day} – ${MONTH_NAMES[end.month - 1]} ${end.day}, ${end.year}`;
  }
  return `${MONTH_NAMES[start.month - 1]} ${start.day}, ${start.year} – ${MONTH_NAMES[end.month - 1]} ${end.day}, ${end.year}`;
}

export function formatEmptyDayText(
  fullDateLabel: string,
  dateBasis: string,
): string {
  return `No tool calls recorded on ${fullDateLabel} (${dateBasis}).`;
}

export function formatUnknownOutcomeNote(unknownCount: number): string | null {
  if (unknownCount <= 0) return null;
  if (unknownCount === 1) {
    return "1 call on this day has an unknown outcome (not counted as failed).";
  }
  return `${unknownCount} calls on this day have unknown outcomes (not counted as failed).`;
}

export function formatActivityShowingCount(
  shown: number,
  totalOnDay: number,
): string {
  const noun = totalOnDay === 1 ? "call" : "calls";
  return `Showing ${shown} of ${totalOnDay} ${noun}`;
}

export function filterDayCalls(
  calls: readonly ToolActivityResolvedCall[],
  filter: ToolActivityFilterMode,
): ToolActivityResolvedCall[] {
  if (filter === "failed") {
    return calls.filter((call) => call.isFailed);
  }
  return [...calls];
}

function buildDayAriaLabel(day: {
  fullDateLabel: string;
  callCount: number;
  runCount: number;
  failedCount: number;
}): string {
  if (day.callCount === 0) {
    return `${day.fullDateLabel}: 0 tool calls (empty day)`;
  }
  const callNoun = day.callCount === 1 ? "tool call" : "tool calls";
  const runNoun = day.runCount === 1 ? "run" : "runs";
  const failSuffix =
    day.failedCount > 0 ? `, ${day.failedCount} failed` : "";
  return `${day.fullDateLabel}: ${day.callCount} ${callNoun} across ${day.runCount} ${runNoun}${failSuffix}`;
}

export function computeYAxisScale(maxCalls: number): ToolActivityYAxisScale {
  const topValue =
    maxCalls <= 1
      ? 1
      : maxCalls % 2 === 0
        ? maxCalls
        : maxCalls + 1;
  const values =
    topValue === 1 ? [1, 0] : [topValue, topValue / 2, 0];
  return {
    topValue,
    ticks: values.map((value) => ({
      value,
      yPct: PLOT_BOTTOM - (value / topValue) * PLOT_HEIGHT,
    })),
  };
}

function validateAndBuild(props: ToolActivityProps): ToolActivityModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("ToolActivity props must be an object");
  }

  const title =
    normalizeOptionalText(props.title, "ToolActivity.title") ??
    DEFAULT_TITLE_TEXT;
  const scopeLabel = assertRequiredText(
    props.scopeLabel,
    "ToolActivity.scopeLabel",
  );
  const dateBasis = assertRequiredText(
    props.dateBasis,
    "ToolActivity.dateBasis",
  );
  const description = normalizeOptionalText(
    props.description,
    "ToolActivity.description",
  );
  const ariaLabel =
    normalizeOptionalText(props.ariaLabel, "ToolActivity.ariaLabel") ??
    `${title} · ${scopeLabel}`;

  if (
    props.defaultFilter !== undefined &&
    props.defaultFilter !== "all" &&
    props.defaultFilter !== "failed"
  ) {
    throw new TypeError(
      'ToolActivity.defaultFilter must be "all" or "failed"',
    );
  }
  if (
    props.defaultSelectedCallId !== undefined &&
    props.defaultSelectedCallId !== null
  ) {
    assertSingleLineText(
      props.defaultSelectedCallId,
      "ToolActivity.defaultSelectedCallId",
    );
  }

  if (!Array.isArray(props.calls)) {
    throw new TypeError("ToolActivity.calls must be an array");
  }

  const seenIds = new Set<string>();
  const resolvedCalls: Array<{
    call: ToolActivityResolvedCall;
    dayNumber: number;
    inputIndex: number;
  }> = [];

  for (let i = 0; i < props.calls.length; i++) {
    const raw = props.calls[i];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new TypeError(`ToolActivity.calls[${i}] must be an object`);
    }
    const id = assertRequiredText(raw.id, `ToolActivity.calls[${i}].id`);
    if (seenIds.has(id)) {
      throw new TypeError(`ToolActivity.calls contains duplicate id "${id}"`);
    }
    seenIds.add(id);

    const parsedDate = parseIsoCalendarDate(
      raw.date,
      `ToolActivity.calls[${i}].date`,
    );
    const runLabel = assertRequiredText(
      raw.runLabel,
      `ToolActivity.calls[${i}].runLabel`,
    );
    const tool = assertRequiredText(raw.tool, `ToolActivity.calls[${i}].tool`);

    let startedAtSec: number | undefined;
    if (raw.startedAtSec !== undefined && raw.startedAtSec !== null) {
      startedAtSec = assertNonNegativeFinite(
        raw.startedAtSec,
        `ToolActivity.calls[${i}].startedAtSec`,
      );
      if (startedAtSec >= DAY_SECONDS) {
        throw new TypeError(
          `ToolActivity.calls[${i}].startedAtSec must be < ${DAY_SECONDS}`,
        );
      }
    }

    let durationSec: number | undefined;
    if (raw.durationSec !== undefined && raw.durationSec !== null) {
      durationSec = assertNonNegativeFinite(
        raw.durationSec,
        `ToolActivity.calls[${i}].durationSec`,
      );
    }

    let outcome: ToolActivityOutcome | undefined;
    if (raw.outcome !== undefined && raw.outcome !== null) {
      if (typeof raw.outcome !== "string" || !VALID_OUTCOMES.has(raw.outcome)) {
        throw new TypeError(
          `ToolActivity.calls[${i}].outcome must be one of succeeded, failed, running, blocked, stopped, unknown`,
        );
      }
      outcome = raw.outcome as ToolActivityOutcome;
    }

    const cleanedArguments: ToolActivityArgument[] = [];
    if (raw.cleanedArguments !== undefined && raw.cleanedArguments !== null) {
      if (!Array.isArray(raw.cleanedArguments)) {
        throw new TypeError(
          `ToolActivity.calls[${i}].cleanedArguments must be an array`,
        );
      }
      for (let j = 0; j < raw.cleanedArguments.length; j++) {
        const arg = raw.cleanedArguments[j];
        if (!arg || typeof arg !== "object" || Array.isArray(arg)) {
          throw new TypeError(
            `ToolActivity.calls[${i}].cleanedArguments[${j}] must be an object`,
          );
        }
        const name = assertRequiredText(
          arg.name,
          `ToolActivity.calls[${i}].cleanedArguments[${j}].name`,
        );
        const value = assertSingleLineText(
          arg.value,
          `ToolActivity.calls[${i}].cleanedArguments[${j}].value`,
        );
        cleanedArguments.push({ name, value });
      }
    }

    const isFailed = outcome === "failed";
    const isUnknownOutcome = outcome === undefined || outcome === "unknown";
    const outcomeLabel = outcome
      ? OUTCOME_META[outcome].label
      : NO_OUTCOME_RECORDED_TEXT;

    resolvedCalls.push({
      call: {
        id,
        date: parsedDate.iso,
        runLabel,
        tool,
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
        outcomeLabel,
        isFailed,
        isUnknownOutcome,
        cleanedArguments,
      },
      dayNumber: parsedDate.dayNumber,
      inputIndex: i,
    });
  }

  const parsedStart =
    props.startDate !== undefined
      ? parseIsoCalendarDate(props.startDate, "ToolActivity.startDate")
      : undefined;
  const parsedEnd =
    props.endDate !== undefined
      ? parseIsoCalendarDate(props.endDate, "ToolActivity.endDate")
      : undefined;

  let minCallDay: number | undefined;
  let maxCallDay: number | undefined;
  for (const entry of resolvedCalls) {
    if (minCallDay === undefined || entry.dayNumber < minCallDay) {
      minCallDay = entry.dayNumber;
    }
    if (maxCallDay === undefined || entry.dayNumber > maxCallDay) {
      maxCallDay = entry.dayNumber;
    }
  }

  let spanStartDay: number | undefined = parsedStart?.dayNumber ?? minCallDay;
  let spanEndDay: number | undefined = parsedEnd?.dayNumber ?? maxCallDay;

  if (spanStartDay !== undefined && spanEndDay === undefined) {
    spanEndDay = spanStartDay;
  } else if (spanEndDay !== undefined && spanStartDay === undefined) {
    spanStartDay = spanEndDay;
  }

  if (
    spanStartDay !== undefined &&
    spanEndDay !== undefined &&
    spanStartDay > spanEndDay
  ) {
    throw new TypeError("ToolActivity.startDate must be <= endDate");
  }

  if (
    spanStartDay !== undefined &&
    minCallDay !== undefined &&
    minCallDay < spanStartDay
  ) {
    throw new TypeError(
      "ToolActivity.calls contains a date earlier than startDate",
    );
  }
  if (
    spanEndDay !== undefined &&
    maxCallDay !== undefined &&
    maxCallDay > spanEndDay
  ) {
    throw new TypeError(
      "ToolActivity.calls contains a date later than endDate",
    );
  }

  const parsedDefaultSelected =
    props.defaultSelectedDate !== undefined &&
    props.defaultSelectedDate !== null &&
    assertSingleLineText(
      props.defaultSelectedDate,
      "ToolActivity.defaultSelectedDate",
    ).length > 0
      ? parseIsoCalendarDate(
          props.defaultSelectedDate,
          "ToolActivity.defaultSelectedDate",
        )
      : undefined;

  if (spanStartDay === undefined || spanEndDay === undefined) {
    if (parsedDefaultSelected !== undefined) {
      throw new TypeError(
        "ToolActivity.defaultSelectedDate requires at least one day in the span",
      );
    }
    return {
      title,
      scopeLabel,
      dateBasis,
      description,
      ariaLabel,
      days: [],
      defaultSelectedDate: null,
      summary: {
        totalCalls: 0,
        totalDays: 0,
        activeDays: 0,
        emptyDays: 0,
        runCount: 0,
        failedCount: 0,
        unknownOutcomeCount: 0,
        maxCallsPerDay: 0,
      },
    };
  }

  const totalDays = spanEndDay - spanStartDay + 1;
  if (totalDays > MAX_SPAN_DAYS) {
    throw new TypeError(
      `ToolActivity span of ${totalDays} days exceeds maximum of ${MAX_SPAN_DAYS} days`,
    );
  }

  if (
    parsedDefaultSelected !== undefined &&
    (parsedDefaultSelected.dayNumber < spanStartDay ||
      parsedDefaultSelected.dayNumber > spanEndDay)
  ) {
    throw new TypeError(
      "ToolActivity.defaultSelectedDate must fall within [startDate, endDate]",
    );
  }

  const callsByDay = new Map<
    string,
    Array<{ call: ToolActivityResolvedCall; inputIndex: number }>
  >();
  const globalRuns = new Set<string>();
  let totalFailed = 0;
  let totalUnknownOutcome = 0;

  for (const entry of resolvedCalls) {
    globalRuns.add(entry.call.runLabel);
    if (entry.call.isFailed) totalFailed += 1;
    if (entry.call.isUnknownOutcome) totalUnknownOutcome += 1;
    let bucket = callsByDay.get(entry.call.date);
    if (!bucket) {
      bucket = [];
      callsByDay.set(entry.call.date, bucket);
    }
    bucket.push({ call: entry.call, inputIndex: entry.inputIndex });
  }

  const days: ToolActivityDay[] = [];
  let activeDays = 0;
  let emptyDays = 0;
  let maxCallsPerDay = 0;
  let latestActiveDate: string | null = null;

  for (let d = spanStartDay; d <= spanEndDay; d++) {
    const iso = formatIsoFromDayNumber(d);
    const shortDateLabel = formatShortCalendarDate(iso);
    const fullDateLabel = formatFullCalendarDate(iso);
    const bucket = callsByDay.get(iso) ?? [];

    bucket.sort((a, b) => {
      const aTime = a.call.startedAtSec;
      const bTime = b.call.startedAtSec;
      if (aTime !== undefined && bTime !== undefined) {
        const cmp = aTime - bTime;
        if (cmp !== 0) return cmp;
      } else if (aTime !== undefined) {
        return -1;
      } else if (bTime !== undefined) {
        return 1;
      }
      return a.inputIndex - b.inputIndex;
    });

    const dayCalls = bucket.map((item) => item.call);
    const runMap = new Map<string, { callCount: number; failedCount: number }>();
    let failedCount = 0;
    let unknownOutcomeCount = 0;

    for (const call of dayCalls) {
      if (call.isFailed) failedCount += 1;
      if (call.isUnknownOutcome) unknownOutcomeCount += 1;
      const existing = runMap.get(call.runLabel);
      if (existing) {
        existing.callCount += 1;
        if (call.isFailed) existing.failedCount += 1;
      } else {
        runMap.set(call.runLabel, {
          callCount: 1,
          failedCount: call.isFailed ? 1 : 0,
        });
      }
    }

    const runs: ToolActivityRunCount[] = Array.from(runMap.entries())
      .map(([runLabel, counts]) => ({
        runLabel,
        callCount: counts.callCount,
        failedCount: counts.failedCount,
      }))
      .sort((a, b) => b.callCount - a.callCount);

    const callCount = dayCalls.length;
    const isEmpty = callCount === 0;
    if (isEmpty) {
      emptyDays += 1;
    } else {
      activeDays += 1;
      latestActiveDate = iso;
      if (callCount > maxCallsPerDay) maxCallsPerDay = callCount;
    }

    days.push({
      date: iso,
      shortDateLabel,
      fullDateLabel,
      calls: dayCalls,
      callCount,
      runCount: runs.length,
      runs,
      failedCount,
      unknownOutcomeCount,
      isEmpty,
      ariaLabel: buildDayAriaLabel({
        fullDateLabel,
        callCount,
        runCount: runs.length,
        failedCount,
      }),
    });
  }

  const startDate = formatIsoFromDayNumber(spanStartDay);
  const endDate = formatIsoFromDayNumber(spanEndDay);
  const defaultSelectedDate =
    parsedDefaultSelected?.iso ??
    latestActiveDate ??
    days[days.length - 1]?.date ??
    null;

  return {
    title,
    scopeLabel,
    dateBasis,
    description,
    ariaLabel,
    startDate,
    endDate,
    spanLabel: formatCalendarSpan(startDate, endDate),
    days,
    defaultSelectedDate,
    summary: {
      totalCalls: resolvedCalls.length,
      totalDays,
      activeDays,
      emptyDays,
      runCount: globalRuns.size,
      failedCount: totalFailed,
      unknownOutcomeCount: totalUnknownOutcome,
      maxCallsPerDay,
    },
  };
}

export function validateToolActivityProps(props: ToolActivityProps): void {
  validateAndBuild(props);
}

export function buildToolActivityModel(
  props: ToolActivityProps,
): ToolActivityModel {
  return validateAndBuild(props);
}

export function ToolActivity(props: ToolActivityProps) {
  const {
    defaultFilter = "all",
    defaultSelectedCallId = null,
    onDaySelect,
    onCallSelect,
    className,
  } = props;

  const model = buildToolActivityModel(props);
  const instanceId = React.useId();

  const [selectedDate, setSelectedDate] = React.useState<string | null>(
    () => model.defaultSelectedDate,
  );
  const [hoveredDate, setHoveredDate] = React.useState<string | null>(null);
  const [focusedDayDate, setFocusedDayDate] = React.useState<string | null>(
    () => model.defaultSelectedDate,
  );
  const [filterMode, setFilterMode] =
    React.useState<ToolActivityFilterMode>(defaultFilter);

  const resolvedSelectedDate =
    selectedDate !== null && model.days.some((d) => d.date === selectedDate)
      ? selectedDate
      : model.defaultSelectedDate;

  const selectedDayIndex = model.days.findIndex(
    (d) => d.date === resolvedSelectedDate,
  );
  const selectedDay =
    selectedDayIndex >= 0 ? model.days[selectedDayIndex]! : null;

  const previewDayIndex =
    hoveredDate !== null && hoveredDate !== resolvedSelectedDate
      ? model.days.findIndex((d) => d.date === hoveredDate)
      : -1;
  const previewDay =
    previewDayIndex >= 0 ? model.days[previewDayIndex]! : null;
  const isPreviewing = previewDay !== null;
  const activeDay = previewDay ?? selectedDay;

  const visibleCalls = activeDay
    ? filterDayCalls(activeDay.calls, filterMode)
    : [];

  const initialCallId =
    defaultSelectedCallId &&
    selectedDay?.calls.some((c) => c.id === defaultSelectedCallId.trim())
      ? defaultSelectedCallId.trim()
      : null;

  const [openCallId, setOpenCallId] = React.useState<string | null>(
    initialCallId,
  );
  const [focusedCallId, setFocusedCallId] = React.useState<string | null>(
    initialCallId,
  );

  const activeOpenId =
    !isPreviewing &&
    openCallId !== null &&
    visibleCalls.some((c) => c.id === openCallId)
      ? openCallId
      : null;

  const resolvedFocusedDayDate =
    focusedDayDate !== null &&
    model.days.some((d) => d.date === focusedDayDate)
      ? focusedDayDate
      : resolvedSelectedDate;

  const resolvedFocusedCallId =
    focusedCallId !== null && visibleCalls.some((c) => c.id === focusedCallId)
      ? focusedCallId
      : (visibleCalls[0]?.id ?? null);

  const dayButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const rowRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const activeEntryRef = React.useRef<HTMLDivElement | null>(null);
  const pendingRevealCallIdRef = React.useRef<string | null>(null);
  const suppressHoverUntilMoveRef = React.useRef(false);
  const lastMousePosRef = React.useRef<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const handleWheel = () => {
      suppressHoverUntilMoveRef.current = true;
      setHoveredDate(null);
    };
    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const revealId = pendingRevealCallIdRef.current;
    if (!revealId || revealId !== activeOpenId) return;
    pendingRevealCallIdRef.current = null;
    const entry = activeEntryRef.current;
    if (!entry || typeof window === "undefined") return;
    const rect = entry.getBoundingClientRect();
    const viewHeight =
      window.innerHeight || document.documentElement.clientHeight;
    if (rect.top >= 0 && rect.bottom <= viewHeight) return;
    entry.scrollIntoView({ block: "nearest", inline: "nearest" });
  });

  const handlePlotDotHover = (
    event: React.PointerEvent<HTMLDivElement>,
    date: string,
    isMove: boolean,
  ) => {
    if (event.pointerType !== "mouse") return;
    const prev = lastMousePosRef.current;
    const moved =
      prev === null || prev.x !== event.clientX || prev.y !== event.clientY;
    if (isMove) {
      if (!moved) return;
      lastMousePosRef.current = { x: event.clientX, y: event.clientY };
      suppressHoverUntilMoveRef.current = false;
    } else if (suppressHoverUntilMoveRef.current) {
      return;
    } else {
      lastMousePosRef.current = { x: event.clientX, y: event.clientY };
    }
    setHoveredDate(date);
  };

  const selectDay = (
    nextDate: string,
    opts?: { moveFocusToDay?: boolean; fromStepper?: "prev" | "next" },
  ) => {
    const nextIdx = model.days.findIndex((d) => d.date === nextDate);
    if (nextIdx < 0) return;
    const nextDay = model.days[nextIdx]!;
    setHoveredDate(null);
    setFocusedDayDate(nextDay.date);
    if (opts?.moveFocusToDay) {
      dayButtonRefs.current.get(nextDay.date)?.focus();
    } else if (
      (opts?.fromStepper === "prev" && nextIdx === 0) ||
      (opts?.fromStepper === "next" && nextIdx === model.days.length - 1)
    ) {
      dayButtonRefs.current.get(nextDay.date)?.focus();
    }
    if (nextDay.date === resolvedSelectedDate) return;
    pendingRevealCallIdRef.current = null;
    setSelectedDate(nextDay.date);
    if (openCallId !== null) {
      setOpenCallId(null);
      onCallSelect?.(null);
    }
    setFocusedCallId(null);
    onDaySelect?.(nextDay);
  };

  const handleDayKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (
      (event.key === "Enter" || event.key === " ") &&
      event.repeat
    ) {
      event.preventDefault();
      return;
    }
    let targetIndex: number | null = null;
    if (event.key === "ArrowRight") {
      targetIndex = Math.min(model.days.length - 1, index + 1);
    } else if (event.key === "ArrowLeft") {
      targetIndex = Math.max(0, index - 1);
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = model.days.length - 1;
    }
    if (targetIndex === null) return;
    event.preventDefault();
    const targetDay = model.days[targetIndex];
    if (targetDay) {
      selectDay(targetDay.date, { moveFocusToDay: true });
    }
  };

  const commitCallOpen = (
    call: ToolActivityResolvedCall,
    nextOpen: boolean,
  ) => {
    const nextId = nextOpen
      ? call.id
      : activeOpenId === call.id
        ? null
        : activeOpenId;
    pendingRevealCallIdRef.current = nextOpen ? call.id : null;
    setOpenCallId(nextId);
    setFocusedCallId(call.id);
    if (nextId !== activeOpenId) {
      onCallSelect?.(nextId ? call : null);
    }
  };

  const closeAndFocusRow = (call: ToolActivityResolvedCall) => {
    setFocusedCallId(call.id);
    rowRefs.current.get(call.id)?.focus();
    commitCallOpen(call, false);
  };

  const handleRowKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    call: ToolActivityResolvedCall,
    index: number,
  ) => {
    if (
      (event.key === "Enter" || event.key === " " || event.key === "Escape") &&
      event.repeat
    ) {
      event.preventDefault();
      return;
    }
    let targetIndex: number | null = null;
    if (event.key === "ArrowDown") {
      targetIndex = Math.min(visibleCalls.length - 1, index + 1);
    } else if (event.key === "ArrowUp") {
      targetIndex = Math.max(0, index - 1);
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = visibleCalls.length - 1;
    }
    if (targetIndex !== null) {
      event.preventDefault();
      const targetCall = visibleCalls[targetIndex];
      if (targetCall) {
        setFocusedCallId(targetCall.id);
        rowRefs.current.get(targetCall.id)?.focus();
      }
      return;
    }
    if (event.key === "Escape" && activeOpenId === call.id) {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocusRow(call);
    }
  };

  const handleEntryKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    call: ToolActivityResolvedCall,
    isOpen: boolean,
  ) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      closeAndFocusRow(call);
    }
  };

  const handleFilterChange = (nextFilter: ToolActivityFilterMode) => {
    if (nextFilter === filterMode) return;
    pendingRevealCallIdRef.current = null;
    setFilterMode(nextFilter);
    if (activeOpenId !== null && activeDay) {
      const nextVisible = filterDayCalls(activeDay.calls, nextFilter);
      if (!nextVisible.some((c) => c.id === activeOpenId)) {
        setOpenCallId(null);
        onCallSelect?.(null);
      }
    }
  };

  const yScale = computeYAxisScale(model.summary.maxCallsPerDay);
  const dayCount = model.days.length;
  const chartPoints = model.days.map((day, idx) => {
    const xPct = dayCount > 0 ? ((idx + 0.5) / dayCount) * 100 : 50;
    const ratio = yScale.topValue > 0 ? day.callCount / yScale.topValue : 0;
    const yPct = PLOT_BOTTOM - ratio * PLOT_HEIGHT;
    return {
      day,
      xPct,
      xSvg: xPct * 10,
      yPct,
    };
  });

  const polylinePoints = chartPoints
    .map((p) => `${p.xSvg.toFixed(2)},${p.yPct.toFixed(2)}`)
    .join(" ");

  const areaPoints =
    chartPoints.length > 0
      ? `${chartPoints[0]!.xSvg.toFixed(2)},${PLOT_BOTTOM} ${polylinePoints} ${chartPoints[chartPoints.length - 1]!.xSvg.toFixed(2)},${PLOT_BOTTOM}`
      : "";

  const selectedPoint =
    selectedDayIndex >= 0 ? chartPoints[selectedDayIndex] ?? null : null;
  const previewPoint =
    previewDayIndex >= 0 ? chartPoints[previewDayIndex] ?? null : null;

  const dayHeadingId = `${instanceId}-day-heading`;
  const unknownNote = activeDay
    ? formatUnknownOutcomeNote(activeDay.unknownOutcomeCount)
    : null;

  const spanSummaryText = model.spanLabel
    ? `${model.spanLabel} · ${model.summary.totalDays} ${model.summary.totalDays === 1 ? "day" : "days"}${model.summary.emptyDays > 0 ? ` (${model.summary.emptyDays} empty)` : ""}`
    : null;

  const selectedSummaryText = activeDay
    ? activeDay.isEmpty
      ? `${isPreviewing ? "Preview: " : ""}${activeDay.fullDateLabel} · 0 calls (empty day)`
      : `${isPreviewing ? "Preview: " : ""}${activeDay.fullDateLabel} · ${activeDay.callCount} ${activeDay.callCount === 1 ? "call" : "calls"} across ${activeDay.runCount} ${activeDay.runCount === 1 ? "run" : "runs"}${activeDay.failedCount > 0 ? ` (${activeDay.failedCount} failed)` : ""}`
    : EMPTY_ACTIVITY_TEXT;

  const alignDesktopDays = dayCount > 0 && dayCount <= 10;

  return (
    <AgentPieceCard
      piece="tool-activity"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="tool-activity"
        data-selected-date={selectedDay?.date ?? ""}
        data-preview-date={previewDay?.date ?? ""}
        data-inspected-date={activeDay?.date ?? ""}
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="activity-meta"
          className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs"
        >
          <Badge variant="outline" data-slot="activity-scope">
            {model.scopeLabel}
          </Badge>
          <Badge variant="secondary" data-slot="activity-date-basis">
            Date basis: {model.dateBasis}
          </Badge>
          {spanSummaryText ? (
            <Badge variant="muted" data-slot="activity-span">
              {spanSummaryText}
            </Badge>
          ) : null}
          <Badge variant="outline" data-slot="activity-total-calls">
            {model.summary.totalCalls}{" "}
            {model.summary.totalCalls === 1 ? "call" : "calls"}
          </Badge>
          {model.summary.runCount > 0 ? (
            <Badge variant="outline" data-slot="activity-total-runs">
              {model.summary.runCount}{" "}
              {model.summary.runCount === 1 ? "run" : "runs"}
            </Badge>
          ) : null}
          {model.summary.failedCount > 0 ? (
            <Badge variant="destructive" data-slot="activity-total-failed">
              {model.summary.failedCount} failed
            </Badge>
          ) : null}
        </div>

        {dayCount === 0 ? (
          <div
            data-slot="activity-empty-scope"
            className="rounded-lg border border-dashed bg-muted/20 px-4 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_ACTIVITY_TEXT}
          </div>
        ) : (
          <>
            <section
              data-slot="activity-chart"
              aria-label="Daily tool call activity"
              className="flex min-w-0 flex-col gap-2.5 rounded-lg border bg-muted/20 p-3"
            >
              <div
                data-slot="activity-legend"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
              >
                <span className="min-w-0 [overflow-wrap:anywhere] font-medium text-foreground">
                  {model.summary.maxCallsPerDay > 0
                    ? `Peak: ${model.summary.maxCallsPerDay} ${model.summary.maxCallsPerDay === 1 ? "call" : "calls"}/day`
                    : "0 calls across span"}
                </span>
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="inline-block size-2.5 rounded-full bg-primary"
                    />
                    <span>Active day</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="inline-block size-2.5 rounded-full border-[1.5px] border-dashed border-muted-foreground bg-background"
                    />
                    <span>Empty day (0)</span>
                  </span>
                  {model.summary.failedCount > 0 ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block size-2.5 rounded-full bg-destructive"
                      />
                      <span>Has failure</span>
                    </span>
                  ) : null}
                </div>
              </div>

              <div
                data-slot="activity-plot"
                className="flex min-w-0 items-stretch gap-1"
              >
                <div
                  aria-hidden="true"
                  data-slot="activity-y-axis"
                  className="relative h-32 w-7 shrink-0 border-y border-transparent text-right text-[11px] leading-none tabular-nums text-muted-foreground sm:h-36"
                >
                  {yScale.ticks.map((tick) => (
                    <span
                      key={tick.value}
                      data-slot="activity-y-tick"
                      data-y-tick={String(tick.value)}
                      style={{ top: `${tick.yPct}%` }}
                      className="absolute right-1.5 -translate-y-1/2"
                    >
                      {tick.value}
                    </span>
                  ))}
                </div>

                <div
                  data-slot="activity-plot-canvas"
                  onPointerLeave={() => setHoveredDate(null)}
                  onWheel={() => {
                    suppressHoverUntilMoveRef.current = true;
                    setHoveredDate(null);
                  }}
                  className="relative h-32 min-w-0 flex-1 rounded-md border bg-background/80 px-2 sm:h-36"
                >
                  <div className="relative h-full w-full">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 1000 100"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      {yScale.ticks.map((tick) => {
                        const isMid =
                          tick.value !== 0 && tick.value !== yScale.topValue;
                        return (
                          <line
                            key={tick.value}
                            data-y-grid={String(tick.value)}
                            x1="0"
                            y1={tick.yPct}
                            x2="1000"
                            y2={tick.yPct}
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeDasharray={isMid ? "3 3" : undefined}
                            vectorEffect="non-scaling-stroke"
                            className={isMid ? "text-border/80" : "text-border"}
                          />
                        );
                      })}
                      {chartPoints.length > 1 ? (
                        <>
                          <polygon
                            points={areaPoints}
                            fill="currentColor"
                            className="text-primary/10"
                          />
                          <polyline
                            points={polylinePoints}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                            vectorEffect="non-scaling-stroke"
                            className="text-primary"
                          />
                        </>
                      ) : null}
                      {selectedPoint ? (
                        <line
                          x1={selectedPoint.xSvg}
                          y1={PLOT_TOP}
                          x2={selectedPoint.xSvg}
                          y2={PLOT_BOTTOM}
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                          vectorEffect="non-scaling-stroke"
                          className="text-primary/60"
                        />
                      ) : null}
                      {previewPoint ? (
                        <line
                          x1={previewPoint.xSvg}
                          y1={PLOT_TOP}
                          x2={previewPoint.xSvg}
                          y2={PLOT_BOTTOM}
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeDasharray="2 2"
                          vectorEffect="non-scaling-stroke"
                          className="text-muted-foreground/70"
                        />
                      ) : null}
                    </svg>

                    {chartPoints.map(({ day, yPct }, idx) => {
                      const isSelected = day.date === selectedDay?.date;
                      const isHovered = day.date === previewDay?.date;
                      const isHighlighted = isSelected || isHovered;
                      const colWidthPct = 100 / dayCount;
                      const colLeftPct = (idx / dayCount) * 100;
                      return (
                        <div
                          key={day.date}
                          aria-hidden="true"
                          data-slot="activity-plot-dot"
                          data-activity-plot-dot={day.date}
                          data-selected={isSelected ? "true" : "false"}
                          data-preview={isHovered ? "true" : "false"}
                          onPointerEnter={(event) =>
                            handlePlotDotHover(event, day.date, false)
                          }
                          onPointerMove={(event) =>
                            handlePlotDotHover(event, day.date, true)
                          }
                          onClick={() => selectDay(day.date)}
                          style={{
                            left: `${colLeftPct}%`,
                            width: `${colWidthPct}%`,
                          }}
                          className="absolute inset-y-0 cursor-pointer"
                        >
                          <span
                            data-slot="activity-plot-marker"
                            data-marker-date={day.date}
                            style={{
                              left: "50%",
                              top: `${yPct}%`,
                            }}
                            className={cn(
                              "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform",
                              day.isEmpty
                                ? isHighlighted
                                  ? "size-3.5 border-2 border-dashed border-primary bg-background ring-2 ring-primary/35 forced-colors:border-[Highlight]"
                                  : "size-2.5 border-[1.5px] border-dashed border-muted-foreground bg-background"
                                : day.failedCount > 0
                                  ? isHighlighted
                                    ? "size-3.5 border-2 border-background bg-destructive ring-2 ring-destructive/45 forced-colors:border-[Highlight]"
                                    : "size-3 border-[1.5px] border-background bg-destructive"
                                  : isHighlighted
                                    ? "size-3.5 border-2 border-background bg-primary ring-2 ring-primary/35 forced-colors:border-[Highlight]"
                                    : "size-2.5 border-[1.5px] border-background bg-primary/85",
                            )}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div
                role="group"
                aria-label="Select day to inspect"
                data-slot="activity-day-strip"
                style={
                  alignDesktopDays
                    ? ({
                        "--activity-days": String(dayCount),
                      } as React.CSSProperties)
                    : undefined
                }
                className={cn(
                  "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-1.5",
                  alignDesktopDays &&
                    "md:ml-8 md:grid-cols-[repeat(var(--activity-days),minmax(0,1fr))]",
                )}
              >
                {model.days.map((day, idx) => {
                  const isSelected = day.date === selectedDay?.date;
                  const isTabStop = day.date === resolvedFocusedDayDate;
                  return (
                    <Button
                      key={day.date}
                      ref={(el) => {
                        if (el) dayButtonRefs.current.set(day.date, el);
                        else dayButtonRefs.current.delete(day.date);
                      }}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      data-slot="activity-day-button"
                      data-activity-day={day.date}
                      data-empty-day={day.isEmpty ? "true" : "false"}
                      data-has-failures={day.failedCount > 0 ? "true" : "false"}
                      aria-pressed={isSelected}
                      aria-label={day.ariaLabel}
                      tabIndex={isTabStop ? 0 : -1}
                      onFocus={() => selectDay(day.date)}
                      onClick={() => selectDay(day.date)}
                      onKeyDown={(event) => handleDayKeyDown(event, idx)}
                      className={cn(
                        "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer flex-col gap-0.5 px-1.5! py-1.5! text-center whitespace-normal! [overflow-wrap:anywhere]",
                        day.isEmpty && !isSelected && "border-dashed text-muted-foreground",
                        isSelected && ACTIVE_FORCED_CUE_CLASS,
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-block size-2 rounded-full",
                          day.isEmpty
                            ? isSelected
                              ? "border border-dashed border-primary-foreground bg-transparent"
                              : "border border-dashed border-muted-foreground bg-transparent"
                            : day.failedCount > 0
                              ? isSelected
                                ? "bg-destructive ring-1 ring-primary-foreground"
                                : "bg-destructive"
                              : isSelected
                                ? "bg-primary-foreground"
                                : "bg-primary",
                        )}
                      />
                      <span className="text-[11px] font-medium leading-tight">
                        {day.shortDateLabel}
                      </span>
                      <span
                        className={cn(
                          "text-[11px] leading-tight tabular-nums",
                          isSelected
                            ? "text-primary-foreground/90"
                            : "text-muted-foreground",
                        )}
                      >
                        {day.callCount}
                      </span>
                    </Button>
                  );
                })}
              </div>

              <div
                data-slot="activity-stepper"
                className="flex min-w-0 flex-wrap items-center justify-between gap-2 pt-0.5"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    data-slot="activity-prev-day"
                    data-activity-step="prev"
                    disabled={selectedDayIndex <= 0}
                    onClick={() => {
                      if (selectedDayIndex > 0) {
                        selectDay(model.days[selectedDayIndex - 1]!.date, {
                          fromStepper: "prev",
                        });
                      }
                    }}
                    className={CONTROL_BUTTON_CLASS}
                  >
                    Previous day
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    data-slot="activity-next-day"
                    data-activity-step="next"
                    disabled={
                      selectedDayIndex < 0 || selectedDayIndex >= dayCount - 1
                    }
                    onClick={() => {
                      if (
                        selectedDayIndex >= 0 &&
                        selectedDayIndex < dayCount - 1
                      ) {
                        selectDay(model.days[selectedDayIndex + 1]!.date, {
                          fromStepper: "next",
                        });
                      }
                    }}
                    className={CONTROL_BUTTON_CLASS}
                  >
                    Next day
                  </Button>
                </div>
                <p
                  aria-live="polite"
                  data-slot="activity-selected-summary"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground"
                >
                  {selectedSummaryText}
                </p>
              </div>
            </section>

            {activeDay ? (
              <section
                role="region"
                aria-labelledby={dayHeadingId}
                data-slot="activity-day-panel"
                data-day-date={activeDay.date}
                data-previewing={isPreviewing ? "true" : "false"}
                className="flex min-w-0 flex-col gap-3 rounded-lg border bg-background p-3 sm:p-4"
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h3
                      id={dayHeadingId}
                      data-slot="activity-day-heading"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground"
                    >
                      {activeDay.fullDateLabel}
                    </h3>
                    <span className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
                      ({model.dateBasis})
                    </span>
                    {isPreviewing ? (
                      <Badge
                        variant="outline"
                        data-slot="activity-preview-badge"
                      >
                        Preview · click dot to select
                      </Badge>
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                    {activeDay.isEmpty ? (
                      <Badge variant="muted" data-slot="activity-day-empty-badge">
                        Empty day · 0 calls
                      </Badge>
                    ) : (
                      <>
                        <Badge variant="secondary">
                          {activeDay.callCount}{" "}
                          {activeDay.callCount === 1 ? "call" : "calls"}
                        </Badge>
                        <Badge variant="outline">
                          {activeDay.runCount}{" "}
                          {activeDay.runCount === 1 ? "run" : "runs"}
                        </Badge>
                        {activeDay.failedCount > 0 ? (
                          <Badge variant="destructive">
                            {activeDay.failedCount} failed
                          </Badge>
                        ) : null}
                      </>
                    )}
                  </div>
                </div>

                {activeDay.runs.length > 0 ? (
                  <div
                    data-slot="activity-day-runs"
                    className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs"
                  >
                    <span className="font-medium text-muted-foreground">
                      Runs:
                    </span>
                    {activeDay.runs.map((run) => (
                      <Badge
                        key={run.runLabel}
                        variant={run.failedCount > 0 ? "outline" : "secondary"}
                        data-slot="activity-run-chip"
                      >
                        {run.runLabel} · {run.callCount}
                        {run.failedCount > 0
                          ? ` (${run.failedCount} failed)`
                          : ""}
                      </Badge>
                    ))}
                  </div>
                ) : null}

                {activeDay.calls.length > 0 ? (
                  <div
                    data-slot="activity-filter-bar"
                    className="flex min-w-0 flex-wrap items-center justify-between gap-2"
                  >
                    <div
                      role="group"
                      aria-label="Filter calls on selected day"
                      className="flex min-w-0 flex-wrap items-center gap-2"
                    >
                      <Button
                        type="button"
                        variant={filterMode === "all" ? "default" : "outline"}
                        data-activity-filter="all"
                        aria-pressed={filterMode === "all"}
                        onClick={() => handleFilterChange("all")}
                        className={cn(
                          CONTROL_BUTTON_CLASS,
                          filterMode === "all" && ACTIVE_FORCED_CUE_CLASS,
                        )}
                      >
                        All {activeDay.callCount}
                      </Button>
                      <Button
                        type="button"
                        variant={
                          filterMode === "failed" ? "default" : "outline"
                        }
                        data-activity-filter="failed"
                        aria-pressed={filterMode === "failed"}
                        onClick={() => handleFilterChange("failed")}
                        className={cn(
                          CONTROL_BUTTON_CLASS,
                          filterMode === "failed" && ACTIVE_FORCED_CUE_CLASS,
                        )}
                      >
                        Failed {activeDay.failedCount}
                      </Button>
                    </div>
                    <Badge
                      variant="muted"
                      data-slot="activity-showing"
                      aria-live="polite"
                    >
                      {formatActivityShowingCount(
                        visibleCalls.length,
                        activeDay.callCount,
                      )}
                    </Badge>
                  </div>
                ) : null}

                {unknownNote ? (
                  <p
                    data-slot="activity-unknown-note"
                    className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                  >
                    {unknownNote}
                  </p>
                ) : null}

                {activeDay.isEmpty ? (
                  <div
                    data-slot="activity-empty-day"
                    className="rounded-lg border border-dashed bg-muted/20 px-4 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    {formatEmptyDayText(
                      activeDay.fullDateLabel,
                      model.dateBasis,
                    )}
                  </div>
                ) : visibleCalls.length === 0 ? (
                  <div
                    data-slot="activity-no-failed"
                    className="rounded-lg border border-dashed bg-muted/20 px-4 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    {NO_FAILED_CALLS_ON_DAY_TEXT}
                  </div>
                ) : (
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <div
                      aria-hidden="true"
                      data-slot="activity-columns"
                      className={cn(
                        "hidden px-3 text-[11px] font-medium uppercase tracking-wide text-muted-foreground md:grid",
                        DESKTOP_GRID_CLASS,
                      )}
                    >
                      <span data-slot="activity-col-tool">Tool</span>
                      <span data-slot="activity-col-run">Run</span>
                      <span data-slot="activity-col-start">Start</span>
                      <span
                        data-slot="activity-col-duration"
                        className="text-right"
                      >
                        Duration
                      </span>
                      <span
                        data-slot="activity-col-outcome"
                        className="text-right"
                      >
                        Outcome
                      </span>
                      <span className="w-3.5" />
                    </div>

                    <ul
                      data-slot="activity-calls"
                      className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
                    >
                      {visibleCalls.map((call, idx) => {
                        const isOpen = activeOpenId === call.id;
                        const isRowTabStop = call.id === resolvedFocusedCallId;
                        const triggerId = `${instanceId}-call-${idx}`;
                        const badgeStatus = call.outcome
                          ? OUTCOME_META[call.outcome].status
                          : "idle";
                        return (
                          <li key={call.id} className="min-w-0">
                            <div
                              ref={(el) => {
                                if (isOpen) activeEntryRef.current = el;
                              }}
                              data-slot="activity-entry"
                              data-activity-entry={call.id}
                              data-open={isOpen ? "true" : "false"}
                              onKeyDown={(event) =>
                                handleEntryKeyDown(event, call, isOpen)
                              }
                              className={cn(
                                "min-w-0 rounded-lg border bg-card transition-colors",
                                isOpen && "border-ring/60 bg-muted/20",
                              )}
                            >
                              <Collapsible
                                open={isOpen}
                                onOpenChange={(nextOpen) =>
                                  commitCallOpen(call, nextOpen)
                                }
                              >
                                <CollapsibleTrigger asChild>
                                  <Button
                                    ref={(el) => {
                                      if (el) rowRefs.current.set(call.id, el);
                                      else rowRefs.current.delete(call.id);
                                    }}
                                    id={triggerId}
                                    type="button"
                                    variant="ghost"
                                    data-slot="activity-call-trigger"
                                    data-activity-call={call.id}
                                    tabIndex={isRowTabStop ? 0 : -1}
                                    onFocus={() => setFocusedCallId(call.id)}
                                    onKeyDown={(event) =>
                                      handleRowKeyDown(event, call, idx)
                                    }
                                    className={cn(
                                      "grid! h-auto! min-h-11 w-full min-w-0 max-w-full scroll-my-3 cursor-pointer grid-cols-1 gap-1.5 rounded-lg px-3! py-2.5! text-left font-normal whitespace-normal! [overflow-wrap:anywhere]",
                                      DESKTOP_GRID_CLASS,
                                    )}
                                  >
                                    <span
                                      data-slot="activity-cell-tool"
                                      className="min-w-0 font-mono text-xs font-semibold text-foreground [overflow-wrap:anywhere]"
                                    >
                                      {call.tool}
                                    </span>
                                    <span
                                      data-slot="activity-cell-run"
                                      className="min-w-0 text-xs text-foreground [overflow-wrap:anywhere]"
                                    >
                                      <span className="text-muted-foreground md:hidden">
                                        Run:{" "}
                                      </span>
                                      {call.runLabel}
                                    </span>
                                    <span
                                      data-slot="activity-cell-start"
                                      className="min-w-0 text-xs tabular-nums text-muted-foreground [overflow-wrap:anywhere]"
                                    >
                                      <span className="md:hidden">Start: </span>
                                      {call.startedAtLabel}
                                    </span>
                                    <span
                                      data-slot="activity-cell-duration"
                                      className="min-w-0 text-xs tabular-nums text-foreground [overflow-wrap:anywhere] md:text-right"
                                    >
                                      <span className="text-muted-foreground md:hidden">
                                        Duration:{" "}
                                      </span>
                                      {call.durationLabel}
                                    </span>
                                    <span
                                      data-slot="activity-cell-outcome"
                                      className="flex min-w-0 items-center md:justify-end"
                                    >
                                      <AgentStatusBadge
                                        status={badgeStatus}
                                        label={call.outcomeLabel}
                                        slot="activity-outcome-badge"
                                      />
                                    </span>
                                    <span className="flex items-center justify-end text-muted-foreground">
                                      <AgentChevron open={isOpen} />
                                    </span>
                                  </Button>
                                </CollapsibleTrigger>

                                <CollapsibleContent asChild>
                                  <div
                                    role="region"
                                    aria-labelledby={triggerId}
                                    data-slot="activity-call-detail"
                                    className="flex min-w-0 flex-col gap-2.5 border-t px-3 py-3 text-xs"
                                  >
                                    <dl className="m-0 grid min-w-0 grid-cols-1 gap-1.5 sm:grid-cols-2">
                                      <div className="min-w-0">
                                        <dt className="text-muted-foreground">
                                          Run
                                        </dt>
                                        <dd className="m-0 font-medium text-foreground [overflow-wrap:anywhere]">
                                          {call.runLabel}
                                        </dd>
                                      </div>
                                      <div className="min-w-0">
                                        <dt className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
                                          Day ({model.dateBasis})
                                        </dt>
                                        <dd className="m-0 font-medium text-foreground [overflow-wrap:anywhere]">
                                          {activeDay.fullDateLabel} ({call.date})
                                        </dd>
                                      </div>
                                      <div className="min-w-0">
                                        <dt className="text-muted-foreground">
                                          Start
                                        </dt>
                                        <dd className="m-0 tabular-nums text-foreground [overflow-wrap:anywhere]">
                                          {call.startedAtLabel}
                                        </dd>
                                      </div>
                                      <div className="min-w-0">
                                        <dt className="text-muted-foreground">
                                          Duration
                                        </dt>
                                        <dd className="m-0 tabular-nums text-foreground [overflow-wrap:anywhere]">
                                          {call.durationLabel}
                                        </dd>
                                      </div>
                                    </dl>

                                    <div className="flex min-w-0 flex-col gap-1">
                                      <span className="font-medium text-muted-foreground">
                                        Cleaned arguments
                                      </span>
                                      {call.cleanedArguments.length === 0 ? (
                                        <p className="m-0 text-muted-foreground [overflow-wrap:anywhere]">
                                          {NO_ARGUMENTS_TEXT}
                                        </p>
                                      ) : (
                                        <ul className="m-0 flex min-w-0 list-none flex-col gap-1 p-0">
                                          {call.cleanedArguments.map(
                                            (arg, argIdx) => (
                                              <li
                                                key={`${arg.name}-${argIdx}`}
                                                className="min-w-0 rounded border bg-background px-2 py-1 font-mono text-[11px] text-foreground [overflow-wrap:anywhere]"
                                              >
                                                <span className="text-muted-foreground">
                                                  {arg.name}
                                                </span>
                                                {" = "}
                                                <span>{arg.value}</span>
                                              </li>
                                            ),
                                          )}
                                        </ul>
                                      )}
                                    </div>

                                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 pt-1">
                                      <span className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
                                        {OUTPUT_NOT_KEPT_TEXT}
                                      </span>
                                      <Button
                                        type="button"
                                        variant="outline"
                                        data-activity-close=""
                                        onClick={() => closeAndFocusRow(call)}
                                        className={CONTROL_BUTTON_CLASS}
                                      >
                                        Close
                                      </Button>
                                    </div>
                                  </div>
                                </CollapsibleContent>
                              </Collapsible>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </section>
            ) : null}
          </>
        )}
      </div>
    </AgentPieceCard>
  );
}
