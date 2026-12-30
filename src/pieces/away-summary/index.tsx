import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  AGENT_STATUS,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";
import { formatDurationSec } from "../agent-timing/index.tsx";

export const DEFAULT_AWAY_SUMMARY_TITLE = "While you were away";
export const DEFAULT_ROW_ACTION_LABEL = "Open";
export const EMPTY_CHANGES_HEADING_PREFIX = "No changes since";
export const EMPTY_NO_ITEMS_TEXT = "No recorded items in this snapshot.";
export const SELECTION_RULE_TEXT =
  "Shows changes strictly after the supplied last-look time. Nothing is tracked or persisted.";

export type AwaySummarySortOrder = "newest" | "chronological";

export interface AwaySummaryItem {
  id: string;
  title: string;
  summary: string;
  changedAtSec: number;
  status?: AgentStatus;
  statusLabel?: string;
  scope?: string;
  actor?: string;
  actionLabel?: string;
}

export interface AwaySummaryResolvedItem {
  id: string;
  title: string;
  summary: string;
  changedAtSec: number;
  changedAtText: string;
  status?: AgentStatus;
  statusLabel?: string;
  scope?: string;
  actor?: string;
  actionLabel: string;
}

export interface AwaySummaryStatusCount {
  status: AgentStatus;
  label: string;
  count: number;
}

export interface AwaySummaryModel {
  title: string;
  description?: string;
  lastLookAtSec: number;
  lastLookAtText: string;
  snapshotAtSec: number;
  snapshotAtText: string;
  awayDurationSec: number;
  awayDurationText: string;
  sortOrder: AwaySummarySortOrder;
  totalItemCount: number;
  changedItems: readonly AwaySummaryResolvedItem[];
  earlierCount: number;
  statusCounts: readonly AwaySummaryStatusCount[];
  isEmpty: boolean;
}

export interface AwaySummaryProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  lastLookAtSec: number;
  snapshotAtSec: number;
  items: readonly AwaySummaryItem[];
  sortOrder?: AwaySummarySortOrder;
  openedItemId?: string | null;
  onOpenItem?: (item: AwaySummaryResolvedItem) => void;
  emptyTitle?: string;
  emptyMessage?: string;
  className?: string;
}

const VALID_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const SUMMARY_STATUS_ORDER: readonly AgentStatus[] = [
  "failed",
  "blocked",
  "running",
  "working",
  "waiting",
  "queued",
  "done",
  "idle",
  "stopped",
];
const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;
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
 * 12-hour clock label (e.g. "6:00 AM", "6:45:30 AM", "+1d 8:00 AM").
 */
