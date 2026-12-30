import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readdirSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14AgentBoardApp } from "../../demos/t14-agent-board/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_MORNING_PROJECTS,
} from "../../demos/t14-agent-board/data.ts";
import {
  AgentBoard,
  DEFAULT_AGENT_BOARD_TITLE,
  DEFAULT_EMPTY_BOARD_TEXT,
  DEFAULT_EMPTY_PROJECT_TEXT,
  DEFAULT_NO_SIGN_OFFS_FILTER_TEXT,
  DEFAULT_SIGN_OFF_BADGE_TEXT,
  SIGN_OFF_PANEL_BADGE_TEXT,
  buildAgentBoardModel,
  formatAgentCount,
  formatBoardWaitDuration,
  formatProjectCount,
  formatSignOffCount,
  validateAgentBoardProps,
  type AgentBoardProject,
  type AgentBoardProps,
} from "./index.tsx";

const DEMO_VIEWPORTS: readonly PieceViewport[] = [
  { name: "phone-320", width: 320, height: 568, hasTouch: true },
  { name: "phone-390", width: 390, height: 844, hasTouch: true },
  { name: "desktop-1280", width: 1280, height: 800, hasTouch: false },
];

const PIECE_PROJECTS: readonly AgentBoardProject[] = [
  {
    id: "proj-alpha",
    name: "Alpha Layout",
    subtitle: "Lane: alpha",
    agents: [
      {
        id: "agent-a1",
        name: "Label Reviewer",
        role: "Reviewer",
        status: "waiting",
        taskCode: "A-1",
        taskTitle: "Approve wrap threshold",
        signOffs: [
          {
            id: "so-alpha-1",
            code: "SO-1",
            title: "Confirm 390 px label cutoff",
            summary: "Row 4 margin drops by 2 px with two-line wrapping.",
            holdingUp: "Alpha release bundle",
            waitingSec: 1620,
            options: ["Keep two-line wrap", "Shorten Row 4 labels"],
          },
        ],
      },
      {
        id: "agent-a2",
        name: "Asset Builder",
        role: "Builder",
        status: "running",
        taskTitle: "Building preview assets",
      },
    ],
  },
  {
    id: "proj-beta",
    name: "Beta Exports",
    agents: [
      {
        id: "agent-b1",
        name: "Chart Exporter",
        status: "blocked",
        signOffs: [
          {
            id: "so-beta-1",
            code: "SO-2",
            title: "Allow partial Bay C export",
            summary: "Bay C sensor log paused at 5:40 AM.",
            waitingSec: 4500,
          },
        ],
      },
    ],
  },
  {
    id: "proj-gamma",
    name: "Gamma Docs",
    agents: [],
  },
];

