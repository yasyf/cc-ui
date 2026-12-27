import {
  MAX_DIGIT_FOCUS_CHOICES,
  allowsDigitFocus,
  canActivatePick,
  canActivateVisibleChoice,
  createPickState,
  filterChoices,
  getFocusedChoice,
  getVisibleChoices,
  isChooserOpen,
  reducePick,
  shortcutHintForIndex,
  validateChoices,
} from "./core.js";

export {
  MAX_DIGIT_FOCUS_CHOICES,
  allowsDigitFocus,
  canActivatePick,
  createPickState,
  filterChoices,
  getFocusedChoice,
  getVisibleChoices,
  isChooserOpen,
  reducePick,
  shortcutHintForIndex,
  validateChoices,
};

const STYLE_ID = "cc-answer-pick-styles";

const STYLES = String.raw`
.cc-ap {
  --ap-bg: var(--cc-ap-bg, var(--cc-bg, #f7f8f6));
  --ap-paper: var(--cc-ap-paper, var(--cc-paper, #ffffff));
  --ap-panel: var(--cc-ap-panel, var(--cc-panel, #f3f5f1));
  --ap-ink: var(--cc-ap-ink, var(--cc-ink, #1d2420));
  --ap-ink-2: var(--cc-ap-ink-2, var(--cc-ink-2, #424e46));
  --ap-muted: var(--cc-ap-muted, var(--cc-muted, #66706a));
  --ap-line: var(--cc-ap-line, var(--cc-line, #dfe4de));
  --ap-accent: var(--cc-ap-accent, var(--cc-accent, #266b5c));
  --ap-accent-soft: var(--cc-ap-accent-soft, var(--cc-accent-soft, #eaf3ee));
  --ap-good: var(--cc-ap-good, var(--cc-good, #246b4d));
  --ap-good-soft: var(--cc-ap-good-soft, var(--cc-good-soft, #e9f5ee));
  --ap-warn: var(--cc-ap-warn, var(--cc-warn, #a66a1d));
  --ap-warn-soft: var(--cc-ap-warn-soft, var(--cc-warn-soft, #fcf4e6));
  --ap-bad: var(--cc-ap-bad, var(--cc-bad, #b23f2c));
  --ap-bad-soft: var(--cc-ap-bad-soft, var(--cc-bad-soft, #fdf0ec));
  --ap-font: var(--cc-ap-font, var(--cc-font, -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif));
  --ap-mono: var(--cc-ap-mono, var(--cc-mono, ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace));
  --ap-radius: 14px;
  display: grid;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
  color: var(--ap-ink);
  font: 14px/1.5 var(--ap-font);
  box-sizing: border-box;
}
.cc-ap *, .cc-ap *::before, .cc-ap *::after { box-sizing: border-box; }
.cc-ap [hidden] { display: none !important; }
.cc-ap button, .cc-ap input { font: inherit; color: inherit; }
.cc-ap button { cursor: pointer; touch-action: manipulation; }
.cc-ap button:disabled { opacity: 0.48; cursor: not-allowed; }
.cc-ap :focus-visible {
  outline: 2.5px solid var(--ap-accent);
  outline-offset: 2px;
}

.cc-ap-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border: 1px solid color-mix(in srgb, var(--ap-warn) 35%, var(--ap-line));
  border-radius: 10px;
  background: var(--ap-warn-soft);
  color: var(--ap-ink);
  font-size: 13px;
}
.cc-ap-notice-btn {
  min-height: 36px;
  padding: 4px 12px;
  border: 1px solid var(--ap-line);
  border-radius: 8px;
  background: var(--ap-paper);
  font-size: 12.5px;
  font-weight: 550;
}

.cc-ap-status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 14px 16px;
  border-radius: var(--ap-radius);
  border: 1px solid var(--ap-line);
  background: var(--ap-paper);
}
.cc-ap-status.is-recorded {
  border-color: color-mix(in srgb, var(--ap-good) 38%, var(--ap-line));
  background: var(--ap-good-soft);
}
.cc-ap-status.is-pending {
  border-color: color-mix(in srgb, var(--ap-warn) 38%, var(--ap-line));
  background: var(--ap-warn-soft);
}
.cc-ap-status.is-error {
  border-color: color-mix(in srgb, var(--ap-bad) 42%, var(--ap-line));
  background: var(--ap-bad-soft);
}
.cc-ap-list > .cc-ap-status.is-error {
  min-width: 0;
  max-width: 100%;
  scroll-margin: 8px;
}
.cc-ap-status-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.cc-ap-status-head {
  font-weight: 650;
  color: var(--ap-ink);
  overflow-wrap: anywhere;
}
.cc-ap-status.is-recorded .cc-ap-status-head { color: var(--ap-good); }
.cc-ap-status.is-pending .cc-ap-status-head { color: var(--ap-warn); }
.cc-ap-status.is-error .cc-ap-status-head { color: var(--ap-bad); }
.cc-ap-status-detail {
  font-size: 13px;
  color: var(--ap-ink-2);
  overflow-wrap: anywhere;
}
.cc-ap-status-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.cc-ap-sec-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 8px 14px;
  border: 1px solid var(--ap-line);
  border-radius: 10px;
  background: var(--ap-paper);
  color: var(--ap-ink);
  font-weight: 550;
  font-size: 13.5px;
}
.cc-ap-sec-btn:hover:not(:disabled) {
  border-color: var(--ap-accent);
  color: var(--ap-accent);
}

.cc-ap-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}
.cc-ap-filter-wrap {
  flex: 1 1 220px;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 12px;
  border: 1px solid var(--ap-line);
  border-radius: 10px;
  background: var(--ap-paper);
  min-width: 0;
}
.cc-ap-filter-wrap:focus-within {
  border-color: var(--ap-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ap-accent) 18%, transparent);
}
.cc-ap-filter-slash {
  color: var(--ap-muted);
  font: 600 12px/1 var(--ap-mono);
  flex: 0 0 auto;
}
.cc-ap-filter-input {
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
  border: 0;
  background: transparent;
  padding: 9px 0;
  font-size: 16px;
  line-height: 1.3;
}
.cc-ap-filter-input:focus { outline: none; }
.cc-ap-count {
  font: 550 12px/1.2 var(--ap-mono);
  color: var(--ap-muted);
  white-space: nowrap;
}
.cc-ap-hint-note {
  font-size: 12.5px;
  color: var(--ap-muted);
  margin: 0;
}

.cc-ap-body {
  display: grid;
  gap: 14px;
  min-width: 0;
}
@media (min-width: 900px) {
  .cc-ap-body.has-preview {
    grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.95fr);
    align-items: start;
  }
  .cc-ap-preview {
    position: sticky;
    top: 14px;
  }
}

.cc-ap-list {
  display: grid;
  gap: 6px;
  min-width: 0;
  max-width: 100%;
}
.cc-ap-group {
  margin: 8px 2px 2px;
  font-size: 11.5px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--ap-muted);
}
.cc-ap-group:first-child { margin-top: 0; }

.cc-ap-opt-row {
  display: flex;
  align-items: stretch;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
}
.cc-ap-opt-row .cc-ap-opt {
  flex: 1 1 220px;
  width: auto;
}
.cc-ap .cc-ap-opt-pick {
  flex: 0 0 auto;
  align-self: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 9px 14px;
  border: 1px solid color-mix(in srgb, var(--ap-accent) 45%, var(--ap-line));
  border-radius: 10px;
  background: var(--ap-paper);
  color: var(--ap-accent);
  font-weight: 650;
  font-size: 13.5px;
  line-height: 1.25;
  text-align: center;
  max-width: 100%;
  overflow-wrap: anywhere;
  scroll-margin: 8px;
}
.cc-ap .cc-ap-opt-pick:hover:not(:disabled) {
  border-color: var(--ap-accent);
  background: var(--ap-accent);
  color: #ffffff;
}
.cc-ap .cc-ap-opt-pick:disabled {
  background: var(--ap-panel);
  border-color: var(--ap-line);
  color: var(--ap-muted);
  opacity: 1;
}

.cc-ap-opt {
  display: grid;
  gap: 4px;
  width: 100%;
  min-height: 44px;
  padding: 11px 14px;
  border: 1px solid var(--ap-line);
  border-radius: 11px;
  background: var(--ap-paper);
  text-align: left;
  cursor: pointer;
  touch-action: manipulation;
  transition: border-color 120ms ease, background-color 120ms ease;
  min-width: 0;
  scroll-margin-bottom: var(--ap-bar-clear, 0px);
}
.cc-ap-opt:hover {
  border-color: color-mix(in srgb, var(--ap-accent) 55%, var(--ap-line));
}
.cc-ap-opt.is-focused {
  border-color: var(--ap-accent);
  background: var(--ap-accent-soft);
  box-shadow: inset 3px 0 0 var(--ap-accent);
}
.cc-ap-opt.is-recorded {
  border-color: color-mix(in srgb, var(--ap-good) 55%, var(--ap-line));
}
.cc-ap-opt.is-struck {
  background: var(--ap-panel);
  border-style: dashed;
}
.cc-ap-opt.is-struck.is-focused {
  background: var(--ap-accent-soft);
  border-style: solid;
}
.cc-ap-opt-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}
.cc-ap-opt-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex-wrap: wrap;
}
.cc-ap-opt-label {
  font-weight: 600;
  color: var(--ap-ink);
  overflow-wrap: anywhere;
}
.cc-ap-opt.is-struck .cc-ap-opt-label {
  color: var(--ap-ink-2);
}
.cc-ap-opt-badges {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.cc-ap-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.3;
  background: var(--ap-panel);
  color: var(--ap-ink-2);
}
.cc-ap-badge.tone-accent { background: var(--ap-accent-soft); color: var(--ap-accent); }
.cc-ap-badge.tone-good { background: var(--ap-good-soft); color: var(--ap-good); }
.cc-ap-badge.tone-warn { background: var(--ap-warn-soft); color: var(--ap-warn); }
.cc-ap-badge.tone-bad { background: var(--ap-bad-soft); color: var(--ap-bad); }
.cc-ap-badge.tone-muted { background: var(--ap-panel); color: var(--ap-muted); }

.cc-ap-kbd {
  display: inline-grid;
  place-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border: 1px solid var(--ap-line);
  border-radius: 5px;
  background: var(--ap-paper);
  color: var(--ap-muted);
  font: 600 11px/1 var(--ap-mono);
  white-space: nowrap;
}
.cc-ap-opt-summary {
  font-size: 13px;
  color: var(--ap-ink-2);
  overflow-wrap: anywhere;
}
.cc-ap-opt-cost {
  font-size: 12.5px;
  color: var(--ap-muted);
  overflow-wrap: anywhere;
}
.cc-ap-opt-struck {
  font-size: 12px;
  color: var(--ap-warn);
  overflow-wrap: anywhere;
}

.cc-ap-empty {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding: 16px;
  border: 1px dashed var(--ap-line);
  border-radius: var(--ap-radius);
  background: var(--ap-paper);
  color: var(--ap-ink-2);
}

.cc-ap-preview {
  display: grid;
  gap: 8px;
  padding: 16px;
  border: 1px solid var(--ap-line);
  border-radius: var(--ap-radius);
  background: var(--ap-paper);
  min-width: 0;
}
.cc-ap-preview-eyebrow {
  font-size: 11.5px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--ap-muted);
}
.cc-ap-preview-title {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.cc-ap-preview-text {
  margin: 0;
  font-size: 13.5px;
  color: var(--ap-ink-2);
  overflow-wrap: anywhere;
}
.cc-ap-preview-cost {
  margin: 0;
  font-size: 12.5px;
  color: var(--ap-muted);
  overflow-wrap: anywhere;
}
.cc-ap-preview-struck {
  margin: 0;
  padding: 8px 10px;
  border-radius: 8px;
  background: var(--ap-warn-soft);
  color: var(--ap-warn);
  font-size: 12.5px;
  overflow-wrap: anywhere;
}

.cc-ap-bar-slot {
  position: sticky;
  bottom: 8px;
  z-index: 8;
}
.cc-ap-bar-slot.is-static {
  position: static;
}
.cc-ap-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
  padding: 11px 14px;
  border: 1px solid color-mix(in srgb, var(--ap-accent) 28%, var(--ap-line));
  border-radius: var(--ap-radius);
  background: color-mix(in srgb, var(--ap-paper) 97%, var(--ap-bg));
  box-shadow: 0 4px 18px rgba(20, 36, 28, 0.1);
  min-width: 0;
}
.cc-ap-bar-meta {
  display: grid;
  gap: 2px;
  min-width: 0;
  flex: 1 1 200px;
}
.cc-ap-bar-target {
  font-size: 13px;
  color: var(--ap-ink-2);
  overflow-wrap: anywhere;
}
.cc-ap-bar-hint {
  font-size: 12px;
  color: var(--ap-muted);
}
.cc-ap-bar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  max-width: 100%;
}
.cc-ap .cc-ap-commit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 10px 18px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: var(--ap-accent);
  color: #ffffff;
  font-weight: 650;
  font-size: 14px;
  line-height: 1.25;
  text-align: center;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.cc-ap .cc-ap-commit:hover:not(:disabled) {
  background: color-mix(in srgb, var(--ap-accent) 88%, #000000);
}
.cc-ap .cc-ap-commit:disabled {
  background: var(--ap-panel);
  border-color: var(--ap-line);
  color: var(--ap-muted);
  opacity: 1;
}
.cc-ap .cc-ap-commit .cc-ap-kbd {
  border-color: rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
}

@media (max-width: 640px) {
  .cc-ap-opt-row {
    flex-direction: column;
    gap: 6px;
  }
  .cc-ap-opt-row .cc-ap-opt {
    flex: 0 0 auto;
    width: 100%;
  }
  .cc-ap .cc-ap-opt-pick {
    width: 100%;
  }
  .cc-ap-bar {
    padding: 10px 12px;
  }
  .cc-ap-bar-actions {
    width: 100%;
  }
  .cc-ap-commit {
    width: 100%;
  }
  .cc-ap-kbd-desktop {
    display: none;
  }
}
`;

