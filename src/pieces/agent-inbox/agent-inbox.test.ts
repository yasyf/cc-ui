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
import { T14AgentInboxApp } from "../../demos/t14-agent-inbox/app.tsx";
import {
  INITIAL_T14_INBOX_ITEMS,
  PRACTICE_BANNER_TEXT,
  T14_INBOX_SNAPSHOT_AT_SEC,
} from "../../demos/t14-agent-inbox/data.ts";
import {
  AgentInbox,
  DEFAULT_AGENT_INBOX_TITLE,
  EMPTY_FILTER_TEXT,
  EMPTY_INBOX_TEXT,
  NO_ACTIONS_AVAILABLE_TEXT,
  buildAgentInboxModel,
  classifyInboxStatus,
  formatInboxClock,
  formatInboxCount,
  getDefaultApplicableActions,
  validateAgentInboxProps,
  type AgentInboxActionKind,
  type AgentInboxItem,
  type AgentInboxProps,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const DEMO_VIEWPORTS: readonly PieceViewport[] = [
  { name: "phone-320", width: 320, height: 568, hasTouch: true },
  { name: "phone-390", width: 390, height: 844, hasTouch: true },
  { name: "desktop-1280", width: 1280, height: 800, hasTouch: false },
];

const PIECE_ITEMS: readonly AgentInboxItem[] = [
  {
    id: "wait-1",
    title: "Approve T-14 label merge",
    summary: "Waiting for sign-off after V2 check.",
    status: "waiting",
    statusLabel: "Needs approval",
    taskId: "T-14",
    actor: "Reviewer V2",
    scope: "Orchard map",
    updatedAtSec: secAt(6, 58),
    detail: "Label clearance verified at 390 px and 1280 px.",
    facts: [{ label: "Action", value: "Merge map.js" }],
  },
  {
    id: "fail-1",
    title: "Bay C export exited 1",
    summary: "Missing shade-series column.",
    status: "failed",
    taskId: "T-15 · S6",
    actor: "Bay C export",
    updatedAtSec: secAt(6, 40),
    retryNote: "Practice retry only — no live retry is queued.",
  },
  {
    id: "run-1",
    title: "Phone layout check running",
    summary: "Attempt 2 active on S5.",
    status: "running",
    taskId: "T-15 · S5",
    actor: "Test runner",
    updatedAtSec: secAt(7, 12),
  },
  {
    id: "done-1",
    title: "Overnight crate tally finished",
    summary: "148 crates verified with zero mismatches.",
    status: "done",
    taskId: "T-16",
    actor: "Crate counter",
    updatedAtSec: secAt(6, 50),
  },
];

describe("agent-inbox pure model, filtering, actions, and validation", () => {
  test("classifies statuses, filters by bucket and query, and gates actions by supplied callbacks", () => {
    const noop = () => {};
    const fullModel = buildAgentInboxModel({
      snapshotAtSec: secAt(8, 0),
      items: PIECE_ITEMS,
      onApprove: noop,
      onReject: noop,
      onRetry: noop,
      onOpen: noop,
    });

    expect(fullModel.title).toBe(DEFAULT_AGENT_INBOX_TITLE);
    expect(fullModel.snapshotAtText).toBe("8:00 AM");
    expect(fullModel.totalCount).toBe(4);
    expect(fullModel.visibleCount).toBe(4);
    expect(fullModel.filterCounts).toEqual([
      { filter: "all", label: "All", count: 4 },
      { filter: "needs-approval", label: "Approval", count: 1 },
      { filter: "failed", label: "Failed", count: 1 },
      { filter: "active", label: "Running", count: 1 },
      { filter: "done", label: "Done", count: 1 },
    ]);

    expect(fullModel.items[0]!.availableActions.map((a) => a.kind)).toEqual([
      "approve",
      "reject",
      "open",
    ]);
    expect(fullModel.items[1]!.availableActions.map((a) => a.kind)).toEqual([
      "retry",
      "open",
    ]);
    expect(fullModel.items[2]!.availableActions.map((a) => a.kind)).toEqual([
      "open",
    ]);
    expect(fullModel.items[3]!.availableActions.map((a) => a.kind)).toEqual([
      "open",
    ]);

    // When onRetry is omitted, Retry is never rendered on failed rows
    const noRetryModel = buildAgentInboxModel({
      items: PIECE_ITEMS,
      onApprove: noop,
      onReject: noop,
      onOpen: noop,
    });
    expect(noRetryModel.items[1]!.availableActions.map((a) => a.kind)).toEqual([
      "open",
    ]);

    // Filter + query narrowing
    const approvalModel = buildAgentInboxModel({
      items: PIECE_ITEMS,
      filter: "needs-approval",
      onApprove: noop,
    });
    expect(approvalModel.visibleItems.map((i) => i.id)).toEqual(["wait-1"]);

    const queryModel = buildAgentInboxModel({
      items: PIECE_ITEMS,
      query: "bay c",
      onOpen: noop,
    });
    expect(queryModel.visibleItems.map((i) => i.id)).toEqual(["fail-1"]);
    expect(queryModel.filterCounts).toEqual([
      { filter: "all", label: "All", count: 1 },
      { filter: "needs-approval", label: "Approval", count: 0 },
      { filter: "failed", label: "Failed", count: 1 },
      { filter: "active", label: "Running", count: 0 },
      { filter: "done", label: "Done", count: 0 },
    ]);

    const filteredEmpty = buildAgentInboxModel({
      items: PIECE_ITEMS,
      filter: "done",
      query: "bay c",
    });
    expect(filteredEmpty.isEmpty).toBe(false);
    expect(filteredEmpty.isFilteredEmpty).toBe(true);

    expect(classifyInboxStatus("blocked")).toBe("needs-approval");
    expect(classifyInboxStatus("queued")).toBe("active");
    expect(classifyInboxStatus("stopped")).toBe("done");
    expect(getDefaultApplicableActions("waiting")).toEqual([
      "approve",
      "reject",
      "open",
    ]);
    expect(getDefaultApplicableActions("failed")).toEqual(["retry", "open"]);
    expect(getDefaultApplicableActions("done")).toEqual(["open"]);
    expect(formatInboxClock(0)).toBe("12:00 AM");
    expect(formatInboxClock(secAt(24 + 8, 5, 9))).toBe("+1d 8:05:09 AM");
    expect(formatInboxCount(0, 0)).toBe("No tasks");
    expect(formatInboxCount(2, 6)).toBe("2 of 6 tasks");
    expect(formatInboxCount(1, 1)).toBe("1 task");
  });

  test("throws TypeError on invalid shapes, duplicate IDs, bad statuses/actions, or unsafe text", () => {
    const valid: AgentInboxProps = {
      snapshotAtSec: secAt(8, 0),
      items: PIECE_ITEMS,
    };
    expect(() => validateAgentInboxProps(valid)).not.toThrow();

    expect(() =>
      validateAgentInboxProps({
        ...valid,
        snapshotAtSec: -1,
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentInboxProps({
        items: [PIECE_ITEMS[0]!, { ...PIECE_ITEMS[0]! }],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentInboxProps({
        items: [
          {
            ...PIECE_ITEMS[0]!,
            status: "bogus" as AgentInboxItem["status"],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentInboxProps({
        items: [
          {
            ...PIECE_ITEMS[0]!,
            actions: ["approve", "approve"],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentInboxProps({
        items: [
          {
            ...PIECE_ITEMS[0]!,
            actions: ["delete" as unknown as AgentInboxActionKind],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentInboxProps({
        ...valid,
        title: "Unsafe\ntitle",
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentInboxProps({
        ...valid,
        items: [
          {
            ...PIECE_ITEMS[0]!,
            title: "Bidi\u202etest",
          },
        ],
      }),
    ).toThrow(TypeError);
  });

  test("renders shared shadcn controls and honest empty/no-action states in static markup", () => {
    const emptyHtml = renderToStaticMarkup(
      React.createElement(AgentInbox, { items: [] }),
    );
    expect(emptyHtml).toContain('data-piece="agent-inbox"');
    expect(emptyHtml).toContain('data-slot="button"');
    expect(emptyHtml).toContain('data-slot="input"');
    expect(emptyHtml).toContain(EMPTY_INBOX_TEXT);

    const noCallbacksHtml = renderToStaticMarkup(
      React.createElement(AgentInbox, {
        items: [PIECE_ITEMS[0]!],
        defaultExpandedId: "wait-1",
      }),
    );
    expect(noCallbacksHtml).toContain(NO_ACTIONS_AVAILABLE_TEXT);
    expect(noCallbacksHtml).not.toContain('data-inbox-action="approve"');

    const demoHtml = renderToStaticMarkup(React.createElement(T14AgentInboxApp));
    expect(demoHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoHtml).toContain("Approve T-14 map label merge");
  });
});

describe("agent-inbox browser interaction, keyboard, touch, and narrow-layout checks", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceIndex = resolve(import.meta.dir, "index.tsx");
    const harnessCode = `
      import * as React from "react";
      import { flushSync } from "react-dom";
      import { createRoot } from "react-dom/client";
      import { AgentInbox } from ${JSON.stringify(pieceIndex)};

      const INITIAL_ITEMS = [
        {
          id: "wait-merge",
          title: "Unbroken_inbox_title_token_for_narrow_320px_wrapping_0000001",
          summary: "Waiting for approval on map.js spacing.",
          status: "waiting",
          statusLabel: "Needs approval",
          taskId: "T-14",
          actor: "Reviewer V2",
          scope: "Orchard map",
          updatedAtSec: 25080,
          detail: "Verified 390 px and 1280 px clearance before merge.",
          facts: [{ label: "Action", value: "Merge map.js" }],
        },
        {
          id: "fail-export",
          title: "Bay C export exited 1",
          summary: "Missing shade-series column on Bay C.",
          status: "failed",
          taskId: "T-15 · S6",
          actor: "Bay C export",
          updatedAtSec: 24000,
          retryNote: "Practice retry only — no live retry supported.",
        },
        {
          id: "run-tests",
          title: "Phone chart layout verification",
          summary: "Running attempt 2 on S5.",
          status: "running",
          taskId: "T-15 · S5",
          actor: "Test runner",
          updatedAtSec: 25920,
        },
      ];

      function Harness() {
        const [items, setItems] = React.useState(INITIAL_ITEMS);
        const [log, setLog] = React.useState([]);

        return (
          <div className="flex min-w-0 flex-col gap-3">
            <AgentInbox
              snapshotAtSec={28800}
              items={items}
              onApprove={(item) => {
                setLog((prev) => [...prev, "approve:" + item.id]);
                setItems((prev) =>
                  prev.map((entry) =>
                    entry.id === item.id
                      ? {
                          ...entry,
                          status: "done",
                          statusLabel: "Approved",
                          actions: ["open"],
                        }
                      : entry,
                  ),
                );
              }}
              onReject={(item) => {
                setLog((prev) => [...prev, "reject:" + item.id]);
              }}
              onRetry={(item) => {
                setLog((prev) => [...prev, "retry:" + item.id]);
              }}
              onOpen={(item) => {
                setLog((prev) => [...prev, "open:" + item.id]);
              }}
            />
            <output id="action-log">{log.join(",")}</output>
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
      name: "agent-inbox",
      title: "AgentInbox piece test",
      pieceDir: import.meta.dir,
      harnessCode,
      beforeId: "before-btn",
      beforeLabel: "Before inbox",
      hostId: "piece-host",
      afterId: "after-btn",
      afterLabel: "After inbox",
    });
  });

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const vp of DEMO_VIEWPORTS) {
    test(
      `filters, unfolds rows for applicable actions, handles keyboard Escape and touch targets, and avoids overflow at ${vp.name}`,
      async () => {
        await withPiecePage(fixture, vp, async (page: Page) => {
          await page.waitForSelector('[data-piece="agent-inbox"]');

          const initial = await page.evaluate(() => {
            const buttons = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                '[data-piece="agent-inbox"] button',
              ),
            );
            const input = document.querySelector<HTMLInputElement>(
              'input[data-inbox-search]',
            );
            const undersized = buttons
              .map((b) => b.getBoundingClientRect())
              .filter((r) => r.width < 44 || r.height < 44);
            const inputRect = input?.getBoundingClientRect();
            return {
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
              allSharedButtons: buttons.every((b) => {
                const slot = b.getAttribute("data-slot");
                const isRowTrigger = b.hasAttribute("data-inbox-row-trigger");
                return (
                  b.hasAttribute("data-variant") &&
                  (isRowTrigger
                    ? slot === "collapsible-trigger"
                    : slot === "button")
                );
              }),
              inputSlot: input?.getAttribute("data-slot") ?? null,
              inputHeight: inputRect?.height ?? 0,
              undersizedCount: undersized.length,
              rowIds: Array.from(
                document.querySelectorAll<HTMLElement>('li[data-inbox-item]'),
              ).map((el) => el.dataset.inboxItem),
              storageCount: localStorage.length + sessionStorage.length,
            };
          });

          expect(initial.overflow).toBe(false);
          expect(initial.allSharedButtons).toBe(true);
          expect(initial.inputSlot).toBe("input");
          expect(initial.inputHeight).toBeGreaterThanOrEqual(44);
          expect(initial.undersizedCount).toBe(0);
          expect(initial.rowIds).toEqual([
            "wait-merge",
            "fail-export",
            "run-tests",
          ]);
          expect(initial.storageCount).toBe(0);

          // Active filter has a distinct forced-colors underline cue while inactive filters do not
          const expectForcedColorsActiveFilter = async (
            expectedActive: string,
          ) => {
            await page.emulateMedia({ forcedColors: "active" });
            try {
              const forced = await page.evaluate(() => {
                const buttons = Array.from(
                  document.querySelectorAll<HTMLButtonElement>(
                    "button[data-inbox-filter]",
                  ),
                );
                return {
                  forced: window.matchMedia("(forced-colors: active)").matches,
                  filters: buttons.map((btn) => {
                    const key = btn.dataset.inboxFilter ?? "";
                    const label = btn.querySelector<HTMLElement>(
                      `[data-inbox-filter-label="${key}"]`,
                    );
                    return {
                      key,
                      pressed: btn.getAttribute("aria-pressed"),
                      btnDecoration: getComputedStyle(btn).textDecorationLine,
                      labelDecoration: label
                        ? getComputedStyle(label).textDecorationLine
                        : null,
                    };
                  }),
                };
              });
              expect(forced.forced).toBe(true);
              expect(forced.filters.length).toBe(5);
              for (const entry of forced.filters) {
                if (entry.key === expectedActive) {
                  expect(entry.pressed).toBe("true");
                  expect(entry.btnDecoration).toContain("underline");
                  expect(entry.labelDecoration).toContain("underline");
                } else {
                  expect(entry.pressed).toBe("false");
                  expect(entry.btnDecoration).toBe("none");
                  expect(entry.labelDecoration).toBe("none");
                }
              }
            } finally {
              await page.emulateMedia({ forcedColors: "none" });
            }
          };

          await expectForcedColorsActiveFilter("all");

          // Keyboard unfold first row (waiting) -> Approve, Reject, Open only
          const waitTrigger = page.locator(
            'button[data-inbox-row-trigger="wait-merge"]',
          );
          await waitTrigger.focus();
          await page.keyboard.press("Enter");

          const waitActions = await page.evaluate(() =>
            Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                'button[data-inbox-action-item="wait-merge"]',
              ),
            ).map((b) => b.dataset.inboxAction),
          );
          expect(waitActions).toEqual(["approve", "reject", "open"]);

          // Pressing Escape inside unfolded row collapses it and restores focus to row trigger
          const approveBtn = page.locator(
            'button[data-inbox-action="approve"][data-inbox-action-item="wait-merge"]',
          );
          await approveBtn.focus();
          await page.keyboard.press("Escape");

          const afterEscape = await page.evaluate(() => ({
            expanded:
              document
                .querySelector('li[data-inbox-item="wait-merge"]')
                ?.getAttribute("data-expanded") ?? null,
            activeTrigger:
              (document.activeElement as HTMLElement | null)?.dataset
                .inboxRowTrigger ?? null,
          }));
          expect(afterEscape.expanded).toBe("false");
          expect(afterEscape.activeTrigger).toBe("wait-merge");

          // Filter to Failed via touch/click, unfold failed row -> Retry and Open only
          const failedFilter = page.locator('button[data-inbox-filter="failed"]');
          if (vp.hasTouch) {
            await failedFilter.tap();
          } else {
            await failedFilter.click();
          }

          const failTrigger = page.locator(
            'button[data-inbox-row-trigger="fail-export"]',
          );
          if (vp.hasTouch) {
            await failTrigger.tap();
          } else {
            await failTrigger.click();
          }

          const failState = await page.evaluate(() => ({
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            actions: Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                'button[data-inbox-action-item="fail-export"]',
              ),
            ).map((b) => b.dataset.inboxAction),
          }));
          expect(failState.overflow).toBe(false);
          expect(failState.actions).toEqual(["retry", "open"]);

          // Activate Retry callback
          const retryBtn = page.locator(
            'button[data-inbox-action="retry"][data-inbox-action-item="fail-export"]',
          );
          if (vp.hasTouch) {
            await retryBtn.tap();
          } else {
            await retryBtn.click();
          }
          expect(await page.locator("#action-log").textContent()).toBe(
            "retry:fail-export",
          );

          // Search with no matches -> empty filter state + "Show all tasks" restores all rows
          const searchInput = page.locator("input[data-inbox-search]");
          await searchInput.fill("nonexistent-query");
          expect(
            await page.locator('[data-slot="inbox-empty-filter"]').textContent(),
          ).toContain(EMPTY_FILTER_TEXT);

          const resetFilterBtn = page.locator(
            "button[data-inbox-reset-filters]",
          );
          if (vp.hasTouch) {
            await resetFilterBtn.tap();
          } else {
            await resetFilterBtn.click();
          }
          expect(
            await page.locator('li[data-inbox-item]').count(),
          ).toBe(3);

          // Filter to Approval, unfold wait-merge, click Approve -> fires callback and updates status
          const approvalFilter = page.locator(
            'button[data-inbox-filter="needs-approval"]',
          );
          if (vp.hasTouch) {
            await approvalFilter.tap();
          } else {
            await approvalFilter.click();
          }
          await waitTrigger.focus();
          await page.keyboard.press("Space");
          const approveBtnAgain = page.locator(
            'button[data-inbox-action="approve"][data-inbox-action-item="wait-merge"]',
          );
          if (vp.hasTouch) {
            await approveBtnAgain.tap();
          } else {
            await approveBtnAgain.click();
          }
          expect(await page.locator("#action-log").textContent()).toBe(
            "retry:fail-export,approve:wait-merge",
          );
          expect(
            await page.locator("li[data-inbox-item]").count(),
          ).toBe(0);
          await page.waitForFunction(
            () =>
              document.activeElement ===
              document.querySelector(
                'button[data-inbox-filter="needs-approval"]',
              ),
          );
          expect(
            await page.evaluate(
              () =>
                document.activeElement ===
                document.querySelector(
                  'button[data-inbox-filter="needs-approval"]',
                ),
            ),
          ).toBe(true);
          await expectForcedColorsActiveFilter("needs-approval");
        });
      },
    );
  }
});

describe("standalone t14-agent-inbox demo assets and browser tests", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-agent-inbox",
  );
  const REQUIRED_ASSETS = [
    "index.html",
    "t14-agent-inbox.THIRD-PARTY-NOTICES.txt",
    "t14-agent-inbox.js",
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
    expect(INITIAL_T14_INBOX_ITEMS.length).toBe(6);
    expect(T14_INBOX_SNAPSHOT_AT_SEC).toBe(secAt(8, 0));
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
        if (rel.includes("..")) return new Response("Forbidden", { status: 403 });
        const file = join(demoOutDir, rel);
        if (!existsSync(file)) return new Response("Not Found", { status: 404 });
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
      `renders Orchard inbox demo, runs practice Approve/Reject/Retry/Open, and resets cleanly at ${vp.name}`,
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
            () =>
              document.documentElement.dataset.t14AgentInboxReady === "yes" &&
              document.documentElement.dataset.fixtureReady === "yes",
          );

          const readDemo = () =>
            page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-inbox-host",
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
              const activeEl = shadow.activeElement as HTMLElement | null;
              return {
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
                storageCount: localStorage.length + sessionStorage.length,
                undersizedCount: undersized.length,
                banner:
                  shadow
                    .querySelector('[data-slot="practice-banner"]')
                    ?.textContent?.trim() ?? null,
                actionCount:
                  shadow
                    .querySelector<HTMLElement>("[data-t14-agent-inbox-app]")
                    ?.dataset.practiceActionCount ?? null,
                notice:
                  shadow
                    .querySelector('[data-slot="practice-action-notice"]')
                    ?.textContent?.trim() ?? null,
                rowIds: Array.from(
                  shadow.querySelectorAll<HTMLElement>("li[data-inbox-item]"),
                ).map((el) => el.dataset.inboxItem),
                openedTaskId:
                  shadow
                    .querySelector<HTMLElement>('[data-slot="opened-task-panel"]')
                    ?.dataset.openedTaskId ?? null,
                activeIsClose:
                  activeEl?.hasAttribute("data-opened-task-close") ?? false,
                activeActionItem: activeEl?.dataset.inboxActionItem ?? null,
              };
            });

          const first = await readDemo();
          expect(first.overflow).toBe(false);
          expect(first.storageCount).toBe(0);
          expect(first.undersizedCount).toBe(0);
          expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
          expect(first.actionCount).toBe("0");
          expect(first.rowIds.length).toBe(6);
          expect(first.openedTaskId).toBeNull();

          // Unfold T-14 merge row and click Open -> opened detail card focuses Close
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-inbox-row-trigger="orch-t14-merge"]',
              )!
              .click();
          });
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-inbox-action="open"][data-inbox-action-item="orch-t14-merge"]',
              )!
              .click();
          });
          const afterOpen = await readDemo();
          expect(afterOpen.openedTaskId).toBe("orch-t14-merge");
          expect(afterOpen.activeIsClose).toBe(true);
          expect(afterOpen.overflow).toBe(false);

          // Press Escape on Close -> closes detail card and restores focus to Open button
          await page.keyboard.press("Escape");
          const afterClose = await readDemo();
          expect(afterClose.openedTaskId).toBeNull();
          expect(afterClose.activeActionItem).toBe("orch-t14-merge");

          // Approve T-14 merge in practice mode
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-inbox-action="approve"][data-inbox-action-item="orch-t14-merge"]',
              )!
              .click();
          });
          const afterApprove = await readDemo();
          expect(afterApprove.actionCount).toBe("1");
          expect(afterApprove.notice).toContain("Nothing was sent");

          // Unfold T-17 dock row and exercise practice-only Reject
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-inbox-row-trigger="orch-t17-dock"]',
              )!
              .click();
          });
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-inbox-action="reject"][data-inbox-action-item="orch-t17-dock"]',
              )!
              .click();
          });
          const afterReject = await readDemo();
          expect(afterReject.actionCount).toBe("2");
          expect(afterReject.notice).toContain("Practice reject recorded locally");

          // Unfold Bay C export failed row and exercise practice-only Retry
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-inbox-row-trigger="orch-t15-export"]',
              )!
              .click();
          });
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-inbox-action="retry"][data-inbox-action-item="orch-t15-export"]',
              )!
              .click();
          });
          const afterRetry = await readDemo();
          expect(afterRetry.actionCount).toBe("3");
          expect(afterRetry.notice).toContain(
            "No live retry was queued or supported",
          );

          // Reset practice restores initial 6 items and clears local action count
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-agent-inbox-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
              .click();
          });
          const afterReset = await readDemo();
          expect(afterReset.actionCount).toBe("0");
          expect(afterReset.notice).toBeNull();
          expect(afterReset.rowIds.length).toBe(6);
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
