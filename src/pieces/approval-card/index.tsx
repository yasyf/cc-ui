import * as React from "react";
import { cn } from "cn";
import {
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
  type BadgeVariant,
} from "../agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card, CardContent } from "../../shadcn/ui/card.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import { Textarea } from "../../shadcn/ui/textarea.tsx";

export const DEFAULT_TITLE_TEXT = "Action approval";
export const DEFAULT_APPROVE_LABEL = "Approve";
export const DEFAULT_DENY_LABEL = "Deny";
export const DEFAULT_UNDO_LABEL = "Undo decision";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const RESOLVED_LOCAL_NOTE_TEXT = "Recorded locally";
export const NOTE_TABS_NORMALIZED_TEXT =
  "Tabs in the note were converted to spaces.";
export const NOTE_CONTROLS_REMOVED_TEXT =
  "Unsupported control characters were removed from the note.";
export const NOTE_NORMALIZED_BOTH_TEXT =
  "Tabs were converted to spaces and unsupported control characters were removed from the note.";
export const POINTER_TRANSITION_GUARD_MS = 450;
export const MAX_APPROVAL_FACTS = 24;

export const APPROVAL_RISK_LEVELS = [
  "low",
  "medium",
  "high",
  "critical",
] as const;

export type ApprovalRiskLevel = (typeof APPROVAL_RISK_LEVELS)[number];

export const APPROVAL_RISK_LABELS: Record<ApprovalRiskLevel, string> = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
  critical: "Critical risk",
};

export const APPROVAL_DECISION_STATUSES = [
  "pending",
  "approved",
  "denied",
] as const;

export type ApprovalDecisionStatus =
  (typeof APPROVAL_DECISION_STATUSES)[number];

export type ApprovalResolvedDecision = Exclude<
  ApprovalDecisionStatus,
  "pending"
>;

export const APPROVAL_DECISION_LABELS: Record<ApprovalDecisionStatus, string> =
  {
    pending: "Pending approval",
    approved: "Approved",
    denied: "Denied",
  };

export const APPROVAL_REVERSIBILITY_LEVELS = [
  "reversible",
  "partially-reversible",
  "irreversible",
] as const;

export type ApprovalReversibility =
  (typeof APPROVAL_REVERSIBILITY_LEVELS)[number];

export const APPROVAL_REVERSIBILITY_LABELS: Record<
  ApprovalReversibility,
  string
> = {
  reversible: "Reversible",
  "partially-reversible": "Partially reversible",
  irreversible: "Irreversible",
};

export type ApprovalDecisionSource = "button" | "shortcut";

const VALID_RISK_LEVELS = new Set<string>(APPROVAL_RISK_LEVELS);
const VALID_DECISION_STATUSES = new Set<string>(APPROVAL_DECISION_STATUSES);
const VALID_REVERSIBILITIES = new Set<string>(APPROVAL_REVERSIBILITY_LEVELS);

const RISK_BADGE_VARIANT: Record<ApprovalRiskLevel, BadgeVariant> = {
  low: "muted",
  medium: "secondary",
  high: "destructive",
  critical: "destructive",
};

const RISK_ACCENT_CLASS: Record<ApprovalRiskLevel, string> = {
  low: "border-l-4 border-l-muted-foreground/45",
  medium: "border-l-4 border-l-foreground/55",
  high: "border-l-4 border-l-destructive/80",
  critical: "border-l-4 border-l-destructive",
};

const RISK_CALLOUT_CLASS: Record<ApprovalRiskLevel, string> = {
  low: "border-border bg-muted/35",
  medium: "border-foreground/20 bg-muted/45",
  high: "border-destructive/35 bg-destructive/5",
  critical: "border-destructive/50 bg-destructive/10",
};

const DECISION_AGENT_STATUS: Record<ApprovalDecisionStatus, AgentStatus> = {
  pending: "waiting",
  approved: "done",
  denied: "failed",
};

const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;

