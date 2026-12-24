import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  formatMemberStatusLine,
  type AgentCrewLead,
  type AgentCrewMember,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "../../..");

const T15_LEAD_FIXTURE: AgentCrewLead = {
  id: "t-15-lead",
  label: "T-15 crew lead",
  role: "Lead",
  status: "running",
  runCount: 6,
  costLabel: "$3.60",
};

const T15_MEMBERS_FIXTURE: AgentCrewMember[] = [
  { id: "s1", label: "S1", role: "Schema check", status: "done", attempt: 1, output: "Schema matched 14 fields." },
  { id: "s2", label: "S2", role: "Fixture lint", status: "done", attempt: 1, output: "Zero lint issues." },
  { id: "s3", label: "S3", role: "Snapshot diff", status: "done", attempt: 1, output: "2 snapshots updated." },
  { id: "s4", label: "S4", role: "Typecheck", status: "done", attempt: 1, output: "Typecheck clean." },
  {
    id: "s5",
    label: "S5",
    role: "Test runner",
    status: "running",
    attempt: 2,
    currentStep: "run_tests",
    outputNote: "Output not kept",
  },
  { id: "s6", label: "S6", role: "Bundle verify", status: "failed", attempt: 1, output: "Asset check exited 1." },
];

const ALT_CREW_FIXTURE: { lead: AgentCrewLead; members: AgentCrewMember[] } = {
  lead: { id: "w-9-lead", label: "W-9 lead", role: "Lead", status: "done", runCount: 2, costLabel: "$1.10" },
  members: [
    {
      id: "a1",
      label: "A1",
      status: "done",
      attempt: 1,
      elapsed: "42s",
      costLabel: "$0.45",
      output: "All checks passed.",
    },
    { id: "a2", label: "A2", status: "queued" },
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
    <title>AgentCrew interaction fixture</title>
    <link rel="stylesheet" href="/styles.css" />
    <style>
      body { margin: 0; padding: 12px; font-family: ui-sans-serif, system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }
    </style>
  </head>
  <body>
    <main>
      <button id="before-crew" type="button">Before crew</button>
      <div id="crew-host"></div>
      <button id="after-crew" type="button">After crew</button>
    </main>
    <script type="module" src="/harness.js"></script>
  </body>
</html>`;

describe("agent-crew pure helpers", () => {
  test("formats status line from status, attempt, and current step", () => {
    expect(
      formatMemberStatusLine({ status: "running", attempt: 2, currentStep: "run_tests" }),
    ).toBe("Running · attempt 2 · current step run_tests");
    expect(formatMemberStatusLine({ status: "done" })).toBe("Done");
    expect(formatMemberStatusLine({ status: "failed", attempt: 1 })).toBe("Failed · attempt 1");
  });
});

describe("agent-crew browser interactions", () => {
  let browser: Browser;
  let tempDir: string;
  let harnessJs: string;
  let compiledCss: string;

  beforeAll(async () => {
    const cacheRoot = join(REPO_ROOT, "node_modules/.cache");
    mkdirSync(cacheRoot, { recursive: true });
    tempDir = mkdtempSync(join(cacheRoot, "cc-ui-agent-crew-"));
    const entryPath = join(tempDir, "harness.tsx");
    writeFileSync(
      entryPath,
      `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentCrew,
  type AgentCrewLead,
  type AgentCrewMember,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_LEAD: AgentCrewLead = ${JSON.stringify(T15_LEAD_FIXTURE)};
const DEFAULT_MEMBERS: AgentCrewMember[] = ${JSON.stringify(T15_MEMBERS_FIXTURE)};
const host = document.getElementById("crew-host")!;
const root = createRoot(host);
const events: Array<string | null> = [];

function renderCrew(
  lead: AgentCrewLead | undefined,
  members: AgentCrewMember[],
  title = "T-15 crew",
) {
  flushSync(() => {
    root.render(
      <AgentCrew
        key={title}
        title={title}
        lead={lead}
        members={members}
        onSelectedIdChange={(id) => {
          events.push(id);
        }}
      />,
    );
  });
}

renderCrew(DEFAULT_LEAD, DEFAULT_MEMBERS);
(window as unknown as {
  __agentCrewFixture: { renderCrew: typeof renderCrew; events: typeof events };
}).__agentCrewFixture = { renderCrew, events };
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
      `inspects S5 via Tab+Enter and tap with attempt 2 status and no elapsed or charge (${viewport.name})`,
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
            const s5Btn = document.querySelector<HTMLButtonElement>('button[data-agent-crew-member="s5"]')!;
            const memberStatuses = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="agent-crew-member"]'),
            ).map((li) => ({
              id: li.getAttribute("data-member-id"),
              status: li.querySelector('[data-slot="agent-crew-member-status"]')?.textContent?.trim(),
              expanded: li.querySelector('button[data-slot="collapsible-trigger"]')?.getAttribute("aria-expanded"),
            }));
            return {
              hasCollapsibles: document.querySelectorAll('[data-slot="collapsible"]').length === 6,
              hasTriggers: document.querySelectorAll('button[data-slot="collapsible-trigger"]').length === 6,
              leadLabel: document.querySelector('[data-slot="agent-crew-lead-label"]')?.textContent?.trim(),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              s5UnfocusedShadow: getComputedStyle(s5Btn).boxShadow,
              memberStatuses,
              hasDetailOpen: document.querySelector('[data-slot="agent-crew-detail"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasCollapsibles).toBe(true);
          expect(initial.hasTriggers).toBe(true);
          expect(initial.leadLabel).toBe("T-15 crew lead");
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.memberStatuses).toEqual([
            { id: "s1", status: "Done", expanded: "false" },
            { id: "s2", status: "Done", expanded: "false" },
            { id: "s3", status: "Done", expanded: "false" },
            { id: "s4", status: "Done", expanded: "false" },
            { id: "s5", status: "Running", expanded: "false" },
            { id: "s6", status: "Failed", expanded: "false" },
          ]);
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.overflow).toBe(false);

          // Keyboard Tab+Enter to S5
          await page.locator("#before-crew").focus();
          for (let i = 0; i < 5; i += 1) {
            await page.keyboard.press("Tab");
          }
          await page.waitForFunction((unfocusedShadow: string) => {
            const el = document.querySelector<HTMLButtonElement>('button[data-agent-crew-member="s5"]');
            return Boolean(el && document.activeElement === el && getComputedStyle(el).boxShadow !== unfocusedShadow);
          }, initial.s5UnfocusedShadow);

          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "true",
          );

          const s5AfterEnter = await page.evaluate(() => {
            const li = document.querySelector<HTMLElement>('[data-member-id="s5"]')!;
            const trigger = li.querySelector<HTMLButtonElement>('button[data-agent-crew-member="s5"]')!;
            const content = li.querySelector<HTMLElement>('[data-slot="collapsible-content"]')!;
            const detail = li.querySelector<HTMLElement>('[data-slot="agent-crew-detail"]')!;
            return {
              activeMember: document.activeElement?.getAttribute("data-agent-crew-member"),
              expanded: trigger.getAttribute("aria-expanded"),
              controls: trigger.getAttribute("aria-controls"),
              contentId: content.id,
              statusLine: detail.querySelector('[data-slot="agent-crew-status-line"]')?.textContent?.trim(),
              outputText: detail.querySelector('[data-slot="agent-crew-output"]')?.textContent?.trim(),
              detailText: detail.textContent?.trim() ?? "",
              hasDetailsList: detail.querySelector('[data-slot="agent-crew-details"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(s5AfterEnter.activeMember).toBe("s5");
          expect(s5AfterEnter.expanded).toBe("true");
          expect(s5AfterEnter.controls).toBe(s5AfterEnter.contentId);
          expect(s5AfterEnter.statusLine).toBe("Running · attempt 2 · current step run_tests");
          expect(s5AfterEnter.outputText).toBe("Output not kept");
          expect(s5AfterEnter.hasDetailsList).toBe(false);
          expect(s5AfterEnter.detailText).not.toContain("$");
          expect(s5AfterEnter.detailText.toLowerCase()).not.toContain("elapsed");
          expect(s5AfterEnter.detailText.toLowerCase()).not.toContain("estimate");
          expect(s5AfterEnter.detailText.toLowerCase()).not.toContain("cost");
          expect(s5AfterEnter.detailText).not.toMatch(/\b\d+\s*(ms|s|sec|min|m|h)\b/i);
          expect(s5AfterEnter.overflow).toBe(false);

          // Enter again closes S5 while keeping focus on S5
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "false",
          );
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-crew-member")),
          ).toBe("s5");

          // Pointer tap on S5 opens same attempt 2 details
          await press('button[data-agent-crew-member="s5"]');
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "true",
          );
          const s5AfterTap = await page.evaluate(() => {
            const detail = document.querySelector<HTMLElement>('[data-member-id="s5"] [data-slot="agent-crew-detail"]')!;
            return {
              statusLine: detail.querySelector('[data-slot="agent-crew-status-line"]')?.textContent?.trim(),
              outputText: detail.querySelector('[data-slot="agent-crew-output"]')?.textContent?.trim(),
              detailText: detail.textContent?.trim() ?? "",
            };
          });
          expect(s5AfterTap.statusLine).toBe("Running · attempt 2 · current step run_tests");
          expect(s5AfterTap.outputText).toBe("Output not kept");
          expect(s5AfterTap.detailText).not.toContain("$");

          // Pointer tap on S6 switches open detail to failed worker S6
          await press('button[data-agent-crew-member="s6"]');
          await page.waitForFunction(
            () =>
              document.querySelector('button[data-agent-crew-member="s6"]')?.getAttribute("aria-expanded") === "true" &&
              document.querySelector('button[data-agent-crew-member="s5"]')?.getAttribute("aria-expanded") === "false",
          );
          const s6Detail = await page.evaluate(() =>
            document
              .querySelector('[data-member-id="s6"] [data-slot="agent-crew-detail"]')
              ?.textContent?.trim(),
          );
          expect(s6Detail).toContain("Failed · attempt 1");
          expect(s6Detail).toContain("Asset check exited 1.");

          // Props-driven check: swap to a different crew with explicit elapsed/cost on A1
          await page.evaluate((alt: { lead: AgentCrewLead; members: AgentCrewMember[] }) => {
            const fx = (window as unknown as {
              __agentCrewFixture: {
                renderCrew: (lead: AgentCrewLead | undefined, members: AgentCrewMember[], title?: string) => void;
              };
            }).__agentCrewFixture;
            fx.renderCrew(alt.lead, alt.members, "Other crew");
          }, ALT_CREW_FIXTURE);

          await press('button[data-agent-crew-member="a1"]');
          await page.waitForFunction(
            () => document.querySelector('button[data-agent-crew-member="a1"]')?.getAttribute("aria-expanded") === "true",
          );

          const altText = await page.evaluate(() => document.getElementById("crew-host")?.textContent ?? "");
          expect(altText).toContain("W-9 lead");
          expect(altText).toContain("Elapsed");
          expect(altText).toContain("42s");
          expect(altText).toContain("Cost");
          expect(altText).toContain("$0.45");
          expect(altText).not.toContain("T-15");
          expect(altText).not.toContain("run_tests");
          expect(altText).not.toContain("Output not kept");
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
