import type { ArchDoc, Block, Glance, PageDoc, RowsMap, RunStep, ScopeRows } from "../types.ts";
import { type HostedCardSlot } from "./queue.ts";
export type { HostedCardSlot };
export interface LoadedRunSteps {
    status: "loading" | "loaded" | "error";
    steps: RunStep[];
    next?: number;
    error?: string;
}
export interface ArchMountSlot {
    key: string;
    doc: ArchDoc;
}
export interface RenderState {
    rows: RowsMap;
    now: number;
    storySteps: Map<string, number>;
    groupTabs: Map<string, number>;
    waitsIndex: Map<string, number>;
    approvePicks: Map<string, Set<string>>;
    archMounts: ArchMountSlot[];
    runSteps: Map<string, LoadedRunSteps>;
    hasStepsLoader: boolean;
    hostedCards: HostedCardSlot[] | null;
    headless: boolean;
}
export declare function blockKeyOf(block: Block, index: number): string;
export declare function resolveRows(rows: RowsMap, scope?: string, blockId?: string): ScopeRows;
export declare function renderGlance(glance: Glance): string;
export declare function renderPageHtml(doc: PageDoc, state: RenderState): string;
