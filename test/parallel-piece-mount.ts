import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentBranches,
  validateAgentBranchesProps,
} from "../src/pieces/agent-branches/index.tsx";
import {
  FanOutGrid,
  validateFanOutGridProps,
} from "../src/pieces/fan-out-grid/index.tsx";

const PROPERTY_STYLE_ATTR = "data-cc-ui-shadcn-properties";
const activeMounts = new WeakMap<HTMLElement, () => void>();

export interface PieceFixtureMountOptions<P> {
  shadowCss: string;
  propertyCss?: string;
  validate?: (props: P) => void;
}

export interface PieceFixtureHandle {
  unmount(): void;
}

export function mountPieceFixture<P extends React.Attributes>(
  host: HTMLElement,
  Component: React.ComponentType<P>,
  props: P,
  options: PieceFixtureMountOptions<P>,
): PieceFixtureHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountPieceFixture requires an HTMLElement host");
  }
  options.validate?.(props);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  if (
    options.propertyCss &&
    doc.head &&
    !doc.head.querySelector(`style[${PROPERTY_STYLE_ATTR}]`)
  ) {
    const propStyle = doc.createElement("style");
    propStyle.setAttribute(PROPERTY_STYLE_ATTR, "");
    propStyle.textContent = options.propertyCss;
    doc.head.appendChild(propStyle);
  }

  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-piece-fixture-styles", "");
  style.textContent = options.shadowCss;

  const container = doc.createElement("div");
  container.setAttribute("data-cc-ui-piece-fixture-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let destroyed = false;
  flushSync(() => {
    root.render(React.createElement(Component, props));
  });

  const unmount = () => {
    if (destroyed) return;
    destroyed = true;
    if (activeMounts.get(host) === unmount) {
      activeMounts.delete(host);
    }
    root.unmount();
    shadow.replaceChildren();
  };

  activeMounts.set(host, unmount);
  return { unmount };
}

export {
  AgentBranches,
  FanOutGrid,
  validateAgentBranchesProps,
  validateFanOutGridProps,
};
