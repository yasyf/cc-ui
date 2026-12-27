export const MAX_DIGIT_FOCUS_CHOICES: 9;

export type BadgeTone = "accent" | "good" | "warn" | "bad" | "muted";

export interface PickChoice {
  id: string;
  label: string;
  summary?: string;
  detail?: string;
  cost?: string;
  group?: string;
  badge?: string;
  badgeTone?: BadgeTone;
  struck?: boolean;
  struckReason?: string;
}

export interface StablePick {
  id: string;
  label: string;
}

export type PickRecordState =
  | { status: "idle" }
  | { status: "pending"; id: string; label: string; detail?: string }
  | { status: "recorded"; id: string; label: string; detail?: string; canUndo?: boolean; canChange?: boolean }
  | { status: "error"; message: string; id?: string; label?: string; detail?: string };

export interface PickCopy {
  listLabel?: string;
  filterPlaceholder?: string;
  filterAriaLabel?: string;
  clearFilterLabel?: string;
  emptyFilterText?: (query: string) => string;
  countText?: (shown: number, total: number) => string;
  pickButtonText?: (choice: PickChoice, recordState: PickRecordState) => string;
  alreadyRecordedButtonText?: (choice: PickChoice) => string;
  noSelectionButtonText?: string;
  pendingText?: (id: string, label: string, detail?: string) => string;
  recordedHeading?: (id: string, label: string, detail?: string) => string;
  errorHeading?: (message: string) => string;
  undoLabel?: string;
  changeLabel?: string;
  cancelChangeLabel?: string;
  dismissNoticeLabel?: string;
  ignoredDigitText?: (digits: readonly string[], choiceCount: number) => string;
  focusHintNote?: (choiceCount: number, digitFocusAllowed: boolean) => string;
  recordedBadge?: string;
  struckPrefix?: string;
  previewHeading?: string;
  barAriaLabel?: string;
  barTargetText?: (choice: PickChoice) => string;
  barPendingHint?: string;
  barSameRecordedHint?: string;
  barExploreHint?: string;
  barNoSelectionHint?: string;
  enterKeyHint?: string;
}

export interface PickState {
  choices: PickChoice[];
  filter: string;
  focusedId: string | null;
  recordState: PickRecordState;
  changing: boolean;
  latchedChoiceId: string | null;
  ignoredDigits: string[];
  digitFocus: boolean;
  commitOnOptionEnter: boolean;
  hasInspect: boolean;
}

export type PickEffect =
  | { type: "pick"; choice: StablePick }
  | { type: "focus"; choice: PickChoice; moveDomFocus?: boolean }
  | { type: "undo"; recorded: StablePick }
  | { type: "change"; recorded: StablePick }
  | { type: "inspect"; choice: PickChoice };

export type PickAction =
  | { type: "setChoices"; choices: PickChoice[]; focusedId?: string | null }
  | { type: "setRecordState"; recordState: PickRecordState; keepChooserOpen?: boolean }
  | { type: "focus"; id: string }
  | { type: "moveFocus"; delta?: number; to?: "first" | "last" }
  | { type: "filter"; query: string }
  | { type: "clearIgnoredDigits" }
  | { type: "activate"; id?: string }
  | { type: "undo" }
  | { type: "change" }
  | { type: "cancelChange" }
  | {
      type: "key";
      key: string;
      ctrlKey?: boolean;
      metaKey?: boolean;
      altKey?: boolean;
      repeat?: boolean;
      inInput?: boolean;
      source?: "host" | "option" | "pick-button" | "other-control";
    };

export interface PickStateConfig {
  choices?: PickChoice[];
  focusedId?: string | null;
  recordState?: PickRecordState;
  filter?: string;
  openChooserWhenRecorded?: boolean;
  digitFocus?: boolean;
  commitOnOptionEnter?: boolean;
  hasInspect?: boolean;
  filterFn?: (choice: PickChoice, query: string) => boolean;
}

