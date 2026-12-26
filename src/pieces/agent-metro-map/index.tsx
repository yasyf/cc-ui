import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import {
  AGENT_STATUS,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
} from "../agent-shared/index.tsx";
import {
  UNRECORDED_REASON_TEXT,
  formatHandoffKindLabel,
  formatHandoffRoute,
  resolveCarriedReason,
} from "../agent-handoff/index.tsx";
import { parseStepWindowBounds } from "../handoff-relay/index.tsx";
import {
  resolveChronologicalHandoffs,
  summarizeHandoffs,
  type HandoffKind,
  type HandoffLink,
  type HandoffStep,
  type HandoffWorkerLane,
  type ResolvedHandoffLink,
} from "../handoff-swimlanes/index.tsx";

export const UNRECORDED_COST_TEXT = "Not recorded";
export const UNRECORDED_TIME_TEXT = "Not recorded";

export interface AgentMetroInterchange {
  index: number;
  handoff: ResolvedHandoffLink;
  fromStep: HandoffStep;
  toStep: HandoffStep;
  fromLane: HandoffWorkerLane;
  toLane: HandoffWorkerLane;
  fromLaneIndex: number;
  toLaneIndex: number;
  fromStepIndex: number;
  toStepIndex: number;
  at?: string;
  runCost?: string;
  actionSummary: string;
  reason?: string;
}

export interface AgentMetroMapProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  lanes: readonly HandoffWorkerLane[];
  steps: readonly HandoffStep[];
  handoffs?: readonly HandoffLink[];
  costByStepId?: Readonly<Record<string, string>>;
  timePeriod?: string;
  defaultSelectedInterchangeId?: string | null;
  className?: string;
}

const VALID_AGENT_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const BARE_CLOCK_RE = /^\d{1,2}:\d{2}$/;

const LINE_DOT_CLASSES: readonly string[] = [
  "bg-foreground",
  "bg-muted-foreground",
  "border-2 border-foreground bg-card",
  "border-2 border-muted-foreground bg-secondary",
];

