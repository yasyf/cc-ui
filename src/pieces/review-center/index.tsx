/**
 * ReviewCenter — risk-sorted review queue with visible A/E/R/S advance actions
 * built on shared shadcn/ui controls (Card, Button, Badge, Collapsible, Textarea).
 *
 * Distinction from approval-gates (row 39):
 * - Approval gates model per-action blocking policy checkpoints that pause a specific
 *   sensitive tool call or workflow stage for binary approve/deny authorization.
 * - ReviewCenter (row 41) triages a multi-item backlog ordered by explicit fixture risk
 *   tier (critical -> high -> medium -> low) using rapid four-way A/E/R/S actions
 *   (Approve, Edit, Reject, Skip) that advance immediately to the next pending item.
 *
 * Practice & new-daemon integration gaps (ruling 675315 — integrate on new daemon only):
 * - Risk tiers and risk reasons are sourced strictly from explicit fixture/host props;
 *   no daemon risk score or heuristic severity inference is computed here.
 * - All decisions, optional review notes, and queue resets stay in local component state
 *   with zero network requests, persistence, or live side effects.
 * - Single-key shortcuts (A/E/R/S) assume a stable local queue; a live new-daemon host
 *   that streams arrivals, withdrawals, or concurrent edits must supply stale-item
 *   reconciliation and refocus guards (ruling 575753) before enabling live shortcuts.
 * - Edit (E) records a local edit-requested verdict with any optional review note and
 *   advances; live integration must wire revision delivery back to the producing agent.
 * - Reset queue (allowReset=true by default) is for local practice; committed daemon
 *   decisions may trigger downstream work and may not be reversible, so live hosts
 *   should pass allowReset={false} unless the daemon explicitly supports withdrawal.
 */
import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card } from "../../shadcn/ui/card.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import { Textarea } from "../../shadcn/ui/textarea.tsx";
import {
  AgentChevron,
  AgentPieceCard,
  Badge,
  type BadgeVariant,
} from "../agent-shared/index.tsx";

export const REVIEW_RISK_ORDER = ["critical", "high", "medium", "low"] as const;
export type ReviewRiskLevel = (typeof REVIEW_RISK_ORDER)[number];

export const REVIEW_RISK_LABELS: Record<ReviewRiskLevel, string> = {
  critical: "Critical risk",
  high: "High risk",
  medium: "Medium risk",
  low: "Low risk",
};

export const REVIEW_ACTIONS = ["approve", "edit", "reject", "skip"] as const;
export type ReviewAction = (typeof REVIEW_ACTIONS)[number];

export type ReviewShortcutScope = "document" | "card";
export type ReviewActionSource =
  | "pointer"
  | "keyboard-button"
  | "keyboard-shortcut";
export type ReviewActiveChangeSource =
  | "decision"
  | "queue-select"
  | "reset";

export interface ReviewActionMeta {
  action: ReviewAction;
  key: "A" | "E" | "R" | "S";
  shortcut: "a" | "e" | "r" | "s";
  label: string;
  pastLabel: string;
  description: string;
  buttonVariant: "default" | "secondary" | "destructive" | "outline";
  badgeVariant: BadgeVariant;
}

export const REVIEW_ACTION_META: Record<ReviewAction, ReviewActionMeta> = {
  approve: {
    action: "approve",
    key: "A",
    shortcut: "a",
    label: "Approve",
    pastLabel: "Approved",
    description: "Approve this item and advance to the next item",
    buttonVariant: "default",
    badgeVariant: "default",
  },
  edit: {
    action: "edit",
    key: "E",
    shortcut: "e",
    label: "Edit",
    pastLabel: "Edit requested",
    description: "Request edits on this item and advance to the next item",
    buttonVariant: "secondary",
    badgeVariant: "secondary",
  },
  reject: {
    action: "reject",
    key: "R",
    shortcut: "r",
    label: "Reject",
    pastLabel: "Rejected",
    description: "Reject this item and advance to the next item",
    buttonVariant: "destructive",
    badgeVariant: "destructive",
  },
  skip: {
    action: "skip",
    key: "S",
    shortcut: "s",
    label: "Skip",
    pastLabel: "Skipped",
    description:
      "Skip this item without a decision and advance to the next item",
    buttonVariant: "outline",
    badgeVariant: "muted",
  },
};

export const DEFAULT_TITLE_TEXT = "Review center";
export const DEFAULT_RISK_SOURCE_NOTE_TEXT =
  "Risk tiers come from explicit fixture data only (no live daemon risk score).";
export const EMPTY_QUEUE_TEXT = "No items in the review queue.";
export const ALL_REVIEWED_HEADING_TEXT = "Review queue complete";
export const ALL_REVIEWED_BODY_TEXT =
  "All queued items have a local review decision (Approve, Edit, or Reject). Reset the queue to practice again.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const SHORTCUT_LEGEND_TEXT =
  "Shortcuts: A Approve · E Edit · R Reject · S Skip (paused while typing)";
export const SHORTCUTS_DISABLED_TEXT =
  "Keyboard shortcuts disabled; use the action buttons below.";
export const MAX_REVIEW_ITEMS = 50;
export const DOUBLE_TAP_GUARD_MS = 450;
export const DOUBLE_TAP_RADIUS_PX = 48;

const SINGLE_LINE_UNSAFE_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069]/;
const MULTILINE_UNSAFE_RE =
  /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069]/;
const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [role="textbox"], [role="searchbox"], [role="combobox"]';

const RISK_RANK: Record<ReviewRiskLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const openDocumentShortcutQueues = new Set<HTMLElement>();

export interface ReviewCenterDetail {
  label: string;
  value: string;
}

export interface ReviewCenterItem {
  id: string;
  title: string;
  riskLevel: ReviewRiskLevel;
  riskReason: string;
  category?: string;
  agentLabel?: string;
  target?: string;
  submittedAt?: string | null;
  summary: string;
  proposedChange?: string;
  details?: readonly ReviewCenterDetail[];
}

export interface ReviewCenterResolvedDetail {
  label: string;
  value: string;
}

export interface ReviewCenterResolvedItem {
  id: string;
  title: string;
  riskLevel: ReviewRiskLevel;
  riskReason: string;
  category?: string;
  agentLabel?: string;
  target?: string;
  submittedAt: string | null;
  summary: string;
  proposedChange?: string;
  details: readonly ReviewCenterResolvedDetail[];
  sourceIndex: number;
  sortedIndex: number;
}

export interface ReviewCenterSummary {
  totalCount: number;
  countsByRisk: Record<ReviewRiskLevel, number>;
}

export interface ReviewCenterModel {
  title: string;
  scopeLabel?: string;
  timeBasis?: string;
  riskSourceNote: string;
  description?: string;
  ariaLabel?: string;
  enableShortcuts: boolean;
  shortcutScope: ReviewShortcutScope;
  allowReset: boolean;
  items: readonly ReviewCenterResolvedItem[];
  itemById: ReadonlyMap<string, ReviewCenterResolvedItem>;
  defaultActiveItemId: string | null;
  summary: ReviewCenterSummary;
}

