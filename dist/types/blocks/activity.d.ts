import type { CodeHighlighter, DiffBlock, DiffRow, MomentRow, RunBlock, RunRow, RunStep, TimelineBlock } from "../types.ts";
import type { LoadedRunSteps } from "./index.ts";
export declare function renderTimelineBlock(block: TimelineBlock, moments: MomentRow[]): string;
export declare function renderDiffBlock(block: DiffBlock, diffs: DiffRow[]): string;
export declare function stepNarration(step: RunStep): string;
export declare function renderRunBlock(block: RunBlock, runs: RunRow[], now: number, runSteps: Map<string, LoadedRunSteps>, hasStepsLoader: boolean, codeHighlighter?: CodeHighlighter | null): string;
