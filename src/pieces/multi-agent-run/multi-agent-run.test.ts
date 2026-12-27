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
import {
  MultiAgentRun,
  clampVisibleCount,
  formatRunProgress,
  resolveLeadStatus,
  resolveLeadStatuses,
  type MultiAgentRunEvent,
  type MultiAgentRunLead,
} from "./index.tsx";

const GREENHOUSE_LEADS: MultiAgentRunLead[] = [
  { id: "t-14", label: "T-14", summary: "Map label fix", status: "running" },
  { id: "t-15", label: "T-15", summary: "Chart comparison", status: "running" },
];

const GREENHOUSE_EVENTS: MultiAgentRunEvent[] = [
  {
    id: "ev-1",
    leadId: "t-14",
    title: "T-14 bed label audit",
    timestamp: "6:12 AM",
    status: "done",
    summary: "Flagged 3 clipped greenhouse bed labels at 390px.",
  },
  {
    id: "ev-2",
    leadId: "t-15",
    title: "T-15 baseline chart capture",
    timestamp: "6:20 AM",
    status: "done",
    summary: "Recorded humidity series across 6 greenhouse bays.",
  },
  {
    id: "ev-3",
    leadId: "t-14",
    title: "T-14 review V1",
    timestamp: "6:31 AM",
    status: "failed",
    summary: "North aisle label still touched the frame border.",
  },
  {
    id: "ev-4",
    leadId: "t-15",
    title: "T-15 worker split",
    timestamp: "6:38 AM",
    status: "running",
    summary: "Assigned 6 chart sections across S1–S6.",
  },
  {
    id: "ev-5",
    leadId: "t-14",
    title: "T-14 label padding patch",
    timestamp: "6:46 AM",
    status: "done",
    summary: "Adjusted aisle label offset and wrap width.",
  },
  {
    id: "ev-6",
    leadId: "t-14",
    title: "T-14 review V2",
    timestamp: "6:53 AM",
    status: "done",
    leadStatus: "done",
    summary: "All greenhouse map labels clear at 390px and 1280px.",
  },
];

const ALT_RUN_FIXTURE: {
  leads: MultiAgentRunLead[];
  events: MultiAgentRunEvent[];
} = {
  leads: [
    { id: "w-8", label: "W-8", summary: "Valve schedule", status: "done" },
  ],
  events: [
    {
      id: "alt-1",
      leadId: "w-8",
      leadLabel: "W-8",
      title: "Confirmed morning mist timer",
      timestamp: "7:05 AM",
      status: "done",
    },
  ],
};

