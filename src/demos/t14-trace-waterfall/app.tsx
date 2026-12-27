import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  TraceWaterfall,
  type TraceWaterfallResolvedCall,
  type TraceWaterfallScale,
} from "../../pieces/trace-waterfall/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  DEFAULT_T14_WATERFALL_SCALE,
  PRACTICE_BANNER_TEXT,
  T14_WATERFALL_ACTOR,
  T14_WATERFALL_CALLS,
  T14_WATERFALL_CARD_DESCRIPTION,
  T14_WATERFALL_CARD_TITLE,
  T14_WATERFALL_RUN_COST,
  T14_WATERFALL_RUN_END_SEC,
  T14_WATERFALL_RUN_ID,
  T14_WATERFALL_RUN_START_SEC,
  T14_WATERFALL_TASK_ID,
  T14_WATERFALL_TITLE,
} from "./data.ts";

export interface T14TraceWaterfallAppProps {
  initialScale?: TraceWaterfallScale;
  initialSelectedId?: string | null;
}

export function T14TraceWaterfallApp({
  initialScale = DEFAULT_T14_WATERFALL_SCALE,
  initialSelectedId = null,
}: T14TraceWaterfallAppProps) {
  const [scale, setScale] = React.useState<TraceWaterfallScale>(initialScale);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialSelectedId,
  );
  const [resetEpoch, setResetEpoch] = React.useState<number>(0);

  const handleReset = React.useCallback(() => {
    setScale(initialScale);
    setSelectedId(initialSelectedId);
    setResetEpoch((count) => count + 1);
  }, [initialScale, initialSelectedId]);

  const handleSelect = React.useCallback(
    (call: TraceWaterfallResolvedCall | null) => {
      setSelectedId(call?.id ?? null);
    },
    [],
  );

  const handleAppKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (
        event.repeat &&
        (event.key === "Enter" ||
          event.key === " " ||
          event.key === "Spacebar" ||
          event.key === "Escape")
      ) {
        event.preventDefault();
      }
    },
    [],
  );

  return (
    <div
      data-t14-trace-waterfall-app=""
      data-scale={scale}
      data-selected-call-id={selectedId ?? ""}
      data-reset-count={String(resetEpoch)}
      onKeyDown={handleAppKeyDown}
      className="flex min-w-0 flex-col gap-3 text-foreground sm:gap-4"
    >
      <header
        data-slot="practice-header"
        className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card px-4 py-3 shadow-xs"
      >
        <div
          data-slot="practice-banner-row"
          className="flex min-w-0 flex-wrap items-center"
        >
          <Badge
            variant="secondary"
            data-slot="practice-banner"
            className="whitespace-normal text-left"
          >
            {PRACTICE_BANNER_TEXT}
          </Badge>
        </div>
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
            {T14_WATERFALL_TITLE}
          </h1>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleReset}
            className="h-auto! min-h-11 min-w-11 shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
          >
            Reset practice
          </Button>
        </div>
      </header>

      <TraceWaterfall
        key={resetEpoch}
        title={T14_WATERFALL_CARD_TITLE}
        description={T14_WATERFALL_CARD_DESCRIPTION}
        ariaLabel={T14_WATERFALL_TITLE}
        actor={T14_WATERFALL_ACTOR}
        runId={T14_WATERFALL_RUN_ID}
        taskId={T14_WATERFALL_TASK_ID}
        runStartSec={T14_WATERFALL_RUN_START_SEC}
        runEndSec={T14_WATERFALL_RUN_END_SEC}
        runCost={T14_WATERFALL_RUN_COST}
        calls={T14_WATERFALL_CALLS}
        scale={scale}
        onScaleChange={setScale}
        selectedId={selectedId}
        onSelect={handleSelect}
      />
    </div>
  );
}
