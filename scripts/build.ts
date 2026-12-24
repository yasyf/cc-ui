import { copyFileSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PAGE_SCHEMA } from "../src/schema.ts";

const root = resolve(import.meta.dir, "..");
const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });

const bundles: Array<{ entry: string; out: string; define?: Record<string, string> }> = [
  { entry: "src/index.ts", out: "cc-page.js" },
  { entry: "src/arch-map.js", out: "arch-map.js" },
  { entry: "src/system-map.js", out: "system-map.js" },
];

const twCli = resolve(root, "node_modules/.bin/tailwindcss");
const tw = Bun.spawnSync(
  [twCli, "-i", resolve(root, "src/shadcn/styles.css"), "--minify"],
  { cwd: root, stdout: "pipe", stderr: "inherit" },
);
if (tw.exitCode !== 0) process.exit(tw.exitCode ?? 1);
const compiledShadcnCss = new TextDecoder().decode(tw.stdout).trim();
const propertyMatches = compiledShadcnCss.match(/@property\s+--[a-zA-Z0-9_-]+\s*\{[^{}]*\}/g) ?? [];
const shadcnPropertyCss = propertyMatches.join("");

bundles.push({
  entry: "src/shadcn/disclosure-card.tsx",
  out: "disclosure-card.js",
  define: {
    __CC_UI_DISCLOSURE_SHADOW_CSS__: JSON.stringify(compiledShadcnCss),
    __CC_UI_DISCLOSURE_PROPERTY_CSS__: JSON.stringify(shadcnPropertyCss),
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
});

for (const { entry, out, define } of bundles) {
  const built = await Bun.build({
    entrypoints: [resolve(root, entry)],
    outdir: distDir,
    naming: out,
    target: "browser",
    format: "esm",
    minify: true,
    define,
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

const typesDir = resolve(distDir, "types");
rmSync(typesDir, { recursive: true, force: true });
const tsc = Bun.spawnSync(["tsc", "-p", resolve(root, "tsconfig.build.json")], { cwd: root, stdout: "inherit", stderr: "inherit" });
if (tsc.exitCode !== 0) process.exit(tsc.exitCode ?? 1);
for (const declaration of ["arch-map.d.ts", "system-map.d.ts", "disclosure-card.d.ts"]) {
  copyFileSync(resolve(root, "src", declaration), resolve(typesDir, declaration));
}
console.log("dist/types: declarations emitted");
