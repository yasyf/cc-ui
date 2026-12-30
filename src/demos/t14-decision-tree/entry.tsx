import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14DecisionTreeApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_TREE_CARD_TITLE,
  T14_DECISION_TREE_CODE,
  T14_DECISION_TREE_DEMO_SUBTITLE,
  T14_DECISION_TREE_DEMO_TITLE,
  T14_DECISION_TREE_DESCRIPTION,
  T14_DECISION_TREE_MODEL,
  T14_DECISION_TREE_ROOT,
  T14_DECISION_TREE_SAVED_NOTE,
  T14_DECISION_TREE_SCOPE_LABEL,
} from "./data.ts";

declare const __CC_UI_T14_DECISION_TREE_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_TREE_CARD_TITLE,
  T14_DECISION_TREE_CODE,
  T14_DECISION_TREE_DEMO_SUBTITLE,
  T14_DECISION_TREE_DEMO_TITLE,
  T14_DECISION_TREE_DESCRIPTION,
  T14_DECISION_TREE_MODEL,
  T14_DECISION_TREE_ROOT,
  T14_DECISION_TREE_SAVED_NOTE,
  T14_DECISION_TREE_SCOPE_LABEL,
};

export interface T14DecisionTreeHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14DecisionTree(
  host: HTMLElement,
): T14DecisionTreeHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14DecisionTree requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-decision-tree-styles", "");
  style.textContent =
    typeof __CC_UI_T14_DECISION_TREE_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_DECISION_TREE_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-decision-tree-root", "");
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
    root.render(<T14DecisionTreeApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14DecisionTree as mount };
