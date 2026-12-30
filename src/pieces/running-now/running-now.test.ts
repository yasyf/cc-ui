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
import {
  PRACTICE_BANNER_TEXT,
  T14_RUNNING_NOW_SNAPSHOTS,
} from "../../demos/t14-running-now/data.ts";
import {
  DEFAULT_EMPTY_TEXT,
  DEFAULT_PANEL_TITLE,
  NO_CURRENT_STEP_TEXT,
  NO_STEP_STATUS_TEXT,
  RunningNow,
  buildRunningNowModel,
  formatRunningNowCounts,
  formatRunningNowPillSummary,
  validateRunningNowProps,
  type RunningNowProps,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const NARROW_320_VIEWPORT: PieceViewport = {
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

const SAMPLE_PROPS: RunningNowProps = {
  snapshotAtSec: secAt(6, 45),
  snapshotLabel: "Fixed snapshot · 6:45 AM",
  tasks: T14_RUNNING_NOW_SNAPSHOTS["snapshot-645"].tasks,
};

const LONG_NARROW_PROPS: RunningNowProps = {
  snapshotAtSec: secAt(6, 45),
  snapshotLabel: "Snapshot_645_narrow_viewport_check_000001",
  tasks: [
    {
      id: "narrow-wait",
      taskId: "T-14_NARROW_0001",
      title: "Narrow_viewport_waiting_task_title_without_spaces_000001",
      agent: "Builder_narrow_0001",
      runId: "B1_narrow_0001",
      status: "waiting",
      startedAtSec: secAt(6, 40),
      waitingQuestion:
        "Narrow_viewport_waiting_question_should_wrap_cleanly_000001?",
      waitingTargetId: "target-narrow-wait",
      steps: [
        {
          id: "ns-1",
          label: "narrow_step_tool_name_without_spaces_000001",
          detail: "waiting_detail_text_wraps_000001",
          startedAtSec: secAt(6, 40),
        },
      ],
    },
    {
      id: "narrow-run",
      taskId: "T-15",
      title: "Cold room check",
      status: "running",
      currentStep: null,
    },
  ],
};

async function holdKey(page: Page, key: string): Promise<void> {
  await page.keyboard.down(key);
  await page.evaluate((pressedKey) => {
    const target = document.activeElement ?? document.body;
    const keyValue = pressedKey === "Space" ? " " : pressedKey;
    for (let i = 0; i < 3; i++) {
      target.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: keyValue,
          code: pressedKey,
          repeat: true,
          bubbles: true,
          cancelable: true,
        }),
      );
    }
  }, key);
  await page.keyboard.up(key);
}

