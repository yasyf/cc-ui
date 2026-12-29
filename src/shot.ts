import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import { buildMermaidRendererScript, resolveMermaidBundlePath } from "./mermaid.ts";
import type { PageDoc, RowsMap } from "./types.ts";
import { validatePageDoc } from "./validate.ts";

const MEDIA_MIME: Record<string, string> = {
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".mov": "video/quicktime",
  ".ogg": "video/ogg",
  ".ogv": "video/ogg",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

const CHROME_PATHS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
];

const CHROME_BINS = ["google-chrome", "chromium", "chromium-browser", "chrome"];

export function findChrome(): string {
  if (process.env.CHROME && existsSync(process.env.CHROME)) return process.env.CHROME;
  for (const p of CHROME_PATHS) {
    if (existsSync(p)) return p;
  }
  const cacheDir = join(homedir(), "Library", "Caches", "ms-playwright");
  if (existsSync(cacheDir)) {
    for (const entry of readdirSync(cacheDir).sort().reverse()) {
      if (!entry.startsWith("chromium-")) continue;
      for (const rel of [
        "chrome-mac/Chromium.app/Contents/MacOS/Chromium",
        "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
        "chrome-linux/chrome",
      ]) {
        const candidate = join(cacheDir, entry, rel);
        if (existsSync(candidate)) return candidate;
      }
    }
  }
  for (const bin of CHROME_BINS) {
    const found = Bun.which(bin);
    if (found) return found;
  }
  throw new Error("No Chrome or Chromium executable found; install Google Chrome or set CHROME");
}

export interface WidthAudit {
  width: number;
  height: number;
  overflow: boolean;
  scrollWidth: number;
  innerWidth: number;
  faults: string[];
  outPath?: string;
  tabPaths?: string[];
}

export interface ShotOptions {
  doc: PageDoc;
  rows?: RowsMap;
  widths?: number[];
  scale?: number;
  now?: number;
  out?: string;
  bundlePath?: string;
  baseDir?: string;
  assetsRoot?: string;
  browser?: Browser;
  validate?: boolean;
}

export interface ShotResult {
  valid: boolean;
  schemaErrors: string[];
  audits: WidthAudit[];
  passed: boolean;
}

