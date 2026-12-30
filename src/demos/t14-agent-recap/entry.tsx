import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentRecapApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_RECAP_BUCKETS,
  T14_RECAP_CARD_TITLE,
  T14_RECAP_CARDS,
  T14_RECAP_DEFAULT_BUCKET,
  T14_RECAP_DESCRIPTION,
  T14_RECAP_MODEL,
  T14_RECAP_SCOPE_LABEL,
  T14_RECAP_TIME_BASIS,
  T14_RECAP_TITLE,
  T14_RECAP_WINDOW_LABEL,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_RECAP_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_RECAP_BUCKETS,
  T14_RECAP_CARD_TITLE,
  T14_RECAP_CARDS,
  T14_RECAP_DEFAULT_BUCKET,
  T14_RECAP_DESCRIPTION,
  T14_RECAP_MODEL,
  T14_RECAP_SCOPE_LABEL,
  T14_RECAP_TIME_BASIS,
  T14_RECAP_TITLE,
  T14_RECAP_WINDOW_LABEL,
};

export interface T14AgentRecapHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentRecap(host: HTMLElement): T14AgentRecapHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentRecap requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-recap-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_RECAP_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_RECAP_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-recap-root", "");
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
    root.render(<T14AgentRecapApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentRecap as mount };
