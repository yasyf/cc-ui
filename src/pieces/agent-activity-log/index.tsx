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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../shadcn/ui/collapsible.tsx";

export const DEFAULT_TITLE_TEXT = "Agent activity log";
export const ALL_LANES_LABEL = "All lanes";
export const EMPTY_LOG_TEXT = "No activity events recorded for this run.";
export const EMPTY_LANE_TEXT = "No updates recorded on this lane yet.";
export const TIME_NOT_RECORDED_TEXT = "Time not recorded";
export const NO_STATUS_RECORDED_TEXT = "No status recorded";
export const ANSWER_RECORDED_STATUS_TEXT = "Answer recorded";
export const READ_ONLY_QUESTION_TEXT =
  "Waiting for answer (no inline actions available).";
export const MAX_ACTIVITY_LANES = 24;
export const MAX_ACTIVITY_ENTRIES = 200;

export const AGENT_ACTIVITY_ENTRY_KINDS = [
  "update",
  "branch",
  "merge",
  "question",
  "milestone",
] as const;

export type AgentActivityEntryKind = (typeof AGENT_ACTIVITY_ENTRY_KINDS)[number];
export type AgentActivityActionTone = "primary" | "secondary" | "destructive";

export interface AgentActivityLane {
  id: string;
  label: string;
  role?: string;
  isPrimary?: boolean;
  parentLaneId?: string;
  status?: AgentStatus;
  statusLabel?: string;
  summary?: string;
}

export interface AgentActivityDetailFact {
  label: string;
  value: string;
}

export interface AgentActivityQuestionOption {
  id: string;
  label: string;
  tone?: AgentActivityActionTone;
  resultLabel?: string;
}

export interface AgentActivityQuestion {
  prompt: string;
  context?: string;
  answeredTitle?: string;
  options?: readonly AgentActivityQuestionOption[];
  defaultOptionId?: string;
  readOnlyAnswer?: string;
}

export interface AgentActivityEntry {
  id: string;
  laneId: string;
  kind: AgentActivityEntryKind;
  title: string;
  at?: string;
  summary?: string;
  status?: AgentStatus;
  statusLabel?: string;
  relatedLaneId?: string;
  taskId?: string;
  eventId?: string;
  details?: readonly AgentActivityDetailFact[];
  question?: AgentActivityQuestion;
}

export interface AgentActivityLogResolvedLane {
  id: string;
  label: string;
  role?: string;
  isPrimary: boolean;
  laneTag: string;
  railPatternIndex: number;
  parentLaneId?: string;
  parentLaneLabel?: string;
  status?: AgentStatus;
  statusLabel?: string;
  summary?: string;
  entryCount: number;
  questionCount: number;
}

export interface AgentActivityLogResolvedOption {
  id: string;
  label: string;
  tone: AgentActivityActionTone;
  resultLabel: string;
}

export interface AgentActivityLogResolvedQuestion {
  prompt: string;
  context?: string;
  answeredTitle?: string;
  options: readonly AgentActivityLogResolvedOption[];
  defaultOptionId?: string;
  readOnlyAnswer?: string;
}

export interface AgentActivityLogResolvedEntry {
  id: string;
  laneId: string;
  laneLabel: string;
  laneTag: string;
  isPrimaryLane: boolean;
  railPatternIndex: number;
  kind: AgentActivityEntryKind;
  title: string;
  at?: string;
  summary?: string;
  status?: AgentStatus;
  statusLabel?: string;
  relatedLaneId?: string;
  relatedLaneLabel?: string;
  taskId?: string;
  eventId?: string;
  details: readonly AgentActivityDetailFact[];
  question?: AgentActivityLogResolvedQuestion;
}

export interface AgentActivityLogSummary {
  totalLanes: number;
  subAgentLanes: number;
  totalEntries: number;
  branchCount: number;
  mergeCount: number;
  totalQuestions: number;
  initialAnsweredQuestions: number;
  initialOpenQuestions: number;
}

export interface AgentActivityLogModel {
  title: string;
  runLabel: string;
  description?: string;
  windowLabel?: string;
  timeBasis?: string;
  status?: AgentStatus;
  statusLabel?: string;
  ariaLabel?: string;
  lanes: readonly AgentActivityLogResolvedLane[];
  entries: readonly AgentActivityLogResolvedEntry[];
  defaultSelectedLaneId: string | null;
  controlledSelectedLaneId?: string | null;
  summary: AgentActivityLogSummary;
}

export interface AgentActivityLogQuestionEvent {
  entryId: string;
  laneId: string;
  optionId: string;
  optionLabel: string;
  resultLabel: string;
  state: "answered" | "undone";
}

export interface AgentActivityLogProps {
  runLabel: string;
  lanes: readonly AgentActivityLane[];
  entries: readonly AgentActivityEntry[];
  title?: string;
  description?: string;
  windowLabel?: string;
  timeBasis?: string;
  status?: AgentStatus;
  statusLabel?: string;
  ariaLabel?: string;
  selectedLaneId?: string | null;
  defaultSelectedLaneId?: string | null;
  onSelectLane?: (
    laneId: string | null,
    lane: AgentActivityLogResolvedLane | null,
  ) => void;
  onAnswerQuestion?: (event: AgentActivityLogQuestionEvent) => void;
  className?: string;
}

const UNSAFE_CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u2028\u2029\u202A-\u202E\u2066-\u2069]/;

const VALID_KINDS = new Set<string>(AGENT_ACTIVITY_ENTRY_KINDS);
const VALID_STATUSES = new Set<string>(Object.keys(AGENT_STATUS));
const VALID_TONES = new Set<string>(["primary", "secondary", "destructive"]);

const CONTROL_BUTTON_CLASS =
  "h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3! py-2! text-left whitespace-normal! [overflow-wrap:anywhere]";

const ACTIVE_FORCED_CUE_CLASS =
  "forced-colors:[border:2px_solid_Highlight] forced-colors:underline";

const QUESTION_BADGE_CLASS =
  "border-amber-600/40 bg-amber-100 text-amber-950 dark:border-amber-400/40 dark:bg-amber-950/60 dark:text-amber-100";

const ANSWERED_BADGE_CLASS =
  "border-emerald-700/35 bg-emerald-50 text-emerald-950 dark:border-emerald-400/40 dark:bg-emerald-950/50 dark:text-emerald-100";

const LANE_RAIL_CLASSES = [
  "border-l-4 [border-left-style:solid] border-l-foreground/45",
  "border-l-4 [border-left-style:dashed] border-l-sky-600/80 dark:border-l-sky-400/80",
  "border-l-4 [border-left-style:dotted] border-l-violet-600/80 dark:border-l-violet-400/80",
  "border-l-4 [border-left-style:double] border-l-teal-600/80 dark:border-l-teal-400/80",
] as const;

const ENTRY_KIND_LABELS: Record<AgentActivityEntryKind, string> = {
  update: "Update",
  branch: "Branched off",
  merge: "Merged back",
  question: "Question waiting",
  milestone: "Milestone",
};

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

function normalizeOptionalStatus(
  value: unknown,
  field: string,
): AgentStatus | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string" || !VALID_STATUSES.has(value)) {
    throw new TypeError(`${field} must be a valid AgentStatus`);
  }
  return value as AgentStatus;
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

