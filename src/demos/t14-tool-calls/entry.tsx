import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14ToolCallsApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_BUILDER_B1_CALLS,
  T14_REVIEWER_V1_CALLS,
  T14_TOOL_CALLS,
  T14_TOOL_CALLS_BUILDER_RUN_LABEL,
  T14_TOOL_CALLS_CARD_TITLE,
  T14_TOOL_CALLS_DESCRIPTION,
  T14_TOOL_CALLS_MODEL,
  T14_TOOL_CALLS_REVIEWER_RUN_LABEL,
  T14_TOOL_CALLS_SCOPE_LABEL,
  T14_TOOL_CALLS_SNAPSHOT_LINE,
  T14_TOOL_CALLS_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_TOOL_CALLS_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_BUILDER_B1_CALLS,
  T14_REVIEWER_V1_CALLS,
  T14_TOOL_CALLS,
  T14_TOOL_CALLS_BUILDER_RUN_LABEL,
  T14_TOOL_CALLS_CARD_TITLE,
  T14_TOOL_CALLS_DESCRIPTION,
  T14_TOOL_CALLS_MODEL,
  T14_TOOL_CALLS_REVIEWER_RUN_LABEL,
  T14_TOOL_CALLS_SCOPE_LABEL,
  T14_TOOL_CALLS_SNAPSHOT_LINE,
  T14_TOOL_CALLS_TITLE,
};

export interface T14ToolCallsHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14ToolCalls(host: HTMLElement): T14ToolCallsHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14ToolCalls requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-tool-calls-styles", "");
  style.textContent =
    typeof __CC_UI_T14_TOOL_CALLS_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_TOOL_CALLS_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-tool-calls-root", "");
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
    root.render(<T14ToolCallsApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14ToolCalls as mount };