function ensureStyles(host) {
  const root = host.getRootNode ? host.getRootNode() : document;
  const target = root instanceof ShadowRoot ? root : document.head;
  if (!target) return;
  if (root instanceof ShadowRoot) {
    if (root.querySelector(`style[data-cc-style="${STYLE_ID}"]`)) return;
  } else if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  if (!(root instanceof ShadowRoot)) style.id = STYLE_ID;
  style.dataset.ccStyle = STYLE_ID;
  style.textContent = STYLES;
  target.appendChild(style);
}

const DEFAULT_COPY = {
  listLabel: "Choices",
  filterPlaceholder: "Filter choices by label...",
  filterAriaLabel: "Filter choices by label",
  clearFilterLabel: "Clear filter",
  emptyFilterText: (q) => `No choice matches "${q}".`,
  countText: (shown, total) => `${shown} of ${total}`,
  pickButtonText: (choice, recordState) =>
    recordState.status === "recorded" ? `Change to "${choice.label}"` : `Pick "${choice.label}"`,
  alreadyRecordedButtonText: (choice) => `Already recorded: "${choice.label}"`,
  noSelectionButtonText: "Select a choice to pick",
  pendingText: (_id, label) => `Recording "${label}"...`,
  recordedHeading: (_id, label) => `Recorded: "${label}"`,
  errorHeading: (message) => message,
  undoLabel: "Undo",
  changeLabel: "Change",
  cancelChangeLabel: "Keep current",
  dismissNoticeLabel: "Dismiss",
  ignoredDigitText: (digits, count) =>
    `Typed ${digits.join(", then ")}: nothing picked. Digits are disabled for ${count} choices; choose by label.`,
  focusHintNote: (count, digitFocusAllowed) =>
    digitFocusAllowed
      ? "Arrow keys or 1-" + count + " focus only; activate the labeled Pick button to choose."
      : `${count} choices: no digit shortcuts. Use arrow keys, filter, or tap a choice, then activate the labeled Pick button.`,
  recordedBadge: "Recorded",
  struckPrefix: "Tradeoff:",
  previewHeading: "Focused choice",
  barAriaLabel: "Pick action",
  barTargetText: (choice) => `Focused: ${choice.label}`,
  barPendingHint: "Waiting for confirmation before allowing another pick.",
  barSameRecordedHint: "Focus another choice to propose a change.",
  barExploreHint: "Exploring never commits. Activate the button to confirm this exact choice.",
  barNoSelectionHint: "Adjust or clear the filter to focus a choice.",
  enterKeyHint: "Enter",
};

function resolveCopy(overrides) {
  return { ...DEFAULT_COPY, ...(overrides || {}) };
}

const mountedRoots = new WeakSet();
const eventOrigins = new WeakMap();
const shortcutTargetRoots = new WeakMap();
const OUTSIDE_EDITOR_SELECTOR =
  "input, textarea, select, [contenteditable=''], [contenteditable='true' i], [contenteditable='plaintext-only' i], [role='textbox']";
const OUTSIDE_INTERACTIVE_SELECTOR = "button, a, summary, [role='tab'], [role='menuitem'], [role='option']";
const OUTSIDE_TAB_SELECTOR = "[role='tab']";
const OUTSIDE_DIGIT_EXCLUDED_SELECTOR = "button, a[href]";

function isEditableTarget(el) {
  if (!el || !(el instanceof Element)) return false;
  return Boolean(el.closest("input, textarea, select, [contenteditable='true']"));
}

function isOutsideEditorTarget(el) {
  if (!el || !(el instanceof Element)) return false;
  return Boolean(el.closest(OUTSIDE_EDITOR_SELECTOR));
}