const UNSAFE_MULTILINE_RE =
  /[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;

const NOTE_LINE_SEPARATOR_RE = /\r\n?|\u2028|\u2029/g;
const NOTE_TAB_RE = /\t/g;
const NOTE_SPACED_CONTROLS_RE =
  / (?:[\u0000-\u0008\u000b-\u000c\u000e-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]+ )+/g;
const NOTE_STRIP_CONTROLS_RE =
  /[\u0000-\u0008\u000b-\u000c\u000e-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

const EDITABLE_ROLES = new Set([
  "textbox",
  "searchbox",
  "combobox",
  "spinbutton",
]);

export interface ApprovalFact {
  label: string;
  value: string;
}

export interface ApprovalProposal {
  id: string;
  actionTitle: string;
  actionSummary: string;
  riskLevel: ApprovalRiskLevel;
  riskSummary: string;
  toolName?: string | null;
  command?: string | null;
  target?: string | null;
  reversibility?: ApprovalReversibility | null;
  agentLabel?: string | null;
  scopeLabel?: string | null;
  requestedAt?: string | null;
  impacts?: readonly ApprovalFact[] | null;
  details?: readonly ApprovalFact[] | null;
}

export interface ApprovalResolvedProposal {
  id: string;
  actionTitle: string;
  actionSummary: string;
  riskLevel: ApprovalRiskLevel;
  riskLabel: string;
  riskSummary: string;
  toolName?: string;
  command?: string;
  target?: string;
  reversibility?: ApprovalReversibility;
  reversibilityLabel?: string;
  agentLabel?: string;
  scopeLabel?: string;
  requestedAt?: string;
  impacts: readonly ApprovalFact[];
  details: readonly ApprovalFact[];
}

export interface ApprovalCardModel {
  title: string;
  description?: string;
  ariaLabel?: string;
  proposal: ApprovalResolvedProposal;
  controlledDecision?: ApprovalDecisionStatus;
  defaultDecision: ApprovalDecisionStatus;
  resolvedBy?: string;
  resolvedAt?: string;
  resolvedNote?: string;
  defaultNote: string;
  approveLabel: string;
  denyLabel: string;
  undoLabel: string;
  allowNote: boolean;
  allowUndo: boolean;
  shortcutsEnabled: boolean;
  defaultDetailsOpen: boolean;
}

export interface ApprovalDecisionEvent {
  proposalId: string;
  decision: ApprovalResolvedDecision;
  note: string;
  source: ApprovalDecisionSource;
}

export interface ApprovalResetEvent {
  proposalId: string;
  previousDecision: ApprovalResolvedDecision;
  source: ApprovalDecisionSource;
}

export interface ApprovalCardProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  proposal: ApprovalProposal;
  decision?: ApprovalDecisionStatus;
  defaultDecision?: ApprovalDecisionStatus;
  resolvedBy?: string | null;
  resolvedAt?: string | null;
  resolvedNote?: string | null;
  defaultNote?: string;
  approveLabel?: string;
  denyLabel?: string;
  undoLabel?: string;
  allowNote?: boolean;
  allowUndo?: boolean;
  shortcutsEnabled?: boolean;
  defaultDetailsOpen?: boolean;
  onApprove?: (event: ApprovalDecisionEvent) => void;
  onDeny?: (event: ApprovalDecisionEvent) => void;
  onDecisionChange?: (event: ApprovalDecisionEvent) => void;
  onReset?: (event: ApprovalResetEvent) => void;
  className?: string;
}

export interface KeyboardTargetLike {
  tagName?: unknown;
  isContentEditable?: unknown;
  getAttribute?: (name: string) => string | null;
  parentElement?: KeyboardTargetLike | null;
}

export interface ApprovalShortcutKeyEvent {
  key: string;
  repeat?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
  defaultPrevented?: boolean;
  target?: EventTarget | KeyboardTargetLike | null;
}

export interface ApprovalShortcutContext {
  status: ApprovalDecisionStatus;
  hasDetails: boolean;
  detailsOpen: boolean;
  allowUndo: boolean;
  shortcutsEnabled: boolean;
}

export type ApprovalShortcutAction =
  | "approve"
  | "deny"
  | "toggle-details"
  | "undo"
  | "close-details"
  | "suppress-repeat"
  | null;

export interface SanitizedDecisionNoteResult {
  value: string;
  normalizedTabs: boolean;
  removedControls: boolean;
  changed: boolean;
}

export interface PointerTransitionGuardInput {
  lastTransitionAtMs: number | null;
  nowMs: number;
  isPointerClick: boolean;
  guardMs?: number;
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
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string when provided`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(
      `${field} must not contain control, newline, or bidi characters`,
    );
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateOptionalNoteText(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string when provided`);
  }
  if (UNSAFE_MULTILINE_RE.test(value)) {
    throw new TypeError(
      `${field} must not contain control or bidi characters`,
    );
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateOptionalBoolean(
  value: unknown,
  field: string,
  fallback: boolean,
): boolean {
  if (value === undefined) return fallback;
  if (typeof value !== "boolean") {
    throw new TypeError(`${field} must be a boolean when provided`);
  }
  return value;
}

function validateFacts(
  value: unknown,
  field: string,
): readonly ApprovalFact[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array when provided`);
  }
  if (value.length > MAX_APPROVAL_FACTS) {
    throw new TypeError(`${field} cannot exceed ${MAX_APPROVAL_FACTS} entries`);
  }
  return value.map((item, idx) => {
    if (!isPlainObject(item)) {
      throw new TypeError(`${field}[${idx}] must be an object`);
    }
    return {
      label: validateRequiredText(item.label, `${field}[${idx}].label`),
      value: validateRequiredText(item.value, `${field}[${idx}].value`),
    };
  });
}

function validateDecisionStatus(
  value: unknown,
  field: string,
): ApprovalDecisionStatus | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !VALID_DECISION_STATUSES.has(value)) {
    throw new TypeError(
      `${field} must be one of: ${APPROVAL_DECISION_STATUSES.join(", ")}`,
    );
  }
  return value as ApprovalDecisionStatus;
}

function validateProposal(value: unknown): ApprovalResolvedProposal {
  if (!isPlainObject(value)) {
    throw new TypeError("proposal must be an object");
  }

  const id = validateRequiredText(value.id, "proposal.id");
  const actionTitle = validateRequiredText(
    value.actionTitle,
    "proposal.actionTitle",
  );
  const actionSummary = validateRequiredText(
    value.actionSummary,
    "proposal.actionSummary",
  );
  if (
    typeof value.riskLevel !== "string" ||
    !VALID_RISK_LEVELS.has(value.riskLevel)
  ) {
    throw new TypeError(
      `proposal.riskLevel must be one of: ${APPROVAL_RISK_LEVELS.join(", ")}`,
    );
  }
  const riskLevel = value.riskLevel as ApprovalRiskLevel;
  const riskSummary = validateRequiredText(
    value.riskSummary,
    "proposal.riskSummary",
  );

  let reversibility: ApprovalReversibility | undefined;
  if (value.reversibility !== undefined && value.reversibility !== null) {
    if (
      typeof value.reversibility !== "string" ||
      !VALID_REVERSIBILITIES.has(value.reversibility)
    ) {
      throw new TypeError(
        `proposal.reversibility must be one of: ${APPROVAL_REVERSIBILITY_LEVELS.join(", ")}`,
      );
    }
    reversibility = value.reversibility as ApprovalReversibility;
  }

  return {
    id,
    actionTitle,
    actionSummary,
    riskLevel,
    riskLabel: APPROVAL_RISK_LABELS[riskLevel],
    riskSummary,
    toolName: validateOptionalText(value.toolName, "proposal.toolName"),
    command: validateOptionalText(value.command, "proposal.command"),
    target: validateOptionalText(value.target, "proposal.target"),
    reversibility,
    reversibilityLabel: reversibility
      ? APPROVAL_REVERSIBILITY_LABELS[reversibility]
      : undefined,
    agentLabel: validateOptionalText(value.agentLabel, "proposal.agentLabel"),
    scopeLabel: validateOptionalText(value.scopeLabel, "proposal.scopeLabel"),
    requestedAt: validateOptionalText(
      value.requestedAt,
      "proposal.requestedAt",
    ),
    impacts: validateFacts(value.impacts, "proposal.impacts"),
    details: validateFacts(value.details, "proposal.details"),
  };
}

export function buildApprovalCardModel(
  props: ApprovalCardProps,
): ApprovalCardModel {
  if (!isPlainObject(props)) {
    throw new TypeError("ApprovalCard props must be an object");
  }

  const title =
    validateOptionalText(props.title, "title") ?? DEFAULT_TITLE_TEXT;
  const description = validateOptionalText(props.description, "description");
  const ariaLabel = validateOptionalText(props.ariaLabel, "ariaLabel");
  const proposal = validateProposal(props.proposal);

  const controlledDecision = validateDecisionStatus(props.decision, "decision");
  const defaultDecision =
    validateDecisionStatus(props.defaultDecision, "defaultDecision") ??
    "pending";

  const resolvedBy = validateOptionalText(props.resolvedBy, "resolvedBy");
  const resolvedAt = validateOptionalText(props.resolvedAt, "resolvedAt");
  const resolvedNote = validateOptionalNoteText(
    props.resolvedNote,
    "resolvedNote",
  );
  const defaultNote =
    validateOptionalNoteText(props.defaultNote, "defaultNote") ?? "";

  const approveLabel =
    validateOptionalText(props.approveLabel, "approveLabel") ??
    DEFAULT_APPROVE_LABEL;
  const denyLabel =
    validateOptionalText(props.denyLabel, "denyLabel") ?? DEFAULT_DENY_LABEL;
  const undoLabel =
    validateOptionalText(props.undoLabel, "undoLabel") ?? DEFAULT_UNDO_LABEL;

  const allowNote = validateOptionalBoolean(props.allowNote, "allowNote", true);
  const allowUndo = validateOptionalBoolean(props.allowUndo, "allowUndo", true);
  const shortcutsEnabled = validateOptionalBoolean(
    props.shortcutsEnabled,
    "shortcutsEnabled",
    true,
  );
  const defaultDetailsOpen = validateOptionalBoolean(
    props.defaultDetailsOpen,
    "defaultDetailsOpen",
    false,
  );

  return {
    title,
    description,
    ariaLabel,
    proposal,
    controlledDecision,
    defaultDecision,
    resolvedBy,
    resolvedAt,
    resolvedNote,
    defaultNote,
    approveLabel,
    denyLabel,
    undoLabel,
    allowNote,
    allowUndo,
    shortcutsEnabled,
    defaultDetailsOpen,
  };
}

export function validateApprovalCardProps(props: ApprovalCardProps): void {
  buildApprovalCardModel(props);
}

export function sanitizeDecisionNote(raw: string): SanitizedDecisionNoteResult {
  if (typeof raw !== "string") {
    throw new TypeError("note must be a string");
  }
  const normalizedLines = raw.replace(NOTE_LINE_SEPARATOR_RE, "\n");
  const normalizedTabs = NOTE_TAB_RE.test(normalizedLines);
  NOTE_TAB_RE.lastIndex = 0;
  const withoutTabs = normalizedLines.replace(NOTE_TAB_RE, " ");
  const removedControls = NOTE_STRIP_CONTROLS_RE.test(withoutTabs);
  NOTE_STRIP_CONTROLS_RE.lastIndex = 0;
  const collapsedSpaced = withoutTabs.replace(NOTE_SPACED_CONTROLS_RE, " ");
  const value = collapsedSpaced.replace(NOTE_STRIP_CONTROLS_RE, "");
  return {
    value,
    normalizedTabs,
    removedControls,
    changed: value !== raw,
  };
}

export function shouldSuppressPointerTransition({
  lastTransitionAtMs,
  nowMs,
  isPointerClick,
  guardMs = POINTER_TRANSITION_GUARD_MS,
}: PointerTransitionGuardInput): boolean {
  if (!isPointerClick) return false;
  if (lastTransitionAtMs === null) return false;
  const elapsed = nowMs - lastTransitionAtMs;
  return elapsed >= 0 && elapsed < guardMs;
}

function isEditableElementLike(el: KeyboardTargetLike): boolean {
  if (typeof el.tagName === "string") {
    const tag = el.tagName.toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      return true;
    }
  }
  if (el.isContentEditable === true) return true;
  if (typeof el.getAttribute === "function") {
    const ce = el.getAttribute("contenteditable");
    if (ce !== null && ce.toLowerCase() !== "false") {
      return true;
    }
    const role = el.getAttribute("role")?.trim().toLowerCase();
    if (role && EDITABLE_ROLES.has(role)) {
      return true;
    }
  }
  return false;
}

export function isEditableKeyboardTarget(
  target: EventTarget | KeyboardTargetLike | null | undefined,
): boolean {
  if (!target || typeof target !== "object") return false;
  let current: KeyboardTargetLike | null | undefined =
    target as KeyboardTargetLike;
  let depth = 0;
  while (current && depth < 64) {
    if (isEditableElementLike(current)) return true;
    current = current.parentElement;
    depth += 1;
  }
  return false;
}

export function resolveApprovalShortcut(
  event: ApprovalShortcutKeyEvent,
  context: ApprovalShortcutContext,
): ApprovalShortcutAction {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.keyCode === 229 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey
  ) {
    return null;
  }
  if (isEditableKeyboardTarget(event.target)) {
    return null;
  }

  const key = event.key;
  const lower = key.length === 1 ? key.toLowerCase() : key;

  if (event.repeat) {
    if (
      key === "Enter" ||
      key === " " ||
      key === "Escape" ||
      (context.shortcutsEnabled &&
        (lower === "a" || lower === "d" || lower === "i" || lower === "u"))
    ) {
      return "suppress-repeat";
    }
    return null;
  }

  if (key === "Escape" && context.detailsOpen) {
    return "close-details";
  }

  if (!context.shortcutsEnabled) {
    return null;
  }

  if (lower === "a" && context.status === "pending") {
    return "approve";
  }
  if (lower === "d" && context.status === "pending") {
    return "deny";
  }
  if (lower === "i" && context.hasDetails) {
    return "toggle-details";
  }
  if (lower === "u" && context.status !== "pending" && context.allowUndo) {
    return "undo";
  }

  return null;
}

export function formatApprovalStatusAnnouncement(
  status: ApprovalDecisionStatus,
  actionTitle: string,
  note?: string,
): string {
  const trimmedNote = note?.trim() ?? "";
  if (status === "approved") {
    return trimmedNote.length > 0
      ? `Approved: ${actionTitle}. Note recorded.`
      : `Approved: ${actionTitle}.`;
  }
  if (status === "denied") {
    return trimmedNote.length > 0
      ? `Denied: ${actionTitle}. Note recorded.`
      : `Denied: ${actionTitle}.`;
  }
  return `Decision cleared: ${actionTitle} is pending approval.`;
}

export function formatShortcutHint(options: {
  status: ApprovalDecisionStatus;
  hasDetails: boolean;
  allowUndo: boolean;
}): string {
  const parts: string[] = [];
  if (options.status === "pending") {
    parts.push("A approve", "D deny");
  } else if (options.allowUndo) {
    parts.push("U undo");
  }
  if (options.hasDetails) {
    parts.push("I details");
  }
  return parts.length > 0 ? `Focused shortcuts: ${parts.join(" · ")}` : "";
}

function getMonotonicNowMs(): number {
  return typeof performance !== "undefined" &&
    typeof performance.now === "function"
    ? performance.now()
    : Date.now();
}

function getActiveElementInRoot(node: HTMLElement | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if (root instanceof ShadowRoot) {
    return root.activeElement;
  }
  return node.ownerDocument.activeElement;
}

function RiskIcon({ level }: { level: ApprovalRiskLevel }) {
  if (level === "low") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3.5 shrink-0"
      >
        <circle cx="8" cy="8" r="6" />
        <path d="M8 7v4" />
        <circle cx="8" cy="5" r="0.5" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-3.5 shrink-0"
    >
      <path d="M8 2.2 14 13H2L8 2.2Z" />
      <path d="M8 6.2v3.2" />
      <circle cx="8" cy="11.3" r="0.5" fill="currentColor" />
    </svg>
  );
}

function DecisionIcon({ decision }: { decision: ApprovalResolvedDecision }) {
  if (decision === "approved") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 shrink-0"
      >
        <circle cx="8" cy="8" r="6.2" />
        <path d="m5.2 8.2 1.9 1.9 3.7-4" />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <circle cx="8" cy="8" r="6.2" />
      <path d="m5.6 5.6 4.8 4.8M10.4 5.6l-4.8 4.8" />
    </svg>
  );
}

function ShortcutKeycap({ keyLabel }: { keyLabel: string }) {
  return (
    <kbd
      aria-hidden="true"
      data-slot="approval-keycap"
      className="inline-flex min-w-5 items-center justify-center rounded border border-current/25 bg-current/10 px-1.5 py-0.5 font-mono text-[11px] leading-none font-semibold"
    >
      {keyLabel}
    </kbd>
  );
}

type PendingFocusTarget =
  | "undo"
  | "resolution"
  | "approve"
  | "deny"
  | "details-trigger"
  | null;

const useIsomorphicLayoutEffect =
  typeof document !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function ApprovalCard(props: ApprovalCardProps) {
  const model = buildApprovalCardModel(props);
  const { onApprove, onDeny, onDecisionChange, onReset, className } = props;
  const { proposal } = model;

  const isControlled = model.controlledDecision !== undefined;
  const [uncontrolledDecision, setUncontrolledDecision] =
    React.useState<ApprovalDecisionStatus>(model.defaultDecision);
  const [note, setNote] = React.useState<string>(model.defaultNote);
  const [recordedNote, setRecordedNote] = React.useState<string>(
    model.defaultNote,
  );
  const [noteNotice, setNoteNotice] = React.useState<string>("");
  const [detailsOpen, setDetailsOpen] = React.useState<boolean>(
    model.defaultDetailsOpen,
  );
  const [liveStatus, setLiveStatus] = React.useState<string>("");
  const [pendingFocus, setPendingFocus] =
    React.useState<PendingFocusTarget>(null);

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const approveButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const denyButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const undoButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const resolutionRef = React.useRef<HTMLDivElement | null>(null);
  const detailsTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const lastPointerTransitionRef = React.useRef<{
    atMs: number;
    proposalId: string;
  } | null>(null);
  const recentPointerDownAtMsRef = React.useRef<number | null>(null);

  const baseId = React.useId();
  const noteInputId = `${baseId}-note`;
  const noteNoticeId = `${baseId}-note-notice`;
  const detailsTriggerId = `${baseId}-details-trigger`;
  const detailsPanelId = `${baseId}-details-panel`;

  const prevProposalIdRef = React.useRef<string>(proposal.id);
  React.useEffect(() => {
    if (prevProposalIdRef.current !== proposal.id) {
      prevProposalIdRef.current = proposal.id;
      lastPointerTransitionRef.current = null;
      recentPointerDownAtMsRef.current = null;
      if (!isControlled) {
        setUncontrolledDecision(model.defaultDecision);
      }
      setNote(model.defaultNote);
      setRecordedNote(model.defaultNote);
      setNoteNotice("");
      setDetailsOpen(model.defaultDetailsOpen);
      setLiveStatus("");
    }
  }, [
    isControlled,
    model.defaultDecision,
    model.defaultDetailsOpen,
    model.defaultNote,
    proposal.id,
  ]);

  const status: ApprovalDecisionStatus =
    model.controlledDecision ?? uncontrolledDecision;

  const hasDetails = proposal.details.length > 0;
  const displayedResolvedNote = model.resolvedNote ?? recordedNote;

  useIsomorphicLayoutEffect(() => {
    if (!pendingFocus) return;
    const target = pendingFocus;
    setPendingFocus(null);

    if (target === "undo") {
      if (undoButtonRef.current) {
        undoButtonRef.current.focus();
      } else {
        resolutionRef.current?.focus();
      }
    } else if (target === "resolution") {
      resolutionRef.current?.focus();
    } else if (target === "approve") {
      approveButtonRef.current?.focus();
    } else if (target === "deny") {
      denyButtonRef.current?.focus();
    } else if (target === "details-trigger") {
      detailsTriggerRef.current?.focus();
    }
  }, [pendingFocus, status, detailsOpen]);

  const handleNoteChange = React.useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      const sanitized = sanitizeDecisionNote(event.target.value);
      setNote(sanitized.value);
      if (sanitized.normalizedTabs && sanitized.removedControls) {
        setNoteNotice(NOTE_NORMALIZED_BOTH_TEXT);
      } else if (sanitized.normalizedTabs) {
        setNoteNotice(NOTE_TABS_NORMALIZED_TEXT);
      } else if (sanitized.removedControls) {
        setNoteNotice(NOTE_CONTROLS_REMOVED_TEXT);
      } else if (sanitized.value.length === 0) {
        setNoteNotice("");
      }
    },
    [],
  );

  const handleDecisionPointerDown = React.useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (
        event.pointerType === "touch" ||
        event.pointerType === "mouse" ||
        event.pointerType === "pen"
      ) {
        recentPointerDownAtMsRef.current = getMonotonicNowMs();
      }
    },
    [],
  );

  const shouldAllowDecisionClick = React.useCallback(
    (
      event: React.MouseEvent<HTMLButtonElement>,
    ): { allowed: boolean; isPointerClick: boolean; nowMs: number } => {
      const nowMs = getMonotonicNowMs();
      const pointerDownAt = recentPointerDownAtMsRef.current;
      recentPointerDownAtMsRef.current = null;
      const isPointerClick =
        event.detail > 0 ||
        (pointerDownAt !== null &&
          nowMs - pointerDownAt >= 0 &&
          nowMs - pointerDownAt <= 150);
      const last = lastPointerTransitionRef.current;
      const lastAtMs =
        last && last.proposalId === proposal.id ? last.atMs : null;
      if (
        shouldSuppressPointerTransition({
          lastTransitionAtMs: lastAtMs,
          nowMs,
          isPointerClick,
        })
      ) {
        return { allowed: false, isPointerClick, nowMs };
      }
      return { allowed: true, isPointerClick, nowMs };
    },
    [proposal.id],
  );

  const commitDecision = React.useCallback(
    (
      nextDecision: ApprovalResolvedDecision,
      source: ApprovalDecisionSource,
    ): boolean => {
      if (status !== "pending") return false;
      const sanitized = sanitizeDecisionNote(note);
      const validatedNote =
        validateOptionalNoteText(sanitized.value.trim(), "note") ?? "";
      if (!isControlled) {
        setUncontrolledDecision(nextDecision);
      }
      setNote(validatedNote);
      setRecordedNote(validatedNote);
      setNoteNotice("");
      setLiveStatus(
        formatApprovalStatusAnnouncement(
          nextDecision,
          proposal.actionTitle,
          validatedNote,
        ),
      );
      setPendingFocus(model.allowUndo ? "undo" : "resolution");

      const event: ApprovalDecisionEvent = {
        proposalId: proposal.id,
        decision: nextDecision,
        note: validatedNote,
        source,
      };
      if (nextDecision === "approved") {
        onApprove?.(event);
      } else {
        onDeny?.(event);
      }
      onDecisionChange?.(event);
      return true;
    },
    [
      isControlled,
      model.allowUndo,
      note,
      onApprove,
      onDecisionChange,
      onDeny,
      proposal.actionTitle,
      proposal.id,
      status,
    ],
  );

  const handleReset = React.useCallback(
    (source: ApprovalDecisionSource): boolean => {
      if (status === "pending" || !model.allowUndo) return false;
      const previousDecision: ApprovalResolvedDecision = status;
      if (!isControlled) {
        setUncontrolledDecision("pending");
      }
      setLiveStatus(
        formatApprovalStatusAnnouncement("pending", proposal.actionTitle),
      );
      setPendingFocus(previousDecision === "approved" ? "approve" : "deny");
      onReset?.({
        proposalId: proposal.id,
        previousDecision,
        source,
      });
      return true;
    },
    [
      isControlled,
      model.allowUndo,
      onReset,
      proposal.actionTitle,
      proposal.id,
      status,
    ],
  );

  const handleApproveButtonClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const check = shouldAllowDecisionClick(event);
      if (!check.allowed) return;
      if (commitDecision("approved", "button") && check.isPointerClick) {
        lastPointerTransitionRef.current = {
          atMs: check.nowMs,
          proposalId: proposal.id,
        };
      }
    },
    [commitDecision, proposal.id, shouldAllowDecisionClick],
  );

  const handleDenyButtonClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const check = shouldAllowDecisionClick(event);
      if (!check.allowed) return;
      if (commitDecision("denied", "button") && check.isPointerClick) {
        lastPointerTransitionRef.current = {
          atMs: check.nowMs,
          proposalId: proposal.id,
        };
      }
    },
    [commitDecision, proposal.id, shouldAllowDecisionClick],
  );

  const handleUndoButtonClick = React.useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const check = shouldAllowDecisionClick(event);
      if (!check.allowed) return;
      if (handleReset("button") && check.isPointerClick) {
        lastPointerTransitionRef.current = {
          atMs: check.nowMs,
          proposalId: proposal.id,
        };
      }
    },
    [handleReset, proposal.id, shouldAllowDecisionClick],
  );

  const handleDetailsOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setDetailsOpen(nextOpen);
      setLiveStatus(
        nextOpen
          ? `Expanded action details for ${proposal.actionTitle}.`
          : `Collapsed action details for ${proposal.actionTitle}.`,
      );
    },
    [proposal.actionTitle],
  );

  const handleStageKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      recentPointerDownAtMsRef.current = null;
      const action = resolveApprovalShortcut(
        {
          key: event.key,
          repeat: event.repeat,
          altKey: event.altKey,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          isComposing:
            event.nativeEvent.isComposing ||
            event.keyCode === 229,
          keyCode: event.keyCode,
          defaultPrevented: event.defaultPrevented,
          target: event.target,
        },
        {
          status,
          hasDetails,
          detailsOpen,
          allowUndo: model.allowUndo,
          shortcutsEnabled: model.shortcutsEnabled,
        },
      );

      if (!action) return;

      if (action === "suppress-repeat") {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      if (action === "close-details") {
        const activeEl = getActiveElementInRoot(stageRef.current);
        if (
          activeEl &&
          stageRef.current &&
          stageRef.current.contains(activeEl)
        ) {
          event.preventDefault();
          event.stopPropagation();
          handleDetailsOpenChange(false);
          setPendingFocus("details-trigger");
        }
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      if (action === "approve") {
        commitDecision("approved", "shortcut");
      } else if (action === "deny") {
        commitDecision("denied", "shortcut");
      } else if (action === "toggle-details") {
        handleDetailsOpenChange(!detailsOpen);
      } else if (action === "undo") {
        handleReset("shortcut");
      }
    },
    [
      commitDecision,
      detailsOpen,
      handleDetailsOpenChange,
      handleReset,
      hasDetails,
      model.allowUndo,
      model.shortcutsEnabled,
      status,
    ],
  );

  const shortcutHint = model.shortcutsEnabled
    ? formatShortcutHint({
        status,
        hasDetails,
        allowUndo: model.allowUndo,
      })
    : "";

  return (
    <AgentPieceCard
      piece="approval-card"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel ?? model.title}
      className={className}
      contentClassName="px-4 sm:px-6"
    >
      <div
        ref={stageRef}
        role="region"
        aria-label={`${model.title} · ${proposal.actionTitle}`}
        tabIndex={0}
        data-slot="approval-card-stage"
        data-proposal-id={proposal.id}
        data-decision={status}
        data-risk-level={proposal.riskLevel}
        onKeyDown={handleStageKeyDown}
        className="flex min-w-0 flex-col gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background forced-colors:focus-visible:[outline:2px_solid_Highlight] forced-colors:focus-visible:outline-offset-2"
      >
        <Card
          data-slot="approval-proposal-card"
          className={cn(
            "min-w-0 gap-0 py-4 shadow-xs",
            RISK_ACCENT_CLASS[proposal.riskLevel],
          )}
        >
          <CardContent className="flex min-w-0 flex-col gap-3.5 px-4 sm:px-5">
            {/* Badges: Risk level, decision status, reversibility */}
            <div
              data-slot="approval-badges"
              className="flex min-w-0 flex-wrap items-center gap-1.5"
            >
              <Badge
                variant={RISK_BADGE_VARIANT[proposal.riskLevel]}
                size="default"
                data-slot="approval-risk-badge"
                data-risk-level={proposal.riskLevel}
              >
                <RiskIcon level={proposal.riskLevel} />
                {proposal.riskLabel}
              </Badge>
              <AgentStatusBadge
                status={DECISION_AGENT_STATUS[status]}
                label={APPROVAL_DECISION_LABELS[status]}
                slot="approval-status-badge"
                size="default"
              />
              {proposal.reversibilityLabel ? (
                <Badge
                  variant="outline"
                  size="compact"
                  data-slot="approval-reversibility-badge"
                >
                  {proposal.reversibilityLabel}
                </Badge>
              ) : null}
            </div>

            {/* Metadata context row */}
            <div
              data-slot="approval-meta"
              className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
            >
              {proposal.agentLabel ? (
                <span
                  data-slot="approval-agent"
                  className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]"
                >
                  Agent: {proposal.agentLabel}
                </span>
              ) : null}
              {proposal.scopeLabel ? (
                <span
                  data-slot="approval-scope"
                  className="min-w-0 [overflow-wrap:anywhere]"
                >
                  Scope: {proposal.scopeLabel}
                </span>
              ) : null}
              <span
                data-slot="approval-requested-at"
                className="min-w-0 [overflow-wrap:anywhere]"
              >
                Requested: {proposal.requestedAt ?? TIME_NOT_RECORDED_TEXT}
              </span>
            </div>

            {/* Proposed action summary & command/target */}
            <div
              data-slot="approval-action-section"
              className="flex min-w-0 flex-col gap-2"
            >
              <h3
                data-slot="approval-action-title"
                className="m-0 min-w-0 text-base font-semibold leading-snug text-foreground [overflow-wrap:anywhere]"
              >
                {proposal.actionTitle}
              </h3>
              <p
                data-slot="approval-action-summary"
                className="m-0 min-w-0 text-sm text-muted-foreground [overflow-wrap:anywhere]"
              >
                {proposal.actionSummary}
              </p>

              {proposal.toolName || proposal.target || proposal.command ? (
                <div
                  data-slot="approval-command-box"
                  className="flex min-w-0 flex-col gap-1.5 rounded-lg border bg-muted/40 px-3 py-2.5 text-xs"
                >
                  {proposal.toolName || proposal.target ? (
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                      {proposal.toolName ? (
                        <span
                          data-slot="approval-tool-name"
                          className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]"
                        >
                          Tool: {proposal.toolName}
                        </span>
                      ) : null}
                      {proposal.target ? (
                        <span
                          data-slot="approval-target"
                          className="min-w-0 [overflow-wrap:anywhere]"
                        >
                          Target: {proposal.target}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  {proposal.command ? (
                    <pre
                      data-slot="approval-command"
                      className="m-0 min-w-0 max-w-full whitespace-pre-wrap rounded bg-background/80 px-2 py-1.5 font-mono text-xs text-foreground [overflow-wrap:anywhere]"
                    >
                      <code>{proposal.command}</code>
                    </pre>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Risk & impact inspection callout */}
            <div
              data-slot="approval-risk-section"
              className={cn(
                "flex min-w-0 flex-col gap-2 rounded-lg border px-3 py-2.5",
                RISK_CALLOUT_CLASS[proposal.riskLevel],
              )}
            >
              <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-foreground">
                <RiskIcon level={proposal.riskLevel} />
                <span>Risk &amp; impact before authorizing</span>
              </div>
              <p
                data-slot="approval-risk-summary"
                className="m-0 min-w-0 text-sm text-foreground [overflow-wrap:anywhere]"
              >
                {proposal.riskSummary}
              </p>
              {proposal.impacts.length > 0 ? (
                <dl
                  data-slot="approval-impacts"
                  className="m-0 grid min-w-0 grid-cols-1 gap-1.5 pt-1 text-xs sm:grid-cols-2"
                >
                  {proposal.impacts.map((impact) => (
                    <div
                      key={`${impact.label}:${impact.value}`}
                      data-slot="approval-impact-item"
                      className="flex min-w-0 flex-col gap-0.5 rounded-md bg-background/70 px-2.5 py-1.5"
                    >
                      <dt className="min-w-0 font-medium text-muted-foreground [overflow-wrap:anywhere]">
                        {impact.label}
                      </dt>
                      <dd className="m-0 min-w-0 text-foreground [overflow-wrap:anywhere]">
                        {impact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>

            {/* Collapsible inspection details */}
            {hasDetails ? (
              <Collapsible
                open={detailsOpen}
                onOpenChange={handleDetailsOpenChange}
                className="min-w-0"
              >
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex min-w-0 items-center">
                    <CollapsibleTrigger asChild>
                      <Button
                        ref={detailsTriggerRef}
                        id={detailsTriggerId}
                        type="button"
                        variant="outline"
                        data-approval-details-trigger=""
                        aria-controls={detailsPanelId}
                        className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                      >
                        <AgentChevron open={detailsOpen} direction="down" />
                        <span>
                          {detailsOpen
                            ? `Hide action details (${proposal.details.length})`
                            : `Inspect action details (${proposal.details.length})`}
                        </span>
                        {model.shortcutsEnabled ? (
                          <ShortcutKeycap keyLabel="I" />
                        ) : null}
                      </Button>
                    </CollapsibleTrigger>
                  </div>
                  <CollapsibleContent
                    id={detailsPanelId}
                    role="region"
                    aria-labelledby={detailsTriggerId}
                    data-slot="approval-details-panel"
                    className="min-w-0 rounded-lg border bg-muted/25 px-3 py-2.5"
                  >
                    <dl className="m-0 grid min-w-0 grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                      {proposal.details.map((fact) => (
                        <div
                          key={`${fact.label}:${fact.value}`}
                          data-slot="approval-detail-fact"
                          className="flex min-w-0 flex-col gap-0.5"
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
                </div>
              </Collapsible>
            ) : null}

            {/* Pending state: optional note + Approve / Deny controls */}
            {status === "pending" ? (
              <div
                data-slot="approval-pending-controls"
                className="flex min-w-0 flex-col gap-3 border-t pt-3"
              >
                {model.allowNote ? (
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor={noteInputId}
                      className="text-xs font-medium text-muted-foreground"
                    >
                      Decision note (optional)
                    </label>
                    <Textarea
                      id={noteInputId}
                      data-approval-note=""
                      rows={2}
                      value={note}
                      aria-describedby={noteNotice ? noteNoticeId : undefined}
                      onChange={handleNoteChange}
                      placeholder="Add context before approving or denying…"
                      className="min-h-11 min-w-0 max-w-full bg-background text-sm [overflow-wrap:anywhere]"
                    />
                    {noteNotice ? (
                      <p
                        id={noteNoticeId}
                        data-slot="approval-note-notice"
                        className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                      >
                        {noteNotice}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div
                  data-slot="approval-actions"
                  className="flex min-w-0 flex-wrap items-center gap-2"
                >
                  <Button
                    ref={approveButtonRef}
                    type="button"
                    variant="default"
                    data-approval-approve=""
                    onPointerDown={handleDecisionPointerDown}
                    onClick={handleApproveButtonClick}
                    className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-4! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                  >
                    <span>{model.approveLabel}</span>
                    {model.shortcutsEnabled ? (
                      <ShortcutKeycap keyLabel="A" />
                    ) : null}
                  </Button>
                  <Button
                    ref={denyButtonRef}
                    type="button"
                    variant="outline"
                    data-approval-deny=""
                    onPointerDown={handleDecisionPointerDown}
                    onClick={handleDenyButtonClick}
                    className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-4! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                  >
                    <span>{model.denyLabel}</span>
                    {model.shortcutsEnabled ? (
                      <ShortcutKeycap keyLabel="D" />
                    ) : null}
                  </Button>
                </div>
              </div>
            ) : (
              /* Resolved state */
              <div
                ref={resolutionRef}
                tabIndex={-1}
                data-slot="approval-resolution"
                data-decision={status}
                className={cn(
                  "flex min-w-0 flex-col gap-2.5 rounded-lg border px-3.5 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background forced-colors:focus-visible:[outline:2px_solid_Highlight] forced-colors:focus-visible:outline-offset-2",
                  status === "approved"
                    ? "border-border bg-secondary/45"
                    : "border-destructive/40 bg-destructive/5",
                )}
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground">
                    <DecisionIcon decision={status} />
                    <span
                      data-slot="approval-resolution-heading"
                      className="min-w-0 [overflow-wrap:anywhere]"
                    >
                      {status === "approved"
                        ? "Action approved"
                        : "Action denied"}
                    </span>
                  </div>
                  <span
                    data-slot="approval-resolution-time"
                    className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    {model.resolvedAt ?? RESOLVED_LOCAL_NOTE_TEXT}
                  </span>
                </div>

                <p
                  data-slot="approval-resolution-summary"
                  className="m-0 min-w-0 text-sm text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {status === "approved"
                    ? `Authorized: ${proposal.actionTitle}.`
                    : `Blocked: ${proposal.actionTitle}.`}
                  {model.resolvedBy ? ` Reviewer: ${model.resolvedBy}.` : ""}
                </p>

                {displayedResolvedNote ? (
                  <p
                    data-slot="approval-resolution-note"
                    className="m-0 min-w-0 whitespace-pre-wrap rounded-md border bg-background/80 px-2.5 py-1.5 text-xs text-foreground [overflow-wrap:anywhere]"
                  >
                    <span className="font-medium text-muted-foreground">
                      Note:{" "}
                    </span>
                    {displayedResolvedNote}
                  </p>
                ) : null}

                {model.allowUndo ? (
                  <div className="flex min-w-0 flex-wrap items-center gap-2 pt-0.5">
                    <Button
                      ref={undoButtonRef}
                      type="button"
                      variant="outline"
                      data-approval-undo=""
                      onPointerDown={handleDecisionPointerDown}
                      onClick={handleUndoButtonClick}
                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                    >
                      <span>{model.undoLabel}</span>
                      {model.shortcutsEnabled ? (
                        <ShortcutKeycap keyLabel="U" />
                      ) : null}
                    </Button>
                  </div>
                ) : null}
              </div>
            )}

            {shortcutHint ? (
              <p
                data-slot="approval-shortcut-hint"
                className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
              >
                {shortcutHint}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="approval-live-status"
          className="sr-only"
        >
          {liveStatus}
        </div>
      </div>
    </AgentPieceCard>
  );
}
