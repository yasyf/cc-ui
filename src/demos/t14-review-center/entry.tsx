import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14ReviewCenterApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_REVIEW_CENTER_CARD_TITLE,
  T14_REVIEW_CENTER_DESCRIPTION,
  T14_REVIEW_CENTER_MODEL,
  T14_REVIEW_CENTER_RISK_SOURCE_NOTE,
  T14_REVIEW_CENTER_SCOPE_LABEL,
  T14_REVIEW_CENTER_TIME_BASIS,
  T14_REVIEW_CENTER_TITLE,
  T14_REVIEW_ITEMS,
} from "./data.ts";

declare const __CC_UI_T14_REVIEW_CENTER_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_REVIEW_CENTER_CARD_TITLE,
  T14_REVIEW_CENTER_DESCRIPTION,
  T14_REVIEW_CENTER_MODEL,
  T14_REVIEW_CENTER_RISK_SOURCE_NOTE,
  T14_REVIEW_CENTER_SCOPE_LABEL,
  T14_REVIEW_CENTER_TIME_BASIS,
  T14_REVIEW_CENTER_TITLE,
  T14_REVIEW_ITEMS,
};

export interface T14ReviewCenterHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14ReviewCenter(
  host: HTMLElement,
): T14ReviewCenterHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14ReviewCenter requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-review-center-styles", "");
  style.textContent =
    typeof __CC_UI_T14_REVIEW_CENTER_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_REVIEW_CENTER_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-review-center-root", "");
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
    root.render(<T14ReviewCenterApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14ReviewCenter as mount };
