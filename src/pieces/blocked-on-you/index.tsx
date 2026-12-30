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
} from "../agent-shared/index.tsx";
import { formatDurationSec } from "../agent-timing/index.tsx";

export const DEFAULT_BLOCKED_ON_YOU_TITLE = "Blocked on you";
export const DEFAULT_ANSWER_ACTION_LABEL = "Answer";
export const DEFAULT_QUICK_ANSWER_LABEL = "Mark answered";
export const DEFAULT_QUICK_ANSWER_CHOICE = "Answered";
export const MIN_WAIT_BAR_WIDTH_PCT = 1.5;
export const EMPTY_STRETCHES_TITLE = "No waiting stretches recorded";
export const EMPTY_STRETCHES_MESSAGE =
  "No blocked-on-you waits were recorded in this snapshot.";
export const EMPTY_WAITING_TITLE = "Nothing waiting on you right now";
export const EMPTY_ANSWERED_TITLE = "No answered waits recorded yet";
export const RESUME_NOT_RECORDED_TEXT = "Resume time not recorded";
export const WAIT_RULE_TEXT =
  "Unanswered stretches grow with the supplied snapshot time; answered stretches stay fixed at their answer time. No live clock or storage.";

export type BlockedOnYouStretchState = "waiting" | "answered";
export type BlockedOnYouFilter = "all" | "waiting" | "answered";
export type BlockedOnYouSortOrder = "waiting-first" | "chronological";

export interface BlockedOnYouStretch {
  id: string;
  title: string;
  prompt: string;
  askedAtSec: number;
  answeredAtSec?: number | null;
  resumedAtSec?: number | null;
  answerSummary?: string;
  answerOptions?: readonly string[];
  actionLabel?: string;
  scope?: string;
  actor?: string;
  statusLabel?: string;
}

export interface BlockedOnYouResolvedStretch {
  id: string;
  title: string;
  prompt: string;
  state: BlockedOnYouStretchState;
  askedAtSec: number;
  askedAtText: string;
  answeredAtSec: number | null;
  answeredAtText: string | null;
  resumedAtSec: number | null;
  resumedAtText: string | null;
  effectiveEndSec: number;
  effectiveEndText: string;
  waitSec: number;
  waitText: string;
  answerSummary?: string;
  answerOptions: readonly string[];
  actionLabel: string;
  scope?: string;
  actor?: string;
  statusLabel: string;
  barStartPct: number;
  barWidthPct: number;
  isZeroLength: boolean;
  isWidened: boolean;
}

export interface BlockedOnYouModel {
  title: string;
  description?: string;
  windowStartSec: number;
  windowStartText: string;
  snapshotAtSec: number;
  snapshotAtText: string;
  windowSpanSec: number;
  sortOrder: BlockedOnYouSortOrder;
  stretches: readonly BlockedOnYouResolvedStretch[];
  waitingCount: number;
  answeredCount: number;
  activeWaitSec: number;
  activeWaitText: string;
  fixedWaitSec: number;
  fixedWaitText: string;
  totalWaitSec: number;
  totalWaitText: string;
  longestActiveWaitSec: number | null;
  longestActiveWaitText: string | null;
  hasWidenedBars: boolean;
  isEmpty: boolean;
}

export interface BlockedOnYouProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  windowStartSec?: number;
  snapshotAtSec: number;
  stretches: readonly BlockedOnYouStretch[];
  sortOrder?: BlockedOnYouSortOrder;
  defaultFilter?: BlockedOnYouFilter;
  onAnswer?: (stretch: BlockedOnYouResolvedStretch, choice: string) => void;
  emptyTitle?: string;
  emptyMessage?: string;
  className?: string;
}

const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;
const DAY_SEC = 86_400;
const HOUR_SEC = 3_600;
const DISPLAY_SNAP_EPS = 1e-9;

interface ExactDecimal {
  ticks: bigint;
  scale: number;
}

