import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { T14PermissionRequestApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_PERMISSION_AGENT_LABEL,
  T14_PERMISSION_CARD_TITLE,
  T14_PERMISSION_DESCRIPTION,
  T14_PERMISSION_DETAILS,
  T14_PERMISSION_IMPACT_LABEL,
  T14_PERMISSION_MODEL,
  T14_PERMISSION_NEW_DAEMON_BINDING_GAPS,
  T14_PERMISSION_REASON,
  T14_PERMISSION_REQUESTED_AT,
  T14_PERMISSION_RIGHT_CODE,
  T14_PERMISSION_RIGHT_LABEL,
  T14_PERMISSION_SCOPE,
  T14_PERMISSION_TASK_LABEL,
  T14_PERMISSION_TITLE,
} from "./data.ts";

declare const __CC_UI_T14_PERMISSION_REQUEST_SHADOW_CSS__: string | undefined;

export {
  PRACTICE_BANNER_TEXT,
  T14_PERMISSION_AGENT_LABEL,
  T14_PERMISSION_CARD_TITLE,
  T14_PERMISSION_DESCRIPTION,
  T14_PERMISSION_DETAILS,
  T14_PERMISSION_IMPACT_LABEL,
  T14_PERMISSION_MODEL,
  T14_PERMISSION_NEW_DAEMON_BINDING_GAPS,
  T14_PERMISSION_REASON,
  T14_PERMISSION_REQUESTED_AT,
  T14_PERMISSION_RIGHT_CODE,
  T14_PERMISSION_RIGHT_LABEL,
  T14_PERMISSION_SCOPE,
  T14_PERMISSION_TASK_LABEL,
  T14_PERMISSION_TITLE,
};

export interface T14PermissionRequestHandle {
  unmount(): void;
  destroy(): void;
}

const activeMounts = new WeakMap<HTMLElement, () => void>();

export function mountT14PermissionRequest(
  host: HTMLElement,
): T14PermissionRequestHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError(
      "mountT14PermissionRequest requires an HTMLElement host",
    );
  }

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-t14-permission-request-styles", "");
  style.textContent =
    typeof __CC_UI_T14_PERMISSION_REQUEST_SHADOW_CSS__ === "string"
      ? __CC_UI_T14_PERMISSION_REQUEST_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-t14-permission-request-root", "");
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
    root.render(<T14PermissionRequestApp />);
  });

  return {
    unmount,
    destroy: unmount,
  };
}

export { mountT14PermissionRequest as mount };