export interface MountAnswerPickOptions extends PickStateConfig {
  copy?: PickCopy;
  showList?: boolean;
  showPreview?: boolean;
  /** Opt-in per-option Pick button (requires `showList !== false`). No changed-choice guard: use only for practice, not live decisions or swapping questions under a user; never mutate inputs in place, replace choices via `setChoices` or `update({ choices })`. */
  showOptionPick?: boolean;
  filterable?: boolean | null;
  shortcutTarget?: EventTarget | null;
  onPick?: (choice: StablePick) => void;
  onFocus?: (choice: PickChoice) => void;
  onUndo?: (recorded: StablePick) => void;
  onChange?: (recorded: StablePick) => void;
  onInspect?: (choice: PickChoice) => void;
}

export interface AnswerPickUpdatePatch {
  choices?: PickChoice[];
  focusedId?: string | null;
  recordState?: PickRecordState;
  keepChooserOpen?: boolean;
  copy?: PickCopy;
  showList?: boolean;
  showPreview?: boolean;
  /** Opt-in per-option Pick button (requires `showList !== false`). No changed-choice guard: use only for practice, not live decisions or swapping questions under a user; never mutate inputs in place, replace choices via `setChoices` or `update({ choices })`. */
  showOptionPick?: boolean;
  filterable?: boolean | null;
  filterFn?: ((choice: PickChoice, query: string) => boolean) | undefined;
  onPick?: ((choice: StablePick) => void) | null;
  onFocus?: ((choice: PickChoice) => void) | null;
  onUndo?: ((recorded: StablePick) => void) | null;
  onChange?: ((recorded: StablePick) => void) | null;
  onInspect?: ((choice: PickChoice) => void) | null;
}

export interface AnswerPickHandle {
  getState(): PickState;
  getFocused(): PickChoice | null;
  setFocus(id: string): void;
  setFilter(query: string): void;
  setChoices(choices: PickChoice[], focusedId?: string | null): void;
  /**
   * Update the record state. For opt-in `showOptionPick` record-state transitions on every route (including `pending` delivered during or after `onPick`),
   * re-entrant `setRecordState` or `update` calls (including structural changes) or throws from render callbacks such as `copy.pendingText` or `copy.errorHeading`
   * are not supported and can drop pending tracking, refusal reveal, or keyboard focus restoration (leaving focus on `body`).
   */
  setRecordState(recordState: PickRecordState, opts?: { keepChooserOpen?: boolean }): void;
  /**
   * Apply a partial update. For opt-in `showOptionPick` record-state transitions on every route (including `pending` delivered during or after `onPick`),
   * re-entrant `setRecordState` or `update` calls (including structural or nested `pending` updates) or throws from render callbacks such as `copy.pendingText` or `copy.errorHeading`
   * are not supported and can drop pending tracking, refusal reveal, or keyboard focus restoration (leaving focus on `body`).
   */
  update(patch: AnswerPickUpdatePatch): void;
  destroy(): void;
}

export function validateChoices(choices: unknown): string[];
export function allowsDigitFocus(choiceCount: number): boolean;
export function shortcutHintForIndex(choiceCount: number, index: number, filter?: string): string | null;
export function filterChoices(
  choices: readonly PickChoice[],
  query: string,
  customFilter?: (choice: PickChoice, query: string) => boolean,
): PickChoice[];
export function createPickState(config?: PickStateConfig): PickState;
export function getVisibleChoices(
  state: PickState,
  customFilter?: (choice: PickChoice, query: string) => boolean,
): PickChoice[];
export function getFocusedChoice(
  state: PickState,
  customFilter?: (choice: PickChoice, query: string) => boolean,
): PickChoice | null;
export function isChooserOpen(state: PickState): boolean;
export function canActivatePick(
  state: PickState,
  customFilter?: (choice: PickChoice, query: string) => boolean,
  choiceId?: string | null,
): boolean;
export function reducePick(
  state: PickState,
  action: PickAction,
  customFilter?: (choice: PickChoice, query: string) => boolean,
): { state: PickState; effect?: PickEffect };
export function mountAnswerPick(host: Element, options?: MountAnswerPickOptions): AnswerPickHandle;