const HOST_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:#f7f8f6}
main{padding:20px;max-width:1280px;margin:0 auto}
@media(max-width:640px){main{padding:12px}}
</style>
</head>
<body>
<main><cc-page id="page"></cc-page></main>
<script>${buildMermaidRendererScript("/__cc_ui__/mermaid.min.js")}</script>
<script type="module" src="/__cc_ui__/cc-page.js"></script>
</body>
</html>`;

const browserScale = new WeakMap<Browser, number>();

export async function launchChromium(options?: { scale?: number }): Promise<Browser> {
  const scale = options?.scale;
  const args = ["--disable-gpu", "--no-first-run", "--no-sandbox"];
  if (scale != null && Number.isFinite(scale) && scale > 0) {
    args.push(`--force-device-scale-factor=${scale}`);
  }
  const browser = await chromium.launch({
    executablePath: findChrome(),
    headless: true,
    args,
  });
  if (scale != null && Number.isFinite(scale) && scale > 0) {
    browserScale.set(browser, scale);
  }
  return browser;
}

function isWithinRoot(target: string, rootDir: string): boolean {
  if (target === rootDir) return true;
  const prefix = rootDir === sep ? sep : `${rootDir}${sep}`;
  return target.startsWith(prefix);
}

function serveFile(req: Request, target: string): Response | null {
  if (!existsSync(target)) return null;
  const stat = statSync(target);
  if (!stat.isFile()) return null;

  const mime = MEDIA_MIME[extname(target).toLowerCase()] ?? "application/octet-stream";
  const range = req.headers.get("range");
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m && (m[1] || m[2])) {
      let start: number;
      let end: number;
      if (m[1]) {
        start = Number(m[1]);
        end = m[2] ? Math.min(stat.size - 1, Number(m[2])) : stat.size - 1;
      } else {
        const suffix = Number(m[2]);
        start = Math.max(0, stat.size - suffix);
        end = stat.size - 1;
      }
      if (start >= stat.size || start > end) {
        return new Response(null, { status: 416, headers: { "content-range": `bytes */${stat.size}` } });
      }
      return new Response(Bun.file(target).slice(start, end + 1), {
        status: 206,
        headers: {
          "content-type": mime,
          "accept-ranges": "bytes",
          "content-range": `bytes ${start}-${end}/${stat.size}`,
          "content-length": String(end - start + 1),
        },
      });
    }
  }

  return new Response(Bun.file(target), {
    headers: {
      "content-type": mime,
      "accept-ranges": "bytes",
      "content-length": String(stat.size),
    },
  });
}

function serveLocalAsset(req: Request, rootDir: string, pathname: string): Response | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname).replace(/^\/+/, "");
  } catch {
    return null;
  }
  if (!decoded) return null;
  const target = resolve(rootDir, decoded);
  if (!isWithinRoot(target, rootDir)) return null;
  return serveFile(req, target);
}

function serveAbsoluteAsset(req: Request, rootDir: string, pathname: string): Response | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  if (!decoded || decoded === "/") return null;
  const target = resolve(decoded);
  if (!isWithinRoot(target, rootDir)) return null;
  return serveFile(req, target);
}

export function startAssetServer(
  bundlePath: string,
  baseDir?: string,
  assetsRoot?: string,
): { url: string; stop: () => void } {
  const bundleJs = readFileSync(bundlePath, "utf8");
  const mermaidPath = resolveMermaidBundlePath();
  const resolvedBase = baseDir ? resolve(baseDir) : null;
  const resolvedAssets = assetsRoot ? resolve(assetsRoot) : null;
  let entryPath = "/";
  if (resolvedAssets && resolvedBase && isWithinRoot(resolvedBase, resolvedAssets) && resolvedBase !== resolvedAssets) {
    const rel = relative(resolvedAssets, resolvedBase)
      .split(sep)
      .filter(Boolean)
      .map(encodeURIComponent)
      .join("/");
    if (rel) entryPath = `/${rel}/`;
  }
  const entryIndex = `${entryPath}index.html`;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const path = new URL(req.url).pathname;
      if (path === "/" || path === "/index.html" || path === entryPath || path === entryIndex) {
        return new Response(HOST_HTML, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      if (path === "/cc-page.js" || path === "/__cc_ui__/cc-page.js") {
        return new Response(bundleJs, { headers: { "content-type": "text/javascript; charset=utf-8" } });
      }
      if (path === "/__cc_ui__/mermaid.min.js") {
        return new Response(Bun.file(mermaidPath), { headers: { "content-type": "text/javascript; charset=utf-8" } });
      }
      if (path === "/favicon.ico") {
        return new Response(null, { status: 204 });
      }
      if (resolvedAssets) {
        const abs = serveAbsoluteAsset(req, resolvedAssets, path);
        if (abs) return abs;
        const rel = serveLocalAsset(req, resolvedAssets, path);
        if (rel) return rel;
      }
      if (resolvedBase) {
        const asset = serveLocalAsset(req, resolvedBase, path);
        if (asset) return asset;
      }
      return new Response("Not Found", { status: 404 });
    },
  });
  return { url: `http://127.0.0.1:${server.port}${entryPath}`, stop: () => server.stop(true) };
}

