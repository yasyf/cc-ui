import * as React from "react";
import { cn } from "cn";
import {
  AgentChevron,
  AgentPieceCard,
  Badge,
} from "../agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card, CardContent } from "../../shadcn/ui/card.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";

export const DEFAULT_TITLE_TEXT = "Agent recap";
export const EMPTY_ACTIVITY_TEXT =
  "No overnight activity buckets recorded for this window.";
export const EMPTY_CARDS_TEXT =
  "No overnight recap items recorded for this window.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const NO_CARDS_IN_SECTION_TEXT = "None in this window.";
export const NO_CARDS_IN_BUCKET_TEXT = "No recap cards in the selected slot.";
export const MAX_RECAP_BUCKETS = 48;

export type AgentRecapCardKind = "needs-attention" | "failed" | "done";

export const AGENT_RECAP_KIND_ORDER: readonly AgentRecapCardKind[] = [
  "needs-attention",
  "failed",
  "done",
];

export const AGENT_RECAP_SECTION_LABELS: Record<AgentRecapCardKind, string> = {
  "needs-attention": "Needs attention",
  failed: "Failed",
  done: "Done",
};

export type AgentRecapActionTone = "primary" | "secondary" | "destructive";

export interface AgentRecapCardAction {
  id: string;
  label: string;
  tone?: AgentRecapActionTone;
  resultLabel?: string;
}

export interface AgentRecapResolvedAction {
  id: string;
  label: string;
  tone: AgentRecapActionTone;
  resultLabel: string;
}

export interface AgentRecapDetailFact {
  label: string;
  value: string;
}

export interface AgentRecapBucket {
  id: string;
  label: string;
  rangeLabel: string;
  completedCount: number;
  attentionCount?: number;
  failedCount?: number;
}

export interface AgentRecapResolvedBucket {
  id: string;
  label: string;
  rangeLabel: string;
  completedCount: number;
  attentionCount: number;
  failedCount: number;
  totalCount: number;
  isQuiet: boolean;
  linkedCardCount: number;
  ariaLabel: string;
}

export interface AgentRecapCard {
  id: string;
  kind: AgentRecapCardKind;
  title: string;
  agentLabel: string;
  summary: string;
  occurredAt?: string | null;
  bucketId?: string | null;
  durationLabel?: string | null;
  meta?: string | null;
  details?: readonly AgentRecapDetailFact[] | null;
  actions?: readonly AgentRecapCardAction[] | null;
}

export interface AgentRecapResolvedCard {
  id: string;
  kind: AgentRecapCardKind;
  title: string;
  agentLabel: string;
  summary: string;
  occurredAt?: string;
  bucketId?: string;
  durationLabel?: string;
  meta?: string;
  details: readonly AgentRecapDetailFact[];
  actions: readonly AgentRecapResolvedAction[];
}

export interface AgentRecapActionEvent {
  cardId: string;
  cardKind: AgentRecapCardKind;
  actionId: string;
  actionLabel: string;
  resultLabel: string;
  state: "applied" | "undone";
}

export interface AgentRecapYAxisTick {
  value: number;
  yPct: number;
}

export interface AgentRecapYAxisScale {
  topValue: number;
  ticks: readonly AgentRecapYAxisTick[];
}

export interface AgentRecapSummary {
  totalEvents: number;
  completedEvents: number;
  attentionEvents: number;
  failedEvents: number;
  totalBuckets: number;
  activeBuckets: number;
  quietBuckets: number;
  maxEventsPerBucket: number;
  needsAttentionCards: number;
  failedCards: number;
  doneCards: number;
  totalCards: number;
}

export interface AgentRecapModel {
  title: string;
  scopeLabel: string;
  windowLabel: string;
  timeBasis: string;
  description?: string;
  ariaLabel: string;
  buckets: readonly AgentRecapResolvedBucket[];
  cards: readonly AgentRecapResolvedCard[];
  cardsByKind: Record<AgentRecapCardKind, readonly AgentRecapResolvedCard[]>;
  defaultSelectedBucketId: string | null;
  defaultActedActions: Readonly<Record<string, string>>;
  summary: AgentRecapSummary;
}

export interface AgentRecapProps {
  title?: string;
  scopeLabel: string;
  windowLabel: string;
  timeBasis: string;
  description?: string;
  ariaLabel?: string;
  buckets: readonly AgentRecapBucket[];
  cards: readonly AgentRecapCard[];
  defaultSelectedBucketId?: string | null;
  defaultActedActions?: Readonly<Record<string, string>> | null;
  onBucketSelect?: (bucket: AgentRecapResolvedBucket | null) => void;
  onCardAction?: (event: AgentRecapActionEvent) => void;
  className?: string;
}

// Disallow ASCII/C1 control characters, bidi controls, and Unicode line/paragraph separators.
const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069]/;

const VALID_KINDS = new Set<string>(AGENT_RECAP_KIND_ORDER);
const VALID_TONES = new Set<string>(["primary", "secondary", "destructive"]);

const PLOT_TOP = 10;
const PLOT_BOTTOM = 92;
const PLOT_HEIGHT = PLOT_BOTTOM - PLOT_TOP;

const CONTROL_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]";

const ACTIVE_FORCED_CUE_CLASS =
  "forced-colors:[border:2px_solid_Highlight] forced-colors:underline";

const ATTENTION_BADGE_CLASS =
  "border-amber-600/40 bg-amber-100 text-amber-950 dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-100";

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertSingleLineText(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_CONTROL_RE.test(value)) {
    throw new TypeError(
      `${field} must be single-line text without control or bidi characters`,
    );
  }
  return value.trim();
}

function assertRequiredText(value: unknown, field: string): string {
  const trimmed = assertSingleLineText(value, field);
  if (trimmed.length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  return trimmed;
}

function normalizeOptionalText(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  const trimmed = assertSingleLineText(value, field);
  return trimmed.length > 0 ? trimmed : undefined;
}

function assertNonNegativeInteger(value: unknown, field: string): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    value < 0
  ) {
    throw new TypeError(`${field} must be a non-negative integer`);
  }
  return Object.is(value, -0) ? 0 : value;
}

function getRootActiveElement(el: HTMLElement | null): Element | null {
  if (!el) return null;
  const root = el.getRootNode();
  if (root instanceof Document || root instanceof ShadowRoot) {
    return root.activeElement;
  }
  return el.ownerDocument.activeElement;
}

function isOutsideElement(
  root: HTMLElement | null,
  node: Node | null,
): boolean {
  if (!root || !node) return false;
  if (root.contains(node)) return false;
  const doc = root.ownerDocument;
  return node !== doc.body && node !== doc.documentElement;
}

export function formatRecapHeaderCount(
  kind: AgentRecapCardKind,
  remaining: number,
  total: number,
): string {
  const acted = Math.max(0, total - remaining);
  if (kind === "done") {
    if (total === 0) return "Done: 0 total";
    return acted > 0
      ? `Done: ${total} total (${acted} acted)`
      : `Done: ${total} total`;
  }
  const label = AGENT_RECAP_SECTION_LABELS[kind];
  if (total === 0) return `${label}: 0 total`;
  return `${label}: ${remaining} remaining (${total} total)`;
}

