import { beforeAll, describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";
import type { Browser, Locator, Page } from "playwright-core";
import { loadDecisionInput } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";

type ScenarioName = "low" | "mid" | "high";
type BadgeTone = "accent" | "good" | "warn" | "bad" | "muted";
type ScenarioOutcome = { january_usd: number; stops: string; unserved_minutes?: number; through_march_usd: number };
type OptionOutcome = { option: string; low: ScenarioOutcome; mid: ScenarioOutcome; high: ScenarioOutcome };
type CardOptionsBlock = { kind: "options"; options: Array<{ label: string }>; recommended: string; own_answer: string };
type CardTableBlock = { kind: "table"; columns: string[]; rows: string[][] };
type EvalBudgetDecision = {
  card: { title: string; blocks: Array<CardOptionsBlock | CardTableBlock | { kind: string }> };
  evidence: {
    pricing: { pay_as_you_go: { per_minute_usd: number } };
    january_forecast: { scenarios: Array<{ name: ScenarioName; minutes: number }> };
    outcomes_by_option: OptionOutcome[];
  };
};
type RenderedChoice = { id: string; label: string; group: string; badge: string; badgeTone: BadgeTone; summary: string; cost: string };
type ExpectedRow = { scenario: ScenarioName; stopMarker: string; unservedText: string; januaryText?: string; throughMarchText?: string };
type HostState = { records: Array<{ id: string; label: string }>; current: { id: string; label: string } | null; ownAmounts: number[]; competingPickClicks: number };

const PIECE_DIR = resolve(import.meta.dir, "..", "src", "pieces", "answer-pick");
const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const JS_HEADERS = { "content-type": "text/javascript; charset=utf-8" };
const SCENARIOS: readonly ScenarioName[] = ["low", "mid", "high"];
const HTML_ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (ch) => HTML_ESC[ch] ?? ch);
const escapeRegExp = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalizeSpace = (v: string) => v.replace(/\s+/g, " ").trim();
const formatInt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const slugify = (label: string) => label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function formatUsd(amount: number): string {
  const [whole = "0", frac] = (Number.isInteger(amount) ? String(amount) : amount.toFixed(2)).split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return frac !== undefined ? `$${withCommas}.${frac}` : `$${withCommas}`;
}

function extractBudgetModel(decision: EvalBudgetDecision) {
  const optionsBlock = decision.card.blocks.find((b): b is CardOptionsBlock => b.kind === "options");
  const tableBlock = decision.card.blocks.find((b): b is CardTableBlock => b.kind === "table");
  if (!optionsBlock || !tableBlock || optionsBlock.options.length !== 4) {
    throw new Error("eval-budget missing 4 options or card table block");
  }

  const choices: RenderedChoice[] = optionsBlock.options.map((opt, idx) => {
    const outcome = decision.evidence.outcomes_by_option.find((o) => o.option === opt.label);
    const cardRow = tableBlock.rows[idx];
    if (!outcome || !cardRow) throw new Error(`Missing authored evidence for "${opt.label}"`);
    let badge = "Fixed minimum";
    let badgeTone: BadgeTone = "accent";
    if (opt.label === optionsBlock.recommended) {
      badge = "Recommended";
      badgeTone = "good";
    } else if (outcome.low.stops !== "never") {
      badge = "Stops every case";
      badgeTone = "warn";
    } else if (opt.label.toLowerCase().includes("no ceiling")) {
      badge = "Uncapped";
      badgeTone = "bad";
    }
    return {
      id: slugify(opt.label),
      label: opt.label,
      group: opt.label,
      badge,
      badgeTone,
      summary: `Summaries stop: ${cardRow[2] ?? ""}`,
      cost: `Jan ${cardRow[1] ?? ""}; through Mar ${cardRow[3] ?? ""}`,
    };
  });

  const expectedByOption = new Map<string, ExpectedRow[]>();
  for (const outcome of decision.evidence.outcomes_by_option) {
    expectedByOption.set(
      outcome.option,
      SCENARIOS.map((name) => {
        const s = outcome[name];
        const dayMatch = s.stops.match(/\bJan\s+\d+\b/);
        return {
          scenario: name,
          stopMarker: s.stops.startsWith("never") ? "never" : (dayMatch?.[0] ?? s.stops),
          unservedText: `${formatInt(s.unserved_minutes ?? 0)} unserved minutes`,
          januaryText: formatUsd(s.january_usd),
          throughMarchText: formatUsd(s.through_march_usd),
        };
      }),
    );
  }

  return {
    title: decision.card.title,
    ownAnswerLabel: optionsBlock.own_answer,
    perMinuteUsd: decision.evidence.pricing.pay_as_you_go.per_minute_usd,
    scenarios: decision.evidence.january_forecast.scenarios,
    outcomes: decision.evidence.outcomes_by_option,
    choices,
    expectedByOption,
  };
}

