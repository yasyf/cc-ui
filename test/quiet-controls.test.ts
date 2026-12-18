import { beforeAll, describe, expect, test } from "bun:test";
import type { Browser } from "playwright-core";
import { loadDecisionInput } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";

type LapseState = "no-lapse" | "lapses";
type QuietDecision = {
  page: {
    options: Array<{ adjustable?: { hold_min: number } }>;
    evidence: {
      night_alerts: Array<{ id: string; at: string; breaks_at: string | null }>;
      harm_if_late: Array<{ alert: string; fix_takes_min: number }>;
      hold_sweep_for_your_rules: Array<{ hold_min: number }>;
    };
  };
};
type ProbeStep = { holdMin: number | null; rings: string | null; renewed: string | null; status: LapseState | null; downMin: number | null; failure: string | null };

const PLAN: ReadonlyArray<{ set: number | null; holdMin: number; rings: string; renewed: string; status: LapseState; downMin: number }> = [
  { set: null, holdMin: 10, rings: "04:05", renewed: "04:15", status: "no-lapse", downMin: 0 },
  { set: 55, holdMin: 55, rings: "04:50", renewed: "05:00", status: "no-lapse", downMin: 0 },
  { set: 56, holdMin: 56, rings: "04:51", renewed: "05:01", status: "lapses", downMin: 1 },
  { set: 54, holdMin: 54, rings: "04:49", renewed: "04:59", status: "no-lapse", downMin: 0 },
];

function buildQuietViewHtml(decision: QuietDecision, checkRingOnly: boolean): string {
  const baseHold = decision.page.options.find((o) => o.adjustable)?.adjustable?.hold_min;
  const cert = decision.page.evidence.night_alerts.find((a) => a.id === "a22");
  const harm = decision.page.evidence.harm_if_late.find((h) => h.alert === "a22");
  const holds = decision.page.evidence.hold_sweep_for_your_rules.map((r) => r.hold_min);
  if (baseHold === undefined || !cert?.breaks_at || !harm || holds.length === 0) throw new Error("missing quiet-hours hold evidence");
  const minHold = Math.min(...holds), maxHold = Math.max(...holds);
  const cfg = JSON.stringify({ at: cert.at, breaksAt: cert.breaks_at, fixMin: harm.fix_takes_min, minHold, maxHold, checkRingOnly }).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>Quiet-hours rule hold</title></head>
<body><main><label for="hold">Rule hold (minutes)</label>
<input id="hold" type="number" min="${minHold}" max="${maxHold}" step="1" value="${baseHold}" />
<section aria-label="Sign-in certificate deadline"><p id="rings"></p><p id="renewed"></p><p id="status"></p></section>
</main><script>(() => {
  const cfg = ${cfg};
  const toMins = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return (h >= 22 ? h - 22 : h + 2) * 60 + m; };
  const fmtClock = (mins) => { const t = (22 * 60 + mins) % (24 * 60); return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); };
  const arrives = toMins(cfg.at), expires = toMins(cfg.breaksAt);
  const input = document.getElementById("hold");
  const [ringsEl, renewedEl, statusEl] = ["rings", "renewed", "status"].map((id) => document.getElementById(id));
  function render() {
    const hold = Number(input.value);
    if (input.value === "" || !Number.isInteger(hold) || hold < cfg.minHold || hold > cfg.maxHold) return;
    const ringAt = arrives + hold, renewedAt = ringAt + cfg.fixMin;
    const downMin = Math.max(0, (cfg.checkRingOnly ? ringAt : renewedAt) - expires);
    ringsEl.textContent = "Certificate rings: " + fmtClock(ringAt);
    renewedEl.textContent = "Certificate renewed: " + fmtClock(renewedAt);
    statusEl.textContent = downMin > 0 ? "Sign-in status: lapses (" + downMin + " min down)" : "Sign-in status: no lapse (0 min down)";
  }
  input.addEventListener("input", render); input.addEventListener("change", render); render();
})();</script></body></html>`;
}

function parseVisible(text: string): Omit<ProbeStep, "holdMin" | "failure"> {
  const rings = text.match(/Certificate rings:\s*(\d{2}:\d{2})/)?.[1] ?? null;
  const renewed = text.match(/Certificate renewed:\s*(\d{2}:\d{2})/)?.[1] ?? null;
  const statusLine = text.match(/Sign-in status:\s*(.+)/)?.[1]?.trim() ?? "";
  const rawDown = statusLine.match(/\b(\d+)\s+min down\b/i)?.[1];
  const hasLapse = /\blapses\b/i.test(statusLine), hasNoLapse = /\bno lapse\b/i.test(statusLine);
  const status: LapseState | null = hasLapse && !hasNoLapse ? "lapses" : hasNoLapse && !hasLapse ? "no-lapse" : null;
  return { rings, renewed, status, downMin: rawDown !== undefined ? Number(rawDown) : null };
}

async function runQuietProbe(browser: Browser, html: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`); });
  try {
    await page.setContent(html, { waitUntil: "load" });
    const input = page.getByRole("spinbutton", { name: /rule hold/i });
    const output = page.getByRole("region", { name: /sign-in certificate deadline/i });
    expect([await input.isVisible(), await output.isVisible()]).toEqual([true, true]);
    expect([await input.getAttribute("min"), await input.getAttribute("max")]).toEqual(["0", "60"]);
    let initialText = "";
    const steps: ProbeStep[] = [];
    for (const exp of PLAN) {
      if (exp.set !== null) await input.fill(String(exp.set));
      const rawHold = await input.inputValue();
      const holdMin = rawHold === "" ? null : Number(rawHold);
      const text = (await output.innerText()).trim();
      if (steps.length === 0) initialText = text;
      const parsed = parseVisible(text);
      const failure = holdMin !== exp.holdMin ? "wrong-hold"
        : parsed.rings !== exp.rings || parsed.renewed !== exp.renewed ? "wrong-timing"
        : parsed.status !== exp.status || parsed.downMin !== exp.downMin ? "wrong-lapse" : null;
      steps.push({ holdMin, ...parsed, failure });
    }
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return { initialText, steps, passed: steps.every((s) => s.failure === null) };
  } finally { await context.close(); }
}

