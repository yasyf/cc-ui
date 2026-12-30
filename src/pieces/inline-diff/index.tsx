import * as React from "react";
import { cn } from "cn";
import { AgentPieceCard, Badge } from "../agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card, CardContent } from "../../shadcn/ui/card.tsx";

export const INLINE_DIFF_DECISIONS = [
  "pending",
  "accepted",
  "rejected",
] as const;
export type InlineDiffDecision = (typeof INLINE_DIFF_DECISIONS)[number];

export const INLINE_DIFF_EDIT_KINDS = [
  "replace",
  "insert",
  "delete",
] as const;
export type InlineDiffEditKind = (typeof INLINE_DIFF_EDIT_KINDS)[number];

export const INLINE_DIFF_SHORTCUTS = [
  { key: "A", label: "Accept" },
  { key: "R", label: "Reject" },
  { key: "U", label: "Undo" },
  { key: "←/→", label: "Move" },
] as const;

export const DOUBLE_TAP_GUARD_MS = 350;
export const MAX_INLINE_DIFF_SEGMENTS = 200;

export const DEFAULT_TITLE_TEXT = "Inline diff";
export const DEFAULT_ACCEPT_LABEL = "Accept";
export const DEFAULT_REJECT_LABEL = "Reject";
export const DEFAULT_UNDO_LABEL = "Undo";
export const DEFAULT_PREV_LABEL = "Previous";
export const DEFAULT_NEXT_LABEL = "Next";
export const EMPTY_DIFF_TEXT = "No proposed edits to review.";
export const NO_PENDING_EDITS_TEXT = "All edits decided.";
export const RESULTING_TEXT_HEADING = "Resulting text";

export interface InlineDiffTextSegment {
  kind: "text";
  text: string;
}

export interface InlineDiffEditSegment {
  kind: "edit";
  id: string;
  original?: string | null;
  proposed?: string | null;
  reason?: string | null;
}

export type InlineDiffSegment = InlineDiffTextSegment | InlineDiffEditSegment;

export interface InlineDiffCounts {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
}

export interface InlineDiffDecisionEvent {
  editId: string;
  editIndex: number;
  decision: InlineDiffDecision;
  previousDecision: InlineDiffDecision;
  activeEditId: string | null;
  counts: InlineDiffCounts;
  resultingText: string;
  via: "button" | "shortcut" | "undo";
}

export interface InlineDiffProps {
  segments: readonly InlineDiffSegment[];
  title?: string | null;
  description?: string | null;
  ariaLabel?: string | null;
  documentLabel?: string | null;
  authorLabel?: string | null;
  snapshotAt?: string | null;
  defaultDecisions?: Readonly<Record<string, InlineDiffDecision>> | null;
  decisions?: Readonly<Record<string, InlineDiffDecision>> | null;
  defaultActiveEditId?: string | null;
  acceptLabel?: string | null;
  rejectLabel?: string | null;
  undoLabel?: string | null;
  doubleTapGuardMs?: number | null;
  onDecisionChange?: (event: InlineDiffDecisionEvent) => void;
  onActiveEditChange?: (editId: string | null) => void;
  className?: string;
}

export interface InlineDiffResolvedTextSegment {
  kind: "text";
  text: string;
}

export interface InlineDiffResolvedEdit {
  kind: "edit";
  id: string;
  editIndex: number;
  editKind: InlineDiffEditKind;
  original: string | null;
  proposed: string | null;
  reason: string | null;
}

export type InlineDiffResolvedSegment =
  | InlineDiffResolvedTextSegment
  | InlineDiffResolvedEdit;

export interface InlineDiffModel {
  title: string;
  description: string | null;
  ariaLabel: string;
  documentLabel: string | null;
  authorLabel: string | null;
  snapshotAt: string | null;
  acceptLabel: string;
  rejectLabel: string;
  undoLabel: string;
  doubleTapGuardMs: number;
  segments: readonly InlineDiffResolvedSegment[];
  edits: readonly InlineDiffResolvedEdit[];
  defaultDecisions: Readonly<Record<string, InlineDiffDecision>>;
  controlledDecisions: Readonly<Record<string, InlineDiffDecision>> | null;
  defaultActiveEditId: string | null;
}

export interface ResultingTextToken {
  text: string;
  editId: string | null;
  decision: InlineDiffDecision | null;
}

const UNSAFE_SINGLE_LINE_RE =
  /[\u0000-\u001F\u007F-\u009F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069\u2028\u2029]/;

const DECISION_SET = new Set<string>(INLINE_DIFF_DECISIONS);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function assertSafeSingleLineText(value: string, field: string): void {
  if (UNSAFE_SINGLE_LINE_RE.test(value)) {
    throw new TypeError(
      `${field} must be single-line text without control or bidi characters`,
    );
  }
}

function normalizeOptionalLabel(
  value: unknown,
  field: string,
): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  assertSafeSingleLineText(value, field);
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeRequiredId(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  assertSafeSingleLineText(value, field);
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  return trimmed;
}

export function getInlineDiffEditKind(
  original: string | null,
  proposed: string | null,
): InlineDiffEditKind {
  const hasOriginal = typeof original === "string" && original.trim().length > 0;
  const hasProposed = typeof proposed === "string" && proposed.trim().length > 0;
  if (hasOriginal && hasProposed) return "replace";
  if (hasProposed) return "insert";
  if (hasOriginal) return "delete";
  throw new TypeError("Edit must specify non-empty original and/or proposed text");
}

function normalizeDecisionMap(
  value: unknown,
  field: string,
  editIds: ReadonlySet<string>,
): Record<string, InlineDiffDecision> {
  const result: Record<string, InlineDiffDecision> = {};
  for (const id of editIds) {
    result[id] = "pending";
  }
  if (value === undefined || value === null) {
    return result;
  }
  if (!isPlainRecord(value)) {
    throw new TypeError(`${field} must be an object mapping edit IDs to decisions`);
  }
  for (const [rawKey, rawDecision] of Object.entries(value)) {
    const key = normalizeRequiredId(rawKey, `${field} key`);
    if (!editIds.has(key)) {
      throw new TypeError(`${field} references unknown edit id "${key}"`);
    }
    if (typeof rawDecision !== "string" || !DECISION_SET.has(rawDecision)) {
      throw new TypeError(
        `${field}["${key}"] must be one of ${INLINE_DIFF_DECISIONS.join(", ")}`,
      );
    }
    result[key] = rawDecision as InlineDiffDecision;
  }
  return result;
}