describe("agent-board pure model, formatting, validation, and SSR", () => {
  test("groups agents by project, indexes sign-offs, and formats counts and waits", () => {
    const model = buildAgentBoardModel({ projects: PIECE_PROJECTS });

    expect(model.title).toBe(DEFAULT_AGENT_BOARD_TITLE);
    expect(model.isEmpty).toBe(false);
    expect(model.totalProjectCount).toBe(3);
    expect(model.totalAgentCount).toBe(3);
    expect(model.totalSignOffCount).toBe(2);
    expect(model.blockedAgentCount).toBe(2);
    expect(model.signOffById.get("so-alpha-1")?.waitingText).toBe(
      "Waiting 27 min",
    );
    expect(model.signOffById.get("so-beta-1")?.waitingText).toBe(
      "Waiting 1 h 15 min",
    );
    expect(model.projects[2]?.agentCount).toBe(0);

    expect(formatProjectCount(1)).toBe("1 project");
    expect(formatProjectCount(3)).toBe("3 projects");
    expect(formatAgentCount(1)).toBe("1 agent");
    expect(formatAgentCount(4)).toBe("4 agents");
    expect(formatSignOffCount(0)).toBe("No sign-offs");
    expect(formatSignOffCount(1)).toBe("1 sign-off");
    expect(formatSignOffCount(3)).toBe("3 sign-offs");
    expect(formatBoardWaitDuration(0)).toBe("0 s");
    expect(formatBoardWaitDuration(45)).toBe("45 s");
    expect(formatBoardWaitDuration(1620)).toBe("27 min");
    expect(formatBoardWaitDuration(3600)).toBe("1 h");
    expect(formatBoardWaitDuration(4500)).toBe("1 h 15 min");

    const emptyModel = buildAgentBoardModel({ projects: [] });
    expect(emptyModel.isEmpty).toBe(true);
    expect(emptyModel.totalSignOffCount).toBe(0);
  });

  test("throws TypeError on duplicate IDs, invalid status, negative wait, or unsafe text", () => {
    const valid: AgentBoardProps = { projects: PIECE_PROJECTS };
    expect(() => validateAgentBoardProps(valid)).not.toThrow();

    expect(() =>
      validateAgentBoardProps({
        projects: [
          { id: "dup", name: "One", agents: [] },
          { id: "dup", name: "Two", agents: [] },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentBoardProps({
        projects: [
          {
            id: "p1",
            name: "One",
            agents: [
              { id: "a1", name: "A", status: "running" },
              { id: "a1", name: "B", status: "done" },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentBoardProps({
        projects: [
          {
            id: "p1",
            name: "One",
            agents: [
              {
                id: "a1",
                name: "A",
                status: "waiting",
                signOffs: [
                  { id: "same-so", title: "T1", summary: "S1" },
                  { id: "same-so", title: "T2", summary: "S2" },
                ],
              },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentBoardProps({
        projects: [
          {
            id: "p1",
            name: "One",
            agents: [
              {
                id: "a1",
                name: "A",
                status: "invalid" as unknown as "running",
              },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentBoardProps({
        projects: [
          {
            id: "p1",
            name: "One",
            agents: [
              {
                id: "a1",
                name: "A",
                status: "waiting",
                signOffs: [
                  { id: "s1", title: "T", summary: "S", waitingSec: -5 },
                ],
              },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentBoardProps({
        projects: [
          {
            id: "p1",
            name: "Bad\nTitle",
            agents: [],
          },
        ],
      }),
    ).toThrow(TypeError);
  });

  test("renders expected SSR markup for red text-labeled sign-offs, opened panel, empty states, and Orchard demo", () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentBoard, {
        projects: PIECE_PROJECTS,
        openedSignOffId: "so-alpha-1",
      }),
    );
    expect(html).toContain('data-piece="agent-board"');
    expect(html).toContain(DEFAULT_SIGN_OFF_BADGE_TEXT);
    expect(html).toContain(SIGN_OFF_PANEL_BADGE_TEXT);
    expect(html).toContain('data-signoff-id="so-alpha-1"');
    expect(html).toContain('data-signoff-trigger="so-alpha-1"');
    expect(html).toContain('data-variant="destructive"');
    expect(html).toContain(DEFAULT_EMPTY_PROJECT_TEXT);

    const emptyHtml = renderToStaticMarkup(
      React.createElement(AgentBoard, { projects: [] }),
    );
    expect(emptyHtml).toContain(DEFAULT_EMPTY_BOARD_TEXT);

    const demoHtml = renderToStaticMarkup(
      React.createElement(T14AgentBoardApp),
    );
    expect(demoHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoHtml).toContain("Orchard Map · T-14");
    expect(demoHtml).toContain("3 sign-offs needed");

    for (const project of T14_MORNING_PROJECTS) {
      for (const agent of project.agents) {
        for (const signOff of agent.signOffs ?? []) {
          expect(signOff.detail ?? "").not.toMatch(
            /nothing is sent|no live approval|no live schedule|decision preview/i,
          );
        }
      }
    }
  });
});

describe("agent-board browser interaction, focus return, and narrow layout checks", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceIndex = resolve(import.meta.dir, "index.tsx");
    const harnessCode = `
      import * as React from "react";
      import { flushSync } from "react-dom";
      import { createRoot } from "react-dom/client";
      import { AgentBoard } from ${JSON.stringify(pieceIndex)};

      const PROJECTS = [
        {
          id: "proj-narrow",
          name: "Unbroken_project_column_header_token_000000000001",
          subtitle: "Lane: unbroken_subtitle_token_000000000001",
          agents: [
            {
              id: "agent-1",
              name: "Unbroken_reviewer_agent_name_000000000001",
              role: "Reviewer",
              status: "waiting",
              taskCode: "T-14 · V2",
              taskTitle: "Unbroken_task_summary_token_0000000000000001",
              signOffs: [
                {
                  id: "so-1",
                  code: "SO-14",
                  title: "Unbroken_signoff_title_token_0000000000000001",
                  summary: "Confirm two-line label wrapping before V2 publish.",
                  holdingUp: "T-14 · V2 bundle publish",
                  waitingSec: 1620,
                  options: ["Keep 2-line wrap", "Shorten Row 4 labels"],
                },
              ],
            },
            {
              id: "agent-2",
              name: "Map Builder",
              role: "Builder",
              status: "done",
              taskTitle: "Applied phone label offsets",
            },
          ],
        },
        {
          id: "proj-charts",
          name: "Shade Charts · T-15",
          agents: [
            {
              id: "agent-3",
              name: "Bay C Exporter",
              role: "Builder",
              status: "blocked",
              taskCode: "T-15 · S6",
              taskTitle: "Waiting on Bay C fallback call",
              signOffs: [
                {
                  id: "so-2",
                  code: "SO-15",
                  title: "Publish Bays A-B now or hold join",
                  summary: "Bay C sensor log stops at 5:40 AM.",
                  holdingUp: "T-15 daylight chart join",
                  waitingSec: 4500,
                },
              ],
            },
          ],
        },
      ];

      function Harness() {
        const [events, setEvents] = React.useState([]);
        return (
          <div className="flex min-w-0 flex-col gap-3">
            <AgentBoard
              projects={PROJECTS}
              snapshotLabel="Fixed piece test snapshot"
              onOpenSignOff={(so) => setEvents((prev) => [...prev, "open:" + so.id])}
              onCloseSignOff={(so) => setEvents((prev) => [...prev, "close:" + so.id])}
            />
            <output id="event-log">{events.join(",")}</output>
          </div>
        );
      }

      const root = createRoot(document.getElementById("piece-host")!);
      flushSync(() => {
        root.render(<Harness />);
      });
      document.documentElement.dataset.fixtureReady = "yes";
    `;

    fixture = await buildPieceFixture({
      name: "agent-board",
      title: "AgentBoard piece test",
      pieceDir: import.meta.dir,
      harnessCode,
      beforeId: "before-btn",
      beforeLabel: "Before board",
      hostId: "piece-host",
      afterId: "after-btn",
      afterLabel: "After board",
    });
  });

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const vp of DEMO_VIEWPORTS) {
    test(
      `opens exact sign-offs via keyboard and tap/click, returns focus cleanly, filters, and avoids overflow at ${vp.name}`,
      async () => {
        await withPiecePage(fixture, vp, async (page: Page) => {
          await page.waitForSelector('[data-piece="agent-board"]');

          const initial = await page.evaluate(() => {
            const buttons = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                '[data-piece="agent-board"] button[data-slot="button"]',
              ),
            );
            const undersized = buttons
              .map((btn) => btn.getBoundingClientRect())
              .filter((r) => r.width < 44 || r.height < 44);
            const triggers = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                "button[data-signoff-trigger]",
              ),
            );
            return {
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
              undersizedCount: undersized.length,
              triggerCount: triggers.length,
              allDestructive: triggers.every(
                (t) =>
                  t.dataset.slot === "button" &&
                  t.dataset.variant === "destructive",
              ),
              storageCount: localStorage.length + sessionStorage.length,
            };
          });

          expect(initial.overflow).toBe(false);
          expect(initial.undersizedCount).toBe(0);
          expect(initial.triggerCount).toBe(2);
          expect(initial.allDestructive).toBe(true);
          expect(initial.storageCount).toBe(0);

          if (vp.width === 320) {
            const narrowCheck = await page.evaluate(() => {
              const splitWords: string[] = [];
              const checkNoMidWordBreak = (el: Element | null) => {
                if (!el) return;
                const walker = document.createTreeWalker(
                  el,
                  NodeFilter.SHOW_TEXT,
                );
                let node = walker.nextNode();
                while (node) {
                  const text = node.textContent ?? "";
                  for (const match of text.matchAll(/\S+/g)) {
                    const word = match[0];
                    if (word.startsWith("Unbroken_")) continue;
                    const start = match.index ?? 0;
                    const range = document.createRange();
                    range.setStart(node, start);
                    range.setEnd(node, start + word.length);
                    const lines = new Set(
                      Array.from(range.getClientRects())
                        .filter((r) => r.width > 0 && r.height > 0)
                        .map((r) => Math.round(r.top)),
                    );
                    if (lines.size > 1) {
                      splitWords.push(word);
                    }
                  }
                  node = walker.nextNode();
                }
              };

              const bayCCard = document.querySelector<HTMLElement>(
                'li[data-agent-id="agent-3"]',
              )!;
              const nameEl = bayCCard.querySelector<HTMLElement>(
                '[data-slot="agent-board-agent-name"]',
              )!;
              const roleEl = bayCCard.querySelector<HTMLElement>(
                '[data-slot="agent-board-agent-role"]',
              )!;
              const badgesEl = bayCCard.querySelector<HTMLElement>(
                '[data-slot="agent-board-agent-badges"]',
              )!;
              checkNoMidWordBreak(nameEl);
              checkNoMidWordBreak(roleEl);
              checkNoMidWordBreak(
                document.querySelector(
                  'li[data-agent-id="agent-2"] [data-slot="agent-board-agent-name"]',
                ),
              );
              checkNoMidWordBreak(
                document.querySelector(
                  'section[data-project-id="proj-charts"] h2',
                ),
              );

              return {
                splitWords,
                nameWidth: Math.round(nameEl.getBoundingClientRect().width),
                badgesWrappedBelow:
                  badgesEl.getBoundingClientRect().top >=
                  roleEl.getBoundingClientRect().bottom - 1,
              };
            });

            expect(narrowCheck.splitWords).toEqual([]);
            expect(narrowCheck.nameWidth).toBeGreaterThanOrEqual(140);
            expect(narrowCheck.badgesWrappedBelow).toBe(true);
          }

          // Real held Enter on so-1 opens once and stays open while repeats reach focused Close;
          // a fresh Enter on Close dismisses and returns focus to so-1.
          const firstTrigger = page.locator(
            'button[data-signoff-trigger="so-1"]',
          );
          await firstTrigger.focus();
          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.up("Enter");

          const openedFirst = await page.evaluate(() => ({
            panelSignOffId:
              document
                .querySelector<HTMLElement>(
                  '[data-slot="agent-board-signoff-panel"]',
                )
                ?.dataset.signoffId ?? null,
            activeIsClose:
              document.activeElement?.hasAttribute("data-signoff-close") ??
              false,
            liveStatus:
              document
                .querySelector('[data-slot="agent-board-live-status"]')
                ?.textContent?.trim() ?? null,
            eventLog: document.getElementById("event-log")?.textContent ?? "",
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          }));
          expect(openedFirst.panelSignOffId).toBe("so-1");
          expect(openedFirst.activeIsClose).toBe(true);
          expect(openedFirst.liveStatus).toContain("Opened sign-off:");
          expect(openedFirst.eventLog).toBe("open:so-1");
          expect(openedFirst.overflow).toBe(false);

          // Fresh Enter on Close dismisses and returns focus to exact so-1 trigger
          await page.keyboard.press("Enter");
          const afterFreshEnterClose = await page.evaluate(() => ({
            panelPresent:
              document.querySelector(
                '[data-slot="agent-board-signoff-panel"]',
              ) !== null,
            activeTrigger:
              (document.activeElement as HTMLElement | null)?.dataset
                .signoffTrigger ?? null,
            eventLog: document.getElementById("event-log")?.textContent ?? "",
          }));
          expect(afterFreshEnterClose.panelPresent).toBe(false);
          expect(afterFreshEnterClose.activeTrigger).toBe("so-1");
          expect(afterFreshEnterClose.eventLog).toBe("open:so-1,close:so-1");

          // Re-open so-1 with Enter, then Escape inside panel closes and returns focus to exact so-1 trigger
          await page.keyboard.press("Enter");
          expect(
            await page
              .locator('[data-slot="agent-board-signoff-panel"]')
              .getAttribute("data-signoff-id"),
          ).toBe("so-1");
          await page.keyboard.press("Escape");
          const afterEsc = await page.evaluate(() => ({
            panelPresent:
              document.querySelector(
                '[data-slot="agent-board-signoff-panel"]',
              ) !== null,
            activeTrigger:
              (document.activeElement as HTMLElement | null)?.dataset
                .signoffTrigger ?? null,
          }));
          expect(afterEsc.panelPresent).toBe(false);
          expect(afterEsc.activeTrigger).toBe("so-1");

          // Tap/click second sign-off -> opens exact so-2 -> Close button returns focus to so-2 trigger
          const secondTrigger = page.locator(
            'button[data-signoff-trigger="so-2"]',
          );
          if (vp.hasTouch) {
            await secondTrigger.tap();
          } else {
            await secondTrigger.click();
          }
          expect(
            await page
              .locator('[data-slot="agent-board-signoff-panel"]')
              .getAttribute("data-signoff-id"),
          ).toBe("so-2");
          expect(
            await page
              .locator('[data-slot="signoff-panel-title"]')
              .textContent(),
          ).toBe("Publish Bays A-B now or hold join");

          const closeBtn = page.locator("button[data-signoff-close]");
          if (vp.hasTouch) {
            await closeBtn.tap();
          } else {
            await closeBtn.click();
          }
          const afterClose = await page.evaluate(() => ({
            panelPresent:
              document.querySelector(
                '[data-slot="agent-board-signoff-panel"]',
              ) !== null,
            activeTrigger:
              (document.activeElement as HTMLElement | null)?.dataset
                .signoffTrigger ?? null,
            eventLog: document.getElementById("event-log")?.textContent ?? "",
          }));
          expect(afterClose.panelPresent).toBe(false);
          expect(afterClose.activeTrigger).toBe("so-2");
          expect(afterClose.eventLog).toBe(
            "open:so-1,close:so-1,open:so-1,close:so-1,open:so-2,close:so-2",
          );

          // Filter to Needs sign-off -> hides agent-2 without overflow
          await page.locator('button[data-board-filter="sign-offs"]').click();
          expect(
            await page.locator('li[data-slot="agent-board-agent"]').count(),
          ).toBe(2);
          expect(
            await page.evaluate(
              () =>
                document.documentElement.scrollWidth > window.innerWidth + 1,
            ),
          ).toBe(false);

          await page.locator('button[data-board-filter="all"]').click();
          expect(
            await page.locator('li[data-slot="agent-board-agent"]').count(),
          ).toBe(3);
        });
      },
    );
  }
});

describe("standalone t14-agent-board demo assets and browser checks", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-agent-board",
  );
  const REQUIRED_ASSETS = [
    "index.html",
    "t14-agent-board.THIRD-PARTY-NOTICES.txt",
    "t14-agent-board.js",
  ];

  test("contains only required assets within the 400,000-byte served budget", () => {
    expect(existsSync(demoOutDir)).toBe(true);
    const actualFiles = readdirSync(demoOutDir).sort();
    expect(actualFiles).toEqual(REQUIRED_ASSETS);

    let totalBytes = 0;
    for (const file of REQUIRED_ASSETS) {
      const size = statSync(join(demoOutDir, file)).size;
      expect(size).toBeGreaterThan(0);
      totalBytes += size;
    }
    expect(totalBytes).toBeLessThanOrEqual(400_000);
    expect(T14_MORNING_PROJECTS.length).toBe(3);
  });

  const startDemoServer = () => {
    const mime: Record<string, string> = {
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".txt": "text/plain; charset=utf-8",
    };
    return Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req) {
        const pathname = new URL(req.url).pathname;
        const rel =
          pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
        if (rel.includes("..")) {
          return new Response("Forbidden", { status: 403 });
        }
        const file = join(demoOutDir, rel);
        if (!existsSync(file)) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(Bun.file(file), {
          headers: {
            "content-type": mime[extname(file)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  for (const vp of DEMO_VIEWPORTS) {
    test(
      `renders standalone Orchard board cleanly, opens exact sign-offs with focus return, and handles zero-sign-off snapshot at ${vp.name}`,
      async () => {
        const server = startDemoServer();
        const browser = await getBrowser();
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          hasTouch: vp.hasTouch,
        });
        const page = await context.newPage();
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
            () => document.documentElement.dataset.t14AgentBoardReady === "yes",
          );

          const readDemo = () =>
            page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-board-host",
              )!.shadowRoot!;
              const buttons = Array.from(
                shadow.querySelectorAll<HTMLButtonElement>("button"),
              ).filter((el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              });
              const undersized = buttons
                .map((el) => el.getBoundingClientRect())
                .filter((r) => r.width < 44 || r.height < 44);
              const projectRects = Array.from(
                shadow.querySelectorAll<HTMLElement>(
                  '[data-slot="agent-board-project"]',
                ),
              ).map((el) => el.getBoundingClientRect());
              const distinctColumns = new Set(
                projectRects.map((r) => Math.round(r.left)),
              ).size;
              const activeEl = shadow.activeElement as HTMLElement | null;
              const activeRect = activeEl
                ? activeEl.getBoundingClientRect()
                : null;
              const activeInViewport = activeRect
                ? activeRect.top >= 0 &&
                  activeRect.bottom <= window.innerHeight &&
                  activeRect.height > 0
                : false;

              return {
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
                storageCount: localStorage.length + sessionStorage.length,
                undersizedCount: undersized.length,
                banner:
                  shadow
                    .querySelector('[data-slot="practice-banner"]')
                    ?.textContent?.trim() ?? null,
                signOffCountBadge:
                  shadow
                    .querySelector('[data-slot="agent-board-signoff-count"]')
                    ?.textContent?.trim() ?? null,
                projectCount: projectRects.length,
                distinctColumns,
                panelSignOffId:
                  shadow
                    .querySelector<HTMLElement>(
                      '[data-slot="agent-board-signoff-panel"]',
                    )
                    ?.dataset.signoffId ?? null,
                panelTitle:
                  shadow
                    .querySelector('[data-slot="signoff-panel-title"]')
                    ?.textContent?.trim() ?? null,
                panelWaiting:
                  shadow
                    .querySelector('[data-slot="signoff-panel-waiting"]')
                    ?.textContent?.trim() ?? null,
                filterEmptyText:
                  shadow
                    .querySelector('[data-slot="agent-board-filter-empty"]')
                    ?.textContent?.trim() ?? null,
                activeIsClose:
                  activeEl?.hasAttribute("data-signoff-close") ?? false,
                activeTriggerId: activeEl?.dataset.signoffTrigger ?? null,
                activeSnapshotId: activeEl?.dataset.snapshot ?? null,
                activeInViewport,
              };
            });

          const first = await readDemo();
          expect(first.overflow).toBe(false);
          expect(first.storageCount).toBe(0);
          expect(first.undersizedCount).toBe(0);
          expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
          expect(first.signOffCountBadge).toBe("3 sign-offs needed");
          expect(first.projectCount).toBe(3);
          expect(first.distinctColumns).toBe(vp.width >= 1024 ? 3 : 1);
          expect(first.panelSignOffId).toBeNull();

          if (vp.width === 320) {
            const demoNarrow = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-board-host",
              )!.shadowRoot!;
              const splitWords: string[] = [];
              const targets = shadow.querySelectorAll(
                '[data-slot="agent-board-project"] h2, [data-slot="agent-board-agent-name"], [data-slot="agent-board-agent-role"]',
              );
              for (const el of targets) {
                const walker = document.createTreeWalker(
                  el,
                  NodeFilter.SHOW_TEXT,
                );
                let node = walker.nextNode();
                while (node) {
                  const text = node.textContent ?? "";
                  for (const match of text.matchAll(/\S+/g)) {
                    const word = match[0];
                    const start = match.index ?? 0;
                    const range = document.createRange();
                    range.setStart(node, start);
                    range.setEnd(node, start + word.length);
                    const lines = new Set(
                      Array.from(range.getClientRects())
                        .filter((r) => r.width > 0 && r.height > 0)
                        .map((r) => Math.round(r.top)),
                    );
                    if (lines.size > 1) {
                      splitWords.push(word);
                    }
                  }
                  node = walker.nextNode();
                }
              }

              const blockedAgents = Array.from(
                shadow.querySelectorAll<HTMLElement>(
                  'li[data-slot="agent-board-agent"][data-has-signoff="true"]',
                ),
              );
              const blockedLayout = blockedAgents.map((card) => {
                const nameEl = card.querySelector<HTMLElement>(
                  '[data-slot="agent-board-agent-name"]',
                )!;
                const roleEl = card.querySelector<HTMLElement>(
                  '[data-slot="agent-board-agent-role"]',
                )!;
                const badgesEl = card.querySelector<HTMLElement>(
                  '[data-slot="agent-board-agent-badges"]',
                )!;
                return {
                  id: card.dataset.agentId,
                  nameWidth: Math.round(nameEl.getBoundingClientRect().width),
                  badgesWrappedBelow:
                    badgesEl.getBoundingClientRect().top >=
                    roleEl.getBoundingClientRect().bottom - 1,
                };
              });

              return { splitWords, blockedLayout };
            });

            expect(demoNarrow.splitWords).toEqual([]);
            expect(demoNarrow.blockedLayout.length).toBe(3);
            for (const entry of demoNarrow.blockedLayout) {
              expect(entry.nameWidth).toBeGreaterThanOrEqual(140);
              expect(entry.badgesWrappedBelow).toBe(true);
            }
          }

          // Real held Enter on SO-14 opens it and stays open while repeats reach focused Close;
          // fresh Enter on Close dismisses and returns focus to SO-14 trigger in viewport.
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-board-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-signoff-trigger="so-t14-label-wrap"]',
              )!
              .focus();
          });
          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.up("Enter");

          const opened14Held = await readDemo();
          expect(opened14Held.panelSignOffId).toBe("so-t14-label-wrap");
          expect(opened14Held.panelTitle).toBe(
            "Lock 390 px map label cutoff before V2 ships",
          );
          expect(opened14Held.panelWaiting).toBe("Waiting 27 min");
          expect(opened14Held.activeIsClose).toBe(true);
          expect(opened14Held.activeInViewport).toBe(true);
          expect(opened14Held.overflow).toBe(false);

          await page.keyboard.press("Enter");
          const afterFreshEnter = await readDemo();
          expect(afterFreshEnter.panelSignOffId).toBeNull();
          expect(afterFreshEnter.activeTriggerId).toBe("so-t14-label-wrap");
          expect(afterFreshEnter.activeInViewport).toBe(true);

          // Open SO-14 via click -> Escape closes and returns focus to SO-14 trigger in viewport
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-board-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-signoff-trigger="so-t14-label-wrap"]',
              )!
              .click();
          });
          const opened14 = await readDemo();
          expect(opened14.panelSignOffId).toBe("so-t14-label-wrap");
          expect(opened14.activeIsClose).toBe(true);
          expect(opened14.activeInViewport).toBe(true);
          expect(opened14.overflow).toBe(false);

          await page.keyboard.press("Escape");
          const afterEsc = await readDemo();
          expect(afterEsc.panelSignOffId).toBeNull();
          expect(afterEsc.activeTriggerId).toBe("so-t14-label-wrap");
          expect(afterEsc.activeInViewport).toBe(true);

          // Open SO-15 -> exact Bay C sign-off opens -> Close button returns focus to SO-15 trigger
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-board-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-signoff-trigger="so-t15-bayc-fallback"]',
              )!
              .click();
          });
          const opened15 = await readDemo();
          expect(opened15.panelSignOffId).toBe("so-t15-bayc-fallback");
          expect(opened15.panelWaiting).toBe("Waiting 1 h 15 min");
          expect(opened15.activeIsClose).toBe(true);

          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-board-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-signoff-close]")!
              .click();
          });
          const afterClose15 = await readDemo();
          expect(afterClose15.panelSignOffId).toBeNull();
          expect(afterClose15.activeTriggerId).toBe("so-t15-bayc-fallback");
          expect(afterClose15.activeInViewport).toBe(true);

          // Switch to All clear snapshot -> 0 sign-offs, snapshot focus preserved, filter empty state works
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-board-host",
            )!.shadowRoot!;
            const btn = shadow.querySelector<HTMLButtonElement>(
              'button[data-snapshot="clear"]',
            )!;
            btn.focus();
            btn.click();
          });
          const clearState = await readDemo();
          expect(clearState.signOffCountBadge).toBe("0 sign-offs needed");
          expect(clearState.activeSnapshotId).toBe("clear");
          expect(clearState.overflow).toBe(false);

          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-board-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-board-filter="sign-offs"]',
              )!
              .click();
          });
          const filterEmpty = await readDemo();
          expect(filterEmpty.filterEmptyText).toBe(
            DEFAULT_NO_SIGN_OFFS_FILTER_TEXT,
          );
          expect(filterEmpty.overflow).toBe(false);

          // Reset practice -> back to Morning holds (3 sign-offs)
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-board-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
              .click();
          });
          const afterReset = await readDemo();
          expect(afterReset.signOffCountBadge).toBe("3 sign-offs needed");
          expect(afterReset.panelSignOffId).toBeNull();
          expect(afterReset.overflow).toBe(false);
          expect(afterReset.storageCount).toBe(0);

          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }
          expect(errors).toEqual([]);
        } finally {
          await context.close();
          server.stop(true);
        }
      },
    );
  }
});