describe("multi-agent-run pure helpers", () => {
  test("clamps counts, formats progress, and resolves lead status from visible events", () => {
    expect(clampVisibleCount(-2, 6)).toBe(0);
    expect(clampVisibleCount(9, 6)).toBe(6);
    expect(clampVisibleCount(Number.NaN, 6)).toBe(6);
    expect(formatRunProgress(5, 6)).toBe("5 of 6 events");
    expect(formatRunProgress(1, 1)).toBe("1 of 1 event");
    expect(resolveLeadStatus(GREENHOUSE_LEADS[0]!, GREENHOUSE_EVENTS.slice(0, 5))).toBe("running");
    expect(resolveLeadStatus(GREENHOUSE_LEADS[0]!, GREENHOUSE_EVENTS)).toBe("done");
  });

  test("derives latest per-lead status in a single pass through displayed events", () => {
    const partial = resolveLeadStatuses(
      GREENHOUSE_LEADS,
      GREENHOUSE_EVENTS.slice(0, 5),
    );
    expect(partial.get("t-14")).toBe("running");
    expect(partial.get("t-15")).toBe("running");

    const full = resolveLeadStatuses(GREENHOUSE_LEADS, GREENHOUSE_EVENTS);
    expect(full.get("t-14")).toBe("done");
    expect(full.get("t-15")).toBe("running");
    expect(resolveLeadStatuses([], GREENHOUSE_EVENTS).size).toBe(0);
    expect(resolveLeadStatuses(undefined, GREENHOUSE_EVENTS).size).toBe(0);

    const measureSinglePass = (leadCount: number, eventCount: number) => {
      const leads: MultiAgentRunLead[] = Array.from(
        { length: leadCount },
        (_, i) => ({
          id: `lead-${i}`,
          label: `Lead ${i}`,
          status: "queued",
        }),
      );
      let eventArrayReads = 0;
      let leadIdReads = 0;
      let leadStatusReads = 0;

      const rawEvents: MultiAgentRunEvent[] = Array.from(
        { length: eventCount },
        (_, i) => {
          const targetLeadId = `lead-${i % leadCount}`;
          const targetLeadStatus: MultiAgentRunEvent["leadStatus"] =
            i >= eventCount - leadCount ? "done" : "running";
          return {
            id: `ev-${i}`,
            title: `Step ${i}`,
            status: "done",
            get leadId() {
              leadIdReads += 1;
              return targetLeadId;
            },
            get leadStatus() {
              leadStatusReads += 1;
              return targetLeadStatus;
            },
          };
        },
      );

      const proxiedEvents = new Proxy(rawEvents, {
        get(target, prop, receiver) {
          if (typeof prop === "string" && /^\d+$/.test(prop)) {
            eventArrayReads += 1;
          }
          return Reflect.get(target, prop, receiver);
        },
      });

      const resolved = resolveLeadStatuses(leads, proxiedEvents);
      const helperArrayReads = eventArrayReads;
      const helperLeadIdReads = leadIdReads;
      const helperLeadStatusReads = leadStatusReads;

      leadIdReads = 0;
      leadStatusReads = 0;
      const html = renderToStaticMarkup(
        React.createElement(MultiAgentRun, {
          title: `Run ${leadCount}x${eventCount}`,
          leads,
          events: rawEvents,
        }),
      );

      return {
        resolved,
        html,
        helperArrayReads,
        helperLeadIdReads,
        helperLeadStatusReads,
        renderLeadIdReads: leadIdReads,
        renderLeadStatusReads: leadStatusReads,
      };
    };

    const eventCount = 200;
    const oneLead = measureSinglePass(1, eventCount);
    const manyLeads = measureSinglePass(100, eventCount);

    expect(oneLead.resolved.get("lead-0")).toBe("done");
    expect(manyLeads.resolved.get("lead-0")).toBe("done");
    expect(manyLeads.resolved.get("lead-99")).toBe("done");
    expect(manyLeads.html).toContain('data-lead-id="lead-99" data-status="done"');

    // One pass over displayed events regardless of lead count (O(L + E), not O(L * E))
    expect(oneLead.helperArrayReads).toBe(eventCount);
    expect(manyLeads.helperArrayReads).toBe(eventCount);
    expect(oneLead.helperLeadIdReads).toBe(eventCount);
    expect(manyLeads.helperLeadIdReads).toBe(eventCount);
    expect(oneLead.helperLeadStatusReads).toBe(eventCount);
    expect(manyLeads.helperLeadStatusReads).toBe(eventCount);

    // Component render reads event.leadStatus once per event and event.leadId twice (status map + li attribute)
    expect(oneLead.renderLeadStatusReads).toBe(eventCount);
    expect(manyLeads.renderLeadStatusReads).toBe(eventCount);
    expect(oneLead.renderLeadIdReads).toBe(eventCount * 2);
    expect(manyLeads.renderLeadIdReads).toBe(eventCount * 2);
  });
});

