import { copyFileSync, mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { PAGE_SCHEMA } from "../src/schema.ts";

const root = resolve(import.meta.dir, "..");
const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });

const bundles: Array<{ entry: string; out: string }> = [
  { entry: "src/index.ts", out: "cc-page.js" },
  { entry: "src/arch-map.js", out: "arch-map.js" },
  { entry: "src/system-map.js", out: "system-map.js" },
];

for (const { entry, out } of bundles) {
  const built = await Bun.build({
    entrypoints: [resolve(root, entry)],
    outdir: distDir,
    naming: out,
    target: "browser",
    format: "esm",
    minify: true,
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
for (const declaration of ["arch-map.d.ts", "system-map.d.ts"]) {
  copyFileSync(resolve(root, "src", declaration), resolve(typesDir, declaration));
}
console.log("dist/types: declarations emitted");
