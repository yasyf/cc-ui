import { beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  formatFanOutStatusLine,
  formatFanOutSummary,
  moveGridIndex,
  summarizeFanOut,
  validateFanOutGridProps,
  type FanOutGridProps,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "..", "..", "..");

const INVENTED_SPEC: FanOutGridProps = {
  title: "T-15 fan-out grid",
  sourceId: "T-15",
  splitAt: "3:00 AM",
  items: [
    { id: "S1", label: "Schema check", status: "done", at: "3:11 AM" },
    { id: "S2", label: "Type check", status: "done", at: "3:14 AM" },
    { id: "S3", label: "Unit suite", status: "done", at: "3:19 AM" },
    { id: "S4", label: "Bundle size", status: "done", at: "3:22 AM" },
    {
      id: "S5",
      label: "Phone layout",
      status: "running",
      attempt: 2,
      detail: "Retrying narrow viewport audit after worker reset.",
      details: [{ label: "Attempt", value: "2" }],
    },
    {
      id: "S6",
      label: "Desktop contrast",
      status: "failed",
      at: "3:40 AM",
      detail: "Secondary label fell below 4.5:1 on dark card.",
      details: [
        { label: "Finished", value: "3:40 AM" },
        { label: "Exit", value: "1" },
      ],
    },
  ],
  timeLeftNote: "Time left unavailable: ccu does not estimate time left.",
};

function compilePieceBundle(): Promise<string> {
  const twCli = resolve(REPO_ROOT, "node_modules/.bin/tailwindcss");
  const tw = Bun.spawnSync(
    [twCli, "-i", resolve(import.meta.dir, "styles.css"), "--minify"],
    { cwd: REPO_ROOT, stdout: "pipe", stderr: "pipe" },
  );
  if (tw.exitCode !== 0) {
    throw new Error(
      `tailwindcss failed (${tw.exitCode}): ${new TextDecoder().decode(tw.stderr)}`,
    );
  }
  const compiledCss = new TextDecoder().decode(tw.stdout).trim();
  const propertyCss = (
    compiledCss.match(/@property\s+--[a-zA-Z0-9_-]+\s*\{[^{}]*\}/g) ?? []
  ).join("");

  return Bun.build({
    entrypoints: [resolve(import.meta.dir, "index.tsx")],
    target: "browser",
    format: "esm",
    minify: false,
    define: {
      __CC_UI_FAN_OUT_GRID_SHADOW_CSS__: JSON.stringify(compiledCss),
      __CC_UI_FAN_OUT_GRID_PROPERTY_CSS__: JSON.stringify(propertyCss),
      "process.env.NODE_ENV": JSON.stringify("production"),
    },
  }).then((built) => {
    if (!built.success) {
      throw new Error(built.logs.map((l) => l.message).join("\n"));
    }
    const artifact = built.outputs[0];
    if (!artifact) throw new Error("Missing built bundle artifact");
    return artifact.text();
  });
}

function startFixtureServer(bundleJs: string) {
  const specJson = JSON.stringify(INVENTED_SPEC);
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="data:," />
    <title>Fan-out grid fixture</title>
    <style>
      body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }
    </style>
  </head>
  <body>
    <main>
      <button id="before-btn" type="button">Before grid</button>
      <div id="grid-host"></div>
      <button id="after-btn" type="button">After grid</button>
    </main>
    <script type="module">
      import { mount, mountFanOutGrid } from "/bundle.js";

      const host = document.getElementById("grid-host");
      const selections = [];
      const spec = {
        ...${specJson},
        onSelect(item) {
          selections.push(item ? item.id : null);
        },
      };
      const handle = mount(host, spec);
      window.__gridFixture = { mount, mountFanOutGrid, host, handle, selections };
      document.documentElement.dataset.fixtureReady = "yes";
    </script>
  </body>
