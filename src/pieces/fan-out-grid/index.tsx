import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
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

declare const __CC_UI_FAN_OUT_GRID_SHADOW_CSS__: string | undefined;
declare const __CC_UI_FAN_OUT_GRID_PROPERTY_CSS__: string | undefined;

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

export type FanOutGridSpec = FanOutGridProps;

export interface FanOutGridMountOptions {
  shadowCss?: string;
  propertyCss?: string;
}

export interface FanOutGridHandle {
  getSelectedId(): string | null;
  select(id: string | null): void;
  update(patch: Partial<FanOutGridProps>): void;
  unmount(): void;
  destroy(): void;
}

const VALID_STATUSES = new Set<FanOutStatus>([
  "done",
  "running",
  "failed",
  "queued",
  "blocked",
]);

const STATUS_LABEL: Record<FanOutStatus, string> = {
  done: "Done",
  running: "Running",
  failed: "Failed",
  queued: "Queued",
  blocked: "Blocked",
};

const STATUS_BADGE_CLASS: Record<FanOutStatus, string> = {
  done: "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  running: "border-amber-600/35 bg-amber-500/12 text-amber-800 dark:text-amber-300",
  failed: "border-destructive/40 bg-destructive/10 text-destructive dark:text-red-300",
  queued: "border-border bg-secondary text-secondary-foreground",
  blocked: "border-border bg-muted text-muted-foreground",
};

const TILE_ACCENT_CLASS: Record<FanOutStatus, string> = {
  done: "border-t-[3px] border-t-emerald-600/55",
  running: "border-t-[3px] border-t-amber-500",
  failed: "border-t-[3px] border-t-destructive",
  queued: "border-t-[3px] border-t-border",
  blocked: "border-t-[3px] border-t-muted-foreground/50",
};

const PROPERTY_STYLE_ATTR = "data-cc-ui-shadcn-properties";
const activeMounts = new WeakMap<HTMLElement, () => void>();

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
  const parts = [STATUS_LABEL[item.status]];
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