export interface ReviewCenterDecision {
  item: ReviewCenterResolvedItem;
  action: ReviewAction;
  note?: string;
  source: ReviewActionSource;
  decidedAtOrder: number;
}

export interface ReviewCenterDecisionEvent {
  decision: ReviewCenterDecision;
  nextItem: ReviewCenterResolvedItem | null;
  pendingCount: number;
  decidedCount: number;
  totalCount: number;
}

export interface ReviewCenterActiveChangeEvent {
  item: ReviewCenterResolvedItem | null;
  pendingIndex: number;
  pendingCount: number;
  totalCount: number;
  source: ReviewActiveChangeSource;
}

export interface ReviewCenterResetEvent {
  restoredCount: number;
  activeItem: ReviewCenterResolvedItem | null;
}

export interface ReviewPointerTransitionSnapshot {
  decidedItemId: string;
  action: ReviewAction;
  x: number;
  y: number;
  timestampMs: number;
}

export interface ReviewCenterProps {
  items: readonly ReviewCenterItem[];
  title?: string;
  scopeLabel?: string;
  timeBasis?: string;
  riskSourceNote?: string;
  description?: string;
  ariaLabel?: string;
  enableShortcuts?: boolean;
  shortcutScope?: ReviewShortcutScope;
  allowReset?: boolean;
  defaultActiveItemId?: string | null;
  onDecision?: (event: ReviewCenterDecisionEvent) => void;
  onActiveItemChange?: (event: ReviewCenterActiveChangeEvent) => void;
  onReset?: (event: ReviewCenterResetEvent) => void;
  className?: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateRequiredSingleLine(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  if (SINGLE_LINE_UNSAFE_RE.test(value)) {
    throw new TypeError(
      `${field} must be single-line text without control or bidi characters`,
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  return trimmed;
}

function validateOptionalSingleLine(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string when provided`);
  }
  if (SINGLE_LINE_UNSAFE_RE.test(value)) {
    throw new TypeError(
      `${field} must be single-line text without control or bidi characters`,
    );
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateOptionalMultiline(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string when provided`);
  }
  if (MULTILINE_UNSAFE_RE.test(value)) {
    throw new TypeError(
      `${field} must not contain control or bidi characters`,
    );
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateRiskLevel(value: unknown, field: string): ReviewRiskLevel {
  if (
    typeof value !== "string" ||
    !(REVIEW_RISK_ORDER as readonly string[]).includes(value)
  ) {
    throw new TypeError(
      `${field} must be one of ${REVIEW_RISK_ORDER.join(", ")} (explicit fixture risk required)`,
    );
  }
  return value as ReviewRiskLevel;
}

export function sortReviewItemsByRisk<
  T extends { readonly riskLevel: ReviewRiskLevel },
>(items: readonly T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const riskDiff = RISK_RANK[a.item.riskLevel] - RISK_RANK[b.item.riskLevel];
      return riskDiff !== 0 ? riskDiff : a.index - b.index;
    })
    .map((entry) => entry.item);
}

export function resolveReviewShortcutAction(key: string): ReviewAction | null {
  switch (key.toLowerCase()) {
    case "a":
      return "approve";
    case "e":
      return "edit";
    case "r":
      return "reject";
    case "s":
      return "skip";
    default:
      return null;
  }
}

export function resolveNextPendingItemId(
  pendingItems: readonly { readonly id: string }[],
  decidedItemId: string,
): string | null {
  const currentIndex = pendingItems.findIndex(
    (item) => item.id === decidedItemId,
  );
  const remaining = pendingItems.filter((item) => item.id !== decidedItemId);
  if (remaining.length === 0) return null;
  const nextIndex =
    currentIndex < 0 ? 0 : Math.min(currentIndex, remaining.length - 1);
  return remaining[nextIndex]?.id ?? remaining[0]?.id ?? null;
}

export function formatRiskSummary(
  countsByRisk: Record<ReviewRiskLevel, number>,
): string {
  const parts: string[] = [];
  for (const risk of REVIEW_RISK_ORDER) {
    const count = countsByRisk[risk];
    if (count > 0) {
      parts.push(`${count} ${risk}`);
    }
  }
  return parts.length > 0 ? parts.join(" · ") : "0 items";
}

export function formatQueuePosition(
  activeIndex: number,
  pendingCount: number,
  totalCount: number,
  skippedCount = 0,
): string {
  if (totalCount === 0) return "0 items";
  if (pendingCount === 0) {
    if (skippedCount > 0) {
      const decidedCount = Math.max(0, totalCount - skippedCount);
      return `${decidedCount} decided · ${skippedCount} skipped`;
    }
    return `All ${totalCount} decided`;
  }
  const clamped = Math.max(0, Math.min(activeIndex, pendingCount - 1));
  return `${clamped + 1} of ${pendingCount} pending`;
}

export function formatCompletionBody(
  decidedCount: number,
  skippedCount: number,
): string {
  if (skippedCount <= 0) {
    return ALL_REVIEWED_BODY_TEXT;
  }
  if (decidedCount <= 0) {
    const noun = skippedCount === 1 ? "item was" : "items were";
    return `All ${skippedCount} queued ${noun} skipped with no review decisions recorded. Skipped items do not return automatically; reset the queue to practice again.`;
  }
  const decidedNoun = decidedCount === 1 ? "item has" : "items have";
  const skippedNoun = skippedCount === 1 ? "item was" : "items were";
  return `${decidedCount} ${decidedNoun} a local review decision and ${skippedCount} ${skippedNoun} skipped without a decision. Skipped items do not return automatically; reset the queue to practice again.`;
}

export function isGuardedDuplicatePointerAction(
  previous: ReviewPointerTransitionSnapshot | null,
  currentItemId: string,
  action: ReviewAction,
  x: number,
  y: number,
  nowMs: number,
  detail: number,
  guardMs: number = DOUBLE_TAP_GUARD_MS,
  radiusPx: number = DOUBLE_TAP_RADIUS_PX,
): boolean {
  if (!previous || previous.decidedItemId === currentItemId) return false;
  if (detail >= 2) return true;
  const elapsedMs = nowMs - previous.timestampMs;
  if (elapsedMs < 0 || elapsedMs >= guardMs) return false;
  if (previous.action === action) return true;
  return Math.hypot(x - previous.x, y - previous.y) <= radiusPx;
}

function getMonotonicNowMs(): number {
  return typeof performance !== "undefined" &&
    typeof performance.now === "function"
    ? performance.now()
    : Date.now();
}

export function formatDecisionSummary(
  countsByAction: Record<ReviewAction, number>,
): string {
  const parts: string[] = [];
  for (const action of REVIEW_ACTIONS) {
    const count = countsByAction[action];
    if (count > 0) {
      parts.push(
        `${count} ${REVIEW_ACTION_META[action].pastLabel.toLowerCase()}`,
      );
    }
  }
  return parts.length > 0 ? parts.join(" · ") : "No decisions yet";
}

export function buildReviewCenterModel(
  props: ReviewCenterProps,
): ReviewCenterModel {
  if (!isPlainObject(props)) {
    throw new TypeError("ReviewCenter props must be an object");
  }

  const title =
    validateOptionalSingleLine(props.title, "title") ?? DEFAULT_TITLE_TEXT;
  const scopeLabel = validateOptionalSingleLine(props.scopeLabel, "scopeLabel");
  const timeBasis = validateOptionalSingleLine(props.timeBasis, "timeBasis");
  const riskSourceNote =
    validateOptionalSingleLine(props.riskSourceNote, "riskSourceNote") ??
    DEFAULT_RISK_SOURCE_NOTE_TEXT;
  const description = validateOptionalSingleLine(
    props.description,
    "description",
  );
  const ariaLabel = validateOptionalSingleLine(props.ariaLabel, "ariaLabel");

  if (
    props.enableShortcuts !== undefined &&
    typeof props.enableShortcuts !== "boolean"
  ) {
    throw new TypeError("enableShortcuts must be a boolean when provided");
  }
  const enableShortcuts = props.enableShortcuts ?? true;

  if (
    props.shortcutScope !== undefined &&
    props.shortcutScope !== "document" &&
    props.shortcutScope !== "card"
  ) {
    throw new TypeError('shortcutScope must be "document" or "card"');
  }
  const shortcutScope: ReviewShortcutScope = props.shortcutScope ?? "document";

  if (props.allowReset !== undefined && typeof props.allowReset !== "boolean") {
    throw new TypeError("allowReset must be a boolean when provided");
  }
  const allowReset = props.allowReset ?? true;

  if (!Array.isArray(props.items)) {
    throw new TypeError("items must be an array");
  }
  if (props.items.length > MAX_REVIEW_ITEMS) {
    throw new TypeError(
      `items supports at most ${MAX_REVIEW_ITEMS} items (received ${props.items.length})`,
    );
  }

  const seenIds = new Set<string>();
  const parsedItems: Array<Omit<ReviewCenterResolvedItem, "sortedIndex">> = [];
  const countsByRisk: Record<ReviewRiskLevel, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  for (let i = 0; i < props.items.length; i++) {
    const raw = props.items[i];
    if (!isPlainObject(raw)) {
      throw new TypeError(`items[${i}] must be an object`);
    }

    const id = validateRequiredSingleLine(raw.id, `items[${i}].id`);
    if (seenIds.has(id)) {
      throw new TypeError(`Duplicate item id "${id}"`);
    }
    seenIds.add(id);

    const itemTitle = validateRequiredSingleLine(
      raw.title,
      `items[${i}].title`,
    );
    const riskLevel = validateRiskLevel(
      raw.riskLevel,
      `items[${i}].riskLevel`,
    );
    const riskReason = validateRequiredSingleLine(
      raw.riskReason,
      `items[${i}].riskReason`,
    );
    const summary = validateRequiredSingleLine(
      raw.summary,
      `items[${i}].summary`,
    );
    const category = validateOptionalSingleLine(
      raw.category,
      `items[${i}].category`,
    );
    const agentLabel = validateOptionalSingleLine(
      raw.agentLabel,
      `items[${i}].agentLabel`,
    );
    const target = validateOptionalSingleLine(
      raw.target,
      `items[${i}].target`,
    );
    const submittedAt =
      validateOptionalSingleLine(
        raw.submittedAt,
        `items[${i}].submittedAt`,
      ) ?? null;
    const proposedChange = validateOptionalMultiline(
      raw.proposedChange,
      `items[${i}].proposedChange`,
    );

    const details: ReviewCenterResolvedDetail[] = [];
    if (raw.details !== undefined && raw.details !== null) {
      if (!Array.isArray(raw.details)) {
        throw new TypeError(`items[${i}].details must be an array`);
      }
      for (let d = 0; d < raw.details.length; d++) {
        const rawDetail = raw.details[d];
        if (!isPlainObject(rawDetail)) {
          throw new TypeError(`items[${i}].details[${d}] must be an object`);
        }
        details.push({
          label: validateRequiredSingleLine(
            rawDetail.label,
            `items[${i}].details[${d}].label`,
          ),
          value: validateRequiredSingleLine(
            rawDetail.value,
            `items[${i}].details[${d}].value`,
          ),
        });
      }
    }

    countsByRisk[riskLevel]++;
    parsedItems.push({
      id,
      title: itemTitle,
      riskLevel,
      riskReason,
      category,
      agentLabel,
      target,
      submittedAt,
      summary,
      proposedChange,
      details,
      sourceIndex: i,
    });
  }

  const sorted = sortReviewItemsByRisk(parsedItems).map((item, sortedIndex) => ({
    ...item,
    sortedIndex,
  }));

  const itemById = new Map<string, ReviewCenterResolvedItem>();
  for (const item of sorted) {
    itemById.set(item.id, item);
  }

  let defaultActiveItemId: string | null = sorted[0]?.id ?? null;
  if (
    props.defaultActiveItemId !== undefined &&
    props.defaultActiveItemId !== null
  ) {
    const normalized = validateOptionalSingleLine(
      props.defaultActiveItemId,
      "defaultActiveItemId",
    );
    if (normalized !== undefined) {
      if (!itemById.has(normalized)) {
        throw new TypeError(
          `defaultActiveItemId "${normalized}" does not match any item`,
        );
      }
      defaultActiveItemId = normalized;
    }
  }

  return {
    title,
    scopeLabel,
    timeBasis,
    riskSourceNote,
    description,
    ariaLabel,
    enableShortcuts,
    shortcutScope,
    allowReset,
    items: sorted,
    itemById,
    defaultActiveItemId,
    summary: {
      totalCount: sorted.length,
      countsByRisk,
    },
  };
}

export function validateReviewCenterProps(props: ReviewCenterProps): void {
  buildReviewCenterModel(props);
}

function isEditableElement(node: unknown): boolean {
  if (!(node instanceof Element)) return false;
  if (node instanceof HTMLElement && node.isContentEditable) return true;
  return Boolean(node.closest(EDITABLE_SELECTOR));
}

function getDeepActiveElement(doc: Document): Element | null {
  let current: Element | null = doc.activeElement;
  while (current && current.shadowRoot && current.shadowRoot.activeElement) {
    current = current.shadowRoot.activeElement;
  }
  return current;
}

function getActiveElementInRoot(container: HTMLElement | null): Element | null {
  if (!container) return null;
  const root = container.getRootNode();
  if (root instanceof ShadowRoot) {
    return root.activeElement;
  }
  return container.ownerDocument?.activeElement ?? null;
}

function isEditableEvent(event: KeyboardEvent, doc: Document): boolean {
  const path =
    typeof event.composedPath === "function" ? event.composedPath() : [];
  for (const node of path) {
    if (isEditableElement(node)) return true;
  }
  if (isEditableElement(event.target)) return true;
  if (isEditableElement(getDeepActiveElement(doc))) return true;
  return false;
}

function eventTargetsRoot(
  event: KeyboardEvent,
  rootEl: HTMLElement,
  doc: Document,
): boolean {
  const path =
    typeof event.composedPath === "function" ? event.composedPath() : [];
  for (const node of path) {
    if (node === rootEl) return true;
  }
  const active = getDeepActiveElement(doc);
  return Boolean(active && rootEl.contains(active));
}

function getFocusedElementForShortcut(
  event: KeyboardEvent,
  doc: Document,
): Element | null {
  const active = getDeepActiveElement(doc);
  if (active && active !== doc.body && active !== doc.documentElement) {
    return active;
  }
  const path =
    typeof event.composedPath === "function" ? event.composedPath() : [];
  for (const node of path) {
    if (
      node instanceof Element &&
      node !== doc.body &&
      node !== doc.documentElement
    ) {
      return node;
    }
  }
  return null;
}

function isShortcutAllowedForFocus(
  event: KeyboardEvent,
  rootEl: HTMLElement,
  activeItemId: string,
  doc: Document,
): boolean {
  const focused = getFocusedElementForShortcut(event, doc);
  if (!focused) return true;

  const queueItemEl = focused.closest("[data-queue-item]");
  if (queueItemEl) {
    return queueItemEl.getAttribute("data-queue-item") === activeItemId;
  }

  if (focused.closest("[data-review-reset]")) {
    return false;
  }

  const activeCardEl = focused.closest('[data-slot="review-active-card"]');
  if (activeCardEl && rootEl.contains(activeCardEl)) {
    return true;
  }

  if (
    focused.closest(
      'button, a[href], summary, [tabindex]:not([tabindex="-1"])',
    )
  ) {
    return false;
  }

  return true;
}

function ensureInViewport(el: HTMLElement | null): void {
  if (!el) return;
  const win = el.ownerDocument?.defaultView;
  if (!win) return;
  const rect = el.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > win.innerHeight) {
    el.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

function revealActiveReviewTop(
  cardEl: HTMLElement | null,
  reasonEl: HTMLElement | null,
): void {
  if (!cardEl) return;
  const win = cardEl.ownerDocument?.defaultView;
  if (!win) return;
  const cardRect = cardEl.getBoundingClientRect();
  const reasonRect = reasonEl ? reasonEl.getBoundingClientRect() : cardRect;
  if (cardRect.top < 0 || reasonRect.bottom > win.innerHeight) {
    cardEl.scrollIntoView({ block: "start", inline: "nearest" });
  }
}

function guardButtonRepeat(event: React.KeyboardEvent<HTMLButtonElement>): void {
  if (event.repeat && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
  }
}

function riskBadgeProps(riskLevel: ReviewRiskLevel): {
  variant: BadgeVariant;
  className?: string;
} {
  switch (riskLevel) {
    case "critical":
      return { variant: "destructive" };
    case "high":
      return {
        variant: "outline",
        className:
          "border-amber-700/45 bg-amber-100 text-amber-950 dark:border-amber-500/45 dark:bg-amber-950/70 dark:text-amber-100",
      };
    case "medium":
      return { variant: "secondary" };
    case "low":
      return { variant: "outline" };
  }
}

function riskAccentBorderClass(riskLevel: ReviewRiskLevel): string {
  switch (riskLevel) {
    case "critical":
      return "border-l-4 border-l-destructive";
    case "high":
      return "border-l-4 border-l-amber-600 dark:border-l-amber-400";
    case "medium":
      return "border-l-4 border-l-foreground/35";
    case "low":
      return "border-l-4 border-l-border";
  }
}

function shortcutCapClass(variant: ReviewActionMeta["buttonVariant"]): string {
  if (variant === "default" || variant === "destructive") {
    return "border-current/35 bg-background/15 text-current";
  }
  return "border-border bg-background text-foreground";
}

type PendingFocusTarget =
  | { kind: "action"; action: ReviewAction }
  | { kind: "reset" }
  | { kind: "first-action" };

export function ReviewCenter(props: ReviewCenterProps): React.ReactElement {
  const model = buildReviewCenterModel(props);
  const { onDecision, onActiveItemChange, onReset, className } = props;

  const [decisions, setDecisions] = React.useState<
    readonly ReviewCenterDecision[]
  >([]);
  const [activeItemId, setActiveItemId] = React.useState<string | null>(
    () => model.defaultActiveItemId,
  );
  const [draftNotesById, setDraftNotesById] = React.useState<
    Record<string, string>
  >({});
  const [detailsOpen, setDetailsOpen] = React.useState(false);
  const [liveMessage, setLiveMessage] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const activeCardRef = React.useRef<HTMLDivElement | null>(null);
  const activeRiskReasonRef = React.useRef<HTMLParagraphElement | null>(null);
  const completeCardRef = React.useRef<HTMLDivElement | null>(null);
  const actionButtonRefs = React.useRef<Map<ReviewAction, HTMLButtonElement>>(
    new Map(),
  );
  const resetButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const completeHeadingRef = React.useRef<HTMLHeadingElement | null>(null);
  const detailsTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = React.useRef<PendingFocusTarget | null>(null);
  const nextClickSourceRef = React.useRef<ReviewActionSource>("pointer");
  const heldDecisionKeysRef = React.useRef<Set<string>>(new Set());
  const suppressRepeatClickRef = React.useRef(false);
  const lastDecidedItemIdRef = React.useRef<string | null>(null);
  const lastPointerTransitionRef =
    React.useRef<ReviewPointerTransitionSnapshot | null>(null);
  const lastButtonPointerDownRef = React.useRef<{
    itemId: string;
    action: ReviewAction;
    x: number;
    y: number;
    timestampMs: number;
    guarded: boolean;
  } | null>(null);

  const noteInputId = React.useId();

  const decidedIds = React.useMemo(
    () => new Set(decisions.map((entry) => entry.item.id)),
    [decisions],
  );

  const pendingItems = React.useMemo(
    () => model.items.filter((item) => !decidedIds.has(item.id)),
    [model.items, decidedIds],
  );

  const activeIndex = React.useMemo(() => {
    if (pendingItems.length === 0) return -1;
    if (activeItemId !== null) {
      const idx = pendingItems.findIndex((item) => item.id === activeItemId);
      if (idx >= 0) return idx;
    }
    return 0;
  }, [pendingItems, activeItemId]);

  const activeItem = activeIndex >= 0 ? (pendingItems[activeIndex] ?? null) : null;
  const activeDraftNote = activeItem ? (draftNotesById[activeItem.id] ?? "") : "";

  const countsByAction = React.useMemo(() => {
    const counts: Record<ReviewAction, number> = {
      approve: 0,
      edit: 0,
      reject: 0,
      skip: 0,
    };
    for (const entry of decisions) {
      counts[entry.action]++;
    }
    return counts;
  }, [decisions]);

  const substantiveDecisionCount =
    countsByAction.approve + countsByAction.edit + countsByAction.reject;

  React.useEffect(() => {
    const win = rootRef.current?.ownerDocument?.defaultView;
    if (!win) return;
    const handleKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        heldDecisionKeysRef.current.delete(event.key);
        suppressRepeatClickRef.current = false;
      }
      const shortcut = resolveReviewShortcutAction(event.key);
      if (shortcut) {
        heldDecisionKeysRef.current.delete(`shortcut:${shortcut}`);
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

  const commitAction = React.useCallback(
    (action: ReviewAction, source: ReviewActionSource) => {
      if (!activeItem) return;
      if (lastDecidedItemIdRef.current === activeItem.id) return;
      lastDecidedItemIdRef.current = activeItem.id;
      suppressRepeatClickRef.current = false;

      const meta = REVIEW_ACTION_META[action];
      const rawNote = draftNotesById[activeItem.id] ?? "";
      const trimmedNote = rawNote.trim();

      const nextPendingId = resolveNextPendingItemId(
        pendingItems,
        activeItem.id,
      );
      const nextRemaining = pendingItems.filter(
        (item) => item.id !== activeItem.id,
      );
      const nextItem =
        nextPendingId !== null
          ? (nextRemaining.find((item) => item.id === nextPendingId) ?? null)
          : null;
      const nextPendingIndex = nextItem
        ? nextRemaining.findIndex((item) => item.id === nextItem.id)
        : -1;

      const nextSkippedCount =
        countsByAction.skip + (action === "skip" ? 1 : 0);
      const nextSubstantiveCount =
        substantiveDecisionCount + (action === "skip" ? 0 : 1);

      const decision: ReviewCenterDecision = {
        item: activeItem,
        action,
        note: trimmedNote.length > 0 ? trimmedNote : undefined,
        source,
        decidedAtOrder: decisions.length + 1,
      };

      setDecisions((prev) => [...prev, decision]);
      setActiveItemId(nextItem?.id ?? null);
      setDetailsOpen(false);
      setDraftNotesById((prev) => {
        if (!(activeItem.id in prev)) return prev;
        const copy = { ...prev };
        delete copy[activeItem.id];
        return copy;
      });

      pendingFocusRef.current =
        nextItem !== null ? { kind: "action", action } : { kind: "reset" };

      const completionAnnouncement =
        nextSkippedCount > 0
          ? `${ALL_REVIEWED_HEADING_TEXT}: ${nextSubstantiveCount} decided, ${nextSkippedCount} skipped without a decision.`
          : `${ALL_REVIEWED_HEADING_TEXT}: all ${model.summary.totalCount} items decided.`;

      setLiveMessage(
        nextItem
          ? `${meta.pastLabel}: ${activeItem.title}. Next up (${REVIEW_RISK_LABELS[nextItem.riskLevel]}, ${formatQueuePosition(nextPendingIndex, nextRemaining.length, model.summary.totalCount, nextSkippedCount)}): ${nextItem.title}.`
          : `${meta.pastLabel}: ${activeItem.title}. ${completionAnnouncement}`,
      );

      onDecision?.({
        decision,
        nextItem,
        pendingCount: nextRemaining.length,
        decidedCount: decisions.length + 1,
        totalCount: model.summary.totalCount,
      });
      onActiveItemChange?.({
        item: nextItem,
        pendingIndex: nextPendingIndex,
        pendingCount: nextRemaining.length,
        totalCount: model.summary.totalCount,
        source: "decision",
      });
    },
    [
      activeItem,
      countsByAction.skip,
      substantiveDecisionCount,
      draftNotesById,
      pendingItems,
      decisions.length,
      model.summary.totalCount,
      onDecision,
      onActiveItemChange,
    ],
  );

  const handleActionButtonPointerDown = React.useCallback(
    (
      action: ReviewAction,
      event: React.PointerEvent<HTMLButtonElement>,
    ) => {
      suppressRepeatClickRef.current = false;
      if (!activeItem) return;
      const nowMs = getMonotonicNowMs();
      const guarded =
        lastDecidedItemIdRef.current === activeItem.id ||
        isGuardedDuplicatePointerAction(
          lastPointerTransitionRef.current,
          activeItem.id,
          action,
          event.clientX,
          event.clientY,
          nowMs,
          1,
        );
      lastButtonPointerDownRef.current = {
        itemId: activeItem.id,
        action,
        x: event.clientX,
        y: event.clientY,
        timestampMs: nowMs,
        guarded,
      };
      if (guarded) {
        event.preventDefault();
      }
    },
    [activeItem],
  );

  const handleActionButtonPointerCancel = React.useCallback(() => {
    lastButtonPointerDownRef.current = null;
  }, []);

  const handleActionButtonKeyDown = React.useCallback(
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
      nextClickSourceRef.current = "keyboard-button";
    },
    [],
  );

  const handleActionButtonClick = React.useCallback(
    (action: ReviewAction, event: React.MouseEvent<HTMLButtonElement>) => {
      if (!activeItem) return;
      if (lastDecidedItemIdRef.current === activeItem.id) return;
      if (suppressRepeatClickRef.current) {
        suppressRepeatClickRef.current = false;
        return;
      }

      const nowMs = getMonotonicNowMs();
      const recentPointerDown = lastButtonPointerDownRef.current;
      lastButtonPointerDownRef.current = null;

      const matchedPointerDown =
        recentPointerDown !== null &&
        recentPointerDown.itemId === activeItem.id &&
        recentPointerDown.action === action &&
        nowMs - recentPointerDown.timestampMs < 1000
          ? recentPointerDown
          : null;

      const isPointerClick = event.detail > 0 || matchedPointerDown !== null;
      const clickX = matchedPointerDown ? matchedPointerDown.x : event.clientX;
      const clickY = matchedPointerDown ? matchedPointerDown.y : event.clientY;

      if (isPointerClick) {
        const blockedByGuard =
          Boolean(matchedPointerDown?.guarded) ||
          isGuardedDuplicatePointerAction(
            lastPointerTransitionRef.current,
            activeItem.id,
            action,
            clickX,
            clickY,
            nowMs,
            event.detail,
          );
        if (blockedByGuard) {
          event.preventDefault();
          revealActiveReviewTop(
            activeCardRef.current,
            activeRiskReasonRef.current,
          );
          return;
        }
        lastPointerTransitionRef.current = {
          decidedItemId: activeItem.id,
          action,
          x: clickX,
          y: clickY,
          timestampMs: nowMs,
        };
      } else {
        lastPointerTransitionRef.current = null;
      }

      const source = isPointerClick ? "pointer" : nextClickSourceRef.current;
      nextClickSourceRef.current = "pointer";
      commitAction(action, source);
    },
    [activeItem, commitAction],
  );

  const handleSelectPendingItem = React.useCallback(
    (item: ReviewCenterResolvedItem, index: number) => {
      if (activeItem?.id === item.id) return;
      lastPointerTransitionRef.current = null;
      lastButtonPointerDownRef.current = null;
      setActiveItemId(item.id);
      setDetailsOpen(false);
      setLiveMessage(
        `Selected ${REVIEW_RISK_LABELS[item.riskLevel]} item (${formatQueuePosition(index, pendingItems.length, model.summary.totalCount, countsByAction.skip)}): ${item.title}.`,
      );
      onActiveItemChange?.({
        item,
        pendingIndex: index,
        pendingCount: pendingItems.length,
        totalCount: model.summary.totalCount,
        source: "queue-select",
      });
    },
    [
      activeItem?.id,
      countsByAction.skip,
      pendingItems.length,
      model.summary.totalCount,
      onActiveItemChange,
    ],
  );

  const handleResetQueue = React.useCallback(() => {
    if (!model.allowReset) return;
    const firstItem = model.items[0] ?? null;
    const restoredCount = decisions.length;
    lastDecidedItemIdRef.current = null;
    lastPointerTransitionRef.current = null;
    lastButtonPointerDownRef.current = null;
    setDecisions([]);
    setDraftNotesById({});
    setActiveItemId(firstItem?.id ?? null);
    setDetailsOpen(false);
    pendingFocusRef.current = firstItem ? { kind: "first-action" } : null;

    setLiveMessage(
      firstItem
        ? `Reset review queue (${model.summary.totalCount} items pending). Showing ${REVIEW_RISK_LABELS[firstItem.riskLevel]}: ${firstItem.title}.`
        : EMPTY_QUEUE_TEXT,
    );

    onReset?.({
      restoredCount,
      activeItem: firstItem,
    });
    onActiveItemChange?.({
      item: firstItem,
      pendingIndex: firstItem ? 0 : -1,
      pendingCount: model.summary.totalCount,
      totalCount: model.summary.totalCount,
      source: "reset",
    });
  }, [
    model.allowReset,
    model.items,
    model.summary.totalCount,
    decisions.length,
    onReset,
    onActiveItemChange,
  ]);

  React.useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;

    if (pending.kind === "action" && activeItem !== null) {
      pendingFocusRef.current = null;
      const target =
        actionButtonRefs.current.get(pending.action) ??
        actionButtonRefs.current.get("approve") ??
        null;
      if (target) {
        target.focus({ preventScroll: true });
      }
      revealActiveReviewTop(
        activeCardRef.current,
        activeRiskReasonRef.current,
      );
      return;
    }

    if (pending.kind === "first-action" && activeItem !== null) {
      pendingFocusRef.current = null;
      const target = actionButtonRefs.current.get("approve") ?? null;
      if (target) {
        target.focus({ preventScroll: true });
      }
      revealActiveReviewTop(
        activeCardRef.current,
        activeRiskReasonRef.current,
      );
      return;
    }

    if (pending.kind === "reset" && activeItem === null) {
      pendingFocusRef.current = null;
      const target = model.allowReset
        ? resetButtonRef.current
        : completeHeadingRef.current;
      if (target) {
        target.focus({ preventScroll: true });
      }
      const cardEl = completeCardRef.current;
      if (cardEl) {
        const win = cardEl.ownerDocument?.defaultView;
        const rect = cardEl.getBoundingClientRect();
        if (win && (rect.top < 0 || rect.top > win.innerHeight - 80)) {
          cardEl.scrollIntoView({ block: "start", inline: "nearest" });
        }
      } else {
        ensureInViewport(target);
      }
    }
  }, [activeItem, decisions.length, model.allowReset]);

  React.useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl || !activeItem || !model.enableShortcuts) return;