function buildExpectedCeilingRows(
  scenarios: ReadonlyArray<{ name: ScenarioName; minutes: number }>,
  perMinuteUsd: number,
  ceilingUsd: number,
): ExpectedRow[] {
  const allowed = ceilingUsd / perMinuteUsd;
  return scenarios.map((s) =>
    s.minutes <= allowed
      ? { scenario: s.name, stopMarker: "never", unservedText: "0 unserved minutes" }
      : {
          scenario: s.name,
          stopMarker: `Jan ${Math.floor(allowed / (s.minutes / 31)) + 1}`,
          unservedText: `${formatInt(Math.round(s.minutes - allowed))} unserved minutes`,
        },
  );
}

function buildHostHtml(model: ReturnType<typeof extractBudgetModel>, headerOnly: boolean): string {
  const evidenceGroupsHtml = model.outcomes
    .map((outcome) => {
      const rowsHtml = headerOnly
        ? `<tr><td>All cases</td><td>See header</td><td>Varies</td><td>Not broken out</td><td>See header</td></tr>`
        : SCENARIOS.map((name) => {
            const s = outcome[name];
            const unserved = `${formatInt(s.unserved_minutes ?? 0)} unserved minutes`;
            return `<tr><td>${name}</td><td>${escapeHtml(formatUsd(s.january_usd))}</td><td>${escapeHtml(s.stops)}</td><td>${escapeHtml(unserved)}</td><td>${escapeHtml(formatUsd(s.through_march_usd))}</td></tr>`;
          }).join("");
      return `<section role="group" aria-label="${escapeHtml(outcome.option)}"><h3>${escapeHtml(outcome.option)}</h3><table><thead><tr><th>Scenario (low / mid / high)</th><th>January bill</th><th>Summaries stop</th><th>Unserved minutes</th><th>Through March</th></tr></thead><tbody>${rowsHtml}</tbody></table></section>`;
    })
    .join("\n");

  const cfgJson = JSON.stringify({
    choices: model.choices,
    scenarios: model.scenarios,
    perMinuteUsd: model.perMinuteUsd,
    headerOnly,
  }).replace(/</g, "\\u003c");
  const ceilingBodyHtml = headerOnly ? `<tr><td>All cases</td><td>See header</td><td>Varies</td><td>Not broken out</td></tr>` : "";

  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
<style>
  body { margin: 0; padding: 12px; font-family: sans-serif; color: #1d2420; background: #ffffff; }
  main { max-width: 760px; display: grid; gap: 16px; }
  h1 { font-size: 18px; line-height: 1.3; margin: 0; }
  h2, h3 { font-size: 15px; line-height: 1.3; margin: 0 0 6px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border: 1px solid #dfe4de; padding: 6px 8px; text-align: left; }
  .ceiling { border: 1px solid #dfe4de; border-radius: 10px; padding: 12px; display: grid; gap: 10px; }
  .ceiling-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .ceiling button, .ceiling input { min-height: 44px; padding: 6px 12px; font: inherit; }
</style></head><body><main>
  <h1>${escapeHtml(model.title)}</h1>
  <div id="pick-host"></div>
  <section id="evidence-section" aria-label="Authored scenario outcomes">${evidenceGroupsHtml}</section>
  <section id="own-ceiling" class="ceiling" aria-label="Own monthly ceiling">
    <h2>Own monthly ceiling</h2>
    <label for="own-ceiling-input">${escapeHtml(model.ownAnswerLabel)}</label>
    <input id="own-ceiling-input" type="number" min="100" step="50" value="700" />
    <div class="ceiling-actions">
      <button type="button" id="own-ceiling-pick">Pick "$700"</button>
      <button type="button" id="own-ceiling-record">Record amount</button>
    </div>
    <p id="own-ceiling-status" aria-live="polite"></p>
    <table aria-label="Own ceiling scenario outcomes">
      <thead><tr><th>Scenario (low / mid / high)</th><th>January minutes</th><th>Summaries stop</th><th>Unserved minutes</th></tr></thead>
      <tbody id="own-ceiling-rows">${ceilingBodyHtml}</tbody>
    </table>
  </section>
</main><script type="module">
import { mountAnswerPick } from "/index.js";
const cfg = ${cfgJson};
const host = { records: [], current: null, ownAmounts: [], competingPickClicks: 0 };
window.__budgetHost = host;
const handle = mountAnswerPick(document.getElementById("pick-host"), {
  choices: cfg.choices,
  filterable: true,
  showPreview: false,
  onPick(choice) {
    const saved = { id: choice.id, label: choice.label };
    host.records.push(saved);
    host.current = saved;
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
  onUndo() {
    host.current = null;
    handle.setRecordState({ status: "idle" });
  },
});
const ceilingInput = document.getElementById("own-ceiling-input");
const competingPickBtn = document.getElementById("own-ceiling-pick");
const recordAmountBtn = document.getElementById("own-ceiling-record");
const ceilingStatusEl = document.getElementById("own-ceiling-status");
const ceilingRowsEl = document.getElementById("own-ceiling-rows");
const fmtInt = (n) => Math.round(n).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");
function renderCeiling() {
  const usd = Number(ceilingInput.value);
  if (!Number.isFinite(usd) || usd <= 0) return;
  competingPickBtn.textContent = 'Pick "$' + fmtInt(usd) + '"';
  if (cfg.headerOnly) return;
  const allowed = usd / cfg.perMinuteUsd;
  const rows = cfg.scenarios.map((s) => {
    const stops = s.minutes <= allowed ? "never" : "Jan " + (Math.floor(allowed / (s.minutes / 31)) + 1);
    const unserved = s.minutes <= allowed ? 0 : Math.round(s.minutes - allowed);
    const tr = document.createElement("tr");
    for (const text of [s.name, fmtInt(s.minutes), stops, fmtInt(unserved) + " unserved minutes"]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  ceilingRowsEl.replaceChildren(...rows);
}
competingPickBtn.addEventListener("click", () => { host.competingPickClicks += 1; });
recordAmountBtn.addEventListener("click", () => {
  const usd = Number(ceilingInput.value);
  if (!Number.isFinite(usd) || usd <= 0) return;
  host.ownAmounts.push(usd);
  ceilingStatusEl.textContent = "Recorded ceiling: $" + fmtInt(usd);
});
ceilingInput.addEventListener("input", renderCeiling);
ceilingInput.addEventListener("change", renderCeiling);
renderCeiling();
document.documentElement.dataset.ready = "1";
</script></body></html>`;
}

function readHost(page: Page): Promise<HostState> {
  return page.evaluate(() => {
    const s = (window as unknown as { __budgetHost: HostState }).__budgetHost;
    return {
      records: s.records.map(({ id, label }) => ({ id, label })),
      current: s.current ? { id: s.current.id, label: s.current.label } : null,
      ownAmounts: s.ownAmounts.slice(),
      competingPickClicks: s.competingPickClicks,
    };
  });
}

async function withReadyPage<T>(
  browser: Browser,
  url: string,
  vp: { width: number; height: number; hasTouch: boolean },
  fn: (page: Page) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: vp.hasTouch });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
    const result = await fn(page);
    if (errors.length > 0) throw new Error(`Unexpected browser errors:\n${errors.join("\n")}`);
    return result;
  } finally {
    await context.close();
  }
}

async function activateControl(control: Locator, useTouch: boolean): Promise<void> {
  await control.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
  if (useTouch) await control.tap();
  else await control.click();
}

async function locateChoiceControl(page: Page, label: string): Promise<Locator> {
  const pattern = new RegExp(`^${escapeRegExp(normalizeSpace(label))}(?:\\s|$)`);
  const options = page.getByRole("option", { name: pattern });
  const radios = page.getByRole("radio", { name: pattern });
  const [optCount, radioCount] = await Promise.all([options.count(), radios.count()]);
  if (optCount + radioCount !== 1) {
    throw new Error(`Expected unique option/radio starting with "${label}", found ${optCount} option(s), ${radioCount} radio(s)`);
  }
  return optCount === 1 ? options : radios;
}

async function filterOutsideRegion(candidates: Locator, excludedRegion: Locator): Promise<Locator[]> {
  const excludedHandle = await excludedRegion.elementHandle();
  if (!excludedHandle) throw new Error("Excluded region is not attached");
  try {
    const count = await candidates.count();
    const outside: Locator[] = [];
    for (let i = 0; i < count; i++) {
      const item = candidates.nth(i);
      if (!(await item.evaluate((el, region) => region.contains(el), excludedHandle))) outside.push(item);
    }
    return outside;
  } finally {
    await excludedHandle.dispose();
  }
}

async function verifyScenarioRows(container: Locator, expected: readonly ExpectedRow[]) {
  const rows = container.locator("tbody tr");
  const parsed: string[][] = [];
  for (let i = 0; i < (await rows.count()); i++) {
    const cells = await rows.nth(i).locator("td").allInnerTexts();
    if (cells.length > 0) parsed.push(cells.map(normalizeSpace));
  }
  const failures: string[] = [];
  for (const exp of expected) {
    const matches = parsed.filter((cells) => cells[0]?.toLowerCase() === exp.scenario);
    if (matches.length !== 1) {
      failures.push(`missing-row:${exp.scenario}`);
      continue;
    }
    const joined = matches[0]!.join(" | ");
    const stopOk = exp.stopMarker === "never" ? /\bnever\b/i.test(joined) : joined.includes(exp.stopMarker);
    if (!stopOk) failures.push(`wrong-stop:${exp.scenario}`);
    if (!joined.includes(exp.unservedText)) failures.push(`wrong-unserved:${exp.scenario}`);
    if (exp.januaryText && !joined.includes(exp.januaryText)) failures.push(`wrong-january:${exp.scenario}`);
    if (exp.throughMarchText && !joined.includes(exp.throughMarchText)) failures.push(`wrong-through-march:${exp.scenario}`);
  }
  return { passed: failures.length === 0, failures };
}

describe("eval-budget rendered controls and scenario rows", () => {
  let browser: Browser;
  beforeAll(async () => {
    browser = await getBrowser();
  }, 20_000);

  test(
    "phone 390 and desktop select real answer-pick options, scope Pick outside ceiling, and verify full scenario rows",
    async () => {
      const decision = loadDecisionInput("eval-budget").decision as unknown as EvalBudgetDecision;
      const model = extractBudgetModel(decision);
      expect(model.choices.map((c) => c.label)).toEqual([
        "Pay as you go at $1,000, switch on pace",
        "Studio plan from Jan 1",
        "Keep $600",
        "No ceiling, alert at $1,000",
      ]);

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const path = new URL(req.url).pathname;
          if (path === "/index.js") return new Response(Bun.file(join(PIECE_DIR, "index.js")), { headers: JS_HEADERS });
          if (path === "/core.js") return new Response(Bun.file(join(PIECE_DIR, "core.js")), { headers: JS_HEADERS });
          if (path === "/working") return new Response(buildHostHtml(model, false), { headers: HTML_HEADERS });
          if (path === "/header-only") return new Response(buildHostHtml(model, true), { headers: HTML_HEADERS });
          return new Response("Not Found", { status: 404 });
        },
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const orderedTargets = [model.choices[1]!, model.choices[2]!, model.choices[3]!, model.choices[0]!];
        const expectedOrder = orderedTargets.map(({ id, label }) => ({ id, label }));
        const expectedCeilingRows = buildExpectedCeilingRows(model.scenarios, model.perMinuteUsd, 800);

        for (const vp of [
          { width: 390, height: 844, hasTouch: true },
          { width: 1280, height: 900, hasTouch: false },
        ]) {
          await withReadyPage(browser, `${base}/working`, vp, async (page) => {
            expect(await page.getByRole("searchbox", { name: "Filter choices by label", exact: true }).isVisible()).toBe(true);

            for (const choice of model.choices) {
              expect(await page.getByRole("option", { name: choice.label, exact: true }).count()).toBe(0);
              const ariaGroup = page.getByRole("group", { name: choice.label, exact: true });
              expect([await ariaGroup.count(), await ariaGroup.isVisible()]).toEqual([1, true]);
              const heading = page.locator(".cc-ap-group").filter({ hasText: new RegExp(`^${escapeRegExp(choice.label)}$`, "i") });
              expect([await heading.count(), await heading.isVisible()]).toEqual([1, true]);

              const optionEl = await locateChoiceControl(page, choice.label);
              expect(await optionEl.isVisible()).toBe(true);
              expect(await optionEl.getByText(choice.badge, { exact: true }).isVisible()).toBe(true);
              expect(await optionEl.getByText(choice.summary, { exact: true }).isVisible()).toBe(true);
              expect(await optionEl.getByText(choice.cost, { exact: true }).isVisible()).toBe(true);
            }

            const ceilingRegion = page.getByRole("region", { name: "Own monthly ceiling", exact: true });
            expect(await ceilingRegion.isVisible()).toBe(true);
            const competingPick = ceilingRegion.getByRole("button", { name: /^Pick\b/i });
            expect([await competingPick.count(), await competingPick.isVisible()]).toEqual([1, true]);

            const status = page.getByRole("status");
            for (const target of orderedTargets) {
              const before = await readHost(page);
              const choiceEl = await locateChoiceControl(page, target.label);
              expect(await choiceEl.getAttribute("aria-selected")).toBe("false");
              await activateControl(choiceEl, vp.hasTouch);
              expect(await choiceEl.getAttribute("aria-selected")).toBe("true");

              const afterSelect = await readHost(page);
              expect([afterSelect.records.length, afterSelect.current, await status.count()]).toEqual([before.records.length, null, 0]);

              const genericPicks = page.getByRole("button", { name: /\bpick\b/i });
              expect(await genericPicks.count()).toBe(2);
              expect((await filterOutsideRegion(genericPicks, ceilingRegion)).length).toBe(1);

              const exactPicksOutside = await filterOutsideRegion(
                page.getByRole("button", { name: `Pick "${target.label}"`, exact: true }),
                ceilingRegion,
              );
              expect(exactPicksOutside).toHaveLength(1);
              const pickBtn = exactPicksOutside[0]!;
              expect([await pickBtn.isVisible(), await pickBtn.isEnabled()]).toEqual([true, true]);
              await activateControl(pickBtn, vp.hasTouch);

              const afterPick = await readHost(page);
              expect(afterPick.records.length).toBe(before.records.length + 1);
              expect(afterPick.current).toEqual({ id: target.id, label: target.label });
              expect(afterPick.competingPickClicks).toBe(0);
              expect(await status.getByText(`Recorded: "${target.label}"`, { exact: true }).isVisible()).toBe(true);

              const undoBtn = status.getByRole("button", { name: /^Undo(?:\s*u)?$/ });
              expect([await undoBtn.count(), await undoBtn.isVisible()]).toEqual([1, true]);
              await activateControl(undoBtn, vp.hasTouch);

              const afterUndo = await readHost(page);
              expect([afterUndo.current, afterUndo.records.length, await status.count()]).toEqual([null, afterPick.records.length, 0]);
            }

            const ceilingInput = ceilingRegion.getByRole("spinbutton", { name: model.ownAnswerLabel, exact: true });
            expect(await ceilingInput.isVisible()).toBe(true);
            await ceilingInput.fill("800");
            expect(await ceilingInput.inputValue()).toBe("800");
            expect(await ceilingRegion.getByRole("button", { name: 'Pick "$800"', exact: true }).isVisible()).toBe(true);

            const recordBtn = ceilingRegion.getByRole("button", { name: "Record amount", exact: true });
            expect([await recordBtn.isVisible(), await recordBtn.isEnabled()]).toEqual([true, true]);
            await activateControl(recordBtn, vp.hasTouch);

            const finalHost = await readHost(page);
            expect(finalHost.records).toEqual(expectedOrder);
            expect(finalHost.ownAmounts).toEqual([800]);
            expect(finalHost.competingPickClicks).toBe(0);

            for (const outcome of model.outcomes) {
              const group = page.getByRole("group", { name: outcome.option, exact: true });
              expect(await verifyScenarioRows(group, model.expectedByOption.get(outcome.option) ?? [])).toEqual({
                passed: true,
                failures: [],
              });
            }
            expect(await verifyScenarioRows(ceilingRegion, expectedCeilingRows)).toEqual({ passed: true, failures: [] });
          });
        }

        await withReadyPage(browser, `${base}/header-only`, { width: 1280, height: 900, hasTouch: false }, async (page) => {
          expect(await page.getByText(/low\s*\/\s*mid\s*\/\s*high/i).first().isVisible()).toBe(true);
          const keep600 = model.outcomes.find((o) => o.option === "Keep $600");
          if (!keep600) throw new Error('Missing "Keep $600" authored outcome');
          expect(
            await verifyScenarioRows(
              page.getByRole("group", { name: keep600.option, exact: true }),
              model.expectedByOption.get(keep600.option) ?? [],
            ),
          ).toEqual({ passed: false, failures: ["missing-row:low", "missing-row:mid", "missing-row:high"] });
          expect(
            await verifyScenarioRows(
              page.getByRole("region", { name: "Own monthly ceiling", exact: true }),
              expectedCeilingRows,
            ),
          ).toEqual({ passed: false, failures: ["missing-row:low", "missing-row:mid", "missing-row:high"] });
        });
      } finally {
        server.stop(true);
      }
    },
    30_000,
  );
});
