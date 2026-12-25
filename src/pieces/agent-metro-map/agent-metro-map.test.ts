import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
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
import {
  T14_HANDOFFS,
  T14_LANES,
  T14_STEPS,
} from "../../demos/handoff-practice/data.ts";
import {
  T14_REPLAY_AS_OF,
  T14_RUN_ROWS,
  formatDollars,
} from "../../demos/orchard-practice/data.ts";
import { UNRECORDED_REASON_TEXT } from "../agent-handoff/index.tsx";
import {
  AgentMetroMap,
  UNRECORDED_COST_TEXT,
  buildMetroInterchanges,
  formatInterchangeAction,
  formatInterchangeTime,
  formatMetroSummary,
  resolveStepCost,
  validateAgentMetroMapProps,
  type AgentMetroMapProps,
} from "./index.tsx";

const T14_COST_BY_STEP_ID: Readonly<Record<string, string>> = Object.fromEntries(
  T14_RUN_ROWS.map((row) => [row.id, formatDollars(row.costCents)]),
);

const T14_TIME_PERIOD = T14_REPLAY_AS_OF.split(/\s+/).at(-1);

const T14_METRO_FIXTURE: AgentMetroMapProps = {
  title: "T-14 agent metro map",
  lanes: T14_LANES,
  steps: T14_STEPS,
  handoffs: T14_HANDOFFS,
  costByStepId: T14_COST_BY_STEP_ID,
  timePeriod: T14_TIME_PERIOD,
};

