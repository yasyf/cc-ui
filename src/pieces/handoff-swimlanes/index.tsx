import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  AGENT_STATUS,
  AgentChevron,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export type HandoffStepStatus = AgentStatus;
export type HandoffKind = "handoff" | "send-back";

export interface HandoffWorkerLane {
  id: string;
  label: string;
  role?: string;
}

export interface HandoffStep {
  id: string;
  laneId: string;
  label: string;
  window: string;
  status: HandoffStepStatus;
  statusLabel?: string;
  note?: string;
}

export interface HandoffLink {
  id?: string;
  fromStepId: string;
  toStepId: string;
  kind?: HandoffKind;
  label?: string;
  reason?: string;
}

export interface ResolvedHandoffLink {
  id: string;
  fromStepId: string;
  toStepId: string;
  kind: HandoffKind;
  label?: string;
  reason?: string;
}

export interface HandoffDecision {
  id: string;
  label?: string;
  action: string;
  file: string;
  at?: string;
  status?: AgentStatus;
  summary?: string;
  approved?: boolean;
}

export interface HandoffSwimlanesSummary {
  stepCount: number;
  handoffCount: number;
  sendBackCount: number;
}

export interface HandoffSwimlanesProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  lanes: readonly HandoffWorkerLane[];
  steps: readonly HandoffStep[];
  handoffs?: readonly HandoffLink[];
  decision: HandoffDecision;
  decisionOpen?: boolean;
  defaultDecisionOpen?: boolean;
  onDecisionOpenChange?: (open: boolean) => void;
  onApprove?: (decision: HandoffDecision) => void;
  className?: string;
}

const VALID_AGENT_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));

const DESKTOP_LANE_GRID_CLASS: Record<number, string> = {
  1: "md:grid-cols-1",
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
  5: "md:grid-cols-5",
  6: "md:grid-cols-6",
};

const STEP_ACCENT_CLASS: Record<AgentStatus, string> = {
  done: "border-l-[3px] border-l-secondary-foreground/40",
  running: "border-l-[3px] border-l-primary",
  working: "border-l-[3px] border-l-primary",
  failed: "border-l-[3px] border-l-destructive bg-destructive/5",
  waiting: "border-l-[3px] border-l-muted-foreground/50",
  idle: "border-l-[3px] border-l-border",
  queued: "border-l-[3px] border-l-border",
  blocked: "border-l-[3px] border-l-muted-foreground/50",
  stopped: "border-l-[3px] border-l-muted-foreground/50",
};

export function formatDecisionLabel(
  decision: Pick<HandoffDecision, "label" | "action" | "file">,
): string {
  if (decision.label && decision.label.trim().length > 0) {
    return decision.label.trim();
  }
  return `${decision.action.trim()} · ${decision.file.trim()}`;
}

interface ResolvedDecisionState {
  status: AgentStatus;
  label: string;
  buttonLabel: string;
  canApprove: boolean;
}

function normalizeOptionalText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function resolveDecisionState(decision: HandoffDecision): ResolvedDecisionState {
  if (
    decision.status !== undefined &&
    !VALID_AGENT_STATUSES.has(decision.status)
  ) {
    throw new TypeError(
      `Decision "${decision.id}" has invalid status "${String(decision.status)}"`,
    );
  }
  if (
    decision.approved !== undefined &&
    typeof decision.approved !== "boolean"
  ) {
    throw new TypeError(
      `Decision "${decision.id}" approved flag must be a boolean`,
    );
  }
  if (decision.approved === true) {
    if (
      decision.status !== undefined &&
      decision.status !== "waiting" &&
      decision.status !== "done"
    ) {
      throw new TypeError(
        `Decision "${decision.id}" cannot be approved with status "${decision.status}"`,
      );
    }
    return {
      status: "done",
      label: "Approved",
      buttonLabel: "Approved",
      canApprove: false,
    };
  }

  const status: AgentStatus = decision.status ?? "waiting";
  if (status === "waiting") {
    return {
      status: "waiting",
      label: "Pending approval",
      buttonLabel: "Approve",
      canApprove: true,
    };
  }
  if (status === "done") {
    if (decision.approved === false) {
      throw new TypeError(
        `Decision "${decision.id}" cannot have approved=false with status "done"`,
      );
    }
    return {
      status: "done",
      label: "Approved",
      buttonLabel: "Approved",
      canApprove: false,
    };
  }

  const label = AGENT_STATUS[status].label;
  return {
    status,
    label,
    buttonLabel: label,
    canApprove: false,
  };
}

