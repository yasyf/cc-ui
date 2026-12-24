import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  ORCHARD_STEPS,
  OrchardPracticeApp,
  type OrchardPracticeState,
  type OrchardStepId,
} from "./app.tsx";

declare const __CC_UI_ORCHARD_PRACTICE_SHADOW_CSS__: string | undefined;

export type { OrchardPracticeState, OrchardStepId };
export { ORCHARD_STEPS };

export interface OrchardPracticeOptions {
  initialStep?: OrchardStepId;
  onStateChange?: (state: OrchardPracticeState) => void;
}

export interface OrchardPracticeHandle {
  getState(): OrchardPracticeState;
  setStep(step: OrchardStepId): void;
  reset(): void;
  unmount(): void;
  destroy(): void;
}

const VALID_STEPS = new Set<string>(ORCHARD_STEPS.map((entry) => entry.id));
const activeMounts = new WeakMap<HTMLElement, () => void>();

function validateOptions(options?: OrchardPracticeOptions): void {
  if (options === undefined) return;
  if (!options || typeof options !== "object") {
    throw new TypeError("mountOrchardPractice options must be an object");
  }
  if (
    options.initialStep !== undefined &&
    !VALID_STEPS.has(options.initialStep)
  ) {
    throw new TypeError(
      `Invalid initialStep "${String(options.initialStep)}"`,
    );
  }
}

export function mountOrchardPractice(
  host: HTMLElement,
  options?: OrchardPracticeOptions,
): OrchardPracticeHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountOrchardPractice requires an HTMLElement host");
  }
  validateOptions(options);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-orchard-practice-styles", "");
  style.textContent =
    typeof __CC_UI_ORCHARD_PRACTICE_SHADOW_CSS__ === "string"
      ? __CC_UI_ORCHARD_PRACTICE_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-orchard-practice-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  const initialStep: OrchardStepId = options?.initialStep ?? "t15-tree-group";
  let resetSignal = 0;
  let externalStep: { step: OrchardStepId; seq: number } | null = null;
  let stepSeq = 0;
  let destroyed = false;
  let rendering = false;
  let latestState: OrchardPracticeState = {
    step: initialStep,
    treeSelectedId: null,
    gridSelectedId: null,
    branchSelectedId: null,
    crewSelectedId: null,
    selectedLaneTaskId: null,
    taskCardOpen: false,
    announcement: "",
  };

  const handleStateChange = (next: OrchardPracticeState) => {
    latestState = next;
    options?.onStateChange?.(next);
  };

  const renderTree = (sync: boolean) => {
    if (destroyed) return;
    const node = (
      <OrchardPracticeApp
        initialStep={initialStep}
        resetSignal={resetSignal}
        externalStep={externalStep}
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
    setStep(step: OrchardStepId) {
      if (destroyed) return;
      if (!VALID_STEPS.has(step)) {
        throw new TypeError(`Invalid step "${String(step)}"`);
      }
      stepSeq += 1;
      externalStep = { step, seq: stepSeq };
      renderTree(true);
    },
    reset() {
      if (destroyed) return;
      resetSignal += 1;
      renderTree(true);
    },
    unmount,
    destroy: unmount,
  };
}

export { mountOrchardPractice as mount };
