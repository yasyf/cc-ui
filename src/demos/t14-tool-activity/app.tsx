import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  ToolActivity,
  type ToolActivityFilterMode,
} from "../../pieces/tool-activity/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_CALLS,
  T14_ACTIVITY_CARD_TITLE,
  T14_ACTIVITY_DATE_BASIS,
  T14_ACTIVITY_DEFAULT_DATE,
  T14_ACTIVITY_DESCRIPTION,
  T14_ACTIVITY_END_DATE,
  T14_ACTIVITY_SCOPE_LABEL,
  T14_ACTIVITY_SNAPSHOT_LINE,
  T14_ACTIVITY_START_DATE,
  T14_ACTIVITY_TITLE,
} from "./data.ts";

export interface T14ToolActivityAppProps {
  initialSelectedDate?: string | null;
  initialFilter?: ToolActivityFilterMode;
  initialSelectedCallId?: string | null;
}

export function T14ToolActivityApp({
  initialSelectedDate = T14_ACTIVITY_DEFAULT_DATE,
  initialFilter = "all",
  initialSelectedCallId = null,
}: T14ToolActivityAppProps) {
  const [resetCount, setResetCount] = React.useState(0);

  return (
    <div
      data-t14-tool-activity-app=""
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
            {T14_ACTIVITY_TITLE}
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
          {T14_ACTIVITY_SNAPSHOT_LINE}
        </p>
      </header>

      <ToolActivity
        key={resetCount}
        title={T14_ACTIVITY_CARD_TITLE}
        scopeLabel={T14_ACTIVITY_SCOPE_LABEL}
        dateBasis={T14_ACTIVITY_DATE_BASIS}
        description={T14_ACTIVITY_DESCRIPTION}
        ariaLabel={`${T14_ACTIVITY_TITLE} · ${T14_ACTIVITY_SCOPE_LABEL}`}
        startDate={T14_ACTIVITY_START_DATE}
        endDate={T14_ACTIVITY_END_DATE}
        defaultSelectedDate={initialSelectedDate}
        defaultFilter={initialFilter}
        defaultSelectedCallId={initialSelectedCallId}
        calls={T14_ACTIVITY_CALLS}
      />
    </div>
  );
}
