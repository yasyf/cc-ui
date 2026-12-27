import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getBrowser } from "../../../test/browser.ts";
import {
  NO_ACTIVE_STEP_TEXT,
  NO_CURRENT_STEP_TEXT,
} from "../../pieces/agent-island/index.tsx";
import { formatMonitorClock } from "../../pieces/agent-monitor/index.tsx";
import { formatDurationSec } from "../../pieces/agent-timing/index.tsx";
import { T14AgentIslandApp } from "./app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ISLAND_READINGS,
  T14_ISLAND_READING_LIST,
} from "./data.ts";

const REPO_ROOT = resolve(import.meta.dir, "../../..");
const DEMO_SRC_DIR = import.meta.dir;
const DEMO_OUT_DIR = resolve(REPO_ROOT, "demos/t14-agent-island");

function startDemoServer() {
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
      const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
      if (rel.includes("..")) return new Response("Forbidden", { status: 403 });
      const file = join(DEMO_OUT_DIR, rel);
      if (!existsSync(file)) return new Response("Not Found", { status: 404 });
      return new Response(Bun.file(file), {
        headers: {
          "content-type": mime[extname(file)] ?? "application/octet-stream",
        },
      });
    },
  });
}

async function readDemoState(page: Page) {
  return page.evaluate(() => {
    const shadow = document.getElementById("t14-agent-island-host")!.shadowRoot!;
    const app = shadow.querySelector<HTMLElement>("[data-t14-agent-island-app]")!;
    const trigger = shadow.querySelector<HTMLButtonElement>(
      "button[data-island-trigger]",
    )!;
    const panel = shadow.querySelector<HTMLElement>('[data-slot="island-panel"]');
    const active = shadow.activeElement as HTMLElement | null;
    const visibleButtons = Array.from(
      shadow.querySelectorAll<HTMLButtonElement>("button"),
    ).filter((btn) => {
      if (btn.closest("[hidden]")) return false;
      const r = btn.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    const undersizedButtons = visibleButtons
      .map((btn) => {
        const r = btn.getBoundingClientRect();
        return {
          label: (btn.textContent ?? "").trim(),
          width: Math.round(r.width * 100) / 100,
          height: Math.round(r.height * 100) / 100,
        };
      })
      .filter((entry) => entry.width < 44 || entry.height < 44);
    const rows = Array.from(
      shadow.querySelectorAll<HTMLElement>('[data-slot="monitor-finished-row"]'),
    ).map((row) => ({
      time:
        row.querySelector('[data-slot="monitor-step-time"]')?.textContent?.trim() ??
        "",
      tool:
        row.querySelector('[data-slot="monitor-step-tool"]')?.textContent?.trim() ??
        "",
    }));
    const statusNodes = Array.from(
      shadow.querySelectorAll<HTMLElement>('[role="status"]'),
    ).map((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim());

    return {
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      storageCount: localStorage.length + sessionStorage.length,
      undersizedButtons,
      banner:
        shadow.querySelector('[data-slot="practice-banner"]')?.textContent?.trim() ??
        null,
      readingId: app.dataset.readingId ?? null,
      practiceState: app.dataset.practiceState ?? null,
      pressedReadings: Array.from(
        shadow.querySelectorAll<HTMLButtonElement>(
          'button[data-reading-button][aria-pressed="true"]',
        ),
        (el) => el.dataset.readingButton ?? "",
      ),
      pillExpanded: trigger.getAttribute("aria-expanded"),
      pillStatus:
        trigger.querySelector('[data-slot="island-status"]')?.textContent?.trim() ??
        null,
      pillSummary:
        trigger.querySelector('[data-slot="island-summary"]')?.textContent?.trim() ??
        null,
      panelOpen: panel !== null,
      currentTool:
        panel?.querySelector('[data-slot="island-current-tool"]')?.textContent?.trim() ??
        null,
      stepElapsed:
        panel?.querySelector('[data-slot="island-step-elapsed"]')?.textContent?.trim() ??
        null,
      currentMissing:
        panel
          ?.querySelector('[data-slot="island-current-missing"]')
          ?.textContent?.trim() ?? null,
      currentEnded:
        panel
          ?.querySelector('[data-slot="island-current-ended"]')
          ?.textContent?.trim() ?? null,
      finishedHeading:
        panel
          ?.querySelector('[data-slot="island-finished-heading"]')
          ?.textContent?.trim() ?? null,
      rows,
      hasActions: Boolean(panel?.querySelector('[data-slot="island-actions"]')),
      actionButtons: Array.from(
        shadow.querySelectorAll<HTMLButtonElement>(
          "button[data-practice-action]",
        ),
        (btn) => ({
          action: btn.dataset.practiceAction ?? "",
          label: (btn.textContent ?? "").trim(),
        }),
      ),
      practiceBadge:
        shadow
          .querySelector('[data-slot="practice-state-badge"]')
          ?.textContent?.trim() ?? null,
      statusNodes,
      activeAction: active?.dataset.practiceAction ?? null,
      activeIsTrigger: active === trigger,
      activeIsReset: Boolean(active?.hasAttribute("data-practice-reset")),
      islandText:
        shadow.querySelector('[data-piece="agent-island"]')?.textContent ?? "",
    };
  });
}

async function tabToShadowSelector(page: Page, selector: string, maxPresses = 12) {
  for (let i = 0; i < maxPresses; i += 1) {
    await page.keyboard.press("Tab");
    const hit = await page.evaluate((sel: string) => {
      const shadow = document.getElementById("t14-agent-island-host")?.shadowRoot;
      const active = shadow?.activeElement as HTMLElement | null;
      return Boolean(active && active.matches(sel));
    }, selector);
    if (hit) return true;
  }
  return false;
}

describe("t14-agent-island readings, bundle, and practice transitions", () => {
  test("derives 6:45, 6:48, and 6:52 readings from Monitor B2 fixture with standalone assets under 400000 bytes", () => {
    expect(T14_ISLAND_READING_LIST.map((entry) => entry.id)).toEqual([
      "645",
      "648",
      "652",
    ]);

    const r645 = T14_ISLAND_READINGS["645"].model;
    expect(r645.pillSummary).toBe("B2 · run_tests · run 4 min");
    expect(formatDurationSec(r645.currentStep!.elapsedSec)).toBe("1 min");
    expect(
      r645.recentFinishedSteps.map((s) => [formatMonitorClock(s.startedAtSec), s.tool]),
    ).toEqual([
      ["6:41 AM", "read_file"],
      ["6:42 AM", "grep"],
      ["6:43 AM", "edit_file"],
    ]);

    const r648 = T14_ISLAND_READINGS["648"].model;
    expect(r648.pillSummary).toBe("B2 · No current step · run 7 min");
    expect(r648.currentStep).toBeNull();
    expect(r648.finishedHeading).toBe("Last 3 of 4 finished steps");
    expect(r648.recentFinishedSteps.map((s) => s.tool)).toEqual([
      "grep",
      "edit_file",
      "run_tests",
    ]);

    const r652 = T14_ISLAND_READINGS["652"].model;
    expect(r652.isEnded).toBe(true);
    expect(r652.status).toBeUndefined();
    expect(r652.statusLabel).toBe("Ended");
    expect(r652.pillSummary).toBe("B2 · Ended · run 11 min");
    expect(r652.finishedHeading).toBe("Last 3 of 4 finished steps");

    const html = renderToStaticMarkup(React.createElement(T14AgentIslandApp));
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain('data-piece="agent-island"');
    expect(html).toContain("B2");
    expect(html).toContain("run_tests");
    expect(html).toContain("run 4 min");
    expect(html).not.toContain("$");

    const bundlePath = resolve(DEMO_OUT_DIR, "t14-agent-island.js");
    const htmlPath = resolve(DEMO_OUT_DIR, "index.html");
    const noticesPath = resolve(
      DEMO_OUT_DIR,
      "t14-agent-island.THIRD-PARTY-NOTICES.txt",
    );
    for (const filePath of [bundlePath, htmlPath, noticesPath]) {
      expect(existsSync(filePath)).toBe(true);
    }
    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(htmlPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);

    const bundle = readFileSync(bundlePath, "utf8");
    const scan = new Bun.Transpiler({ loader: "js" }).scan(bundle);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14AgentIsland");
    expect(scan.exports).toContain("mount");
    expect(/@property\b/.test(bundle)).toBe(false);

    const indexHtml = readFileSync(htmlPath, "utf8");
    expect(indexHtml).toContain("./t14-agent-island.js");
    expect(indexHtml).not.toMatch(/https?:\/\//);
    expect(readFileSync(noticesPath, "utf8")).toBe(
      readFileSync(resolve(DEMO_SRC_DIR, "THIRD-PARTY-NOTICES.txt"), "utf8"),
    );
  });

  test(
    "runs touch transitions at 320x568 and keyboard + forced-colors transitions at 1280x800",
    async () => {
      const server = startDemoServer();
      const browser = await getBrowser();
      const origin = `http://127.0.0.1:${server.port}`;

      try {
        const phoneContext = await browser.newContext({
          viewport: { width: 320, height: 568 },
          hasTouch: true,
        });
        try {
          const page = await phoneContext.newPage();
          const errors: string[] = [];
          const requests: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });
          page.on("request", (req) => requests.push(req.url()));

          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.t14AgentIslandReady === "yes",
          );
          expect(requests).toEqual([
            `${origin}/index.html`,
            `${origin}/t14-agent-island.js`,
          ]);

          const host = page.locator("#t14-agent-island-host");
          const tapShadow = async (selector: string) => {
            const loc = host.locator(selector);
            await loc.evaluate((el) =>
              el.scrollIntoView({ block: "center", inline: "nearest" }),
            );
            await loc.tap();
          };
          const tapActionNearBottom = async (
            selector: string,
            nextSelector: string,
          ) => {
            const loc = host.locator(selector);
            await loc.evaluate((el) => {
              window.scrollTo(0, 0);
              el.scrollIntoView({ block: "nearest", inline: "nearest" });
            });
            await loc.tap();
            const bounds = await page.evaluate((nextSel: string) => {
              const shadow = document.getElementById("t14-agent-island-host")!
                .shadowRoot!;
              const button = shadow
                .querySelector<HTMLElement>(nextSel)!
                .getBoundingClientRect();
              const feedback = shadow
                .querySelector<HTMLElement>(
                  '[data-slot="practice-action-feedback"]',
                )!
                .getBoundingClientRect();
              return {
                vh: window.innerHeight,
                buttonTop: button.top,
                buttonBottom: button.bottom,
                feedbackTop: feedback.top,
                feedbackBottom: feedback.bottom,
                feedbackHeight: feedback.height,
              };
            }, nextSelector);
            expect(bounds.buttonTop).toBeGreaterThanOrEqual(0);
            expect(bounds.buttonBottom).toBeLessThanOrEqual(bounds.vh);
            expect(bounds.feedbackHeight).toBeGreaterThan(0);
            expect(bounds.feedbackTop).toBeGreaterThanOrEqual(0);
            expect(bounds.feedbackBottom).toBeLessThanOrEqual(bounds.vh);
          };
          const readReadingBounds = (id: string) =>
            page.evaluate((readingId: string) => {
              const shadow = document.getElementById("t14-agent-island-host")!
                .shadowRoot!;
              const line = shadow
                .querySelector<HTMLElement>('[data-slot="practice-reading"]')!
                .getBoundingClientRect();
              const button = shadow
                .querySelector<HTMLElement>(
                  `button[data-reading-button="${readingId}"]`,
                )!
                .getBoundingClientRect();
              const feedback = shadow
                .querySelector<HTMLElement>(
                  '[data-slot="practice-reading-feedback"]',
                )!
                .getBoundingClientRect();
              return {
                scrollY: window.scrollY,
                vh: window.innerHeight,
                lineTop: line.top,
                lineBottom: line.bottom,
                buttonTop: button.top,
                buttonBottom: button.bottom,
                feedbackTop: feedback.top,
                feedbackBottom: feedback.bottom,
                feedbackHeight: feedback.height,
              };
            }, id);
          const tapReadingClipped = async (
            id: string,
            options: { expectFeedback?: boolean; expectScroll?: boolean } = {},
          ) => {
            const { expectFeedback = false, expectScroll = true } = options;
            const before = await page.evaluate((readingId: string) => {
              const shadow = document.getElementById("t14-agent-island-host")!
                .shadowRoot!;
              const button = shadow.querySelector<HTMLElement>(
                `button[data-reading-button="${readingId}"]`,
              )!;
              const buttonDocTop =
                button.getBoundingClientRect().top + window.scrollY;
              window.scrollTo({
                top: Math.max(0, Math.floor(buttonDocTop - 16)),
                left: 0,
                behavior: "instant",
              });
              const line = shadow
                .querySelector<HTMLElement>('[data-slot="practice-reading"]')!
                .getBoundingClientRect();
              const btn = button.getBoundingClientRect();
              return {
                scrollY: window.scrollY,
                vh: window.innerHeight,
                lineTop: line.top,
                buttonTop: btn.top,
                buttonBottom: btn.bottom,
              };
            }, id);
            expect(before.lineTop).toBeLessThan(0);
            expect(before.buttonTop).toBeGreaterThanOrEqual(0);
            expect(before.buttonBottom).toBeLessThanOrEqual(before.vh);

            await host.locator(`button[data-reading-button="${id}"]`).tap();
            const after = await readReadingBounds(id);

            if (expectScroll) {
              expect(after.lineTop).toBeGreaterThanOrEqual(0);
              expect(after.lineBottom).toBeLessThanOrEqual(after.vh);
              expect(after.buttonTop).toBeGreaterThanOrEqual(0);
              expect(after.buttonBottom).toBeLessThanOrEqual(after.vh);
              expect(after.scrollY).toBeLessThan(before.scrollY);
              expect(after.scrollY).toBeGreaterThan(0);
            } else {
              expect(after.scrollY).toBe(before.scrollY);
            }
            if (expectFeedback) {
              expect(after.feedbackHeight).toBeGreaterThan(0);
              expect(after.feedbackTop).toBeGreaterThanOrEqual(0);
              expect(after.feedbackBottom).toBeLessThanOrEqual(after.vh);
            }
            return after;
          };

          const initial = await readDemoState(page);
          expect(initial.overflow).toBe(false);
          expect(initial.storageCount).toBe(0);
          expect(initial.undersizedButtons).toEqual([]);
          expect(initial.banner).toBe(PRACTICE_BANNER_TEXT);
          expect(initial.pressedReadings).toEqual(["645"]);
          expect(initial.pillExpanded).toBe("false");
          expect(initial.pillStatus).toBe("Running");
          expect(initial.pillSummary).toBe("B2 · run_tests · run 4 min");
          expect(initial.islandText).not.toContain("$");

          // Open panel by pill, then exercise Pause -> Resume -> Stop -> Undo stop.
          await tapShadow("button[data-island-trigger]");
          const open645 = await readDemoState(page);
          expect(open645.overflow).toBe(false);
          expect(open645.undersizedButtons).toEqual([]);
          expect(open645.panelOpen).toBe(true);
          expect(open645.currentTool).toBe("run_tests");
          expect(open645.stepElapsed).toBe("1 min");
          expect(open645.rows.map((r) => r.tool)).toEqual([
            "read_file",
            "grep",
            "edit_file",
          ]);
          expect(open645.actionButtons).toEqual([
            { action: "pause", label: "Pause" },
            { action: "stop", label: "Stop" },
          ]);

          await tapActionNearBottom(
            'button[data-practice-action="pause"]',
            'button[data-practice-action="resume"]',
          );
          const paused645 = await readDemoState(page);
          expect(paused645.practiceState).toBe("paused");
          expect(paused645.practiceBadge).toBe("Paused (practice)");
          expect(paused645.pillStatus).toBe("Running");
          expect(paused645.pillSummary).toBe("B2 · run_tests · run 4 min");
          expect(paused645.currentTool).toBe("run_tests");
          expect(paused645.stepElapsed).toBe("1 min");
          expect(paused645.actionButtons).toEqual([
            { action: "resume", label: "Resume" },
            { action: "stop", label: "Stop" },
          ]);
          expect(paused645.statusNodes).toHaveLength(1);
          expect(paused645.statusNodes[0] ?? "").toContain("Paused (practice)");

          await tapActionNearBottom(
            'button[data-practice-action="resume"]',
            'button[data-practice-action="pause"]',
          );
          const resumed645 = await readDemoState(page);
          expect(resumed645.practiceState).toBe("running");
          expect(resumed645.practiceBadge).toBeNull();
          expect(resumed645.actionButtons).toEqual([
            { action: "pause", label: "Pause" },
            { action: "stop", label: "Stop" },
          ]);
          expect(resumed645.statusNodes).toHaveLength(1);

          await tapActionNearBottom(
            'button[data-practice-action="stop"]',
            'button[data-practice-action="undo-stop"]',
          );
          const stopped645 = await readDemoState(page);
          expect(stopped645.practiceState).toBe("stopped");
          expect(stopped645.practiceBadge).toBe("Stopped (practice)");
          expect(stopped645.pillStatus).toBe("Running");
          expect(stopped645.actionButtons).toEqual([
            { action: "undo-stop", label: "Undo stop" },
          ]);
          expect(stopped645.statusNodes).toHaveLength(1);
          expect(stopped645.statusNodes[0] ?? "").toContain("Stopped (practice)");

          await tapActionNearBottom(
            'button[data-practice-action="undo-stop"]',
            'button[data-practice-action="stop"]',
          );
          const undone645 = await readDemoState(page);
          expect(undone645.practiceState).toBe("running");
          expect(undone645.practiceBadge).toBeNull();
          expect(undone645.actionButtons).toEqual([
            { action: "pause", label: "Pause" },
            { action: "stop", label: "Stop" },
          ]);
          expect(undone645.statusNodes).toHaveLength(1);

          // Pause then switch reading: clears practice state without closing open panel.
          await tapShadow('button[data-practice-action="pause"]');
          await tapShadow('button[data-reading-button="648"]');
          const open648 = await readDemoState(page);
          expect(open648.overflow).toBe(false);
          expect(open648.panelOpen).toBe(true);
          expect(open648.pressedReadings).toEqual(["648"]);
          expect(open648.practiceState).toBe("running");
          expect(open648.practiceBadge).toBeNull();
          expect(open648.pillStatus).toBe("Running");
          expect(open648.pillSummary).toBe("B2 · No current step · run 7 min");
          expect(open648.currentMissing).toBe(NO_CURRENT_STEP_TEXT);
          expect(open648.finishedHeading).toBe("Last 3 of 4 finished steps");
          expect(open648.rows.map((r) => r.tool)).toEqual([
            "grep",
            "edit_file",
            "run_tests",
          ]);
          expect(open648.actionButtons).toEqual([
            { action: "pause", label: "Pause" },
            { action: "stop", label: "Stop" },
          ]);

          // Stop on 6:48 then switch to 6:52 ended with the reading line clipped above the viewport.
          await tapShadow('button[data-practice-action="stop"]');
          await tapReadingClipped("652", { expectFeedback: true });
          const open652 = await readDemoState(page);
          expect(open652.overflow).toBe(false);
          expect(open652.panelOpen).toBe(true);
          expect(open652.pressedReadings).toEqual(["652"]);
          expect(open652.practiceState).toBe("running");
          expect(open652.pillStatus).toBe("Ended");
          expect(open652.pillSummary).toBe("B2 · Ended · run 11 min");
          expect(open652.currentEnded).toBe(NO_ACTIVE_STEP_TEXT);
          expect(open652.hasActions).toBe(false);
          expect(open652.actionButtons).toEqual([]);
          expect(open652.rows.map((r) => r.tool)).toEqual([
            "grep",
            "edit_file",
            "run_tests",
          ]);
          expect(open652.islandText).not.toContain("Done");

          // Switch back to 6:45 with the reading line clipped above the viewport.
          await tapReadingClipped("645");
          const back645 = await readDemoState(page);
          expect(back645.pressedReadings).toEqual(["645"]);
          expect(back645.panelOpen).toBe(true);

          // Switching when reading line and button are already visible does not scroll.
          const beforeVisible648 = await readReadingBounds("648");
          expect(beforeVisible648.lineTop).toBeGreaterThanOrEqual(0);
          expect(beforeVisible648.buttonBottom).toBeLessThanOrEqual(
            beforeVisible648.vh,
          );
          await host.locator('button[data-reading-button="648"]').tap();
          const afterVisible648 = await readReadingBounds("648");
          expect(afterVisible648.scrollY).toBe(beforeVisible648.scrollY);

          // Tapping the already-selected reading does not scroll even when clipped.
          await tapReadingClipped("648", { expectScroll: false });
          expect((await readDemoState(page)).pressedReadings).toEqual(["648"]);

          // Reset practice restores 6:45 closed and practice clear.
          await tapShadow("button[data-practice-reset]");
          const afterReset = await readDemoState(page);
          expect(afterReset.overflow).toBe(false);
          expect(afterReset.pressedReadings).toEqual(["645"]);
          expect(afterReset.panelOpen).toBe(false);
          expect(afterReset.pillExpanded).toBe("false");
          expect(afterReset.practiceState).toBe("running");
          expect(afterReset.statusNodes).toHaveLength(1);
          expect(errors).toEqual([]);
        } finally {
          await phoneContext.close();
        }

        const desktopContext = await browser.newContext({
          viewport: { width: 1280, height: 800 },
          hasTouch: false,
        });
        try {
          const page = await desktopContext.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.t14AgentIslandReady === "yes",
          );

          expect(await tabToShadowSelector(page, "button[data-island-trigger]")).toBe(
            true,
          );
          await page.keyboard.press("Enter");
          expect((await readDemoState(page)).panelOpen).toBe(true);

          // Keyboard Pause -> Resume keeps focus on the action button.
          await page.keyboard.press("Tab");
          expect((await readDemoState(page)).activeAction).toBe("pause");
          await page.keyboard.press("Enter");
          const kbPaused = await readDemoState(page);
          expect(kbPaused.activeAction).toBe("resume");
          expect(kbPaused.practiceBadge).toBe("Paused (practice)");
          expect(kbPaused.statusNodes).toHaveLength(1);

          await page.keyboard.press("Enter");
          expect((await readDemoState(page)).activeAction).toBe("pause");

          // Keyboard Stop -> Undo stop removes Pause and keeps focus on action button.
          await page.keyboard.press("Tab");
          expect((await readDemoState(page)).activeAction).toBe("stop");
          await page.keyboard.press("Enter");
          const kbStopped = await readDemoState(page);
          expect(kbStopped.activeAction).toBe("undo-stop");
          expect(kbStopped.practiceBadge).toBe("Stopped (practice)");
          expect(kbStopped.actionButtons).toEqual([
            { action: "undo-stop", label: "Undo stop" },
          ]);

          await page.keyboard.press("Enter");
          const kbUndone = await readDemoState(page);
          expect(kbUndone.activeAction).toBe("stop");
          expect(kbUndone.actionButtons).toEqual([
            { action: "pause", label: "Pause" },
            { action: "stop", label: "Stop" },
          ]);

          // Pause again, then Escape closes panel and returns focus to pill; forced colors outline visible.
          await page.keyboard.press("Shift+Tab");
          await page.keyboard.press("Enter");
          expect((await readDemoState(page)).practiceState).toBe("paused");
          await page.keyboard.press("Escape");
          const afterEscape = await readDemoState(page);
          expect(afterEscape.panelOpen).toBe(false);
          expect(afterEscape.practiceState).toBe("paused");
          expect(afterEscape.activeIsTrigger).toBe(true);

          await page.emulateMedia({ forcedColors: "active" });
          try {
            const forced = await page.evaluate(() => {
              const shadow = document.getElementById("t14-agent-island-host")!
                .shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                "button[data-island-trigger]",
              )!;
              const style = getComputedStyle(trigger);
              return {
                matches: window.matchMedia("(forced-colors: active)").matches,
                focusVisible: trigger.matches(":focus-visible"),
                outlineStyle: style.outlineStyle,
                outlineWidth: parseFloat(style.outlineWidth),
              };
            });
            expect(forced.matches).toBe(true);
            expect(forced.focusVisible).toBe(true);
            expect(forced.outlineStyle).toBe("solid");
            expect(forced.outlineWidth).toBeGreaterThanOrEqual(2);

            // Reopen paused panel with focus kept on pill; resting Resume (default) and Stop (destructive) show borders.
            await page.keyboard.press("Enter");
            const restingControls = await page.evaluate(() => {
              const shadow = document.getElementById("t14-agent-island-host")!.shadowRoot!;
              const panelBg = getComputedStyle(
                shadow.querySelector<HTMLElement>('[data-slot="island-panel"]')!,
              ).backgroundColor;
              return (["resume", "stop"] as const).map((action) => {
                const btn = shadow.querySelector<HTMLButtonElement>(
                  `button[data-practice-action="${action}"]`,
                )!;
                const style = getComputedStyle(btn);
                const borderWidths = [
                  style.borderTopWidth,
                  style.borderRightWidth,
                  style.borderBottomWidth,
                  style.borderLeftWidth,
                ].map((width) => parseFloat(width));
                return {
                  action,
                  variant: btn.dataset.variant ?? null,
                  focused:
                    shadow.activeElement === btn ||
                    btn.matches(":focus-visible"),
                  outlineStyle: style.outlineStyle,
                  minBorderWidth: Math.min(...borderWidths),
                  borderColor: style.borderTopColor,
                  bgColor: style.backgroundColor,
                  panelBg,
                };
              });
            });
            expect(restingControls.map((c) => [c.action, c.variant])).toEqual([
              ["resume", "default"],
              ["stop", "destructive"],
            ]);
            for (const control of restingControls) {
              expect(control.focused).toBe(false);
              expect(control.outlineStyle).toBe("none");
              expect(control.minBorderWidth).toBeGreaterThanOrEqual(1);
              expect(control.borderColor).not.toBe("rgba(0, 0, 0, 0)");
              expect(control.borderColor).not.toBe(control.bgColor);
              expect(control.borderColor).not.toBe(control.panelBg);
            }
            await page.keyboard.press("Escape");
          } finally {
            await page.emulateMedia({ forcedColors: "none" });
          }

          // Keyboard Reset practice keeps focus on Reset practice button.
          await page.keyboard.press("Tab");
          expect((await readDemoState(page)).activeIsReset).toBe(true);
          await page.keyboard.press("Enter");
          const kbReset = await readDemoState(page);
          expect(kbReset.activeIsReset).toBe(true);
          expect(kbReset.pressedReadings).toEqual(["645"]);
          expect(kbReset.panelOpen).toBe(false);
          expect(kbReset.practiceState).toBe("running");
          expect(kbReset.overflow).toBe(false);
          expect(errors).toEqual([]);
        } finally {
          await desktopContext.close();
        }
      } finally {
        server.stop(true);
      }
    },
    30_000,
  );
});
