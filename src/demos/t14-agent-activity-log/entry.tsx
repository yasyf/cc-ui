import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentActivityLogApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_LOG_CARD_TITLE,
  T14_ACTIVITY_LOG_DESCRIPTION,
  T14_ACTIVITY_LOG_ENTRIES,
  T14_ACTIVITY_LOG_LANES,
  T14_ACTIVITY_LOG_MODEL,
  T14_ACTIVITY_LOG_RUN_LABEL,
  T14_ACTIVITY_LOG_TIME_BASIS,
  T14_ACTIVITY_LOG_TITLE,
  T14_ACTIVITY_LOG_WINDOW_LABEL,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_ACTIVITY_LOG_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_LOG_CARD_TITLE,
  T14_ACTIVITY_LOG_DESCRIPTION,
  T14_ACTIVITY_LOG_ENTRIES,
  T14_ACTIVITY_LOG_LANES,
  T14_ACTIVITY_LOG_MODEL,
  T14_ACTIVITY_LOG_RUN_LABEL,
  T14_ACTIVITY_LOG_TIME_BASIS,
  T14_ACTIVITY_LOG_TITLE,
  T14_ACTIVITY_LOG_WINDOW_LABEL,
};

export interface T14AgentActivityLogHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentActivityLog(
  host: HTMLElement,
): T14AgentActivityLogHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentActivityLog requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-activity-log-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_ACTIVITY_LOG_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_ACTIVITY_LOG_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-activity-log-root", "");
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
    root.render(<T14AgentActivityLogApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentActivityLog as mount };
