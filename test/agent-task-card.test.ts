import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Browser } from "playwright-core";
import {
  AgentTaskCard,
  formatTaskTotals,
  type AgentTask,
} from "../src/pieces/agent-task-card/index.tsx";
import { getBrowser } from "./browser.ts";
import {
  getAgentPiecesAssets,
  INVENTED_REPLAY_AS_OF,
  INVENTED_T14_TASK,
  REPO_ROOT,
  startHarnessServer,
  VIEWPORTS,
} from "./agent-pieces-test-support.ts";

describe("agent-task-card source and exports", () => {
  test("exports AgentTaskCard and formatTaskTotals, uses shared shadcn/ui source primitives, and keeps fixture data out of source", () => {
    expect(typeof AgentTaskCard).toBe("function");
    expect(formatTaskTotals("56 min", "$5.28")).toBe("56 min · $5.28");

    const source = readFileSync(
      resolve(REPO_ROOT, "src/pieces/agent-task-card/index.tsx"),
      "utf8",
    );
    expect(source).toContain('../../shadcn/ui/card.tsx"');
    expect(source).toContain('../../shadcn/ui/button.tsx"');
    expect(source).toContain('../../shadcn/ui/collapsible.tsx"');
    expect(source).not.toMatch(/affectui|T-14|map labels|label still overlaps/i);
    expect(source).not.toMatch(/https?:\/\//);
  });

  test("uses active run-history labels on control and headings when a run is still running", () => {
    const activeTask: AgentTask = {
      id: "T-20",
      title: "layout audit",
      status: "In progress",
      historyAsOf: "8 AM",
      totalDuration: "22 min",
      totalCost: "$1.60",
      runs: [
        {
          id: "R1",
          kind: "research",
          window: "7:30–7:40",
          cost: "$0.60",
          outcome: "completed",
        },
        {
          id: "B1",
          kind: "build",
          window: "7:41–now",
          cost: "$1.00",
          outcome: "running",
        },
      ],
    };

    const collapsedHtml = renderToStaticMarkup(
      React.createElement(AgentTaskCard, { task: activeTask, open: false }),
    );
    const triggerMatch = collapsedHtml.match(
      /<button\b[^>]*data-task-history-trigger="T-20"[^>]*><span[^>]*>([^<]+)<\/span>/,
    );
    expect(triggerMatch?.[1]).toBe("Show run history (2 runs)");
    const scopeMatch = collapsedHtml.match(
      /<span\b[^>]*data-slot="task-card-history-scope"[^>]*>([^<]+)<\/span>/,
    );
    expect(scopeMatch?.[1]).toBe("Run history · as of 8 AM");
    expect(collapsedHtml).not.toMatch(/completed history/i);

    const expandedHtml = renderToStaticMarkup(
      React.createElement(AgentTaskCard, { task: activeTask, open: true }),
    );
    const headingMatch = expandedHtml.match(
      /data-slot="task-card-history-header"[^>]*><span[^>]*>([^<]+)<\/span>/,
    );
    expect(headingMatch?.[1]).toBe("Run history · as of 8 AM");
    expect(expandedHtml).toContain("Hide history");
    expect(expandedHtml).toContain('data-run-outcome="running"');
    expect(expandedHtml).not.toMatch(/completed history/i);
  });

  test("renders 0 from renderRunDetail and omits empty results", () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentTaskCard, {
        task: INVENTED_T14_TASK,
        open: true,
        renderRunDetail: (run) => {
          if (run.id === "R1") return 0;
          if (run.id === "B1") return null;
          if (run.id === "V1") return false;
          if (run.id === "B2") return true;
          return "";
        },
      }),
    );
    const details = Array.from(
      html.matchAll(/<div\b[^>]*data-slot="task-run-detail"[^>]*>(.*?)<\/div>/g),
      (m) => m[1],
    );
    expect(details).toEqual(["0"]);
    expect(
      renderToStaticMarkup(
        React.createElement(AgentTaskCard, {
          task: INVENTED_T14_TASK,
          open: true,
          renderRunDetail: () => undefined,
        }),
      ),
    ).not.toContain('data-slot="task-run-detail"');
  });
});

