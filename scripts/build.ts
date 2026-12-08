import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PAGE_SCHEMA } from "../src/schema.ts";

const root = resolve(import.meta.dir, "..");
const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });

const built = await Bun.build({
  entrypoints: [resolve(root, "src/index.ts")],
  outdir: distDir,
  naming: "cc-page.js",
  target: "browser",
  format: "esm",
  minify: true,
});

if (!built.success) {
  for (const log of built.logs) console.error(log);
  process.exit(1);
}

const schemaPath = resolve(distDir, "page.schema.json");
writeFileSync(schemaPath, `${JSON.stringify(PAGE_SCHEMA, null, 2)}\n`);

const bundleBytes = statSync(resolve(distDir, "cc-page.js")).size;
const schemaBytes = statSync(schemaPath).size;
console.log(`dist/cc-page.js: ${bundleBytes} bytes`);
console.log(`dist/page.schema.json: ${schemaBytes} bytes`);