export function formatQuestionCountSummary(
  openCount: number,
  totalCount: number,
): string {
  const safeTotal = Math.max(0, Math.floor(totalCount));
  const safeOpen = Math.min(safeTotal, Math.max(0, Math.floor(openCount)));
  const answered = safeTotal - safeOpen;
  if (safeTotal === 0) return "No questions";
  if (safeOpen === 0) {
    return `0 questions waiting (${answered} answered)`;
  }
  const noun = safeOpen === 1 ? "question" : "questions";
  return `${safeOpen} ${noun} waiting (${safeTotal} total)`;
}

export function formatLaneSelectionSummary(
  lane: AgentActivityLogResolvedLane | null,
  entryCount: number,
  openQuestionCount: number,
  answeredQuestionCount = 0,
): string {
  const updateNoun = entryCount === 1 ? "update" : "updates";
  const scope = lane ? lane.label : ALL_LANES_LABEL;
  if (openQuestionCount > 0) {
    const qNoun = openQuestionCount === 1 ? "question" : "questions";
    return `${scope} · ${entryCount} ${updateNoun} · ${openQuestionCount} ${qNoun} waiting`;
  }
  if (answeredQuestionCount > 0) {
    const qNoun = answeredQuestionCount === 1 ? "question" : "questions";
    return `${scope} · ${entryCount} ${updateNoun} · ${answeredQuestionCount} ${qNoun} answered`;
  }
  return `${scope} · ${entryCount} ${updateNoun}`;
}

export function resolveEffectiveLaneStatus(
  lane: AgentActivityLogResolvedLane,
  openQuestionCount: number,
): { status?: AgentStatus; label?: string; effectiveState: string } {
  if (
    lane.status === "waiting" &&
    lane.questionCount > 0 &&
    openQuestionCount === 0
  ) {
    return {
      status: undefined,
      label: ANSWER_RECORDED_STATUS_TEXT,
      effectiveState: "answered",
    };
  }
  return {
    status: lane.status,
    label: lane.statusLabel,
    effectiveState: lane.status ?? "none",
  };
}

export function filterActivityEntriesByLane(
  entries: readonly AgentActivityLogResolvedEntry[],
  laneId: string | null,
): readonly AgentActivityLogResolvedEntry[] {
  if (!laneId) return entries;
  return entries.filter((entry) => entry.laneId === laneId);
}

