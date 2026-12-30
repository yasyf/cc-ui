import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AwaySummaryApp } from "./app.tsx";
import {
  DEFAULT_T14_AWAY_CHECKPOINT_ID,
  PRACTICE_BANNER_TEXT,
  T14_AWAY_CARD_TITLE,
  T14_AWAY_CHECKPOINTS,
  T14_AWAY_DEFAULT_MODEL,
  T14_AWAY_DESCRIPTION,
  T14_AWAY_ITEMS,
  T14_AWAY_ITEM_DETAILS,
  T14_AWAY_SNAPSHOT_AT_SEC,
  T14_AWAY_SNAPSHOT_LINE,
  T14_AWAY_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_AWAY_SUMMARY_SHADOW_CSS__: string | undefined;

export {
  DEFAULT_T14_AWAY_CHECKPOINT_ID,
  PRACTICE_BANNER_TEXT,
  T14_AWAY_CARD_TITLE,
  T14_AWAY_CHECKPOINTS,
  T14_AWAY_DEFAULT_MODEL,
  T14_AWAY_DESCRIPTION,
  T14_AWAY_ITEMS,
  T14_AWAY_ITEM_DETAILS,
  T14_AWAY_SNAPSHOT_AT_SEC,
  T14_AWAY_SNAPSHOT_LINE,
  T14_AWAY_TITLE,
};

export interface T14AwaySummaryHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AwaySummary(host: HTMLElement): T14AwaySummaryHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AwaySummary requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-away-summary-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AWAY_SUMMARY_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AWAY_SUMMARY_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-away-summary-root", "");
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
    root.render(<T14AwaySummaryApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AwaySummary as mount };
