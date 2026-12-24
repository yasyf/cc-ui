import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  formatGroupHeading,
  formatWorkerHeadline,
  summarizeGroupStatuses,
  type AgentGroupWorker,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "../../..");

const T15_WORKERS_FIXTURE: AgentGroupWorker[] = [
  { id: "s1", label: "S1", status: "done", headline: "Completed Bay A temperature section" },
  { id: "s2", label: "S2", status: "done", headline: "Completed Bay B humidity section" },
  { id: "s3", label: "S3", status: "done", headline: "Completed vent airflow section" },
  { id: "s4", label: "S4", status: "done", headline: "Completed shade-cloth daylight section" },
  { id: "s5", label: "S5", status: "running", attempt: 2, currentStep: "run_tests" },
  {
    id: "s6",
    label: "S6",
    status: "failed",
    headline: "Bay C export check failed",
    timestamp: "3:40 AM",
  },
];

const ALT_GROUP_FIXTURE: {
  id: string;
  label: string;
  summary: string;
  workers: AgentGroupWorker[];
} = {
  id: "t-14",
  label: "T-14",
  summary: "Map label fix",
  workers: [
    { id: "m1", label: "M1", status: "done", headline: "Updated aisle padding rules" },
    { id: "m2", label: "M2", status: "done", headline: "Verified 390px label clearance" },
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
    <title>AgentGroup interaction fixture</title>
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
      <button id="before-group" type="button">Before group</button>
      <div id="group-host"></div>
      <button id="after-group" type="button">After group</button>
      <div class="spacer-bottom" aria-hidden="true"></div>
    </main>
    <script type="module" src="/harness.js"></script>
  </body>
</html>`;

describe("agent-group pure helpers", () => {
  test("formats group heading, worker headline, and status rollup", () => {
    expect(formatGroupHeading("T-15", 6)).toBe("T-15 · 6 workers");
    expect(formatGroupHeading("T-14", 1)).toBe("T-14 · 1 worker");
    expect(formatGroupHeading("T-16", 0)).toBe("T-16 · 0 workers");
    expect(formatWorkerHeadline({ attempt: 2, currentStep: "run_tests" })).toBe(
      "Attempt 2 · run_tests",
    );
    expect(
      formatWorkerHeadline({
        headline: "Completed Bay A temperature section",
        attempt: 1,
      }),
    ).toBe("Completed Bay A temperature section");
    expect(summarizeGroupStatuses(T15_WORKERS_FIXTURE)).toBe("4 done · 1 running · 1 failed");
  });
});

describe("agent-group browser interactions", () => {
  let browser: Browser;
  let tempDir: string;
  let harnessJs: string;
  let compiledCss: string;

  beforeAll(async () => {
    const cacheRoot = join(REPO_ROOT, "node_modules/.cache");
    mkdirSync(cacheRoot, { recursive: true });
    tempDir = mkdtempSync(join(cacheRoot, "cc-ui-agent-group-"));
    const entryPath = join(tempDir, "harness.tsx");
    writeFileSync(
      entryPath,
      `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { AgentGroup, type AgentGroupWorker } from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_WORKERS: AgentGroupWorker[] = ${JSON.stringify(T15_WORKERS_FIXTURE)};
const host = document.getElementById("group-host")!;
const root = createRoot(host);
const events: boolean[] = [];

function renderGroup(
  id: string,
  label: string,
  summary: string,
  workers: AgentGroupWorker[],
  title = "Greenhouse worker group",
) {
  flushSync(() => {
    root.render(
      <AgentGroup
        key={id}
        id={id}
        title={title}
        label={label}
        summary={summary}
        workers={workers}
        onOpenChange={(open) => {
          events.push(open);
        }}
      />,
    );
  });
}

renderGroup("t-15", "T-15", "Chart comparison", DEFAULT_WORKERS);
(window as unknown as {
  __agentGroupFixture: { renderGroup: typeof renderGroup; events: typeof events };
}).__agentGroupFixture = { renderGroup, events };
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
      `opens T-15 · 6 workers to show S1–S6 one-line headline briefs cleanly (${viewport.name})`,
      async () => {
        const server = startFixtureServer(PAGE_HTML, harnessJs, compiledCss);
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          hasTouch: viewport.hasTouch,
        });
        const page = await context.newPage();
        const press = (selector: string) =>
          viewport.hasTouch ? page.locator(selector).tap() : page.locator(selector).click();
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
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-group-trigger]',
            )!;
            return {
              hasCollapsible: document.querySelectorAll('[data-slot="collapsible"]').length === 1,
              hasTrigger:
                document.querySelectorAll('button[data-slot="collapsible-trigger"]').length === 1,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              triggerUnfocusedShadow: getComputedStyle(trigger).boxShadow,
              heading: trigger.querySelector('[data-slot="agent-group-heading"]')?.textContent?.trim(),
              summary: trigger.querySelector('[data-slot="agent-group-summary"]')?.textContent?.trim(),
              rollup: trigger.querySelector('[data-slot="agent-group-rollup"]')?.textContent?.trim(),
              expanded: trigger.getAttribute("aria-expanded"),
              workerCount: document.querySelectorAll('[data-slot="agent-group-worker"]').length,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasCollapsible).toBe(true);
          expect(initial.hasTrigger).toBe(true);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.heading).toBe("T-15 · 6 workers");
          expect(initial.summary).toBe("Chart comparison");
          expect(initial.rollup).toBe("4 done · 1 running · 1 failed");
          expect(initial.expanded).toBe("false");
          expect(initial.workerCount).toBe(0);
          expect(initial.overflow).toBe(false);

          await page.evaluate(() => {
            window.scrollTo(0, 120);
          });

          if (!viewport.hasTouch) {
            await page.locator("#before-group").focus();
            await page.keyboard.press("Tab");
            await page.waitForFunction((unfocusedShadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                'button[data-agent-group-trigger]',
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  getComputedStyle(el).boxShadow !== unfocusedShadow,
              );
            }, initial.triggerUnfocusedShadow);
          }

          const beforeScrollY = await page.evaluate(() => window.scrollY);
          expect(beforeScrollY).toBeGreaterThanOrEqual(100);

          if (viewport.hasTouch) {
            await page.locator('button[data-agent-group-trigger]').tap();
          } else {
            await page.keyboard.press("Enter");
          }

          await page.waitForFunction(
            () =>
              document
                .querySelector('button[data-agent-group-trigger]')
                ?.getAttribute("aria-expanded") === "true",
          );

          const opened = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-agent-group-trigger]',
            )!;
            const content = document.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
            const workers = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="agent-group-worker"]'),
            ).map((li) => ({
              id: li.getAttribute("data-worker-id"),
              label: li.querySelector('[data-slot="agent-group-worker-label"]')?.textContent?.trim(),
              headline: li
                .querySelector('[data-slot="agent-group-worker-headline"]')
                ?.textContent?.trim(),
              time: li.querySelector('[data-slot="agent-group-worker-time"]')?.textContent?.trim() ?? null,
              status: li.querySelector('[data-slot="agent-group-worker-status"]')?.textContent?.trim(),
            }));
            const listText = content.textContent ?? "";
            return {
              controls: trigger.getAttribute("aria-controls"),
              contentId: content.id,
              triggerFocused: document.activeElement === trigger,
              scrollY: window.scrollY,
              workers,
              listText,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(opened.controls).toBe(opened.contentId);
          expect(Math.abs(opened.scrollY - beforeScrollY)).toBeLessThanOrEqual(1);
          if (!viewport.hasTouch) {
            expect(opened.triggerFocused).toBe(true);
          }
          expect(opened.workers).toEqual([
            {
              id: "s1",
              label: "S1",
              headline: "Completed Bay A temperature section",
              time: null,
              status: "Done",
            },
            {
              id: "s2",
              label: "S2",
              headline: "Completed Bay B humidity section",
              time: null,
              status: "Done",
            },
            {
              id: "s3",
              label: "S3",
              headline: "Completed vent airflow section",
              time: null,
              status: "Done",
            },
            {
              id: "s4",
              label: "S4",
              headline: "Completed shade-cloth daylight section",
              time: null,
              status: "Done",
            },
            {
              id: "s5",
              label: "S5",
              headline: "Attempt 2 · run_tests",
              time: null,
              status: "Running",
            },
            {
              id: "s6",
              label: "S6",
              headline: "Bay C export check failed",
              time: "3:40 AM",
              status: "Failed",
            },
          ]);
          expect(opened.listText.toLowerCase()).not.toContain("assistant:");
          expect(opened.listText.toLowerCase()).not.toContain("user:");
          expect(opened.overflow).toBe(false);

          // Close again keeping focus and scroll position stable
          if (viewport.hasTouch) {
            await page.locator('button[data-agent-group-trigger]').tap();
          } else {
            await page.keyboard.press("Enter");
          }
          await page.waitForFunction(
            () =>
              document
                .querySelector('button[data-agent-group-trigger]')
                ?.getAttribute("aria-expanded") === "false",
          );

          const closed = await page.evaluate(() => ({
            workerCount: document.querySelectorAll('[data-slot="agent-group-worker"]').length,
            triggerFocused:
              document.activeElement === document.querySelector('button[data-agent-group-trigger]'),
            scrollY: window.scrollY,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          }));
          expect(closed.workerCount).toBe(0);
          expect(Math.abs(closed.scrollY - beforeScrollY)).toBeLessThanOrEqual(1);
          if (!viewport.hasTouch) {
            expect(closed.triggerFocused).toBe(true);
          }
          expect(closed.overflow).toBe(false);

          // Props-driven swap check
          await page.evaluate(
            (alt: { id: string; label: string; summary: string; workers: AgentGroupWorker[] }) => {
              const fx = (window as unknown as {
                __agentGroupFixture: {
                  renderGroup: (
                    id: string,
                    label: string,
                    summary: string,
                    workers: AgentGroupWorker[],
                    title?: string,
                  ) => void;
                };
              }).__agentGroupFixture;
              fx.renderGroup(alt.id, alt.label, alt.summary, alt.workers, "Other worker group");
            },
            ALT_GROUP_FIXTURE,
          );

          await press('button[data-agent-group-trigger]');
          await page.waitForFunction(
            () =>
              document
                .querySelector('button[data-agent-group-trigger]')
                ?.getAttribute("aria-expanded") === "true",
          );

          const altText = await page.evaluate(
            () => document.getElementById("group-host")?.textContent ?? "",
          );
          expect(altText).toContain("T-14 · 2 workers");
          expect(altText).toContain("Map label fix");
          expect(altText).toContain("Updated aisle padding rules");
          expect(altText).toContain("Verified 390px label clearance");
          expect(altText).not.toContain("T-15");
          expect(altText).not.toContain("run_tests");
          expect(altText).not.toContain("3:40 AM");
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
