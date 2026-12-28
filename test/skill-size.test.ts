import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

test("SKILL.md entry and description stay within their byte bounds", () => {
  const entry = readFileSync(resolve(import.meta.dir, "..", "skills", "cc-ui", "SKILL.md"));
  const description = /^description: (.*)$/m.exec(entry.toString("utf8"))?.[1] ?? "";
  expect(entry.byteLength).toBeLessThanOrEqual(4068);
  expect(Buffer.byteLength(description)).toBeGreaterThan(0);
  expect(Buffer.byteLength(description)).toBeLessThanOrEqual(300);
});
