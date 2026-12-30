import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";
import { Input } from "../../shadcn/ui/input.tsx";
import { Textarea } from "../../shadcn/ui/textarea.tsx";
import {
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";

export const HANDOFF_CONTROL_STATES = [
  "awaiting-human",
  "human-in-control",
  "handed-back",
] as const;

export type HandoffControlState = (typeof HANDOFF_CONTROL_STATES)[number];

export const HANDOFF_MESSAGE_ROLES = [
  "requester",
  "agent",
  "human",
  "system",
] as const;

export type HandoffMessageRole = (typeof HANDOFF_MESSAGE_ROLES)[number];

export const DEFAULT_TITLE_TEXT = "Handoff request";
export const DEFAULT_HUMAN_LABEL = "You";
export const DEFAULT_TAKE_OVER_LABEL = "Take over conversation";
export const DEFAULT_TAKE_OVER_AGAIN_LABEL = "Take over again";
export const DEFAULT_HAND_BACK_LABEL = "Hand back to agent";
export const DEFAULT_SEND_REPLY_LABEL = "Send reply";
export const EMPTY_CONVERSATION_TEXT = "No conversation messages recorded.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";

export interface HandoffRequestDetail {
  label: string;
  value: string;
}

export interface HandoffRequestMessage {
  id: string;
  role: HandoffMessageRole;
  sender: string;
  text: string;
  timestamp?: string;
}

export interface HandoffRequestResolvedDetail {
  label: string;
  value: string;
}

export interface HandoffRequestResolvedMessage {
  id: string;
  role: HandoffMessageRole;
  sender: string;
  text: string;
  timestamp?: string;
  isLocal?: boolean;
}

export interface HandoffControlTransition {
  controlState: HandoffControlState;
  previousState: HandoffControlState;
  actorLabel: string;
  note?: string;
  humanRepliesSent: number;
}

export interface HandoffReplyEvent {
  message: HandoffRequestResolvedMessage;
  totalMessages: number;
}

export interface HandoffControlOwnerSummary {
  statusLabel: string;
  ownerLabel: string;
  agentBadgeLabel: string;
  agentStatus: AgentStatus;
}

export interface HandoffRequestModel {
  title: string;
  description?: string;
  ariaLabel: string;
  agentLabel: string;
  humanLabel: string;
  requesterLabel?: string;
  threadLabel?: string;
  requestedAt?: string;
  triggerLabel?: string;
  reason: string;
  details: readonly HandoffRequestResolvedDetail[];
  messages: readonly HandoffRequestResolvedMessage[];
  defaultControlState: HandoffControlState;
  defaultDetailsOpen: boolean;
  allowReply: boolean;
  takeOverLabel: string;
  takeOverAgainLabel: string;
  handBackLabel: string;
  sendReplyLabel: string;
}

export interface HandoffRequestProps {
  title?: string;
  description?: string;
  ariaLabel?: string;
  agentLabel: string;
  humanLabel?: string;
  requesterLabel?: string;
  threadLabel?: string;
  requestedAt?: string;
  triggerLabel?: string;
  reason: string;
  details?: readonly HandoffRequestDetail[];
  messages: readonly HandoffRequestMessage[];
  defaultControlState?: HandoffControlState;
  defaultDetailsOpen?: boolean;
  allowReply?: boolean;
  takeOverLabel?: string;
  takeOverAgainLabel?: string;
  handBackLabel?: string;
  sendReplyLabel?: string;
  onControlChange?: (event: HandoffControlTransition) => void;
  onReplySend?: (event: HandoffReplyEvent) => void;
  className?: string;
}

// Disallow ASCII/C1 control characters, bidi controls, and Unicode line/paragraph separators.
const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069]/;

const UNSAFE_USER_INPUT_GLOBAL_RE =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069]/g;

const VALID_CONTROL_STATES = new Set<string>(HANDOFF_CONTROL_STATES);
const VALID_MESSAGE_ROLES = new Set<string>(HANDOFF_MESSAGE_ROLES);

const CONTROL_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]";

const AWAITING_BADGE_CLASS =
  "border-amber-600/45 bg-amber-100 text-amber-950 dark:border-amber-400/45 dark:bg-amber-950/60 dark:text-amber-100";

