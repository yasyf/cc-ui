import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { loadDecisionInput } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";

type Choice = { id: string; label: string };
type HostState = { records: Choice[]; current: Choice | null };
type ProbeStep = {
  selectedOnlyRecorded: number; pickRecordedDelta: number; confirmationMatched: boolean;
  recorded: Choice | null; clearedByUndo: boolean; failure: string | null;
};

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };

function buildHostHtml(choices: readonly Choice[], recordFirst: boolean): string {
  const savedExpr = recordFirst ? "choices[0]" : "choice";
  const choicesJson = JSON.stringify(choices).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body><main id="host"></main><script type="module">
import { mountAnswerPick } from "/index.js";
const choices = ${choicesJson};
const host = { records: [], current: null };
window.__pickHost = host;
const handle = mountAnswerPick(document.getElementById("host"), {
  choices,
  showPreview: false,
  onPick(choice) {
    const picked = ${savedExpr};
    const saved = { id: picked.id, label: picked.label };
    host.records.push(saved);
    host.current = saved;
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
  onUndo() {
    host.current = null;
    handle.setRecordState({ status: "idle" });
  },
});
document.documentElement.dataset.ready = "1";
</script></body></html>`;
}

function readHost(page: Page): Promise<HostState> {
  return page.evaluate(() => {
    const s = (window as unknown as { __pickHost: HostState }).__pickHost;
    return {
      records: s.records.map(({ id, label }) => ({ id, label })),
      current: s.current ? { id: s.current.id, label: s.current.label } : null,
    };
  });
}

async function runPhoneTapProbe(browser: Browser, url: string, targets: readonly Choice[]) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    const steps: ProbeStep[] = [];
    for (const target of targets) {
      const beforeCount = (await readHost(page)).records.length;
      await page.getByRole("option", { name: target.label, exact: true }).tap();
      const afterSelect = await readHost(page);
      const selectedOnlyRecorded = afterSelect.records.length - beforeCount;

      await page.getByRole("button", { name: `Pick "${target.label}"`, exact: true }).tap();
      const afterPick = await readHost(page);
      const pickRecordedDelta = afterPick.records.length - beforeCount;
      const status = page.getByRole("status");
      const confirmationMatched = await status.getByText(`Recorded: "${target.label}"`, { exact: true }).isVisible();

      await page.getByRole("button", { name: "Undo", exact: true }).tap();
      const afterUndo = await readHost(page);
      const clearedByUndo =
        afterUndo.current === null && afterUndo.records.length === afterPick.records.length && (await status.count()) === 0;

      let failure: string | null = null;
      if (selectedOnlyRecorded !== 0 || afterSelect.current !== null) failure = "recorded-on-select";
      else if (pickRecordedDelta !== 1) failure = `recorded-count:${pickRecordedDelta}`;
      else if (!confirmationMatched) failure = "confirmation-mismatch";
      else if (afterPick.current?.id !== target.id || afterPick.current?.label !== target.label) {
        failure = `wrong-recorded-identity:${afterPick.current?.id ?? "none"}`;
      } else if (!clearedByUndo) failure = "undo-did-not-clear";

      steps.push({ selectedOnlyRecorded, pickRecordedDelta, confirmationMatched, recorded: afterPick.current, clearedByUndo, failure });
    }
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return { steps, passed: steps.every((step) => step.failure === null) };
  } finally {
    await context.close();
  }
}

describe("invented-photo-archive phone pick control calibration", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test("same 390px tap probe passes working host and rejects host that records option 1", async () => {
    const decision = loadDecisionInput("invented-photo-archive").decision as unknown as { tiers: Choice[] };
    const choices = decision.tiers.map(({ id, label }) => ({ id, label }));
    expect(choices).toHaveLength(11);
    const [first, tenth, eleventh] = [choices[0], choices[9], choices[10]];
    if (!first || !tenth || !eleventh) throw new Error("Expected 11 invented-photo-archive tiers");
    expect([first.label, tenth.label, eleventh.label]).toEqual(["Standard (EU)", "Cold, one-year hold (EU)", "Flat-rate (EU)"]);

    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req) {
        const path = new URL(req.url).pathname;
        if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
        if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
        if (path === "/working") return new Response(buildHostHtml(choices, false), { headers: HTML_HEADERS });
        if (path === "/bad") return new Response(buildHostHtml(choices, true), { headers: HTML_HEADERS });
        return new Response("Not Found", { status: 404 });
      },
    });
    try {
      const base = `http://127.0.0.1:${server.port}`;
      const working = await runPhoneTapProbe(browser, `${base}/working`, [tenth, eleventh]);
      const bad = await runPhoneTapProbe(browser, `${base}/bad`, [tenth, eleventh]);

      expect(working.passed).toBe(true);
      expect(working.steps).toEqual([
        { selectedOnlyRecorded: 0, pickRecordedDelta: 1, confirmationMatched: true, recorded: tenth, clearedByUndo: true, failure: null },
        { selectedOnlyRecorded: 0, pickRecordedDelta: 1, confirmationMatched: true, recorded: eleventh, clearedByUndo: true, failure: null },
      ]);
      expect(bad.passed).toBe(false);
      expect(bad.steps).toEqual([
        { selectedOnlyRecorded: 0, pickRecordedDelta: 1, confirmationMatched: true, recorded: first, clearedByUndo: true, failure: `wrong-recorded-identity:${first.id}` },
        { selectedOnlyRecorded: 0, pickRecordedDelta: 1, confirmationMatched: true, recorded: first, clearedByUndo: true, failure: `wrong-recorded-identity:${first.id}` },
      ]);
    } finally {
      server.stop(true);
    }
  }, 20_000);
});
