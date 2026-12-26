import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  T14RunViewsApp,
  type T14RunViewsState,
} from "./app.tsx";
import {
  SAMPLE_BANNER_TEXT,
  T14_BUILDER_STEPS,
  T14_GAP_THRESHOLD_SEC,
  T14_LEAD_GAP,
  T14_LEAD_HEADLINE,
  T14_RUN_END_SEC,
  T14_RUN_START_SEC,
  T14_SUMMARY_TEXT,
  T14_TIMING_ROWS,
  T14_TIMING_SUMMARY,
} from "./data.ts";

declare const __CC_UI_T14_RUN_VIEWS_SHADOW_CSS__: string | undefined;

export type { T14RunViewsState };
export {
  SAMPLE_BANNER_TEXT,
  T14_BUILDER_STEPS,
  T14_GAP_THRESHOLD_SEC,
  T14_LEAD_GAP,
  T14_LEAD_HEADLINE,
  T14_RUN_END_SEC,
  T14_RUN_START_SEC,
  T14_SUMMARY_TEXT,
  T14_TIMING_ROWS,
  T14_TIMING_SUMMARY,
};

export interface T14RunViewsOptions {
  onStateChange?: (state: T14RunViewsState) => void;
}

export interface T14RunViewsHandle {
  getState(): T14RunViewsState;
  reset(): void;
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

function validateOptions(options?: T14RunViewsOptions): void {
  if (options === undefined) return;
  if (!options || typeof options !== "object") {
    throw new TypeError("mountT14RunViews options must be an object");
  }
}

export function mountT14RunViews(
  host: HTMLElement,
  options?: T14RunViewsOptions,
): T14RunViewsHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14RunViews requires an HTMLElement host");
  }
  validateOptions(options);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-run-views-styles", "");
  style.textContent =
    typeof __CC_UI_T14_RUN_VIEWS_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_RUN_VIEWS_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-run-views-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let resetSignal = 0;
  let destroyed = false;
  let rendering = false;
  let latestState: T14RunViewsState = {
    selectedId: null,
    selectedKind: null,
    selectedLabel: null,
  };

  const handleStateChange = (next: T14RunViewsState) => {
    latestState = next;
    options?.onStateChange?.(next);
  };

  const renderTree = (sync: boolean) => {
    if (destroyed) return;
    const node = (
      <T14RunViewsApp
        resetSignal={resetSignal}
        onStateChange={handleStateChange}
      />
    );
    if (sync && !rendering) {
      rendering = true;
      try {
        flushSync(() => {
          root.render(node);
        });
      } finally {
        rendering = false;
      }
    } else {
      root.render(node);
    }
  };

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
  renderTree(true);

  return {
    getState: () => ({ ...latestState }),
    reset() {
      if (destroyed) return;
      resetSignal += 1;
      renderTree(true);
    },
    unmount,
    destroy: unmount,
  };
}

export { mountT14RunViews as mount };
