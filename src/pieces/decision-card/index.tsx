/**
 * DecisionCard — single-question decision piece built on shared shadcn/ui controls.
 *
 * Practice & new-daemon integration notes (per ruling 675315):
 * - This piece is local-only and performs no network requests, persistence, or live actions.
 * - For separately tracked new-daemon integration after demos, hosts bind `selectedId` from
 *   daemon decision state and handle `onSelect` asynchronously (tracking pending/error/stale
 *   question states outside this piece).
 * - Reversibility limitation: local `Undo` (`allowUndo={true}` by default) resets only local
 *   practice state. Real daemon decisions may trigger downstream work and are NOT guaranteed
 *   reversible; live hosts must pass `allowUndo={false}` unless the daemon explicitly supports
 *   withdrawal, and supply an accurate `savedNote`.
 * - Single-step shortcut limitation: number-key shortcuts (`1`–`9`) are intended for static
 *   single-question cards; live hosts that can swap questions or choices under the user should
 *   disable `enableNumberShortcuts` or enforce refocus/stale-question guards (ruling 575753).
 */
import * as React from "react";
import { cn } from "cn";
import { Button } from "../../shadcn/ui/button.tsx";
import { AgentPieceCard, Badge } from "../agent-shared/index.tsx";

export const MAX_DECISION_SHORTCUT_OPTIONS = 9;
export const DEFAULT_OPEN_BADGE_TEXT = "Open decision";
export const DEFAULT_SAVED_BADGE_TEXT = "Choice saved";
export const DEFAULT_RECOMMENDED_BADGE_TEXT = "Recommended";
export const DEFAULT_CONSTRAINT_LABEL = "Key constraint";
export const DEFAULT_CONSEQUENCE_LABEL = "Consequence";
export const DEFAULT_UNDO_LABEL = "Undo";
export const DEFAULT_PRACTICE_SAVED_NOTE =
  "Saved locally for practice. Undo resets only this card; real daemon decisions may not be reversible.";
export const DEFAULT_IRREVERSIBLE_SAVED_NOTE =
  "Choice recorded. Undo is disabled because committed decisions may not be reversible.";

export type DecisionTone = "neutral" | "positive" | "caution" | "danger";
export type DecisionShortcutScope = "document" | "card";
export type DecisionSelectSource =
  | "pointer"
  | "keyboard-option"
  | "keyboard-number";

export interface DecisionWrapPreviewRow {
  primary: string;
  secondary?: string;
}

export interface DecisionMetricBar {
  label: string;
  valueText: string;
  pct: number;
  tone?: DecisionTone;
}

export type DecisionOptionVisual =
  | {
      kind: "wrap-preview";
      caption: string;
      rows: readonly DecisionWrapPreviewRow[];
      metric?: string;
      tone?: DecisionTone;
    }
  | {
      kind: "chip-preview";
      caption: string;
      chips: readonly string[];
      metric?: string;
      tone?: DecisionTone;
    }
  | {
      kind: "overflow-preview";
      caption: string;
      visibleItems: readonly string[];
      clippedItem: string;
      boundaryLabel: string;
      metric?: string;
      tone?: DecisionTone;
    }
  | {
      kind: "metric-bars";
      caption: string;
      bars: readonly DecisionMetricBar[];
    };

export interface DecisionCardOption {
  id: string;
  label: string;
  consequence: string;
  recommendation?: string;
  recommended?: boolean;
  badge?: string;
  visual?: DecisionOptionVisual;
}

export interface DecisionCardResolvedOption {
  id: string;
  index: number;
  number: number;
  shortcutKey: string | null;
  label: string;
  consequence: string;
  recommendation?: string;
  recommended: boolean;
  badge?: string;
  visual?: DecisionOptionVisual;
}

export interface DecisionCardModel {
  question: string;
  constraint: string;
  context?: string;
  code?: string;
  blockingLabel?: string;
  ariaLabel?: string;
  options: readonly DecisionCardResolvedOption[];
  optionById: ReadonlyMap<string, DecisionCardResolvedOption>;
  recommendedOption: DecisionCardResolvedOption | null;
  allowsNumberShortcuts: boolean;
  shortcutScope: DecisionShortcutScope;
  allowUndo: boolean;
  undoLabel: string;
  savedNote: string;
  selectedId: string | null;
}

export interface DecisionCardSelectMeta {
  source: DecisionSelectSource;
}

export interface DecisionCardProps {
  question: string;
  constraint: string;
  options: readonly DecisionCardOption[];
  context?: string;
  code?: string;
  blockingLabel?: string;
  ariaLabel?: string;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (
    option: DecisionCardResolvedOption,
    meta: DecisionCardSelectMeta,
  ) => void;
  onUndo?: (option: DecisionCardResolvedOption) => void;
  allowUndo?: boolean;
  undoLabel?: string;
  savedNote?: string;
  enableNumberShortcuts?: boolean;
  shortcutScope?: DecisionShortcutScope;
  className?: string;
}