    const doc = rootEl.ownerDocument ?? document;
    const isDocumentScope = model.shortcutScope === "document";
    if (isDocumentScope) {
      openDocumentShortcutQueues.add(rootEl);
    }

    const handleKeyDown = (event: Event) => {
      const keyEvent = event as KeyboardEvent;
      if (
        keyEvent.defaultPrevented ||
        keyEvent.isComposing ||
        keyEvent.keyCode === 229 ||
        keyEvent.ctrlKey ||
        keyEvent.metaKey ||
        keyEvent.altKey
      ) {
        return;
      }

      const shortcutAction = resolveReviewShortcutAction(keyEvent.key);
      if (!shortcutAction) return;

      if (isEditableEvent(keyEvent, doc)) return;

      if (isDocumentScope) {
        const inThisQueue = eventTargetsRoot(keyEvent, rootEl, doc);
        if (!inThisQueue) {
          for (const otherQueue of openDocumentShortcutQueues) {
            if (
              otherQueue !== rootEl &&
              eventTargetsRoot(keyEvent, otherQueue, doc)
            ) {
              return;
            }
          }
          if (openDocumentShortcutQueues.size > 1) {
            return;
          }
        }
      }

      if (!isShortcutAllowedForFocus(keyEvent, rootEl, activeItem.id, doc)) {
        return;
      }

      const heldKey = `shortcut:${shortcutAction}`;
      if (
        keyEvent.repeat ||
        (keyEvent.isTrusted && heldDecisionKeysRef.current.has(heldKey))
      ) {
        keyEvent.preventDefault();
        return;
      }
      if (keyEvent.isTrusted) {
        heldDecisionKeysRef.current.add(heldKey);
      }

      lastPointerTransitionRef.current = null;
      lastButtonPointerDownRef.current = null;
      keyEvent.preventDefault();
      commitAction(shortcutAction, "keyboard-shortcut");
    };

