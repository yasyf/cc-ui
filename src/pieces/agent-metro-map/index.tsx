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

export interface AgentMetroStep extends HandoffStep {
  cost?: string;
  at?: string;
}

export interface AgentMetroInterchange {
  index: number;
  handoff: ResolvedHandoffLink;
  fromStep: AgentMetroStep;
  toStep: AgentMetroStep;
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
  steps: readonly AgentMetroStep[];
  handoffs?: readonly HandoffLink[];
  costByStepId?: Readonly<Record<string, string>>;
  timePeriod?: string;
  selectedInterchangeId?: string | null;
  defaultSelectedInterchangeId?: string | null;
  onSelectInterchange?: (interchange: AgentMetroInterchange | null) => void;
  className?: string;
}

const VALID_AGENT_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const BARE_CLOCK_RE = /^\d{1,2}:\d{2}$/;

const DESKTOP_INTERCHANGE_GRID_CLASS: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

const LINE_DOT_CLASSES: readonly string[] = [
  "bg-foreground",
  "bg-muted-foreground",
  "border-2 border-foreground bg-card",
  "border-2 border-muted-foreground bg-secondary",
];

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
  step: Pick<AgentMetroStep, "window" | "at">,
  timePeriod?: string,
): string | undefined {
  const explicitAt = normalizeOptionalText(step.at);
  const raw =
    explicitAt ??
    normalizeOptionalText(parseStepWindowBounds(step.window).end);
  if (!raw) return undefined;
  const period = normalizeOptionalText(timePeriod);
  if (period && BARE_CLOCK_RE.test(raw)) {
    return `${raw} ${period}`;
  }
  return raw;
}

