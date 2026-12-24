import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  collectBranchIds,
  flattenVisibleNodes,
  formatNodeMetrics,
  type AgentTreeNode,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "../../..");

const COORDINATOR_TREE_FIXTURE: AgentTreeNode[] = [
  {
    id: "coordinator",
    label: "Coordinator",
    role: "Drive lead",
    status: "running",
    runCount: 11,
    costLabel: "$8.88",
    children: [
      {
        id: "t-14",
        label: "T-14",
        role: "Fixture sync",
        status: "done",
        runCount: 5,
        costLabel: "$5.28",
        children: [
          { id: "t-14-r4", label: "T-14 run 4", status: "done", costLabel: "$2.40" },
          { id: "t-14-r5", label: "T-14 run 5", status: "done", costLabel: "$2.88" },
        ],
      },
      {
        id: "t-15",
        label: "T-15",
        role: "Test suite",
        status: "running",
        runCount: 6,
        costLabel: "$3.60",
        children: [
          { id: "t-15-s5", label: "T-15 S5", status: "running" },
          { id: "t-15-s6", label: "T-15 S6", status: "failed" },
        ],
      },
    ],
  },
];

const ALT_TREE_FIXTURE: AgentTreeNode[] = [
  {
    id: "dispatcher",
    label: "Dispatcher",
    status: "idle",
    runCount: 2,
    costLabel: "$1.10",
    children: [
      { id: "w-9", label: "W-9", status: "done", runCount: 2, costLabel: "$1.10" },
    ],
  },
];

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
    <title>AgentTree interaction fixture</title>
    <link rel="stylesheet" href="/styles.css" />
    <style>
      body { margin: 0; padding: 12px; font-family: ui-sans-serif, system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }
    </style>
  </head>
  <body>
    <main>
      <button id="before-tree" type="button">Before tree</button>
      <div id="tree-host"></div>
      <button id="after-tree" type="button">After tree</button>
    </main>
    <script type="module" src="/harness.js"></script>
  </body>
</html>`;

describe("agent-tree pure helpers", () => {
  test("collects branch ids, flattens visible nodes, and formats run count and cost", () => {
    expect(collectBranchIds(COORDINATOR_TREE_FIXTURE)).toEqual(["coordinator", "t-14", "t-15"]);
    expect(
      flattenVisibleNodes(COORDINATOR_TREE_FIXTURE, new Set(["coordinator"])).map((n) => n.node.id),
    ).toEqual(["coordinator", "t-14", "t-15"]);
    expect(formatNodeMetrics({ runCount: 5, costLabel: "$5.28" })).toBe("5 runs · $5.28");
    expect(formatNodeMetrics({ runCount: 1, costLabel: "$0.90" })).toBe("1 run · $0.90");
    expect(formatNodeMetrics({})).toBe("");
  });
});

describe("agent-tree browser interactions", () => {
  let browser: Browser;
  let tempDir: string;
  let harnessJs: string;
  let compiledCss: string;

  beforeAll(async () => {
    const cacheRoot = join(REPO_ROOT, "node_modules/.cache");
    mkdirSync(cacheRoot, { recursive: true });
    tempDir = mkdtempSync(join(cacheRoot, "cc-ui-agent-tree-"));
    const entryPath = join(tempDir, "harness.tsx");
    writeFileSync(
      entryPath,
      `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { AgentTree, type AgentTreeNode } from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_NODES: AgentTreeNode[] = ${JSON.stringify(COORDINATOR_TREE_FIXTURE)};
const host = document.getElementById("tree-host")!;
const root = createRoot(host);
const events: Array<{ changedId: string; expanded: boolean }> = [];

function renderTree(nodes: AgentTreeNode[], title = "Agent tree") {
  flushSync(() => {
    root.render(
      <AgentTree
        key={title}
        title={title}
        nodes={nodes}
        onExpandedChange={(_ids, changedId, expanded) => {
          events.push({ changedId, expanded });
        }}
      />,
    );
  });
}

