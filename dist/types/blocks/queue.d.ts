import type { ArchDoc, CardsBlock, ChangeBlock, DecisionRow, HostCard, LiveBlock, PathBlock, PrRow, ProgressBlock, SubjectRow } from "../types.ts";
export interface HostedCardSlot {
    slotName: string;
    card: HostCard;
}
export interface ArchMountSlot {
    key: string;
    doc: ArchDoc;
}
export interface VisualMountSlot {
    key: string;
    format: string;
    source: string;
    title?: string;
}
export interface PrMountTargets {
    archMounts: ArchMountSlot[];
    visualMounts?: VisualMountSlot[];
}
export declare function hostCardSlot(hostedCards: HostedCardSlot[], slotKey: string, card: HostCard): string;
export declare function renderDecisionCard(d: DecisionRow): string;
export declare function renderPrCard(pr: PrRow, mounts?: PrMountTargets, keyPrefix?: string): string;
export declare function renderSubjectRow(item: SubjectRow): string;
export declare function renderCardsBlock(block: CardsBlock, blockKey: string, decisions: DecisionRow[], prs: PrRow[], items: SubjectRow[], hostedCards?: HostedCardSlot[] | null, mounts?: PrMountTargets): string;
export declare function hasInlinePrFields(block: ChangeBlock): boolean;
export declare function renderChangeBlock(block: ChangeBlock, blockKey: string, prs: PrRow[], hostedCards?: HostedCardSlot[] | null, mounts?: PrMountTargets): string;
export declare function renderLiveBlock(block: LiveBlock, items: SubjectRow[]): string;
export declare function renderProgressBlock(block: ProgressBlock, items: SubjectRow[]): string;
export declare function renderPathBlock(block: PathBlock, items: SubjectRow[], key?: string): string;