describe("RunningNow model, validation, and SSR", () => {
  test("builds counts, elapsed seconds, honest missing fields, and waiting-only targets", () => {
    const model = buildRunningNowModel(SAMPLE_PROPS);
    expect(model.panelTitle).toBe(DEFAULT_PANEL_TITLE);
    expect(model.emptyText).toBe(DEFAULT_EMPTY_TEXT);
    expect(model.runningCount).toBe(2);
    expect(model.waitingCount).toBe(1);
    expect(model.countsSummary).toBe("2 running · 1 waiting");
    expect(model.pillSummary).toBe("Running now · 2 running · 1 waiting");
    expect(model.tasks[0]?.waitingTargetId).toBe("item-t14-labels");
    expect(model.tasks[0]?.elapsedSec).toBe(540);
    expect(model.tasks[1]?.waitingTargetId).toBeUndefined();
    expect(model.tasks[1]?.elapsedSec).toBe(240);
    expect(model.tasks[2]?.steps[1]?.status).toBeUndefined();

    expect(formatRunningNowCounts(0, 0)).toBe("Idle");
    expect(formatRunningNowCounts(2, 0)).toBe("2 running");
    expect(formatRunningNowCounts(0, 1)).toBe("1 waiting");
    expect(
      formatRunningNowPillSummary({
        panelTitle: "Running now",
        countsSummary: "Idle",
      }),
    ).toBe("Running now · Idle");
  });

  test("renders honest SSR markup with Open only on waiting items and zero Pause/Resume controls", () => {
    const html = renderToStaticMarkup(
      React.createElement(RunningNow, { ...SAMPLE_PROPS, defaultOpen: true }),
    );
    expect(html).toContain("Running now");
    expect(html).toContain("2 running");
    expect(html).toContain("1 waiting");
    expect(html).toContain('data-running-now-open="item-t14-labels"');
    expect(html).toContain(NO_STEP_STATUS_TEXT);
    expect(html).not.toMatch(/\b(pause|resume|stop|cancel)\b/i);

    const openMatches = html.match(/data-running-now-open=/g) ?? [];
    expect(openMatches.length).toBe(1);

    const emptyHtml = renderToStaticMarkup(
      React.createElement(RunningNow, { tasks: [], defaultOpen: true }),
    );
    expect(emptyHtml).toContain("Idle");
    expect(emptyHtml).toContain(DEFAULT_EMPTY_TEXT);
  });

  test("validates props and rejects invalid structures or control characters", () => {
    expect(() => validateRunningNowProps(SAMPLE_PROPS)).not.toThrow();
    expect(() =>
      validateRunningNowProps(null as unknown as RunningNowProps),
    ).toThrow(TypeError);
    expect(() =>
      validateRunningNowProps({
        tasks: "bad" as unknown as RunningNowProps["tasks"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateRunningNowProps({
        tasks: [
          { id: "a", title: "One", status: "running" },
          { id: " a ", title: "Dup", status: "waiting" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateRunningNowProps({
        snapshotAtSec: 100,
        tasks: [
          { id: "a", title: "Future", status: "running", startedAtSec: 200 },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateRunningNowProps({
        tasks: [
          {
            id: "a",
            title: "Bad\nline",
            status: "running",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateRunningNowProps({
        tasks: [
          {
            id: "a",
            title: "Dup steps",
            status: "running",
            steps: [
              { id: "s1", label: "one" },
              { id: "s1", label: "two" },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);
  });
});

describe("RunningNow piece browser behavior", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceIndex = resolve(import.meta.dir, "index.tsx");
    const harnessCode = `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { RunningNow } from ${JSON.stringify(pieceIndex)};

let root = null;
const host = document.getElementById("running-now-host");

function HarnessApp({ props, focusTargetOnOpen }) {
  const [opened, setOpened] = React.useState(null);
  const targetRef = React.useRef(null);

  return React.createElement(
    "div",
    { className: "flex min-w-0 flex-col gap-3" },
    React.createElement(RunningNow, {
      ...props,
      onOpenWaiting: (task) => {
        const targetId = task.waitingTargetId ?? task.id;
        window.__openedEvents = [...(window.__openedEvents ?? []), { id: task.id, targetId }];
        setOpened(targetId);
        if (focusTargetOnOpen && targetRef.current) {
          targetRef.current.focus();
        }
      },
    }),
    React.createElement(
      "div",
      {
        id: "matching-item-target",
        ref: targetRef,
        tabIndex: -1,
        "data-opened-target": opened ?? "",
      },
      opened ? "Matched: " + opened : "No item opened",
    ),
  );
}

window.__renderRunningNow = (props, opts = {}) => {
  if (!root || opts.remount) {
    root?.unmount();
    root = createRoot(host);
  }
  window.__openedEvents = [];
  flushSync(() => {
    root.render(
      React.createElement(HarnessApp, {
        props,
        focusTargetOnOpen: opts.focusTargetOnOpen !== false,
      }),
    );
  });
};

window.__renderRunningNow(${JSON.stringify(SAMPLE_PROPS)});
document.documentElement.dataset.fixtureReady = "yes";
`;

    fixture = await buildPieceFixture({
      name: "running-now",
      title: "RunningNow piece fixture",
      pieceDir: import.meta.dir,
      harnessCode,
      beforeId: "before-piece",
      beforeLabel: "Before piece",
      hostId: "running-now-host",
      afterId: "after-piece",
      afterLabel: "After piece",
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const readPieceState = (page: Page) =>
    page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(
        '[data-piece="running-now"]',
      )!;
      const trigger = root.querySelector<HTMLButtonElement>(
        "button[data-running-now-trigger]",
      )!;
      const panel = root.querySelector<HTMLElement>(
        '[data-slot="running-now-panel"]',
      );
      const triggerRect = trigger.getBoundingClientRect();
      const buttons = Array.from(
        root.querySelectorAll<HTMLButtonElement>("button"),
      ).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const undersized = buttons.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width < 44 || r.height < 44;
      });
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        hostWidth:
          document.getElementById("running-now-host")!.getBoundingClientRect()
            .width,
        triggerWidth: triggerRect.width,
        triggerHeight: triggerRect.height,
        triggerExpanded: trigger.getAttribute("aria-expanded"),
        triggerSlot: trigger.getAttribute("data-slot"),
        triggerVariant: trigger.getAttribute("data-variant"),
        triggerSize: trigger.getAttribute("data-size"),
        panelOpen: panel !== null,
        taskCount: root.querySelectorAll('[data-slot="running-now-task"]')
          .length,
        stepCount: root.querySelectorAll('[data-slot="running-now-step"]')
          .length,
        openButtonIds: Array.from(
          root.querySelectorAll<HTMLButtonElement>(
            "button[data-running-now-open]",
          ),
        ).map((b) => b.getAttribute("data-running-now-open")),
        undersizedCount: undersized.length,
        rootText: root.textContent ?? "",
        activeId: document.activeElement?.id ?? null,
        activeIsTrigger: document.activeElement === trigger,
        openedTarget:
          document
            .getElementById("matching-item-target")
            ?.getAttribute("data-opened-target") ?? "",
      };
    });

  for (const vp of [NARROW_320_VIEWPORT, PHONE_390_VIEWPORT]) {
    test(
      `wraps cleanly with touch-safe controls and opens matching waiting item at ${vp.name}`,
      async () => {
        await withPiecePage(fixture, vp, async (page) => {
          const initial = await readPieceState(page);
          expect(initial.overflow).toBe(false);
          expect(initial.triggerSlot).toBe("collapsible-trigger");
          expect(initial.triggerVariant).toBe("outline");
          expect(initial.triggerSize).toBe("default");
          expect(initial.triggerExpanded).toBe("false");
          expect(initial.triggerWidth).toBeGreaterThanOrEqual(44);
          expect(initial.triggerHeight).toBeGreaterThanOrEqual(44);
          expect(initial.panelOpen).toBe(false);
          expect(initial.rootText).not.toMatch(/\b(pause|resume|stop)\b/i);

          await activateControl(
            page.locator("button[data-running-now-trigger]"),
            true,
          );
          const expanded = await readPieceState(page);
          expect(expanded.overflow).toBe(false);
          expect(expanded.panelOpen).toBe(true);
          expect(expanded.taskCount).toBe(3);
          expect(expanded.stepCount).toBe(6);
          expect(expanded.openButtonIds).toEqual(["item-t14-labels"]);
          expect(expanded.undersizedCount).toBe(0);
          expect(expanded.rootText).toContain(NO_STEP_STATUS_TEXT);

          await activateControl(
            page.locator('button[data-running-now-open="item-t14-labels"]'),
            true,
          );
          const afterOpen = await readPieceState(page);
          expect(afterOpen.panelOpen).toBe(false);
          expect(afterOpen.openedTarget).toBe("item-t14-labels");
          expect(afterOpen.activeId).toBe("matching-item-target");

          // Long unspaced strings + missing currentStep wrap cleanly without overflow.
          await page.evaluate((nextProps) => {
            (
              window as unknown as {
                __renderRunningNow: (
                  p: RunningNowProps,
                  o?: { remount?: boolean },
                ) => void;
              }
            ).__renderRunningNow(nextProps, { remount: true });
          }, LONG_NARROW_PROPS);
          await activateControl(
            page.locator("button[data-running-now-trigger]"),
            true,
          );
          const longOpen = await readPieceState(page);
          expect(longOpen.overflow).toBe(false);
          expect(longOpen.undersizedCount).toBe(0);
          expect(longOpen.rootText).toContain(NO_CURRENT_STEP_TEXT);
          expect(longOpen.openButtonIds).toEqual(["target-narrow-wait"]);
        });
      },
      25_000,
    );
  }

  test(
    "supports desktop keyboard navigation, shared normal/forced focus ring, Escape, and empty state at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const initial = await readPieceState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.triggerWidth).toBeLessThan(initial.hostWidth - 40);

        const baseShadow = await page.evaluate(
          () =>
            getComputedStyle(
              document.querySelector("button[data-running-now-trigger]")!,
            ).boxShadow,
        );

        await page.locator("#before-piece").focus();
        await page.keyboard.press("Tab");

        const focusedTrigger = await page.evaluate((prevShadow) => {
          const trigger = document.querySelector<HTMLButtonElement>(
            "button[data-running-now-trigger]",
          )!;
          return {
            isFocused: document.activeElement === trigger,
            focusVisible: trigger.matches(":focus-visible"),
            shadowChanged: getComputedStyle(trigger).boxShadow !== prevShadow,
          };
        }, baseShadow);
        expect(focusedTrigger).toEqual({
          isFocused: true,
          focusVisible: true,
          shadowChanged: true,
        });

        await page.emulateMedia({ forcedColors: "active" });
        try {
          const forcedOutline = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              "button[data-running-now-trigger]",
            )!;
            const style = getComputedStyle(trigger);
            return {
              style: style.outlineStyle,
              width: parseFloat(style.outlineWidth),
            };
          });
          expect(forcedOutline.style).toBe("solid");
          expect(forcedOutline.width).toBeGreaterThanOrEqual(2);
        } finally {
          await page.emulateMedia({ forcedColors: "none" });
        }

        // Held Enter opens once.
        await holdKey(page, "Enter");
        expect((await readPieceState(page)).panelOpen).toBe(true);

        // Tab reaches Close, then Open on waiting item, then leaves piece (zero extra step tab stops).
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(() =>
            document.activeElement?.hasAttribute("data-running-now-close"),
          ),
        ).toBe(true);

        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(() =>
            document.activeElement?.getAttribute("data-running-now-open"),
          ),
        ).toBe("item-t14-labels");

        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id)).toBe(
          "after-piece",
        );

        // Shift+Tab back inside panel and held Escape closes once and returns focus to trigger.
        await page.keyboard.press("Shift+Tab");
        await holdKey(page, "Escape");
        const afterEsc = await readPieceState(page);
        expect(afterEsc.panelOpen).toBe(false);
        expect(afterEsc.activeIsTrigger).toBe(true);

        // Space opens again; Tab to Open and press Enter -> moves focus to matching target.
        await holdKey(page, "Space");
        expect((await readPieceState(page)).panelOpen).toBe(true);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        const afterKeyboardOpen = await readPieceState(page);
        expect(afterKeyboardOpen.panelOpen).toBe(false);
        expect(afterKeyboardOpen.openedTarget).toBe("item-t14-labels");
        expect(afterKeyboardOpen.activeId).toBe("matching-item-target");

        // Empty state renders Idle pill and empty message.
        await page.evaluate(() => {
          (
            window as unknown as {
              __renderRunningNow: (
                p: RunningNowProps,
                o?: { remount?: boolean },
              ) => void;
            }
          ).__renderRunningNow({ tasks: [] }, { remount: true });
        });
        await page.locator("button[data-running-now-trigger]").click();
        const emptyState = await readPieceState(page);
        expect(emptyState.rootText).toContain("Idle");
        expect(emptyState.rootText).toContain(DEFAULT_EMPTY_TEXT);
        expect(emptyState.openButtonIds).toEqual([]);
      });
    },
    25_000,
  );
});

describe("Standalone Orchard T-14 running-now demo", () => {
  const repoRoot = resolve(import.meta.dir, "../../..");
  const demoOutDir = resolve(repoRoot, "demos/t14-running-now");
  const demoSourceDir = resolve(repoRoot, "src/demos/t14-running-now");

  test("ships required assets within the 400,000-byte budget and matches source", () => {
    const required = [
      "index.html",
      "t14-running-now.js",
      "t14-running-now.THIRD-PARTY-NOTICES.txt",
    ];
    let totalBytes = 0;
    for (const file of required) {
      const fullPath = join(demoOutDir, file);
      expect(existsSync(fullPath)).toBe(true);
      totalBytes += statSync(fullPath).size;
    }
    expect(totalBytes).toBeLessThanOrEqual(400_000);
    expect(readFileSync(join(demoOutDir, "index.html"), "utf8")).toBe(
      readFileSync(join(demoSourceDir, "index.html"), "utf8"),
    );
    expect(
      readFileSync(
        join(demoOutDir, "t14-running-now.THIRD-PARTY-NOTICES.txt"),
        "utf8",
      ),
    ).toBe(
      readFileSync(join(demoSourceDir, "THIRD-PARTY-NOTICES.txt"), "utf8"),
    );
  });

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
        const rel =
          pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
        if (rel.includes("..")) {
          return new Response("Forbidden", { status: 403 });
        }
        const file = join(demoOutDir, rel);
        if (!existsSync(file)) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(Bun.file(file), {
          headers: {
            "content-type": mime[extname(file)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  for (const vp of [
    NARROW_320_VIEWPORT,
    PHONE_390_VIEWPORT,
    DESKTOP_1280_VIEWPORT,
  ]) {
    test(
      `opens pill, jumps from waiting item Open to matching Orchard item, and stays clean at ${vp.name}`,
      async () => {
        const server = startDemoServer();
        const browser = await getBrowser();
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
          const origin = `http://127.0.0.1:${server.port}`;
          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.t14RunningNowReady === "yes",
          );

          const readDemo = () =>
            page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-running-now-host",
              )!.shadowRoot!;
              const buttons = Array.from(
                shadow.querySelectorAll<HTMLElement>("button"),
              ).filter((el) => {
                if (el.closest("[hidden]")) return false;
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              });
              const undersized = buttons.filter((el) => {
                const r = el.getBoundingClientRect();
                return r.width < 44 || r.height < 44;
              });
              const openedItem = shadow.querySelector<HTMLElement>(
                '[data-slot="orchard-item"][data-opened-item="true"]',
              );
              const openedRect = openedItem?.getBoundingClientRect() ?? null;
              return {
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
                storageCount: localStorage.length + sessionStorage.length,
                undersizedCount: undersized.length,
                banner:
                  shadow
                    .querySelector('[data-slot="practice-banner"]')
                    ?.textContent?.trim() ?? null,
                panelOpen:
                  shadow.querySelector('[data-slot="running-now-panel"]') !==
                  null,
                taskCount: shadow.querySelectorAll(
                  '[data-slot="running-now-task"]',
                ).length,
                openedItemId: openedItem?.getAttribute("data-item-id") ?? null,
                openedInView:
                  openedRect !== null &&
                  openedRect.top >= 0 &&
                  openedRect.top < window.innerHeight,
                shadowActiveItemId:
                  shadow.activeElement?.getAttribute("data-item-id") ?? null,
                statusText:
                  shadow
                    .querySelector('[data-slot="demo-status"]')
                    ?.textContent?.trim() ?? "",
                allText: shadow.textContent ?? "",
              };
            });

          const first = await readDemo();
          expect(first.overflow).toBe(false);
          expect(first.storageCount).toBe(0);
          expect(first.undersizedCount).toBe(0);
          expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
          expect(first.panelOpen).toBe(false);
          expect(first.openedItemId).toBeNull();
          expect(first.allText).not.toMatch(/\b(pause|resume)\b/i);

          // Open the compact header pill.
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-running-now-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                "button[data-running-now-trigger]",
              )!
              .click();
          });
          const openedPanel = await readDemo();
          expect(openedPanel.overflow).toBe(false);
          expect(openedPanel.panelOpen).toBe(true);
          expect(openedPanel.taskCount).toBe(3);
          expect(openedPanel.undersizedCount).toBe(0);

          // Activate Open on waiting item T-14 -> closes panel and focuses matching Orchard item.
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-running-now-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-running-now-open="item-t14-labels"]',
              )!
              .click();
          });
          const afterT14 = await readDemo();
          expect(afterT14.overflow).toBe(false);
          expect(afterT14.panelOpen).toBe(false);
          expect(afterT14.openedItemId).toBe("item-t14-labels");
          expect(afterT14.shadowActiveItemId).toBe("item-t14-labels");
          expect(afterT14.openedInView).toBe(true);
          expect(afterT14.statusText).toContain("T-14");

          // Switch to 6:49 AM snapshot (2 waiting items) and open T-17 -> matching dock slot item.
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-running-now-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-snapshot-button="snapshot-649"]',
              )!
              .click();
            shadow
              .querySelector<HTMLButtonElement>(
                "button[data-running-now-trigger]",
              )!
              .click();
          });
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-running-now-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-running-now-open="item-t17-dock-slot"]',
              )!
              .click();
          });
          const afterT17 = await readDemo();
          expect(afterT17.overflow).toBe(false);
          expect(afterT17.panelOpen).toBe(false);
          expect(afterT17.openedItemId).toBe("item-t17-dock-slot");
          expect(afterT17.shadowActiveItemId).toBe("item-t17-dock-slot");
          expect(afterT17.openedInView).toBe(true);
          expect(afterT17.statusText).toContain("T-17");

          // Switch to 6:55 AM empty snapshot, then reset practice.
          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-running-now-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>(
                'button[data-snapshot-button="snapshot-655"]',
              )!
              .click();
            shadow
              .querySelector<HTMLButtonElement>(
                "button[data-running-now-trigger]",
              )!
              .click();
          });
          const emptySnap = await readDemo();
          expect(emptySnap.panelOpen).toBe(true);
          expect(emptySnap.taskCount).toBe(0);
          expect(emptySnap.allText).toContain(DEFAULT_EMPTY_TEXT);

          await page.evaluate(() => {
            const shadow = document.getElementById(
              "t14-running-now-host",
            )!.shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
              .click();
          });
          const resetState = await readDemo();
          expect(resetState.panelOpen).toBe(false);
          expect(resetState.openedItemId).toBeNull();
          expect(resetState.overflow).toBe(false);

          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }
          expect(errors).toEqual([]);
        } finally {
          await context.close();
          server.stop(true);
        }
      },
      30_000,
    );
  }
});
