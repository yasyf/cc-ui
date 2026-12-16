import { existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, join, resolve, sep } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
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
<script type="module" src="/cc-page.js"></script>
</body>
</html>`;

export async function launchChromium(): Promise<Browser> {
  return chromium.launch({
    executablePath: findChrome(),
    headless: true,
    args: ["--disable-gpu", "--no-first-run", "--no-sandbox"],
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
  if (target !== rootDir && !target.startsWith(`${rootDir}${sep}`)) return null;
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

export function startAssetServer(bundlePath: string, baseDir?: string): { url: string; stop: () => void } {
  const bundleJs = readFileSync(bundlePath, "utf8");
  const resolvedBase = baseDir ? resolve(baseDir) : null;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const path = new URL(req.url).pathname;
      if (path === "/" || path === "/index.html") {
        return new Response(HOST_HTML, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      if (path === "/cc-page.js") {
        return new Response(bundleJs, { headers: { "content-type": "text/javascript; charset=utf-8" } });
      }
      if (path === "/favicon.ico") {
        return new Response(null, { status: 204 });
      }
      if (resolvedBase) {
        const asset = serveLocalAsset(req, resolvedBase, path);
        if (asset) return asset;
      }
      return new Response("Not Found", { status: 404 });
    },
  });
  return { url: `http://127.0.0.1:${server.port}/`, stop: () => server.stop(true) };
}

export async function auditRenderedPage(page: Page, width: number, runtimeErrors: string[]): Promise<WidthAudit> {
  const result = await page.evaluate(() => {
    const faults: string[] = [];
    const el = document.querySelector<HTMLElement>("cc-page");
    if (!el) return { overflow: true, scrollWidth: 0, innerWidth: window.innerWidth, height: 0, faults: ["missing <cc-page>"] };
    if (el.dataset.ccState !== "ready") faults.push(`cc-page state is ${el.dataset.ccState ?? "unset"}`);
    const root = el.shadowRoot;
    if (!root) return { overflow: true, scrollWidth: 0, innerWidth: window.innerWidth, height: 0, faults: ["missing shadowRoot"] };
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
      faults,
    };
  });

  return {
    width,
    height: result.height,
    overflow: result.overflow,
    scrollWidth: result.scrollWidth,
    innerWidth: result.innerWidth,
    faults: [...result.faults, ...runtimeErrors],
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

  const assetServer = startAssetServer(bundlePath, options.baseDir);
  const ownedBrowser = !options.browser;
  const browser = options.browser ?? (await launchChromium());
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
          const el = document.querySelector("cc-page") as HTMLElement & {
            doc: unknown;
            rows: unknown;
            now: number | null;
          };
          if (now != null) el.now = now;
          el.rows = rows;
          el.doc = doc;
        },
        { doc: options.doc, rows: options.rows ?? {}, now: options.now ?? null },
      );

      await page.waitForFunction(() => {
        const el = document.querySelector<HTMLElement>("cc-page");
        if (!el || el.dataset.ccState !== "ready" || !el.shadowRoot) return false;
        const frames = Array.from(el.shadowRoot.querySelectorAll<HTMLIFrameElement>("iframe[data-cc-frame]"));
        if (!frames.every((f) => f.dataset.kitState === "ready" || f.dataset.kitState === "failed")) return false;
        const arches = Array.from(el.shadowRoot.querySelectorAll<HTMLElement>("[data-cc-arch-key]"));
        return arches.every((a) => a.getBoundingClientRect().width === 0 || a.dataset.archState === "ready");
      });
      await page.evaluate(() => document.fonts.ready);

      const audit = await auditRenderedPage(page, width, runtimeErrors);
      const outPath = outputPathFor(options.out, widths, width);
      if (outPath) {
        if (audit.height > viewportHeight) {
          await page.setViewportSize({ width, height: Math.min(16384, audit.height) });
        }
        await Promise.all(
          page.frames().map((f) =>
            f.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))),
          ),
        );
        await page.screenshot({ path: outPath, fullPage: true });
        audit.outPath = outPath;
      }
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