export function formatAwayClock(sec: number): string {
  requireNonNegativeSec(sec, "AwaySummary clock");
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
 * Formats an away window duration in seconds, using hours for windows of at
 * least one hour (`2 h`, `5 h`, `1 h 15 min`) while preserving shorter
 * durations via `formatDurationSec`.
 */
export function formatAwayDuration(sec: number): string {
  requireNonNegativeSec(sec, "AwaySummary duration");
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

export function formatAwayChangeCount(count: number): string {
  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError("AwaySummary change count must be a non-negative integer");
  }
  if (count === 0) return "No changes";
  if (count === 1) return "1 change";
  return `${count} changes`;
}

export function formatEarlierItemsNote(
  earlierCount: number,
  lastLookAtText: string,
): string {
  if (!Number.isInteger(earlierCount) || earlierCount < 0) {
    throw new TypeError("AwaySummary earlier count must be a non-negative integer");
  }
  if (earlierCount === 0) {
    return EMPTY_NO_ITEMS_TEXT;
  }
  return earlierCount === 1
    ? `1 earlier item at or before ${lastLookAtText}.`
    : `${earlierCount} earlier items at or before ${lastLookAtText}.`;
}

export function validateAwaySummaryProps(props: AwaySummaryProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("AwaySummary props must be an object");
  }
  validateSafeText(props.title, "AwaySummary title", false);
  validateSafeText(props.description, "AwaySummary description", false);
  validateSafeText(props.ariaLabel, "AwaySummary ariaLabel", false);
  validateSafeText(props.emptyTitle, "AwaySummary emptyTitle", false);
  validateSafeText(props.emptyMessage, "AwaySummary emptyMessage", false);

  const lastLook = requireNonNegativeSec(
    props.lastLookAtSec,
    "AwaySummary lastLookAtSec",
  );
  const snapshot = requireNonNegativeSec(
    props.snapshotAtSec,
    "AwaySummary snapshotAtSec",
  );
  if (compareDecimal(snapshot, lastLook) < 0) {
    throw new TypeError(
      "AwaySummary snapshotAtSec must be greater than or equal to lastLookAtSec",
    );
  }

  if (
    props.sortOrder !== undefined &&
    props.sortOrder !== "newest" &&
    props.sortOrder !== "chronological"
  ) {
    throw new TypeError(
      'AwaySummary sortOrder must be "newest" or "chronological"',
    );
  }

  if (props.openedItemId !== undefined && props.openedItemId !== null) {
    validateSafeText(props.openedItemId, "AwaySummary openedItemId", true);
  }

  if (!Array.isArray(props.items)) {
    throw new TypeError("AwaySummary items must be an array");
  }

  const seenIds = new Set<string>();
  for (let i = 0; i < props.items.length; i++) {
    const item = props.items[i];
    if (!item || typeof item !== "object") {
      throw new TypeError(`AwaySummary items[${i}] must be an object`);
    }
    const id = validateSafeText(item.id, `AwaySummary items[${i}].id`, true)!;
    if (seenIds.has(id)) {
      throw new TypeError(`AwaySummary duplicate item id "${id}"`);
    }
    seenIds.add(id);
    validateSafeText(item.title, `AwaySummary items[${i}].title`, true);
    validateSafeText(item.summary, `AwaySummary items[${i}].summary`, true);
    validateSafeText(item.scope, `AwaySummary items[${i}].scope`, false);
    validateSafeText(item.actor, `AwaySummary items[${i}].actor`, false);
    validateSafeText(
      item.statusLabel,
      `AwaySummary items[${i}].statusLabel`,
      false,
    );
    validateSafeText(
      item.actionLabel,
      `AwaySummary items[${i}].actionLabel`,
      false,
    );

    if (item.status !== undefined && !VALID_STATUSES.has(item.status)) {
      throw new TypeError(
        `AwaySummary items[${i}].status "${String(item.status)}" is not a valid AgentStatus`,
      );
    }

    const changedAt = requireNonNegativeSec(
      item.changedAtSec,
      `AwaySummary items[${i}].changedAtSec`,
    );
    if (compareDecimal(changedAt, snapshot) > 0) {
      throw new TypeError(
        `AwaySummary items[${i}].changedAtSec must be less than or equal to snapshotAtSec`,
      );
    }
  }
}

