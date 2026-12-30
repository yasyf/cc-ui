import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14ToolActivityApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_CALLS,
  T14_ACTIVITY_CARD_TITLE,
  T14_ACTIVITY_DATE_BASIS,
  T14_ACTIVITY_DEFAULT_DATE,
  T14_ACTIVITY_DESCRIPTION,
  T14_ACTIVITY_END_DATE,
  T14_ACTIVITY_MODEL,
  T14_ACTIVITY_SCOPE_LABEL,
  T14_ACTIVITY_SNAPSHOT_LINE,
  T14_ACTIVITY_START_DATE,
  T14_ACTIVITY_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_TOOL_ACTIVITY_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_CALLS,
  T14_ACTIVITY_CARD_TITLE,
  T14_ACTIVITY_DATE_BASIS,
  T14_ACTIVITY_DEFAULT_DATE,
  T14_ACTIVITY_DESCRIPTION,
  T14_ACTIVITY_END_DATE,
  T14_ACTIVITY_MODEL,
  T14_ACTIVITY_SCOPE_LABEL,
  T14_ACTIVITY_SNAPSHOT_LINE,
  T14_ACTIVITY_START_DATE,
  T14_ACTIVITY_TITLE,
};

export interface T14ToolActivityHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14ToolActivity(host: HTMLElement): T14ToolActivityHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14ToolActivity requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-tool-activity-styles", "");
  style.textContent =
    typeof __CC_UI_T14_TOOL_ACTIVITY_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_TOOL_ACTIVITY_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-tool-activity-root", "");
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
    root.render(<T14ToolActivityApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14ToolActivity as mount };
