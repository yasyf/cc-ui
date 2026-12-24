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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AgentStatusBadge,
  Badge,
  getAgentStatusLabel,
} from "../agent-shared/index.tsx";

export type FanOutStatus = "done" | "running" | "failed" | "queued" | "blocked";

export interface FanOutDetailRow {
  label: string;
  value: string;
}

export interface FanOutItem {
  id: string;
  label: string;
  status: FanOutStatus;
  attempt?: number;
  at?: string;
  summary?: string;
  detail?: string;
  details?: readonly FanOutDetailRow[];
}

export interface FanOutSummary {
  total: number;
  done: number;
  running: number;
  failed: number;
  queued: number;
  blocked: number;
}

export interface FanOutGridProps {
  title: string;
  description?: string;
  sourceId?: string;
  splitAt?: string;
  items: readonly FanOutItem[];
  timeLeftNote?: string;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  hideDetailLabel?: string;
  onSelect?: (item: FanOutItem | null) => void;
  className?: string;
}

const VALID_STATUSES = new Set<FanOutStatus>([
  "done",
  "running",
  "failed",
  "queued",
  "blocked",
]);

const TILE_ACCENT_CLASS: Record<FanOutStatus, string> = {
  done: "border-t-[3px] border-t-secondary-foreground/40",
  running: "border-t-[3px] border-t-primary",
  failed: "border-t-[3px] border-t-destructive",
  queued: "border-t-[3px] border-t-border",
  blocked: "border-t-[3px] border-t-muted-foreground/50",
};

export function summarizeFanOut(items: readonly FanOutItem[]): FanOutSummary {
  const counts: FanOutSummary = {
    total: items.length,
    done: 0,
    running: 0,
    failed: 0,
    queued: 0,
    blocked: 0,
  };
  for (const item of items) {
    counts[item.status] += 1;
  }
  return counts;
}

export function formatFanOutSummary(items: readonly FanOutItem[]): string {
  const counts = summarizeFanOut(items);
  const parts = [
    `${counts.done} done`,
    `${counts.running} running`,
    `${counts.failed} failed`,
  ];
  if (counts.queued > 0) parts.push(`${counts.queued} queued`);
  if (counts.blocked > 0) parts.push(`${counts.blocked} blocked`);
  return parts.join(" · ");
}

export function formatFanOutStatusLine(item: FanOutItem): string {
  const parts = [getAgentStatusLabel(item.status)];
  if (item.attempt !== undefined && item.attempt > 1) {
    parts.push(`Attempt ${item.attempt}`);
  }
  if (item.at) {
    parts.push(item.at);
  }
  return parts.join(" · ");
}

export function moveGridIndex(
  current: number,
  total: number,
  cols: number,
  key: string,
): number | null {
  if (total <= 0) return null;
  const safeCols = Math.max(1, cols);
  if (key === "ArrowRight") return Math.min(current + 1, total - 1);
  if (key === "ArrowLeft") return Math.max(current - 1, 0);
  if (key === "ArrowDown") {
    const row = Math.floor(current / safeCols);
    const lastRow = Math.floor((total - 1) / safeCols);
    return row < lastRow ? Math.min(current + safeCols, total - 1) : current;
  }
  if (key === "ArrowUp") {
    return current - safeCols >= 0 ? current - safeCols : current;
  }
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

export function validateFanOutGridProps(props: FanOutGridProps): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("FanOutGrid requires a props object");
  }
  if (typeof props.title !== "string" || props.title.trim().length === 0) {
    throw new TypeError("FanOutGrid requires a non-empty title");
  }
  if (!Array.isArray(props.items) || props.items.length === 0) {
    throw new TypeError("FanOutGrid requires a non-empty items array");
  }
  const seen = new Set<string>();
  for (const item of props.items) {
    if (!item || typeof item.id !== "string" || item.id.trim().length === 0) {
      throw new TypeError("Each fan-out item requires a non-empty id");
    }
    if (seen.has(item.id)) {
      throw new TypeError(`Duplicate fan-out item id "${item.id}"`);
    }
    seen.add(item.id);
    if (typeof item.label !== "string" || item.label.trim().length === 0) {
      throw new TypeError(`Fan-out item "${item.id}" requires a non-empty label`);
    }
    if (!VALID_STATUSES.has(item.status)) {
      throw new TypeError(
        `Fan-out item "${item.id}" has invalid status "${String(item.status)}"`,
      );
    }
  }
}