renderTree(DEFAULT_NODES);
(window as unknown as {
  __agentTreeFixture: { renderTree: typeof renderTree; events: typeof events };
}).__agentTreeFixture = { renderTree, events };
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
      `collapses via tap fold and Left key while keeping count and cost visible (${viewport.name})`,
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
            const t14 = document.querySelector<HTMLElement>('button[data-agent-tree-node="t-14"]')!;
            const t15 = document.querySelector<HTMLElement>('button[data-agent-tree-node="t-15"]')!;
            const coord = document.querySelector<HTMLElement>('button[data-agent-tree-node="coordinator"]')!;
            return {
              hasCollapsible: document.querySelectorAll('[data-slot="collapsible"]').length === 3,
              hasTriggers: document.querySelectorAll('button[data-slot="collapsible-trigger"]').length === 3,
              hasButtons: document.querySelectorAll('button[data-slot="button"]').length >= 3,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              coordUnfocusedShadow: getComputedStyle(coord).boxShadow,
              t14Metrics: t14.querySelector('[data-slot="agent-tree-metrics"]')?.textContent?.trim(),
              t15Metrics: t15.querySelector('[data-slot="agent-tree-metrics"]')?.textContent?.trim(),
              hasT14Children: document.querySelector('[data-node-id="t-14-r4"]') !== null,
              hasT15Children: document.querySelector('[data-node-id="t-15-s5"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasCollapsible).toBe(true);
          expect(initial.hasTriggers).toBe(true);
          expect(initial.hasButtons).toBe(true);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.t14Metrics).toBe("5 runs · $5.28");
          expect(initial.t15Metrics).toBe("6 runs · $3.60");
          expect(initial.hasT14Children).toBe(true);
          expect(initial.hasT15Children).toBe(true);
          expect(initial.overflow).toBe(false);

          // Tap fold on T-14 collapses its children while count and cost stay visible
          await press('button[data-agent-tree-fold="t-14"]');
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterTapFold = await page.evaluate(() => {
            const t14Item = document.querySelector<HTMLElement>('[data-node-id="t-14"]')!;
            const t14MetricsEl = t14Item.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = t14MetricsEl.getBoundingClientRect();
            return {
              expanded: t14Item.getAttribute("aria-expanded"),
              metricsText: t14MetricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              childPresent: document.querySelector('[data-node-id="t-14-r4"]') !== null,
              t15StillOpen: document.querySelector('[data-node-id="t-15-s5"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterTapFold.expanded).toBe("false");
          expect(afterTapFold.metricsText).toBe("5 runs · $5.28");
          expect(afterTapFold.metricsVisible).toBe(true);
          expect(afterTapFold.childPresent).toBe(false);
          expect(afterTapFold.t15StillOpen).toBe(true);
          expect(afterTapFold.overflow).toBe(false);

          // Re-expand T-14 via fold tap
          await press('button[data-agent-tree-fold="t-14"]');
          await page.waitForFunction(() => document.querySelector('[data-node-id="t-14-r4"]') !== null);

          // Keyboard: Tab into Coordinator, ArrowDown to T-14, ArrowLeft to collapse
          await page.locator("#before-tree").focus();
          await page.keyboard.press("Tab");
          await page.waitForFunction((unfocusedShadow: string) => {
            const el = document.querySelector<HTMLButtonElement>('button[data-agent-tree-node="coordinator"]');
            return Boolean(el && document.activeElement === el && getComputedStyle(el).boxShadow !== unfocusedShadow);
          }, initial.coordUnfocusedShadow);

          await page.keyboard.press("ArrowDown");
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
          ).toBe("t-14");

          await page.keyboard.press("ArrowLeft");
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterLeftT14 = await page.evaluate(() => {
            const t14Item = document.querySelector<HTMLElement>('[data-node-id="t-14"]')!;
            const metricsEl = t14Item.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = metricsEl.getBoundingClientRect();
            return {
              activeNode: document.activeElement?.getAttribute("data-agent-tree-node"),
              expanded: t14Item.getAttribute("aria-expanded"),
              metricsText: metricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              childPresent: document.querySelector('[data-node-id="t-14-r4"]') !== null,
            };
          });

          expect(afterLeftT14.activeNode).toBe("t-14");
          expect(afterLeftT14.expanded).toBe("false");
          expect(afterLeftT14.metricsText).toBe("5 runs · $5.28");
          expect(afterLeftT14.metricsVisible).toBe(true);
          expect(afterLeftT14.childPresent).toBe(false);

          // ArrowDown skips collapsed T-14 children to T-15; ArrowLeft collapses T-15 with count & cost visible
          await page.keyboard.press("ArrowDown");
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
          ).toBe("t-15");

          await page.keyboard.press("ArrowLeft");
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-15"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterLeftT15 = await page.evaluate(() => {
            const t15Item = document.querySelector<HTMLElement>('[data-node-id="t-15"]')!;
            const metricsEl = t15Item.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = metricsEl.getBoundingClientRect();
            return {
              activeNode: document.activeElement?.getAttribute("data-agent-tree-node"),
              expanded: t15Item.getAttribute("aria-expanded"),
              metricsText: metricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              childPresent: document.querySelector('[data-node-id="t-15-s5"]') !== null,
            };
          });

          expect(afterLeftT15.activeNode).toBe("t-15");
          expect(afterLeftT15.expanded).toBe("false");
          expect(afterLeftT15.metricsText).toBe("6 runs · $3.60");
          expect(afterLeftT15.metricsVisible).toBe(true);
          expect(afterLeftT15.childPresent).toBe(false);

          // Second ArrowLeft moves focus to Coordinator; ArrowLeft collapses Coordinator keeping rollup visible
          await page.keyboard.press("ArrowLeft");
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
          ).toBe("coordinator");

          await page.keyboard.press("ArrowLeft");
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="coordinator"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterCollapseRoot = await page.evaluate(() => {
            const rootItem = document.querySelector<HTMLElement>('[data-node-id="coordinator"]')!;
            const metricsEl = rootItem.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = metricsEl.getBoundingClientRect();
            return {
              activeNode: document.activeElement?.getAttribute("data-agent-tree-node"),
              metricsText: metricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              t14Present: document.querySelector('[data-node-id="t-14"]') !== null,
              t15Present: document.querySelector('[data-node-id="t-15"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterCollapseRoot.activeNode).toBe("coordinator");
          expect(afterCollapseRoot.metricsText).toBe("11 runs · $8.88");
          expect(afterCollapseRoot.metricsVisible).toBe(true);
          expect(afterCollapseRoot.t14Present).toBe(false);
          expect(afterCollapseRoot.t15Present).toBe(false);
          expect(afterCollapseRoot.overflow).toBe(false);

          // ArrowRight re-expands Coordinator
          await page.keyboard.press("ArrowRight");
          await page.waitForFunction(() => document.querySelector('[data-node-id="t-14"]') !== null);

          // Props-driven check: swap to completely different tree
          const swappedText = await page.evaluate((altNodes: AgentTreeNode[]) => {
            const fx = (window as unknown as {
              __agentTreeFixture: { renderTree: (nodes: AgentTreeNode[], title?: string) => void };
            }).__agentTreeFixture;
            fx.renderTree(altNodes, "Other tree");
            return document.getElementById("tree-host")?.textContent ?? "";
          }, ALT_TREE_FIXTURE);

          expect(swappedText).toContain("Dispatcher");
          expect(swappedText).toContain("W-9");
          expect(swappedText).toContain("2 runs · $1.10");
          expect(swappedText).not.toContain("Coordinator");
          expect(swappedText).not.toContain("T-14");
          expect(swappedText).not.toContain("$5.28");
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
