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

export const DEFAULT_TITLE_TEXT = "Tool calls";
export const EMPTY_CALLS_TEXT = "No tool calls recorded in this scope.";
export const NO_FAILED_CALLS_TEXT = "No failed calls recorded in this scope.";
export const NO_DURATION_RECORDED_TEXT = "No duration recorded";
export const UNKNOWN_OUTCOME_TEXT = "Unknown";
export const NO_ARGUMENTS_TEXT = "No cleaned arguments recorded.";
export const OUTPUT_NOT_KEPT_TEXT = "Output not kept.";

export type ToolCallsNetworkOutcome =
  | "succeeded"
  | "failed"
  | "running"
  | "blocked"
  | "stopped"
  | "unknown";

export type ToolCallsNetworkSortMode = "time" | "longest";
export type ToolCallsNetworkFilterMode = "all" | "failed";

export interface ToolCallsNetworkArgument {
  name: string;
  value: string;
}

export interface ToolCallsNetworkCall {
  id: string;
  runLabel: string;
  tool: string;
  startedAtSec: number;
  durationSec?: number | null;
  outcome?: ToolCallsNetworkOutcome | null;
  cleanedArguments?: readonly ToolCallsNetworkArgument[] | null;
}

export interface ToolCallsNetworkResolvedCall {
  id: string;
  runLabel: string;
  tool: string;
  startedAtSec: number;
  startedAtLabel: string;
  durationSec?: number;
  durationLabel: string;
  outcome?: ToolCallsNetworkOutcome;
  outcomeLabel: string;
  isFailed: boolean;
  isUnknownOutcome: boolean;
  cleanedArguments: readonly ToolCallsNetworkArgument[];
}

export interface ToolCallsNetworkSummary {
  total: number;
  failed: number;
  unknownOutcome: number;
  missingDuration: number;
}

export interface ToolCallsNetworkModel {
  title?: string;
  scopeLabel: string;
  description?: string;
  ariaLabel: string;
  calls: readonly ToolCallsNetworkResolvedCall[];
  summary: ToolCallsNetworkSummary;
}

export interface ToolCallsNetworkProps {
  title?: string;
  scopeLabel: string;
  description?: string;
  ariaLabel?: string;
  calls: readonly ToolCallsNetworkCall[];
  defaultSort?: ToolCallsNetworkSortMode;
  defaultFilter?: ToolCallsNetworkFilterMode;
  defaultSelectedId?: string | null;
  onSelect?: (call: ToolCallsNetworkResolvedCall | null) => void;
  className?: string;
}

const OUTCOME_META: Record<
  ToolCallsNetworkOutcome,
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
  "md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.2fr)_auto] md:items-center md:gap-x-3!";

const CONTROL_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]";

const ACTIVE_FORCED_CUE_CLASS =
  "forced-colors:underline forced-colors:decoration-2 forced-colors:underline-offset-4";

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
  field = "ToolCallsNetwork number",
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

