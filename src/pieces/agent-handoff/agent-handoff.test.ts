import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  PIECE_VIEWPORTS,
  withPiecePage,
  type BuiltPieceFixture,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import type { ResolvedHandoffLink } from "../handoff-swimlanes/index.tsx";
import {
  AgentHandoff,
  UNRECORDED_DROPPED_TEXT,
  UNRECORDED_REASON_TEXT,
  formatCarriedReason,
  formatHandoffKindLabel,
  formatHandoffRoute,
  resolveCarriedReason,
  resolveDroppedItems,
  validateAgentHandoffProps,
  type AgentHandoffProps,
} from "./index.tsx";

const V1_B2_SEND_BACK: ResolvedHandoffLink = {
  id: '["V1","B2"]',
  fromStepId: "V1",
  toStepId: "B2",
  kind: "send-back",
  reason: "label still overlaps at 390 px",
};

const UNRECORDED_HANDOFF: ResolvedHandoffLink = {
  id: '["R1","B1"]',
  fromStepId: "R1",
  toStepId: "B1",
  kind: "handoff",
  label: "Spec handoff",
};

const DEFAULT_FIXTURE: AgentHandoffProps = {
  handoff: V1_B2_SEND_BACK,
  fromLabel: "Reviewer",
  toLabel: "Builder",
};