function isInteractiveTarget(el) {
  if (!el || !(el instanceof Element)) return false;
  return Boolean(el.closest(OUTSIDE_INTERACTIVE_SELECTOR));
}

function isTabTarget(el) {
  if (!el || !(el instanceof Element)) return false;
  return Boolean(el.closest(OUTSIDE_TAB_SELECTOR));
}

function isOutsideDigitExcludedTarget(el) {
  if (!el || !(el instanceof Element)) return false;
  return Boolean(el.closest(OUTSIDE_DIGIT_EXCLUDED_SELECTOR));
}

function findOwningPickerRoot(ev, path) {
  if (Array.isArray(path) && path.length > 0) {
    for (let i = 0; i < path.length; i++) {
      const node = path[i];
      if (node instanceof Element && mountedRoots.has(node)) return node;
    }
    return null;
  }
  for (let node = ev.target instanceof Element ? ev.target : null; node; node = node.parentElement) {
    if (mountedRoots.has(node)) return node;
  }
  return null;
}

function pathMatches(ev, path, predicate) {
  if (Array.isArray(path)) {
    for (let i = 0; i < path.length; i++) {
      const node = path[i];
      if (node instanceof Element && predicate(node)) return true;
    }
  }
  const rawTarget = ev.target instanceof Element ? ev.target : null;
  return Boolean(rawTarget && predicate(rawTarget));
}