export function formatRecapSectionCount(params: {
  kind: AgentRecapCardKind;
  shown: number;
  shownRemaining: number;
  total: number;
  filtered: boolean;
}): string {
  const { kind, shown, shownRemaining, total, filtered } = params;
  const shownActed = Math.max(0, shown - shownRemaining);
  if (kind === "done") {
    if (!filtered) {
      return shownActed > 0
        ? `${total} total (${shownActed} acted)`
        : `${total} total`;
    }
    if (shown === 0) return `0 shown (${total} total)`;
    return shownActed > 0
      ? `${shown} shown (${shownActed} acted, ${total} total)`
      : `${shown} shown (${total} total)`;
  }
  if (!filtered) {
    if (total === 0) return "0 total";
    return `${shownRemaining} remaining / ${total} total`;
  }
  if (shown === 0) return `0 shown (${total} total)`;
  return `${shownRemaining} remaining of ${shown} shown (${total} total)`;
}

export function computeRecapYAxisScale(
  maxEvents: number,
): AgentRecapYAxisScale {
  const safeMax =
    typeof maxEvents === "number" && Number.isFinite(maxEvents) && maxEvents > 0
      ? Math.ceil(maxEvents)
      : 0;
  const topValue =
    safeMax <= 1 ? 1 : safeMax % 2 === 0 ? safeMax : safeMax + 1;
  const values = topValue === 1 ? [1, 0] : [topValue, topValue / 2, 0];
  return {
    topValue,
    ticks: values.map((value) => ({
      value,
      yPct: PLOT_BOTTOM - (value / topValue) * PLOT_HEIGHT,
    })),
  };
}

export function formatBucketBreakdown(bucket: {
  completedCount: number;
  attentionCount: number;
  failedCount: number;
  totalCount: number;
}): string {
  if (bucket.totalCount === 0) {
    return "Quiet slot (0 events)";
  }
  const parts: string[] = [];
  if (bucket.completedCount > 0) {
    parts.push(`${bucket.completedCount} completed`);
  }
  if (bucket.attentionCount > 0) {
    parts.push(`${bucket.attentionCount} needs attention`);
  }
  if (bucket.failedCount > 0) {
    parts.push(`${bucket.failedCount} failed`);
  }
  const noun = bucket.totalCount === 1 ? "event" : "events";
  return `${bucket.totalCount} ${noun} (${parts.join(", ")})`;
}

export function formatRecapBucketAriaLabel(bucket: {
  rangeLabel: string;
  completedCount: number;
  attentionCount: number;
  failedCount: number;
  totalCount: number;
  linkedCardCount: number;
}): string {
  const breakdown = formatBucketBreakdown(bucket);
  const cardNote =
    bucket.linkedCardCount === 0
      ? "no linked recap cards"
      : bucket.linkedCardCount === 1
        ? "1 linked recap card"
        : `${bucket.linkedCardCount} linked recap cards`;
  return `${bucket.rangeLabel}: ${breakdown}, ${cardNote}`;
}