function validateAndBuild(props: AgentActivityLogProps): AgentActivityLogModel {
  if (!isPlainRecord(props)) {
    throw new TypeError("AgentActivityLog props must be an object");
  }

  const runLabel = assertRequiredText(props.runLabel, "runLabel");
  const title =
    normalizeOptionalText(props.title, "title") ?? DEFAULT_TITLE_TEXT;
  const description = normalizeOptionalText(props.description, "description");
  const windowLabel = normalizeOptionalText(props.windowLabel, "windowLabel");
  const timeBasis = normalizeOptionalText(props.timeBasis, "timeBasis");
  const status = normalizeOptionalStatus(props.status, "status");
  const statusLabel = normalizeOptionalText(props.statusLabel, "statusLabel");
  const ariaLabel = normalizeOptionalText(props.ariaLabel, "ariaLabel");

  if (props.onSelectLane !== undefined && typeof props.onSelectLane !== "function") {
    throw new TypeError("onSelectLane must be a function");
  }
  if (
    props.onAnswerQuestion !== undefined &&
    typeof props.onAnswerQuestion !== "function"
  ) {
    throw new TypeError("onAnswerQuestion must be a function");
  }

  if (!Array.isArray(props.lanes)) {
    throw new TypeError("lanes must be an array");
  }
  if (props.lanes.length > MAX_ACTIVITY_LANES) {
    throw new TypeError(
      `lanes cannot exceed ${MAX_ACTIVITY_LANES} lanes`,
    );
  }
  if (!Array.isArray(props.entries)) {
    throw new TypeError("entries must be an array");
  }
  if (props.entries.length > MAX_ACTIVITY_ENTRIES) {
    throw new TypeError(
      `entries cannot exceed ${MAX_ACTIVITY_ENTRIES} entries`,
    );
  }

  interface RawLane {
    id: string;
    label: string;
    role?: string;
    isPrimary: boolean;
    parentLaneId?: string;
    status?: AgentStatus;
    statusLabel?: string;
    summary?: string;
  }

  const seenLaneIds = new Set<string>();
  const rawLanes: RawLane[] = [];
  for (let i = 0; i < props.lanes.length; i++) {
    const raw = props.lanes[i];
    if (!isPlainRecord(raw)) {
      throw new TypeError(`lanes[${i}] must be an object`);
    }
    const id = assertRequiredText(raw.id, `lanes[${i}].id`);
    if (seenLaneIds.has(id)) {
      throw new TypeError(`Duplicate lane id "${id}"`);
    }
    seenLaneIds.add(id);

    const label = assertRequiredText(raw.label, `lanes[${i}].label`);
    const role = normalizeOptionalText(raw.role, `lanes[${i}].role`);
    if (raw.isPrimary !== undefined && typeof raw.isPrimary !== "boolean") {
      throw new TypeError(`lanes[${i}].isPrimary must be a boolean`);
    }
    const parentLaneId = normalizeOptionalText(
      raw.parentLaneId,
      `lanes[${i}].parentLaneId`,
    );
    const laneStatus = normalizeOptionalStatus(
      raw.status,
      `lanes[${i}].status`,
    );
    const laneStatusLabel = normalizeOptionalText(
      raw.statusLabel,
      `lanes[${i}].statusLabel`,
    );
    const summary = normalizeOptionalText(raw.summary, `lanes[${i}].summary`);

    rawLanes.push({
      id,
      label,
      role,
      isPrimary: raw.isPrimary === true,
      parentLaneId,
      status: laneStatus,
      statusLabel: laneStatusLabel,
      summary,
    });
  }

  const laneLabelById = new Map<string, string>();
  for (const lane of rawLanes) {
    laneLabelById.set(lane.id, lane.label);
  }
  for (let i = 0; i < rawLanes.length; i++) {
    const lane = rawLanes[i]!;
    if (lane.parentLaneId !== undefined) {
      if (lane.parentLaneId === lane.id) {
        throw new TypeError(
          `lanes[${i}].parentLaneId cannot reference itself ("${lane.id}")`,
        );
      }
      if (!laneLabelById.has(lane.parentLaneId)) {
        throw new TypeError(
          `lanes[${i}].parentLaneId "${lane.parentLaneId}" does not match any lane`,
        );
      }
    }
  }

  const hasExplicitPrimary = rawLanes.some((l) => l.isPrimary);
  let subAgentSeq = 0;
  const resolvedLaneMeta = new Map<
    string,
    {
      isPrimary: boolean;
      laneTag: string;
      railPatternIndex: number;
      parentLaneLabel?: string;
    }
  >();

  for (let i = 0; i < rawLanes.length; i++) {
    const lane = rawLanes[i]!;
    const isPrimary = hasExplicitPrimary
      ? lane.isPrimary
      : i === 0 && lane.parentLaneId === undefined;
    if (isPrimary) {
      resolvedLaneMeta.set(lane.id, {
        isPrimary: true,
        laneTag: "Lead",
        railPatternIndex: 0,
        parentLaneLabel: lane.parentLaneId
          ? laneLabelById.get(lane.parentLaneId)
          : undefined,
      });
    } else {
      subAgentSeq++;
      resolvedLaneMeta.set(lane.id, {
        isPrimary: false,
        laneTag: `Sub-agent ${subAgentSeq}`,
        railPatternIndex: 1 + ((subAgentSeq - 1) % (LANE_RAIL_CLASSES.length - 1)),
        parentLaneLabel: lane.parentLaneId
          ? laneLabelById.get(lane.parentLaneId)
          : undefined,
      });
    }
  }

  const entryCountByLane = new Map<string, number>();
  const questionCountByLane = new Map<string, number>();
  const seenEntryIds = new Set<string>();
  const resolvedEntries: AgentActivityLogResolvedEntry[] = [];
  let branchCount = 0;
  let mergeCount = 0;
  let totalQuestions = 0;
  let initialAnsweredQuestions = 0;

  for (let i = 0; i < props.entries.length; i++) {
    const raw = props.entries[i];
    if (!isPlainRecord(raw)) {
      throw new TypeError(`entries[${i}] must be an object`);
    }
    const id = assertRequiredText(raw.id, `entries[${i}].id`);
    if (seenEntryIds.has(id)) {
      throw new TypeError(`Duplicate entry id "${id}"`);
    }
    seenEntryIds.add(id);

    const laneId = assertRequiredText(raw.laneId, `entries[${i}].laneId`);
    const laneLabel = laneLabelById.get(laneId);
    const laneMeta = resolvedLaneMeta.get(laneId);
    if (!laneLabel || !laneMeta) {
      throw new TypeError(
        `entries[${i}].laneId "${laneId}" does not match any lane`,
      );
    }

    if (typeof raw.kind !== "string" || !VALID_KINDS.has(raw.kind)) {
      throw new TypeError(
        `entries[${i}].kind must be one of: ${AGENT_ACTIVITY_ENTRY_KINDS.join(", ")}`,
      );
    }
    const kind = raw.kind as AgentActivityEntryKind;

    const entryTitle = assertRequiredText(raw.title, `entries[${i}].title`);
    const at = normalizeOptionalText(raw.at, `entries[${i}].at`);
    const summary = normalizeOptionalText(raw.summary, `entries[${i}].summary`);
    const entryStatus = normalizeOptionalStatus(
      raw.status,
      `entries[${i}].status`,
    );
    const entryStatusLabel = normalizeOptionalText(
      raw.statusLabel,
      `entries[${i}].statusLabel`,
    );
    const relatedLaneId = normalizeOptionalText(
      raw.relatedLaneId,
      `entries[${i}].relatedLaneId`,
    );
    let relatedLaneLabel: string | undefined;
    if (relatedLaneId !== undefined) {
      relatedLaneLabel = laneLabelById.get(relatedLaneId);
      if (!relatedLaneLabel) {
        throw new TypeError(
          `entries[${i}].relatedLaneId "${relatedLaneId}" does not match any lane`,
        );
      }
    }

    const taskId = normalizeOptionalText(raw.taskId, `entries[${i}].taskId`);
    const eventId = normalizeOptionalText(raw.eventId, `entries[${i}].eventId`);

    const details: AgentActivityDetailFact[] = [];
    if (raw.details !== undefined && raw.details !== null) {
      if (!Array.isArray(raw.details)) {
        throw new TypeError(`entries[${i}].details must be an array`);
      }
      for (let j = 0; j < raw.details.length; j++) {
        const fact = raw.details[j];
        if (!isPlainRecord(fact)) {
          throw new TypeError(`entries[${i}].details[${j}] must be an object`);
        }
        details.push({
          label: assertRequiredText(
            fact.label,
            `entries[${i}].details[${j}].label`,
          ),
          value: assertRequiredText(
            fact.value,
            `entries[${i}].details[${j}].value`,
          ),
        });
      }
    }

    let resolvedQuestion: AgentActivityLogResolvedQuestion | undefined;
    if (kind === "question") {
      if (!isPlainRecord(raw.question)) {
        throw new TypeError(
          `entries[${i}].question is required when kind is "question"`,
        );
      }
      const prompt = assertRequiredText(
        raw.question.prompt,
        `entries[${i}].question.prompt`,
      );
      const context = normalizeOptionalText(
        raw.question.context,
        `entries[${i}].question.context`,
      );
      const answeredTitle = normalizeOptionalText(
        raw.question.answeredTitle,
        `entries[${i}].question.answeredTitle`,
      );
      const readOnlyAnswer = normalizeOptionalText(
        raw.question.readOnlyAnswer,
        `entries[${i}].question.readOnlyAnswer`,
      );
      const options: AgentActivityLogResolvedOption[] = [];
      const seenOptionIds = new Set<string>();
      if (raw.question.options !== undefined && raw.question.options !== null) {
        if (!Array.isArray(raw.question.options)) {
          throw new TypeError(`entries[${i}].question.options must be an array`);
        }
        for (let j = 0; j < raw.question.options.length; j++) {
          const opt = raw.question.options[j];
          if (!isPlainRecord(opt)) {
            throw new TypeError(
              `entries[${i}].question.options[${j}] must be an object`,
            );
          }
          const optId = assertRequiredText(
            opt.id,
            `entries[${i}].question.options[${j}].id`,
          );
          if (seenOptionIds.has(optId)) {
            throw new TypeError(
              `Duplicate option id "${optId}" in entries[${i}].question.options`,
            );
          }
          seenOptionIds.add(optId);
          const optLabel = assertRequiredText(
            opt.label,
            `entries[${i}].question.options[${j}].label`,
          );
          let tone: AgentActivityActionTone = "secondary";
          if (opt.tone !== undefined && opt.tone !== null) {
            if (typeof opt.tone !== "string" || !VALID_TONES.has(opt.tone)) {
              throw new TypeError(
                `entries[${i}].question.options[${j}].tone must be "primary", "secondary", or "destructive"`,
              );
            }
            tone = opt.tone as AgentActivityActionTone;
          }
          const resultLabel =
            normalizeOptionalText(
              opt.resultLabel,
              `entries[${i}].question.options[${j}].resultLabel`,
            ) ?? `Answered: ${optLabel}`;
          options.push({
            id: optId,
            label: optLabel,
            tone,
            resultLabel,
          });
        }
      }

      const defaultOptionId = normalizeOptionalText(
        raw.question.defaultOptionId,
        `entries[${i}].question.defaultOptionId`,
      );
      if (defaultOptionId !== undefined && !seenOptionIds.has(defaultOptionId)) {
        throw new TypeError(
          `entries[${i}].question.defaultOptionId "${defaultOptionId}" does not match any option`,
        );
      }

      resolvedQuestion = {
        prompt,
        context,
        answeredTitle,
        options,
        defaultOptionId,
        readOnlyAnswer,
      };
      totalQuestions++;
      if (defaultOptionId !== undefined || readOnlyAnswer !== undefined) {
        initialAnsweredQuestions++;
      }
      questionCountByLane.set(
        laneId,
        (questionCountByLane.get(laneId) ?? 0) + 1,
      );
    } else if (raw.question !== undefined && raw.question !== null) {
      throw new TypeError(
        `entries[${i}].question is only allowed when kind is "question"`,
      );
    }

    if (kind === "branch") branchCount++;
    if (kind === "merge") mergeCount++;

    entryCountByLane.set(laneId, (entryCountByLane.get(laneId) ?? 0) + 1);
    resolvedEntries.push({
      id,
      laneId,
      laneLabel,
      laneTag: laneMeta.laneTag,
      isPrimaryLane: laneMeta.isPrimary,
      railPatternIndex: laneMeta.railPatternIndex,
      kind,
      title: entryTitle,
      at,
      summary,
      status: entryStatus,
      statusLabel: entryStatusLabel,
      relatedLaneId,
      relatedLaneLabel,
      taskId,
      eventId,
      details,
      question: resolvedQuestion,
    });
  }

  let defaultSelectedLaneId: string | null = null;
  if (
    props.defaultSelectedLaneId !== undefined &&
    props.defaultSelectedLaneId !== null
  ) {
    const trimmed = assertSingleLineText(
      props.defaultSelectedLaneId,
      "defaultSelectedLaneId",
    );
    if (trimmed.length > 0) {
      if (!laneLabelById.has(trimmed)) {
        throw new TypeError(
          `defaultSelectedLaneId "${trimmed}" does not match any lane`,
        );
      }
      defaultSelectedLaneId = trimmed;
    }
  }

  let controlledSelectedLaneId: string | null | undefined = undefined;
  if (props.selectedLaneId !== undefined) {
    if (props.selectedLaneId === null) {
      controlledSelectedLaneId = null;
    } else {
      const trimmed = assertSingleLineText(
        props.selectedLaneId,
        "selectedLaneId",
      );
      controlledSelectedLaneId =
        trimmed.length > 0 && laneLabelById.has(trimmed) ? trimmed : null;
    }
  }

  const resolvedLanes: AgentActivityLogResolvedLane[] = rawLanes.map((lane) => {
    const meta = resolvedLaneMeta.get(lane.id)!;
    return {
      id: lane.id,
      label: lane.label,
      role: lane.role,
      isPrimary: meta.isPrimary,
      laneTag: meta.laneTag,
      railPatternIndex: meta.railPatternIndex,
      parentLaneId: lane.parentLaneId,
      parentLaneLabel: meta.parentLaneLabel,
      status: lane.status,
      statusLabel: lane.statusLabel,
      summary: lane.summary,
      entryCount: entryCountByLane.get(lane.id) ?? 0,
      questionCount: questionCountByLane.get(lane.id) ?? 0,
    };
  });

  const subAgentLanes = resolvedLanes.filter((l) => !l.isPrimary).length;

  return {
    title,
    runLabel,
    description,
    windowLabel,
    timeBasis,
    status,
    statusLabel,
    ariaLabel,
    lanes: resolvedLanes,
    entries: resolvedEntries,
    defaultSelectedLaneId,
    controlledSelectedLaneId,
    summary: {
      totalLanes: resolvedLanes.length,
      subAgentLanes,
      totalEntries: resolvedEntries.length,
      branchCount,
      mergeCount,
      totalQuestions,
      initialAnsweredQuestions,
      initialOpenQuestions: totalQuestions - initialAnsweredQuestions,
    },
  };
}