function detectGridColumns(buttons: readonly (HTMLButtonElement | null)[]): number {
  const first = buttons[0];
  if (!first) return 1;
  const firstTop = first.getBoundingClientRect().top;
  let cols = 1;
  for (let i = 1; i < buttons.length; i++) {
    const btn = buttons[i];
    if (!btn) continue;
    if (Math.abs(btn.getBoundingClientRect().top - firstTop) <= 4) {
      cols += 1;
    } else {
      break;
    }
  }
  return cols;
}

export function FanOutGrid({
  title,
  description,
  sourceId,
  splitAt,
  items,
  timeLeftNote,
  selectedId,
  defaultSelectedId = null,
  hideDetailLabel = "Hide",
  onSelect,
  className,
}: FanOutGridProps) {
  const isControlled = selectedId !== undefined;
  const [uncontrolledId, setUncontrolledId] = React.useState<string | null>(
    defaultSelectedId,
  );
  const activeSelectedId = isControlled ? selectedId : uncontrolledId;

  const initialFocusIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeSelectedId),
  );
  const [focusedIndex, setFocusedIndex] = React.useState<number>(initialFocusIndex);
  const cellRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const clampedFocusIndex =
    items.length > 0 ? Math.min(focusedIndex, items.length - 1) : 0;

  const summaryText = React.useMemo(() => formatFanOutSummary(items), [items]);
  const selectedItem = React.useMemo(
    () => items.find((item) => item.id === activeSelectedId) ?? null,
    [items, activeSelectedId],
  );

  const commitSelection = React.useCallback(
    (item: FanOutItem | null, restoreFocus = false) => {
      const nextId = item?.id ?? null;
      if (!isControlled) {
        setUncontrolledId(nextId);
      }
      if (nextId !== activeSelectedId) {
        onSelect?.(item);
      }
      if (restoreFocus) {
        cellRefs.current[clampedFocusIndex]?.focus();
      }
    },
    [activeSelectedId, clampedFocusIndex, isControlled, onSelect],
  );

  const handleCellKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key === "Escape" && selectedItem !== null) {
      event.preventDefault();
      commitSelection(null, true);
      return;
    }
    const cols = detectGridColumns(cellRefs.current.slice(0, items.length));
    const nextIndex = moveGridIndex(index, items.length, cols, event.key);
    if (nextIndex !== null) {
      event.preventDefault();
      setFocusedIndex(nextIndex);
      cellRefs.current[nextIndex]?.focus();
    }
  };

  const subtitle =
    description ??
    (sourceId
      ? `${sourceId} splits${splitAt ? ` at ${splitAt}` : ""} into ${items.length} checks`
      : undefined);

  return (
    <Card
      data-piece="fan-out-grid"
      className={cn("min-w-0 gap-0! py-4!", className)}
    >
      <CardHeader className="min-w-0 grid-cols-1 gap-x-3 gap-y-1.5 px-4! sm:px-6!">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <CardTitle className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug">
            {title}
          </CardTitle>
          <Badge variant="secondary" data-slot="fan-out-summary">
            {summaryText}
          </Badge>
        </div>
        {subtitle ? (
          <CardDescription className="min-w-0 [overflow-wrap:anywhere]">
            {subtitle}
          </CardDescription>
        ) : null}
      </CardHeader>

      <CardContent className="mt-3 min-w-0 space-y-3 px-4! sm:px-6!">
        <div
          role="group"
          aria-label="Parallel fan-out grid"
          data-slot="fan-out-cells"
          className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-3"
        >
          {items.map((item, index) => {
            const isSelected = selectedItem?.id === item.id;
            const isFocused = index === clampedFocusIndex;

            return (
              <Button
                key={item.id}
                ref={(el) => {
                  cellRefs.current[index] = el;
                }}
                type="button"
                variant="outline"
                tabIndex={isFocused ? 0 : -1}
                aria-pressed={isSelected}
                data-fan-out-id={item.id}
                data-status={item.status}
                data-selected={isSelected ? "true" : "false"}
                onFocus={() => setFocusedIndex(index)}
                onKeyDown={(e) => handleCellKeyDown(e, index)}
                onClick={() => {
                  setFocusedIndex(index);
                  commitSelection(item);
                }}
                className={cn(
                  "h-auto! min-h-[5.5rem] w-full min-w-0 max-w-full shrink cursor-pointer flex-col items-start! justify-between! gap-2 px-3! py-3! text-left whitespace-normal! [overflow-wrap:anywhere]",
                  TILE_ACCENT_CLASS[item.status],
                  isSelected && "bg-accent/60!",
                )}
              >
                <span className="flex w-full min-w-0 flex-wrap items-center justify-between gap-1.5">
                  <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground">
                    {item.id}
                  </span>
                  <AgentStatusBadge
                    status={item.status}
                    slot="fan-out-status"
                    size="compact"
                  />
                </span>

                <span className="w-full min-w-0 [overflow-wrap:anywhere] text-sm font-medium leading-snug text-foreground">
                  {item.label}
                </span>

                <span className="flex w-full min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  {item.attempt !== undefined && item.attempt > 1 ? (
                    <Badge
                      variant="outline"
                      size="compact"
                      data-slot="fan-out-attempt"
                    >
                      Attempt {item.attempt}
                    </Badge>
                  ) : null}
                  {item.at ? (
                    <span
                      data-slot="fan-out-at"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] tabular-nums"
                    >
                      {item.at}
                    </span>
                  ) : item.summary ? (
                    <span className="min-w-0 max-w-full [overflow-wrap:anywhere]">
                      {item.summary}
                    </span>
                  ) : null}
                </span>
              </Button>
            );
          })}
        </div>

        <Collapsible
          open={selectedItem !== null}
          onOpenChange={(open) => {
            if (!open) commitSelection(null, true);
          }}
        >
          <CollapsibleContent>
            {selectedItem ? (
              <div
                data-slot="fan-out-detail"
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    commitSelection(null, true);
                  }
                }}
                className="min-w-0 rounded-lg border bg-muted/40 p-3 sm:p-4"
              >
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 max-w-full space-y-1">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                      <span className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground">
                        {selectedItem.id}
                      </span>
                      <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground">
                        {selectedItem.label}
                      </span>
                    </div>
                    <p
                      data-slot="fan-out-detail-status"
                      className="min-w-0 [overflow-wrap:anywhere] text-sm font-medium text-foreground"
                    >
                      {formatFanOutStatusLine(selectedItem)}
                    </p>
                  </div>
                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      data-hide-detail=""
                      aria-label={`Hide ${selectedItem.id} details`}
                      className="h-auto min-h-6 min-w-0 max-w-full shrink cursor-pointer whitespace-normal py-0.5 [overflow-wrap:anywhere]"
                    >
                      {hideDetailLabel}
                    </Button>
                  </CollapsibleTrigger>
                </div>

                {selectedItem.detail ? (
                  <p
                    data-slot="fan-out-detail-body"
                    className="mt-2 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                  >
                    {selectedItem.detail}
                  </p>
                ) : null}

                {selectedItem.details && selectedItem.details.length > 0 ? (
                  <dl
                    data-slot="fan-out-detail-rows"
                    className="mt-3 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 border-t pt-2.5 sm:grid-cols-[minmax(7rem,auto)_1fr]"
                  >
                    {selectedItem.details.map((row, idx) => (
                      <React.Fragment key={`${row.label}-${idx}`}>
                        <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 [overflow-wrap:anywhere] text-sm text-foreground">
                          {row.value}
                        </dd>
                      </React.Fragment>
                    ))}
                  </dl>
                ) : null}
              </div>
            ) : null}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>

      {timeLeftNote ? (
        <CardFooter className="mt-3 min-w-0 border-t px-4! pt-3 sm:px-6!">
          <p
            data-slot="time-left-note"
            className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            {timeLeftNote}
          </p>
        </CardFooter>
      ) : null}
    </Card>
  );
}