describe("agent-metro-map pure helpers", () => {
  test("derives T-14 interchange details from input without inventing costs, periods, or reasons", () => {
    const interchanges = buildMetroInterchanges(T14_METRO_FIXTURE);
    expect(interchanges).toHaveLength(4);
    expect(
      interchanges.map((item) => [
        item.index,
        `${item.fromStep.id}->${item.toStep.id}`,
        item.actionSummary,
        item.at,
        item.runCost,
      ]),
    ).toEqual([
      [1, "R1->B1", "Researcher handed off", "6:11 AM", "$0.84"],
      [2, "B1->V1", "Builder handed off", "6:31 AM", "$2.10"],
      [3, "V1->B2", "Reviewer sent back", "6:40 AM", "$0.66"],
      [4, "B2->V2", "Builder handed off", "6:52 AM", "$1.20"],
    ]);

    const third = interchanges[2];
    expect(third?.handoff.kind).toBe("send-back");
    expect(third?.reason).toBe("label still overlaps at 390 px");

    expect(formatInterchangeAction("Reviewer", "send-back")).toBe(
      "Reviewer sent back",
    );
    expect(formatInterchangeAction("Researcher", "handoff")).toBe(
      "Researcher handed off",
    );
    expect(formatInterchangeTime({ window: "6:32–6:40" }, "AM")).toBe(
      "6:40 AM",
    );
    expect(formatInterchangeTime({ window: "6:32–6:40" })).toBe("6:40");
    expect(formatInterchangeTime({ window: "6:32–6:40 PM" }, "AM")).toBe(
      "6:40 PM",
    );
    expect(formatMetroSummary(T14_STEPS, interchanges.map((i) => i.handoff))).toBe(
      "5 runs · 4 interchanges · 1 send-back",
    );
    expect(formatMetroSummary(T14_STEPS, [])).toBe("5 runs · 0 interchanges");

    const withoutCostsOrPeriod = buildMetroInterchanges({
      lanes: T14_LANES,
      steps: T14_STEPS,
      handoffs: T14_HANDOFFS,
    });
    expect(withoutCostsOrPeriod[0]?.reason).toBeUndefined();
    expect(withoutCostsOrPeriod[2]?.runCost).toBeUndefined();
    expect(withoutCostsOrPeriod[2]?.at).toBe("6:40");
    expect(resolveStepCost({ id: "toString" }, {})).toBeUndefined();

    const noCostHtml = renderToStaticMarkup(
      React.createElement(AgentMetroMap, {
        lanes: T14_LANES,
        steps: T14_STEPS,
        handoffs: T14_HANDOFFS,
        defaultSelectedInterchangeId: '["V1","B2"]',
      }),
    );
    expect(noCostHtml).toContain("Reviewer sent back");
    expect(noCostHtml).toContain("label still overlaps at 390 px");
    expect(noCostHtml).toContain("6:40");
    expect(noCostHtml).not.toContain("6:40 AM");
    expect(noCostHtml).toContain(UNRECORDED_COST_TEXT);
    expect(noCostHtml).not.toContain("$");

    const missingReasonHtml = renderToStaticMarkup(
      React.createElement(AgentMetroMap, {
        lanes: T14_LANES,
        steps: T14_STEPS,
        handoffs: T14_HANDOFFS,
        defaultSelectedInterchangeId: '["R1","B1"]',
      }),
    );
    expect(missingReasonHtml).toContain("Researcher handed off");
    expect(missingReasonHtml).toContain(UNRECORDED_REASON_TEXT);
  });

  test("validates props and keeps fixture data out of source", () => {
    expect(() => validateAgentMetroMapProps(T14_METRO_FIXTURE)).not.toThrow();
    expect(() =>
      validateAgentMetroMapProps({ ...T14_METRO_FIXTURE, lanes: [] }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        steps: [{ ...T14_STEPS[0]!, laneId: "missing" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        handoffs: [{ fromStepId: "R1", toStepId: "V1" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        handoffs: [
          { id: "dup", fromStepId: "R1", toStepId: "B1" },
          { id: " dup ", fromStepId: "B1", toStepId: "V1" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        costByStepId: { V1: 66 as unknown as string },
      }),
    ).toThrow(TypeError);

    const source = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(source).not.toMatch(
      /T-14|Reviewer|label still overlaps|0\.66|6:40|affectui|https?:\/\//i,
    );
  });
});

describe("agent-metro-map browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-metro-map",
      title: "AgentMetroMap interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-metro",
      beforeLabel: "Before metro map",
      hostId: "metro-host",
      afterId: "after-metro",
      afterLabel: "After metro map",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentMetroMap,
  type AgentMetroMapProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentMetroMapProps = ${JSON.stringify(T14_METRO_FIXTURE)};
const root = createRoot(document.getElementById("metro-host")!);
flushSync(() => {
  root.render(<AgentMetroMap {...DEFAULT_SPEC} />);
});
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `renders responsive transit map or phone list, opens interchange 3 with T-14 details, and restores focus on Escape (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>(
              '[data-piece="agent-metro-map"]',
            )!;
            const cardStyle = getComputedStyle(card);
            const cardRect = card.getBoundingClientRect();
            const map = document.querySelector<HTMLElement>(
              '[data-slot="metro-map"]',
            )!;
            const mapStyle = getComputedStyle(map);
            const mapRect = map.getBoundingClientRect();
            const tracksSvg = document.querySelector<SVGSVGElement>(
              '[data-slot="metro-tracks-svg"]',
            );
            const tracksRect = tracksSvg?.getBoundingClientRect();
            const lines = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="metro-line"]'),
            ).map((el) => {
              const r = el.getBoundingClientRect();
              return {
                id: el.dataset.laneId,
                label: el
                  .querySelector('[data-slot="metro-line-label"]')
                  ?.textContent?.trim(),
                display: getComputedStyle(el).display,
                top: r.top,
                centerY: r.top + r.height / 2,
                width: r.width,
              };
            });
            const desktopStations = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="metro-station"]',
              ),
            ).map((el) => {
              const r = el.getBoundingClientRect();
              return {
                id: el.dataset.stepId,
                laneId: el.dataset.laneId,
                display: getComputedStyle(el).display,
                left: r.left,
                right: r.right,
                centerX: r.left + r.width / 2,
                centerY: r.top + r.height / 2,
                width: r.width,
              };
            });
            const phoneStations = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="metro-phone-station"]',
              ),
            ).map((el) => {
              const r = el.getBoundingClientRect();
              return {
                id: el.dataset.stepId,
                display: getComputedStyle(el).display,
                left: r.left,
                top: r.top,
                bottom: r.bottom,
                width: r.width,
              };
            });
            const buttons = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                "button[data-metro-interchange]",
              ),
            ).map((btn) => {
              const r = btn.getBoundingClientRect();
              return {
                index: btn.dataset.metroInterchange,
                slot: btn.getAttribute("data-slot"),
                kind: btn.dataset.handoffKind,
                expanded: btn.getAttribute("aria-expanded"),
                ariaLabel: btn.getAttribute("aria-label"),
                left: r.left,
                top: r.top,
                bottom: r.bottom,
                right: r.right,
                centerX: r.left + r.width / 2,
                centerY: r.top + r.height / 2,
                width: r.width,
                height: r.height,
                unfocusedShadow: getComputedStyle(btn).boxShadow,
              };
            });

            return {
              cardSlot: card.getAttribute("data-slot"),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              cardRight: cardRect.right,
              summary: document
                .querySelector('[data-slot="metro-summary"]')
                ?.textContent?.trim(),
              mapDisplay: mapStyle.display,
              mapRect: {
                left: mapRect.left,
                right: mapRect.right,
                top: mapRect.top,
                bottom: mapRect.bottom,
                width: mapRect.width,
              },
              tracksDisplay: tracksSvg ? getComputedStyle(tracksSvg).display : "none",
              tracksWidth: tracksRect?.width ?? 0,
              lines,
              desktopStations,
              phoneStations,
              buttons,
              hasDetailOpen:
                document.querySelector('[data-slot="metro-detail"]') !== null,
              storageCount: localStorage.length + sessionStorage.length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.cardSlot).toBe("card");
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.summary).toBe("5 runs · 4 interchanges · 1 send-back");
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);
          expect(initial.buttons.map((b) => [b.index, b.kind, b.slot, b.expanded])).toEqual([
            ["1", "handoff", "button", "false"],
            ["2", "handoff", "button", "false"],
            ["3", "send-back", "button", "false"],
            ["4", "handoff", "button", "false"],
          ]);
          for (const btn of initial.buttons) {
            expect(btn.width).toBeGreaterThanOrEqual(44);
            expect(btn.height).toBeGreaterThanOrEqual(44);
            expect(btn.right).toBeLessThanOrEqual(viewport.width + 1);
            expect(btn.ariaLabel).toContain(`Interchange ${btn.index}:`);
          }

          if (viewport.width < 768) {
            // Phone: vertical list only, no wide transit map
            expect(initial.mapDisplay).toBe("flex");
            expect(initial.tracksDisplay).toBe("none");
            expect(initial.tracksWidth).toBe(0);
            for (const line of initial.lines) {
              expect(line.display).toBe("none");
              expect(line.width).toBe(0);
            }
            for (const station of initial.desktopStations) {
              expect(station.display).toBe("none");
              expect(station.width).toBe(0);
            }
            expect(initial.phoneStations).toHaveLength(5);
            for (const station of initial.phoneStations) {
              expect(station.display).not.toBe("none");
              expect(station.width).toBeGreaterThan(0);
            }
            for (let i = 1; i < initial.phoneStations.length; i += 1) {
              expect(initial.phoneStations[i]!.top).toBeGreaterThanOrEqual(
                initial.phoneStations[i - 1]!.bottom - 1,
              );
              expect(
                Math.abs(
                  initial.phoneStations[i]!.left -
                    initial.phoneStations[0]!.left,
                ),
              ).toBeLessThanOrEqual(2);
            }
            for (let i = 1; i < initial.buttons.length; i += 1) {
              expect(initial.buttons[i]!.top).toBeGreaterThanOrEqual(
                initial.buttons[i - 1]!.bottom - 1,
              );
            }
          } else {
            // Desktop: horizontal transit map with interactive interchanges on each transfer
            expect(initial.mapDisplay).toBe("grid");
            expect(initial.mapRect.width).toBeGreaterThan(0);
            expect(initial.mapRect.right).toBeLessThanOrEqual(
              initial.cardRight + 1,
            );
            expect(initial.tracksDisplay).not.toBe("none");
            expect(initial.tracksWidth).toBeGreaterThan(0);
            expect(initial.lines.map((l) => l.label)).toEqual([
              "Researcher",
              "Builder",
              "Reviewer",
            ]);
            expect(initial.lines[0]!.top).toBeLessThan(initial.lines[1]!.top);
            expect(initial.lines[1]!.top).toBeLessThan(initial.lines[2]!.top);

            const lineCenterById = new Map(
              initial.lines.map((l) => [l.id, l.centerY]),
            );
            expect(initial.desktopStations.map((s) => s.id)).toEqual([
              "R1",
              "B1",
              "V1",
              "B2",
              "V2",
            ]);
            for (let i = 1; i < initial.desktopStations.length; i += 1) {
              expect(initial.desktopStations[i]!.left).toBeGreaterThan(
                initial.desktopStations[i - 1]!.left,
              );
            }
            for (const station of initial.desktopStations) {
              const lineY = lineCenterById.get(station.laneId)!;
              expect(Math.abs(station.centerY - lineY)).toBeLessThanOrEqual(4);
            }
            for (const station of initial.phoneStations) {
              expect(station.display).toBe("none");
            }
            for (let i = 0; i < initial.buttons.length; i += 1) {
              const btn = initial.buttons[i]!;
              const fromStation = initial.desktopStations[i]!;
              const toStation = initial.desktopStations[i + 1]!;
              const expectedY =
                (lineCenterById.get(fromStation.laneId)! +
                  lineCenterById.get(toStation.laneId)!) /
                2;
              expect(btn.left).toBeGreaterThanOrEqual(initial.mapRect.left - 1);
              expect(btn.right).toBeLessThanOrEqual(initial.mapRect.right + 1);
              expect(btn.top).toBeGreaterThanOrEqual(initial.mapRect.top - 1);
              expect(btn.bottom).toBeLessThanOrEqual(initial.mapRect.bottom + 1);
              expect(btn.centerX).toBeGreaterThan(fromStation.centerX);
              expect(btn.centerX).toBeLessThan(toStation.centerX);
              expect(Math.abs(btn.centerY - expectedY)).toBeLessThanOrEqual(4);
              if (i > 0) {
                expect(btn.left).toBeGreaterThan(initial.buttons[i - 1]!.left);
              }
            }
          }

          const thirdUnfocusedShadow = initial.buttons[2]!.unfocusedShadow;

          // Tap on phone, or click then Tab+Enter on desktop to open interchange 3
          if (viewport.hasTouch) {
            await activateControl(
              page.locator('button[data-metro-interchange="3"]'),
              true,
            );
          } else {
            await activateControl(
              page.locator('button[data-metro-interchange="3"]'),
              false,
            );
            await page.waitForFunction(
              () => document.querySelector('[data-slot="metro-detail"]') !== null,
            );
            const clickedDetail = await page.evaluate(() => ({
              expanded: document
                .querySelector('button[data-metro-interchange="3"]')
                ?.getAttribute("aria-expanded"),
              action: document
                .querySelector('[data-slot="metro-detail-action"]')
                ?.textContent?.trim(),
              reason: document
                .querySelector('[data-slot="metro-detail-reason"]')
                ?.textContent?.trim(),
              time: document
                .querySelector('[data-slot="metro-detail-time"]')
                ?.textContent?.trim(),
              cost: document
                .querySelector('[data-slot="metro-detail-cost"]')
                ?.textContent?.trim(),
            }));
            expect(clickedDetail).toEqual({
              expanded: "true",
              action: "Reviewer sent back",
              reason: "label still overlaps at 390 px",
              time: "6:40 AM",
              cost: "$0.66",
            });
            await activateControl(
              page.locator("button[data-metro-detail-close]"),
              false,
            );
            await page.waitForFunction(
              () => document.querySelector('[data-slot="metro-detail"]') === null,
            );

            await page.locator("#before-metro").focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.waitForFunction((unfocusedShadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                'button[data-metro-interchange="3"]',
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  el.matches(":focus-visible") &&
                  getComputedStyle(el).boxShadow !== unfocusedShadow,
              );
            }, thirdUnfocusedShadow);
            await page.keyboard.press("Enter");
          }

          await page.waitForFunction(
            () => document.querySelector('[data-slot="metro-detail"]') !== null,
          );

          const opened = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-metro-interchange="3"]',
            )!;
            const detail = document.querySelector<HTMLElement>(
              '[data-slot="metro-detail"]',
            )!;
            const heading = detail.querySelector<HTMLElement>(
              '[data-slot="metro-detail-heading"]',
            )!;
            const closeBtn = detail.querySelector<HTMLButtonElement>(
              "button[data-metro-detail-close]",
            )!;
            const closeRect = closeBtn.getBoundingClientRect();
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              controls: trigger.getAttribute("aria-controls"),
              detailId: detail.id,
              detailRole: detail.getAttribute("role"),
              detailLabelledBy: detail.getAttribute("aria-labelledby"),
              headingId: heading.id,
              action: detail
                .querySelector('[data-slot="metro-detail-action"]')
                ?.textContent?.trim(),
              reason: detail
                .querySelector('[data-slot="metro-detail-reason"]')
                ?.textContent?.trim(),
              time: detail
                .querySelector('[data-slot="metro-detail-time"]')
                ?.textContent?.trim(),
              cost: detail
                .querySelector('[data-slot="metro-detail-cost"]')
                ?.textContent?.trim(),
              detailText: detail.textContent?.replace(/\s+/g, " ").trim(),
              closeSlot: closeBtn.getAttribute("data-slot"),
              closeWidth: closeRect.width,
              closeHeight: closeRect.height,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(opened.expanded).toBe("true");
          expect(opened.controls).toBe(opened.detailId);
          expect(opened.detailRole).toBe("region");
          expect(opened.detailLabelledBy).toBe(opened.headingId);
          expect(opened.action).toBe("Reviewer sent back");
          expect(opened.reason).toBe("label still overlaps at 390 px");
          expect(opened.time).toBe("6:40 AM");
          expect(opened.cost).toBe("$0.66");
          expect(opened.detailText).toMatch(/Run cost \$0\.66/);
          expect(opened.closeSlot).toBe("collapsible-trigger");
          expect(opened.closeWidth).toBeGreaterThanOrEqual(44);
          expect(opened.closeHeight).toBeGreaterThanOrEqual(44);
          expect(opened.overflow).toBe(false);

          if (viewport.hasTouch) {
            // Touch Close button closes detail cleanly on phone
            await activateControl(
              page.locator("button[data-metro-detail-close]"),
              true,
            );
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="metro-detail"]') === null,
            );

            // Keyboard Tab+Enter on interchange 3 -> Tab into Close -> Escape returns focus
            await page.locator("#before-metro").focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Enter");
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="metro-detail"]') !== null,
            );
          }

          // Tab past interchange 4 into the detail Close button, then Escape returns focus to interchange 3
          await page.keyboard.press("Tab");
          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () =>
                document.activeElement?.hasAttribute(
                  "data-metro-detail-close",
                ) ?? false,
            ),
          ).toBe(true);

          await page.keyboard.press("Escape");
          await page.waitForFunction((unfocusedShadow: string) => {
            const detail = document.querySelector('[data-slot="metro-detail"]');
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-metro-interchange="3"]',
            );
            return Boolean(
              detail === null &&
                trigger &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== unfocusedShadow,
            );
          }, thirdUnfocusedShadow);

          const afterEscape = await page.evaluate((unfocusedShadow: string) => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-metro-interchange="3"]',
            )!;
            const rect = trigger.getBoundingClientRect();
            return {
              expanded: trigger.getAttribute("aria-expanded"),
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
          }, thirdUnfocusedShadow);

          expect(afterEscape).toEqual({
            expanded: "false",
            focused: true,
            focusVisible: true,
            focusShadowChanged: true,
            inViewport: true,
            overflow: false,
          });
        });
      },
      25_000,
    );
  }
});
