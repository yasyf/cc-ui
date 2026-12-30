import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentIssueStackApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ISSUE_STACK_CARD_TITLE,
  T14_ISSUE_STACK_DESCRIPTION,
  T14_ISSUE_STACK_MODEL,
  T14_ISSUE_STACK_SCOPE_LABEL,
  T14_ISSUE_STACK_TIME_BASIS,
  T14_ISSUE_STACK_TITLE,
  T14_ISSUES,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_ISSUE_STACK_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_ISSUE_STACK_CARD_TITLE,
  T14_ISSUE_STACK_DESCRIPTION,
  T14_ISSUE_STACK_MODEL,
  T14_ISSUE_STACK_SCOPE_LABEL,
  T14_ISSUE_STACK_TIME_BASIS,
  T14_ISSUE_STACK_TITLE,
  T14_ISSUES,
};

export interface T14AgentIssueStackHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentIssueStack(
  host: HTMLElement,
): T14AgentIssueStackHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentIssueStack requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-issue-stack-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_ISSUE_STACK_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_ISSUE_STACK_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-issue-stack-root", "");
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
    root.render(<T14AgentIssueStackApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentIssueStack as mount };
