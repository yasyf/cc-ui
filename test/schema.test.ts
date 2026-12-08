import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import Ajv2020 from "ajv/dist/2020";
import { BLOCK_EXAMPLES, COMPOSITE_EXAMPLE } from "../src/examples.ts";
import { PAGE_SCHEMA } from "../src/schema.ts";
import { validatePageDoc } from "../src/validate.ts";

const distSchemaPath = resolve(import.meta.dir, "..", "dist", "page.schema.json");
const distSchema = JSON.parse(readFileSync(distSchemaPath, "utf8"));
const distAjv = new Ajv2020({ allErrors: true, strict: false });
const distValidate = distAjv.compile(distSchema);

describe("page.schema.json", () => {
  test("dist/page.schema.json matches source schema", () => {
    expect(distSchema).toEqual(PAGE_SCHEMA);
  });

  for (const example of BLOCK_EXAMPLES) {
    test(`validates example: ${example.id} (${example.kind})`, () => {
      expect(distValidate(example.doc)).toBe(true);
      const res = validatePageDoc(example.doc);
      expect(res.valid).toBe(true);
      expect(res.errors).toEqual([]);
    });
  }

  test("validates composite full-page example", () => {
    expect(distValidate(COMPOSITE_EXAMPLE.doc)).toBe(true);
    const res = validatePageDoc(COMPOSITE_EXAMPLE.doc);
    expect(res.valid).toBe(true);
  });

  test("validates README run example and bound run shape", () => {
    const readme = readFileSync(resolve(import.meta.dir, "..", "README.md"), "utf8");
    const match = readme.match(/### `run`[\s\S]*?```json\n([\s\S]*?)\n```/);
    expect(match).not.toBeNull();
    const readmeRunDoc = JSON.parse(match![1]!);
    expect(distValidate(readmeRunDoc)).toBe(true);
    expect(validatePageDoc(readmeRunDoc).valid).toBe(true);

    const boundRunDoc = {
      title: "Bound run",
      blocks: [{ kind: "run", run: "run-1092", scope: "lane:ssql-v2" }],
    };
    expect(distValidate(boundRunDoc)).toBe(true);
    expect(validatePageDoc(boundRunDoc).valid).toBe(true);
  });

  test("rejects malformed run blocks", () => {
    expect(validatePageDoc({ title: "Empty run", blocks: [{ kind: "run" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Negative spend", blocks: [{ kind: "run", run: "run-1", dollars: -1 }] }).valid).toBe(false);
    expect(
      validatePageDoc({ title: "Negative tokens", blocks: [{ kind: "run", run: "run-1", tokens: { input: -5 } }] }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({ title: "Produced without title", blocks: [{ kind: "run", run: "run-1", produced: [{ path: "a.md" }] }] }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({ title: "Step without tool", blocks: [{ kind: "run", run: "run-1", steps: [{ arg: "ls" }] }] }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({ title: "Run extra prop", blocks: [{ kind: "run", run: "run-1", extra: true }] }).valid,
    ).toBe(false);
  });

  test("validates every supported scope form", () => {
    for (const scope of ["ask:ask-1072", "lane:ssql-v2", "priority:p1", "all"] as const) {
      const doc = { title: "Scope check", blocks: [{ kind: "tasks", scope }] };
      expect(validatePageDoc(doc).valid).toBe(true);
    }
  });

  test("rejects invalid scopes, unknown kinds, bad options, and bad tables", () => {
    expect(validatePageDoc({ title: "Bad scope", blocks: [{ kind: "tasks", scope: "project:foo" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Empty blocks", blocks: [] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Unknown", blocks: [{ kind: "unknown_widget" }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Extra prop", blocks: [{ kind: "text", text: "ok", bogus: 1 }] }).valid).toBe(false);
    expect(validatePageDoc({ title: "Empty custom", blocks: [{ kind: "custom", height: 200 }] }).valid).toBe(false);
    expect(
      validatePageDoc({
        title: "Bad table width",
        blocks: [{ kind: "table", columns: ["A", "B"], rows: [["only-one"]] }],
      }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({
        title: "Bad recommended option",
        blocks: [
          {
            kind: "options",
            recommended: "Missing",
            options: [{ label: "Alpha" }, { label: "Beta" }],
          },
        ],
      }).valid,
    ).toBe(false);
    expect(
      validatePageDoc({
        title: "Label too long",
        blocks: [
          {
            kind: "options",
            options: [{ label: "A".repeat(31) }, { label: "Beta" }],
          },
        ],
      }).valid,
    ).toBe(false);
  });
});
