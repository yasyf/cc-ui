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
import { T14BlockedOnYouApp } from "../../demos/t14-blocked-on-you/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_INITIAL_SNAPSHOT_AT_SEC,
  T14_INITIAL_STRETCHES,
} from "../../demos/t14-blocked-on-you/data.ts";
import {
  formatAwayClock,
  formatAwayDuration,
} from "../away-summary/index.tsx";
import {
  BlockedOnYou,
  DEFAULT_BLOCKED_ON_YOU_TITLE,
  EMPTY_STRETCHES_TITLE,
  MIN_WAIT_BAR_WIDTH_PCT,
  RESUME_NOT_RECORDED_TEXT,
  WAIT_RULE_TEXT,
  buildBlockedOnYouModel,
  filterBlockedOnYouStretches,
  formatWaitClock,
  formatWaitDuration,
  formatWaitingBadgeText,
  validateBlockedOnYouProps,
  type BlockedOnYouProps,
  type BlockedOnYouStretch,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const DEMO_VIEWPORTS: readonly PieceViewport[] = [
  { name: "phone-320", width: 320, height: 568, hasTouch: true },
  { name: "phone-390", width: 390, height: 844, hasTouch: true },
  { name: "desktop-1280", width: 1280, height: 800, hasTouch: false },
];

const PIECE_FIXTURE_STRETCHES: readonly BlockedOnYouStretch[] = [
  {
    id: "fixed-early",
    title: "Approve high-contrast shade legend",
    prompt: "Use muted sage or high-contrast slate?",
    askedAtSec: secAt(6, 10),
    answeredAtSec: secAt(6, 25),
    resumedAtSec: secAt(6, 26),
    answerSummary: "Use high-contrast slate.",
    scope: "T-14 · B1",
    actor: "Builder",
  },
  {
    id: "open-short",
    title: "Confirm Bay C retry budget",
    prompt: "Retry once more or skip Bay C?",
    askedAtSec: secAt(7, 45),
    answeredAtSec: null,
    scope: "T-15 · S6",
    actor: "Bay C export",
    answerOptions: ["Retry once", "Skip Bay C"],
  },
  {
    id: "open-long",
    title: "Pick 390 px map label fallback",
    prompt: "Wrap label under pin or abbreviate?",
    askedAtSec: secAt(7, 15),
    answeredAtSec: null,
    scope: "T-14 · V1",
    actor: "Reviewer",
    answerOptions: ["Wrap under pin", "Abbreviate"],
  },
];

describe("blocked-on-you pure model, growth vs fixed math, and validation", () => {
  test("unanswered stretches grow with snapshotAtSec while answered stretches stay fixed", () => {
    const at800 = buildBlockedOnYouModel({
      windowStartSec: secAt(6, 0),
      snapshotAtSec: secAt(8, 0),
      stretches: PIECE_FIXTURE_STRETCHES,
    });

    expect(at800.title).toBe(DEFAULT_BLOCKED_ON_YOU_TITLE);
    expect(at800.waitingCount).toBe(2);
    expect(at800.answeredCount).toBe(1);
    expect(at800.stretches.map((s) => s.id)).toEqual([
      "open-long",
      "open-short",
      "fixed-early",
    ]);
    expect(at800.stretches[0]!.waitSec).toBe(45 * 60);
    expect(at800.stretches[0]!.waitText).toBe("45 min");
    expect(at800.stretches[1]!.waitSec).toBe(15 * 60);
    expect(at800.stretches[2]!.waitSec).toBe(15 * 60);
    expect(at800.activeWaitText).toBe("1 h");
    expect(at800.fixedWaitText).toBe("15 min");
    expect(at800.totalWaitText).toBe("1 h 15 min");
    expect(at800.longestActiveWaitText).toBe("45 min");

    // Advance snapshot by 30 minutes -> open stretches grow by 30 min each; fixed stretch stays 15 min
    const at830 = buildBlockedOnYouModel({
      windowStartSec: secAt(6, 0),
      snapshotAtSec: secAt(8, 30),
      stretches: PIECE_FIXTURE_STRETCHES,
    });
    expect(at830.stretches[0]!.waitSec).toBe(75 * 60);
    expect(at830.stretches[0]!.waitText).toBe("1 h 15 min");
    expect(at830.stretches[1]!.waitSec).toBe(45 * 60);
    expect(at830.stretches[2]!.waitSec).toBe(15 * 60);
    expect(at830.fixedWaitText).toBe("15 min");
    expect(at830.totalWaitText).toBe("2 h 15 min");

    // Chronological sort orders by askedAtSec ascending
    const chrono = buildBlockedOnYouModel({
      windowStartSec: secAt(6, 0),
      snapshotAtSec: secAt(8, 0),
      stretches: PIECE_FIXTURE_STRETCHES,
      sortOrder: "chronological",
    });
    expect(chrono.stretches.map((s) => s.id)).toEqual([
      "fixed-early",
      "open-long",
      "open-short",
    ]);

    expect(
      filterBlockedOnYouStretches(at800.stretches, "waiting").map((s) => s.id),
    ).toEqual(["open-long", "open-short"]);
    expect(
      filterBlockedOnYouStretches(at800.stretches, "answered").map((s) => s.id),
    ).toEqual(["fixed-early"]);
  });

  test("handles exact decimal timestamps, zero-length/widened bars, and empty states", () => {
    const exact = buildBlockedOnYouModel({
      windowStartSec: 0.1,
      snapshotAtSec: 100.1,
      stretches: [
        {
          id: "zero-wait",
          title: "Instant answer",
          prompt: "Answered immediately.",
          askedAtSec: 0.3,
          answeredAtSec: 0.3,
        },
        {
          id: "tiny-wait",
          title: "Short wait",
          prompt: "Answered after 0.2 s.",
          askedAtSec: 0.1,
          answeredAtSec: 0.3,
        },
      ],
    });
    const zeroRow = exact.stretches.find((s) => s.id === "zero-wait")!;
    const tinyRow = exact.stretches.find((s) => s.id === "tiny-wait")!;
    expect(zeroRow.waitSec).toBe(0);
    expect(zeroRow.isZeroLength).toBe(true);
    expect(zeroRow.resumedAtText).toBeNull();
    expect(tinyRow.waitSec).toBe(0.2);
    expect(tinyRow.isWidened).toBe(true);
    expect(tinyRow.barWidthPct).toBe(MIN_WAIT_BAR_WIDTH_PCT);
    expect(exact.hasWidenedBars).toBe(true);

    const empty = buildBlockedOnYouModel({
      snapshotAtSec: secAt(8, 0),
      stretches: [],
    });
    expect(empty.isEmpty).toBe(true);
    expect(empty.totalWaitSec).toBe(0);
    expect(formatWaitingBadgeText(0, 0)).toBe("No waits");
    expect(formatWaitingBadgeText(0, 2)).toBe("All answered");
    expect(formatWaitingBadgeText(2, 4)).toBe("2 waiting now");
    expect(formatWaitClock(secAt(25, 5, 30))).toBe("+1d 1:05:30 AM");
    expect(formatWaitDuration(secAt(1, 15))).toBe("1 h 15 min");
    for (const sample of [0, 45, 900, secAt(1, 15), secAt(25, 5, 30)]) {
      expect(formatWaitClock(sample)).toBe(formatAwayClock(sample));
      expect(formatWaitDuration(sample)).toBe(formatAwayDuration(sample));
    }
    expect(WAIT_RULE_TEXT).toContain("bars scale to the wider window");
  });

  test("validates props strictly and ignores unknown extra keys", () => {
    const validBase: BlockedOnYouProps = {
      snapshotAtSec: secAt(8, 0),
      stretches: PIECE_FIXTURE_STRETCHES,
    };
    expect(() =>
      validateBlockedOnYouProps({
        ...validBase,
        extraIgnored: 123,
      } as BlockedOnYouProps),
    ).not.toThrow();

    expect(() =>
      validateBlockedOnYouProps({
        snapshotAtSec: secAt(8, 0),
        windowStartSec: secAt(9, 0),
        stretches: [],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateBlockedOnYouProps({
        snapshotAtSec: secAt(8, 0),
        stretches: [
          {
            id: "bad-resume",
            title: "Unanswered with resume",
            prompt: "Missing answeredAtSec",
            askedAtSec: secAt(7, 0),
            resumedAtSec: secAt(7, 5),
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateBlockedOnYouProps({
        snapshotAtSec: secAt(8, 0),
        stretches: [
          {
            id: "bad-summary",
            title: "Unanswered with summary",
            prompt: "Missing answeredAtSec",
            askedAtSec: secAt(7, 0),
            answerSummary: "Should throw",
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateBlockedOnYouProps({
        snapshotAtSec: secAt(8, 0),
        stretches: [
          {
            id: "dup",
            title: "One",
            prompt: "P1",
            askedAtSec: secAt(7, 0),
          },
          {
            id: " dup ",
            title: "Two",
            prompt: "P2",
            askedAtSec: secAt(7, 10),
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateBlockedOnYouProps({
        snapshotAtSec: secAt(8, 0),
        stretches: [
          {
            id: "unsafe-text",
            title: "Bad\u202eText",
            prompt: "Prompt",
            askedAtSec: secAt(7, 0),
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateBlockedOnYouProps({
        snapshotAtSec: secAt(8, 0),
        stretches: [
          {
            id: "dup-opt",
            title: "Duplicate choice",
            prompt: "Prompt",
            askedAtSec: secAt(7, 0),
            answerOptions: ["Yes", " Yes "],
          },
        ],
      }),
    ).toThrow(TypeError);
  });

  test("renders expected static markup for piece and Orchard demo", () => {
    const pieceHtml = renderToStaticMarkup(
      React.createElement(BlockedOnYou, {
        snapshotAtSec: secAt(8, 0),
        stretches: [
          {
            id: "no-resume",
            title: "Answered without resume timestamp",
            prompt: "Confirm step",
            askedAtSec: secAt(7, 0),
            answeredAtSec: secAt(7, 10),
          },
        ],
      }),
    );
    expect(pieceHtml).toContain('data-piece="blocked-on-you"');
    expect(pieceHtml).toContain(WAIT_RULE_TEXT);
    expect(pieceHtml).toContain(RESUME_NOT_RECORDED_TEXT);

    const emptyHtml = renderToStaticMarkup(
      React.createElement(BlockedOnYou, {
        snapshotAtSec: secAt(8, 0),
        stretches: [],
      }),
    );
    expect(emptyHtml).toContain(EMPTY_STRETCHES_TITLE);

    const demoHtml = renderToStaticMarkup(
      React.createElement(T14BlockedOnYouApp),
    );
    expect(demoHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoHtml).toContain("Pick 390 px map label fallback");
  });
});

describe("blocked-on-you piece browser tests at 320, 390, and 1280", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceIndex = resolve(import.meta.dir, "index.tsx");
    const harnessCode = `
      import * as React from "react";
      import { flushSync } from "react-dom";
      import { createRoot } from "react-dom/client";
      import { BlockedOnYou } from ${JSON.stringify(pieceIndex)};

      const INITIAL_STRETCHES = [
        {
          id: "open-long",
          title: "Unbroken_blocked_on_you_narrow_title_token_0000000001",
          prompt: "Unbroken_blocked_on_you_prompt_token_00000000000001",
          askedAtSec: 26100,
          answeredAtSec: null,
          scope: "T14_scope_000001",
          actor: "Reviewer_000001",
          answerOptions: ["Approve wrap", "Hold"],
        },
        {
          id: "fixed-early",
          title: "Approve shade legend",
          prompt: "Pick legend palette.",
          askedAtSec: 22320,
          answeredAtSec: 23220,
          resumedAtSec: 23280,
          answerSummary: "High-contrast slate",
          scope: "T-14 · B1",
          actor: "Builder",
        },
      ];

      function Harness() {
        const [snapshotAtSec, setSnapshotAtSec] = React.useState(28800);
        const [stretches, setStretches] = React.useState(INITIAL_STRETCHES);

        return (
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                id="advance-15m"
                type="button"
                onClick={() => setSnapshotAtSec((s) => s + 900)}
              >
                +15 min
              </button>
            </div>
            <BlockedOnYou
              windowStartSec={21600}
              snapshotAtSec={snapshotAtSec}
              stretches={stretches}
              onAnswer={(stretch, choice) => {
                setStretches((prev) =>
                  prev.map((item) =>
                    item.id === stretch.id
                      ? {
                          ...item,
                          answeredAtSec: snapshotAtSec,
                          resumedAtSec: snapshotAtSec,
                          answerSummary: choice,
                        }
                      : item,
                  ),
                );
              }}
            />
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
      name: "blocked-on-you",
      title: "BlockedOnYou piece test",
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
    test(`grows open waits until answered, fixes them after answer, supports Escape/filter/touch targets with zero overflow at ${vp.name}`, async () => {
      await withPiecePage(fixture, vp, async (page: Page) => {
        await page.waitForFunction(
          () => document.documentElement.dataset.fixtureReady === "yes",
        );
        await page.waitForSelector('[data-piece="blocked-on-you"]');

        const initial = await page.evaluate(() => {
          const buttons = Array.from(
            document.querySelectorAll<HTMLButtonElement>(
              '[data-piece="blocked-on-you"] button',
            ),
          );
          const undersized = buttons
            .map((btn) => btn.getBoundingClientRect())
            .filter((r) => r.width < 44 || r.height < 44);
          return {
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            undersizedCount: undersized.length,
            storageCount: localStorage.length + sessionStorage.length,
            openDuration:
              document
                .querySelector('[data-stretch-duration="open-long"]')
                ?.textContent?.trim() ?? null,
            fixedDuration:
              document
                .querySelector('[data-stretch-duration="fixed-early"]')
                ?.textContent?.trim() ?? null,
          };
        });

        expect(initial.overflow).toBe(false);
        expect(initial.undersizedCount).toBe(0);
        expect(initial.storageCount).toBe(0);
        expect(initial.openDuration).toBe("45 min waiting");
        expect(initial.fixedDuration).toBe("15 min waited");

        // Advance +15 min: open stretch grows 45 -> 1 h; fixed stretch stays 15 min
        await page.locator("#advance-15m").click();
        expect(
          await page
            .locator('[data-stretch-duration="open-long"]')
            .textContent(),
        ).toBe("1 h waiting");
        expect(
          await page
            .locator('[data-stretch-duration="fixed-early"]')
            .textContent(),
        ).toBe("15 min waited");

        // Open Answer drawer, press Escape -> closes and restores focus to trigger
        const toggle = page.locator('button[data-answer-toggle="open-long"]');
        await toggle.focus();
        await page.keyboard.press("Enter");
        await page.waitForSelector('[data-answer-panel="open-long"]');
        await page
          .locator('button[data-answer-choice="Approve wrap"]')
          .focus();
        await page.keyboard.press("Escape");
        expect(
          await page.locator('[data-answer-panel="open-long"]').count(),
        ).toBe(0);
        expect(
          await page.evaluate(
            () =>
              (document.activeElement as HTMLElement | null)?.dataset
                .answerToggle ?? null,
          ),
        ).toBe("open-long");

        // Re-open Answer drawer and pick "Approve wrap" -> fixes wait at 1 h
        if (vp.hasTouch) {
          await toggle.tap();
          await page.locator('button[data-answer-choice="Approve wrap"]').tap();
        } else {
          await toggle.click();
          await page
            .locator('button[data-answer-choice="Approve wrap"]')
            .click();
        }
        expect(
          await page
            .locator('[data-stretch-duration="open-long"]')
            .textContent(),
        ).toBe("1 h waited");
        expect(
          await page.locator('[data-slot="wait-active-badge"]').textContent(),
        ).toBe("All answered");

        // Advance +15 min again -> newly answered stretch stays fixed at 1 h
        await page.locator("#advance-15m").click();
        expect(
          await page
            .locator('[data-stretch-duration="open-long"]')
            .textContent(),
        ).toBe("1 h waited");

        // Filter to Waiting -> shows honest empty waiting state with zero overflow
        await page.locator('button[data-wait-filter="waiting"]').click();
        expect(
          await page.locator('[data-slot="wait-empty-title"]').textContent(),
        ).toBe("Nothing waiting on you right now");
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth + 1,
          ),
        ).toBe(false);
      });
    });
  }
});

describe("standalone t14-blocked-on-you demo assets and browser tests", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-blocked-on-you",
  );
  const REQUIRED_ASSETS = [
    "index.html",
    "t14-blocked-on-you.THIRD-PARTY-NOTICES.txt",
    "t14-blocked-on-you.js",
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
    expect(T14_INITIAL_STRETCHES.length).toBe(4);
    expect(T14_INITIAL_SNAPSHOT_AT_SEC).toBe(secAt(8, 0));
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
        if (rel.includes(".."))
          return new Response("Forbidden", { status: 403 });
        const file = join(demoOutDir, rel);
        if (!existsSync(file))
          return new Response("Not Found", { status: 404 });
        return new Response(Bun.file(file), {
          headers: {
            "content-type": mime[extname(file)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  for (const vp of DEMO_VIEWPORTS) {
    test(`renders standalone Orchard demo cleanly, advances supplied time, answers locally, fixes waits, and resets at ${vp.name}`, async () => {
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
          () => document.documentElement.dataset.t14BlockedOnYouReady === "yes",
        );

        const readDemo = () =>
          page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-blocked-on-you-host",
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
            const durations: Record<string, string> = {};
            for (const el of shadow.querySelectorAll<HTMLElement>(
              "[data-stretch-duration]",
            )) {
              durations[el.dataset.stretchDuration!] =
                el.textContent?.trim() ?? "";
            }
            const fixedBarWidth =
              shadow
                .querySelector<HTMLElement>(
                  'li[data-stretch-id="t14-b1-palette"] [data-slot="wait-stretch-bar"]',
                )
                ?.getBoundingClientRect().width ?? 0;
            return {
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
              storageCount: localStorage.length + sessionStorage.length,
              undersizedCount: undersized.length,
              banner:
                shadow
                  .querySelector('[data-slot="practice-banner"]')
                  ?.textContent?.trim() ?? null,
              snapshotLine:
                shadow
                  .querySelector('[data-slot="practice-snapshot"]')
                  ?.textContent?.trim() ?? null,
              ruleNote:
                shadow
                  .querySelector('[data-slot="wait-rule-note"]')
                  ?.textContent?.trim() ?? null,
              practiceStatus:
                shadow
                  .querySelector('[data-slot="practice-live-status"]')
                  ?.textContent?.trim() ?? "",
              pieceStatus:
                shadow
                  .querySelector('[data-slot="wait-live-status"]')
                  ?.textContent?.trim() ?? "",
              activeBadge:
                shadow
                  .querySelector('[data-slot="wait-active-badge"]')
                  ?.textContent?.trim() ?? null,
              totalWait:
                shadow
                  .querySelector('[data-slot="wait-total-duration"]')
                  ?.textContent?.trim() ?? null,
              fixedBarWidth,
              durations,
            };
          });

        const first = await readDemo();
        expect(first.overflow).toBe(false);
        expect(first.storageCount).toBe(0);
        expect(first.undersizedCount).toBe(0);
        expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
        expect(first.snapshotLine).not.toContain("no live clock");
        expect(first.ruleNote).toBe(WAIT_RULE_TEXT);
        expect(first.activeBadge).toBe("2 waiting now");
        expect(first.durations["t14-v1-wrap"]).toBe("45 min waiting");
        expect(first.durations["t15-s6-export"]).toBe("18 min waiting");
        expect(first.durations["t14-b1-palette"]).toBe("15 min waited");
        expect(first.durations["t15-s2-axis"]).toBe("7 min waited");

        // Advance +10 min -> open waits grow; answered waits remain fixed
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>(
              'button[data-time-step="plus-10m"]',
            )!
            .click();
        });
        const after10m = await readDemo();
        expect(after10m.durations["t14-v1-wrap"]).toBe("55 min waiting");
        expect(after10m.durations["t15-s6-export"]).toBe("28 min waiting");
        expect(after10m.durations["t14-b1-palette"]).toBe("15 min waited");
        expect(after10m.durations["t15-s2-axis"]).toBe("7 min waited");
        expect(after10m.practiceStatus).toBe(
          "Advanced supplied snapshot by +10 min to 8:10 AM.",
        );
        expect(after10m.overflow).toBe(false);

        // Answer t14-v1-wrap locally at 8:10 AM -> fixes at 55 min with single piece status announcement
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>(
              'button[data-answer-toggle="t14-v1-wrap"]',
            )!
            .click();
        });
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>(
              'button[data-answer-stretch="t14-v1-wrap"][data-answer-choice="Wrap label under pin"]',
            )!
            .click();
        });
        const afterAnswer1 = await readDemo();
        expect(afterAnswer1.activeBadge).toBe("1 waiting now");
        expect(afterAnswer1.durations["t14-v1-wrap"]).toBe("55 min waited");
        expect(afterAnswer1.pieceStatus).toBe(
          "Answered Pick 390 px map label fallback with Wrap label under pin. Wait fixed at 55 min.",
        );
        expect(afterAnswer1.practiceStatus).toBe(
          "Advanced supplied snapshot by +10 min to 8:10 AM.",
        );

        // Advance +30 min -> answered t14-v1-wrap stays fixed at 55 min, open t15-s6-export grows to 58 min
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>(
              'button[data-time-step="plus-30m"]',
            )!
            .click();
        });
        const after30m = await readDemo();
        expect(after30m.durations["t14-v1-wrap"]).toBe("55 min waited");
        expect(after30m.durations["t15-s6-export"]).toBe("58 min waiting");

        // Answer remaining stretch t15-s6-export at 8:40 AM -> All answered, +1 h keeps total wait fixed while bars scale to wider window
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>(
              'button[data-answer-toggle="t15-s6-export"]',
            )!
            .click();
        });
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>(
              'button[data-answer-stretch="t15-s6-export"][data-answer-choice="Retry with 90 s timeout"]',
            )!
            .click();
        });
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>(
              'button[data-time-step="plus-1h"]',
            )!
            .click();
        });
        const afterAllAnswered = await readDemo();
        expect(afterAllAnswered.activeBadge).toBe("All answered");
        expect(afterAllAnswered.durations["t14-v1-wrap"]).toBe("55 min waited");
        expect(afterAllAnswered.durations["t15-s6-export"]).toBe(
          "58 min waited",
        );
        expect(afterAllAnswered.durations["t14-b1-palette"]).toBe(
          "15 min waited",
        );
        expect(afterAllAnswered.fixedBarWidth).toBeLessThan(
          first.fixedBarWidth,
        );
        expect(afterAllAnswered.totalWait).toContain("2 h 15 min");
        expect(afterAllAnswered.totalWait).toContain("(fixed)");
        expect(afterAllAnswered.overflow).toBe(false);

        // Reset practice -> back to initial 8:00 AM state with reset announcement
        await page.evaluate(() => {
          const shadow = document.getElementById(
            "t14-blocked-on-you-host",
          )!.shadowRoot!;
          shadow
            .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
            .click();
        });
        const afterReset = await readDemo();
        expect(afterReset.activeBadge).toBe("2 waiting now");
        expect(afterReset.durations["t14-v1-wrap"]).toBe("45 min waiting");
        expect(afterReset.durations["t15-s6-export"]).toBe("18 min waiting");
        expect(afterReset.practiceStatus).toBe(
          "Reset practice snapshot to 8:00 AM.",
        );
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
    });
  }
});
