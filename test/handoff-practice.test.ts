import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Browser, Page } from "playwright-core";
import { UNDO_WINDOW_SECONDS } from "../src/demos/handoff-practice/data.ts";
import { activateControl } from "./applet-browser-helpers.ts";
import { getBrowser } from "./browser.ts";

const DEMO_OUT_DIR = resolve(import.meta.dir, "../demos/handoff-practice");
const UNDO_WINDOW_MS = UNDO_WINDOW_SECONDS * 1000;
const EXPECTED_RELAY_DESCRIPTION =
  "Opens at the V1 → B2 send-back (stage 4 of 6), or with all 6 stages under reduced motion. Reset returns to stage 1 (R1), Show all reveals all 6 stages under reduced motion, and Step or Play advances through B2 → V2 to the synchronized Merge T-14 · map.js decision.";

interface DemoWindow extends Window {
  __handoffPractice?: {
    getState(): {
      decisionOpen: boolean;
      approved: boolean;
      approvalCount: number;
      undoRemainingSec: number;
      announcement: string;
    };
    reset(): void;
  };
}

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

async function readDemoSnapshot(page: Page) {
  return page.evaluate(() => {
    const win = window as DemoWindow;
    const shadow = document.getElementById("handoff-practice-host")!.shadowRoot!;
    const active = shadow.activeElement as HTMLElement | null;
    const rect = active?.getBoundingClientRect() ?? null;
    const style = active ? getComputedStyle(active) : null;
    return {
      state: win.__handoffPractice?.getState() ?? null,
      undoButtonPresent: shadow.querySelector("button[data-demo-undo]") !== null,
      undoWindowText:
        shadow.querySelector('[data-slot="approval-undo-window"]')?.textContent?.trim() ??
        null,
      activeReset: Boolean(active?.matches("button[data-demo-reset]")),
      activeUndo: Boolean(active?.matches("button[data-demo-undo]")),
      activeOpenApproval: Boolean(active?.matches("button[data-demo-open-approval]")),
      focusVisible: Boolean(active?.matches(":focus-visible")),
      focusOutline: style
        ? {
            style: style.outlineStyle,
            width: style.outlineWidth,
            color: style.outlineColor,
          }
        : null,
      focusInView:
        rect !== null &&
        rect.height > 0 &&
        rect.top >= -1 &&
        rect.bottom <= window.innerHeight + 1,
    };
  });
}

async function readFleetDemoSnapshot(page: Page) {
  return page.evaluate(() => {
    const win = window as DemoWindow;
    const shadow = document.getElementById("handoff-practice-host")!.shadowRoot!;
    const swimlanes = shadow.querySelector<HTMLElement>('[data-piece="handoff-swimlanes"]');
    const section = shadow.querySelector<HTMLElement>('[data-slot="fleet-practice-section"]');
    const active = shadow.activeElement as HTMLElement | null;
    const visibleButtons = section
      ? Array.from(section.querySelectorAll<HTMLButtonElement>("button")).filter((btn) => {
          if (btn.closest("[hidden]")) return false;
          const rect = btn.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        })
      : [];
    const undersizedButtons = visibleButtons
      .map((btn) => {
        const rect = btn.getBoundingClientRect();
        return {
          label: (btn.getAttribute("aria-label") ?? btn.textContent ?? "").trim(),
          width: Math.round(rect.width * 100) / 100,
          height: Math.round(rect.height * 100) / 100,
        };
      })
      .filter((entry) => entry.width < 44 || entry.height < 44);
    return {
      fleetBelowHandoff:
        swimlanes !== null &&
        section !== null &&
        swimlanes.getBoundingClientRect().bottom <= section.getBoundingClientRect().top + 1,
      fasterMapExpanded:
        section?.querySelector('[data-node-id="faster-map"]')?.getAttribute("aria-expanded") ??
        null,
      darkModeExpanded:
        section?.querySelector('[data-node-id="dark-mode"]')?.getAttribute("aria-expanded") ??
        null,
      visibleNodeIds: section
        ? Array.from(
            section.querySelectorAll<HTMLElement>("[data-node-id]"),
            (el) => el.dataset.nodeId ?? "",
          )
        : [],
      currentNodeIds: section
        ? Array.from(
            section.querySelectorAll<HTMLElement>(
              'button[data-agent-tree-node][aria-current="true"]',
            ),
            (el) => el.getAttribute("data-agent-tree-node") ?? "",
          )
        : [],
      tabStopNodeIds: section
        ? Array.from(
            section.querySelectorAll<HTMLElement>(
              'button[data-agent-tree-node][tabindex="0"]',
            ),
            (el) => el.getAttribute("data-agent-tree-node") ?? "",
          )
        : [],
      fleetText: section?.textContent?.trim() ?? "",
      decisionPanelPresent:
        shadow.querySelector('[data-slot="handoff-decision-panel"]') !== null,
      activeTreeNode: active?.getAttribute("data-agent-tree-node") ?? null,
      focusVisible: Boolean(active?.matches(":focus-visible")),
      undersizedButtons,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      handoffState: win.__handoffPractice?.getState() ?? null,
    };
  });
}

