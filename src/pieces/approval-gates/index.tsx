import * as React from "react";
import { cn } from "cn";
import {
  AgentChevron,
  AgentPieceCard,
  Badge,
  type BadgeVariant,
} from "../agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card, CardContent } from "../../shadcn/ui/card.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";

export const DEFAULT_TITLE_TEXT = "Approval gates";
export const EMPTY_GATES_TEXT = "No pending approval gates.";
export const ALL_RESOLVED_HEADING_TEXT = "All approval gates resolved";
export const ALL_RESOLVED_BODY_TEXT =
  "Review the recorded outcomes below, undo the last decision, or reset the stack to practice again.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const APPROVE_LABEL = "Approve";
export const DENY_LABEL = "Deny";
export const MAX_GATES = 50;
export const DOUBLE_TAP_GUARD_MS = 450;
export const DOUBLE_TAP_RADIUS_PX = 48;

export type ApprovalGateRisk = "high" | "medium" | "low";

export const APPROVAL_RISK_ORDER: readonly ApprovalGateRisk[] = [
  "high",
  "medium",
  "low",
];

export const APPROVAL_RISK_LABELS: Record<ApprovalGateRisk, string> = {
  high: "High risk",
  medium: "Medium risk",
  low: "Low risk",
};

export type ApprovalGateDecision = "approved" | "denied";

const VALID_RISKS = new Set<string>(APPROVAL_RISK_ORDER);
const VALID_DECISIONS = new Set<string>(["approved", "denied"]);

const RISK_BADGE_VARIANT: Record<ApprovalGateRisk, BadgeVariant> = {
  high: "destructive",
  medium: "secondary",
  low: "muted",
};

const RISK_ACCENT_CLASS: Record<ApprovalGateRisk, string> = {
  high: "border-l-4 border-l-destructive",
  medium: "border-l-4 border-l-foreground/50",
  low: "border-l-4 border-l-muted-foreground/45",
};

const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;

export interface ApprovalGateDetailFact {
  label: string;
  value: string;
}

export interface ApprovalGateItem {
  id: string;
  title: string;
  target: string;
  risk: ApprovalGateRisk;
  actionSummary: string;
  riskReason: string;
  agentLabel?: string | null;
  requestedAt?: string | null;
  reversibility?: string | null;
  details?: readonly ApprovalGateDetailFact[] | null;
}

export interface ApprovalGateResolvedItem {
  id: string;
  title: string;
  target: string;
  risk: ApprovalGateRisk;
  riskLabel: string;
  actionSummary: string;
  riskReason: string;
  agentLabel?: string;
  requestedAt?: string;
  reversibility?: string;
  details: readonly ApprovalGateDetailFact[];
}

export interface ApprovalGateDecisionRecord {
  gateId: string;
  decision: ApprovalGateDecision;
}

export interface ApprovalGateStackSummary {
  totalCount: number;
  countsByRisk: Record<ApprovalGateRisk, number>;
}

export interface ApprovalGatesModel {
  title: string;
  scopeLabel?: string;
  timeBasis?: string;
  description?: string;
  gates: readonly ApprovalGateResolvedItem[];
  defaultDecisions: readonly ApprovalGateDecisionRecord[];
  summary: ApprovalGateStackSummary;
}

export interface ApprovalGateDecisionEvent {
  gate: ApprovalGateResolvedItem;
  decision: ApprovalGateDecision;
  nextGate: ApprovalGateResolvedItem | null;
  remainingCount: number;
  approvedCount: number;
  deniedCount: number;
  totalCount: number;
}

export interface ApprovalGateUndoEvent {
  gate: ApprovalGateResolvedItem;
  undoneDecision: ApprovalGateDecision;
  remainingCount: number;
  approvedCount: number;
  deniedCount: number;
  totalCount: number;
}

export interface ApprovalGateResetEvent {
  nextGate: ApprovalGateResolvedItem | null;
  remainingCount: number;
  totalCount: number;
}

export interface PointerTransitionSnapshot {
  decidedGateId: string;
  x: number;
  y: number;
  timestampMs: number;
}

/**
 * Props for `ApprovalGates`.
 *
 * New-daemon integration bindings (tracked separately after demo review per
 * ruling 675315 — this piece performs no network or daemon I/O itself):
 * - `gates`: ordered snapshot of pending approval requests from the daemon queue.
 * - `scopeLabel` / `timeBasis`: daemon run/workspace scope and timestamp basis.
 * - `onDecide`: receives `{ gate, decision, nextGate, remainingCount, ... }` so
 *   a future daemon host can dispatch the matching approval/denial mutation.
 * - `onUndo` / `onReset`: local practice hooks (omitted or mapped to host-only
 *   draft review when wired to irreversible daemon gates).
 */
