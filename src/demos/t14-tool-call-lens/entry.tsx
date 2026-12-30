import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14ToolCallLensApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_LENS_CALLS,
  T14_LENS_CARD_TITLE,
  T14_LENS_DESCRIPTION,
  T14_LENS_MODEL,
  T14_LENS_PRESETS,
  T14_LENS_SCOPE_LABEL,
  T14_LENS_SNAPSHOT_LINE,
  T14_LENS_STEP_SEC,
  T14_LENS_TIMELINE_END_SEC,
  T14_LENS_TIMELINE_START_SEC,
  T14_LENS_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_TOOL_CALL_LENS_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_LENS_CALLS,
  T14_LENS_CARD_TITLE,
  T14_LENS_DESCRIPTION,
  T14_LENS_MODEL,
  T14_LENS_PRESETS,
  T14_LENS_SCOPE_LABEL,
  T14_LENS_SNAPSHOT_LINE,
  T14_LENS_STEP_SEC,
  T14_LENS_TIMELINE_END_SEC,
  T14_LENS_TIMELINE_START_SEC,
  T14_LENS_TITLE,
};

export interface T14ToolCallLensHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14ToolCallLens(host: HTMLElement): T14ToolCallLensHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14ToolCallLens requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-tool-call-lens-styles", "");
  style.textContent =
    typeof __CC_UI_T14_TOOL_CALL_LENS_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_TOOL_CALL_LENS_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-tool-call-lens-root", "");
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
    root.render(<T14ToolCallLensApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14ToolCallLens as mount };
