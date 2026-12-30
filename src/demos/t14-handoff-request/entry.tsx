import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14HandoffRequestApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_HANDOFF_AGENT_LABEL,
  T14_HANDOFF_CARD_TITLE,
  T14_HANDOFF_DESCRIPTION,
  T14_HANDOFF_DETAILS,
  T14_HANDOFF_HUMAN_LABEL,
  T14_HANDOFF_MESSAGES,
  T14_HANDOFF_MODEL,
  T14_HANDOFF_NEW_DAEMON_BINDING_GAPS,
  T14_HANDOFF_REASON,
  T14_HANDOFF_REQUESTED_AT,
  T14_HANDOFF_REQUESTER_LABEL,
  T14_HANDOFF_THREAD_LABEL,
  T14_HANDOFF_TITLE,
  T14_HANDOFF_TRIGGER_LABEL,
} from "./data.ts";

declare const __CC_UI_T14_HANDOFF_REQUEST_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_HANDOFF_AGENT_LABEL,
  T14_HANDOFF_CARD_TITLE,
  T14_HANDOFF_DESCRIPTION,
  T14_HANDOFF_DETAILS,
  T14_HANDOFF_HUMAN_LABEL,
  T14_HANDOFF_MESSAGES,
  T14_HANDOFF_MODEL,
  T14_HANDOFF_NEW_DAEMON_BINDING_GAPS,
  T14_HANDOFF_REASON,
  T14_HANDOFF_REQUESTED_AT,
  T14_HANDOFF_REQUESTER_LABEL,
  T14_HANDOFF_THREAD_LABEL,
  T14_HANDOFF_TITLE,
  T14_HANDOFF_TRIGGER_LABEL,
};

export interface T14HandoffRequestHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14HandoffRequest(
  host: HTMLElement,
): T14HandoffRequestHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14HandoffRequest requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-handoff-request-styles", "");
  style.textContent =
    typeof __CC_UI_T14_HANDOFF_REQUEST_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_HANDOFF_REQUEST_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-handoff-request-root", "");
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
    root.render(<T14HandoffRequestApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14HandoffRequest as mount };
