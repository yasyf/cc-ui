import Ajv2020 from "ajv/dist/2020";
import { validate as validateArch } from "./arch-map.js";
import { safeMediaSrc } from "./lib/dom.ts";
import { PAGE_SCHEMA } from "./schema.ts";
import type { PageDoc } from "./types.ts";

const ajv = new Ajv2020({ allErrors: true, strict: false });
const compiled = ajv.compile(PAGE_SCHEMA);

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validatePageDoc(doc: unknown): ValidationResult {
  const ok = Boolean(compiled(doc));
  const errors: string[] = [];
  if (!ok && compiled.errors) {
    for (const err of compiled.errors) {
      errors.push(`${err.instancePath || "/"} ${err.message ?? "invalid"}`.trim());
    }
    return { valid: false, errors };
  }
  const page = doc as PageDoc;
  for (let i = 0; i < page.blocks.length; i++) {
    const b = page.blocks[i]!;
    if (b.kind === "table") {
      for (let r = 0; r < b.rows.length; r++) {
        const row = b.rows[r]!;
        const cells = Array.isArray(row) ? row : row.cells;
        if (cells.length !== b.columns.length) {
          errors.push(`/blocks/${i}/rows/${r} must have ${b.columns.length} cells`);
        }
      }
    }
    if ((b.kind === "path" || b.kind === "progress") && b.steps?.length) {
      for (let si = 0; si < b.steps.length; si++) {
        const img = b.steps[si]!.image;
        if (img && !safeMediaSrc(img.src)) {
          errors.push(`/blocks/${i}/steps/${si}/image/src unsafe or invalid media source`);
        }
      }
    }
    if (b.kind === "options") {
      const labels = b.options.map((o) => o.label);
      if (new Set(labels).size !== labels.length) {
        errors.push(`/blocks/${i}/options duplicate option labels`);
      }
      if (b.recommended && !labels.includes(b.recommended)) {
        errors.push(`/blocks/${i}/recommended "${b.recommended}" is not one of the option labels`);
      }
    }
    if (b.kind === "diagram" && b.arch) {
      for (const problem of validateArch(b.arch)) {
        errors.push(`/blocks/${i}/arch ${problem}`);
      }
    }
    if (b.kind === "video") {
      if (!safeMediaSrc(b.src)) {
        errors.push(`/blocks/${i}/src unsafe or invalid media source`);
      }
      if (b.poster && !safeMediaSrc(b.poster)) {
        errors.push(`/blocks/${i}/poster unsafe or invalid media source`);
      }
    }
    if (b.kind === "image" && !safeMediaSrc(b.src)) {
      errors.push(`/blocks/${i}/src unsafe or invalid media source`);
    }
    if (b.kind === "before_after") {
      if (typeof b.before !== "string" && !safeMediaSrc(b.before.src)) {
        errors.push(`/blocks/${i}/before/src unsafe or invalid media source`);
      }
      if (typeof b.after !== "string" && !safeMediaSrc(b.after.src)) {
        errors.push(`/blocks/${i}/after/src unsafe or invalid media source`);
      }
    }
    if (b.kind === "change") {
      if (b.media?.length) {
        for (let mi = 0; mi < b.media.length; mi++) {
          const m = b.media[mi]!;
          if (!safeMediaSrc(m.src)) {
            errors.push(`/blocks/${i}/media/${mi}/src unsafe or invalid media source`);
          }
          if (m.kind === "video" && m.poster && !safeMediaSrc(m.poster)) {
            errors.push(`/blocks/${i}/media/${mi}/poster unsafe or invalid media source`);
          }
        }
      }
      if (b.diagrams?.length) {
        for (let di = 0; di < b.diagrams.length; di++) {
          const d = b.diagrams[di]!;
          if (d.arch) {
            for (const problem of validateArch(d.arch)) {
              errors.push(`/blocks/${i}/diagrams/${di}/arch ${problem}`);
            }
          }
        }
      }
    }
  }
  return { valid: errors.length === 0, errors };
}
