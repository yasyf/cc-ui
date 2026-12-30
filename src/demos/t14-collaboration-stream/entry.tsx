import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14CollaborationStreamApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_STREAM_AGENTS,
  T14_STREAM_CARD_TITLE,
  T14_STREAM_DESCRIPTION,
  T14_STREAM_MESSAGES,
  T14_STREAM_MODEL,
  T14_STREAM_REFERENCES,
  T14_STREAM_SCOPE_LABEL,
  T14_STREAM_TIME_BASIS,
  T14_STREAM_TITLE,
  T14_STREAM_WINDOW_LABEL,
} from "./data.ts";

declare const __CC_UI_T14_COLLABORATION_STREAM_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_STREAM_AGENTS,
  T14_STREAM_CARD_TITLE,
  T14_STREAM_DESCRIPTION,
  T14_STREAM_MESSAGES,
  T14_STREAM_MODEL,
  T14_STREAM_REFERENCES,
  T14_STREAM_SCOPE_LABEL,
  T14_STREAM_TIME_BASIS,
  T14_STREAM_TITLE,
  T14_STREAM_WINDOW_LABEL,
};

export interface T14CollaborationStreamHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14CollaborationStream(
  host: HTMLElement,
): T14CollaborationStreamHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError(
      "mountT14CollaborationStream requires an HTMLElement host",
    );
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-collaboration-stream-styles", "");
  style.textContent =
    typeof __CC_UI_T14_COLLABORATION_STREAM_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_COLLABORATION_STREAM_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-collaboration-stream-root", "");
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
    root.render(<T14CollaborationStreamApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14CollaborationStream as mount };
