import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  T14AgentGraphApp,
  type T14AgentGraphState,
} from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_BUILDER_WAIT_TEXT,
  T14_GRAPH_AGENTS,
  T14_GRAPH_MODEL,
  T14_GRAPH_SUMMARY_TEXT,
  T14_GRAPH_TOOLS,
  T14_GRAPH_USES,
  T14_SNAPSHOT_LINE,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_GRAPH_SHADOW_CSS__: string | undefined;

export type { T14AgentGraphState };
export {
  PRACTICE_BANNER_TEXT,
  T14_BUILDER_WAIT_TEXT,
  T14_GRAPH_AGENTS,
  T14_GRAPH_MODEL,
  T14_GRAPH_SUMMARY_TEXT,
  T14_GRAPH_TOOLS,
  T14_GRAPH_USES,
  T14_SNAPSHOT_LINE,
};

export interface T14AgentGraphOptions {
  onStateChange?: (state: T14AgentGraphState) => void;
}

export interface T14AgentGraphHandle {
  getState(): T14AgentGraphState;
  reset(): void;
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

function validateOptions(options?: T14AgentGraphOptions): void {
  if (options === undefined) return;
  if (!options || typeof options !== "object") {
    throw new TypeError("mountT14AgentGraph options must be an object");
  }
}

export function mountT14AgentGraph(
  host: HTMLElement,
  options?: T14AgentGraphOptions,
): T14AgentGraphHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentGraph requires an HTMLElement host");
  }
  validateOptions(options);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-graph-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_GRAPH_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_GRAPH_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-graph-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let resetSignal = 0;
  let destroyed = false;
  let rendering = false;
  let latestState: T14AgentGraphState = {
    selectedId: null,
    selectedKind: null,
    selectedLabel: null,
  };

  const handleStateChange = (next: T14AgentGraphState) => {
    latestState = next;
    options?.onStateChange?.(next);
  };

  const renderTree = (sync: boolean) => {
    if (destroyed) return;
    const node = (
      <T14AgentGraphApp
        resetSignal={resetSignal}
        onStateChange={handleStateChange}
      />
    );
    if (sync && !rendering) {
      rendering = true;
      try {
        flushSync(() => {
          root.render(node);
        });
      } finally {
        rendering = false;
      }
    } else {
      root.render(node);
    }
  };

  const unmount = () => {
    if (destroyed) return;
    destroyed = true;
    if (activeMounts.get(host) === unmount) {
      activeMounts.delete(host);
    }
    try {
      root.unmount();
    } finally {
      shadow.replaceChildren();
    }
  };

  activeMounts.set(host, unmount);
  renderTree(true);

  return {
    getState: () => ({ ...latestState }),
    reset() {
      if (destroyed) return;
      resetSignal += 1;
      renderTree(true);
    },
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentGraph as mount };
