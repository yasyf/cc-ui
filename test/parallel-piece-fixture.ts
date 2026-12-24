import { resolve } from "node:path";

const REPO_ROOT = resolve(import.meta.dir, "..");

export interface CompiledPieceStyles {
  shadowCss: string;
  propertyCss: string;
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
  const shadowCss = new TextDecoder().decode(tw.stdout).trim();
  const propertyCss = (
    shadowCss.match(/@property\s+--[a-zA-Z0-9_-]+\s*\{[^{}]*\}/g) ?? []
  ).join("");
  return { shadowCss, propertyCss };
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