export function resolveChronologicalHandoffs(
  steps: readonly HandoffStep[],
  handoffs?: readonly HandoffLink[],
): ResolvedHandoffLink[] {
  const stepIndexById = new Map<string, number>();
  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i];
    if (!step || typeof step.id !== "string" || step.id.trim().length === 0) {
      throw new TypeError("Each handoff step requires a non-empty id");
    }
    if (stepIndexById.has(step.id)) {
      throw new TypeError(`Duplicate handoff step id "${step.id}"`);
    }
    stepIndexById.set(step.id, i);
  }

  if (handoffs === undefined) {
    const inferred: ResolvedHandoffLink[] = [];
    for (let i = 1; i < steps.length; i += 1) {
      const prev = steps[i - 1];
      const curr = steps[i];
      if (!prev || !curr) continue;
      const kind: HandoffKind =
        prev.status === "failed" ? "send-back" : "handoff";
      const reason = kind === "send-back" ? prev.note : undefined;
      inferred.push({
        id: JSON.stringify([prev.id, curr.id]),
        fromStepId: prev.id,
        toStepId: curr.id,
        kind,
        label: undefined,
        reason,
      });
    }
    return inferred;
  }

  if (!Array.isArray(handoffs)) {
    throw new TypeError("HandoffSwimlanes handoffs must be an array when provided");
  }

  const byToIndex = new Map<number, ResolvedHandoffLink>();
  for (const link of handoffs) {
    if (!link || typeof link !== "object") {
      throw new TypeError("Each handoff link must be an object");
    }
    if (typeof link.fromStepId !== "string") {
      throw new TypeError(
        `Handoff link references invalid fromStepId "${String(link.fromStepId)}"`,
      );
    }
    if (typeof link.toStepId !== "string") {
      throw new TypeError(
        `Handoff link references invalid toStepId "${String(link.toStepId)}"`,
      );
    }
    const fromIndex = stepIndexById.get(link.fromStepId);
    if (fromIndex === undefined) {
      throw new TypeError(
        `Handoff link references unknown fromStepId "${link.fromStepId}"`,
      );
    }
    const toIndex = stepIndexById.get(link.toStepId);
    if (toIndex === undefined) {
      throw new TypeError(
        `Handoff link references unknown toStepId "${link.toStepId}"`,
      );
    }
    if (toIndex !== fromIndex + 1) {
      throw new TypeError(
        `Handoff link "${link.fromStepId}" -> "${link.toStepId}" must connect consecutive steps`,
      );
    }
    if (byToIndex.has(toIndex)) {
      throw new TypeError(
        `Duplicate handoff link from "${link.fromStepId}" to "${link.toStepId}"`,
      );
    }
    if (
      link.kind !== undefined &&
      link.kind !== "handoff" &&
      link.kind !== "send-back"
    ) {
      throw new TypeError(
        `Handoff link "${link.fromStepId}" -> "${link.toStepId}" has invalid kind "${String(link.kind)}"`,
      );
    }
    if (
      link.id !== undefined &&
      (typeof link.id !== "string" || link.id.trim().length === 0)
    ) {
      throw new TypeError(
        `Handoff link "${link.fromStepId}" -> "${link.toStepId}" requires a non-empty id when provided`,
      );
    }
    if (link.label !== undefined && typeof link.label !== "string") {
      throw new TypeError(
        `Handoff link "${link.fromStepId}" -> "${link.toStepId}" label must be a string`,
      );
    }
    if (link.reason !== undefined && typeof link.reason !== "string") {
      throw new TypeError(
        `Handoff link "${link.fromStepId}" -> "${link.toStepId}" reason must be a string`,
      );
    }

    const prev = steps[fromIndex];
    const curr = steps[toIndex];
    if (!prev || !curr) continue;
    const kind: HandoffKind =
      link.kind ?? (prev.status === "failed" ? "send-back" : "handoff");
    const reason =
      link.reason ?? (kind === "send-back" ? prev.note : undefined);
    byToIndex.set(toIndex, {
      id: link.id?.trim() ?? JSON.stringify([prev.id, curr.id]),
      fromStepId: prev.id,
      toStepId: curr.id,
      kind,
      label: normalizeOptionalText(link.label),
      reason,
    });
  }

  const resolved: ResolvedHandoffLink[] = [];
  for (let i = 1; i < steps.length; i += 1) {
    const link = byToIndex.get(i);
    if (link) resolved.push(link);
  }
  return resolved;
}