function parseDecimal(value: number, field: string): ExactDecimal {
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

function compareDecimal(a: ExactDecimal, b: ExactDecimal): -1 | 0 | 1 {
  const scale = Math.max(a.scale, b.scale);
  const diff = scaleDecimal(a, scale) - scaleDecimal(b, scale);
  if (diff < 0n) return -1;
  if (diff > 0n) return 1;
  return 0;
}

function addDecimals(values: readonly ExactDecimal[]): ExactDecimal {
  let maxScale = 0;
  for (const v of values) {
    if (v.scale > maxScale) maxScale = v.scale;
  }
  let sum = 0n;
  for (const v of values) {
    sum += scaleDecimal(v, maxScale);
  }
  return { ticks: sum, scale: maxScale };
}

function subtractExact(end: ExactDecimal, start: ExactDecimal): ExactDecimal {
  const scale = Math.max(end.scale, start.scale);
  return {
    ticks: scaleDecimal(end, scale) - scaleDecimal(start, scale),
    scale,
  };
}

function decimalToNumber(value: ExactDecimal): number {
  if (value.ticks === 0n) return 0;
  const sign = value.ticks < 0n ? "-" : "";
  const digits = (value.ticks < 0n ? -value.ticks : value.ticks).toString();
  if (value.scale <= 0) {
    return Number(`${sign}${digits}`);
  }
  const padded =
    digits.length <= value.scale
      ? digits.padStart(value.scale + 1, "0")
      : digits;
  const split = padded.length - value.scale;
  const intPart = padded.slice(0, split);
  const fracPart = padded.slice(split).replace(/0+$/, "");
  return Number(
    fracPart.length > 0 ? `${sign}${intPart}.${fracPart}` : `${sign}${intPart}`,
  );
}

function requireNonNegativeSec(value: number, field: string): ExactDecimal {
  const parsed = parseDecimal(value, field);
  if (parsed.ticks < 0n) {
    throw new TypeError(`${field} must be a non-negative finite number`);
  }
  return parsed;
}

function validateSafeText(
  value: unknown,
  field: string,
  required: boolean,
): string | undefined {
  if (value === undefined) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(`${field} must not contain control or bidi characters`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  return trimmed;
}

/**
 * Formats a non-negative elapsed-seconds-since-midnight timestamp as a compact
 * 12-hour clock label (e.g. "7:15 AM", "7:15:30 AM", "+1d 8:00 AM").
 */
export function formatWaitClock(sec: number): string {
  requireNonNegativeSec(sec, "BlockedOnYou clock");
  const snapped =
    Math.abs(sec - Math.round(sec)) < DISPLAY_SNAP_EPS ? Math.round(sec) : sec;
  const day = Math.floor(snapped / DAY_SEC);
  const withinDay = snapped - day * DAY_SEC;
  const hours24 = Math.floor(withinDay / 3600);
  const minutes = Math.floor((withinDay - hours24 * 3600) / 60);
  const seconds = withinDay - hours24 * 3600 - minutes * 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minStr = String(minutes).padStart(2, "0");
  const secStr =
    Math.abs(seconds) < DISPLAY_SNAP_EPS
      ? ""
      : `:${String(Math.floor(seconds)).padStart(2, "0")}`;
  const prefix = day > 0 ? `+${day}d ` : "";
  return `${prefix}${hours12}:${minStr}${secStr} ${period}`;
}

/**
 * Formats a waiting duration in seconds, using hours for stretches of at least
 * one hour (`1 h`, `1 h 15 min`, `2 h 5 min`) while preserving shorter waits
 * via `formatDurationSec`.
 */
export function formatWaitDuration(sec: number): string {
  requireNonNegativeSec(sec, "BlockedOnYou duration");
  const snapped =
    Math.abs(sec - Math.round(sec)) < DISPLAY_SNAP_EPS ? Math.round(sec) : sec;
  if (snapped < HOUR_SEC) {
    return formatDurationSec(snapped);
  }
  const hours = Math.floor(snapped / HOUR_SEC);
  const remSec = snapped - hours * HOUR_SEC;
  if (remSec < DISPLAY_SNAP_EPS) {
    return `${hours} h`;
  }
  if (HOUR_SEC - remSec < DISPLAY_SNAP_EPS) {
    return `${hours + 1} h`;
  }
  return `${hours} h ${formatDurationSec(remSec)}`;
}

export function formatWaitingBadgeText(
  waitingCount: number,
  totalCount: number,
): string {
  if (!Number.isInteger(waitingCount) || waitingCount < 0) {
    throw new TypeError(
      "BlockedOnYou waitingCount must be a non-negative integer",
    );
  }
  if (!Number.isInteger(totalCount) || totalCount < 0) {
    throw new TypeError(
      "BlockedOnYou totalCount must be a non-negative integer",
    );
  }
  if (totalCount === 0) return "No waits";
  if (waitingCount === 0) return "All answered";
  return `${waitingCount} waiting now`;
}

export function validateBlockedOnYouProps(props: BlockedOnYouProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("BlockedOnYou props must be an object");
  }
  validateSafeText(props.title, "BlockedOnYou title", false);
  validateSafeText(props.description, "BlockedOnYou description", false);
  validateSafeText(props.ariaLabel, "BlockedOnYou ariaLabel", false);
  validateSafeText(props.emptyTitle, "BlockedOnYou emptyTitle", false);
  validateSafeText(props.emptyMessage, "BlockedOnYou emptyMessage", false);

  const snapshotDec = requireNonNegativeSec(
    props.snapshotAtSec,
    "BlockedOnYou snapshotAtSec",
  );
  let windowStartDec: ExactDecimal | null = null;
  if (props.windowStartSec !== undefined) {
    windowStartDec = requireNonNegativeSec(
      props.windowStartSec,
      "BlockedOnYou windowStartSec",
    );
    if (compareDecimal(windowStartDec, snapshotDec) > 0) {
      throw new TypeError(
        "BlockedOnYou windowStartSec must be less than or equal to snapshotAtSec",
      );
    }
  }

  if (
    props.sortOrder !== undefined &&
    props.sortOrder !== "waiting-first" &&
    props.sortOrder !== "chronological"
  ) {
    throw new TypeError(
      'BlockedOnYou sortOrder must be "waiting-first" or "chronological"',
    );
  }

  if (
    props.defaultFilter !== undefined &&
    props.defaultFilter !== "all" &&
    props.defaultFilter !== "waiting" &&
    props.defaultFilter !== "answered"
  ) {
    throw new TypeError(
      'BlockedOnYou defaultFilter must be "all", "waiting", or "answered"',
    );
  }

  if (!Array.isArray(props.stretches)) {
    throw new TypeError("BlockedOnYou stretches must be an array");
  }

  const seenIds = new Set<string>();
  for (let i = 0; i < props.stretches.length; i++) {
    const stretch = props.stretches[i];
    if (!stretch || typeof stretch !== "object") {
      throw new TypeError(`BlockedOnYou stretches[${i}] must be an object`);
    }
    const id = validateSafeText(
      stretch.id,
      `BlockedOnYou stretches[${i}].id`,
      true,
    )!;
    if (seenIds.has(id)) {
      throw new TypeError(`BlockedOnYou duplicate stretch id "${id}"`);
    }
    seenIds.add(id);

    validateSafeText(stretch.title, `BlockedOnYou stretches[${i}].title`, true);
    validateSafeText(
      stretch.prompt,
      `BlockedOnYou stretches[${i}].prompt`,
      true,
    );
    validateSafeText(stretch.scope, `BlockedOnYou stretches[${i}].scope`, false);
    validateSafeText(stretch.actor, `BlockedOnYou stretches[${i}].actor`, false);
    validateSafeText(
      stretch.statusLabel,
      `BlockedOnYou stretches[${i}].statusLabel`,
      false,
    );
    validateSafeText(
      stretch.actionLabel,
      `BlockedOnYou stretches[${i}].actionLabel`,
      false,
    );
    const answerSummary = validateSafeText(
      stretch.answerSummary,
      `BlockedOnYou stretches[${i}].answerSummary`,
      false,
    );

    const askedDec = requireNonNegativeSec(
      stretch.askedAtSec,
      `BlockedOnYou stretches[${i}].askedAtSec`,
    );
    if (compareDecimal(askedDec, snapshotDec) > 0) {
      throw new TypeError(
        `BlockedOnYou stretches[${i}].askedAtSec must be less than or equal to snapshotAtSec`,
      );
    }
    if (windowStartDec && compareDecimal(askedDec, windowStartDec) < 0) {
      throw new TypeError(
        `BlockedOnYou stretches[${i}].askedAtSec must be greater than or equal to windowStartSec`,
      );
    }

    const hasAnswered =
      stretch.answeredAtSec !== undefined && stretch.answeredAtSec !== null;
    let answeredDec: ExactDecimal | null = null;
    if (hasAnswered) {
      answeredDec = requireNonNegativeSec(
        stretch.answeredAtSec as number,
        `BlockedOnYou stretches[${i}].answeredAtSec`,
      );
      if (compareDecimal(answeredDec, askedDec) < 0) {
        throw new TypeError(
          `BlockedOnYou stretches[${i}].answeredAtSec must be greater than or equal to askedAtSec`,
        );
      }
      if (compareDecimal(answeredDec, snapshotDec) > 0) {
        throw new TypeError(
          `BlockedOnYou stretches[${i}].answeredAtSec must be less than or equal to snapshotAtSec`,
        );
      }
    } else if (answerSummary !== undefined) {
      throw new TypeError(
        `BlockedOnYou stretches[${i}].answerSummary requires answeredAtSec`,
      );
    }

    if (stretch.resumedAtSec !== undefined && stretch.resumedAtSec !== null) {
      if (!answeredDec) {
        throw new TypeError(
          `BlockedOnYou stretches[${i}].resumedAtSec requires answeredAtSec`,
        );
      }
      const resumedDec = requireNonNegativeSec(
        stretch.resumedAtSec,
        `BlockedOnYou stretches[${i}].resumedAtSec`,
      );
      if (compareDecimal(resumedDec, answeredDec) < 0) {
        throw new TypeError(
          `BlockedOnYou stretches[${i}].resumedAtSec must be greater than or equal to answeredAtSec`,
        );
      }
      if (compareDecimal(resumedDec, snapshotDec) > 0) {
        throw new TypeError(
          `BlockedOnYou stretches[${i}].resumedAtSec must be less than or equal to snapshotAtSec`,
        );
      }
    }

    if (stretch.answerOptions !== undefined) {
      if (!Array.isArray(stretch.answerOptions)) {
        throw new TypeError(
          `BlockedOnYou stretches[${i}].answerOptions must be an array`,
        );
      }
      const seenOptions = new Set<string>();
      for (let j = 0; j < stretch.answerOptions.length; j++) {
        const option = validateSafeText(
          stretch.answerOptions[j],
          `BlockedOnYou stretches[${i}].answerOptions[${j}]`,
          true,
        )!;
        if (seenOptions.has(option)) {
          throw new TypeError(
            `BlockedOnYou stretches[${i}].answerOptions contains duplicate option "${option}"`,
          );
        }
        seenOptions.add(option);
      }
    }
  }
}

function clampPct(value: number): number {
  if (value <= 0) return 0;
  if (value >= 100) return 100;
  return value;
}

export function buildBlockedOnYouModel(
  props: BlockedOnYouProps,
): BlockedOnYouModel {
  validateBlockedOnYouProps(props);

  const title =
    validateSafeText(props.title, "BlockedOnYou title", false) ??
    DEFAULT_BLOCKED_ON_YOU_TITLE;
  const description = validateSafeText(
    props.description,
    "BlockedOnYou description",
    false,
  );
  const sortOrder: BlockedOnYouSortOrder = props.sortOrder ?? "waiting-first";
  const snapshotDec = parseDecimal(
    props.snapshotAtSec,
    "BlockedOnYou snapshotAtSec",
  );

  let windowStartDec: ExactDecimal;
  let windowStartSec: number;
  if (props.windowStartSec !== undefined) {
    windowStartDec = parseDecimal(
      props.windowStartSec,
      "BlockedOnYou windowStartSec",
    );
    windowStartSec = props.windowStartSec;
  } else if (props.stretches.length === 0) {
    windowStartDec = snapshotDec;
    windowStartSec = props.snapshotAtSec;
  } else {
    let minDec = parseDecimal(
      props.stretches[0]!.askedAtSec,
      "BlockedOnYou stretches[0].askedAtSec",
    );
    let minSec = props.stretches[0]!.askedAtSec;
    for (let i = 1; i < props.stretches.length; i++) {
      const candidateDec = parseDecimal(
        props.stretches[i]!.askedAtSec,
        `BlockedOnYou stretches[${i}].askedAtSec`,
      );
      if (compareDecimal(candidateDec, minDec) < 0) {
        minDec = candidateDec;
        minSec = props.stretches[i]!.askedAtSec;
      }
    }
    windowStartDec = minDec;
    windowStartSec = minSec;
  }

  const windowSpanDec = subtractExact(snapshotDec, windowStartDec);
  const windowSpanSec = decimalToNumber(windowSpanDec);

  const activeWaitDecimals: ExactDecimal[] = [];
  const fixedWaitDecimals: ExactDecimal[] = [];
  let longestActiveDec: ExactDecimal | null = null;
  let hasWidenedBars = false;

  const entries: Array<{
    resolved: BlockedOnYouResolvedStretch;
    askedDec: ExactDecimal;
    waitDec: ExactDecimal;
    index: number;
  }> = [];

  for (let i = 0; i < props.stretches.length; i++) {
    const raw = props.stretches[i]!;
    const askedDec = parseDecimal(
      raw.askedAtSec,
      `BlockedOnYou stretches[${i}].askedAtSec`,
    );
    const isAnswered =
      raw.answeredAtSec !== undefined && raw.answeredAtSec !== null;
    const state: BlockedOnYouStretchState = isAnswered ? "answered" : "waiting";
    const answeredAtSec = isAnswered ? (raw.answeredAtSec as number) : null;
    const resumedAtSec =
      isAnswered && raw.resumedAtSec !== undefined && raw.resumedAtSec !== null
        ? raw.resumedAtSec
        : null;
    const effectiveEndSec = isAnswered ? answeredAtSec! : props.snapshotAtSec;
    const effectiveEndDec = isAnswered
      ? parseDecimal(answeredAtSec!, `BlockedOnYou stretches[${i}].answeredAtSec`)
      : snapshotDec;
    const waitDec = subtractExact(effectiveEndDec, askedDec);
    const waitSec = decimalToNumber(waitDec);

    if (state === "waiting") {
      activeWaitDecimals.push(waitDec);
      if (!longestActiveDec || compareDecimal(waitDec, longestActiveDec) > 0) {
        longestActiveDec = waitDec;
      }
    } else {
      fixedWaitDecimals.push(waitDec);
    }

    let barStartPct = 0;
    let barWidthPct = 0;
    let isZeroLength = false;
    let isWidened = false;

    if (windowSpanSec === 0) {
      barStartPct = 0;
      barWidthPct = 0;
      isZeroLength = true;
    } else {
      const offsetSec = decimalToNumber(subtractExact(askedDec, windowStartDec));
      const rawStartPct = clampPct((offsetSec / windowSpanSec) * 100);
      if (waitDec.ticks === 0n) {
        barStartPct = rawStartPct;
        barWidthPct = 0;
        isZeroLength = true;
      } else {
        const rawWidthPct = (waitSec / windowSpanSec) * 100;
        if (rawWidthPct < MIN_WAIT_BAR_WIDTH_PCT) {
          isWidened = true;
          hasWidenedBars = true;
          barWidthPct = MIN_WAIT_BAR_WIDTH_PCT;
          barStartPct = clampPct(
            Math.min(rawStartPct, 100 - MIN_WAIT_BAR_WIDTH_PCT),
          );
        } else {
          barStartPct = rawStartPct;
          barWidthPct = Math.min(rawWidthPct, 100 - rawStartPct);
        }
      }
    }

    const answerOptions = (raw.answerOptions ?? []).map((opt) => opt.trim());
    const actionLabel =
      raw.actionLabel?.trim() ||
      (answerOptions.length > 0
        ? DEFAULT_ANSWER_ACTION_LABEL
        : DEFAULT_QUICK_ANSWER_LABEL);
    const statusLabel =
      raw.statusLabel?.trim() ||
      (state === "waiting" ? "Waiting · growing" : "Answered · fixed");

    entries.push({
      resolved: {
        id: raw.id.trim(),
        title: raw.title.trim(),
        prompt: raw.prompt.trim(),
        state,
        askedAtSec: raw.askedAtSec,
        askedAtText: formatWaitClock(raw.askedAtSec),
        answeredAtSec,
        answeredAtText:
          answeredAtSec !== null ? formatWaitClock(answeredAtSec) : null,
        resumedAtSec,
        resumedAtText:
          resumedAtSec !== null ? formatWaitClock(resumedAtSec) : null,
        effectiveEndSec,
        effectiveEndText: formatWaitClock(effectiveEndSec),
        waitSec,
        waitText: formatWaitDuration(waitSec),
        answerSummary: raw.answerSummary?.trim() || undefined,
        answerOptions,
        actionLabel,
        scope: raw.scope?.trim() || undefined,
        actor: raw.actor?.trim() || undefined,
        statusLabel,
        barStartPct,
        barWidthPct,
        isZeroLength,
        isWidened,
      },
      askedDec,
      waitDec,
      index: i,
    });
  }

  entries.sort((a, b) => {
    if (sortOrder === "waiting-first") {
      if (a.resolved.state !== b.resolved.state) {
        return a.resolved.state === "waiting" ? -1 : 1;
      }
      if (a.resolved.state === "waiting") {
        const waitCmp = compareDecimal(b.waitDec, a.waitDec);
        if (waitCmp !== 0) return waitCmp;
        const askedCmp = compareDecimal(a.askedDec, b.askedDec);
        if (askedCmp !== 0) return askedCmp;
        return a.index - b.index;
      }
      const askedCmp = compareDecimal(b.askedDec, a.askedDec);
      if (askedCmp !== 0) return askedCmp;
      return a.index - b.index;
    }
    const askedCmp = compareDecimal(a.askedDec, b.askedDec);
    if (askedCmp !== 0) return askedCmp;
    return a.index - b.index;
  });

  const activeWaitDec = addDecimals(activeWaitDecimals);
  const fixedWaitDec = addDecimals(fixedWaitDecimals);
  const totalWaitDec = addDecimals([activeWaitDec, fixedWaitDec]);

  const activeWaitSec = decimalToNumber(activeWaitDec);
  const fixedWaitSec = decimalToNumber(fixedWaitDec);
  const totalWaitSec = decimalToNumber(totalWaitDec);
  const longestActiveWaitSec = longestActiveDec
    ? decimalToNumber(longestActiveDec)
    : null;

  return {
    title,
    description,
    windowStartSec,
    windowStartText: formatWaitClock(windowStartSec),
    snapshotAtSec: props.snapshotAtSec,
    snapshotAtText: formatWaitClock(props.snapshotAtSec),
    windowSpanSec,
    sortOrder,
    stretches: entries.map((e) => e.resolved),
    waitingCount: activeWaitDecimals.length,
    answeredCount: fixedWaitDecimals.length,
    activeWaitSec,
    activeWaitText: formatWaitDuration(activeWaitSec),
    fixedWaitSec,
    fixedWaitText: formatWaitDuration(fixedWaitSec),
    totalWaitSec,
    totalWaitText: formatWaitDuration(totalWaitSec),
    longestActiveWaitSec,
    longestActiveWaitText:
      longestActiveWaitSec !== null
        ? formatWaitDuration(longestActiveWaitSec)
        : null,
    hasWidenedBars,
    isEmpty: entries.length === 0,
  };
}

export function filterBlockedOnYouStretches(
  stretches: readonly BlockedOnYouResolvedStretch[],
  filter: BlockedOnYouFilter,
): readonly BlockedOnYouResolvedStretch[] {
  if (filter === "all") return stretches;
  return stretches.filter((s) => s.state === filter);
}

function formatFilterCountLabel(
  filter: BlockedOnYouFilter,
  total: number,
  waiting: number,
  answered: number,
): string {
  if (filter === "waiting") return `Waiting ${waiting}`;
  if (filter === "answered") return `Answered ${answered}`;
  return `All ${total}`;
}

export function BlockedOnYou({
  title,
  description,
  ariaLabel,
  windowStartSec,
  snapshotAtSec,
  stretches,
  sortOrder = "waiting-first",
  defaultFilter = "all",
  onAnswer,
  emptyTitle,
  emptyMessage,
  className,
}: BlockedOnYouProps) {
  const model = buildBlockedOnYouModel({
    title,
    description,
    ariaLabel,
    windowStartSec,
    snapshotAtSec,
    stretches,
    sortOrder,
    defaultFilter,
    emptyTitle,
    emptyMessage,
  });

  const [filter, setFilter] =
    React.useState<BlockedOnYouFilter>(defaultFilter);
  const [openAnswerId, setOpenAnswerId] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const restoreFocusStretchIdRef = React.useRef<string | null>(null);
  const postAnswerFocusIdRef = React.useRef<string | null>(null);

  const visibleStretches = filterBlockedOnYouStretches(model.stretches, filter);

  // Close open answer panel if the stretch was answered or disappeared from view.
  React.useEffect(() => {
    if (!openAnswerId) return;
    const match = visibleStretches.find(
      (s) => s.id === openAnswerId && s.state === "waiting",
    );
    if (!match) {
      setOpenAnswerId(null);
    }
  }, [openAnswerId, visibleStretches]);

  // Restore focus after closing an answer drawer via Escape or Cancel.
  React.useEffect(() => {
    const restoreId = restoreFocusStretchIdRef.current;
    if (!restoreId || openAnswerId === restoreId) return;
    restoreFocusStretchIdRef.current = null;
    const root = rootRef.current;
    if (!root) return;
    const trigger = Array.from(
      root.querySelectorAll<HTMLButtonElement>("button[data-answer-toggle]"),
    ).find((btn) => btn.dataset.answerToggle === restoreId);
    if (trigger) {
      trigger.focus({ preventScroll: true });
      trigger.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [openAnswerId]);

  // Keep keyboard focus anchored after answering a stretch removes its action button.
  React.useEffect(() => {
    const answeredId = postAnswerFocusIdRef.current;
    if (!answeredId) return;
    const resolved = model.stretches.find((s) => s.id === answeredId);
    if (!resolved || resolved.state !== "answered") return;
    postAnswerFocusIdRef.current = null;
    const root = rootRef.current;
    if (!root) return;
    const itemNode = Array.from(
      root.querySelectorAll<HTMLLIElement>("li[data-stretch-id]"),
    ).find((li) => li.dataset.stretchId === answeredId);
    if (itemNode) {
      itemNode.focus({ preventScroll: true });
      itemNode.scrollIntoView({ block: "nearest", inline: "nearest" });
      return;
    }
    const nextTrigger = root.querySelector<HTMLButtonElement>(
      "button[data-answer-toggle], button[data-answer-quick]",
    );
    if (nextTrigger) {
      nextTrigger.focus({ preventScroll: true });
      return;
    }
    const allBtn = root.querySelector<HTMLButtonElement>(
      'button[data-wait-filter="all"]',
    );
    allBtn?.focus({ preventScroll: true });
  }, [model.stretches, visibleStretches]);

  const handleKeyDownRepeatGuard = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.repeat && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
      }
    },
    [],
  );

  const handleSelectFilter = React.useCallback(
    (next: BlockedOnYouFilter) => {
      setFilter(next);
      const count = filterBlockedOnYouStretches(model.stretches, next).length;
      const label =
        next === "all"
          ? `Showing all ${count} waiting stretches.`
          : next === "waiting"
            ? `Showing ${count} active waiting stretches.`
            : `Showing ${count} answered waiting stretches.`;
      setAnnouncement(label);
    },
    [model.stretches],
  );

  const handleToggleAnswer = React.useCallback(
    (stretchId: string, nextOpen: boolean) => {
      if (!nextOpen) {
        restoreFocusStretchIdRef.current = stretchId;
      }
      setOpenAnswerId(nextOpen ? stretchId : null);
    },
    [],
  );

  const handleAnswerChoice = React.useCallback(
    (stretch: BlockedOnYouResolvedStretch, choice: string) => {
      postAnswerFocusIdRef.current = stretch.id;
      setOpenAnswerId(null);
      setAnnouncement(
        `Answered ${stretch.title} with ${choice}. Wait fixed at ${stretch.waitText}.`,
      );
      onAnswer?.(stretch, choice);
    },
    [onAnswer],
  );

  const handlePanelKeyDown = React.useCallback(
    (stretchId: string, event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (event.repeat) return;
        restoreFocusStretchIdRef.current = stretchId;
        setOpenAnswerId(null);
      }
    },
    [],
  );

  const resolvedEmptyTitle = model.isEmpty
    ? emptyTitle?.trim() || EMPTY_STRETCHES_TITLE
    : filter === "waiting"
      ? EMPTY_WAITING_TITLE
      : EMPTY_ANSWERED_TITLE;

  const resolvedEmptyMessage = model.isEmpty
    ? emptyMessage?.trim() || EMPTY_STRETCHES_MESSAGE
    : filter === "waiting"
      ? `All ${model.answeredCount} recorded waiting ${model.answeredCount === 1 ? "stretch is" : "stretches are"} answered and fixed.`
      : `${model.waitingCount} active waiting ${model.waitingCount === 1 ? "stretch has" : "stretches have"} not been answered yet.`;

  return (
    <AgentPieceCard
      piece="blocked-on-you"
      title={model.title}
      description={model.description}
      ariaLabel={ariaLabel?.trim() || model.title}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div ref={rootRef} className="flex min-w-0 flex-col gap-3">
        <div
          data-slot="wait-summary-bar"
          className="flex min-w-0 flex-col gap-2.5 rounded-lg border bg-muted/40 px-3 py-2.5"
        >
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <Badge
                variant="secondary"
                size="compact"
                data-slot="wait-snapshot-badge"
              >
                {`As of ${model.snapshotAtText}`}
              </Badge>
              {!model.isEmpty ? (
                <Badge
                  variant="outline"
                  size="compact"
                  data-slot="wait-window-badge"
                >
                  {`Window ${model.windowStartText}–${model.snapshotAtText}`}
                </Badge>
              ) : null}
            </div>
            <Badge
              variant={model.waitingCount > 0 ? "default" : "muted"}
              size="default"
              data-slot="wait-active-badge"
              className={cn(
                model.waitingCount > 0 &&
                  "bg-amber-600 text-white hover:bg-amber-600 dark:bg-amber-500 dark:text-amber-950",
              )}
            >
              {formatWaitingBadgeText(
                model.waitingCount,
                model.stretches.length,
              )}
            </Badge>
          </div>

          <dl
            data-slot="wait-metrics"
            className="m-0 grid min-w-0 grid-cols-1 gap-2 rounded-md border bg-card px-3 py-2 text-xs sm:grid-cols-3"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="font-medium text-muted-foreground">
                Total wait time
              </dt>
              <dd
                data-slot="wait-total-duration"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums text-foreground"
              >
                {model.totalWaitText}
                {model.stretches.length > 0 ? (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                    {model.waitingCount > 0 ? "(growing)" : "(fixed)"}
                  </span>
                ) : null}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="font-medium text-muted-foreground">
                Still waiting now
              </dt>
              <dd
                data-slot="wait-active-duration"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums text-foreground"
              >
                {model.waitingCount > 0
                  ? `${model.activeWaitText} (${model.waitingCount})`
                  : "0 s (none)"}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="font-medium text-muted-foreground">
                Answered & fixed
              </dt>
              <dd
                data-slot="wait-fixed-duration"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums text-foreground"
              >
                {model.answeredCount > 0
                  ? `${model.fixedWaitText} (${model.answeredCount})`
                  : "0 s (none)"}
              </dd>
            </div>
          </dl>

          <p
            data-slot="wait-rule-note"
            className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            {WAIT_RULE_TEXT}
          </p>

          {model.hasWidenedBars ? (
            <p
              data-slot="wait-widened-note"
              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
            >
              Very short waits render with a dashed minimum-width marker for
              visibility; read exact durations on each row.
            </p>
          ) : null}
        </div>

        {!model.isEmpty ? (
          <div
            role="group"
            aria-label="Filter waiting stretches"
            data-slot="wait-filter-bar"
            className="flex min-w-0 flex-wrap items-center gap-2"
          >
            {(["all", "waiting", "answered"] as const).map((nextFilter) => {
              const active = filter === nextFilter;
              return (
                <Button
                  key={nextFilter}
                  type="button"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  data-slot="wait-filter-button"
                  data-wait-filter={nextFilter}
                  onKeyDown={handleKeyDownRepeatGuard}
                  onClick={() => handleSelectFilter(nextFilter)}
                  className={cn(
                    "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere]",
                    active && "forced-colors:underline",
                  )}
                >
                  {formatFilterCountLabel(
                    nextFilter,
                    model.stretches.length,
                    model.waitingCount,
                    model.answeredCount,
                  )}
                </Button>
              );
            })}
          </div>
        ) : null}

        {visibleStretches.length === 0 ? (
          <div
            data-slot="wait-empty-state"
            className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-dashed bg-muted/25 px-4 py-5"
          >
            <p
              data-slot="wait-empty-title"
              className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
            >
              {resolvedEmptyTitle}
            </p>
            <p
              data-slot="wait-empty-message"
              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground"
            >
              {resolvedEmptyMessage}
            </p>
          </div>
        ) : (
          <ul
            data-slot="wait-list"
            className="m-0 flex min-w-0 list-none flex-col gap-3 p-0"
          >
            {visibleStretches.map((stretch) => {
              const isWaiting = stretch.state === "waiting";
              const isAnswerOpen = isWaiting && openAnswerId === stretch.id;
              const canAnswer = isWaiting && Boolean(onAnswer);
              const hasOptions = stretch.answerOptions.length > 0;

              return (
                <li
                  key={stretch.id}
                  tabIndex={-1}
                  data-slot="wait-stretch"
                  data-stretch-id={stretch.id}
                  data-state={stretch.state}
                  className={cn(
                    "flex min-w-0 flex-col gap-2.5 rounded-lg border bg-card px-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isWaiting &&
                      "border-amber-500/60 bg-amber-500/5 dark:border-amber-400/50",
                  )}
                >
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <AgentStatusBadge
                        status={isWaiting ? "waiting" : "done"}
                        label={stretch.statusLabel}
                        slot="wait-stretch-status"
                        className={cn(
                          isWaiting &&
                            "border-amber-500/50 bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100",
                        )}
                      />
                      {stretch.scope ? (
                        <span
                          data-slot="wait-stretch-scope"
                          className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]"
                        >
                          {stretch.scope}
                        </span>
                      ) : null}
                      {stretch.actor ? (
                        <span
                          data-slot="wait-stretch-actor"
                          className="min-w-0 [overflow-wrap:anywhere]"
                        >
                          {`· ${stretch.actor}`}
                        </span>
                      ) : null}
                    </div>

                    <div
                      data-slot="wait-stretch-duration"
                      data-stretch-duration={stretch.id}
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums",
                        isWaiting
                          ? "bg-amber-500/15 text-amber-950 dark:text-amber-100"
                          : "bg-muted text-foreground",
                      )}
                    >
                      {isWaiting
                        ? `${stretch.waitText} waiting`
                        : `${stretch.waitText} waited`}
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-col gap-1">
                    <p
                      data-slot="wait-stretch-title"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground"
                    >
                      {stretch.title}
                    </p>
                    <p
                      data-slot="wait-stretch-prompt"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground"
                    >
                      {stretch.prompt}
                    </p>
                  </div>

                  <div
                    data-slot="wait-stretch-timeline"
                    className="flex min-w-0 flex-col gap-1"
                  >
                    <div
                      aria-hidden="true"
                      data-slot="wait-stretch-track"
                      className="relative h-3 w-full overflow-hidden rounded-full border bg-muted/60"
                    >
                      {stretch.isZeroLength ? (
                        <span
                          data-slot="wait-stretch-marker"
                          data-zero-length="true"
                          style={{ left: `${stretch.barStartPct}%` }}
                          className={cn(
                            "absolute top-0 bottom-0 w-0.5 -translate-x-1/2",
                            isWaiting ? "bg-amber-600" : "bg-emerald-600",
                          )}
                        />
                      ) : (
                        <span
                          data-slot="wait-stretch-bar"
                          data-widened={stretch.isWidened ? "true" : "false"}
                          style={{
                            left: `${stretch.barStartPct}%`,
                            width: `${stretch.barWidthPct}%`,
                          }}
                          className={cn(
                            "absolute top-0 bottom-0 rounded-full",
                            isWaiting
                              ? "rounded-r-none border-r-2 border-amber-900 bg-amber-500/80 dark:border-amber-200 dark:bg-amber-400/80"
                              : "bg-emerald-600/75 dark:bg-emerald-400/75",
                            stretch.isWidened &&
                              "border border-dashed border-foreground/60",
                          )}
                        />
                      )}
                    </div>

                    <p
                      data-slot="wait-stretch-timestamps"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs tabular-nums text-muted-foreground"
                    >
                      {isWaiting ? (
                        <>
                          {`Asked ${stretch.askedAtText} → still waiting as of ${model.snapshotAtText}`}
                        </>
                      ) : (
                        <>
                          {`Asked ${stretch.askedAtText} → answered ${stretch.answeredAtText}`}
                          {stretch.resumedAtText
                            ? ` · resumed ${stretch.resumedAtText}`
                            : ` · ${RESUME_NOT_RECORDED_TEXT}`}
                        </>
                      )}
                    </p>
                  </div>

                  {!isWaiting && stretch.answerSummary ? (
                    <p
                      data-slot="wait-stretch-answer"
                      className="m-0 min-w-0 rounded-md border bg-muted/35 px-2.5 py-1.5 text-xs [overflow-wrap:anywhere] text-foreground"
                    >
                      <span className="font-medium text-muted-foreground">
                        Answer:{" "}
                      </span>
                      {stretch.answerSummary}
                    </p>
                  ) : null}

                  {canAnswer ? (
                    hasOptions ? (
                      <Collapsible
                        open={isAnswerOpen}
                        onOpenChange={(nextOpen) =>
                          handleToggleAnswer(stretch.id, nextOpen)
                        }
                        className="flex min-w-0 flex-col gap-2"
                      >
                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                          <CollapsibleTrigger asChild>
                            <Button
                              type="button"
                              variant={isAnswerOpen ? "secondary" : "default"}
                              data-slot="wait-answer-toggle"
                              data-answer-toggle={stretch.id}
                              aria-label={`${stretch.actionLabel}: ${stretch.title}`}
                              onKeyDown={handleKeyDownRepeatGuard}
                              className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                            >
                              <span>{stretch.actionLabel}</span>
                              <AgentChevron open={isAnswerOpen} />
                            </Button>
                          </CollapsibleTrigger>
                        </div>

                        <CollapsibleContent>
                          <div
                            role="region"
                            aria-label={`Answer choices for ${stretch.title}`}
                            data-slot="wait-answer-panel"
                            data-answer-panel={stretch.id}
                            onKeyDown={(e) => handlePanelKeyDown(stretch.id, e)}
                            className="flex min-w-0 flex-col gap-2 rounded-md border bg-background p-3"
                          >
                            <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground">
                              Choose a local answer to fix this waiting stretch
                              at {model.snapshotAtText}:
                            </p>
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                              {stretch.answerOptions.map((option) => (
                                <Button
                                  key={option}
                                  type="button"
                                  variant="outline"
                                  data-slot="wait-answer-choice"
                                  data-answer-stretch={stretch.id}
                                  data-answer-choice={option}
                                  onKeyDown={handleKeyDownRepeatGuard}
                                  onClick={() =>
                                    handleAnswerChoice(stretch, option)
                                  }
                                  className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]"
                                >
                                  {option}
                                </Button>
                              ))}
                              <Button
                                type="button"
                                variant="ghost"
                                data-slot="wait-answer-cancel"
                                data-answer-cancel={stretch.id}
                                onKeyDown={handleKeyDownRepeatGuard}
                                onClick={() =>
                                  handleToggleAnswer(stretch.id, false)
                                }
                                className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </CollapsibleContent>
                      </Collapsible>
                    ) : (
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="default"
                          data-slot="wait-answer-quick"
                          data-answer-quick={stretch.id}
                          aria-label={`${stretch.actionLabel}: ${stretch.title}`}
                          onKeyDown={handleKeyDownRepeatGuard}
                          onClick={() =>
                            handleAnswerChoice(
                              stretch,
                              DEFAULT_QUICK_ANSWER_CHOICE,
                            )
                          }
                          className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                        >
                          {stretch.actionLabel}
                        </Button>
                      </div>
                    )
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="wait-live-status"
          className="sr-only"
        >
          {announcement}
        </div>
      </div>
    </AgentPieceCard>
  );
}