describe("multi-agent-run browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "multi-agent-run",
      title: "MultiAgentRun interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-run",
      beforeLabel: "Before run",
      hostId: "run-host",
      afterId: "after-run",
      afterLabel: "After run",
      spacers: true,
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  MultiAgentRun,
  type MultiAgentRunEvent,
  type MultiAgentRunLead,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_LEADS: MultiAgentRunLead[] = ${JSON.stringify(GREENHOUSE_LEADS)};
const DEFAULT_EVENTS: MultiAgentRunEvent[] = ${JSON.stringify(GREENHOUSE_EVENTS)};
const host = document.getElementById("run-host")!;
const root = createRoot(host);

function renderRun(
  leads: MultiAgentRunLead[],
  events: MultiAgentRunEvent[],
  defaultVisibleCount: number,
  title = "Greenhouse map run",
) {
  flushSync(() => {
    root.render(
      <MultiAgentRun
        key={title}
        title={title}
        leads={leads}
        events={events}
        defaultVisibleCount={defaultVisibleCount}
      />,
    );
  });
}

renderRun(DEFAULT_LEADS, DEFAULT_EVENTS, 5);
(window as unknown as {
  __multiAgentRunFixture: { renderRun: typeof renderRun };
}).__multiAgentRunFixture = { renderRun };
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `appends T-14 review V2 at 6:53 AM below existing entries without scroll jump or focus loss (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const nextBtn = document.querySelector<HTMLButtonElement>('button[data-multi-agent-run-next]')!;
            const leads = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="multi-agent-run-lead"]'),
            ).map((li) => ({
              id: li.getAttribute("data-lead-id"),
              label: li.querySelector('[data-slot="multi-agent-run-lead-label"]')?.textContent?.trim(),
              summary: li.querySelector('[data-slot="multi-agent-run-lead-summary"]')?.textContent?.trim(),
              status: li.querySelector('[data-slot="multi-agent-run-lead-status"]')?.textContent?.trim(),
            }));
            const eventIds = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="multi-agent-run-event"]'),
            ).map((li) => li.getAttribute("data-event-id"));
            return {
              buttonCount: document.querySelectorAll('button[data-slot="button"]').length,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              nextUnfocusedShadow: getComputedStyle(nextBtn).boxShadow,
              progress: document.querySelector('[data-slot="multi-agent-run-progress"]')?.textContent?.trim(),
              leads,
              eventIds,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.buttonCount).toBeGreaterThanOrEqual(2);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.progress).toBe("5 of 6 events");
          expect(initial.leads).toEqual([
            { id: "t-14", label: "T-14", summary: "Map label fix", status: "Running" },
            { id: "t-15", label: "T-15", summary: "Chart comparison", status: "Running" },
          ]);
          expect(initial.eventIds).toEqual(["ev-1", "ev-2", "ev-3", "ev-4", "ev-5"]);
          expect(initial.overflow).toBe(false);

          // Establish non-zero page scroll and internal log scroll before stepping
          await page.evaluate(() => {
            window.scrollTo(0, 120);
            const log = document.querySelector<HTMLElement>('[data-slot="multi-agent-run-log"]')!;
            const maxLogScroll = Math.max(0, log.scrollHeight - log.clientHeight);
            log.scrollTop = Math.min(48, Math.floor(maxLogScroll / 2));
          });

          if (!viewport.hasTouch) {
            await page.locator("#before-run").focus();
            await page.keyboard.press("Tab");
            await page.waitForFunction((unfocusedShadow: string) => {
              const el = document.querySelector<HTMLButtonElement>('button[data-multi-agent-run-next]');
              return Boolean(
                el &&
                  document.activeElement === el &&
                  getComputedStyle(el).boxShadow !== unfocusedShadow,
              );
            }, initial.nextUnfocusedShadow);
          }

          const before = await page.evaluate(() => {
            const log = document.querySelector<HTMLElement>('[data-slot="multi-agent-run-log"]')!;
            const ev3 = document.querySelector<HTMLElement>('[data-event-id="ev-3"]')!;
            return {
              pageScrollY: window.scrollY,
              logScrollTop: log.scrollTop,
              ev3Top: ev3.getBoundingClientRect().top,
            };
          });

          expect(before.pageScrollY).toBeGreaterThanOrEqual(100);
          expect(before.logScrollTop).toBeGreaterThanOrEqual(20);

          if (viewport.hasTouch) {
            await page.locator('button[data-multi-agent-run-next]').tap();
          } else {
            await page.keyboard.press("Enter");
          }

          await page.waitForFunction(
            () => document.querySelector('[data-event-id="ev-6"]') !== null,
          );

          const after = await page.evaluate(() => {
            const log = document.querySelector<HTMLElement>('[data-slot="multi-agent-run-log"]')!;
            const ev3 = document.querySelector<HTMLElement>('[data-event-id="ev-3"]')!;
            const ev5 = document.querySelector<HTMLElement>('[data-event-id="ev-5"]')!;
            const ev6 = document.querySelector<HTMLElement>('[data-event-id="ev-6"]')!;
            const nextBtn = document.querySelector<HTMLButtonElement>('button[data-multi-agent-run-next]')!;
            const t14Status = document
              .querySelector('[data-lead-id="t-14"] [data-slot="multi-agent-run-lead-status"]')
              ?.textContent?.trim();
            const eventIds = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="multi-agent-run-event"]'),
            ).map((li) => li.getAttribute("data-event-id"));
            return {
              eventIds,
              ev6Title: ev6.querySelector('[data-slot="multi-agent-run-event-title"]')?.textContent?.trim(),
              ev6Time: ev6.querySelector('[data-slot="multi-agent-run-event-time"]')?.textContent?.trim(),
              ev6Status: ev6.querySelector('[data-slot="multi-agent-run-event-status"]')?.textContent?.trim(),
              ev6BelowEv5: ev6.getBoundingClientRect().top >= ev5.getBoundingClientRect().bottom - 1,
              progress: document.querySelector('[data-slot="multi-agent-run-progress"]')?.textContent?.trim(),
              t14Status,
              pageScrollY: window.scrollY,
              logScrollTop: log.scrollTop,
              ev3Top: ev3.getBoundingClientRect().top,
              nextAriaDisabled: nextBtn.getAttribute("aria-disabled"),
              nextStillFocused: document.activeElement === nextBtn,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(after.eventIds).toEqual(["ev-1", "ev-2", "ev-3", "ev-4", "ev-5", "ev-6"]);
          expect(after.ev6Title).toBe("T-14 review V2");
          expect(after.ev6Time).toBe("6:53 AM");
          expect(after.ev6Status).toBe("Done");
          expect(after.ev6BelowEv5).toBe(true);
          expect(after.progress).toBe("6 of 6 events");
          expect(after.t14Status).toBe("Done");
          expect(Math.abs(after.pageScrollY - before.pageScrollY)).toBeLessThanOrEqual(1);
          expect(Math.abs(after.logScrollTop - before.logScrollTop)).toBeLessThanOrEqual(1);
          expect(Math.abs(after.ev3Top - before.ev3Top)).toBeLessThanOrEqual(1);
          expect(after.nextAriaDisabled).toBe("true");
          if (!viewport.hasTouch) {
            expect(after.nextStillFocused).toBe(true);
            // Repeating Enter at the end of the run is a no-op and preserves focus
            await page.keyboard.press("Enter");
            const repeatCheck = await page.evaluate(() => ({
              count: document.querySelectorAll('[data-slot="multi-agent-run-event"]').length,
              nextStillFocused:
                document.activeElement === document.querySelector('button[data-multi-agent-run-next]'),
            }));
            expect(repeatCheck.count).toBe(6);
            expect(repeatCheck.nextStillFocused).toBe(true);
          }
          expect(after.overflow).toBe(false);

          // Reset returns to initial 5 events cleanly
          if (viewport.hasTouch) {
            await activateControl(page.locator('button[data-multi-agent-run-reset]'), true);
          } else {
            await page.keyboard.press("Tab");
            await page.keyboard.press("Enter");
          }
          await page.waitForFunction(
            () => document.querySelector('[data-event-id="ev-6"]') === null,
          );

          const afterReset = await page.evaluate(() => ({
            count: document.querySelectorAll('[data-slot="multi-agent-run-event"]').length,
            progress: document.querySelector('[data-slot="multi-agent-run-progress"]')?.textContent?.trim(),
            t14Status: document
              .querySelector('[data-lead-id="t-14"] [data-slot="multi-agent-run-lead-status"]')
              ?.textContent?.trim(),
            resetFocused:
              document.activeElement === document.querySelector('button[data-multi-agent-run-reset]'),
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          }));
          expect(afterReset.count).toBe(5);
          expect(afterReset.progress).toBe("5 of 6 events");
          expect(afterReset.t14Status).toBe("Running");
          if (!viewport.hasTouch) {
            expect(afterReset.resetFocused).toBe(true);
            const normalResetOpacity = await page.evaluate(
              () =>
                getComputedStyle(
                  document.querySelector<HTMLButtonElement>(
                    "button[data-multi-agent-run-reset]",
                  )!,
                ).opacity,
            );
            expect(normalResetOpacity).toBe("0.5");
            await page.emulateMedia({ forcedColors: "active" });
            try {
              const forcedReset = await page.evaluate(() => {
                const card = document.querySelector<HTMLElement>(
                  '[data-piece="multi-agent-run"]',
                )!;
                const resetBtn = document.querySelector<HTMLButtonElement>(
                  "button[data-multi-agent-run-reset]",
                )!;
                const nextBtn = document.querySelector<HTMLButtonElement>(
                  "button[data-multi-agent-run-next]",
                )!;
                const style = getComputedStyle(resetBtn);
                return {
                  forced: window.matchMedia("(forced-colors: active)").matches,
                  active: document.activeElement === resetBtn,
                  focusVisible: resetBtn.matches(":focus-visible"),
                  ariaDisabled: resetBtn.getAttribute("aria-disabled"),
                  opacity: style.opacity,
                  boxShadow: style.boxShadow,
                  outlineStyle: style.outlineStyle,
                  outlineWidth: parseFloat(style.outlineWidth),
                  outlineOffset: parseFloat(style.outlineOffset),
                  outlineColor: style.outlineColor,
                  color: style.color,
                  borderColor: style.borderTopColor,
                  enabledColor: getComputedStyle(nextBtn).color,
                  cardBg: getComputedStyle(card).backgroundColor,
                  idleOutlineStyle: getComputedStyle(nextBtn).outlineStyle,
                };
              });
              expect(forcedReset.forced).toBe(true);
              expect(forcedReset.active).toBe(true);
              expect(forcedReset.focusVisible).toBe(true);
              expect(forcedReset.ariaDisabled).toBe("true");
              expect(forcedReset.opacity).toBe("1");
              expect(forcedReset.boxShadow).toBe("none");
              expect(forcedReset.outlineStyle).toBe("solid");
              expect(forcedReset.outlineWidth).toBeGreaterThanOrEqual(2);
              expect(forcedReset.outlineOffset).toBeGreaterThanOrEqual(2);
              expect(forcedReset.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
              expect(forcedReset.outlineColor).not.toBe("transparent");
              expect(forcedReset.outlineColor).not.toBe(forcedReset.cardBg);
              expect(forcedReset.color).not.toBe("rgba(0, 0, 0, 0)");
              expect(forcedReset.color).not.toBe(forcedReset.cardBg);
              expect(forcedReset.color).not.toBe(forcedReset.enabledColor);
              expect(forcedReset.borderColor).toBe(forcedReset.color);
              expect(forcedReset.idleOutlineStyle).toBe("none");
            } finally {
              await page.emulateMedia({ forcedColors: "none" });
            }
          }
          expect(afterReset.overflow).toBe(false);

          // Props-driven swap check
          const swappedText = await page.evaluate(
            (alt: { leads: MultiAgentRunLead[]; events: MultiAgentRunEvent[] }) => {
              const fx = (window as unknown as {
                __multiAgentRunFixture: {
                  renderRun: (
                    leads: MultiAgentRunLead[],
                    events: MultiAgentRunEvent[],
                    defaultVisibleCount: number,
                    title?: string,
                  ) => void;
                };
              }).__multiAgentRunFixture;
              fx.renderRun(alt.leads, alt.events, 1, "Nursery irrigation run");
              return document.getElementById("run-host")?.textContent ?? "";
            },
            ALT_RUN_FIXTURE,
          );

          expect(swappedText).toContain("Nursery irrigation run");
          expect(swappedText).toContain("W-8");
          expect(swappedText).toContain("Confirmed morning mist timer");
          expect(swappedText).toContain("7:05 AM");
          expect(swappedText).not.toContain("T-14");
          expect(swappedText).not.toContain("6:53 AM");
        });
      },
      25_000,
    );
  }
});