describe("agent-handoff pure helpers", () => {
  test("formats routes, kinds, carried reasons, dropped items, and validates props", () => {
    expect(formatHandoffRoute(V1_B2_SEND_BACK)).toBe("V1 → B2");
    expect(formatHandoffKindLabel("send-back")).toBe("Send-back");
    expect(formatHandoffKindLabel("handoff")).toBe("Handoff");
    expect(resolveCarriedReason(V1_B2_SEND_BACK)).toBe(
      "label still overlaps at 390 px",
    );
    expect(formatCarriedReason("label still overlaps at 390 px")).toBe(
      "Carried: ‘label still overlaps at 390 px’",
    );
    expect(resolveCarriedReason({ reason: undefined })).toBeUndefined();
    expect(resolveCarriedReason({ reason: "   " })).toBeUndefined();
    expect(resolveDroppedItems(undefined)).toEqual([]);
    expect(resolveDroppedItems("   ")).toEqual([]);
    expect(resolveDroppedItems(["  ", "Scratch trace"])).toEqual([
      "Scratch trace",
    ]);

    expect(() => validateAgentHandoffProps(DEFAULT_FIXTURE)).not.toThrow();
    expect(() =>
      validateAgentHandoffProps({
        handoff: { ...V1_B2_SEND_BACK, fromStepId: "   " },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentHandoffProps({
        handoff: { ...V1_B2_SEND_BACK, toStepId: "" },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentHandoffProps({
        handoff: {
          ...V1_B2_SEND_BACK,
          kind: "retry" as unknown as ResolvedHandoffLink["kind"],
        },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentHandoffProps({
        handoff: V1_B2_SEND_BACK,
        dropped: [123 as unknown as string],
      }),
    ).toThrow(TypeError);
  });

  test("renders honest carried and unrecorded states without inventing diffs or mislabeling missing reasons", () => {
    const closedHtml = renderToStaticMarkup(
      React.createElement(AgentHandoff, DEFAULT_FIXTURE),
    );
    expect(closedHtml).toContain('data-slot="card"');
    expect(closedHtml).toContain('data-slot="collapsible"');
    expect(closedHtml).toContain('data-slot="collapsible-trigger"');
    expect(closedHtml).toContain('aria-expanded="false"');
    expect(closedHtml).toContain("V1 → B2");
    expect(closedHtml).toContain('data-variant="destructive"');
    expect(closedHtml).toContain("Send-back");
    expect(closedHtml).not.toContain('data-slot="agent-handoff-panel"');
    expect(closedHtml).not.toContain("Carried:");

    const openHtml = renderToStaticMarkup(
      React.createElement(AgentHandoff, {
        ...DEFAULT_FIXTURE,
        defaultOpen: true,
      }),
    );
    expect(openHtml).toContain('data-slot="agent-handoff-panel"');
    expect(openHtml).toContain("Carried:");
    expect(openHtml).toContain("‘label still overlaps at 390 px’");
    expect(openHtml).toContain(UNRECORDED_DROPPED_TEXT);

    const missingReasonHtml = renderToStaticMarkup(
      React.createElement(AgentHandoff, {
        handoff: { ...UNRECORDED_HANDOFF, reason: "   " },
        defaultOpen: true,
      }),
    );
    expect(missingReasonHtml).toContain("R1 → B1");
    expect(missingReasonHtml).toContain("Handoff");
    expect(missingReasonHtml).toContain("Spec handoff");
    expect(missingReasonHtml).toContain(UNRECORDED_REASON_TEXT);
    expect(missingReasonHtml).toContain(UNRECORDED_DROPPED_TEXT);
    expect(missingReasonHtml).not.toContain("Carried:");
    expect(missingReasonHtml).not.toContain('data-slot="agent-handoff-carried"');

    const withDroppedHtml = renderToStaticMarkup(
      React.createElement(AgentHandoff, {
        ...DEFAULT_FIXTURE,
        dropped: ["Draft debug log", "Earlier layout scratchpad"],
        defaultOpen: true,
      }),
    );
    expect(withDroppedHtml).toContain('data-slot="agent-handoff-dropped"');
    expect(withDroppedHtml).toContain("Draft debug log");
    expect(withDroppedHtml).toContain("Earlier layout scratchpad");
    expect(withDroppedHtml).not.toContain(UNRECORDED_DROPPED_TEXT);
  });
});

describe("agent-handoff browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-handoff",
      title: "AgentHandoff interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-handoff",
      beforeLabel: "Before handoff",
      hostId: "handoff-host",
      afterId: "after-handoff",
      afterLabel: "After handoff",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentHandoff,
  type AgentHandoffProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentHandoffProps = ${JSON.stringify(DEFAULT_FIXTURE)};
const host = document.getElementById("handoff-host")!;
const root = createRoot(host);

interface HarnessOptions {
  controlled?: boolean;
}

interface HarnessState {
  version: number;
  spec: AgentHandoffProps;
  options: HarnessOptions;
  open: boolean;
}

let updateHarnessSpec:
  | ((next: AgentHandoffProps, options?: HarnessOptions) => void)
  | null = null;

function HarnessApp() {
  const [state, setState] = React.useState<HarnessState>({
    version: 0,
    spec: DEFAULT_SPEC,
    options: {},
    open: false,
  });

  React.useLayoutEffect(() => {
    updateHarnessSpec = (
      next: AgentHandoffProps,
      options: HarnessOptions = {},
    ) => {
      flushSync(() => {
        setState((prev) => ({
          version: prev.version + 1,
          spec: next,
          options,
          open: Boolean(next.open ?? next.defaultOpen),
        }));
      });
    };
    return () => {
      updateHarnessSpec = null;
    };
  }, []);

  const controlledProps = state.options.controlled
    ? {
        open: state.open,
        onOpenChange: (nextOpen: boolean) => {
          setState((prev) => ({ ...prev, open: nextOpen }));
        },
      }
    : {};

  return (
    <AgentHandoff
      key={state.version}
      {...state.spec}
      {...controlledProps}
    />
  );
}

flushSync(() => {
  root.render(<HarnessApp />);
});

function renderHandoff(spec: AgentHandoffProps, options?: HarnessOptions) {
  updateHarnessSpec?.(spec, options);
}

(window as unknown as {
  __agentHandoffFixture: { renderHandoff: typeof renderHandoff };
}).__agentHandoffFixture = { renderHandoff };
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `opens V1 → B2 send-back with carried detail, unrecorded dropped statement, 44px targets, and Escape focus restore (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-handoff-trigger]',
            )!;
            const triggerRect = trigger.getBoundingClientRect();
            return {
              hasCollapsible:
                document.querySelectorAll('[data-slot="collapsible"]').length === 1,
              triggerSlot: trigger.getAttribute("data-slot"),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              route: trigger
                .querySelector('[data-slot="agent-handoff-route"]')
                ?.textContent?.trim(),
              kind: trigger
                .querySelector('[data-slot="agent-handoff-kind"]')
                ?.textContent?.trim(),
              kindVariant: trigger
                .querySelector('[data-slot="agent-handoff-kind"]')
                ?.getAttribute("data-variant"),
              participants: trigger
                .querySelector('[data-slot="agent-handoff-participants"]')
                ?.textContent?.trim(),
              cue: trigger
                .querySelector('[data-slot="agent-handoff-cue"]')
                ?.textContent?.trim(),
              expanded: trigger.getAttribute("aria-expanded"),
              triggerHeight: triggerRect.height,
              triggerWidth: triggerRect.width,
              unfocusedShadow: getComputedStyle(trigger).boxShadow,
              hasPanel:
                document.querySelector('[data-slot="agent-handoff-panel"]') !== null,
              storageCount: localStorage.length + sessionStorage.length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasCollapsible).toBe(true);
          expect(initial.triggerSlot).toBe("collapsible-trigger");
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.route).toBe("V1 → B2");
          expect(initial.kind).toBe("Send-back");
          expect(initial.kindVariant).toBe("destructive");
          expect(initial.participants).toBe("Reviewer to Builder");
          expect(initial.cue).toBe("Inspect");
          expect(initial.expanded).toBe("false");
          expect(initial.triggerHeight).toBeGreaterThanOrEqual(44);
          expect(initial.triggerWidth).toBeGreaterThanOrEqual(44);
          expect(initial.hasPanel).toBe(false);
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);

          // Open via touch tap on 390 phone or keyboard Tab + Enter on desktop
          if (viewport.hasTouch) {
            await activateControl(
              page.locator('button[data-agent-handoff-trigger]'),
              true,
            );
          } else {
            await page.locator("#before-handoff").focus();
            await page.keyboard.press("Tab");
            await page.waitForFunction((unfocusedShadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                'button[data-agent-handoff-trigger]',
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  el.matches(":focus-visible") &&
                  getComputedStyle(el).boxShadow !== unfocusedShadow,
              );
            }, initial.unfocusedShadow);
            await page.keyboard.press("Enter");
          }

          await page.waitForFunction(
            () =>
              document.querySelector('[data-slot="agent-handoff-panel"]') !==
              null,
          );

          const opened = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-handoff-trigger]',
            )!;
            const content = document.querySelector<HTMLElement>(
              '[data-slot="collapsible-content"]',
            )!;
            const panel = document.querySelector<HTMLElement>(
              '[data-slot="agent-handoff-panel"]',
            )!;
            const heading = panel.querySelector<HTMLElement>(
              '[data-slot="agent-handoff-panel-heading"]',
            )!;
            const carried = panel.querySelector<HTMLElement>(
              '[data-slot="agent-handoff-carried"]',
            )!;
            const droppedMissing = panel.querySelector<HTMLElement>(
              '[data-slot="agent-handoff-dropped-missing"]',
            )!;
            const closeBtn = panel.querySelector<HTMLButtonElement>(
              'button[data-agent-handoff-close]',
            )!;
            const inViewport = (rect: DOMRect) =>
              rect.width > 0 &&
              rect.height > 0 &&
              rect.top >= 0 &&
              rect.left >= 0 &&
              rect.bottom <= window.innerHeight &&
              rect.right <= window.innerWidth;
            const closeRect = closeBtn.getBoundingClientRect();
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              controls: trigger.getAttribute("aria-controls"),
              contentId: content.id,
              cue: trigger
                .querySelector('[data-slot="agent-handoff-cue"]')
                ?.textContent?.trim(),
              panelRole: panel.getAttribute("role"),
              panelLabelledBy: panel.getAttribute("aria-labelledby"),
              headingId: heading.id,
              carriedText: carried.textContent?.trim(),
              droppedText: droppedMissing.textContent?.trim(),
              carriedInViewport: inViewport(carried.getBoundingClientRect()),
              droppedInViewport: inViewport(
                droppedMissing.getBoundingClientRect(),
              ),
              closeInViewport: inViewport(closeRect),
              closeSlot: closeBtn.getAttribute("data-slot"),
              closeHeight: closeRect.height,
              closeWidth: closeRect.width,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(opened.expanded).toBe("true");
          expect(opened.controls).toBe(opened.contentId);
          expect(opened.cue).toBe("Hide");
          expect(opened.panelRole).toBe("region");
          expect(opened.panelLabelledBy).toBe(opened.headingId);
          expect(opened.carriedText).toBe(
            "Carried: ‘label still overlaps at 390 px’",
          );
          expect(opened.droppedText).toBe(UNRECORDED_DROPPED_TEXT);
          expect(opened.carriedInViewport).toBe(true);
          expect(opened.droppedInViewport).toBe(true);
          expect(opened.closeInViewport).toBe(true);
          expect(opened.closeSlot).toBe("button");
          expect(opened.closeHeight).toBeGreaterThanOrEqual(44);
          expect(opened.closeWidth).toBeGreaterThanOrEqual(44);
          expect(opened.overflow).toBe(false);

          if (viewport.hasTouch) {
            // Touch close button closes cleanly at 390
            await activateControl(
              page.locator('button[data-agent-handoff-close]'),
              true,
            );
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="agent-handoff-panel"]') ===
                null,
            );
          }

          // Keyboard flow: Tab -> Enter -> Tab into Close -> Escape restores visible focus to trigger
          if (viewport.hasTouch) {
            await page.locator("#before-handoff").focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Enter");
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="agent-handoff-panel"]') !==
                null,
            );
          }

          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () =>
                document.activeElement?.hasAttribute(
                  "data-agent-handoff-close",
                ) ?? false,
            ),
          ).toBe(true);

          await page.keyboard.press("Escape");
          await page.waitForFunction((unfocusedShadow: string) => {
            const panel = document.querySelector(
              '[data-slot="agent-handoff-panel"]',
            );
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-handoff-trigger]',
            );
            return Boolean(
              panel === null &&
                trigger &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== unfocusedShadow,
            );
          }, initial.unfocusedShadow);

          const afterEscape = await page.evaluate((unfocusedShadow: string) => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-handoff-trigger]',
            )!;
            const rect = trigger.getBoundingClientRect();
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              cue: trigger
                .querySelector('[data-slot="agent-handoff-cue"]')
                ?.textContent?.trim(),
              focused: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              focusShadowChanged:
                getComputedStyle(trigger).boxShadow !== unfocusedShadow,
              inViewport:
                rect.width > 0 &&
                rect.height > 0 &&
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= window.innerHeight &&
                rect.right <= window.innerWidth,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          }, initial.unfocusedShadow);

          expect(afterEscape).toEqual({
            expanded: "false",
            cue: "Inspect",
            focused: true,
            focusVisible: true,
            focusShadowChanged: true,
            inViewport: true,
            overflow: false,
          });

          // Controlled mode Escape also restores visible trigger focus, and missing reason never labels as Carried
          await page.evaluate((nextSpec: AgentHandoffProps) => {
            const fx = (window as unknown as {
              __agentHandoffFixture: {
                renderHandoff: (
                  next: AgentHandoffProps,
                  options?: { controlled?: boolean },
                ) => void;
              };
            }).__agentHandoffFixture;
            fx.renderHandoff(nextSpec, { controlled: true });
          }, {
            handoff: UNRECORDED_HANDOFF,
            fromLabel: "Researcher",
            toLabel: "Builder",
          });

          const controlledShadow = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-handoff-trigger]',
            )!;
            return getComputedStyle(trigger).boxShadow;
          });

          await page.locator("#before-handoff").focus();
          await page.keyboard.press("Tab");
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () =>
              document.querySelector('[data-slot="agent-handoff-panel"]') !==
              null,
          );

          const unrecordedState = await page.evaluate(() => {
            const hostText =
              document.getElementById("handoff-host")?.textContent ?? "";
            const kindBadge = document.querySelector(
              '[data-slot="agent-handoff-kind"]',
            );
            return {
              hostText,
              kindText: kindBadge?.textContent?.trim(),
              kindVariant: kindBadge?.getAttribute("data-variant"),
              hasCarriedSlot:
                document.querySelector('[data-slot="agent-handoff-carried"]') !==
                null,
              reasonMissingText: document
                .querySelector('[data-slot="agent-handoff-reason-missing"]')
                ?.textContent?.trim(),
              droppedMissingText: document
                .querySelector('[data-slot="agent-handoff-dropped-missing"]')
                ?.textContent?.trim(),
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(unrecordedState.kindText).toBe("Handoff");
          expect(unrecordedState.kindVariant).toBe("secondary");
          expect(unrecordedState.hasCarriedSlot).toBe(false);
          expect(unrecordedState.reasonMissingText).toBe(
            UNRECORDED_REASON_TEXT,
          );
          expect(unrecordedState.droppedMissingText).toBe(
            UNRECORDED_DROPPED_TEXT,
          );
          expect(unrecordedState.hostText).toContain("R1 → B1");
          expect(unrecordedState.hostText).toContain("Spec handoff");
          expect(unrecordedState.hostText).not.toContain("Carried:");
          expect(unrecordedState.hostText).not.toContain(
            "label still overlaps at 390 px",
          );
          expect(unrecordedState.overflow).toBe(false);

          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () =>
                document.activeElement?.hasAttribute(
                  "data-agent-handoff-close",
                ) ?? false,
            ),
          ).toBe(true);

          await page.keyboard.press("Escape");
          await page.waitForFunction((shadow: string) => {
            const panel = document.querySelector(
              '[data-slot="agent-handoff-panel"]',
            );
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-handoff-trigger]',
            );
            return Boolean(
              panel === null &&
                trigger &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== shadow,
            );
          }, controlledShadow);
        });
      },
      25_000,
    );
  }
});