export function mountAnswerPick(host, options = {}) {
  if (!host || !(host instanceof Element)) {
    throw new Error("mountAnswerPick requires a host Element");
  }
  ensureStyles(host);

  let copy = resolveCopy(options.copy);
  let showList = options.showList !== false;
  let showPreview = options.showPreview !== false;
  let showOptionPick = options.showOptionPick === true;
  let filterable = typeof options.filterable === "boolean" ? options.filterable : null;
  let filterFn = typeof options.filterFn === "function" ? options.filterFn : undefined;
  let onPick = typeof options.onPick === "function" ? options.onPick : null;
  let onFocus = typeof options.onFocus === "function" ? options.onFocus : null;
  let onUndo = typeof options.onUndo === "function" ? options.onUndo : null;
  let onChange = typeof options.onChange === "function" ? options.onChange : null;
  let onInspect = typeof options.onInspect === "function" ? options.onInspect : null;
  let shortcutTarget = options.shortcutTarget === undefined ? host : options.shortcutTarget;
  let destroyed = false;

  let state = createPickState({
    choices: options.choices || [],
    focusedId: options.focusedId,
    recordState: options.recordState,
    filter: options.filter,
    openChooserWhenRecorded: options.openChooserWhenRecorded,
    digitFocus: options.digitFocus,
    commitOnOptionEnter: options.commitOnOptionEnter,
    hasInspect: Boolean(onInspect),
    filterFn,
  });

  const root = document.createElement("section");
  root.className = "cc-ap";
  root.dataset.ccAnswerPick = "1";
  mountedRoots.add(root);

  const noticeSlot = document.createElement("div");
  const statusSlot = document.createElement("div");
  const toolbarSlot = document.createElement("div");
  const bodySlot = document.createElement("div");
  const barSlot = document.createElement("div");
  barSlot.className = "cc-ap-bar-slot";

  // Persistent filter elements so typing never loses input focus or cursor position
  const filterWrap = document.createElement("label");
  filterWrap.className = "cc-ap-filter-wrap";
  const filterSlash = document.createElement("span");
  filterSlash.className = "cc-ap-filter-slash";
  filterSlash.setAttribute("aria-hidden", "true");
  filterSlash.textContent = "/";
  const filterInput = document.createElement("input");
  filterInput.type = "search";
  filterInput.className = "cc-ap-filter-input";
  filterInput.autocomplete = "off";
  filterInput.spellcheck = false;
  filterInput.dataset.apFilter = "1";
  const countEl = document.createElement("span");
  countEl.className = "cc-ap-count";
  countEl.dataset.apCount = "1";
  filterWrap.append(filterSlash, filterInput, countEl);

  const clearFilterBtn = document.createElement("button");
  clearFilterBtn.type = "button";
  clearFilterBtn.className = "cc-ap-sec-btn";
  clearFilterBtn.dataset.apAction = "clear-filter";

  const hintNoteEl = document.createElement("p");
  hintNoteEl.className = "cc-ap-hint-note";

  const toolbarRow = document.createElement("div");
  toolbarRow.className = "cc-ap-toolbar";
  toolbarRow.append(filterWrap, clearFilterBtn);
  toolbarSlot.append(toolbarRow, hintNoteEl);

  root.append(noticeSlot, statusSlot, toolbarSlot, bodySlot, barSlot);
  host.replaceChildren(root);

  function dispatchEffect(effect) {
    if (!effect) return;
    if (effect.type === "pick") {
      if (onPick) onPick({ id: effect.choice.id, label: effect.choice.label });
      root.dispatchEvent(
        new CustomEvent("cc-pick", {
          bubbles: true,
          composed: true,
          detail: { id: effect.choice.id, label: effect.choice.label },
        }),
      );
    } else if (effect.type === "focus") {
      if (onFocus) onFocus(effect.choice);
    } else if (effect.type === "undo") {
      if (onUndo) onUndo(effect.recorded);
    } else if (effect.type === "change") {
      if (onChange) onChange(effect.recorded);
    } else if (effect.type === "inspect") {
      if (onInspect) onInspect(effect.choice);
    }
  }

  function isKeyboardButtonClick(ev, btn) {
    if (!showList || !showOptionPick || ev.detail !== 0) return false;
    const rootNode = root.getRootNode ? root.getRootNode() : document;
    const activeEl = rootNode instanceof ShadowRoot ? rootNode.activeElement : document.activeElement;
    return activeEl === btn;
  }

  function hasExplicitFocus() {
    const rootNode = root.getRootNode ? root.getRootNode() : document;
    const shadowActive = rootNode instanceof ShadowRoot ? rootNode.activeElement : null;
    const docActive = document.activeElement;
    return Boolean(shadowActive || (docActive && docActive !== document.body && docActive !== document.documentElement));
  }

  function restoreKeyboardOptInFocus(kind, id, opts = {}) {
    if (destroyed || !showList || !showOptionPick) return;
    let target = null;
    if (kind === "pick" && state.recordState.status === "recorded" && !statusSlot.hidden) {
      target = statusSlot.querySelector('[data-ap-action="undo"]');
    } else if (
      ((kind === "pick" && state.recordState.status === "error") ||
        (kind === "undo" && state.recordState.status === "idle")) &&
      !bodySlot.hidden &&
      id
    ) {
      target = bodySlot.querySelector(`[data-ap-option-pick][data-ap-target-id="${CSS.escape(id)}"]`);
    }
    if (!(target instanceof HTMLButtonElement) || target.disabled) return;
    if (hasExplicitFocus()) return;
    if (opts.preventScroll) target.focus({ preventScroll: true });
    else target.focus();
  }

  function revealOptInRefusal(choiceId, restoreKeyboardFocus) {
    if (destroyed || state.recordState.status !== "error") return;
    if (restoreKeyboardFocus) {
      restoreKeyboardOptInFocus("pick", choiceId, { preventScroll: true });
    }
    if (showList && showOptionPick && !bodySlot.hidden && state.recordState.id === choiceId) {
      const inlineError = bodySlot.querySelector('.cc-ap-list > [data-ap-state="error"]');
      if (inlineError instanceof HTMLElement) {
        const pickBtn = bodySlot.querySelector(
          `[data-ap-option-pick][data-ap-target-id="${CSS.escape(choiceId)}"]`,
        );
        if (pickBtn instanceof HTMLElement && typeof pickBtn.scrollIntoView === "function") {
          pickBtn.scrollIntoView({ block: "nearest" });
        }
        if (typeof inlineError.scrollIntoView === "function") {
          inlineError.scrollIntoView({ block: "nearest" });
        }
      }
    }
  }

  function isVerticallyClippedByAncestor(el, rect) {
    if (typeof getComputedStyle !== "function") return false;
    for (let p = el.parentElement; p && p !== document.documentElement && p !== document.body; ) {
      const ps = getComputedStyle(p);
      if (ps.position === "fixed") return true;
      if (
        p instanceof HTMLElement &&
        ps.display !== "inline" &&
        ps.display !== "contents" &&
        (ps.overflowY === "auto" ||
          ps.overflowY === "scroll" ||
          ps.overflowY === "overlay" ||
          ps.overflowY === "hidden" ||
          ps.overflowY === "clip")
      ) {
        const pr = p.getBoundingClientRect();
        const innerTop = pr.top + p.clientTop;
        const innerBottom = innerTop + p.clientHeight;
        if (rect.top < innerTop - 0.5 || rect.bottom > innerBottom + 0.5) return true;
      }
      const rn = !p.parentElement && p.getRootNode ? p.getRootNode() : null;
      p = p.parentElement || (rn instanceof ShadowRoot ? rn.host : null);
    }
    return false;
  }

  function revealSameRowRefusal(choiceId, rowEl) {
    const vh = (document.documentElement && document.documentElement.clientHeight) || window.innerHeight || 0;
    if (vh <= 0 || typeof window.scrollBy !== "function") return;
    const pickBtn = bodySlot.querySelector(`[data-ap-option-pick][data-ap-target-id="${CSS.escape(choiceId)}"]`);
    const inlineError = bodySlot.querySelector('.cc-ap-list > [data-ap-state="error"]');
    if (!(pickBtn instanceof HTMLElement) || !(inlineError instanceof HTMLElement)) return;
    const rowRect = rowEl.getBoundingClientRect();
    const pickRect = pickBtn.getBoundingClientRect();
    const errRect = inlineError.getBoundingClientRect();
    if (rowRect.height <= 0 || pickRect.height <= 0 || errRect.height <= 0) return;
    const style = typeof getComputedStyle === "function" ? getComputedStyle(rowEl) : null;
    const outlineWidth = style && style.outlineStyle !== "none" ? parseFloat(style.outlineWidth) || 0 : 0;
    const ringPad = outlineWidth > 0 ? Math.max(0, outlineWidth + (parseFloat(style.outlineOffset) || 0)) : 0;
    const groupTop = Math.min(rowRect.top - ringPad, pickRect.top, errRect.top);
    const groupBottom = Math.max(rowRect.bottom + ringPad, pickRect.bottom, errRect.bottom);
    const step = Math.ceil(groupBottom - vh);
    if (step > 0 && step <= Math.floor(groupTop) && !isVerticallyClippedByAncestor(inlineError, errRect)) {
      window.scrollBy(0, step);
    }
  }

  let pendingOptInPick = null;
  let pendingOptInSeq = 0;

  function cancelPendingOptInPick() {
    pendingOptInPick = null;
    pendingOptInSeq += 1;
  }

  function readOptionPickPos(choiceId) {
    const pickBtn = bodySlot.querySelector(`[data-ap-option-pick][data-ap-target-id="${CSS.escape(choiceId)}"]`);
    if (!(pickBtn instanceof HTMLElement)) return null;
    const rect = pickBtn.getBoundingClientRect();
    return { top: rect.top, left: rect.left };
  }

  function trackPendingOptInPick(choiceId, restoreKeyboardFocus, phase = "pending") {
    pendingOptInPick = null;
    if (destroyed || !showList || !showOptionPick || bodySlot.hidden) return;
    const pos = readOptionPickPos(choiceId);
    if (!pos) return;
    pendingOptInPick = {
      id: choiceId,
      phase,
      restoreKeyboardFocus: Boolean(restoreKeyboardFocus),
      top: pos.top,
      left: pos.left,
    };
  }

  function isPendingOptInValid(entry, curState) {
    if (!entry || !showList || !showOptionPick) return false;
    if (entry.phase === "pending") {
      return curState.recordState.status === "pending" && curState.recordState.id === entry.id;
    }
    return entry.phase === "latched" && curState.latchedChoiceId === entry.id;
  }

  function hasPendingPosMoved(entry) {
    if (!entry) return true;
    const pos = readOptionPickPos(entry.id);
    return !pos || Math.abs(pos.top - entry.top) > 1 || Math.abs(pos.left - entry.left) > 1;
  }

  function hasPendingMoved(entry) {
    return hasExplicitFocus() || hasPendingPosMoved(entry);
  }

  function readFocusedChoiceId() {
    const rootNode = root.getRootNode ? root.getRootNode() : document;
    const activeEl = rootNode instanceof ShadowRoot ? rootNode.activeElement : document.activeElement;
    const activeTarget =
      activeEl instanceof Element && bodySlot.contains(activeEl)
        ? activeEl.closest("[data-ap-choice-id], [data-ap-option-pick]")
        : null;
    if (!(activeTarget instanceof HTMLElement)) return null;
    return activeTarget.dataset.apChoiceId || activeTarget.dataset.apTargetId || null;
  }

  function prepareRecordStateTransition(prevState, nextRecordState) {
    let delayedRefusal = null;
    let revealSameRow = false;
    let continuePending = null;
    let preserveFocusId = null;
    const matchingPending = isPendingOptInValid(pendingOptInPick, prevState) ? pendingOptInPick : null;
    if (matchingPending) {
      const nextStatus = nextRecordState && nextRecordState.status;
      const nextId = nextRecordState && nextRecordState.id;
      if (nextStatus === "pending" && nextId === matchingPending.id) {
        if (matchingPending.phase === "latched") {
          if (!hasPendingMoved(matchingPending)) {
            continuePending = {
              id: matchingPending.id,
              restoreKeyboardFocus: matchingPending.restoreKeyboardFocus,
            };
          }
          pendingOptInPick = null;
        }
      } else {
        if (nextStatus === "error" && nextId === matchingPending.id && !hasPendingPosMoved(matchingPending)) {
          if (!hasExplicitFocus()) {
            delayedRefusal = {
              id: matchingPending.id,
              restoreKeyboardFocus: matchingPending.restoreKeyboardFocus,
            };
          } else {
            revealSameRow = true;
          }
        }
        pendingOptInPick = null;
      }
    } else {
      pendingOptInPick = null;
    }
    if (!delayedRefusal && showList && showOptionPick && (matchingPending || prevState.recordState.status === "pending")) {
      preserveFocusId = readFocusedChoiceId();
    }
    return {
      delayedRefusal,
      revealSameRow: revealSameRow && preserveFocusId === matchingPending.id,
      continuePending,
      preserveFocusId,
      cancelSeq: pendingOptInSeq,
    };
  }

  function finishRecordStateTransition(transition, shouldFocusOption) {
    if (!transition || destroyed || transition.cancelSeq !== pendingOptInSeq) return;
    const { delayedRefusal, revealSameRow, continuePending, preserveFocusId } = transition;
    if (
      delayedRefusal &&
      state.recordState.status === "error" &&
      state.recordState.id === delayedRefusal.id
    ) {
      revealOptInRefusal(delayedRefusal.id, delayedRefusal.restoreKeyboardFocus);
    } else if (
      continuePending &&
      state.recordState.status === "pending" &&
      state.recordState.id === continuePending.id
    ) {
      trackPendingOptInPick(continuePending.id, continuePending.restoreKeyboardFocus, "pending");
    } else if (preserveFocusId && !shouldFocusOption && !bodySlot.hidden && !hasExplicitFocus()) {
      const el = bodySlot.querySelector(`[data-ap-choice-id="${CSS.escape(preserveFocusId)}"]`);
      if (el instanceof HTMLElement) {
        el.focus({ preventScroll: true });
        if (
          revealSameRow &&
          state.recordState.status === "error" &&
          state.recordState.id === preserveFocusId &&
          readFocusedChoiceId() === preserveFocusId
        ) {
          revealSameRowRefusal(preserveFocusId, el);
        }
      }
    }
  }

  function apply(action, focusOpts = {}) {
    if (destroyed) return;
    if (action.type === "activate" && action.id !== undefined) {
      const choiceId = action.id;
      const initialTarget = getVisibleChoices(state, filterFn).find((c) => c.id === choiceId) || null;
      if (!canActivateVisibleChoice(state, initialTarget)) return;
      const initialLabel = initialTarget.label;
      if (state.focusedId !== initialTarget.id) {
        const focusRes = reducePick(state, { type: "focus", id: initialTarget.id }, filterFn);
        state = focusRes.state;
        const focusRenderSeq = renderSeq + 1;
        render();
        if (destroyed || renderSeq !== focusRenderSeq) return;
        dispatchEffect(focusRes.effect);
        if (destroyed) return;
        const currentTarget = getVisibleChoices(state, filterFn).find((c) => c.id === choiceId) || null;
        if (
          state.focusedId !== choiceId ||
          !canActivateVisibleChoice(state, currentTarget) ||
          currentTarget.label !== initialLabel
        ) {
          return;
        }
      }
      const res = reducePick(state, { type: "activate", id: choiceId }, filterFn);
      if (!res.effect) return;
      cancelPendingOptInPick();
      const pickCancelSeq = pendingOptInSeq;
      state = res.state;
      render();
      if (!destroyed) {
        dispatchEffect(res.effect);
        if (!destroyed && pendingOptInSeq === pickCancelSeq) {
          if (state.latchedChoiceId === choiceId) {
            trackPendingOptInPick(choiceId, focusOpts.restoreKeyboardFocus, "latched");
          } else if (state.recordState.status === "error") {
            revealOptInRefusal(choiceId, focusOpts.restoreKeyboardFocus);
          } else if (state.recordState.status === "pending" && state.recordState.id === choiceId) {
            trackPendingOptInPick(choiceId, focusOpts.restoreKeyboardFocus, "pending");
          } else if (focusOpts.restoreKeyboardFocus) {
            restoreKeyboardOptInFocus("pick", choiceId);
          }
        }
      }
      return;
    }

    let recordTransition = null;
    if (action.type === "setRecordState") {
      recordTransition = prepareRecordStateTransition(state, action.recordState);
    } else if (action.type !== "clearIgnoredDigits") {
      cancelPendingOptInPick();
    }

    const res = reducePick(state, action, filterFn);
    state = res.state;
    const shouldFocusOption =
      focusOpts.focusOption ||
      Boolean(res.effect && res.effect.moveDomFocus);
    render({ focusOption: shouldFocusOption });
    if (recordTransition) {
      finishRecordStateTransition(recordTransition, shouldFocusOption);
    }
    if (res.effect) {
      dispatchEffect(res.effect);
      if (focusOpts.restoreKeyboardFocus && res.effect.type === "undo") {
        restoreKeyboardOptInFocus("undo", res.effect.recorded.id);
      }
    }
  }

  function shouldShowFilter() {
    if (!showList || !isChooserOpen(state)) return false;
    if (filterable !== null) return filterable;
    return state.choices.length >= 6;
  }

  let renderSeq = 0;

  function renderNotice(seq) {
    if (!state.ignoredDigits.length) {
      noticeSlot.replaceChildren();
      noticeSlot.hidden = true;
      return;
    }
    const text = copy.ignoredDigitText(state.ignoredDigits, state.choices.length);
    if (seq !== renderSeq) return;
    noticeSlot.replaceChildren();
    noticeSlot.hidden = false;
    const banner = document.createElement("div");
    banner.className = "cc-ap-notice";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    banner.dataset.apDigitNotice = "1";

    const msg = document.createElement("span");
    msg.textContent = text;

    const dismiss = document.createElement("button");
    dismiss.type = "button";
    dismiss.className = "cc-ap-notice-btn";
    dismiss.dataset.apAction = "dismiss-notice";
    dismiss.textContent = copy.dismissNoticeLabel;

    banner.append(msg, dismiss);
    noticeSlot.append(banner);
  }

  function buildStatusCard(rs, headText) {
    const card = document.createElement("div");
    card.className = `cc-ap-status is-${rs.status}`;
    card.dataset.apState = rs.status;
    card.setAttribute("role", rs.status === "error" ? "alert" : "status");
    card.setAttribute("aria-live", rs.status === "error" ? "assertive" : "polite");
    if (rs.status === "pending") card.setAttribute("aria-busy", "true");
    if (rs.status === "recorded") {
      card.dataset.apRecordedId = rs.id;
      card.dataset.apRecordedLabel = rs.label;
    }

    const copyCol = document.createElement("div");
    copyCol.className = "cc-ap-status-copy";
    const head = document.createElement("div");
    head.className = "cc-ap-status-head";
    head.textContent = headText;
    copyCol.append(head);

    if (rs.detail) {
      const detail = document.createElement("div");
      detail.className = "cc-ap-status-detail";
      detail.textContent = rs.detail;
      copyCol.append(detail);
    }
    card.append(copyCol);
    return card;
  }

  function renderStatus(seq, inlineErrorId) {
    const rs = state.recordState;
    if (rs.status === "idle" || inlineErrorId) {
      statusSlot.replaceChildren();
      statusSlot.hidden = true;
      return;
    }
    let headText = "";
    if (rs.status === "pending") headText = copy.pendingText(rs.id, rs.label, rs.detail);
    else if (rs.status === "recorded") headText = copy.recordedHeading(rs.id, rs.label, rs.detail);
    else if (rs.status === "error") headText = copy.errorHeading(rs.message);
    if (seq !== renderSeq) return;

    statusSlot.replaceChildren();
    statusSlot.hidden = false;

    const card = buildStatusCard(rs, headText);

    if (rs.status === "recorded" && (rs.canUndo || rs.canChange)) {
      const actions = document.createElement("div");
      actions.className = "cc-ap-status-actions";
      if (rs.canUndo) {
        const undoBtn = document.createElement("button");
        undoBtn.type = "button";
        undoBtn.className = "cc-ap-sec-btn";
        undoBtn.dataset.apAction = "undo";
        undoBtn.textContent = copy.undoLabel;
        if (!state.changing) {
          const kbd = document.createElement("kbd");
          kbd.className = "cc-ap-kbd cc-ap-kbd-desktop";
          kbd.textContent = "u";
          undoBtn.append(kbd);
        }
        actions.append(undoBtn);
      }
      if (rs.canChange) {
        const changeBtn = document.createElement("button");
        changeBtn.type = "button";
        changeBtn.className = "cc-ap-sec-btn";
        changeBtn.dataset.apAction = state.changing ? "cancel-change" : "change";
        changeBtn.textContent = state.changing ? copy.cancelChangeLabel : copy.changeLabel;
        if (!state.changing) {
          const kbd = document.createElement("kbd");
          kbd.className = "cc-ap-kbd cc-ap-kbd-desktop";
          kbd.textContent = "c";
          changeBtn.append(kbd);
        }
        actions.append(changeBtn);
      }
      card.append(actions);
    }

    statusSlot.append(card);
  }

  function renderToolbar(visible, seq) {
    const chooserOpen = showList && isChooserOpen(state);
    if (!chooserOpen) {
      toolbarSlot.hidden = true;
      return;
    }

    const showFilter = shouldShowFilter();
    const countText = showFilter ? copy.countText(visible.length, state.choices.length) : "";
    if (seq !== renderSeq) return;
    const digitFocusAllowed = state.digitFocus && allowsDigitFocus(state.choices.length);
    const hintText = copy.focusHintNote(state.choices.length, digitFocusAllowed);
    if (seq !== renderSeq) return;

    toolbarSlot.hidden = false;
    toolbarRow.hidden = !showFilter;
    if (showFilter) {
      filterInput.placeholder = copy.filterPlaceholder;
      filterInput.setAttribute("aria-label", copy.filterAriaLabel);
      if (filterInput.value !== state.filter) filterInput.value = state.filter;
      filterInput.disabled = state.recordState.status === "pending";
      countEl.textContent = countText;
      clearFilterBtn.textContent = copy.clearFilterLabel;
      clearFilterBtn.hidden = !state.filter;
      clearFilterBtn.disabled = state.recordState.status === "pending";
    }

    hintNoteEl.textContent = hintText;
  }

  function renderBody(visible, focused, { focusOption, preserveFocusId } = {}, seq, inlineErrorId) {
    const chooserOpen = showList && isChooserOpen(state);
    if (!chooserOpen) {
      bodySlot.replaceChildren();
      bodySlot.hidden = true;
      return;
    }
    const emptyText = visible.length === 0 ? copy.emptyFilterText(state.filter) : "";
    if (seq !== renderSeq) return;

    const container = document.createElement("div");
    const wantPreview = showPreview && Boolean(focused);
    container.className = `cc-ap-body${wantPreview ? " has-preview" : ""}`;

    const listWrap = document.createElement("div");
    if (visible.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cc-ap-empty";
      const txt = document.createElement("span");
      txt.textContent = emptyText;
      empty.append(txt);
      if (state.filter) {
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "cc-ap-sec-btn";
        clearBtn.dataset.apAction = "clear-filter";
        clearBtn.textContent = copy.clearFilterLabel;
        empty.append(clearBtn);
      }
      listWrap.append(empty);
    } else {
      const listbox = document.createElement("div");
      listbox.className = "cc-ap-list";
      listbox.setAttribute("role", showOptionPick ? "group" : "listbox");
      listbox.setAttribute("aria-label", copy.listLabel);
      listbox.dataset.apList = "1";

      let lastGroup = null;
      let pendingInlineErrorId = inlineErrorId;
      const total = state.choices.length;
      const showKeyHints = state.digitFocus && allowsDigitFocus(total) && !state.filter.trim();

      for (let i = 0; i < visible.length; i++) {
        const choice = visible[i];
        if (choice.group && choice.group !== lastGroup) {
          lastGroup = choice.group;
          const heading = document.createElement("p");
          heading.className = "cc-ap-group";
          heading.textContent = choice.group;
          listbox.append(heading);
        }

        const isFocused = Boolean(focused && focused.id === choice.id);
        const isRecorded = state.recordState.status === "recorded" && state.recordState.id === choice.id;
        const optEl = document.createElement(showOptionPick ? "button" : "div");
        if (showOptionPick) {
          optEl.type = "button";
          optEl.setAttribute("aria-pressed", isFocused ? "true" : "false");
        } else {
          optEl.setAttribute("role", "option");
          optEl.setAttribute("aria-selected", isFocused ? "true" : "false");
        }
        optEl.tabIndex = isFocused ? 0 : -1;
        optEl.className =
          "cc-ap-opt" +
          (isFocused ? " is-focused" : "") +
          (isRecorded ? " is-recorded" : "") +
          (choice.struck ? " is-struck" : "");
        optEl.dataset.apChoiceId = choice.id;
        optEl.dataset.apChoiceLabel = choice.label;

        const top = document.createElement(showOptionPick ? "span" : "div");
        top.className = "cc-ap-opt-top";
        const left = document.createElement(showOptionPick ? "span" : "div");
        left.className = "cc-ap-opt-left";

        if (showKeyHints) {
          const hint = shortcutHintForIndex(total, i, state.filter);
          if (hint) {
            const kbd = document.createElement("kbd");
            kbd.className = "cc-ap-kbd cc-ap-kbd-desktop";
            kbd.dataset.apFocusHint = hint;
            kbd.setAttribute("aria-hidden", "true");
            kbd.textContent = hint;
            left.append(kbd);
          }
        }

        const labelSpan = document.createElement("span");
        labelSpan.className = "cc-ap-opt-label";
        labelSpan.textContent = choice.label;
        left.append(labelSpan);
        top.append(left);

        if (choice.badge || isRecorded) {
          const badges = document.createElement("span");
          badges.className = "cc-ap-opt-badges";
          if (isRecorded) {
            const recBadge = document.createElement("span");
            recBadge.className = "cc-ap-badge tone-good";
            recBadge.textContent = copy.recordedBadge;
            badges.append(recBadge);
          }
          if (choice.badge) {
            const b = document.createElement("span");
            b.className = `cc-ap-badge tone-${choice.badgeTone || "accent"}`;
            b.textContent = choice.badge;
            badges.append(b);
          }
          top.append(badges);
        }

        optEl.append(top);

        if (choice.summary) {
          const sum = document.createElement("span");
          sum.className = "cc-ap-opt-summary";
          sum.textContent = choice.summary;
          optEl.append(sum);
        }
        if (choice.cost) {
          const cost = document.createElement("span");
          cost.className = "cc-ap-opt-cost";
          cost.textContent = choice.cost;
          optEl.append(cost);
        }
        if (choice.struck && choice.struckReason) {
          const sr = document.createElement("span");
          sr.className = "cc-ap-opt-struck";
          sr.textContent = `${copy.struckPrefix} ${choice.struckReason}`;
          optEl.append(sr);
        }

        if (showOptionPick) {
          const row = document.createElement("div");
          row.className = "cc-ap-opt-row";
          const pickBtn = document.createElement("button");
          pickBtn.type = "button";
          pickBtn.className = "cc-ap-opt-pick";
          pickBtn.dataset.apOptionPick = "1";
          pickBtn.dataset.apTargetId = choice.id;
          pickBtn.dataset.apTargetLabel = choice.label;
          const canPickOption = canActivateVisibleChoice(state, choice);
          pickBtn.disabled = !canPickOption;
          if (state.recordState.status === "pending" && state.recordState.id === choice.id) {
            pickBtn.textContent = copy.pendingText(state.recordState.id, state.recordState.label);
          } else if (isRecorded) {
            pickBtn.textContent = copy.alreadyRecordedButtonText(choice);
          } else {
            pickBtn.textContent = copy.pickButtonText(choice, state.recordState);
          }
          if (seq !== renderSeq) return;
          row.append(optEl, pickBtn);
          listbox.append(row);
          if (pendingInlineErrorId === choice.id) {
            const errorHead = copy.errorHeading(state.recordState.message);
            if (seq !== renderSeq) return;
            listbox.append(buildStatusCard(state.recordState, errorHead));
            pendingInlineErrorId = null;
          }
        } else {
          listbox.append(optEl);
        }
      }

      listWrap.append(listbox);
    }

    container.append(listWrap);

    if (wantPreview && focused) {
      const preview = document.createElement("aside");
      preview.className = "cc-ap-preview";
      preview.dataset.apPreview = "1";
      preview.setAttribute("aria-live", "polite");

      const eyebrow = document.createElement("span");
      eyebrow.className = "cc-ap-preview-eyebrow";
      eyebrow.textContent = copy.previewHeading;
      preview.append(eyebrow);

      const title = document.createElement("h3");
      title.className = "cc-ap-preview-title";
      title.textContent = focused.label;
      preview.append(title);

      if (focused.detail || focused.summary) {
        const text = document.createElement("p");
        text.className = "cc-ap-preview-text";
        text.textContent = focused.detail || focused.summary;
        preview.append(text);
      }
      if (focused.cost) {
        const cost = document.createElement("p");
        cost.className = "cc-ap-preview-cost";
        cost.textContent = focused.cost;
        preview.append(cost);
      }
      if (focused.struck && focused.struckReason) {
        const struck = document.createElement("p");
        struck.className = "cc-ap-preview-struck";
        struck.textContent = `${copy.struckPrefix} ${focused.struckReason}`;
        preview.append(struck);
      }

      container.append(preview);
    }

    if (seq !== renderSeq) return;
    bodySlot.replaceChildren(container);
    bodySlot.hidden = false;

    const focusId = focusOption
      ? focused
        ? focused.id
        : null
      : preserveFocusId && focused && focused.id === preserveFocusId
        ? preserveFocusId
        : null;
    if (focusId) {
      const el = bodySlot.querySelector(`[data-ap-choice-id="${CSS.escape(focusId)}"]`);
      if (el instanceof HTMLElement) {
        el.focus({ preventScroll: !focusOption });
        if (seq !== renderSeq) return;
        if (focusOption && typeof el.scrollIntoView === "function") {
          el.scrollIntoView({ block: "nearest" });
        }
      }
    }
  }

  function renderBar(focused, seq) {
    const chooserOpen = isChooserOpen(state);
    const isStatic = showList && showOptionPick;
    barSlot.classList.toggle("is-static", isStatic);
    if (!chooserOpen) {
      barSlot.replaceChildren();
      barSlot.hidden = true;
      root.style.setProperty("--ap-bar-clear", "0px");
      return;
    }

    const bar = document.createElement("div");
    bar.className = "cc-ap-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", copy.barAriaLabel);
    bar.dataset.apBar = "1";

    const meta = document.createElement("div");
    meta.className = "cc-ap-bar-meta";
    const targetLine = document.createElement("span");
    targetLine.className = "cc-ap-bar-target";
    const hintLine = document.createElement("span");
    hintLine.className = "cc-ap-bar-hint";

    const canCommit = canActivateVisibleChoice(state, focused);
    const sameAsRecorded =
      Boolean(focused) &&
      state.recordState.status === "recorded" &&
      state.recordState.id === focused.id;

    if (state.recordState.status === "pending") {
      targetLine.textContent = copy.pendingText(state.recordState.id, state.recordState.label);
      hintLine.textContent = copy.barPendingHint;
    } else if (focused) {
      targetLine.textContent = copy.barTargetText(focused);
      hintLine.textContent = sameAsRecorded ? copy.barSameRecordedHint : copy.barExploreHint;
    } else {
      targetLine.textContent = copy.noSelectionButtonText;
      hintLine.textContent = copy.barNoSelectionHint;
    }
    if (seq !== renderSeq) return;
    meta.append(targetLine, hintLine);

    const actions = document.createElement("div");
    actions.className = "cc-ap-bar-actions";

    const commitBtn = document.createElement("button");
    commitBtn.type = "button";
    commitBtn.className = "cc-ap-commit";
    commitBtn.dataset.apCommit = "1";
    commitBtn.disabled = !canCommit;

    if (focused) {
      commitBtn.dataset.apTargetId = focused.id;
      commitBtn.dataset.apTargetLabel = focused.label;
      if (state.recordState.status === "pending") {
        commitBtn.textContent = copy.pendingText(state.recordState.id, state.recordState.label);
      } else if (sameAsRecorded) {
        commitBtn.textContent = copy.alreadyRecordedButtonText(focused);
      } else {
        commitBtn.textContent = copy.pickButtonText(focused, state.recordState);
      }
      if (seq !== renderSeq) return;
      if (canCommit && state.commitOnOptionEnter && !state.hasInspect) {
        const kbd = document.createElement("kbd");
        kbd.className = "cc-ap-kbd cc-ap-kbd-desktop";
        kbd.setAttribute("aria-hidden", "true");
        kbd.textContent = copy.enterKeyHint;
        commitBtn.append(kbd);
      }
    } else {
      commitBtn.textContent = copy.noSelectionButtonText;
    }

    actions.append(commitBtn);
    bar.append(meta, actions);
    barSlot.replaceChildren();
    barSlot.hidden = false;
    barSlot.append(bar);
    const barStyle = isStatic ? null : getComputedStyle(barSlot);
    const barHeight = barStyle && barStyle.position === "sticky" ? bar.getBoundingClientRect().height : 0;
    const clear = barHeight > 0 ? Math.ceil(barHeight + (parseFloat(barStyle.bottom) || 0) + 8) : 0;
    root.style.setProperty("--ap-bar-clear", `${clear}px`);
  }

  function render(opts = {}) {
    const seq = ++renderSeq;
    const visible = getVisibleChoices(state, filterFn);
    if (seq !== renderSeq) return;
    const focused = state.focusedId ? visible.find((c) => c.id === state.focusedId) || null : null;
    const inlineErrorId =
      showList &&
      showOptionPick &&
      isChooserOpen(state) &&
      state.recordState.status === "error" &&
      state.recordState.id &&
      visible.some((c) => c.id === state.recordState.id)
        ? state.recordState.id
        : null;
    renderNotice(seq);
    if (seq !== renderSeq) return;
    renderStatus(seq, inlineErrorId);
    if (seq !== renderSeq) return;
    renderToolbar(visible, seq);
    if (seq !== renderSeq) return;
    renderBody(visible, focused, opts, seq, inlineErrorId);
    if (seq !== renderSeq) return;
    renderBar(focused, seq);
  }

  function isChoiceFullyVisible(optEl) {
    if (!(optEl instanceof HTMLElement)) return false;
    const rect = optEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const style = getComputedStyle(optEl);
    const ow = style.outlineStyle !== "none" ? parseFloat(style.outlineWidth) || 0 : 0;
    const ring = ow > 0 ? Math.max(0, ow + (parseFloat(style.outlineOffset) || 0)) : 0;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;
    if (rect.left - ring < 0 || rect.right + ring > vw || rect.top - ring < 0 || rect.bottom + ring > vh) {
      return false;
    }
    if (!barSlot.hidden && getComputedStyle(barSlot).position === "sticky") {
      const barRect = (barSlot.querySelector("[data-ap-bar]") || barSlot).getBoundingClientRect();
      if (barRect.width > 0 && barRect.height > 0 && rect.bottom + ring > barRect.top) return false;
    }
    for (let p = optEl.parentElement; p && p !== document.documentElement && p !== document.body; ) {
      const ps = getComputedStyle(p);
      const sy =
        (ps.overflowY === "auto" || ps.overflowY === "scroll" || ps.overflowY === "overlay") &&
        p.scrollHeight > p.clientHeight;
      const sx =
        (ps.overflowX === "auto" || ps.overflowX === "scroll" || ps.overflowX === "overlay") &&
        p.scrollWidth > p.clientWidth;
      if (sx || sy) {
        const pr = p.getBoundingClientRect();
        const innerLeft = pr.left + p.clientLeft;
        const innerTop = pr.top + p.clientTop;
        if (sy && (rect.top - ring < innerTop || rect.bottom + ring > innerTop + p.clientHeight)) return false;
        if (sx && (rect.left - ring < innerLeft || rect.right + ring > innerLeft + p.clientWidth)) return false;
      }
      const rn = !p.parentElement && p.getRootNode ? p.getRootNode() : null;
      p = p.parentElement || (rn instanceof ShadowRoot ? rn.host : null);
    }
    return true;
  }

  function handleClick(ev) {
    const path = typeof ev.composedPath === "function" ? ev.composedPath() : null;
    const origin = eventOrigins.get(ev) || null;
    const owningRoot = (origin && origin.root) || findOwningPickerRoot(ev, path);
    if (owningRoot && owningRoot !== root) return;
    const target = origin && origin.root === root ? origin.target : resolveLocalTarget(ev, path);
    if (!target) return;
    if (!origin) eventOrigins.set(ev, { root, target });

    const commitBtn = target.closest("[data-ap-commit]");
    if (commitBtn && root.contains(commitBtn)) {
      ev.preventDefault();
      apply({ type: "activate" });
      return;
    }

    const optionPickBtn = target.closest("[data-ap-option-pick]");
    if (optionPickBtn && root.contains(optionPickBtn)) {
      ev.preventDefault();
      const id = optionPickBtn.dataset.apTargetId;
      if (id) apply({ type: "activate", id }, { restoreKeyboardFocus: isKeyboardButtonClick(ev, optionPickBtn) });
      return;
    }

    const actionBtn = target.closest("[data-ap-action]");
    if (actionBtn && root.contains(actionBtn)) {
      const act = actionBtn.dataset.apAction;
      if (act === "clear-filter") {
        apply({ type: "filter", query: "" });
        if (!toolbarRow.hidden) filterInput.focus();
      } else if (act === "dismiss-notice") {
        apply({ type: "clearIgnoredDigits" });
      } else if (act === "undo") {
        apply({ type: "undo" }, { restoreKeyboardFocus: isKeyboardButtonClick(ev, actionBtn) });
      } else if (act === "change") {
        apply({ type: "change" }, { focusOption: true });
      } else if (act === "cancel-change") {
        apply({ type: "cancelChange" });
      }
      return;
    }

    const optEl = target.closest("[data-ap-choice-id]");
    if (optEl && root.contains(optEl)) {
      const id = optEl.dataset.apChoiceId;
      if (id) {
        if (!destroyed && state.focusedId === id && state.ignoredDigits.length === 0 && isChoiceFullyVisible(optEl)) {
          cancelPendingOptInPick();
          const rootNode = root.getRootNode ? root.getRootNode() : document;
          const activeEl = rootNode instanceof ShadowRoot ? rootNode.activeElement : document.activeElement;
          if (activeEl !== optEl && optEl instanceof HTMLElement) {
            optEl.focus({ preventScroll: true });
          }
          return;
        }
        apply({ type: "focus", id }, { focusOption: true });
      }
    }
  }

  function handleFilterInput() {
    apply({ type: "filter", query: filterInput.value });
  }

  function resolveLocalTarget(ev, path) {
    const rawTarget = ev.target instanceof Element ? ev.target : null;
    if (rawTarget && root.contains(rawTarget)) return rawTarget;
    if (Array.isArray(path)) {
      const rootIdx = path.indexOf(root);
      if (rootIdx >= 0) {
        for (let i = 0; i <= rootIdx; i++) {
          const node = path[i];
          if (node instanceof Element && root.contains(node)) return node;
        }
      }
    }
    return null;
  }

  function handleShortcutKeydownCapture(ev) {
    eventOrigins.delete(ev);
  }

  function handleRootKeydown(ev) {
    if (ev.isComposing || eventOrigins.has(ev)) return;
    const path = typeof ev.composedPath === "function" ? ev.composedPath() : null;
    const localTarget = resolveLocalTarget(ev, path);
    if (!localTarget) return;
    eventOrigins.set(ev, { root, target: localTarget });
    if (
      !ev.defaultPrevented &&
      ev.repeat &&
      showList &&
      showOptionPick &&
      (ev.key === "Enter" || ev.key === " ")
    ) {
      const optInBtn = localTarget.closest('[data-ap-option-pick], [data-ap-action="undo"]');
      if (optInBtn && root.contains(optInBtn)) ev.preventDefault();
    }
  }

  function handleKeydown(ev) {
    if (ev.defaultPrevented || ev.isComposing) return;
    const path = typeof ev.composedPath === "function" ? ev.composedPath() : null;
    const origin = eventOrigins.get(ev) || null;
    const owningRoot = (origin && origin.root) || findOwningPickerRoot(ev, path);
    if (owningRoot && owningRoot !== root) return;
    if (!owningRoot) {
      const targetRoots = shortcutTargetRoots.get(shortcutTarget);
      if (targetRoots && targetRoots.size > 1) return;
    }
    const localTarget = origin && origin.root === root ? origin.target : resolveLocalTarget(ev, path);
    const inOwnRoot = Boolean(localTarget);
    if (!inOwnRoot) {
      if (pathMatches(ev, path, isOutsideEditorTarget)) return;
      if (pathMatches(ev, path, isInteractiveTarget)) {
        if (
          !/^[0-9]$/.test(ev.key) ||
          (!pathMatches(ev, path, isTabTarget) && pathMatches(ev, path, isOutsideDigitExcludedTarget))
        ) {
          return;
        }
      }
    }
    const inInput = inOwnRoot && isEditableTarget(localTarget);

    if (!inInput && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key === "/" && shouldShowFilter()) {
      ev.preventDefault();
      filterInput.focus();
      filterInput.select();
      return;
    }

    const targetOption = localTarget && bodySlot.contains(localTarget) ? localTarget.closest("[data-ap-choice-id]") : null;
    const optionEl = targetOption instanceof HTMLElement && bodySlot.contains(targetOption) ? targetOption : null;
    let source = "host";
    if (inOwnRoot) {
      if (localTarget.closest("[data-ap-commit], [data-ap-option-pick]")) source = "pick-button";
      else if (optionEl) source = "option";
      else if (localTarget.closest("button, a, summary, [role='tab']")) source = "other-control";
    }

    // Native button activation already fires click on Enter/Space; avoid double-handling
    if (source === "pick-button" && (ev.key === "Enter" || ev.key === " ")) {
      if (ev.repeat) ev.preventDefault();
      return;
    }

    if (source === "option" && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key === " ") {
      ev.preventDefault();
      return;
    }

    const isHandledKey =
      /^[0-9]$/.test(ev.key) ||
      ev.key === "ArrowDown" ||
      ev.key === "ArrowUp" ||
      ev.key === "ArrowLeft" ||
      ev.key === "ArrowRight" ||
      ev.key === "Home" ||
      ev.key === "End" ||
      ev.key === "Escape" ||
      ev.key === "Enter" ||
      ev.key === "u" ||
      ev.key === "c";

    if (!isHandledKey) return;

    if (inInput && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key === "Enter" && localTarget === filterInput) {
      ev.preventDefault();
      const visible = getVisibleChoices(state, filterFn);
      if (visible.length > 0) {
        const focusId = state.focusedId || visible[0].id;
        apply({ type: "focus", id: focusId }, { focusOption: true });
      }
      return;
    }

    const prevState = state;
    const res = reducePick(
      state,
      {
        type: "key",
        key: ev.key,
        ctrlKey: ev.ctrlKey,
        metaKey: ev.metaKey,
        altKey: ev.altKey,
        repeat: ev.repeat,
        inInput,
        source,
      },
      filterFn,
    );

    const changed = res.state !== prevState || Boolean(res.effect);
    if (!changed) {
      if (
        !inInput &&
        !ev.ctrlKey &&
        !ev.metaKey &&
        !ev.altKey &&
        source === "option" &&
        ev.key === "Enter" &&
        optionEl &&
        optionEl.tagName === "BUTTON" &&
        optionEl.dataset.apChoiceId === state.focusedId
      ) {
        ev.preventDefault();
      }
      return;
    }

    if (
      !inInput &&
      (ev.key.startsWith("Arrow") || ev.key === "Home" || ev.key === "End" || ev.key === "Enter" || ev.key === "Escape")
    ) {
      ev.preventDefault();
    } else if (inInput && (ev.key === "Escape" || ev.key === "ArrowDown")) {
      ev.preventDefault();
    }

    state = res.state;
    if (
      !inInput &&
      source === "option" &&
      ev.key === "Enter" &&
      res.state === prevState &&
      res.effect &&
      res.effect.type === "inspect"
    ) {
      dispatchEffect(res.effect);
      return;
    }
    const moveDomFocus =
      !inInput &&
      showList &&
      (Boolean(res.effect && res.effect.moveDomFocus) ||
        (res.effect && (res.effect.type === "focus" || res.effect.type === "change")));
    const focusAfterInput = inInput && Boolean(res.effect && res.effect.moveDomFocus);
    const optionChoiceId = source === "option" && optionEl ? optionEl.dataset.apChoiceId || null : null;
    const rootNode = root.getRootNode ? root.getRootNode() : document;
    const activeEl = rootNode && "activeElement" in rootNode ? rootNode.activeElement : document.activeElement;
    const optionIsActive = Boolean(optionEl && activeEl instanceof Element && optionEl.contains(activeEl));
    const isIgnoredDigitKey =
      /^[0-9]$/.test(ev.key) &&
      res.state.ignoredDigits !== prevState.ignoredDigits &&
      res.state.ignoredDigits.length > 0;
    const isMatchingDigitKey =
      /^[0-9]$/.test(ev.key) &&
      prevState.digitFocus &&
      allowsDigitFocus(prevState.choices.length) &&
      !prevState.filter.trim();
    const isOptionNavKey = ev.key.startsWith("Arrow") || ev.key === "Home" || ev.key === "End";
    const isClearIgnoredEscape =
      ev.key === "Escape" &&
      !prevState.filter &&
      prevState.ignoredDigits.length > 0 &&
      res.state.ignoredDigits.length === 0;
    const isClearFilterEscape = ev.key === "Escape" && Boolean(prevState.filter) && !res.state.filter;
    const preserveFocusId =
      !inInput &&
      showList &&
      source === "option" &&
      optionIsActive &&
      Boolean(optionChoiceId) &&
      prevState.focusedId === optionChoiceId &&
      res.state.focusedId === optionChoiceId &&
      !res.effect &&
      (isIgnoredDigitKey || isMatchingDigitKey || isOptionNavKey || isClearIgnoredEscape || isClearFilterEscape)
        ? optionChoiceId
        : null;
    render({ focusOption: moveDomFocus || focusAfterInput, preserveFocusId });
    if (res.effect) dispatchEffect(res.effect);
  }

  root.addEventListener("click", handleClick);
  root.addEventListener("keydown", handleRootKeydown);
  filterInput.addEventListener("input", handleFilterInput);
  const hasShortcutTarget = Boolean(
    shortcutTarget &&
      (typeof shortcutTarget === "object" || typeof shortcutTarget === "function") &&
      typeof shortcutTarget.addEventListener === "function",
  );
  if (hasShortcutTarget) {
    let targetRoots = shortcutTargetRoots.get(shortcutTarget);
    if (!targetRoots) {
      targetRoots = new Set();
      shortcutTargetRoots.set(shortcutTarget, targetRoots);
    }
    targetRoots.add(root);
    shortcutTarget.addEventListener("keydown", handleShortcutKeydownCapture, true);
    shortcutTarget.addEventListener("keydown", handleKeydown);
  }

  render();

  return {
    getState() {
      return {
        ...state,
        choices: state.choices.map((c) => ({ ...c })),
        ignoredDigits: state.ignoredDigits.slice(),
        recordState: { ...state.recordState },
      };
    },
    getFocused() {
      return getFocusedChoice(state, filterFn);
    },
    setFocus(id) {
      apply({ type: "focus", id });
    },
    setFilter(query) {
      apply({ type: "filter", query });
    },
    setChoices(choices, focusedId) {
      apply({ type: "setChoices", choices, focusedId });
    },
    setRecordState(recordState, opts = {}) {
      apply({ type: "setRecordState", recordState, keepChooserOpen: Boolean(opts.keepChooserOpen) });
    },
    update(patch = {}) {
      if (destroyed) return;
      if (patch.copy) copy = resolveCopy(patch.copy);
      if (typeof patch.showList === "boolean") showList = patch.showList;
      if (typeof patch.showPreview === "boolean") showPreview = patch.showPreview;
      if (typeof patch.showOptionPick === "boolean") showOptionPick = patch.showOptionPick;
      if (typeof patch.filterable === "boolean" || patch.filterable === null) filterable = patch.filterable;
      const filterFnUpdated = "filterFn" in patch;
      if (filterFnUpdated) filterFn = typeof patch.filterFn === "function" ? patch.filterFn : undefined;
      if (patch.onPick !== undefined) onPick = patch.onPick;
      if (patch.onFocus !== undefined) onFocus = patch.onFocus;
      if (patch.onUndo !== undefined) onUndo = patch.onUndo;
      if (patch.onChange !== undefined) onChange = patch.onChange;
      if (patch.onInspect !== undefined) {
        onInspect = patch.onInspect;
        state = { ...state, hasInspect: Boolean(onInspect) };
      }
      if (patch.choices) {
        state = reducePick(state, { type: "setChoices", choices: patch.choices, focusedId: patch.focusedId }, filterFn).state;
      } else if (patch.focusedId) {
        state = reducePick(state, { type: "focus", id: patch.focusedId }, filterFn).state;
      }
      if (filterFnUpdated && !patch.choices) {
        const visible = getVisibleChoices(state, filterFn);
        if (!state.focusedId || !visible.some((c) => c.id === state.focusedId)) {
          const focusedId = visible.length > 0 ? visible[0].id : null;
          if (focusedId !== state.focusedId) {
            state = { ...state, focusedId, latchedChoiceId: null };
          }
        }
      }
      const structuralChange = Boolean(
        patch.choices || patch.focusedId || filterFnUpdated || !showList || !showOptionPick,
      );
      let recordTransition = null;
      if (structuralChange) {
        cancelPendingOptInPick();
      } else if (patch.recordState) {
        recordTransition = prepareRecordStateTransition(state, patch.recordState);
      } else if (pendingOptInPick && !isPendingOptInValid(pendingOptInPick, state)) {
        cancelPendingOptInPick();
      }
      if (patch.recordState) {
        state = reducePick(
          state,
          { type: "setRecordState", recordState: patch.recordState, keepChooserOpen: Boolean(patch.keepChooserOpen) },
          filterFn,
        ).state;
      }
      render();
      if (recordTransition) {
        finishRecordStateTransition(recordTransition, false);
      }
    },
    destroy() {
      destroyed = true;
      cancelPendingOptInPick();
      renderSeq += 1;
      mountedRoots.delete(root);
      root.removeEventListener("click", handleClick);
      root.removeEventListener("keydown", handleRootKeydown);
      filterInput.removeEventListener("input", handleFilterInput);
      if (hasShortcutTarget) {
        const targetRoots = shortcutTargetRoots.get(shortcutTarget);
        if (targetRoots) {
          targetRoots.delete(root);
          if (targetRoots.size === 0) shortcutTargetRoots.delete(shortcutTarget);
        }
        if (typeof shortcutTarget.removeEventListener === "function") {
          shortcutTarget.removeEventListener("keydown", handleShortcutKeydownCapture, true);
          shortcutTarget.removeEventListener("keydown", handleKeydown);
        }
      }
      root.remove();
    },
  };
}
