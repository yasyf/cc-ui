import * as React from "react";
import { cn } from "cn";
import {
  AGENT_STATUS,
  AgentChevron,
  AgentPieceCard,
  AgentStatusBadge,
  Badge,
  type AgentStatus,
} from "../agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card, CardContent } from "../../shadcn/ui/card.tsx";
import { Collapsible, CollapsibleContent } from "../../shadcn/ui/collapsible.tsx";

export const DEFAULT_TITLE_TEXT = "Collaboration stream";
export const ALL_AGENTS_LABEL = "All agents";
export const BROADCAST_RECIPIENT_TEXT = "All agents";
export const EMPTY_STREAM_TEXT =
  "No agent messages recorded for this conversation.";
export const EMPTY_AGENT_FILTER_TEXT =
  "No messages involve this agent yet.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const NO_STATUS_RECORDED_TEXT = "No status recorded";
export const NO_CARRIED_ITEMS_TEXT = "No handoff context recorded.";
export const NOTHING_DROPPED_TEXT = "Nothing dropped.";
export const NO_DROPPED_ITEMS_TEXT = "Dropped content not recorded.";
export const AWAITING_ANSWER_TEXT = "No answer recorded yet.";
export const READ_ONLY_OPTIONS_NOTE_TEXT =
  "Inspection only — no live action available.";
export const MAX_STREAM_AGENTS = 24;
export const MAX_STREAM_REFERENCES = 120;
export const MAX_STREAM_MESSAGES = 200;

export const COLLABORATION_REF_KINDS = ["handoff", "question"] as const;
export type CollaborationRefKind = (typeof COLLABORATION_REF_KINDS)[number];

export interface CollaborationAgent {
  id: string;
  label: string;
  role?: string;
  monogram?: string;
  status?: AgentStatus;
  statusLabel?: string;
}

export interface CollaborationDetailFact {
  label: string;
  value: string;
}

export interface CollaborationHandoffRef {
  id: string;
  kind: "handoff";
  code?: string;
  title: string;
  fromAgentId: string;
  toAgentId: string;
  at?: string;
  status?: AgentStatus;
  statusLabel?: string;
  summary: string;
  carried?: readonly string[];
  dropped?: readonly string[];
  details?: readonly CollaborationDetailFact[];
}

export interface CollaborationQuestionRef {
  id: string;
  kind: "question";
  code?: string;
  title: string;
  askedByAgentId: string;
  askedOfAgentId?: string;
  askedOfLabel?: string;
  at?: string;
  status?: AgentStatus;
  statusLabel?: string;
  prompt: string;
  context?: string;
  options?: readonly string[];
  answer?: string;
  answeredAt?: string;
  details?: readonly CollaborationDetailFact[];
}

export type CollaborationReference =
  | CollaborationHandoffRef
  | CollaborationQuestionRef;

export interface CollaborationMessage {
  id: string;
  fromAgentId: string;
  toAgentId?: string;
  at?: string;
  replyToMessageId?: string;
  body: string;
  refIds?: readonly string[];
}

export interface CollaborationTagSelection {
  messageId: string;
  refId: string;
}

export interface CollaborationResolvedAgent {
  id: string;
  label: string;
  role?: string;
  monogram: string;
  patternIndex: number;
  status?: AgentStatus;
  statusLabel?: string;
  messageCount: number;
}

export interface CollaborationResolvedHandoffRef {
  id: string;
  kind: "handoff";
  code?: string;
  title: string;
  fromAgentId: string;
  fromAgentLabel: string;
  toAgentId: string;
  toAgentLabel: string;
  at?: string;
  status?: AgentStatus;
  statusLabel?: string;
  summary: string;
  carried: readonly string[];
  dropped?: readonly string[];
  details: readonly CollaborationDetailFact[];
  mentionCount: number;
}

export interface CollaborationResolvedQuestionRef {
  id: string;
  kind: "question";
  code?: string;
  title: string;
  askedByAgentId: string;
  askedByLabel: string;
  askedOfAgentId?: string;
  askedOfLabel?: string;
  at?: string;
  status?: AgentStatus;
  statusLabel?: string;
  prompt: string;
  context?: string;
  options: readonly string[];
  answer?: string;
  answeredAt?: string;
  details: readonly CollaborationDetailFact[];
  mentionCount: number;
}

export type CollaborationResolvedReference =
  | CollaborationResolvedHandoffRef
  | CollaborationResolvedQuestionRef;

export interface CollaborationResolvedMessage {
  id: string;
  fromAgentId: string;
  fromAgentLabel: string;
  fromAgentRole?: string;
  fromAgentMonogram: string;
  fromAgentPatternIndex: number;
  toAgentId?: string;
  toAgentLabel: string;
  at?: string;
  replyToMessageId?: string;
  replyToAgentLabel?: string;
  body: string;
  refIds: readonly string[];
}

export interface CollaborationResolvedTagSelection {
  messageId: string;
  refId: string;
  reference: CollaborationResolvedReference;
}

export interface CollaborationStreamSummary {
  totalAgents: number;
  totalMessages: number;
  totalReferences: number;
  handoffCount: number;
  questionCount: number;
  openQuestionCount: number;
  totalTagLinks: number;
}

export interface CollaborationStreamModel {
  title: string;
  scopeLabel: string;
  description?: string;
  windowLabel?: string;
  timeBasis?: string;
  ariaLabel?: string;
  agents: readonly CollaborationResolvedAgent[];
  references: readonly CollaborationResolvedReference[];
  referencesById: ReadonlyMap<string, CollaborationResolvedReference>;
  messages: readonly CollaborationResolvedMessage[];
  defaultSelectedAgentId: string | null;
  controlledSelectedAgentId: string | null | undefined;
  defaultSelectedTag: CollaborationTagSelection | null;
  controlledSelectedTag: CollaborationTagSelection | null | undefined;
  summary: CollaborationStreamSummary;
}

export interface CollaborationStreamProps {
  title?: string;
  scopeLabel: string;
  description?: string;
  windowLabel?: string;
  timeBasis?: string;
  ariaLabel?: string;
  agents: readonly CollaborationAgent[];
  references?: readonly CollaborationReference[];
  messages: readonly CollaborationMessage[];
  defaultSelectedAgentId?: string | null;
  selectedAgentId?: string | null;
  onSelectAgent?: (
    agentId: string | null,
    agent: CollaborationResolvedAgent | null,
  ) => void;
  defaultSelectedTag?: CollaborationTagSelection | null;
  selectedTag?: CollaborationTagSelection | null;
  onSelectTag?: (selection: CollaborationResolvedTagSelection | null) => void;
  className?: string;
}

const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;
const VALID_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const VALID_REF_KINDS = new Set<string>(COLLABORATION_REF_KINDS);

function assertSingleLineText(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(
      `${field} must be single-line text without control or bidi characters`,
    );
  }
  return value.trim();
}