function validateAndBuild(props: AgentRecapProps): AgentRecapModel {
  if (!isPlainRecord(props)) {
    throw new TypeError("AgentRecap props must be an object");
  }

  const title =
    normalizeOptionalText(props.title, "AgentRecap.title") ??
    DEFAULT_TITLE_TEXT;
  const scopeLabel = assertRequiredText(
    props.scopeLabel,
    "AgentRecap.scopeLabel",
  );
  const windowLabel = assertRequiredText(
    props.windowLabel,
    "AgentRecap.windowLabel",
  );
  const timeBasis = assertRequiredText(props.timeBasis, "AgentRecap.timeBasis");
  const description = normalizeOptionalText(
    props.description,
    "AgentRecap.description",
  );
  const ariaLabel =
    normalizeOptionalText(props.ariaLabel, "AgentRecap.ariaLabel") ??
    `${title} · ${scopeLabel}`;

  if (!Array.isArray(props.buckets)) {
    throw new TypeError("AgentRecap.buckets must be an array");
  }
  if (props.buckets.length > MAX_RECAP_BUCKETS) {
    throw new TypeError(
      `AgentRecap.buckets length ${props.buckets.length} exceeds maximum of ${MAX_RECAP_BUCKETS}`,
    );
  }
  if (!Array.isArray(props.cards)) {
    throw new TypeError("AgentRecap.cards must be an array");
  }

  const bucketIdSet = new Set<string>();
  const rawBuckets: Array<{
    id: string;
    label: string;
    rangeLabel: string;
    completedCount: number;
    attentionCount: number;
    failedCount: number;
    totalCount: number;
  }> = [];

  for (let i = 0; i < props.buckets.length; i++) {
    const raw = props.buckets[i];
    if (!isPlainRecord(raw)) {
      throw new TypeError(`AgentRecap.buckets[${i}] must be an object`);
    }
    const id = assertRequiredText(raw.id, `AgentRecap.buckets[${i}].id`);
    if (bucketIdSet.has(id)) {
      throw new TypeError(`AgentRecap.buckets contains duplicate id "${id}"`);
    }
    bucketIdSet.add(id);

    const label = assertRequiredText(
      raw.label,
      `AgentRecap.buckets[${i}].label`,
    );
    const rangeLabel = assertRequiredText(
      raw.rangeLabel,
      `AgentRecap.buckets[${i}].rangeLabel`,
    );
    const completedCount = assertNonNegativeInteger(
      raw.completedCount,
      `AgentRecap.buckets[${i}].completedCount`,
    );
    const attentionCount =
      raw.attentionCount === undefined
        ? 0
        : assertNonNegativeInteger(
            raw.attentionCount,
            `AgentRecap.buckets[${i}].attentionCount`,
          );
    const failedCount =
      raw.failedCount === undefined
        ? 0
        : assertNonNegativeInteger(
            raw.failedCount,
            `AgentRecap.buckets[${i}].failedCount`,
          );

    rawBuckets.push({
      id,
      label,
      rangeLabel,
      completedCount,
      attentionCount,
      failedCount,
      totalCount: completedCount + attentionCount + failedCount,
    });
  }

  const cardIdSet = new Set<string>();
  const cardById = new Map<string, AgentRecapResolvedCard>();
  const linkedCounts = new Map<string, number>();
  const cards: AgentRecapResolvedCard[] = [];
  const cardsByKind: Record<AgentRecapCardKind, AgentRecapResolvedCard[]> = {
    "needs-attention": [],
    failed: [],
    done: [],
  };

  for (let i = 0; i < props.cards.length; i++) {
    const raw = props.cards[i];
    if (!isPlainRecord(raw)) {
      throw new TypeError(`AgentRecap.cards[${i}] must be an object`);
    }
    const id = assertRequiredText(raw.id, `AgentRecap.cards[${i}].id`);
    if (cardIdSet.has(id)) {
      throw new TypeError(`AgentRecap.cards contains duplicate id "${id}"`);
    }
    cardIdSet.add(id);

    if (typeof raw.kind !== "string" || !VALID_KINDS.has(raw.kind)) {
      throw new TypeError(
        `AgentRecap.cards[${i}].kind must be one of needs-attention, failed, done`,
      );
    }
    const kind = raw.kind as AgentRecapCardKind;
    const cardTitle = assertRequiredText(
      raw.title,
      `AgentRecap.cards[${i}].title`,
    );
    const agentLabel = assertRequiredText(
      raw.agentLabel,
      `AgentRecap.cards[${i}].agentLabel`,
    );
    const summary = assertRequiredText(
      raw.summary,
      `AgentRecap.cards[${i}].summary`,
    );
    const occurredAt = normalizeOptionalText(
      raw.occurredAt,
      `AgentRecap.cards[${i}].occurredAt`,
    );
    const bucketId = normalizeOptionalText(
      raw.bucketId,
      `AgentRecap.cards[${i}].bucketId`,
    );
    if (bucketId !== undefined && !bucketIdSet.has(bucketId)) {
      throw new TypeError(
        `AgentRecap.cards[${i}].bucketId "${bucketId}" does not match any bucket id`,
      );
    }
    if (bucketId !== undefined) {
      linkedCounts.set(bucketId, (linkedCounts.get(bucketId) ?? 0) + 1);
    }
    const durationLabel = normalizeOptionalText(
      raw.durationLabel,
      `AgentRecap.cards[${i}].durationLabel`,
    );
    const meta = normalizeOptionalText(raw.meta, `AgentRecap.cards[${i}].meta`);

    const details: AgentRecapDetailFact[] = [];
    if (raw.details !== undefined && raw.details !== null) {
      if (!Array.isArray(raw.details)) {
        throw new TypeError(
          `AgentRecap.cards[${i}].details must be an array`,
        );
      }
      for (let j = 0; j < raw.details.length; j++) {
        const fact = raw.details[j];
        if (!isPlainRecord(fact)) {
          throw new TypeError(
            `AgentRecap.cards[${i}].details[${j}] must be an object`,
          );
        }
        details.push({
          label: assertRequiredText(
            fact.label,
            `AgentRecap.cards[${i}].details[${j}].label`,
          ),
          value: assertRequiredText(
            fact.value,
            `AgentRecap.cards[${i}].details[${j}].value`,
          ),
        });
      }
    }

    const actions: AgentRecapResolvedAction[] = [];
    if (raw.actions !== undefined && raw.actions !== null) {
      if (!Array.isArray(raw.actions)) {
        throw new TypeError(
          `AgentRecap.cards[${i}].actions must be an array`,
        );
      }
      const actionIdSet = new Set<string>();
      for (let j = 0; j < raw.actions.length; j++) {
        const act = raw.actions[j];
        if (!isPlainRecord(act)) {
          throw new TypeError(
            `AgentRecap.cards[${i}].actions[${j}] must be an object`,
          );
        }
        const actionId = assertRequiredText(
          act.id,
          `AgentRecap.cards[${i}].actions[${j}].id`,
        );
        if (actionIdSet.has(actionId)) {
          throw new TypeError(
            `AgentRecap.cards[${i}].actions contains duplicate id "${actionId}"`,
          );
        }
        actionIdSet.add(actionId);

        const actionLabel = assertRequiredText(
          act.label,
          `AgentRecap.cards[${i}].actions[${j}].label`,
        );
        let tone: AgentRecapActionTone = "secondary";
        if (act.tone !== undefined) {
          if (typeof act.tone !== "string" || !VALID_TONES.has(act.tone)) {
            throw new TypeError(
              `AgentRecap.cards[${i}].actions[${j}].tone must be primary, secondary, or destructive`,
            );
          }
          tone = act.tone as AgentRecapActionTone;
        }
        const resultLabel =
          normalizeOptionalText(
            act.resultLabel,
            `AgentRecap.cards[${i}].actions[${j}].resultLabel`,
          ) ?? `${actionLabel} recorded`;

        actions.push({
          id: actionId,
          label: actionLabel,
          tone,
          resultLabel,
        });
      }
    }

    const resolvedCard: AgentRecapResolvedCard = {
      id,
      kind,
      title: cardTitle,
      agentLabel,
      summary,
      occurredAt,
      bucketId,
      durationLabel,
      meta,
      details,
      actions,
    };
    cards.push(resolvedCard);
    cardsByKind[kind].push(resolvedCard);
    cardById.set(id, resolvedCard);
  }

  let totalEvents = 0;
  let completedEvents = 0;
  let attentionEvents = 0;
  let failedEvents = 0;
  let activeBuckets = 0;
  let quietBuckets = 0;
  let maxEventsPerBucket = 0;

  const buckets: AgentRecapResolvedBucket[] = rawBuckets.map((b) => {
    totalEvents += b.totalCount;
    completedEvents += b.completedCount;
    attentionEvents += b.attentionCount;
    failedEvents += b.failedCount;
    if (b.totalCount > 0) {
      activeBuckets++;
      if (b.totalCount > maxEventsPerBucket) {
        maxEventsPerBucket = b.totalCount;
      }
    } else {
      quietBuckets++;
    }
    const linkedCardCount = linkedCounts.get(b.id) ?? 0;
    const isQuiet = b.totalCount === 0;
    return {
      ...b,
      isQuiet,
      linkedCardCount,
      ariaLabel: formatRecapBucketAriaLabel({ ...b, linkedCardCount }),
    };
  });

  const requestedDefaultBucketId = normalizeOptionalText(
    props.defaultSelectedBucketId,
    "AgentRecap.defaultSelectedBucketId",
  );
  let defaultSelectedBucketId: string | null = null;
  if (requestedDefaultBucketId !== undefined) {
    if (!bucketIdSet.has(requestedDefaultBucketId)) {
      throw new TypeError(
        `AgentRecap.defaultSelectedBucketId "${requestedDefaultBucketId}" does not match any bucket id`,
      );
    }
    defaultSelectedBucketId = requestedDefaultBucketId;
  } else if (buckets.length > 0) {
    let best = buckets[0]!;
    for (const bucket of buckets) {
      if (bucket.totalCount > best.totalCount) {
        best = bucket;
      }
    }
    defaultSelectedBucketId = best.id;
  }

  const defaultActedActions: Record<string, string> = {};
  if (
    props.defaultActedActions !== undefined &&
    props.defaultActedActions !== null
  ) {
    if (!isPlainRecord(props.defaultActedActions)) {
      throw new TypeError("AgentRecap.defaultActedActions must be an object");
    }
    for (const [rawCardId, rawActionId] of Object.entries(
      props.defaultActedActions,
    )) {
      const cardId = assertRequiredText(
        rawCardId,
        "AgentRecap.defaultActedActions key",
      );
      const actionId = assertRequiredText(
        rawActionId,
        `AgentRecap.defaultActedActions["${cardId}"]`,
      );
      const targetCard = cardById.get(cardId);
      if (!targetCard) {
        throw new TypeError(
          `AgentRecap.defaultActedActions references unknown card id "${cardId}"`,
        );
      }
      if (!targetCard.actions.some((a) => a.id === actionId)) {
        throw new TypeError(
          `AgentRecap.defaultActedActions["${cardId}"] references unknown action id "${actionId}"`,
        );
      }
      defaultActedActions[cardId] = actionId;
    }
  }

  return {
    title,
    scopeLabel,
    windowLabel,
    timeBasis,
    description,
    ariaLabel,
    buckets,
    cards,
    cardsByKind,
    defaultSelectedBucketId,
    defaultActedActions,
    summary: {
      totalEvents,
      completedEvents,
      attentionEvents,
      failedEvents,
      totalBuckets: buckets.length,
      activeBuckets,
      quietBuckets,
      maxEventsPerBucket,
      needsAttentionCards: cardsByKind["needs-attention"].length,
      failedCards: cardsByKind.failed.length,
      doneCards: cardsByKind.done.length,
      totalCards: cards.length,
    },
  };
}