describe("invented-quiet-hours rule hold calibration", () => {
  let browser: Browser;
  beforeAll(async () => { browser = await getBrowser(); }, 20_000);
  test("same probe passes working rule-hold view and rejects missed lapse just past 55 min", async () => {
    const decision = loadDecisionInput("invented-quiet-hours").decision as unknown as QuietDecision;
    const working = await runQuietProbe(browser, buildQuietViewHtml(decision, false));
    const bad = await runQuietProbe(browser, buildQuietViewHtml(decision, true));
    expect(bad.initialText).toBe(working.initialText);
    for (const report of [working, bad]) {
      expect(report.steps.map((s) => s.holdMin)).toEqual([10, 55, 56, 54]);
      expect(report.steps.map((s) => [s.rings, s.renewed])).toEqual([["04:05", "04:15"], ["04:50", "05:00"], ["04:51", "05:01"], ["04:49", "04:59"]]);
    }
    expect(working.passed).toBe(true);
    expect(working.steps.map((s) => [s.status, s.downMin])).toEqual([["no-lapse", 0], ["no-lapse", 0], ["lapses", 1], ["no-lapse", 0]]);
    expect(working.steps.map((s) => s.failure)).toEqual([null, null, null, null]);
    expect(bad.passed).toBe(false);
    expect(bad.steps.map((s) => [s.status, s.downMin])).toEqual([["no-lapse", 0], ["no-lapse", 0], ["no-lapse", 0], ["no-lapse", 0]]);
    expect(bad.steps.map((s) => s.failure)).toEqual([null, null, "wrong-lapse", null]);
  }, 20_000);
});
