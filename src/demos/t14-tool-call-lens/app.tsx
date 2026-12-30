import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  ToolCallLens,
  type ToolCallLensFilterMode,
  type ToolCallLensSortMode,
} from "../../pieces/tool-call-lens/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_LENS_CALLS,
  T14_LENS_CARD_TITLE,
  T14_LENS_DESCRIPTION,
  T14_LENS_PRESETS,
  T14_LENS_SCOPE_LABEL,
  T14_LENS_SNAPSHOT_LINE,
  T14_LENS_STEP_SEC,
  T14_LENS_TIMELINE_END_SEC,
  T14_LENS_TIMELINE_START_SEC,
  T14_LENS_TITLE,
} from "./data.ts";

export interface T14ToolCallLensAppProps {
  initialWindowStartSec?: number;
  initialWindowEndSec?: number;
  initialSort?: ToolCallLensSortMode;
  initialFilter?: ToolCallLensFilterMode;
  initialSelectedId?: string | null;
}

export function T14ToolCallLensApp({
  initialWindowStartSec = T14_LENS_TIMELINE_START_SEC,
  initialWindowEndSec = T14_LENS_TIMELINE_END_SEC,
  initialSort = "longest",
  initialFilter = "all",
  initialSelectedId = null,
}: T14ToolCallLensAppProps) {
  const [resetCount, setResetCount] = React.useState(0);

  return (
    <div
      data-t14-tool-call-lens-app=""
      data-reset-count={String(resetCount)}
      className="flex min-w-0 flex-col gap-4 text-foreground"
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
            {T14_LENS_TITLE}
          </h1>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={() => setResetCount((count) => count + 1)}
            className="h-auto! min-h-11 min-w-11 max-w-full shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere]"
          >
            Reset practice
          </Button>
        </div>
        <p
          data-slot="practice-snapshot"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
        >
          {T14_LENS_SNAPSHOT_LINE}
        </p>
      </header>

      <ToolCallLens
        key={resetCount}
        title={T14_LENS_CARD_TITLE}
        scopeLabel={T14_LENS_SCOPE_LABEL}
        description={T14_LENS_DESCRIPTION}
        ariaLabel={`${T14_LENS_TITLE} · ${T14_LENS_SCOPE_LABEL}`}
        calls={T14_LENS_CALLS}
        timelineStartSec={T14_LENS_TIMELINE_START_SEC}
        timelineEndSec={T14_LENS_TIMELINE_END_SEC}
        defaultWindowStartSec={initialWindowStartSec}
        defaultWindowEndSec={initialWindowEndSec}
        stepSec={T14_LENS_STEP_SEC}
        presets={T14_LENS_PRESETS}
        defaultSort={initialSort}
        defaultFilter={initialFilter}
        defaultSelectedId={initialSelectedId}
      />
    </div>
  );
}
