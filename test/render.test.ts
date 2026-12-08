import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { BLOCK_EXAMPLES, COMPOSITE_EXAMPLE, DEMO_NOW } from "../src/examples.ts";
import { launchChromium, shotDocument } from "../src/shot.ts";

let browser: Browser;

beforeAll(async () => {
  browser = await launchChromium();
});

afterAll(async () => {
  await browser.close();
});

describe("render gate at 1280px and 390px", () => {
  for (const example of BLOCK_EXAMPLES) {
    test(
      `renders ${example.id} (${example.kind}) without overflow or errors`,
      async () => {
        const res = await shotDocument({
          doc: example.doc,
          rows: example.rows,
          widths: [1280, 390],
          now: DEMO_NOW,
          browser,
        });
        expect(res.valid).toBe(true);
        expect(res.audits).toHaveLength(2);
        for (const audit of res.audits) {
          expect(audit.faults).toEqual([]);
          expect(audit.overflow).toBe(false);
          expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
        }
        expect(res.passed).toBe(true);
      },
      20_000,
    );
  }

  test(
    "renders full composite page at 1280px and 390px without overflow",
    async () => {
      const res = await shotDocument({
        doc: COMPOSITE_EXAMPLE.doc,
        rows: COMPOSITE_EXAMPLE.rows,
        widths: [1280, 390],
        now: DEMO_NOW,
        browser,
      });
      expect(res.valid).toBe(true);
      expect(res.passed).toBe(true);
      for (const audit of res.audits) {
        expect(audit.faults).toEqual([]);
        expect(audit.overflow).toBe(false);
      }
    },
    20_000,
  );

  test(
    "cc-ui shot CLI outputs valid PNGs for 1280/390 gate and 1200 Slack width",
    async () => {
      const scratch = mkdtempSync(join(tmpdir(), "cc-ui-shot-"));
      try {
        const docPath = join(scratch, "doc.json");
        const rowsPath = join(scratch, "rows.json");
        const outDir = join(scratch, "gate");
        const slackOut = join(scratch, "slack.png");
        writeFileSync(docPath, JSON.stringify(COMPOSITE_EXAMPLE.doc));
        writeFileSync(rowsPath, JSON.stringify(COMPOSITE_EXAMPLE.rows));

        const cli = resolve(import.meta.dir, "..", "bin", "cc-ui.ts");
        const gateProc = Bun.spawnSync(["bun", cli, "shot", docPath, "--rows", rowsPath, "--now", String(DEMO_NOW), "--out", outDir]);
        expect(gateProc.exitCode).toBe(0);
        const desktopPng = readFileSync(join(outDir, "desktop-1280.png"));
        const mobilePng = readFileSync(join(outDir, "mobile-390.png"));
        expect(desktopPng.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
        expect(mobilePng.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));

        const slackProc = Bun.spawnSync([
          "bun",
          cli,
          "shot",
          docPath,
          "--rows",
          rowsPath,
          "--now",
          String(DEMO_NOW),
          "--width",
          "1200",
          "--out",
          slackOut,
        ]);
        expect(slackProc.exitCode).toBe(0);
        const slackPng = readFileSync(slackOut);
        expect(slackPng.subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
      } finally {
        rmSync(scratch, { recursive: true, force: true });
      }
    },
    30_000,
  );
});
