import { copyFileSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PAGE_SCHEMA } from "../src/schema.ts";

const root = resolve(import.meta.dir, "..");
const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });

const bundles: Array<{
  entry: string;
  out: string;
  define?: Record<string, string>;
  external?: string[];
}> = [
  { entry: "src/index.ts", out: "cc-page.js" },
  { entry: "src/arch-map.js", out: "arch-map.js" },
  { entry: "src/system-map.js", out: "system-map.js" },
  {
    entry: "src/shadcn/index.ts",
    out: "shadcn.js",
    define: {
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
    external: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "class-variance-authority",
      "cn",
      "radix-ui",
    ],
  },
];

const twCli = resolve(root, "node_modules/.bin/tailwindcss");
const tw = Bun.spawnSync(
  [twCli, "-i", resolve(root, "src/shadcn/styles.css"), "--minify"],
  { cwd: root, stdout: "pipe", stderr: "inherit" },
);
if (tw.exitCode !== 0) process.exit(tw.exitCode ?? 1);
const compiledShadcnCss = new TextDecoder().decode(tw.stdout).trim();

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

const shadowShadcnCss = toShadowLocalCss(compiledShadcnCss);

bundles.push({
  entry: "src/shadcn/disclosure-card.tsx",
  out: "disclosure-card.js",
  define: {
    __CC_UI_DISCLOSURE_SHADOW_CSS__: JSON.stringify(shadowShadcnCss),
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
});

for (const { entry, out, define, external } of bundles) {
  const built = await Bun.build({
    entrypoints: [resolve(root, entry)],
    outdir: distDir,
    naming: out,
    target: "browser",
    format: "esm",
    minify: true,
    define,
    external,
  });

  if (!built.success) {
    for (const log of built.logs) console.error(log);
    process.exit(1);
  }

  console.log(`dist/${out}: ${statSync(resolve(distDir, out)).size} bytes`);
}

const pageSchemaPath = resolve(distDir, "page.schema.json");
writeFileSync(pageSchemaPath, `${JSON.stringify(PAGE_SCHEMA, null, 2)}\n`);
console.log(`dist/page.schema.json: ${statSync(pageSchemaPath).size} bytes`);

const archSchemaPath = resolve(distDir, "arch-map.schema.json");
copyFileSync(resolve(root, "src/arch-map.schema.json"), archSchemaPath);
console.log(`dist/arch-map.schema.json: ${statSync(archSchemaPath).size} bytes`);

const disclosureNoticesPath = resolve(distDir, "disclosure-card.THIRD-PARTY-NOTICES.txt");
copyFileSync(resolve(root, "src/disclosure-card.THIRD-PARTY-NOTICES.txt"), disclosureNoticesPath);
console.log(`dist/disclosure-card.THIRD-PARTY-NOTICES.txt: ${statSync(disclosureNoticesPath).size} bytes`);

const typesDir = resolve(distDir, "types");
rmSync(typesDir, { recursive: true, force: true });
const tsc = Bun.spawnSync(["tsc", "-p", resolve(root, "tsconfig.build.json")], { cwd: root, stdout: "inherit", stderr: "inherit" });
if (tsc.exitCode !== 0) process.exit(tsc.exitCode ?? 1);
for (const declaration of ["arch-map.d.ts", "system-map.d.ts", "disclosure-card.d.ts", "shadcn.d.ts"]) {
  copyFileSync(resolve(root, "src", declaration), resolve(typesDir, declaration));
}
console.log("dist/types: declarations emitted");
