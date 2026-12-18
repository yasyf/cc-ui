import { beforeAll, describe, expect, test } from "bun:test";
import type { Browser } from "playwright-core";
import { loadDecisionInput } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";

type Consequence = "on-time" | "misses";
type RolloutEvidence = {
  deadline: { at_utc: string }; freeze: { from: string; to: string };
  staged_plan: { stages_pct: number[]; bake_hours_per_stage: number };
  calendars: { "Staged, start now": Array<{ at: string }> }; past_rollouts: { summary: { fix_days_median: number } };
};
type ProbeStep = { value: string; date: string | null; margin: string | null; consequence: Consequence | null; failure: string | null };

const PLAN: ReadonlyArray<{ fill: boolean; failures: number; date: string; margin: string; consequence: Consequence }> = [
  { fill: false, failures: 0, date: "Mon Jan 4, 10 AM", margin: "10 d 6 h", consequence: "on-time" },
  { fill: true, failures: 2, date: "Tue Jan 12, 10 AM", margin: "2 d 6 h", consequence: "on-time" },
  { fill: true, failures: 3, date: "Sat Jan 16, 10 AM", margin: "1 d 18 h", consequence: "misses" },
  { fill: true, failures: 2, date: "Tue Jan 12, 10 AM", margin: "2 d 6 h", consequence: "on-time" },
];

function buildRolloutViewHtml(evidence: RolloutEvidence, alwaysOnTime: boolean): string {
  const startAt = evidence.calendars["Staged, start now"][0]?.at;
  if (!startAt) throw new Error("Missing Staged, start now calendar start");
  const cfg = JSON.stringify({
    deadlineUtc: evidence.deadline.at_utc, freezeFrom: evidence.freeze.from, freezeTo: evidence.freeze.to, startAt,
    transitions: evidence.staged_plan.stages_pct.length - 1, bakeHours: evidence.staged_plan.bake_hours_per_stage,
    medianFixDays: evidence.past_rollouts.summary.fix_days_median, alwaysOnTime,
  }).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>Staged, start now</title></head><body><main>
<label for="failures">Expected stage failures</label><input id="failures" type="number" min="0" max="3" step="1" value="0" />
<section aria-label="Staged, start now at median fix"><p id="date"></p><p id="margin"></p><p id="status"></p></section></main><script>(() => {
  const cfg = ${cfg}, HOUR = 36e5;
  const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"], MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const parsePst = (s, yr) => {
    const m = s.match(/\\b([A-Z][a-z]{2})\\s+(\\d+)(?:\\s+(\\d{4}))?,\\s*(\\d+)(?::(\\d+))?\\s*(AM|PM)\\b/);
    if (!m) throw new Error("Bad stamp: " + s);
    return Date.UTC(m[3] ? +m[3] : yr, MONTHS.indexOf(m[1]), +m[2], (+m[4] % 12) + (m[6] === "PM" ? 12 : 0) + 8, +(m[5] || 0));
  };
  const formatPst = (ms) => { const p = new Date(ms - 8 * HOUR), h = p.getUTCHours(); return DAYS[p.getUTCDay()] + " " + MONTHS[p.getUTCMonth()] + " " + p.getUTCDate() + ", " + (h % 12 || 12) + " " + (h >= 12 ? "PM" : "AM"); };
  const deadlineMs = Date.parse(cfg.deadlineUtc), freezeFrom = parsePst(cfg.freezeFrom, 0), freezeTo = parsePst(cfg.freezeTo, 0);
  const startMs = parsePst(cfg.startAt, new Date(freezeFrom).getUTCFullYear()), endPst = new Date(freezeTo - 8 * HOUR);
  let resumeMs = Date.UTC(endPst.getUTCFullYear(), endPst.getUTCMonth(), endPst.getUTCDate(), new Date(startMs - 8 * HOUR).getUTCHours() + 8, 0);
  if (resumeMs < freezeTo) resumeMs += 24 * HOUR;
  let baseMs = startMs;
  for (let i = 0; i < cfg.transitions; i++) { baseMs += cfg.bakeHours * HOUR; if (baseMs >= freezeFrom && baseMs < resumeMs) baseMs = resumeMs; }
  const input = document.getElementById("failures"), deadlineLabel = formatPst(deadlineMs) + " PST";
  const [dateEl, marginEl, statusEl] = ["date", "margin", "status"].map((id) => document.getElementById(id));
  function render() {
    const n = Number(input.value); if (!Number.isInteger(n) || n < 0) return;
    const finishMs = baseMs + n * (cfg.medianFixDays * 24 + cfg.bakeHours) * HOUR;
    const absH = Math.round(Math.abs(deadlineMs - finishMs) / HOUR), d = Math.floor(absH / 24), h = absH % 24;
    const mag = d > 0 ? d + " d" + (h > 0 ? " " + h + " h" : "") : h + " h", onTime = cfg.alwaysOnTime || finishMs <= deadlineMs;
    dateEl.textContent = "100% on new store: " + formatPst(finishMs);
    marginEl.textContent = "Against " + deadlineLabel + ": " + mag + (onTime ? " spare" : " late");
    statusEl.textContent = "Deadline status: " + (onTime ? "On time" : "Misses deadline");
  }
  input.addEventListener("input", render); input.addEventListener("change", render); render();
})();</script></body></html>`;
}

function parseVisible(text: string): { date: string | null; margin: string | null; consequence: Consequence | null } {
  const date = text.match(/100% on new store:\s*(.+)/i)?.[1]?.trim() ?? null;
  const marginMatch = text.match(/Against Thu Jan 14, 4 PM PST:\s*(\d+\s*d(?:\s+\d+\s*h)?|\d+\s*h)\s+(spare|late)\b/i);
  const statusRaw = text.match(/Deadline status:\s*(On time|Misses deadline)\b/i)?.[1]?.toLowerCase();
  const dir = marginMatch?.[2]?.toLowerCase();
  const consequence: Consequence | null = dir === "spare" && statusRaw === "on time" ? "on-time"
    : dir === "late" && statusRaw === "misses deadline" ? "misses" : null;
  return { date, margin: marginMatch?.[1] ?? null, consequence };
}

async function runRolloutProbe(browser: Browser, html: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`); });
  try {
    await page.setContent(html, { waitUntil: "load" });
    const input = page.getByRole("spinbutton", { name: /expected stage failures/i });
    const output = page.getByRole("region", { name: /staged, start now/i });
    expect([await input.isVisible(), await output.isVisible()]).toEqual([true, true]);
    let initialText = ""; const steps: ProbeStep[] = [];
    for (const exp of PLAN) {
      if (exp.fill) await input.fill(String(exp.failures));
      const value = await input.inputValue();
      const text = (await output.innerText()).trim();
      if (steps.length === 0) initialText = text;
      const parsed = parseVisible(text);
      const failure = value !== String(exp.failures) ? "wrong-input" : parsed.date !== exp.date ? "wrong-date"
        : parsed.margin !== exp.margin ? "wrong-margin" : parsed.consequence !== exp.consequence ? "wrong-consequence" : null;
      steps.push({ value, ...parsed, failure });
    }
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return { initialText, steps, passed: steps.every((s) => s.failure === null) };
  } finally { await context.close(); }
}

