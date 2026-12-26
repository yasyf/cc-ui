import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  AgentTiming,
  type AgentTimingRow,
} from "../../pieces/agent-timing/index.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../shadcn/ui/card.tsx";
import {
  SAMPLE_BANNER_TEXT,
  T14_BUILDER_STEPS,
  T14_GAP_THRESHOLD_SEC,
  T14_LEAD_GAP_BOUNDS,
  T14_LEAD_GAP_DURATION,
  T14_LEAD_HEADLINE,
  T14_RUN_ACTOR,
  T14_RUN_DURATION_TEXT,
  T14_RUN_END_SEC,
  T14_RUN_START_SEC,
  T14_RUN_TITLE,
  T14_RUN_WINDOW_TEXT,
  T14_STEPS_TOTAL_TEXT,
  T14_TIMING_SUMMARY,
  T14_TRAILING_WINDOW_TEXT,
} from "./data.ts";

export interface T14RunViewsState {
  selectedId: string | null;
  selectedKind: AgentTimingRow["kind"] | null;
  selectedLabel: string | null;
}

export interface T14RunViewsAppProps {
  resetSignal?: number;
  onStateChange?: (state: T14RunViewsState) => void;
}

export function T14RunViewsApp({
  resetSignal = 0,
  onStateChange,
}: T14RunViewsAppProps) {
  const [selectedRow, setSelectedRow] = React.useState<AgentTimingRow | null>(
    null,
  );
  const lastExternalResetRef = React.useRef<number>(resetSignal);

  React.useEffect(() => {
    if (resetSignal !== lastExternalResetRef.current) {
      lastExternalResetRef.current = resetSignal;
      setSelectedRow(null);
    }
  }, [resetSignal]);

  React.useEffect(() => {
    onStateChange?.({
      selectedId: selectedRow?.id ?? null,
      selectedKind: selectedRow?.kind ?? null,
      selectedLabel: selectedRow
        ? selectedRow.kind === "step"
          ? selectedRow.tool
          : selectedRow.label
        : null,
    });
  }, [onStateChange, selectedRow]);

  const handleSelect = React.useCallback((row: AgentTimingRow | null) => {
    setSelectedRow(row);
  }, []);

  return (
    <div
      data-t14-run-views-app=""
      className="flex min-w-0 flex-col gap-4 text-foreground"
    >
      <header
        data-slot="practice-header"
        className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card px-4 py-3 shadow-xs"
      >
        <div
          data-slot="practice-banner-row"
          className="flex min-w-0 flex-wrap items-center gap-2"
        >
          <Badge variant="secondary" data-slot="practice-banner">
            {SAMPLE_BANNER_TEXT}
          </Badge>
          <Badge variant="outline" data-slot="practice-scope">
            {`${T14_RUN_TITLE} · ${T14_RUN_WINDOW_TEXT}`}
          </Badge>
        </div>
        <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
          {`${T14_RUN_TITLE} timing`}
        </h1>
      </header>

      <Card
        data-slot="demo-lead-summary"
        className="min-w-0 gap-0! py-4!"
      >
        <CardHeader className="min-w-0 grid-cols-1 gap-1.5 px-4! pb-3 sm:px-6!">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <Badge variant="secondary" data-slot="lead-gap-badge">
              {`Longest gap · ${T14_LEAD_GAP_DURATION}`}
            </Badge>
            <span
              data-slot="lead-run-window"
              className="min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-muted-foreground"
            >
              {`${T14_RUN_WINDOW_TEXT} (${T14_RUN_DURATION_TEXT})`}
            </span>
          </div>
          <CardTitle
            data-slot="lead-gap-title"
            className="min-w-0 [overflow-wrap:anywhere] text-base leading-snug"
          >
            {T14_LEAD_HEADLINE}
          </CardTitle>
          <CardDescription
            data-slot="lead-gap-description"
            className="min-w-0 [overflow-wrap:anywhere]"
          >
            {`Rounded to minutes from recorded bounds ${T14_LEAD_GAP_BOUNDS} (${T14_LEAD_GAP_DURATION}) in this read-only sample of the ${T14_RUN_TITLE}. Only recorded step times are shown; no unrecorded activity or cause is inferred.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex min-w-0 flex-col gap-2.5 px-4! sm:px-6!">
          <dl
            data-slot="lead-facts"
            className="m-0 grid min-w-0 grid-cols-1 gap-2 rounded-lg border bg-muted/30 px-3 py-2.5 sm:grid-cols-3"
          >
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                Recorded steps
              </dt>
              <dd
                data-slot="lead-steps-fact"
                className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground"
              >
                {`${T14_STEPS_TOTAL_TEXT} across ${T14_TIMING_SUMMARY.stepCount} steps (all succeeded)`}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                {`Gaps >= ${T14_GAP_THRESHOLD_SEC} s`}
              </dt>
              <dd
                data-slot="lead-gaps-fact"
                className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground"
              >
                {`${T14_TIMING_SUMMARY.gapCount} gaps (incl. trailing ${T14_TRAILING_WINDOW_TEXT})`}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-medium text-muted-foreground">
                Run window
              </dt>
              <dd
                data-slot="lead-window-fact"
                className="m-0 min-w-0 [overflow-wrap:anywhere] font-mono text-xs tabular-nums text-foreground"
              >
                {`${T14_RUN_WINDOW_TEXT} (${T14_RUN_DURATION_TEXT}) · read-only`}
              </dd>
            </div>
          </dl>
          <p
            data-slot="demo-interaction-hint"
            className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
          >
            Tap any step or gap row below—or Tab, ArrowUp/ArrowDown, and press
            Enter—to inspect recorded bounds. Press Escape or Close to collapse.
          </p>
        </CardContent>
      </Card>

      <AgentTiming
        title={`${T14_RUN_TITLE} (${T14_RUN_WINDOW_TEXT})`}
        description={`Read-only sample step times and unrecorded gaps >= ${T14_GAP_THRESHOLD_SEC} s. Select a row to inspect exact recorded clock bounds.`}
        ariaLabel={`${T14_RUN_TITLE} timing`}
        actor={T14_RUN_ACTOR}
        runStartSec={T14_RUN_START_SEC}
        runEndSec={T14_RUN_END_SEC}
        steps={T14_BUILDER_STEPS}
        gapThresholdSec={T14_GAP_THRESHOLD_SEC}
        selectedId={selectedRow?.id ?? null}
        onSelect={handleSelect}
      />
    </div>
  );
}
