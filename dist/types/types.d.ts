import type { ArchDoc } from "./arch-map.js";
export type { ArchDoc, ArchEdge, ArchGroup, ArchHandle, ArchNode, ArchNote, ArchStep, ArchView, } from "./arch-map.js";
export type Tone = "plain" | "info" | "good" | "warn" | "bad";
export type Scope = string;
export type StatusState = "todo" | "pending" | "working" | "waiting" | "blocked" | "failed" | "done" | "skipped" | "stopped";
export interface Glance {
    tone: Tone;
    status: string;
    changed?: string;
    next: string;
    why?: string;
}
export interface BlockBase {
    id?: string;
    title?: string;
    tab?: string;
    text?: string;
    fold?: boolean;
    group?: string;
}
export interface TextBlock extends BlockBase {
    kind: "text";
    text: string;
}
export interface StoryBeat {
    label: string;
    text: string;
}
export interface StoryBeatsBlock extends BlockBase {
    kind: "story";
    beats: StoryBeat[];
}
export interface StoryDocBlock extends BlockBase {
    kind: "story";
    happened: string;
    matters: string;
    rulings?: string[];
}
export type StoryBlock = StoryBeatsBlock | StoryDocBlock;
export interface CalloutBlock extends BlockBase {
    kind: "callout";
    text: string;
    tone?: Tone;
}
export interface RiskBlock extends BlockBase {
    kind: "risk";
    text: string;
    tone?: "warn" | "bad";
}
export interface CompareOption {
    title: string;
    consequence?: string;
    points?: string[];
    code?: string;
    language?: string;
    recommended?: boolean;
}
export interface CompareBlock extends BlockBase {
    kind: "compare";
    options: CompareOption[];
}
export interface BeforeAfterImage {
    src: string;
    alt: string;
    caption?: string;
    label?: string;
}
export interface BeforeAfterBlock extends BlockBase {
    kind: "before_after";
    before: string | BeforeAfterImage;
    after: string | BeforeAfterImage;
    caption?: string;
}
export interface VideoChapter {
    at: number;
    label: string;
}
export interface VideoBlock extends BlockBase {
    kind: "video";
    src: string;
    poster?: string;
    alt?: string;
    caption?: string;
    chapters?: VideoChapter[];
}
export interface ImageBlock extends BlockBase {
    kind: "image";
    src: string;
    alt: string;
    caption?: string;
}
export interface TonedTableCell {
    text: string;
    tone?: Tone;
}
export type TableCell = string | TonedTableCell;
export interface TonedTableRow {
    cells: TableCell[];
    tone?: Tone;
}
export type TableRow = TableCell[] | TonedTableRow;
export interface TableBlock extends BlockBase {
    kind: "table";
    columns: string[];
    rows: TableRow[];
}
export interface DocOption {
    label: string;
    detail?: string;
    cost?: string;
}
export interface OptionsBlock extends BlockBase {
    kind: "options";
    options: DocOption[];
    recommended?: string;
    card?: string;
}
export interface StatusItem {
    label?: string;
    state: StatusState;
    text: string;
}
export interface StatusBlock extends BlockBase {
    kind: "status";
    state?: StatusState;
    text?: string;
    items?: StatusItem[];
}
export interface PrLead {
    why?: string;
    what?: string;
    downstream?: string;
}
export interface PrSections {
    summary?: string;
    refresher?: string;
    stored_data?: string;
    surprise?: string;
    hate_most?: string;
    show_me?: string;
    plan?: string;
    port?: string;
    staging?: string;
    body?: string;
}
export interface PrVideoMedia {
    kind: "video";
    src: string;
    poster?: string;
    alt?: string;
    caption?: string;
    chapters?: VideoChapter[];
}
export interface PrImageMedia {
    kind: "image";
    src: string;
    alt: string;
    caption?: string;
}
export type PrMediaItem = PrVideoMedia | PrImageMedia;
export interface PrDiagramItem {
    title?: string;
    caption?: string;
    arch?: ArchDoc;
    source?: string;
    format?: "mermaid" | "dot";
}
export interface PrCheckItem {
    name: string;
    state: string;
    url?: string;
}
export interface PrChecksSummary {
    state?: "pass" | "fail" | "pending" | "none";
    total?: number;
    passed?: number;
    failed?: number;
    pending?: number;
    skipped?: number;
    failing?: string[];
    items?: PrCheckItem[];
}
export type PrChecks = "pass" | "fail" | "pending" | "none" | Record<string, string> | PrChecksSummary;
export interface PrReviewer {
    author: string;
    state: string;
}
export interface PrReviewDetail {
    decision?: "approved" | "changes" | "stale" | "pending" | "none";
    summary?: string;
    reviewers?: PrReviewer[];
}
export type PrReview = "approved" | "changes" | "stale" | "pending" | "none" | PrReviewDetail;
export interface PrStackItem {
    key?: string;
    number?: number;
    title?: string;
    head?: string;
    status?: string;
    url?: string;
    href?: string;
    current?: boolean;
}
export interface PrStack {
    position?: number;
    total?: number;
    label?: string;
    decides?: boolean;
    items?: PrStackItem[];
}
export interface PrAnswered {
    label: string;
    at?: number;
    head?: string;
    error?: string;
}
export interface ChangeBlock extends BlockBase {
    kind: "change";
    change?: string;
    scope?: Scope;
    key?: string;
    repo?: string;
    number?: number;
    card?: string;
    headline?: string;
    url?: string;
    href?: string;
    author?: string;
    base?: string;
    branch?: string;
    head?: string;
    askedHead?: string;
    carried?: string[];
    status?: string;
    tone?: Tone;
    checks?: PrChecks;
    review?: PrReview;
    options?: string[];
    answered?: PrAnswered;
    lead?: PrLead;
    risk?: string;
    blocker?: string;
    sections?: PrSections;
    media?: PrMediaItem[];
    diagrams?: PrDiagramItem[];
    stack?: PrStack;
    files?: number | string[];
    labels?: string[];
    additions?: number;
    deletions?: number;
    changedFiles?: number;
    refused?: string;
    since?: number;
}
export interface DiagramBlock extends BlockBase {
    kind: "diagram";
    arch?: ArchDoc;
    source?: string;
    format?: "mermaid" | "dot";
    caption?: string;
}
export interface ChartDatum {
    x: string | number;
    y: number;
    series?: string;
}
export interface ChartBlock extends BlockBase {
    kind: "chart";
    spec?: Record<string, unknown>;
    chartType?: "bar" | "line" | "area";
    data?: ChartDatum[];
    xLabel?: string;
    yLabel?: string;
    caption?: string;
}
export interface CodeBlock extends BlockBase {
    kind: "code";
    source: string;
    language?: string;
    caption?: string;
}
export type CodeTokenKind = "kw" | "str" | "num" | "com" | "type" | "lit" | "fn" | "var" | "op" | "plain";
export interface CodeTokenSpan {
    text: string;
    kind?: CodeTokenKind | string | null;
}
/**
 * Optional host hook that tokenizes code for languages the host already knows
 * (for example highlight.js grammars registered from a repo's `[site] grammars`).
 *
 * Return `null` or `undefined` to keep cc-ui's default highlighting/plain fallback.
 * Every span's `text` is HTML-escaped and concatenated text must match `source`
 * exactly; malformed or mismatched results fall back to cc-ui defaults.
 */
