import { beforeAll, describe, expect, test } from "bun:test";
import type { Browser, Page } from "playwright-core";
import {
  checkFirstActivationVisibleEffect,
  guardRequiredScreenRuns,
  normalizeSpace,
  runViewportCasesConcurrently,
  type FirstActivationEffectResult,
} from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";

type FiringVariant =
  | "working"
  | "only-initial-step"
  | "ancestor-swallows-detail"
  | "changed-result-below-fold";

interface InputLog {
  trustedTouchStarts: number;
  trustedPointerTypes: string[];
}

interface FiringVariantReport {
  passed: boolean;
  reasons: string[];
  scheduleCheck: FirstActivationEffectResult;
  repeatScheduleCheck: FirstActivationEffectResult | null;
  detailCheck: FirstActivationEffectResult;
  outcomePanelText: string;
  hasRevealButton: boolean;
  cardStatusText: string;
  inputLog: InputLog;
}

const HTML_HEADERS = { "content-type": "text/html; charset=utf-8" };
const SLOW_COOL_STEP = "Step 1 of 2 · Ramp kiln to 1,222 C at 108 C/h.";
const SLOW_COOL_OUTCOME = "Cone 6 slow cool · 11 h · satin matte finish · 0 pinholes per test tile";
const DETAIL_OUTCOME = "Porcelain glaze crazing stays at 0% when cooled at 65 C/h.";
const INITIAL_CARD_STATUS = "Tap card to highlight shelf note.";
const HANDLED_CARD_STATUS = "Card handled click: Porcelain upper shelf highlighted.";

