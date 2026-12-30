import type { CardRenderer, CodeHighlighter, CompletionChunk, PageDoc, RowsMap, RunStepsLoader, ScopeRows, VisualRenderer } from "./types.ts";
export declare class CcPage extends HTMLElement {
    #private;
    constructor();
    static observedAttributes: string[];
    attributeChangedCallback(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    get doc(): PageDoc | null;
    set doc(value: PageDoc | null);
    get rows(): RowsMap;
    set rows(value: RowsMap);
    get now(): number | null;
    set now(value: number | null);
    get cardRenderer(): CardRenderer | null;
    set cardRenderer(fn: CardRenderer | null);
    get visualRenderer(): VisualRenderer | null;
    set visualRenderer(fn: VisualRenderer | null);
    get codeHighlighter(): CodeHighlighter | null;
    set codeHighlighter(fn: CodeHighlighter | null);
    get loadSteps(): RunStepsLoader | null;
    set loadSteps(fn: RunStepsLoader | null);
    updateRows(scopeOrMap: string | RowsMap, patchRows?: ScopeRows): void;
    completeResponse(requestId: string, chunk: CompletionChunk): void;
}
export declare function defineCcPage(tag?: string): void;