function ensureDocumentProperties(
  doc: Document | null | undefined,
  explicitPropertyCss?: string,
): void {
  const css =
    explicitPropertyCss ??
    (typeof __CC_UI_FAN_OUT_GRID_PROPERTY_CSS__ === "string"
      ? __CC_UI_FAN_OUT_GRID_PROPERTY_CSS__
      : "");
  if (!css || !doc?.head) return;
  if (doc.head.querySelector(`style[${PROPERTY_STYLE_ATTR}]`)) return;
  const style = doc.createElement("style");
  style.setAttribute(PROPERTY_STYLE_ATTR, "");
  style.textContent = css;
  doc.head.appendChild(style);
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
      className={cn("min-w-0 gap-0! overflow-hidden py-4!", className)}
    >
      <CardHeader className="gap-x-3 gap-y-1.5 px-4! sm:px-6!">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <CardTitle className="min-w-0 break-words text-base leading-snug">
            {title}
          </CardTitle>
          <span
            data-slot="fan-out-summary"
            className="inline-flex shrink-0 items-center rounded-md border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
          >
            {summaryText}
          </span>
        </div>
        {subtitle ? (
          <CardDescription className="min-w-0 break-words">
            {subtitle}
          </CardDescription>
        ) : null}
      </CardHeader>

      <CardContent className="mt-3 space-y-3 px-4! sm:px-6!">
        <div
          role="group"
          aria-label="Parallel fan-out grid"
          data-slot="fan-out-cells"
          className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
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
                  "h-auto! min-h-[5.5rem] w-full min-w-0 cursor-pointer flex-col items-start! justify-between! gap-2 px-3! py-3! text-left whitespace-normal!",
                  TILE_ACCENT_CLASS[item.status],
                  isSelected && "bg-accent/60!",
                )}
              >
                <span className="flex w-full min-w-0 items-center justify-between gap-1.5">
                  <span className="shrink-0 font-mono text-xs font-semibold text-foreground">
                    {item.id}
                  </span>
                  <span
                    data-slot="fan-out-status"
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 text-[11px] font-medium",
                      STATUS_BADGE_CLASS[item.status],
                    )}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                </span>

                <span className="w-full min-w-0 break-words text-sm font-medium leading-snug text-foreground">
                  {item.label}
                </span>

                <span className="flex w-full min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  {item.attempt !== undefined && item.attempt > 1 ? (
                    <span
                      data-slot="fan-out-attempt"
                      className="inline-flex items-center rounded border border-amber-600/35 bg-amber-500/12 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300"
                    >
                      Attempt {item.attempt}
                    </span>
                  ) : null}
                  {item.at ? (
                    <span data-slot="fan-out-at" className="tabular-nums">
                      {item.at}
                    </span>
                  ) : item.summary ? (
                    <span className="min-w-0 break-words">{item.summary}</span>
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
                className="rounded-lg border bg-muted/40 p-3 sm:p-4"
              >
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-2">
                      <span className="font-mono text-xs font-semibold text-foreground">
                        {selectedItem.id}
                      </span>
                      <span className="min-w-0 break-words text-sm font-semibold text-foreground">
                        {selectedItem.label}
                      </span>
                    </div>
                    <p
                      data-slot="fan-out-detail-status"
                      className="min-w-0 break-words text-sm font-medium text-foreground"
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
                      className="shrink-0 cursor-pointer"
                    >
                      {hideDetailLabel}
                    </Button>
                  </CollapsibleTrigger>
                </div>

                {selectedItem.detail ? (
                  <p
                    data-slot="fan-out-detail-body"
                    className="mt-2 min-w-0 break-words text-sm text-muted-foreground"
                  >
                    {selectedItem.detail}
                  </p>
                ) : null}

                {selectedItem.details && selectedItem.details.length > 0 ? (
                  <dl
                    data-slot="fan-out-detail-rows"
                    className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1.5 border-t pt-2.5 sm:grid-cols-[minmax(7rem,auto)_1fr]"
                  >
                    {selectedItem.details.map((row, idx) => (
                      <React.Fragment key={`${row.label}-${idx}`}>
                        <dt className="text-xs font-medium text-muted-foreground">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 break-words text-sm text-foreground">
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
        <CardFooter className="mt-3 border-t px-4! pt-3 sm:px-6!">
          <p
            data-slot="time-left-note"
            className="min-w-0 break-words text-xs text-muted-foreground"
          >
            {timeLeftNote}
          </p>
        </CardFooter>
      ) : null}
    </Card>
  );
}

export function mountFanOutGrid(
  host: HTMLElement,
  spec: FanOutGridProps,
  options?: FanOutGridMountOptions,
): FanOutGridHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountFanOutGrid requires an HTMLElement host");
  }
  validateFanOutGridProps(spec);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  ensureDocumentProperties(doc, options?.propertyCss);

  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-fan-out-grid-styles", "");
  style.textContent =
    options?.shadowCss ??
    (typeof __CC_UI_FAN_OUT_GRID_SHADOW_CSS__ === "string"
      ? __CC_UI_FAN_OUT_GRID_SHADOW_CSS__
      : "");

  const container = doc.createElement("div");
  container.setAttribute("data-cc-ui-fan-out-grid-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let currentSpec: FanOutGridProps = { ...spec };
  let currentSelectedId: string | null =
    spec.selectedId !== undefined
      ? spec.selectedId
      : (spec.defaultSelectedId ?? null);
  let destroyed = false;
  let rendering = false;

  const renderTree = (sync: boolean) => {
    if (destroyed) return;
    const node = (
      <FanOutGrid
        {...currentSpec}
        selectedId={currentSelectedId}
        onSelect={(item) => {
          if (destroyed) return;
          const nextId = item?.id ?? null;
          const changed = nextId !== currentSelectedId;
          currentSelectedId = nextId;
          renderTree(false);
          if (changed) currentSpec.onSelect?.(item);
        }}
      />
    );
    if (sync && !rendering) {
      rendering = true;
      try {
        flushSync(() => {
          root.render(node);
        });
      } finally {
        rendering = false;
      }
    } else {
      root.render(node);
    }
  };

  const unmount = () => {
    if (destroyed) return;
    destroyed = true;
    if (activeMounts.get(host) === unmount) {
      activeMounts.delete(host);
    }
    root.unmount();
    shadow.replaceChildren();
  };

  activeMounts.set(host, unmount);
  renderTree(true);

  return {
    getSelectedId: () => currentSelectedId,
    select(id: string | null) {
      if (destroyed) return;
      const target =
        id === null
          ? null
          : (currentSpec.items.find((item) => item.id === id) ?? null);
      const nextId = target?.id ?? null;
      const changed = nextId !== currentSelectedId;
      currentSelectedId = nextId;
      renderTree(true);
      if (changed) currentSpec.onSelect?.(target);
    },
    update(patch: Partial<FanOutGridProps>) {
      if (destroyed) return;
      const nextSpec: FanOutGridProps = { ...currentSpec, ...patch };
      validateFanOutGridProps(nextSpec);
      currentSpec = nextSpec;
      if (patch.selectedId !== undefined) {
        currentSelectedId = patch.selectedId;
      }
      renderTree(true);
    },
    unmount,
    destroy: unmount,
  };
}

export { mountFanOutGrid as mount };
