import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

const sourceDir = import.meta.dir;
const repoRoot = resolve(sourceDir, "../../..");
const outDir = resolve(repoRoot, "demos/orchard-practice");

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
    throw new Error("Expected unconditional property defaults inside @layer properties");
  }
  return shadowCss;
}

export async function buildOrchardPractice(): Promise<void> {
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
    naming: "orchard-practice.js",
    target: "browser",
    format: "esm",
    minify: true,
    define: {
      __CC_UI_ORCHARD_PRACTICE_SHADOW_CSS__: JSON.stringify(shadowCss),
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
    resolve(outDir, "orchard-practice.THIRD-PARTY-NOTICES.txt"),
  );

  for (const name of [
    "orchard-practice.js",
    "index.html",
    "orchard-practice.THIRD-PARTY-NOTICES.txt",
  ]) {
    const filePath = resolve(outDir, name);
    const bytes = readFileSync(filePath);
    const gz = gzipSync(bytes, { level: 9 });
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    console.log(
      `demos/orchard-practice/${name}: ${statSync(filePath).size} bytes (${gz.length} gzipped) sha256=${sha256}`,
    );
  }
}

if (import.meta.main) {
  await buildOrchardPractice();
}
