import { beforeAll, describe, expect, test } from "bun:test";
import type { Browser } from "playwright-core";
import { loadDecisionInput } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";

type GardenDecision = {
  volunteers: { signed_up_today: number; hours_each: number };
  changeable_inputs: Array<{ id: string; label: string; range?: [number, number]; step?: number }>;
  features: Array<{ label: string; hours: number; welcome_points: number; needs: Array<string | { any_of: string[] }>; exclusive_with: string | null }>;
};

const WIN_10 = ["Rain barrels", "Raised beds", "Tool shed", "Kids' plot"];
const WIN_11 = ["Rain barrels", "Raised beds", "Tool shed", "Seed library", "Kids' plot"];
const LOSE_11 = ["Rain barrels", "Raised beds", "Tool shed", "Opening-day market"];
const PLAN: ReadonlyArray<{ fill: number | null; signUps: number; budgetHours: number; points: number; hours: number; winner: readonly string[]; competing: ReadonlyArray<readonly string[]> }> = [
  { fill: null, signUps: 10, budgetHours: 150, points: 21, hours: 150, winner: WIN_10, competing: [] },
  { fill: 11, signUps: 11, budgetHours: 165, points: 24, hours: 165, winner: WIN_11, competing: [WIN_11, LOSE_11] },
  { fill: 10, signUps: 10, budgetHours: 150, points: 21, hours: 150, winner: WIN_10, competing: [] },
];
const splitList = (raw: string) => raw.split(",").map((s) => s.trim()).filter(Boolean);
const sameList = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const toNum = (s: string | undefined) => (s !== undefined ? Number(s) : null);

function buildGardenViewHtml(decision: GardenDecision, pickWrongTie: boolean): string {
  const control = decision.changeable_inputs.find((c) => c.id === "signed_up_volunteers");
  if (!control?.range || control.step === undefined) throw new Error("Missing signed_up_volunteers control");
  const [min, max] = control.range, labelHtml = control.label.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const cfg = JSON.stringify({ hoursEach: decision.volunteers.hours_each, min, max, pickWrongTie,
    features: decision.features.map(({ label, hours, welcome_points, needs, exclusive_with }) => ({ label, hours, welcome_points, needs, exclusive_with })),
  }).replace(/</g, "\\u003c");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" /><title>Garden opening scope</title></head>
<body><main><label for="sign-ups">${labelHtml}</label>
<input id="sign-ups" type="number" min="${min}" max="${max}" step="${control.step}" value="${decision.volunteers.signed_up_today}" />
<section aria-label="Winning garden scope"><p id="budget"></p><p id="score"></p><p id="winner"></p><p id="tied"></p></section>
</main><script>(() => {
  const cfg = ${cfg}, input = document.getElementById("sign-ups");
  const [budgetEl, scoreEl, winnerEl, tiedEl] = ["budget", "score", "winner", "tied"].map((k) => document.getElementById(k));
  const needOk = (labels, n) => typeof n === "string" ? labels.has(n) : n.any_of.some((a) => labels.has(a));
  const legal = [];
  for (let mask = 0; mask < (1 << cfg.features.length); mask++) {
    const picked = cfg.features.filter((_, i) => (mask & (1 << i)) !== 0);
    const labels = new Set(picked.map((f) => f.label)), ex = picked.map((f) => f.exclusive_with).filter((e) => e !== null);
    if (ex.length !== new Set(ex).size || !picked.every((f) => f.needs.every((n) => needOk(labels, n)))) continue;
    legal.push({ mask, labels: picked.map((f) => f.label), hours: picked.reduce((s, f) => s + f.hours, 0), points: picked.reduce((s, f) => s + f.welcome_points, 0) });
  }
  const compare = (a, b) => a.points !== b.points ? b.points - a.points : a.hours !== b.hours ? a.hours - b.hours
    : a.mask === b.mask ? 0 : (a.mask & ((a.mask ^ b.mask) & -(a.mask ^ b.mask))) ? -1 : 1;
  const render = () => {
    const signUps = Number(input.value);
    if (!Number.isInteger(signUps) || signUps < cfg.min || signUps > cfg.max) return;
    const budget = signUps * cfg.hoursEach, ranked = legal.filter((b) => b.hours <= budget).sort(compare);
    const tied = ranked.filter((b) => b.points === ranked[0].points && b.hours === ranked[0].hours);
    const chosen = cfg.pickWrongTie && tied.length > 1 ? tied[tied.length - 1] : tied[0];
    budgetEl.textContent = "Signed-up volunteers: " + signUps + " (" + budget + " hours)";
    scoreEl.textContent = "Winning score: " + chosen.points + " points, " + chosen.hours + " hours" + (tied.length > 1 ? " (tied)" : "");
    winnerEl.textContent = "Winner features: " + chosen.labels.join(", ");
    tiedEl.textContent = "Competing bundles: " + (tied.length > 1 ? tied.map((b) => b.labels.join(", ")).join(" | ") : "none");
  };
  input.addEventListener("input", render); input.addEventListener("change", render); render();
})();</script></body></html>`;
}

function parseVisible(text: string) {
  const vol = text.match(/Signed-up volunteers:\s*(\d+)\s*\((\d+)\s*hours\)/i), score = text.match(/Winning score:\s*(\d+)\s*points,\s*(\d+)\s*hours(\s*\(tied\))?/i);
  const tiedLine = text.match(/Competing bundles:\s*(.+)/i)?.[1]?.trim() ?? "";
  return {
    signUps: toNum(vol?.[1]), budgetHours: toNum(vol?.[2]), points: toNum(score?.[1]), hours: toNum(score?.[2]),
    tied: Boolean(score?.[3]), winnerFeatures: splitList(text.match(/Winner features:\s*(.+)/i)?.[1]?.trim() ?? ""),
    competingBundles: /^none$/i.test(tiedLine) || !tiedLine ? [] : tiedLine.split("|").map(splitList),
  };
}

async function runGardenProbe(browser: Browser, html: string) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage(), errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => { if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`); });
  try {
    await page.setContent(html, { waitUntil: "load" });
    const input = page.getByRole("spinbutton", { name: /signed-up volunteers/i }), output = page.getByRole("region", { name: /winning garden scope/i });
    expect([await input.isVisible(), await output.isVisible()]).toEqual([true, true]);
    const steps: Array<ReturnType<typeof parseVisible> & { inputSignUps: number; visibleText: string; failure: string | null }> = [];
    for (const exp of PLAN) {
      if (exp.fill !== null) await input.fill(String(exp.fill));
      const inputSignUps = Number(await input.inputValue()), visibleText = (await output.innerText()).trim(), parsed = parseVisible(visibleText);
      const competingOk = parsed.competingBundles.length === exp.competing.length && parsed.competingBundles.every((b, i) => sameList(b, exp.competing[i] ?? []));
      const failure = inputSignUps !== exp.signUps || parsed.signUps !== exp.signUps || parsed.budgetHours !== exp.budgetHours ? "wrong-sign-ups"
        : parsed.points !== exp.points || parsed.hours !== exp.hours || parsed.tied !== (exp.competing.length > 1) ? "wrong-score"
        : !competingOk ? "wrong-competing-bundles" : !sameList(parsed.winnerFeatures, exp.winner) ? "wrong-winner-features" : null;
      steps.push({ inputSignUps, ...parsed, visibleText, failure });
    }
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return { initialText: steps[0]?.visibleText ?? "", steps, passed: steps.every((s) => s.failure === null) };
  } finally { await context.close(); }
}

