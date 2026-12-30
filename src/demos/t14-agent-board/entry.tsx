import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14AgentBoardApp } from "./app.tsx";
import {
  DEFAULT_T14_AGENT_BOARD_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_AGENT_BOARD_CARD_DESCRIPTION,
  T14_AGENT_BOARD_CARD_TITLE,
  T14_AGENT_BOARD_SNAPSHOTS,
  T14_AGENT_BOARD_SNAPSHOT_LIST,
  T14_AGENT_BOARD_SUBTITLE,
  T14_AGENT_BOARD_TITLE,
  T14_CLEAR_PROJECTS,
  T14_MORNING_PROJECTS,
} from "./data.ts";

declare const __CC_UI_T14_AGENT_BOARD_SHADOW_CSS__: string | undefined;

export {
  DEFAULT_T14_AGENT_BOARD_SNAPSHOT_ID,
  PRACTICE_BANNER_TEXT,
  T14_AGENT_BOARD_CARD_DESCRIPTION,
  T14_AGENT_BOARD_CARD_TITLE,
  T14_AGENT_BOARD_SNAPSHOTS,
  T14_AGENT_BOARD_SNAPSHOT_LIST,
  T14_AGENT_BOARD_SUBTITLE,
  T14_AGENT_BOARD_TITLE,
  T14_CLEAR_PROJECTS,
  T14_MORNING_PROJECTS,
};

export interface T14AgentBoardHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14AgentBoard(host: HTMLElement): T14AgentBoardHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountT14AgentBoard requires an HTMLElement host");
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-agent-board-styles", "");
  style.textContent =
    typeof __CC_UI_T14_AGENT_BOARD_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_AGENT_BOARD_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-agent-board-root", "");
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
    root.render(<T14AgentBoardApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14AgentBoard as mount };