const VALID_TONES = new Set<string>(["neutral", "positive", "caution", "danger"]);
const VALID_SHORTCUT_SCOPES = new Set<string>(["document", "card"]);
const UNSAFE_TEXT_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\u2028\u2029]/;
const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable=""], [contenteditable="true" i], [contenteditable="plaintext-only" i], [role="textbox"], [role="searchbox"], [role="combobox"], [role="spinbutton"]';

const openDocumentShortcutCards = new Set<HTMLElement>();

function validateSafeText(
  value: unknown,
  field: string,
  required: boolean,
): string | undefined {
  if (value === undefined) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  if (typeof value !== "string") {
    throw new TypeError(`${field} must be a string`);
  }
  if (UNSAFE_TEXT_RE.test(value)) {
    throw new TypeError(
      `${field} must not contain control, newline, or bidi characters`,
    );
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    if (required) {
      throw new TypeError(`${field} must be a non-empty string`);
    }
    return undefined;
  }
  return trimmed;
}

function validateTone(value: unknown, field: string): DecisionTone {
  if (value === undefined) return "neutral";
  if (typeof value !== "string" || !VALID_TONES.has(value)) {
    throw new TypeError(
      `${field} must be one of "neutral", "positive", "caution", or "danger"`,
    );
  }
  return value as DecisionTone;
}

function validateVisual(
  raw: unknown,
  field: string,
): DecisionOptionVisual | undefined {
  if (raw === undefined) return undefined;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new TypeError(`${field} must be an object`);
  }
  const obj = raw as Record<string, unknown>;
  const kind = obj.kind;
  const caption = validateSafeText(obj.caption, `${field}.caption`, true)!;

  if (kind === "wrap-preview") {
    if (!Array.isArray(obj.rows) || obj.rows.length === 0) {
      throw new TypeError(`${field}.rows must be a non-empty array`);
    }
    const rows: DecisionWrapPreviewRow[] = obj.rows.map((entry, idx) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        throw new TypeError(`${field}.rows[${idx}] must be an object`);
      }
      const rowObj = entry as Record<string, unknown>;
      return {
        primary: validateSafeText(
          rowObj.primary,
          `${field}.rows[${idx}].primary`,
          true,
        )!,
        secondary: validateSafeText(
          rowObj.secondary,
          `${field}.rows[${idx}].secondary`,
          false,
        ),
      };
    });
    return {
      kind,
      caption,
      rows,
      metric: validateSafeText(obj.metric, `${field}.metric`, false),
      tone: validateTone(obj.tone, `${field}.tone`),
    };
  }

  if (kind === "chip-preview") {
    if (!Array.isArray(obj.chips) || obj.chips.length === 0) {
      throw new TypeError(`${field}.chips must be a non-empty array`);
    }
    const chips = obj.chips.map(
      (chip, idx) =>
        validateSafeText(chip, `${field}.chips[${idx}]`, true)!,
    );
    return {
      kind,
      caption,
      chips,
      metric: validateSafeText(obj.metric, `${field}.metric`, false),
      tone: validateTone(obj.tone, `${field}.tone`),
    };
  }

  if (kind === "overflow-preview") {
    if (!Array.isArray(obj.visibleItems) || obj.visibleItems.length === 0) {
      throw new TypeError(`${field}.visibleItems must be a non-empty array`);
    }
    const visibleItems = obj.visibleItems.map(
      (item, idx) =>
        validateSafeText(item, `${field}.visibleItems[${idx}]`, true)!,
    );
    return {
      kind,
      caption,
      visibleItems,
      clippedItem: validateSafeText(
        obj.clippedItem,
        `${field}.clippedItem`,
        true,
      )!,
      boundaryLabel: validateSafeText(
        obj.boundaryLabel,
        `${field}.boundaryLabel`,
        true,
      )!,
      metric: validateSafeText(obj.metric, `${field}.metric`, false),
      tone: validateTone(obj.tone, `${field}.tone`),
    };
  }

  if (kind === "metric-bars") {
    if (!Array.isArray(obj.bars) || obj.bars.length === 0) {
      throw new TypeError(`${field}.bars must be a non-empty array`);
    }
    const bars: DecisionMetricBar[] = obj.bars.map((entry, idx) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        throw new TypeError(`${field}.bars[${idx}] must be an object`);
      }
      const barObj = entry as Record<string, unknown>;
      const pct = barObj.pct;
      if (
        typeof pct !== "number" ||
        !Number.isFinite(pct) ||
        pct < 0 ||
        pct > 100
      ) {
        throw new TypeError(
          `${field}.bars[${idx}].pct must be a finite number between 0 and 100`,
        );
      }
      return {
        label: validateSafeText(barObj.label, `${field}.bars[${idx}].label`, true)!,
        valueText: validateSafeText(
          barObj.valueText,
          `${field}.bars[${idx}].valueText`,
          true,
        )!,
        pct,
        tone: validateTone(barObj.tone, `${field}.bars[${idx}].tone`),
      };
    });
    return { kind, caption, bars };
  }

  throw new TypeError(
    `${field}.kind must be "wrap-preview", "chip-preview", "overflow-preview", or "metric-bars"`,
  );
}