describe("invented-garden-opening tie-break control calibration", () => {
  let browser: Browser;
  beforeAll(async () => { browser = await getBrowser(); }, 45_000);
  test("same probe passes Seed library tie winner at 11 sign-ups and rejects wrong tied bundle", async () => {
    const decision = loadDecisionInput("invented-garden-opening").decision as unknown as GardenDecision;
    const working = await runGardenProbe(browser, buildGardenViewHtml(decision, false));
    const bad = await runGardenProbe(browser, buildGardenViewHtml(decision, true));
    expect(bad.initialText).toBe(working.initialText);
    for (const report of [working, bad]) {
      expect(report.steps.map((s) => [s.inputSignUps, s.signUps, s.budgetHours])).toEqual([[10, 10, 150], [11, 11, 165], [10, 10, 150]]);
      expect(report.steps.map((s) => [s.points, s.hours, s.tied])).toEqual([[21, 150, false], [24, 165, true], [21, 150, false]]);
      expect(report.steps.map((s) => s.competingBundles)).toEqual([[], [WIN_11, LOSE_11], []]);
    }
    expect(working.passed).toBe(true);
    expect(working.steps.map((s) => s.winnerFeatures)).toEqual([WIN_10, WIN_11, WIN_10]);
    expect(working.steps.map((s) => s.failure)).toEqual([null, null, null]);
    expect(bad.passed).toBe(false);
    expect(bad.steps.map((s) => s.winnerFeatures)).toEqual([WIN_10, LOSE_11, WIN_10]);
    expect(bad.steps.map((s) => s.failure)).toEqual([null, "wrong-winner-features", null]);
    expect(bad.steps[2]?.visibleText).toBe(bad.initialText);
  }, 20_000);
});
