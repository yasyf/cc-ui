import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { DisclosureCardHandle, DisclosureCardSpec } from "../disclosure-card.d.ts";
import { Button } from "./ui/button.tsx";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card.tsx";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible.tsx";

declare const __CC_UI_DISCLOSURE_SHADOW_CSS__: string | undefined;
declare const __CC_UI_DISCLOSURE_PROPERTY_CSS__: string | undefined;

const PROPERTY_STYLE_ATTR = "data-cc-ui-shadcn-properties";
const activeMounts = new WeakMap<HTMLElement, () => void>();

function ensureDocumentProperties(doc: Document | null | undefined): void {
  const css =
    typeof __CC_UI_DISCLOSURE_PROPERTY_CSS__ === "string"
      ? __CC_UI_DISCLOSURE_PROPERTY_CSS__
      : "";
  if (!css || !doc?.head) return;
  if (doc.head.querySelector(`style[${PROPERTY_STYLE_ATTR}]`)) return;
  const style = doc.createElement("style");
  style.setAttribute(PROPERTY_STYLE_ATTR, "");
  style.textContent = css;
  doc.head.appendChild(style);
}

function validateSpec(spec: DisclosureCardSpec): void {
  if (!spec || typeof spec !== "object") {
    throw new TypeError("mountDisclosureCard requires a spec object");
  }
  if (typeof spec.title !== "string" || spec.title.trim().length === 0) {
    throw new TypeError("DisclosureCardSpec requires a non-empty title");
  }
}

interface DisclosureCardViewProps {
  spec: DisclosureCardSpec;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DisclosureCardView({ spec, open, onOpenChange }: DisclosureCardViewProps) {
  const customBodyRef = React.useRef<HTMLDivElement | null>(null);
  const expandLabel = spec.expandLabel ?? "Show details";
  const collapseLabel = spec.collapseLabel ?? "Hide details";
  const disabled = Boolean(spec.disabled);
  const hasDetails = Boolean(spec.details && spec.details.length > 0);
  const hasCustomBody = typeof spec.renderBody === "function";

  React.useEffect(() => {
    const el = customBodyRef.current;
    if (!open || !el || !spec.renderBody) return;
    el.replaceChildren();
    spec.renderBody(el, open);
  }, [open, spec]);

  return (
    <Collapsible open={open} onOpenChange={onOpenChange} disabled={disabled}>
      <Card className="min-w-0 gap-0 overflow-hidden py-4">
        <CardHeader className="gap-x-3 gap-y-1.5 px-4 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <CardTitle className="min-w-0 break-words text-base leading-snug">
              {spec.title}
            </CardTitle>
            {spec.meta ? (
              <span
                data-slot="disclosure-meta"
                className="inline-flex shrink-0 items-center rounded-md border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
              >
                {spec.meta}
              </span>
            ) : null}
          </div>
          {spec.summary ? (
            <CardDescription className="min-w-0 break-words">
              {spec.summary}
            </CardDescription>
          ) : null}
          <CardAction>
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                aria-label={spec.triggerAriaLabel}
                className="cursor-pointer"
              >
                <span>{open ? collapseLabel : expandLabel}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={
                    open
                      ? "size-3.5 rotate-180 transition-transform"
                      : "size-3.5 transition-transform"
                  }
                >
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </Button>
            </CollapsibleTrigger>
          </CardAction>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="mt-4 border-t px-4 pt-4 sm:px-6">
            {spec.body ? (
              <p
                data-slot="disclosure-body"
                className="min-w-0 break-words whitespace-pre-line text-sm text-foreground"
              >
                {spec.body}
              </p>
            ) : null}
            {hasDetails ? (
              <dl
                data-slot="disclosure-details"
                className={
                  spec.body
                    ? "mt-3 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-[minmax(8rem,auto)_1fr]"
                    : "grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-[minmax(8rem,auto)_1fr]"
                }
              >
                {spec.details!.map((row, idx) => (
                  <React.Fragment key={`${row.label}-${idx}`}>
                    <dt className="text-xs font-medium text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="min-w-0 break-words text-sm text-foreground">
                      {row.value}
                    </dd>
                  </React.Fragment>
                ))}
              </dl>
            ) : null}
            {hasCustomBody ? (
              <div
                ref={customBodyRef}
                data-slot="disclosure-custom-body"
                className={
                  spec.body || hasDetails ? "mt-3 min-w-0" : "min-w-0"
                }
              />
            ) : null}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export function mountDisclosureCard(
  host: HTMLElement,
  spec: DisclosureCardSpec,
): DisclosureCardHandle {
  if (!host || !(host instanceof Element)) {
    throw new TypeError("mountDisclosureCard requires an HTMLElement host");
  }
  validateSpec(spec);

  activeMounts.get(host)?.();

  const doc = host.ownerDocument ?? document;
  ensureDocumentProperties(doc);

  const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
  const style = doc.createElement("style");
  style.setAttribute("data-cc-ui-disclosure-card-styles", "");
  style.textContent =
    typeof __CC_UI_DISCLOSURE_SHADOW_CSS__ === "string"
      ? __CC_UI_DISCLOSURE_SHADOW_CSS__
      : "";

  const container = doc.createElement("div");
  container.setAttribute("data-cc-ui-disclosure-card-root", "");
  shadow.replaceChildren(style, container);

  const root = createRoot(container);
  let currentSpec: DisclosureCardSpec = { ...spec };
  let currentOpen = Boolean(spec.defaultOpen);
  let destroyed = false;
  let rendering = false;

  const renderTree = (sync: boolean) => {
    if (destroyed) return;
    const node = (
      <DisclosureCardView
        spec={currentSpec}
        open={currentOpen}
        onOpenChange={(next) => {
          if (destroyed || currentSpec.disabled) return;
          const value = Boolean(next);
          const changed = value !== currentOpen;
          currentOpen = value;
          renderTree(false);
          if (changed) currentSpec.onOpenChange?.(currentOpen);
        }}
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
    root.unmount();
    shadow.replaceChildren();
  };

  activeMounts.set(host, unmount);
  renderTree(true);

  return {
    isOpen: () => currentOpen,
    setOpen(open: boolean) {
      if (destroyed) return;
      const value = Boolean(open);
      const changed = value !== currentOpen;
      currentOpen = value;
      renderTree(true);
      if (changed) currentSpec.onOpenChange?.(currentOpen);
    },
    toggle() {
      if (destroyed) return;
      const value = !currentOpen;
      currentOpen = value;
      renderTree(true);
      currentSpec.onOpenChange?.(currentOpen);
    },
    update(patch: Partial<DisclosureCardSpec>) {
      if (destroyed) return;
      const nextSpec: DisclosureCardSpec = { ...currentSpec, ...patch };
      validateSpec(nextSpec);
      currentSpec = nextSpec;
      renderTree(true);
    },
    unmount,
    destroy: unmount,
  };
}

export { mountDisclosureCard as mount };
