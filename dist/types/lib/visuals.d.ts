import type { ChartBlock } from "../types.ts";
export declare function renderCodeHtml(source: string, language?: string): string;
export declare function renderChartSvg(input: ChartBlock, options?: {
    width?: number;
}): string;
export declare function buildFlowSvgMarkup(format: "mermaid" | "dot", source: string, label?: string): string | null;
export declare function renderFlowVisual(host: HTMLElement, kind: string, source: string, label?: string): boolean;