async function readRelayDemoSnapshot(page: Page) {
  return page.evaluate(() => {
    const win = window as DemoWindow;
    const shadow = document.getElementById("handoff-practice-host")!.shadowRoot!;
    const swimlanes = shadow.querySelector<HTMLElement>(
      '[data-piece="handoff-swimlanes"]',
    );
    const receipt = shadow.querySelector<HTMLElement>(
      '[data-slot="approval-receipt"]',
    );
    const section = shadow.querySelector<HTMLElement>(
      '[data-slot="handoff-relay-section"]',
    );
    const fleet = shadow.querySelector<HTMLElement>(
      '[data-slot="fleet-practice-section"]',
    );
    const relay = section?.querySelector<HTMLElement>(
      '[data-piece="handoff-relay"]',
    );
    const decision = relay?.querySelector<HTMLElement>(
      '[data-slot="handoff-relay-decision"]',
    );
    const sendBackStage = relay?.querySelector<HTMLElement>(
      '[data-slot="handoff-relay-stage"][data-stage-kind="send-back"]',
    );
    const sendBackCarried = sendBackStage?.querySelector<HTMLElement>(
      '[data-slot="agent-handoff-carried-value"]',
    );
    const sendBackCarriedRect = sendBackCarried?.getBoundingClientRect() ?? null;
    const active = shadow.activeElement as HTMLElement | null;
    const activeRect = active?.getBoundingClientRect() ?? null;
    const regionNames = Array.from(
      shadow.querySelectorAll<HTMLElement>(
        'section[aria-label], section[aria-labelledby], [role="region"]',
      ),
    )
      .map((el) => {
        const ariaLabel = el.getAttribute("aria-label")?.trim();
        if (ariaLabel) return ariaLabel;
        const labelledBy = el.getAttribute("aria-labelledby")?.trim();
        if (!labelledBy) return "";
        return labelledBy
          .split(/\s+/)
          .map((id) => shadow.getElementById(id)?.textContent?.trim() ?? "")
          .filter(Boolean)
          .join(" ");
      })
      .filter((name) => name.length > 0);
    const visibleButtons = section
      ? Array.from(section.querySelectorAll<HTMLButtonElement>("button")).filter(
          (btn) => {
            if (btn.closest("[hidden]")) return false;
            const rect = btn.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          },
        )
      : [];
    const undersizedButtons = visibleButtons
      .map((btn) => {
        const rect = btn.getBoundingClientRect();
        return {
          label: (btn.getAttribute("aria-label") ?? btn.textContent ?? "").trim(),
          width: Math.round(rect.width * 100) / 100,
          height: Math.round(rect.height * 100) / 100,
        };
      })
      .filter((entry) => entry.width < 44 || entry.height < 44);

    return {
      relayBelowSwimlanes:
        swimlanes !== null &&
        section !== null &&
        swimlanes.getBoundingClientRect().bottom <=
          section.getBoundingClientRect().top + 1,
      relayBelowReceipt:
        receipt === null
          ? null
          : section !== null &&
            receipt.getBoundingClientRect().bottom <=
              section.getBoundingClientRect().top + 1,
      fleetBelowRelay:
        section !== null &&
        fleet !== null &&
        section.getBoundingClientRect().bottom <=
          fleet.getBoundingClientRect().top + 1,
      stageCount:
        relay?.querySelectorAll('[data-slot="handoff-relay-stage"]').length ?? 0,
      stageKinds: relay
        ? Array.from(
            relay.querySelectorAll<HTMLElement>(
              '[data-slot="handoff-relay-stage"]',
            ),
            (el) => el.getAttribute("data-stage-kind") ?? "",
          )
        : [],
      progress:
        relay
          ?.querySelector('[data-slot="handoff-relay-progress"]')
          ?.textContent?.trim() ?? null,
      announcement:
        relay
          ?.querySelector('[data-slot="handoff-relay-announcement"]')
          ?.textContent?.trim() ?? null,
      hasBriefSummary:
        relay?.querySelector('[data-slot="handoff-relay-brief-summary"]') !==
        null,
      sendBackExpanded:
        sendBackStage
          ?.querySelector("button[data-agent-handoff-trigger]")
          ?.getAttribute("aria-expanded") ?? null,
      sendBackReasonText: sendBackCarried?.textContent?.trim() ?? null,
      sendBackReasonVisible:
        sendBackCarriedRect !== null &&
        sendBackCarriedRect.width > 0 &&
        sendBackCarriedRect.height > 0,
      decisionPresent: decision !== null,
      decisionRegionName: decision?.getAttribute("aria-label") ?? null,
      regionNames,
      description:
        relay
          ?.querySelector(
            ':scope > [data-slot="card-header"] > [data-slot="card-description"]',
          )
          ?.textContent?.trim() ?? null,
      decisionStatus:
        decision
          ?.querySelector('[data-slot="handoff-relay-decision-status"]')
          ?.textContent?.trim() ?? null,
      decisionAction:
        decision
          ?.querySelector('[data-slot="handoff-relay-decision-action"]')
          ?.textContent?.trim() ?? null,
      decisionFile:
        decision
          ?.querySelector('[data-slot="handoff-relay-decision-file"]')
          ?.textContent?.trim() ?? null,
      decisionSummary:
        decision
          ?.querySelector('[data-slot="handoff-relay-decision-summary"]')
          ?.textContent?.trim() ?? null,
      decisionButtonCount: decision
        ? decision.querySelectorAll("button").length
        : 0,
      stepAriaDisabled:
        relay
          ?.querySelector("button[data-handoff-relay-step]")
          ?.getAttribute("aria-disabled") ?? null,
      playAriaDisabled:
        relay
          ?.querySelector("button[data-handoff-relay-play]")
          ?.getAttribute("aria-disabled") ?? null,
      resetAriaDisabled:
        relay
          ?.querySelector("button[data-handoff-relay-reset]")
          ?.getAttribute("aria-disabled") ?? null,
      playLabel:
        relay
          ?.querySelector("button[data-handoff-relay-play]")
          ?.textContent?.trim() ?? null,
      activeReset: Boolean(active?.matches("button[data-demo-reset]")),
      activeOnBody: document.activeElement === document.body,
      focusInView:
        activeRect !== null &&
        activeRect.height > 0 &&
        activeRect.top >= -1 &&
        activeRect.bottom <= window.innerHeight + 1,
      undersizedButtons,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      handoffState: win.__handoffPractice?.getState() ?? null,
    };
  });
}

async function readMetroMapDemoSnapshot(page: Page) {
  return page.evaluate(() => {
    const win = window as DemoWindow;
    const shadow = document.getElementById("handoff-practice-host")!.shadowRoot!;
    const swimlanes = shadow.querySelector<HTMLElement>('[data-piece="handoff-swimlanes"]');
    const section = shadow.querySelector<HTMLElement>('[data-slot="handoff-relay-section"]');
    const fleet = shadow.querySelector<HTMLElement>('[data-slot="fleet-practice-section"]');
    const relay = section?.querySelector<HTMLElement>('[data-piece="handoff-relay"]') ?? null;
    const metro = section?.querySelector<HTMLElement>('[data-piece="agent-metro-map"]') ?? null;
    const map = metro?.querySelector<HTMLElement>('[data-slot="metro-map"]') ?? null;
    const tracksSvg = metro?.querySelector<SVGSVGElement>('[data-slot="metro-tracks-svg"]') ?? null;
    const detail = metro?.querySelector<HTMLElement>('[data-slot="metro-detail"]') ?? null;
    const readBtn = (view: "relay" | "map") => {
      const btn = section?.querySelector<HTMLButtonElement>(`button[data-handoff-view-button="${view}"]`);
      return btn
        ? { slot: btn.getAttribute("data-slot"), variant: btn.getAttribute("data-variant"), pressed: btn.getAttribute("aria-pressed") }
        : null;
    };
    const active = shadow.activeElement as HTMLElement | null;
    const activeStyle = active ? getComputedStyle(active) : null;
    const regionNames = Array.from(
      shadow.querySelectorAll<HTMLElement>('section[aria-label], section[aria-labelledby], [role="region"]'),
    )
      .filter((el) => el.closest("[hidden]") === null)
      .map((el) => {
        const ariaLabel = el.getAttribute("aria-label")?.trim();
        if (ariaLabel) return ariaLabel;
        const labelledBy = el.getAttribute("aria-labelledby")?.trim();
        if (!labelledBy) return "";
        return labelledBy.split(/\s+/).map((id) => shadow.getElementById(id)?.textContent?.trim() ?? "").filter(Boolean).join(" ");
      })
      .filter((name) => name.length > 0);
    const undersizedButtons = section
      ? Array.from(section.querySelectorAll<HTMLButtonElement>("button"))
          .filter((btn) => {
            if (btn.closest("[hidden]")) return false;
            const rect = btn.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0;
          })
          .map((btn) => {
            const rect = btn.getBoundingClientRect();
            return {
              label: (btn.getAttribute("aria-label") ?? btn.textContent ?? "").trim(),
              width: Math.round(rect.width * 100) / 100,
              height: Math.round(rect.height * 100) / 100,
            };
          })
          .filter((entry) => entry.width < 44 || entry.height < 44)
      : [];
    const visibleDisplayCount = (selector: string) =>
      metro
        ? Array.from(metro.querySelectorAll<HTMLElement>(selector)).filter(
            (el) => getComputedStyle(el).display !== "none" && el.getBoundingClientRect().width > 0,
          ).length
        : 0;
    const relayWrapper = relay?.parentElement ?? null;
    const relayRect = relay?.getBoundingClientRect() ?? null;
    const relayHidden = Boolean(
      relay &&
        relay.closest("[hidden]") !== null &&
        getComputedStyle(relayWrapper ?? relay).display === "none" &&
        relayRect !== null &&
        relayRect.width === 0 &&
        relayRect.height === 0,
    );
    const relayVisible = Boolean(
      relay &&
        relay.closest("[hidden]") === null &&
        getComputedStyle(relay).display !== "none" &&
        relayRect !== null &&
        relayRect.width > 0 &&
        relayRect.height > 0,
    );
    return {
      handoffView: section?.getAttribute("data-handoff-view") ?? null,
      relayVisible,
      relayHidden,
      mapPresent: metro !== null,
      mapBelowSwimlanes: swimlanes !== null && section !== null && swimlanes.getBoundingClientRect().bottom <= section.getBoundingClientRect().top + 1,
      fleetBelowMap: section !== null && fleet !== null && section.getBoundingClientRect().bottom <= fleet.getBoundingClientRect().top + 1,
      relayBtn: readBtn("relay"),
      mapBtn: readBtn("map"),
      summary: metro?.querySelector('[data-slot="metro-summary"]')?.textContent?.trim() ?? null,
      mapDisplay: map ? getComputedStyle(map).display : null,
      tracksDisplay: tracksSvg ? getComputedStyle(tracksSvg).display : null,
      visibleLineLabels: metro
        ? Array.from(metro.querySelectorAll<HTMLElement>('[data-slot="metro-line"]'))
            .filter((el) => getComputedStyle(el).display !== "none")
            .map((el) => el.querySelector('[data-slot="metro-line-label"]')?.textContent?.trim() ?? "")
        : [],
      visibleDesktopStations: visibleDisplayCount('[data-slot="metro-station"]'),
      visiblePhoneStations: visibleDisplayCount('[data-slot="metro-phone-station"]'),
      interchange3Expanded: metro?.querySelector('button[data-metro-interchange="3"]')?.getAttribute("aria-expanded") ?? null,
      detailPresent: detail !== null,
      detailAction: detail?.querySelector('[data-slot="metro-detail-action"]')?.textContent?.trim() ?? null,
      detailReason: detail?.querySelector('[data-slot="metro-detail-reason"]')?.textContent?.trim() ?? null,
      detailTime: detail?.querySelector('[data-slot="metro-detail-time"]')?.textContent?.trim() ?? null,
      detailCost: detail?.querySelector('[data-slot="metro-detail-cost"]')?.textContent?.trim() ?? null,
      extraApprovalControls: section ? section.querySelectorAll("button[data-handoff-approve], button[data-handoff-decision]").length : 0,
      activeMapButton: Boolean(active?.matches('button[data-handoff-view-button="map"]')),
      activeInterchange3: Boolean(active?.matches('button[data-metro-interchange="3"]')),
      focusVisible: Boolean(active?.matches(":focus-visible")),
      focusOutline: activeStyle
        ? { style: activeStyle.outlineStyle, width: activeStyle.outlineWidth, color: activeStyle.outlineColor }
        : null,
      regionNames,
      undersizedButtons,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      handoffState: win.__handoffPractice?.getState() ?? null,
    };
  });
}

