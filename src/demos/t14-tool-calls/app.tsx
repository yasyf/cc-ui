import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  ToolCallsNetwork,
  type ToolCallsNetworkFilterMode,
  type ToolCallsNetworkSortMode,
} from "../../pieces/tool-calls-network/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_TOOL_CALLS,
  T14_TOOL_CALLS_CARD_TITLE,
  T14_TOOL_CALLS_DESCRIPTION,
  T14_TOOL_CALLS_SCOPE_LABEL,
  T14_TOOL_CALLS_SNAPSHOT_LINE,
  T14_TOOL_CALLS_TITLE,
} from "./data.ts";

export interface T14ToolCallsAppProps {
  initialSort?: ToolCallsNetworkSortMode;
  initialFilter?: ToolCallsNetworkFilterMode;
  initialSelectedId?: string | null;
}

export function T14ToolCallsApp({
  initialSort = "time",
  initialFilter = "all",
  initialSelectedId = null,
}: T14ToolCallsAppProps) {
  const [resetCount, setResetCount] = React.useState(0);

  return (
    <div
      data-t14-tool-calls-app=""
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
            {T14_TOOL_CALLS_TITLE}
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
          {T14_TOOL_CALLS_SNAPSHOT_LINE}
        </p>
      </header>

      <ToolCallsNetwork
        key={resetCount}
        title={T14_TOOL_CALLS_CARD_TITLE}
        scopeLabel={T14_TOOL_CALLS_SCOPE_LABEL}
        description={T14_TOOL_CALLS_DESCRIPTION}
        ariaLabel={`${T14_TOOL_CALLS_TITLE} · ${T14_TOOL_CALLS_SCOPE_LABEL}`}
        calls={T14_TOOL_CALLS}
        defaultSort={initialSort}
        defaultFilter={initialFilter}
        defaultSelectedId={initialSelectedId}
      />
    </div>
  );
}
