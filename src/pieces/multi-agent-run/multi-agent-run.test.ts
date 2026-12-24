import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  clampVisibleCount,
  formatRunProgress,
  resolveLeadStatus,
  type MultiAgentRunEvent,
  type MultiAgentRunLead,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "../../..");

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

function startFixtureServer(html: string, js: string, css: string) {
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      if (pathname === "/" || pathname === "/index.html") {
        return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      if (pathname === "/harness.js") {
        return new Response(js, { headers: { "content-type": "text/javascript; charset=utf-8" } });
      }
      if (pathname === "/styles.css") {
        return new Response(css, { headers: { "content-type": "text/css; charset=utf-8" } });
      }
      if (pathname === "/favicon.ico") {
        return new Response(null, { status: 204 });
      }
      return new Response("Not Found", { status: 404 });
    },
  });
}

const PAGE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>MultiAgentRun interaction fixture</title>
    <link rel="stylesheet" href="/styles.css" />
    <style>
      body { margin: 0; padding: 12px; font-family: ui-sans-serif, system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }
      .spacer-top { height: 160px; }
      .spacer-bottom { height: 900px; }
    </style>
  </head>
  <body>
    <main>
      <div class="spacer-top" aria-hidden="true"></div>
      <button id="before-run" type="button">Before run</button>
      <div id="run-host"></div>
      <button id="after-run" type="button">After run</button>
      <div class="spacer-bottom" aria-hidden="true"></div>
    </main>
    <script type="module" src="/harness.js"></script>
  </body>
</html>`;

describe("multi-agent-run pure helpers", () => {
  test("clamps counts, formats progress, and resolves lead status from visible events", () => {
    expect(clampVisibleCount(-2, 6)).toBe(0);
    expect(clampVisibleCount(9, 6)).toBe(6);
    expect(clampVisibleCount(Number.NaN, 6)).toBe(6);
    expect(formatRunProgress(5, 6)).toBe("5 of 6 events");
    expect(formatRunProgress(1, 1)).toBe("1 of 1 event");
    expect(resolveLeadStatus(GREENHOUSE_LEADS[0]!, GREENHOUSE_EVENTS.slice(0, 5))).toEqual({
      status: "running",
      statusLabel: undefined,
    });
    expect(resolveLeadStatus(GREENHOUSE_LEADS[0]!, GREENHOUSE_EVENTS)).toEqual({
      status: "done",
      statusLabel: undefined,
    });
  });
});

describe("multi-agent-run browser interactions", () => {
  let browser: Browser;
  let tempDir: string;
  let harnessJs: string;
  let compiledCss: string;

  beforeAll(async () => {
    const cacheRoot = join(REPO_ROOT, "node_modules/.cache");
    mkdirSync(cacheRoot, { recursive: true });
    tempDir = mkdtempSync(join(cacheRoot, "cc-ui-multi-agent-run-"));
    const entryPath = join(tempDir, "harness.tsx");
    writeFileSync(
      entryPath,
      `import * as React from "react";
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
const stepLog: Array<{ visibleCount: number; appendedId: string | null }> = [];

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
        onVisibleCountChange={(visibleCount, appended) => {
          stepLog.push({ visibleCount, appendedId: appended?.id ?? null });
        }}
      />,
    );
  });
}

renderRun(DEFAULT_LEADS, DEFAULT_EVENTS, 5);
(window as unknown as {
  __multiAgentRunFixture: { renderRun: typeof renderRun; stepLog: typeof stepLog };
}).__multiAgentRunFixture = { renderRun, stepLog };
document.documentElement.dataset.fixtureReady = "yes";
`,
    );

    const built = await Bun.build({
      entrypoints: [entryPath],
      target: "browser",
      format: "esm",
      minify: false,
    });
    if (!built.success) {
      throw new Error(built.logs.map((l) => String(l)).join("\n"));
    }
    harnessJs = await built.outputs[0]!.text();

    const cssInPath = join(tempDir, "input.css");
    writeFileSync(
      cssInPath,
      `@import ${JSON.stringify(resolve(REPO_ROOT, "src/shadcn/styles.css"))};
@source ${JSON.stringify(import.meta.dir)};
`,
    );
    const tw = Bun.spawnSync(
      [resolve(REPO_ROOT, "node_modules/.bin/tailwindcss"), "-i", cssInPath, "--minify"],
      { cwd: REPO_ROOT, stdout: "pipe", stderr: "pipe" },
    );
    if (tw.exitCode !== 0) {
      throw new Error(new TextDecoder().decode(tw.stderr));
    }
    compiledCss = new TextDecoder().decode(tw.stdout);

    browser = await getBrowser();
  }, 45_000);

  afterAll(() => {
    if (tempDir) rmSync(tempDir, { recursive: true, force: true });
  });

  for (const viewport of [
    { name: "phone-390", width: 390, height: 844, hasTouch: true },
    { name: "desktop-1280", width: 1280, height: 900, hasTouch: false },
  ]) {
    test(
      `appends T-14 review V2 at 6:53 AM below existing entries without scroll jump or focus loss (${viewport.name})`,
      async () => {
        const server = startFixtureServer(PAGE_HTML, harnessJs, compiledCss);
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          hasTouch: viewport.hasTouch,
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
          await page.waitForFunction(() => document.documentElement.dataset.fixtureReady === "yes");

          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }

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
            await page.locator('button[data-multi-agent-run-reset]').tap();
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
