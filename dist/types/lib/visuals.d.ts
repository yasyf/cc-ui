import type { ChartBlock, CodeLanguageConfig, CodeLanguages } from "../types.ts";
export declare function normalizeCodeLanguageConfig(raw: unknown): CodeLanguageConfig | null;
export declare function normalizeCodeLanguages(raw: unknown): CodeLanguages;
export declare function hasCodeLanguage(language: string, codeLanguages?: CodeLanguages | null): boolean;
export declare function renderCodeHtml(source: string, language?: string, codeLanguages?: CodeLanguages | null): string;
export declare function renderChartSvg(input: ChartBlock): string;
export declare function buildFlowSvgMarkup(format: "mermaid" | "dot", source: string, label?: string): string | null;
export declare function renderFlowVisual(host: HTMLElement, kind: string, source: string, label?: string): boolean;