export function buildAwaySummaryModel(
  props: AwaySummaryProps,
): AwaySummaryModel {
  validateAwaySummaryProps(props);

  const title =
    validateSafeText(props.title, "AwaySummary title", false) ??
    DEFAULT_AWAY_SUMMARY_TITLE;
  const description = validateSafeText(
    props.description,
    "AwaySummary description",
    false,
  );
  const sortOrder: AwaySummarySortOrder = props.sortOrder ?? "newest";

  const lastLookDec = parseDecimal(
    props.lastLookAtSec,
    "AwaySummary lastLookAtSec",
  );
  const snapshotDec = parseDecimal(
    props.snapshotAtSec,
    "AwaySummary snapshotAtSec",
  );
  const awayDurationSec = subtractDecimal(snapshotDec, lastLookDec);

  const matched: Array<{
    item: AwaySummaryResolvedItem;
    changedAtDec: ExactDecimal;
    index: number;
  }> = [];

  for (let i = 0; i < props.items.length; i++) {
    const raw = props.items[i]!;
    const changedAtDec = parseDecimal(
      raw.changedAtSec,
      `AwaySummary items[${i}].changedAtSec`,
    );
    if (compareDecimal(changedAtDec, lastLookDec) <= 0) {
      continue;
    }
    const id = raw.id.trim();
    const itemTitle = raw.title.trim();
    const summary = raw.summary.trim();
    const scope = raw.scope?.trim() || undefined;
    const actor = raw.actor?.trim() || undefined;
    const statusLabel = raw.statusLabel?.trim() || undefined;
    const actionLabel = raw.actionLabel?.trim() || DEFAULT_ROW_ACTION_LABEL;

    matched.push({
      item: {
        id,
        title: itemTitle,
        summary,
        changedAtSec: raw.changedAtSec,
        changedAtText: formatAwayClock(raw.changedAtSec),
        status: raw.status,
        statusLabel,
        scope,
        actor,
        actionLabel,
      },
      changedAtDec,
      index: i,
    });
  }

  matched.sort((a, b) => {
    const cmp = compareDecimal(a.changedAtDec, b.changedAtDec);
    if (cmp !== 0) {
      return sortOrder === "newest" ? -cmp : cmp;
    }
    return a.index - b.index;
  });

  const changedItems = matched.map((entry) => entry.item);
  const countByStatus = new Map<AgentStatus, number>();
  for (const item of changedItems) {
    if (!item.status) continue;
    countByStatus.set(item.status, (countByStatus.get(item.status) ?? 0) + 1);
  }

  const statusCounts: AwaySummaryStatusCount[] = [];
  for (const status of SUMMARY_STATUS_ORDER) {
    const count = countByStatus.get(status);
    if (count && count > 0) {
      statusCounts.push({
        status,
        label: AGENT_STATUS[status].label,
        count,
      });
    }
  }

  return {
    title,
    description,
    lastLookAtSec: props.lastLookAtSec,
    lastLookAtText: formatAwayClock(props.lastLookAtSec),
    snapshotAtSec: props.snapshotAtSec,
    snapshotAtText: formatAwayClock(props.snapshotAtSec),
    awayDurationSec,
    awayDurationText: formatAwayDuration(awayDurationSec),
    sortOrder,
    totalItemCount: props.items.length,
    changedItems,
    earlierCount: props.items.length - changedItems.length,
    statusCounts,
    isEmpty: changedItems.length === 0,
  };
}

function formatActionAriaLabel(item: AwaySummaryResolvedItem): string {
  if (item.actionLabel === DEFAULT_ROW_ACTION_LABEL) {
    return `Open ${item.title}`;
  }
  return `${item.actionLabel}: ${item.title}`;
}

