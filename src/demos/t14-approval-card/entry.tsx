import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14ApprovalCardApp } from "./app.tsx";
import {
  DEFAULT_T14_SCENARIO_ID,
  PRACTICE_BANNER_TEXT,
  T14_APPROVAL_CARD_DESCRIPTION,
  T14_APPROVAL_CARD_TITLE,
  T14_APPROVAL_DEMO_TITLE,
  T14_APPROVAL_SCENARIOS,
} from "./data.ts";

declare const __CC_UI_T14_APPROVAL_CARD_SHADOW_CSS__: string | undefined;

export {
  DEFAULT_T14_SCENARIO_ID,
  PRACTICE_BANNER_TEXT,
  T14_APPROVAL_CARD_DESCRIPTION,
  T14_APPROVAL_CARD_TITLE,
  T14_APPROVAL_DEMO_TITLE,
  T14_APPROVAL_SCENARIOS,
};

export interface T14ApprovalCardHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14ApprovalCard(
  host: HTMLElement,
): T14ApprovalCardHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14ApprovalCard requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-approval-card-styles", "");
  style.textContent =
    typeof __CC_UI_T14_APPROVAL_CARD_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_APPROVAL_CARD_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-approval-card-root", "");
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
    root.render(<T14ApprovalCardApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14ApprovalCard as mount };
