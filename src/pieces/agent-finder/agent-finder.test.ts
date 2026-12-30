import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14AgentFinderApp } from "../../demos/t14-agent-finder/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_FINDER_MODEL,
  T14_FINDER_RUN_LABEL,
  T14_FINDER_STEPS,
  T14_FINDER_TITLE,
} from "../../demos/t14-agent-finder/data.ts";
import {
  AgentFinder,
  DEFAULT_TITLE_TEXT,
  EMPTY_FOLDER_TEXT,
  EMPTY_STEPS_TEXT,
  NO_ARGUMENTS_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  OUTPUT_NOT_KEPT_TEXT,
  TIME_NOT_RECORDED_TEXT,
  UNKNOWN_OUTCOME_TEXT,
  buildAgentFinderModel,
  findCallStepId,
  resolveInitialFinderState,
  validateAgentFinderProps,
  type AgentFinderProps,
} from "./index.tsx";

const NARROW_320_VIEWPORT: PieceViewport = {
  name: "narrow-320",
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

const LONG_NARROW_FIXTURE: AgentFinderProps = {
  title: "Narrow_320_agent_finder_header_000001",
  runLabel: "Unbroken_run_label_for_320px_finder_audit_0001",
  steps: [
    {
      id: "long-step",
      label: "Step_01_unbroken_narrow_folder_label_000001",
      status: "failed",
      calls: [
        {
          id: "long-call",
          tool: "run_verification_suite_narrow_320_check_000001",
          startedAtSec: 6 * 3600 + 33 * 60,
          durationSec: 12.4,
          outcome: "failed",
          summary:
            "Long narrow-viewport summary verifying inner Quick Preview scrolling when content exceeds 614 px height inside a Shadow DOM portal.",
          cleanedArguments: [
            {
              name: "filter_key_unbroken_000001",
              value: "map_label_320_unbroken_narrow_filter_token_00000001",
            },
            {
              name: "viewport_profile_key_000002",
              value: "narrow_phone_320x640_shadow_root_dialog_scroll_check_000002",
            },
            {
              name: "snapshot_artifact_key_000003",
              value: "orchard_t14_bounds_verification_trace_payload_000003",
            },
            {
              name: "retry_policy_key_000004",
              value: "strict_single_pass_without_hidden_truncation_000004",
            },
          ],
        },
        {
          id: "long-call-2",
          tool: "check_bounds_followup_narrow_320_000002",
          startedAtSec: 6 * 3600 + 34 * 60,
          durationSec: 1.2,
          outcome: "succeeded",
          cleanedArguments: [{ name: "viewport", value: "320x640" }],
        },
      ],
    },
  ],
};

describe("agent-finder model, initial state, and validation", () => {
  test("builds folder/document model with honest missing labels and resolves initial state", () => {
    expect(T14_FINDER_MODEL.title).toBe(DEFAULT_TITLE_TEXT);
    expect(T14_FINDER_MODEL.summary).toEqual({
      stepCount: 5,
      callCount: 11,
      emptyStepCount: 1,
      failedCallCount: 1,
    });

    const step3 = T14_FINDER_MODEL.steps[2]!;
    expect(step3.calls[1]!.durationLabel).toBe(NO_DURATION_RECORDED_TEXT);
    expect(step3.calls[1]!.outcomeLabel).toBe(UNKNOWN_OUTCOME_TEXT);

    const step5 = T14_FINDER_MODEL.steps[4]!;
    expect(step5.calls[1]!.durationLabel).toBe(NO_DURATION_RECORDED_TEXT);
    expect(step5.calls[1]!.outcomeLabel).toBe(NO_OUTCOME_RECORDED_TEXT);
    expect(step5.calls[1]!.cleanedArguments).toEqual([]);

    expect(findCallStepId(T14_FINDER_MODEL.steps, "call-07-tests-fail")).toBe(
      "step-03-verify-phone",
    );
    expect(findCallStepId(T14_FINDER_MODEL.steps, "missing")).toBeNull();

    expect(resolveInitialFinderState(T14_FINDER_MODEL)).toEqual({
      activeStepId: "step-01-inspect",
      selectedCallId: "call-01-read-map",
      previewOpen: false,
      mobilePane: "steps",
    });

    expect(
      resolveInitialFinderState(T14_FINDER_MODEL, {
        defaultCallId: "call-07-tests-fail",
        defaultPreviewOpen: true,
      }),
    ).toEqual({
      activeStepId: "step-03-verify-phone",
      selectedCallId: "call-07-tests-fail",
      previewOpen: true,
      mobilePane: "calls",
    });

    const emptyModel = buildAgentFinderModel({
      runLabel: "Empty run",
      steps: [],
    });
    expect(resolveInitialFinderState(emptyModel)).toEqual({
      activeStepId: null,
      selectedCallId: null,
      previewOpen: false,
      mobilePane: "steps",
    });
    const emptyHtml = renderToStaticMarkup(
      React.createElement(AgentFinder, { runLabel: "Empty run", steps: [] }),
    );
    expect(emptyHtml).toContain(EMPTY_STEPS_TEXT);

    const noTimeModel = buildAgentFinderModel({
      runLabel: "Partial run",
      steps: [
        {
          id: "s1",
          label: "Step 1",
          calls: [{ id: "c1", tool: "ping" }],
        },
      ],
    });
    expect(noTimeModel.steps[0]!.calls[0]!.startedAtLabel).toBe(
      TIME_NOT_RECORDED_TEXT,
    );
  });

  test("validates props strictly with TypeError and ignores extra unknown keys", () => {
    const withExtra = {
      runLabel: "Builder B1",
      steps: [
        {
          id: "s1",
          label: "Inspect",
          extraStepField: true,
          calls: [{ id: "c1", tool: "read_file", extraCallField: 42 }],
        },
      ],
      extraRootField: "ignored",
    } as unknown as AgentFinderProps;
    expect(() => validateAgentFinderProps(withExtra)).not.toThrow();

    expect(() =>
      validateAgentFinderProps({ runLabel: "   ", steps: [] }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentFinderProps({
        runLabel: "Run\nline2",
        steps: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentFinderProps({
        runLabel: "Run",
        steps: [
          { id: "dup", label: "One", calls: [] },
          { id: " dup ", label: "Two", calls: [] },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentFinderProps({
        runLabel: "Run",
        steps: [
          { id: "s1", label: "One", calls: [{ id: "same", tool: "a" }] },
          { id: "s2", label: "Two", calls: [{ id: "same", tool: "b" }] },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentFinderProps({
        runLabel: "Run",
        steps: [
          {
            id: "s1",
            label: "One",
            calls: [{ id: "c1", tool: "a", durationSec: -1 }],
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentFinderProps({
        runLabel: "Run",
        steps: [
          {
            id: "s1",
            label: "One",
            calls: [
              {
                id: "c1",
                tool: "a",
                outcome: "bogus" as unknown as "succeeded",
              },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);
  });

  test("renders T14 demo SSR markup cleanly", () => {
    const html = renderToStaticMarkup(React.createElement(T14AgentFinderApp));
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_FINDER_TITLE);
    expect(html).toContain(T14_FINDER_RUN_LABEL);
    expect(html).toContain(T14_FINDER_STEPS[0]!.label);
  });
});

describe("agent-finder browser interaction at 320, 390, and 1280", () => {
  let fixture: BuiltPieceFixture;
  let narrowFixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceDir = resolve(import.meta.dir);
    const demoDataPath = resolve(
      import.meta.dir,
      "../../demos/t14-agent-finder/data.ts",
    );

    fixture = await buildPieceFixture({
      name: "agent-finder",
      title: "AgentFinder browser test",
      pieceDir,
      beforeId: "before",
      beforeLabel: "Before finder",
      hostId: "host",
      afterId: "after",
      afterLabel: "After finder",
      spacers: true,
      harnessCode: `
        import * as React from "react";
        import { flushSync } from "react-dom";
        import { createRoot } from "react-dom/client";
        import { AgentFinder } from ${JSON.stringify(resolve(pieceDir, "index.tsx"))};
        import { T14_FINDER_RUN_LABEL, T14_FINDER_STEPS } from ${JSON.stringify(demoDataPath)};

        const host = document.getElementById("host");
        if (host) {
          const root = createRoot(host);
          flushSync(() => {
            root.render(
              React.createElement(AgentFinder, {
                runLabel: T14_FINDER_RUN_LABEL,
                steps: T14_FINDER_STEPS,
              }),
            );
          });
          document.documentElement.dataset.fixtureReady = "yes";
        }
      `,
    });

    narrowFixture = await buildPieceFixture({
      name: "agent-finder-narrow",
      title: "AgentFinder 320 shadow narrow test",
      pieceDir,
      beforeId: "before",
      beforeLabel: "Before narrow",
      hostId: "host",
      afterId: "after",
      afterLabel: "After narrow",
      spacers: true,
      harnessCode: `
        import * as React from "react";
        import { flushSync } from "react-dom";
        import { createRoot } from "react-dom/client";
        import { AgentFinder } from ${JSON.stringify(resolve(pieceDir, "index.tsx"))};

        const host = document.getElementById("host");
        if (host) {
          const shadow = host.attachShadow({ mode: "open" });
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = "/styles.css";
          const mountEl = document.createElement("div");
          shadow.append(link, mountEl);
          link.addEventListener("load", () => {
            const root = createRoot(mountEl);
            flushSync(() => {
              root.render(
                React.createElement(AgentFinder, ${JSON.stringify({
                  ...LONG_NARROW_FIXTURE,
                  defaultCallId: "long-call",
                })}),
              );
            });
            document.documentElement.dataset.fixtureReady = "yes";
          });
        }
      `,
    });
  }, 60_000);

  afterAll(() => {
    fixture?.cleanup();
    narrowFixture?.cleanup();
  });

  test("desktop 1280 keyboard navigation browses folders/calls, quick previews in place, steps prev/next, and closes back to selection without losing scroll", async () => {
    await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page: Page) => {
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      // Focus step 1 and arrow down twice to step 3 ("03 · Verify on 390px phone").
      const step1 = page.locator('[data-finder-step="step-01-inspect"]');
      await step1.focus();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");

      expect(
        await page
          .locator('[data-finder-step="step-03-verify-phone"]')
          .getAttribute("data-active"),
      ).toBe("true");

      // ArrowRight enters calls column on first call in step 3.
      await page.keyboard.press("ArrowRight");
      expect(
        await page.evaluate(() =>
          document.activeElement?.getAttribute("data-finder-call"),
        ),
      ).toBe("call-07-tests-fail");

      // Scroll down so we verify Quick Preview preserves scroll position.
      await page.evaluate(() => window.scrollTo(0, 120));
      const scrollBefore = await page.evaluate(() => window.scrollY);
      expect(scrollBefore).toBeGreaterThan(0);

      // ArrowDown selects 2nd call, Space opens Quick Preview in place.
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press(" ");

      const dialog = page.locator('[data-slot="finder-preview-dialog"]');
      expect(await dialog.isVisible()).toBe(true);
      expect(await dialog.getAttribute("data-preview-call-id")).toBe(
        "call-08-capture-trace",
      );
      const dialogText = (await dialog.textContent()) ?? "";
      expect(dialogText).toContain(NO_DURATION_RECORDED_TEXT);
      expect(dialogText).toContain(OUTPUT_NOT_KEPT_TEXT);

      // Close button receives focus on open and scrollY stays intact.
      expect(
        await page.evaluate(() =>
          document.activeElement?.hasAttribute("data-finder-preview-close"),
        ),
      ).toBe(true);
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);

      // Backdrop wheel must keep page scroll locked while Quick Preview is open.
      const overlay = page.locator('[data-slot="dialog-overlay"]');
      const overlayBox = await overlay.boundingBox();
      expect(overlayBox).not.toBeNull();
      await page.mouse.move(10, 10);
      await page.mouse.wheel(0, 240);
      await page.evaluate(
        () => new Promise<void>((resolveFrame) => requestAnimationFrame(() => resolveFrame())),
      );
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);

      // Clicking non-interactive facts inside preview must still allow Escape to close & restore focus.
      await page.locator('[data-slot="finder-preview-facts"]').click();

      // Step to next call inside preview (disabling Next at last call), then close with Escape -> focus returns to call-09.
      await page.locator("[data-finder-preview-next]").click();
      expect(await dialog.getAttribute("data-preview-call-id")).toBe(
        "call-09-grep-width",
      );
      expect(
        await page.locator("[data-finder-preview-next]").isDisabled(),
      ).toBe(true);

      await page.keyboard.press("Escape");
      expect(await dialog.count()).toBe(0);
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
      expect(
        await page.evaluate(() =>
          document.activeElement?.getAttribute("data-finder-call"),
        ),
      ).toBe("call-09-grep-width");

      // Mouse double-click on a call opens Quick Preview cleanly, and Escape closes back to it.
      await page.locator('[data-finder-call="call-07-tests-fail"]').dblclick();
      expect(await dialog.isVisible()).toBe(true);
      expect(await dialog.getAttribute("data-preview-call-id")).toBe(
        "call-07-tests-fail",
      );
      await page.locator('[data-slot="finder-preview-facts"]').click();
      await page.keyboard.press("Escape");
      expect(await dialog.count()).toBe(0);
      expect(
        await page.evaluate(() =>
          document.activeElement?.getAttribute("data-finder-call"),
        ),
      ).toBe("call-07-tests-fail");

      // ArrowLeft returns to step 3 folder; ArrowDown enters empty step 4 folder.
      await page.keyboard.press("ArrowLeft");
      expect(
        await page.evaluate(() =>
          document.activeElement?.getAttribute("data-finder-step"),
        ),
      ).toBe("step-03-verify-phone");

      await page.keyboard.press("ArrowDown");
      expect(
        (await page.locator('[data-slot="finder-empty-folder"]').textContent()) ??
          "",
      ).toContain(EMPTY_FOLDER_TEXT);
      expect(
        await page.locator("[data-finder-preview-trigger]").isDisabled(),
      ).toBe(true);
    });
  }, 30_000);

  test("phone 390 touch drills into folder, quick previews without losing scroll, closes back to selection, and navigates back to steps", async () => {
    await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page: Page) => {
      // Initial phone view shows steps folders pane and hides calls pane.
      expect(
        await page.locator('[data-slot="finder-steps-pane"]').isVisible(),
      ).toBe(true);
      expect(
        await page.locator('[data-slot="finder-calls-pane"]').isVisible(),
      ).toBe(false);

      // Two rapid touch taps at the EXACT SAME screen coordinate (folder 03 -> call 08) must NOT trigger preview.
      const step3 = page.locator('[data-finder-step="step-03-verify-phone"]');
      await step3.evaluate((el) =>
        el.scrollIntoView({ block: "center", inline: "nearest" }),
      );
      const step3Box = await step3.boundingBox();
      expect(step3Box).not.toBeNull();
      const tapX = step3Box!.x + step3Box!.width / 2;
      const tapY = step3Box!.y + step3Box!.height / 2;

      await page.touchscreen.tap(tapX, tapY);
      expect(
        await page.locator('[data-slot="finder-calls-pane"]').isVisible(),
      ).toBe(true);
      expect(await page.locator("[data-finder-back]").isVisible()).toBe(true);

      // Position call-08 directly under the exact same (tapX, tapY) and tap immediately (<200ms).
      await page.evaluate((y) => {
        const call8 = document.querySelector<HTMLElement>(
          '[data-finder-call="call-08-capture-trace"]',
        );
        if (!call8) return;
        const rect = call8.getBoundingClientRect();
        window.scrollBy(0, rect.top + rect.height / 2 - y);
      }, tapY);
      const hitCallId = await page.evaluate(
        ([x, y]) =>
          document
            .elementFromPoint(x, y)
            ?.closest("[data-finder-call]")
            ?.getAttribute("data-finder-call") ?? null,
        [tapX, tapY] as const,
      );
      expect(hitCallId).toBe("call-08-capture-trace");

      await page.touchscreen.tap(tapX, tapY);
      expect(
        await page
          .locator('[data-finder-call="call-08-capture-trace"]')
          .getAttribute("data-selected"),
      ).toBe("true");
      expect(
        await page.locator('[data-slot="finder-preview-dialog"]').count(),
      ).toBe(0);

      // Select call-09, measure scroll, open Quick Preview via shared button, verify touch targets >= 44px.
      await activateControl(
        page.locator('[data-finder-call="call-09-grep-width"]'),
        true,
      );
      expect(
        await page.locator('[data-slot="finder-preview-dialog"]').count(),
      ).toBe(0);

      const previewTrigger = page.locator("[data-finder-preview-trigger]");
      await previewTrigger.evaluate((el) =>
        el.scrollIntoView({ block: "center", inline: "nearest" }),
      );
      const triggerBox = await previewTrigger.boundingBox();
      expect(triggerBox?.height ?? 0).toBeGreaterThanOrEqual(44);

      const scrollBefore = await page.evaluate(() => window.scrollY);
      await previewTrigger.tap();

      const dialog = page.locator('[data-slot="finder-preview-dialog"]');
      expect(await dialog.isVisible()).toBe(true);
      expect(await dialog.getAttribute("data-preview-call-id")).toBe(
        "call-09-grep-width",
      );

      const closeBtn = page.locator("[data-finder-preview-close]");
      const closeBox = await closeBtn.boundingBox();
      expect(closeBox?.height ?? 0).toBeGreaterThanOrEqual(44);

      await closeBtn.tap();
      expect(await dialog.count()).toBe(0);
      expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
      expect(
        await page
          .locator('[data-finder-call="call-09-grep-width"]')
          .getAttribute("data-selected"),
      ).toBe("true");

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      // Back to steps pane.
      await activateControl(page.locator("[data-finder-back]"), true);
      expect(
        await page.locator('[data-slot="finder-steps-pane"]').isVisible(),
      ).toBe(true);
    });
  }, 30_000);

  test("narrow 320x640 shadow-root viewport wraps unbroken labels, scrolls tall preview content to reach Next, and keeps backdrop scroll locked", async () => {
    const NARROW_320_640: PieceViewport = {
      name: "narrow-320x640",
      width: 320,
      height: 640,
      hasTouch: true,
    };
    await withPiecePage(narrowFixture, NARROW_320_640, async (page: Page) => {
      const overflowBefore = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflowBefore).toBeLessThanOrEqual(0);

      await activateControl(page.locator("[data-finder-preview-trigger]"), true);

      const dialog = page.locator('[data-slot="finder-preview-dialog"]');
      expect(await dialog.isVisible()).toBe(true);

      const overflowWithPreview = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflowWithPreview).toBeLessThanOrEqual(0);

      const dialogBox = await dialog.boundingBox();
      expect(dialogBox).not.toBeNull();
      expect((dialogBox?.x ?? -1) >= 0).toBe(true);
      expect((dialogBox?.x ?? 0) + (dialogBox?.width ?? 0)).toBeLessThanOrEqual(
        320.5,
      );

      // Verify tall dialog content scrolls internally via wheel inside Shadow DOM so Next call is reachable.
      const scrollMetricsBefore = await dialog.evaluate((el) => ({
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        scrollTop: el.scrollTop,
      }));
      expect(scrollMetricsBefore.scrollHeight).toBeGreaterThan(
        scrollMetricsBefore.clientHeight,
      );

      const pageScrollBefore = await page.evaluate(() => window.scrollY);
      expect(pageScrollBefore).toBeGreaterThan(0);

      await page.mouse.move(
        dialogBox!.x + dialogBox!.width / 2,
        dialogBox!.y + dialogBox!.height / 2,
      );
      await page.mouse.wheel(0, 300);
      await page.evaluate(
        () => new Promise<void>((r) => requestAnimationFrame(() => r())),
      );

      const scrollTopAfterWheel = await dialog.evaluate((el) => el.scrollTop);
      expect(scrollTopAfterWheel).toBeGreaterThan(0);
      expect(await page.evaluate(() => window.scrollY)).toBe(pageScrollBefore);

      // Reset dialog scroll and verify independent raw touch drag (CDP Input.dispatchTouchEvent) scrolls dialog while keeping pre-scrolled page locked.
      await dialog.evaluate((el) => {
        el.scrollTop = 0;
      });
      expect(await dialog.evaluate((el) => el.scrollTop)).toBe(0);

      const cdp = await page.context().newCDPSession(page);
      try {
        const touchX = Math.round(dialogBox!.x + dialogBox!.width / 2);
        const startY = Math.round(dialogBox!.y + dialogBox!.height * 0.72);
        const endY = Math.round(dialogBox!.y + dialogBox!.height * 0.2);
        const steps = 12;
        const stepSeconds = 0.012;
        const endTimestamp = Date.now() / 1000;
        const startTimestamp = endTimestamp - (steps + 1) * stepSeconds;

        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [{ x: touchX, y: startY, id: 1 }],
          timestamp: startTimestamp,
        });
        for (let i = 1; i <= steps; i += 1) {
          const y = Math.round(startY + ((endY - startY) * i) / steps);
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [{ x: touchX, y, id: 1 }],
            timestamp: startTimestamp + i * stepSeconds,
          });
        }
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
          timestamp: endTimestamp,
        });
      } finally {
        await cdp.detach();
      }

      await page.evaluate(
        () =>
          new Promise<void>((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => r())),
          ),
      );
      const scrollTopAfterTouch = await dialog.evaluate((el) => el.scrollTop);
      expect(scrollTopAfterTouch).toBeGreaterThan(0);
      expect(await page.evaluate(() => window.scrollY)).toBe(pageScrollBefore);

      // Reach and activate Next call at the bottom of the scrolled dialog.
      await page.locator("[data-finder-preview-next]").tap();
      expect(await dialog.getAttribute("data-preview-call-id")).toBe(
        "long-call-2",
      );

      // Wheel over backdrop outside dialog keeps background page scroll locked.
      await page.mouse.move(4, 4);
      await page.mouse.wheel(0, 240);
      await page.evaluate(
        () => new Promise<void>((r) => requestAnimationFrame(() => r())),
      );
      expect(await page.evaluate(() => window.scrollY)).toBe(pageScrollBefore);
    });
  }, 30_000);
});

describe("standalone built demos/t14-agent-finder bundle at 320, 390, and 1280", () => {
  const demoDir = resolve(import.meta.dir, "../../../demos/t14-agent-finder");
  const demoSrcDir = resolve(import.meta.dir, "../../demos/t14-agent-finder");
  const MIME: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
  };

  test("built demo assets exist, match notices, and stay within the 400 KB served budget", () => {
    const assets = [
      "index.html",
      "t14-agent-finder.js",
      "t14-agent-finder.THIRD-PARTY-NOTICES.txt",
    ];
    let totalBytes = 0;
    for (const file of assets) {
      const fullPath = join(demoDir, file);
      expect(existsSync(fullPath)).toBe(true);
      totalBytes += statSync(fullPath).size;
    }
    expect(totalBytes).toBeLessThanOrEqual(400_000);

    const html = readFileSync(join(demoDir, "index.html"), "utf8");
    expect(html).toContain("./t14-agent-finder.js");
    expect(html).not.toMatch(/https?:\/\//);
    expect(
      readFileSync(join(demoDir, "t14-agent-finder.THIRD-PARTY-NOTICES.txt"), "utf8"),
    ).toBe(readFileSync(join(demoSrcDir, "THIRD-PARTY-NOTICES.txt"), "utf8"));
  });

  test("renders standalone Shadow DOM demo cleanly across 320, 390, and 1280 and resets practice state", async () => {
    const browser = await getBrowser();
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req) {
        const pathname = new URL(req.url).pathname;
        const name = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
        const filePath = join(demoDir, name);
        if (!existsSync(filePath)) return new Response("Not Found", { status: 404 });
        return new Response(readFileSync(filePath), {
          headers: {
            "content-type": MIME[extname(filePath)] ?? "application/octet-stream",
          },
        });
      },
    });

    try {
      const origin = `http://127.0.0.1:${server.port}`;

      for (const vp of [
        NARROW_320_VIEWPORT,
        PHONE_390_VIEWPORT,
        DESKTOP_1280_VIEWPORT,
      ]) {
        const context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          hasTouch: vp.hasTouch,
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
          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.t14AgentFinderReady === "yes",
          );

          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }

          const overflow = await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          );
          expect(overflow).toBeLessThanOrEqual(0);

          // Open Step 5 (includes missing duration/outcome/args call) and Quick Preview it.
          await activateControl(
            page.locator('[data-finder-step="step-05-rerun"]'),
            vp.hasTouch,
          );
          await activateControl(
            page.locator('[data-finder-call="call-11-check-snapshot"]'),
            vp.hasTouch,
          );
          await activateControl(
            page.locator("[data-finder-preview-trigger]"),
            vp.hasTouch,
          );

          const dialog = page.locator('[data-slot="finder-preview-dialog"]');
          expect(await dialog.isVisible()).toBe(true);
          // Radix Dialog portal must mount inside the Shadow DOM root, never leaking into document.body.
          expect(
            await page.evaluate(() => {
              const host = document.getElementById("t14-agent-finder-host");
              return Boolean(
                host?.shadowRoot?.querySelector(
                  '[data-slot="finder-preview-dialog"]',
                ) &&
                  !document.body.querySelector(
                    '[data-slot="finder-preview-dialog"]',
                  ),
              );
            }),
          ).toBe(true);
          const dialogText = (await dialog.textContent()) ?? "";
          expect(dialogText).toContain(NO_DURATION_RECORDED_TEXT);
          expect(dialogText).toContain(NO_OUTCOME_RECORDED_TEXT);
          expect(dialogText).toContain(NO_ARGUMENTS_TEXT);
          expect(dialogText).toContain(OUTPUT_NOT_KEPT_TEXT);

          const previewOverflow = await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          );
          expect(previewOverflow).toBeLessThanOrEqual(0);

          if (vp.width === 1280) {
            // 4 Tabs and 4 Shift+Tabs inside Shadow DOM must wrap within dialog (with Next disabled on last call, and with Next enabled on first call).
            const isActiveInsideDialog = () =>
              page.evaluate(() => {
                const host = document.getElementById("t14-agent-finder-host");
                const root = host?.shadowRoot;
                const dlg = root?.querySelector('[data-slot="finder-preview-dialog"]');
                const active = root?.activeElement ?? null;
                return Boolean(
                  dlg &&
                    active &&
                    dlg.contains(active) &&
                    !active.hasAttribute("data-radix-focus-guard"),
                );
              });

            for (let i = 0; i < 4; i++) {
              await page.keyboard.press("Tab");
              expect(await isActiveInsideDialog()).toBe(true);
            }
            for (let i = 0; i < 4; i++) {
              await page.keyboard.press("Shift+Tab");
              expect(await isActiveInsideDialog()).toBe(true);
            }

            // Step to Previous call (call-10, Next now enabled) and repeat 4 Tabs + 4 Shift+Tabs.
            await page.locator("[data-finder-preview-prev]").click();
            expect(await dialog.getAttribute("data-preview-call-id")).toBe(
              "call-10-tests-pass",
            );
            for (let i = 0; i < 4; i++) {
              await page.keyboard.press("Tab");
              expect(await isActiveInsideDialog()).toBe(true);
            }
            for (let i = 0; i < 4; i++) {
              await page.keyboard.press("Shift+Tab");
              expect(await isActiveInsideDialog()).toBe(true);
            }
            expect(
              await page
                .locator("[data-t14-agent-finder-app]")
                .getAttribute("data-reset-count"),
            ).toBe("0");
          }

          await activateControl(
            page.locator("[data-finder-preview-close]"),
            vp.hasTouch,
          );
          expect(await dialog.count()).toBe(0);

          // Reset practice restores initial step 1 state cleanly.
          await activateControl(page.locator("[data-demo-reset]"), vp.hasTouch);
          expect(
            await page
              .locator('[data-finder-step="step-01-inspect"]')
              .getAttribute("data-active"),
          ).toBe("true");

          expect(errors).toEqual([]);
        } finally {
          await context.close();
        }
      }
    } finally {
      server.stop(true);
    }
  }, 60_000);
});
