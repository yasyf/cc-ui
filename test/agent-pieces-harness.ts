import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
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
  allowClose?: boolean;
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
          ...(config.allowClose
            ? { onClose: () => setSelectedTaskId(null) }
            : {}),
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

declare global {
  interface Window {
    __agentPiecesHarness?: {
      mountAgentLanesOnly: typeof mountAgentLanesOnly;
      mountAgentTaskCardOnly: typeof mountAgentTaskCardOnly;
      mountComposedDemo: typeof mountComposedDemo;
    };
  }
}

window.__agentPiecesHarness = {
  mountAgentLanesOnly,
  mountAgentTaskCardOnly,
  mountComposedDemo,
};
