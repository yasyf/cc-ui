import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14ApprovalGatesApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_APPROVAL_GATES,
  T14_APPROVAL_GATES_CARD_TITLE,
  T14_APPROVAL_GATES_DESCRIPTION,
  T14_APPROVAL_GATES_MODEL,
  T14_APPROVAL_GATES_SCOPE_LABEL,
  T14_APPROVAL_GATES_TIME_BASIS,
  T14_APPROVAL_GATES_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_APPROVAL_GATES_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_APPROVAL_GATES,
  T14_APPROVAL_GATES_CARD_TITLE,
  T14_APPROVAL_GATES_DESCRIPTION,
  T14_APPROVAL_GATES_MODEL,
  T14_APPROVAL_GATES_SCOPE_LABEL,
  T14_APPROVAL_GATES_TIME_BASIS,
  T14_APPROVAL_GATES_TITLE,
};

export interface T14ApprovalGatesHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14ApprovalGates(
  host: HTMLElement,
): T14ApprovalGatesHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14ApprovalGates requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-approval-gates-styles", "");
  style.textContent =
    typeof __CC_UI_T14_APPROVAL_GATES_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_APPROVAL_GATES_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-approval-gates-root", "");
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
    root.render(<T14ApprovalGatesApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14ApprovalGates as mount };