export function resolveStepCost(
  step: Pick<AgentMetroStep, "id" | "cost">,
  costByStepId?: Readonly<Record<string, string>>,
): string | undefined {
  const direct = normalizeOptionalText(step.cost);
  if (direct !== undefined) return direct;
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

export function validateAgentMetroMapProps(
  props: Pick<
    AgentMetroMapProps,
    "lanes" | "steps" | "handoffs" | "costByStepId" | "timePeriod"
  >,
): void {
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
    if (step.cost !== undefined && typeof step.cost !== "string") {
      throw new TypeError(`Metro station "${step.id}" cost must be a string`);
    }
    if (step.at !== undefined && typeof step.at !== "string") {
      throw new TypeError(`Metro station "${step.id}" at must be a string`);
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
}

export function buildMetroInterchanges(
  input: Pick<
    AgentMetroMapProps,
    "lanes" | "steps" | "handoffs" | "costByStepId" | "timePeriod"
  >,
): AgentMetroInterchange[] {
  validateAgentMetroMapProps(input);

  const laneById = new Map<string, HandoffWorkerLane>();
  const laneIndexById = new Map<string, number>();
  input.lanes.forEach((lane, idx) => {
    laneById.set(lane.id, lane);
    laneIndexById.set(lane.id, idx);
  });

  const stepById = new Map<string, AgentMetroStep>();
  const stepIndexById = new Map<string, number>();
  input.steps.forEach((step, idx) => {
    stepById.set(step.id, step);
    stepIndexById.set(step.id, idx);
  });

  const resolvedHandoffs = resolveChronologicalHandoffs(
    input.steps,
    input.handoffs,
  );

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
  const rowUnit = 64;
  const colUnit = 100;
  const width = Math.max(1, stepCount) * colUnit;
  const height = Math.max(1, laneCount) * rowUnit;

  return (
    <svg
      aria-hidden="true"
      data-slot="metro-tracks-svg"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      fill="none"
      style={{
        gridColumn: `2 / ${stepCount + 2}`,
        gridRow: `1 / ${laneCount + 1}`,
      }}
      className="pointer-events-none h-full w-full self-stretch"
    >
      {Array.from({ length: laneCount }, (_, laneIdx) => {
        const y = laneIdx * rowUnit + rowUnit / 2;
        return (
          <line
            key={`rail-${laneIdx}`}
            x1={20}
            y1={y}
            x2={width - 20}
            y2={y}
            stroke="var(--border)"
            strokeWidth="3"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}

      {interchanges.map((item) => {
        const x1 = item.fromStepIndex * colUnit + colUnit / 2;
        const y1 = item.fromLaneIndex * rowUnit + rowUnit / 2;
        const x2 = item.toStepIndex * colUnit + colUnit / 2;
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
    selectedInterchangeId,
    defaultSelectedInterchangeId = null,
    onSelectInterchange,
    className,
  } = props;

  validateAgentMetroMapProps(props);

  const isControlled = selectedInterchangeId !== undefined;
  const [uncontrolledSelectedId, setUncontrolledSelectedId] = React.useState<
    string | null
  >(defaultSelectedInterchangeId);
  const activeSelectedId = isControlled
    ? selectedInterchangeId
    : uncontrolledSelectedId;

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
    () =>
      interchanges.find((item) => item.handoff.id === activeSelectedId) ?? null,
    [interchanges, activeSelectedId],
  );

  const triggerRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const detailPanelRef = React.useRef<HTMLDivElement | null>(null);
  const lastSelectedIndexRef = React.useRef<number>(-1);
  const wasOpenRef = React.useRef<boolean>(selectedInterchange !== null);
  const restoreFocusOnCloseRef = React.useRef<boolean>(false);

  const instanceId = React.useId();
  const detailPanelId = `${instanceId}-metro-detail`;
  const detailHeadingId = `${instanceId}-metro-detail-heading`;

  if (selectedInterchange !== null) {
    lastSelectedIndexRef.current = selectedInterchange.index - 1;
  }

  if (wasOpenRef.current && selectedInterchange === null) {
    const lastTrigger =
      triggerRefs.current[lastSelectedIndexRef.current] ?? null;
    const active = getActiveElement(detailPanelRef.current ?? lastTrigger);
    restoreFocusOnCloseRef.current =
      restoreFocusOnCloseRef.current ||
      Boolean(
        active &&
          (detailPanelRef.current?.contains(active) || active === lastTrigger),
      );
  }

  useIsomorphicLayoutEffect(() => {
    const isOpen = selectedInterchange !== null;
    const justClosed = wasOpenRef.current && !isOpen;
    wasOpenRef.current = isOpen;

    if (isOpen) {
      restoreFocusOnCloseRef.current = false;
      const panel = detailPanelRef.current;
      if (!panel || typeof panel.scrollIntoView !== "function") return;
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight;
      panel.scrollIntoView({
        block:
          panel.getBoundingClientRect().height > viewportHeight
            ? "start"
            : "nearest",
        inline: "nearest",
      });
      return;
    }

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

  const commitSelection = (next: AgentMetroInterchange | null) => {
    const nextId = next?.handoff.id ?? null;
    if (!isControlled) {
      setUncontrolledSelectedId(nextId);
    }
    if (nextId !== activeSelectedId) {
      onSelectInterchange?.(next);
    }
  };

  const handleToggleInterchange = (item: AgentMetroInterchange) => {
    if (selectedInterchange?.handoff.id === item.handoff.id) {
      restoreFocusOnCloseRef.current = true;
      commitSelection(null);
      return;
    }
    commitSelection(item);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && selectedInterchange !== null) {
      event.preventDefault();
      event.stopPropagation();
      restoreFocusOnCloseRef.current = true;
      commitSelection(null);
    }
  };

  const resolvedHandoffs = interchanges.map((item) => item.handoff);
  const summaryText = formatMetroSummary(steps, resolvedHandoffs);
  const normalizedTitle = normalizeOptionalText(title);
  const cardAriaLabel =
    normalizeOptionalText(ariaLabel) ?? normalizedTitle ?? "Agent metro map";
  const desktopInterchangeGridClass =
    DESKTOP_INTERCHANGE_GRID_CLASS[interchanges.length] ?? "md:grid-cols-4";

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
          data-slot="metro-map-desktop"
          aria-label="Desktop transit map"
          className="hidden min-w-0 flex-col gap-2 rounded-lg border bg-muted/20 p-3 md:flex"
        >
          <div
            data-slot="metro-map-grid"
            className="grid min-w-0 items-center"
            style={{
              gridTemplateColumns: `minmax(6.5rem, 7.5rem) repeat(${steps.length}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${lanes.length}, 1fr)`,
            }}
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
                  className="flex min-h-[4.5rem] min-w-0 items-center gap-2 py-2 pr-2"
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
              const laneIdx = laneIndexById.get(step.laneId);
              if (laneIdx === undefined) return null;
              const isFailed = step.status === "failed";
              const isHighlighted =
                selectedInterchange?.fromStep.id === step.id ||
                selectedInterchange?.toStep.id === step.id;

              return (
                <div
                  key={step.id}
                  data-slot="metro-station"
                  data-step-id={step.id}
                  data-lane-id={step.laneId}
                  data-status={step.status}
                  style={{
                    gridColumn: stepIdx + 2,
                    gridRow: laneIdx + 1,
                  }}
                  className="relative z-10 flex min-w-0 items-center justify-center px-1 py-1.5"
                >
                  <div
                    className={cn(
                      "flex min-w-0 max-w-full flex-col items-center gap-0.5 rounded-md border bg-card px-2 py-1 text-center shadow-xs",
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
                          isFailed ? "border-destructive" : "border-foreground",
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
              );
            })}
          </div>
        </div>

        <ol
          aria-label="Handoff interchanges"
          data-slot="metro-list"
          className={cn(
            "m-0 flex min-w-0 list-none flex-col gap-2 p-0",
            interchanges.length > 0 && "md:grid md:gap-2",
            interchanges.length > 0 && desktopInterchangeGridClass,
          )}
        >
          {steps.map((step) => {
            const lane = laneById.get(step.laneId);
            const outgoing = outgoingInterchangeByFromStepId.get(step.id);
            const isFailed = step.status === "failed";

            return (
              <React.Fragment key={step.id}>
                <li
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
                </li>

                {outgoing ? (
                  <li
                    data-slot="metro-interchange-item"
                    data-interchange-index={outgoing.index}
                    data-interchange-id={outgoing.handoff.id}
                    className="min-w-0"
                  >
                    {(() => {
                      const isSelected =
                        selectedInterchange?.handoff.id === outgoing.handoff.id;
                      const isSendBack = outgoing.handoff.kind === "send-back";
                      const routeLabel = formatHandoffRoute(outgoing.handoff);

                      return (
                        <Button
                          ref={(el) => {
                            triggerRefs.current[outgoing.index - 1] = el;
                          }}
                          type="button"
                          variant={isSelected ? "secondary" : "outline"}
                          data-metro-interchange={String(outgoing.index)}
                          data-interchange-id={outgoing.handoff.id}
                          data-handoff-kind={outgoing.handoff.kind}
                          data-selected={isSelected ? "true" : "false"}
                          aria-expanded={isSelected}
                          aria-controls={isSelected ? detailPanelId : undefined}
                          onClick={() => handleToggleInterchange(outgoing)}
                          className={cn(
                            "h-auto! min-h-11 w-full min-w-0 max-w-full shrink scroll-my-3 cursor-pointer flex-col items-start! justify-between! gap-1.5 px-3! py-2.5! text-left whitespace-normal! [overflow-wrap:anywhere]",
                            isSendBack &&
                              "border-destructive/50 bg-destructive/5! hover:bg-destructive/10!",
                            isSelected && "border-primary bg-accent/60!",
                          )}
                        >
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
                        </Button>
                      );
                    })()}
                  </li>
                ) : null}
              </React.Fragment>
            );
          })}
        </ol>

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
            if (!open) {
              restoreFocusOnCloseRef.current = true;
              commitSelection(null);
            }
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

                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <dt className="text-xs font-medium text-muted-foreground">
                      From run
                    </dt>{" "}
                    <dd
                      data-slot="metro-detail-from"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-foreground"
                    >
                      {`${selectedInterchange.fromStep.id} · ${selectedInterchange.fromLane.label} (${selectedInterchange.fromStep.label})`}
                    </dd>
                  </div>

                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <dt className="text-xs font-medium text-muted-foreground">
                      To run
                    </dt>{" "}
                    <dd
                      data-slot="metro-detail-to"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-foreground"
                    >
                      {`${selectedInterchange.toStep.id} · ${selectedInterchange.toLane.label} (${selectedInterchange.toStep.label})`}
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