function normalizeOptionalText(
  value: string | undefined,
): string | undefined {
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

function isCallOutcome(value: unknown): value is ToolCallsNetworkOutcome {
  return typeof value === "string" && VALID_OUTCOMES.has(value);
}

export function summarizeToolCalls(
  calls: readonly Pick<
    ToolCallsNetworkResolvedCall,
    "isFailed" | "isUnknownOutcome" | "durationSec"
  >[],
): ToolCallsNetworkSummary {
  let failed = 0;
  let unknownOutcome = 0;
  let missingDuration = 0;
  for (const call of calls) {
    if (call.isFailed) failed += 1;
    if (call.isUnknownOutcome) unknownOutcome += 1;
    if (call.durationSec === undefined) missingDuration += 1;
  }
  return {
    total: calls.length,
    failed,
    unknownOutcome,
    missingDuration,
  };
}

export function formatShowingCount(
  visibleCount: number,
  totalCount: number,
): string {
  const unit = totalCount === 1 ? "call" : "calls";
  return `Showing ${visibleCount} of ${totalCount} ${unit}`;
}

export function formatUnknownOutcomeNote(unknownCount: number): string | null {
  if (unknownCount <= 0) return null;
  return unknownCount === 1
    ? "1 call has an unknown outcome (not counted as failed)."
    : `${unknownCount} calls have unknown outcomes (not counted as failed).`;
}

export function filterToolCalls(
  calls: readonly ToolCallsNetworkResolvedCall[],
  mode: ToolCallsNetworkFilterMode,
): ToolCallsNetworkResolvedCall[] {
  if (mode === "failed") {
    return calls.filter((call) => call.isFailed);
  }
  return [...calls];
}

export function sortToolCalls(
  calls: readonly ToolCallsNetworkResolvedCall[],
  mode: ToolCallsNetworkSortMode,
): ToolCallsNetworkResolvedCall[] {
  let startScale = 0;
  let durationScale = 0;
  const indexed = calls.map((call, index) => {
    const startDec = parseDecimal(
      call.startedAtSec,
      `ToolCallsNetwork call "${call.id}" startedAtSec`,
    );
    if (startDec.scale > startScale) startScale = startDec.scale;
    const durationDec =
      call.durationSec !== undefined
        ? parseDecimal(
            call.durationSec,
            `ToolCallsNetwork call "${call.id}" durationSec`,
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

export function buildToolCallsNetworkModel(
  props: ToolCallsNetworkProps,
): ToolCallsNetworkModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("ToolCallsNetwork requires a props object");
  }
  if (props.title !== undefined) {
    assertDisplaySafeText(props.title, "ToolCallsNetwork title", false);
  }
  assertDisplaySafeText(props.scopeLabel, "ToolCallsNetwork scopeLabel", true);
  if (props.description !== undefined) {
    assertDisplaySafeText(
      props.description,
      "ToolCallsNetwork description",
      false,
    );
  }
  if (props.ariaLabel !== undefined) {
    assertDisplaySafeText(props.ariaLabel, "ToolCallsNetwork ariaLabel", false);
  }
  if (
    props.defaultSort !== undefined &&
    props.defaultSort !== "time" &&
    props.defaultSort !== "longest"
  ) {
    throw new TypeError(
      `ToolCallsNetwork defaultSort has invalid value "${String(props.defaultSort)}"`,
    );
  }
  if (
    props.defaultFilter !== undefined &&
    props.defaultFilter !== "all" &&
    props.defaultFilter !== "failed"
  ) {
    throw new TypeError(
      `ToolCallsNetwork defaultFilter has invalid value "${String(props.defaultFilter)}"`,
    );
  }
  if (
    props.defaultSelectedId !== undefined &&
    props.defaultSelectedId !== null
  ) {
    assertDisplaySafeText(
      props.defaultSelectedId,
      "ToolCallsNetwork defaultSelectedId",
      false,
    );
  }
  if (!Array.isArray(props.calls)) {
    throw new TypeError("ToolCallsNetwork requires a calls array");
  }

  const seenIds = new Set<string>();
  const resolved: ToolCallsNetworkResolvedCall[] = [];

  for (const call of props.calls) {
    if (!call || typeof call !== "object" || Array.isArray(call)) {
      throw new TypeError("Each ToolCallsNetwork call must be an object");
    }
    assertDisplaySafeText(call.id, "ToolCallsNetwork call.id", true);
    const id = call.id.trim();
    if (seenIds.has(id)) {
      throw new TypeError(`Duplicate ToolCallsNetwork call id "${id}"`);
    }
    seenIds.add(id);

    assertDisplaySafeText(
      call.runLabel,
      `ToolCallsNetwork call "${id}" runLabel`,
      true,
    );
    assertDisplaySafeText(
      call.tool,
      `ToolCallsNetwork call "${id}" tool`,
      true,
    );

    if (
      typeof call.startedAtSec !== "number" ||
      !Number.isFinite(call.startedAtSec) ||
      call.startedAtSec < 0
    ) {
      throw new TypeError(
        `ToolCallsNetwork call "${id}" startedAtSec must be a non-negative finite number`,
      );
    }
    parseDecimal(
      call.startedAtSec,
      `ToolCallsNetwork call "${id}" startedAtSec`,
    );

    let durationSec: number | undefined;
    if (call.durationSec !== undefined && call.durationSec !== null) {
      if (
        typeof call.durationSec !== "number" ||
        !Number.isFinite(call.durationSec) ||
        call.durationSec < 0
      ) {
        throw new TypeError(
          `ToolCallsNetwork call "${id}" durationSec must be a non-negative finite number`,
        );
      }
      parseDecimal(
        call.durationSec,
        `ToolCallsNetwork call "${id}" durationSec`,
      );
      durationSec = call.durationSec;
    }

    let outcome: ToolCallsNetworkOutcome | undefined;
    if (call.outcome !== undefined && call.outcome !== null) {
      if (!isCallOutcome(call.outcome)) {
        throw new TypeError(
          `ToolCallsNetwork call "${id}" has invalid outcome "${String(call.outcome)}"`,
        );
      }
      outcome = call.outcome;
    }

    const cleanedArguments: ToolCallsNetworkArgument[] = [];
    if (
      call.cleanedArguments !== undefined &&
      call.cleanedArguments !== null
    ) {
      if (!Array.isArray(call.cleanedArguments)) {
        throw new TypeError(
          `ToolCallsNetwork call "${id}" cleanedArguments must be an array`,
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
          `ToolCallsNetwork call "${id}" argument name`,
          true,
        );
        assertDisplaySafeText(
          arg.value,
          `ToolCallsNetwork call "${id}" argument "${arg.name.trim()}" value`,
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
    calls: resolved,
    summary: summarizeToolCalls(resolved),
  };
}

export function validateToolCallsNetworkProps(
  props: ToolCallsNetworkProps,
): void {
  buildToolCallsNetworkModel(props);
}

function resolveDefaultFocusId(
  calls: readonly ToolCallsNetworkResolvedCall[],
  openId: string | null,
): string | null {
  if (calls.length === 0) return null;
  if (openId !== null && calls.some((call) => call.id === openId)) {
    return openId;
  }
  return calls[0]!.id;
}

export function ToolCallsNetwork(props: ToolCallsNetworkProps) {
  const {
    defaultSort = "time",
    defaultFilter = "all",
    defaultSelectedId = null,
    onSelect,
    className,
  } = props;

  const model = buildToolCallsNetworkModel(props);

  const [sortMode, setSortMode] =
    React.useState<ToolCallsNetworkSortMode>(defaultSort);
  const [filterMode, setFilterMode] =
    React.useState<ToolCallsNetworkFilterMode>(defaultFilter);
  const [openId, setOpenId] = React.useState<string | null>(() => {
    const initialId = normalizeSelectionId(defaultSelectedId);
    if (initialId === null) return null;
    const initialVisible = filterToolCalls(model.calls, defaultFilter);
    return initialVisible.some((call) => call.id === initialId)
      ? initialId
      : null;
  });

  const visibleCalls = sortToolCalls(
    filterToolCalls(model.calls, filterMode),
    sortMode,
  );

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
    const trigger = entry.querySelector<HTMLElement>("button[data-network-row]");
    const detail = entry.querySelector<HTMLElement>(
      '[data-slot="network-detail"]',
    );
    const closeBtn = detail?.querySelector<HTMLElement>(
      "button[data-network-detail-close]",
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

  const commitOpenChange = (
    call: ToolCallsNetworkResolvedCall,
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

  const closeAndFocusTrigger = (call: ToolCallsNetworkResolvedCall) => {
    setFocusedCallId(call.id);
    rowRefs.current.get(call.id)?.focus();
    commitOpenChange(call, false);
  };

  const handleSortChange = (nextSort: ToolCallsNetworkSortMode) => {
    if (nextSort === sortMode) return;
    pendingRevealIdRef.current = null;
    setSortMode(nextSort);
  };

  const handleFilterChange = (nextFilter: ToolCallsNetworkFilterMode) => {
    if (nextFilter === filterMode) return;
    pendingRevealIdRef.current = null;
    setFilterMode(nextFilter);
    if (activeOpenId !== null) {
      const nextVisible = filterToolCalls(model.calls, nextFilter);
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
    call: ToolCallsNetworkResolvedCall,
    isOpen: boolean,
  ) => {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeAndFocusTrigger(call);
    }
  };

  const showingText = formatShowingCount(
    visibleCalls.length,
    model.summary.total,
  );
  const unknownNote = formatUnknownOutcomeNote(model.summary.unknownOutcome);

  return (
    <AgentPieceCard
      piece="tool-calls-network"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="tool-calls-network"
        onKeyDown={handleRootKeyDown}
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="network-meta"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              size="compact"
              data-slot="network-scope"
            >
              {model.scopeLabel}
            </Badge>
            <Badge
              variant="secondary"
              size="compact"
              role="status"
              data-slot="network-showing"
            >
              {showingText}
            </Badge>
          </div>
          {unknownNote ? (
            <span
              data-slot="network-unknown-note"
              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
            >
              {unknownNote}
            </span>
          ) : null}
        </div>

        <div
          data-slot="network-controls"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div
            role="group"
            aria-label="Sort tool calls"
            data-slot="network-sort-group"
            className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5"
          >
            <Button
              type="button"
              variant={sortMode === "time" ? "default" : "outline"}
              aria-pressed={sortMode === "time"}
              data-network-sort="time"
              onClick={() => handleSortChange("time")}
              className={cn(
                CONTROL_BUTTON_CLASS,
                sortMode === "time" && ACTIVE_FORCED_CUE_CLASS,
              )}
            >
              Time order
            </Button>
            <Button
              type="button"
              variant={sortMode === "longest" ? "default" : "outline"}
              aria-pressed={sortMode === "longest"}
              data-network-sort="longest"
              onClick={() => handleSortChange("longest")}
              className={cn(
                CONTROL_BUTTON_CLASS,
                sortMode === "longest" && ACTIVE_FORCED_CUE_CLASS,
              )}
            >
              Longest first
            </Button>
          </div>

          <div
            role="group"
            aria-label="Filter tool calls"
            data-slot="network-filter-group"
            className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5"
          >
            <Button
              type="button"
              variant={filterMode === "all" ? "default" : "outline"}
              aria-pressed={filterMode === "all"}
              data-network-filter="all"
              onClick={() => handleFilterChange("all")}
              className={cn(
                CONTROL_BUTTON_CLASS,
                filterMode === "all" && ACTIVE_FORCED_CUE_CLASS,
              )}
            >
              {`All ${model.summary.total}`}
            </Button>
            <Button
              type="button"
              variant={filterMode === "failed" ? "default" : "outline"}
              aria-pressed={filterMode === "failed"}
              data-network-filter="failed"
              onClick={() => handleFilterChange("failed")}
              className={cn(
                CONTROL_BUTTON_CLASS,
                filterMode === "failed" && ACTIVE_FORCED_CUE_CLASS,
              )}
            >
              {`Failed ${model.summary.failed}`}
            </Button>
          </div>
        </div>

        {model.calls.length === 0 ? (
          <p
            data-slot="network-empty"
            className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-muted-foreground"
          >
            {EMPTY_CALLS_TEXT}
          </p>
        ) : visibleCalls.length === 0 ? (
          <p
            data-slot="network-no-failures"
            className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-dashed border-border bg-muted/30 px-3 py-3 text-sm text-muted-foreground"
          >
            {NO_FAILED_CALLS_TEXT}
          </p>
        ) : (
          <div className="flex min-w-0 flex-col gap-1.5">
            <div
              aria-hidden="true"
              data-slot="network-columns"
              className={cn(
                "hidden min-w-0 border border-transparent border-l-[3px] px-3 text-xs font-medium text-muted-foreground md:grid",
                DESKTOP_GRID_CLASS,
              )}
            >
              <span data-slot="network-col-tool" className="min-w-0">
                Tool
              </span>
              <span data-slot="network-col-run" className="min-w-0">
                Run
              </span>
              <span data-slot="network-col-start" className="min-w-0">
                Start
              </span>
              <span
                data-slot="network-col-duration"
                className="min-w-0 text-right"
              >
                Duration
              </span>
              <span
                data-slot="network-col-outcome"
                className="min-w-0 text-right"
              >
                Outcome
              </span>
              <span className="size-3.5" />
            </div>

            <ol
              aria-label="Tool calls across runs"
              data-slot="network-rows"
              className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
            >
              {visibleCalls.map((call, index) => {
                const rowNumber = index + 1;
                const isOpen = activeOpenId === call.id;
                const isFocused = call.id === resolvedFocusId;
                const triggerId = `${instanceId}-network-row-${index}`;
                const badgeStatus: AgentStatus = call.outcome
                  ? OUTCOME_META[call.outcome].status
                  : "idle";

                return (
                  <li
                    key={call.id}
                    data-slot="network-row"
                    data-row-index={rowNumber}
                    data-call-id={call.id}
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
                        ref={isOpen ? activeEntryRef : undefined}
                        data-slot="network-entry"
                        data-call-id={call.id}
                        data-outcome={call.outcome ?? "unrecorded"}
                        onKeyDown={(event) =>
                          handleEntryKeyDown(event, call, isOpen)
                        }
                        className={cn(
                          "min-w-0 scroll-my-3 rounded-lg border bg-card",
                          call.isFailed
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
                            data-network-row={String(rowNumber)}
                            data-call-id={call.id}
                            data-outcome={call.outcome ?? "unrecorded"}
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
                                (call.isFailed
                                  ? "bg-accent/50"
                                  : "bg-secondary/40"),
                            )}
                          >
                            <span
                              data-slot="network-tool"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-sm font-semibold text-foreground"
                            >
                              {call.tool}
                            </span>

                            <span
                              data-slot="network-run"
                              className="flex min-w-0 max-w-full items-center"
                            >
                              <Badge
                                variant="outline"
                                size="compact"
                                data-slot="network-run-badge"
                              >
                                {call.runLabel}
                              </Badge>
                            </span>

                            <span
                              data-slot="network-start"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground/60"
                            >
                              {call.startedAtLabel}
                            </span>

                            <span
                              data-slot="network-duration"
                              className={cn(
                                "min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums md:text-right",
                                call.durationSec === undefined
                                  ? "text-foreground/60"
                                  : "font-medium text-foreground",
                              )}
                            >
                              {call.durationLabel}
                            </span>

                            <span
                              data-slot="network-outcome"
                              className="flex min-w-0 max-w-full items-center md:justify-end"
                            >
                              <AgentStatusBadge
                                status={badgeStatus}
                                label={call.outcomeLabel}
                                slot="network-outcome-badge"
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
                            data-slot="network-detail"
                            data-call-id={call.id}
                            className="min-w-0 scroll-my-3 space-y-2.5 rounded-b-lg border-t border-border/80 bg-card px-3 py-3 text-sm sm:px-3.5"
                          >
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                              <p
                                data-slot="network-detail-heading"
                                className={cn(
                                  "m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold tabular-nums",
                                  call.isFailed
                                    ? "text-destructive"
                                    : "text-foreground",
                                )}
                              >
                                {`${call.tool} · ${call.runLabel} · ${call.startedAtLabel}`}
                              </p>
                              <Button
                                type="button"
                                variant="outline"
                                data-network-detail-close=""
                                onClick={() => closeAndFocusTrigger(call)}
                                className="h-auto! min-h-11 min-w-11 shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                              >
                                Close
                              </Button>
                            </div>

                            {call.cleanedArguments.length > 0 ? (
                              <div className="min-w-0 space-y-1.5">
                                <p
                                  data-slot="network-detail-args-heading"
                                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
                                >
                                  Cleaned arguments
                                </p>
                                <dl
                                  data-slot="network-detail-args"
                                  className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 rounded-md border bg-muted/30 px-3 py-2 sm:grid-cols-[minmax(6rem,auto)_1fr]"
                                >
                                  {call.cleanedArguments.map((arg, argIdx) => (
                                    <React.Fragment
                                      key={`${arg.name}-${argIdx}`}
                                    >
                                      <dt
                                        data-slot="network-arg-name"
                                        className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs font-medium text-muted-foreground"
                                      >
                                        {arg.name}
                                      </dt>
                                      <dd
                                        data-slot="network-arg-value"
                                        className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs text-foreground"
                                      >
                                        {arg.value}
                                      </dd>
                                    </React.Fragment>
                                  ))}
                                </dl>
                              </div>
                            ) : (
                              <p
                                data-slot="network-detail-args-empty"
                                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                              >
                                {NO_ARGUMENTS_TEXT}
                              </p>
                            )}

                            <p
                              data-slot="network-detail-output-note"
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
      </div>
    </AgentPieceCard>
  );
}
