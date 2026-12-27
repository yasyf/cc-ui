import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14TraceWaterfallApp } from "./app.tsx";
import {
  DEFAULT_T14_WATERFALL_SCALE,
  PRACTICE_BANNER_TEXT,
  T14_WATERFALL_ACTOR,
  T14_WATERFALL_CALLS,
  T14_WATERFALL_CARD_DESCRIPTION,
  T14_WATERFALL_CARD_TITLE,
  T14_WATERFALL_MODEL,
  T14_WATERFALL_RUN_COST,
  T14_WATERFALL_RUN_END_SEC,
  T14_WATERFALL_RUN_ID,
  T14_WATERFALL_RUN_START_SEC,
  T14_WATERFALL_TASK_ID,
  T14_WATERFALL_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_TRACE_WATERFALL_SHADOW_CSS__: string | undefined;

export {
  DEFAULT_T14_WATERFALL_SCALE,
  PRACTICE_BANNER_TEXT,
  T14_WATERFALL_ACTOR,
  T14_WATERFALL_CALLS,
  T14_WATERFALL_CARD_DESCRIPTION,
  T14_WATERFALL_CARD_TITLE,
  T14_WATERFALL_MODEL,
  T14_WATERFALL_RUN_COST,
  T14_WATERFALL_RUN_END_SEC,
  T14_WATERFALL_RUN_ID,
  T14_WATERFALL_RUN_START_SEC,
  T14_WATERFALL_TASK_ID,
  T14_WATERFALL_TITLE,
};

export interface T14TraceWaterfallHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14TraceWaterfall(
  host: HTMLElement,
): T14TraceWaterfallHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14TraceWaterfall requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-trace-waterfall-styles", "");
  style.textContent =
    typeof __CC_UI_T14_TRACE_WATERFALL_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_TRACE_WATERFALL_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-trace-waterfall-root", "");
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
    root.render(<T14TraceWaterfallApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14TraceWaterfall as mount };
