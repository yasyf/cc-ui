import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14InlineDiffApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_INLINE_DIFF_ALL_ACCEPTED_TEXT,
  T14_INLINE_DIFF_AUTHOR_LABEL,
  T14_INLINE_DIFF_CARD_TITLE,
  T14_INLINE_DIFF_DESCRIPTION,
  T14_INLINE_DIFF_DOCUMENT_LABEL,
  T14_INLINE_DIFF_INITIAL_TEXT,
  T14_INLINE_DIFF_MODEL,
  T14_INLINE_DIFF_NEW_DAEMON_BINDING_GAPS,
  T14_INLINE_DIFF_SEGMENTS,
  T14_INLINE_DIFF_SNAPSHOT_AT,
  T14_INLINE_DIFF_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_INLINE_DIFF_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_INLINE_DIFF_ALL_ACCEPTED_TEXT,
  T14_INLINE_DIFF_AUTHOR_LABEL,
  T14_INLINE_DIFF_CARD_TITLE,
  T14_INLINE_DIFF_DESCRIPTION,
  T14_INLINE_DIFF_DOCUMENT_LABEL,
  T14_INLINE_DIFF_INITIAL_TEXT,
  T14_INLINE_DIFF_MODEL,
  T14_INLINE_DIFF_NEW_DAEMON_BINDING_GAPS,
  T14_INLINE_DIFF_SEGMENTS,
  T14_INLINE_DIFF_SNAPSHOT_AT,
  T14_INLINE_DIFF_TITLE,
};

export interface T14InlineDiffHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14InlineDiff(host: HTMLElement): T14InlineDiffHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14InlineDiff requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-inline-diff-styles", "");
  style.textContent =
    typeof __CC_UI_T14_INLINE_DIFF_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_INLINE_DIFF_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-inline-diff-root", "");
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
    root.render(<T14InlineDiffApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14InlineDiff as mount };
