import * as React from "react";
import { AgentMonitor } from "../../pieces/agent-monitor/index.tsx";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  DEFAULT_T14_MONITOR_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_MONITOR_AGENT,
  T14_MONITOR_CARD_TITLE,
  T14_MONITOR_RUN_ID,
  T14_MONITOR_SNAPSHOTS,
  T14_MONITOR_SNAPSHOT_LIST,
  T14_MONITOR_STARTED_AT_SEC,
  T14_MONITOR_TASK_ID,
  T14_MONITOR_TITLE,
  type T14MonitorSnapshotId,
} from "./data.ts";

export interface T14AgentMonitorAppProps {
  initialSnapshotId?: T14MonitorSnapshotId;
}

export function T14AgentMonitorApp({
  initialSnapshotId = DEFAULT_T14_MONITOR_SNAPSHOT_ID,
}: T14AgentMonitorAppProps) {
  const [snapshotId, setSnapshotId] =
    React.useState<T14MonitorSnapshotId>(initialSnapshotId);
  const snapshot = T14_MONITOR_SNAPSHOTS[snapshotId];

  return (
    <div
      data-t14-agent-monitor-app=""
      data-snapshot-id={snapshot.id}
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
        <h1 className="m-0 min-w-0 [overflow-wrap:anywhere] text-base font-semibold leading-snug text-foreground">
          {T14_MONITOR_TITLE}
        </h1>
        <p
          data-slot="practice-snapshot"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
        >
          {snapshot.snapshotLine}
        </p>
        <div
          role="group"
          aria-label="Snapshot time"
          data-slot="practice-snapshot-controls"
          className="flex min-w-0 flex-wrap items-center gap-2 pt-0.5"
        >
          <span className="min-w-0 [overflow-wrap:anywhere] text-xs font-medium text-muted-foreground">
            Snapshot
          </span>
          {T14_MONITOR_SNAPSHOT_LIST.map((entry) => {
            const active = entry.id === snapshot.id;
            return (
              <Button
                key={entry.id}
                type="button"
                variant={active ? "default" : "outline"}
                aria-pressed={active}
                data-snapshot-button={entry.id}
                onClick={() => setSnapshotId(entry.id)}
                className="h-auto! min-h-11 min-w-11 shrink! scroll-my-3 cursor-pointer px-3.5! py-2! whitespace-normal! [overflow-wrap:anywhere] forced-colors:aria-pressed:underline forced-colors:aria-pressed:decoration-2 forced-colors:aria-pressed:underline-offset-4"
              >
                {entry.buttonLabel}
              </Button>
            );
          })}
        </div>
      </header>

      <AgentMonitor
        title={T14_MONITOR_CARD_TITLE}
        description={snapshot.description}
        ariaLabel={`${T14_MONITOR_TITLE} · ${snapshot.snapshotAt}`}
        agent={T14_MONITOR_AGENT}
        runId={T14_MONITOR_RUN_ID}
        taskId={T14_MONITOR_TASK_ID}
        status={snapshot.status}
        startedAtSec={T14_MONITOR_STARTED_AT_SEC}
        snapshotAtSec={snapshot.snapshotAtSec}
        endedAtSec={snapshot.endedAtSec}
        currentStep={snapshot.currentStep}
        cost={snapshot.cost}
        finishedSteps={snapshot.finishedSteps}
      />
    </div>
  );
}