export function AwaySummary({
  title,
  description,
  ariaLabel,
  lastLookAtSec,
  snapshotAtSec,
  items,
  sortOrder = "newest",
  openedItemId = null,
  onOpenItem,
  emptyTitle,
  emptyMessage,
  className,
}: AwaySummaryProps) {
  const model = buildAwaySummaryModel({
    title,
    description,
    ariaLabel,
    lastLookAtSec,
    snapshotAtSec,
    items,
    sortOrder,
    openedItemId,
    emptyTitle,
    emptyMessage,
  });

  const normalizedOpenedId = openedItemId?.trim() || null;
  const resolvedEmptyTitle =
    emptyTitle?.trim() ||
    `${EMPTY_CHANGES_HEADING_PREFIX} ${model.lastLookAtText}`;
  const resolvedEmptyMessage =
    emptyMessage?.trim() ||
    formatEarlierItemsNote(model.earlierCount, model.lastLookAtText);

  const [announcement, setAnnouncement] = React.useState("");

  const handleOpenItem = React.useCallback(
    (item: AwaySummaryResolvedItem) => {
      setAnnouncement(`Opened ${item.title}.`);
      onOpenItem?.(item);
    },
    [onOpenItem],
  );

  const handleActionKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.repeat && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
      }
    },
    [],
  );

  return (
    <AgentPieceCard
      piece="away-summary"
      title={model.title}
      description={model.description}
      ariaLabel={ariaLabel?.trim() || model.title}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="away-window-bar"
        className="flex min-w-0 flex-col gap-2 rounded-lg border bg-muted/40 px-3 py-2.5"
      >
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              size="compact"
              data-slot="away-last-look"
            >
              {`Since ${model.lastLookAtText}`}
            </Badge>
            <Badge
              variant="secondary"
              size="compact"
              data-slot="away-snapshot"
            >
              {`As of ${model.snapshotAtText}`}
            </Badge>
            <span
              data-slot="away-duration"
              className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground tabular-nums"
            >
              {model.awayDurationSec > 0
                ? `${model.awayDurationText} away`
                : "Current snapshot"}
            </span>
          </div>
          <Badge
            variant={model.isEmpty ? "muted" : "default"}
            size="default"
            data-slot="away-change-count"
          >
            {formatAwayChangeCount(model.changedItems.length)}
          </Badge>
        </div>

        {model.statusCounts.length > 0 ? (
          <div
            data-slot="away-status-summary"
            className="flex min-w-0 flex-wrap items-center gap-1.5"
          >
            {model.statusCounts.map((entry) => (
              <AgentStatusBadge
                key={entry.status}
                status={entry.status}
                label={`${entry.count} ${entry.label.toLowerCase()}`}
                slot={`away-status-${entry.status}`}
              />
            ))}
          </div>
        ) : null}

        <p
          data-slot="away-rule-note"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
        >
          {SELECTION_RULE_TEXT}
        </p>

        {!model.isEmpty && model.earlierCount > 0 ? (
          <p
            data-slot="away-earlier-note"
            className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            {formatEarlierItemsNote(model.earlierCount, model.lastLookAtText)}
          </p>
        ) : null}
      </div>

      {model.isEmpty ? (
        <div
          data-slot="away-empty-state"
          className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-dashed bg-muted/25 px-4 py-5"
        >
          <p
            data-slot="away-empty-title"
            className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
          >
            {resolvedEmptyTitle}
          </p>
          <p
            data-slot="away-empty-message"
            className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground"
          >
            {resolvedEmptyMessage}
          </p>
        </div>
      ) : (
        <ul
          data-slot="away-list"
          className="m-0 flex min-w-0 list-none flex-col gap-2.5 p-0"
        >
          {model.changedItems.map((item) => {
            const isOpened = normalizedOpenedId === item.id;
            return (
              <li
                key={item.id}
                data-slot="away-item"
                data-away-item={item.id}
                data-opened={isOpened ? "true" : "false"}
                className={cn(
                  "flex min-w-0 flex-col gap-2.5 rounded-lg border bg-card px-3 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4",
                  isOpened && "border-primary bg-primary/5",
                )}
              >
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <AgentStatusBadge
                      status={item.status}
                      label={item.statusLabel}
                      slot="away-item-status"
                    />
                    <time
                      data-slot="away-item-time"
                      className="font-medium tabular-nums text-foreground"
                    >
                      {item.changedAtText}
                    </time>
                    {item.scope ? (
                      <span
                        data-slot="away-item-scope"
                        className="min-w-0 [overflow-wrap:anywhere]"
                      >
                        {item.scope}
                      </span>
                    ) : null}
                    {item.actor ? (
                      <span
                        data-slot="away-item-actor"
                        className="min-w-0 [overflow-wrap:anywhere]"
                      >
                        {`· ${item.actor}`}
                      </span>
                    ) : null}
                    {isOpened ? (
                      <Badge
                        variant="secondary"
                        size="compact"
                        data-slot="away-item-opened-badge"
                      >
                        Opened
                      </Badge>
                    ) : null}
                  </div>
                  <p
                    data-slot="away-item-title"
                    className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground"
                  >
                    {item.title}
                  </p>
                  <p
                    data-slot="away-item-summary"
                    className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground"
                  >
                    {item.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center sm:self-center">
                  <Button
                    type="button"
                    variant={isOpened ? "default" : "outline"}
                    data-slot="away-item-action"
                    data-away-open={item.id}
                    aria-label={formatActionAriaLabel(item)}
                    aria-current={isOpened ? "true" : undefined}
                    onKeyDown={handleActionKeyDown}
                    onClick={() => handleOpenItem(item)}
                    className="h-auto! min-h-11 min-w-11 w-full max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] sm:w-auto"
                  >
                    {item.actionLabel}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        data-slot="away-live-status"
        className="sr-only"
      >
        {announcement}
      </div>
    </AgentPieceCard>
  );
}
