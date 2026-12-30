import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14AgentRecapApp } from "../../demos/t14-agent-recap/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_RECAP_BUCKETS,
  T14_RECAP_CARDS,
  T14_RECAP_DEFAULT_BUCKET,
  T14_RECAP_DESCRIPTION,
  T14_RECAP_MODEL,
  T14_RECAP_SCOPE_LABEL,
  T14_RECAP_TIME_BASIS,
  T14_RECAP_TITLE,
  T14_RECAP_WINDOW_LABEL,
} from "../../demos/t14-agent-recap/data.ts";
import {
  AGENT_RECAP_KIND_ORDER,
  AgentRecap,
  DEFAULT_TITLE_TEXT,
  EMPTY_ACTIVITY_TEXT,
  EMPTY_CARDS_TEXT,
  MAX_RECAP_BUCKETS,
  TIME_NOT_RECORDED_TEXT,
  buildAgentRecapModel,
  computeRecapYAxisScale,
  formatBucketBreakdown,
  formatRecapHeaderCount,
  formatRecapSectionCount,
  validateAgentRecapProps,
  type AgentRecapProps,
} from "./index.tsx";

const DEMO_FIXTURE: AgentRecapProps = {
  scopeLabel: T14_RECAP_SCOPE_LABEL,
  windowLabel: T14_RECAP_WINDOW_LABEL,
  timeBasis: T14_RECAP_TIME_BASIS,
  description: T14_RECAP_DESCRIPTION,
  defaultSelectedBucketId: T14_RECAP_DEFAULT_BUCKET,
  buckets: T14_RECAP_BUCKETS,
  cards: T14_RECAP_CARDS,
};

const LONG_NARROW_FIXTURE: AgentRecapProps = {
  title: "Narrow_320_agent_recap_overnight_card_header_000001",
  scopeLabel: "Unbroken_scope_label_for_320px_viewport_audit_0001",
  windowLabel: "May_8_22_00_through_May_9_07_00_unbroken_window_0001",
  timeBasis: "UTC_overnight_window_unbroken_time_basis_token_0001",
  buckets: [
    {
      id: "slot-1",
      label: "22:00",
      rangeLabel: "22:00–23:00_UTC_unbroken_range_label_0001",
      completedCount: 3,
      attentionCount: 1,
      failedCount: 1,
    },
    {
      id: "slot-2",
      label: "23:00",
      rangeLabel: "23:00–00:00 UTC",
      completedCount: 0,
    },
  ],
  cards: [
    {
      id: "long-card",
      kind: "needs-attention",
      title: "Approve_very_long_unbroken_overnight_cutover_task_name_0001",
      agentLabel: "Unbroken_worker_identifier_for_320px_wrapping_check",
      occurredAt: "22:45 UTC",
      bucketId: "slot-1",
      summary:
        "https://example.invalid/extremely_long_unbroken_path_segment_for_320px_audit",
      details: [
        {
          label: "Unbroken_fact_label_0001",
          value: "Unbroken_fact_value_for_narrow_viewport_wrapping_check_0001",
        },
      ],
      actions: [
        {
          id: "approve",
          label: "Approve_unbroken_action_label_0001",
          tone: "primary",
          resultLabel: "Approved_in_narrow_recap_0001",
        },
      ],
    },
  ],
};

const PHONE_320_VIEWPORT: PieceViewport = {
  name: "phone-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const PHONE_390_VIEWPORT: PieceViewport = {
  name: "phone-390",
  width: 390,
  height: 844,
  hasTouch: true,
};

const DESKTOP_1280_VIEWPORT: PieceViewport = {
  name: "desktop-1280",
  width: 1280,
  height: 800,
  hasTouch: false,
};