export async function auditRenderedPage(
  page: Page,
  width: number,
  runtimeErrors: string[],
  expectedScale?: number,
): Promise<WidthAudit> {
  const result = await page.evaluate(() => {
    const faults: string[] = [];
    const el = document.querySelector<HTMLElement>("cc-page");
    if (!el) return { overflow: true, scrollWidth: 0, innerWidth: window.innerWidth, height: 0, devicePixelRatio: window.devicePixelRatio, faults: ["missing <cc-page>"] };
    if (el.dataset.ccState !== "ready") faults.push(`cc-page state is ${el.dataset.ccState ?? "unset"}`);
    const root = el.shadowRoot;
    if (!root) return { overflow: true, scrollWidth: 0, innerWidth: window.innerWidth, height: 0, devicePixelRatio: window.devicePixelRatio, faults: ["missing shadowRoot"] };
    const mount = root.querySelector<HTMLElement>(".cc-mount");
    if (!mount || !mount.innerText.trim()) faults.push("rendered page is blank");
    const blocks = Array.from(root.querySelectorAll<HTMLElement>("[data-cc-block], .cc-tabs, .cc-fold"));
    if (!blocks.length) faults.push("no blocks rendered");

    const docOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    if (docOverflow) {
      faults.push(`document horizontal overflow: scrollWidth=${document.documentElement.scrollWidth} > innerWidth=${window.innerWidth}`);
    }
    if (mount && mount.scrollWidth > mount.clientWidth + 1) {
      faults.push(`shadow mount horizontal overflow: ${mount.scrollWidth} > ${mount.clientWidth}`);
    }
    for (const block of blocks) {
      const rect = block.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (rect.right > window.innerWidth + 1) {
        faults.push(`block ${block.dataset.ccBlock ?? block.dataset.key ?? "section"} overflows right edge (${Math.ceil(rect.right)} > ${window.innerWidth})`);
      }
      if (block.scrollWidth > block.clientWidth + 1) {
        faults.push(`block ${block.dataset.ccBlock ?? block.dataset.key ?? "section"} clips horizontally (${block.scrollWidth} > ${block.clientWidth})`);
      }
    }

    for (const frame of Array.from(root.querySelectorAll<HTMLIFrameElement>("iframe[data-cc-frame]"))) {
      if (frame.dataset.kitState !== "ready") {
        faults.push(`custom frame ${frame.dataset.ccFrame} state=${frame.dataset.kitState ?? "unset"}`);
      }
      if (frame.dataset.kitError) {
        faults.push(`custom frame ${frame.dataset.ccFrame} error: ${frame.dataset.kitError}`);
      }
      if (frame.dataset.kitOverflow === "true") {
        faults.push(`custom frame ${frame.dataset.ccFrame} overflows horizontally`);
      }
    }

    return {
      overflow: docOverflow || faults.some((f) => f.includes("overflow")),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      height: Math.ceil(document.documentElement.scrollHeight),
      devicePixelRatio: window.devicePixelRatio,
      faults,
    };
  });

  const scaleFaults: string[] = [];
  if (expectedScale != null) {
    if (Math.abs(result.devicePixelRatio - expectedScale) > 0.01) {
      scaleFaults.push(`page devicePixelRatio=${result.devicePixelRatio} != expected scale ${expectedScale}`);
    }
    for (const frame of page.frames()) {
      if (frame === page.mainFrame() || frame.isDetached()) continue;
      const frameEl = await frame.frameElement().catch(() => null);
      if (!frameEl) continue;
      let info: { id: string; visible: boolean } | null = null;
      try {
        info = await frameEl.evaluate((node) => {
          if (!(node instanceof Element)) return null;
          const id = node.getAttribute("data-cc-frame");
          const r = node.getBoundingClientRect();
          return id ? { id, visible: r.width > 0 && r.height > 0 } : null;
        });
      } finally {
        await frameEl.dispose();
      }
      if (!info || !info.visible) continue;
      const frameDpr = await frame.evaluate(() => window.devicePixelRatio);
      if (Math.abs(frameDpr - expectedScale) > 0.01) {
        scaleFaults.push(`custom frame ${info.id} devicePixelRatio=${frameDpr} != expected scale ${expectedScale}`);
      }
    }
  }

  return {
    width,
    height: result.height,
    overflow: result.overflow,
    scrollWidth: result.scrollWidth,
    innerWidth: result.innerWidth,
    faults: [...result.faults, ...scaleFaults, ...runtimeErrors],
  };
}

function outputPathFor(out: string | undefined, widths: number[], width: number): string | undefined {
  if (!out) return undefined;
  if (widths.length === 1 && out.endsWith(".png")) {
    mkdirSync(dirname(out), { recursive: true });
    return out;
  }
  const dir = out.endsWith(".png") ? dirname(out) : out;
  mkdirSync(dir, { recursive: true });
  const label = width <= 480 ? "mobile" : "desktop";
  return join(dir, `${label}-${width}.png`);
}

function slugPart(raw: string, fallback: string): string {
  const s = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return s || fallback;
}

function tabOutputPathFor(baseOutPath: string, groupName: string, tabLabel: string, idx: number): string {
  const stem = baseOutPath.replace(/\.png$/i, "");
  return `${stem}--tab-${slugPart(groupName, "group")}-${slugPart(tabLabel, `tab-${idx + 1}`)}.png`;
}

const waitAnimationFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
const waitTwoAnimationFrames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

async function withScrollRestored(page: Page, fn: (markScrolled: () => void) => Promise<void>): Promise<void> {
  const prev = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
  let scrolled = false;
  try {
    await fn(() => {
      scrolled = true;
    });
  } finally {
    if (scrolled) {
      await page.evaluate(({ x, y }) => window.scrollTo({ left: x, top: y, behavior: "instant" }), prev);
    }
  }
}

