#!/usr/bin/env bun
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { PageDoc, RowsMap } from "../src/types.ts";
import { validatePageDoc } from "../src/validate.ts";
import { shotDocument } from "../src/shot.ts";

function usage(): never {
  console.error(
    [
      "Usage:",
      "  cc-ui shot <doc.json|-> [--rows <rows.json>] [--config <config.toml|json>] [--width 1280,390] [--out <file-or-dir>] [--assets-root <dir>] [--scale 2] [--now <ms|iso>] [--no-gate]",
      "  cc-ui validate <doc.json|->",
    ].join("\n"),
  );
  process.exit(2);
}

function readJson(pathOrDash: string): unknown {
  const raw = pathOrDash === "-" ? readFileSync(0, "utf8") : readFileSync(resolve(pathOrDash), "utf8");
  return JSON.parse(raw);
}

function parseWidths(raw: string[]): number[] {
  const widths: number[] = [];
  for (const part of raw) {
    for (const tok of part.split(",")) {
      const n = Number(tok.trim());
      if (!Number.isInteger(n) || n < 200 || n > 4000) {
        throw new Error(`Invalid width: ${tok}`);
      }
      widths.push(n);
    }
  }
  return widths;
}

const args = process.argv.slice(2);
const cmd = args[0];
if (!cmd || cmd === "-h" || cmd === "--help") usage();

if (cmd === "validate") {
  const target = args[1];
  if (!target) usage();
  const doc = readJson(target);
  const res = validatePageDoc(doc);
  if (!res.valid) {
    for (const err of res.errors) console.error(err);
    process.exit(1);
  }
  console.log("valid");
  process.exit(0);
}

if (cmd === "shot") {
  let docArg = "";
  let rowsArg = "";
  let configArg = "";
  let outArg = "";
  let assetsRootArg = "";
  let scale = 2;
  let now: number | undefined;
  let gate = true;
  const widthArgs: string[] = [];

  for (let i = 1; i < args.length; i++) {
    const arg = args[i]!;
    if (arg === "--rows") rowsArg = args[++i] ?? "";
    else if (arg === "--config") configArg = args[++i] ?? "";
    else if (arg === "--out" || arg === "-o") outArg = args[++i] ?? "";
    else if (arg === "--assets-root") assetsRootArg = args[++i] ?? "";
    else if (arg === "--width" || arg === "-w") widthArgs.push(args[++i] ?? "");
    else if (arg === "--scale") scale = Number(args[++i] ?? "2");
    else if (arg === "--now") {
      const v = args[++i] ?? "";
      now = /^\d+$/.test(v) ? Number(v) : Date.parse(v);
    } else if (arg === "--no-gate") gate = false;
    else if (!arg.startsWith("-") && !docArg) docArg = arg;
    else usage();
  }

  if (!docArg) usage();
  const doc = readJson(docArg) as PageDoc;
  const rows = rowsArg ? (readJson(rowsArg) as RowsMap) : {};
  const widths = widthArgs.length ? parseWidths(widthArgs) : [1280, 390];

  const result = await shotDocument({
    doc,
    rows,
    widths,
    scale,
    now,
    out: outArg || undefined,
    baseDir: docArg === "-" ? undefined : dirname(resolve(docArg)),
    assetsRoot: assetsRootArg ? resolve(assetsRootArg) : undefined,
    configPath: configArg ? resolve(configArg) : undefined,
    validate: true,
  });

  if (!result.valid) {
    console.error("Schema validation failed:");
    for (const err of result.schemaErrors) console.error(`  - ${err}`);
    process.exit(1);
  }

  console.log(JSON.stringify(result, null, 2));
  if (gate && !result.passed) {
    process.exit(1);
  }
  process.exit(0);
}

usage();