function validateSelectedId(
  value: unknown,
  field: string,
  optionById: ReadonlyMap<string, DecisionCardResolvedOption>,
): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = validateSafeText(value, field, true)!;
  if (!optionById.has(trimmed)) {
    throw new TypeError(`${field} "${trimmed}" does not match any option id`);
  }
  return trimmed;
}

export function formatDecisionShortcutHint(optionCount: number): string {
  if (
    typeof optionCount !== "number" ||
    !Number.isInteger(optionCount) ||
    optionCount < 2
  ) {
    throw new TypeError("optionCount must be an integer >= 2");
  }
  if (optionCount <= MAX_DECISION_SHORTCUT_OPTIONS) {
    return `Tap an option or press 1–${optionCount} to save your choice.`;
  }
  return "Tap or press Enter on an option to save your choice.";
}

export function buildDecisionCardModel(
  props: DecisionCardProps,
): DecisionCardModel {
  if (!props || typeof props !== "object" || Array.isArray(props)) {
    throw new TypeError("DecisionCard props must be an object");
  }

  const question = validateSafeText(props.question, "question", true)!;
  const constraint = validateSafeText(props.constraint, "constraint", true)!;
  const context = validateSafeText(props.context, "context", false);
  const code = validateSafeText(props.code, "code", false);
  const blockingLabel = validateSafeText(
    props.blockingLabel,
    "blockingLabel",
    false,
  );
  const ariaLabel = validateSafeText(props.ariaLabel, "ariaLabel", false);

  if (props.allowUndo !== undefined && typeof props.allowUndo !== "boolean") {
    throw new TypeError("allowUndo must be a boolean");
  }
  const allowUndo = props.allowUndo ?? true;

  if (
    props.enableNumberShortcuts !== undefined &&
    typeof props.enableNumberShortcuts !== "boolean"
  ) {
    throw new TypeError("enableNumberShortcuts must be a boolean");
  }
  const enableNumberShortcuts = props.enableNumberShortcuts ?? true;

  if (
    props.shortcutScope !== undefined &&
    (typeof props.shortcutScope !== "string" ||
      !VALID_SHORTCUT_SCOPES.has(props.shortcutScope))
  ) {
    throw new TypeError('shortcutScope must be "document" or "card"');
  }
  const shortcutScope: DecisionShortcutScope =
    props.shortcutScope ?? "document";

  const undoLabel =
    validateSafeText(props.undoLabel, "undoLabel", false) ?? DEFAULT_UNDO_LABEL;
  const savedNote =
    validateSafeText(props.savedNote, "savedNote", false) ??
    (allowUndo ? DEFAULT_PRACTICE_SAVED_NOTE : DEFAULT_IRREVERSIBLE_SAVED_NOTE);

  if (!Array.isArray(props.options) || props.options.length < 2) {
    throw new TypeError("options must be an array with at least 2 options");
  }

  const allowsNumberShortcuts =
    enableNumberShortcuts && props.options.length <= MAX_DECISION_SHORTCUT_OPTIONS;

  const optionById = new Map<string, DecisionCardResolvedOption>();
  let recommendedOption: DecisionCardResolvedOption | null = null;
  const options: DecisionCardResolvedOption[] = [];

  for (let index = 0; index < props.options.length; index++) {
    const raw = props.options[index];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new TypeError(`options[${index}] must be an object`);
    }
    const id = validateSafeText(raw.id, `options[${index}].id`, true)!;
    if (optionById.has(id)) {
      throw new TypeError(`Duplicate option id "${id}"`);
    }
    const label = validateSafeText(raw.label, `options[${index}].label`, true)!;
    const consequence = validateSafeText(
      raw.consequence,
      `options[${index}].consequence`,
      true,
    )!;
    const recommendation = validateSafeText(
      raw.recommendation,
      `options[${index}].recommendation`,
      false,
    );
    if (raw.recommended !== undefined && typeof raw.recommended !== "boolean") {
      throw new TypeError(`options[${index}].recommended must be a boolean`);
    }
    const recommended = raw.recommended ?? false;
    if (recommended && recommendedOption !== null) {
      throw new TypeError("At most one option may set recommended: true");
    }
    const badge = validateSafeText(raw.badge, `options[${index}].badge`, false);
    const visual = validateVisual(raw.visual, `options[${index}].visual`);

    const resolved: DecisionCardResolvedOption = {
      id,
      index,
      number: index + 1,
      shortcutKey: allowsNumberShortcuts ? String(index + 1) : null,
      label,
      consequence,
      recommendation,
      recommended,
      badge,
      visual,
    };
    optionById.set(id, resolved);
    options.push(resolved);
    if (recommended) {
      recommendedOption = resolved;
    }
  }

  const normalizedSelectedId =
    props.selectedId !== undefined
      ? validateSelectedId(props.selectedId, "selectedId", optionById)
      : validateSelectedId(
          props.defaultSelectedId,
          "defaultSelectedId",
          optionById,
        );

  return {
    question,
    constraint,
    context,
    code,
    blockingLabel,
    ariaLabel,
    options,
    optionById,
    recommendedOption,
    allowsNumberShortcuts,
    shortcutScope,
    allowUndo,
    undoLabel,
    savedNote,
    selectedId: normalizedSelectedId,
  };
}

