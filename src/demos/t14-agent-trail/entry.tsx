import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentTrailApp } from "./app.tsx";
import {
  DEFAULT_T14_TRAIL_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_TRAIL_800_LATER_NOTE,
  T14_TRAIL_800_WAIT_ASKED_AT,
  T14_TRAIL_800_WAIT_TEXT,
  T14_TRAIL_ACTOR,
  T14_TRAIL_CARD_TITLE,
  T14_TRAIL_RUN_ID,
  T14_TRAIL_SNAPSHOTS,
  T14_TRAIL_SNAPSHOT_LIST,
  T14_TRAIL_TASK_ID,
  T14_TRAIL_TITLE,
  type T14TrailSnapshot,
  type T14TrailSnapshotId,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_TRAIL_SHADOW_CSS__: string | undefined;

export type { T14TrailSnapshot, T14TrailSnapshotId };
export {
  DEFAULT_T14_TRAIL_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_TRAIL_800_LATER_NOTE,
  T14_TRAIL_800_WAIT_ASKED_AT,
  T14_TRAIL_800_WAIT_TEXT,
  T14_TRAIL_ACTOR,
  T14_TRAIL_CARD_TITLE,
  T14_TRAIL_RUN_ID,
  T14_TRAIL_SNAPSHOTS,
  T14_TRAIL_SNAPSHOT_LIST,
  T14_TRAIL_TASK_ID,
  T14_TRAIL_TITLE,
};

export interface T14AgentTrailHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentTrail(host: HTMLElement): T14AgentTrailHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentTrail requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-trail-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_TRAIL_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_TRAIL_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-trail-root", "");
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
    root.render(<T14AgentTrailApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentTrail as mount };
