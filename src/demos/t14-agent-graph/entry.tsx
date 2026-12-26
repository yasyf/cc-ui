import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentGraphApp } from "./app.tsx";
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

export interface T14AgentGraphHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentGraph(host: HTMLElement): T14AgentGraphHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentGraph requires an HTMLElement host");
  }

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
  let destroyed = false;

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
  flushSync(() => {
    root.render(<T14AgentGraphApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentGraph as mount };
