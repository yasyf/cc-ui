import { formatDurationSec } from "../agent-timing/index.tsx";

const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;
const DAY_SEC = 86_400;
const HOUR_SEC = 3_600;
const DISPLAY_SNAP_EPS = 1e-9;

export interface ExactDecimal {
  ticks: bigint;
  scale: number;
}

export function parseDecimal(value: number, field: string): ExactDecimal {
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

export function scaleDecimal(value: ExactDecimal, targetScale: number): bigint {
  return value.scale === targetScale
    ? value.ticks
    : value.ticks * 10n ** BigInt(targetScale - value.scale);
}

export function compareDecimal(a: ExactDecimal, b: ExactDecimal): -1 | 0 | 1 {
  const scale = Math.max(a.scale, b.scale);
  const diff = scaleDecimal(a, scale) - scaleDecimal(b, scale);
  if (diff < 0n) return -1;
  if (diff > 0n) return 1;
  return 0;
}

export function addDecimals(values: readonly ExactDecimal[]): ExactDecimal {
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

export function subtractExact(
  end: ExactDecimal,
  start: ExactDecimal,
): ExactDecimal {
  const scale = Math.max(end.scale, start.scale);
  return {
    ticks: scaleDecimal(end, scale) - scaleDecimal(start, scale),
    scale,
  };
}

export function decimalToNumber(value: ExactDecimal): number {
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

export function subtractDecimal(
  end: ExactDecimal,
  start: ExactDecimal,
): number {
  return decimalToNumber(subtractExact(end, start));
}

export function requireNonNegativeSec(
  value: number,
  field: string,
): ExactDecimal {
  const parsed = parseDecimal(value, field);
  if (parsed.ticks < 0n) {
    throw new TypeError(`${field} must be a non-negative finite number`);
  }
  return parsed;
}

export function validateSafeText(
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
 * 12-hour clock label (e.g. "6:00 AM", "6:45:30 AM", "+1d 8:00 AM").
 */
export function formatCompactClock(sec: number, field: string): string {
  requireNonNegativeSec(sec, field);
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
 * Formats a non-negative duration in seconds, using hours for windows of at
 * least one hour (`2 h`, `5 h`, `1 h 15 min`) while preserving shorter
 * durations via `formatDurationSec`.
 */
export function formatHoursDuration(sec: number, field: string): string {
  requireNonNegativeSec(sec, field);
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
