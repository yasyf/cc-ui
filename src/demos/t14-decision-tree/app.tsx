import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { DecisionTree } from "../../pieces/decision-tree/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_TREE_CARD_TITLE,
  T14_DECISION_TREE_CODE,
  T14_DECISION_TREE_DEMO_SUBTITLE,
  T14_DECISION_TREE_DEMO_TITLE,
  T14_DECISION_TREE_DESCRIPTION,
  T14_DECISION_TREE_ROOT,
  T14_DECISION_TREE_SAVED_NOTE,
  T14_DECISION_TREE_SCOPE_LABEL,
} from "./data.ts";

export interface T14DecisionTreeAppProps {
  initialTrailOptionIds?: readonly string[];
  initialPreviewOptionId?: string | null;
}

export function T14DecisionTreeApp({
  initialTrailOptionIds,
  initialPreviewOptionId,
}: T14DecisionTreeAppProps): React.ReactElement {
  const [resetCount, setResetCount] = React.useState(0);

  return (
    <div
      data-t14-decision-tree-app=""
      data-reset-count={String(resetCount)}
      className="flex min-w-0 flex-col gap-4 text-foreground"
    >
      <header
        data-slot="practice-header"
        className="flex min-w-0 flex-col gap-2.5 rounded-xl border bg-card px-4 py-3 shadow-xs"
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
          <div className="min-w-[min(100%,12rem)] max-w-full flex-1">
            <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
              {T14_DECISION_TREE_DEMO_TITLE}
            </h1>
            <p className="m-0 mt-0.5 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
              {T14_DECISION_TREE_DEMO_SUBTITLE}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={() => setResetCount((count) => count + 1)}
            className="h-auto min-h-11 min-w-11 max-w-full shrink cursor-pointer whitespace-normal [overflow-wrap:anywhere] px-3.5 py-2"
          >
            Reset practice
          </Button>
        </div>
      </header>

      <DecisionTree
        key={resetCount}
        title={T14_DECISION_TREE_CARD_TITLE}
        code={T14_DECISION_TREE_CODE}
        scopeLabel={T14_DECISION_TREE_SCOPE_LABEL}
        description={T14_DECISION_TREE_DESCRIPTION}
        ariaLabel={`${T14_DECISION_TREE_DEMO_TITLE} · ${T14_DECISION_TREE_SCOPE_LABEL}`}
        savedNote={T14_DECISION_TREE_SAVED_NOTE}
        defaultTrailOptionIds={initialTrailOptionIds}
        defaultPreviewOptionId={initialPreviewOptionId}
        root={T14_DECISION_TREE_ROOT}
      />
    </div>
  );
}