describe("handoff practice undo deadline and expiry focus", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "blocks late undo before the next tick and restores focus to Reset practice only when Undo is focused",
    async () => {
      const server = startDemoServer();
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      const host = page.locator("#handoff-practice-host");
      const approveByKeyboard = async () => {
        await host.locator("button[data-handoff-decision]").focus();
        await page.keyboard.press("Enter");
        await page.waitForFunction(() =>
          Boolean(
            document
              .getElementById("handoff-practice-host")
              ?.shadowRoot?.querySelector("button[data-handoff-approve]"),
          ),
        );
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction((expectedSec: number) => {
          const win = window as DemoWindow;
          const state = win.__handoffPractice?.getState();
          const shadow = document.getElementById("handoff-practice-host")?.shadowRoot;
          return Boolean(
            state?.approved &&
              state.undoRemainingSec === expectedSec &&
              shadow?.activeElement?.matches("button[data-demo-undo]"),
          );
        }, UNDO_WINDOW_SECONDS);
      };

      const resetByKeyboard = async () => {
        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const win = window as DemoWindow;
          const state = win.__handoffPractice?.getState();
          return Boolean(state && !state.approved && state.approvalCount === 0);
        });
      };

      try {
        const origin = `http://127.0.0.1:${server.port}`;
        const t0 = 1_700_000_000_000;
        await page.clock.install({ time: t0 });
        await page.goto(`${origin}/index.html`, { waitUntil: "load" });
        await page.waitForFunction(
          () => document.documentElement.dataset.handoffPracticeReady === "yes",
        );

        const pausedAt = (await page.evaluate(() => Date.now())) + 5_000;
        await page.clock.pauseAt(pausedAt);

        await approveByKeyboard();
        await page.clock.setSystemTime(pausedAt + UNDO_WINDOW_MS);
        const beforeLateUndo = await readDemoSnapshot(page);
        expect(beforeLateUndo.undoButtonPresent).toBe(true);
        expect(beforeLateUndo.activeUndo).toBe(true);

        await page.keyboard.press("Enter");
        await page.waitForFunction(() => {
          const win = window as DemoWindow;
          const shadow = document.getElementById("handoff-practice-host")?.shadowRoot;
          return Boolean(
            win.__handoffPractice?.getState().undoRemainingSec === 0 &&
              shadow?.activeElement?.matches("button[data-demo-reset]"),
          );
        });

        const afterLateUndo = await readDemoSnapshot(page);
        expect(afterLateUndo.state?.approved).toBe(true);
        expect(afterLateUndo.state?.approvalCount).toBe(1);
        expect(afterLateUndo.state?.undoRemainingSec).toBe(0);
        expect(afterLateUndo.state?.announcement).toContain(
          `Undo window (${UNDO_WINDOW_SECONDS} s) ended`,
        );
        expect(afterLateUndo.undoButtonPresent).toBe(false);
        expect(afterLateUndo.undoWindowText).toBe(
          `Undo window ended (${UNDO_WINDOW_SECONDS} s)`,
        );
        expect(afterLateUndo.activeReset).toBe(true);
        expect(afterLateUndo.focusVisible).toBe(true);
        expect(afterLateUndo.focusOutline).toEqual({
          style: "solid",
          width: "3px",
          color: "rgb(113, 113, 122)",
        });
        expect(afterLateUndo.focusInView).toBe(true);

        await resetByKeyboard();
        const afterKeyboardReset = await readDemoSnapshot(page);
        expect(afterKeyboardReset.activeReset).toBe(true);
        expect(afterKeyboardReset.focusVisible).toBe(true);
        expect(afterKeyboardReset.focusOutline).toEqual({
          style: "solid",
          width: "3px",
          color: "rgb(113, 113, 122)",
        });
        expect(afterKeyboardReset.focusInView).toBe(true);

        await approveByKeyboard();
        await page.clock.fastForward(UNDO_WINDOW_MS);
        await page.waitForFunction(() => {
          const win = window as DemoWindow;
          const shadow = document.getElementById("handoff-practice-host")?.shadowRoot;
          return Boolean(
            win.__handoffPractice?.getState().undoRemainingSec === 0 &&
              shadow?.activeElement?.matches("button[data-demo-reset]"),
          );
        });

        const afterFocusedExpiry = await readDemoSnapshot(page);
        expect(afterFocusedExpiry.state?.approved).toBe(true);
        expect(afterFocusedExpiry.state?.approvalCount).toBe(1);
        expect(afterFocusedExpiry.state?.undoRemainingSec).toBe(0);
        expect(afterFocusedExpiry.undoButtonPresent).toBe(false);
        expect(afterFocusedExpiry.activeReset).toBe(true);
        expect(afterFocusedExpiry.focusVisible).toBe(true);
        expect(afterFocusedExpiry.focusOutline).toEqual({
          style: "solid",
          width: "3px",
          color: "rgb(113, 113, 122)",
        });
        expect(afterFocusedExpiry.focusInView).toBe(true);

        await resetByKeyboard();
        await approveByKeyboard();
        await host.locator("button[data-demo-open-approval]").focus();
        await page.waitForFunction(() =>
          Boolean(
            document
              .getElementById("handoff-practice-host")
              ?.shadowRoot?.activeElement?.matches("button[data-demo-open-approval]"),
          ),
        );

        await page.clock.fastForward(UNDO_WINDOW_MS);
        await page.waitForFunction(() => {
          const win = window as DemoWindow;
          const shadow = document.getElementById("handoff-practice-host")?.shadowRoot;
          return Boolean(
            win.__handoffPractice?.getState().undoRemainingSec === 0 &&
              shadow?.querySelector("button[data-demo-undo]") === null,
          );
        });

        const afterUnfocusedExpiry = await readDemoSnapshot(page);
        expect(afterUnfocusedExpiry.state?.approved).toBe(true);
        expect(afterUnfocusedExpiry.state?.approvalCount).toBe(1);
        expect(afterUnfocusedExpiry.state?.undoRemainingSec).toBe(0);
        expect(afterUnfocusedExpiry.undoButtonPresent).toBe(false);
        expect(afterUnfocusedExpiry.activeOpenApproval).toBe(true);
        expect(afterUnfocusedExpiry.activeReset).toBe(false);

        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "switches between Faster map and Dark mode with keyboard and touch at phone and desktop",
    async () => {
      const server = startDemoServer();
      const origin = `http://127.0.0.1:${server.port}`;
      const viewports = [
        { width: 390, height: 844, hasTouch: true },
        { width: 1280, height: 900, hasTouch: false },
      ] as const;

      const waitForOpenRoot = (page: Page, openId: "faster-map" | "dark-mode") => {
        const closedId = openId === "faster-map" ? "dark-mode" : "faster-map";
        return page.waitForFunction(
          ({ open, closed }: { open: string; closed: string }) => {
            const section = document
              .getElementById("handoff-practice-host")
              ?.shadowRoot?.querySelector('[data-slot="fleet-practice-section"]');
            return Boolean(
              section?.querySelector(`[data-node-id="${open}"]`)?.getAttribute("aria-expanded") ===
                "true" &&
                section
                  ?.querySelector(`[data-node-id="${closed}"]`)
                  ?.getAttribute("aria-expanded") === "false",
            );
          },
          { open: openId, closed: closedId },
        );
      };

      try {
        for (const vp of viewports) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            hasTouch: vp.hasTouch,
          });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          try {
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () => document.documentElement.dataset.handoffPracticeReady === "yes",
            );

            const fleet = page
              .locator("#handoff-practice-host")
              .locator('[data-slot="fleet-practice-section"]');

            const initial = await readFleetDemoSnapshot(page);
            expect(initial.fleetBelowHandoff).toBe(true);
            expect(initial.fasterMapExpanded).toBe("true");
            expect(initial.darkModeExpanded).toBe("false");
            expect(initial.visibleNodeIds).toEqual([
              "faster-map",
              "t-11",
              "t-12",
              "dark-mode",
            ]);
            expect(initial.fleetText).not.toMatch(/\bT-14\b/i);
            expect(initial.undersizedButtons).toEqual([]);
            expect(initial.overflow).toBe(false);

            await activateControl(
              fleet.locator('button[data-agent-tree-node="dark-mode"]'),
              vp.hasTouch,
            );
            await waitForOpenRoot(page, "dark-mode");

            const afterPointerSwitch = await readFleetDemoSnapshot(page);
            expect(afterPointerSwitch.fasterMapExpanded).toBe("false");
            expect(afterPointerSwitch.darkModeExpanded).toBe("true");
            expect(afterPointerSwitch.visibleNodeIds).toEqual([
              "faster-map",
              "dark-mode",
              "t-13",
            ]);
            expect(afterPointerSwitch.fleetText).not.toMatch(/\bT-14\b/i);
            expect(afterPointerSwitch.undersizedButtons).toEqual([]);
            expect(afterPointerSwitch.overflow).toBe(false);

            await fleet.locator('button[data-agent-tree-node="dark-mode"]').focus();
            await page.keyboard.press("ArrowUp");
            await page.waitForFunction(
              () =>
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.activeElement?.getAttribute("data-agent-tree-node") ===
                "faster-map",
            );
            await page.keyboard.press("Enter");
            await waitForOpenRoot(page, "faster-map");

            const afterKeyboardSwitch = await readFleetDemoSnapshot(page);
            expect(afterKeyboardSwitch.fasterMapExpanded).toBe("true");
            expect(afterKeyboardSwitch.darkModeExpanded).toBe("false");
            expect(afterKeyboardSwitch.visibleNodeIds).toEqual([
              "faster-map",
              "t-11",
              "t-12",
              "dark-mode",
            ]);
            expect(afterKeyboardSwitch.activeTreeNode).toBe("faster-map");
            expect(afterKeyboardSwitch.focusVisible).toBe(true);
            expect(afterKeyboardSwitch.currentNodeIds).toEqual(["faster-map"]);
            expect(afterKeyboardSwitch.tabStopNodeIds).toEqual(["faster-map"]);
            expect(afterKeyboardSwitch.handoffState?.approved).toBe(false);
            expect(afterKeyboardSwitch.handoffState?.decisionOpen).toBe(false);
            expect(afterKeyboardSwitch.handoffState?.approvalCount).toBe(0);
            expect(afterKeyboardSwitch.undersizedButtons).toEqual([]);
            expect(afterKeyboardSwitch.overflow).toBe(false);

            await activateControl(
              fleet.locator('button[data-agent-tree-node="t-11"]'),
              vp.hasTouch,
            );
            await activateControl(
              fleet.locator('button[data-agent-tree-fold="dark-mode"]'),
              vp.hasTouch,
            );
            await waitForOpenRoot(page, "dark-mode");

            const afterWorkerChevron = await readFleetDemoSnapshot(page);
            expect(afterWorkerChevron.visibleNodeIds).toEqual([
              "faster-map",
              "dark-mode",
              "t-13",
            ]);
            expect(afterWorkerChevron.currentNodeIds).toEqual(["dark-mode"]);
            expect(afterWorkerChevron.tabStopNodeIds).toEqual(["dark-mode"]);

            await activateControl(
              fleet.locator('button[data-agent-tree-fold="faster-map"]'),
              vp.hasTouch,
            );
            await waitForOpenRoot(page, "faster-map");

            const afterRequestChevron = await readFleetDemoSnapshot(page);
            expect(afterRequestChevron.visibleNodeIds).toEqual([
              "faster-map",
              "t-11",
              "t-12",
              "dark-mode",
            ]);
            expect(afterRequestChevron.currentNodeIds).toEqual(["faster-map"]);
            expect(afterRequestChevron.tabStopNodeIds).toEqual(["faster-map"]);

            await fleet.locator('button[data-agent-tree-node="faster-map"]').focus();
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("ArrowDown");
            await page.keyboard.press("ArrowRight");
            await waitForOpenRoot(page, "dark-mode");

            const afterRequestArrowRight = await readFleetDemoSnapshot(page);
            expect(afterRequestArrowRight.visibleNodeIds).toEqual([
              "faster-map",
              "dark-mode",
              "t-13",
            ]);
            expect(afterRequestArrowRight.currentNodeIds).toEqual(["dark-mode"]);
            expect(afterRequestArrowRight.tabStopNodeIds).toEqual(["dark-mode"]);
            expect(afterRequestArrowRight.activeTreeNode).toBe("dark-mode");
            expect(afterRequestArrowRight.focusVisible).toBe(true);

            await activateControl(
              fleet.locator('button[data-agent-tree-node="t-13"]'),
              vp.hasTouch,
            );
            await fleet.locator('button[data-agent-tree-node="t-13"]').focus();
            await page.keyboard.press("ArrowUp");
            await page.keyboard.press("ArrowUp");
            await page.keyboard.press("ArrowRight");
            await waitForOpenRoot(page, "faster-map");

            const afterWorkerArrowRight = await readFleetDemoSnapshot(page);
            expect(afterWorkerArrowRight.visibleNodeIds).toEqual([
              "faster-map",
              "t-11",
              "t-12",
              "dark-mode",
            ]);
            expect(afterWorkerArrowRight.currentNodeIds).toEqual(["faster-map"]);
            expect(afterWorkerArrowRight.tabStopNodeIds).toEqual(["faster-map"]);
            expect(afterWorkerArrowRight.activeTreeNode).toBe("faster-map");
            expect(afterWorkerArrowRight.focusVisible).toBe(true);

            const host = page.locator("#handoff-practice-host");
            const relaySection = host.locator(
              '[data-slot="handoff-relay-section"]',
            );

            const relayInitial = await readRelayDemoSnapshot(page);
            expect(relayInitial.relayBelowSwimlanes).toBe(true);
            expect(relayInitial.fleetBelowRelay).toBe(true);
            expect(relayInitial.description).toBe(EXPECTED_RELAY_DESCRIPTION);
            expect(relayInitial.description).not.toContain(
              "Reduced motion is on",
            );
            expect(relayInitial.description).not.toContain(
              "shows all 6 stages immediately",
            );
            expect(relayInitial.stageCount).toBe(4);
            expect(relayInitial.stageKinds).toEqual([
              "brief",
              "handoff",
              "handoff",
              "send-back",
            ]);
            expect(relayInitial.progress).toBe("Stage 4 of 6");
            expect(relayInitial.announcement).toContain("V1 → B2");
            expect(relayInitial.announcement).toContain(
              "label still overlaps at 390 px",
            );
            expect(relayInitial.hasBriefSummary).toBe(false);
            expect(relayInitial.sendBackExpanded).toBe("true");
            expect(relayInitial.sendBackReasonText).toBe(
              "‘label still overlaps at 390 px’",
            );
            expect(relayInitial.sendBackReasonVisible).toBe(true);
            expect(relayInitial.decisionPresent).toBe(false);
            expect(relayInitial.playLabel).toBe("Play");
            expect(relayInitial.undersizedButtons).toEqual([]);
            expect(relayInitial.overflow).toBe(false);

            await activateControl(
              relaySection.locator("button[data-handoff-relay-step]"),
              vp.hasTouch,
            );
            await page.waitForFunction(
              () =>
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.querySelectorAll(
                    '[data-slot="handoff-relay-stage"]',
                  ).length === 5,
            );

            const afterRelayStep1 = await readRelayDemoSnapshot(page);
            expect(afterRelayStep1.stageCount).toBe(5);
            expect(afterRelayStep1.progress).toBe("Stage 5 of 6");
            expect(afterRelayStep1.stageKinds[4]).toBe("handoff");
            expect(afterRelayStep1.decisionPresent).toBe(false);
            expect(afterRelayStep1.overflow).toBe(false);

            await activateControl(
              relaySection.locator("button[data-handoff-relay-step]"),
              vp.hasTouch,
            );
            await page.waitForFunction(
              () =>
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.querySelectorAll(
                    '[data-slot="handoff-relay-stage"]',
                  ).length === 6,
            );

            const afterRelayStep2 = await readRelayDemoSnapshot(page);
            expect(afterRelayStep2.stageCount).toBe(6);
            expect(afterRelayStep2.progress).toBe("Stage 6 of 6");
            expect(afterRelayStep2.decisionPresent).toBe(true);
            expect(afterRelayStep2.decisionRegionName).toBe(
              "Replay decision: Waiting on you — Merge T-14 · map.js",
            );
            expect(
              await host
                .getByRole("region", {
                  name: "Replay decision: Waiting on you — Merge T-14 · map.js",
                  exact: true,
                })
                .count(),
            ).toBe(1);
            expect(new Set(afterRelayStep2.regionNames).size).toBe(
              afterRelayStep2.regionNames.length,
            );
            expect(afterRelayStep2.decisionStatus).toBe("Waiting on you");
            expect(afterRelayStep2.decisionAction).toBe("Merge T-14");
            expect(afterRelayStep2.decisionFile).toBe("map.js");
            expect(afterRelayStep2.decisionSummary).toContain(
              "Merge T-14 · map.js is ready after V2 passed at 6:58",
            );
            expect(afterRelayStep2.decisionButtonCount).toBe(0);
            expect(afterRelayStep2.stepAriaDisabled).toBe("true");
            expect(afterRelayStep2.playLabel).toBe("Replay");
            expect(afterRelayStep2.undersizedButtons).toEqual([]);
            expect(afterRelayStep2.overflow).toBe(false);

            await activateControl(
              host.locator("button[data-handoff-decision]"),
              vp.hasTouch,
            );
            await page.waitForFunction(() =>
              Boolean(
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.querySelector("button[data-handoff-approve]"),
              ),
            );
            expect(
              await host
                .getByRole("region", { name: "Pending approval", exact: true })
                .count(),
            ).toBe(1);
            expect(
              await host
                .getByRole("region", {
                  name: "Replay decision: Waiting on you — Merge T-14 · map.js",
                  exact: true,
                })
                .count(),
            ).toBe(1);
            await activateControl(
              host.locator("button[data-handoff-approve]"),
              vp.hasTouch,
            );
            await page.waitForFunction(() => {
              const win = window as DemoWindow;
              const shadow = document.getElementById(
                "handoff-practice-host",
              )?.shadowRoot;
              return Boolean(
                win.__handoffPractice?.getState().approved &&
                  shadow
                    ?.querySelector('[data-slot="handoff-relay-decision-status"]')
                    ?.textContent?.trim() === "Approved",
              );
            });

            const afterApprove = await readRelayDemoSnapshot(page);
            expect(afterApprove.relayBelowReceipt).toBe(true);
            expect(afterApprove.stageCount).toBe(6);
            expect(afterApprove.decisionStatus).toBe("Approved");
            expect(afterApprove.decisionRegionName).toBe(
              "Replay decision: Approved — Merge T-14 · map.js",
            );
            expect(
              await host
                .getByRole("region", { name: "Approved", exact: true })
                .count(),
            ).toBe(1);
            expect(
              await host
                .getByRole("region", {
                  name: "Replay decision: Approved — Merge T-14 · map.js",
                  exact: true,
                })
                .count(),
            ).toBe(1);
            expect(new Set(afterApprove.regionNames).size).toBe(
              afterApprove.regionNames.length,
            );
            expect(afterApprove.decisionSummary).toContain("Saved (practice)");
            expect(afterApprove.decisionButtonCount).toBe(0);
            expect(afterApprove.handoffState?.approved).toBe(true);
            expect(afterApprove.overflow).toBe(false);

            await activateControl(
              host.locator("button[data-demo-undo]"),
              vp.hasTouch,
            );
            await page.waitForFunction(() => {
              const win = window as DemoWindow;
              const shadow = document.getElementById(
                "handoff-practice-host",
              )?.shadowRoot;
              return Boolean(
                win.__handoffPractice?.getState().approved === false &&
                  shadow
                    ?.querySelector('[data-slot="handoff-relay-decision-status"]')
                    ?.textContent?.trim() === "Waiting on you",
              );
            });

            const afterUndo = await readRelayDemoSnapshot(page);
            expect(afterUndo.relayBelowReceipt).toBeNull();
            expect(afterUndo.stageCount).toBe(6);
            expect(afterUndo.decisionStatus).toBe("Waiting on you");
            expect(afterUndo.decisionRegionName).toBe(
              "Replay decision: Waiting on you — Merge T-14 · map.js",
            );
            expect(
              await host
                .getByRole("region", { name: "Approved", exact: true })
                .count(),
            ).toBe(0);
            expect(
              await host
                .getByRole("region", { name: "Pending approval", exact: true })
                .count(),
            ).toBe(1);
            expect(new Set(afterUndo.regionNames).size).toBe(
              afterUndo.regionNames.length,
            );
            expect(afterUndo.decisionSummary).toContain(
              "Merge T-14 · map.js is ready after V2 passed at 6:58",
            );
            expect(afterUndo.handoffState?.approved).toBe(false);

            await relaySection
              .locator("button[data-handoff-relay-play]")
              .focus();
            await page.waitForFunction(() =>
              Boolean(
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.activeElement?.matches(
                    "button[data-handoff-relay-play]",
                  ),
              ),
            );
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "handoff-practice-host",
              )!.shadowRoot!;
              const resetBtn = shadow.querySelector<HTMLButtonElement>(
                "button[data-demo-reset]",
              )!;
              const probe = {
                mousedownPrevented: false,
                relayFocusedAtClick: false,
              };
              (
                window as unknown as { __resetFocusProbe?: typeof probe }
              ).__resetFocusProbe = probe;
              resetBtn.addEventListener(
                "mousedown",
                (ev) => {
                  ev.preventDefault();
                  probe.mousedownPrevented = ev.defaultPrevented;
                },
                { capture: true, once: true },
              );
              resetBtn.addEventListener(
                "click",
                () => {
                  probe.relayFocusedAtClick = Boolean(
                    shadow.activeElement?.matches(
                      "button[data-handoff-relay-play]",
                    ),
                  );
                },
                { capture: true, once: true },
              );
            });
            await activateControl(
              host.locator("button[data-demo-reset]"),
              vp.hasTouch,
            );
            await page.waitForFunction(() => {
              const win = window as DemoWindow;
              const state = win.__handoffPractice?.getState();
              const shadow = document.getElementById(
                "handoff-practice-host",
              )?.shadowRoot;
              return Boolean(
                state &&
                  !state.approved &&
                  !state.decisionOpen &&
                  state.approvalCount === 0 &&
                  shadow?.querySelectorAll('[data-slot="handoff-relay-stage"]')
                    .length === 4 &&
                  shadow?.activeElement?.matches("button[data-demo-reset]"),
              );
            });

            const resetProbe = await page.evaluate(
              () =>
                (
                  window as unknown as {
                    __resetFocusProbe?: {
                      mousedownPrevented: boolean;
                      relayFocusedAtClick: boolean;
                    };
                  }
                ).__resetFocusProbe ?? null,
            );
            expect(resetProbe).toEqual({
              mousedownPrevented: true,
              relayFocusedAtClick: true,
            });

            const afterDemoReset = await readRelayDemoSnapshot(page);
            expect(afterDemoReset.stageCount).toBe(4);
            expect(afterDemoReset.progress).toBe("Stage 4 of 6");
            expect(afterDemoReset.sendBackExpanded).toBe("true");
            expect(afterDemoReset.sendBackReasonText).toBe(
              "‘label still overlaps at 390 px’",
            );
            expect(afterDemoReset.sendBackReasonVisible).toBe(true);
            expect(afterDemoReset.decisionPresent).toBe(false);
            expect(afterDemoReset.playLabel).toBe("Play");
            expect(afterDemoReset.activeReset).toBe(true);
            expect(afterDemoReset.activeOnBody).toBe(false);
            expect(afterDemoReset.focusInView).toBe(true);
            expect(afterDemoReset.handoffState?.approved).toBe(false);
            expect(afterDemoReset.handoffState?.decisionOpen).toBe(false);
            expect(afterDemoReset.handoffState?.approvalCount).toBe(0);
            expect(afterDemoReset.overflow).toBe(false);

            await page.keyboard.press("Tab");
            await page.waitForFunction(() =>
              Boolean(
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.activeElement?.matches(
                    "button[data-demo-open-approval]",
                  ),
              ),
            );
            const afterResetTab = await readDemoSnapshot(page);
            expect(afterResetTab.activeOpenApproval).toBe(true);
            expect(afterResetTab.focusVisible).toBe(true);
            expect(afterResetTab.focusOutline).toEqual({
              style: "solid",
              width: "3px",
              color: "rgb(113, 113, 122)",
            });

            await page.emulateMedia({ reducedMotion: "reduce" });
            await page.waitForFunction(() => {
              const relay = document
                .getElementById("handoff-practice-host")
                ?.shadowRoot?.querySelector('[data-piece="handoff-relay"]');
              return Boolean(
                relay?.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length === 6 &&
                  relay
                    ?.querySelector("button[data-handoff-relay-play]")
                    ?.textContent?.trim() === "Show all",
              );
            });

            await page.reload({ waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset.handoffPracticeReady === "yes",
            );

            const reducedRelay = await readRelayDemoSnapshot(page);
            expect(reducedRelay.stageCount).toBe(6);
            expect(reducedRelay.progress).toBe("Stage 6 of 6");
            expect(reducedRelay.decisionPresent).toBe(true);
            expect(reducedRelay.decisionRegionName).toBe(
              "Replay decision: Waiting on you — Merge T-14 · map.js",
            );
            expect(reducedRelay.playLabel).toBe("Show all");
            expect(reducedRelay.playAriaDisabled).toBe("true");
            expect(reducedRelay.stepAriaDisabled).toBe("true");
            expect(reducedRelay.resetAriaDisabled).toBeNull();
            expect(reducedRelay.announcement).toContain(
              "Reduced motion active: showing all 6 stages",
            );
            expect(reducedRelay.description).toBe(EXPECTED_RELAY_DESCRIPTION);
            expect(new Set(reducedRelay.regionNames).size).toBe(
              reducedRelay.regionNames.length,
            );
            expect(reducedRelay.overflow).toBe(false);

            await activateControl(
              relaySection.locator("button[data-handoff-relay-reset]"),
              vp.hasTouch,
            );
            await page.waitForFunction(
              () =>
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.querySelectorAll(
                    '[data-slot="handoff-relay-stage"]',
                  ).length === 1,
            );

            const afterReducedRelayReset = await readRelayDemoSnapshot(page);
            expect(afterReducedRelayReset.stageCount).toBe(1);
            expect(afterReducedRelayReset.stageKinds).toEqual(["brief"]);
            expect(afterReducedRelayReset.progress).toBe("Stage 1 of 6");
            expect(afterReducedRelayReset.decisionPresent).toBe(false);
            expect(afterReducedRelayReset.playLabel).toBe("Show all");
            expect(afterReducedRelayReset.playAriaDisabled).toBeNull();
            expect(afterReducedRelayReset.stepAriaDisabled).toBeNull();
            expect(afterReducedRelayReset.resetAriaDisabled).toBe("true");
            expect(afterReducedRelayReset.announcement).toContain(
              "Reset to Stage 1 of 6",
            );
            expect(afterReducedRelayReset.description).toBe(
              EXPECTED_RELAY_DESCRIPTION,
            );
            expect(afterReducedRelayReset.overflow).toBe(false);

            await activateControl(
              relaySection.locator("button[data-handoff-relay-play]"),
              vp.hasTouch,
            );
            await page.waitForFunction(
              () =>
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.querySelectorAll(
                    '[data-slot="handoff-relay-stage"]',
                  ).length === 6,
            );

            const afterReducedShowAll = await readRelayDemoSnapshot(page);
            expect(afterReducedShowAll.stageCount).toBe(6);
            expect(afterReducedShowAll.progress).toBe("Stage 6 of 6");
            expect(afterReducedShowAll.decisionPresent).toBe(true);
            expect(afterReducedShowAll.playLabel).toBe("Show all");
            expect(afterReducedShowAll.playAriaDisabled).toBe("true");
            expect(afterReducedShowAll.stepAriaDisabled).toBe("true");
            expect(afterReducedShowAll.resetAriaDisabled).toBeNull();
            expect(afterReducedShowAll.announcement).toContain(
              "Reduced motion active: showing all 6 stages",
            );
            expect(afterReducedShowAll.description).toBe(
              EXPECTED_RELAY_DESCRIPTION,
            );
            expect(afterReducedShowAll.overflow).toBe(false);

            await page.emulateMedia({ reducedMotion: "no-preference" });
            await page.waitForFunction(
              () =>
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.querySelector(
                    "button[data-handoff-relay-play]",
                  )
                  ?.textContent?.trim() === "Replay",
            );

            const afterReducedMotionOff = await readRelayDemoSnapshot(page);
            expect(afterReducedMotionOff.stageCount).toBe(6);
            expect(afterReducedMotionOff.progress).toBe("Stage 6 of 6");
            expect(afterReducedMotionOff.decisionPresent).toBe(true);
            expect(afterReducedMotionOff.decisionStatus).toBe("Waiting on you");
            expect(afterReducedMotionOff.playLabel).toBe("Replay");
            expect(afterReducedMotionOff.playAriaDisabled).toBeNull();
            expect(afterReducedMotionOff.stepAriaDisabled).toBe("true");
            expect(afterReducedMotionOff.resetAriaDisabled).toBeNull();
            expect(afterReducedMotionOff.announcement).toContain(
              "Stage 6 of 6",
            );
            expect(afterReducedMotionOff.announcement).toContain(
              "Waiting on you",
            );
            expect(afterReducedMotionOff.announcement).not.toContain(
              "Reduced motion active",
            );
            expect(afterReducedMotionOff.description).toBe(
              EXPECTED_RELAY_DESCRIPTION,
            );
            expect(afterReducedMotionOff.overflow).toBe(false);

            await relaySection
              .locator("button[data-handoff-relay-play]")
              .focus();
            await page.waitForFunction(() =>
              Boolean(
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.activeElement?.matches(
                    "button[data-handoff-relay-play]",
                  ),
              ),
            );
            await page.keyboard.press("Tab");
            await page.waitForFunction(() =>
              Boolean(
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.activeElement?.matches(
                    'button[data-handoff-relay-step][aria-disabled="true"]',
                  ),
              ),
            );
            const afterRelayDisabledTab = await readDemoSnapshot(page);
            expect(afterRelayDisabledTab.focusVisible).toBe(true);
            expect(afterRelayDisabledTab.focusOutline).toEqual({
              style: "solid",
              width: "3px",
              color: "rgb(0, 0, 0)",
            });
            await page.evaluate(() => {
              (window as DemoWindow).__handoffPractice?.reset();
            });
            await page.waitForFunction(() => {
              const win = window as DemoWindow;
              const state = win.__handoffPractice?.getState();
              const shadow = document.getElementById(
                "handoff-practice-host",
              )?.shadowRoot;
              return Boolean(
                state &&
                  !state.approved &&
                  !state.decisionOpen &&
                  state.approvalCount === 0 &&
                  shadow?.querySelectorAll('[data-slot="handoff-relay-stage"]')
                    .length === 4 &&
                  shadow?.activeElement?.matches("button[data-demo-reset]"),
              );
            });

            const afterExternalReset = await readRelayDemoSnapshot(page);
            expect(afterExternalReset.stageCount).toBe(4);
            expect(afterExternalReset.progress).toBe("Stage 4 of 6");
            expect(afterExternalReset.decisionPresent).toBe(false);
            expect(afterExternalReset.playLabel).toBe("Play");
            expect(afterExternalReset.sendBackExpanded).toBe("true");
            expect(afterExternalReset.activeReset).toBe(true);
            expect(afterExternalReset.activeOnBody).toBe(false);
            expect(afterExternalReset.focusInView).toBe(true);
            expect(afterExternalReset.description).toBe(
              EXPECTED_RELAY_DESCRIPTION,
            );
            expect(afterExternalReset.handoffState?.approved).toBe(false);
            expect(afterExternalReset.handoffState?.decisionOpen).toBe(false);
            expect(afterExternalReset.handoffState?.approvalCount).toBe(0);
            expect(afterExternalReset.overflow).toBe(false);

            await page.keyboard.press("Tab");
            await page.waitForFunction(() =>
              Boolean(
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.activeElement?.matches(
                    "button[data-demo-open-approval]",
                  ),
              ),
            );
            const afterExternalResetTab = await readDemoSnapshot(page);
            expect(afterExternalResetTab.activeOpenApproval).toBe(true);
            expect(afterExternalResetTab.focusVisible).toBe(true);

            const beforeMapSwitch = await readMetroMapDemoSnapshot(page);
            expect(beforeMapSwitch.handoffView).toBe("relay");
            expect(beforeMapSwitch.relayVisible).toBe(true);
            expect(beforeMapSwitch.relayHidden).toBe(false);
            expect(beforeMapSwitch.mapPresent).toBe(false);
            expect(beforeMapSwitch.relayBtn).toEqual({ slot: "button", variant: "default", pressed: "true" });
            expect(beforeMapSwitch.mapBtn).toEqual({ slot: "button", variant: "outline", pressed: "false" });
            expect(beforeMapSwitch.undersizedButtons).toEqual([]);

            await activateControl(relaySection.locator("button[data-handoff-relay-reset]"), vp.hasTouch);
            await page.waitForFunction(
              () =>
                document
                  .getElementById("handoff-practice-host")
                  ?.shadowRoot?.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length === 1,
            );

            await relaySection.locator('button[data-handoff-view-button="relay"]').focus();
            await page.keyboard.press("Tab");
            await page.waitForFunction(() =>
              Boolean(document.getElementById("handoff-practice-host")?.shadowRoot?.activeElement?.matches('button[data-handoff-view-button="map"]')),
            );
            const focusedMapSwitch = await readMetroMapDemoSnapshot(page);
            expect(focusedMapSwitch.activeMapButton).toBe(true);
            expect(focusedMapSwitch.focusVisible).toBe(true);
            expect(focusedMapSwitch.focusOutline).toEqual({ style: "solid", width: "3px", color: "rgb(113, 113, 122)" });

            await page.keyboard.press("Enter");
            await page.waitForFunction(() => {
              const section = document.getElementById("handoff-practice-host")?.shadowRoot?.querySelector('[data-slot="handoff-relay-section"]');
              const relay = section?.querySelector<HTMLElement>('[data-piece="handoff-relay"]');
              return Boolean(section?.querySelector('[data-piece="agent-metro-map"]') !== null && relay?.closest("[hidden]"));
            });

            const mapViewInitial = await readMetroMapDemoSnapshot(page);
            expect(mapViewInitial.handoffView).toBe("map");
            expect(mapViewInitial.relayVisible).toBe(false);
            expect(mapViewInitial.relayHidden).toBe(true);
            expect(
              await host.getByRole("group", { name: "T-14 handoff relay", exact: true }).count(),
            ).toBe(0);
            expect(
              await relaySection.getByRole("button", { name: /^(Play|Pause|Replay|Show all|Step|Reset)$/ }).count(),
            ).toBe(0);
            expect(mapViewInitial.mapPresent).toBe(true);
            expect(mapViewInitial.mapBelowSwimlanes).toBe(true);
            expect(mapViewInitial.fleetBelowMap).toBe(true);
            expect(mapViewInitial.relayBtn).toEqual({ slot: "button", variant: "outline", pressed: "false" });
            expect(mapViewInitial.mapBtn).toEqual({ slot: "button", variant: "default", pressed: "true" });
            expect(mapViewInitial.summary).toBe("5 runs · 4 interchanges · 1 send-back");
            expect(mapViewInitial.detailPresent).toBe(false);
            expect(mapViewInitial.interchange3Expanded).toBe("false");
            expect(mapViewInitial.extraApprovalControls).toBe(0);
            expect(mapViewInitial.undersizedButtons).toEqual([]);
            expect(mapViewInitial.overflow).toBe(false);
            expect(mapViewInitial.handoffState?.approved).toBe(false);
            expect(mapViewInitial.handoffState?.decisionOpen).toBe(false);
            expect(mapViewInitial.handoffState?.approvalCount).toBe(0);
            if (vp.width < 768) {
              expect(mapViewInitial.mapDisplay).toBe("flex");
              expect(mapViewInitial.tracksDisplay).toBe("none");
              expect(mapViewInitial.visiblePhoneStations).toBe(5);
              expect(mapViewInitial.visibleDesktopStations).toBe(0);
            } else {
              expect(mapViewInitial.mapDisplay).toBe("grid");
              expect(mapViewInitial.tracksDisplay).not.toBe("none");
              expect(mapViewInitial.visibleLineLabels).toEqual(["Researcher", "Builder", "Reviewer"]);
              expect(mapViewInitial.visibleDesktopStations).toBe(5);
              expect(mapViewInitial.visiblePhoneStations).toBe(0);
            }

            await activateControl(relaySection.locator('button[data-metro-interchange="3"]'), vp.hasTouch);
            await page.waitForFunction(() => Boolean(document.getElementById("handoff-practice-host")?.shadowRoot?.querySelector('[data-slot="metro-detail"]')));

            const afterInterchange3 = await readMetroMapDemoSnapshot(page);
            expect(afterInterchange3.interchange3Expanded).toBe("true");
            expect(afterInterchange3.detailPresent).toBe(true);
            expect(afterInterchange3.detailAction).toBe("Reviewer sent back");
            expect(afterInterchange3.detailReason).toBe("label still overlaps at 390 px");
            expect(afterInterchange3.detailTime).toBe("6:40 AM");
            expect(afterInterchange3.detailCost).toBe("$0.66");
            expect(new Set(afterInterchange3.regionNames).size).toBe(afterInterchange3.regionNames.length);
            expect(afterInterchange3.undersizedButtons).toEqual([]);
            expect(afterInterchange3.overflow).toBe(false);

            await relaySection.locator("button[data-metro-detail-close]").focus();
            await page.waitForFunction(() =>
              Boolean(document.getElementById("handoff-practice-host")?.shadowRoot?.activeElement?.matches("button[data-metro-detail-close]")),
            );
            await page.keyboard.press("Escape");
            await page.waitForFunction(() => {
              const shadow = document.getElementById("handoff-practice-host")?.shadowRoot;
              return Boolean(shadow?.querySelector('[data-slot="metro-detail"]') === null && shadow?.activeElement?.matches('button[data-metro-interchange="3"]'));
            });

            const afterMapEscape = await readMetroMapDemoSnapshot(page);
            expect(afterMapEscape.detailPresent).toBe(false);
            expect(afterMapEscape.interchange3Expanded).toBe("false");
            expect(afterMapEscape.activeInterchange3).toBe(true);
            expect(afterMapEscape.focusVisible).toBe(true);
            expect(afterMapEscape.focusOutline).toEqual({ style: "solid", width: "3px", color: "rgb(113, 113, 122)" });

            await page.keyboard.press("Enter");
            await page.waitForFunction(() => Boolean(document.getElementById("handoff-practice-host")?.shadowRoot?.querySelector('[data-slot="metro-detail"]')));

            await activateControl(relaySection.locator('button[data-handoff-view-button="relay"]'), vp.hasTouch);
            await page.waitForFunction(() => {
              const section = document.getElementById("handoff-practice-host")?.shadowRoot?.querySelector('[data-slot="handoff-relay-section"]');
              const relay = section?.querySelector<HTMLElement>('[data-piece="handoff-relay"]');
              return Boolean(
                relay &&
                  relay.closest("[hidden]") === null &&
                  section?.querySelector('[data-piece="agent-metro-map"]') === null,
              );
            });
            const afterBackToRelay = await readMetroMapDemoSnapshot(page);
            const afterBackToRelayState = await readRelayDemoSnapshot(page);
            expect(afterBackToRelay.handoffView).toBe("relay");
            expect(afterBackToRelay.relayVisible).toBe(true);
            expect(afterBackToRelay.relayHidden).toBe(false);
            expect(
              await host.getByRole("group", { name: "T-14 handoff relay", exact: true }).count(),
            ).toBe(1);
            expect(afterBackToRelay.mapPresent).toBe(false);
            expect(afterBackToRelay.relayBtn?.pressed).toBe("true");
            expect(afterBackToRelay.mapBtn?.pressed).toBe("false");
            expect(afterBackToRelayState.stageCount).toBe(1);
            expect(afterBackToRelayState.stageKinds).toEqual(["brief"]);
            expect(afterBackToRelayState.progress).toBe("Stage 1 of 6");
            expect(afterBackToRelayState.playLabel).toBe("Play");
            expect(afterBackToRelayState.resetAriaDisabled).toBe("true");
            expect(afterBackToRelayState.decisionPresent).toBe(false);

            await activateControl(relaySection.locator('button[data-handoff-view-button="map"]'), vp.hasTouch);
            await page.waitForFunction(() => Boolean(document.getElementById("handoff-practice-host")?.shadowRoot?.querySelector('[data-piece="agent-metro-map"]')));
            expect((await readMetroMapDemoSnapshot(page)).detailPresent).toBe(false);

            await activateControl(relaySection.locator('button[data-metro-interchange="3"]'), vp.hasTouch);
            await page.waitForFunction(() => Boolean(document.getElementById("handoff-practice-host")?.shadowRoot?.querySelector('[data-slot="metro-detail"]')));

            await activateControl(host.locator("button[data-demo-reset]"), vp.hasTouch);
            await page.waitForFunction(() => {
              const shadow = document.getElementById("handoff-practice-host")?.shadowRoot;
              const section = shadow?.querySelector('[data-slot="handoff-relay-section"]');
              const relay = section?.querySelector<HTMLElement>('[data-piece="handoff-relay"]');
              return Boolean(
                relay &&
                  relay.closest("[hidden]") === null &&
                  section?.querySelector('[data-piece="agent-metro-map"]') === null &&
                  section?.querySelectorAll('[data-slot="handoff-relay-stage"]').length === 4 &&
                  shadow?.activeElement?.matches("button[data-demo-reset]"),
              );
            });

            const afterMapReset = await readRelayDemoSnapshot(page);
            const afterMapResetSwitch = await readMetroMapDemoSnapshot(page);
            expect(afterMapResetSwitch.handoffView).toBe("relay");
            expect(afterMapResetSwitch.relayVisible).toBe(true);
            expect(afterMapResetSwitch.relayHidden).toBe(false);
            expect(afterMapResetSwitch.mapPresent).toBe(false);
            expect(afterMapResetSwitch.relayBtn).toEqual({ slot: "button", variant: "default", pressed: "true" });
            expect(afterMapResetSwitch.mapBtn).toEqual({ slot: "button", variant: "outline", pressed: "false" });
            expect(afterMapReset.stageCount).toBe(4);
            expect(afterMapReset.progress).toBe("Stage 4 of 6");
            expect(afterMapReset.activeReset).toBe(true);
            expect(afterMapReset.activeOnBody).toBe(false);
            expect(afterMapReset.focusInView).toBe(true);
            expect(afterMapReset.overflow).toBe(false);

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

  test(
    "keeps approval detail open and tree focus when pressing Escape on a fleet row",
    async () => {
      const server = startDemoServer();
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      try {
        await page.goto(`http://127.0.0.1:${server.port}/index.html`, {
          waitUntil: "load",
        });
        await page.waitForFunction(
          () => document.documentElement.dataset.handoffPracticeReady === "yes",
        );

        const host = page.locator("#handoff-practice-host");
        const fleet = host.locator('[data-slot="fleet-practice-section"]');

        await host.locator("button[data-handoff-decision]").click();
        await page.waitForFunction(() =>
          Boolean(
            document
              .getElementById("handoff-practice-host")
              ?.shadowRoot?.querySelector('[data-slot="handoff-decision-panel"]'),
          ),
        );

        await fleet.locator('button[data-agent-tree-node="faster-map"]').focus();
        await page.waitForFunction(
          () =>
            document
              .getElementById("handoff-practice-host")
              ?.shadowRoot?.activeElement?.getAttribute("data-agent-tree-node") ===
            "faster-map",
        );

        await page.keyboard.press("Escape");
        await page.evaluate(
          () => new Promise<void>((done) => requestAnimationFrame(() => done())),
        );

        const afterFleetEscape = await readFleetDemoSnapshot(page);
        expect(afterFleetEscape.handoffState?.decisionOpen).toBe(true);
        expect(afterFleetEscape.decisionPanelPresent).toBe(true);
        expect(afterFleetEscape.activeTreeNode).toBe("faster-map");
        expect(afterFleetEscape.visibleNodeIds).toEqual([
          "faster-map",
          "t-11",
          "t-12",
          "dark-mode",
        ]);
        expect(afterFleetEscape.fleetText).not.toMatch(/\bT-14\b/i);

        await host.locator("button[data-demo-open-approval]").focus();
        await page.waitForFunction(() =>
          Boolean(
            document
              .getElementById("handoff-practice-host")
              ?.shadowRoot?.activeElement?.matches("button[data-demo-open-approval]"),
          ),
        );
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => {
          const win = window as DemoWindow;
          const shadow = document.getElementById("handoff-practice-host")?.shadowRoot;
          return Boolean(
            win.__handoffPractice?.getState().decisionOpen === false &&
              shadow?.querySelector('[data-slot="handoff-decision-panel"]') === null &&
              shadow?.activeElement?.matches("button[data-handoff-decision]"),
          );
        });

        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    45_000,
  );
});