describe("agent-task-card browser interactions", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
    await getAgentPiecesAssets();
  }, 45_000);

  for (const viewport of VIEWPORTS) {
    test(
      `renders T-14 totals and completed history scope, expands via keyboard and pointer, preserves focus, and fits without overflow (${viewport.name})`,
      async () => {
        const assets = await getAgentPiecesAssets();
        const serializedTask = JSON.stringify(INVENTED_T14_TASK).replace(
          /</g,
          "\\u003c",
        );
        const serializedReplay = JSON.stringify(INVENTED_REPLAY_AS_OF).replace(
          /</g,
          "\\u003c",
        );

        const server = startHarnessServer(
          assets,
          `
            const host = document.getElementById("piece-host");
            const openEvents = [];
            const task = ${serializedTask};
            const replayAsOf = ${serializedReplay};
            let handle = window.__agentPiecesHarness.mountAgentTaskCardOnly(host, {
              task,
              replayAsOf,
              onOpenChange(open) {
                openEvents.push(open);
              },
            });
            window.__taskCardTest = {
              getHandle: () => handle,
              task,
              replayAsOf,
              openEvents,
              mountControlledOpen() {
                handle.unmount();
                handle = window.__agentPiecesHarness.mountAgentTaskCardOnly(host, {
                  task,
                  replayAsOf,
                  open: true,
                  onOpenChange(open) {
                    openEvents.push(open);
                  },
                });
              },
              unmount() {
                handle.unmount();
              },
            };
            document.documentElement.dataset.fixtureReady = "yes";
          `,
          "Agent task card interaction test",
        );

        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          hasTouch: viewport.hasTouch,
        });
        const page = await context.newPage();
        const press = (selector: string) =>
          viewport.hasTouch
            ? page.locator(selector).tap()
            : page.locator(selector).click();
        const errors: string[] = [];
        const requests: string[] = [];
        page.on("pageerror", (err) => errors.push(err.message));
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });
        page.on("request", (req) => requests.push(req.url()));

        try {
          const origin = `http://127.0.0.1:${server.port}`;
          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.fixtureReady === "yes",
          );

          expect(requests.length).toBeGreaterThanOrEqual(2);
          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }

          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>(
              '[data-piece="agent-task-card"]',
            )!;
            const trigger = card.querySelector<HTMLButtonElement>(
              '[data-task-history-trigger="T-14"]',
            )!;
            const content = card.querySelector<HTMLElement>(
              '[data-slot="collapsible-content"]',
            )!;
            const cardStyle = getComputedStyle(card);
            const triggerStyle = getComputedStyle(trigger);
            return {
              taskId: card.querySelector('[data-slot="task-card-id"]')?.textContent?.trim(),
              title: card.querySelector('[data-slot="card-title"]')?.textContent?.trim(),
              rework: card.querySelector('[data-slot="task-card-rework"]')?.textContent?.trim(),
              totals: card.querySelector('[data-slot="task-card-totals"]')?.textContent?.trim(),
              historyScope: card
                .querySelector('[data-slot="task-card-history-scope"]')
                ?.textContent?.trim(),
              timeframeNote: card
                .querySelector('[data-slot="task-card-timeframe-note"]')
                ?.textContent?.trim(),
              triggerExpanded: trigger.getAttribute("aria-expanded"),
              triggerControls: trigger.getAttribute("aria-controls"),
              contentId: content.id,
              contentHidden: content.hidden,
              runCountMounted: card.querySelectorAll('[data-slot="task-run"]').length,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              unfocusedTriggerShadow: triggerStyle.boxShadow,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.taskId).toBe("T-14");
          expect(initial.title).toBe("map labels");
          expect(initial.rework).toBe("1 rework");
          expect(initial.totals).toBe("56 min · $5.28");
          expect(initial.historyScope).toContain("Completed history");
          expect(initial.historyScope).toContain("8 AM");
          expect(initial.timeframeNote).toContain("6:45 AM");
          expect(initial.triggerExpanded).toBe("false");
          expect(initial.triggerControls).toBeNull();
          expect(initial.contentId).toBeTruthy();
          expect(initial.contentHidden).toBe(true);
          expect(initial.runCountMounted).toBe(0);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.overflow).toBe(false);

          // Keyboard Tab reaches history trigger and displays focus-visible ring
          await page.locator("#before-btn").focus();
          await page.keyboard.press("Tab");
          await page.waitForFunction(
            (unfocused) => {
              const trigger = document.querySelector<HTMLButtonElement>(
                '[data-task-history-trigger="T-14"]',
              );
              if (!trigger) return false;
              const shadow = getComputedStyle(trigger).boxShadow;
              return shadow !== "none" && shadow !== unfocused;
            },
            initial.unfocusedTriggerShadow,
          );

          const focused = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              '[data-task-history-trigger="T-14"]',
            )!;
            return {
              activeIsTrigger: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              focusedShadow: getComputedStyle(trigger).boxShadow,
            };
          });
          expect(focused.activeIsTrigger).toBe(true);
          expect(focused.focusVisible).toBe(true);
          expect(focused.focusedShadow).not.toBe("none");
          expect(focused.focusedShadow).not.toBe(initial.unfocusedTriggerShadow);

          // While collapsed, Tab moves directly past hidden content to #after-btn
          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(() => document.activeElement?.id),
          ).toBe("after-btn");

          // Shift+Tab back to trigger, Enter expands all 5 runs and preserves focus
          await page.keyboard.press("Shift+Tab");
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="task-run"]').length === 5,
          );

          const expanded = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>(
              '[data-piece="agent-task-card"]',
            )!;
            const trigger = card.querySelector<HTMLButtonElement>(
              '[data-task-history-trigger="T-14"]',
            )!;
            const content = card.querySelector<HTMLElement>(
              '[data-slot="collapsible-content"]',
            )!;
            const runs = Array.from(
              card.querySelectorAll<HTMLElement>('[data-slot="task-run"]'),
            ).map((el) => ({
              id: el.querySelector('[data-slot="task-run-id"]')?.textContent?.trim(),
              kind: el.querySelector('[data-slot="task-run-kind"]')?.textContent?.trim(),
              window: el.querySelector('[data-slot="task-run-window"]')?.textContent?.trim(),
              cost: el.querySelector('[data-slot="task-run-cost"]')?.textContent?.trim(),
              outcome: el.querySelector('[data-slot="task-run-outcome"]')?.textContent?.trim() ?? null,
              note: el.querySelector('[data-slot="task-run-note"]')?.textContent?.trim() ?? null,
            }));
            const testState = (window as unknown as {
              __taskCardTest: { openEvents: boolean[] };
            }).__taskCardTest;
            const triggerControls = trigger.getAttribute("aria-controls");
            return {
              triggerExpanded: trigger.getAttribute("aria-expanded"),
              triggerControls,
              contentId: content.id,
              controlsTargetIsContent:
                triggerControls !== null &&
                document.getElementById(triggerControls) === content,
              activeIsTrigger: document.activeElement === trigger,
              contentHidden: content.hidden,
              historyTotals: card
                .querySelector('[data-slot="task-card-history-totals"]')
                ?.textContent?.trim(),
              runs,
              openEvents: [...testState.openEvents],
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(expanded.triggerExpanded).toBe("true");
          expect(expanded.contentId).toBe(initial.contentId);
          expect(expanded.triggerControls).toBe(expanded.contentId);
          expect(expanded.controlsTargetIsContent).toBe(true);
          expect(expanded.activeIsTrigger).toBe(true);
          expect(expanded.contentHidden).toBe(false);
          expect(expanded.historyTotals).toBe("56 min · $5.28");
          expect(expanded.openEvents).toEqual([true]);
          expect(expanded.overflow).toBe(false);
          expect(expanded.runs).toEqual([
            {
              id: "R1",
              kind: "research",
              window: "6:02–6:11",
              cost: "$0.84",
              outcome: null,
              note: null,
            },
            {
              id: "B1",
              kind: "build",
              window: "6:12–6:31",
              cost: "$2.10",
              outcome: null,
              note: null,
            },
            {
              id: "V1",
              kind: "review",
              window: "6:32–6:40",
              cost: "$0.66",
              outcome: "sent back",
              note: "label still overlaps at 390 px",
            },
            {
              id: "B2",
              kind: "build",
              window: "6:41–6:52",
              cost: "$1.20",
              outcome: null,
              note: null,
            },
            {
              id: "V2",
              kind: "review",
              window: "6:53–6:58",
              cost: "$0.48",
              outcome: "passed",
              note: null,
            },
          ]);

          // Keyboard Space collapses and preserves focus on trigger
          await page.keyboard.press("Space");
          await page.waitForFunction(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              '[data-task-history-trigger="T-14"]',
            );
            const content = document.querySelector<HTMLElement>(
              '[data-piece="agent-task-card"] [data-slot="collapsible-content"]',
            );
            return (
              trigger?.getAttribute("aria-expanded") === "false" &&
              Boolean(content?.hidden)
            );
          });
          expect(
            await page.evaluate(() => {
              const trigger = document.querySelector(
                '[data-task-history-trigger="T-14"]',
              );
              return trigger !== null && document.activeElement === trigger;
            }),
          ).toBe(true);

          // Pointer tap expands and collapses cleanly
          await press('[data-task-history-trigger="T-14"]');
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="task-run"]').length === 5,
          );
          await press('[data-task-history-trigger="T-14"]');
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="task-run"]').length === 0,
          );

          // Controlled open on a fresh controlled mount
          await page.evaluate(() => {
            (window as unknown as {
              __taskCardTest: { mountControlledOpen(): void };
            }).__taskCardTest.mountControlledOpen();
          });

          const finalState = await page.evaluate(() => {
            const state = (window as unknown as {
              __taskCardTest: {
                openEvents: boolean[];
                unmount(): void;
              };
            }).__taskCardTest;
            const res = {
              openEvents: [...state.openEvents],
              runCountControlled: document.querySelectorAll(
                '[data-slot="task-run"]',
              ).length,
            };
            state.unmount();
            return res;
          });

          expect(finalState.openEvents).toEqual([true, false, true, false]);
          expect(finalState.runCountControlled).toBe(5);
          expect(errors).toEqual([]);
        } finally {
          await context.close();
          server.stop(true);
        }
      },
      25_000,
    );
  }
});