function buildPotteryScheduleHtml(variant: FiringVariant): string {
  const cfg = JSON.stringify({
    variant,
    slowCoolStep: SLOW_COOL_STEP,
    slowCoolOutcome: SLOW_COOL_OUTCOME,
    detailOutcome: DETAIL_OUTCOME,
    handledCardStatus: HANDLED_CARD_STATUS,
  }).replace(/</g, "\\u003c");

  const spacerMarkup =
    variant === "changed-result-below-fold"
      ? `<div class="kiln-log-spacer" aria-hidden="true">Kiln shelf loading log and clay body notes</div>`
      : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Pottery kiln firing schedule</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font: 14px/1.4 system-ui, sans-serif; color: #1f2937; background: #fff; }
    main { max-width: 720px; margin: 0 auto; padding: 12px 16px; display: flex; flex-direction: column; gap: 10px; }
    h1 { margin: 0; font-size: 18px; line-height: 1.25; }
    p { margin: 0; }
    .subtitle { color: #4b5563; }
    .schedule-row { display: flex; flex-wrap: wrap; gap: 8px; }
    button { font: inherit; padding: 8px 12px; min-height: 36px; border-radius: 6px; border: 1px solid #9ca3af; background: #f9fafb; color: #111827; cursor: pointer; }
    button[aria-pressed="true"] { background: #1d4ed8; border-color: #1d4ed8; color: #fff; }
    .shelf-card { border: 1px solid #d1d5db; border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; background: #f8fafc; cursor: pointer; }
    .shelf-card.active { border-color: #2563eb; background: #eff6ff; }
    .card-status { color: #4b5563; font-size: 13px; }
    .detail-output { color: #065f46; font-weight: 500; }
    .kiln-log-spacer { min-height: 980px; padding: 12px; border: 1px dashed #cbd5e1; border-radius: 8px; color: #64748b; }
    .outcome-panel { border: 1px solid #d1d5db; border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; background: #fff; }
    .outcome-line { font-weight: 600; }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>Pottery kiln firing schedule</h1>
      <p class="subtitle">Compare Cone 6 firing curves before loading the stoneware and porcelain shelves.</p>
    </header>
    <section class="schedule-row" aria-label="Firing schedules">
      <button type="button" class="schedule-btn" data-schedule="medium" aria-pressed="true">Cone 6 medium</button>
      <button type="button" class="schedule-btn" data-schedule="slow-cool" aria-pressed="false">Cone 6 slow cool</button>
      <button type="button" class="schedule-btn" data-schedule="drop-hold" aria-pressed="false">Cone 6 drop-and-hold</button>
    </section>
    <section class="shelf-list" aria-label="Shelf notes">
      <article class="shelf-card" aria-label="Porcelain shelf check">
        <strong>Porcelain upper shelf</strong>
        <p class="card-status">${INITIAL_CARD_STATUS}</p>
        <button type="button" class="detail-btn">Inspect glaze crack risk</button>
        <p class="detail-output"></p>
      </article>
    </section>
    ${spacerMarkup}
    <section class="outcome-panel" aria-label="Firing outcome">
      <p class="step-line">Step 1 of 2 · Ramp kiln to 1,222 C at 108 C/h.</p>
      <p class="outcome-line">Cone 6 medium · 8.5 h · glossy clear finish · 3 pinholes per test tile</p>
    </section>
  </main>
  <script>
    (() => {
      const cfg = ${cfg};
      const schedules = {
        medium: { step: "Step 1 of 2 · Ramp kiln to 1,222 C at 108 C/h.", outcome: "Cone 6 medium · 8.5 h · glossy clear finish · 3 pinholes per test tile" },
        "slow-cool": { step: cfg.slowCoolStep, outcome: cfg.slowCoolOutcome },
        "drop-hold": { step: "Step 1 of 2 · Ramp kiln to 1,222 C, drop 55 C, hold 30 min.", outcome: "Cone 6 drop-and-hold · 9.5 h · glossy clear finish · 1 pinhole per test tile" },
      };
      const scheduleRow = document.querySelector(".schedule-row");
      const outcomePanel = document.querySelector(".outcome-panel");
      const shelfList = document.querySelector(".shelf-list");

      function renderSchedule(key, revealOutcome) {
        const spec = schedules[key];
        if (!spec || !outcomePanel) return;
        for (const btn of document.querySelectorAll(".schedule-btn")) {
          btn.setAttribute("aria-pressed", btn.getAttribute("data-schedule") === key ? "true" : "false");
        }
        outcomePanel.replaceChildren();
        const stepEl = document.createElement("p");
        stepEl.className = "step-line";
        stepEl.textContent = spec.step;
        outcomePanel.appendChild(stepEl);
        if (revealOutcome) {
          const outEl = document.createElement("p");
          outEl.className = "outcome-line";
          outEl.textContent = spec.outcome;
          outcomePanel.appendChild(outEl);
        } else {
          const nextBtn = document.createElement("button");
          nextBtn.type = "button";
          nextBtn.className = "next-step-btn";
          nextBtn.textContent = "Reveal firing outcome";
          nextBtn.addEventListener("click", () => renderSchedule(key, true));
          outcomePanel.appendChild(nextBtn);
        }
      }

      scheduleRow?.addEventListener("click", (ev) => {
        const target = ev.target;
        if (!(target instanceof Element)) return;
        const btn = target.closest(".schedule-btn");
        const key = btn?.getAttribute("data-schedule");
        if (!key) return;
        renderSchedule(key, !(cfg.variant === "only-initial-step" && key === "slow-cool"));
      });

      shelfList?.addEventListener("click", (ev) => {
        const target = ev.target;
        if (!(target instanceof Element)) return;
        const selectCard = (card) => {
          card.classList.add("active");
          const status = card.querySelector(".card-status");
          if (status) status.textContent = cfg.handledCardStatus;
        };
        if (cfg.variant === "ancestor-swallows-detail") {
          const card = target.closest(".shelf-card");
          if (card) { selectCard(card); return; }
        }
        const detailBtn = target.closest(".detail-btn");
        if (detailBtn) {
          const output = detailBtn.closest(".shelf-card")?.querySelector(".detail-output");
          if (output) output.textContent = cfg.detailOutcome;
          return;
        }
        const card = target.closest(".shelf-card");
        if (card) selectCard(card);
      });

      document.documentElement.dataset.ready = "1";
    })();
  </script>
</body>
</html>`;
}

async function installInputProbe(page: Page): Promise<void> {
  await page.evaluate(() => {
    const sym = Symbol.for("cc.ui.visibleEffect.inputProbe");
    const doc = document as unknown as Record<symbol, unknown>;
    const log = { trustedTouchStarts: 0, trustedPointerTypes: [] as string[] };
    document.addEventListener("touchstart", (ev) => { if (ev.isTrusted) log.trustedTouchStarts += 1; }, true);
    document.addEventListener("pointerdown", (ev) => { if (ev.isTrusted) log.trustedPointerTypes.push(ev.pointerType); }, true);
    doc[sym] = log;
  });
}

async function readInputProbe(page: Page): Promise<InputLog> {
  return page.evaluate(() => {
    const sym = Symbol.for("cc.ui.visibleEffect.inputProbe");
    const doc = document as unknown as Record<symbol, InputLog | undefined>;
    const log = doc[sym];
    return {
      trustedTouchStarts: log?.trustedTouchStarts ?? 0,
      trustedPointerTypes: [...(log?.trustedPointerTypes ?? [])],
    };
  });
}

async function gradePotteryVariant(
  page: Page,
  variant: FiringVariant,
  useTouch: boolean,
): Promise<FiringVariantReport> {
  await installInputProbe(page);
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

  const outcomePanelText = normalizeSpace(
    await page.getByRole("region", { name: "Firing outcome", exact: true }).innerText(),
  );
  const hasRevealButton =
    (await page.getByRole("button", { name: "Reveal firing outcome", exact: true }).count()) > 0;
  const cardStatusText = normalizeSpace(await page.locator(".card-status").innerText());
  const inputLog = await readInputProbe(page);

  const reasons: string[] = [];
  if (!scheduleCheck.passed && scheduleCheck.reason) reasons.push(`schedule-first-activation:${scheduleCheck.reason}`);
  if (!detailCheck.passed && detailCheck.reason) reasons.push(`detail-first-activation:${detailCheck.reason}`);

  return {
    passed: reasons.length === 0,
    reasons,
    scheduleCheck,
    repeatScheduleCheck,
    detailCheck,
    outcomePanelText,
    hasRevealButton,
    cardStatusText,
    inputLog,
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
      const htmlByVariant = Object.fromEntries(
        cases.map((variant) => [variant, buildPotteryScheduleHtml(variant)]),
      ) as Record<FiringVariant, string>;

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const variant = new URL(req.url).pathname.slice(1);
          if (Object.hasOwn(htmlByVariant, variant)) {
            return new Response(htmlByVariant[variant as FiringVariant], { headers: HTML_HEADERS });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const expectedBrokenReasons: Record<Exclude<FiringVariant, "working">, string[]> = {
        "only-initial-step": ["schedule-first-activation:consequence-missing"],
        "ancestor-swallows-detail": ["detail-first-activation:consequence-missing"],
        "changed-result-below-fold": ["schedule-first-activation:consequence-out-of-view"],
      };

      try {
        const base = `http://127.0.0.1:${server.port}`;
        const allowedUrls = new Set(cases.map((variant) => `${base}/${variant}`));
        const viewports = [
          { label: "390x844 touch", width: 390, height: 844, hasTouch: true },
          { label: "1280x900 desktop", width: 1280, height: 900, hasTouch: false },
        ] as const;

        const runsByViewport = await runViewportCasesConcurrently({
          browser,
          viewports,
          cases,
          allowedUrls,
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
                  `  ${item}: ${report.passed ? "PASS" : "FAIL"} (${report.reasons.join(", ") || "ok"})`,
              ),
            ].join("\n"),
          );

          const reportFor = (variant: FiringVariant) => results.find((entry) => entry.item === variant)?.report;

          for (const variant of cases) {
            const report = reportFor(variant);
            expect(report).toBeDefined();
            if (!report) continue;
            expect(report.scheduleCheck.scrollBefore).toEqual({ x: 0, y: 0 });
            expect(report.scheduleCheck.scrollAfter).toEqual({ x: 0, y: 0 });
            expect(report.detailCheck.scrollBefore).toEqual({ x: 0, y: 0 });
            expect(report.detailCheck.scrollAfter).toEqual({ x: 0, y: 0 });
            if (viewport.hasTouch) {
              expect(report.inputLog.trustedTouchStarts).toBe(2);
              expect(report.inputLog.trustedPointerTypes).toEqual(["touch", "touch"]);
            } else {
              expect(report.inputLog.trustedTouchStarts).toBe(0);
              expect(report.inputLog.trustedPointerTypes).toEqual(["mouse", "mouse"]);
            }
          }

          const working = reportFor("working")!;
          expect(working.passed).toBe(true);
          expect(working.reasons).toEqual([]);
          expect(working.scheduleCheck.passed).toBe(true);
          expect(working.scheduleCheck.reason).toBeNull();
          expect(working.scheduleCheck.consequenceRect).not.toBeNull();
          expect(working.scheduleCheck.consequenceRect!.top).toBeGreaterThanOrEqual(-1);
          expect(working.scheduleCheck.consequenceRect!.bottom).toBeLessThanOrEqual(viewport.height + 1);
          expect(working.repeatScheduleCheck?.passed).toBe(false);
          expect(working.repeatScheduleCheck?.reason).toBe("consequence-already-visible");
          expect(working.detailCheck.passed).toBe(true);
          expect(working.detailCheck.reason).toBeNull();
          expect(working.detailCheck.consequenceRect).not.toBeNull();
          expect(working.detailCheck.consequenceRect!.bottom).toBeLessThanOrEqual(viewport.height + 1);
          expect(working.cardStatusText).toBe(INITIAL_CARD_STATUS);

          for (const [variant, reasons] of Object.entries(expectedBrokenReasons) as Array<
            [Exclude<FiringVariant, "working">, string[]]
          >) {
            const report = reportFor(variant)!;
            expect(report.passed).toBe(false);
            expect(report.reasons).toEqual(reasons);
          }

          const initialOnly = reportFor("only-initial-step")!;
          expect(initialOnly.scheduleCheck.passed).toBe(false);
          expect(initialOnly.scheduleCheck.reason).toBe("consequence-missing");
          expect(initialOnly.outcomePanelText).toContain(SLOW_COOL_STEP);
          expect(initialOnly.outcomePanelText).not.toContain(SLOW_COOL_OUTCOME);
          expect(initialOnly.hasRevealButton).toBe(true);
          expect(initialOnly.detailCheck.passed).toBe(true);

          const swallowed = reportFor("ancestor-swallows-detail")!;
          expect(swallowed.scheduleCheck.passed).toBe(true);
          expect(swallowed.detailCheck.passed).toBe(false);
          expect(swallowed.detailCheck.reason).toBe("consequence-missing");
          expect(swallowed.cardStatusText).toBe(HANDLED_CARD_STATUS);

          const belowFold = reportFor("changed-result-below-fold")!;
          expect(belowFold.scheduleCheck.passed).toBe(false);
          expect(belowFold.scheduleCheck.reason).toBe("consequence-out-of-view");
          expect(belowFold.scheduleCheck.consequenceText).toBe(SLOW_COOL_OUTCOME);
          expect(belowFold.scheduleCheck.consequenceRect).not.toBeNull();
          expect(belowFold.scheduleCheck.consequenceRect!.top).toBeGreaterThanOrEqual(viewport.height);
          expect(belowFold.detailCheck.passed).toBe(true);
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});