export function summarizeHandoffs(
  steps: readonly HandoffStep[],
  handoffs: readonly ResolvedHandoffLink[],
): HandoffSwimlanesSummary {
  let sendBackCount = 0;
  for (const link of handoffs) {
    if (link.kind === "send-back") sendBackCount += 1;
  }
  return {
    stepCount: steps.length,
    handoffCount: handoffs.length,
    sendBackCount,
  };
}

export function formatHandoffsSummary(
  steps: readonly HandoffStep[],
  handoffs: readonly ResolvedHandoffLink[],
): string {
  const summary = summarizeHandoffs(steps, handoffs);
  const parts = [
    `${summary.stepCount} ${summary.stepCount === 1 ? "step" : "steps"}`,
    `${summary.handoffCount} ${summary.handoffCount === 1 ? "handoff" : "handoffs"}`,
  ];
  if (summary.sendBackCount > 0) {
    parts.push(
      `${summary.sendBackCount} ${summary.sendBackCount === 1 ? "send-back" : "send-backs"}`,
    );
  }
  return parts.join(" · ");
}

export function validateHandoffSwimlanesProps(
  props: HandoffSwimlanesProps,
): void {
  if (!props || typeof props !== "object") {
    throw new TypeError("HandoffSwimlanes requires a props object");
  }
  if (!Array.isArray(props.lanes) || props.lanes.length === 0) {
    throw new TypeError("HandoffSwimlanes requires a non-empty lanes array");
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
    throw new TypeError("HandoffSwimlanes requires a non-empty steps array");
  }
  const stepIds = new Set<string>();
  for (const step of props.steps) {
    if (!step || typeof step.id !== "string" || step.id.trim().length === 0) {
      throw new TypeError("Each handoff step requires a non-empty id");
    }
    if (stepIds.has(step.id)) {
      throw new TypeError(`Duplicate handoff step id "${step.id}"`);
    }
    stepIds.add(step.id);
    if (!laneIds.has(step.laneId)) {
      throw new TypeError(
        `Handoff step "${step.id}" references unknown laneId "${String(step.laneId)}"`,
      );
    }
    if (typeof step.label !== "string" || step.label.trim().length === 0) {
      throw new TypeError(`Handoff step "${step.id}" requires a non-empty label`);
    }
    if (typeof step.window !== "string" || step.window.trim().length === 0) {
      throw new TypeError(`Handoff step "${step.id}" requires a non-empty window`);
    }
    if (!VALID_AGENT_STATUSES.has(step.status)) {
      throw new TypeError(
        `Handoff step "${step.id}" has invalid status "${String(step.status)}"`,
      );
    }
  }

  resolveChronologicalHandoffs(props.steps, props.handoffs);

  if (
    !props.decision ||
    typeof props.decision !== "object" ||
    typeof props.decision.id !== "string" ||
    props.decision.id.trim().length === 0
  ) {
    throw new TypeError("HandoffSwimlanes requires decision.id");
  }
  if (
    typeof props.decision.action !== "string" ||
    props.decision.action.trim().length === 0
  ) {
    throw new TypeError("HandoffSwimlanes requires a non-empty decision.action");
  }
  if (
    typeof props.decision.file !== "string" ||
    props.decision.file.trim().length === 0
  ) {
    throw new TypeError("HandoffSwimlanes requires a non-empty decision.file");
  }
  resolveDecisionState(props.decision);
}

