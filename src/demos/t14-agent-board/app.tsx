import * as React from "react";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import { AgentBoard } from "../../pieces/agent-board/index.tsx";
import { Button } from "../../shadcn/ui/button.tsx";
import {
  DEFAULT_T14_AGENT_BOARD_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_AGENT_BOARD_CARD_DESCRIPTION,
  T14_AGENT_BOARD_CARD_TITLE,
  T14_AGENT_BOARD_SNAPSHOT_LIST,
  T14_AGENT_BOARD_SUBTITLE,
  T14_AGENT_BOARD_TITLE,
  getT14AgentBoardSnapshot,
  type T14AgentBoardSnapshotId,
} from "./data.ts";

export interface T14AgentBoardAppProps {
  initialSnapshotId?: T14AgentBoardSnapshotId;
  initialOpenedSignOffId?: string | null;
}

export function T14AgentBoardApp({
  initialSnapshotId = DEFAULT_T14_AGENT_BOARD_SNAPSHOT_ID,
  initialOpenedSignOffId = null,
}: T14AgentBoardAppProps) {
  const [snapshotId, setSnapshotId] =
    React.useState<T14AgentBoardSnapshotId>(initialSnapshotId);
  const [resetCount, setResetCount] = React.useState(0);

  const snapshot = getT14AgentBoardSnapshot(snapshotId);

  const handleReset = React.useCallback(() => {
    setSnapshotId(initialSnapshotId);
    setResetCount((count) => count + 1);
  }, [initialSnapshotId]);

  return (
    <div
      data-t14-agent-board-app=""
      data-snapshot-id={snapshotId}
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
              {T14_AGENT_BOARD_TITLE}
            </h1>
            <p className="m-0 mt-0.5 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground">
              {T14_AGENT_BOARD_SUBTITLE}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            data-demo-reset=""
            onClick={handleReset}
            className="h-auto min-h-11 min-w-11 shrink-0 whitespace-normal px-3.5 py-2"
          >
            Reset practice
          </Button>
        </div>

        <div
          role="group"
          aria-label="Orchard board snapshot"
          data-slot="snapshot-switcher"
          className="flex min-w-0 flex-wrap items-center gap-2 pt-0.5"
        >
          {T14_AGENT_BOARD_SNAPSHOT_LIST.map((option) => {
            const active = option.id === snapshotId;
            return (
              <Button
                key={option.id}
                type="button"
                variant={active ? "default" : "outline"}
                data-snapshot={option.id}
                aria-pressed={active}
                onClick={() => setSnapshotId(option.id)}
                className="h-auto min-h-11 min-w-11 whitespace-normal px-3.5 py-2 text-left"
              >
                {option.label}
              </Button>
            );
          })}
        </div>
      </header>

      <AgentBoard
        key={resetCount}
        title={T14_AGENT_BOARD_CARD_TITLE}
        description={T14_AGENT_BOARD_CARD_DESCRIPTION}
        snapshotLabel={snapshot.snapshotLine}
        projects={snapshot.projects}
        defaultOpenedSignOffId={initialOpenedSignOffId}
      />
    </div>
  );
}