const METRO_ROW_UNIT = 64;
const METRO_STATION_UNIT = 72;
const METRO_TRANSFER_UNIT = 44;
const METRO_STATION_MIN_REM = METRO_STATION_UNIT / 16;
const METRO_TRANSFER_MIN_REM = METRO_TRANSFER_UNIT / 16;
const FOCUS_INDICATOR_MARGIN_PX = 6;

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function getActiveElement(node: HTMLElement | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if ("activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

export function formatInterchangeAction(
  fromLaneLabel: string,
  kind: HandoffKind,
): string {
  const actor = fromLaneLabel.trim();
  return kind === "send-back" ? `${actor} sent back` : `${actor} handed off`;
}

export function formatInterchangeTime(
  step: Pick<HandoffStep, "window">,
  timePeriod?: string,
): string | undefined {
  const raw = normalizeOptionalText(parseStepWindowBounds(step.window).end);
  if (!raw) return undefined;
  const period = normalizeOptionalText(timePeriod);
  if (period && BARE_CLOCK_RE.test(raw)) {
    return `${raw} ${period}`;
  }
  return raw;
}

export function resolveStepCost(
  step: Pick<HandoffStep, "id">,
  costByStepId?: Readonly<Record<string, string>>,
): string | undefined {
  if (costByStepId !== undefined && Object.hasOwn(costByStepId, step.id)) {
    return normalizeOptionalText(costByStepId[step.id]);
  }
  return undefined;
}

export function formatMetroSummary(
  steps: readonly HandoffStep[],
  handoffs: readonly ResolvedHandoffLink[],
): string {
  const summary = summarizeHandoffs(steps, handoffs);
  const parts = [
    `${summary.stepCount} ${summary.stepCount === 1 ? "run" : "runs"}`,
    `${summary.handoffCount} ${summary.handoffCount === 1 ? "interchange" : "interchanges"}`,
  ];
  if (summary.sendBackCount > 0) {
    parts.push(
      `${summary.sendBackCount} ${summary.sendBackCount === 1 ? "send-back" : "send-backs"}`,
    );
  }
  return parts.join(" · ");
}

function validateAndResolveHandoffs(
  props: Pick<
    AgentMetroMapProps,
    "lanes" | "steps" | "handoffs" | "costByStepId" | "timePeriod"
  >,
): ResolvedHandoffLink[] {
  if (!props || typeof props !== "object") {
    throw new TypeError("AgentMetroMap requires a props object");
  }
  if (!Array.isArray(props.lanes) || props.lanes.length === 0) {
    throw new TypeError("AgentMetroMap requires a non-empty lanes array");
  }
  const laneIds = new Set<string>();
  for (const lane of props.lanes) {
    if (!lane || typeof lane.id !== "string" || lane.id.trim().length === 0) {
      throw new TypeError("Each worker lane requires a non-empty id");
    }
    if (laneIds.has(lane.id)) {
      throw new TypeError(`Duplicate worker lane id "${lane.id}"`);
    }
    laneIds.add(lane.id);
    if (typeof lane.label !== "string" || lane.label.trim().length === 0) {
      throw new TypeError(`Worker lane "${lane.id}" requires a non-empty label`);
    }
  }

  if (!Array.isArray(props.steps) || props.steps.length === 0) {
    throw new TypeError("AgentMetroMap requires a non-empty steps array");
  }
  const stepIds = new Set<string>();
  for (const step of props.steps) {
    if (!step || typeof step.id !== "string" || step.id.trim().length === 0) {
      throw new TypeError("Each metro station step requires a non-empty id");
    }
    if (stepIds.has(step.id)) {
      throw new TypeError(`Duplicate metro station step id "${step.id}"`);
    }
    stepIds.add(step.id);
    if (!laneIds.has(step.laneId)) {
      throw new TypeError(
        `Metro station "${step.id}" references unknown laneId "${String(step.laneId)}"`,
      );
    }
    if (typeof step.label !== "string" || step.label.trim().length === 0) {
      throw new TypeError(`Metro station "${step.id}" requires a non-empty label`);
    }
    if (typeof step.window !== "string" || step.window.trim().length === 0) {
      throw new TypeError(`Metro station "${step.id}" requires a non-empty window`);
    }
    if (!VALID_AGENT_STATUSES.has(step.status)) {
      throw new TypeError(
        `Metro station "${step.id}" has invalid status "${String(step.status)}"`,
      );
    }
  }

  const resolvedHandoffs = resolveChronologicalHandoffs(
    props.steps,
    props.handoffs,
  );
  const seenHandoffIds = new Set<string>();
  for (const link of resolvedHandoffs) {
    if (seenHandoffIds.has(link.id)) {
      throw new TypeError(
        `AgentMetroMap received duplicate handoff id "${link.id}"`,
      );
    }
    seenHandoffIds.add(link.id);
  }

  if (props.costByStepId !== undefined) {
    if (
      !props.costByStepId ||
      typeof props.costByStepId !== "object" ||
      Array.isArray(props.costByStepId)
    ) {
      throw new TypeError("AgentMetroMap costByStepId must be an object");
    }
    for (const value of Object.values(props.costByStepId)) {
      if (value !== undefined && typeof value !== "string") {
        throw new TypeError("Each AgentMetroMap costByStepId value must be a string");
      }
    }
  }

  if (props.timePeriod !== undefined && typeof props.timePeriod !== "string") {
    throw new TypeError("AgentMetroMap timePeriod must be a string");
  }

  return resolvedHandoffs;
}

export function validateAgentMetroMapProps(
  props: Pick<
    AgentMetroMapProps,
    "lanes" | "steps" | "handoffs" | "costByStepId" | "timePeriod"
  >,
): void {
  validateAndResolveHandoffs(props);
}

export function buildMetroInterchanges(
  input: Pick<
    AgentMetroMapProps,
    "lanes" | "steps" | "handoffs" | "costByStepId" | "timePeriod"
  >,
): AgentMetroInterchange[] {
  const resolvedHandoffs = validateAndResolveHandoffs(input);

  const laneById = new Map<string, HandoffWorkerLane>();
  const laneIndexById = new Map<string, number>();
  input.lanes.forEach((lane, idx) => {
    laneById.set(lane.id, lane);
    laneIndexById.set(lane.id, idx);
  });

  const stepById = new Map<string, HandoffStep>();
  const stepIndexById = new Map<string, number>();
  input.steps.forEach((step, idx) => {
    stepById.set(step.id, step);
    stepIndexById.set(step.id, idx);
  });

  return resolvedHandoffs.map((handoff, idx) => {
    const fromStep = stepById.get(handoff.fromStepId)!;
    const toStep = stepById.get(handoff.toStepId)!;
    const fromLane = laneById.get(fromStep.laneId)!;
    const toLane = laneById.get(toStep.laneId)!;
    return {
      index: idx + 1,
      handoff,
      fromStep,
      toStep,
      fromLane,
      toLane,
      fromLaneIndex: laneIndexById.get(fromStep.laneId)!,
      toLaneIndex: laneIndexById.get(toStep.laneId)!,
      fromStepIndex: stepIndexById.get(fromStep.id)!,
      toStepIndex: stepIndexById.get(toStep.id)!,
      at: formatInterchangeTime(fromStep, input.timePeriod),
      runCost: resolveStepCost(fromStep, input.costByStepId),
      actionSummary: formatInterchangeAction(fromLane.label, handoff.kind),
      reason: resolveCarriedReason(handoff),
    };
  });
}

function InterchangeKindBadge({
  kind,
  slot,
}: {
  kind: HandoffKind;
  slot: string;
}) {
  const kindLabel = formatHandoffKindLabel(kind);
  if (kind === "send-back") {
    return (
      <AgentStatusBadge
        status="failed"
        label={kindLabel}
        slot={slot}
        size="compact"
      />
    );
  }
  return (
    <Badge variant="secondary" size="compact" data-slot={slot}>
      {kindLabel}
    </Badge>
  );
}

function MetroTracksSvg({
  laneCount,
  stepCount,
  interchanges,
  selectedInterchangeId,
}: {
  laneCount: number;
  stepCount: number;
  interchanges: readonly AgentMetroInterchange[];
  selectedInterchangeId: string | null;
}) {
  const rowUnit = METRO_ROW_UNIT;
  const stationUnit = METRO_STATION_UNIT;
  const transferUnit = METRO_TRANSFER_UNIT;
  const stride = stationUnit + transferUnit;
  const safeSteps = Math.max(1, stepCount);
  const totalTrackCols = safeSteps * 2 - 1;
  const width = safeSteps * stationUnit + (safeSteps - 1) * transferUnit;
  const height = Math.max(1, laneCount) * rowUnit;

  return (
    <svg
      aria-hidden="true"
      data-slot="metro-tracks-svg"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      fill="none"
      style={{
        gridColumn: `2 / ${totalTrackCols + 2}`,
        gridRow: `1 / ${laneCount + 1}`,
      }}
      className="pointer-events-none hidden h-full w-full self-stretch md:block"
    >
      {Array.from({ length: laneCount }, (_, laneIdx) => {
        const y = laneIdx * rowUnit + rowUnit / 2;
        return (
          <line
            key={`rail-${laneIdx}`}
            x1={12}
            y1={y}
            x2={width - 12}
            y2={y}
            stroke="var(--border)"
            strokeWidth="3"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}

      {interchanges.map((item) => {
        const x1 = item.fromStepIndex * stride + stationUnit / 2;
        const y1 = item.fromLaneIndex * rowUnit + rowUnit / 2;
        const x2 = item.toStepIndex * stride + stationUnit / 2;
        const y2 = item.toLaneIndex * rowUnit + rowUnit / 2;
        const midX = (x1 + x2) / 2;
        const isSendBack = item.handoff.kind === "send-back";
        const isSelected = selectedInterchangeId === item.handoff.id;
        const stroke = isSendBack
          ? "var(--destructive)"
          : isSelected
            ? "var(--primary)"
            : "var(--muted-foreground)";
        const d =
          y1 === y2
            ? `M ${x1} ${y1} L ${x2} ${y2}`
            : `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;

        return (
          <path
            key={item.handoff.id}
            data-slot="metro-transfer-path"
            data-interchange-index={item.index}
            data-handoff-kind={item.handoff.kind}
            d={d}
            stroke={stroke}
            strokeWidth={isSelected ? "3" : "2"}
            strokeDasharray={isSendBack ? "6 4" : undefined}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

export function AgentMetroMap(props: AgentMetroMapProps) {
  const {
    title = "Agent metro map",
    description,
    ariaLabel,
    lanes,
    steps,
    handoffs,
    costByStepId,
    timePeriod,
    defaultSelectedInterchangeId = null,
    className,
  } = props;

  const [selectedId, setSelectedId] = React.useState<string | null>(
    defaultSelectedInterchangeId,
  );

  const interchanges = React.useMemo(
    () =>
      buildMetroInterchanges({
        lanes,
        steps,
        handoffs,
        costByStepId,
        timePeriod,
      }),
    [lanes, steps, handoffs, costByStepId, timePeriod],
  );

  const laneById = React.useMemo(() => {
    const map = new Map<string, HandoffWorkerLane>();
    for (const lane of lanes) map.set(lane.id, lane);
    return map;
  }, [lanes]);

  const laneIndexById = React.useMemo(() => {
    const map = new Map<string, number>();
    lanes.forEach((lane, idx) => map.set(lane.id, idx));
    return map;
  }, [lanes]);

  const outgoingInterchangeByFromStepId = React.useMemo(() => {
    const map = new Map<string, AgentMetroInterchange>();
    for (const item of interchanges) {
      map.set(item.fromStep.id, item);
    }
    return map;
  }, [interchanges]);

  const selectedInterchange = React.useMemo(
    () => interchanges.find((item) => item.handoff.id === selectedId) ?? null,
    [interchanges, selectedId],
  );

  const triggerRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const detailPanelRef = React.useRef<HTMLDivElement | null>(null);
  const lastSelectedIndexRef = React.useRef<number>(-1);
  const wasOpenRef = React.useRef<boolean>(selectedInterchange !== null);
  const restoreFocusOnCloseRef = React.useRef<boolean>(false);
  const openedByKeyboardRef = React.useRef<boolean>(false);

  const instanceId = React.useId();
  const detailPanelId = `${instanceId}-metro-detail`;
  const detailHeadingId = `${instanceId}-metro-detail-heading`;

  if (selectedInterchange !== null) {
    lastSelectedIndexRef.current = selectedInterchange.index - 1;
  }

  useIsomorphicLayoutEffect(() => {
    const isOpen = selectedInterchange !== null;
    const justClosed = wasOpenRef.current && !isOpen;
    wasOpenRef.current = isOpen;

    if (selectedInterchange !== null) {
      restoreFocusOnCloseRef.current = false;
      const openedByKeyboard = openedByKeyboardRef.current;
      openedByKeyboardRef.current = false;
      const panel = detailPanelRef.current;
      if (!panel || typeof panel.scrollIntoView !== "function") return;
      const doc = panel.ownerDocument;
      const win = doc.defaultView ?? window;
      const viewportHeight =
        doc.documentElement?.clientHeight || win.innerHeight || 0;
      const trigger =
        triggerRefs.current[selectedInterchange.index - 1] ?? null;
      const panelRect = panel.getBoundingClientRect();

      if (
        openedByKeyboard &&
        trigger &&
        getActiveElement(panel) === trigger &&
        typeof trigger.matches === "function" &&
        trigger.matches(":focus-visible")
      ) {
        const triggerRect = trigger.getBoundingClientRect();
        const panelMarginBottom =
          Number.parseFloat(win.getComputedStyle(panel).scrollMarginBottom) || 0;
        const canRevealPanelWithTrigger =
          viewportHeight > 0 &&
          panelRect.height <= viewportHeight &&
          panelRect.bottom +
            panelMarginBottom -
            (triggerRect.top - FOCUS_INDICATOR_MARGIN_PX) <=
            viewportHeight;

        if (canRevealPanelWithTrigger) {
          panel.scrollIntoView({ block: "nearest", inline: "nearest" });
        }

        const nextRect = trigger.getBoundingClientRect();
        if (
          (viewportHeight <= 0 ||
            nextRect.top < FOCUS_INDICATOR_MARGIN_PX ||
            nextRect.bottom > viewportHeight - FOCUS_INDICATOR_MARGIN_PX) &&
          typeof trigger.scrollIntoView === "function"
        ) {
          trigger.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
        return;
      }

      panel.scrollIntoView({
        block:
          viewportHeight > 0 && panelRect.height > viewportHeight
            ? "start"
            : "nearest",
        inline: "nearest",
      });
      return;
    }

    openedByKeyboardRef.current = false;

    if (justClosed && restoreFocusOnCloseRef.current) {
      restoreFocusOnCloseRef.current = false;
      const trigger = triggerRefs.current[lastSelectedIndexRef.current] ?? null;
      if (!trigger) return;
      if (getActiveElement(trigger) !== trigger) {
        trigger.focus();
      }
      if (typeof trigger.scrollIntoView === "function") {
        trigger.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  }, [selectedInterchange?.handoff.id]);

  const closeDetail = () => {
    restoreFocusOnCloseRef.current = true;
    setSelectedId(null);
  };

  const handleToggleInterchange = (
    item: AgentMetroInterchange,
    fromKeyboard: boolean,
  ) => {
    if (selectedInterchange?.handoff.id === item.handoff.id) {
      closeDetail();
      return;
    }
    openedByKeyboardRef.current = fromKeyboard;
    setSelectedId(item.handoff.id);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && selectedInterchange !== null) {
      event.preventDefault();
      event.stopPropagation();
      closeDetail();
    }
  };

  const resolvedHandoffs = interchanges.map((item) => item.handoff);
  const summaryText = formatMetroSummary(steps, resolvedHandoffs);
  const normalizedTitle = normalizeOptionalText(title);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Agent metro map";
  const stationTrack = `minmax(${METRO_STATION_MIN_REM}rem, ${METRO_STATION_UNIT}fr)`;
  const transferTrack = `minmax(${METRO_TRANSFER_MIN_REM}rem, ${METRO_TRANSFER_UNIT}fr)`;
  const desktopGridTemplateColumns =
    steps.length <= 1
      ? `minmax(6rem, 6.25rem) ${stationTrack}`
      : `minmax(6rem, 6.25rem) repeat(${steps.length - 1}, ${stationTrack} ${transferTrack}) ${stationTrack}`;

  return (
    <AgentPieceCard
      piece="agent-metro-map"
      title={normalizedTitle}
      description={description}
      ariaLabel={cardAriaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3 px-4 sm:px-6"
    >
      <div
        data-slot="agent-metro-map"
        onKeyDown={handleKeyDown}
        className="flex min-w-0 flex-col gap-3"
      >
        <div
          data-slot="metro-toolbar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <Badge variant="secondary" data-slot="metro-summary">
            {summaryText}
          </Badge>
          <span
            data-slot="metro-hint"
            className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            Select an interchange to inspect the handoff.
          </span>
        </div>

        <div
          role="group"
          data-slot="metro-map"
          aria-label="Handoff metro map"
          tabIndex={0}
          style={{
            gridTemplateColumns: desktopGridTemplateColumns,
            gridTemplateRows: `repeat(${lanes.length}, 1fr)`,
          }}
          className="flex min-w-0 flex-col gap-2 rounded-lg outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 forced-colors:focus-visible:[outline:2px_solid_Highlight] forced-colors:focus-visible:outline-offset-2 forced-colors:focus-visible:transition-none md:grid md:w-0 md:min-w-full md:items-center md:gap-0 md:overflow-x-auto md:border md:bg-muted/20 md:p-3"
        >
          {lanes.map((lane, laneIdx) => {
            const dotClass =
              LINE_DOT_CLASSES[laneIdx % LINE_DOT_CLASSES.length] ??
              "bg-foreground";
            return (
              <div
                key={lane.id}
                data-slot="metro-line"
                data-lane-id={lane.id}
                style={{ gridColumn: 1, gridRow: laneIdx + 1 }}
                className="hidden min-h-[4.5rem] min-w-0 items-center gap-2 py-2 pr-2 md:flex"
              >
                <span
                  aria-hidden="true"
                  className={cn("size-2.5 shrink-0 rounded-full", dotClass)}
                />
                <span className="flex min-w-0 flex-col">
                  <span
                    data-slot="metro-line-label"
                    className="min-w-0 [overflow-wrap:anywhere] text-xs font-semibold text-foreground"
                  >
                    {lane.label}
                  </span>
                  {lane.role ? (
                    <span
                      data-slot="metro-line-role"
                      className="min-w-0 [overflow-wrap:anywhere] text-[11px] text-muted-foreground"
                    >
                      {lane.role}
                    </span>
                  ) : null}
                </span>
              </div>
            );
          })}

          <MetroTracksSvg
            laneCount={lanes.length}
            stepCount={steps.length}
            interchanges={interchanges}
            selectedInterchangeId={selectedInterchange?.handoff.id ?? null}
          />

          {steps.map((step, stepIdx) => {
            const lane = laneById.get(step.laneId);
            const laneIdx = laneIndexById.get(step.laneId);
            const outgoing = outgoingInterchangeByFromStepId.get(step.id);
            const isFailed = step.status === "failed";
            const isHighlighted =
              selectedInterchange?.fromStep.id === step.id ||
              selectedInterchange?.toStep.id === step.id;

            return (
              <React.Fragment key={step.id}>
                <div
                  data-slot="metro-phone-station"
                  data-step-id={step.id}
                  data-lane-id={step.laneId}
                  data-status={step.status}
                  className={cn(
                    "flex min-w-0 flex-col gap-1 rounded-lg border bg-card px-3 py-2.5 md:hidden",
                    isFailed
                      ? "border-l-[3px] border-l-destructive bg-destructive/5"
                      : "border-l-[3px] border-l-secondary-foreground/40",
                  )}
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                      <span
                        data-slot="metro-phone-station-id"
                        className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                      >
                        {step.id}
                      </span>
                      {lane ? (
                        <Badge
                          variant="outline"
                          size="compact"
                          data-slot="metro-phone-station-lane"
                        >
                          {lane.label}
                        </Badge>
                      ) : null}
                    </span>
                    <AgentStatusBadge
                      status={step.status}
                      label={step.statusLabel}
                      slot="metro-phone-station-status"
                      size="compact"
                    />
                  </div>
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span
                      data-slot="metro-phone-station-label"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-foreground"
                    >
                      {step.label}
                    </span>
                    <span
                      data-slot="metro-phone-station-window"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                    >
                      {step.window}
                    </span>
                  </div>
                </div>

                {laneIdx !== undefined ? (
                  <div
                    data-slot="metro-station"
                    data-step-id={step.id}
                    data-lane-id={step.laneId}
                    data-status={step.status}
                    style={{
                      gridColumn: stepIdx * 2 + 2,
                      gridRow: laneIdx + 1,
                    }}
                    className="relative z-10 hidden min-w-0 items-center justify-center px-0.5 py-1.5 md:flex"
                  >
                    <div
                      className={cn(
                        "flex min-w-0 max-w-full flex-col items-center gap-0.5 rounded-md border bg-card px-1.5 py-1 text-center shadow-xs",
                        isFailed
                          ? "border-destructive/60 bg-destructive/5"
                          : "border-border",
                        isHighlighted && "ring-2 ring-primary/60",
                      )}
                    >
                      <span className="flex min-w-0 max-w-full items-center gap-1">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-2 shrink-0 rounded-full border-2 bg-card",
                            isFailed
                              ? "border-destructive"
                              : "border-foreground",
                          )}
                        />
                        <span
                          data-slot="metro-station-id"
                          className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                        >
                          {step.id}
                        </span>
                      </span>
                      <span
                        data-slot="metro-station-label"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs leading-tight text-muted-foreground"
                      >
                        {step.label}
                      </span>
                      {isFailed || step.statusLabel ? (
                        <AgentStatusBadge
                          status={step.status}
                          label={step.statusLabel}
                          slot="metro-station-status"
                          size="compact"
                        />
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {outgoing ? (
                  (() => {
                    const isSelected =
                      selectedInterchange?.handoff.id === outgoing.handoff.id;
                    const isSendBack = outgoing.handoff.kind === "send-back";
                    const routeLabel = formatHandoffRoute(outgoing.handoff);
                    const minRow =
                      Math.min(outgoing.fromLaneIndex, outgoing.toLaneIndex) + 1;
                    const maxRow =
                      Math.max(outgoing.fromLaneIndex, outgoing.toLaneIndex) + 2;

                    return (
                      <div
                        data-slot="metro-interchange-item"
                        data-interchange-index={outgoing.index}
                        data-interchange-id={outgoing.handoff.id}
                        style={{
                          gridColumn: outgoing.fromStepIndex * 2 + 3,
                          gridRow: `${minRow} / ${maxRow}`,
                        }}
                        className="min-w-0 md:relative md:z-20 md:flex md:items-center md:justify-center"
                      >
                        <Button
                          ref={(el) => {
                            triggerRefs.current[outgoing.index - 1] = el;
                          }}
                          type="button"
                          variant={isSelected ? "secondary" : "outline"}
                          aria-label={`Interchange ${outgoing.index}: ${routeLabel}, ${formatHandoffKindLabel(outgoing.handoff.kind)}, ${outgoing.fromLane.label} to ${outgoing.toLane.label}`}
                          data-metro-interchange={String(outgoing.index)}
                          data-interchange-id={outgoing.handoff.id}
                          data-handoff-kind={outgoing.handoff.kind}
                          data-selected={isSelected ? "true" : "false"}
                          aria-expanded={isSelected}
                          aria-controls={isSelected ? detailPanelId : undefined}
                          onClick={(event) =>
                            handleToggleInterchange(outgoing, event.detail === 0)
                          }
                          className={cn(
                            "h-auto! min-h-11 w-full min-w-0 max-w-full shrink scroll-my-3 cursor-pointer flex-col items-start! justify-between! gap-1.5 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere] md:h-11! md:w-11! md:min-w-11 md:items-center! md:justify-center! md:gap-0 md:rounded-full! md:px-0! md:py-0! md:text-center",
                            isSelected
                              ? isSendBack
                                ? "border border-destructive bg-destructive/15! md:border-2 md:bg-destructive! md:text-white!"
                                : "border border-primary bg-accent/60! md:border-2 md:bg-accent!"
                              : isSendBack
                                ? "border-destructive/50 bg-destructive/5! hover:bg-destructive/10! md:border-2 md:border-destructive md:bg-card! md:text-destructive md:hover:bg-destructive/10!"
                                : undefined,
                          )}
                        >
                          <span
                            aria-hidden="true"
                            data-slot="metro-interchange-node"
                            className="hidden md:flex md:flex-col md:items-center md:justify-center md:leading-none"
                          >
                            <span className="font-mono text-xs font-semibold">
                              {outgoing.index}
                            </span>
                            <span className="text-[11px] font-semibold">
                              {isSendBack ? "↩" : "→"}
                            </span>
                          </span>

                          <span className="flex w-full min-w-0 flex-col items-start gap-1.5 md:hidden">
                            <span className="flex w-full min-w-0 flex-wrap items-center justify-between gap-1.5">
                              <span
                                data-slot="metro-interchange-number"
                                className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                              >
                                {`Interchange ${outgoing.index}`}
                              </span>
                              <InterchangeKindBadge
                                kind={outgoing.handoff.kind}
                                slot="metro-interchange-kind"
                              />
                            </span>
                            <span
                              data-slot="metro-interchange-route"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                            >
                              {routeLabel}
                            </span>
                            <span
                              data-slot="metro-interchange-participants"
                              className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-normal text-muted-foreground"
                            >
                              {`${outgoing.fromLane.label} → ${outgoing.toLane.label}`}
                            </span>
                          </span>
                        </Button>
                      </div>
                    );
                  })()
                ) : null}
              </React.Fragment>
            );
          })}
        </div>

        {interchanges.length === 0 ? (
          <p
            data-slot="metro-empty"
            className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            No handoff interchanges recorded.
          </p>
        ) : null}

        <Collapsible
          open={selectedInterchange !== null}
          onOpenChange={(open) => {
            if (!open) closeDetail();
          }}
        >
          <CollapsibleContent>
            {selectedInterchange ? (
              <div
                ref={detailPanelRef}
                id={detailPanelId}
                role="region"
                aria-labelledby={detailHeadingId}
                data-slot="metro-detail"
                data-interchange-id={selectedInterchange.handoff.id}
                data-interchange-index={selectedInterchange.index}
                data-handoff-kind={selectedInterchange.handoff.kind}
                className={cn(
                  "min-w-0 scroll-my-3 space-y-2.5 rounded-lg border p-3.5 text-sm sm:p-4",
                  selectedInterchange.handoff.kind === "send-back"
                    ? "border-destructive/40 bg-destructive/5"
                    : "border-border bg-muted/30",
                )}
              >
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 max-w-full space-y-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span
                        id={detailHeadingId}
                        data-slot="metro-detail-heading"
                        className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                      >
                        {`Interchange ${selectedInterchange.index} · ${formatHandoffRoute(selectedInterchange.handoff)}`}
                      </span>
                      <InterchangeKindBadge
                        kind={selectedInterchange.handoff.kind}
                        slot="metro-detail-kind"
                      />
                    </div>
                    <p
                      data-slot="metro-detail-action"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                    >
                      {selectedInterchange.actionSummary}
                    </p>
                  </div>

                  <CollapsibleTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      data-metro-detail-close=""
                      className="h-auto! min-h-11 min-w-11 shrink cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                    >
                      Close
                    </Button>
                  </CollapsibleTrigger>
                </div>

                {selectedInterchange.reason !== undefined ? (
                  <p
                    data-slot="metro-detail-reason"
                    className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-foreground"
                  >
                    {selectedInterchange.reason}
                  </p>
                ) : (
                  <p
                    data-slot="metro-detail-reason-missing"
                    className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                  >
                    {UNRECORDED_REASON_TEXT}
                  </p>
                )}

                <dl
                  data-slot="metro-detail-meta"
                  className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-2 border-t border-border/80 pt-2.5 sm:grid-cols-2"
                >
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Time
                    </dt>{" "}
                    <dd
                      data-slot="metro-detail-time"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground"
                    >
                      {selectedInterchange.at ?? UNRECORDED_TIME_TEXT}
                    </dd>
                  </div>

                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Run cost
                    </dt>{" "}
                    <dd
                      data-slot="metro-detail-cost"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground"
                    >
                      {selectedInterchange.runCost ?? UNRECORDED_COST_TEXT}
                    </dd>
                  </div>
                </dl>

                <p
                  data-slot="metro-detail-hint"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  Press Escape to close
                </p>
              </div>
            ) : null}
          </CollapsibleContent>
        </Collapsible>
      </div>
    </AgentPieceCard>
  );
}
