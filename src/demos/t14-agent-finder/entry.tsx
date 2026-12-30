import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentFinderApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_FINDER_CARD_TITLE,
  T14_FINDER_DESCRIPTION,
  T14_FINDER_MODEL,
  T14_FINDER_RUN_LABEL,
  T14_FINDER_SNAPSHOT_LINE,
  T14_FINDER_STEPS,
  T14_FINDER_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_FINDER_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_FINDER_CARD_TITLE,
  T14_FINDER_DESCRIPTION,
  T14_FINDER_MODEL,
  T14_FINDER_RUN_LABEL,
  T14_FINDER_SNAPSHOT_LINE,
  T14_FINDER_STEPS,
  T14_FINDER_TITLE,
};

export interface T14AgentFinderHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentFinder(host: HTMLElement): T14AgentFinderHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentFinder requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-finder-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_FINDER_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_FINDER_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-finder-root", "");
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
    root.render(<T14AgentFinderApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentFinder as mount };