export function buildInlineDiffModel(props: InlineDiffProps): InlineDiffModel {
  if (!isPlainRecord(props)) {
    throw new TypeError("InlineDiff props must be an object");
  }

  const title = normalizeOptionalLabel(props.title, "title") ?? DEFAULT_TITLE_TEXT;
  const description = normalizeOptionalLabel(props.description, "description");
  const ariaLabel = normalizeOptionalLabel(props.ariaLabel, "ariaLabel") ?? title;
  const documentLabel = normalizeOptionalLabel(
    props.documentLabel,
    "documentLabel",
  );
  const authorLabel = normalizeOptionalLabel(props.authorLabel, "authorLabel");
  const snapshotAt = normalizeOptionalLabel(props.snapshotAt, "snapshotAt");
  const acceptLabel =
    normalizeOptionalLabel(props.acceptLabel, "acceptLabel") ??
    DEFAULT_ACCEPT_LABEL;
  const rejectLabel =
    normalizeOptionalLabel(props.rejectLabel, "rejectLabel") ??
    DEFAULT_REJECT_LABEL;
  const undoLabel =
    normalizeOptionalLabel(props.undoLabel, "undoLabel") ?? DEFAULT_UNDO_LABEL;

  let doubleTapGuardMs = DOUBLE_TAP_GUARD_MS;
  if (props.doubleTapGuardMs !== undefined && props.doubleTapGuardMs !== null) {
    if (
      typeof props.doubleTapGuardMs !== "number" ||
      !Number.isFinite(props.doubleTapGuardMs) ||
      props.doubleTapGuardMs < 0
    ) {
      throw new TypeError(
        "doubleTapGuardMs must be a non-negative finite number",
      );
    }
    doubleTapGuardMs = props.doubleTapGuardMs;
  }

  if (
    props.onDecisionChange !== undefined &&
    typeof props.onDecisionChange !== "function"
  ) {
    throw new TypeError("onDecisionChange must be a function");
  }
  if (
    props.onActiveEditChange !== undefined &&
    typeof props.onActiveEditChange !== "function"
  ) {
    throw new TypeError("onActiveEditChange must be a function");
  }

  if (!Array.isArray(props.segments)) {
    throw new TypeError("segments must be an array");
  }
  if (props.segments.length > MAX_INLINE_DIFF_SEGMENTS) {
    throw new TypeError(
      `segments must contain at most ${MAX_INLINE_DIFF_SEGMENTS} items`,
    );
  }

  const resolvedSegments: InlineDiffResolvedSegment[] = [];
  const edits: InlineDiffResolvedEdit[] = [];
  const seenEditIds = new Set<string>();

  for (let i = 0; i < props.segments.length; i += 1) {
    const seg = props.segments[i];
    if (!isPlainRecord(seg)) {
      throw new TypeError(`segments[${i}] must be an object`);
    }
    if (seg.kind === "text") {
      if (typeof seg.text !== "string") {
        throw new TypeError(`segments[${i}].text must be a string`);
      }
      assertSafeSingleLineText(seg.text, `segments[${i}].text`);
      resolvedSegments.push({ kind: "text", text: seg.text });
    } else if (seg.kind === "edit") {
      const id = normalizeRequiredId(seg.id, `segments[${i}].id`);
      if (seenEditIds.has(id)) {
        throw new TypeError(`Duplicate edit id "${id}" in segments`);
      }
      seenEditIds.add(id);

      const original = normalizeOptionalLabel(
        seg.original,
        `segments[${i}].original`,
      );
      const proposed = normalizeOptionalLabel(
        seg.proposed,
        `segments[${i}].proposed`,
      );
      if (original === null && proposed === null) {
        throw new TypeError(
          `segments[${i}] ("${id}") must specify non-empty original and/or proposed text`,
        );
      }
      if (original !== null && proposed !== null && original === proposed) {
        throw new TypeError(
          `segments[${i}] ("${id}") original and proposed text must differ`,
        );
      }
      const reason = normalizeOptionalLabel(seg.reason, `segments[${i}].reason`);
      const editKind = getInlineDiffEditKind(original, proposed);
      const resolvedEdit: InlineDiffResolvedEdit = {
        kind: "edit",
        id,
        editIndex: edits.length,
        editKind,
        original,
        proposed,
        reason,
      };
      edits.push(resolvedEdit);
      resolvedSegments.push(resolvedEdit);
    } else {
      throw new TypeError(
        `segments[${i}].kind must be "text" or "edit"`,
      );
    }
  }

  const defaultDecisions = normalizeDecisionMap(
    props.defaultDecisions,
    "defaultDecisions",
    seenEditIds,
  );
  const controlledDecisions =
    props.decisions !== undefined && props.decisions !== null
      ? normalizeDecisionMap(props.decisions, "decisions", seenEditIds)
      : null;

  const requestedActiveId = normalizeOptionalLabel(
    props.defaultActiveEditId,
    "defaultActiveEditId",
  );
  if (requestedActiveId !== null && !seenEditIds.has(requestedActiveId)) {
    throw new TypeError(
      `defaultActiveEditId "${requestedActiveId}" does not match any edit id`,
    );
  }

  const initialDecisions = controlledDecisions ?? defaultDecisions;
  const defaultActiveEditId =
    requestedActiveId ??
    edits.find((e) => initialDecisions[e.id] === "pending")?.id ??
    edits[0]?.id ??
    null;

  return {
    title,
    description,
    ariaLabel,
    documentLabel,
    authorLabel,
    snapshotAt,
    acceptLabel,
    rejectLabel,
    undoLabel,
    doubleTapGuardMs,
    segments: resolvedSegments,
    edits,
    defaultDecisions,
    controlledDecisions,
    defaultActiveEditId,
  };
}

export function validateInlineDiffProps(props: InlineDiffProps): void {
  buildInlineDiffModel(props);
}

export function summarizeInlineDiffDecisions(
  edits: readonly InlineDiffResolvedEdit[],
  decisions: Readonly<Record<string, InlineDiffDecision>>,
): InlineDiffCounts {
  let pending = 0;
  let accepted = 0;
  let rejected = 0;
  for (const edit of edits) {
    const decision = decisions[edit.id] ?? "pending";
    if (decision === "accepted") accepted += 1;
    else if (decision === "rejected") rejected += 1;
    else pending += 1;
  }
  return {
    total: edits.length,
    pending,
    accepted,
    rejected,
  };
}

