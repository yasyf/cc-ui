import type { CostRow, DiffBlock, DiffRow, MetricsRow, MomentRow, RunBlock, RunRow, TimelineBlock } from "../types.ts";
import type { LoadedRunSteps } from "./index.ts";
export declare function renderTimelineBlock(block: TimelineBlock, moments: MomentRow[]): string;
export declare function renderMetricsBlock(metrics: MetricsRow | undefined): string;
export declare function renderCostBlock(cost: CostRow | undefined): string;
export declare function renderDiffBlock(block: DiffBlock, diffs: DiffRow[]): string;
export declare function renderRunBlock(block: RunBlock, runs: RunRow[], now: number, runSteps: Map<string, LoadedRunSteps>, hasStepsLoader: boolean): string;