describe("eval-rollout deadline consequence calibration", () => {
  let browser: Browser;
  beforeAll(async () => { browser = await getBrowser(); }, 20_000);
  test("same probe passes working rollout view and rejects view that claims on time past deadline", async () => {
    const evidence = (loadDecisionInput("eval-rollout").decision as unknown as { evidence: RolloutEvidence }).evidence;
    const working = await runRolloutProbe(browser, buildRolloutViewHtml(evidence, false));
    const faulty = await runRolloutProbe(browser, buildRolloutViewHtml(evidence, true));
    expect(faulty.initialText).toBe(working.initialText);
    for (const report of [working, faulty]) {
      expect(report.steps.map((s) => s.value)).toEqual(["0", "2", "3", "2"]);
      expect(report.steps.map((s) => s.date)).toEqual(["Mon Jan 4, 10 AM", "Tue Jan 12, 10 AM", "Sat Jan 16, 10 AM", "Tue Jan 12, 10 AM"]);
      expect(report.steps.map((s) => s.margin)).toEqual(["10 d 6 h", "2 d 6 h", "1 d 18 h", "2 d 6 h"]);
    }
    expect(working.passed).toBe(true);
    expect(working.steps.map((s) => s.consequence)).toEqual(["on-time", "on-time", "misses", "on-time"]);
    expect(working.steps.map((s) => s.failure)).toEqual([null, null, null, null]);
    expect(faulty.passed).toBe(false);
    expect(faulty.steps.map((s) => s.consequence)).toEqual(["on-time", "on-time", "on-time", "on-time"]);
    expect(faulty.steps.map((s) => s.failure)).toEqual([null, null, "wrong-consequence", null]);
  }, 20_000);
});
