import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentIslandApp } from "./app.tsx";
import {
  DEFAULT_T14_ISLAND_READING_ID,
  PRACTICE_BANNER_TEXT,
  T14_B2_FINISHED_STEPS_645,
  T14_B2_FINISHED_STEPS_652,
  T14_ISLAND_645_SNAPSHOT_AT_SEC,
  T14_ISLAND_648_SNAPSHOT_AT_SEC,
  T14_ISLAND_652_SNAPSHOT_AT_SEC,
  T14_ISLAND_AGENT,
  T14_ISLAND_ENDED_PRACTICE_NOTICE,
  T14_ISLAND_READINGS,
  T14_ISLAND_READING_LIST,
  T14_ISLAND_RUNNING_PRACTICE_NOTICE,
  T14_ISLAND_RUN_ID,
  T14_ISLAND_STARTED_AT_SEC,
  T14_ISLAND_TASK_ID,
  T14_ISLAND_TITLE,
  T14_MONITOR_645_CURRENT_STEP,
  type T14IslandPracticeState,
  type T14IslandReading,
  type T14IslandReadingId,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_ISLAND_SHADOW_CSS__: string | undefined;

export type { T14IslandPracticeState, T14IslandReading, T14IslandReadingId };
export {
  DEFAULT_T14_ISLAND_READING_ID,
  PRACTICE_BANNER_TEXT,
  T14_B2_FINISHED_STEPS_645,
  T14_B2_FINISHED_STEPS_652,
  T14_ISLAND_645_SNAPSHOT_AT_SEC,
  T14_ISLAND_648_SNAPSHOT_AT_SEC,
  T14_ISLAND_652_SNAPSHOT_AT_SEC,
  T14_ISLAND_AGENT,
  T14_ISLAND_ENDED_PRACTICE_NOTICE,
  T14_ISLAND_READINGS,
  T14_ISLAND_READING_LIST,
  T14_ISLAND_RUNNING_PRACTICE_NOTICE,
  T14_ISLAND_RUN_ID,
  T14_ISLAND_STARTED_AT_SEC,
  T14_ISLAND_TASK_ID,
  T14_ISLAND_TITLE,
  T14_MONITOR_645_CURRENT_STEP,
};

export interface T14AgentIslandHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentIsland(host: HTMLElement): T14AgentIslandHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentIsland requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-island-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_ISLAND_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_ISLAND_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-island-root", "");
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
    root.render(<T14AgentIslandApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentIsland as mount };
