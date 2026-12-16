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
        if (b.rows[r]!.length !== b.columns.length) {
          errors.push(`/blocks/${i}/rows/${r} must have ${b.columns.length} cells`);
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
  }
  return { valid: errors.length === 0, errors };
}
