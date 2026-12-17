export type ConsequenceTone = "plain" | "info" | "good" | "warn" | "bad";

export interface DifferenceValue {
  value: string;
  label: string;
  hint?: string;
}

export interface DecidingDifference {
  id: string;
  label: string;
  prompt?: string;
  values: DifferenceValue[];
  when?: Record<string, string>;
}

export interface ConsequenceDef {
  id: string;
  label: string;
  hint?: string;
}

export interface ConsequenceCell {
  text: string;
  detail?: string;
  tone?: ConsequenceTone;
  mark?: string;
  diffKey?: string;
}

export type ConsequenceValue = string | ConsequenceCell;

export interface CompareOption {
  id: string;
  label: string;
  summary?: string;
  note?: string;
  traits: Record<string, string | string[]>;
  consequences: Record<string, ConsequenceValue>;
  ruledOut?: boolean;
  badge?: string;
  ruledOutReason?: string;
}

export interface CompareCopy {
  differencesHeading?: string;
  allValuesLabel?: string;
  filterPlaceholder?: string;
  filterLabel?: string;
  resetLabel?: string;
  recommendedBadge?: string;
  pinnedBadge?: string;
  comparingBadge?: string;
  alternativesHeading?: string;
  excludedHeading?: string;
  sameOptionNotice?: string;
  pinnedExcludedNotice?: string;
  showAllConsequencesLabel?: string;
  showDifferencesOnlyLabel?: string;
  differsBadge?: string;
  sameBadge?: string;
  prevLabel?: string;
  nextLabel?: string;
  emptyMatchMessage?: string;
  ruledOutBadge?: string;
  consequencesHeading?: string;
}

export interface CompareSpec {
  title?: string;
  subtitle?: string;
  recommendedId: string;
  initialCompareId?: string;
  differences: DecidingDifference[];
  consequences: ConsequenceDef[];
  options: CompareOption[];
  copy?: CompareCopy;
  searchable?: boolean;
}

export interface CompareState {
  selected: Record<string, string>;
  order: string[];
  query: string;
  comparedId: string | null;
  differencesOnly: boolean;
  showExcluded: boolean;
}

export interface ActiveDifference extends DecidingDifference {
  selectedValue: string | null;
  allCount: number;
  valueCounts: Record<string, number>;
}

export interface ExcludedOption {
  option: CompareOption;
  failedDifferences: string[];
  failedQuery: boolean;
}

export interface NarrowResult {
  activeDifferences: ActiveDifference[];
  selected: Record<string, string>;
  order: string[];
  query: string;
  matched: CompareOption[];
  excluded: ExcludedOption[];
  pinnedMatched: boolean;
  pinnedExclusion: { failedDifferences: string[]; failedQuery: boolean } | null;
  hasActiveFilters: boolean;
}

export interface NormalizedConsequenceCell {
  text: string;
  detail: string;
  tone: ConsequenceTone;
  mark: string;
  diffKey: string;
}

export interface ComparedConsequenceRow {
  id: string;
  label: string;
  hint: string;
  pinned: NormalizedConsequenceCell;
  compared: NormalizedConsequenceCell;
  differs: boolean;
}

export interface ComparisonResult {
  narrow: NarrowResult;
  pinned: CompareOption;
  compared: CompareOption;
  sameAsPinned: boolean;
  comparedIsExcluded: boolean;
  rows: ComparedConsequenceRow[];
  visibleRows: ComparedConsequenceRow[];
  partCount: number;
  totalRows: number;
  firstParting: ComparedConsequenceRow | null;
}

export type CompareAction =
  | { type: "select-difference"; id: string; value: string | null }
  | { type: "clear-difference"; id: string }
  | { type: "pop-difference" }
  | { type: "set-query"; query: string }
  | { type: "compare"; optionId: string }
  | { type: "step"; delta: number }
  | { type: "toggle-differences-only" }
  | { type: "toggle-excluded" }
  | { type: "reset" };

export interface CompareMountOptions {
  state?: Partial<CompareState>;
  globalKeys?: boolean;
  renderVisual?: (option: CompareOption, container: HTMLElement, role: "pinned" | "compared") => void;
  onCompare?: (result: ComparisonResult) => void;
  onStateChange?: (state: CompareState) => void;
}

export interface CompareHandle {
  readonly problems: string[];
  getState(): CompareState;
  getResult(): ComparisonResult | null;
  setState(patch: Partial<CompareState>): void;
  update(spec: CompareSpec): void;
  destroy(): void;
}

export const STYLES: string;

export function validate(spec: unknown): string[];
export function getActiveDifferences(spec: CompareSpec, selected?: Record<string, string>): DecidingDifference[];
export function createState(spec: CompareSpec, initial?: Partial<CompareState>): CompareState;
export function narrow(spec: CompareSpec, state: Partial<CompareState>): NarrowResult;
export function resolveComparison(spec: CompareSpec, state: Partial<CompareState>): ComparisonResult;
export function reduceState(spec: CompareSpec, state: Partial<CompareState>, action: CompareAction): CompareState;
export function mount(host: HTMLElement, spec: CompareSpec, opts?: CompareMountOptions): CompareHandle;