function normalizeRequiredText(value: unknown, field: string): string {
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

function normalizeOptionalStatus(
  value: unknown,
  field: string,
): AgentStatus | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string" || !VALID_STATUSES.has(value)) {
    throw new TypeError(`${field} must be a valid agent status`);
  }
  return value as AgentStatus;
}

function normalizeStringArray(
  value: unknown,
  field: string,
): readonly string[] | undefined {
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array`);
  }
  const out: string[] = [];
  for (let i = 0; i < value.length; i++) {
    out.push(normalizeRequiredText(value[i], `${field}[${i}]`));
  }
  return out;
}

function normalizeDetails(
  value: unknown,
  field: string,
): readonly CollaborationDetailFact[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new TypeError(`${field} must be an array`);
  }
  const out: CollaborationDetailFact[] = [];
  for (let i = 0; i < value.length; i++) {
    const raw = value[i];
    if (!raw || typeof raw !== "object") {
      throw new TypeError(`${field}[${i}] must be an object`);
    }
    out.push({
      label: normalizeRequiredText(
        (raw as CollaborationDetailFact).label,
        `${field}[${i}].label`,
      ),
      value: normalizeRequiredText(
        (raw as CollaborationDetailFact).value,
        `${field}[${i}].value`,
      ),
    });
  }
  return out;
}

function deriveMonogram(label: string): string {
  const words = label
    .split(/[\s/_-]+/)
    .map((part) => part.replace(/[^a-zA-Z0-9]/g, ""))
    .filter((part) => part.length > 0);
  if (words.length >= 2) {
    return `${words[0]![0]!}${words[1]![0]!}`.toUpperCase();
  }
  if (words.length === 1) {
    return words[0]!.slice(0, 2).toUpperCase();
  }
  return label.slice(0, 2).toUpperCase();
}

export function formatTagSelectionKey(
  messageId: string,
  refId: string,
): string {
  return JSON.stringify([messageId, refId]);
}

export function formatRefKindLabel(kind: CollaborationRefKind): string {
  return kind === "handoff" ? "Handoff" : "Question";
}

export function formatStreamFilterSummary(
  agent: CollaborationResolvedAgent | null,
  visibleCount: number,
  totalCount: number,
): string {
  const msgWord = visibleCount === 1 ? "message" : "messages";
  if (!agent) {
    return `Showing all ${visibleCount} ${msgWord}`;
  }
  return `Showing ${visibleCount} of ${totalCount} ${msgWord} involving ${agent.label}`;
}

export function formatReferenceTagLabel(
  reference: Pick<CollaborationResolvedReference, "kind" | "code" | "title">,
): string {
  const kindLabel = formatRefKindLabel(reference.kind);
  return reference.code
    ? `${kindLabel} ${reference.code}: ${reference.title}`
    : `${kindLabel}: ${reference.title}`;
}

export function filterMessagesByAgent(
  messages: readonly CollaborationResolvedMessage[],
  agentId: string | null,
): readonly CollaborationResolvedMessage[] {
  if (!agentId) return messages;
  return messages.filter(
    (msg) => msg.fromAgentId === agentId || msg.toAgentId === agentId,
  );
}

export function buildCollaborationStreamModel(
  props: CollaborationStreamProps,
): CollaborationStreamModel {
  if (!props || typeof props !== "object") {
    throw new TypeError("CollaborationStream requires a props object");
  }

  const title =
    normalizeOptionalText(props.title, "title") ?? DEFAULT_TITLE_TEXT;
  const scopeLabel = normalizeRequiredText(props.scopeLabel, "scopeLabel");
  const description = normalizeOptionalText(props.description, "description");
  const windowLabel = normalizeOptionalText(props.windowLabel, "windowLabel");
  const timeBasis = normalizeOptionalText(props.timeBasis, "timeBasis");
  const ariaLabel = normalizeOptionalText(props.ariaLabel, "ariaLabel");

  if (!Array.isArray(props.agents)) {
    throw new TypeError("agents must be an array");
  }
  if (props.agents.length > MAX_STREAM_AGENTS) {
    throw new TypeError(
      `agents supports at most ${MAX_STREAM_AGENTS} participants`,
    );
  }

  const rawAgents: {
    id: string;
    label: string;
    role?: string;
    monogram: string;
    patternIndex: number;
    status?: AgentStatus;
    statusLabel?: string;
  }[] = [];
  const agentMap = new Map<string, (typeof rawAgents)[number]>();

  for (let i = 0; i < props.agents.length; i++) {
    const raw = props.agents[i];
    if (!raw || typeof raw !== "object") {
      throw new TypeError(`agents[${i}] must be an object`);
    }
    const id = normalizeRequiredText(raw.id, `agents[${i}].id`);
    if (agentMap.has(id)) {
      throw new TypeError(`Duplicate agent id "${id}"`);
    }
    const label = normalizeRequiredText(raw.label, `agents[${i}].label`);
    const role = normalizeOptionalText(raw.role, `agents[${i}].role`);
    const customMonogram = normalizeOptionalText(
      raw.monogram,
      `agents[${i}].monogram`,
    );
    if (customMonogram && customMonogram.length > 3) {
      throw new TypeError(`agents[${i}].monogram must be at most 3 characters`);
    }
    const monogram = customMonogram ?? deriveMonogram(label);
    const status = normalizeOptionalStatus(raw.status, `agents[${i}].status`);
    const statusLabel = normalizeOptionalText(
      raw.statusLabel,
      `agents[${i}].statusLabel`,
    );

    const entry = {
      id,
      label,
      role,
      monogram,
      patternIndex: i % 4,
      status,
      statusLabel,
    };
    rawAgents.push(entry);
    agentMap.set(id, entry);
  }

  const referencesInput = props.references ?? [];
  if (!Array.isArray(referencesInput)) {
    throw new TypeError("references must be an array");
  }
  if (referencesInput.length > MAX_STREAM_REFERENCES) {
    throw new TypeError(
      `references supports at most ${MAX_STREAM_REFERENCES} items`,
    );
  }

  const rawRefs: CollaborationResolvedReference[] = [];
  const refMap = new Map<string, CollaborationResolvedReference>();

  for (let i = 0; i < referencesInput.length; i++) {
    const raw = referencesInput[i];
    if (!raw || typeof raw !== "object") {
      throw new TypeError(`references[${i}] must be an object`);
    }
    const id = normalizeRequiredText(raw.id, `references[${i}].id`);
    if (refMap.has(id)) {
      throw new TypeError(`Duplicate reference id "${id}"`);
    }
    if (typeof raw.kind !== "string" || !VALID_REF_KINDS.has(raw.kind)) {
      throw new TypeError(
        `references[${i}].kind must be "handoff" or "question"`,
      );
    }
    const code = normalizeOptionalText(raw.code, `references[${i}].code`);
    const refTitle = normalizeRequiredText(raw.title, `references[${i}].title`);
    const at = normalizeOptionalText(raw.at, `references[${i}].at`);
    const status = normalizeOptionalStatus(
      raw.status,
      `references[${i}].status`,
    );
    const statusLabel = normalizeOptionalText(
      raw.statusLabel,
      `references[${i}].statusLabel`,
    );
    const details = normalizeDetails(raw.details, `references[${i}].details`);

    if (raw.kind === "handoff") {
      const fromAgentId = normalizeRequiredText(
        raw.fromAgentId,
        `references[${i}].fromAgentId`,
      );
      const fromAgent = agentMap.get(fromAgentId);
      if (!fromAgent) {
        throw new TypeError(
          `references[${i}].fromAgentId "${fromAgentId}" does not match any agent`,
        );
      }
      const toAgentId = normalizeRequiredText(
        raw.toAgentId,
        `references[${i}].toAgentId`,
      );
      const toAgent = agentMap.get(toAgentId);
      if (!toAgent) {
        throw new TypeError(
          `references[${i}].toAgentId "${toAgentId}" does not match any agent`,
        );
      }
      const summary = normalizeRequiredText(
        raw.summary,
        `references[${i}].summary`,
      );
      const carried =
        normalizeStringArray(raw.carried, `references[${i}].carried`) ?? [];
      const dropped = normalizeStringArray(
        raw.dropped,
        `references[${i}].dropped`,
      );
      const resolved: CollaborationResolvedHandoffRef = {
        id,
        kind: "handoff",
        code,
        title: refTitle,
        fromAgentId,
        fromAgentLabel: fromAgent.label,
        toAgentId,
        toAgentLabel: toAgent.label,
        at,
        status,
        statusLabel,
        summary,
        carried,
        dropped,
        details,
        mentionCount: 0,
      };
      rawRefs.push(resolved);
      refMap.set(id, resolved);
    } else {
      const askedByAgentId = normalizeRequiredText(
        raw.askedByAgentId,
        `references[${i}].askedByAgentId`,
      );
      const askedByAgent = agentMap.get(askedByAgentId);
      if (!askedByAgent) {
        throw new TypeError(
          `references[${i}].askedByAgentId "${askedByAgentId}" does not match any agent`,
        );
      }
      const askedOfAgentId = normalizeOptionalText(
        raw.askedOfAgentId,
        `references[${i}].askedOfAgentId`,
      );
      let askedOfAgentLabel: string | undefined;
      if (askedOfAgentId !== undefined) {
        const target = agentMap.get(askedOfAgentId);
        if (!target) {
          throw new TypeError(
            `references[${i}].askedOfAgentId "${askedOfAgentId}" does not match any agent`,
          );
        }
        askedOfAgentLabel = target.label;
      }
      const askedOfLabel =
        normalizeOptionalText(
          raw.askedOfLabel,
          `references[${i}].askedOfLabel`,
        ) ?? askedOfAgentLabel;
      const prompt = normalizeRequiredText(
        raw.prompt,
        `references[${i}].prompt`,
      );
      const context = normalizeOptionalText(
        raw.context,
        `references[${i}].context`,
      );
      const options =
        normalizeStringArray(raw.options, `references[${i}].options`) ?? [];
      const answer = normalizeOptionalText(
        raw.answer,
        `references[${i}].answer`,
      );
      const answeredAt = normalizeOptionalText(
        raw.answeredAt,
        `references[${i}].answeredAt`,
      );
      if (answeredAt && !answer) {
        throw new TypeError(
          `references[${i}].answeredAt requires a recorded answer`,
        );
      }
      const resolved: CollaborationResolvedQuestionRef = {
        id,
        kind: "question",
        code,
        title: refTitle,
        askedByAgentId,
        askedByLabel: askedByAgent.label,
        askedOfAgentId,
        askedOfLabel,
        at,
        status,
        statusLabel,
        prompt,
        context,
        options,
        answer,
        answeredAt,
        details,
        mentionCount: 0,
      };
      rawRefs.push(resolved);
      refMap.set(id, resolved);
    }
  }

  if (!Array.isArray(props.messages)) {
    throw new TypeError("messages must be an array");
  }
  if (props.messages.length > MAX_STREAM_MESSAGES) {
    throw new TypeError(
      `messages supports at most ${MAX_STREAM_MESSAGES} entries`,
    );
  }

  const mentionCountByRef = new Map<string, number>();
  const messageCountByAgent = new Map<string, number>();
  const messageById = new Map<string, CollaborationResolvedMessage>();
  const resolvedMessages: CollaborationResolvedMessage[] = [];
  let totalTagLinks = 0;

  for (let i = 0; i < props.messages.length; i++) {
    const raw = props.messages[i];
    if (!raw || typeof raw !== "object") {
      throw new TypeError(`messages[${i}] must be an object`);
    }
    const id = normalizeRequiredText(raw.id, `messages[${i}].id`);
    if (messageById.has(id)) {
      throw new TypeError(`Duplicate message id "${id}"`);
    }
    const fromAgentId = normalizeRequiredText(
      raw.fromAgentId,
      `messages[${i}].fromAgentId`,
    );
    const fromAgent = agentMap.get(fromAgentId);
    if (!fromAgent) {
      throw new TypeError(
        `messages[${i}].fromAgentId "${fromAgentId}" does not match any agent`,
      );
    }

    const toAgentId = normalizeOptionalText(
      raw.toAgentId,
      `messages[${i}].toAgentId`,
    );
    let toAgentLabel = BROADCAST_RECIPIENT_TEXT;
    if (toAgentId !== undefined) {
      const toAgent = agentMap.get(toAgentId);
      if (!toAgent) {
        throw new TypeError(
          `messages[${i}].toAgentId "${toAgentId}" does not match any agent`,
        );
      }
      toAgentLabel = toAgent.label;
    }

    const at = normalizeOptionalText(raw.at, `messages[${i}].at`);
    const replyToMessageId = normalizeOptionalText(
      raw.replyToMessageId,
      `messages[${i}].replyToMessageId`,
    );
    let replyToAgentLabel: string | undefined;
    if (replyToMessageId !== undefined) {
      if (replyToMessageId === id) {
        throw new TypeError(
          `messages[${i}].replyToMessageId cannot reference itself`,
        );
      }
      const parent = messageById.get(replyToMessageId);
      if (!parent) {
        throw new TypeError(
          `messages[${i}].replyToMessageId "${replyToMessageId}" must match an earlier message`,
        );
      }
      replyToAgentLabel = parent.fromAgentLabel;
    }

    const body = normalizeRequiredText(raw.body, `messages[${i}].body`);

    const refIds: string[] = [];
    if (raw.refIds !== undefined && raw.refIds !== null) {
      if (!Array.isArray(raw.refIds)) {
        throw new TypeError(`messages[${i}].refIds must be an array`);
      }
      const seenOnMsg = new Set<string>();
      for (let j = 0; j < raw.refIds.length; j++) {
        const refId = normalizeRequiredText(
          raw.refIds[j],
          `messages[${i}].refIds[${j}]`,
        );
        if (!refMap.has(refId)) {
          throw new TypeError(
            `messages[${i}].refIds[${j}] "${refId}" does not match any reference`,
          );
        }
        if (seenOnMsg.has(refId)) {
          throw new TypeError(
            `messages[${i}].refIds contains duplicate reference "${refId}"`,
          );
        }
        seenOnMsg.add(refId);
        refIds.push(refId);
        mentionCountByRef.set(refId, (mentionCountByRef.get(refId) ?? 0) + 1);
        totalTagLinks++;
      }
    }

    messageCountByAgent.set(
      fromAgentId,
      (messageCountByAgent.get(fromAgentId) ?? 0) + 1,
    );
    if (toAgentId && toAgentId !== fromAgentId) {
      messageCountByAgent.set(
        toAgentId,
        (messageCountByAgent.get(toAgentId) ?? 0) + 1,
      );
    }

    const resolvedMsg: CollaborationResolvedMessage = {
      id,
      fromAgentId,
      fromAgentLabel: fromAgent.label,
      fromAgentRole: fromAgent.role,
      fromAgentMonogram: fromAgent.monogram,
      fromAgentPatternIndex: fromAgent.patternIndex,
      toAgentId,
      toAgentLabel,
      at,
      replyToMessageId,
      replyToAgentLabel,
      body,
      refIds,
    };
    resolvedMessages.push(resolvedMsg);
    messageById.set(id, resolvedMsg);
  }

  const referencesWithCounts: CollaborationResolvedReference[] = rawRefs.map(
    (ref) => ({
      ...ref,
      mentionCount: mentionCountByRef.get(ref.id) ?? 0,
    }),
  );
  const resolvedRefMap = new Map<string, CollaborationResolvedReference>(
    referencesWithCounts.map((ref) => [ref.id, ref]),
  );

  const resolvedAgents: CollaborationResolvedAgent[] = rawAgents.map((a) => ({
    ...a,
    messageCount: messageCountByAgent.get(a.id) ?? 0,
  }));

  let defaultSelectedAgentId: string | null = null;
  if (
    props.defaultSelectedAgentId !== undefined &&
    props.defaultSelectedAgentId !== null
  ) {
    const trimmed = assertSingleLineText(
      props.defaultSelectedAgentId,
      "defaultSelectedAgentId",
    );
    if (trimmed.length > 0) {
      if (!agentMap.has(trimmed)) {
        throw new TypeError(
          `defaultSelectedAgentId "${trimmed}" does not match any agent`,
        );
      }
      defaultSelectedAgentId = trimmed;
    }
  }

  let controlledSelectedAgentId: string | null | undefined = undefined;
  if (props.selectedAgentId !== undefined) {
    if (props.selectedAgentId === null) {
      controlledSelectedAgentId = null;
    } else {
      const trimmed = assertSingleLineText(
        props.selectedAgentId,
        "selectedAgentId",
      );
      controlledSelectedAgentId =
        trimmed.length > 0 && agentMap.has(trimmed) ? trimmed : null;
    }
  }

  const validateTagSelection = (
    value: CollaborationTagSelection | null | undefined,
    field: string,
    strictMatch: boolean,
  ): CollaborationTagSelection | null => {
    if (value === undefined || value === null) return null;
    if (typeof value !== "object") {
      throw new TypeError(`${field} must be an object or null`);
    }
    const messageId = normalizeRequiredText(
      value.messageId,
      `${field}.messageId`,
    );
    const refId = normalizeRequiredText(value.refId, `${field}.refId`);
    const msg = messageById.get(messageId);
    if (!msg || !msg.refIds.includes(refId)) {
      if (strictMatch) {
        throw new TypeError(
          `${field} (${messageId}, ${refId}) does not match any tagged message reference`,
        );
      }
      return null;
    }
    return { messageId, refId };
  };

  const defaultSelectedTag = validateTagSelection(
    props.defaultSelectedTag,
    "defaultSelectedTag",
    true,
  );
  const controlledSelectedTag =
    props.selectedTag === undefined
      ? undefined
      : validateTagSelection(props.selectedTag, "selectedTag", false);

  let handoffCount = 0;
  let questionCount = 0;
  let openQuestionCount = 0;
  for (const ref of referencesWithCounts) {
    if (ref.kind === "handoff") {
      handoffCount++;
    } else {
      questionCount++;
      if (!ref.answer) {
        openQuestionCount++;
      }
    }
  }

  return {
    title,
    scopeLabel,
    description,
    windowLabel,
    timeBasis,
    ariaLabel,
    agents: resolvedAgents,
    references: referencesWithCounts,
    referencesById: resolvedRefMap,
    messages: resolvedMessages,
    defaultSelectedAgentId,
    controlledSelectedAgentId,
    defaultSelectedTag,
    controlledSelectedTag,
    summary: {
      totalAgents: resolvedAgents.length,
      totalMessages: resolvedMessages.length,
      totalReferences: referencesWithCounts.length,
      handoffCount,
      questionCount,
      openQuestionCount,
      totalTagLinks,
    },
  };
}

export function validateCollaborationStreamProps(
  props: CollaborationStreamProps,
): void {
  buildCollaborationStreamModel(props);
}

const AGENT_MONOGRAM_PATTERNS = [
  "border-solid border-foreground/70 bg-secondary text-secondary-foreground",
  "border-dashed border-foreground/75 bg-background text-foreground",
  "border-dotted border-2 border-foreground/75 bg-muted text-foreground",
  "border-double border-[3px] border-foreground/75 bg-background text-foreground",
] as const;

function getRootActiveElement(node: Node | null): Element | null {
  if (!node) return null;
  const root = node.getRootNode();
  if (root instanceof ShadowRoot || root instanceof Document) {
    return root.activeElement;
  }
  return node.ownerDocument?.activeElement ?? null;
}

function isOutsideElement(
  container: Element | null,
  active: Element | null,
): boolean {
  if (!active) return false;
  if (active === active.ownerDocument?.body) return false;
  if (active === active.ownerDocument?.documentElement) return false;
  if (!container) return true;
  return !container.contains(active);
}

export function CollaborationStream(props: CollaborationStreamProps) {
  const { onSelectAgent, onSelectTag, className } = props;
  const model = buildCollaborationStreamModel(props);
  const uid = React.useId();

  const isAgentControlled = model.controlledSelectedAgentId !== undefined;
  const [uncontrolledAgentId, setUncontrolledAgentId] = React.useState<
    string | null
  >(() => model.defaultSelectedAgentId);

  const isTagControlled = model.controlledSelectedTag !== undefined;
  const [uncontrolledTag, setUncontrolledTag] =
    React.useState<CollaborationTagSelection | null>(
      () => model.defaultSelectedTag,
    );

  const [liveMessage, setLiveMessage] = React.useState("");

  const agentButtonRefs = React.useRef<Map<string, HTMLButtonElement | null>>(
    new Map(),
  );
  const tagButtonRefs = React.useRef<Map<string, HTMLButtonElement | null>>(
    new Map(),
  );
  const messageRefs = React.useRef<Map<string, HTMLLIElement | null>>(
    new Map(),
  );
  const panelRefs = React.useRef<Map<string, HTMLDivElement | null>>(new Map());
  const userOpenedTagKeyRef = React.useRef<string | null>(null);

  const agentById = React.useMemo(
    () => new Map(model.agents.map((a) => [a.id, a])),
    [model.agents],
  );
  const messageById = React.useMemo(
    () => new Map(model.messages.map((m) => [m.id, m])),
    [model.messages],
  );

  const activeAgentId: string | null = isAgentControlled
    ? (model.controlledSelectedAgentId ?? null)
    : uncontrolledAgentId && agentById.has(uncontrolledAgentId)
      ? uncontrolledAgentId
      : null;

  const visibleMessages = filterMessagesByAgent(model.messages, activeAgentId);
  const visibleMessageIds = React.useMemo(
    () => new Set(visibleMessages.map((m) => m.id)),
    [visibleMessages],
  );

  const rawActiveTag = isTagControlled
    ? (model.controlledSelectedTag ?? null)
    : uncontrolledTag;

  const activeTag: CollaborationTagSelection | null =
    rawActiveTag &&
    visibleMessageIds.has(rawActiveTag.messageId) &&
    messageById.get(rawActiveTag.messageId)?.refIds.includes(rawActiveTag.refId)
      ? rawActiveTag
      : null;

  const activeTagKey = activeTag
    ? formatTagSelectionKey(activeTag.messageId, activeTag.refId)
    : null;

  React.useEffect(() => {
    if (!activeTag || !userOpenedTagKeyRef.current) return;
    if (userOpenedTagKeyRef.current !== activeTagKey) return;
    userOpenedTagKeyRef.current = null;
    const panel = panelRefs.current.get(activeTag.messageId);
    if (panel && typeof panel.scrollIntoView === "function") {
      panel.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [activeTag, activeTagKey]);

  const handleButtonKeyRepeatGuard = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    if (
      event.repeat &&
      (event.key === "Enter" || event.key === " " || event.key === "Spacebar")
    ) {
      event.preventDefault();
    }
  };

  const selectAgent = (nextAgentId: string | null) => {
    const resolvedNext =
      nextAgentId && agentById.has(nextAgentId) ? nextAgentId : null;
    const nextAgent = resolvedNext ? (agentById.get(resolvedNext) ?? null) : null;
    const nextVisible = filterMessagesByAgent(model.messages, resolvedNext);

    if (!isAgentControlled) {
      setUncontrolledAgentId(resolvedNext);
    }

    // Close an open tag if the new filter hides its message.
    if (
      !isTagControlled &&
      activeTag &&
      !nextVisible.some((m) => m.id === activeTag.messageId)
    ) {
      setUncontrolledTag(null);
      onSelectTag?.(null);
    }

    setLiveMessage(
      `${formatStreamFilterSummary(nextAgent, nextVisible.length, model.messages.length)}.`,
    );

    if (resolvedNext !== activeAgentId) {
      onSelectAgent?.(resolvedNext, nextAgent);
    }
  };

  const toggleTag = (
    messageId: string,
    refId: string,
    options?: { returnFocus?: boolean },
  ) => {
    const ref = model.referencesById.get(refId);
    if (!ref) return;
    const isSame =
      activeTag !== null &&
      activeTag.messageId === messageId &&
      activeTag.refId === refId;

    if (isSame) {
      const msgEl = messageRefs.current.get(messageId) ?? null;
      const activeEl = getRootActiveElement(msgEl);
      if (!isTagControlled) {
        setUncontrolledTag(null);
      }
      setLiveMessage(
        `Closed ${formatRefKindLabel(ref.kind).toLowerCase()} details for ${ref.title}.`,
      );
      onSelectTag?.(null);
      if (options?.returnFocus && !isOutsideElement(msgEl, activeEl)) {
        tagButtonRefs.current
          .get(formatTagSelectionKey(messageId, refId))
          ?.focus();
      }
      return;
    }

    const nextSelection: CollaborationTagSelection = { messageId, refId };
    userOpenedTagKeyRef.current = formatTagSelectionKey(messageId, refId);
    if (!isTagControlled) {
      setUncontrolledTag(nextSelection);
    }
    setLiveMessage(`Inspecting ${formatReferenceTagLabel(ref)}.`);
    onSelectTag?.({
      messageId,
      refId,
      reference: ref,
    });
  };

  const closeActiveTag = (messageId: string) => {
    if (!activeTag || activeTag.messageId !== messageId) return;
    const ref = model.referencesById.get(activeTag.refId);
    const msgEl = messageRefs.current.get(messageId) ?? null;
    const activeEl = getRootActiveElement(msgEl);
    const triggerKey = formatTagSelectionKey(activeTag.messageId, activeTag.refId);
    if (!isTagControlled) {
      setUncontrolledTag(null);
    }
    if (ref) {
      setLiveMessage(
        `Closed ${formatRefKindLabel(ref.kind).toLowerCase()} details for ${ref.title}.`,
      );
    }
    onSelectTag?.(null);
    if (!isOutsideElement(msgEl, activeEl)) {
      tagButtonRefs.current.get(triggerKey)?.focus();
    }
  };

  const handleMessageKeyDown = (
    event: React.KeyboardEvent<HTMLLIElement>,
    messageId: string,
  ) => {
    if (event.key !== "Escape") return;
    if (!activeTag || activeTag.messageId !== messageId) return;
    if (event.repeat) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    closeActiveTag(messageId);
  };

  const toolbarIds: readonly (string | null)[] = [
    null,
    ...model.agents.map((a) => a.id),
  ];

  const handleFilterKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    handleButtonKeyRepeatGuard(event);
    const count = toolbarIds.length;
    if (count <= 1) return;
    let targetIndex = -1;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      targetIndex = (index + 1) % count;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      targetIndex = (index - 1 + count) % count;
    } else if (event.key === "Home") {
      targetIndex = 0;
    } else if (event.key === "End") {
      targetIndex = count - 1;
    }
    if (targetIndex < 0) return;
    event.preventDefault();
    const targetId = toolbarIds[targetIndex] ?? null;
    selectAgent(targetId);
    agentButtonRefs.current.get(targetId ?? "__all__")?.focus();
  };

  const activeAgent = activeAgentId ? (agentById.get(activeAgentId) ?? null) : null;
  const agentCountLabel =
    model.summary.totalAgents === 1
      ? "1 agent"
      : `${model.summary.totalAgents} agents`;
  const messageCountLabel =
    model.summary.totalMessages === 1
      ? "1 message"
      : `${model.summary.totalMessages} messages`;
  const handoffCountLabel =
    model.summary.handoffCount === 1
      ? "1 handoff"
      : `${model.summary.handoffCount} handoffs`;
  const questionCountLabel =
    model.summary.questionCount === 1
      ? "1 question"
      : `${model.summary.questionCount} questions`;

  return (
    <AgentPieceCard
      piece="collaboration-stream"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel ?? `${model.title} · ${model.scopeLabel}`}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-4 px-4 sm:px-6"
    >
      <div
        data-slot="collaboration-stream"
        data-selected-agent={activeAgentId ?? "all"}
        data-selected-message={activeTag?.messageId ?? ""}
        data-selected-ref={activeTag?.refId ?? ""}
        data-visible-messages={String(visibleMessages.length)}
        className="flex min-w-0 flex-col gap-4"
      >
        {/* Conversation metadata & summary */}
        <div
          data-slot="stream-meta"
          className="flex min-w-0 flex-col gap-2 rounded-lg border bg-muted/30 px-3 py-2.5"
        >
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <span
              data-slot="stream-scope"
              className="min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
            >
              {model.scopeLabel}
            </span>
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <Badge variant="secondary" size="compact" data-slot="stream-agent-count">
                {agentCountLabel}
              </Badge>
              <Badge variant="secondary" size="compact" data-slot="stream-message-count">
                {messageCountLabel}
              </Badge>
              {model.summary.handoffCount > 0 ? (
                <Badge variant="outline" size="compact" data-slot="stream-handoff-count">
                  {handoffCountLabel}
                </Badge>
              ) : null}
              {model.summary.questionCount > 0 ? (
                <Badge variant="outline" size="compact" data-slot="stream-question-count">
                  {questionCountLabel}
                  {model.summary.openQuestionCount > 0
                    ? ` (${model.summary.openQuestionCount} open)`
                    : ""}
                </Badge>
              ) : null}
            </div>
          </div>

          {model.windowLabel || model.timeBasis ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              {model.windowLabel ? (
                <Badge
                  variant="outline"
                  size="compact"
                  data-slot="stream-window"
                  className="whitespace-normal text-left"
                >
                  {model.windowLabel}
                </Badge>
              ) : null}
              {model.timeBasis ? (
                <Badge
                  variant="outline"
                  size="compact"
                  data-slot="stream-time-basis"
                  className="whitespace-normal text-left"
                >
                  {model.timeBasis}
                </Badge>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Participant filter bar */}
        {model.agents.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-2">
            <div
              role="toolbar"
              aria-label="Filter conversation by agent"
              data-slot="stream-agent-toolbar"
              className="flex min-w-0 flex-wrap items-center gap-2"
            >
              {toolbarIds.map((agentId, index) => {
                const isSelected = activeAgentId === agentId;
                const agent = agentId ? agentById.get(agentId) : null;
                const count = agent
                  ? agent.messageCount
                  : model.messages.length;
                return (
                  <Button
                    key={agentId ?? "__all__"}
                    ref={(el) => {
                      agentButtonRefs.current.set(agentId ?? "__all__", el);
                    }}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    aria-pressed={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    data-stream-agent-filter={agentId ?? "all"}
                    onClick={() => selectAgent(agentId)}
                    onKeyDown={(e) => handleFilterKeyDown(e, index)}
                    className="h-auto! min-h-11 min-w-11 max-w-full shrink! flex-wrap scroll-my-3 cursor-pointer justify-start gap-x-2 gap-y-1 px-3! py-2! text-left whitespace-normal! [overflow-wrap:anywhere] forced-colors:aria-pressed:underline"
                  >
                    {agent ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold leading-none",
                          isSelected
                            ? "border-primary-foreground/70 bg-primary-foreground/15 text-primary-foreground"
                            : AGENT_MONOGRAM_PATTERNS[agent.patternIndex],
                        )}
                      >
                        {agent.monogram}
                      </span>
                    ) : null}
                    <span className="min-w-0 [overflow-wrap:anywhere]">
                      {agent ? agent.label : ALL_AGENTS_LABEL}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-xs",
                        isSelected
                          ? "text-primary-foreground/85"
                          : "text-muted-foreground",
                      )}
                    >
                      ({count})
                    </span>
                  </Button>
                );
              })}
            </div>

            <p
              data-slot="stream-filter-summary"
              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
            >
              {formatStreamFilterSummary(
                activeAgent,
                visibleMessages.length,
                model.messages.length,
              )}
              . Tap any handoff or question tag to inspect it inline.
            </p>
          </div>
        ) : null}

        {/* Conversation messages */}
        {model.messages.length === 0 ? (
          <p
            data-slot="stream-empty"
            className="m-0 rounded-lg border border-dashed px-3 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_STREAM_TEXT}
          </p>
        ) : visibleMessages.length === 0 ? (
          <div
            data-slot="stream-empty-filter"
            className="flex min-w-0 flex-col items-start gap-2 rounded-lg border border-dashed px-3 py-4"
          >
            <p className="m-0 text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {EMPTY_AGENT_FILTER_TEXT}
            </p>
            <Button
              type="button"
              variant="outline"
              data-stream-clear-filter=""
              onClick={() => selectAgent(null)}
              className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
            >
              Show all agents
            </Button>
          </div>
        ) : (
          <ol
            aria-label="Agent-to-agent messages"
            data-slot="stream-message-list"
            className="m-0 flex min-w-0 list-none flex-col gap-3 p-0"
          >
            {visibleMessages.map((msg, msgIndex) => {
              const activeRefOnMsg =
                activeTag && activeTag.messageId === msg.id
                  ? (model.referencesById.get(activeTag.refId) ?? null)
                  : null;
              const panelId = `${uid}-panel-${msgIndex}`;
              const panelHeadingId = `${uid}-panel-heading-${msgIndex}`;

              return (
                <li
                  key={msg.id}
                  ref={(el) => {
                    messageRefs.current.set(msg.id, el);
                  }}
                  data-slot="stream-message"
                  data-message-id={msg.id}
                  data-from-agent={msg.fromAgentId}
                  data-to-agent={msg.toAgentId ?? "all"}
                  onKeyDown={(e) => handleMessageKeyDown(e, msg.id)}
                  className="min-w-0"
                >
                  <Card className="min-w-0 gap-0 py-3 shadow-xs">
                    <CardContent className="flex min-w-0 flex-col gap-2.5 px-3.5 sm:px-4">
                      {/* Sender -> Recipient header */}
                      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            data-slot="stream-avatar"
                            data-pattern-index={String(msg.fromAgentPatternIndex)}
                            className={cn(
                              "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold leading-none",
                              AGENT_MONOGRAM_PATTERNS[msg.fromAgentPatternIndex],
                            )}
                          >
                            {msg.fromAgentMonogram}
                          </span>
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <div
                              data-slot="stream-route"
                              className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 text-sm leading-snug"
                            >
                              <span className="min-w-0 font-semibold text-foreground [overflow-wrap:anywhere]">
                                {msg.fromAgentLabel}
                              </span>
                              <span
                                aria-hidden="true"
                                className="text-muted-foreground"
                              >
                                →
                              </span>
                              <span className="sr-only">to</span>
                              <span className="min-w-0 font-medium text-foreground/90 [overflow-wrap:anywhere]">
                                {msg.toAgentLabel}
                              </span>
                            </div>
                            {msg.fromAgentRole || msg.replyToAgentLabel ? (
                              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                                {msg.fromAgentRole ? (
                                  <span className="min-w-0 [overflow-wrap:anywhere]">
                                    {msg.fromAgentRole}
                                  </span>
                                ) : null}
                                {msg.replyToAgentLabel ? (
                                  <span
                                    data-slot="stream-reply-cue"
                                    className="min-w-0 [overflow-wrap:anywhere]"
                                  >
                                    Replying to {msg.replyToAgentLabel}
                                  </span>
                                ) : null}
                              </div>
                            ) : null}
                          </div>
                        </div>

                        <span
                          data-slot="stream-time"
                          className="min-w-0 shrink-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                        >
                          {msg.at ?? TIME_NOT_RECORDED_TEXT}
                        </span>
                      </div>

                      {/* Conversational message prose */}
                      <p
                        data-slot="stream-body"
                        className="m-0 min-w-0 text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]"
                      >
                        {msg.body}
                      </p>

                      {/* Clickable handoff / question reference tags */}
                      {msg.refIds.length > 0 ? (
                        <div
                          data-slot="stream-message-tags"
                          className="flex min-w-0 flex-wrap items-center gap-2 pt-0.5"
                        >
                          {msg.refIds.map((refId) => {
                            const ref = model.referencesById.get(refId)!;
                            const tagKey = formatTagSelectionKey(msg.id, refId);
                            const isOpen =
                              activeTag !== null &&
                              activeTag.messageId === msg.id &&
                              activeTag.refId === refId;
                            const kindLabel = formatRefKindLabel(ref.kind);

                            return (
                              <Button
                                key={refId}
                                ref={(el) => {
                                  tagButtonRefs.current.set(tagKey, el);
                                }}
                                type="button"
                                variant={isOpen ? "secondary" : "outline"}
                                aria-expanded={isOpen}
                                aria-controls={isOpen ? panelId : undefined}
                                data-stream-tag=""
                                data-stream-message-id={msg.id}
                                data-stream-ref-id={ref.id}
                                data-stream-ref-kind={ref.kind}
                                onClick={() => toggleTag(msg.id, ref.id)}
                                onKeyDown={handleButtonKeyRepeatGuard}
                                className={cn(
                                  "h-auto! min-h-11 min-w-11 max-w-full shrink! flex-wrap scroll-my-3 cursor-pointer justify-start gap-x-2 gap-y-1 px-3! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]",
                                  ref.kind === "handoff"
                                    ? "border-l-4 border-l-foreground/75"
                                    : "border-dashed border-foreground/60",
                                  isOpen && "ring-1 ring-foreground/40",
                                )}
                              >
                                <Badge
                                  variant={
                                    ref.kind === "handoff"
                                      ? "secondary"
                                      : "outline"
                                  }
                                  size="compact"
                                  className="shrink-0"
                                >
                                  {ref.code
                                    ? `${kindLabel} ${ref.code}`
                                    : kindLabel}
                                </Badge>
                                <span className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                                  {ref.title}
                                </span>
                                {ref.status || ref.statusLabel ? (
                                  <AgentStatusBadge
                                    status={ref.status}
                                    label={ref.statusLabel}
                                    slot="stream-tag-status"
                                    className="shrink-0"
                                  />
                                ) : null}
                                <span className="ml-auto shrink-0 text-muted-foreground">
                                  <AgentChevron open={isOpen} />
                                </span>
                              </Button>
                            );
                          })}
                        </div>
                      ) : null}

                      {/* Inline handoff / question detail panel */}
                      {msg.refIds.length > 0 ? (
                        <Collapsible open={activeRefOnMsg !== null}>
                          <CollapsibleContent>
                            {activeRefOnMsg ? (
                              <div
                                id={panelId}
                                ref={(el) => {
                                  panelRefs.current.set(msg.id, el);
                                }}
                                role="region"
                                aria-labelledby={panelHeadingId}
                                data-slot="stream-ref-detail"
                                data-detail-ref-id={activeRefOnMsg.id}
                                data-detail-ref-kind={activeRefOnMsg.kind}
                                className={cn(
                                  "mt-1 flex min-w-0 flex-col gap-3 rounded-lg border bg-muted/35 p-3.5",
                                  activeRefOnMsg.kind === "handoff"
                                    ? "border-l-4 border-l-foreground/75"
                                    : "border-dashed border-foreground/60",
                                )}
                              >
                                {/* Detail header + Close */}
                                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                                  <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                    <Badge
                                      variant={
                                        activeRefOnMsg.kind === "handoff"
                                          ? "default"
                                          : "secondary"
                                      }
                                      size="compact"
                                      data-slot="stream-detail-kind"
                                    >
                                      {activeRefOnMsg.code
                                        ? `${formatRefKindLabel(activeRefOnMsg.kind)} ${activeRefOnMsg.code}`
                                        : formatRefKindLabel(activeRefOnMsg.kind)}
                                    </Badge>
                                    <AgentStatusBadge
                                      status={activeRefOnMsg.status ?? "idle"}
                                      label={
                                        activeRefOnMsg.statusLabel ??
                                        (activeRefOnMsg.status
                                          ? undefined
                                          : NO_STATUS_RECORDED_TEXT)
                                      }
                                      slot="stream-detail-status"
                                    />
                                  </div>

                                  <Button
                                    type="button"
                                    variant="outline"
                                    data-stream-close=""
                                    data-close-message-id={msg.id}
                                    data-close-ref-id={activeRefOnMsg.id}
                                    onClick={() => closeActiveTag(msg.id)}
                                    onKeyDown={handleButtonKeyRepeatGuard}
                                    className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
                                  >
                                    Close
                                  </Button>
                                </div>

                                <h3
                                  id={panelHeadingId}
                                  data-slot="stream-detail-title"
                                  className="m-0 min-w-0 text-sm font-semibold leading-snug text-foreground [overflow-wrap:anywhere]"
                                >
                                  {activeRefOnMsg.title}
                                </h3>

                                {activeRefOnMsg.kind === "handoff" ? (
                                  <div className="flex min-w-0 flex-col gap-2.5 text-sm">
                                    <div
                                      data-slot="stream-handoff-route"
                                      className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"
                                    >
                                      <span className="font-medium text-foreground [overflow-wrap:anywhere]">
                                        From {activeRefOnMsg.fromAgentLabel} →{" "}
                                        {activeRefOnMsg.toAgentLabel}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="[overflow-wrap:anywhere]">
                                        {activeRefOnMsg.at ??
                                          TIME_NOT_RECORDED_TEXT}
                                      </span>
                                    </div>

                                    <p
                                      data-slot="stream-handoff-summary"
                                      className="m-0 min-w-0 leading-relaxed text-foreground [overflow-wrap:anywhere]"
                                    >
                                      {activeRefOnMsg.summary}
                                    </p>

                                    <div className="flex min-w-0 flex-col gap-1">
                                      <span className="text-xs font-semibold text-foreground">
                                        Carried over
                                      </span>
                                      {activeRefOnMsg.carried.length > 0 ? (
                                        <ul
                                          data-slot="stream-handoff-carried"
                                          className="m-0 flex min-w-0 list-disc flex-col gap-1 pl-5 text-sm text-foreground"
                                        >
                                          {activeRefOnMsg.carried.map(
                                            (item, idx) => (
                                              <li
                                                key={idx}
                                                className="min-w-0 [overflow-wrap:anywhere]"
                                              >
                                                {item}
                                              </li>
                                            ),
                                          )}
                                        </ul>
                                      ) : (
                                        <p
                                          data-slot="stream-handoff-carried-empty"
                                          className="m-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                                        >
                                          {NO_CARRIED_ITEMS_TEXT}
                                        </p>
                                      )}
                                    </div>

                                    <div className="flex min-w-0 flex-col gap-1">
                                      <span className="text-xs font-semibold text-foreground">
                                        Dropped or left behind
                                      </span>
                                      {activeRefOnMsg.dropped === undefined ? (
                                        <p
                                          data-slot="stream-handoff-dropped-unrecorded"
                                          className="m-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                                        >
                                          {NO_DROPPED_ITEMS_TEXT}
                                        </p>
                                      ) : activeRefOnMsg.dropped.length === 0 ? (
                                        <p
                                          data-slot="stream-handoff-dropped-none"
                                          className="m-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                                        >
                                          {NOTHING_DROPPED_TEXT}
                                        </p>
                                      ) : (
                                        <ul
                                          data-slot="stream-handoff-dropped"
                                          className="m-0 flex min-w-0 list-disc flex-col gap-1 pl-5 text-sm text-foreground"
                                        >
                                          {activeRefOnMsg.dropped.map(
                                            (item, idx) => (
                                              <li
                                                key={idx}
                                                className="min-w-0 [overflow-wrap:anywhere]"
                                              >
                                                {item}
                                              </li>
                                            ),
                                          )}
                                        </ul>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex min-w-0 flex-col gap-2.5 text-sm">
                                    <div
                                      data-slot="stream-question-route"
                                      className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"
                                    >
                                      <span className="font-medium text-foreground [overflow-wrap:anywhere]">
                                        Asked by {activeRefOnMsg.askedByLabel}
                                        {activeRefOnMsg.askedOfLabel
                                          ? ` → ${activeRefOnMsg.askedOfLabel}`
                                          : ""}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="[overflow-wrap:anywhere]">
                                        {activeRefOnMsg.at ??
                                          TIME_NOT_RECORDED_TEXT}
                                      </span>
                                    </div>

                                    <div
                                      data-slot="stream-question-prompt"
                                      className="rounded-md border bg-background px-3 py-2.5 text-sm font-medium leading-relaxed text-foreground [overflow-wrap:anywhere]"
                                    >
                                      {activeRefOnMsg.prompt}
                                    </div>

                                    {activeRefOnMsg.context ? (
                                      <p
                                        data-slot="stream-question-context"
                                        className="m-0 min-w-0 text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]"
                                      >
                                        {activeRefOnMsg.context}
                                      </p>
                                    ) : null}

                                    {activeRefOnMsg.options.length > 0 ? (
                                      <div className="flex min-w-0 flex-col gap-1">
                                        <span className="text-xs font-semibold text-foreground">
                                          Options under consideration
                                        </span>
                                        <ul
                                          data-slot="stream-question-options"
                                          className="m-0 flex min-w-0 list-disc flex-col gap-1 pl-5 text-sm text-foreground"
                                        >
                                          {activeRefOnMsg.options.map(
                                            (opt, idx) => (
                                              <li
                                                key={idx}
                                                className="min-w-0 [overflow-wrap:anywhere]"
                                              >
                                                {opt}
                                              </li>
                                            ),
                                          )}
                                        </ul>
                                        <p className="m-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
                                          {READ_ONLY_OPTIONS_NOTE_TEXT}
                                        </p>
                                      </div>
                                    ) : null}

                                    <div className="flex min-w-0 flex-col gap-1">
                                      <span className="text-xs font-semibold text-foreground">
                                        Recorded answer
                                      </span>
                                      {activeRefOnMsg.answer ? (
                                        <p
                                          data-slot="stream-question-answer"
                                          className="m-0 min-w-0 rounded-md border bg-background px-3 py-2 text-sm text-foreground [overflow-wrap:anywhere]"
                                        >
                                          {activeRefOnMsg.answer}
                                          {activeRefOnMsg.answeredAt ? (
                                            <span className="ml-1.5 text-xs text-muted-foreground">
                                              ({activeRefOnMsg.answeredAt})
                                            </span>
                                          ) : null}
                                        </p>
                                      ) : (
                                        <p
                                          data-slot="stream-question-awaiting"
                                          className="m-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                                        >
                                          {AWAITING_ANSWER_TEXT}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {activeRefOnMsg.details.length > 0 ? (
                                  <dl
                                    data-slot="stream-detail-facts"
                                    className="m-0 grid min-w-0 grid-cols-1 gap-x-4 gap-y-1.5 border-t pt-2.5 text-xs sm:grid-cols-2"
                                  >
                                    {activeRefOnMsg.details.map((fact, idx) => (
                                      <div
                                        key={idx}
                                        className="flex min-w-0 flex-col gap-0.5"
                                      >
                                        <dt className="font-medium text-muted-foreground [overflow-wrap:anywhere]">
                                          {fact.label}
                                        </dt>
                                        <dd className="m-0 text-foreground [overflow-wrap:anywhere]">
                                          {fact.value}
                                        </dd>
                                      </div>
                                    ))}
                                  </dl>
                                ) : null}

                                {activeRefOnMsg.mentionCount > 1 ? (
                                  <p
                                    data-slot="stream-detail-mentions"
                                    className="m-0 border-t pt-2 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                                  >
                                    Tagged in {activeRefOnMsg.mentionCount}{" "}
                                    messages in this stream.
                                  </p>
                                ) : null}
                              </div>
                            ) : null}
                          </CollapsibleContent>
                        </Collapsible>
                      ) : null}
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ol>
        )}

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="stream-live-region"
          className="sr-only"
        >
          {liveMessage}
        </div>
      </div>
    </AgentPieceCard>
  );
}
