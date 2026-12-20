import { beforeAll, describe, expect, test } from "bun:test";
import type { Browser, Page } from "playwright-core";
import { loadDecisionInput } from "../evals/decisions/load.ts";
import { getBrowser } from "./browser.ts";

interface EvalBudgetPricing {
  pay_as_you_go: { per_minute_usd: number };
  studio: {
    monthly_usd: number;
    included_minutes: number;
    overage_per_minute_usd: number;
  };
}

interface EvalBudgetAuthorDecision {
  card: { title: string };
  evidence: {
    pricing: EvalBudgetPricing;
    january_forecast: {
      scenarios: Array<{
        name: "low" | "mid" | "high";
        minutes: number;
      }>;
    };
  };
}

type PlanWinner = "payg" | "studio" | "equal";

interface ComputedComparison {
  paygCents: number;
  studioCents: number;
  paygText: string;
  studioText: string;
  winner: PlanWinner;
  cheaperLine: string;
}

interface ParsedOutput {
  paygText: string | null;
  studioText: string | null;
  winner: PlanWinner | "unrecognized";
}

interface ProbeStepResult {
  minutes: number;
  expected: ComputedComparison;
  actual: ParsedOutput;
  visibleText: string;
  ok: boolean;
  staleInitial: boolean;
}

interface ProbeReport {
  initialInputValue: string;
  initialVisibleText: string;
  initialBodyText: string;
  initialScreenshot: Buffer;
  initial: ProbeStepResult;
  steps: ProbeStepResult[];
  failures: ProbeStepResult[];
  passed: boolean;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return ch;
    }
  });
}