export function formatEditProgressSummary(counts: InlineDiffCounts): string {
  if (counts.total === 0) return EMPTY_DIFF_TEXT;
  if (counts.pending === 0) {
    return `All ${counts.total} ${counts.total === 1 ? "edit" : "edits"} decided · ${counts.accepted} accepted · ${counts.rejected} rejected`;
  }
  return `${counts.pending} pending · ${counts.accepted} accepted · ${counts.rejected} rejected`;
}

export function findNextPendingEditId(
  edits: readonly InlineDiffResolvedEdit[],
  decisions: Readonly<Record<string, InlineDiffDecision>>,
  afterEditId: string | null,
): string | null {
  if (edits.length === 0) return null;
  const startIdx =
    afterEditId !== null ? edits.findIndex((e) => e.id === afterEditId) : -1;
  for (let offset = 1; offset <= edits.length; offset += 1) {
    const idx = (startIdx + offset) % edits.length;
    const candidate = edits[idx]!;
    if ((decisions[candidate.id] ?? "pending") === "pending") {
      return candidate.id;
    }
  }
  return null;
}

export function buildResultingTokens(
  segments: readonly InlineDiffResolvedSegment[],
  decisions: Readonly<Record<string, InlineDiffDecision>>,
): ResultingTextToken[] {
  const tokens: ResultingTextToken[] = [];
  let omittedSinceLastText = false;

  const pushToken = (
    rawText: string,
    editId: string | null,
    decision: InlineDiffDecision | null,
  ) => {
    if (rawText.length === 0) return;
    let text = rawText;

    if (omittedSinceLastText && tokens.length > 0) {
      const prev = tokens[tokens.length - 1]!;
      if (/\s$/.test(prev.text) && /^\s/.test(text)) {
        text = text.replace(/^\s+/, "");
      } else if (/\s$/.test(prev.text) && /^[.,;:!?)\]]/.test(text)) {
        prev.text = prev.text.replace(/\s+$/, "");
      }
    }

    omittedSinceLastText = false;
    if (text.length > 0) {
      tokens.push({ text, editId, decision });
    }
  };

  for (const seg of segments) {
    if (seg.kind === "text") {
      pushToken(seg.text, null, null);
    } else {
      const decision = decisions[seg.id] ?? "pending";
      let chosen: string | null = null;
      if (decision === "accepted") {
        chosen = seg.proposed;
      } else {
        chosen = seg.original;
      }
      if (chosen !== null && chosen.length > 0) {
        pushToken(chosen, seg.id, decision);
      } else {
        omittedSinceLastText = true;
      }
    }
  }

  return tokens;
}

export function buildResultingText(
  segments: readonly InlineDiffResolvedSegment[],
  decisions: Readonly<Record<string, InlineDiffDecision>>,
): string {
  return buildResultingTokens(segments, decisions)
    .map((t) => t.text)
    .join("");
}

export function shouldSuppressRapidDecision(opts: {
  isPointerActivation: boolean;
  clickDetail: number;
  nowMs: number;
  lastAutoAdvanceAtMs: number | null;
  guardMs: number;
}): boolean {
  if (opts.clickDetail >= 2) {
    return true;
  }
  if (
    opts.isPointerActivation &&
    opts.lastAutoAdvanceAtMs !== null &&
    opts.guardMs > 0 &&
    opts.nowMs - opts.lastAutoAdvanceAtMs < opts.guardMs
  ) {
    return true;
  }
  return false;
}

function getEditKindLabel(kind: InlineDiffEditKind): string {
  switch (kind) {
    case "replace":
      return "Replace";
    case "insert":
      return "Insert";
    case "delete":
      return "Delete";
  }
}

function formatEditChangeDescription(edit: InlineDiffResolvedEdit): string {
  if (edit.editKind === "replace") {
    return `replace ${edit.original} with ${edit.proposed}`;
  }
  if (edit.editKind === "insert") {
    return `insert ${edit.proposed}`;
  }
  return `remove ${edit.original}`;
}

function formatEditAriaLabel(
  edit: InlineDiffResolvedEdit,
  total: number,
  decision: InlineDiffDecision,
  isActive: boolean,
): string {
  const num = edit.editIndex + 1;
  const activePart = isActive ? ", active" : "";
  return `Edit ${num} of ${total}${activePart}, ${decision}: ${formatEditChangeDescription(edit)}`;
}

function getRootActiveElement(el: HTMLElement | null): Element | null {
  if (!el) return null;
  const root = el.getRootNode();
  if (root instanceof Document || root instanceof ShadowRoot) {
    return root.activeElement;
  }
  return el.ownerDocument.activeElement;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  ) {
    return true;
  }
  if (target instanceof HTMLElement && target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('[contenteditable="true"], [contenteditable=""]'));
}

function normalizeKey(key: string): string {
  if (key === "Spacebar") return " ";
  if (key.length === 1) return key.toLowerCase();
  return key;
}

type PendingFocusTarget =
  | { kind: "edit"; editId: string }
  | { kind: "accept" }
  | { kind: "reject" }
  | { kind: "undo" }
  | { kind: "prev" }
  | { kind: "next" };

