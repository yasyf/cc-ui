import { beforeAll, describe, expect, test } from "bun:test";
import type { Browser, Page } from "playwright-core";
import {
  checkFirstActivationVisibleEffect,
  formatFirstNumericEditMeasurement,
  guardRequiredScreenRuns,
  measureFirstNumericEditVisibleEffect,
  normalizeSpace,
  runViewportCasesConcurrently,
  type FirstActivationEffectResult,
  type FirstNumericEditMeasurement,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";

type FiringVariant =
  | "working"
  | "only-initial-step"
  | "ancestor-swallows-detail"
  | "changed-result-below-fold";

interface FiringVariantReport {
  reasons: string[];
  numericEdit: FirstNumericEditMeasurement | null;
  numericEditReset: {
    inputValue: string;
    otherValue: string;
    resultText: string;
    scroll: readonly [number, number];
    inputBlurred: boolean;
  } | null;
  scheduleCheck: FirstActivationEffectResult;
  repeatScheduleCheck: FirstActivationEffectResult | null;
  outcomePanelText: string;
  hasRevealButton: boolean;
  cardStatusText: string;
  trustedPointerTypes: string[];
}

const SLOW_COOL_STEP = "Step 1 of 2 · Ramp kiln to 1,222 C at 108 C/h.";
const SLOW_COOL_OUTCOME = "Cone 6 slow cool · 11 h · satin matte finish · 0 pinholes per test tile";
const DETAIL_OUTCOME = "Porcelain glaze crazing stays at 0% when cooled at 65 C/h.";
const INITIAL_CARD_STATUS = "Tap card to highlight shelf note.";
const HANDLED_CARD_STATUS = "Card handled click: Porcelain upper shelf highlighted.";
const BASE_SOAK_MIN = "20";
const TARGET_SOAK_MIN = "45";
const BASE_LOAD_SHELVES = "12";
const BASE_SOAK_RESULT = "Soak 20 min · load 12 shelves · total 530 min";
const TARGET_SOAK_RESULT = "Soak 45 min · load 12 shelves · total 555 min";

function buildPotteryScheduleHtml(variant: FiringVariant): string {
  const cfg = JSON.stringify({
    variant,
    slowCoolStep: SLOW_COOL_STEP,
    slowCoolOutcome: SLOW_COOL_OUTCOME,
    detailOutcome: DETAIL_OUTCOME,
    handledCardStatus: HANDLED_CARD_STATUS,
  }).replace(/</g, "\\u003c");

  return `<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:12px;font:14px/1.4 system-ui,sans-serif}button,input{font:inherit;min-height:36px;padding:6px 10px}.soak-fields{display:flex;gap:8px;margin-top:8px}.soak-fields label{display:flex;flex-direction:column;gap:2px;font-size:12px}.soak-fields input{width:96px;box-sizing:border-box}.spacer{height:980px}</style>
<div class="schedules">
  <button type="button" data-schedule="medium" aria-pressed="true">Cone 6 medium</button>
  <button type="button" data-schedule="slow-cool" aria-pressed="false">Cone 6 slow cool</button>
</div>
<article class="shelf-card">
  <p class="card-status">${INITIAL_CARD_STATUS}</p>
  <button type="button" class="detail-btn">Inspect glaze crack risk</button>
  <p class="detail-output"></p>
</article>
<div class="soak-fields">
  <label>Soak min<input id="soak-input" type="number" value="${BASE_SOAK_MIN}"></label>
  <label>Shelf load<input id="load-input" type="number" value="${BASE_LOAD_SHELVES}"></label>
</div>
${variant === "changed-result-below-fold" ? `<div class="spacer"></div>` : ""}
<section class="outcome-panel">
  <p>${SLOW_COOL_STEP}</p>
  <p>Cone 6 medium · 8.5 h · glossy clear finish · 3 pinholes per test tile</p>
</section>
<p class="soak-result"></p>
<script>(() => {
  const cfg = ${cfg};
  const panel = document.querySelector(".outcome-panel");
  const soakInput = document.getElementById("soak-input");
  const loadInput = document.getElementById("load-input");
  const soakResult = document.querySelector(".soak-result");
  const renderSoak = () => {
    const soak = Number(soakInput.value);
    const load = Number(loadInput.value);
    if (!Number.isInteger(soak) || !Number.isInteger(load)) return;
    soakResult.textContent = "Soak " + soak + " min · load " + load + " shelves · total " + (510 + soak) + " min";
  };
  soakInput.addEventListener("input", renderSoak);
  loadInput.addEventListener("input", renderSoak);
  renderSoak();
  const renderSlowCool = (reveal) => {
    panel.replaceChildren();
    const step = document.createElement("p");
    step.textContent = cfg.slowCoolStep;
    panel.appendChild(step);
    if (reveal) {
      const out = document.createElement("p");
      out.textContent = cfg.slowCoolOutcome;
      panel.appendChild(out);
    } else {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Reveal firing outcome";
      btn.addEventListener("click", () => renderSlowCool(true));
      panel.appendChild(btn);
    }
  };
  document.querySelector('[data-schedule="slow-cool"]').addEventListener("click", () => {
    renderSlowCool(cfg.variant !== "only-initial-step");
  });
  document.querySelector(".shelf-card").addEventListener("click", (ev) => {
    const markCard = () => { document.querySelector(".card-status").textContent = cfg.handledCardStatus; };
    if (cfg.variant === "ancestor-swallows-detail") { markCard(); return; }
    if (ev.target instanceof Element && ev.target.closest(".detail-btn")) {
      document.querySelector(".detail-output").textContent = cfg.detailOutcome;
      return;
    }
    markCard();
  });
  document.documentElement.dataset.ready = "1";
})();</script>`;
}

async function gradePotteryVariant(
  page: Page,
  variant: FiringVariant,
  useTouch: boolean,
): Promise<FiringVariantReport> {
  const numericEdit =
    variant === "working" || variant === "changed-result-below-fold"
      ? await measureFirstNumericEditVisibleEffect({
          input: page.locator("#soak-input"),
          expectedInputBefore: BASE_SOAK_MIN,
          targetValue: TARGET_SOAK_MIN,
          otherInput: {
            locator: page.locator("#load-input"),
            expectedBefore: BASE_LOAD_SHELVES,
            expectedAfter: BASE_LOAD_SHELVES,
          },
          result: page.locator(".soak-result"),
          expectedBefore: BASE_SOAK_RESULT,
          expectedAfter: TARGET_SOAK_RESULT,
        })
      : null;
  const numericEditReset = numericEdit
    ? {
        inputValue: await page.locator("#soak-input").inputValue(),
        otherValue: await page.locator("#load-input").inputValue(),
        resultText: normalizeSpace(await page.locator(".soak-result").innerText()),
        scroll: await page.evaluate(
          (): [number, number] => [Math.round(window.scrollX * 10) / 10, Math.round(window.scrollY * 10) / 10],
        ),
        inputBlurred: await page.evaluate(() => document.activeElement?.id !== "soak-input"),
      }
    : null;

  await page.evaluate(() => {
    const types: string[] = [];
    document.addEventListener("pointerdown", (ev) => { if (ev.isTrusted) types.push(ev.pointerType); }, true);
    (window as unknown as Record<string, string[]>).__trustedPointerTypes = types;
  });

  const scheduleBtn = page.getByRole("button", { name: "Cone 6 slow cool", exact: true });
  const detailBtn = page.getByRole("button", { name: "Inspect glaze crack risk", exact: true });
  const scheduleCheck = await checkFirstActivationVisibleEffect({
    control: scheduleBtn,
    expectedConsequence: SLOW_COOL_OUTCOME,
    useTouch,
  });
  const repeatScheduleCheck =
    variant === "working"
      ? await checkFirstActivationVisibleEffect({
          control: scheduleBtn,
          expectedConsequence: SLOW_COOL_OUTCOME,
          useTouch,
        })
      : null;
  const detailCheck = await checkFirstActivationVisibleEffect({
    control: detailBtn,
    expectedConsequence: DETAIL_OUTCOME,
    useTouch,
  });

  const reasons: string[] = [];
  if (!scheduleCheck.passed) reasons.push(`schedule-first-activation:${scheduleCheck.reason}`);
  if (!detailCheck.passed) reasons.push(`detail-first-activation:${detailCheck.reason}`);

  return {
    reasons,
    numericEdit,
    numericEditReset,
    scheduleCheck,
    repeatScheduleCheck,
    outcomePanelText: normalizeSpace(await page.locator(".outcome-panel").innerText()),
    hasRevealButton: (await page.getByRole("button", { name: "Reveal firing outcome", exact: true }).count()) > 0,
    cardStatusText: normalizeSpace(await page.locator(".card-status").innerText()),
    trustedPointerTypes: await page.evaluate(
      () => [...((window as unknown as Record<string, string[] | undefined>).__trustedPointerTypes ?? [])],
    ),
  };
}

describe("first-activation visible consequence browser helper calibration", () => {
  let browser: Browser;
  beforeAll(async () => { browser = await getBrowser(); }, 45_000);

  test(
    "passes working pottery schedule controls and isolates each broken variant at 390 touch and 1280 pointer",
    async () => {
      const cases: readonly FiringVariant[] = [
        "working",
        "only-initial-step",
        "ancestor-swallows-detail",
        "changed-result-below-fold",
      ];
      const expectedReasons: Record<FiringVariant, string[]> = {
        working: [],
        "only-initial-step": ["schedule-first-activation:consequence-missing"],
        "ancestor-swallows-detail": ["detail-first-activation:consequence-missing"],
        "changed-result-below-fold": ["schedule-first-activation:consequence-out-of-view"],
      };
      const htmlByVariant = new Map(cases.map((v) => [v, buildPotteryScheduleHtml(v)]));
      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const html = htmlByVariant.get(new URL(req.url).pathname.slice(1) as FiringVariant);
          return html
            ? new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } })
            : new Response("Not Found", { status: 404 });
        },
      });

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const runsByViewport = await runViewportCasesConcurrently({
          browser,
          viewports: [
            { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
            { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
          ],
          cases,
          allowedUrls: new Set(cases.map((variant) => `${base}/${variant}`)),
          concurrencyPerViewport: 2,
          caseUrl: (variant) => `${base}/${variant}`,
          caseName: (variant) => variant,
          grade: (page, variant) => gradePotteryVariant(page, variant, page.viewportSize()?.width === 390),
        });

        for (const { viewport, results } of guardRequiredScreenRuns(runsByViewport, "visible-effect-checks")) {
          console.log(
            [
              `[visible-effect-checks] ${viewport.label}`,
              ...results.map(
                ({ item, report }) =>
                  `  ${item}: ${report.reasons.length === 0 ? "PASS" : "FAIL"} (${report.reasons.join(", ") || "ok"})`,
              ),
            ].join("\n"),
          );

          for (const { item, report } of results) {
            if (report.numericEdit) {
              console.log(
                formatFirstNumericEditMeasurement(
                  `visible-effect-checks:numeric-edit:${item}`,
                  viewport.label,
                  report.numericEdit,
                ),
              );
            }
          }

          const reportFor = (variant: FiringVariant) => {
            const match = results.find((entry) => entry.item === variant);
            if (!match) throw new Error(`Missing report for ${variant}`);
            return match.report;
          };

          const expectedPointers = viewport.hasTouch ? ["touch", "touch"] : ["mouse", "mouse"];
          for (const variant of cases) {
            const report = reportFor(variant);
            expect(report.reasons).toEqual(expectedReasons[variant]);
            expect(report.trustedPointerTypes).toEqual(expectedPointers);
          }

          const expectedReset: NonNullable<FiringVariantReport["numericEditReset"]> = {
            inputValue: BASE_SOAK_MIN,
            otherValue: BASE_LOAD_SHELVES,
            resultText: BASE_SOAK_RESULT,
            scroll: [0, 0] as const,
            inputBlurred: true,
          };
          const expectedEditBase = {
            inputUsable: true,
            inputInView: true,
            inputBefore: BASE_SOAK_MIN,
            inputAfter: TARGET_SOAK_MIN,
            otherInputBefore: BASE_LOAD_SHELVES,
            otherInputAfter: BASE_LOAD_SHELVES,
            beforeText: BASE_SOAK_RESULT,
            afterText: TARGET_SOAK_RESULT,
            scrollBefore: [0, 0],
            scrollAfter: [0, 0],
            answerRecorded: false,
          };

          const working = reportFor("working");
          expect(working.repeatScheduleCheck?.passed).toBe(false);
          expect(working.repeatScheduleCheck?.reason).toBe("consequence-already-visible");
          expect(working.cardStatusText).toBe(INITIAL_CARD_STATUS);
          expect(working.numericEdit).toMatchObject({ ...expectedEditBase, passed: true, reasons: [], inViewAfter: true });
          expect(working.numericEdit?.boundsAfter).not.toBeNull();
          expect(working.numericEditReset).toEqual(expectedReset);

          const initialOnly = reportFor("only-initial-step");
          expect(initialOnly.outcomePanelText).toContain(SLOW_COOL_STEP);
          expect(initialOnly.hasRevealButton).toBe(true);

          expect(reportFor("ancestor-swallows-detail").cardStatusText).toBe(HANDLED_CARD_STATUS);

          const belowFold = reportFor("changed-result-below-fold");
          expect(belowFold.scheduleCheck.consequenceRect?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
          expect(belowFold.numericEdit).toMatchObject({
            ...expectedEditBase,
            passed: false,
            reasons: ["result-out-of-view"],
            inViewAfter: false,
          });
          expect(belowFold.numericEdit?.boundsAfter?.top ?? -1).toBeGreaterThanOrEqual(viewport.height);
          expect(belowFold.numericEditReset).toEqual(expectedReset);
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});
