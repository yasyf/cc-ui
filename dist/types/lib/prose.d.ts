import type { CodeHighlighter, TableRow } from "../types.ts";
export interface VisualMountSlot {
    key: string;
    format: string;
    source: string;
    title?: string;
}
export interface ProseVisuals {
    mounts?: VisualMountSlot[];
    keyPrefix?: string;
    codeHighlighter?: CodeHighlighter | null;
}
export declare function urlLabel(raw: string): string;
export declare function renderLink(href: string | undefined | null, label: string, cls?: string): string;
export declare function inline(text: string): string;
export declare function renderTable(columns: string[], rows: TableRow[]): string;
export declare function prose(text: string, visuals?: ProseVisuals): string;