describe("agent-recap model, honest time basis, quiet slots, and validation", () => {
  test("summarizes overnight buckets, preserves quiet slots, aligns integer Y-axis ticks, and groups cards in priority order", () => {
    const model = buildAgentRecapModel(DEMO_FIXTURE);
    expect(model.title).toBe(DEFAULT_TITLE_TEXT);
    expect(model.windowLabel).toBe(T14_RECAP_WINDOW_LABEL);
    expect(model.timeBasis).toBe(T14_RECAP_TIME_BASIS);
    expect(model.buckets).toHaveLength(9);
    expect(model.defaultSelectedBucketId).toBe("05:00");
    expect(model.summary).toEqual({
      totalEvents: 43,
      completedEvents: 39,
      attentionEvents: 2,
      failedEvents: 2,
      totalBuckets: 9,
      activeBuckets: 8,
      quietBuckets: 1,
      maxEventsPerBucket: 9,
      needsAttentionCards: 2,
      failedCards: 2,
      doneCards: 3,
      totalCards: 7,
    });

    const quietSlot = model.buckets.find((b) => b.id === "02:00");
    expect(quietSlot?.isQuiet).toBe(true);
    expect(quietSlot?.totalCount).toBe(0);
    expect(formatBucketBreakdown(quietSlot!)).toBe("Quiet slot (0 events)");

    // Odd peak 9 rounds up to even top tick 10 so mid tick is exact integer 5.
    const yScale = computeRecapYAxisScale(model.summary.maxEventsPerBucket);
    expect(yScale.topValue).toBe(10);
    expect(yScale.ticks.map((t) => t.value)).toEqual([10, 5, 0]);
    expect(computeRecapYAxisScale(0).ticks.map((t) => t.value)).toEqual([1, 0]);

    expect(AGENT_RECAP_KIND_ORDER).toEqual([
      "needs-attention",
      "failed",
      "done",
    ]);
    expect(model.cardsByKind["needs-attention"]).toHaveLength(2);
    expect(model.cardsByKind.failed).toHaveLength(2);
    expect(model.cardsByKind.done).toHaveLength(3);
    expect(T14_RECAP_MODEL.summary.totalCards).toBe(7);

    // Explicit remaining vs total formatting helpers stay consistent across states.
    expect(formatRecapHeaderCount("needs-attention", 2, 2)).toBe(
      "Needs attention: 2 remaining (2 total)",
    );
    expect(formatRecapHeaderCount("needs-attention", 1, 2)).toBe(
      "Needs attention: 1 remaining (2 total)",
    );
    expect(formatRecapHeaderCount("done", 2, 3)).toBe(
      "Done: 3 total (1 acted)",
    );
    expect(
      formatRecapSectionCount({
        kind: "needs-attention",
        shown: 2,
        shownRemaining: 1,
        total: 2,
        filtered: false,
      }),
    ).toBe("1 remaining / 2 total");
    expect(
      formatRecapSectionCount({
        kind: "needs-attention",
        shown: 1,
        shownRemaining: 0,
        total: 2,
        filtered: true,
      }),
    ).toBe("0 remaining of 1 shown (2 total)");
  });

  test("SSR renders honest time basis, ordered sections, missing timestamp note, and empty states", () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentRecap, DEMO_FIXTURE),
    );
    expect(html).toContain('data-piece="agent-recap"');
    expect(html).toContain(`Window: ${T14_RECAP_WINDOW_LABEL}`);
    expect(html).toContain(`Time basis: ${T14_RECAP_TIME_BASIS}`);
    expect(html).toContain(TIME_NOT_RECORDED_TEXT);

    const attnIdx = html.indexOf('data-recap-section="needs-attention"');
    const failIdx = html.indexOf('data-recap-section="failed"');
    const doneIdx = html.indexOf('data-recap-section="done"');
    expect(attnIdx).toBeGreaterThan(-1);
    expect(failIdx).toBeGreaterThan(attnIdx);
    expect(doneIdx).toBeGreaterThan(failIdx);

    const emptyHtml = renderToStaticMarkup(
      React.createElement(AgentRecap, {
        scopeLabel: "Quiet shift",
        windowLabel: "May 9, 00:00 – 06:00",
        timeBasis: "UTC · 1-hour buckets",
        buckets: [],
        cards: [],
      }),
    );
    expect(emptyHtml).toContain(EMPTY_ACTIVITY_TEXT);
    expect(emptyHtml).toContain(EMPTY_CARDS_TEXT);
  });

  test("rejects invalid props, unknown bucket/action references, bad counts, and unsafe text while ignoring extra keys", () => {
    expect(() =>
      validateAgentRecapProps(null as unknown as AgentRecapProps),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentRecapProps({
        ...DEMO_FIXTURE,
        timeBasis: "   ",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentRecapProps({
        ...DEMO_FIXTURE,
        windowLabel: "line1\nline2",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentRecapProps({
        ...DEMO_FIXTURE,
        buckets: [
          {
            id: "b1",
            label: "22:00",
            rangeLabel: "22:00–23:00 UTC",
            completedCount: -1,
          },
        ],
        cards: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentRecapProps({
        ...DEMO_FIXTURE,
        buckets: Array.from({ length: MAX_RECAP_BUCKETS + 1 }, (_, i) => ({
          id: `b-${i}`,
          label: `${i}`,
          rangeLabel: `slot ${i}`,
          completedCount: 0,
        })),
        cards: [],
        defaultSelectedBucketId: null,
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentRecapProps({
        ...DEMO_FIXTURE,
        cards: [
          {
            id: "c1",
            kind: "failed",
            title: "Orphan card",
            agentLabel: "B1",
            summary: "Bad bucket ref",
            bucketId: "missing-slot",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentRecapProps({
        ...DEMO_FIXTURE,
        defaultActedActions: { "attn-frost-gate": "nonexistent-action" },
      }),
    ).toThrow(TypeError);

    // Unknown extra keys are ignored safely.
    expect(() =>
      validateAgentRecapProps({
        ...DEMO_FIXTURE,
        extraIgnoredKey: true,
      } as AgentRecapProps),
    ).not.toThrow();
  });

  test("t14-agent-recap standalone demo assets exist, are self-contained, and stay within the 400000-byte budget", () => {
    const html = renderToStaticMarkup(React.createElement(T14AgentRecapApp));
    expect(html).toContain('data-t14-agent-recap-app=""');
    expect(html).toContain('data-piece="agent-recap"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_RECAP_TITLE);

    const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-agent-recap");
    const bundlePath = resolve(demoOutDir, "t14-agent-recap.js");
    const indexPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-agent-recap.THIRD-PARTY-NOTICES.txt",
    );

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(noticesPath)).toBe(true);

    const bundleSource = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundleSource);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14AgentRecap");
    expect(scan.exports).toContain("mount");

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-agent-recap.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);

    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(indexPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);
  });
});

describe("agent-recap browser piece interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-recap",
      title: "AgentRecap interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before",
      hostId: "recap-host",
      afterId: "after-btn",
      afterLabel: "After",
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentRecap,
  type AgentRecapProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentRecapProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("recap-host")!;
const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: AgentRecapProps, remount = true) => {
  if (remount) renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(AgentRecap, {
        key: renderKey,
        ...spec,
        onBucketSelect: (bucket) => {
          (window as unknown as { __bucketLog: unknown[] }).__bucketLog.push(
            bucket ? bucket.id : null,
          );
        },
        onCardAction: (event) => {
          (window as unknown as { __actionLog: unknown[] }).__actionLog.push(
            event,
          );
        },
      }),
    );
  });
};

(window as unknown as { __bucketLog: unknown[] }).__bucketLog = [];
(window as unknown as { __actionLog: unknown[] }).__actionLog = [];
(window as unknown as { __renderRecapSpec: typeof renderSpec }).__renderRecapSpec =
  renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderRecapSpec = (page: Page, spec: AgentRecapProps) =>
    page.evaluate((next: AgentRecapProps) => {
      (
        window as unknown as {
          __bucketLog: unknown[];
          __actionLog: unknown[];
          __renderRecapSpec: (s: AgentRecapProps, r?: boolean) => void;
        }
      ).__bucketLog = [];
      (
        window as unknown as { __actionLog: unknown[] }
      ).__actionLog = [];
      (
        window as unknown as {
          __renderRecapSpec: (s: AgentRecapProps, r?: boolean) => void;
        }
      ).__renderRecapSpec(next, true);
    }, spec);

  test(
    "supports keyboard chart navigation, mouse hover preview, slot filtering, and in-place card actions with Undo focus return",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        // Check Y-axis tick alignment (10, 5, 0) and initial selected slot (05:00).
        const initial = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="agent-recap"]',
          )!;
          const ticks = Array.from(
            root.querySelectorAll<HTMLElement>('[data-slot="recap-y-tick"]'),
          ).map((el) => el.getAttribute("data-y-tick"));
          return {
            selectedBucket: root.getAttribute("data-selected-bucket"),
            ticks,
            actedCount: root.getAttribute("data-acted-count"),
            cardCount: root.querySelectorAll('[data-slot="recap-card"]').length,
          };
        });
        expect(initial.selectedBucket).toBe("05:00");
        expect(initial.ticks).toEqual(["10", "5", "0"]);
        expect(initial.actedCount).toBe("0");
        expect(initial.cardCount).toBe(7);

        // Mouse hover on 02:00 quiet bar previews it without changing selected slot.
        const quietBar = page.locator('[data-recap-plot-bar="02:00"]');
        const box = (await quietBar.boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        const hovered = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="agent-recap"]',
          )!;
          return {
            selected: root.getAttribute("data-selected-bucket"),
            preview: root.getAttribute("data-preview-bucket"),
            summary: root
              .querySelector('[data-slot="recap-bucket-summary"]')
              ?.textContent?.trim(),
          };
        });
        expect(hovered.selected).toBe("05:00");
        expect(hovered.preview).toBe("02:00");
        expect(hovered.summary).toContain("Quiet slot (0 events)");

        // Keyboard roving ArrowLeft from 05:00 moves to 04:00, Home jumps to 22:00.
        await page.locator('button[data-recap-bucket="05:00"]').focus();
        await page.keyboard.press("ArrowLeft");
        expect(
          await page
            .locator('[data-slot="agent-recap"]')
            .getAttribute("data-selected-bucket"),
        ).toBe("04:00");

        await page.keyboard.press("Home");
        expect(
          await page
            .locator('[data-slot="agent-recap"]')
            .getAttribute("data-selected-bucket"),
        ).toBe("22:00");

        // Select 01:00 and toggle slot filter -> shows only the 1 linked card.
        await page.locator('button[data-recap-bucket="01:00"]').click();
        await page.locator('button[data-slot="recap-bucket-filter"]').click();
        expect(await page.locator('[data-slot="recap-card"]').count()).toBe(1);
        expect(
          await page
            .locator('[data-slot="recap-card"]')
            .first()
            .getAttribute("data-recap-card-id"),
        ).toBe("attn-frost-gate");

        // Clear slot filter -> all 7 cards return.
        await page.locator('button[data-slot="recap-bucket-filter"]').click();
        expect(await page.locator('[data-slot="recap-card"]').count()).toBe(7);

        // Open Details collapsible on a card, press Escape -> closes and returns focus to trigger.
        const detailBtn = page.locator(
          'button[data-recap-details="attn-frost-gate"]',
        );
        await detailBtn.click();
        expect(await detailBtn.getAttribute("aria-expanded")).toBe("true");
        await page.keyboard.press("Escape");
        expect(await detailBtn.getAttribute("aria-expanded")).toBe("false");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute("data-recap-details") ??
              null,
          ),
        ).toBe("attn-frost-gate");

        // Act in place on Needs attention card -> shows outcome, updates counts, focuses Undo.
        const approveBtn = page.locator(
          'button[data-recap-card="attn-frost-gate"][data-recap-action="approve"]',
        );
        await approveBtn.focus();
        await page.keyboard.press("Enter");

        const afterAct = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="agent-recap"]',
          )!;
          const card = root.querySelector<HTMLElement>(
            '[data-recap-card-id="attn-frost-gate"]',
          )!;
          return {
            cardActed: card.getAttribute("data-recap-acted"),
            outcomeText: card
              .querySelector('[data-slot="recap-card-outcome"]')
              ?.textContent?.trim(),
            needsAttnBadge: root
              .querySelector('[data-slot="recap-needs-attention-count"]')
              ?.textContent?.trim(),
            needsAttnSectionCount: root
              .querySelector(
                '[data-recap-section="needs-attention"] [data-slot="recap-section-count"]',
              )
              ?.textContent?.trim(),
            actedBadge: root
              .querySelector('[data-slot="recap-acted-count"]')
              ?.textContent?.trim(),
            focusedUndo:
              document.activeElement?.getAttribute("data-recap-undo") ?? null,
            liveText: root
              .querySelector('[data-slot="recap-live-region"]')
              ?.textContent?.trim(),
            actionLog: (window as unknown as { __actionLog: unknown[] })
              .__actionLog,
          };
        });
        expect(afterAct.cardActed).toBe("true");
        expect(afterAct.outcomeText).toContain("Approved in recap");
        expect(afterAct.needsAttnBadge).toBe(
          "Needs attention: 1 remaining (2 total)",
        );
        expect(afterAct.needsAttnSectionCount).toBe("1 remaining / 2 total");
        expect(afterAct.actedBadge).toBe("1 acted");
        expect(afterAct.focusedUndo).toBe("attn-frost-gate");
        expect(afterAct.liveText).toContain("Approved in recap");
        expect(afterAct.actionLog).toHaveLength(1);

        // Filter to 01:00 while attn-frost-gate is acted -> section distinguishes 0 remaining of 1 shown (2 total).
        await page.locator('button[data-slot="recap-bucket-filter"]').click();
        const filteredActed = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="agent-recap"]',
          )!;
          return {
            header: root
              .querySelector('[data-slot="recap-needs-attention-count"]')
              ?.textContent?.trim(),
            section: root
              .querySelector(
                '[data-recap-section="needs-attention"] [data-slot="recap-section-count"]',
              )
              ?.textContent?.trim(),
            failedSection: root
              .querySelector(
                '[data-recap-section="failed"] [data-slot="recap-section-count"]',
              )
              ?.textContent?.trim(),
          };
        });
        expect(filteredActed.header).toBe(
          "Needs attention: 1 remaining (2 total)",
        );
        expect(filteredActed.section).toBe("0 remaining of 1 shown (2 total)");
        expect(filteredActed.failedSection).toBe("0 shown (2 total)");

        // Clear filter and Undo via Space on focused Undo button -> restores both header & section counts and returns focus to Approve.
        await page.locator('button[data-slot="recap-bucket-filter"]').click();
        await page.locator('button[data-recap-undo="attn-frost-gate"]').focus();
        await page.keyboard.press("Space");
        const afterUndo = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="agent-recap"]',
          )!;
          const card = root.querySelector<HTMLElement>(
            '[data-recap-card-id="attn-frost-gate"]',
          )!;
          return {
            cardActed: card.getAttribute("data-recap-acted"),
            needsAttnBadge: root
              .querySelector('[data-slot="recap-needs-attention-count"]')
              ?.textContent?.trim(),
            needsAttnSectionCount: root
              .querySelector(
                '[data-recap-section="needs-attention"] [data-slot="recap-section-count"]',
              )
              ?.textContent?.trim(),
            focusedAction:
              document.activeElement?.getAttribute("data-recap-action") ?? null,
            actionLogLength: (window as unknown as { __actionLog: unknown[] })
              .__actionLog.length,
          };
        });
        expect(afterUndo.cardActed).toBe("false");
        expect(afterUndo.needsAttnBadge).toBe(
          "Needs attention: 2 remaining (2 total)",
        );
        expect(afterUndo.needsAttnSectionCount).toBe("2 remaining / 2 total");
        expect(afterUndo.focusedAction).toBe("approve");
        expect(afterUndo.actionLogLength).toBe(2);
      });
    },
    30_000,
  );

  test(
    "wraps unbroken tokens with zero horizontal overflow and >=44px touch targets at 320px",
    async () => {
      await withPiecePage(fixture, PHONE_320_VIEWPORT, async (page) => {
        await renderRecapSpec(page, LONG_NARROW_FIXTURE);
        await page
          .locator('button[data-recap-details="long-card"]')
          .click();
        const metrics = await page.evaluate(() => {
          const buttons = Array.from(
            document.querySelectorAll<HTMLElement>(
              '[data-piece="agent-recap"] button',
            ),
          ).filter((el) => {
            if (el.closest("[hidden]")) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          });
          const minControl = buttons.reduce(
            (acc, el) => {
              const r = el.getBoundingClientRect();
              return {
                width: Math.min(acc.width, r.width),
                height: Math.min(acc.height, r.height),
              };
            },
            { width: Infinity, height: Infinity },
          );
          return {
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            minControl,
          };
        });
        expect(metrics.overflow).toBe(false);
        expect(metrics.minControl.width).toBeGreaterThanOrEqual(44);
        expect(metrics.minControl.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );
});

describe("t14-agent-recap standalone demo browser checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-agent-recap");

  const startDemoServer = () => {
    const mime: Record<string, string> = {
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".txt": "text/plain; charset=utf-8",
    };
    return Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req) {
        const pathname = new URL(req.url).pathname;
        const name =
          pathname === "/" || pathname === "/index.html"
            ? "index.html"
            : pathname.replace(/^\/+/, "");
        if (name.includes("..") || name.includes("/")) {
          return new Response("Not Found", { status: 404 });
        }
        const filePath = resolve(demoOutDir, name);
        if (!existsSync(filePath)) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(readFileSync(filePath), {
          headers: {
            "content-type": mime[extname(name)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  test(
    "loads standalone Shadow DOM demo cleanly at 320, 390, and 1280 with chart inspection, in-place actions, and reset",
    async () => {
      const browser = await getBrowser();
      const server = startDemoServer();

      try {
        for (const vp of [
          PHONE_320_VIEWPORT,
          PHONE_390_VIEWPORT,
          DESKTOP_1280_VIEWPORT,
        ]) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            hasTouch: vp.hasTouch,
          });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
          });

          try {
            const origin = `http://127.0.0.1:${server.port}`;
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset.t14AgentRecapReady === "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-agent-recap-host",
                )!.shadowRoot!;
                const buttons = Array.from(
                  shadow.querySelectorAll<HTMLElement>("button"),
                ).filter((el) => {
                  if (el.closest("[hidden]")) return false;
                  const r = el.getBoundingClientRect();
                  return r.width > 0 && r.height > 0;
                });
                const minControl = buttons.reduce(
                  (acc, el) => {
                    const r = el.getBoundingClientRect();
                    return {
                      width: Math.min(acc.width, r.width),
                      height: Math.min(acc.height, r.height),
                    };
                  },
                  { width: Infinity, height: Infinity },
                );
                const root = shadow.querySelector('[data-slot="agent-recap"]')!;
                const sectionOrder = Array.from(
                  shadow.querySelectorAll<HTMLElement>(
                    '[data-slot="recap-section"]',
                  ),
                ).map((el) => el.getAttribute("data-recap-section"));
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  timeBasis:
                    shadow
                      .querySelector('[data-slot="recap-time-basis"]')
                      ?.textContent?.trim() ?? "",
                  selectedBucket: root.getAttribute("data-selected-bucket"),
                  actedCount: root.getAttribute("data-acted-count"),
                  sectionOrder,
                  cardCount: shadow.querySelectorAll(
                    '[data-slot="recap-card"]',
                  ).length,
                };
              });

            const first = await readDemo();
            expect(errors).toEqual([]);
            expect(first.overflow).toBe(false);
            expect(first.minControl.width).toBeGreaterThanOrEqual(44);
            expect(first.minControl.height).toBeGreaterThanOrEqual(44);
            expect(first.timeBasis).toBe(
              `Time basis: ${T14_RECAP_TIME_BASIS}`,
            );
            expect(first.selectedBucket).toBe("05:00");
            expect(first.actedCount).toBe("0");
            expect(first.sectionOrder).toEqual([
              "needs-attention",
              "failed",
              "done",
            ]);
            expect(first.cardCount).toBe(7);

            // Shadow DOM regression: open frost-gate Details, Tab to Approve cutover, press Escape -> closes and focuses Details.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-recap-host",
              )!.shadowRoot!;
              const detailsBtn = shadow.querySelector<HTMLButtonElement>(
                'button[data-recap-details="attn-frost-gate"]',
              )!;
              detailsBtn.focus();
              detailsBtn.click();
            });
            await page.keyboard.press("Tab");
            const focusedBeforeEsc = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-recap-host",
              )!.shadowRoot!;
              return (
                shadow.activeElement?.getAttribute("data-recap-action") ?? null
              );
            });
            expect(focusedBeforeEsc).toBe("approve");

            await page.keyboard.press("Escape");
            const afterShadowEsc = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-recap-host",
              )!.shadowRoot!;
              const detailsBtn = shadow.querySelector<HTMLButtonElement>(
                'button[data-recap-details="attn-frost-gate"]',
              )!;
              return {
                expanded: detailsBtn.getAttribute("aria-expanded"),
                activeDetails:
                  shadow.activeElement?.getAttribute("data-recap-details") ??
                  null,
              };
            });
            expect(afterShadowEsc.expanded).toBe("false");
            expect(afterShadowEsc.activeDetails).toBe("attn-frost-gate");

            // Act in place on Drop old key (Needs attention) and Retry (Failed); verify header and section counts agree.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-recap-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-recap-card="attn-crate-schema"][data-recap-action="drop-old-key"]',
                )!
                .click();
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-recap-card="fail-manifest-checksum"][data-recap-action="retry"]',
                )!
                .click();
            });
            const acted = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-recap-host",
              )!.shadowRoot!;
              const root = shadow.querySelector('[data-slot="agent-recap"]')!;
              return {
                actedCount: root.getAttribute("data-acted-count"),
                needsAttnHeader: shadow
                  .querySelector('[data-slot="recap-needs-attention-count"]')
                  ?.textContent?.trim(),
                needsAttnSection: shadow
                  .querySelector(
                    '[data-recap-section="needs-attention"] [data-slot="recap-section-count"]',
                  )
                  ?.textContent?.trim(),
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
              };
            });
            expect(acted.actedCount).toBe("2");
            expect(acted.needsAttnHeader).toBe(
              "Needs attention: 1 remaining (2 total)",
            );
            expect(acted.needsAttnSection).toBe("1 remaining / 2 total");
            expect(acted.overflow).toBe(false);

            // Click Reset practice -> restores clean initial state.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-recap-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const reset = await readDemo();
            expect(reset.actedCount).toBe("0");
            expect(reset.selectedBucket).toBe("05:00");
            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );
});
