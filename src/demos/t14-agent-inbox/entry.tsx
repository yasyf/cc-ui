import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentInboxApp } from "./app.tsx";
import {
  INITIAL_T14_INBOX_ITEMS,
  PRACTICE_BANNER_TEXT,
  T14_INBOX_CARD_TITLE,
  T14_INBOX_DESCRIPTION,
  T14_INBOX_RECORD_DETAILS,
  T14_INBOX_SNAPSHOT_AT_SEC,
  T14_INBOX_SNAPSHOT_LINE,
  T14_INBOX_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_INBOX_SHADOW_CSS__: string | undefined;

export {
  INITIAL_T14_INBOX_ITEMS,
  PRACTICE_BANNER_TEXT,
  T14_INBOX_CARD_TITLE,
  T14_INBOX_DESCRIPTION,
  T14_INBOX_RECORD_DETAILS,
  T14_INBOX_SNAPSHOT_AT_SEC,
  T14_INBOX_SNAPSHOT_LINE,
  T14_INBOX_TITLE,
};

export interface T14AgentInboxHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentInbox(host: HTMLElement): T14AgentInboxHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentInbox requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-inbox-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_INBOX_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_INBOX_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-inbox-root", "");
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
    root.render(<T14AgentInboxApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentInbox as mount };