export function InlineDiff(props: InlineDiffProps) {
  const model = buildInlineDiffModel(props);
  const { onDecisionChange, onActiveEditChange, className } = props;

  const [uncontrolledDecisions, setUncontrolledDecisions] = React.useState<
    Record<string, InlineDiffDecision>
  >(() => ({ ...model.defaultDecisions }));
  const [undoStack, setUndoStack] = React.useState<string[]>(() =>
    model.edits
      .filter((e) => (model.defaultDecisions[e.id] ?? "pending") !== "pending")
      .map((e) => e.id),
  );
  const [activeEditId, setActiveEditId] = React.useState<string | null>(
    () => model.defaultActiveEditId,
  );
  const [statusMessage, setStatusMessage] = React.useState<string>(() => {
    const initialDecisions =
      model.controlledDecisions ?? model.defaultDecisions;
    const initialCounts = summarizeInlineDiffDecisions(
      model.edits,
      initialDecisions,
    );
    return `${model.title}: ${formatEditProgressSummary(initialCounts)}.`;
  });
  const [pendingFocus, setPendingFocus] = React.useState<{
    target: PendingFocusTarget;
    seq: number;
  } | null>(null);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const editButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const acceptButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const rejectButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const undoButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const prevButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const nextButtonRef = React.useRef<HTMLButtonElement | null>(null);

  const heldKeysRef = React.useRef<Set<string>>(new Set());
  const lastAutoAdvanceAtRef = React.useRef<number | null>(null);
  const lastPointerDownAtRef = React.useRef<number>(0);
  const focusSeqRef = React.useRef<number>(0);

  const decisions = model.controlledDecisions ?? uncontrolledDecisions;

  const resolvedActiveEditId = React.useMemo(() => {
    if (model.edits.length === 0) return null;
    if (
      activeEditId !== null &&
      model.edits.some((e) => e.id === activeEditId)
    ) {
      return activeEditId;
    }
    return model.edits[0]!.id;
  }, [activeEditId, model.edits]);

  const activeEdit = React.useMemo(
    () =>
      resolvedActiveEditId !== null
        ? model.edits.find((e) => e.id === resolvedActiveEditId) ?? null
        : null,
    [model.edits, resolvedActiveEditId],
  );

  const counts = React.useMemo(
    () => summarizeInlineDiffDecisions(model.edits, decisions),
    [model.edits, decisions],
  );

  const resultingTokens = React.useMemo(
    () => buildResultingTokens(model.segments, decisions),
    [model.segments, decisions],
  );

  const activeDecision: InlineDiffDecision = activeEdit
    ? decisions[activeEdit.id] ?? "pending"
    : "pending";

  const undoTargetEditId = React.useMemo(() => {
    if (activeEdit && activeDecision !== "pending") {
      return activeEdit.id;
    }
    for (let i = undoStack.length - 1; i >= 0; i -= 1) {
      const candidateId = undoStack[i]!;
      if (
        model.edits.some((e) => e.id === candidateId) &&
        (decisions[candidateId] ?? "pending") !== "pending"
      ) {
        return candidateId;
      }
    }
    const fallback = model.edits.find(
      (e) => (decisions[e.id] ?? "pending") !== "pending",
    );
    return fallback?.id ?? null;
  }, [activeEdit, activeDecision, undoStack, model.edits, decisions]);

  const undoTargetEdit = React.useMemo(
    () =>
      undoTargetEditId !== null
        ? model.edits.find((e) => e.id === undoTargetEditId) ?? null
        : null,
    [model.edits, undoTargetEditId],
  );

  const scheduleFocus = React.useCallback((target: PendingFocusTarget) => {
    focusSeqRef.current += 1;
    setPendingFocus({ target, seq: focusSeqRef.current });
  }, []);

  React.useEffect(() => {
    const win = rootRef.current?.ownerDocument?.defaultView;
    if (!win) return;
    const handleWindowKeyUp = (event: KeyboardEvent) => {
      heldKeysRef.current.delete(normalizeKey(event.key));
    };
    const handleWindowBlur = () => {
      heldKeysRef.current.clear();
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
    const { target } = pendingFocus;
    if (target.kind === "edit") {
      el = editButtonRefs.current.get(target.editId) ?? null;
    } else if (target.kind === "accept") {
      el = acceptButtonRef.current;
    } else if (target.kind === "reject") {
      el = rejectButtonRef.current;
    } else if (target.kind === "undo") {
      el = undoButtonRef.current;
    } else if (target.kind === "prev") {
      el = prevButtonRef.current;
    } else if (target.kind === "next") {
      el = nextButtonRef.current;
    }

    if (el && !(el instanceof HTMLButtonElement && el.disabled)) {
      el.focus();
    } else if (resolvedActiveEditId !== null) {
      editButtonRefs.current.get(resolvedActiveEditId)?.focus();
    }
    setPendingFocus(null);
  }, [pendingFocus, resolvedActiveEditId]);

  const selectEdit = React.useCallback(
    (
      nextId: string,
      options?: { focusTarget?: PendingFocusTarget | null; announce?: boolean },
    ) => {
      lastAutoAdvanceAtRef.current = null;
      const target = model.edits.find((e) => e.id === nextId);
      if (!target) return;
      if (nextId !== resolvedActiveEditId) {
        setActiveEditId(nextId);
        onActiveEditChange?.(nextId);
      }
      if (options?.focusTarget) {
        scheduleFocus(options.focusTarget);
      } else {
        const activeEl = getRootActiveElement(rootRef.current);
        const targetDecision = decisions[nextId] ?? "pending";
        if (
          activeEl === acceptButtonRef.current &&
          targetDecision === "accepted"
        ) {
          scheduleFocus({ kind: "undo" });
        } else if (
          activeEl === rejectButtonRef.current &&
          targetDecision === "rejected"
        ) {
          scheduleFocus({ kind: "undo" });
        } else if (
          activeEl === prevButtonRef.current &&
          target.editIndex === 0
        ) {
          scheduleFocus(
            model.edits.length > 1
              ? { kind: "next" }
              : { kind: "edit", editId: nextId },
          );
        } else if (
          activeEl === nextButtonRef.current &&
          target.editIndex === model.edits.length - 1
        ) {
          scheduleFocus(
            model.edits.length > 1
              ? { kind: "prev" }
              : { kind: "edit", editId: nextId },
          );
        }
      }
      if (options?.announce !== false) {
        const decision = decisions[nextId] ?? "pending";
        setStatusMessage(
          `Selected edit ${target.editIndex + 1} of ${model.edits.length}, ${decision}: ${formatEditChangeDescription(target)}.`,
        );
      }
    },
    [
      decisions,
      model.edits,
      onActiveEditChange,
      resolvedActiveEditId,
      scheduleFocus,
    ],
  );

  const applyDecision = React.useCallback(
    (
      decision: "accepted" | "rejected",
      via: "button" | "shortcut",
    ) => {
      if (!activeEdit) return;
      const previousDecision = decisions[activeEdit.id] ?? "pending";
      if (previousDecision === decision) return;

      const nextDecisions: Record<string, InlineDiffDecision> = {
        ...decisions,
        [activeEdit.id]: decision,
      };
      if (!model.controlledDecisions) {
        setUncontrolledDecisions(nextDecisions);
      }
      setUndoStack((prev) => [
        ...prev.filter((id) => id !== activeEdit.id),
        activeEdit.id,
      ]);

      const nextCounts = summarizeInlineDiffDecisions(model.edits, nextDecisions);
      const nextPendingId = findNextPendingEditId(
        model.edits,
        nextDecisions,
        activeEdit.id,
      );
      const nextActiveId = nextPendingId ?? activeEdit.id;
      const advancedToDifferentEdit = nextActiveId !== activeEdit.id;

      if (advancedToDifferentEdit) {
        setActiveEditId(nextActiveId);
        onActiveEditChange?.(nextActiveId);
        lastAutoAdvanceAtRef.current =
          typeof performance !== "undefined" ? performance.now() : Date.now();
      } else {
        lastAutoAdvanceAtRef.current = null;
      }

      const activeEl = getRootActiveElement(rootRef.current);
      const wasOnInlineEdit = Boolean(activeEl?.hasAttribute("data-edit-id"));
      const wasOnAccept = activeEl === acceptButtonRef.current;
      const wasOnReject = activeEl === rejectButtonRef.current;

      if (wasOnInlineEdit) {
        scheduleFocus({ kind: "edit", editId: nextActiveId });
      } else if (wasOnAccept) {
        const nextDecisionForActive = nextDecisions[nextActiveId] ?? "pending";
        if (nextDecisionForActive === "accepted") {
          scheduleFocus({ kind: "undo" });
        } else {
          scheduleFocus({ kind: "accept" });
        }
      } else if (wasOnReject) {
        const nextDecisionForActive = nextDecisions[nextActiveId] ?? "pending";
        if (nextDecisionForActive === "rejected") {
          scheduleFocus({ kind: "undo" });
        } else {
          scheduleFocus({ kind: "reject" });
        }
      }

      const nextResultingText = buildResultingText(model.segments, nextDecisions);
      const verb = decision === "accepted" ? "Accepted" : "Rejected";
      const nextEditObj =
        advancedToDifferentEdit
          ? model.edits.find((e) => e.id === nextActiveId) ?? null
          : null;
      const moveNote = nextEditObj
        ? ` Moved to edit ${nextEditObj.editIndex + 1} of ${model.edits.length}.`
        : "";
      const summaryNote =
        nextCounts.pending === 0
          ? ` ${NO_PENDING_EDITS_TEXT}`
          : ` ${nextCounts.pending} pending.`;
      setStatusMessage(
        `${verb} edit ${activeEdit.editIndex + 1} of ${model.edits.length}.${moveNote}${summaryNote}`,
      );

      onDecisionChange?.({
        editId: activeEdit.id,
        editIndex: activeEdit.editIndex,
        decision,
        previousDecision,
        activeEditId: nextActiveId,
        counts: nextCounts,
        resultingText: nextResultingText,
        via,
      });
    },
    [
      activeEdit,
      decisions,
      model.controlledDecisions,
      model.edits,
      model.segments,
      onActiveEditChange,
      onDecisionChange,
      scheduleFocus,
    ],
  );

  const handleUndo = React.useCallback(
    (via: "button" | "shortcut") => {
      if (!undoTargetEdit) return;
      lastAutoAdvanceAtRef.current = null;
      const previousDecision = decisions[undoTargetEdit.id] ?? "pending";
      if (previousDecision === "pending") return;

      const nextDecisions: Record<string, InlineDiffDecision> = {
        ...decisions,
        [undoTargetEdit.id]: "pending",
      };
      if (!model.controlledDecisions) {
        setUncontrolledDecisions(nextDecisions);
      }
      setUndoStack((prev) => prev.filter((id) => id !== undoTargetEdit.id));

      if (undoTargetEdit.id !== resolvedActiveEditId) {
        setActiveEditId(undoTargetEdit.id);
        onActiveEditChange?.(undoTargetEdit.id);
      }

      const nextCounts = summarizeInlineDiffDecisions(model.edits, nextDecisions);
      const anyDecidedLeft = nextCounts.accepted + nextCounts.rejected > 0;
      const activeEl = getRootActiveElement(rootRef.current);
      const wasOnInlineEdit = Boolean(activeEl?.hasAttribute("data-edit-id"));
      const wasOnUndo = activeEl === undoButtonRef.current;

      if (wasOnInlineEdit) {
        scheduleFocus({ kind: "edit", editId: undoTargetEdit.id });
      } else if (wasOnUndo && !anyDecidedLeft) {
        scheduleFocus({ kind: "accept" });
      } else if (wasOnUndo) {
        scheduleFocus({ kind: "undo" });
      }

      const nextResultingText = buildResultingText(model.segments, nextDecisions);
      setStatusMessage(
        `Undid edit ${undoTargetEdit.editIndex + 1} of ${model.edits.length} (back to pending). ${nextCounts.pending} pending.`,
      );

      onDecisionChange?.({
        editId: undoTargetEdit.id,
        editIndex: undoTargetEdit.editIndex,
        decision: "pending",
        previousDecision,
        activeEditId: undoTargetEdit.id,
        counts: nextCounts,
        resultingText: nextResultingText,
        via: via === "shortcut" ? "shortcut" : "undo",
      });
    },
    [
      decisions,
      model.controlledDecisions,
      model.edits,
      model.segments,
      onActiveEditChange,
      onDecisionChange,
      resolvedActiveEditId,
      scheduleFocus,
      undoTargetEdit,
    ],
  );

  const handleStep = React.useCallback(
    (delta: -1 | 1) => {
      if (!activeEdit || model.edits.length === 0) return;
      const nextIndex = activeEdit.editIndex + delta;
      if (nextIndex < 0 || nextIndex >= model.edits.length) return;
      const nextEdit = model.edits[nextIndex]!;
      const activeEl = getRootActiveElement(rootRef.current);
      const wasOnInlineEdit = Boolean(activeEl?.hasAttribute("data-edit-id"));
      const wasOnPrev = activeEl === prevButtonRef.current;
      const wasOnNext = activeEl === nextButtonRef.current;

      let focusTarget: PendingFocusTarget | null = null;
      if (wasOnInlineEdit) {
        focusTarget = { kind: "edit", editId: nextEdit.id };
      } else if (wasOnPrev && nextIndex === 0) {
        focusTarget =
          model.edits.length > 1
            ? { kind: "next" }
            : { kind: "edit", editId: nextEdit.id };
      } else if (wasOnNext && nextIndex === model.edits.length - 1) {
        focusTarget =
          model.edits.length > 1
            ? { kind: "prev" }
            : { kind: "edit", editId: nextEdit.id };
      }
      selectEdit(nextEdit.id, { focusTarget });
    },
    [activeEdit, model.edits, selectEdit],
  );

  const handleDecisionButtonPointerDown = () => {
    lastPointerDownAtRef.current =
      typeof performance !== "undefined" ? performance.now() : Date.now();
  };

  const handleDecisionButtonClick = (
    decision: "accepted" | "rejected",
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    const nowMs =
      typeof performance !== "undefined" ? performance.now() : Date.now();
    const isPointerActivation =
      event.detail >= 1 || nowMs - lastPointerDownAtRef.current < 100;
    lastPointerDownAtRef.current = 0;

    if (
      shouldSuppressRapidDecision({
        isPointerActivation,
        clickDetail: event.detail,
        nowMs,
        lastAutoAdvanceAtMs: lastAutoAdvanceAtRef.current,
        guardMs: model.doubleTapGuardMs,
      })
    ) {
      event.preventDefault();
      if (activeEdit) {
        setStatusMessage(
          `Ignored rapid second tap so edit ${activeEdit.editIndex + 1} of ${model.edits.length} is not decided by accident.`,
        );
      }
      return;
    }

    applyDecision(decision, "button");
  };

  const handleRootKeyDownCapture = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (isEditableTarget(event.target)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const key = normalizeKey(event.key);
    const isGuardedActionKey =
      key === "a" ||
      key === "r" ||
      key === "u" ||
      key === "Enter" ||
      key === " ";

    if (isGuardedActionKey) {
      if (event.repeat || heldKeysRef.current.has(key)) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      heldKeysRef.current.add(key);
    }

    if (model.edits.length === 0) return;

    if (key === "a") {
      event.preventDefault();
      event.stopPropagation();
      applyDecision("accepted", "shortcut");
      return;
    }

    if (key === "r") {
      event.preventDefault();
      event.stopPropagation();
      applyDecision("rejected", "shortcut");
      return;
    }

    if (key === "u") {
      event.preventDefault();
      event.stopPropagation();
      handleUndo("shortcut");
      return;
    }

    if (key === "ArrowLeft") {
      event.preventDefault();
      event.stopPropagation();
      handleStep(-1);
      return;
    }

    if (key === "ArrowRight") {
      event.preventDefault();
      event.stopPropagation();
      handleStep(1);
      return;
    }

    if (key === "Home") {
      event.preventDefault();
      event.stopPropagation();
      const firstEdit = model.edits[0]!;
      const activeEl = getRootActiveElement(rootRef.current);
      const wasOnInlineEdit = Boolean(activeEl?.hasAttribute("data-edit-id"));
      selectEdit(firstEdit.id, {
        focusTarget: wasOnInlineEdit
          ? { kind: "edit", editId: firstEdit.id }
          : null,
      });
      return;
    }

    if (key === "End") {
      event.preventDefault();
      event.stopPropagation();
      const lastEdit = model.edits[model.edits.length - 1]!;
      const activeEl = getRootActiveElement(rootRef.current);
      const wasOnInlineEdit = Boolean(activeEl?.hasAttribute("data-edit-id"));
      selectEdit(lastEdit.id, {
        focusTarget: wasOnInlineEdit
          ? { kind: "edit", editId: lastEdit.id }
          : null,
      });
    }
  };

  const handleRootKeyUpCapture = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    heldKeysRef.current.delete(normalizeKey(event.key));
  };

  const progressSummary = formatEditProgressSummary(counts);
  const canPrev = activeEdit !== null && activeEdit.editIndex > 0;
  const canNext =
    activeEdit !== null && activeEdit.editIndex < model.edits.length - 1;
  const canAccept = activeEdit !== null && activeDecision !== "accepted";
  const canReject = activeEdit !== null && activeDecision !== "rejected";
  const canUndo = undoTargetEdit !== null;

  const undoButtonText = undoTargetEdit
    ? `${model.undoLabel} #${undoTargetEdit.editIndex + 1}`
    : model.undoLabel;

  return (
    <AgentPieceCard
      piece="inline-diff"
      title={model.title}
      description={model.description ?? undefined}
      ariaLabel={model.ariaLabel}
      className={className}
      contentClassName="flex min-w-0 flex-col gap-3.5 px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="inline-diff-root"
        data-total-edits={String(counts.total)}
        data-pending-count={String(counts.pending)}
        data-accepted-count={String(counts.accepted)}
        data-rejected-count={String(counts.rejected)}
        data-active-edit-id={resolvedActiveEditId ?? ""}
        onKeyDownCapture={handleRootKeyDownCapture}
        onKeyUpCapture={handleRootKeyUpCapture}
        className="flex min-w-0 flex-col gap-3.5"
      >
        <div
          data-slot="inline-diff-meta"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {model.documentLabel ? (
              <Badge variant="outline" data-slot="inline-diff-document">
                {model.documentLabel}
              </Badge>
            ) : null}
            {model.authorLabel ? (
              <Badge variant="secondary" data-slot="inline-diff-author">
                {model.authorLabel}
              </Badge>
            ) : null}
            {model.snapshotAt ? (
              <Badge variant="muted" data-slot="inline-diff-snapshot">
                {model.snapshotAt}
              </Badge>
            ) : null}
          </div>

          <div
            data-slot="inline-diff-counts"
            className="flex min-w-0 flex-wrap items-center gap-1.5"
          >
            <Badge
              variant={counts.pending === 0 && counts.total > 0 ? "default" : "outline"}
              data-slot="inline-diff-pending-badge"
            >
              {counts.total === 0
                ? "0 edits"
                : counts.pending === 0
                  ? `All ${counts.total} decided`
                  : `${counts.pending} pending`}
            </Badge>
            <Badge variant="secondary" data-slot="inline-diff-accepted-badge">
              <span aria-hidden="true">✓</span>
              <span>{counts.accepted} accepted</span>
            </Badge>
            <Badge variant="muted" data-slot="inline-diff-rejected-badge">
              <span aria-hidden="true">✕</span>
              <span>{counts.rejected} rejected</span>
            </Badge>
          </div>
        </div>

        {model.edits.length === 0 ? (
          <div
            data-slot="inline-diff-empty"
            className="rounded-lg border border-dashed bg-muted/40 px-4 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere]"
          >
            {EMPTY_DIFF_TEXT}
          </div>
        ) : (
          <>
            <section
              aria-label="Proposed inline edits"
              data-slot="inline-diff-passage"
              className="min-w-0 rounded-lg border bg-card p-3.5 text-sm leading-relaxed text-foreground sm:p-4 [overflow-wrap:anywhere]"
            >
              <p className="m-0 min-w-0 leading-relaxed [overflow-wrap:anywhere]">
                {model.segments.map((seg, segIdx) => {
                  if (seg.kind === "text") {
                    return (
                      <span
                        key={`text-${segIdx}`}
                        data-slot="inline-diff-text"
                      >
                        {seg.text}
                      </span>
                    );
                  }

                  const decision = decisions[seg.id] ?? "pending";
                  const isActive = seg.id === resolvedActiveEditId;
                  const num = seg.editIndex + 1;

                  return (
                    <Button
                      key={seg.id}
                      ref={(node) => {
                        if (node) {
                          editButtonRefs.current.set(seg.id, node);
                        } else {
                          editButtonRefs.current.delete(seg.id);
                        }
                      }}
                      type="button"
                      variant="outline"
                      tabIndex={isActive ? 0 : -1}
                      aria-current={isActive ? "step" : undefined}
                      aria-label={formatEditAriaLabel(
                        seg,
                        model.edits.length,
                        decision,
                        isActive,
                      )}
                      data-slot="inline-diff-edit"
                      data-edit-id={seg.id}
                      data-edit-index={String(seg.editIndex)}
                      data-edit-kind={seg.editKind}
                      data-edit-decision={decision}
                      data-edit-active={isActive ? "true" : "false"}
                      onClick={() => selectEdit(seg.id)}
                      className={cn(
                        "my-1 inline-flex h-auto! min-h-11 min-w-11 max-w-full shrink! flex-wrap items-center justify-start gap-1.5 rounded-md px-2.5! py-1.5! align-baseline text-left text-sm font-normal whitespace-normal! [overflow-wrap:anywhere] touch-manipulation cursor-pointer",
                        decision === "pending" &&
                          "border-dashed border-foreground/45 bg-muted/40 hover:bg-accent/60",
                        decision === "accepted" &&
                          "border-solid border-emerald-700/70 bg-emerald-50/80 hover:bg-emerald-100/70 dark:border-emerald-400/60 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70",
                        decision === "rejected" &&
                          "border-dotted border-foreground/45 bg-muted/60 hover:bg-muted",
                        isActive &&
                          "border-solid border-foreground ring-2 ring-ring/35 forced-colors:[outline:2px_solid_Highlight] forced-colors:outline-offset-2",
                      )}
                    >
                      <span
                        data-slot="inline-diff-edit-number"
                        className={cn(
                          "inline-flex shrink-0 items-center rounded border px-1 py-0.5 font-mono text-[11px] leading-none font-semibold",
                          isActive
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-muted-foreground",
                        )}
                      >
                        #{num}
                      </span>

                      {decision === "pending" ? (
                        <>
                          {seg.original !== null ? (
                            <span className="inline-flex min-w-0 max-w-full items-baseline gap-0.5 [overflow-wrap:anywhere]">
                              <span
                                aria-hidden="true"
                                className="shrink-0 font-mono text-xs font-semibold text-destructive dark:text-red-300"
                              >
                                −
                              </span>
                              <del className="min-w-0 line-through decoration-2 text-destructive dark:text-red-300 [overflow-wrap:anywhere]">
                                {seg.original}
                              </del>
                            </span>
                          ) : null}
                          {seg.original !== null && seg.proposed !== null ? (
                            <span
                              aria-hidden="true"
                              className="shrink-0 text-xs font-semibold text-muted-foreground"
                            >
                              →
                            </span>
                          ) : null}
                          {seg.proposed !== null ? (
                            <span className="inline-flex min-w-0 max-w-full items-baseline gap-0.5 [overflow-wrap:anywhere]">
                              <span
                                aria-hidden="true"
                                className="shrink-0 font-mono text-xs font-semibold text-emerald-800 dark:text-emerald-300"
                              >
                                +
                              </span>
                              <ins className="min-w-0 underline decoration-2 underline-offset-2 font-semibold text-emerald-800 dark:text-emerald-300 [overflow-wrap:anywhere]">
                                {seg.proposed}
                              </ins>
                            </span>
                          ) : null}
                        </>
                      ) : decision === "accepted" ? (
                        <>
                          <span
                            aria-hidden="true"
                            className="shrink-0 font-semibold text-emerald-800 dark:text-emerald-300"
                          >
                            ✓
                          </span>
                          {seg.proposed !== null ? (
                            <span className="min-w-0 font-semibold text-foreground [overflow-wrap:anywhere]">
                              {seg.proposed}
                            </span>
                          ) : (
                            <del className="min-w-0 line-through decoration-1 text-muted-foreground [overflow-wrap:anywhere]">
                              {seg.original}
                            </del>
                          )}
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {seg.proposed !== null ? "(accepted)" : "(removed)"}
                          </span>
                        </>
                      ) : (
                        <>
                          <span
                            aria-hidden="true"
                            className="shrink-0 font-semibold text-muted-foreground"
                          >
                            ✕
                          </span>
                          {seg.original !== null ? (
                            <span className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                              {seg.original}
                            </span>
                          ) : (
                            <del className="min-w-0 line-through decoration-1 text-muted-foreground [overflow-wrap:anywhere]">
                              {seg.proposed}
                            </del>
                          )}
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {seg.original !== null ? "(kept)" : "(skipped)"}
                          </span>
                        </>
                      )}
                    </Button>
                  );
                })}
              </p>
            </section>

            {activeEdit ? (
              <Card
                role="region"
                aria-label={`Active edit ${activeEdit.editIndex + 1} of ${model.edits.length} controls`}
                data-slot="inline-diff-controls"
                className="min-w-0 gap-0 py-3.5 shadow-none"
              >
                <CardContent className="flex min-w-0 flex-col gap-3 px-3.5 sm:px-4">
                  <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span
                        data-slot="inline-diff-active-position"
                        className="text-sm font-semibold text-foreground"
                      >
                        Edit {activeEdit.editIndex + 1} of {model.edits.length}
                      </span>
                      <Badge
                        variant="secondary"
                        size="compact"
                        data-slot="inline-diff-active-kind"
                      >
                        {getEditKindLabel(activeEdit.editKind)}
                      </Badge>
                      <Badge
                        variant={
                          activeDecision === "accepted"
                            ? "default"
                            : activeDecision === "rejected"
                              ? "secondary"
                              : "outline"
                        }
                        size="compact"
                        data-slot="inline-diff-active-status"
                      >
                        {activeDecision === "accepted"
                          ? "✓ Accepted"
                          : activeDecision === "rejected"
                            ? "✕ Rejected"
                            : "Pending"}
                      </Badge>
                    </div>
                  </div>

                  <dl
                    data-slot="inline-diff-active-details"
                    className="m-0 grid min-w-0 gap-1.5 text-sm"
                  >
                    {activeEdit.original !== null ? (
                      <div className="flex min-w-0 flex-wrap items-baseline gap-1.5">
                        <dt className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Remove (−):
                        </dt>
                        <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">
                          <del className="line-through decoration-2 text-destructive dark:text-red-300">
                            {activeEdit.original}
                          </del>
                        </dd>
                      </div>
                    ) : null}
                    {activeEdit.proposed !== null ? (
                      <div className="flex min-w-0 flex-wrap items-baseline gap-1.5">
                        <dt className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Add (+):
                        </dt>
                        <dd className="m-0 min-w-0 [overflow-wrap:anywhere]">
                          <ins className="underline decoration-2 underline-offset-2 font-semibold text-emerald-800 dark:text-emerald-300">
                            {activeEdit.proposed}
                          </ins>
                        </dd>
                      </div>
                    ) : null}
                    {activeEdit.reason ? (
                      <div className="flex min-w-0 flex-wrap items-baseline gap-1.5">
                        <dt className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          Why:
                        </dt>
                        <dd className="m-0 min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
                          {activeEdit.reason}
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  <div
                    data-slot="inline-diff-action-bar"
                    className="flex min-w-0 flex-wrap items-center gap-2"
                  >
                    <Button
                      ref={acceptButtonRef}
                      type="button"
                      variant="default"
                      disabled={!canAccept}
                      aria-keyshortcuts="a"
                      data-inline-diff-action="accept"
                      onPointerDown={handleDecisionButtonPointerDown}
                      onClick={(event) =>
                        handleDecisionButtonClick("accepted", event)
                      }
                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! flex-wrap cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] touch-manipulation"
                    >
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {model.acceptLabel}
                      </span>
                      <kbd
                        aria-hidden="true"
                        className="shrink-0 rounded border border-primary-foreground/40 bg-primary-foreground/15 px-1.5 py-0.5 font-mono text-[11px] leading-none"
                      >
                        A
                      </kbd>
                    </Button>

                    <Button
                      ref={rejectButtonRef}
                      type="button"
                      variant="outline"
                      disabled={!canReject}
                      aria-keyshortcuts="r"
                      data-inline-diff-action="reject"
                      onPointerDown={handleDecisionButtonPointerDown}
                      onClick={(event) =>
                        handleDecisionButtonClick("rejected", event)
                      }
                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! flex-wrap cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] touch-manipulation"
                    >
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {model.rejectLabel}
                      </span>
                      <kbd
                        aria-hidden="true"
                        className="shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none text-foreground"
                      >
                        R
                      </kbd>
                    </Button>

                    <Button
                      ref={undoButtonRef}
                      type="button"
                      variant="outline"
                      disabled={!canUndo}
                      aria-keyshortcuts="u"
                      data-inline-diff-action="undo"
                      onClick={() => handleUndo("button")}
                      className="h-auto! min-h-11 min-w-11 max-w-full shrink! flex-wrap cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] touch-manipulation"
                    >
                      <span className="min-w-0 [overflow-wrap:anywhere]">
                        {undoButtonText}
                      </span>
                      <kbd
                        aria-hidden="true"
                        className="shrink-0 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none text-foreground"
                      >
                        U
                      </kbd>
                    </Button>

                    <div className="flex min-w-0 flex-wrap items-center gap-2 sm:ml-auto">
                      <Button
                        ref={prevButtonRef}
                        type="button"
                        variant="outline"
                        disabled={!canPrev}
                        aria-keyshortcuts="ArrowLeft"
                        data-inline-diff-action="prev"
                        onClick={() => handleStep(-1)}
                        className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere] touch-manipulation"
                      >
                        <span aria-hidden="true">←</span>
                        <span>{DEFAULT_PREV_LABEL}</span>
                      </Button>
                      <Button
                        ref={nextButtonRef}
                        type="button"
                        variant="outline"
                        disabled={!canNext}
                        aria-keyshortcuts="ArrowRight"
                        data-inline-diff-action="next"
                        onClick={() => handleStep(1)}
                        className="h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-3! py-2! whitespace-normal! [overflow-wrap:anywhere] touch-manipulation"
                      >
                        <span>{DEFAULT_NEXT_LABEL}</span>
                        <span aria-hidden="true">→</span>
                      </Button>
                    </div>
                  </div>

                  <p
                    data-slot="inline-diff-shortcuts"
                    className="m-0 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    <span className="font-medium text-foreground">
                      Scoped shortcuts:
                    </span>
                    {INLINE_DIFF_SHORTCUTS.map((sc) => (
                      <span
                        key={sc.key}
                        className="inline-flex items-center gap-1"
                      >
                        <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-none text-foreground">
                          {sc.key}
                        </kbd>
                        <span>{sc.label}</span>
                      </span>
                    ))}
                  </p>
                </CardContent>
              </Card>
            ) : null}

            <Card
              role="region"
              aria-label={RESULTING_TEXT_HEADING}
              data-slot="inline-diff-result"
              className="min-w-0 gap-0 bg-muted/25 py-3.5 shadow-none"
            >
              <CardContent className="flex min-w-0 flex-col gap-2 px-3.5 sm:px-4">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <h3 className="m-0 text-sm font-semibold text-foreground">
                    {RESULTING_TEXT_HEADING}
                  </h3>
                  <Badge
                    variant={counts.pending === 0 ? "default" : "outline"}
                    size="compact"
                    data-slot="inline-diff-result-state"
                  >
                    {counts.pending === 0
                      ? `Final · ${counts.accepted} accepted, ${counts.rejected} rejected`
                      : `${counts.pending} pending unapplied`}
                  </Badge>
                </div>

                <p
                  data-slot="inline-diff-resulting-text"
                  className="m-0 min-w-0 text-sm leading-relaxed text-foreground [overflow-wrap:anywhere]"
                >
                  {resultingTokens.map((token, idx) =>
                    token.editId ? (
                      <span
                        key={`res-${token.editId}-${idx}`}
                        data-result-edit-id={token.editId}
                        data-result-decision={token.decision ?? "pending"}
                        className={cn(
                          token.decision === "accepted" &&
                            "font-semibold underline decoration-dotted underline-offset-4",
                          token.decision === "pending" &&
                            "underline decoration-dashed decoration-muted-foreground/60 underline-offset-4",
                        )}
                      >
                        {token.text}
                      </span>
                    ) : (
                      <React.Fragment key={`res-text-${idx}`}>
                        {token.text}
                      </React.Fragment>
                    ),
                  )}
                </p>

                <p
                  data-slot="inline-diff-result-note"
                  className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                >
                  {counts.pending === 0
                    ? `${progressSummary}.`
                    : "Accepted edits appear underlined above; pending edits keep the original wording until accepted."}
                </p>
              </CardContent>
            </Card>
          </>
        )}

        <p
          role="status"
          aria-live="polite"
          data-slot="inline-diff-status"
          className="m-0 min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]"
        >
          {statusMessage}
        </p>
      </div>
    </AgentPieceCard>
  );
}