const HUMAN_CONTROL_BADGE_CLASS =
  "border-primary/40 bg-primary text-primary-foreground";

const AGENT_CONTROL_BADGE_CLASS =
  "border-emerald-600/40 bg-emerald-100 text-emerald-950 dark:border-emerald-400/40 dark:bg-emerald-950/60 dark:text-emerald-100";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" && typeof window.document !== "undefined"
    ? React.useLayoutEffect
    : React.useEffect;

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

function sanitizeUserDraft(raw: string): string {
  return raw
    .replace(UNSAFE_USER_INPUT_GLOBAL_RE, "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getRootActiveElement(el: HTMLElement | null): Element | null {
  if (!el) return null;
  const root = el.getRootNode();
  if (root instanceof Document || root instanceof ShadowRoot) {
    return root.activeElement;
  }
  return el.ownerDocument.activeElement;
}

export function formatMessageCount(count: number): string {
  if (!Number.isInteger(count) || count < 0) {
    throw new TypeError("count must be a non-negative integer");
  }
  return count === 1 ? "1 message" : `${count} messages`;
}

export function formatRoleLabel(role: HandoffMessageRole): string {
  switch (role) {
    case "requester":
      return "Requester";
    case "agent":
      return "Agent";
    case "human":
      return "Human";
    case "system":
      return "Control";
  }
}

export function getControlOwnerSummary(
  controlState: HandoffControlState,
  agentLabel: string,
  humanLabel: string,
): HandoffControlOwnerSummary {
  switch (controlState) {
    case "awaiting-human":
      return {
        statusLabel: "Awaiting human",
        ownerLabel: `Paused · waiting for ${humanLabel}`,
        agentBadgeLabel: `${agentLabel} paused`,
        agentStatus: "waiting",
      };
    case "human-in-control":
      return {
        statusLabel: "Human in control",
        ownerLabel: `${humanLabel} in control`,
        agentBadgeLabel: `${agentLabel} paused`,
        agentStatus: "stopped",
      };
    case "handed-back":
      return {
        statusLabel: "Agent in control",
        ownerLabel: `${agentLabel} resumed`,
        agentBadgeLabel: `${agentLabel} active`,
        agentStatus: "running",
      };
  }
}

export function buildHandoffRequestModel(
  props: HandoffRequestProps,
): HandoffRequestModel {
  if (!isPlainRecord(props)) {
    throw new TypeError("HandoffRequest requires a props object");
  }

  const title =
    normalizeOptionalText(props.title, "HandoffRequest title") ??
    DEFAULT_TITLE_TEXT;
  const description = normalizeOptionalText(
    props.description,
    "HandoffRequest description",
  );
  const agentLabel = assertRequiredText(
    props.agentLabel,
    "HandoffRequest agentLabel",
  );
  const humanLabel =
    normalizeOptionalText(props.humanLabel, "HandoffRequest humanLabel") ??
    DEFAULT_HUMAN_LABEL;
  const requesterLabel = normalizeOptionalText(
    props.requesterLabel,
    "HandoffRequest requesterLabel",
  );
  const threadLabel = normalizeOptionalText(
    props.threadLabel,
    "HandoffRequest threadLabel",
  );
  const requestedAt = normalizeOptionalText(
    props.requestedAt,
    "HandoffRequest requestedAt",
  );
  const triggerLabel = normalizeOptionalText(
    props.triggerLabel,
    "HandoffRequest triggerLabel",
  );
  const reason = assertRequiredText(props.reason, "HandoffRequest reason");
  const ariaLabel =
    normalizeOptionalText(props.ariaLabel, "HandoffRequest ariaLabel") ??
    `${title} · ${agentLabel}`;

  const takeOverLabel =
    normalizeOptionalText(
      props.takeOverLabel,
      "HandoffRequest takeOverLabel",
    ) ?? DEFAULT_TAKE_OVER_LABEL;
  const takeOverAgainLabel =
    normalizeOptionalText(
      props.takeOverAgainLabel,
      "HandoffRequest takeOverAgainLabel",
    ) ?? DEFAULT_TAKE_OVER_AGAIN_LABEL;
  const handBackLabel =
    normalizeOptionalText(
      props.handBackLabel,
      "HandoffRequest handBackLabel",
    ) ?? DEFAULT_HAND_BACK_LABEL;
  const sendReplyLabel =
    normalizeOptionalText(
      props.sendReplyLabel,
      "HandoffRequest sendReplyLabel",
    ) ?? DEFAULT_SEND_REPLY_LABEL;

  let defaultControlState: HandoffControlState = "awaiting-human";
  if (props.defaultControlState !== undefined) {
    if (
      typeof props.defaultControlState !== "string" ||
      !VALID_CONTROL_STATES.has(props.defaultControlState)
    ) {
      throw new TypeError(
        `HandoffRequest defaultControlState must be one of ${HANDOFF_CONTROL_STATES.join(", ")}`,
      );
    }
    defaultControlState = props.defaultControlState;
  }

  let defaultDetailsOpen = false;
  if (props.defaultDetailsOpen !== undefined) {
    if (typeof props.defaultDetailsOpen !== "boolean") {
      throw new TypeError("HandoffRequest defaultDetailsOpen must be a boolean");
    }
    defaultDetailsOpen = props.defaultDetailsOpen;
  }

  let allowReply = true;
  if (props.allowReply !== undefined) {
    if (typeof props.allowReply !== "boolean") {
      throw new TypeError("HandoffRequest allowReply must be a boolean");
    }
    allowReply = props.allowReply;
  }

  if (
    props.onControlChange !== undefined &&
    typeof props.onControlChange !== "function"
  ) {
    throw new TypeError("HandoffRequest onControlChange must be a function");
  }
  if (
    props.onReplySend !== undefined &&
    typeof props.onReplySend !== "function"
  ) {
    throw new TypeError("HandoffRequest onReplySend must be a function");
  }

  const details: HandoffRequestResolvedDetail[] = [];
  if (props.details !== undefined) {
    if (!Array.isArray(props.details)) {
      throw new TypeError("HandoffRequest details must be an array");
    }
    for (let i = 0; i < props.details.length; i++) {
      const item = props.details[i];
      if (!isPlainRecord(item)) {
        throw new TypeError(`HandoffRequest details[${i}] must be an object`);
      }
      details.push({
        label: assertRequiredText(
          item.label,
          `HandoffRequest details[${i}].label`,
        ),
        value: assertRequiredText(
          item.value,
          `HandoffRequest details[${i}].value`,
        ),
      });
    }
  }

  if (!Array.isArray(props.messages)) {
    throw new TypeError("HandoffRequest messages must be an array");
  }
  const seenMessageIds = new Set<string>();
  const messages: HandoffRequestResolvedMessage[] = [];
  for (let i = 0; i < props.messages.length; i++) {
    const item = props.messages[i];
    if (!isPlainRecord(item)) {
      throw new TypeError(`HandoffRequest messages[${i}] must be an object`);
    }
    const id = assertRequiredText(item.id, `HandoffRequest messages[${i}].id`);
    if (seenMessageIds.has(id)) {
      throw new TypeError(`Duplicate HandoffRequest message id "${id}"`);
    }
    seenMessageIds.add(id);

    if (typeof item.role !== "string" || !VALID_MESSAGE_ROLES.has(item.role)) {
      throw new TypeError(
        `HandoffRequest messages[${i}].role must be one of ${HANDOFF_MESSAGE_ROLES.join(", ")}`,
      );
    }
    const sender = assertRequiredText(
      item.sender,
      `HandoffRequest messages[${i}].sender`,
    );
    const text = assertRequiredText(
      item.text,
      `HandoffRequest messages[${i}].text`,
    );
    const timestamp = normalizeOptionalText(
      item.timestamp,
      `HandoffRequest messages[${i}].timestamp`,
    );
    messages.push({
      id,
      role: item.role as HandoffMessageRole,
      sender,
      text,
      timestamp,
    });
  }

  return {
    title,
    description,
    ariaLabel,
    agentLabel,
    humanLabel,
    requesterLabel,
    threadLabel,
    requestedAt,
    triggerLabel,
    reason,
    details,
    messages,
    defaultControlState,
    defaultDetailsOpen,
    allowReply,
    takeOverLabel,
    takeOverAgainLabel,
    handBackLabel,
    sendReplyLabel,
  };
}

export function validateHandoffRequestProps(props: HandoffRequestProps): void {
  buildHandoffRequestModel(props);
}

type PendingFocusTarget = "reply-input" | "hand-back" | "take-over";

function getControlBadgeClass(controlState: HandoffControlState): string {
  switch (controlState) {
    case "awaiting-human":
      return AWAITING_BADGE_CLASS;
    case "human-in-control":
      return HUMAN_CONTROL_BADGE_CLASS;
    case "handed-back":
      return AGENT_CONTROL_BADGE_CLASS;
  }
}

function getControlDotClass(controlState: HandoffControlState): string {
  switch (controlState) {
    case "awaiting-human":
      return "bg-amber-600 dark:bg-amber-400";
    case "human-in-control":
      return "bg-primary";
    case "handed-back":
      return "bg-emerald-600 dark:bg-emerald-400";
  }
}

function getMessageRoleClasses(role: HandoffMessageRole): string {
  switch (role) {
    case "requester":
      return "border-border bg-background";
    case "agent":
      return "border-border bg-muted/40";
    case "human":
      return "border-primary/35 bg-primary/5";
    case "system":
      return "border-dashed border-border bg-muted/30";
  }
}

export function HandoffRequest(props: HandoffRequestProps) {
  const model = buildHandoffRequestModel(props);
  const { onControlChange, onReplySend, className } = props;

  const baseId = React.useId();
  const replyInputId = `${baseId}-reply`;
  const noteInputId = `${baseId}-note`;
  const detailsRegionId = `${baseId}-details`;

  const [controlState, setControlState] = React.useState<HandoffControlState>(
    model.defaultControlState,
  );
  const [messages, setMessages] = React.useState<
    readonly HandoffRequestResolvedMessage[]
  >(model.messages);
  const [detailsOpen, setDetailsOpen] = React.useState<boolean>(
    model.defaultDetailsOpen,
  );
  const [replyDraft, setReplyDraft] = React.useState<string>("");
  const [noteDraft, setNoteDraft] = React.useState<string>("");
  const [humanRepliesSent, setHumanRepliesSent] = React.useState<number>(0);
  const [takeOverCount, setTakeOverCount] = React.useState<number>(0);
  const [lastHandBackNote, setLastHandBackNote] = React.useState<
    string | undefined
  >(undefined);
  const [liveStatus, setLiveStatus] = React.useState<string>(() => {
    const initial = getControlOwnerSummary(
      model.defaultControlState,
      model.agentLabel,
      model.humanLabel,
    );
    return `${initial.statusLabel}: ${initial.ownerLabel}.`;
  });
  const [pendingFocus, setPendingFocus] = React.useState<{
    target: PendingFocusTarget;
    seq: number;
  } | null>(null);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const heldButtonKeyRef = React.useRef<string | null>(null);
  const localSeqRef = React.useRef<number>(0);
  const focusSeqRef = React.useRef<number>(0);
  const detailsRegionRef = React.useRef<HTMLDivElement | null>(null);
  const detailsTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const takeOverButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const replyInputRef = React.useRef<HTMLTextAreaElement | null>(null);
  const handBackButtonRef = React.useRef<HTMLButtonElement | null>(null);

  const scheduleFocus = React.useCallback((target: PendingFocusTarget) => {
    focusSeqRef.current += 1;
    setPendingFocus({ target, seq: focusSeqRef.current });
  }, []);

  React.useEffect(() => {
    const win = rootRef.current?.ownerDocument?.defaultView;
    if (!win) return;
    const handleWindowKeyUp = (event: KeyboardEvent) => {
      const normalized = event.key === "Spacebar" ? " " : event.key;
      if (heldButtonKeyRef.current === normalized) {
        heldButtonKeyRef.current = null;
      }
    };
    const handleWindowBlur = () => {
      heldButtonKeyRef.current = null;
    };
    win.addEventListener("keyup", handleWindowKeyUp, true);
    win.addEventListener("blur", handleWindowBlur);
    return () => {
      win.removeEventListener("keyup", handleWindowKeyUp, true);
      win.removeEventListener("blur", handleWindowBlur);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!pendingFocus) return;
    let el: HTMLElement | null = null;
    if (pendingFocus.target === "reply-input") {
      el = replyInputRef.current;
    } else if (pendingFocus.target === "hand-back") {
      el = handBackButtonRef.current;
    } else if (pendingFocus.target === "take-over") {
      el = takeOverButtonRef.current;
    }
    if (el && !("disabled" in el && (el as HTMLButtonElement).disabled)) {
      el.focus();
    }
  }, [pendingFocus]);

  const ownerSummary = getControlOwnerSummary(
    controlState,
    model.agentLabel,
    model.humanLabel,
  );
  const cleanedReplyDraft = sanitizeUserDraft(replyDraft);
  const canSendReply = cleanedReplyDraft.length > 0;
  const conversationMessageCount = messages.filter(
    (msg) => msg.role !== "system",
  ).length;

  const handleRootKeyDownCapture = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    const normalizedKey = event.key === "Spacebar" ? " " : event.key;
    const target = event.target instanceof Element ? event.target : null;
    const isButtonTarget = Boolean(target?.closest("button"));

    if (normalizedKey === "Escape" && event.repeat) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (normalizedKey === "Enter" || normalizedKey === " ") {
      if (event.repeat) {
        if (isButtonTarget || heldButtonKeyRef.current === normalizedKey) {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }

      if (isButtonTarget) {
        heldButtonKeyRef.current = normalizedKey;
      } else if (heldButtonKeyRef.current === normalizedKey) {
        heldButtonKeyRef.current = null;
      }
    }
  };

  const handleRootKeyUpCapture = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    const normalizedKey = event.key === "Spacebar" ? " " : event.key;
    if (heldButtonKeyRef.current === normalizedKey) {
      heldButtonKeyRef.current = null;
    }
  };

  const handleTakeOver = () => {
    const previousState = controlState;
    localSeqRef.current += 1;
    const transitionMsg: HandoffRequestResolvedMessage = {
      id: `local-takeover-${localSeqRef.current}`,
      role: "system",
      sender: model.humanLabel,
      text: `${model.humanLabel} took over control. ${model.agentLabel} is paused.`,
      timestamp: "Local action",
      isLocal: true,
    };
    setControlState("human-in-control");
    setTakeOverCount((count) => count + 1);
    setMessages((prev) => [...prev, transitionMsg]);
    setLiveStatus(
      `Human in control: ${model.humanLabel} took over from ${model.agentLabel}. ${model.agentLabel} is paused.`,
    );
    scheduleFocus(model.allowReply ? "reply-input" : "hand-back");
    onControlChange?.({
      controlState: "human-in-control",
      previousState,
      actorLabel: model.humanLabel,
      humanRepliesSent,
    });
  };

  const handleSendReply = () => {
    if (!canSendReply) return;
    localSeqRef.current += 1;
    const nextMessage: HandoffRequestResolvedMessage = {
      id: `local-reply-${localSeqRef.current}`,
      role: "human",
      sender: model.humanLabel,
      text: cleanedReplyDraft,
      timestamp: "Local reply",
      isLocal: true,
    };
    const nextConversationCount = conversationMessageCount + 1;
    setMessages((prev) => [...prev, nextMessage]);
    setHumanRepliesSent((count) => count + 1);
    setReplyDraft("");
    setLiveStatus(
      `Reply sent by ${model.humanLabel}. ${formatMessageCount(nextConversationCount)} in conversation.`,
    );
    scheduleFocus("reply-input");
    onReplySend?.({
      message: nextMessage,
      totalMessages: nextConversationCount,
    });
  };

  const handleHandBack = () => {
    const previousState = controlState;
    const cleanedNote = sanitizeUserDraft(noteDraft) || undefined;
    localSeqRef.current += 1;
    const transitionText = cleanedNote
      ? `Control handed back to ${model.agentLabel}. Guidance: ${cleanedNote}`
      : `Control handed back to ${model.agentLabel}.`;
    const transitionMsg: HandoffRequestResolvedMessage = {
      id: `local-handback-${localSeqRef.current}`,
      role: "system",
      sender: model.humanLabel,
      text: transitionText,
      timestamp: "Local action",
      isLocal: true,
    };
    setControlState("handed-back");
    setLastHandBackNote(cleanedNote);
    setReplyDraft("");
    setNoteDraft("");
    setMessages((prev) => [...prev, transitionMsg]);
    setLiveStatus(
      cleanedNote
        ? `Agent in control: ${model.humanLabel} handed control back to ${model.agentLabel}. Guidance: ${cleanedNote}`
        : `Agent in control: ${model.humanLabel} handed control back to ${model.agentLabel}.`,
    );
    scheduleFocus("take-over");
    onControlChange?.({
      controlState: "handed-back",
      previousState,
      actorLabel: model.humanLabel,
      note: cleanedNote,
      humanRepliesSent,
    });
  };

  const handleDetailsKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key !== "Escape" || !detailsOpen) return;
    const active = getRootActiveElement(detailsRegionRef.current);
    if (active && detailsRegionRef.current?.contains(active)) {
      event.preventDefault();
      event.stopPropagation();
      setDetailsOpen(false);
      detailsTriggerRef.current?.focus();
    }
  };

  return (
    <AgentPieceCard
      piece="handoff-request"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-4 px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        onKeyDownCapture={handleRootKeyDownCapture}
        onKeyUpCapture={handleRootKeyUpCapture}
        data-slot="handoff-request"
        data-control-state={controlState}
        data-message-count={String(conversationMessageCount)}
        data-total-entry-count={String(messages.length)}
        data-human-reply-count={String(humanRepliesSent)}
        data-takeover-count={String(takeOverCount)}
        className="flex min-w-0 flex-col gap-4"
      >
        {/* Control ownership & takeover/hand-back controls above transcript */}
        <section
          aria-label="Control ownership"
          data-slot="handoff-control-bar"
          className="flex min-w-0 flex-col gap-3 rounded-lg border bg-muted/35 p-3"
        >
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2.5 shrink-0 rounded-full",
                    getControlDotClass(controlState),
                  )}
                />
                <Badge
                  variant="outline"
                  data-slot="handoff-control-badge"
                  className={cn(
                    "font-semibold",
                    getControlBadgeClass(controlState),
                  )}
                >
                  {ownerSummary.statusLabel}
                </Badge>
                <AgentStatusBadge
                  status={ownerSummary.agentStatus}
                  label={ownerSummary.agentBadgeLabel}
                  slot="handoff-agent-status"
                />
                {model.requestedAt ? (
                  <span
                    data-slot="handoff-requested-at"
                    className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    Requested {model.requestedAt}
                  </span>
                ) : null}
              </div>

              <p
                data-slot="handoff-owner-text"
                className="m-0 min-w-0 text-sm font-medium text-foreground [overflow-wrap:anywhere]"
              >
                Who has control:{" "}
                <span data-slot="handoff-owner-value">
                  {ownerSummary.ownerLabel}
                </span>
              </p>

              {model.threadLabel || model.requesterLabel ? (
                <div
                  data-slot="handoff-meta-row"
                  className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
                >
                  {model.threadLabel ? (
                    <Badge
                      variant="secondary"
                      size="compact"
                      data-slot="handoff-thread-label"
                    >
                      {model.threadLabel}
                    </Badge>
                  ) : null}
                  {model.requesterLabel ? (
                    <Badge
                      variant="outline"
                      size="compact"
                      data-slot="handoff-requester-label"
                    >
                      Requester: {model.requesterLabel}
                    </Badge>
                  ) : null}
                </div>
              ) : null}
            </div>

            {controlState === "awaiting-human" ? (
              <div
                aria-label="Handoff controls"
                data-slot="handoff-actions"
                className="flex min-w-0 flex-col gap-2 sm:shrink sm:items-end"
              >
                <div
                  data-slot="handoff-awaiting-panel"
                  className="flex min-w-0 flex-wrap items-center gap-2"
                >
                  <Button
                    ref={takeOverButtonRef}
                    type="button"
                    variant="default"
                    data-handoff-action="take-over"
                    onClick={handleTakeOver}
                    className={CONTROL_BUTTON_CLASS}
                  >
                    {model.takeOverLabel}
                  </Button>
                </div>
              </div>
            ) : null}

            {controlState === "handed-back" ? (
              <div
                aria-label="Handoff controls"
                data-slot="handoff-actions"
                className="flex min-w-0 flex-col gap-2 sm:shrink sm:items-end"
              >
                <div
                  data-slot="handoff-handed-back-panel"
                  className="flex min-w-0 flex-wrap items-center gap-2"
                >
                  <Button
                    ref={takeOverButtonRef}
                    type="button"
                    variant="outline"
                    data-handoff-action="take-over"
                    onClick={handleTakeOver}
                    className={CONTROL_BUTTON_CLASS}
                  >
                    {model.takeOverAgainLabel}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>

          {controlState === "handed-back" ? (
            <p
              data-slot="handoff-summary-note"
              className="m-0 min-w-0 border-t pt-2.5 text-xs text-muted-foreground [overflow-wrap:anywhere]"
            >
              {humanRepliesSent === 0
                ? "No human replies added during takeover."
                : humanRepliesSent === 1
                  ? "1 human reply added during takeover."
                  : `${humanRepliesSent} human replies added during takeover.`}
              {lastHandBackNote ? ` Hand-back note: ${lastHandBackNote}` : ""}
            </p>
          ) : null}

          {controlState === "human-in-control" ? (
            <div
              aria-label="Handoff controls"
              data-slot="handoff-actions"
              className="flex min-w-0 flex-col gap-3 rounded-md border bg-card p-3"
            >
              <div
                data-slot="handoff-human-workspace"
                className="flex min-w-0 flex-col gap-3"
              >
                <p className="m-0 min-w-0 text-sm font-medium text-foreground [overflow-wrap:anywhere]">
                  {model.humanLabel} has control · {model.agentLabel} is paused
                </p>

                {model.allowReply ? (
                  <div className="flex min-w-0 flex-col gap-2">
                    <label
                      htmlFor={replyInputId}
                      className="text-xs font-medium text-foreground [overflow-wrap:anywhere]"
                    >
                      Reply in conversation (optional)
                    </label>
                    <Textarea
                      id={replyInputId}
                      ref={replyInputRef}
                      data-slot="handoff-reply-input"
                      value={replyDraft}
                      onChange={(event) => setReplyDraft(event.target.value)}
                      placeholder="Write a local reply to add to the conversation thread..."
                      className="min-h-20 w-full min-w-0 bg-background text-sm"
                    />
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        data-handoff-action="send-reply"
                        disabled={!canSendReply}
                        onClick={handleSendReply}
                        className={CONTROL_BUTTON_CLASS}
                      >
                        {model.sendReplyLabel}
                      </Button>
                    </div>
                  </div>
                ) : null}

                <div className="flex min-w-0 flex-col gap-2 border-t pt-3">
                  <label
                    htmlFor={noteInputId}
                    className="text-xs font-medium text-foreground [overflow-wrap:anywhere]"
                  >
                    Hand-back note for {model.agentLabel} (optional)
                  </label>
                  <Input
                    id={noteInputId}
                    type="text"
                    data-slot="handoff-note-input"
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    placeholder={`Guidance for ${model.agentLabel} when resuming...`}
                    className="h-auto! min-h-11 w-full min-w-0 bg-background py-2 text-sm"
                  />
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <Button
                      ref={handBackButtonRef}
                      type="button"
                      variant="default"
                      data-handoff-action="hand-back"
                      onClick={handleHandBack}
                      className={CONTROL_BUTTON_CLASS}
                    >
                      {model.handBackLabel}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        {/* Why help is needed */}
        <section
          aria-label="Why help is needed"
          data-slot="handoff-reason-panel"
          className="flex min-w-0 flex-col gap-2.5 rounded-lg border border-amber-600/35 bg-amber-50/60 p-3 dark:border-amber-400/30 dark:bg-amber-950/20"
        >
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 min-w-0 text-xs font-semibold uppercase tracking-wide text-foreground [overflow-wrap:anywhere]">
              Why help is needed
            </h2>
            {model.triggerLabel ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="handoff-trigger-badge"
                className={AWAITING_BADGE_CLASS}
              >
                {model.triggerLabel}
              </Badge>
            ) : null}
          </div>

          <p
            data-slot="handoff-reason-text"
            className="m-0 min-w-0 text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]"
          >
            {model.reason}
          </p>

          {model.details.length > 0 ? (
            <div
              ref={detailsRegionRef}
              onKeyDown={handleDetailsKeyDown}
              data-slot="handoff-details-region"
              className="min-w-0"
            >
              <Collapsible open={detailsOpen} onOpenChange={setDetailsOpen}>
                <CollapsibleTrigger asChild>
                  <Button
                    ref={detailsTriggerRef}
                    type="button"
                    variant="outline"
                    data-slot="handoff-details-trigger"
                    aria-controls={detailsRegionId}
                    className={cn(
                      CONTROL_BUTTON_CLASS,
                      "w-full justify-between bg-background/90",
                    )}
                  >
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {detailsOpen
                        ? `Hide handoff details (${model.details.length})`
                        : `Show handoff details (${model.details.length})`}
                    </span>
                    <AgentChevron open={detailsOpen} />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent
                  id={detailsRegionId}
                  data-slot="handoff-details-content"
                  className="mt-2 rounded-md border bg-background p-3"
                >
                  <dl className="m-0 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                    {model.details.map((detail, idx) => (
                      <div
                        key={`${detail.label}-${idx}`}
                        data-slot="handoff-detail-row"
                        className="flex min-w-0 flex-col gap-0.5"
                      >
                        <dt className="text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">
                          {detail.label}
                        </dt>
                        <dd className="m-0 text-sm text-foreground [overflow-wrap:anywhere]">
                          {detail.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </CollapsibleContent>
              </Collapsible>
            </div>
          ) : null}
        </section>

        {/* Conversation context */}
        <section
          aria-label="Conversation context"
          data-slot="handoff-conversation"
          className="flex min-w-0 flex-col gap-2.5"
        >
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 min-w-0 text-sm font-semibold text-foreground [overflow-wrap:anywhere]">
              Conversation context
            </h2>
            <Badge
              variant="secondary"
              size="compact"
              data-slot="handoff-message-count"
            >
              {formatMessageCount(conversationMessageCount)}
            </Badge>
          </div>

          {messages.length === 0 ? (
            <p
              data-slot="handoff-empty-conversation"
              className="m-0 rounded-lg border border-dashed bg-muted/25 p-3 text-sm text-muted-foreground [overflow-wrap:anywhere]"
            >
              {EMPTY_CONVERSATION_TEXT}
            </p>
          ) : (
            <ol
              data-slot="handoff-messages"
              className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
            >
              {messages.map((msg) => (
                <li
                  key={msg.id}
                  data-slot="handoff-message"
                  data-message-id={msg.id}
                  data-message-role={msg.role}
                  data-local-message={msg.isLocal ? "yes" : "no"}
                  className={cn(
                    "flex min-w-0 flex-col gap-1 rounded-lg border p-3",
                    getMessageRoleClasses(msg.role),
                  )}
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="min-w-0 text-xs font-semibold text-foreground [overflow-wrap:anywhere]">
                        {msg.sender}
                      </span>
                      <Badge
                        variant={
                          msg.role === "human"
                            ? "default"
                            : msg.role === "system"
                              ? "muted"
                              : "secondary"
                        }
                        size="compact"
                      >
                        {formatRoleLabel(msg.role)}
                      </Badge>
                    </div>
                    <span className="min-w-0 text-[11px] text-muted-foreground [overflow-wrap:anywhere]">
                      {msg.timestamp ?? TIME_NOT_RECORDED_TEXT}
                    </span>
                  </div>
                  <p className="m-0 min-w-0 text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]">
                    {msg.text}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Polite status announcement */}
        <p
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="handoff-live-status"
          className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
        >
          {liveStatus}
        </p>
      </div>
    </AgentPieceCard>
  );
}
