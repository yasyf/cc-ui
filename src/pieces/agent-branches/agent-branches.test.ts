import { beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  formatBranchStatusLine,
  formatBranchesSummary,
  getJoinWaiters,
  summarizeBranches,
  validateAgentBranchesProps,
  type AgentBranchesProps,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "..", "..", "..");

const INVENTED_SPEC: AgentBranchesProps = {
  title: "T-15 parallel branches",
  split: { sourceId: "T-15", label: "Split", at: "3:00 AM" },
  branches: [
    { id: "S1", label: "Schema check", status: "done", at: "3:11 AM" },
    { id: "S2", label: "Type check", status: "done", at: "3:14 AM" },
    { id: "S3", label: "Unit suite", status: "done", at: "3:19 AM" },
    { id: "S4", label: "Bundle size", status: "done", at: "3:22 AM" },
    {
      id: "S5",
      label: "Phone layout",
      status: "running",
      attempt: 2,
      blocksJoin: true,
      detail: "Retrying narrow viewport audit after worker reset.",
      details: [
        { label: "Attempt", value: "2" },
        { label: "Join", value: "Waiting on S5" },
      ],
    },
    {
      id: "S6",
      label: "Desktop contrast",
      status: "failed",
      at: "3:40 AM",
      detail: "Secondary label fell below 4.5:1 on dark card.",
      details: [{ label: "Finished", value: "3:40 AM" }],
    },
  ],
  join: { label: "Join", waitingOn: ["S5"] },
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
      __CC_UI_AGENT_BRANCHES_SHADOW_CSS__: JSON.stringify(compiledCss),
      __CC_UI_AGENT_BRANCHES_PROPERTY_CSS__: JSON.stringify(propertyCss),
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
    <title>Agent branches fixture</title>
    <style>
      body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; }
      main { display: grid; gap: 12px; max-width: 720px; margin: 0 auto; }
    </style>
  </head>
  <body>
    <main>
      <button id="before-btn" type="button">Before branches</button>
      <div id="branches-host"></div>
      <button id="after-btn" type="button">After branches</button>
    </main>
    <script type="module">
      import { mount, mountAgentBranches } from "/bundle.js";

      const host = document.getElementById("branches-host");
      const selections = [];
      const spec = {
        ...${specJson},
        onSelect(branch) {
          selections.push(branch ? branch.id : null);
        },
      };
      const handle = mount(host, spec);
      window.__branchesFixture = { mount, mountAgentBranches, host, handle, selections };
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

describe("agent-branches pure helpers", () => {
  test("summarizes S1-S6, derives join waiters, and formats S5 status line", () => {
    expect(summarizeBranches(INVENTED_SPEC.branches)).toEqual({
      total: 6,
      done: 4,
      running: 1,
      failed: 1,
      queued: 0,
      blocked: 0,
    });
    expect(formatBranchesSummary(INVENTED_SPEC.branches)).toBe(
      "4 done · 1 running · 1 failed",
    );
    const waiters = getJoinWaiters(INVENTED_SPEC.branches, INVENTED_SPEC.join);
    expect(waiters).toEqual(["S5"]);
    const s5 = INVENTED_SPEC.branches[4]!;
    const s6 = INVENTED_SPEC.branches[5]!;
    expect(formatBranchStatusLine(s5, waiters)).toBe(
      "Running (attempt 2) · join waits for S5",
    );
    expect(formatBranchStatusLine(s6, waiters)).toBe("Failed · 3:40 AM");
    expect(() => validateAgentBranchesProps(INVENTED_SPEC)).not.toThrow();
  });
});