</html>`;

  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      if (pathname === "/" || pathname === "/index.html") {
        return new Response(html, {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      }
      if (pathname === "/bundle.js") {
        return new Response(bundleJs, {
          headers: { "content-type": "text/javascript; charset=utf-8" },
        });
      }
      return new Response("Not Found", { status: 404 });
    },
  });
}

describe("fan-out-grid pure helpers", () => {
  test("summarizes S1-S6, formats S6 status line, and moves across 2D grid columns", () => {
    expect(summarizeFanOut(INVENTED_SPEC.items)).toEqual({
      total: 6,
      done: 4,
      running: 1,
      failed: 1,
      queued: 0,
      blocked: 0,
    });
    expect(formatFanOutSummary(INVENTED_SPEC.items)).toBe(
      "4 done · 1 running · 1 failed",
    );
    const s5 = INVENTED_SPEC.items[4]!;
    const s6 = INVENTED_SPEC.items[5]!;
    expect(formatFanOutStatusLine(s6)).toBe("Failed · 3:40 AM");
    expect(formatFanOutStatusLine(s5)).toBe("Running · Attempt 2");
    expect(moveGridIndex(0, 6, 3, "ArrowDown")).toBe(3);
    expect(moveGridIndex(3, 6, 3, "ArrowRight")).toBe(4);
    expect(moveGridIndex(4, 6, 3, "ArrowRight")).toBe(5);
    expect(moveGridIndex(0, 6, 2, "ArrowDown")).toBe(2);
    expect(moveGridIndex(2, 6, 2, "ArrowDown")).toBe(4);
    expect(moveGridIndex(4, 6, 2, "ArrowRight")).toBe(5);
    expect(() => validateFanOutGridProps(INVENTED_SPEC)).not.toThrow();
  });
});

describe("fan-out-grid mounted browser checks", () => {
  let browser: Browser;
  let bundleJs: string;

  beforeAll(async () => {
    [browser, bundleJs] = await Promise.all([getBrowser(), compilePieceBundle()]);
  }, 45_000);

  for (const viewport of [
    { name: "phone-390", width: 390, height: 844, hasTouch: true, expectedCols: 2 },
    { name: "desktop-1280", width: 1280, height: 900, hasTouch: false, expectedCols: 3 },
  ]) {
    test(
      `renders S1-S6 grid with S5 Attempt 2, inspects S6 via tap and arrow keys + Enter, and makes zero writes (${viewport.name})`,
      async () => {
        const server = startFixtureServer(bundleJs);
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          hasTouch: viewport.hasTouch,
        });
        const page = await context.newPage();
        const errors: string[] = [];
        const requests: string[] = [];
        page.on("pageerror", (err) => errors.push(err.message));
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });
        page.on("request", (req) => requests.push(req.url()));

        try {
          const origin = `http://127.0.0.1:${server.port}`;
          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.fixtureReady === "yes",
          );

          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }

          const initial = await page.evaluate(() => {
            const host = document.getElementById("grid-host")!;
            const shadow = host.shadowRoot!;
            const card = shadow.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const cells = Array.from(
              shadow.querySelectorAll<HTMLButtonElement>("button[data-fan-out-id]"),
            );
            const firstTop = cells[0]!.getBoundingClientRect().top;
            let cols = 1;
            for (let i = 1; i < cells.length; i++) {
              if (Math.abs(cells[i]!.getBoundingClientRect().top - firstTop) <= 4) {
                cols += 1;
              } else {
                break;
              }
            }
            const s5 = shadow.querySelector<HTMLButtonElement>(
              'button[data-fan-out-id="S5"]',
            )!;
            const s6 = shadow.querySelector<HTMLButtonElement>(
              'button[data-fan-out-id="S6"]',
            )!;
            return {
              hasPropertyStyle:
                document.head.querySelector("style[data-cc-ui-shadcn-properties]") !==
                null,
              cols,
              cellIds: cells.map((el) => el.dataset.fanOutId),
              summaryText: shadow
                .querySelector('[data-slot="fan-out-summary"]')
                ?.textContent?.trim(),
              descriptionText: shadow
                .querySelector('[data-slot="card-description"]')
                ?.textContent?.trim(),
              timeLeftText: shadow
                .querySelector('[data-slot="time-left-note"]')
                ?.textContent?.trim(),
              s5AttemptText: s5
                .querySelector('[data-slot="fan-out-attempt"]')
                ?.textContent?.trim(),
              s6Height: s6.getBoundingClientRect().height,
              hasDetailOpen:
                shadow.querySelector('[data-slot="fan-out-detail"]') !== null,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              unfocusedS1Shadow: getComputedStyle(cells[0]!).boxShadow,
              storageCount: localStorage.length + sessionStorage.length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasPropertyStyle).toBe(true);
          expect(initial.cols).toBe(viewport.expectedCols);
          expect(initial.cellIds).toEqual(["S1", "S2", "S3", "S4", "S5", "S6"]);
          expect(initial.summaryText).toBe("4 done · 1 running · 1 failed");
          expect(initial.descriptionText).toContain("T-15");
          expect(initial.descriptionText).toContain("3:00 AM");
          expect(initial.timeLeftText).toBe(
            "Time left unavailable: ccu does not estimate time left.",
          );
          expect(initial.s5AttemptText).toBe("Attempt 2");
          expect(initial.s6Height).toBeGreaterThanOrEqual(44);
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);

          // Tap / click S6 tile to reveal Failed · 3:40 AM
          const s6Locator = page
            .locator("#grid-host")
            .locator('button[data-fan-out-id="S6"]');
          if (viewport.hasTouch) {
            await s6Locator.tap();
          } else {
            await s6Locator.click();
          }
          await page.waitForFunction(() => {
            const shadow = document.getElementById("grid-host")?.shadowRoot;
            return Boolean(shadow?.querySelector('[data-slot="fan-out-detail-status"]'));
          });

          const afterTap = await page.evaluate(() => {
            const fx = (window as unknown as {
              __gridFixture: {
                host: HTMLElement;
                handle: { getSelectedId(): string | null };
                selections: Array<string | null>;
              };
            }).__gridFixture;
            const shadow = fx.host.shadowRoot!;
            return {
              selectedId: fx.handle.getSelectedId(),
              detailStatus: shadow
                .querySelector('[data-slot="fan-out-detail-status"]')
                ?.textContent?.trim(),
              s6Pressed: shadow
                .querySelector('button[data-fan-out-id="S6"]')
                ?.getAttribute("aria-pressed"),
              selections: [...fx.selections],
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterTap.selectedId).toBe("S6");
          expect(afterTap.detailStatus).toBe("Failed · 3:40 AM");
          expect(afterTap.s6Pressed).toBe("true");
          expect(afterTap.selections).toEqual(["S6"]);
          expect(afterTap.overflow).toBe(false);

          // Collapse detail via Hide trigger, then navigate via 2D arrow keys + Enter to S6
          const hideBtn = page
            .locator("#grid-host")
            .locator("button[data-hide-detail]");
          if (viewport.hasTouch) {
            await hideBtn.tap();
          } else {
            await hideBtn.click();
          }
          await page.waitForFunction(() => {
            const shadow = document.getElementById("grid-host")?.shadowRoot;
            return shadow?.querySelector('[data-slot="fan-out-detail"]') === null;
          });

          await page.locator("#before-btn").focus();
          await page.keyboard.press("Tab");
          await page.keyboard.press("Home");
          if (viewport.expectedCols === 2) {
            // 2-column grid (phone): S1 -> ArrowDown(S3) -> ArrowDown(S5) -> ArrowRight(S6)
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("ArrowRight");
          } else {
            // 3-column grid (desktop): S1 -> ArrowRight(S2) -> ArrowRight(S3) -> ArrowDown(S6)
            await page.keyboard.press("ArrowRight");
            await page.keyboard.press("ArrowRight");
            await page.keyboard.press("ArrowDown");
          }
          await page.waitForFunction((unfocusedShadow: string) => {
            const active = document
              .getElementById("grid-host")
              ?.shadowRoot?.activeElement as HTMLElement | null;
            return Boolean(
              active &&
                active.dataset.fanOutId === "S6" &&
                getComputedStyle(active).boxShadow !== unfocusedShadow,
            );
          }, initial.unfocusedS1Shadow);

          const beforeEnter = await page.evaluate(() => {
            const shadow = document.getElementById("grid-host")!.shadowRoot!;
            const active = shadow.activeElement as HTMLElement | null;
            return {
              focusedItemId: active?.dataset.fanOutId ?? null,
              focusVisible: active?.matches(":focus-visible") ?? false,
              focusedShadow: active ? getComputedStyle(active).boxShadow : "none",
              hasDetailOpen:
                shadow.querySelector('[data-slot="fan-out-detail"]') !== null,
            };
          });
          expect(beforeEnter.focusedItemId).toBe("S6");
          expect(beforeEnter.focusVisible).toBe(true);
          expect(beforeEnter.focusedShadow).not.toBe("none");
          expect(beforeEnter.focusedShadow).not.toBe(initial.unfocusedS1Shadow);
          expect(beforeEnter.hasDetailOpen).toBe(false);

          await page.keyboard.press("Enter");
          await page.waitForFunction(() => {
            const shadow = document.getElementById("grid-host")?.shadowRoot;
            return Boolean(shadow?.querySelector('[data-slot="fan-out-detail-status"]'));
          });

          const afterEnter = await page.evaluate(() => {
            const fx = (window as unknown as {
              __gridFixture: {
                host: HTMLElement;
                handle: { getSelectedId(): string | null };
                selections: Array<string | null>;
              };
            }).__gridFixture;
            const shadow = fx.host.shadowRoot!;
            const active = shadow.activeElement as HTMLElement | null;
            return {
              selectedId: fx.handle.getSelectedId(),
              focusedItemId: active?.dataset.fanOutId ?? null,
              detailStatus: shadow
                .querySelector('[data-slot="fan-out-detail-status"]')
                ?.textContent?.trim(),
              selections: [...fx.selections],
              storageCount: localStorage.length + sessionStorage.length,
            };
          });

          expect(afterEnter.selectedId).toBe("S6");
          expect(afterEnter.focusedItemId).toBe("S6");
          expect(afterEnter.detailStatus).toBe("Failed · 3:40 AM");
          expect(afterEnter.selections).toEqual(["S6", null, "S6"]);
          expect(afterEnter.storageCount).toBe(0);

          // Escape collapses detail and keeps focus on S6
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => {
            const shadow = document.getElementById("grid-host")?.shadowRoot;
            return shadow?.querySelector('[data-slot="fan-out-detail"]') === null;
          });

          const afterEscapeAndCleanup = await page.evaluate(() => {
            const fx = (window as unknown as {
              __gridFixture: {
                host: HTMLElement;
                handle: {
                  getSelectedId(): string | null;
                  unmount(): void;
                };
                mount: (host: HTMLElement, spec: Record<string, unknown>) => unknown;
              };
            }).__gridFixture;
            const shadow = fx.host.shadowRoot!;
            const focusedId =
              (shadow.activeElement as HTMLElement | null)?.dataset.fanOutId ?? null;
            const selectedAfterEsc = fx.handle.getSelectedId();
            fx.handle.unmount();
            const childCountAfterUnmount = shadow.childNodes.length;
            let invalidError = "";
            try {
              fx.mount(fx.host, { title: "   ", items: [] });
            } catch (err) {
              invalidError = err instanceof Error ? err.name : String(err);
            }
            return {
              focusedId,
              selectedAfterEsc,
              childCountAfterUnmount,
              invalidError,
            };
          });

          expect(afterEscapeAndCleanup.focusedId).toBe("S6");
          expect(afterEscapeAndCleanup.selectedAfterEsc).toBeNull();
          expect(afterEscapeAndCleanup.childCountAfterUnmount).toBe(0);
          expect(afterEscapeAndCleanup.invalidError).toBe("TypeError");
          expect(errors).toEqual([]);
        } finally {
          await context.close();
          server.stop(true);
        }
      },
      25_000,
    );
  }
});
