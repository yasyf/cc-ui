import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { AgentActivityLog } from "../../pieces/agent-activity-log/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_LOG_CARD_TITLE,
  T14_ACTIVITY_LOG_DESCRIPTION,
  T14_ACTIVITY_LOG_ENTRIES,
  T14_ACTIVITY_LOG_LANES,
  T14_ACTIVITY_LOG_RUN_LABEL,
  T14_ACTIVITY_LOG_TIME_BASIS,
  T14_ACTIVITY_LOG_TITLE,
  T14_ACTIVITY_LOG_WINDOW_LABEL,
} from "./data.ts";

export interface T14AgentActivityLogAppProps {
  initialSelectedLaneId?: string | null;
}

export function T14AgentActivityLogApp({
  initialSelectedLaneId = null,
}: T14AgentActivityLogAppProps) {
  const [resetCount, setResetCount] = React.useState(0);

  return (
    <div
      data-t14-agent-activity-log-app=""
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
            {T14_ACTIVITY_LOG_TITLE}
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
      </header>

      <AgentActivityLog
        key={resetCount}
        title={T14_ACTIVITY_LOG_CARD_TITLE}
        runLabel={T14_ACTIVITY_LOG_RUN_LABEL}
        windowLabel={T14_ACTIVITY_LOG_WINDOW_LABEL}
        timeBasis={T14_ACTIVITY_LOG_TIME_BASIS}
        description={T14_ACTIVITY_LOG_DESCRIPTION}
        status="working"
        ariaLabel={`${T14_ACTIVITY_LOG_TITLE} · ${T14_ACTIVITY_LOG_RUN_LABEL}`}
        defaultSelectedLaneId={initialSelectedLaneId}
        lanes={T14_ACTIVITY_LOG_LANES}
        entries={T14_ACTIVITY_LOG_ENTRIES}
      />
    </div>
  );
}
