import type { TableRow } from "../types.ts";
export declare function urlLabel(raw: string): string;
export declare function renderLink(href: string | undefined | null, label: string, cls?: string): string;
export declare function inline(text: string): string;
export declare function renderTable(columns: string[], rows: TableRow[]): string;
export declare function prose(text: string): string;
