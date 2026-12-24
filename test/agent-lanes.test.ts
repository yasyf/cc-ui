import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import { AgentLanes, formatReworkCount } from "../src/pieces/agent-lanes/index.tsx";
import { getBrowser } from "./browser.ts";
import {
  getAgentPiecesAssets,
  INVENTED_LANES,
  INVENTED_QUEUED,
  INVENTED_REPLAY_AS_OF,
  INVENTED_TASKS_BY_ID,
  REPO_ROOT,
  startHarnessServer,
  VIEWPORTS,
} from "./agent-pieces-test-support.ts";

describe("agent-lanes source and exports", () => {
  test("exports AgentLanes and formatReworkCount, uses shared shadcn/ui source primitives, and keeps fixture data out of source", () => {
    expect(typeof AgentLanes).toBe("function");
    expect(formatReworkCount(1)).toBe("1 rework");
    expect(formatReworkCount(3)).toBe("3 reworks");

    const source = readFileSync(
      resolve(REPO_ROOT, "src/pieces/agent-lanes/index.tsx"),
      "utf8",
    );
    expect(source).toContain('../../shadcn/ui/card.tsx"');
    expect(source).toContain('../../shadcn/ui/button.tsx"');
    expect(source).not.toMatch(/affectui|Waits on dec-A|T-14|T-16|B2|S5/i);
    expect(source).not.toMatch(/https?:\/\//);
  });
});

describe("agent-lanes standalone and composed browser interactions", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
    await getAgentPiecesAssets();
  }, 45_000);

  for (const viewport of VIEWPORTS) {
    test(
      `renders 6:45 AM replay lanes and queued T-16, and Tab+Enter or tap on Builder opens T-14 completed history as of 8 AM (${viewport.name})`,
      async () => {
        const assets = await getAgentPiecesAssets();
        const serializedReplay = JSON.stringify(INVENTED_REPLAY_AS_OF).replace(
          /</g,
          "\\u003c",
        );
        const serializedLanes = JSON.stringify(INVENTED_LANES).replace(
          /</g,
          "\\u003c",
        );
        const serializedQueued = JSON.stringify(INVENTED_QUEUED).replace(
          /</g,
          "\\u003c",
        );
        const serializedTasks = JSON.stringify(INVENTED_TASKS_BY_ID).replace(
          /</g,
          "\\u003c",
        );

        const server = startHarnessServer(
          assets,
          `
            const host = document.getElementById("piece-host");
            const selectedTasks = [];
            const taskOpenEvents = [];
            const replayAsOf = ${serializedReplay};
            const lanes = ${serializedLanes};
            const queued = ${serializedQueued};
            const tasksById = ${serializedTasks};

            const mountComposed = () =>
              window.__agentPiecesHarness.mountComposedDemo(host, {
                replayAsOf,
                lanes,
                queued,
                tasksById,
                onSelectTask(taskId) {
                  selectedTasks.push(taskId);
                },
                onTaskOpenChange(taskId, open) {
                  taskOpenEvents.push({ taskId, open });
                },
              });

            let handle = mountComposed();
            window.__lanesTest = {
              selectedTasks,
              taskOpenEvents,
              remountFresh() {
                handle.unmount();
                handle = mountComposed();
              },
              mountStandalone() {
                handle.unmount();
                const standaloneSelected = [];
                handle = window.__agentPiecesHarness.mountAgentLanesOnly(host, {
                  replayAsOf,
                  lanes,
                  queued,
                  onSelectTask(taskId) {
                    standaloneSelected.push(taskId);
                  },
                });
                return standaloneSelected;
              },
              unmount() {
                handle.unmount();
              },
            };
            document.documentElement.dataset.fixtureReady = "yes";
          `,
          "Agent lanes and task card composition test",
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

          // 1. Initial 6:45 AM replay state: Builder on B2 (1 rework), Researcher on S5, Reviewer explicitly Idle, queued T-16
          const initial = await page.evaluate(() => {
            const root = document.querySelector<HTMLElement>(
              '[data-piece="agent-lanes"]',
            )!;
            const builder = root.querySelector<HTMLElement>(
              '[data-lane-id="builder"]',
            )!;
            const researcher = root.querySelector<HTMLElement>(
              '[data-lane-id="researcher"]',
            )!;
            const reviewer = root.querySelector<HTMLElement>(
              '[data-lane-id="reviewer"]',
            )!;
            const queuedT16 = root.querySelector<HTMLElement>(
              '[data-slot="agent-queued-item"][data-task-id="T-16"]',
            )!;
            const builderTrigger = builder.querySelector<HTMLButtonElement>(
              '[data-lane-trigger="builder"]',
            )!;
            return {
              replayBadge: root
                .querySelector('[data-slot="agent-lanes-replay-badge"]')
                ?.textContent?.trim(),
              builderRole: builder
                .querySelector('[data-slot="agent-lane-role"]')
                ?.textContent?.trim(),
              builderStatus: builder
                .querySelector('[data-slot="agent-lane-status"]')
                ?.textContent?.trim(),
              builderRun: builder
                .querySelector('[data-slot="agent-lane-run"]')
                ?.textContent?.trim(),
              builderRework: builder
                .querySelector('[data-slot="agent-lane-rework"]')
                ?.textContent?.trim(),
              researcherRole: researcher
                .querySelector('[data-slot="agent-lane-role"]')
                ?.textContent?.trim(),
              researcherStatus: researcher
                .querySelector('[data-slot="agent-lane-status"]')
                ?.textContent?.trim(),
              researcherRun: researcher
                .querySelector('[data-slot="agent-lane-run"]')
                ?.textContent?.trim(),
              reviewerRole: reviewer
                .querySelector('[data-slot="agent-lane-role"]')
                ?.textContent?.trim(),
              reviewerStatus: reviewer
                .querySelector('[data-slot="agent-lane-status"]')
                ?.textContent?.trim(),
              reviewerHasTrigger:
                reviewer.querySelector("[data-lane-trigger]") !== null,
              queuedWait: queuedT16
                .querySelector('[data-slot="agent-queued-wait"]')
                ?.textContent?.trim(),
              taskCardOpen:
                document.querySelector('[data-piece="agent-task-card"]') !==
                null,
              unfocusedBuilderShadow: getComputedStyle(builderTrigger).boxShadow,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.replayBadge).toBe("Replay · 6:45 AM");
          expect(initial.builderRole).toBe("Builder");
          expect(initial.builderStatus).toBe("Working");
          expect(initial.builderRun).toBe("B2");
          expect(initial.builderRework).toBe("1 rework");
          expect(initial.researcherRole).toBe("Researcher");
          expect(initial.researcherStatus).toBe("Working");
          expect(initial.researcherRun).toBe("S5");
          expect(initial.reviewerRole).toBe("Reviewer");
          expect(initial.reviewerStatus).toBe("Idle");
          expect(initial.reviewerHasTrigger).toBe(false);
          expect(initial.queuedWait).toBe("Waits on dec-A since 2:10 AM");
          expect(initial.taskCardOpen).toBe(false);
          expect(initial.overflow).toBe(false);

          // 2. Keyboard flow: Tab to Builder (visible focus ring) -> Enter opens T-14 task card
          await page.locator("#before-btn").focus();
          await page.keyboard.press("Tab");
          await page.waitForFunction(
            (unfocused) => {
              const btn = document.querySelector<HTMLButtonElement>(
                '[data-lane-trigger="builder"]',
              );
              if (!btn) return false;
              const shadow = getComputedStyle(btn).boxShadow;
              return shadow !== "none" && shadow !== unfocused;
            },
            initial.unfocusedBuilderShadow,
          );

          const builderFocused = await page.evaluate(() => {
            const btn = document.querySelector<HTMLButtonElement>(
              '[data-lane-trigger="builder"]',
            )!;
            return {
              activeIsBuilder: document.activeElement === btn,
              focusVisible: btn.matches(":focus-visible"),
              focusedShadow: getComputedStyle(btn).boxShadow,
            };
          });
          expect(builderFocused.activeIsBuilder).toBe(true);
          expect(builderFocused.focusVisible).toBe(true);
          expect(builderFocused.focusedShadow).not.toBe("none");
          expect(builderFocused.focusedShadow).not.toBe(
            initial.unfocusedBuilderShadow,
          );

          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () =>
              document.querySelector(
                '[data-piece="agent-task-card"][data-task-id="T-14"]',
              ) !== null,
          );

          const afterKeyboardOpen = await page.evaluate(() => {
            const builderBtn = document.querySelector<HTMLButtonElement>(
              '[data-lane-trigger="builder"]',
            )!;
            const lanesBadge = document
              .querySelector('[data-slot="agent-lanes-replay-badge"]')
              ?.textContent?.trim();
            const card = document.querySelector<HTMLElement>(
              '[data-piece="agent-task-card"]',
            )!;
            return {
              activeIsBuilder: document.activeElement === builderBtn,
              builderPressed: builderBtn.getAttribute("aria-pressed"),
              lanesBadge,
              cardId: card
                .querySelector('[data-slot="task-card-id"]')
                ?.textContent?.trim(),
              cardTitle: card
                .querySelector('[data-slot="card-title"]')
                ?.textContent?.trim(),
              cardTotals: card
                .querySelector('[data-slot="task-card-totals"]')
                ?.textContent?.trim(),
              historyScope: card
                .querySelector('[data-slot="task-card-history-scope"]')
                ?.textContent?.trim(),
              timeframeNote: card
                .querySelector('[data-slot="task-card-timeframe-note"]')
                ?.textContent?.trim(),
              runsMounted: card.querySelectorAll('[data-slot="task-run"]')
                .length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterKeyboardOpen.activeIsBuilder).toBe(true);
          expect(afterKeyboardOpen.builderPressed).toBe("true");
          expect(afterKeyboardOpen.lanesBadge).toBe("Replay · 6:45 AM");
          expect(afterKeyboardOpen.cardId).toBe("T-14");
          expect(afterKeyboardOpen.cardTitle).toBe("map labels");
          expect(afterKeyboardOpen.cardTotals).toBe("56 min · $5.28");
          expect(afterKeyboardOpen.historyScope).toBe(
            "Completed history · as of 8 AM",
          );
          expect(afterKeyboardOpen.timeframeNote).toBe(
            "Distinct from 6:45 AM replay",
          );
          expect(afterKeyboardOpen.runsMounted).toBe(0);
          expect(afterKeyboardOpen.overflow).toBe(false);

          // 3. Keyboard Tab skips idle Reviewer: Builder -> Researcher -> T-14 history trigger -> Enter expands 5 runs
          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () =>
                document.activeElement?.getAttribute("data-lane-trigger") ??
                null,
            ),
          ).toBe("researcher");

          await page.keyboard.press("Tab");
          const onHistoryTrigger = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              '[data-task-history-trigger="T-14"]',
            )!;
            return {
              activeIsTrigger: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
            };
          });
          expect(onHistoryTrigger.activeIsTrigger).toBe(true);
          expect(onHistoryTrigger.focusVisible).toBe(true);

          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="task-run"]').length === 5,
          );

          const expandedRuns = await page.evaluate(() => {
            const runs = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="task-run"]'),
            ).map((el) => ({
              id: el
                .querySelector('[data-slot="task-run-id"]')
                ?.textContent?.trim(),
              kind: el
                .querySelector('[data-slot="task-run-kind"]')
                ?.textContent?.trim(),
              window: el
                .querySelector('[data-slot="task-run-window"]')
                ?.textContent?.trim(),
              cost: el
                .querySelector('[data-slot="task-run-cost"]')
                ?.textContent?.trim(),
              outcome:
                el
                  .querySelector('[data-slot="task-run-outcome"]')
                  ?.textContent?.trim() ?? null,
              note:
                el
                  .querySelector('[data-slot="task-run-note"]')
                  ?.textContent?.trim() ?? null,
            }));
            return {
              runs,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(expandedRuns.overflow).toBe(false);
          expect(expandedRuns.runs.map((r) => r.id)).toEqual([
            "R1",
            "B1",
            "V1",
            "B2",
            "V2",
          ]);
          expect(expandedRuns.runs[2]).toEqual({
            id: "V1",
            kind: "review",
            window: "6:32–6:40",
            cost: "$0.66",
            outcome: "sent back",
            note: "label still overlaps at 390 px",
          });
          expect(expandedRuns.runs[4]).toEqual({
            id: "V2",
            kind: "review",
            window: "6:53–6:58",
            cost: "$0.48",
            outcome: "passed",
            note: null,
          });

          // 4. Pointer tap flow on a fresh mount: tapping Builder surface opens T-14, tapping trigger expands 5 runs
          await page.evaluate(() => {
            (window as unknown as {
              __lanesTest: { remountFresh(): void };
            }).__lanesTest.remountFresh();
          });
          await press(
            '[data-lane-id="builder"] [data-slot="agent-lane-role"]',
          );
          await page.waitForFunction(
            () =>
              document.querySelector(
                '[data-piece="agent-task-card"][data-task-id="T-14"]',
              ) !== null,
          );
          await press('[data-task-history-trigger="T-14"]');
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="task-run"]').length === 5,
          );

          // 5. Standalone AgentLanes piece test (without AgentTaskCard)
          await page.evaluate(() => {
            const state = (window as unknown as {
              __lanesTest: {
                mountStandalone(): string[];
                standaloneSelected?: string[];
              };
            }).__lanesTest;
            state.standaloneSelected = state.mountStandalone();
          });
          await press('[data-lane-trigger="builder"]');

          const standaloneResult = await page.evaluate(() => {
            const state = (window as unknown as {
              __lanesTest: {
                standaloneSelected?: string[];
                unmount(): void;
              };
            }).__lanesTest;
            const res = {
              selected: [...(state.standaloneSelected ?? [])],
              hasTaskCard:
                document.querySelector('[data-piece="agent-task-card"]') !==
                null,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
            state.unmount();
            return res;
          });

          expect(standaloneResult.selected).toEqual(["T-14"]);
          expect(standaloneResult.hasTaskCard).toBe(false);
          expect(standaloneResult.overflow).toBe(false);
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
