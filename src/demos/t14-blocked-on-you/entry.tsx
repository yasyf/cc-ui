import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14BlockedOnYouApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_BLOCKED_CARD_TITLE,
  T14_BLOCKED_DESCRIPTION,
  T14_BLOCKED_TITLE,
  T14_INITIAL_SNAPSHOT_AT_SEC,
  T14_INITIAL_STRETCHES,
  T14_TIME_STEPS,
  T14_WINDOW_START_SEC,
} from "./data.ts";

declare const __CC_UI_T14_BLOCKED_ON_YOU_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_BLOCKED_CARD_TITLE,
  T14_BLOCKED_DESCRIPTION,
  T14_BLOCKED_TITLE,
  T14_INITIAL_SNAPSHOT_AT_SEC,
  T14_INITIAL_STRETCHES,
  T14_TIME_STEPS,
  T14_WINDOW_START_SEC,
};

export interface T14BlockedOnYouHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14BlockedOnYou(host: HTMLElement): T14BlockedOnYouHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14BlockedOnYou requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-blocked-on-you-styles", "");
  style.textContent =
    typeof __CC_UI_T14_BLOCKED_ON_YOU_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_BLOCKED_ON_YOU_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-blocked-on-you-root", "");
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
    root.render(<T14BlockedOnYouApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14BlockedOnYou as mount };
