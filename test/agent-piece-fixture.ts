import { expect } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { getBrowser } from "./browser.ts";

const REPO_ROOT = resolve(import.meta.dir, "..");
const SHARED_PIECE_DIR = resolve(REPO_ROOT, "src/pieces/agent-shared");

export interface PieceViewport {
  name: string;
  width: number;
  height: number;
  hasTouch: boolean;
}

export const PIECE_VIEWPORTS: readonly PieceViewport[] = [
  { name: "phone-390", width: 390, height: 844, hasTouch: true },
  { name: "desktop-1280", width: 1280, height: 900, hasTouch: false },
];

export interface BuildPieceFixtureOptions {
  name: string;
  title: string;
  pieceDir: string;
  harnessCode: string;
  beforeId: string;
  beforeLabel: string;
  hostId: string;
  afterId: string;
  afterLabel: string;
  spacers?: boolean;
}

export interface BuiltPieceFixture {
  browser: Browser;
  html: string;
  js: string;
  css: string;
  cleanup: () => void;
}

function buildFixtureHtml(opts: BuildPieceFixtureOptions): string {
  const spacerCss = opts.spacers
    ? "\n      .spacer-top { height: 160px; }\n      .spacer-bottom { height: 900px; }"
    : "";
  const topSpacer = opts.spacers ? '\n      <div class="spacer-top" aria-hidden="true"></div>' : "";
  const bottomSpacer = opts.spacers
    ? '\n      <div class="spacer-bottom" aria-hidden="true"></div>'
    : "";
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${opts.title}</title>
    <link rel="stylesheet" href="/styles.css" />
    <style>
      body { margin: 0; padding: 12px; font-family: ui-sans-serif, system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }${spacerCss}
    </style>
  </head>
  <body>
    <main>${topSpacer}
      <button id="${opts.beforeId}" type="button">${opts.beforeLabel}</button>
      <div id="${opts.hostId}"></div>
      <button id="${opts.afterId}" type="button">${opts.afterLabel}</button>${bottomSpacer}
    </main>
    <script type="module" src="/harness.js"></script>
  </body>
</html>`;
}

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

export async function buildPieceFixture(
  opts: BuildPieceFixtureOptions,
): Promise<BuiltPieceFixture> {
  const cacheRoot = join(REPO_ROOT, "node_modules/.cache");
  mkdirSync(cacheRoot, { recursive: true });
  const tempDir = mkdtempSync(join(cacheRoot, `cc-ui-${opts.name}-`));
  const cleanup = () => rmSync(tempDir, { recursive: true, force: true });

  try {
    const entryPath = join(tempDir, "harness.tsx");
    writeFileSync(entryPath, opts.harnessCode);

    const built = await Bun.build({
      entrypoints: [entryPath],
      target: "browser",
      format: "esm",
      minify: false,
    });
    if (!built.success) {
      throw new Error(built.logs.map((l) => String(l)).join("\n"));
    }
    const js = await built.outputs[0]!.text();

    const cssInPath = join(tempDir, "input.css");
    writeFileSync(
      cssInPath,
      `@import ${JSON.stringify(resolve(REPO_ROOT, "src/shadcn/styles.css"))};
@source ${JSON.stringify(SHARED_PIECE_DIR)};
@source ${JSON.stringify(opts.pieceDir)};
`,
    );
    const tw = Bun.spawnSync(
      [resolve(REPO_ROOT, "node_modules/.bin/tailwindcss"), "-i", cssInPath, "--minify"],
      { cwd: REPO_ROOT, stdout: "pipe", stderr: "pipe" },
    );
    if (tw.exitCode !== 0) {
      throw new Error(new TextDecoder().decode(tw.stderr));
    }
    const css = new TextDecoder().decode(tw.stdout);
    const browser = await getBrowser();
    return { browser, html: buildFixtureHtml(opts), js, css, cleanup };
  } catch (err) {
    cleanup();
    throw err;
  }
}

export async function withPiecePage(
  fixture: BuiltPieceFixture,
  viewport: PieceViewport,
  run: (page: Page) => Promise<void>,
): Promise<void> {
  const server = startFixtureServer(fixture.html, fixture.js, fixture.css);
  const context = await fixture.browser.newContext({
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
    await run(page);
    for (const url of requests) {
      expect(url.startsWith(`${origin}/`)).toBe(true);
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
    server.stop(true);
  }
}
