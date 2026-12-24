import { resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");

export interface CompiledPieceStyles {
  shadowCss: string;
}

export interface PieceFixtureServerOptions {
  title: string;
  beforeLabel: string;
  afterLabel: string;
  hostId: string;
  fixtureGlobal: string;
  componentExport: "AgentBranches" | "FanOutGrid";
  validatorExport: "validateAgentBranchesProps" | "validateFanOutGridProps";
  spec: unknown;
  styles: CompiledPieceStyles;
  bundleJs: string;
}

let sharedBundlePromise: Promise<string> | null = null;

function findMatchingBrace(css: string, openBraceIndex: number): number {
  let depth = 0;
  for (let i = openBraceIndex; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  throw new Error("Unbalanced CSS braces while building shadow-local styles");
}

function toShadowLocalCss(css: string): string {
  const layerToken = "@layer properties{";
  const layerStart = css.indexOf(layerToken);
  if (layerStart === -1) {
    throw new Error("Expected @layer properties block in compiled Tailwind CSS");
  }
  const layerOpen = layerStart + layerToken.length - 1;
  const layerClose = findMatchingBrace(css, layerOpen);
  const layerInner = css.slice(layerOpen + 1, layerClose);

  let rewrittenLayerInner = layerInner;
  if (layerInner.startsWith("@supports")) {
    const supportsOpen = layerInner.indexOf("{");
    if (supportsOpen === -1) {
      throw new Error("Malformed @supports rule inside @layer properties");
    }
    const supportsClose = findMatchingBrace(layerInner, supportsOpen);
    rewrittenLayerInner = layerInner.slice(supportsOpen + 1, supportsClose);
  }

  const withoutSupports =
    css.slice(0, layerOpen + 1) + rewrittenLayerInner + css.slice(layerClose);
  const shadowCss = withoutSupports
    .replace(/@property\s+--[a-zA-Z0-9_-]+\s*\{[^{}]*\}/g, "")
    .trim();

  if (/@property\b/.test(shadowCss)) {
    throw new Error("Unexpected @property rule remained in shadow-local CSS");
  }
  return shadowCss;
}

export function compilePieceStyles(stylesPath: string): CompiledPieceStyles {
  const twCli = resolve(REPO_ROOT, "node_modules/.bin/tailwindcss");
  const tw = Bun.spawnSync([twCli, "-i", stylesPath, "--minify"], {
    cwd: REPO_ROOT,
    stdout: "pipe",
    stderr: "pipe",
  });
  if (tw.exitCode !== 0) {
    throw new Error(
      `tailwindcss failed (${tw.exitCode}): ${new TextDecoder().decode(tw.stderr)}`,
    );
  }
  const compiled = new TextDecoder().decode(tw.stdout).trim();
  return { shadowCss: toShadowLocalCss(compiled) };
}

export function getPieceFixtureBundle(): Promise<string> {
  if (!sharedBundlePromise) {
    sharedBundlePromise = Bun.build({
      entrypoints: [resolve(REPO_ROOT, "test/parallel-piece-mount.ts")],
      target: "browser",
      format: "esm",
      minify: false,
      define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
      },
    }).then((built) => {
      if (!built.success) {
        sharedBundlePromise = null;
        throw new Error(built.logs.map((l) => l.message).join("\n"));
      }
      const artifact = built.outputs[0];
      if (!artifact) {
        sharedBundlePromise = null;
        throw new Error("Missing built bundle artifact");
      }
      return artifact.text();
    });
  }
  return sharedBundlePromise;
}

function safeInlineJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function startPieceFixtureServer(options: PieceFixtureServerOptions) {
  const specJson = safeInlineJson(options.spec);
  const stylesJson = safeInlineJson(options.styles);
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="data:," />
    <title>${options.title}</title>
    <style>
      body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }
    </style>
  </head>
  <body>
    <main>
      <button id="before-btn" type="button">${options.beforeLabel}</button>
      <div id="${options.hostId}"></div>
      <button id="after-btn" type="button">${options.afterLabel}</button>
    </main>
    <script type="module">
      import {
        ${options.componentExport} as Component,
        ${options.validatorExport} as validate,
        mountPieceFixture,
      } from "/bundle.js";

      const host = document.getElementById(${JSON.stringify(options.hostId)});
      const styles = ${stylesJson};
      const selections = [];
      let selectedId = null;
      const spec = {
        ...${specJson},
        onSelect(entry) {
          selectedId = entry ? entry.id : null;
          selections.push(selectedId);
        },
      };
      const mount = (target, nextSpec) =>
        mountPieceFixture(target, Component, nextSpec, { ...styles, validate });
      const handle = mount(host, spec);
      window[${JSON.stringify(options.fixtureGlobal)}] = {
        mount,
        host,
        handle: {
          getSelectedId: () => selectedId,
          unmount: () => handle.unmount(),
        },
        selections,
      };
      document.documentElement.dataset.fixtureReady = "yes";
    </script>
  </body>
</html>`;

  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      if (pathname === "/" || pathname === "/index.html") {
        return new Response(html, {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
      if (pathname === "/bundle.js") {
        return new Response(options.bundleJs, {
          headers: { "content-type": "text/javascript; charset=utf-8" },
        });
      }
      return new Response("Not Found", { status: 404 });
    },
  });
}