function SwimlaneConnectorSvg({
  laneCount,
  fromCol,
  toCol,
  isSendBack,
}: {
  laneCount: number;
  fromCol: number;
  toCol: number;
  isSendBack: boolean;
}) {
  const safeCols = Math.max(1, laneCount);
  const width = safeCols * 100;
  const fromX = fromCol * 100 + 50;
  const toX = toCol * 100 + 50;
  const midY = 14;
  const endY = 26;
  const strokeColor = isSendBack
    ? "var(--destructive)"
    : "var(--muted-foreground)";

  return (
    <svg
      aria-hidden="true"
      data-slot="handoff-connector-svg"
      viewBox={`0 0 ${width} 30`}
      preserveAspectRatio="none"
      fill="none"
      className="hidden h-7 w-full md:block"
    >
      <path
        d={`M ${fromX} 0 L ${fromX} ${midY} L ${toX} ${midY} L ${toX} ${endY}`}
        stroke={strokeColor}
        strokeWidth="2"
        strokeDasharray={isSendBack ? "6 4" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M ${toX - 5} ${endY - 5} L ${toX} ${endY + 1} L ${toX + 5} ${endY - 5}`}
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function DecisionDiamondGlyph() {
  return (
    <svg
      aria-hidden="true"
      data-slot="handoff-decision-diamond"
      viewBox="0 0 32 32"
      fill="none"
      className="size-8 shrink-0 text-foreground"
    >
      <polygon
        points="16,2 30,16 16,30 2,16"
        fill="var(--card)"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="3" fill="currentColor" />
    </svg>
  );
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

function getActiveElement(node: HTMLElement | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if ("activeElement" in root) {
    return (root as Document | ShadowRoot).activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

export function HandoffSwimlanes(props: HandoffSwimlanesProps) {
  const {
    title = "Handoff swimlanes",
    description,
    ariaLabel,
    lanes,
    steps,
    handoffs,
    decision,
    decisionOpen,
    defaultDecisionOpen = false,
    onDecisionOpenChange,
    onApprove,
    className,
  } = props;

  const isControlledOpen = decisionOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState<boolean>(
    defaultDecisionOpen,
  );
  const isPanelOpen = isControlledOpen ? decisionOpen : uncontrolledOpen;

  const decisionTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const decisionPanelRef = React.useRef<HTMLDivElement | null>(null);
  const wasPanelOpenRef = React.useRef<boolean>(isPanelOpen);
  const restoreFocusOnCloseRef = React.useRef<boolean>(false);
  const instanceId = React.useId();
  const panelId = `${instanceId}-decision-panel`;
  const panelHeadingId = `${instanceId}-decision-heading`;

  if (wasPanelOpenRef.current && !isPanelOpen) {
    const active = getActiveElement(
      decisionPanelRef.current ?? decisionTriggerRef.current,
    );
    restoreFocusOnCloseRef.current = Boolean(
      active &&
        (decisionPanelRef.current?.contains(active) ||
          decisionTriggerRef.current === active),
    );
  }

  useIsomorphicLayoutEffect(() => {
    const justOpened = !wasPanelOpenRef.current && isPanelOpen;
    const justClosed = wasPanelOpenRef.current && !isPanelOpen;
    wasPanelOpenRef.current = isPanelOpen;
    if (justOpened) {
      restoreFocusOnCloseRef.current = false;
      const panel = decisionPanelRef.current;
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
      const trigger = decisionTriggerRef.current;
      if (!trigger) return;
      if (getActiveElement(trigger) !== trigger) {
        trigger.focus();
      }
      if (typeof trigger.scrollIntoView === "function") {
        trigger.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  }, [isPanelOpen]);

  validateHandoffSwimlanesProps(props);

  const laneIndexById = new Map<string, number>();
  const laneById = new Map<string, HandoffWorkerLane>();
  lanes.forEach((lane, idx) => {
    laneIndexById.set(lane.id, idx);
    laneById.set(lane.id, lane);
  });

  const resolvedHandoffs = resolveChronologicalHandoffs(steps, handoffs);
  const incomingLinkByToStepId = new Map<string, ResolvedHandoffLink>();
  for (const link of resolvedHandoffs) {
    incomingLinkByToStepId.set(link.toStepId, link);
  }

  const summaryText = formatHandoffsSummary(steps, resolvedHandoffs);
  const decisionState = resolveDecisionState(decision);
  const decisionLabel = formatDecisionLabel(decision);

  const setPanelOpen = (nextOpen: boolean) => {
    if (!isControlledOpen) {
      setUncontrolledOpen(nextOpen);
    }
    if (nextOpen !== isPanelOpen) {
      onDecisionOpenChange?.(nextOpen);
    }
  };

  const handleDecisionKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && isPanelOpen) {
      event.preventDefault();
      event.stopPropagation();
      setPanelOpen(false);
    }
  };

  const handleApprove = () => {
    if (!decisionState.canApprove) return;
    onApprove?.(decision);
  };

  const laneCount = lanes.length;
  const desktopGridClass =
    DESKTOP_LANE_GRID_CLASS[laneCount] ?? "md:grid-cols-1";
  const useMultiColumnDesktop = laneCount > 1 && laneCount <= 6;

  const lastStep = steps[steps.length - 1]!;
  const lastStepCol = laneIndexById.get(lastStep.laneId);
  const lastStepLane = laneById.get(lastStep.laneId);
  if (lastStepCol === undefined || !lastStepLane) {
    throw new TypeError(
      `Handoff step "${lastStep.id}" references unknown laneId "${lastStep.laneId}"`,
    );
  }
  const normalizedAriaLabel = (ariaLabel ?? title)?.trim() || undefined;

  return (
    <Card
      role={normalizedAriaLabel ? "group" : undefined}
      aria-label={normalizedAriaLabel}
      data-piece="handoff-swimlanes"
      className={cn("min-w-0 gap-0! py-4!", className)}
    >
      <CardHeader className="min-w-0 grid-cols-1 gap-x-3 gap-y-1.5 px-4! pb-3 sm:px-6!">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <CardTitle className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug">
            {title}
          </CardTitle>
          <Badge variant="secondary" data-slot="handoff-swimlanes-summary">
            {summaryText}
          </Badge>
        </div>
        {description ? (
          <CardDescription className="min-w-0 [overflow-wrap:anywhere]">
            {description}
          </CardDescription>
        ) : null}
      </CardHeader>

      <CardContent className="flex min-w-0 flex-col gap-3 px-4! sm:px-6!">
        {useMultiColumnDesktop ? (
          <div
            data-slot="handoff-lane-headers"
            className={cn("hidden gap-3 md:grid", desktopGridClass)}
          >
            {lanes.map((lane) => (
              <div
                key={lane.id}
                data-slot="handoff-lane-header"
                data-lane-id={lane.id}
                className="flex min-w-0 flex-wrap items-baseline justify-between gap-1 rounded-md border bg-muted/40 px-3 py-1.5"
              >
                <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs font-semibold uppercase tracking-wide text-foreground">
                  {lane.label}
                </span>
                {lane.role ? (
                  <span className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground">
                    {lane.role}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        <ol
          aria-label="Chronological handoffs"
          data-slot="handoff-swimlanes-steps"
          className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
        >
          {steps.map((step, index) => {
            const lane = laneById.get(step.laneId);
            const stepCol = laneIndexById.get(step.laneId);
            if (!lane || stepCol === undefined) {
              throw new TypeError(
                `Handoff step "${step.id}" references unknown laneId "${step.laneId}"`,
              );
            }
            const incomingLink = incomingLinkByToStepId.get(step.id);
            const prevStep = index > 0 ? steps[index - 1] : undefined;
            const prevLane = prevStep ? laneById.get(prevStep.laneId) : undefined;
            const prevCol = prevStep ? laneIndexById.get(prevStep.laneId) : undefined;
            const isSendBack = incomingLink?.kind === "send-back";
            const showLinkReason = Boolean(
              incomingLink?.reason &&
                incomingLink.reason.trim().length > 0 &&
                incomingLink.reason.trim() !== prevStep?.note?.trim(),
            );

            const stepCard = (
              <div
                data-slot="handoff-step"
                data-step-id={step.id}
                data-lane-id={step.laneId}
                data-status={step.status}
                className={cn(
                  "flex min-w-0 flex-col gap-1.5 rounded-lg border bg-card p-3 shadow-xs",
                  STEP_ACCENT_CLASS[step.status],
                )}
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                    <span
                      data-slot="handoff-step-id"
                      className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs font-semibold text-foreground"
                    >
                      {step.id}
                    </span>
                    <Badge
                      variant="outline"
                      size="compact"
                      data-slot="handoff-step-lane"
                    >
                      {lane.label}
                    </Badge>
                  </span>
                  <AgentStatusBadge
                    status={step.status}
                    label={step.statusLabel}
                    slot="handoff-step-status"
                    size="compact"
                  />
                </div>

                <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <span
                    data-slot="handoff-step-label"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-medium text-foreground"
                  >
                    {step.label}
                  </span>
                  <span
                    data-slot="handoff-step-window"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {step.window}
                  </span>
                </div>

                {step.note ? (
                  <p
                    data-slot="handoff-step-note"
                    className={cn(
                      "m-0 min-w-0 [overflow-wrap:anywhere] text-xs",
                      step.status === "failed"
                        ? "font-medium text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {step.note}
                  </p>
                ) : null}
              </div>
            );

            return (
              <li
                key={step.id}
                data-slot="handoff-step-row"
                data-step-id={step.id}
                className="flex min-w-0 flex-col gap-1.5"
              >
                {incomingLink && prevStep && prevLane && prevCol !== undefined ? (
                  <div
                    data-slot="handoff-link"
                    data-handoff-kind={incomingLink.kind}
                    data-from-step={incomingLink.fromStepId}
                    data-to-step={incomingLink.toStepId}
                    className="flex min-w-0 flex-col gap-1"
                  >
                    {useMultiColumnDesktop ? (
                      <SwimlaneConnectorSvg
                        laneCount={laneCount}
                        fromCol={prevCol}
                        toCol={stepCol}
                        isSendBack={isSendBack}
                      />
                    ) : null}

                    <div
                      className={cn(
                        "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-md px-2.5 py-1 text-xs",
                        isSendBack
                          ? "border border-destructive/40 bg-destructive/5"
                          : "bg-muted/30",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-block h-3.5 border-l-2 md:hidden",
                          isSendBack
                            ? "border-dashed border-destructive"
                            : "border-muted-foreground/50",
                        )}
                      />
                      {isSendBack ? (
                        <AgentStatusBadge
                          status="failed"
                          label={incomingLink.label ?? "Sent back"}
                          slot="handoff-link-badge"
                          size="compact"
                        />
                      ) : incomingLink.label ? (
                        <Badge
                          variant="secondary"
                          size="compact"
                          data-slot="handoff-link-badge"
                        >
                          {incomingLink.label}
                        </Badge>
                      ) : null}
                      <span
                        data-slot="handoff-link-label"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] font-medium text-foreground"
                      >
                        {`${prevStep.id} ${isSendBack ? "↩" : "→"} ${step.id}`}
                        <span className="font-normal text-muted-foreground">
                          {` · ${prevLane.label} to ${lane.label}`}
                        </span>
                      </span>
                      {showLinkReason ? (
                        <span
                          data-slot="handoff-link-reason"
                          className={cn(
                            "min-w-0 max-w-full [overflow-wrap:anywhere]",
                            isSendBack
                              ? "text-destructive"
                              : "text-muted-foreground",
                          )}
                        >
                          {incomingLink.reason}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {useMultiColumnDesktop ? (
                  <div
                    className={cn(
                      "grid min-w-0 grid-cols-1 gap-3",
                      desktopGridClass,
                    )}
                  >
                    {lanes.map((laneEntry, laneIdx) =>
                      laneIdx === stepCol ? (
                        <div key={laneEntry.id} className="min-w-0">
                          {stepCard}
                        </div>
                      ) : (
                        <div
                          key={laneEntry.id}
                          aria-hidden="true"
                          className="hidden md:flex md:items-stretch md:justify-center"
                        >
                          <span className="w-px border-l border-dashed border-border/70" />
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  stepCard
                )}
              </li>
            );
          })}
        </ol>

        <section
          aria-label="Approval gate"
          data-slot="handoff-decision-section"
          onKeyDown={handleDecisionKeyDown}
          className="flex min-w-0 flex-col gap-1.5"
        >
          <div
            data-slot="handoff-decision-link"
            data-from-step={lastStep.id}
            className="flex min-w-0 flex-col gap-1"
          >
            {useMultiColumnDesktop ? (
              <SwimlaneConnectorSvg
                laneCount={laneCount}
                fromCol={lastStepCol}
                toCol={(laneCount - 1) / 2}
                isSendBack={false}
              />
            ) : null}
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-muted/30 px-2.5 py-1 text-xs text-muted-foreground">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 border-l-2 border-muted-foreground/50 md:hidden"
              />
              <span className="min-w-0 max-w-full [overflow-wrap:anywhere]">
                {`${lastStep.id} → Decision · ${lastStepLane.label} to ${decisionState.label}`}
              </span>
            </div>
          </div>

          <Button
            ref={decisionTriggerRef}
            type="button"
            variant="outline"
            data-handoff-decision=""
            data-decision-id={decision.id}
            aria-expanded={isPanelOpen}
            aria-controls={panelId}
            onClick={() => setPanelOpen(!isPanelOpen)}
            className={cn(
              "h-auto! min-h-11 w-full min-w-0 max-w-full shrink scroll-my-3 flex-wrap items-center justify-between! gap-3 rounded-lg border-2 px-3.5! py-3! text-left whitespace-normal! [overflow-wrap:anywhere] cursor-pointer",
              decisionState.status === "failed"
                ? "border-destructive/50 bg-destructive/5!"
                : decisionState.canApprove
                  ? "border-primary/40 bg-muted/40! hover:border-primary/70"
                  : "border-border bg-secondary/40!",
              isPanelOpen && "border-primary bg-accent/50!",
            )}
          >
            <span className="flex min-w-0 max-w-full items-center gap-3">
              <DecisionDiamondGlyph />
              <span className="flex min-w-0 max-w-full flex-col gap-0.5">
                <span
                  data-slot="handoff-decision-label"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                >
                  {decisionLabel}
                </span>
                {decision.at ? (
                  <span
                    data-slot="handoff-decision-time"
                    className="min-w-0 max-w-full [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {decision.at}
                  </span>
                ) : null}
              </span>
            </span>

            <span className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
              <AgentStatusBadge
                status={decisionState.status}
                label={decisionState.label}
                slot="handoff-decision-status"
                size="default"
              />
              <AgentChevron open={isPanelOpen} />
            </span>
          </Button>

          {isPanelOpen ? (
            <div
              ref={decisionPanelRef}
              id={panelId}
              role="region"
              aria-labelledby={panelHeadingId}
              data-slot="handoff-decision-panel"
              className="mt-1 min-w-0 scroll-my-3 rounded-lg border bg-muted/30 p-3.5 sm:p-4"
            >
              <div
                id={panelHeadingId}
                data-slot="handoff-decision-panel-heading"
                className="min-w-0 [overflow-wrap:anywhere] text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                {decisionState.label}
              </div>

              <dl
                data-slot="handoff-decision-details"
                className="m-0 mt-2.5 grid min-w-0 grid-cols-1 gap-x-4 gap-y-2 border-y py-2.5 sm:grid-cols-[minmax(5rem,auto)_1fr]"
              >
                <dt className="min-w-0 text-xs font-medium text-muted-foreground">
                  Action
                </dt>
                <dd
                  data-slot="handoff-decision-action"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                >
                  {decision.action}
                </dd>
                <dt className="min-w-0 text-xs font-medium text-muted-foreground">
                  File
                </dt>
                <dd
                  data-slot="handoff-decision-file"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-sm font-medium text-foreground"
                >
                  {decision.file}
                </dd>
                {decision.at ? (
                  <>
                    <dt className="min-w-0 text-xs font-medium text-muted-foreground">
                      Ready at
                    </dt>
                    <dd
                      data-slot="handoff-decision-panel-time"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
                    >
                      {decision.at}
                    </dd>
                  </>
                ) : null}
              </dl>

              {decision.summary ? (
                <p
                  data-slot="handoff-decision-summary"
                  className="m-0 mt-2.5 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  {decision.summary}
                </p>
              ) : null}

              <div
                data-slot="handoff-decision-actions"
                className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2"
              >
                <Button
                  type="button"
                  variant="default"
                  data-handoff-approve=""
                  aria-disabled={!decisionState.canApprove ? "true" : undefined}
                  onClick={handleApprove}
                  className={cn(
                    "h-auto! min-h-11 w-full min-w-0 max-w-full shrink whitespace-normal! px-4! py-2.5! [overflow-wrap:anywhere] cursor-pointer sm:w-auto sm:min-w-32",
                    !decisionState.canApprove &&
                      "cursor-not-allowed opacity-50 hover:bg-primary",
                  )}
                >
                  {decisionState.buttonLabel}
                </Button>
                <span
                  data-slot="handoff-decision-hint"
                  className="min-w-0 max-w-full [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  Press Escape to close
                </span>
              </div>
            </div>
          ) : null}
        </section>
      </CardContent>
    </Card>
  );
}