export interface ApprovalGatesProps {
  title?: string;
  scopeLabel?: string;
  timeBasis?: string;
  description?: string;
  ariaLabel?: string;
  gates: readonly ApprovalGateItem[];
  defaultDecisions?: readonly ApprovalGateDecisionRecord[];
  onDecide?: (event: ApprovalGateDecisionEvent) => void;
  onUndo?: (event: ApprovalGateUndoEvent) => void;
  onReset?: (event: ApprovalGateResetEvent) => void;
  className?: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateRequiredText(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(
      `${field} must not contain control, newline, or bidi characters`,
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  return trimmed;
}

function validateOptionalText(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  return validateRequiredText(value, field);
}

function validateDetails(
  value: unknown,
  field: string,
): readonly ApprovalGateDetailFact[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array`);
  }
  return value.map((entry, idx) => {
    if (!isPlainObject(entry)) {
      throw new TypeError(`${field}[${idx}] must be an object`);
    }
    return {
      label: validateRequiredText(entry.label, `${field}[${idx}].label`),
      value: validateRequiredText(entry.value, `${field}[${idx}].value`),
    };
  });
}

export function formatGateQueueStatus(
  remainingCount: number,
  totalCount: number,
): string {
  if (totalCount <= 0) return "0 pending";
  if (remainingCount <= 0) return `0 pending (${totalCount} resolved)`;
  if (remainingCount === totalCount) {
    return `${remainingCount} pending`;
  }
  return `${remainingCount} of ${totalCount} pending`;
}

export function formatRiskSummary(
  risk: ApprovalGateRisk,
  remaining: number,
  total: number,
): string {
  const label = APPROVAL_RISK_LABELS[risk];
  return remaining === total
    ? `${label}: ${total}`
    : `${label}: ${remaining}/${total}`;
}

export function formatDecisionLabel(decision: ApprovalGateDecision): string {
  return decision === "approved" ? "Approved" : "Denied";
}

export function isGuardedSameSpotRepeat(
  previous: PointerTransitionSnapshot | null,
  currentGateId: string,
  x: number,
  y: number,
  nowMs: number,
  detail: number,
  guardMs: number = DOUBLE_TAP_GUARD_MS,
  radiusPx: number = DOUBLE_TAP_RADIUS_PX,
): boolean {
  if (!previous || previous.decidedGateId === currentGateId) return false;
  if (detail >= 2) return true;
  const elapsedMs = nowMs - previous.timestampMs;
  if (elapsedMs < 0 || elapsedMs >= guardMs) return false;
  return Math.hypot(x - previous.x, y - previous.y) <= radiusPx;
}

function getMonotonicNowMs(): number {
  return typeof performance !== "undefined" &&
    typeof performance.now === "function"
    ? performance.now()
    : Date.now();
}

export function validateApprovalGatesProps(
  props: ApprovalGatesProps,
): ApprovalGatesModel {
  if (!isPlainObject(props)) {
    throw new TypeError("ApprovalGates props must be an object");
  }

  const title =
    validateOptionalText(props.title, "title") ?? DEFAULT_TITLE_TEXT;
  const scopeLabel = validateOptionalText(props.scopeLabel, "scopeLabel");
  const timeBasis = validateOptionalText(props.timeBasis, "timeBasis");
  const description = validateOptionalText(props.description, "description");
  validateOptionalText(props.ariaLabel, "ariaLabel");

  if (props.onDecide !== undefined && typeof props.onDecide !== "function") {
    throw new TypeError("onDecide must be a function");
  }
  if (props.onUndo !== undefined && typeof props.onUndo !== "function") {
    throw new TypeError("onUndo must be a function");
  }
  if (props.onReset !== undefined && typeof props.onReset !== "function") {
    throw new TypeError("onReset must be a function");
  }

  if (!Array.isArray(props.gates)) {
    throw new TypeError("gates must be an array");
  }
  if (props.gates.length > MAX_GATES) {
    throw new TypeError(`gates must contain at most ${MAX_GATES} items`);
  }

  const seenIds = new Set<string>();
  const countsByRisk: Record<ApprovalGateRisk, number> = {
    high: 0,
    medium: 0,
    low: 0,
  };

  const resolvedGates: ApprovalGateResolvedItem[] = props.gates.map(
    (item, idx) => {
      if (!isPlainObject(item)) {
        throw new TypeError(`gates[${idx}] must be an object`);
      }
      const id = validateRequiredText(item.id, `gates[${idx}].id`);
      if (seenIds.has(id)) {
        throw new TypeError(`Duplicate gate id "${id}"`);
      }
      seenIds.add(id);

      if (typeof item.risk !== "string" || !VALID_RISKS.has(item.risk)) {
        throw new TypeError(
          `gates[${idx}].risk must be one of ${APPROVAL_RISK_ORDER.join(", ")}`,
        );
      }
      const risk = item.risk as ApprovalGateRisk;
      countsByRisk[risk] += 1;

      return {
        id,
        title: validateRequiredText(item.title, `gates[${idx}].title`),
        target: validateRequiredText(item.target, `gates[${idx}].target`),
        risk,
        riskLabel: APPROVAL_RISK_LABELS[risk],
        actionSummary: validateRequiredText(
          item.actionSummary,
          `gates[${idx}].actionSummary`,
        ),
        riskReason: validateRequiredText(
          item.riskReason,
          `gates[${idx}].riskReason`,
        ),
        agentLabel: validateOptionalText(
          item.agentLabel,
          `gates[${idx}].agentLabel`,
        ),
        requestedAt: validateOptionalText(
          item.requestedAt,
          `gates[${idx}].requestedAt`,
        ),
        reversibility: validateOptionalText(
          item.reversibility,
          `gates[${idx}].reversibility`,
        ),
        details: validateDetails(item.details, `gates[${idx}].details`),
      };
    },
  );

  let defaultDecisions: ApprovalGateDecisionRecord[] = [];
  if (props.defaultDecisions !== undefined) {
    if (!Array.isArray(props.defaultDecisions)) {
      throw new TypeError("defaultDecisions must be an array");
    }
    const seenDecided = new Set<string>();
    defaultDecisions = props.defaultDecisions.map((entry, idx) => {
      if (!isPlainObject(entry)) {
        throw new TypeError(`defaultDecisions[${idx}] must be an object`);
      }
      const gateId = validateRequiredText(
        entry.gateId,
        `defaultDecisions[${idx}].gateId`,
      );
      if (!seenIds.has(gateId)) {
        throw new TypeError(
          `defaultDecisions[${idx}].gateId references unknown gate "${gateId}"`,
        );
      }
      if (seenDecided.has(gateId)) {
        throw new TypeError(`Duplicate defaultDecisions entry "${gateId}"`);
      }
      seenDecided.add(gateId);

      if (
        typeof entry.decision !== "string" ||
        !VALID_DECISIONS.has(entry.decision)
      ) {
        throw new TypeError(
          `defaultDecisions[${idx}].decision must be "approved" or "denied"`,
        );
      }
      return {
        gateId,
        decision: entry.decision as ApprovalGateDecision,
      };
    });
  }

  return {
    title,
    scopeLabel,
    timeBasis,
    description,
    gates: resolvedGates,
    defaultDecisions,
    summary: {
      totalCount: resolvedGates.length,
      countsByRisk,
    },
  };
}

export function buildApprovalGatesModel(
  props: ApprovalGatesProps,
): ApprovalGatesModel {
  return validateApprovalGatesProps(props);
}

function getActiveElementInRoot(node: Node | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if (root instanceof ShadowRoot || root instanceof Document) {
    return root.activeElement;
  }
  return typeof document !== "undefined" ? document.activeElement : null;
}

function countOutcomes(decisions: readonly ApprovalGateDecisionRecord[]): {
  approved: number;
  denied: number;
} {
  let approved = 0;
  let denied = 0;
  for (const record of decisions) {
    if (record.decision === "approved") approved += 1;
    else denied += 1;
  }
  return { approved, denied };
}

export function ApprovalGates(props: ApprovalGatesProps) {
  const model = buildApprovalGatesModel(props);
  const { onDecide, onUndo, onReset, ariaLabel, className } = props;

  const [decisions, setDecisions] = React.useState<
    ApprovalGateDecisionRecord[]
  >(() => [...model.defaultDecisions]);
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [liveMessage, setLiveMessage] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const activeFocusAnchorRef = React.useRef<HTMLDivElement | null>(null);
  const completeFocusAnchorRef = React.useRef<HTMLDivElement | null>(null);
  const detailsTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = React.useRef<"active-gate" | "complete" | null>(null);
  const heldDecisionKeysRef = React.useRef<Set<string>>(new Set());
  const suppressRepeatClickRef = React.useRef(false);
  const lastDecidedGateIdRef = React.useRef<string | null>(null);
  const lastPointerTransitionRef =
    React.useRef<PointerTransitionSnapshot | null>(null);
  const lastButtonPointerDownRef = React.useRef<{
    gateId: string;
    x: number;
    y: number;
    timestampMs: number;
    guarded: boolean;
  } | null>(null);

  const gateById = React.useMemo(() => {
    const map = new Map<string, ApprovalGateResolvedItem>();
    for (const gate of model.gates) {
      map.set(gate.id, gate);
    }
    return map;
  }, [model.gates]);

  const decidedIds = React.useMemo(
    () => new Set(decisions.map((record) => record.gateId)),
    [decisions],
  );

  const pendingGates = React.useMemo(
    () => model.gates.filter((gate) => !decidedIds.has(gate.id)),
    [model.gates, decidedIds],
  );

  const topGate = pendingGates[0] ?? null;
  const nextGate = pendingGates[1] ?? null;

  const { approved: approvedCount, denied: deniedCount } = React.useMemo(
    () => countOutcomes(decisions),
    [decisions],
  );

  const pendingByRisk = React.useMemo(() => {
    const counts: Record<ApprovalGateRisk, number> = {
      high: 0,
      medium: 0,
      low: 0,
    };
    for (const gate of pendingGates) {
      counts[gate.risk] += 1;
    }
    return counts;
  }, [pendingGates]);

  React.useEffect(() => {
    const win = rootRef.current?.ownerDocument?.defaultView;
    if (!win) return;
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        heldDecisionKeysRef.current.delete(event.key);
        suppressRepeatClickRef.current = false;
      }
    };
    const handleBlur = () => {
      heldDecisionKeysRef.current.clear();
      suppressRepeatClickRef.current = false;
      lastButtonPointerDownRef.current = null;
    };
    win.addEventListener("keyup", handleKeyUp, true);
    win.addEventListener("blur", handleBlur);
    return () => {
      win.removeEventListener("keyup", handleKeyUp, true);
      win.removeEventListener("blur", handleBlur);
    };
  }, []);

  React.useEffect(() => {
    const target = pendingFocusRef.current;
    if (!target) return;
    pendingFocusRef.current = null;
    if (target === "active-gate") {
      activeFocusAnchorRef.current?.focus();
    } else if (target === "complete") {
      completeFocusAnchorRef.current?.focus();
    }
  }, [pendingGates.length, topGate?.id]);

  const handleDecision = React.useCallback(
    (
      decision: ApprovalGateDecision,
      event: React.MouseEvent<HTMLButtonElement>,
    ) => {
      if (!topGate) return;
      if (lastDecidedGateIdRef.current === topGate.id) return;
      if (suppressRepeatClickRef.current) {
        suppressRepeatClickRef.current = false;
        return;
      }

      const nowMs = getMonotonicNowMs();
      const recentPointerDown = lastButtonPointerDownRef.current;
      lastButtonPointerDownRef.current = null;

      const matchedPointerDown =
        recentPointerDown !== null &&
        recentPointerDown.gateId === topGate.id &&
        nowMs - recentPointerDown.timestampMs < 1000
          ? recentPointerDown
          : null;

      const isPointerClick =
        event.detail > 0 || matchedPointerDown !== null;
      const clickX = matchedPointerDown ? matchedPointerDown.x : event.clientX;
      const clickY = matchedPointerDown ? matchedPointerDown.y : event.clientY;

      if (isPointerClick) {
        const blockedByGuard =
          Boolean(matchedPointerDown?.guarded) ||
          isGuardedSameSpotRepeat(
            lastPointerTransitionRef.current,
            topGate.id,
            clickX,
            clickY,
            nowMs,
            event.detail,
          );
        if (blockedByGuard) {
          event.preventDefault();
          activeFocusAnchorRef.current?.focus();
          return;
        }
        lastPointerTransitionRef.current = {
          decidedGateId: topGate.id,
          x: clickX,
          y: clickY,
          timestampMs: nowMs,
        };
      } else {
        lastPointerTransitionRef.current = null;
      }

      lastDecidedGateIdRef.current = topGate.id;

      const nextDecisions: ApprovalGateDecisionRecord[] = [
        ...decisions,
        { gateId: topGate.id, decision },
      ];
      const nextPending = pendingGates.slice(1);
      const risingGate = nextPending[0] ?? null;
      const counts = countOutcomes(nextDecisions);

      setDecisions(nextDecisions);
      setDetailsOpen(false);
      pendingFocusRef.current = risingGate ? "active-gate" : "complete";

      const actionWord = formatDecisionLabel(decision);
      setLiveMessage(
        risingGate
          ? `${actionWord}: ${topGate.title}. Next request rising: ${risingGate.title} (${risingGate.riskLabel}), target ${risingGate.target}. ${formatGateQueueStatus(nextPending.length, model.summary.totalCount)}.`
          : `${actionWord}: ${topGate.title}. ${ALL_RESOLVED_HEADING_TEXT}. ${counts.approved} approved, ${counts.denied} denied.`,
      );

      onDecide?.({
        gate: topGate,
        decision,
        nextGate: risingGate,
        remainingCount: nextPending.length,
        approvedCount: counts.approved,
        deniedCount: counts.denied,
        totalCount: model.summary.totalCount,
      });
    },
    [topGate, decisions, pendingGates, model.summary.totalCount, onDecide],
  );

  const handleUndoLast = React.useCallback(() => {
    if (decisions.length === 0) return;
    const lastRecord = decisions[decisions.length - 1]!;
    const restoredGate = gateById.get(lastRecord.gateId);
    if (!restoredGate) return;

    lastDecidedGateIdRef.current = null;
    lastPointerTransitionRef.current = null;
    lastButtonPointerDownRef.current = null;

    const nextDecisions = decisions.slice(0, -1);
    const nextDecidedSet = new Set(nextDecisions.map((d) => d.gateId));
    const nextPending = model.gates.filter((g) => !nextDecidedSet.has(g.id));
    const counts = countOutcomes(nextDecisions);

    setDecisions(nextDecisions);
    setDetailsOpen(false);
    pendingFocusRef.current = "active-gate";

    setLiveMessage(
      `Undid ${formatDecisionLabel(lastRecord.decision).toLowerCase()} decision for ${restoredGate.title}. ${formatGateQueueStatus(nextPending.length, model.summary.totalCount)}.`,
    );

    onUndo?.({
      gate: restoredGate,
      undoneDecision: lastRecord.decision,
      remainingCount: nextPending.length,
      approvedCount: counts.approved,
      deniedCount: counts.denied,
      totalCount: model.summary.totalCount,
    });
  }, [decisions, gateById, model.gates, model.summary.totalCount, onUndo]);

  const handleResetAll = React.useCallback(() => {
    if (decisions.length === 0) return;
    const firstGate = model.gates[0] ?? null;
    lastDecidedGateIdRef.current = null;
    lastPointerTransitionRef.current = null;
    lastButtonPointerDownRef.current = null;

    setDecisions([]);
    setDetailsOpen(false);
    pendingFocusRef.current = firstGate ? "active-gate" : null;

    setLiveMessage(
      firstGate
        ? `Reset approval stack. ${formatGateQueueStatus(model.summary.totalCount, model.summary.totalCount)}. Top request: ${firstGate.title}.`
        : EMPTY_GATES_TEXT,
    );

    onReset?.({
      nextGate: firstGate,
      remainingCount: model.summary.totalCount,
      totalCount: model.summary.totalCount,
    });
  }, [decisions.length, model.gates, model.summary.totalCount, onReset]);

  const handleDetailsOpenChange = React.useCallback((open: boolean) => {
    lastPointerTransitionRef.current = null;
    lastButtonPointerDownRef.current = null;
    setDetailsOpen(open);
  }, []);

  const handleDecisionButtonPointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      suppressRepeatClickRef.current = false;
      if (!topGate) return;
      const nowMs = getMonotonicNowMs();
      const guarded =
        lastDecidedGateIdRef.current === topGate.id ||
        isGuardedSameSpotRepeat(
          lastPointerTransitionRef.current,
          topGate.id,
          event.clientX,
          event.clientY,
          nowMs,
          1,
        );
      lastButtonPointerDownRef.current = {
        gateId: topGate.id,
        x: event.clientX,
        y: event.clientY,
        timestampMs: nowMs,
        guarded,
      };
      if (guarded) {
        event.preventDefault();
      }
    },
    [topGate],
  );

  const handleDecisionButtonPointerCancel = React.useCallback(() => {
    lastButtonPointerDownRef.current = null;
  }, []);

  const handleDecisionButtonKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      lastButtonPointerDownRef.current = null;
      if (event.repeat || heldDecisionKeysRef.current.has(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        if (event.key === "Enter") {
          suppressRepeatClickRef.current = true;
        }
        return;
      }
      heldDecisionKeysRef.current.add(event.key);
      suppressRepeatClickRef.current = false;
    },
    [],
  );

  const handleActionButtonKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if ((event.key === "Enter" || event.key === " ") && event.repeat) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    [],
  );

  const handleRootKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if ((event.key === "Enter" || event.key === " ") && event.repeat) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.key === "Escape" && detailsOpen) {
        const activeEl = getActiveElementInRoot(rootRef.current);
        if (
          activeEl &&
          rootRef.current &&
          rootRef.current.contains(activeEl)
        ) {
          event.preventDefault();
          event.stopPropagation();
          setDetailsOpen(false);
          detailsTriggerRef.current?.focus();
        }
      }
    },
    [detailsOpen],
  );

  const lastDecisionRecord =
    decisions.length > 0 ? decisions[decisions.length - 1]! : null;
  const lastDecidedGate = lastDecisionRecord
    ? gateById.get(lastDecisionRecord.gateId) ?? null
    : null;

  const stackDepthLayers =
    pendingGates.length >= 3 ? 2 : pendingGates.length === 2 ? 1 : 0;

  const queueStatusText = formatGateQueueStatus(
    pendingGates.length,
    model.summary.totalCount,
  );

  return (
    <AgentPieceCard
      piece="approval-gates"
      title={model.title}
      description={model.description}
      ariaLabel={ariaLabel ?? model.title}
      className={className}
      contentClassName="px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="approval-gates"
        data-active-gate={topGate?.id ?? ""}
        data-next-gate={nextGate?.id ?? ""}
        data-pending-count={String(pendingGates.length)}
        data-approved-count={String(approvedCount)}
        data-denied-count={String(deniedCount)}
        data-total-count={String(model.summary.totalCount)}
        onKeyDown={handleRootKeyDown}
        className="flex min-w-0 flex-col gap-3"
      >
        {model.scopeLabel || model.timeBasis ? (
          <div
            data-slot="gate-stack-context"
            className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
          >
            {model.scopeLabel ? (
              <span
                data-slot="gate-stack-scope"
                className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]"
              >
                {model.scopeLabel}
              </span>
            ) : null}
            {model.timeBasis ? (
              <span
                data-slot="gate-stack-time-basis"
                className="min-w-0 [overflow-wrap:anywhere]"
              >
                Time basis: {model.timeBasis}
              </span>
            ) : null}
          </div>
        ) : null}

        <div
          data-slot="gate-stack-summary"
          className="flex min-w-0 flex-wrap items-center gap-1.5"
        >
          <Badge
            variant="outline"
            size="default"
            data-slot="gate-stack-position"
          >
            {queueStatusText}
          </Badge>
          {APPROVAL_RISK_ORDER.map((risk) => {
            const total = model.summary.countsByRisk[risk];
            if (total === 0) return null;
            const remaining = pendingByRisk[risk];
            return (
              <Badge
                key={risk}
                variant={remaining === 0 ? "muted" : RISK_BADGE_VARIANT[risk]}
                size="compact"
                data-slot="gate-risk-count"
                data-risk={risk}
              >
                {formatRiskSummary(risk, remaining, total)}
              </Badge>
            );
          })}
          {approvedCount > 0 ? (
            <Badge
              variant="secondary"
              size="compact"
              data-slot="gate-approved-count"
            >
              Approved: {approvedCount}
            </Badge>
          ) : null}
          {deniedCount > 0 ? (
            <Badge
              variant="outline"
              size="compact"
              data-slot="gate-denied-count"
            >
              Denied: {deniedCount}
            </Badge>
          ) : null}
        </div>

        {model.summary.totalCount === 0 ? (
          <div
            data-slot="gate-stack-empty"
            className="rounded-lg border border-dashed bg-muted/30 px-4 py-6 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_GATES_TEXT}
          </div>
        ) : pendingGates.length === 0 ? (
          <Card
            data-slot="gate-stack-complete"
            className="gap-0 border-dashed bg-muted/20 py-5 shadow-none"
          >
            <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-5">
              <div
                ref={completeFocusAnchorRef}
                tabIndex={-1}
                data-slot="gate-complete-focus-anchor"
                className="flex min-w-0 flex-col gap-1 rounded-md outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background forced-colors:focus:[outline:2px_solid_Highlight]"
              >
                <h3 className="m-0 min-w-0 text-sm font-semibold text-foreground [overflow-wrap:anywhere]">
                  {ALL_RESOLVED_HEADING_TEXT}
                </h3>
                <p className="m-0 min-w-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                  {approvedCount} approved · {deniedCount} denied.{" "}
                  {ALL_RESOLVED_BODY_TEXT}
                </p>
              </div>

              <ul
                data-slot="gate-decision-log"
                aria-label="Recorded gate decisions"
                className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
              >
                {decisions.map((record) => {
                  const gate = gateById.get(record.gateId);
                  if (!gate) return null;
                  return (
                    <li
                      key={record.gateId}
                      data-slot="gate-decision-entry"
                      data-gate-id={record.gateId}
                      data-decision={record.decision}
                      className="flex min-w-0 flex-col gap-1 rounded-lg border bg-background px-3 py-2 text-xs"
                    >
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <Badge
                          variant={
                            record.decision === "approved"
                              ? "default"
                              : "outline"
                          }
                          size="compact"
                        >
                          {formatDecisionLabel(record.decision)}
                        </Badge>
                        <Badge
                          variant={RISK_BADGE_VARIANT[gate.risk]}
                          size="compact"
                        >
                          {gate.riskLabel}
                        </Badge>
                        <span className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                          {gate.title}
                        </span>
                      </div>
                      <span className="min-w-0 font-mono text-[11px] text-muted-foreground [overflow-wrap:anywhere]">
                        Target: {gate.target}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="default"
                  data-gate-reset-all=""
                  onClick={handleResetAll}
                  onKeyDown={handleActionButtonKeyDown}
                  className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                >
                  Reset stack ({model.summary.totalCount})
                </Button>
                {lastDecidedGate ? (
                  <Button
                    type="button"
                    variant="outline"
                    data-gate-undo=""
                    onClick={handleUndoLast}
                    onKeyDown={handleActionButtonKeyDown}
                    className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                  >
                    Undo last
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ) : topGate ? (
          <div
            role="region"
            aria-roledescription="approval gate stack"
            aria-label={`${model.title} · ${queueStatusText}`}
            data-slot="gate-stack-stage"
            className="flex min-w-0 flex-col gap-3"
          >
            <div
              data-slot="gate-stack-deck"
              className={cn(
                "relative min-w-0",
                stackDepthLayers === 2 && "pb-3.5",
                stackDepthLayers === 1 && "pb-2",
              )}
            >
              {stackDepthLayers >= 2 ? (
                <div
                  aria-hidden="true"
                  data-slot="gate-stack-depth-card"
                  data-depth="2"
                  className="pointer-events-none absolute inset-x-4 bottom-0 top-3 rounded-xl border bg-muted/55"
                />
              ) : null}
              {stackDepthLayers >= 1 ? (
                <div
                  aria-hidden="true"
                  data-slot="gate-stack-depth-card"
                  data-depth="1"
                  className="pointer-events-none absolute inset-x-2 bottom-1.5 top-1.5 rounded-xl border bg-muted/35"
                />
              ) : null}

              <Card
                key={topGate.id}
                data-slot="gate-active-card"
                data-gate-id={topGate.id}
                data-gate-risk={topGate.risk}
                className={cn(
                  "relative z-10 min-w-0 gap-0 py-4 shadow-sm",
                  RISK_ACCENT_CLASS[topGate.risk],
                )}
              >
                <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-5">
                  <div
                    ref={activeFocusAnchorRef}
                    tabIndex={-1}
                    data-slot="gate-focus-anchor"
                    data-gate-id={topGate.id}
                    className="flex min-w-0 flex-col gap-2 rounded-md outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background forced-colors:focus:[outline:2px_solid_Highlight]"
                  >
                    <div
                      data-slot="gate-card-header"
                      className="flex min-w-0 flex-wrap items-center gap-1.5"
                    >
                      <Badge
                        variant={RISK_BADGE_VARIANT[topGate.risk]}
                        size="default"
                        data-slot="gate-card-risk"
                      >
                        {topGate.riskLabel}
                      </Badge>
                      <Badge
                        variant="outline"
                        size="compact"
                        data-slot="gate-card-queue-badge"
                      >
                        Top of stack
                      </Badge>
                      {topGate.agentLabel ? (
                        <Badge
                          variant="secondary"
                          size="compact"
                          data-slot="gate-card-agent"
                        >
                          {topGate.agentLabel}
                        </Badge>
                      ) : null}
                    </div>

                    <h3
                      data-slot="gate-card-title"
                      className="m-0 min-w-0 text-base font-semibold leading-snug text-foreground [overflow-wrap:anywhere]"
                    >
                      {topGate.title}
                    </h3>
                  </div>

                  <div
                    data-slot="gate-target-box"
                    className="flex min-w-0 flex-col gap-2 rounded-lg border bg-muted/35 px-3 py-2.5 text-xs"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-semibold uppercase tracking-wide text-[11px] text-muted-foreground">
                        Target
                      </span>
                      <span
                        data-slot="gate-card-target"
                        className="min-w-0 font-mono text-xs font-medium text-foreground [overflow-wrap:anywhere]"
                      >
                        {topGate.target}
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="font-semibold uppercase tracking-wide text-[11px] text-muted-foreground">
                        Why this gate pauses
                      </span>
                      <span
                        data-slot="gate-card-risk-reason"
                        className="min-w-0 text-xs leading-relaxed text-foreground [overflow-wrap:anywhere]"
                      >
                        {topGate.riskReason}
                      </span>
                    </div>
                    <div
                      data-slot="gate-card-meta"
                      className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-t pt-1.5 text-muted-foreground"
                    >
                      <span
                        data-slot="gate-card-requested-at"
                        className="min-w-0 [overflow-wrap:anywhere]"
                      >
                        Requested:{" "}
                        {topGate.requestedAt ?? TIME_NOT_RECORDED_TEXT}
                      </span>
                      {topGate.reversibility ? (
                        <span
                          data-slot="gate-card-reversibility"
                          className="min-w-0 [overflow-wrap:anywhere]"
                        >
                          {topGate.reversibility}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <p
                    data-slot="gate-card-summary"
                    className="m-0 min-w-0 text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]"
                  >
                    {topGate.actionSummary}
                  </p>

                  {topGate.details.length > 0 ? (
                    <div
                      data-slot="gate-details-container"
                      className="min-w-0"
                    >
                      <Collapsible
                        open={detailsOpen}
                        onOpenChange={handleDetailsOpenChange}
                      >
                        <CollapsibleTrigger asChild>
                          <Button
                            ref={detailsTriggerRef}
                            type="button"
                            variant="ghost"
                            data-gate-details-trigger={topGate.id}
                            onKeyDown={handleActionButtonKeyDown}
                            className="h-auto! min-h-11 min-w-11 max-w-full shrink! justify-start cursor-pointer px-3! py-2! text-xs font-medium whitespace-normal! [overflow-wrap:anywhere]"
                          >
                            <AgentChevron open={detailsOpen} />
                            <span>
                              {detailsOpen
                                ? "Hide request details"
                                : `Show request details (${topGate.details.length})`}
                            </span>
                          </Button>
                        </CollapsibleTrigger>
                        <CollapsibleContent
                          data-slot="gate-details-panel"
                          className="mt-2 min-w-0 rounded-lg border bg-muted/25 px-3 py-2.5"
                        >
                          <dl className="m-0 grid min-w-0 gap-2 text-xs">
                            {topGate.details.map((fact, idx) => (
                              <div
                                key={`${topGate.id}-fact-${idx}`}
                                className="grid min-w-0 gap-0.5 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-2"
                              >
                                <dt className="min-w-0 font-medium text-muted-foreground [overflow-wrap:anywhere]">
                                  {fact.label}
                                </dt>
                                <dd className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]">
                                  {fact.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </CollapsibleContent>
                      </Collapsible>
                    </div>
                  ) : null}

                  <div
                    data-slot="gate-card-actions"
                    className="flex min-w-0 flex-wrap items-center justify-end gap-2 border-t pt-3"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      data-gate-decision="deny"
                      data-gate-id={topGate.id}
                      aria-label={`${DENY_LABEL}: ${topGate.title}`}
                      onPointerDown={handleDecisionButtonPointerDown}
                      onPointerCancel={handleDecisionButtonPointerCancel}
                      onKeyDown={handleDecisionButtonKeyDown}
                      onClick={(event) => handleDecision("denied", event)}
                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! touch-manipulation cursor-pointer px-4! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                    >
                      {DENY_LABEL}
                    </Button>
                    <Button
                      type="button"
                      variant="default"
                      data-gate-decision="approve"
                      data-gate-id={topGate.id}
                      aria-label={`${APPROVE_LABEL}: ${topGate.title}`}
                      onPointerDown={handleDecisionButtonPointerDown}
                      onPointerCancel={handleDecisionButtonPointerCancel}
                      onKeyDown={handleDecisionButtonKeyDown}
                      onClick={(event) => handleDecision("approved", event)}
                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! touch-manipulation cursor-pointer px-4! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                    >
                      {APPROVE_LABEL}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {nextGate ? (
              <div
                data-slot="gate-up-next"
                data-next-gate-id={nextGate.id}
                className="flex min-w-0 flex-col gap-1 rounded-lg border border-dashed bg-muted/25 px-3 py-2.5 text-xs"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-muted-foreground">
                    Up next
                  </span>
                  <Badge
                    variant={RISK_BADGE_VARIANT[nextGate.risk]}
                    size="compact"
                  >
                    {nextGate.riskLabel}
                  </Badge>
                  {pendingGates.length > 2 ? (
                    <span className="text-muted-foreground">
                      +{pendingGates.length - 2} more behind
                    </span>
                  ) : null}
                </div>
                <span
                  data-slot="gate-up-next-title"
                  className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]"
                >
                  {nextGate.title}
                </span>
                <span
                  data-slot="gate-up-next-target"
                  className="min-w-0 font-mono text-[11px] text-muted-foreground [overflow-wrap:anywhere]"
                >
                  Target: {nextGate.target}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        {decisions.length > 0 && pendingGates.length > 0 ? (
          <div
            data-slot="gate-decision-bar"
            className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/25 px-3 py-2 text-xs text-muted-foreground"
          >
            <span
              data-slot="gate-last-decision"
              className="min-w-0 [overflow-wrap:anywhere]"
            >
              {lastDecisionRecord && lastDecidedGate
                ? `${formatDecisionLabel(lastDecisionRecord.decision)}: ${lastDecidedGate.title}`
                : `${decisions.length} resolved`}
            </span>
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                data-gate-undo=""
                onClick={handleUndoLast}
                onKeyDown={handleActionButtonKeyDown}
                className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
              >
                Undo
              </Button>
              <Button
                type="button"
                variant="ghost"
                data-gate-reset-all=""
                onClick={handleResetAll}
                onKeyDown={handleActionButtonKeyDown}
                className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
              >
                Reset stack
              </Button>
            </div>
          </div>
        ) : null}

        <div
          data-slot="gate-stack-live-region"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {liveMessage}
        </div>
      </div>
    </AgentPieceCard>
  );
}