describe("agent-branches mounted browser checks", () => {
  let browser: Browser;
  let bundleJs: string;

  beforeAll(async () => {
    [browser, bundleJs] = await Promise.all([getBrowser(), compilePieceBundle()]);
  }, 45_000);

  for (const viewport of [
    { name: "phone-390", width: 390, height: 844, hasTouch: true },
    { name: "desktop-1280", width: 1280, height: 900, hasTouch: false },
  ]) {
    test(
      `renders T-15 split S1-S6, inspects S5 via tap and Up/Down + Enter, and makes zero writes (${viewport.name})`,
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
            const host = document.getElementById("branches-host")!;
            const shadow = host.shadowRoot!;
            const card = shadow.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const lanes = Array.from(
              shadow.querySelectorAll<HTMLButtonElement>("button[data-branch-id]"),
            );
            const s5 = shadow.querySelector<HTMLButtonElement>(
              'button[data-branch-id="S5"]',
            )!;
            return {
              hasPropertyStyle:
                document.head.querySelector("style[data-cc-ui-shadcn-properties]") !==
                null,
              laneIds: lanes.map((el) => el.dataset.branchId),
              summaryText: shadow
                .querySelector('[data-slot="branches-summary"]')
                ?.textContent?.trim(),
              splitText: shadow
                .querySelector('[data-slot="branch-split"]')
                ?.textContent?.trim(),
              joinText: shadow
                .querySelector('[data-slot="branch-join"]')
                ?.textContent?.trim(),
              timeLeftText: shadow
                .querySelector('[data-slot="time-left-note"]')
                ?.textContent?.trim(),
              s5AttemptText: s5
                .querySelector('[data-slot="branch-attempt"]')
                ?.textContent?.trim(),
              s5MinHeight: s5.getBoundingClientRect().height,
              hasDetailOpen:
                shadow.querySelector('[data-slot="branch-detail"]') !== null,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              unfocusedS1Shadow: getComputedStyle(lanes[0]!).boxShadow,
              storageCount: localStorage.length + sessionStorage.length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasPropertyStyle).toBe(true);
          expect(initial.laneIds).toEqual(["S1", "S2", "S3", "S4", "S5", "S6"]);
          expect(initial.summaryText).toBe("4 done · 1 running · 1 failed");
          expect(initial.splitText).toContain("T-15");
          expect(initial.splitText).toContain("3:00 AM");
          expect(initial.joinText).toContain("join waits for S5");
          expect(initial.timeLeftText).toBe(
            "Time left unavailable: ccu does not estimate time left.",
          );
          expect(initial.s5AttemptText).toBe("Attempt 2");
          expect(initial.s5MinHeight).toBeGreaterThanOrEqual(44);
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);

          // Tap / click S5 lane to reveal Running (attempt 2) · join waits for S5
          const s5Locator = page
            .locator("#branches-host")
            .locator('button[data-branch-id="S5"]');
          if (viewport.hasTouch) {
            await s5Locator.tap();
          } else {
            await s5Locator.click();
          }
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return Boolean(shadow?.querySelector('[data-slot="branch-detail-status"]'));
          });

          const afterTap = await page.evaluate(() => {
            const fx = (window as unknown as {
              __branchesFixture: {
                host: HTMLElement;
                handle: { getSelectedId(): string | null };
                selections: Array<string | null>;
              };
            }).__branchesFixture;
            const shadow = fx.host.shadowRoot!;
            return {
              selectedId: fx.handle.getSelectedId(),
              detailStatus: shadow
                .querySelector('[data-slot="branch-detail-status"]')
                ?.textContent?.trim(),
              s5Pressed: shadow
                .querySelector('button[data-branch-id="S5"]')
                ?.getAttribute("aria-pressed"),
              selections: [...fx.selections],
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterTap.selectedId).toBe("S5");
          expect(afterTap.detailStatus).toBe(
            "Running (attempt 2) · join waits for S5",
          );
          expect(afterTap.s5Pressed).toBe("true");
          expect(afterTap.selections).toEqual(["S5"]);
          expect(afterTap.overflow).toBe(false);

          // Collapse detail via Hide trigger, then test keyboard Up/Down then Enter
          const hideBtn = page
            .locator("#branches-host")
            .locator("button[data-hide-detail]");
          if (viewport.hasTouch) {
            await hideBtn.tap();
          } else {
            await hideBtn.click();
          }
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return shadow?.querySelector('[data-slot="branch-detail"]') === null;
          });

          await page.locator("#before-btn").focus();
          await page.keyboard.press("Tab");
          await page.keyboard.press("Home");
          // From S1, move down to S6 then up to S5, then press Enter
          for (let i = 0; i < 5; i++) {
            await page.keyboard.press("ArrowDown");
          }
          await page.keyboard.press("ArrowUp");
          await page.waitForFunction((unfocusedShadow: string) => {
            const active = document
              .getElementById("branches-host")
              ?.shadowRoot?.activeElement as HTMLElement | null;
            return Boolean(
              active &&
                active.dataset.branchId === "S5" &&
                getComputedStyle(active).boxShadow !== unfocusedShadow,
            );
          }, initial.unfocusedS1Shadow);

          const beforeEnter = await page.evaluate(() => {
            const shadow = document.getElementById("branches-host")!.shadowRoot!;
            const active = shadow.activeElement as HTMLElement | null;
            return {
              focusedBranchId: active?.dataset.branchId ?? null,
              focusVisible: active?.matches(":focus-visible") ?? false,
              focusedShadow: active ? getComputedStyle(active).boxShadow : "none",
              hasDetailOpen:
                shadow.querySelector('[data-slot="branch-detail"]') !== null,
            };
          });
          expect(beforeEnter.focusedBranchId).toBe("S5");
          expect(beforeEnter.focusVisible).toBe(true);
          expect(beforeEnter.focusedShadow).not.toBe("none");
          expect(beforeEnter.focusedShadow).not.toBe(initial.unfocusedS1Shadow);
          expect(beforeEnter.hasDetailOpen).toBe(false);

          await page.keyboard.press("Enter");
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return Boolean(shadow?.querySelector('[data-slot="branch-detail-status"]'));
          });

          const afterEnter = await page.evaluate(() => {
            const fx = (window as unknown as {
              __branchesFixture: {
                host: HTMLElement;
                handle: {
                  getSelectedId(): string | null;
                  select(id: string | null): void;
                  update(patch: Record<string, unknown>): void;
                  unmount(): void;
                };
                mount: (host: HTMLElement, spec: Record<string, unknown>) => unknown;
                selections: Array<string | null>;
              };
            }).__branchesFixture;
            const shadow = fx.host.shadowRoot!;
            const active = shadow.activeElement as HTMLElement | null;
            return {
              selectedId: fx.handle.getSelectedId(),
              focusedBranchId: active?.dataset.branchId ?? null,
              detailStatus: shadow
                .querySelector('[data-slot="branch-detail-status"]')
                ?.textContent?.trim(),
              selections: [...fx.selections],
              storageCount: localStorage.length + sessionStorage.length,
            };
          });

          expect(afterEnter.selectedId).toBe("S5");
          expect(afterEnter.focusedBranchId).toBe("S5");
          expect(afterEnter.detailStatus).toBe(
            "Running (attempt 2) · join waits for S5",
          );
          expect(afterEnter.selections).toEqual(["S5", null, "S5"]);
          expect(afterEnter.storageCount).toBe(0);

          // Escape collapses detail and keeps focus on S5
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return shadow?.querySelector('[data-slot="branch-detail"]') === null;
          });

          const afterEscapeAndCleanup = await page.evaluate(() => {
            const fx = (window as unknown as {
              __branchesFixture: {
                host: HTMLElement;
                handle: {
                  getSelectedId(): string | null;
                  unmount(): void;
                };
                mount: (host: HTMLElement, spec: Record<string, unknown>) => unknown;
              };
            }).__branchesFixture;
            const shadow = fx.host.shadowRoot!;
            const focusedId =
              (shadow.activeElement as HTMLElement | null)?.dataset.branchId ?? null;
            const selectedAfterEsc = fx.handle.getSelectedId();
            fx.handle.unmount();
            const childCountAfterUnmount = shadow.childNodes.length;
            let invalidError = "";
            try {
              fx.mount(fx.host, { title: "   ", split: { sourceId: "T-15" }, branches: [] });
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

          expect(afterEscapeAndCleanup.focusedId).toBe("S5");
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