export function validateDecisionCardProps(props: DecisionCardProps): void {
  buildDecisionCardModel(props);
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

function eventTargetsCard(
  event: KeyboardEvent,
  cardRoot: HTMLElement,
  doc: Document,
): boolean {
  const path =
    typeof event.composedPath === "function" ? event.composedPath() : [];
  for (const node of path) {
    if (node === cardRoot) return true;
  }
  const active = getDeepActiveElement(doc);
  return Boolean(active && cardRoot.contains(active));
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

function toneFrameClasses(tone: DecisionTone = "neutral"): string {
  switch (tone) {
    case "positive":
      return "border-emerald-700/35 bg-emerald-500/5";
    case "caution":
      return "border-amber-700/35 bg-amber-500/5";
    case "danger":
      return "border-destructive/40 bg-destructive/5";
    default:
      return "border-border bg-muted/40";
  }
}

function toneBarClasses(tone: DecisionTone = "neutral"): string {
  switch (tone) {
    case "positive":
      return "bg-emerald-700 dark:bg-emerald-400";
    case "caution":
      return "bg-amber-600 dark:bg-amber-400";
    case "danger":
      return "bg-destructive";
    default:
      return "bg-foreground/75";
  }
}

function toneStrokeClass(tone: DecisionTone = "neutral"): string {
  switch (tone) {
    case "positive":
      return "text-emerald-700 dark:text-emerald-400";
    case "caution":
      return "text-amber-700 dark:text-amber-400";
    case "danger":
      return "text-destructive";
    default:
      return "text-foreground/70";
  }
}

function OptionVisualPreview({
  visual,
}: {
  visual: DecisionOptionVisual;
}): React.ReactElement {
  if (visual.kind === "wrap-preview") {
    return (
      <span
        data-slot="option-visual"
        data-visual-kind={visual.kind}
        className={cn(
          "mt-1.5 flex w-full min-w-0 flex-col gap-1.5 rounded-md border p-2 text-xs",
          toneFrameClasses(visual.tone),
        )}
      >
        <span className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <svg
            aria-hidden="true"
            data-slot="option-visual-svg"
            viewBox="0 0 120 32"
            width={96}
            height={28}
            className={cn("h-7! w-24! shrink-0", toneStrokeClass(visual.tone))}
          >
            <rect
              x="1"
              y="2"
              width="86"
              height="28"
              rx="4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <line
              x1="8"
              y1="10"
              x2="66"
              y2="10"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="8"
              y1="17"
              x2="48"
              y2="17"
              stroke="currentColor"
              strokeOpacity="0.6"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="8"
              y1="24"
              x2="58"
              y2="24"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle
              cx="104"
              cy="16"
              r="9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M99.5 16.2 102.6 19.2 108.5 12.8"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {visual.metric ? (
            <span
              data-slot="option-visual-metric"
              className="min-w-0 [overflow-wrap:anywhere] font-mono text-[11px] font-medium text-foreground"
            >
              {visual.metric}
            </span>
          ) : null}
        </span>

        <span className="flex min-w-0 flex-col gap-1">
          {visual.rows.map((row, idx) => (
            <span
              key={idx}
              className="flex min-w-0 flex-col rounded border border-border/80 bg-background/90 px-2 py-1 leading-tight"
            >
              <span className="min-w-0 [overflow-wrap:anywhere] font-medium text-foreground">
                {row.primary}
              </span>
              {row.secondary ? (
                <span className="min-w-0 [overflow-wrap:anywhere] text-[11px] text-muted-foreground">
                  {row.secondary}
                </span>
              ) : null}
            </span>
          ))}
        </span>

        <span
          data-slot="option-visual-caption"
          className="min-w-0 [overflow-wrap:anywhere] text-[11px] text-muted-foreground"
        >
          {visual.caption}
        </span>
      </span>
    );
  }

  if (visual.kind === "chip-preview") {
    return (
      <span
        data-slot="option-visual"
        data-visual-kind={visual.kind}
        className={cn(
          "mt-1.5 flex w-full min-w-0 flex-col gap-1.5 rounded-md border p-2 text-xs",
          toneFrameClasses(visual.tone),
        )}
      >
        <span className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <svg
            aria-hidden="true"
            data-slot="option-visual-svg"
            viewBox="0 0 120 32"
            width={96}
            height={28}
            className={cn("h-7! w-24! shrink-0", toneStrokeClass(visual.tone))}
          >
            <rect
              x="1"
              y="6"
              width="28"
              height="20"
              rx="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <rect
              x="34"
              y="6"
              width="28"
              height="20"
              rx="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <rect
              x="67"
              y="6"
              width="28"
              height="20"
              rx="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle
              cx="107"
              cy="13"
              r="4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M107 17.5V25M107 22H112"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          {visual.metric ? (
            <span
              data-slot="option-visual-metric"
              className="min-w-0 [overflow-wrap:anywhere] font-mono text-[11px] font-medium text-foreground"
            >
              {visual.metric}
            </span>
          ) : null}
        </span>

        <span className="flex min-w-0 flex-wrap items-center gap-1.5">
          {visual.chips.map((chip, idx) => (
            <span
              key={idx}
              className="inline-flex min-w-0 max-w-full items-center rounded-full border border-border bg-background/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground [overflow-wrap:anywhere]"
            >
              {chip}
            </span>
          ))}
        </span>

        <span
          data-slot="option-visual-caption"
          className="min-w-0 [overflow-wrap:anywhere] text-[11px] text-muted-foreground"
        >
          {visual.caption}
        </span>
      </span>
    );
  }

  if (visual.kind === "overflow-preview") {
    return (
      <span
        data-slot="option-visual"
        data-visual-kind={visual.kind}
        className={cn(
          "mt-1.5 flex w-full min-w-0 flex-col gap-1.5 rounded-md border p-2 text-xs",
          toneFrameClasses(visual.tone),
        )}
      >
        <span className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <svg
            aria-hidden="true"
            data-slot="option-visual-svg"
            viewBox="0 0 120 32"
            width={96}
            height={28}
            className={cn("h-7! w-24! shrink-0", toneStrokeClass(visual.tone))}
          >
            <rect
              x="1"
              y="4"
              width="76"
              height="24"
              rx="4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <rect
              x="7"
              y="10"
              width="28"
              height="12"
              rx="2"
              fill="currentColor"
              fillOpacity="0.18"
            />
            <rect
              x="40"
              y="10"
              width="28"
              height="12"
              rx="2"
              fill="currentColor"
              fillOpacity="0.18"
            />
            <line
              x1="77"
              y1="1"
              x2="77"
              y2="31"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeDasharray="3 2"
            />
            <rect
              x="83"
              y="10"
              width="24"
              height="12"
              rx="2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeDasharray="2 2"
            />
            <path
              d="M111 16H118M115 12.5 118.5 16 115 19.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {visual.metric ? (
            <span
              data-slot="option-visual-metric"
              className="min-w-0 [overflow-wrap:anywhere] font-mono text-[11px] font-medium text-foreground"
            >
              {visual.metric}
            </span>
          ) : null}
        </span>

        <span className="flex min-w-0 flex-wrap items-center gap-1.5">
          {visual.visibleItems.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex min-w-0 max-w-full items-center rounded border border-border bg-background/90 px-2 py-0.5 text-[11px] font-medium text-foreground [overflow-wrap:anywhere]"
            >
              {item}
            </span>
          ))}
          <span className="inline-flex min-w-0 max-w-full items-center border-l-2 border-dashed border-destructive pl-1.5 text-[11px] font-medium text-destructive [overflow-wrap:anywhere]">
            {visual.boundaryLabel}: {visual.clippedItem}
          </span>
        </span>

        <span
          data-slot="option-visual-caption"
          className="min-w-0 [overflow-wrap:anywhere] text-[11px] text-muted-foreground"
        >
          {visual.caption}
        </span>
      </span>
    );
  }

  return (
    <span
      data-slot="option-visual"
      data-visual-kind={visual.kind}
      className="mt-1.5 flex w-full min-w-0 flex-col gap-1.5 rounded-md border border-border bg-muted/40 p-2 text-xs"
    >
      <span className="flex min-w-0 flex-col gap-1.5">
        {visual.bars.map((bar, idx) => (
          <span key={idx} className="flex min-w-0 flex-col gap-0.5">
            <span className="flex min-w-0 items-baseline justify-between gap-2 text-[11px]">
              <span className="min-w-0 [overflow-wrap:anywhere] font-medium text-foreground">
                {bar.label}
              </span>
              <span className="shrink-0 font-mono text-muted-foreground">
                {bar.valueText}
              </span>
            </span>
            <span className="block h-1.5 w-full overflow-hidden rounded-full bg-border/80">
              <span
                className={cn("block h-full rounded-full", toneBarClasses(bar.tone))}
                style={{ width: `${bar.pct}%` }}
              />
            </span>
          </span>
        ))}
      </span>
      <span
        data-slot="option-visual-caption"
        className="min-w-0 [overflow-wrap:anywhere] text-[11px] text-muted-foreground"
      >
        {visual.caption}
      </span>
    </span>
  );
}

