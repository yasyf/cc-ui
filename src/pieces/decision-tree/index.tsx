/**
 * DecisionTree — branching decision piece built on shared shadcn/ui controls
 * (coverage map row 42: `decision-tree`).
 *
 * Shows authored branch consequences as the reader previews and explores each
 * option down a multi-step tree, supports one-step practice choice with no
 * second confirmation, lets the reader write a different choice without
 * fabricating outcomes, and supports stepping back and resetting.
 *
 * Practice & new-daemon integration gaps (per ruling 675315):
 * - Local-only state: this piece makes no network requests, performs no
 *   persistence, and triggers no live effects. New-daemon integration must
 *   bind committed decision state from daemon records and manage async
 *   submission (`pending`, `error`, and stale-version conflicts) outside this
 *   piece.
 * - Reversibility limitation: local `Go back` and `Reset` reset only local
 *   practice state. Real daemon decisions may start irreversible downstream
 *   work; live hosts must pass `allowBackAfterChoice={false}` and
 *   `allowResetAfterChoice={false}` unless the daemon explicitly supports
 *   decision withdrawal, and supply an accurate `savedNote`.
 * - Authored consequence provenance: current daemon decision payloads carry a
 *   question and flat options rather than multi-step `consequences` and nested
 *   `next` decision nodes. New-daemon integration requires authored branch
 *   consequences in the decision schema and must never fabricate outcomes for
 *   custom free-text choices.
 * - Stale-tree / refocus guard (ruling 575753): if a live host replaces the
 *   tree or options while the reader is mid-exploration, the host should
 *   refocus first and clear stale exploration trails instead of applying an
 *   outdated path.
 * - Custom choice routing: writing a different choice captures exact text
 *   without modeled consequences; live hosts need a dedicated custom-answer
 *   endpoint and human/agent follow-up review path.
 */
import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import { Card, CardContent } from "../../shadcn/ui/card.tsx";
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

export const DEFAULT_DECISION_TREE_TITLE = "Decision tree";
export const PREVIEW_BADGE_TEXT = "Preview · not chosen";
export const CHOSEN_BADGE_TEXT = "Practice choice recorded";
export const CUSTOM_CHOICE_LABEL = "Write a different choice";
export const CUSTOM_CHOICE_SUMMARY =
  "Propose your own path instead of the authored branches.";
export const CUSTOM_OUTCOME_NOT_MODELED_TEXT =
  "No authored consequences are modeled for custom choices. Review downstream impact before acting.";
export const CUSTOM_EMPTY_ERROR_TEXT =
  "Write your choice before recording a custom path.";
export const CUSTOM_UNSAFE_ERROR_TEXT =
  "Custom choice must not contain control or directional override characters.";
export const UNEXPLORED_FOLLOW_UP_NOTE_TEXT =
  "This branch has a follow-up question that was left open. Go back to explore its sub-options.";
export const DEFAULT_PRACTICE_SAVED_NOTE =
  "Saved locally for practice only — nothing is sent. Go back or reset to explore another branch; real daemon decisions may not be reversible.";
export const DEFAULT_IRREVERSIBLE_SAVED_NOTE =
  "Choice recorded. Reversal is disabled because committed decisions may not be reversible.";
export const MAX_TREE_DEPTH = 6;
export const MAX_TREE_NODES = 64;
export const MAX_OPTIONS_PER_NODE = 12;
export const MAX_CUSTOM_CHOICE_LENGTH = 500;

export type DecisionTreeTone = "neutral" | "positive" | "caution" | "danger";

export const DECISION_TREE_TONES: readonly DecisionTreeTone[] = [
  "neutral",
  "positive",
  "caution",
  "danger",
];

export const DECISION_TREE_TONE_LABELS: Record<DecisionTreeTone, string> = {
  neutral: "Note",
  positive: "Positive",
  caution: "Tradeoff",
  danger: "Risk",
};

const VALID_TONES = new Set<string>(DECISION_TREE_TONES);

const UNSAFE_SINGLE_LINE_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;

const UNSAFE_CUSTOM_TEXT_RE =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/;

const TONE_BADGE_VARIANT: Record<DecisionTreeTone, BadgeVariant> = {
  neutral: "muted",
  positive: "secondary",
  caution: "outline",
  danger: "destructive",
};

const TONE_BORDER_ACCENT: Record<DecisionTreeTone, string> = {
  neutral: "border-l-border",
  positive: "border-l-primary",
  caution: "border-l-foreground/50",
  danger: "border-l-destructive",
};

export interface DecisionTreeConsequence {
  label: string;
  detail: string;
  tone?: DecisionTreeTone;
}

export interface DecisionTreeResolvedConsequence {
  label: string;
  detail: string;
  tone: DecisionTreeTone;
  toneLabel: string;
}

export interface DecisionTreeOption {
  id: string;
  label: string;
  summary: string;
  badge?: string;
  recommended?: boolean;
  tone?: DecisionTreeTone;
  consequences: readonly DecisionTreeConsequence[];
  outcome?: string;
  next?: DecisionTreeNode | null;
}

export interface DecisionTreeNode {
  id: string;
  prompt: string;
  context?: string;
  constraint?: string;
  options: readonly DecisionTreeOption[];
}

export interface DecisionTreeResolvedOption {
  id: string;
  nodeId: string;
  index: number;
  depth: number;
  label: string;
  summary: string;
  badge?: string;
  recommended: boolean;
  tone: DecisionTreeTone;
  consequences: readonly DecisionTreeResolvedConsequence[];
  outcome?: string;
  next: DecisionTreeResolvedNode | null;
  branchLeafCount: number;
}

export interface DecisionTreeResolvedNode {
  id: string;
  depth: number;
  prompt: string;
  context?: string;
  constraint?: string;
  options: readonly DecisionTreeResolvedOption[];
}

export interface DecisionTreeTrailStep {
  node: DecisionTreeResolvedNode;
  option: DecisionTreeResolvedOption;
}

export interface DecisionTreeResolvedTrail {
  steps: readonly DecisionTreeTrailStep[];
  currentNode: DecisionTreeResolvedNode;
  depth: number;
}

export type DecisionTreeChoiceDetail =
  | {
      kind: "authored";
      nodeId: string;
      optionId: string;
      pathOptionIds: readonly string[];
      steps: readonly DecisionTreeTrailStep[];
      consequences: readonly DecisionTreeResolvedConsequence[];
      outcome?: string;
      hasUnexploredFollowUp: boolean;
    }
  | {
      kind: "custom";
      nodeId: string;
      trailOptionIds: readonly string[];
      priorSteps: readonly DecisionTreeTrailStep[];
      customText: string;
      consequences: readonly [];
    };

export interface DecisionTreeExploreEvent {
  nodeId: string;
  depth: number;
  trailOptionIds: readonly string[];
  previewKind: "option" | "custom";
  previewOptionId: string | null;
}

export interface DecisionTreeModel {
  title: string;
  code?: string;
  scopeLabel?: string;
  description?: string;
  ariaLabel?: string;
  root: DecisionTreeResolvedNode;
  maxDepth: number;
  nodeCount: number;
  optionCount: number;
  leafCount: number;
  nodeById: ReadonlyMap<string, DecisionTreeResolvedNode>;
  optionById: ReadonlyMap<string, DecisionTreeResolvedOption>;
  allowCustomChoice: boolean;
  customChoiceLabel: string;
  customChoicePlaceholder: string;
  allowBackAfterChoice: boolean;
  allowResetAfterChoice: boolean;
  savedNote: string;
  defaultTrailOptionIds: readonly string[];
  defaultPreviewOptionId: string;
}

