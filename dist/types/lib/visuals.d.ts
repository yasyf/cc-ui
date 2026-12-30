import type { ChartBlock, CodeHighlighter } from "../types.ts";
export declare function renderHostCodeTokens(source: string, language: string, codeHighlighter?: CodeHighlighter | null): string | null;
export declare function renderCodeHtml(source: string, language?: string, codeHighlighter?: CodeHighlighter | null): string;
export declare function renderChartSvg(input: ChartBlock): string;
export declare function buildFlowSvgMarkup(format: "mermaid" | "dot", source: string, label?: string): string | null;
export declare function renderFlowVisual(host: HTMLElement, kind: string, source: string, label?: string): boolean;
