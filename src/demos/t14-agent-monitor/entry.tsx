import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentMonitorApp } from "./app.tsx";
import {
  DEFAULT_T14_MONITOR_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_B2_FINISHED_STEPS_645,
  T14_B2_FINISHED_STEPS_652,
  T14_B2_RUN_TESTS_STEP,
  T14_MONITOR_645_COST,
  T14_MONITOR_645_CURRENT_STEP,
  T14_MONITOR_645_SNAPSHOT_AT_SEC,
  T14_MONITOR_652_COST,
  T14_MONITOR_652_SNAPSHOT_AT_SEC,
  T14_MONITOR_AGENT,
  T14_MONITOR_CARD_TITLE,
  T14_MONITOR_RUN_ID,
  T14_MONITOR_SNAPSHOTS,
  T14_MONITOR_SNAPSHOT_LIST,
  T14_MONITOR_STARTED_AT_SEC,
  T14_MONITOR_TASK_ID,
  T14_MONITOR_TITLE,
  type T14MonitorSnapshot,
  type T14MonitorSnapshotId,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_MONITOR_SHADOW_CSS__: string | undefined;

export type { T14MonitorSnapshot, T14MonitorSnapshotId };
export {
  DEFAULT_T14_MONITOR_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_B2_FINISHED_STEPS_645,
  T14_B2_FINISHED_STEPS_652,
  T14_B2_RUN_TESTS_STEP,
  T14_MONITOR_645_COST,
  T14_MONITOR_645_CURRENT_STEP,
  T14_MONITOR_645_SNAPSHOT_AT_SEC,
  T14_MONITOR_652_COST,
  T14_MONITOR_652_SNAPSHOT_AT_SEC,
  T14_MONITOR_AGENT,
  T14_MONITOR_CARD_TITLE,
  T14_MONITOR_RUN_ID,
  T14_MONITOR_SNAPSHOTS,
  T14_MONITOR_SNAPSHOT_LIST,
  T14_MONITOR_STARTED_AT_SEC,
  T14_MONITOR_TASK_ID,
  T14_MONITOR_TITLE,
};

export interface T14AgentMonitorHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentMonitor(host: HTMLElement): T14AgentMonitorHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentMonitor requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-monitor-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_MONITOR_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_MONITOR_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-monitor-root", "");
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
    root.render(<T14AgentMonitorApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentMonitor as mount };