export interface DecisionTreeProps {
  title?: string;
  code?: string;
  scopeLabel?: string;
  description?: string;
  ariaLabel?: string;
  root: DecisionTreeNode;
  allowCustomChoice?: boolean;
  customChoiceLabel?: string;
  customChoicePlaceholder?: string;
  allowBackAfterChoice?: boolean;
  allowResetAfterChoice?: boolean;
  savedNote?: string;
  defaultTrailOptionIds?: readonly string[];
  defaultPreviewOptionId?: string | null;
  onExploreChange?: (event: DecisionTreeExploreEvent) => void;
  onChoiceChange?: (choice: DecisionTreeChoiceDetail | null) => void;
  className?: string;
}

type PreviewTarget =
  | { kind: "option"; optionId: string }
  | { kind: "custom" };

type PendingFocusTarget =
  | { kind: "option"; optionId: string }
  | { kind: "custom-option" }
  | { kind: "custom-textarea" }
  | { kind: "chosen-back" }
  | { kind: "chosen-heading" }
  | { kind: "map-trigger" };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateRequiredText(value: unknown, field: string): string {
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a non-empty string`);
  }
  if (UNSAFE_SINGLE_LINE_RE.test(value)) {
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

function validateTone(value: unknown, field: string): DecisionTreeTone {
  if (value === undefined) return "neutral";
  if (typeof value !== "string" || !VALID_TONES.has(value)) {
    throw new TypeError(
      `${field} must be one of ${DECISION_TREE_TONES.join(", ")}`,
    );
  }
  return value as DecisionTreeTone;
}

function validateOptionalBoolean(
  value: unknown,
  field: string,
  fallback: boolean,
): boolean {
  if (value === undefined) return fallback;
  if (typeof value !== "boolean") {
    throw new TypeError(`${field} must be a boolean`);
  }
  return value;
}

export function validateCustomChoiceText(
  raw: string,
): { ok: true; text: string } | { ok: false; error: string } {
  if (UNSAFE_CUSTOM_TEXT_RE.test(raw)) {
    return { ok: false, error: CUSTOM_UNSAFE_ERROR_TEXT };
  }
  const normalized = raw
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join(" ");
  if (normalized.length === 0) {
    return { ok: false, error: CUSTOM_EMPTY_ERROR_TEXT };
  }
  if (normalized.length > MAX_CUSTOM_CHOICE_LENGTH) {
    return {
      ok: false,
      error: `Custom choice must be at most ${MAX_CUSTOM_CHOICE_LENGTH} characters.`,
    };
  }
  return { ok: true, text: normalized };
}

export function formatStepBadge(depth: number, maxDepth: number): string {
  const step = depth + 1;
  const maxSteps = maxDepth + 1;
  return maxSteps > 1 ? `Step ${step} of up to ${maxSteps}` : "Step 1";
}

export function resolveDecisionTrail(
  model: DecisionTreeModel,
  trailOptionIds: readonly string[],
): DecisionTreeResolvedTrail {
  const steps: DecisionTreeTrailStep[] = [];
  let currentNode = model.root;

  for (const optionId of trailOptionIds) {
    const matched = currentNode.options.find((opt) => opt.id === optionId);
    if (!matched || !matched.next) {
      break;
    }
    steps.push({ node: currentNode, option: matched });
    currentNode = matched.next;
  }

  return {
    steps,
    currentNode,
    depth: steps.length,
  };
}

export function buildAuthoredChoiceDetail(
  model: DecisionTreeModel,
  trailOptionIds: readonly string[],
  finalOptionId: string,
): DecisionTreeChoiceDetail {
  const resolved = resolveDecisionTrail(model, trailOptionIds);
  const finalOption = resolved.currentNode.options.find(
    (opt) => opt.id === finalOptionId,
  );
  if (!finalOption) {
    throw new TypeError(
      `Option "${finalOptionId}" does not exist on node "${resolved.currentNode.id}"`,
    );
  }
  const steps: DecisionTreeTrailStep[] = [
    ...resolved.steps,
    { node: resolved.currentNode, option: finalOption },
  ];
  const consequences: DecisionTreeResolvedConsequence[] = [];
  for (const step of steps) {
    for (const item of step.option.consequences) {
      consequences.push(item);
    }
  }
  return {
    kind: "authored",
    nodeId: resolved.currentNode.id,
    optionId: finalOption.id,
    pathOptionIds: steps.map((step) => step.option.id),
    steps,
    consequences,
    outcome: finalOption.outcome,
    hasUnexploredFollowUp: finalOption.next !== null,
  };
}

export function buildCustomChoiceDetail(
  model: DecisionTreeModel,
  trailOptionIds: readonly string[],
  customText: string,
): DecisionTreeChoiceDetail {
  const resolved = resolveDecisionTrail(model, trailOptionIds);
  return {
    kind: "custom",
    nodeId: resolved.currentNode.id,
    trailOptionIds: resolved.steps.map((step) => step.option.id),
    priorSteps: resolved.steps,
    customText,
    consequences: [],
  };
}

export function validateDecisionTreeProps(
  props: DecisionTreeProps,
): DecisionTreeModel {
  if (!isPlainObject(props)) {
    throw new TypeError("DecisionTree props must be an object");
  }

  const title =
    validateOptionalText(props.title, "title") ?? DEFAULT_DECISION_TREE_TITLE;
  const code = validateOptionalText(props.code, "code");
  const scopeLabel = validateOptionalText(props.scopeLabel, "scopeLabel");
  const description = validateOptionalText(props.description, "description");
  const ariaLabel = validateOptionalText(props.ariaLabel, "ariaLabel");

  const allowCustomChoice = validateOptionalBoolean(
    props.allowCustomChoice,
    "allowCustomChoice",
    true,
  );
  const customChoiceLabel =
    validateOptionalText(props.customChoiceLabel, "customChoiceLabel") ??
    CUSTOM_CHOICE_LABEL;
  const customChoicePlaceholder =
    validateOptionalText(
      props.customChoicePlaceholder,
      "customChoicePlaceholder",
    ) ?? "Describe the path you want instead...";
  const allowBackAfterChoice = validateOptionalBoolean(
    props.allowBackAfterChoice,
    "allowBackAfterChoice",
    true,
  );
  const allowResetAfterChoice = validateOptionalBoolean(
    props.allowResetAfterChoice,
    "allowResetAfterChoice",
    true,
  );
  const defaultSavedNote =
    allowBackAfterChoice || allowResetAfterChoice
      ? DEFAULT_PRACTICE_SAVED_NOTE
      : DEFAULT_IRREVERSIBLE_SAVED_NOTE;
  const savedNote =
    validateOptionalText(props.savedNote, "savedNote") ?? defaultSavedNote;

  if (
    props.onExploreChange !== undefined &&
    typeof props.onExploreChange !== "function"
  ) {
    throw new TypeError("onExploreChange must be a function");
  }
  if (
    props.onChoiceChange !== undefined &&
    typeof props.onChoiceChange !== "function"
  ) {
    throw new TypeError("onChoiceChange must be a function");
  }

  const nodeById = new Map<string, DecisionTreeResolvedNode>();
  const optionById = new Map<string, DecisionTreeResolvedOption>();
  const visitingNodes = new Set<object>();
  let maxDepth = 0;

  function resolveNode(
    rawNode: unknown,
    depth: number,
    pathLabel: string,
  ): DecisionTreeResolvedNode {
    if (!isPlainObject(rawNode)) {
      throw new TypeError(`${pathLabel} must be an object`);
    }
    if (depth > MAX_TREE_DEPTH) {
      throw new TypeError(
        `${pathLabel} exceeds maximum tree depth (${MAX_TREE_DEPTH})`,
      );
    }
    if (visitingNodes.has(rawNode)) {
      throw new TypeError(`${pathLabel} contains a circular reference`);
    }
    if (nodeById.size >= MAX_TREE_NODES) {
      throw new TypeError(
        `DecisionTree must contain at most ${MAX_TREE_NODES} nodes`,
      );
    }

    const id = validateRequiredText(rawNode.id, `${pathLabel}.id`);
    if (nodeById.has(id)) {
      throw new TypeError(`Duplicate node id "${id}"`);
    }
    const prompt = validateRequiredText(rawNode.prompt, `${pathLabel}.prompt`);
    const context = validateOptionalText(
      rawNode.context,
      `${pathLabel}.context`,
    );
    const constraint = validateOptionalText(
      rawNode.constraint,
      `${pathLabel}.constraint`,
    );

    if (!Array.isArray(rawNode.options) || rawNode.options.length === 0) {
      throw new TypeError(`${pathLabel}.options must be a non-empty array`);
    }
    if (rawNode.options.length > MAX_OPTIONS_PER_NODE) {
      throw new TypeError(
        `${pathLabel}.options must contain at most ${MAX_OPTIONS_PER_NODE} options`,
      );
    }

    visitingNodes.add(rawNode);
    maxDepth = Math.max(maxDepth, depth);

    const placeholderNode: DecisionTreeResolvedNode = {
      id,
      depth,
      prompt,
      context,
      constraint,
      options: [],
    };
    nodeById.set(id, placeholderNode);

    const resolvedOptions: DecisionTreeResolvedOption[] = rawNode.options.map(
      (rawOpt, optIdx) => {
        const optPath = `${pathLabel}.options[${optIdx}]`;
        if (!isPlainObject(rawOpt)) {
          throw new TypeError(`${optPath} must be an object`);
        }
        const optId = validateRequiredText(rawOpt.id, `${optPath}.id`);
        if (optionById.has(optId)) {
          throw new TypeError(`Duplicate option id "${optId}"`);
        }
        const label = validateRequiredText(rawOpt.label, `${optPath}.label`);
        const summary = validateRequiredText(
          rawOpt.summary,
          `${optPath}.summary`,
        );
        const badge = validateOptionalText(rawOpt.badge, `${optPath}.badge`);
        const recommended = validateOptionalBoolean(
          rawOpt.recommended,
          `${optPath}.recommended`,
          false,
        );
        const tone = validateTone(rawOpt.tone, `${optPath}.tone`);
        const outcome = validateOptionalText(
          rawOpt.outcome,
          `${optPath}.outcome`,
        );

        if (
          !Array.isArray(rawOpt.consequences) ||
          rawOpt.consequences.length === 0
        ) {
          throw new TypeError(
            `${optPath}.consequences must be a non-empty array`,
          );
        }
        const consequences: DecisionTreeResolvedConsequence[] =
          rawOpt.consequences.map((rawCon, conIdx) => {
            const conPath = `${optPath}.consequences[${conIdx}]`;
            if (!isPlainObject(rawCon)) {
              throw new TypeError(`${conPath} must be an object`);
            }
            const conTone = validateTone(rawCon.tone, `${conPath}.tone`);
            return {
              label: validateRequiredText(rawCon.label, `${conPath}.label`),
              detail: validateRequiredText(rawCon.detail, `${conPath}.detail`),
              tone: conTone,
              toneLabel: DECISION_TREE_TONE_LABELS[conTone],
            };
          });

        const nextNode =
          rawOpt.next === undefined || rawOpt.next === null
            ? null
            : resolveNode(rawOpt.next, depth + 1, `${optPath}.next`);

        const branchLeafCount = nextNode
          ? nextNode.options.reduce((sum, child) => sum + child.branchLeafCount, 0)
          : 1;

        const resolvedOption: DecisionTreeResolvedOption = {
          id: optId,
          nodeId: id,
          index: optIdx,
          depth,
          label,
          summary,
          badge,
          recommended,
          tone,
          consequences,
          outcome,
          next: nextNode,
          branchLeafCount,
        };
        optionById.set(optId, resolvedOption);
        return resolvedOption;
      },
    );

    visitingNodes.delete(rawNode);

    const finalizedNode: DecisionTreeResolvedNode = {
      id,
      depth,
      prompt,
      context,
      constraint,
      options: resolvedOptions,
    };
    nodeById.set(id, finalizedNode);
    return finalizedNode;
  }

  const root = resolveNode(props.root, 0, "root");
  const leafCount = root.options.reduce(
    (sum, opt) => sum + opt.branchLeafCount,
    0,
  );

  const defaultTrailOptionIds: string[] = [];
  let activeDefaultNode = root;
  if (props.defaultTrailOptionIds !== undefined) {
    if (!Array.isArray(props.defaultTrailOptionIds)) {
      throw new TypeError("defaultTrailOptionIds must be an array");
    }
    for (let i = 0; i < props.defaultTrailOptionIds.length; i++) {
      const optId = validateRequiredText(
        props.defaultTrailOptionIds[i],
        `defaultTrailOptionIds[${i}]`,
      );
      const matched = activeDefaultNode.options.find((opt) => opt.id === optId);
      if (!matched) {
        throw new TypeError(
          `defaultTrailOptionIds[${i}] ("${optId}") is not an option on node "${activeDefaultNode.id}"`,
        );
      }
      if (!matched.next) {
        throw new TypeError(
          `defaultTrailOptionIds[${i}] ("${optId}") has no follow-up node to explore`,
        );
      }
      defaultTrailOptionIds.push(optId);
      activeDefaultNode = matched.next;
    }
  }

  const defaultFirstOption = activeDefaultNode.options[0];
  if (!defaultFirstOption) {
    throw new TypeError("Active decision node must have at least one option");
  }
  let defaultPreviewOptionId = defaultFirstOption.id;
  if (
    props.defaultPreviewOptionId !== undefined &&
    props.defaultPreviewOptionId !== null
  ) {
    const requested = validateRequiredText(
      props.defaultPreviewOptionId,
      "defaultPreviewOptionId",
    );
    if (!activeDefaultNode.options.some((opt) => opt.id === requested)) {
      throw new TypeError(
        `defaultPreviewOptionId "${requested}" does not exist on node "${activeDefaultNode.id}"`,
      );
    }
    defaultPreviewOptionId = requested;
  }

  return {
    title,
    code,
    scopeLabel,
    description,
    ariaLabel,
    root,
    maxDepth,
    nodeCount: nodeById.size,
    optionCount: optionById.size,
    leafCount,
    nodeById,
    optionById,
    allowCustomChoice,
    customChoiceLabel,
    customChoicePlaceholder,
    allowBackAfterChoice,
    allowResetAfterChoice,
    savedNote,
    defaultTrailOptionIds,
    defaultPreviewOptionId,
  };
}

export function buildDecisionTreeModel(
  props: DecisionTreeProps,
): DecisionTreeModel {
  return validateDecisionTreeProps(props);
}

function getActiveElementInRoot(el: HTMLElement | null): Element | null {
  if (!el) return null;
  const root = el.getRootNode();
  if (root instanceof Document || root instanceof ShadowRoot) {
    return root.activeElement;
  }
  return document.activeElement;
}

function revealPreviewInView(panelEl: HTMLElement): void {
  const win = panelEl.ownerDocument?.defaultView;
  if (!win) return;
  const vh = win.innerHeight;
  if (vh <= 0) return;

  const panelRect = panelEl.getBoundingClientRect();
  const bodyEl =
    panelEl.querySelector<HTMLElement>('[data-slot="preview-consequences"]') ??
    panelEl.querySelector<HTMLElement>('[data-slot="custom-not-modeled-hint"]') ??
    panelEl;
  const bodyRect = bodyEl.getBoundingClientRect();

  const alreadyVisible =
    panelRect.top >= 0 && bodyRect.top >= 0 && bodyRect.bottom <= vh;
  if (alreadyVisible) return;

  panelEl.scrollIntoView({ block: "start", inline: "nearest" });
}

interface BranchMapEntryProps {
  node: DecisionTreeResolvedNode;
  ancestorOptionIds: readonly string[];
  activeTrailOptionIds: readonly string[];
  previewOptionId: string | null;
  chosenPathSet: ReadonlySet<string>;
  interactive: boolean;
  onJumpToOption: (
    trailOptionIds: readonly string[],
    optionId: string,
  ) => void;
}

function BranchMapList({
  node,
  ancestorOptionIds,
  activeTrailOptionIds,
  previewOptionId,
  chosenPathSet,
  interactive,
  onJumpToOption,
}: BranchMapEntryProps): React.ReactElement {
  return (
    <ul
      className={cn(
        "m-0 flex min-w-0 list-none flex-col gap-1.5 p-0",
        node.depth > 0 && "ml-3 border-l-2 border-border pl-3",
      )}
    >
      {node.options.map((option) => {
        const isChosen = chosenPathSet.has(option.id);
        const isOnTrail = activeTrailOptionIds.includes(option.id);
        const isPreviewed = previewOptionId === option.id;
        const nextAncestors = [...ancestorOptionIds, option.id];

        return (
          <li key={option.id} className="flex min-w-0 flex-col gap-1.5">
            {interactive ? (
              <Button
                type="button"
                variant={isPreviewed ? "secondary" : "ghost"}
                data-map-option-id={option.id}
                onClick={() => onJumpToOption(ancestorOptionIds, option.id)}
                className={cn(
                  "h-auto min-h-11 w-full min-w-0 max-w-full shrink flex-wrap justify-between gap-2 rounded-lg border px-3 py-2 text-left whitespace-normal [overflow-wrap:anywhere] cursor-pointer",
                  isPreviewed
                    ? "border-primary/50 bg-secondary"
                    : "border-border/70 bg-background hover:bg-accent",
                )}
              >
                <span className="min-w-0 flex-1 text-xs font-medium leading-snug text-foreground">
                  {option.label}
                </span>
                <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
                  {isPreviewed ? (
                    <Badge variant="default" size="compact">
                      Previewing
                    </Badge>
                  ) : isOnTrail ? (
                    <Badge variant="secondary" size="compact">
                      In trail
                    </Badge>
                  ) : option.next ? (
                    <Badge variant="muted" size="compact">
                      {option.next.options.length} follow-ups
                    </Badge>
                  ) : (
                    <Badge variant="muted" size="compact">
                      Leaf
                    </Badge>
                  )}
                </span>
              </Button>
            ) : (
              <div
                data-map-option-id={option.id}
                data-map-chosen={isChosen ? "true" : "false"}
                className={cn(
                  "flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs",
                  isChosen
                    ? "border-primary bg-primary/5 font-medium text-foreground"
                    : "border-border/70 bg-background text-muted-foreground",
                )}
              >
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {option.label}
                </span>
                {isChosen ? (
                  <Badge variant="default" size="compact">
                    Chosen
                  </Badge>
                ) : null}
              </div>
            )}
            {option.next ? (
              <BranchMapList
                node={option.next}
                ancestorOptionIds={nextAncestors}
                activeTrailOptionIds={activeTrailOptionIds}
                previewOptionId={previewOptionId}
                chosenPathSet={chosenPathSet}
                interactive={interactive}
                onJumpToOption={onJumpToOption}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function DecisionTree(props: DecisionTreeProps): React.ReactElement {
  const model = validateDecisionTreeProps(props);
  const { onExploreChange, onChoiceChange, className } = props;

  const [trailOptionIds, setTrailOptionIds] = React.useState<string[]>(() => [
    ...model.defaultTrailOptionIds,
  ]);
  const [previewTarget, setPreviewTarget] = React.useState<PreviewTarget>(
    () => ({
      kind: "option",
      optionId: model.defaultPreviewOptionId,
    }),
  );
  const [customDraft, setCustomDraft] = React.useState("");
  const [customError, setCustomError] = React.useState<string | null>(null);
  const [chosen, setChosen] = React.useState<DecisionTreeChoiceDetail | null>(
    null,
  );
  const [mapOpen, setMapOpen] = React.useState(false);
  const [liveStatus, setLiveStatus] = React.useState("");
  const [, setPreviewRevealSeq] = React.useState(0);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const previewPanelRef = React.useRef<HTMLDivElement | null>(null);
  const optionButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const customOptionButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const customTextareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const chosenBackButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const chosenHeadingRef = React.useRef<HTMLHeadingElement | null>(null);
  const mapTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = React.useRef<PendingFocusTarget | null>(null);
  const pendingPreviewScrollRef = React.useRef(false);
  const heldButtonKeyRef = React.useRef<string | null>(null);

  const customTextareaId = React.useId();
  const customErrorId = React.useId();
  const customHintId = React.useId();

  const resolvedTrail = resolveDecisionTrail(model, trailOptionIds);
  const currentNode = resolvedTrail.currentNode;
  const firstOption = currentNode.options[0]!;

  const activePreviewTarget: PreviewTarget =
    previewTarget.kind === "custom" && model.allowCustomChoice
      ? previewTarget
      : previewTarget.kind === "option" &&
          currentNode.options.some((opt) => opt.id === previewTarget.optionId)
        ? previewTarget
        : { kind: "option", optionId: firstOption.id };

  const previewedOption: DecisionTreeResolvedOption | null =
    activePreviewTarget.kind === "option"
      ? (currentNode.options.find(
          (opt) => opt.id === activePreviewTarget.optionId,
        ) ?? firstOption)
      : null;

  const isChosen = chosen !== null;
  const canGoBack = isChosen
    ? model.allowBackAfterChoice
    : resolvedTrail.depth > 0;
  const rootFirstId = model.root.options[0]!.id;
  const isAtInitialState =
    !isChosen &&
    resolvedTrail.depth === 0 &&
    activePreviewTarget.kind === "option" &&
    activePreviewTarget.optionId === rootFirstId &&
    customDraft.length === 0;
  const canReset = isChosen ? model.allowResetAfterChoice : !isAtInitialState;

  React.useEffect(() => {
    const win = rootRef.current?.ownerDocument?.defaultView;
    if (!win) return;
    const clearHeldKey = () => {
      heldButtonKeyRef.current = null;
    };
    const handleWindowKeyUp = (event: KeyboardEvent) => {
      const normalizedKey = event.key === "Spacebar" ? " " : event.key;
      if (heldButtonKeyRef.current === normalizedKey) {
        heldButtonKeyRef.current = null;
      }
    };
    win.addEventListener("keyup", handleWindowKeyUp);
    win.addEventListener("blur", clearHeldKey);
    return () => {
      win.removeEventListener("keyup", handleWindowKeyUp);
      win.removeEventListener("blur", clearHeldKey);
    };
  }, []);

  React.useLayoutEffect(() => {
    const target = pendingFocusRef.current;
    const shouldRevealPreview = pendingPreviewScrollRef.current;
    pendingFocusRef.current = null;
    pendingPreviewScrollRef.current = false;

    if (target) {
      if (target.kind === "option") {
        optionButtonRefs.current.get(target.optionId)?.focus();
      } else if (target.kind === "custom-option") {
        customOptionButtonRef.current?.focus();
      } else if (target.kind === "custom-textarea") {
        customTextareaRef.current?.focus(
          shouldRevealPreview ? { preventScroll: true } : undefined,
        );
      } else if (target.kind === "chosen-back") {
        if (chosenBackButtonRef.current) {
          chosenBackButtonRef.current.focus();
        } else {
          chosenHeadingRef.current?.focus();
        }
      } else if (target.kind === "chosen-heading") {
        chosenHeadingRef.current?.focus();
      } else if (target.kind === "map-trigger") {
        mapTriggerRef.current?.focus();
      }
    }

    if (shouldRevealPreview && previewPanelRef.current) {
      revealPreviewInView(previewPanelRef.current);
    }
  });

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

  const emitExplore = (
    nextTrail: readonly string[],
    nextTarget: PreviewTarget,
  ) => {
    const nextResolved = resolveDecisionTrail(model, nextTrail);
    onExploreChange?.({
      nodeId: nextResolved.currentNode.id,
      depth: nextResolved.depth,
      trailOptionIds: nextResolved.steps.map((step) => step.option.id),
      previewKind: nextTarget.kind,
      previewOptionId:
        nextTarget.kind === "option" ? nextTarget.optionId : null,
    });
  };

  const selectPreviewOption = (
    option: DecisionTreeResolvedOption,
    focusOption = false,
    revealPreview = false,
  ) => {
    const nextTarget: PreviewTarget = { kind: "option", optionId: option.id };
    setPreviewTarget(nextTarget);
    setCustomError(null);
    setLiveStatus(
      `Previewing ${option.label}. ${option.consequences.length} authored ${option.consequences.length === 1 ? "consequence" : "consequences"}. Not chosen yet.`,
    );
    if (focusOption) {
      pendingFocusRef.current = { kind: "option", optionId: option.id };
    }
    if (revealPreview) {
      pendingPreviewScrollRef.current = true;
      setPreviewRevealSeq((seq) => seq + 1);
    }
    emitExplore(trailOptionIds, nextTarget);
  };

  const selectCustomPreview = (
    focusTarget: "option" | "textarea" = "option",
    revealPreview = false,
  ) => {
    if (!model.allowCustomChoice) return;
    const nextTarget: PreviewTarget = { kind: "custom" };
    setPreviewTarget(nextTarget);
    setCustomError(null);
    setLiveStatus(
      "Previewing custom choice. No authored consequences are modeled for custom choices.",
    );
    pendingFocusRef.current =
      focusTarget === "textarea"
        ? { kind: "custom-textarea" }
        : { kind: "custom-option" };
    if (revealPreview) {
      pendingPreviewScrollRef.current = true;
      setPreviewRevealSeq((seq) => seq + 1);
    }
    emitExplore(trailOptionIds, nextTarget);
  };

  const handleExploreFollowUp = (option: DecisionTreeResolvedOption) => {
    if (!option.next) return;
    const nextTrail = [
      ...resolvedTrail.steps.map((step) => step.option.id),
      option.id,
    ];
    const nextFirstOption = option.next.options[0]!;
    const nextTarget: PreviewTarget = {
      kind: "option",
      optionId: nextFirstOption.id,
    };
    setTrailOptionIds(nextTrail);
    setPreviewTarget(nextTarget);
    setCustomError(null);
    setLiveStatus(
      `Exploring follow-up branch under ${option.label}: ${option.next.prompt} Still in preview, not chosen yet.`,
    );
    pendingFocusRef.current = { kind: "option", optionId: nextFirstOption.id };
    emitExplore(nextTrail, nextTarget);
  };

  const handleChooseAuthored = (option: DecisionTreeResolvedOption) => {
    const detail = buildAuthoredChoiceDetail(
      model,
      resolvedTrail.steps.map((step) => step.option.id),
      option.id,
    );
    setChosen(detail);
    setCustomError(null);
    setLiveStatus(`Practice choice recorded: ${option.label}.`);
    pendingFocusRef.current = model.allowBackAfterChoice
      ? { kind: "chosen-back" }
      : { kind: "chosen-heading" };
    onChoiceChange?.(detail);
  };

  const handleChooseCustom = () => {
    const validated = validateCustomChoiceText(customDraft);
    if (!validated.ok) {
      setCustomError(validated.error);
      setLiveStatus(validated.error);
      pendingFocusRef.current = { kind: "custom-textarea" };
      return;
    }
    const detail = buildCustomChoiceDetail(
      model,
      resolvedTrail.steps.map((step) => step.option.id),
      validated.text,
    );
    setCustomError(null);
    setChosen(detail);
    setLiveStatus(
      `Custom practice choice recorded: ${validated.text}. No authored consequences are modeled.`,
    );
    pendingFocusRef.current = model.allowBackAfterChoice
      ? { kind: "chosen-back" }
      : { kind: "chosen-heading" };
    onChoiceChange?.(detail);
  };

  const handleGoBack = () => {
    if (chosen !== null) {
      if (!model.allowBackAfterChoice) return;
      const previousChoice = chosen;
      setChosen(null);
      onChoiceChange?.(null);
      if (previousChoice.kind === "authored") {
        const nextTrail = previousChoice.pathOptionIds.slice(0, -1);
        const nextTarget: PreviewTarget = {
          kind: "option",
          optionId: previousChoice.optionId,
        };
        setTrailOptionIds(nextTrail);
        setPreviewTarget(nextTarget);
        setLiveStatus("Returned to preview. No choice is recorded.");
        pendingFocusRef.current = {
          kind: "option",
          optionId: previousChoice.optionId,
        };
        emitExplore(nextTrail, nextTarget);
      } else {
        const nextTrail = [...previousChoice.trailOptionIds];
        const nextTarget: PreviewTarget = { kind: "custom" };
        setTrailOptionIds(nextTrail);
        setPreviewTarget(nextTarget);
        setCustomDraft(previousChoice.customText);
        setLiveStatus("Returned to custom choice preview. No choice is recorded.");
        pendingFocusRef.current = { kind: "custom-option" };
        emitExplore(nextTrail, nextTarget);
      }
      return;
    }

    if (resolvedTrail.depth === 0) return;
    const poppedStep = resolvedTrail.steps[resolvedTrail.steps.length - 1]!;
    const nextTrail = resolvedTrail.steps
      .slice(0, -1)
      .map((step) => step.option.id);
    const nextTarget: PreviewTarget = {
      kind: "option",
      optionId: poppedStep.option.id,
    };
    setTrailOptionIds(nextTrail);
    setPreviewTarget(nextTarget);
    setCustomError(null);
    setLiveStatus(
      `Went back to Step ${nextTrail.length + 1}, previewing ${poppedStep.option.label}.`,
    );
    pendingFocusRef.current = { kind: "option", optionId: poppedStep.option.id };
    emitExplore(nextTrail, nextTarget);
  };

  const handleJumpToTrailDepth = (targetDepth: number) => {
    if (isChosen || targetDepth < 0 || targetDepth >= resolvedTrail.depth) {
      return;
    }
    const stepAtTarget = resolvedTrail.steps[targetDepth]!;
    const nextTrail = resolvedTrail.steps
      .slice(0, targetDepth)
      .map((step) => step.option.id);
    const nextTarget: PreviewTarget = {
      kind: "option",
      optionId: stepAtTarget.option.id,
    };
    setTrailOptionIds(nextTrail);
    setPreviewTarget(nextTarget);
    setCustomError(null);
    setLiveStatus(
      `Returned to Step ${targetDepth + 1}, previewing ${stepAtTarget.option.label}.`,
    );
    pendingFocusRef.current = {
      kind: "option",
      optionId: stepAtTarget.option.id,
    };
    emitExplore(nextTrail, nextTarget);
  };

  const handleJumpFromMap = (
    targetTrail: readonly string[],
    targetOptionId: string,
  ) => {
    if (isChosen) return;
    const nextTrail = [...targetTrail];
    const nextTarget: PreviewTarget = {
      kind: "option",
      optionId: targetOptionId,
    };
    const nextOpt = model.optionById.get(targetOptionId);
    setTrailOptionIds(nextTrail);
    setPreviewTarget(nextTarget);
    setCustomError(null);
    setLiveStatus(
      nextOpt
        ? `Jumped to Step ${nextTrail.length + 1}, previewing ${nextOpt.label}.`
        : "Updated preview from branch map.",
    );
    pendingFocusRef.current = { kind: "option", optionId: targetOptionId };
    emitExplore(nextTrail, nextTarget);
  };

  const handleReset = () => {
    if (!canReset) return;
    const hadChoice = isChosen;
    const nextTarget: PreviewTarget = { kind: "option", optionId: rootFirstId };
    setTrailOptionIds([]);
    setPreviewTarget(nextTarget);
    setCustomDraft("");
    setCustomError(null);
    setChosen(null);
    setLiveStatus("Decision tree reset to Step 1 preview.");
    pendingFocusRef.current = { kind: "option", optionId: rootFirstId };
    if (hadChoice) {
      onChoiceChange?.(null);
    }
    emitExplore([], nextTarget);
  };

  const optionNavItems: Array<
    | { kind: "option"; option: DecisionTreeResolvedOption }
    | { kind: "custom" }
  > = [
    ...currentNode.options.map((option) => ({ kind: "option" as const, option })),
    ...(model.allowCustomChoice ? [{ kind: "custom" as const }] : []),
  ];

  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    navIndex: number,
  ) => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      return;
    }

    const total = optionNavItems.length;
    if (total === 0) return;

    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (navIndex + 1) % total;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (navIndex - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const item = optionNavItems[nextIndex];
      if (!item) return;
      if (item.kind === "option") {
        selectPreviewOption(item.option, true);
      } else {
        selectCustomPreview("option");
      }
    }
  };

  const handleMapContentKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
  ) => {
    if (event.key === "Escape" && mapOpen) {
      event.preventDefault();
      event.stopPropagation();
      setMapOpen(false);
      pendingFocusRef.current = { kind: "map-trigger" };
    }
  };

  const chosenPathSet = React.useMemo(() => {
    if (!chosen) return new Set<string>();
    return new Set(
      chosen.kind === "authored"
        ? chosen.pathOptionIds
        : chosen.trailOptionIds,
    );
  }, [chosen]);

  const activeTrailSet = React.useMemo(
    () => resolvedTrail.steps.map((step) => step.option.id),
    [resolvedTrail.steps],
  );

  const computedAriaLabel =
    model.ariaLabel ??
    (model.code ? `${model.code} · ${model.title}` : model.title);

  return (
    <AgentPieceCard
      piece="decision-tree"
      title={model.title}
      description={model.description}
      ariaLabel={computedAriaLabel}
      className={className}
      contentClassName="px-4 sm:px-6"
    >
      <div
        ref={rootRef}
        data-slot="decision-tree"
        data-mode={isChosen ? "chosen" : "preview"}
        data-node-id={currentNode.id}
        data-depth={String(resolvedTrail.depth)}
        data-preview-kind={isChosen ? "none" : activePreviewTarget.kind}
        data-preview-option-id={
          !isChosen && previewedOption ? previewedOption.id : ""
        }
        data-choice-kind={chosen ? chosen.kind : ""}
        data-chosen-option-id={
          chosen && chosen.kind === "authored" ? chosen.optionId : ""
        }
        onKeyDownCapture={handleRootKeyDownCapture}
        onKeyUpCapture={handleRootKeyUpCapture}
        className="flex min-w-0 flex-col gap-4"
      >
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="decision-tree-live-status"
          className="sr-only"
        >
          {liveStatus}
        </div>

        {/* Status & navigation toolbar */}
        <div
          data-slot="decision-tree-toolbar"
          className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-border pb-3"
        >
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {model.code ? (
              <Badge variant="outline" data-slot="decision-tree-code">
                {model.code}
              </Badge>
            ) : null}
            <Badge
              variant={isChosen ? "default" : "secondary"}
              data-slot="decision-tree-mode-badge"
            >
              {isChosen ? CHOSEN_BADGE_TEXT : PREVIEW_BADGE_TEXT}
            </Badge>
            <Badge variant="muted" data-slot="decision-tree-step-badge">
              {formatStepBadge(resolvedTrail.depth, model.maxDepth)}
            </Badge>
            {model.scopeLabel ? (
              <Badge variant="muted" data-slot="decision-tree-scope">
                {model.scopeLabel}
              </Badge>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              data-action="back"
              disabled={!canGoBack}
              onClick={handleGoBack}
              className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3 py-2"
            >
              Back
            </Button>
            <Button
              type="button"
              variant="outline"
              data-action="reset"
              disabled={!canReset}
              onClick={handleReset}
              className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3 py-2"
            >
              Reset
            </Button>
          </div>
        </div>

        {/* Explored branch trail */}
        {!isChosen && resolvedTrail.steps.length > 0 ? (
          <nav
            aria-label="Explored decision trail"
            data-slot="decision-tree-trail"
            className="flex min-w-0 flex-wrap items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-3 py-2"
          >
            <span className="text-xs font-medium text-muted-foreground">
              Trail:
            </span>
            {resolvedTrail.steps.map((step, idx) => (
              <React.Fragment key={step.option.id}>
                <Button
                  type="button"
                  variant="ghost"
                  data-trail-step={String(idx)}
                  onClick={() => handleJumpToTrailDepth(idx)}
                  className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer rounded-md border border-border/70 bg-background px-2.5 py-1.5 text-left text-xs font-medium whitespace-normal [overflow-wrap:anywhere]"
                >
                  {`Step ${idx + 1}: ${step.option.label}`}
                </Button>
                <span aria-hidden="true" className="text-xs text-muted-foreground">
                  →
                </span>
              </React.Fragment>
            ))}
            <Badge variant="secondary" size="compact">
              {`Step ${resolvedTrail.depth + 1} (exploring)`}
            </Badge>
          </nav>
        ) : null}

        {/* Chosen practice summary OR active preview & exploration workspace */}
        {chosen !== null ? (
          <Card
            data-slot="chosen-summary"
            className="min-w-0 gap-3 border-primary/50 bg-card py-4 shadow-xs"
          >
            <CardContent className="flex min-w-0 flex-col gap-3 px-4 sm:px-5">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Badge variant="default" data-slot="chosen-badge">
                    {CHOSEN_BADGE_TEXT}
                  </Badge>
                  <Badge variant="muted">
                    {chosen.kind === "authored"
                      ? `Authored path · ${chosen.steps.length} ${chosen.steps.length === 1 ? "step" : "steps"}`
                      : "Custom path · outcomes not modeled"}
                  </Badge>
                </div>
              </div>

              <h3
                ref={chosenHeadingRef}
                tabIndex={-1}
                data-slot="chosen-heading"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {chosen.kind === "authored"
                  ? chosen.steps.map((s) => s.option.label).join(" → ")
                  : chosen.customText}
              </h3>

              {chosen.kind === "authored" ? (
                <>
                  {chosen.outcome ? (
                    <p
                      data-slot="chosen-outcome"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-foreground"
                    >
                      <span className="font-semibold">Authored outcome: </span>
                      {chosen.outcome}
                    </p>
                  ) : null}

                  {chosen.hasUnexploredFollowUp ? (
                    <p
                      data-slot="chosen-unexplored-note"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-border bg-secondary/60 px-3 py-2 text-xs text-secondary-foreground"
                    >
                      {UNEXPLORED_FOLLOW_UP_NOTE_TEXT}
                    </p>
                  ) : null}

                  <div className="flex min-w-0 flex-col gap-2">
                    <div className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Authored consequences along chosen path
                    </div>
                    <ul
                      data-slot="chosen-consequences"
                      className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
                    >
                      {chosen.steps.map((step, stepIndex) =>
                        step.option.consequences.map((item, conIdx) => (
                          <li
                            key={`${step.option.id}-${conIdx}`}
                            className={cn(
                              "flex min-w-0 flex-col gap-1 rounded-lg border border-border border-l-4 bg-background px-3 py-2",
                              TONE_BORDER_ACCENT[item.tone],
                            )}
                          >
                            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                              <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-semibold text-foreground">
                                {item.label}
                              </span>
                              <Badge
                                variant={TONE_BADGE_VARIANT[item.tone]}
                                size="compact"
                              >
                                {item.toneLabel}
                              </Badge>
                              {chosen.steps.length > 1 ? (
                                <Badge variant="muted" size="compact">
                                  {`Step ${stepIndex + 1}`}
                                </Badge>
                              ) : null}
                            </div>
                            <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground">
                              {item.detail}
                            </p>
                          </li>
                        )),
                      )}
                    </ul>
                  </div>
                </>
              ) : (
                <div className="flex min-w-0 flex-col gap-2.5">
                  {chosen.priorSteps.length > 0 ? (
                    <div
                      data-slot="chosen-prior-steps"
                      className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground [overflow-wrap:anywhere]"
                    >
                      <span className="font-semibold text-foreground">
                        Explored before custom choice:{" "}
                      </span>
                      {chosen.priorSteps
                        .map((step, i) => `Step ${i + 1}: ${step.option.label}`)
                        .join(" → ")}
                    </div>
                  ) : null}
                  <p
                    data-slot="custom-no-outcome-note"
                    className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-border border-l-4 border-l-foreground/50 bg-muted/40 px-3 py-2 text-xs leading-relaxed text-foreground"
                  >
                    {CUSTOM_OUTCOME_NOT_MODELED_TEXT}
                  </p>
                </div>
              )}

              <p
                data-slot="chosen-saved-note"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
              >
                {model.savedNote}
              </p>

              {model.allowBackAfterChoice || model.allowResetAfterChoice ? (
                <div className="flex min-w-0 flex-wrap items-center gap-2 pt-1">
                  {model.allowBackAfterChoice ? (
                    <Button
                      ref={chosenBackButtonRef}
                      type="button"
                      variant="outline"
                      data-action="chosen-back"
                      onClick={handleGoBack}
                      className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
                    >
                      Go back
                    </Button>
                  ) : null}
                  {model.allowResetAfterChoice ? (
                    <Button
                      type="button"
                      variant="secondary"
                      data-action="chosen-reset"
                      onClick={handleReset}
                      className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
                    >
                      Reset tree
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </CardContent>
          </Card>
        ) : (
          <div className="flex min-w-0 flex-col gap-3">
            {/* Current decision prompt */}
            <div
              data-slot="decision-node-header"
              className="flex min-w-0 flex-col gap-1.5"
            >
              <h2
                data-slot="decision-node-prompt"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground"
              >
                {currentNode.prompt}
              </h2>
              {currentNode.context ? (
                <p
                  data-slot="decision-node-context"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm text-muted-foreground"
                >
                  {currentNode.context}
                </p>
              ) : null}
              {currentNode.constraint ? (
                <div
                  data-slot="decision-node-constraint"
                  className="min-w-0 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-foreground [overflow-wrap:anywhere]"
                >
                  <span className="font-semibold">Constraint: </span>
                  {currentNode.constraint}
                </div>
              ) : null}
            </div>

            {/* Responsive split: options (left) + consequence preview / custom composer (right) */}
            <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
              {/* Branch option list */}
              <div
                data-slot="decision-options-panel"
                className="flex min-w-0 flex-col gap-2"
              >
                <div className="text-xs font-medium text-muted-foreground">
                  Select an option to preview authored consequences (↑ / ↓ or tap):
                </div>
                <div
                  role="group"
                  aria-label="Branch options to preview"
                  data-slot="decision-options-list"
                  className="flex min-w-0 flex-col gap-2 border-l-2 border-border pl-3"
                >
                  {currentNode.options.map((option, optIdx) => {
                    const isPreviewing =
                      activePreviewTarget.kind === "option" &&
                      activePreviewTarget.optionId === option.id;
                    return (
                      <Button
                        key={option.id}
                        ref={(el) => {
                          if (el) {
                            optionButtonRefs.current.set(option.id, el);
                          } else {
                            optionButtonRefs.current.delete(option.id);
                          }
                        }}
                        type="button"
                        variant={isPreviewing ? "secondary" : "outline"}
                        aria-pressed={isPreviewing}
                        tabIndex={isPreviewing ? 0 : -1}
                        data-option-id={option.id}
                        data-previewed={isPreviewing ? "true" : "false"}
                        onClick={() => selectPreviewOption(option, false, true)}
                        onKeyDown={(event) => handleOptionKeyDown(event, optIdx)}
                        className={cn(
                          "h-auto min-h-11 w-full min-w-0 flex-col items-stretch justify-start gap-1.5 rounded-lg border border-l-4 px-3.5 py-2.5 text-left whitespace-normal [overflow-wrap:anywhere] cursor-pointer",
                          TONE_BORDER_ACCENT[option.tone],
                          isPreviewing
                            ? "border-primary bg-secondary ring-1 ring-primary/30"
                            : "border-border bg-card hover:bg-accent/50",
                        )}
                      >
                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
                          <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground">
                            {`${optIdx + 1}. ${option.label}`}
                          </span>
                          <span className="flex min-w-0 max-w-full flex-wrap items-center gap-1">
                            {option.recommended ? (
                              <Badge variant="default" size="compact">
                                Recommended
                              </Badge>
                            ) : null}
                            {option.badge ? (
                              <Badge
                                variant={TONE_BADGE_VARIANT[option.tone]}
                                size="compact"
                              >
                                {option.badge}
                              </Badge>
                            ) : null}
                          </span>
                        </div>
                        <span className="min-w-0 text-xs font-normal leading-relaxed text-muted-foreground">
                          {option.summary}
                        </span>
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5 pt-0.5">
                          <Badge variant="muted" size="compact">
                            {`${option.consequences.length} authored ${option.consequences.length === 1 ? "consequence" : "consequences"}`}
                          </Badge>
                          <Badge variant="muted" size="compact">
                            {option.next
                              ? `Follow-up: ${option.next.options.length} branches`
                              : "Leaf path"}
                          </Badge>
                          {isPreviewing ? (
                            <Badge variant="secondary" size="compact">
                              Previewing
                            </Badge>
                          ) : null}
                        </div>
                      </Button>
                    );
                  })}

                  {model.allowCustomChoice ? (
                    <Button
                      ref={customOptionButtonRef}
                      type="button"
                      variant={
                        activePreviewTarget.kind === "custom"
                          ? "secondary"
                          : "outline"
                      }
                      aria-pressed={activePreviewTarget.kind === "custom"}
                      tabIndex={activePreviewTarget.kind === "custom" ? 0 : -1}
                      data-option-custom=""
                      data-previewed={
                        activePreviewTarget.kind === "custom" ? "true" : "false"
                      }
                      onClick={() => selectCustomPreview("textarea", true)}
                      onKeyDown={(event) =>
                        handleOptionKeyDown(event, currentNode.options.length)
                      }
                      className={cn(
                        "h-auto min-h-11 w-full min-w-0 flex-col items-stretch justify-start gap-1 rounded-lg border border-dashed px-3.5 py-2.5 text-left whitespace-normal [overflow-wrap:anywhere] cursor-pointer",
                        activePreviewTarget.kind === "custom"
                          ? "border-primary bg-secondary ring-1 ring-primary/30"
                          : "border-border bg-card hover:bg-accent/50",
                      )}
                    >
                      <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
                        <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground">
                          {model.customChoiceLabel}
                        </span>
                        <Badge variant="muted" size="compact">
                          No modeled outcomes
                        </Badge>
                      </div>
                      <span className="min-w-0 text-xs font-normal leading-relaxed text-muted-foreground">
                        {CUSTOM_CHOICE_SUMMARY}
                      </span>
                    </Button>
                  ) : null}
                </div>
              </div>

              {/* Right / bottom panel: Authored Consequence Preview OR Custom Choice Composer */}
              {activePreviewTarget.kind === "option" && previewedOption ? (
                <Card
                  ref={previewPanelRef}
                  data-slot="consequence-preview"
                  data-preview-option={previewedOption.id}
                  className="min-w-0 scroll-mt-3 gap-3 border-border bg-muted/20 py-4 shadow-none"
                >
                  <CardContent className="flex min-w-0 flex-col gap-3 px-4">
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
                      <Badge
                        variant="secondary"
                        data-slot="preview-status-badge"
                      >
                        {PREVIEW_BADGE_TEXT}
                      </Badge>
                      {previewedOption.badge ? (
                        <Badge
                          variant={TONE_BADGE_VARIANT[previewedOption.tone]}
                          size="compact"
                        >
                          {previewedOption.badge}
                        </Badge>
                      ) : null}
                    </div>

                    <div className="flex min-w-0 flex-col gap-1">
                      <h3
                        data-slot="preview-option-title"
                        className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground"
                      >
                        {`If you take: ${previewedOption.label}`}
                      </h3>
                      <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
                        Inspecting authored consequences does not record a choice.
                      </p>
                    </div>

                    <ul
                      data-slot="preview-consequences"
                      className="m-0 flex min-w-0 list-none flex-col gap-2 p-0"
                    >
                      {previewedOption.consequences.map((item, idx) => (
                        <li
                          key={`${previewedOption.id}-con-${idx}`}
                          data-consequence-tone={item.tone}
                          className={cn(
                            "flex min-w-0 flex-col gap-1 rounded-lg border border-border border-l-4 bg-card px-3 py-2",
                            TONE_BORDER_ACCENT[item.tone],
                          )}
                        >
                          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                            <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-semibold text-foreground">
                              {item.label}
                            </span>
                            <Badge
                              variant={TONE_BADGE_VARIANT[item.tone]}
                              size="compact"
                            >
                              {item.toneLabel}
                            </Badge>
                          </div>
                          <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-muted-foreground">
                            {item.detail}
                          </p>
                        </li>
                      ))}
                    </ul>

                    {previewedOption.next ? (
                      <div
                        data-slot="preview-follow-up"
                        className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-card px-3 py-2"
                      >
                        <div className="text-xs font-semibold text-foreground">
                          Next branch question
                        </div>
                        <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
                          {previewedOption.next.prompt}
                        </p>
                      </div>
                    ) : previewedOption.outcome ? (
                      <div
                        data-slot="preview-leaf-outcome"
                        className="flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-card px-3 py-2"
                      >
                        <div className="text-xs font-semibold text-foreground">
                          Authored leaf outcome
                        </div>
                        <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
                          {previewedOption.outcome}
                        </p>
                      </div>
                    ) : null}

                    <div
                      data-slot="preview-actions"
                      className="flex min-w-0 flex-wrap items-center gap-2 pt-1"
                    >
                      {previewedOption.next ? (
                        <>
                          <Button
                            type="button"
                            variant="default"
                            data-action="explore-branch"
                            onClick={() => handleExploreFollowUp(previewedOption)}
                            className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
                          >
                            Explore follow-up →
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            data-action="choose-path"
                            onClick={() => handleChooseAuthored(previewedOption)}
                            className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
                          >
                            Choose this branch
                          </Button>
                        </>
                      ) : (
                        <Button
                          type="button"
                          variant="default"
                          data-action="choose-path"
                          onClick={() => handleChooseAuthored(previewedOption)}
                          className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
                        >
                          Choose this path
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card
                  ref={previewPanelRef}
                  data-slot="custom-choice-panel"
                  className="min-w-0 scroll-mt-3 gap-3 border-border bg-muted/20 py-4 shadow-none"
                >
                  <CardContent className="flex min-w-0 flex-col gap-3 px-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <Badge
                        variant="secondary"
                        data-slot="preview-status-badge"
                      >
                        {PREVIEW_BADGE_TEXT}
                      </Badge>
                      <Badge variant="muted" size="compact">
                        Custom choice
                      </Badge>
                    </div>

                    <p
                      id={customHintId}
                      data-slot="custom-not-modeled-hint"
                      className="m-0 min-w-0 [overflow-wrap:anywhere] rounded-lg border border-border border-l-4 border-l-foreground/50 bg-card px-3 py-2 text-xs leading-relaxed text-foreground"
                    >
                      {CUSTOM_OUTCOME_NOT_MODELED_TEXT}
                    </p>

                    <div className="flex min-w-0 flex-col gap-1.5">
                      <label
                        htmlFor={customTextareaId}
                        className="min-w-0 [overflow-wrap:anywhere] text-xs font-semibold text-foreground"
                      >
                        Your choice (recorded directly in one step, nothing sent)
                      </label>
                      <Textarea
                        ref={customTextareaRef}
                        id={customTextareaId}
                        data-custom-input=""
                        value={customDraft}
                        placeholder={model.customChoicePlaceholder}
                        maxLength={MAX_CUSTOM_CHOICE_LENGTH}
                        aria-invalid={customError ? "true" : undefined}
                        aria-describedby={
                          customError
                            ? `${customHintId} ${customErrorId}`
                            : customHintId
                        }
                        onChange={(event) => {
                          setCustomDraft(event.target.value);
                          if (customError) setCustomError(null);
                        }}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            event.preventDefault();
                            selectPreviewOption(firstOption, true);
                          }
                        }}
                        className="min-h-24 w-full min-w-0 bg-card text-sm"
                      />
                      {customError ? (
                        <p
                          id={customErrorId}
                          role="alert"
                          data-slot="custom-error"
                          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-destructive"
                        >
                          {customError}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="default"
                        data-action="choose-custom"
                        onClick={handleChooseCustom}
                        className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
                      >
                        Choose custom path
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        data-action="cancel-custom"
                        onClick={() => selectPreviewOption(firstOption, true)}
                        className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
                      >
                        Back to options
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Collapsible full branch map */}
        <Collapsible
          open={mapOpen}
          onOpenChange={(nextOpen) => {
            const hadFocusInside =
              !nextOpen &&
              rootRef.current !== null &&
              Boolean(
                getActiveElementInRoot(rootRef.current)?.closest?.(
                  '[data-slot="decision-tree-map-content"]',
                ),
              );
            setMapOpen(nextOpen);
            if (hadFocusInside) {
              pendingFocusRef.current = { kind: "map-trigger" };
            }
          }}
        >
          <div className="flex min-w-0 flex-col gap-2 border-t border-border pt-3">
            <CollapsibleTrigger asChild>
              <Button
                ref={mapTriggerRef}
                type="button"
                variant="ghost"
                data-action="toggle-branch-map"
                className="h-auto min-h-11 min-w-11 max-w-full justify-between gap-2 self-start rounded-lg border border-border/70 px-3 py-2 text-left text-xs font-medium whitespace-normal [overflow-wrap:anywhere] cursor-pointer"
              >
                <span className="min-w-0">
                  {mapOpen
                    ? `Hide branch map (${model.optionCount} options · ${model.leafCount} leaf paths)`
                    : `Show branch map (${model.optionCount} options · ${model.leafCount} leaf paths)`}
                </span>
                <AgentChevron open={mapOpen} direction="down" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div
                data-slot="decision-tree-map-content"
                onKeyDown={handleMapContentKeyDown}
                className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3"
              >
                <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
                  {isChosen
                    ? "Highlighted branches show the recorded practice path."
                    : "Select any branch below to jump directly to its authored consequences."}
                </p>
                <BranchMapList
                  node={model.root}
                  ancestorOptionIds={[]}
                  activeTrailOptionIds={activeTrailSet}
                  previewOptionId={!isChosen && previewedOption ? previewedOption.id : null}
                  chosenPathSet={chosenPathSet}
                  interactive={!isChosen}
                  onJumpToOption={handleJumpFromMap}
                />
              </div>
            </CollapsibleContent>
          </div>
        </Collapsible>
      </div>
    </AgentPieceCard>
  );
}
