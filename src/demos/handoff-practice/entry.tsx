import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  HandoffPracticeApp,
  type HandoffPracticeState,
} from "./app.tsx";
import {
  T14_DECISION,
  T14_HANDOFFS,
  T14_LANES,
  T14_STEPS,
  UNDO_WINDOW_SECONDS,
} from "./data.ts";

declare const __CC_UI_HANDOFF_PRACTICE_SHADOW_CSS__: string | undefined;

export type { HandoffPracticeState };
export {
  T14_DECISION,
  T14_HANDOFFS,
  T14_LANES,
  T14_STEPS,
  UNDO_WINDOW_SECONDS,
};

export interface HandoffPracticeOptions {
  onStateChange?: (state: HandoffPracticeState) => void;
}

export interface HandoffPracticeHandle {
  getState(): HandoffPracticeState;
  reset(): void;
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

function validateOptions(options?: HandoffPracticeOptions): void {
  if (options === undefined) return;
  if (!options || typeof options !== "object") {
    throw new TypeError("mountHandoffPractice options must be an object");
  }
}

export function mountHandoffPractice(
  host: HTMLElement,
  options?: HandoffPracticeOptions,
): HandoffPracticeHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountHandoffPractice requires an HTMLElement host");
  }
  validateOptions(options);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-handoff-practice-styles", "");
  style.textContent =
    typeof __CC_UI_HANDOFF_PRACTICE_SHADOW_CSS__ === "string"
      ? __CC_UI_HANDOFF_PRACTICE_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-handoff-practice-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let resetSignal = 0;
  let destroyed = false;
  let rendering = false;
  let latestState: HandoffPracticeState = {
    decisionOpen: false,
    approved: false,
    approvalCount: 0,
    undoRemainingSec: 0,
    announcement: "",
  };

  const handleStateChange = (next: HandoffPracticeState) => {
    latestState = next;
    options?.onStateChange?.(next);
  };

  const renderTree = (sync: boolean) => {
    if (destroyed) return;
    const node = (
      <HandoffPracticeApp
        resetSignal={resetSignal}
        onStateChange={handleStateChange}
      />
    );
    if (sync && !rendering) {
      rendering = true;
      try {
        flushSync(() => {
          root.render(node);
        });
      } finally {
        rendering = false;
      }
    } else {
      root.render(node);
    }
  };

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
  renderTree(true);

  return {
    getState: () => ({ ...latestState }),
    reset() {
      if (destroyed) return;
      resetSignal += 1;
      renderTree(true);
    },
    unmount,
    destroy: unmount,
  };
}

export { mountHandoffPractice as mount };