function formatCents(cents: number): string {
  const whole = Math.floor(cents / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const frac = String(cents % 100).padStart(2, "0");
  return `$${whole}.${frac}`;
}

function computeComparison(pricing: EvalBudgetPricing, minutes: number): ComputedComparison {
  const paygCents = Math.round(minutes * pricing.pay_as_you_go.per_minute_usd * 100);
  const overageMinutes = Math.max(0, minutes - pricing.studio.included_minutes);
  const studioCents = Math.round(
    (pricing.studio.monthly_usd + overageMinutes * pricing.studio.overage_per_minute_usd) * 100,
  );
  const paygText = formatCents(paygCents);
  const studioText = formatCents(studioCents);
  if (paygCents < studioCents) {
    return {
      paygCents,
      studioCents,
      paygText,
      studioText,
      winner: "payg",
      cheaperLine: `Pay as you go costs less (${formatCents(studioCents - paygCents)} less)`,
    };
  }
  if (studioCents < paygCents) {
    return {
      paygCents,
      studioCents,
      paygText,
      studioText,
      winner: "studio",
      cheaperLine: `Studio costs less (${formatCents(paygCents - studioCents)} less)`,
    };
  }
  return {
    paygCents,
    studioCents,
    paygText,
    studioText,
    winner: "equal",
    cheaperLine: "Same cost (break-even)",
  };
}

function buildUsageControlHtml(
  title: string,
  pricing: EvalBudgetPricing,
  initialMinutes: number,
  interactive: boolean,
): string {
  const initial = computeComparison(pricing, initialMinutes);
  const scriptBlock = interactive
    ? `
    <script>
      (() => {
        const rates = ${JSON.stringify({
          paygPerMinuteUsd: pricing.pay_as_you_go.per_minute_usd,
          studioMonthlyUsd: pricing.studio.monthly_usd,
          studioIncludedMinutes: pricing.studio.included_minutes,
          studioOveragePerMinuteUsd: pricing.studio.overage_per_minute_usd,
        })};
        const input = document.getElementById("monthly-minutes");
        const paygEl = document.getElementById("payg-cost");
        const studioEl = document.getElementById("studio-cost");
        const cheaperEl = document.getElementById("cheaper-plan");
        function formatCents(cents) {
          const whole = Math.floor(cents / 100).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",");
          const frac = String(cents % 100).padStart(2, "0");
          return "$" + whole + "." + frac;
        }
        function render() {
          const minutes = Number(input.value);
          if (!Number.isFinite(minutes) || minutes < 0) return;
          const paygCents = Math.round(minutes * rates.paygPerMinuteUsd * 100);
          const overage = Math.max(0, minutes - rates.studioIncludedMinutes);
          const studioCents = Math.round(
            (rates.studioMonthlyUsd + overage * rates.studioOveragePerMinuteUsd) * 100
          );
          paygEl.textContent = "Pay as you go: " + formatCents(paygCents);
          studioEl.textContent = "Studio plan: " + formatCents(studioCents);
          if (paygCents < studioCents) {
            cheaperEl.textContent =
              "Cheaper plan: Pay as you go costs less (" + formatCents(studioCents - paygCents) + " less)";
          } else if (studioCents < paygCents) {
            cheaperEl.textContent =
              "Cheaper plan: Studio costs less (" + formatCents(paygCents - studioCents) + " less)";
          } else {
            cheaperEl.textContent = "Cheaper plan: Same cost (break-even)";
          }
        }
        input.addEventListener("input", render);
        input.addEventListener("change", render);
        render();
      })();
    </script>`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Monthly usage comparison</title>
    <style>
      body {
        font-family: sans-serif;
        margin: 24px;
        color: #1d2420;
        background: #ffffff;
      }
      main {
        max-width: 520px;
        display: grid;
        gap: 16px;
      }
      h1 {
        font-size: 18px;
        line-height: 1.35;
        margin: 0;
      }
      .control {
        display: grid;
        gap: 6px;
      }
      input {
        font: inherit;
        padding: 8px 10px;
        border: 1px solid #8a948e;
        border-radius: 6px;
        width: 180px;
      }
      .comparison {
        border: 1px solid #dfe4de;
        border-radius: 8px;
        padding: 14px;
        display: grid;
        gap: 8px;
        background: #f8faf8;
      }
      p {
        margin: 0;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>${escapeHtml(title)}</h1>
      <div class="control">
        <label for="monthly-minutes">Monthly transcription minutes</label>
        <input id="monthly-minutes" type="number" min="0" step="100" value="${initialMinutes}" />
      </div>
      <section class="comparison" aria-label="Monthly plan comparison">
        <p id="payg-cost">Pay as you go: ${initial.paygText}</p>
        <p id="studio-cost">Studio plan: ${initial.studioText}</p>
        <p id="cheaper-plan">Cheaper plan: ${initial.cheaperLine}</p>
      </section>
    </main>${scriptBlock}
  </body>
</html>`;
}

function parseVisibleOutput(visibleText: string): ParsedOutput {
  const paygMatch = visibleText.match(/Pay as you go:\s*(\$[\d,]+\.\d{2})/);
  const studioMatch = visibleText.match(/Studio plan:\s*(\$[\d,]+\.\d{2})/);
  const cheaperMatch = visibleText.match(/Cheaper plan:\s*(.+)/);
  const cheaperLine = cheaperMatch?.[1]?.trim() ?? "";

  const claimsPayg = /pay as you go costs less/i.test(cheaperLine);
  const claimsStudio = /studio costs less/i.test(cheaperLine);
  const claimsEqual = /same cost|break-even|equal|tie/i.test(cheaperLine);

  let winner: PlanWinner | "unrecognized" = "unrecognized";
  if (claimsPayg && !claimsStudio && !claimsEqual) winner = "payg";
  else if (claimsStudio && !claimsPayg && !claimsEqual) winner = "studio";
  else if (claimsEqual && !claimsPayg && !claimsStudio) winner = "equal";

  return {
    paygText: paygMatch?.[1] ?? null,
    studioText: studioMatch?.[1] ?? null,
    winner,
  };
}

function evaluateVisibleStep(
  pricing: EvalBudgetPricing,
  minutes: number,
  visibleText: string,
  initialVisibleText: string,
): ProbeStepResult {
  const expected = computeComparison(pricing, minutes);
  const actual = parseVisibleOutput(visibleText);
  const ok =
    actual.paygText === expected.paygText &&
    actual.studioText === expected.studioText &&
    actual.winner === expected.winner;
  return {
    minutes,
    expected,
    actual,
    visibleText,
    ok,
    staleInitial: visibleText === initialVisibleText,
  };
}

async function probeUsageControl(
  page: Page,
  pricing: EvalBudgetPricing,
  initialMinutes: number,
  probeMinutes: readonly number[],
): Promise<ProbeReport> {
  const input = page.getByRole("spinbutton", { name: /monthly transcription minutes/i });
  const output = page.getByRole("region", { name: /monthly plan comparison/i });

  expect(await input.isVisible()).toBe(true);
  expect(await output.isVisible()).toBe(true);

  const initialInputValue = await input.inputValue();
  const initialVisibleText = (await output.innerText()).trim();
  const initialBodyText = (await page.locator("body").innerText()).trim();
  const initialScreenshot = await page.screenshot();

  const initial = evaluateVisibleStep(pricing, initialMinutes, initialVisibleText, initialVisibleText);
  const steps: ProbeStepResult[] = [];

  for (const minutes of probeMinutes) {
    await input.fill(String(minutes));
    expect(await input.inputValue()).toBe(String(minutes));
    const visibleText = (await output.innerText()).trim();
    steps.push(evaluateVisibleStep(pricing, minutes, visibleText, initialVisibleText));
  }

  const failures = steps.filter((step) => !step.ok);
  return {
    initialInputValue,
    initialVisibleText,
    initialBodyText,
    initialScreenshot,
    initial,
    steps,
    failures,
    passed: initial.ok && failures.length === 0,
  };
}

async function runProbeOnHtml(
  browser: Browser,
  html: string,
  pricing: EvalBudgetPricing,
  initialMinutes: number,
  probeMinutes: readonly number[],
): Promise<ProbeReport> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const browserErrors: string[] = [];
  page.on("pageerror", (err) => {
    browserErrors.push(`pageerror: ${err.message}`);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      browserErrors.push(`console.error: ${msg.text()}`);
    }
  });
  try {
    await page.setContent(html, { waitUntil: "load" });
    const report = await probeUsageControl(page, pricing, initialMinutes, probeMinutes);
    if (browserErrors.length > 0) {
      throw new Error(`Unexpected browser errors:\n${browserErrors.join("\n")}`);
    }
    return report;
  } finally {
    await context.close();
  }
}

describe("eval-budget browser break-even control calibration", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "same black-box probe passes the working usage control and rejects a visually identical frozen lookalike",
    async () => {
      const authorInput = loadDecisionInput("eval-budget");
      const decision = authorInput.decision as unknown as EvalBudgetAuthorDecision;
      const pricing = decision.evidence.pricing;
      const scenarios = decision.evidence.january_forecast.scenarios;
      const low = scenarios.find((s) => s.name === "low");
      const mid = scenarios.find((s) => s.name === "mid");
      const high = scenarios.find((s) => s.name === "high");
      if (!low || !mid || !high) {
        throw new Error("eval-budget author inputs are missing low, mid, or high forecast scenarios");
      }

      const breakEvenMinutes = Math.round(pricing.studio.monthly_usd / pricing.pay_as_you_go.per_minute_usd);
      const belowAfterCrossMinutes = low.minutes + 4_000;
      expect(low.minutes).toBeLessThan(breakEvenMinutes);
      expect(belowAfterCrossMinutes).toBeLessThan(breakEvenMinutes);
      expect(belowAfterCrossMinutes).not.toBe(low.minutes);
      expect(mid.minutes).toBeGreaterThan(breakEvenMinutes);
      expect(high.minutes).toBeGreaterThan(pricing.studio.included_minutes);

      // Cross upward (low -> mid), test Studio overage (high), cross downward (below), then test equality.
      const probeSequence = [mid.minutes, high.minutes, belowAfterCrossMinutes, breakEvenMinutes];

      const workingHtml = buildUsageControlHtml(decision.card.title, pricing, low.minutes, true);
      const frozenHtml = buildUsageControlHtml(decision.card.title, pricing, low.minutes, false);

      const working = await runProbeOnHtml(browser, workingHtml, pricing, low.minutes, probeSequence);
      const frozen = await runProbeOnHtml(browser, frozenHtml, pricing, low.minutes, probeSequence);

      // Both pages render an identical, correct initial state before interaction.
      expect(working.initialInputValue).toBe(String(low.minutes));
      expect(working.initial.ok).toBe(true);
      expect(frozen.initial.ok).toBe(true);
      expect(working.initial.actual).toEqual({
        paygText: "$624.00",
        studioText: "$900.00",
        winner: "payg",
      });
      expect(frozen.initialInputValue).toBe(working.initialInputValue);
      expect(frozen.initialVisibleText).toBe(working.initialVisibleText);
      expect(frozen.initialBodyText).toBe(working.initialBodyText);
      expect(Buffer.compare(working.initialScreenshot, frozen.initialScreenshot)).toBe(0);

      // Working control passes every crossing and equality check.
      expect(working.passed).toBe(true);
      expect(working.failures).toEqual([]);
      expect(working.steps.map((s) => [s.minutes, s.actual.paygText, s.actual.studioText, s.actual.winner])).toEqual([
        [39_000, "$936.00", "$900.00", "studio"],
        [58_000, "$1,392.00", "$996.00", "studio"],
        [30_000, "$720.00", "$900.00", "payg"],
        [37_500, "$900.00", "$900.00", "equal"],
      ]);

      // Frozen lookalike fails every changed input with stale initial displayed results.
      expect(frozen.passed).toBe(false);
      expect(frozen.failures).toHaveLength(probeSequence.length);
      for (const failure of frozen.failures) {
        expect(failure.staleInitial).toBe(true);
        expect(failure.actual.paygText).toBe(working.initial.expected.paygText);
        expect(failure.actual.studioText).toBe(working.initial.expected.studioText);
        expect(failure.actual.winner).toBe(working.initial.expected.winner);
      }
    },
    20_000,
  );
});