export type CodeHighlighter = (source: string, language: string) => readonly CodeTokenSpan[] | null | undefined;
export interface DiffLine {
    kind: "add" | "del" | "ctx";
    old?: number | null;
    new?: number | null;
    text: string;
}
export interface DiffHunk {
    new: number;
    section?: string;
    why?: string;
    lines: DiffLine[];
}
export interface DiffComment {
    id: string;
    path: string;
    line?: number | null;
    side?: "LEFT" | "RIGHT";
    author: string;
    body: string;
    bot?: boolean;
    mine?: boolean;
    url?: string;
    reply_to?: string;
}
export interface DiffFile {
    path: string;
    status?: "added" | "removed" | "renamed" | "modified" | "changed" | "copied";
    was?: string;
    added: number;
    removed: number;
    url?: string;
    hunks?: DiffHunk[];
}
export interface DiffBlock extends BlockBase {
    kind: "diff";
    scope?: Scope;
    items?: string[];
    files?: DiffFile[];
    comments?: DiffComment[];
}
export interface InlineTask {
    title: string;
    state: StatusState;
    role?: string;
    detail?: string;
    href?: string;
}
export interface TasksBlock extends BlockBase {
    kind: "tasks";
    scope?: Scope;
    items?: string[];
    tasks?: InlineTask[];
    groupByRole?: boolean;
}
export interface CardsBlock extends BlockBase {
    kind: "cards";
    scope?: Scope;
    items?: string[];
}
export interface LiveBlock extends BlockBase {
    kind: "live";
    scope?: Scope;
    items?: string[];
}
export interface StepImage {
    src: string;
    alt: string;
    caption?: string;
}
export interface StepSpec {
    label: string;
    items?: string[];
    orders?: string[];
    text?: string;
    state?: StatusState;
    done?: number;
    total?: number;
    image?: StepImage;
}
export interface ProgressBlock extends BlockBase {
    kind: "progress";
    scope?: Scope;
    items?: string[];
    steps?: StepSpec[];
}
export interface PathBlock extends BlockBase {
    kind: "path";
    scope?: Scope;
    steps: StepSpec[];
}
export interface TimelineEvent {
    at: number | string;
    text: string;
    kind?: string;
    detail?: string;
    tone?: Tone;
    url?: string;
    href?: string;
}
export interface TimelineBlock extends BlockBase {
    kind: "timeline";
    scope?: Scope;
    items?: string[];
    events?: TimelineEvent[];
    limit?: number;
}
export interface RunBlock extends BlockBase {
    kind: "run";
    run?: string;
    scope?: Scope;
    items?: string[];
    role?: string;
    status?: string;
    reason?: string;
    progress?: string;
    result?: string;
    produced?: ProducedRecord[];
    steps?: RunStep[];
    has_steps?: boolean;
    step_count?: number;
    dollars?: number;
    model?: string;
    host?: string;
    about?: string;
    attach?: string;
    started?: number | string;
    finished?: number | string;
    tokens?: Record<string, number>;
}
export interface CustomBlock extends BlockBase {
    kind: "custom";
    html?: string;
    css?: string;
    code?: string;
    scope?: Scope;
    items?: string[];
    height?: number;
}
export type Block = TextBlock | StoryBlock | CalloutBlock | RiskBlock | CompareBlock | BeforeAfterBlock | TableBlock | OptionsBlock | StatusBlock | ChangeBlock | VideoBlock | ImageBlock | DiagramBlock | ChartBlock | CodeBlock | DiffBlock | TasksBlock | CardsBlock | LiveBlock | ProgressBlock | PathBlock | TimelineBlock | RunBlock | CustomBlock;
export interface PageDoc {
    title: string;
    summary?: string;
    glance?: Glance;
    blocks: Block[];
}
export interface ProducedRecord {
    kind?: string;
    title: string;
    path?: string;
    url?: string;
    href?: string;
    body?: string;
}
export interface AttemptRow {
    id: string;
    role: string;
    status: string;
    reason?: string;
}
export interface TaskRow {
    id: string;
    title: string;
    role: string;
    state: string;
    queued?: number;
    started?: number;
    finished?: number;
    dollars?: number;
    record?: ProducedRecord;
    progress?: string;
    reason?: string;
    href?: string;
    attempts?: AttemptRow[];
}
export interface DecisionRow {
    id: string;
    card?: string;
    title: string;
    why?: string;
    body?: string;
    happened?: string;
    matters?: string;
    rulings?: string[];
    options: Array<string | DocOption>;
    recommended?: string;
    answered?: {
        label: string;
        at?: number;
        error?: string;
    };
    facts?: Array<{
        label: string;
        value: string;
    }>;
    href?: string;
    since?: number;
    rank?: number;
    blocks?: Array<{
        id: string;
        title: string;
    }>;
}
export interface PrRow {
    id: string;
    key?: string;
    repo?: string;
    number?: number;
    card?: string;
    title: string;
    headline?: string;
    url?: string;
    href?: string;
    author?: string;
    base?: string;
    branch?: string;
    head?: string;
    askedHead?: string;
    carried?: string[];
    status?: string;
    tone?: Tone;
    checks?: PrChecks;
    review?: PrReview;
    options?: string[];
    answered?: PrAnswered;
    lead?: PrLead;
    risk?: string;
    blocker?: string;
    sections?: PrSections;
    media?: PrMediaItem[];
    diagrams?: PrDiagramItem[];
    stack?: PrStack;
    files?: number | string[];
    labels?: string[];
    additions?: number;
    deletions?: number;
    changedFiles?: number;
    refused?: string;
    since?: number;
    group?: string;
}
export interface SubjectRow {
    id: string;
    kind?: string;
    title: string;
    status: string;
    open?: boolean;
    reason?: string;
    progress?: string;
    answer?: string;
    brief?: string;
    href?: string;
    attempts?: AttemptRow[];
}
export interface MomentRow {
    id?: string;
    at: number | string;
    kind: string;
    text: string;
    detail?: string;
    url?: string;
    href?: string;
}
export interface DiffRow {
    id: string;
    title?: string;
    head?: string;
    files: DiffFile[];
    comments?: DiffComment[];
    more?: number;
}
export interface RunStep {
    id?: string;
    tool: string;
    arg?: string;
    description?: string;
    ok?: boolean;
    at?: number | string;
    duration_ms?: number;
    input?: string;
    output?: string;
}
export interface RunStepsPage {
    steps: RunStep[];
    next?: number;
}
export type RunStepsLoader = (runId: string, after?: number) => Promise<RunStep[] | RunStepsPage> | RunStep[] | RunStepsPage;
export interface RunRow {
    id: string;
    role: string;
    title?: string;
    model?: string;
    host?: string;
    about?: string;
    attach?: string;
    status: string;
    reason?: string;
    progress?: string;
    started?: number | string;
    finished?: number | string;
    dollars?: number;
    tokens?: Record<string, number>;
    result?: string;
    produced?: ProducedRecord[];
    steps?: RunStep[];
    has_steps?: boolean;
    step_count?: number;
    href?: string;
}
export interface ScopeRows {
    tasks?: TaskRow[];
    decisions?: DecisionRow[];
    prs?: PrRow[];
    items?: SubjectRow[];
    moments?: MomentRow[];
    diffs?: DiffRow[];
    runs?: RunRow[];
    at?: number;
    [key: string]: unknown;
}
export type RowsMap = Record<string, ScopeRows>;
export interface CompletionChunk {
    delta?: string;
    done?: boolean;
    error?: string;
}
export interface AnswerPick {
    card: string;
    label: string;
}
export interface CcPageEventDetail {
    "cc-answer": {
        card: string;
        label: string;
        head?: string;
        fromCustom?: true;
    };
    "cc-answers": {
        picks: AnswerPick[];
        fromCustom?: true;
    };
    "cc-ask": {
        text: string;
        about?: string;
        fromCustom?: true;
    };
    "cc-input": {
        name: string;
        value: string;
        blockId?: string;
    };
    "cc-open": {
        route: string;
        fromCustom?: true;
    };
    "cc-load-steps": {
        runId: string;
        after?: number;
    };
    "cc-model": {
        id: string;
        messages: unknown[];
        fromCustom: true;
    };
}
export type CcPageEvent = {
    [K in keyof CcPageEventDetail]: {
        type: K;
    } & CcPageEventDetail[K];
}[keyof CcPageEventDetail];
export type CardBlockKind = "cards" | "change" | "options";
export interface DecisionCard extends DecisionRow {
    kind: "decision";
    card?: string;
    blockKind: CardBlockKind;
}
export interface PrCard extends PrRow {
    kind: "pr";
    card: string;
    blockKind: CardBlockKind;
}
export type HostCard = DecisionCard | PrCard;
/**
 * Host hook that renders a decision or PR card into a slotted light-DOM container.
 *
 * `<cc-page>` skips invoking this callback while the serialized `HostCard` digest
 * is unchanged. Whenever the digest changes (for example on `updateRows`) or the
 * callback itself changes, `<cc-page>` empties `el` with `el.replaceChildren()`
 * before calling `CardRenderer(card, el)`. A host that caches its previous markup
 * must treat `el.childNodes.length === 0` as a cache miss and repopulate `el`.
 */
export type CardRenderer = (card: HostCard, el: HTMLElement) => void;
export type VisualRenderer = (host: HTMLElement, kind: string, source: string) => Promise<boolean> | boolean;