async function waitForFramesToPaint(page: Page): Promise<void> {
  await page.mainFrame().evaluate(waitTwoAnimationFrames);
  const childFrames = page.frames().filter((f) => f !== page.mainFrame() && !f.isDetached());
  if (!childFrames.length) return;

  await withScrollRestored(page, async (markScrolled) => {
    for (const frame of childFrames) {
      if (frame.isDetached()) continue;
      const frameEl = await frame.frameElement().catch(() => null);
      if (!frameEl) continue;
      let status: "hidden" | "visible" | "scrolled";
      try {
        status = await frameEl.evaluate((node) => {
          if (!(node instanceof Element)) return "hidden" as const;
          const r = node.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return "hidden" as const;
          if (r.bottom > 1 && r.top < window.innerHeight - 1 && r.right > 1 && r.left < window.innerWidth - 1) {
            return "visible" as const;
          }
          node.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
          return "scrolled" as const;
        });
      } finally {
        await frameEl.dispose();
      }
      if (status === "hidden") continue;
      if (status === "scrolled") {
        markScrolled();
        await page.mainFrame().evaluate(waitAnimationFrame);
      }
      await frame.evaluate(waitTwoAnimationFrames);
    }
  });
  await page.mainFrame().evaluate(waitAnimationFrame);
}

async function waitForPageSettled(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const el = document.querySelector<HTMLElement>("cc-page");
    if (!el || el.dataset.ccState !== "ready" || !el.shadowRoot) return false;
    const arches = Array.from(el.shadowRoot.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
    if (!arches.every((a) => a.getBoundingClientRect().width === 0 || a.dataset.archState === "ready")) return false;
    const visuals = Array.from(el.shadowRoot.querySelectorAll<HTMLElement>("[data-cc-visual-state]"));
    if (!visuals.every((v) => v.getBoundingClientRect().width === 0 || v.dataset.ccVisualState === "ready")) return false;
    const videos = Array.from(el.shadowRoot.querySelectorAll<HTMLVideoElement>("video[data-cc-auto-poster]"));
    if (!videos.every((v) => v.getBoundingClientRect().width === 0 || (v.readyState >= 2 && !v.seeking) || v.error != null)) {
      return false;
    }
    return true;
  });

  const pendingIds = await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>("cc-page")?.shadowRoot;
    if (!root) return [];
    return Array.from(root.querySelectorAll<HTMLIFrameElement>("iframe[data-cc-frame]"))
      .filter((f) => f.dataset.kitState !== "ready" && f.dataset.kitState !== "failed")
      .map((f) => f.dataset.ccFrame ?? "")
      .filter(Boolean);
  });
  if (pendingIds.length) {
    await withScrollRestored(page, async (markScrolled) => {
      for (const id of pendingIds) {
        const didScroll = await page.evaluate((frameId) => {
          const f = document.querySelector<HTMLElement>("cc-page")?.shadowRoot?.querySelector<HTMLIFrameElement>(
            `iframe[data-cc-frame="${CSS.escape(frameId)}"]`,
          );
          if (!f) return false;
          const r = f.getBoundingClientRect();
          if (r.width === 0 || r.height === 0 || (r.bottom > 1 && r.top < window.innerHeight - 1)) return false;
          f.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
          return true;
        }, id);
        if (didScroll) markScrolled();
        await page.waitForFunction((frameId) => {
          const f = document.querySelector<HTMLElement>("cc-page")?.shadowRoot?.querySelector<HTMLIFrameElement>(
            `iframe[data-cc-frame="${CSS.escape(frameId)}"]`,
          );
          return !f || f.dataset.kitState === "ready" || f.dataset.kitState === "failed";
        }, id);
      }
    });
  }

  await page.evaluate(() => document.fonts.ready);
  await waitForFramesToPaint(page);
}

async function waitForImagesLoaded(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const root = document.querySelector<HTMLElement>("cc-page")?.shadowRoot;
    if (!root) return true;
    const imgs = Array.from(root.querySelectorAll<HTMLImageElement>("img"));
    return imgs.every((img) => img.getBoundingClientRect().width === 0 || img.complete);
  });
  await waitForFramesToPaint(page);
}

