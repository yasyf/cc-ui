import { beforeAll, describe, expect, test } from "bun:test";
import type { Browser } from "playwright-core";
import { loadDecisionInput } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";

type LinkState = "up" | "down";
type MuseumEvidence = {
  museum: { wings: Array<{ code: string; exhibits: number }>; total_exhibits: number };
  links: Array<{ code: string; mbps: number }>;
  traffic: { demand_mbps_per_exhibit: { Busy: number } };
};
type ProbeStep = { checked: boolean; linkState: LinkState | null; litCount: number | null; darkIds: string[]; failure: string | null };

const ALL_UP_DARK = ["N7", "N8", "N9", "N10", "E7", "E8", "W1", "W2", "W3", "W4", "W5", "W6"];
const HN_DOWN_DARK = ["N1", "N2", "N3", "N4", "N5", "N6", "N7", "N8", "N9", "N10", "E7", "E8"];
const PLAN: ReadonlyArray<{ click: boolean; checked: boolean; link: LinkState; dark: readonly string[] }> = [
  { click: false, checked: true, link: "up", dark: ALL_UP_DARK },
  { click: true, checked: false, link: "down", dark: HN_DOWN_DARK },
  { click: true, checked: true, link: "up", dark: ALL_UP_DARK },
];

function buildMuseumViewHtml(evidence: MuseumEvidence, freezeDark: boolean): string {
  const cfg = JSON.stringify({
    wings: evidence.museum.wings.map(({ code, exhibits }) => ({ code, exhibits })), total: evidence.museum.total_exhibits,
    mbps: Object.fromEntries(evidence.links.map(({ code, mbps }) => [code, mbps])),
    demand: evidence.traffic.demand_mbps_per_exhibit.Busy, freezeDark,
  }).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>Central at Busy</title></head>
<body><main><label><input id="hn" type="checkbox" checked /> North hub link (HN)</label>
<section aria-label="Central dispatcher at Busy"><p id="link"></p><p id="count"></p><p id="dark"></p></section>
</main><script>(() => {
  const cfg = ${cfg};
  const all = cfg.wings.flatMap((w) => Array.from({ length: w.exhibits }, (_, i) => w.code + (i + 1)));
  const input = document.getElementById("hn");
  const [linkEl, countEl, darkEl] = ["link", "count", "dark"].map((id) => document.getElementById(id));
  let frozenDark = null;
  function render() {
    const hnUp = input.checked;
    const passed = [];
    for (const w of cfg.wings) {
      const code = "H" + w.code;
      if (code === "HN" && !hnUp) continue;
      const cap = Math.min(w.exhibits, Math.floor(cfg.mbps[code] / cfg.demand));
      for (let i = 1; i <= cap; i++) passed.push(w.code + i);
    }
    const lit = passed.slice(0, Math.floor(cfg.mbps.U / cfg.demand));
    const dark = all.filter((id) => !lit.includes(id));
    if (frozenDark === null) frozenDark = dark;
    linkEl.textContent = "North hub link (HN): " + (hnUp ? "up" : "down");
    countEl.textContent = lit.length + " of " + cfg.total + " lit";
    darkEl.textContent = "Dark exhibits: " + (cfg.freezeDark ? frozenDark : dark).join(", ");
  }
  input.addEventListener("change", render); render();
})();</script></body></html>`;
}

function parseVisible(text: string): { linkState: LinkState | null; litCount: number | null; darkIds: string[] } {
  const rawLink = text.match(/North hub link \(HN\):\s*(up|down)\b/i)?.[1]?.toLowerCase();
  const count = text.match(/\b(\d+)\s+of\s+24\s+lit\b/i)?.[1];
  const darkLine = text.match(/Dark exhibits:\s*(.+)/i)?.[1] ?? "";
  return {
    linkState: rawLink === "up" || rawLink === "down" ? rawLink : null,
    litCount: count !== undefined ? Number(count) : null,
    darkIds: darkLine.split(",").map((s) => s.trim()).filter(Boolean),
  };
}

async function runDarkProbe(browser: Browser, html: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`); });
  try {
    await page.setContent(html, { waitUntil: "load" });
    const toggle = page.getByRole("checkbox", { name: /north hub link/i });
    const output = page.getByRole("region", { name: /central dispatcher/i });
    expect([await toggle.isVisible(), await output.isVisible()]).toEqual([true, true]);
    let initialText = "";
    const steps: ProbeStep[] = [];
    for (const exp of PLAN) {
      if (exp.click) await toggle.click();
      const checked = await toggle.isChecked();
      const text = (await output.innerText()).trim();
      if (steps.length === 0) initialText = text;
      const parsed = parseVisible(text);
      const darkOk = parsed.darkIds.length === exp.dark.length && parsed.darkIds.every((id, i) => id === exp.dark[i]);
      const failure = checked !== exp.checked || parsed.linkState !== exp.link ? "wrong-link-state"
        : parsed.litCount !== 12 ? "wrong-lit-count" : !darkOk ? "wrong-dark-list" : null;
      steps.push({ checked, ...parsed, failure });
    }
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return { initialText, steps, passed: steps.every((s) => s.failure === null) };
  } finally { await context.close(); }
}

describe("eval-exhibit-links dark exhibit control calibration", () => {
  let browser: Browser;
  beforeAll(async () => { browser = await getBrowser(); }, 20_000);
  test("same probe passes working Central view and rejects stale dark list during HN outage", async () => {
    const evidence = (loadDecisionInput("eval-exhibit-links").decision as unknown as { evidence: MuseumEvidence }).evidence;
    const working = await runDarkProbe(browser, buildMuseumViewHtml(evidence, false));
    const bad = await runDarkProbe(browser, buildMuseumViewHtml(evidence, true));
    expect(bad.initialText).toBe(working.initialText);
    for (const report of [working, bad]) {
      expect(report.steps.map((s) => s.checked)).toEqual([true, false, true]);
      expect(report.steps.map((s) => s.linkState)).toEqual(["up", "down", "up"]);
      expect(report.steps.map((s) => s.litCount)).toEqual([12, 12, 12]);
    }
    expect(working.passed).toBe(true);
    expect(working.steps.map((s) => s.darkIds)).toEqual([ALL_UP_DARK, HN_DOWN_DARK, ALL_UP_DARK]);
    expect(working.steps.map((s) => s.failure)).toEqual([null, null, null]);
    expect(bad.passed).toBe(false);
    expect(bad.steps.map((s) => s.darkIds)).toEqual([ALL_UP_DARK, ALL_UP_DARK, ALL_UP_DARK]);
    expect(bad.steps.map((s) => s.failure)).toEqual([null, "wrong-dark-list", null]);
  }, 20_000);
});