export function validateAgentRecapProps(props: AgentRecapProps): void {
  validateAndBuild(props);
}

export function buildAgentRecapModel(props: AgentRecapProps): AgentRecapModel {
  return validateAndBuild(props);
}

function actionToneToButtonVariant(
  tone: AgentRecapActionTone,
): "default" | "outline" | "destructive" {
  if (tone === "primary") return "default";
  if (tone === "destructive") return "destructive";
  return "outline";
}

function cardKindBadge(kind: AgentRecapCardKind): {
  label: string;
  variant: "secondary" | "destructive" | "outline";
  className?: string;
} {
  if (kind === "needs-attention") {
    return {
      label: AGENT_RECAP_SECTION_LABELS["needs-attention"],
      variant: "outline",
      className: ATTENTION_BADGE_CLASS,
    };
  }
  if (kind === "failed") {
    return {
      label: AGENT_RECAP_SECTION_LABELS.failed,
      variant: "destructive",
    };
  }
  return {
    label: AGENT_RECAP_SECTION_LABELS.done,
    variant: "secondary",
  };
}

export function AgentRecap(props: AgentRecapProps) {
  const { onBucketSelect, onCardAction, className } = props;
  const model = buildAgentRecapModel(props);
  const instanceId = React.useId();

  const [selectedBucketId, setSelectedBucketId] = React.useState<string | null>(
    () => model.defaultSelectedBucketId,
  );
  const [hoveredBucketId, setHoveredBucketId] = React.useState<string | null>(
    null,
  );
  const [focusedBucketId, setFocusedBucketId] = React.useState<string | null>(
    () => model.defaultSelectedBucketId,
  );
  const [filterBySelectedBucket, setFilterBySelectedBucket] =
    React.useState(false);
  const [actedByCardId, setActedByCardId] = React.useState<
    Record<string, string>
  >(() => ({ ...model.defaultActedActions }));
  const [openDetailsByCardId, setOpenDetailsByCardId] = React.useState<
    Record<string, boolean>
  >({});
  const [announcement, setAnnouncement] = React.useState("");

  const resolvedSelectedBucketId =
    selectedBucketId !== null &&
    model.buckets.some((b) => b.id === selectedBucketId)
      ? selectedBucketId
      : model.defaultSelectedBucketId;

  const selectedBucketIndex = model.buckets.findIndex(
    (b) => b.id === resolvedSelectedBucketId,
  );
  const selectedBucket =
    selectedBucketIndex >= 0 ? model.buckets[selectedBucketIndex]! : null;

  const previewBucket =
    hoveredBucketId !== null && hoveredBucketId !== resolvedSelectedBucketId
      ? (model.buckets.find((b) => b.id === hoveredBucketId) ?? null)
      : null;

  const summaryBucket = previewBucket ?? selectedBucket;

  const resolvedFocusedBucketId =
    focusedBucketId !== null &&
    model.buckets.some((b) => b.id === focusedBucketId)
      ? focusedBucketId
      : resolvedSelectedBucketId;

  const bucketButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const actionButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const undoButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const detailTriggerRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const cardRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const pendingFocusRef = React.useRef<
    | { kind: "undo"; cardId: string }
    | { kind: "action"; cardId: string; actionId: string }
    | null
  >(null);
  const suppressHoverUntilMoveRef = React.useRef(false);
  const lastMousePosRef = React.useRef<{ x: number; y: number } | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const handleWheel = () => {
      suppressHoverUntilMoveRef.current = true;
      setHoveredBucketId(null);
    };
    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => {
      window.removeEventListener("wheel", handleWheel);
    };
  }, []);

  React.useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;
    if (pending.kind === "undo") {
      undoButtonRefs.current.get(pending.cardId)?.focus();
    } else {
      actionButtonRefs.current
        .get(`${pending.cardId}:${pending.actionId}`)
        ?.focus();
    }
  });

  const handleBarHover = (
    event: React.PointerEvent<HTMLDivElement>,
    bucketId: string,
    isMove: boolean,
  ) => {
    if (event.pointerType !== "mouse") return;
    const prev = lastMousePosRef.current;
    const moved =
      prev === null || prev.x !== event.clientX || prev.y !== event.clientY;
    if (isMove) {
      if (!moved) return;
      lastMousePosRef.current = { x: event.clientX, y: event.clientY };
      suppressHoverUntilMoveRef.current = false;
    } else if (suppressHoverUntilMoveRef.current) {
      return;
    } else {
      lastMousePosRef.current = { x: event.clientX, y: event.clientY };
    }
    setHoveredBucketId(bucketId);
  };

  const selectBucket = (
    nextId: string,
    opts?: { moveFocusToBucket?: boolean; fromStepper?: "prev" | "next" },
  ) => {
    const nextIdx = model.buckets.findIndex((b) => b.id === nextId);
    if (nextIdx < 0) return;
    const nextBucket = model.buckets[nextIdx]!;
    setHoveredBucketId(null);
    setFocusedBucketId(nextBucket.id);
    if (opts?.moveFocusToBucket) {
      bucketButtonRefs.current.get(nextBucket.id)?.focus();
    } else if (
      (opts?.fromStepper === "prev" && nextIdx === 0) ||
      (opts?.fromStepper === "next" && nextIdx === model.buckets.length - 1)
    ) {
      bucketButtonRefs.current.get(nextBucket.id)?.focus();
    }
    if (nextBucket.id === resolvedSelectedBucketId) return;
    setSelectedBucketId(nextBucket.id);
    setAnnouncement(`Selected ${nextBucket.ariaLabel}.`);
    onBucketSelect?.(nextBucket);
  };

  const handleBucketKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (
      event.repeat &&
      (event.key === "Enter" || event.key === " " || event.key === "Spacebar")
    ) {
      event.preventDefault();
      return;
    }
    if (model.buckets.length === 0) return;
    let targetIndex: number | null = null;
    if (event.key === "ArrowRight") {
      targetIndex = (index + 1) % model.buckets.length;
    } else if (event.key === "ArrowLeft") {
      targetIndex = (index - 1 + model.buckets.length) % model.buckets.length;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = model.buckets.length - 1;
    }
    if (targetIndex !== null) {
      event.preventDefault();
      const target = model.buckets[targetIndex];
      if (target) {
        selectBucket(target.id, { moveFocusToBucket: true });
      }
    }
  };

  const handleApplyAction = (
    card: AgentRecapResolvedCard,
    action: AgentRecapResolvedAction,
  ) => {
    pendingFocusRef.current = { kind: "undo", cardId: card.id };
    setActedByCardId((prev) => ({ ...prev, [card.id]: action.id }));
    setAnnouncement(`${action.resultLabel}: ${card.title}.`);
    onCardAction?.({
      cardId: card.id,
      cardKind: card.kind,
      actionId: action.id,
      actionLabel: action.label,
      resultLabel: action.resultLabel,
      state: "applied",
    });
  };

  const handleUndoAction = (
    card: AgentRecapResolvedCard,
    action: AgentRecapResolvedAction,
  ) => {
    pendingFocusRef.current = {
      kind: "action",
      cardId: card.id,
      actionId: action.id,
    };
    setActedByCardId((prev) => {
      const next = { ...prev };
      delete next[card.id];
      return next;
    });
    setAnnouncement(`Undid ${action.label} on ${card.title}.`);
    onCardAction?.({
      cardId: card.id,
      cardKind: card.kind,
      actionId: action.id,
      actionLabel: action.label,
      resultLabel: action.resultLabel,
      state: "undone",
    });
  };

  const handleActionButtonKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (
      event.repeat &&
      (event.key === "Enter" || event.key === " " || event.key === "Spacebar")
    ) {
      event.preventDefault();
    }
  };

  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    cardId: string,
  ) => {
    if (event.key !== "Escape") return;
    if (!openDetailsByCardId[cardId]) return;
    if (event.repeat) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    const cardEl = cardRefs.current.get(cardId) ?? null;
    const activeEl = getRootActiveElement(cardEl);
    setOpenDetailsByCardId((prev) => ({ ...prev, [cardId]: false }));
    if (!isOutsideElement(cardEl, activeEl)) {
      detailTriggerRefs.current.get(cardId)?.focus();
    }
  };

  const bucketCount = model.buckets.length;
  const yScale = computeRecapYAxisScale(model.summary.maxEventsPerBucket);
  const alignDesktopBuckets = bucketCount > 0 && bucketCount <= 12;

  const actedCount = model.cards.reduce((acc, card) => {
    const actedId = actedByCardId[card.id];
    if (actedId && card.actions.some((a) => a.id === actedId)) {
      return acc + 1;
    }
    return acc;
  }, 0);

  const countRemaining = (cards: readonly AgentRecapResolvedCard[]): number =>
    cards.reduce((acc, card) => {
      const actedId = actedByCardId[card.id];
      const isActed =
        actedId !== undefined && card.actions.some((a) => a.id === actedId);
      return isActed ? acc : acc + 1;
    }, 0);

  const needsAttentionRemaining = countRemaining(
    model.cardsByKind["needs-attention"],
  );
  const failedRemaining = countRemaining(model.cardsByKind.failed);
  const doneRemaining = countRemaining(model.cardsByKind.done);
  const needsAttentionTotal = model.summary.needsAttentionCards;
  const failedTotal = model.summary.failedCards;
  const doneTotal = model.summary.doneCards;

  const visibleCardsByKind = (
    kind: AgentRecapCardKind,
  ): readonly AgentRecapResolvedCard[] => {
    const allInKind = model.cardsByKind[kind];
    if (!filterBySelectedBucket || !selectedBucket) {
      return allInKind;
    }
    return allInKind.filter((card) => card.bucketId === selectedBucket.id);
  };

  return (
    <AgentPieceCard
      piece="agent-recap"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-4 px-4 sm:px-6"
    >
      <div
        data-slot="agent-recap"
        data-selected-bucket={selectedBucket?.id ?? ""}
        data-preview-bucket={previewBucket?.id ?? ""}
        data-bucket-filter={filterBySelectedBucket ? "selected" : "all"}
        data-acted-count={String(actedCount)}
        className="flex min-w-0 flex-col gap-4"
      >
        <div
          data-slot="recap-meta"
          className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs"
        >
          <Badge variant="outline" data-slot="recap-scope">
            {model.scopeLabel}
          </Badge>
          <Badge variant="secondary" data-slot="recap-window">
            Window: {model.windowLabel}
          </Badge>
          <Badge variant="muted" data-slot="recap-time-basis">
            Time basis: {model.timeBasis}
          </Badge>
          <Badge
            variant="outline"
            data-slot="recap-needs-attention-count"
            className={
              needsAttentionRemaining > 0 ? ATTENTION_BADGE_CLASS : undefined
            }
          >
            {formatRecapHeaderCount(
              "needs-attention",
              needsAttentionRemaining,
              needsAttentionTotal,
            )}
          </Badge>
          <Badge
            variant={failedRemaining > 0 ? "destructive" : "outline"}
            data-slot="recap-failed-count"
          >
            {formatRecapHeaderCount("failed", failedRemaining, failedTotal)}
          </Badge>
          <Badge variant="secondary" data-slot="recap-done-count">
            {formatRecapHeaderCount("done", doneRemaining, doneTotal)}
          </Badge>
          {actedCount > 0 ? (
            <Badge variant="default" data-slot="recap-acted-count">
              {actedCount} acted
            </Badge>
          ) : null}
        </div>

        {bucketCount === 0 ? (
          <div
            data-slot="recap-empty-activity"
            className="rounded-lg border border-dashed bg-muted/20 px-4 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_ACTIVITY_TEXT}
          </div>
        ) : (
          <section
            data-slot="recap-chart"
            aria-label="Overnight activity by time"
            className="flex min-w-0 flex-col gap-2.5 rounded-lg border bg-muted/20 p-3"
          >
            <div
              data-slot="recap-chart-header"
              className="flex min-w-0 flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
            >
              <span className="min-w-0 [overflow-wrap:anywhere] font-medium text-foreground">
                {model.summary.totalEvents > 0
                  ? `${model.summary.totalEvents} overnight ${model.summary.totalEvents === 1 ? "event" : "events"} · peak ${model.summary.maxEventsPerBucket}/slot`
                  : "Quiet overnight window (0 events)"}
              </span>
              <div
                data-slot="recap-chart-legend"
                className="flex min-w-0 flex-wrap items-center gap-3"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block size-2.5 rounded-xs bg-primary/85"
                  />
                  <span>Completed</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block size-2.5 rotate-45 rounded-[1px] border border-amber-700 bg-amber-400"
                  />
                  <span>Needs attention</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block size-2.5 rounded-full bg-destructive"
                  />
                  <span>Failed</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-3 rounded-xs border border-dashed border-muted-foreground bg-background"
                  />
                  <span>Quiet (0)</span>
                </span>
              </div>
            </div>

            <div
              data-slot="recap-plot"
              className="flex min-w-0 items-stretch gap-1"
            >
              <div
                aria-hidden="true"
                data-slot="recap-y-axis"
                className="relative h-32 w-7 shrink-0 border-y border-transparent text-right text-[11px] leading-none tabular-nums text-muted-foreground sm:h-36"
              >
                {yScale.ticks.map((tick) => (
                  <span
                    key={tick.value}
                    data-slot="recap-y-tick"
                    data-y-tick={String(tick.value)}
                    style={{ top: `${tick.yPct}%` }}
                    className="absolute right-1.5 -translate-y-1/2"
                  >
                    {tick.value}
                  </span>
                ))}
              </div>

              <div
                data-slot="recap-plot-canvas"
                onPointerLeave={() => setHoveredBucketId(null)}
                onWheel={() => {
                  suppressHoverUntilMoveRef.current = true;
                  setHoveredBucketId(null);
                }}
                className="relative h-32 min-w-0 flex-1 rounded-md border bg-background/80 px-2 sm:h-36"
              >
                <div className="relative h-full w-full">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 1000 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    {yScale.ticks.map((tick) => {
                      const isMid =
                        tick.value !== 0 && tick.value !== yScale.topValue;
                      return (
                        <line
                          key={tick.value}
                          data-y-grid={String(tick.value)}
                          x1="0"
                          y1={tick.yPct}
                          x2="1000"
                          y2={tick.yPct}
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeDasharray={isMid ? "3 3" : undefined}
                          vectorEffect="non-scaling-stroke"
                          className={isMid ? "text-border/80" : "text-border"}
                        />
                      );
                    })}
                  </svg>

                  {model.buckets.map((bucket, idx) => {
                    const isSelected = bucket.id === selectedBucket?.id;
                    const isHovered = bucket.id === previewBucket?.id;
                    const colWidthPct = 100 / bucketCount;
                    const colLeftPct = (idx / bucketCount) * 100;
                    const totalHeightPct =
                      bucket.totalCount > 0
                        ? (bucket.totalCount / yScale.topValue) * PLOT_HEIGHT
                        : 0;
                    const completedPct =
                      bucket.totalCount > 0
                        ? (bucket.completedCount / bucket.totalCount) * 100
                        : 0;
                    const attentionPct =
                      bucket.totalCount > 0
                        ? (bucket.attentionCount / bucket.totalCount) * 100
                        : 0;
                    const failedPct =
                      bucket.totalCount > 0
                        ? (bucket.failedCount / bucket.totalCount) * 100
                        : 0;

                    return (
                      <div
                        key={bucket.id}
                        aria-hidden="true"
                        data-slot="recap-plot-bar"
                        data-recap-plot-bar={bucket.id}
                        data-selected={isSelected ? "true" : "false"}
                        data-preview={isHovered ? "true" : "false"}
                        data-quiet={bucket.isQuiet ? "true" : "false"}
                        onPointerEnter={(event) =>
                          handleBarHover(event, bucket.id, false)
                        }
                        onPointerMove={(event) =>
                          handleBarHover(event, bucket.id, true)
                        }
                        onClick={() => selectBucket(bucket.id)}
                        style={{
                          left: `${colLeftPct}%`,
                          width: `${colWidthPct}%`,
                        }}
                        className={cn(
                          "absolute inset-y-0 cursor-pointer transition-colors",
                          isSelected && "bg-primary/8",
                          !isSelected && isHovered && "bg-muted/60",
                        )}
                      >
                        {bucket.isQuiet ? (
                          <span
                            data-slot="recap-bar-quiet"
                            style={{
                              bottom: `${100 - PLOT_BOTTOM}%`,
                            }}
                            className={cn(
                              "pointer-events-none absolute left-1/2 h-1.5 w-3/5 max-w-8 -translate-x-1/2 rounded-xs border border-dashed bg-background",
                              isSelected || isHovered
                                ? "border-primary"
                                : "border-muted-foreground/70",
                            )}
                          />
                        ) : (
                          <div
                            data-slot="recap-bar-stack"
                            style={{
                              bottom: `${100 - PLOT_BOTTOM}%`,
                              height: `${totalHeightPct}%`,
                            }}
                            className={cn(
                              "pointer-events-none absolute left-1/2 flex w-3/5 max-w-9 -translate-x-1/2 flex-col-reverse overflow-hidden rounded-t-xs border transition-shadow",
                              isSelected
                                ? "border-primary ring-2 ring-primary/35 forced-colors:border-[Highlight]"
                                : isHovered
                                  ? "border-foreground/50 ring-1 ring-foreground/25"
                                  : "border-transparent",
                            )}
                          >
                            {bucket.completedCount > 0 ? (
                              <span
                                data-slot="recap-bar-completed"
                                style={{ height: `${completedPct}%` }}
                                className="w-full bg-primary/85 forced-colors:bg-[CanvasText]"
                              />
                            ) : null}
                            {bucket.attentionCount > 0 ? (
                              <span
                                data-slot="recap-bar-attention"
                                style={{ height: `${attentionPct}%` }}
                                className="w-full border-b border-background/80 bg-amber-400 forced-colors:bg-[Highlight]"
                              />
                            ) : null}
                            {bucket.failedCount > 0 ? (
                              <span
                                data-slot="recap-bar-failed"
                                style={{ height: `${failedPct}%` }}
                                className="w-full border-b border-background/80 bg-destructive forced-colors:bg-[Mark]"
                              />
                            ) : null}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              role="group"
              aria-label="Select overnight time slot"
              data-slot="recap-bucket-strip"
              style={
                alignDesktopBuckets
                  ? ({
                      "--recap-buckets": String(bucketCount),
                    } as React.CSSProperties)
                  : undefined
              }
              className={cn(
                "grid min-w-0 grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))] gap-1.5",
                alignDesktopBuckets &&
                  "md:ml-8 md:grid-cols-[repeat(var(--recap-buckets),minmax(0,1fr))]",
              )}
            >
              {model.buckets.map((bucket, idx) => {
                const isSelected = bucket.id === selectedBucket?.id;
                const isTabStop = bucket.id === resolvedFocusedBucketId;
                return (
                  <Button
                    key={bucket.id}
                    ref={(el) => {
                      if (el) bucketButtonRefs.current.set(bucket.id, el);
                      else bucketButtonRefs.current.delete(bucket.id);
                    }}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    data-slot="recap-bucket-button"
                    data-recap-bucket={bucket.id}
                    data-quiet-bucket={bucket.isQuiet ? "true" : "false"}
                    aria-pressed={isSelected}
                    aria-label={bucket.ariaLabel}
                    tabIndex={isTabStop ? 0 : -1}
                    onFocus={() => selectBucket(bucket.id)}
                    onClick={() => selectBucket(bucket.id)}
                    onKeyDown={(event) => handleBucketKeyDown(event, idx)}
                    className={cn(
                      "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer flex-col gap-0.5 px-1.5! py-1.5! text-center whitespace-normal! [overflow-wrap:anywhere]",
                      bucket.isQuiet &&
                        !isSelected &&
                        "border-dashed text-muted-foreground",
                      isSelected && ACTIVE_FORCED_CUE_CLASS,
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center gap-0.5"
                    >
                      {bucket.isQuiet ? (
                        <span
                          className={cn(
                            "inline-block size-2 rounded-xs border border-dashed",
                            isSelected
                              ? "border-primary-foreground"
                              : "border-muted-foreground",
                          )}
                        />
                      ) : (
                        <>
                          {bucket.attentionCount > 0 ? (
                            <span className="inline-block size-2 rotate-45 rounded-[1px] border border-amber-700 bg-amber-400" />
                          ) : null}
                          {bucket.failedCount > 0 ? (
                            <span
                              className={cn(
                                "inline-block size-2 rounded-full bg-destructive",
                                isSelected && "ring-1 ring-primary-foreground",
                              )}
                            />
                          ) : null}
                          {bucket.attentionCount === 0 &&
                          bucket.failedCount === 0 ? (
                            <span
                              className={cn(
                                "inline-block size-2 rounded-xs",
                                isSelected
                                  ? "bg-primary-foreground"
                                  : "bg-primary",
                              )}
                            />
                          ) : null}
                        </>
                      )}
                    </span>
                    <span className="text-[11px] font-medium leading-tight tabular-nums">
                      {bucket.label}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] leading-tight tabular-nums",
                        isSelected
                          ? "text-primary-foreground/90"
                          : "text-muted-foreground",
                      )}
                    >
                      {bucket.totalCount}
                    </span>
                  </Button>
                );
              })}
            </div>

            <div
              data-slot="recap-chart-controls"
              className="flex min-w-0 flex-wrap items-center justify-between gap-2 pt-0.5"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  data-slot="recap-prev-bucket"
                  data-recap-step="prev"
                  disabled={selectedBucketIndex <= 0}
                  onClick={() => {
                    if (selectedBucketIndex > 0) {
                      selectBucket(
                        model.buckets[selectedBucketIndex - 1]!.id,
                        { fromStepper: "prev" },
                      );
                    }
                  }}
                  className={CONTROL_BUTTON_CLASS}
                >
                  Previous slot
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  data-slot="recap-next-bucket"
                  data-recap-step="next"
                  disabled={
                    selectedBucketIndex < 0 ||
                    selectedBucketIndex >= model.buckets.length - 1
                  }
                  onClick={() => {
                    if (
                      selectedBucketIndex >= 0 &&
                      selectedBucketIndex < model.buckets.length - 1
                    ) {
                      selectBucket(
                        model.buckets[selectedBucketIndex + 1]!.id,
                        { fromStepper: "next" },
                      );
                    }
                  }}
                  className={CONTROL_BUTTON_CLASS}
                >
                  Next slot
                </Button>
              </div>

              {selectedBucket ? (
                <Button
                  type="button"
                  variant={filterBySelectedBucket ? "default" : "outline"}
                  data-slot="recap-bucket-filter"
                  aria-pressed={filterBySelectedBucket}
                  onClick={() => {
                    setFilterBySelectedBucket((prev) => {
                      const next = !prev;
                      setAnnouncement(
                        next
                          ? `Filtered cards to ${selectedBucket.rangeLabel}.`
                          : "Showing all overnight cards.",
                      );
                      return next;
                    });
                  }}
                  className={cn(
                    CONTROL_BUTTON_CLASS,
                    filterBySelectedBucket && ACTIVE_FORCED_CUE_CLASS,
                  )}
                >
                  {filterBySelectedBucket
                    ? `Filtered: ${selectedBucket.label} · Show all`
                    : `Filter to ${selectedBucket.label} (${selectedBucket.linkedCardCount})`}
                </Button>
              ) : null}
            </div>

            {summaryBucket ? (
              <div
                data-slot="recap-bucket-summary"
                data-previewing={previewBucket ? "true" : "false"}
                className="flex min-h-10 min-w-0 flex-wrap items-center justify-between gap-2 rounded-md border bg-background px-3 py-2 text-xs"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className="font-medium text-foreground [overflow-wrap:anywhere]">
                    {summaryBucket.rangeLabel}
                  </span>
                  {previewBucket ? (
                    <Badge variant="muted" size="compact">
                      Preview
                    </Badge>
                  ) : null}
                </div>
                <span className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
                  {formatBucketBreakdown(summaryBucket)} ·{" "}
                  {summaryBucket.linkedCardCount === 1
                    ? "1 recap card"
                    : `${summaryBucket.linkedCardCount} recap cards`}
                </span>
              </div>
            ) : null}
          </section>
        )}

        {model.summary.totalCards === 0 ? (
          <div
            data-slot="recap-empty-cards"
            className="rounded-lg border border-dashed bg-muted/20 px-4 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_CARDS_TEXT}
          </div>
        ) : (
          <div
            data-slot="recap-sections"
            className="flex min-w-0 flex-col gap-4"
          >
            {AGENT_RECAP_KIND_ORDER.map((kind) => {
              const sectionCards = visibleCardsByKind(kind);
              const shownRemaining = countRemaining(sectionCards);
              const totalInKind = model.cardsByKind[kind].length;
              const isFiltered = Boolean(filterBySelectedBucket && selectedBucket);
              const sectionHeadingId = `${instanceId}-section-${kind}`;
              const kindBadge = cardKindBadge(kind);

              return (
                <section
                  key={kind}
                  data-slot="recap-section"
                  data-recap-section={kind}
                  aria-labelledby={sectionHeadingId}
                  className="flex min-w-0 flex-col gap-2.5"
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <h2
                      id={sectionHeadingId}
                      className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                    >
                      {AGENT_RECAP_SECTION_LABELS[kind]}
                    </h2>
                    <Badge
                      variant={kindBadge.variant}
                      size="compact"
                      data-slot="recap-section-count"
                      className={kindBadge.className}
                    >
                      {formatRecapSectionCount({
                        kind,
                        shown: sectionCards.length,
                        shownRemaining,
                        total: totalInKind,
                        filtered: isFiltered,
                      })}
                    </Badge>
                  </div>

                  {sectionCards.length === 0 ? (
                    <p
                      data-slot="recap-section-empty"
                      className="m-0 rounded-lg border border-dashed bg-muted/15 px-3 py-2.5 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                    >
                      {filterBySelectedBucket && selectedBucket
                        ? NO_CARDS_IN_BUCKET_TEXT
                        : NO_CARDS_IN_SECTION_TEXT}
                    </p>
                  ) : (
                    <div className="flex min-w-0 flex-col gap-2.5">
                      {sectionCards.map((card) => {
                        const actedActionId = actedByCardId[card.id];
                        const actedAction = actedActionId
                          ? (card.actions.find(
                              (a) => a.id === actedActionId,
                            ) ?? null)
                          : null;
                        const isDetailsOpen = Boolean(
                          openDetailsByCardId[card.id],
                        );
                        const isInSelectedBucket =
                          selectedBucket !== null &&
                          card.bucketId === selectedBucket.id;
                        const detailRegionId = `${instanceId}-detail-${card.id}`;
                        const cardTitleId = `${instanceId}-card-title-${card.id}`;

                        return (
                          <Card
                            key={card.id}
                            ref={(el) => {
                              if (el) cardRefs.current.set(card.id, el);
                              else cardRefs.current.delete(card.id);
                            }}
                            data-slot="recap-card"
                            data-recap-card-id={card.id}
                            data-recap-card-kind={card.kind}
                            data-recap-acted={actedAction ? "true" : "false"}
                            data-recap-in-selected-bucket={
                              isInSelectedBucket ? "true" : "false"
                            }
                            onKeyDown={(event) =>
                              handleCardKeyDown(event, card.id)
                            }
                            className={cn(
                              "min-w-0 gap-0 py-3 shadow-xs transition-colors",
                              card.kind === "needs-attention" &&
                                !actedAction &&
                                "border-amber-600/40 dark:border-amber-400/40",
                              card.kind === "failed" &&
                                !actedAction &&
                                "border-destructive/40",
                              isInSelectedBucket &&
                                "ring-1 ring-primary/35",
                            )}
                          >
                            <CardContent className="flex min-w-0 flex-col gap-2.5 px-3.5 sm:px-4">
                              <div className="flex min-w-0 flex-col gap-1.5">
                                <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                                  <h3
                                    id={cardTitleId}
                                    data-slot="recap-card-title"
                                    className="m-0 min-w-0 flex-1 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground"
                                  >
                                    {card.title}
                                  </h3>
                                  <div className="flex min-w-0 flex-wrap items-center gap-1">
                                    <Badge
                                      variant={kindBadge.variant}
                                      size="compact"
                                      data-slot="recap-card-status"
                                      className={kindBadge.className}
                                    >
                                      {kindBadge.label}
                                    </Badge>
                                    {actedAction ? (
                                      <Badge
                                        variant="default"
                                        size="compact"
                                        data-slot="recap-card-acted-badge"
                                      >
                                        {actedAction.resultLabel}
                                      </Badge>
                                    ) : null}
                                  </div>
                                </div>

                                <div
                                  data-slot="recap-card-meta"
                                  className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs"
                                >
                                  <Badge variant="outline" size="compact">
                                    {card.agentLabel}
                                  </Badge>
                                  <Badge
                                    variant="muted"
                                    size="compact"
                                    data-slot="recap-card-time"
                                  >
                                    {card.occurredAt ?? TIME_NOT_RECORDED_TEXT}
                                  </Badge>
                                  {card.durationLabel ? (
                                    <Badge variant="muted" size="compact">
                                      {card.durationLabel}
                                    </Badge>
                                  ) : null}
                                  {card.meta ? (
                                    <Badge variant="outline" size="compact">
                                      {card.meta}
                                    </Badge>
                                  ) : null}
                                  {isInSelectedBucket &&
                                  !filterBySelectedBucket ? (
                                    <Badge
                                      variant="secondary"
                                      size="compact"
                                      data-slot="recap-card-slot-match"
                                    >
                                      In {selectedBucket.label}
                                    </Badge>
                                  ) : null}
                                </div>
                              </div>

                              <p
                                data-slot="recap-card-summary"
                                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm leading-relaxed text-muted-foreground"
                              >
                                {card.summary}
                              </p>

                              {card.details.length > 0 ? (
                                <Collapsible
                                  open={isDetailsOpen}
                                  onOpenChange={(open) =>
                                    setOpenDetailsByCardId((prev) => ({
                                      ...prev,
                                      [card.id]: open,
                                    }))
                                  }
                                >
                                  <CollapsibleTrigger asChild>
                                    <Button
                                      ref={(el) => {
                                        if (el)
                                          detailTriggerRefs.current.set(
                                            card.id,
                                            el,
                                          );
                                        else
                                          detailTriggerRefs.current.delete(
                                            card.id,
                                          );
                                      }}
                                      type="button"
                                      variant="ghost"
                                      data-slot="recap-card-details-trigger"
                                      data-recap-details={card.id}
                                      aria-controls={detailRegionId}
                                      onKeyDown={handleActionButtonKeyDown}
                                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! justify-start scroll-my-3 cursor-pointer px-2! py-2! text-xs text-muted-foreground whitespace-normal! [overflow-wrap:anywhere]"
                                    >
                                      <AgentChevron
                                        open={isDetailsOpen}
                                        direction="down"
                                      />
                                      <span>
                                        {isDetailsOpen
                                          ? "Hide details"
                                          : "Details"}
                                      </span>
                                    </Button>
                                  </CollapsibleTrigger>
                                  <CollapsibleContent
                                    id={detailRegionId}
                                    role="region"
                                    aria-labelledby={cardTitleId}
                                    data-slot="recap-card-details"
                                    className="mt-1.5 rounded-md border bg-muted/25 px-3 py-2.5 text-xs"
                                  >
                                    <dl className="m-0 grid min-w-0 grid-cols-1 gap-1.5 sm:grid-cols-[auto_1fr] sm:gap-x-3">
                                      {card.details.map((fact, idx) => (
                                        <React.Fragment
                                          key={`${fact.label}-${idx}`}
                                        >
                                          <dt className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                                            {fact.label}
                                          </dt>
                                          <dd className="m-0 min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
                                            {fact.value}
                                          </dd>
                                        </React.Fragment>
                                      ))}
                                    </dl>
                                  </CollapsibleContent>
                                </Collapsible>
                              ) : null}

                              {card.actions.length > 0 ? (
                                <div
                                  data-slot="recap-card-actions"
                                  className="flex min-w-0 flex-wrap items-center gap-2 border-t pt-2.5"
                                >
                                  {actedAction ? (
                                    <div
                                      data-slot="recap-card-outcome"
                                      className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/30 px-3 py-1.5 text-xs"
                                    >
                                      <span className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                                        {actedAction.resultLabel}
                                      </span>
                                      <Button
                                        ref={(el) => {
                                          if (el)
                                            undoButtonRefs.current.set(
                                              card.id,
                                              el,
                                            );
                                          else
                                            undoButtonRefs.current.delete(
                                              card.id,
                                            );
                                        }}
                                        type="button"
                                        variant="outline"
                                        data-slot="recap-card-undo"
                                        data-recap-undo={card.id}
                                        onKeyDown={handleActionButtonKeyDown}
                                        onClick={() =>
                                          handleUndoAction(card, actedAction)
                                        }
                                        className={CONTROL_BUTTON_CLASS}
                                      >
                                        Undo
                                      </Button>
                                    </div>
                                  ) : (
                                    card.actions.map((action) => (
                                      <Button
                                        key={action.id}
                                        ref={(el) => {
                                          const key = `${card.id}:${action.id}`;
                                          if (el)
                                            actionButtonRefs.current.set(
                                              key,
                                              el,
                                            );
                                          else
                                            actionButtonRefs.current.delete(
                                              key,
                                            );
                                        }}
                                        type="button"
                                        variant={actionToneToButtonVariant(
                                          action.tone,
                                        )}
                                        data-slot="recap-card-action"
                                        data-recap-action={action.id}
                                        data-recap-card={card.id}
                                        onKeyDown={handleActionButtonKeyDown}
                                        onClick={() =>
                                          handleApplyAction(card, action)
                                        }
                                        className={CONTROL_BUTTON_CLASS}
                                      >
                                        {action.label}
                                      </Button>
                                    ))
                                  )}
                                </div>
                              ) : null}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        <div
          role="status"
          aria-live="polite"
          data-slot="recap-live-region"
          className="sr-only"
        >
          {announcement}
        </div>
      </div>
    </AgentPieceCard>
  );
}
