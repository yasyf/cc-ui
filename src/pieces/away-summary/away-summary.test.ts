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
import { T14AwaySummaryApp } from "../../demos/t14-away-summary/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_AWAY_ITEMS,
  T14_AWAY_SNAPSHOT_AT_SEC,
} from "../../demos/t14-away-summary/data.ts";
import {
  AwaySummary,
  DEFAULT_AWAY_SUMMARY_TITLE,
  EMPTY_NO_ITEMS_TEXT,
  SELECTION_RULE_TEXT,
  buildAwaySummaryModel,
  formatAwayChangeCount,
  formatAwayClock,
  formatAwayDuration,
  formatEarlierItemsNote,
  validateAwaySummaryProps,
  type AwaySummaryItem,
  type AwaySummaryProps,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const DEMO_VIEWPORTS: readonly PieceViewport[] = [
  { name: "phone-320", width: 320, height: 568, hasTouch: true },
  { name: "phone-390", width: 390, height: 844, hasTouch: true },
  { name: "desktop-1280", width: 1280, height: 800, hasTouch: false },
];

const PIECE_FIXTURE_ITEMS: readonly AwaySummaryItem[] = [
  {
    id: "earlier-1",
    title: "Bay A chart passed",
    summary: "Completed before the last-look boundary.",
    changedAtSec: secAt(6, 0),
    status: "done",
    scope: "T-15 · S1",
    actor: "Bay A chart",
  },
  {
    id: "fail-1",
    title: "Bay C export failed",
    summary: "Exited 1 while writing chart bundle.",
    changedAtSec: secAt(6, 15),
    status: "failed",
    scope: "T-15 · S6",
    actor: "Bay C export",
    actionLabel: "Open S6",
  },
  {
    id: "run-1",
    title: "S5 attempt 2 running",
    summary: "Phone chart layout retry active.",
    changedAtSec: secAt(6, 30),
    status: "running",
    scope: "T-15 · S5",
    actor: "Test runner",
  },
  {
    id: "pass-1",
    title: "V2 review passed",
    summary: "Verified map label clearance at 390 px and 1280 px.",
    changedAtSec: secAt(6, 58),
    status: "done",
    statusLabel: "Passed",
    scope: "T-14 · V2",
    actor: "Reviewer",
    actionLabel: "Open V2",
  },
];

describe("away-summary pure model, boundary math, and validation", () => {
  test("filters strictly after lastLookAtSec with exact decimal boundaries, priority status counts, and sort order", () => {
    const model = buildAwaySummaryModel({
      lastLookAtSec: secAt(6, 0),
      snapshotAtSec: secAt(8, 0),
      items: PIECE_FIXTURE_ITEMS,
    });

    expect(model.title).toBe(DEFAULT_AWAY_SUMMARY_TITLE);
    expect(model.lastLookAtText).toBe("6:00 AM");
    expect(model.snapshotAtText).toBe("8:00 AM");
    expect(model.awayDurationSec).toBe(7200);
    expect(model.awayDurationText).toBe("2 h");
    expect(model.isEmpty).toBe(false);
    expect(model.earlierCount).toBe(1);
    expect(model.changedItems.map((i) => i.id)).toEqual([
      "pass-1",
      "run-1",
      "fail-1",
    ]);
    expect(model.statusCounts).toEqual([
      { status: "failed", label: "Failed", count: 1 },
      { status: "running", label: "Running", count: 1 },
      { status: "done", label: "Done", count: 1 },
    ]);

    const chronological = buildAwaySummaryModel({
      lastLookAtSec: secAt(6, 0),
      snapshotAtSec: secAt(8, 0),
      items: PIECE_FIXTURE_ITEMS,
      sortOrder: "chronological",
    });
    expect(chronological.changedItems.map((i) => i.id)).toEqual([
      "fail-1",
      "run-1",
      "pass-1",
    ]);

    // Exact decimal check: 0.1 + 0.2 should not accidentally exceed 0.30000000000000004
    const exactBoundary = buildAwaySummaryModel({
      lastLookAtSec: 0.3,
      snapshotAtSec: 1,
      items: [
        {
          id: "at-boundary",
          title: "At boundary",
          summary: "Exact last-look instant",
          changedAtSec: 0.3,
        },
        {
          id: "after-boundary",
          title: "After boundary",
          summary: "Strictly after last-look instant",
          changedAtSec: 0.31,
        },
      ],
    });
    expect(exactBoundary.changedItems.map((i) => i.id)).toEqual([
      "after-boundary",
    ]);
    expect(exactBoundary.earlierCount).toBe(1);
  });

  test("handles empty states cleanly for caught-up windows and empty item arrays", () => {
    const caughtUp = buildAwaySummaryModel({
      lastLookAtSec: secAt(7, 30),
      snapshotAtSec: secAt(8, 0),
      items: PIECE_FIXTURE_ITEMS,
    });
    expect(caughtUp.isEmpty).toBe(true);
    expect(caughtUp.changedItems).toEqual([]);
    expect(caughtUp.earlierCount).toBe(4);
    expect(formatEarlierItemsNote(caughtUp.earlierCount, caughtUp.lastLookAtText)).toBe(
      "4 earlier items at or before 7:30 AM.",
    );

    const noItems = buildAwaySummaryModel({
      lastLookAtSec: secAt(8, 0),
      snapshotAtSec: secAt(8, 0),
      items: [],
    });
    expect(noItems.isEmpty).toBe(true);
    expect(noItems.awayDurationSec).toBe(0);
    expect(formatEarlierItemsNote(0, noItems.lastLookAtText)).toBe(
      EMPTY_NO_ITEMS_TEXT,
    );
    expect(formatAwayChangeCount(0)).toBe("No changes");
    expect(formatAwayChangeCount(1)).toBe("1 change");
    expect(formatAwayClock(0)).toBe("12:00 AM");
    expect(formatAwayClock(secAt(24 + 6, 5, 9))).toBe("+1d 6:05:09 AM");
    expect(formatAwayDuration(0)).toBe("0 s");
    expect(formatAwayDuration(45)).toBe("45 s");
    expect(formatAwayDuration(1800)).toBe("30 min");
    expect(formatAwayDuration(3600)).toBe("1 h");
    expect(formatAwayDuration(3645)).toBe("1 h 45 s");
    expect(formatAwayDuration(4500)).toBe("1 h 15 min");
    expect(formatAwayDuration(7200)).toBe("2 h");
    expect(formatAwayDuration(18000)).toBe("5 h");
  });

  test("throws TypeError on invalid bounds, duplicate IDs, invalid status, or unsafe text", () => {
    const valid: AwaySummaryProps = {
      lastLookAtSec: secAt(6, 0),
      snapshotAtSec: secAt(8, 0),
      items: PIECE_FIXTURE_ITEMS,
    };
    expect(() => validateAwaySummaryProps(valid)).not.toThrow();

    expect(() =>
      validateAwaySummaryProps({
        ...valid,
        lastLookAtSec: secAt(9, 0),
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAwaySummaryProps({
        ...valid,
        items: [
          {
            id: "future",
            title: "Future",
            summary: "After snapshot",
            changedAtSec: secAt(8, 1),
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAwaySummaryProps({
        ...valid,
        items: [
          { id: "dup", title: "One", summary: "First", changedAtSec: secAt(7, 0) },
          { id: "dup", title: "Two", summary: "Second", changedAtSec: secAt(7, 5) },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAwaySummaryProps({
        ...valid,
        items: [
          {
            id: "bad-text",
            title: "Line1\nLine2",
            summary: "Has newline",
            changedAtSec: secAt(7, 0),
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAwaySummaryProps({
        ...valid,
        items: [
          {
            id: "bad-status",
            title: "Bad status",
            summary: "Invalid status value",
            changedAtSec: secAt(7, 0),
            status: "unknown" as unknown as "done",
          },
        ],
      }),
    ).toThrow(TypeError);
  });

  test("renders expected SSR markup for active rows, opened highlight, and empty state", () => {
    const activeHtml = renderToStaticMarkup(
      React.createElement(AwaySummary, {
        lastLookAtSec: secAt(6, 0),
        snapshotAtSec: secAt(8, 0),
        items: PIECE_FIXTURE_ITEMS,
        openedItemId: "pass-1",
      }),
    );
    expect(activeHtml).toContain('data-piece="away-summary"');
    expect(activeHtml).toContain("Since 6:00 AM");
    expect(activeHtml).toContain("As of 8:00 AM");
    expect(activeHtml).toContain("3 changes");
    expect(activeHtml).toContain('aria-label="Open V2: V2 review passed"');
    expect(activeHtml).toContain('aria-label="Open S5 attempt 2 running"');
    expect(activeHtml).toContain('data-opened="true"');
    expect(activeHtml).toContain(SELECTION_RULE_TEXT);

    const emptyHtml = renderToStaticMarkup(
      React.createElement(AwaySummary, {
        lastLookAtSec: secAt(7, 30),
        snapshotAtSec: secAt(8, 0),
        items: PIECE_FIXTURE_ITEMS,
      }),
    );
    expect(emptyHtml).toContain('data-slot="away-empty-state"');
    expect(emptyHtml).toContain("No changes since 7:30 AM");
    expect(emptyHtml).toContain("4 earlier items at or before 7:30 AM.");

    const demoHtml = renderToStaticMarkup(
      React.createElement(T14AwaySummaryApp),
    );
    expect(demoHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoHtml).toContain("5 changes");
  });
});

describe("away-summary browser interaction and narrow-layout checks", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceIndex = resolve(import.meta.dir, "index.tsx");
    const harnessCode = `
      import * as React from "react";
      import { flushSync } from "react-dom";
      import { createRoot } from "react-dom/client";
      import { AwaySummary } from ${JSON.stringify(pieceIndex)};

      const ITEMS = [
        {
          id: "earlier-1",
          title: "Bay A chart passed",
          summary: "Finished before 6:00 AM.",
          changedAtSec: 21600,
          status: "done",
          scope: "T-15 · S1",
          actor: "Bay A chart",
        },
        {
          id: "narrow-long",
          title: "Unbroken_away_summary_narrow_title_token_0000000001",
          summary: "Unbroken_away_summary_narrow_description_token_00000000000001",
          changedAtSec: 23400,
          status: "failed",
          scope: "T15_unbroken_scope_000001",
          actor: "Bay_C_export_worker_000001",
          actionLabel: "Open S6",
        },
        {
          id: "v2-pass",
          title: "V2 review passed",
          summary: "Verified map label clearance at 390 px and 1280 px.",
          changedAtSec: 25080,
          status: "done",
          statusLabel: "Passed",
          scope: "T-14 · V2",
          actor: "Reviewer",
          actionLabel: "Open V2",
        },
      ];

      function Harness() {
        const [lastLookAtSec, setLastLookAtSec] = React.useState(21600);
        const [openedId, setOpenedId] = React.useState(null);
        const [openLog, setOpenLog] = React.useState([]);

        return (
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                id="set-active"
                type="button"
                onClick={() => setLastLookAtSec(21600)}
              >
                Since 6:00 AM
              </button>
              <button
                id="set-empty"
                type="button"
                onClick={() => setLastLookAtSec(27000)}
              >
                Since 7:30 AM
              </button>
            </div>
            <AwaySummary
              lastLookAtSec={lastLookAtSec}
              snapshotAtSec={28800}
              items={ITEMS}
              openedItemId={openedId}
              onOpenItem={(item) => {
                setOpenedId(item.id);
                setOpenLog((prev) => [...prev, item.id]);
              }}
            />
            <output id="open-log">{openLog.join(",")}</output>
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
      name: "away-summary",
      title: "AwaySummary piece test",
      pieceDir: import.meta.dir,
      harnessCode,
      beforeId: "before-btn",
      beforeLabel: "Before piece",
      hostId: "piece-host",
      afterId: "after-btn",
      afterLabel: "After piece",
    });
  });

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const vp of DEMO_VIEWPORTS) {
    test(
      `supports row open actions, empty state, keyboard activation, touch target sizes, and zero overflow at ${vp.name}`,
      async () => {
        await withPiecePage(fixture, vp, async (page: Page) => {
          await page.waitForSelector('[data-piece="away-summary"]');

          const initial = await page.evaluate(() => {
            const buttons = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                'button[data-slot="away-item-action"]',
              ),
            );
            const undersized = buttons
              .map((btn) => btn.getBoundingClientRect())
              .filter((r) => r.width < 44 || r.height < 44);
            return {
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
              actionIds: buttons.map((b) => b.dataset.awayOpen),
              undersizedCount: undersized.length,
              storageCount: localStorage.length + sessionStorage.length,
            };
          });

          expect(initial.overflow).toBe(false);
          expect(initial.actionIds).toEqual(["v2-pass", "narrow-long"]);
          expect(initial.undersizedCount).toBe(0);
          expect(initial.storageCount).toBe(0);

          // Keyboard activate first row action via focus + Enter
          const firstAction = page.locator('button[data-away-open="v2-pass"]');
          await firstAction.focus();
          await page.keyboard.press("Enter");

          const afterKeyboard = await page.evaluate(() => ({
            openLog: document.getElementById("open-log")?.textContent ?? "",
            openedAttr:
              document
                .querySelector('li[data-away-item="v2-pass"]')
                ?.getAttribute("data-opened") ?? null,
            ariaCurrent:
              document
                .querySelector('button[data-away-open="v2-pass"]')
                ?.getAttribute("aria-current") ?? null,
            liveStatus:
              document
                .querySelector('[data-slot="away-live-status"]')
                ?.textContent?.trim() ?? null,
          }));
          expect(afterKeyboard.openLog).toBe("v2-pass");
          expect(afterKeyboard.openedAttr).toBe("true");
          expect(afterKeyboard.ariaCurrent).toBe("true");
          expect(afterKeyboard.liveStatus).toBe("Opened V2 review passed.");

          // Activate second row action via tap on touch viewports or click on desktop
          const secondAction = page.locator(
            'button[data-away-open="narrow-long"]',
          );
          if (vp.hasTouch) {
            await secondAction.tap();
          } else {
            await secondAction.click();
          }
          expect(
            await page.locator("#open-log").textContent(),
          ).toBe("v2-pass,narrow-long");

          // Switch supplied lastLookAtSec to empty state and back
          await page.locator("#set-empty").click();
          expect(
            await page.locator('[data-slot="away-empty-title"]').textContent(),
          ).toBe("No changes since 7:30 AM");
          expect(
            await page.evaluate(
              () =>
                document.documentElement.scrollWidth > window.innerWidth + 1,
            ),
          ).toBe(false);

          await page.locator("#set-active").click();
          expect(
            await page.locator('button[data-slot="away-item-action"]').count(),
          ).toBe(2);
        });
      },
    );
  }
});

describe("standalone t14-away-summary demo assets and browser tests", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-away-summary",
  );
  const REQUIRED_ASSETS = [
    "index.html",
    "t14-away-summary.THIRD-PARTY-NOTICES.txt",
    "t14-away-summary.js",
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
    expect(T14_AWAY_ITEMS.length).toBe(7);
    expect(T14_AWAY_SNAPSHOT_AT_SEC).toBe(secAt(8, 0));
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
      `renders standalone Orchard demo cleanly, opens invented items, handles Escape/Close focus return, and shows empty state at ${vp.name}`,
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
            () => document.documentElement.dataset.t14AwaySummaryReady === "yes",
          );

          const readDemo = () =>
            page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-away-summary-host",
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
              const activeRect = activeEl ? activeEl.getBoundingClientRect() : null;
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
                awayDuration:
                  shadow
                    .querySelector('[data-slot="away-duration"]')
                    ?.textContent?.trim() ?? null,
                changeCount:
                  shadow
                    .querySelector('[data-slot="away-change-count"]')
                    ?.textContent?.trim() ?? null,
                rowIds: Array.from(
                  shadow.querySelectorAll<HTMLElement>(
                    'li[data-slot="away-item"]',
                  ),
                ).map((el) => el.dataset.awayItem),
                openedItemId:
                  shadow
                    .querySelector<HTMLElement>(
                      '[data-slot="opened-item-panel"]',
                    )
                    ?.dataset.openedItemId ?? null,
                openedTitle:
                  shadow
                    .querySelector('[data-slot="opened-item-title"]')
                    ?.textContent?.trim() ?? null,
                openedNotes:
                  shadow
                    .querySelector('[data-slot="opened-item-notes"]')
                    ?.textContent?.trim() ?? null,
                emptyTitle:
                  shadow
                    .querySelector('[data-slot="away-empty-title"]')
                    ?.textContent?.trim() ?? null,
                emptyMessage:
                  shadow
                    .querySelector('[data-slot="away-empty-message"]')
                    ?.textContent?.trim() ?? null,
                activeIsClose:
                  activeEl?.hasAttribute("data-opened-item-close") ?? false,
                activeOpenId: activeEl?.dataset.awayOpen ?? null,
                activeCheckpointId: activeEl?.dataset.checkpoint ?? null,
                activeInViewport,
              };
            });

          const first = await readDemo();
          expect(first.overflow).toBe(false);
          expect(first.storageCount).toBe(0);
          expect(first.undersizedCount).toBe(0);
          expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
          expect(first.awayDuration).toBe("2 h away");
          expect(first.changeCount).toBe("5 changes");
          expect(first.rowIds).toEqual([
            "t14-v2",
            "t14-b2",
            "t14-v1",
            "t14-b1",
            "t15-s5",
          ]);
          expect(first.openedItemId).toBeNull();

          // Open V2 from row action -> opened panel appears, focuses Close, and keeps Close in view
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-away-open="t14-v2"]',
              )!
              .click();
          });
          const openedV2 = await readDemo();
          expect(openedV2.openedItemId).toBe("t14-v2");
          expect(openedV2.openedTitle).toBe("V2 review passed T-14 map labels");
          expect(openedV2.openedNotes).toContain("390 px phone and 1280 px desktop");
          expect(openedV2.activeIsClose).toBe(true);
          expect(openedV2.activeInViewport).toBe(true);
          expect(openedV2.overflow).toBe(false);

          // Click Close button -> closes panel, restores focus to Open V2, and scrolls Open V2 into viewport
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                "button[data-opened-item-close]",
              )!
              .click();
          });
          const afterClose = await readDemo();
          expect(afterClose.openedItemId).toBeNull();
          expect(afterClose.activeOpenId).toBe("t14-v2");
          expect(afterClose.activeInViewport).toBe(true);

          // Re-open V2 and close via Escape -> also restores focus and keeps Open V2 visible in viewport
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-away-open="t14-v2"]',
              )!
              .click();
          });
          await page.keyboard.press("Escape");
          const afterEscape = await readDemo();
          expect(afterEscape.openedItemId).toBeNull();
          expect(afterEscape.activeOpenId).toBe("t14-v2");
          expect(afterEscape.activeInViewport).toBe(true);

          // Switch to 3:00 AM -> shows 5 h away + all 7 changes and preserves checkpoint button focus
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            const btn = shadow.querySelector<HTMLButtonElement>(
              'button[data-checkpoint="300"]',
            )!;
            btn.focus();
            btn.click();
          });
          const at300 = await readDemo();
          expect(at300.awayDuration).toBe("5 h away");
          expect(at300.changeCount).toBe("7 changes");
          expect(at300.rowIds).toContain("t15-s6");
          expect(at300.activeCheckpointId).toBe("300");

          // Switch to 6:45 AM -> preserves remaining minutes ("1 h 15 min away") and checkpoint focus
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            const btn = shadow.querySelector<HTMLButtonElement>(
              'button[data-checkpoint="645"]',
            )!;
            btn.focus();
            btn.click();
          });
          const at645 = await readDemo();
          expect(at645.awayDuration).toBe("1 h 15 min away");
          expect(at645.changeCount).toBe("2 changes");
          expect(at645.activeCheckpointId).toBe("645");

          // Switch back to 3:00 AM and open S6 failed item
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>('button[data-checkpoint="300"]')!
              .click();
          });
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-away-open="t15-s6"]',
              )!
              .click();
          });
          const openedS6 = await readDemo();
          expect(openedS6.openedItemId).toBe("t15-s6");
          expect(openedS6.openedTitle).toBe("Bay C export failed");

          // Switch to 7:30 AM -> honest empty state, shorter duration ("30 min away"), stale panel closed, checkpoint focus preserved
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            const btn = shadow.querySelector<HTMLButtonElement>(
              'button[data-checkpoint="730"]',
            )!;
            btn.focus();
            btn.click();
          });
          const at730 = await readDemo();
          expect(at730.awayDuration).toBe("30 min away");
          expect(at730.changeCount).toBe("No changes");
          expect(at730.emptyTitle).toBe("No changes since 7:30 AM");
          expect(at730.emptyMessage).toBe("7 earlier items at or before 7:30 AM.");
          expect(at730.openedItemId).toBeNull();
          expect(at730.activeCheckpointId).toBe("730");
          expect(at730.overflow).toBe(false);

          // Reset practice -> back to default 6:00 AM (5 changes)
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-away-summary-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
              .click();
          });
          const afterReset = await readDemo();
          expect(afterReset.changeCount).toBe("5 changes");
          expect(afterReset.openedItemId).toBeNull();
          expect(afterReset.storageCount).toBe(0);
          expect(afterReset.overflow).toBe(false);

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
