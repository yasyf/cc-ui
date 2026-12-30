import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14RunningNowApp } from "./app.tsx";
import {
  DEFAULT_T14_RUNNING_NOW_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_ORCHARD_ITEMS,
  T14_RUNNING_NOW_DEFAULT_MODEL,
  T14_RUNNING_NOW_SNAPSHOTS,
  T14_RUNNING_NOW_SNAPSHOT_LIST,
  T14_RUNNING_NOW_SUBTITLE,
  T14_RUNNING_NOW_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_RUNNING_NOW_SHADOW_CSS__: string | undefined;

export {
  DEFAULT_T14_RUNNING_NOW_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_ORCHARD_ITEMS,
  T14_RUNNING_NOW_DEFAULT_MODEL,
  T14_RUNNING_NOW_SNAPSHOTS,
  T14_RUNNING_NOW_SNAPSHOT_LIST,
  T14_RUNNING_NOW_SUBTITLE,
  T14_RUNNING_NOW_TITLE,
};

export interface T14RunningNowHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14RunningNow(host: HTMLElement): T14RunningNowHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14RunningNow requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-running-now-styles", "");
  style.textContent =
    typeof __CC_UI_T14_RUNNING_NOW_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_RUNNING_NOW_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-running-now-root", "");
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
    root.render(<T14RunningNowApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14RunningNow as mount };
