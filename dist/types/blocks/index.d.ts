import type { Block, CodeHighlighter, Glance, PageDoc, RowsMap, RunStep, ScopeRows } from "../types.ts";
import { type ArchMountSlot, type HostedCardSlot, type VisualMountSlot } from "./queue.ts";
export type { ArchMountSlot, HostedCardSlot, VisualMountSlot };
export interface LoadedRunSteps {
    status: "loading" | "loaded" | "error";
    steps: RunStep[];
    next?: number;
    error?: string;
    refreshing?: boolean;
}
export interface RenderState {
    rows: RowsMap;
    now: number;
    storySteps: Map<string, number>;
    groupTabs: Map<string, number>;
    archMounts: ArchMountSlot[];
    visualMounts?: VisualMountSlot[];
    runSteps: Map<string, LoadedRunSteps>;
    hasStepsLoader: boolean;
    hostedCards: HostedCardSlot[] | null;
    headless: boolean;
    codeHighlighter?: CodeHighlighter | null;
}
export declare function blockKeyOf(block: Block, index: number): string;
export declare function resolveRows(rows: RowsMap, scope?: string, blockId?: string): ScopeRows;
export declare function renderGlance(glance: Glance): string;
export declare function renderPageHtml(doc: PageDoc, state: RenderState): string;