type PendingFocusTarget =
  | { kind: "undo" }
  | { kind: "saved-heading" }
  | { kind: "option"; id: string };

export function DecisionCard(props: DecisionCardProps): React.ReactElement {
  const model = buildDecisionCardModel(props);
  const { onSelect, onUndo, className } = props;
  const isControlled = props.selectedId !== undefined;

  const [uncontrolledSelectedId, setUncontrolledSelectedId] = React.useState<
    string | null
  >(() => model.selectedId);
  const [announcement, setAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const undoButtonRef = React.useRef<HTMLButtonElement | null>(null);
  const savedHeadingRef = React.useRef<HTMLHeadingElement | null>(null);
  const optionButtonRefs = React.useRef<Map<string, HTMLButtonElement>>(
    new Map(),
  );
  const pendingFocusRef = React.useRef<PendingFocusTarget | null>(null);
  const nextClickSourceRef = React.useRef<DecisionSelectSource>("pointer");

  const headingId = React.useId();
  const savedHeadingId = React.useId();

  const rawSelectedId = isControlled ? model.selectedId : uncontrolledSelectedId;
  const selectedOption =
    rawSelectedId !== null ? (model.optionById.get(rawSelectedId) ?? null) : null;
  const activeSelectedId = selectedOption?.id ?? null;

  const commitOption = React.useCallback(
    (option: DecisionCardResolvedOption, source: DecisionSelectSource) => {
      pendingFocusRef.current = model.allowUndo
        ? { kind: "undo" }
        : { kind: "saved-heading" };
      setAnnouncement(`Saved choice: Option ${option.number}, ${option.label}.`);
      if (!isControlled) {
        setUncontrolledSelectedId(option.id);
      }
      onSelect?.(option, { source });
    },
    [isControlled, model.allowUndo, onSelect],
  );

  const commitUndo = React.useCallback(
    (option: DecisionCardResolvedOption) => {
      if (!model.allowUndo) return;
      pendingFocusRef.current = { kind: "option", id: option.id };
      setAnnouncement(`Undid choice: ${option.label}. Choose an option.`);
      if (!isControlled) {
        setUncontrolledSelectedId(null);
      }
      onUndo?.(option);
    },
    [isControlled, model.allowUndo, onUndo],
  );

  React.useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;

    if (pending.kind === "undo" && activeSelectedId !== null) {
      pendingFocusRef.current = null;
      const btn = undoButtonRef.current;
      if (btn) {
        btn.focus({ preventScroll: true });
        ensureInViewport(btn);
      }
      return;
    }

    if (pending.kind === "saved-heading" && activeSelectedId !== null) {
      pendingFocusRef.current = null;
      const heading = savedHeadingRef.current;
      if (heading) {
        heading.focus({ preventScroll: true });
        ensureInViewport(heading);
      }
      return;
    }

    if (pending.kind === "option" && activeSelectedId === null) {
      pendingFocusRef.current = null;
      const target =
        optionButtonRefs.current.get(pending.id) ??
        optionButtonRefs.current.get(model.options[0]!.id) ??
        null;
      if (target) {
        target.focus({ preventScroll: true });
        ensureInViewport(target);
      }
    }
  }, [activeSelectedId, model.allowUndo, model.options]);

  React.useEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;
    if (activeSelectedId !== null || !model.allowsNumberShortcuts) return;

    const doc = rootEl.ownerDocument ?? document;
    const isDocumentScope = model.shortcutScope === "document";
    if (isDocumentScope) {
      openDocumentShortcutCards.add(rootEl);
    }

    const handleKeyDown = (event: Event) => {
      const keyEvent = event as KeyboardEvent;
      if (
        keyEvent.defaultPrevented ||
        keyEvent.repeat ||
        keyEvent.isComposing ||
        keyEvent.keyCode === 229 ||
        keyEvent.ctrlKey ||
        keyEvent.metaKey ||
        keyEvent.altKey
      ) {
        return;
      }

      if (!/^[1-9]$/.test(keyEvent.key)) return;
      const optionIndex = Number(keyEvent.key) - 1;
      const targetOption = model.options[optionIndex];
      if (!targetOption) return;

      if (isEditableEvent(keyEvent, doc)) return;

      if (isDocumentScope) {
        const inThisCard = eventTargetsCard(keyEvent, rootEl, doc);
        if (!inThisCard) {
          for (const otherCard of openDocumentShortcutCards) {
            if (otherCard !== rootEl && eventTargetsCard(keyEvent, otherCard, doc)) {
              return;
            }
          }
          if (openDocumentShortcutCards.size > 1) {
            return;
          }
        }
      }

      keyEvent.preventDefault();
      commitOption(targetOption, "keyboard-number");
    };

    const target: EventTarget = isDocumentScope ? doc : rootEl;
    target.addEventListener("keydown", handleKeyDown);
    return () => {
      target.removeEventListener("keydown", handleKeyDown);
      if (isDocumentScope) {
        openDocumentShortcutCards.delete(rootEl);
      }
    };
  }, [
    activeSelectedId,
    commitOption,
    model.allowsNumberShortcuts,
    model.options,
    model.shortcutScope,
  ]);

  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      nextClickSourceRef.current = "keyboard-option";
      return;
    }

    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % model.options.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + model.options.length) % model.options.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = model.options.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextOption = model.options[nextIndex];
      if (nextOption) {
        optionButtonRefs.current.get(nextOption.id)?.focus();
      }
    }
  };

  const handleUndoKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.repeat && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
    }
  };

  const stateBadgeText = selectedOption
    ? DEFAULT_SAVED_BADGE_TEXT
    : DEFAULT_OPEN_BADGE_TEXT;

  return (
    <div
      ref={rootRef}
      data-decision-card-root=""
      data-decision-state={selectedOption ? "saved" : "open"}
      data-selected-option-id={selectedOption?.id ?? ""}
      className={cn("min-w-0 max-w-full", className)}
    >
      <AgentPieceCard
        piece="decision-card"
        title={model.question}
        description={model.context}
        ariaLabel={model.ariaLabel}
        contentClassName="flex flex-col gap-3 px-4 sm:px-6"
      >
        <div
          data-slot="decision-meta"
          className="flex min-w-0 flex-wrap items-center gap-1.5"
        >
          {model.code ? (
            <Badge variant="outline" size="compact" data-slot="decision-code">
              {model.code}
            </Badge>
          ) : null}
          <Badge
            variant={selectedOption ? "default" : "secondary"}
            size="compact"
            data-slot="decision-state-badge"
          >
            {stateBadgeText}
          </Badge>
          {model.blockingLabel ? (
            <Badge
              variant="destructive"
              size="compact"
              data-slot="decision-blocking"
            >
              {model.blockingLabel}
            </Badge>
          ) : null}
        </div>

        <div
          data-slot="decision-constraint"
          className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-foreground/15 bg-muted/50 px-3 py-2"
        >
          <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            {DEFAULT_CONSTRAINT_LABEL}
          </span>
          <p className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-medium leading-snug text-foreground">
            {model.constraint}
          </p>
        </div>

        {selectedOption ? (
          <section
            role="region"
            aria-labelledby={savedHeadingId}
            data-slot="decision-saved"
            data-saved-option-id={selectedOption.id}
            className="flex min-w-0 flex-col gap-3 rounded-lg border border-primary/30 bg-muted/30 p-3.5"
          >
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span
                    data-slot="saved-option-number"
                    className="inline-flex size-6 shrink-0 items-center justify-center rounded border border-primary bg-primary font-mono text-xs font-semibold text-primary-foreground"
                  >
                    {selectedOption.number}
                  </span>
                  <h3
                    id={savedHeadingId}
                    ref={savedHeadingRef}
                    tabIndex={model.allowUndo ? undefined : -1}
                    data-slot="saved-option-label"
                    className="m-0 min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {selectedOption.label}
                  </h3>
                  {selectedOption.recommended ? (
                    <Badge variant="secondary" size="compact">
                      {DEFAULT_RECOMMENDED_BADGE_TEXT}
                    </Badge>
                  ) : null}
                  {selectedOption.badge ? (
                    <Badge variant="outline" size="compact">
                      {selectedOption.badge}
                    </Badge>
                  ) : null}
                </div>
                <p
                  data-slot="saved-option-consequence"
                  className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs leading-relaxed text-foreground"
                >
                  <span className="font-semibold">
                    {DEFAULT_CONSEQUENCE_LABEL}:{" "}
                  </span>
                  {selectedOption.consequence}
                </p>
              </div>

              {model.allowUndo ? (
                <Button
                  ref={undoButtonRef}
                  type="button"
                  variant="outline"
                  data-slot="decision-undo"
                  data-decision-undo=""
                  onKeyDown={handleUndoKeyDown}
                  onClick={() => commitUndo(selectedOption)}
                  className="h-auto min-h-11 min-w-11 shrink-0 cursor-pointer whitespace-normal px-3.5 py-2"
                >
                  {model.undoLabel}
                </Button>
              ) : null}
            </div>

            {selectedOption.visual ? (
              <OptionVisualPreview visual={selectedOption.visual} />
            ) : null}

            <p
              data-slot="decision-saved-note"
              className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
            >
              {model.savedNote}
            </p>
          </section>
        ) : (
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
              <p
                id={headingId}
                data-slot="decision-shortcut-hint"
                className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
              >
                {model.allowsNumberShortcuts
                  ? formatDecisionShortcutHint(model.options.length)
                  : "Tap or press Enter on an option to save your choice."}
              </p>
              {model.recommendedOption ? (
                <span
                  data-slot="decision-recommendation-summary"
                  className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-foreground"
                >
                  {DEFAULT_RECOMMENDED_BADGE_TEXT}: Option{" "}
                  {model.recommendedOption.number}
                </span>
              ) : null}
            </div>

            <div
              role="group"
              aria-labelledby={headingId}
              data-slot="decision-options"
              className={cn(
                "grid min-w-0 grid-cols-1 gap-2.5",
                model.options.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2",
              )}
            >
              {model.options.map((option, index) => (
                <Button
                  key={option.id}
                  ref={(node) => {
                    if (node) {
                      optionButtonRefs.current.set(option.id, node);
                    } else {
                      optionButtonRefs.current.delete(option.id);
                    }
                  }}
                  type="button"
                  variant="outline"
                  data-slot="decision-option"
                  data-option-id={option.id}
                  data-option-number={String(option.number)}
                  data-recommended={option.recommended ? "true" : "false"}
                  aria-keyshortcuts={option.shortcutKey ?? undefined}
                  onPointerDown={() => {
                    nextClickSourceRef.current = "pointer";
                  }}
                  onKeyDown={(event) => handleOptionKeyDown(event, index)}
                  onClick={() => {
                    const source = nextClickSourceRef.current;
                    nextClickSourceRef.current = "pointer";
                    commitOption(option, source);
                  }}
                  className={cn(
                    "flex h-auto min-h-11 min-w-11 w-full cursor-pointer flex-col items-stretch justify-between gap-2 whitespace-normal rounded-lg p-3 text-left font-normal [overflow-wrap:anywhere] hover:border-foreground/40",
                    option.recommended &&
                      "border-primary/50 bg-primary/[0.03] hover:bg-accent/70",
                  )}
                >
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <span className="flex min-w-0 items-start gap-2">
                      <span
                        data-slot="option-number"
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold",
                          option.recommended
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-muted text-foreground",
                        )}
                      >
                        {option.number}
                      </span>
                      <span className="sr-only">Option {option.number}: </span>
                      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                        <span
                          data-slot="option-label"
                          className="min-w-0 [overflow-wrap:anywhere] text-sm font-semibold leading-snug text-foreground"
                        >
                          {option.label}
                        </span>
                        {option.recommended ? (
                          <Badge variant="default" size="compact">
                            {DEFAULT_RECOMMENDED_BADGE_TEXT}
                          </Badge>
                        ) : null}
                        {option.badge ? (
                          <Badge variant="secondary" size="compact">
                            {option.badge}
                          </Badge>
                        ) : null}
                      </span>
                    </span>

                    {option.recommendation ? (
                      <span
                        data-slot="option-recommendation"
                        className="block min-w-0 [overflow-wrap:anywhere] text-xs font-medium leading-snug text-foreground"
                      >
                        {option.recommendation}
                      </span>
                    ) : null}

                    <span
                      data-slot="option-consequence"
                      className="block min-w-0 [overflow-wrap:anywhere] text-xs leading-snug text-muted-foreground"
                    >
                      <span className="font-semibold text-foreground">
                        {DEFAULT_CONSEQUENCE_LABEL}:{" "}
                      </span>
                      {option.consequence}
                    </span>
                  </span>

                  {option.visual ? (
                    <OptionVisualPreview visual={option.visual} />
                  ) : null}
                </Button>
              ))}
            </div>
          </div>
        )}

        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          data-slot="decision-status"
          className="sr-only"
        >
          {announcement}
        </div>
      </AgentPieceCard>
    </div>
  );
}
