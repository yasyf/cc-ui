import * as React from "react";
import {
  AgentGraph,
  type AgentGraphNode,
} from "../../pieces/agent-graph/index.tsx";
import { Badge } from "../../pieces/agent-shared/index.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_GRAPH_AGENTS,
  T14_GRAPH_DESCRIPTION,
  T14_GRAPH_MODEL,
  T14_GRAPH_TITLE,
  T14_GRAPH_TOOLS,
  T14_GRAPH_USES,
  T14_SNAPSHOT_LINE,
} from "./data.ts";

export interface T14AgentGraphState {
  selectedId: string | null;
  selectedKind: AgentGraphNode["kind"] | null;
  selectedLabel: string | null;
}

export interface T14AgentGraphAppProps {
  initialSelectedId?: string | null;
  resetSignal?: number;
  onStateChange?: (state: T14AgentGraphState) => void;
}

function resolveInitialNode(
  initialSelectedId?: string | null,
): AgentGraphNode | null {
  if (typeof initialSelectedId !== "string") return null;
  const trimmed = initialSelectedId.trim();
  return trimmed.length > 0 ? (T14_GRAPH_MODEL.nodeById.get(trimmed) ?? null) : null;
}

export function T14AgentGraphApp({
  initialSelectedId = null,
  resetSignal = 0,
  onStateChange,
}: T14AgentGraphAppProps) {
  const [selectedNode, setSelectedNode] = React.useState<AgentGraphNode | null>(
    () => resolveInitialNode(initialSelectedId),
  );
  const lastExternalResetRef = React.useRef<number>(resetSignal);

  React.useEffect(() => {
    if (resetSignal !== lastExternalResetRef.current) {
      lastExternalResetRef.current = resetSignal;
      setSelectedNode(null);
    }
  }, [resetSignal]);

  React.useEffect(() => {
    onStateChange?.({
      selectedId: selectedNode?.id ?? null,
      selectedKind: selectedNode?.kind ?? null,
      selectedLabel: selectedNode?.label ?? null,
    });
  }, [onStateChange, selectedNode]);

  const handleSelect = React.useCallback((node: AgentGraphNode | null) => {
    setSelectedNode(node);
  }, []);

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
        ariaLabel={T14_GRAPH_TITLE}
        agents={T14_GRAPH_AGENTS}
        tools={T14_GRAPH_TOOLS}
        uses={T14_GRAPH_USES}
        selectedId={selectedNode?.id ?? null}
        onSelect={handleSelect}
      />
    </div>
  );
}
