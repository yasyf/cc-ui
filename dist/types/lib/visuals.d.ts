import type { ChartBlock } from "../types.ts";
export declare function renderCodeHtml(source: string, language?: string): string;
export declare function renderMermaidSvg(source: string): string;
export declare function renderDotSvg(source: string): string;
export declare function renderChartSvg(input: ChartBlock | Record<string, unknown>): string;
export declare function renderCompareVisualHtml(source: string): string;