export function validateAgentActivityLogProps(
  props: AgentActivityLogProps,
): void {
  validateAndBuild(props);
}

export function buildAgentActivityLogModel(
  props: AgentActivityLogProps,
): AgentActivityLogModel {
  return validateAndBuild(props);
}

function optionToneVariant(
  tone: AgentActivityActionTone,
): "default" | "outline" | "destructive" {
  if (tone === "primary") return "default";
  if (tone === "destructive") return "destructive";
  return "outline";
}

function buildInitialAnswers(
  entries: readonly AgentActivityLogResolvedEntry[],
): Record<string, string> {
  const answers: Record<string, string> = {};
  for (const entry of entries) {
    if (entry.question?.defaultOptionId) {
      answers[entry.id] = entry.question.defaultOptionId;
    }
  }
  return answers;
}

export function AgentActivityLog(props: AgentActivityLogProps) {
  const model = validateAndBuild(props);
  const { onSelectLane, onAnswerQuestion, className } = props;
  const instanceId = React.useId();

  const [uncontrolledLaneId, setUncontrolledLaneId] = React.useState<
    string | null
  >(() => model.defaultSelectedLaneId);

  const isControlled = props.selectedLaneId !== undefined;
  const rawActiveLaneId = isControlled
    ? (model.controlledSelectedLaneId ?? null)
    : uncontrolledLaneId;

  const laneById = React.useMemo(() => {
    const map = new Map<string, AgentActivityLogResolvedLane>();
    for (const lane of model.lanes) map.set(lane.id, lane);
    return map;
  }, [model.lanes]);

  const activeLaneId =
    rawActiveLaneId && laneById.has(rawActiveLaneId) ? rawActiveLaneId : null;
  const activeLane = activeLaneId ? (laneById.get(activeLaneId) ?? null) : null;

  const [answeredByEntryId, setAnsweredByEntryId] = React.useState<
    Record<string, string>
  >(() => buildInitialAnswers(model.entries));

  const [openDetailsByEntryId, setOpenDetailsByEntryId] = React.useState<
    Record<string, boolean>
  >({});

  const [liveMessage, setLiveMessage] = React.useState<string>("");

  const laneButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const showAllButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const entryRefs = React.useRef<Map<string, HTMLLIElement>>(new Map());
  const followButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const detailTriggerRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const undoButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const optionButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const returnOriginEntryIdRef = React.useRef<string | null>(null);
  const pendingFocusRef = React.useRef<
    | { type: "undo"; entryId: string }
    | { type: "option"; entryId: string; optionId: string }
    | { type: "show-all" }
    | { type: "all-lanes" }
    | { type: "origin-entry"; entryId: string }
    | null
  >(null);

  React.useLayoutEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    if (
      (pending.type === "all-lanes" || pending.type === "origin-entry") &&
      activeLaneId !== null
    ) {
      return;
    }
    if (pending.type === "show-all" && activeLaneId === null) {
      return;
    }
    pendingFocusRef.current = null;
    if (pending.type === "undo") {
      undoButtonRefs.current.get(pending.entryId)?.focus();
    } else if (pending.type === "option") {
      optionButtonRefs.current
        .get(`${pending.entryId}::${pending.optionId}`)
        ?.focus();
    } else if (pending.type === "show-all") {
      showAllButtonRef.current?.focus();
    } else if (pending.type === "origin-entry") {
      const entryEl = entryRefs.current.get(pending.entryId) ?? null;
      const followBtn = followButtonRefs.current.get(pending.entryId) ?? null;
      if (entryEl) {
        const viewH = entryEl.ownerDocument.defaultView?.innerHeight ?? 0;
        const entryHeight = entryEl.getBoundingClientRect().height;
        entryEl.scrollIntoView({
          block: viewH > 0 && entryHeight > viewH - 24 ? "end" : "center",
          inline: "nearest",
        });
      }
      if (followBtn) {
        const rect = followBtn.getBoundingClientRect();
        const viewH = followBtn.ownerDocument.defaultView?.innerHeight ?? 0;
        const inView = viewH > 0 && rect.top >= 0 && rect.bottom <= viewH;
        followBtn.focus({ preventScroll: inView });
      } else if (entryEl) {
        entryEl.focus({ preventScroll: true });
      } else {
        laneButtonRefs.current.get("__all__")?.focus();
      }
    } else if (pending.type === "all-lanes") {
      laneButtonRefs.current.get("__all__")?.focus();
    }
  });

  const isQuestionAnswered = (
    entry: AgentActivityLogResolvedEntry,
  ): boolean => {
    if (!entry.question) return false;
    if (entry.question.readOnlyAnswer) return true;
    const chosenId = answeredByEntryId[entry.id];
    return (
      chosenId !== undefined &&
      entry.question.options.some((opt) => opt.id === chosenId)
    );
  };

  const openQuestionsByLane = new Map<string, number>();
  let totalOpenQuestions = 0;
  for (const entry of model.entries) {
    if (entry.kind === "question" && !isQuestionAnswered(entry)) {
      totalOpenQuestions++;
      openQuestionsByLane.set(
        entry.laneId,
        (openQuestionsByLane.get(entry.laneId) ?? 0) + 1,
      );
    }
  }

  const visibleEntries = filterActivityEntriesByLane(
    model.entries,
    activeLaneId,
  );
  const visibleOpenQuestions = visibleEntries.reduce(
    (acc, entry) =>
      entry.kind === "question" && !isQuestionAnswered(entry) ? acc + 1 : acc,
    0,
  );
  const visibleAnsweredQuestions = visibleEntries.reduce(
    (acc, entry) =>
      entry.kind === "question" && isQuestionAnswered(entry) ? acc + 1 : acc,
    0,
  );

  const selectLane = (
    nextLaneId: string | null,
    options?: {
      originEntryId?: string | null;
      focusShowAll?: boolean;
      returnToOriginOrAll?: boolean;
    },
  ) => {
    const resolvedNext =
      nextLaneId && laneById.has(nextLaneId) ? nextLaneId : null;
    const nextLane = resolvedNext ? (laneById.get(resolvedNext) ?? null) : null;

    if (options?.originEntryId) {
      returnOriginEntryIdRef.current = options.originEntryId;
    } else if (!options?.returnToOriginOrAll) {
      returnOriginEntryIdRef.current = null;
    }

    if (!isControlled) {
      setUncontrolledLaneId(resolvedNext);
      const nextEntries = filterActivityEntriesByLane(
        model.entries,
        resolvedNext,
      );
      const nextOpenQ = nextEntries.reduce(
        (acc, entry) =>
          entry.kind === "question" && !isQuestionAnswered(entry)
            ? acc + 1
            : acc,
        0,
      );
      const nextAnsweredQ = nextEntries.reduce(
        (acc, entry) =>
          entry.kind === "question" && isQuestionAnswered(entry)
            ? acc + 1
            : acc,
        0,
      );
      setLiveMessage(
        resolvedNext && nextLane
          ? `Following ${formatLaneSelectionSummary(nextLane, nextEntries.length, nextOpenQ, nextAnsweredQ)}.`
          : `Showing ${formatLaneSelectionSummary(null, nextEntries.length, nextOpenQ, nextAnsweredQ)}.`,
      );
    }

    if (options?.focusShowAll && resolvedNext) {
      pendingFocusRef.current = { type: "show-all" };
    } else if (options?.returnToOriginOrAll && !resolvedNext) {
      const originEntryId = returnOriginEntryIdRef.current;
      returnOriginEntryIdRef.current = null;
      if (
        originEntryId &&
        model.entries.some((entry) => entry.id === originEntryId)
      ) {
        pendingFocusRef.current = {
          type: "origin-entry",
          entryId: originEntryId,
        };
      } else {
        pendingFocusRef.current = { type: "all-lanes" };
      }
    }

    if (resolvedNext !== activeLaneId) {
      onSelectLane?.(resolvedNext, nextLane);
    }
  };

  const toolbarIds: readonly (string | null)[] = [
    null,
    ...model.lanes.map((lane) => lane.id),
  ];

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

  const handleLaneToolbarKeyDown = (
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
    selectLane(targetId);
    laneButtonRefs.current.get(targetId ?? "__all__")?.focus();
  };

  const handleAnswerOption = (
    entry: AgentActivityLogResolvedEntry,
    option: AgentActivityLogResolvedOption,
  ) => {
    setAnsweredByEntryId((prev) => ({ ...prev, [entry.id]: option.id }));
    pendingFocusRef.current = { type: "undo", entryId: entry.id };
    setLiveMessage(
      `${entry.laneLabel} question answered: ${option.resultLabel}.`,
    );
    onAnswerQuestion?.({
      entryId: entry.id,
      laneId: entry.laneId,
      optionId: option.id,
      optionLabel: option.label,
      resultLabel: option.resultLabel,
      state: "answered",
    });
  };

  const handleUndoAnswer = (
    entry: AgentActivityLogResolvedEntry,
    option: AgentActivityLogResolvedOption,
  ) => {
    setAnsweredByEntryId((prev) => {
      const next = { ...prev };
      delete next[entry.id];
      return next;
    });
    pendingFocusRef.current = {
      type: "option",
      entryId: entry.id,
      optionId: option.id,
    };
    setLiveMessage(
      `Undid answer for ${entry.laneLabel} question: ${option.label}.`,
    );
    onAnswerQuestion?.({
      entryId: entry.id,
      laneId: entry.laneId,
      optionId: option.id,
      optionLabel: option.label,
      resultLabel: option.resultLabel,
      state: "undone",
    });
  };

  const handleEntryKeyDown = (
    event: React.KeyboardEvent<HTMLLIElement>,
    entryId: string,
  ) => {
    if (event.key !== "Escape") return;
    if (!openDetailsByEntryId[entryId]) return;
    if (event.repeat) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    const entryEl = entryRefs.current.get(entryId) ?? null;
    const activeEl = getRootActiveElement(entryEl);
    setOpenDetailsByEntryId((prev) => ({ ...prev, [entryId]: false }));
    if (!isOutsideElement(entryEl, activeEl)) {
      detailTriggerRefs.current.get(entryId)?.focus();
    }
  };

  const subAgentCountLabel =
    model.summary.subAgentLanes === 1
      ? "1 sub-agent lane"
      : `${model.summary.subAgentLanes} sub-agent lanes`;
  const entryCountLabel =
    model.summary.totalEntries === 1
      ? "1 event"
      : `${model.summary.totalEntries} events`;

  return (
    <AgentPieceCard
      piece="agent-activity-log"
      title={model.title}
      description={model.description}
      ariaLabel={model.ariaLabel ?? `${model.title} · ${model.runLabel}`}
      className={cn("max-w-full", className)}
      contentClassName="flex min-w-0 flex-col gap-4 px-4 sm:px-6"
    >
      <div
        data-slot="agent-activity-log"
        data-selected-lane={activeLaneId ?? "all"}
        data-open-questions={String(totalOpenQuestions)}
        data-total-questions={String(model.summary.totalQuestions)}
        data-visible-entries={String(visibleEntries.length)}
        className="flex min-w-0 flex-col gap-4"
      >
        {/* Run metadata & honest question/lane summary strip */}
        <div
          data-slot="activity-log-meta"
          className="flex min-w-0 flex-col gap-2 rounded-lg border bg-muted/30 px-3 py-2.5"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span
              data-slot="activity-log-run-label"
              className="min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
            >
              {model.runLabel}
            </span>
            {model.status || model.statusLabel ? (
              <AgentStatusBadge
                status={model.status}
                label={model.statusLabel}
                slot="activity-log-run-status"
              />
            ) : null}
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {model.windowLabel ? (
              <Badge
                variant="outline"
                size="compact"
                data-slot="activity-log-window"
                className="whitespace-normal text-left"
              >
                {model.windowLabel}
              </Badge>
            ) : null}
            {model.timeBasis ? (
              <Badge
                variant="muted"
                size="compact"
                data-slot="activity-log-time-basis"
                className="whitespace-normal text-left"
              >
                Time basis: {model.timeBasis}
              </Badge>
            ) : null}
            <Badge
              variant="secondary"
              size="compact"
              data-slot="activity-log-entry-count"
            >
              {entryCountLabel}
            </Badge>
            <Badge
              variant="secondary"
              size="compact"
              data-slot="activity-log-lane-count"
            >
              {subAgentCountLabel}
            </Badge>
            <Badge
              variant="outline"
              size="compact"
              data-slot="activity-log-question-count"
              className={cn(
                "whitespace-normal text-left",
                totalOpenQuestions > 0
                  ? QUESTION_BADGE_CLASS
                  : model.summary.totalQuestions > 0
                    ? ANSWERED_BADGE_CLASS
                    : undefined,
              )}
            >
              {formatQuestionCountSummary(
                totalOpenQuestions,
                model.summary.totalQuestions,
              )}
            </Badge>
          </div>
        </div>

        {/* Lane selector toolbar */}
        {model.lanes.length > 0 ? (
          <div className="flex min-w-0 flex-col gap-1.5">
            <p
              id={`${instanceId}-lanes-label`}
              className="m-0 text-xs font-medium text-muted-foreground"
            >
              Follow a lane (Arrow keys or tap to filter updates and inline questions)
            </p>
            <div
              role="toolbar"
              aria-labelledby={`${instanceId}-lanes-label`}
              data-slot="activity-log-lane-bar"
              className="flex min-w-0 flex-wrap gap-2"
            >
              <Button
                ref={(node) => {
                  if (node) laneButtonRefs.current.set("__all__", node);
                  else laneButtonRefs.current.delete("__all__");
                }}
                type="button"
                variant={activeLaneId === null ? "default" : "outline"}
                aria-pressed={activeLaneId === null}
                tabIndex={activeLaneId === null ? 0 : -1}
                data-slot="activity-lane-button"
                data-lane-button="all"
                onClick={() => selectLane(null)}
                onKeyDown={(event) => handleLaneToolbarKeyDown(event, 0)}
                className={cn(
                  CONTROL_BUTTON_CLASS,
                  activeLaneId === null && ACTIVE_FORCED_CUE_CLASS,
                )}
              >
                <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                  <span className="min-w-0 [overflow-wrap:anywhere]">{ALL_LANES_LABEL}</span>
                  <span className="min-w-0 text-xs opacity-80">
                    ({model.summary.totalEntries})
                  </span>
                </span>
              </Button>

              {model.lanes.map((lane, laneIndex) => {
                const isSelected = activeLaneId === lane.id;
                const openQ = openQuestionsByLane.get(lane.id) ?? 0;
                const answeredQ = Math.max(0, lane.questionCount - openQ);
                return (
                  <Button
                    key={lane.id}
                    ref={(node) => {
                      if (node) laneButtonRefs.current.set(lane.id, node);
                      else laneButtonRefs.current.delete(lane.id);
                    }}
                    type="button"
                    variant={isSelected ? "default" : "outline"}
                    aria-pressed={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    data-slot="activity-lane-button"
                    data-lane-button={lane.id}
                    data-lane-primary={lane.isPrimary ? "true" : "false"}
                    onClick={() => selectLane(lane.id)}
                    onKeyDown={(event) =>
                      handleLaneToolbarKeyDown(event, laneIndex + 1)
                    }
                    className={cn(
                      CONTROL_BUTTON_CLASS,
                      isSelected && ACTIVE_FORCED_CUE_CLASS,
                    )}
                  >
                    <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1.5">
                      <span className="min-w-0 font-medium [overflow-wrap:anywhere]">
                        {lane.label}
                      </span>
                      <span className="min-w-0 text-xs opacity-80 [overflow-wrap:anywhere]">
                        · {lane.laneTag} ({lane.entryCount})
                      </span>
                      {openQ > 0 ? (
                        <Badge
                          variant="outline"
                          size="compact"
                          data-slot="activity-lane-question-pill"
                          className={cn(
                            "whitespace-normal",
                            isSelected
                              ? "border-background/50 bg-background/15 text-current"
                              : QUESTION_BADGE_CLASS,
                          )}
                        >
                          {openQ === 1 ? "1 question" : `${openQ} questions`}
                        </Badge>
                      ) : answeredQ > 0 ? (
                        <Badge
                          variant="outline"
                          size="compact"
                          data-slot="activity-lane-answered-pill"
                          className={cn(
                            "whitespace-normal",
                            isSelected
                              ? "border-background/50 bg-background/15 text-current"
                              : ANSWERED_BADGE_CLASS,
                          )}
                        >
                          Answered
                        </Badge>
                      ) : null}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Active single-lane context banner */}
        {activeLane
          ? (() => {
              const laneStatus = resolveEffectiveLaneStatus(
                activeLane,
                visibleOpenQuestions,
              );
              return (
                <div
                  data-slot="activity-log-lane-banner"
                  data-active-lane-id={activeLane.id}
                  data-lane-effective-status={laneStatus.effectiveState}
                  className={cn(
                    "flex min-w-0 flex-col gap-2 rounded-lg border bg-card px-3.5 py-3 shadow-xs",
                    LANE_RAIL_CLASSES[activeLane.railPatternIndex],
                  )}
                >
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Badge variant="secondary" size="compact">
                        {activeLane.laneTag}
                      </Badge>
                      <span className="min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground">
                        Following {activeLane.label}
                      </span>
                      {laneStatus.status || laneStatus.label ? (
                        <AgentStatusBadge
                          status={laneStatus.status}
                          label={laneStatus.label}
                          slot="activity-lane-banner-status"
                        />
                      ) : (
                        <Badge variant="muted" size="compact">
                          {NO_STATUS_RECORDED_TEXT}
                        </Badge>
                      )}
                    </div>

                    <Button
                      ref={showAllButtonRef}
                      type="button"
                      variant="outline"
                      data-slot="activity-log-show-all"
                      onClick={() =>
                        selectLane(null, { returnToOriginOrAll: true })
                      }
                      onKeyDown={handleButtonKeyRepeatGuard}
                      className={CONTROL_BUTTON_CLASS}
                    >
                      Show all lanes
                    </Button>
                  </div>

                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    {activeLane.role ? (
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        Role: {activeLane.role}
                      </span>
                    ) : null}
                    {activeLane.parentLaneLabel ? (
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        Branched from {activeLane.parentLaneLabel}
                      </span>
                    ) : null}
                    <span
                      data-slot="activity-lane-banner-counts"
                      className="min-w-0 [overflow-wrap:anywhere]"
                    >
                      {formatLaneSelectionSummary(
                        activeLane,
                        visibleEntries.length,
                        visibleOpenQuestions,
                        visibleAnsweredQuestions,
                      )}
                    </span>
                  </div>

                  {activeLane.summary ? (
                    <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground">
                      {activeLane.summary}
                    </p>
                  ) : null}
                </div>
              );
            })()
          : null}

        {/* Chronological narrative timeline */}
        {model.entries.length === 0 ? (
          <p
            data-slot="activity-log-empty"
            className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground"
          >
            {EMPTY_LOG_TEXT}
          </p>
        ) : visibleEntries.length === 0 ? (
          <p
            data-slot="activity-log-empty-lane"
            className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-dashed px-4 py-6 text-center text-sm text-muted-foreground"
          >
            {EMPTY_LANE_TEXT}
          </p>
        ) : (
          <ol
            data-slot="activity-log-timeline"
            aria-label={
              activeLane
                ? `${activeLane.label} activity timeline`
                : `${model.runLabel} activity timeline`
            }
            className="m-0 flex min-w-0 list-none flex-col gap-3 p-0"
          >
            {visibleEntries.map((entry, idx) => {
              const isSubIndented =
                activeLaneId === null && !entry.isPrimaryLane;
              const isDetailsOpen = openDetailsByEntryId[entry.id] === true;
              const detailsTriggerId = `${instanceId}-details-trigger-${entry.id}`;
              const question = entry.question;
              const chosenOptionId = question
                ? answeredByEntryId[entry.id]
                : undefined;
              const chosenOption = question
                ? question.options.find((opt) => opt.id === chosenOptionId)
                : undefined;
              const isAnswered =
                Boolean(chosenOption) || Boolean(question?.readOnlyAnswer);
              const railClass =
                LANE_RAIL_CLASSES[entry.railPatternIndex] ??
                LANE_RAIL_CLASSES[0];

              const kindLabel =
                entry.kind === "question"
                  ? isAnswered
                    ? "Question answered"
                    : "Question waiting"
                  : ENTRY_KIND_LABELS[entry.kind];

              const showEntryStatusBadge =
                entry.kind === "question"
                  ? Boolean(
                      (entry.status && entry.status !== "waiting") ||
                        (!isAnswered && entry.statusLabel),
                    )
                  : Boolean(entry.status || entry.statusLabel);

              const displayedTitle =
                entry.kind === "question" &&
                isAnswered &&
                question?.answeredTitle
                  ? question.answeredTitle
                  : entry.title;

              return (
                <li
                  key={entry.id}
                  ref={(node) => {
                    if (node) entryRefs.current.set(entry.id, node);
                    else entryRefs.current.delete(entry.id);
                  }}
                  tabIndex={-1}
                  data-slot="activity-log-entry"
                  data-entry-id={entry.id}
                  data-entry-lane={entry.laneId}
                  data-entry-kind={entry.kind}
                  data-entry-answered={
                    entry.kind === "question"
                      ? isAnswered
                        ? "true"
                        : "false"
                      : undefined
                  }
                  onKeyDown={(event) => handleEntryKeyDown(event, entry.id)}
                  className={cn(
                    "min-w-0 outline-none",
                    isSubIndented && "pl-2 sm:pl-6",
                  )}
                >
                  <Card
                    data-slot="activity-entry-card"
                    className={cn(
                      "min-w-0 gap-0 py-0 shadow-xs",
                      entry.kind === "question" &&
                        !isAnswered &&
                        "border-amber-600/45 bg-amber-50/40 dark:border-amber-400/45 dark:bg-amber-950/20",
                      railClass,
                    )}
                  >
                    <CardContent className="flex min-w-0 flex-col gap-2.5 px-3.5 py-3">
                      {/* Entry top line: sequence, lane, kind, status, timestamp */}
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          <span className="text-xs font-medium text-muted-foreground">
                            #{idx + 1}
                          </span>
                          <Badge
                            variant={entry.isPrimaryLane ? "secondary" : "outline"}
                            size="compact"
                            data-slot="activity-entry-lane"
                            className="whitespace-normal text-left"
                          >
                            {entry.laneLabel} · {entry.laneTag}
                          </Badge>
                          <Badge
                            variant="outline"
                            size="compact"
                            data-slot="activity-entry-kind"
                            className={cn(
                              "whitespace-normal text-left",
                              entry.kind === "question"
                                ? isAnswered
                                  ? ANSWERED_BADGE_CLASS
                                  : QUESTION_BADGE_CLASS
                                : undefined,
                            )}
                          >
                            {kindLabel}
                          </Badge>
                          {showEntryStatusBadge ? (
                            <AgentStatusBadge
                              status={
                                entry.kind === "question" &&
                                entry.status === "waiting"
                                  ? undefined
                                  : entry.status
                              }
                              label={entry.statusLabel}
                              slot="activity-entry-status"
                            />
                          ) : null}
                        </div>

                        <span
                          data-slot="activity-entry-time"
                          className="min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                        >
                          {entry.at ?? TIME_NOT_RECORDED_TEXT}
                        </span>
                      </div>

                      {/* Branch / merge narrative bridge */}
                      {entry.kind === "branch" && entry.relatedLaneLabel ? (
                        <p
                          data-slot="activity-entry-relation"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
                        >
                          Branched from {entry.relatedLaneLabel} onto{" "}
                          {entry.laneLabel}
                        </p>
                      ) : entry.kind === "merge" && entry.relatedLaneLabel ? (
                        <p
                          data-slot="activity-entry-relation"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground"
                        >
                          Merged from {entry.laneLabel} back into{" "}
                          {entry.relatedLaneLabel}
                        </p>
                      ) : null}

                      {/* Headline & prose summary */}
                      <div className="flex min-w-0 flex-col gap-1">
                        <p
                          data-slot="activity-entry-title"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-medium leading-snug text-foreground"
                        >
                          {displayedTitle}
                        </p>
                        {entry.summary ? (
                          <p
                            data-slot="activity-entry-summary"
                            className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm leading-relaxed text-muted-foreground"
                          >
                            {entry.summary}
                          </p>
                        ) : null}
                      </div>

                      {/* Optional task / event metadata */}
                      {entry.taskId || entry.eventId ? (
                        <div
                          data-slot="activity-entry-refs"
                          className="flex min-w-0 flex-wrap items-center gap-1.5"
                        >
                          {entry.taskId ? (
                            <Badge
                              variant="muted"
                              size="compact"
                              className="whitespace-normal text-left font-mono text-[11px]"
                            >
                              task: {entry.taskId}
                            </Badge>
                          ) : null}
                          {entry.eventId ? (
                            <Badge
                              variant="muted"
                              size="compact"
                              className="whitespace-normal text-left font-mono text-[11px]"
                            >
                              event: {entry.eventId}
                            </Badge>
                          ) : null}
                        </div>
                      ) : null}

                      {/* Inline question block */}
                      {question ? (
                        <div
                          data-slot="activity-inline-question"
                          data-question-entry={entry.id}
                          className={cn(
                            "flex min-w-0 flex-col gap-2.5 rounded-lg border bg-background/90 p-3",
                            isAnswered
                              ? "border-border"
                              : "border-amber-600/35 dark:border-amber-400/35",
                          )}
                        >
                          <div className="flex min-w-0 flex-col gap-1">
                            <p
                              data-slot="activity-question-prompt"
                              className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold text-foreground"
                            >
                              {question.prompt}
                            </p>
                            {question.context ? (
                              <p
                                data-slot="activity-question-context"
                                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground"
                              >
                                {question.context}
                              </p>
                            ) : null}
                          </div>

                          {question.readOnlyAnswer ? (
                            <div
                              data-slot="activity-question-outcome"
                              className="flex min-w-0 flex-wrap items-center gap-2 rounded-md border bg-muted/40 px-3 py-2 text-xs text-foreground"
                            >
                              <Badge
                                variant="outline"
                                size="compact"
                                className={ANSWERED_BADGE_CLASS}
                              >
                                Answered
                              </Badge>
                              <span className="min-w-0 [overflow-wrap:anywhere]">
                                {question.readOnlyAnswer}
                              </span>
                            </div>
                          ) : chosenOption ? (
                            <div
                              data-slot="activity-question-outcome"
                              className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2"
                            >
                              <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <Badge
                                  variant="outline"
                                  size="compact"
                                  className={ANSWERED_BADGE_CLASS}
                                >
                                  Answered
                                </Badge>
                                <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground">
                                  {chosenOption.resultLabel}
                                </span>
                              </div>
                              <Button
                                ref={(node) => {
                                  if (node)
                                    undoButtonRefs.current.set(entry.id, node);
                                  else undoButtonRefs.current.delete(entry.id);
                                }}
                                type="button"
                                variant="outline"
                                data-slot="activity-question-undo"
                                data-question-undo={entry.id}
                                onClick={() =>
                                  handleUndoAnswer(entry, chosenOption)
                                }
                                onKeyDown={handleButtonKeyRepeatGuard}
                                className={CONTROL_BUTTON_CLASS}
                              >
                                Undo
                              </Button>
                            </div>
                          ) : question.options.length > 0 ? (
                            <div
                              data-slot="activity-question-options"
                              className="flex min-w-0 flex-wrap gap-2"
                            >
                              {question.options.map((opt) => (
                                <Button
                                  key={opt.id}
                                  ref={(node) => {
                                    const key = `${entry.id}::${opt.id}`;
                                    if (node)
                                      optionButtonRefs.current.set(key, node);
                                    else optionButtonRefs.current.delete(key);
                                  }}
                                  type="button"
                                  variant={optionToneVariant(opt.tone)}
                                  data-slot="activity-question-option"
                                  data-question-entry-id={entry.id}
                                  data-question-option-id={opt.id}
                                  onClick={() => handleAnswerOption(entry, opt)}
                                  onKeyDown={handleButtonKeyRepeatGuard}
                                  className={CONTROL_BUTTON_CLASS}
                                >
                                  {opt.label}
                                </Button>
                              ))}
                            </div>
                          ) : (
                            <p
                              data-slot="activity-question-readonly"
                              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
                            >
                              {READ_ONLY_QUESTION_TEXT}
                            </p>
                          )}
                        </div>
                      ) : null}

                      {/* Entry footer controls: Follow lane + full-width Collapsible details */}
                      {entry.details.length > 0 ? (
                        <Collapsible
                          open={isDetailsOpen}
                          onOpenChange={(nextOpen) =>
                            setOpenDetailsByEntryId((prev) => ({
                              ...prev,
                              [entry.id]: nextOpen,
                            }))
                          }
                          className="flex min-w-0 flex-col gap-2 pt-0.5"
                        >
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            {!entry.isPrimaryLane && activeLaneId === null ? (
                              <Button
                                ref={(node) => {
                                  if (node)
                                    followButtonRefs.current.set(
                                      entry.id,
                                      node,
                                    );
                                  else
                                    followButtonRefs.current.delete(entry.id);
                                }}
                                type="button"
                                variant="outline"
                                data-slot="activity-follow-lane"
                                data-follow-lane={entry.laneId}
                                data-follow-entry-id={entry.id}
                                onClick={() =>
                                  selectLane(entry.laneId, {
                                    originEntryId: entry.id,
                                    focusShowAll: true,
                                  })
                                }
                                onKeyDown={handleButtonKeyRepeatGuard}
                                className={CONTROL_BUTTON_CLASS}
                              >
                                Follow {entry.laneLabel}
                              </Button>
                            ) : null}

                            <CollapsibleTrigger asChild>
                              <Button
                                id={detailsTriggerId}
                                ref={(node) => {
                                  if (node)
                                    detailTriggerRefs.current.set(
                                      entry.id,
                                      node,
                                    );
                                  else
                                    detailTriggerRefs.current.delete(entry.id);
                                }}
                                type="button"
                                variant="ghost"
                                data-slot="activity-details-trigger"
                                data-entry-details={entry.id}
                                onKeyDown={handleButtonKeyRepeatGuard}
                                className={CONTROL_BUTTON_CLASS}
                              >
                                <span className="flex items-center gap-1.5">
                                  <span>
                                    {isDetailsOpen ? "Hide details" : "Details"}
                                  </span>
                                  <AgentChevron open={isDetailsOpen} />
                                </span>
                              </Button>
                            </CollapsibleTrigger>
                          </div>

                          <CollapsibleContent>
                            <div
                              role="region"
                              aria-labelledby={detailsTriggerId}
                              data-slot="activity-details-panel"
                              data-entry-details-panel={entry.id}
                              className="flex min-w-0 flex-col gap-2 rounded-lg border bg-muted/35 p-3"
                            >
                              <dl className="m-0 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                                {entry.details.map((fact, factIdx) => (
                                  <div
                                    key={`${fact.label}-${factIdx}`}
                                    className="flex min-w-0 flex-col gap-0.5"
                                  >
                                    <dt className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
                                      {fact.label}
                                    </dt>
                                    <dd className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-foreground">
                                      {fact.value}
                                    </dd>
                                  </div>
                                ))}
                              </dl>
                              <div className="flex min-w-0 justify-end">
                                <Button
                                  type="button"
                                  variant="outline"
                                  data-slot="activity-details-close"
                                  data-entry-details-close={entry.id}
                                  onClick={() => {
                                    setOpenDetailsByEntryId((prev) => ({
                                      ...prev,
                                      [entry.id]: false,
                                    }));
                                    detailTriggerRefs.current
                                      .get(entry.id)
                                      ?.focus();
                                  }}
                                  onKeyDown={handleButtonKeyRepeatGuard}
                                  className={CONTROL_BUTTON_CLASS}
                                >
                                  Close details
                                </Button>
                              </div>
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      ) : !entry.isPrimaryLane && activeLaneId === null ? (
                        <div className="flex min-w-0 flex-wrap items-center gap-2 pt-0.5">
                          <Button
                            ref={(node) => {
                              if (node)
                                followButtonRefs.current.set(entry.id, node);
                              else followButtonRefs.current.delete(entry.id);
                            }}
                            type="button"
                            variant="outline"
                            data-slot="activity-follow-lane"
                            data-follow-lane={entry.laneId}
                            data-follow-entry-id={entry.id}
                            onClick={() =>
                              selectLane(entry.laneId, {
                                originEntryId: entry.id,
                                focusShowAll: true,
                              })
                            }
                            onKeyDown={handleButtonKeyRepeatGuard}
                            className={CONTROL_BUTTON_CLASS}
                          >
                            Follow {entry.laneLabel}
                          </Button>
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ol>
        )}

        {/* Polite live region for lane switches and inline question answers */}
        <p
          role="status"
          aria-live="polite"
          data-slot="activity-log-live-region"
          className="sr-only"
        >
          {liveMessage}
        </p>
      </div>
    </AgentPieceCard>
  );
}
