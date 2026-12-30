import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

const sourceDir = import.meta.dir;
const repoRoot = resolve(sourceDir, "../../..");
const outDir = resolve(repoRoot, "demos/t14-collaboration-stream");
const MAX_SERVED_BYTES = 400_000;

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
  if (!shadowCss.includes("@layer properties{*,")) {
    throw new Error(
      "Expected unconditional property defaults inside @layer properties",
    );
  }
  return shadowCss;
}

export async function buildT14CollaborationStream(): Promise<void> {
  mkdirSync(outDir, { recursive: true });

  const twCli = resolve(repoRoot, "node_modules/.bin/tailwindcss");
  const tw = Bun.spawnSync(
    [twCli, "-i", resolve(sourceDir, "styles.css"), "--minify"],
    { cwd: repoRoot, stdout: "pipe", stderr: "inherit" },
  );
  if (tw.exitCode !== 0) {
    process.exit(tw.exitCode ?? 1);
  }
  const compiledCss = new TextDecoder().decode(tw.stdout).trim();
  const shadowCss = toShadowLocalCss(compiledCss);

  const built = await Bun.build({
    entrypoints: [resolve(sourceDir, "entry.tsx")],
    outdir: outDir,
    naming: "t14-collaboration-stream.js",
    target: "browser",
    format: "esm",
    minify: true,
    define: {
      __CC_UI_T14_COLLABORATION_STREAM_SHADOW_CSS__: JSON.stringify(shadowCss),
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
  });

  if (!built.success) {
    for (const log of built.logs) console.error(log);
    process.exit(1);
  }

  copyFileSync(
    resolve(sourceDir, "index.html"),
    resolve(outDir, "index.html"),
  );
  copyFileSync(
    resolve(sourceDir, "THIRD-PARTY-NOTICES.txt"),
    resolve(outDir, "t14-collaboration-stream.THIRD-PARTY-NOTICES.txt"),
  );

  let combinedBytes = 0;
  let totalServedBytes = 0;
  for (const name of [
    "t14-collaboration-stream.js",
    "index.html",
    "t14-collaboration-stream.THIRD-PARTY-NOTICES.txt",
  ]) {
    const filePath = resolve(outDir, name);
    const bytes = readFileSync(filePath);
    const gz = gzipSync(bytes, { level: 9 });
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const size = statSync(filePath).size;
    totalServedBytes += size;
    if (name === "t14-collaboration-stream.js" || name === "index.html") {
      combinedBytes += size;
    }
    console.log(
      `demos/t14-collaboration-stream/${name}: ${size} bytes (${gz.length} gzipped) sha256=${sha256}`,
    );
  }
  console.log(
    `Combined index.html + t14-collaboration-stream.js: ${combinedBytes} bytes; all served assets: ${totalServedBytes} bytes (limit ${MAX_SERVED_BYTES})`,
  );
  if (totalServedBytes > MAX_SERVED_BYTES) {
    throw new Error(
      `Total served size ${totalServedBytes} bytes exceeds ${MAX_SERVED_BYTES}-byte limit`,
    );
  }
}

if (import.meta.main) {
  await buildT14CollaborationStream();
}
