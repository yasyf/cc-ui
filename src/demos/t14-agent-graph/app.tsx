import * as React from "react";
import { AgentGraph } from "../../pieces/agent-graph/index.tsx";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_GRAPH_AGENTS,
  T14_GRAPH_DESCRIPTION,
  T14_GRAPH_TITLE,
  T14_GRAPH_TOOLS,
  T14_GRAPH_USES,
  T14_SNAPSHOT_LINE,
} from "./data.ts";

export interface T14AgentGraphAppProps {
  initialSelectedId?: string | null;
}

export function T14AgentGraphApp({
  initialSelectedId = null,
}: T14AgentGraphAppProps) {
  return (
    <div
      data-t14-agent-graph-app=""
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
          {T14_GRAPH_TITLE}
        </h1>
        <p
          data-slot="practice-snapshot"
          className="m-0 min-w-0 [overflow-wrap:anywhere] text-xs text-muted-foreground"
        >
          {T14_SNAPSHOT_LINE}
        </p>
      </header>

      <AgentGraph
        title="Recorded agent-tool links"
        description={T14_GRAPH_DESCRIPTION}
        agents={T14_GRAPH_AGENTS}
        tools={T14_GRAPH_TOOLS}
        uses={T14_GRAPH_USES}
        defaultSelectedId={initialSelectedId}
      />
    </div>
  );
}
