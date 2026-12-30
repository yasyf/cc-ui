import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { AgentRecap } from "../../pieces/agent-recap/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_RECAP_BUCKETS,
  T14_RECAP_CARD_TITLE,
  T14_RECAP_CARDS,
  T14_RECAP_DEFAULT_BUCKET,
  T14_RECAP_DESCRIPTION,
  T14_RECAP_SCOPE_LABEL,
  T14_RECAP_TIME_BASIS,
  T14_RECAP_TITLE,
  T14_RECAP_WINDOW_LABEL,
} from "./data.ts";

export interface T14AgentRecapAppProps {
  initialSelectedBucketId?: string | null;
}

export function T14AgentRecapApp({
  initialSelectedBucketId = T14_RECAP_DEFAULT_BUCKET,
}: T14AgentRecapAppProps) {
  const [resetCount, setResetCount] = React.useState(0);

  return (
    <div
      data-t14-agent-recap-app=""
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
            {T14_RECAP_TITLE}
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

      <AgentRecap
        key={resetCount}
        title={T14_RECAP_CARD_TITLE}
        scopeLabel={T14_RECAP_SCOPE_LABEL}
        windowLabel={T14_RECAP_WINDOW_LABEL}
        timeBasis={T14_RECAP_TIME_BASIS}
        description={T14_RECAP_DESCRIPTION}
        ariaLabel={`${T14_RECAP_TITLE} · ${T14_RECAP_SCOPE_LABEL}`}
        defaultSelectedBucketId={initialSelectedBucketId}
        buckets={T14_RECAP_BUCKETS}
        cards={T14_RECAP_CARDS}
      />
    </div>
  );
}
