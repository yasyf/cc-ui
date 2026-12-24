import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import {
  AgentBranches,
  type AgentBranchesProps,
} from "../src/pieces/agent-branches/index.tsx";
import {
  AgentCrew,
  type AgentCrewProps,
} from "../src/pieces/agent-crew/index.tsx";
import {
  AgentGroup,
  type AgentGroupProps,
} from "../src/pieces/agent-group/index.tsx";
import {
  AgentLanes,
  type AgentLane,
  type AgentLanesProps,
  type AgentQueuedTask,
} from "../src/pieces/agent-lanes/index.tsx";
import {
  AgentTaskCard,
  type AgentTask,
  type AgentTaskCardProps,
} from "../src/pieces/agent-task-card/index.tsx";
import {
  AgentTree,
  type AgentTreeProps,
} from "../src/pieces/agent-tree/index.tsx";
import {
  FanOutGrid,
  type FanOutGridProps,
} from "../src/pieces/fan-out-grid/index.tsx";
import {
  MultiAgentRun,
  type MultiAgentRunProps,
} from "../src/pieces/multi-agent-run/index.tsx";

export interface MountedPieceHandle<P> {
  update(nextProps: P): void;
  unmount(): void;
}

export interface ComposedConfig {
  title?: string;
  replayAsOf: string;
  lanes: readonly AgentLane[];
  queued?: readonly AgentQueuedTask[];
  tasksById: Readonly<Record<string, AgentTask>>;
  initialSelectedTaskId?: string | null;
  onSelectTask?: (taskId: string, lane: AgentLane) => void;
  onTaskOpenChange?: (taskId: string, open: boolean) => void;
}

function ComposedView({ config }: { config: ComposedConfig }) {
  const [selectedTaskId, setSelectedTaskId] = React.useState<string | null>(
    config.initialSelectedTaskId ?? null,
  );
  const selectedTask =
    selectedTaskId != null ? config.tasksById[selectedTaskId] : undefined;

  return React.createElement(
    AgentLanes,
    {
      title: config.title,
      replayAsOf: config.replayAsOf,
      lanes: config.lanes,
      queued: config.queued,
      selectedTaskId,
      onSelectTask: (taskId: string, lane: AgentLane) => {
        setSelectedTaskId(taskId);
        config.onSelectTask?.(taskId, lane);
      },
    },
    selectedTask
      ? React.createElement(AgentTaskCard, {
          key: selectedTask.id,
          task: selectedTask,
          replayAsOf: config.replayAsOf,
          onOpenChange: (open: boolean) => {
            config.onTaskOpenChange?.(selectedTask.id, open);
          },
        })
      : null,
  );
}

function mountSync<P>(
  host: HTMLElement,
  renderNode: (props: P) => React.ReactNode,
  initialProps: P,
): MountedPieceHandle<P> {
  const container = host.ownerDocument.createElement("div");
  host.replaceChildren(container);
  const root: Root = createRoot(container);
  let destroyed = false;

  const paint = (props: P) => {
    if (destroyed) return;
    flushSync(() => {
      root.render(renderNode(props));
    });
  };

  paint(initialProps);

  return {
    update(nextProps: P) {
      paint(nextProps);
    },
    unmount() {
      if (destroyed) return;
      destroyed = true;
      root.unmount();
      container.remove();
    },
  };
}

export function mountAgentLanesOnly(
  host: HTMLElement,
  props: AgentLanesProps,
): MountedPieceHandle<AgentLanesProps> {
  return mountSync(
    host,
    (next) => React.createElement(AgentLanes, next),
    props,
  );
}

export function mountAgentTaskCardOnly(
  host: HTMLElement,
  props: AgentTaskCardProps,
): MountedPieceHandle<AgentTaskCardProps> {
  return mountSync(
    host,
    (next) => React.createElement(AgentTaskCard, next),
    props,
  );
}

export function mountComposedDemo(
  host: HTMLElement,
  config: ComposedConfig,
): MountedPieceHandle<ComposedConfig> {
  return mountSync(
    host,
    (next) => React.createElement(ComposedView, { config: next }),
    config,
  );
}

export type ShadowWorkerViewPiece =
  | "agent-lanes"
  | "agent-task-card"
  | "agent-branches"
  | "fan-out-grid"
  | "agent-tree"
  | "agent-crew"
  | "multi-agent-run"
  | "agent-group";

export interface ShadowWorkerViewSpec {
  piece: ShadowWorkerViewPiece;
  props: unknown;
}

export function mountShadowWorkerView(
  host: HTMLElement,
  shadowCss: string,
  spec: ShadowWorkerViewSpec,
): { unmount(): void } {
  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-piece-fixture-styles", "");
  style.textContent = shadowCss;

  const container = doc.createElement("div");
  container.setAttribute("data-cc-ui-piece-fixture-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let destroyed = false;

  const renderElement = (): React.ReactElement => {
    switch (spec.piece) {
      case "agent-lanes":
        return React.createElement(AgentLanes, spec.props as AgentLanesProps);
      case "agent-task-card":
        return React.createElement(
          AgentTaskCard,
          spec.props as AgentTaskCardProps,
        );
      case "agent-branches":
        return React.createElement(
          AgentBranches,
          spec.props as AgentBranchesProps,
        );
      case "fan-out-grid":
        return React.createElement(FanOutGrid, spec.props as FanOutGridProps);
      case "agent-tree":
        return React.createElement(AgentTree, spec.props as AgentTreeProps);
      case "agent-crew":
        return React.createElement(AgentCrew, spec.props as AgentCrewProps);
      case "multi-agent-run":
        return React.createElement(
          MultiAgentRun,
          spec.props as MultiAgentRunProps,
        );
      case "agent-group":
        return React.createElement(AgentGroup, spec.props as AgentGroupProps);
    }
  };

  flushSync(() => {
    root.render(renderElement());
  });

  return {
    unmount() {
      if (destroyed) return;
      destroyed = true;
      root.unmount();
      shadow.replaceChildren();
    },
  };
}

declare global {
  interface Window {
    __agentPiecesHarness?: {
      mountAgentLanesOnly: typeof mountAgentLanesOnly;
      mountAgentTaskCardOnly: typeof mountAgentTaskCardOnly;
      mountComposedDemo: typeof mountComposedDemo;
      mountShadowWorkerView: typeof mountShadowWorkerView;
    };
  }
}

window.__agentPiecesHarness = {
  mountAgentLanesOnly,
  mountAgentTaskCardOnly,
  mountComposedDemo,
  mountShadowWorkerView,
};