export async function shotDocument(options: ShotOptions): Promise<ShotResult> {
  const widths = options.widths?.length ? options.widths : [1280, 390];
  const scale = options.scale ?? 2;
  const bundlePath = options.bundlePath ?? resolve(import.meta.dir, "..", "dist", "cc-page.js");

  let schemaErrors: string[] = [];
  if (options.validate !== false) {
    const check = validatePageDoc(options.doc);
    if (!check.valid) {
      return { valid: false, schemaErrors: check.errors, audits: [], passed: false };
    }
  }

  const assetServer = startAssetServer(bundlePath, options.baseDir, options.assetsRoot);
  const hasCustom = options.doc.blocks.some((b) => b.kind === "custom");
  const reuseBrowser = Boolean(options.browser && (!hasCustom || browserScale.get(options.browser) === scale));
  const ownedBrowser = !reuseBrowser;
  const browser = reuseBrowser ? options.browser! : await launchChromium({ scale });
  const audits: WidthAudit[] = [];

  try {
    for (const width of widths) {
      const viewportHeight = width <= 480 ? 844 : 900;
      const context = await browser.newContext({
        viewport: { width, height: viewportHeight },
        deviceScaleFactor: scale,
      });
      const page = await context.newPage();
      const runtimeErrors: string[] = [];
      page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
      page.on("console", (msg) => {
        if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
      });

      await page.goto(assetServer.url, { waitUntil: "load" });
      await page.waitForFunction(() => Boolean(customElements.get("cc-page")));
      await page.evaluate(
        ({ doc, rows, now }) => {
          const w = window as unknown as {
            __ccVisualRenderer?: (host: HTMLElement, kind: string, source: string) => Promise<boolean> | boolean;
          };
          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            now: number | null;
            visualRenderer: unknown;
          };
          if (w.__ccVisualRenderer) el.visualRenderer = w.__ccVisualRenderer;
          if (now != null) el.now = now;
          el.rows = rows;
          el.doc = doc;
        },
        { doc: options.doc, rows: options.rows ?? {}, now: options.now ?? null },
      );

      await waitForPageSettled(page);

      const audit = await auditRenderedPage(page, width, runtimeErrors, scale);
      const outPath = outputPathFor(options.out, widths, width);
      if (outPath) {
        if (audit.height > viewportHeight) {
          await page.setViewportSize({ width, height: Math.min(16384, audit.height) });
        }
        await waitForImagesLoaded(page);
        await page.screenshot({ path: outPath, fullPage: true });
        audit.outPath = outPath;
      }

      const tabGroups = await page.evaluate(() => {
        const root = document.querySelector("cc-page")?.shadowRoot;
        if (!root) return [];
        return Array.from(root.querySelectorAll<HTMLElement>("[data-cc-group-key]")).map((sec) => {
          const groupKey = sec.dataset.ccGroupKey ?? "";
          const groupName = sec.querySelector<HTMLElement>(".cc-tabs-head .cc-block-title")?.textContent?.trim() || groupKey;
          const tabs = Array.from(sec.querySelectorAll<HTMLButtonElement>(':scope > .cc-tabs-head button[data-cc-tab]')).map(
            (btn) => ({
              idx: Number(btn.dataset.index ?? "0"),
              label: btn.textContent?.trim() || `tab-${Number(btn.dataset.index ?? "0") + 1}`,
            }),
          );
          return { groupKey, groupName, tabs };
        });
      });

      const tabPaths: string[] = [];
      for (const group of tabGroups) {
        if (group.tabs.length <= 1) continue;
        for (const tab of group.tabs) {
          if (tab.idx === 0) continue;
          const errStart = runtimeErrors.length;
          await page.evaluate(
            ({ groupKey, idx }) => {
              const root = document.querySelector("cc-page")?.shadowRoot;
              const btn = root?.querySelector<HTMLButtonElement>(
                `button[data-cc-tab="${CSS.escape(groupKey)}"][data-index="${idx}"]`,
              );
              btn?.click();
            },
            { groupKey: group.groupKey, idx: tab.idx },
          );
          await waitForPageSettled(page);
          const tabAudit = await auditRenderedPage(page, width, runtimeErrors.slice(errStart), scale);
          for (const fault of tabAudit.faults) {
            audit.faults.push(`[tab ${group.groupName} / ${tab.label}] ${fault}`);
          }
          if (tabAudit.overflow) {
            audit.overflow = true;
            audit.scrollWidth = Math.max(audit.scrollWidth, tabAudit.scrollWidth);
          }
          if (outPath) {
            await page.setViewportSize({ width, height: Math.min(16384, Math.max(viewportHeight, tabAudit.height)) });
            await waitForImagesLoaded(page);
            const tabOut = tabOutputPathFor(outPath, group.groupName, tab.label, tab.idx);
            await page.screenshot({ path: tabOut, fullPage: true });
            tabPaths.push(tabOut);
          }
        }
        await page.evaluate(
          ({ groupKey }) => {
            const root = document.querySelector("cc-page")?.shadowRoot;
            const btn = root?.querySelector<HTMLButtonElement>(
              `button[data-cc-tab="${CSS.escape(groupKey)}"][data-index="0"]`,
            );
            btn?.click();
          },
          { groupKey: group.groupKey },
        );
        await waitForPageSettled(page);
      }
      if (tabPaths.length) audit.tabPaths = tabPaths;

      audits.push(audit);
      await context.close();
    }
  } finally {
    assetServer.stop();
    if (ownedBrowser) await browser.close();
  }

  const passed = audits.every((a) => a.faults.length === 0 && !a.overflow);
  return { valid: true, schemaErrors, audits, passed };
}
