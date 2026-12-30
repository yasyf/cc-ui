import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14DecisionCardApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_BLOCKING_LABEL,
  T14_DECISION_CODE,
  T14_DECISION_CONSTRAINT,
  T14_DECISION_CONTEXT,
  T14_DECISION_DEMO_SUBTITLE,
  T14_DECISION_DEMO_TITLE,
  T14_DECISION_OPTIONS,
  T14_DECISION_QUESTION,
  T14_DECISION_SAVED_NOTE,
} from "./data.ts";

declare const __CC_UI_T14_DECISION_CARD_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_BLOCKING_LABEL,
  T14_DECISION_CODE,
  T14_DECISION_CONSTRAINT,
  T14_DECISION_CONTEXT,
  T14_DECISION_DEMO_SUBTITLE,
  T14_DECISION_DEMO_TITLE,
  T14_DECISION_OPTIONS,
  T14_DECISION_QUESTION,
  T14_DECISION_SAVED_NOTE,
};

export interface T14DecisionCardHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14DecisionCard(host: HTMLElement): T14DecisionCardHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14DecisionCard requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-decision-card-styles", "");
  style.textContent =
    typeof __CC_UI_T14_DECISION_CARD_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_DECISION_CARD_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-decision-card-root", "");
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
    root.render(<T14DecisionCardApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14DecisionCard as mount };