    const target: EventTarget = isDocumentScope ? doc : rootEl;
    target.addEventListener("keydown", handleKeyDown);
    return () => {
      target.removeEventListener("keydown", handleKeyDown);
      if (isDocumentScope) {
        openDocumentShortcutQueues.delete(rootEl);
      }
    };
  }, [activeItem, commitAction, model.enableShortcuts, model.shortcutScope]);

  const handleRootKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key !== "Escape" || !detailsOpen) return;
      const activeEl = getActiveElementInRoot(rootRef.current);
      if (activeEl && rootRef.current && rootRef.current.contains(activeEl)) {
        event.preventDefault();
        event.stopPropagation();
        setDetailsOpen(false);
        detailsTriggerRef.current?.focus();
      }
    },
    [detailsOpen],
  );

  const positionText = formatQueuePosition(
    activeIndex,
    pendingItems.length,
    model.summary.totalCount,
    countsByAction.skip,
  );
  const completionBodyText = formatCompletionBody(
    substantiveDecisionCount,
    countsByAction.skip,
  );
  const riskSummaryText = formatRiskSummary(model.summary.countsByRisk);
  const hasActiveDetails = Boolean(
    activeItem &&
      (activeItem.proposedChange || activeItem.details.length > 0),
  );

  return (
    <AgentPieceCard
      piece="review-center"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel ?? model.title}
      className={className}
      contentClassName="px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="review-center"
        data-active-item={activeItem?.id ?? ""}
        data-active-risk={activeItem?.riskLevel ?? ""}
        data-pending-count={String(pendingItems.length)}
        data-decided-count={String(decisions.length)}
        data-substantive-count={String(substantiveDecisionCount)}
        data-skipped-count={String(countsByAction.skip)}
        data-total-count={String(model.summary.totalCount)}
        data-queue-state={
          model.summary.totalCount === 0
            ? "empty"
            : activeItem === null
              ? "complete"
              : "reviewing"
        }
        onKeyDown={handleRootKeyDown}
        className="flex min-w-0 flex-col gap-3.5"
      >
        {/* Top summary strip */}
        <div
          data-slot="review-header-meta"
          className="flex min-w-0 flex-col gap-2"
        >
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              {model.scopeLabel ? (
                <Badge variant="outline" data-slot="review-scope-badge">
                  {model.scopeLabel}
                </Badge>
              ) : null}
              <Badge variant="secondary" data-slot="review-position-badge">
                {positionText}
              </Badge>
              <Badge variant="outline" data-slot="review-risk-summary-badge">
                {riskSummaryText}
              </Badge>
            </div>

            {decisions.length > 0 && activeItem !== null && model.allowReset ? (
              <Button
                type="button"
                variant="outline"
                data-review-reset="inline"
                onClick={handleResetQueue}
                onKeyDown={guardButtonRepeat}
                className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
              >
                Reset queue
              </Button>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col gap-0.5 text-xs text-muted-foreground">
            <p
              data-slot="review-risk-source-note"
              className="m-0 min-w-0 [overflow-wrap:anywhere]"
            >
              {model.riskSourceNote}
            </p>
            {model.timeBasis ? (
              <p
                data-slot="review-time-basis"
                className="m-0 min-w-0 [overflow-wrap:anywhere]"
              >
                Time basis: {model.timeBasis}
              </p>
            ) : null}
          </div>
        </div>

        {/* Empty state */}
        {model.summary.totalCount === 0 ? (
          <div
            data-slot="review-empty"
            className="rounded-lg border border-dashed border-border bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground"
          >
            {EMPTY_QUEUE_TEXT}
          </div>
        ) : activeItem === null ? (
          /* Completion state */
          <Card
            ref={completeCardRef}
            data-slot="review-complete"
            className="min-w-0 scroll-mt-3 gap-3 border bg-card p-4 shadow-xs"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h3
                ref={completeHeadingRef}
                tabIndex={-1}
                data-slot="review-complete-heading"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {ALL_REVIEWED_HEADING_TEXT}
              </h3>
              <p
                data-slot="review-complete-body"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
              >
                {completionBodyText}
              </p>
            </div>

            <div
              data-slot="review-complete-counts"
              className="flex min-w-0 flex-wrap items-center gap-1.5"
            >
              {REVIEW_ACTIONS.map((action) => {
                const meta = REVIEW_ACTION_META[action];
                const countLabel =
                  action === "skip"
                    ? "Skipped (no decision)"
                    : meta.pastLabel;
                return (
                  <Badge
                    key={action}
                    variant={meta.badgeVariant}
                    data-complete-action-count={action}
                  >
                    {countLabel}: {countsByAction[action]}
                  </Badge>
                );
              })}
            </div>

            <ul
              data-slot="review-decision-log"
              className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
            >
              {decisions.map((entry) => {
                const meta = REVIEW_ACTION_META[entry.action];
                const riskBadge = riskBadgeProps(entry.item.riskLevel);
                return (
                  <li
                    key={entry.item.id}
                    data-decision-item={entry.item.id}
                    data-decision-action={entry.action}
                    className="flex min-w-0 flex-col gap-1 rounded-md border border-border bg-muted/25 px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
                      <span className="min-w-0 [overflow-wrap:anywhere] font-medium text-foreground">
                        {entry.item.title}
                      </span>
                      <div className="flex min-w-0 flex-wrap items-center gap-1">
                        <Badge
                          size="compact"
                          variant={riskBadge.variant}
                          className={riskBadge.className}
                        >
                          {REVIEW_RISK_LABELS[entry.item.riskLevel]}
                        </Badge>
                        <Badge size="compact" variant={meta.badgeVariant}>
                          {entry.action === "skip"
                            ? "Skipped (no decision)"
                            : meta.pastLabel}
                        </Badge>
                      </div>
                    </div>
                    {entry.note ? (
                      <p
                        data-slot="review-decision-note"
                        className="m-0 min-w-0 [overflow-wrap:anywhere] text-muted-foreground"
                      >
                        Note: {entry.note}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            {model.allowReset ? (
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <Button
                  ref={resetButtonRef}
                  type="button"
                  variant="default"
                  data-review-reset="complete"
                  onClick={handleResetQueue}
                  onKeyDown={guardButtonRepeat}
                  className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-4! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                >
                  Reset queue
                </Button>
              </div>
            ) : null}
          </Card>
        ) : (
          /* Active review workspace + risk-sorted pending queue rail */
          <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,290px)]">
            {/* Active item card */}
            <Card
              ref={activeCardRef}
              data-slot="review-active-card"
              data-item-id={activeItem.id}
              data-risk-level={activeItem.riskLevel}
              className={cn(
                "min-w-0 scroll-mt-3 gap-3.5 border bg-card p-4 shadow-xs",
                riskAccentBorderClass(activeItem.riskLevel),
              )}
            >
              <div className="flex min-w-0 flex-col gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <Badge
                    variant={riskBadgeProps(activeItem.riskLevel).variant}
                    className={riskBadgeProps(activeItem.riskLevel).className}
                    data-slot="review-active-risk-badge"
                  >
                    {REVIEW_RISK_LABELS[activeItem.riskLevel]}
                  </Badge>
                  {activeItem.category ? (
                    <Badge variant="outline" data-slot="review-active-category">
                      {activeItem.category}
                    </Badge>
                  ) : null}
                  {activeItem.agentLabel ? (
                    <Badge variant="muted" data-slot="review-active-agent">
                      {activeItem.agentLabel}
                    </Badge>
                  ) : null}
                </div>

                <h3
                  data-slot="review-active-title"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground"
                >
                  {activeItem.title}
                </h3>

                <p
                  ref={activeRiskReasonRef}
                  data-slot="review-active-risk-reason"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-md border border-border/80 bg-muted/40 px-2.5 py-1.5 text-xs text-foreground"
                >
                  <span className="font-medium">Risk reason: </span>
                  {activeItem.riskReason}
                </p>

                <p
                  data-slot="review-active-summary"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm leading-relaxed text-foreground"
                >
                  {activeItem.summary}
                </p>

                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {activeItem.target ? (
                    <span
                      data-slot="review-active-target"
                      className="min-w-0 font-mono [overflow-wrap:anywhere]"
                    >
                      Target: {activeItem.target}
                    </span>
                  ) : null}
                  <span
                    data-slot="review-active-time"
                    className="min-w-0 [overflow-wrap:anywhere]"
                  >
                    Submitted: {activeItem.submittedAt ?? TIME_NOT_RECORDED_TEXT}
                  </span>
                </div>
              </div>

              {/* Collapsible proposed change & structured details */}
              {hasActiveDetails ? (
                <Collapsible
                  open={detailsOpen}
                  onOpenChange={(open) => {
                    lastPointerTransitionRef.current = null;
                    lastButtonPointerDownRef.current = null;
                    setDetailsOpen(open);
                  }}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      ref={detailsTriggerRef}
                      type="button"
                      variant="outline"
                      data-review-details-trigger={activeItem.id}
                      onKeyDown={guardButtonRepeat}
                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer justify-between gap-2 px-3! py-2! text-xs whitespace-normal! [overflow-wrap:anywhere]"
                    >
                      <span>
                        {detailsOpen
                          ? "Hide proposed change & facts"
                          : "Show proposed change & facts"}
                      </span>
                      <AgentChevron open={detailsOpen} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent
                    data-slot="review-active-details"
                    className="mt-2 flex min-w-0 flex-col gap-2 rounded-md border border-border bg-muted/30 p-3 text-xs"
                  >
                    {activeItem.proposedChange ? (
                      <pre
                        data-slot="review-proposed-change"
                        className="m-0 min-w-0 rounded border border-border/80 bg-background px-2.5 py-2 font-mono text-xs leading-relaxed text-foreground whitespace-pre-wrap [overflow-wrap:anywhere]"
                      >
                        {activeItem.proposedChange}
                      </pre>
                    ) : null}
                    {activeItem.details.length > 0 ? (
                      <dl className="m-0 grid min-w-0 grid-cols-1 gap-1.5">
                        {activeItem.details.map((fact, idx) => (
                          <div
                            key={idx}
                            className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2"
                          >
                            <dt className="shrink-0 font-medium text-muted-foreground">
                              {fact.label}:
                            </dt>
                            <dd className="m-0 min-w-0 [overflow-wrap:anywhere] text-foreground">
                              {fact.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    ) : null}
                  </CollapsibleContent>
                </Collapsible>
              ) : null}

              {/* Optional review/edit note using shared shadcn Textarea */}
              <div className="flex min-w-0 flex-col gap-1.5">
                <label
                  htmlFor={noteInputId}
                  className="text-xs font-medium text-foreground"
                >
                  Review or edit note (optional)
                </label>
                <Textarea
                  id={noteInputId}
                  data-slot="review-note-input"
                  rows={2}
                  value={activeDraftNote}
                  onChange={(event) => {
                    lastPointerTransitionRef.current = null;
                    lastButtonPointerDownRef.current = null;
                    const value = event.target.value;
                    setDraftNotesById((prev) => ({
                      ...prev,
                      [activeItem.id]: value,
                    }));
                  }}
                  placeholder="Optional note before Approve (A), Edit (E), Reject (R), or Skip (S)..."
                  className="min-h-11 w-full min-w-0 text-sm"
                />
              </div>

              {/* Visible A / E / R / S actions */}
              <div className="flex min-w-0 flex-col gap-2">
                <div
                  data-slot="review-actions"
                  role="group"
                  aria-label="Review actions"
                  className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {REVIEW_ACTIONS.map((action) => {
                    const meta = REVIEW_ACTION_META[action];
                    return (
                      <Button
                        key={action}
                        ref={(el) => {
                          if (el) {
                            actionButtonRefs.current.set(action, el);
                          } else {
                            actionButtonRefs.current.delete(action);
                          }
                        }}
                        type="button"
                        variant={meta.buttonVariant}
                        data-review-action={action}
                        data-shortcut-key={meta.key}
                        aria-keyshortcuts={
                          model.enableShortcuts ? meta.shortcut : undefined
                        }
                        aria-label={`${meta.label} (${meta.key}): ${activeItem.title}`}
                        onPointerDown={(event) =>
                          handleActionButtonPointerDown(action, event)
                        }
                        onPointerCancel={handleActionButtonPointerCancel}
                        onKeyDown={handleActionButtonKeyDown}
                        onClick={(event) =>
                          handleActionButtonClick(action, event)
                        }
                        className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer justify-between gap-2 px-3! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                      >
                        <span className="min-w-0 [overflow-wrap:anywhere] text-left">
                          {meta.label}
                        </span>
                        <kbd
                          aria-hidden="true"
                          data-slot="review-shortcut-cap"
                          className={cn(
                            "inline-flex min-w-5 shrink-0 items-center justify-center rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none",
                            shortcutCapClass(meta.buttonVariant),
                          )}
                        >
                          {meta.key}
                        </kbd>
                      </Button>
                    );
                  })}
                </div>

                <p
                  data-slot="review-shortcut-legend"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                >
                  {model.enableShortcuts
                    ? SHORTCUT_LEGEND_TEXT
                    : SHORTCUTS_DISABLED_TEXT}
                </p>
              </div>
            </Card>

            {/* Risk-sorted pending queue rail */}
            <aside
              data-slot="review-queue-rail"
              aria-label="Risk-sorted pending queue"
              className="flex min-w-0 flex-col gap-2"
            >
              <div className="flex min-w-0 items-center justify-between gap-2">
                <h3 className="m-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Queue by risk ({pendingItems.length})
                </h3>
              </div>

              <ul
                data-slot="review-queue-list"
                className="m-0 flex min-w-0 list-none flex-col gap-1.5 p-0"
              >
                {pendingItems.map((item, idx) => {
                  const isActive = item.id === activeItem.id;
                  const badge = riskBadgeProps(item.riskLevel);
                  return (
                    <li key={item.id} className="min-w-0">
                      <Button
                        type="button"
                        variant={isActive ? "secondary" : "outline"}
                        data-queue-item={item.id}
                        data-queue-risk={item.riskLevel}
                        aria-current={isActive ? "true" : undefined}
                        onClick={() => handleSelectPendingItem(item, idx)}
                        onKeyDown={guardButtonRepeat}
                        className={cn(
                          "h-auto! min-h-11 min-w-11 w-full max-w-full shrink! cursor-pointer flex-col items-start justify-start gap-1 px-3! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]",
                          isActive && "ring-1 ring-ring/50",
                        )}
                      >
                        <span className="flex w-full min-w-0 flex-wrap items-center justify-between gap-1">
                          <Badge
                            size="compact"
                            variant={badge.variant}
                            className={badge.className}
                          >
                            {REVIEW_RISK_LABELS[item.riskLevel]}
                          </Badge>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            #{idx + 1}
                          </span>
                        </span>
                        <span className="w-full min-w-0 [overflow-wrap:anywhere] text-xs font-medium leading-snug text-foreground">
                          {item.title}
                        </span>
                      </Button>
                    </li>
                  );
                })}
              </ul>

              {decisions.length > 0 ? (
                <div
                  data-slot="review-session-summary"
                  className="mt-1 flex min-w-0 flex-col gap-1.5 rounded-lg border border-border bg-muted/25 p-2.5 text-xs"
                >
                  <span className="font-medium text-foreground">
                    Handled this session ({decisions.length})
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere] text-muted-foreground">
                    {formatDecisionSummary(countsByAction)}
                  </span>
                </div>
              ) : null}
            </aside>
          </div>
        )}

        {/* Screen-reader live announcements */}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="review-live-status"
          className="sr-only"
        >
          {liveMessage}
        </div>
      </div>
    </AgentPieceCard>
  );
}
