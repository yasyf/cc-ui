import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import {
  buildPieceFixture,
  PIECE_VIEWPORTS,
  withPiecePage,
  type BuiltPieceFixture,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import {
  normalizeFleetExpandedIds,
  reconcileFleetExpandedIds,
  type AgentTreeNode,
} from "./index.tsx";

const DRIVE_FLEET_FIXTURE: AgentTreeNode[] = [
  {
    id: "faster-map",
    label: "Faster map",
    role: "Request",
    status: "running",
    runCount: 7,
    costLabel: "$4.90",
    summary: "3 tasks · T-11, T-12, T-14",
    children: [
      { id: "t-11", label: "T-11", role: "Tile cache", status: "done", runCount: 2, costLabel: "$1.20" },
      { id: "t-12", label: "T-12", role: "Route index", status: "running", runCount: 2, costLabel: "$1.30" },
      {
        id: "t-14",
        label: "T-14",
        role: "Label layout",
        status: "done",
        runCount: 3,
        costLabel: "$2.40",
        children: [
          { id: "t-14-r1", label: "T-14 run 1", status: "done", costLabel: "$1.10" },
          { id: "t-14-r2", label: "T-14 run 2", status: "done", costLabel: "$1.30" },
        ],
      },
    ],
  },
  {
    id: "dark-mode",
    label: "Dark mode",
    role: "Request",
    status: "waiting",
    runCount: 2,
    costLabel: "$1.40",
    summary: "1 task · T-13",
    children: [
      { id: "t-13", label: "T-13", role: "Theme tokens", status: "waiting", runCount: 2, costLabel: "$1.40" },
    ],
  },
];

const ALT_FLEET_FIXTURE: AgentTreeNode[] = [
  {
    id: "billing-export",
    label: "Billing export",
    role: "Request",
    status: "done",
    runCount: 3,
    costLabel: "$1.80",
    children: [
      { id: "b-1", label: "B-1", role: "CSV writer", status: "done", runCount: 3, costLabel: "$1.80" },
    ],
  },
  {
    id: "audit-log",
    label: "Audit log",
    role: "Request",
    status: "queued",
    children: [
      { id: "b-2", label: "B-2", role: "Retention rule", status: "queued" },
    ],
  },
];

describe("agent-fleet pure helpers", () => {
  test("keeps at most one top-level request open while preserving child expansion under its root", () => {
    expect(
      normalizeFleetExpandedIds(DRIVE_FLEET_FIXTURE, ["dark-mode", "faster-map"]),
    ).toEqual(["dark-mode"]);
    expect(
      normalizeFleetExpandedIds(DRIVE_FLEET_FIXTURE, ["t-11", "missing", "faster-map", "t-14"]),
    ).toEqual(["faster-map", "t-14"]);

    expect(
      reconcileFleetExpandedIds(DRIVE_FLEET_FIXTURE, ["dark-mode"], "faster-map", true),
    ).toEqual(["faster-map"]);
    expect(
      reconcileFleetExpandedIds(DRIVE_FLEET_FIXTURE, ["faster-map"], "t-14", true),
    ).toEqual(["faster-map", "t-14"]);
    expect(
      reconcileFleetExpandedIds(DRIVE_FLEET_FIXTURE, ["faster-map", "t-14"], "t-14", false),
    ).toEqual(["faster-map"]);
    expect(
      reconcileFleetExpandedIds(DRIVE_FLEET_FIXTURE, ["faster-map"], "faster-map", false),
    ).toEqual([]);
    expect(
      reconcileFleetExpandedIds(DRIVE_FLEET_FIXTURE, ["dark-mode"], "t-14", true),
    ).toEqual(["faster-map", "t-14"]);
  });
});

describe("agent-fleet browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-fleet",
      title: "AgentFleet interaction fixture",
      pieceDir: resolve(import.meta.dir, ".."),
      beforeId: "before-fleet",
      beforeLabel: "Before fleet",
      hostId: "fleet-host",
      afterId: "after-fleet",
      afterLabel: "After fleet",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { AgentFleet, type AgentTreeNode } from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_REQUESTS: AgentTreeNode[] = ${JSON.stringify(DRIVE_FLEET_FIXTURE)};
const host = document.getElementById("fleet-host")!;
const root = createRoot(host);

function renderFleet(
  requests: AgentTreeNode[],
  defaultOpenRequestId: string | null = "dark-mode",
  title = "Drive requests",
) {
  flushSync(() => {
    root.render(
      <AgentFleet
        key={title}
        title={title}
        requests={requests}
        defaultOpenRequestId={defaultOpenRequestId}
      />,
    );
  });
}

renderFleet(DEFAULT_REQUESTS, "dark-mode");
(window as unknown as {
  __agentFleetFixture: { renderFleet: typeof renderFleet };
}).__agentFleetFixture = { renderFleet };
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const phoneViewport = PIECE_VIEWPORTS[0]!;
  const desktopViewport = PIECE_VIEWPORTS[1]!;

  test(
    `taps Faster map to fold Dark mode, keeps root open on child expansion, and meets 44 px touch (${phoneViewport.name})`,
    async () => {
      await withPiecePage(fixture, phoneViewport, async (page) => {
        const readTouchAudit = () =>
          page.evaluate(() => {
            const host = document.getElementById("fleet-host")!;
            const card = host.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const visibleButtons = Array.from(
              host.querySelectorAll<HTMLButtonElement>("button"),
            ).filter((btn) => {
              const rect = btn.getBoundingClientRect();
              return rect.width > 0 && rect.height > 0;
            });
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
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              fasterMapExpanded: document
                .querySelector('[data-node-id="faster-map"]')
                ?.getAttribute("aria-expanded"),
              darkModeExpanded: document
                .querySelector('[data-node-id="dark-mode"]')
                ?.getAttribute("aria-expanded"),
              t11Present: document.querySelector('[data-node-id="t-11"]') !== null,
              t12Present: document.querySelector('[data-node-id="t-12"]') !== null,
              t14Present: document.querySelector('[data-node-id="t-14"]') !== null,
              t14RunPresent: document.querySelector('[data-node-id="t-14-r1"]') !== null,
              t13Present: document.querySelector('[data-node-id="t-13"]') !== null,
              visibleButtonCount: visibleButtons.length,
              undersizedButtons,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

        const initial = await readTouchAudit();
        expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
        expect(initial.cardRadius).toBeGreaterThan(0);
        expect(initial.cardShadow).not.toBe("none");
        expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
        expect(initial.fasterMapExpanded).toBe("false");
        expect(initial.darkModeExpanded).toBe("true");
        expect(initial.t13Present).toBe(true);
        expect(initial.t11Present).toBe(false);
        expect(initial.t12Present).toBe(false);
        expect(initial.t14Present).toBe(false);
        expect(initial.visibleButtonCount).toBeGreaterThanOrEqual(5);
        expect(initial.undersizedButtons).toEqual([]);
        expect(initial.overflow).toBe(false);

        await activateControl(
          page.locator('button[data-agent-tree-node="faster-map"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="faster-map"]')?.getAttribute("aria-expanded") ===
              "true" &&
            document.querySelector('[data-node-id="dark-mode"]')?.getAttribute("aria-expanded") ===
              "false",
        );

        const afterTapFasterMap = await readTouchAudit();
        expect(afterTapFasterMap.fasterMapExpanded).toBe("true");
        expect(afterTapFasterMap.darkModeExpanded).toBe("false");
        expect(afterTapFasterMap.t11Present).toBe(true);
        expect(afterTapFasterMap.t12Present).toBe(true);
        expect(afterTapFasterMap.t14Present).toBe(true);
        expect(afterTapFasterMap.t14RunPresent).toBe(false);
        expect(afterTapFasterMap.t13Present).toBe(false);
        expect(afterTapFasterMap.undersizedButtons).toEqual([]);
        expect(afterTapFasterMap.overflow).toBe(false);

        await activateControl(
          page.locator('button[data-agent-tree-fold="t-14"]'),
          true,
        );
        await page.waitForFunction(
          () => document.querySelector('[data-node-id="t-14-r1"]') !== null,
        );

        const afterExpandChild = await readTouchAudit();
        expect(afterExpandChild.fasterMapExpanded).toBe("true");
        expect(afterExpandChild.darkModeExpanded).toBe("false");
        expect(afterExpandChild.t11Present).toBe(true);
        expect(afterExpandChild.t12Present).toBe(true);
        expect(afterExpandChild.t14Present).toBe(true);
        expect(afterExpandChild.t14RunPresent).toBe(true);
        expect(afterExpandChild.t13Present).toBe(false);
        expect(afterExpandChild.undersizedButtons).toEqual([]);
        expect(afterExpandChild.overflow).toBe(false);
      });
    },
    25_000,
  );

  test(
    `opens Faster map with Tab+Enter, preserves root on child expansion, and folds focused root with Left (${desktopViewport.name})`,
    async () => {
      await withPiecePage(fixture, desktopViewport, async (page) => {
        const initial = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>('[data-slot="card"]')!;
          const cardStyle = getComputedStyle(card);
          const fasterMapBtn = document.querySelector<HTMLButtonElement>(
            'button[data-agent-tree-node="faster-map"]',
          )!;
          return {
            cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
            cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
            cardShadow: cardStyle.boxShadow,
            cardBg: cardStyle.backgroundColor,
            fasterMapUnfocusedShadow: getComputedStyle(fasterMapBtn).boxShadow,
            fasterMapExpanded: document
              .querySelector('[data-node-id="faster-map"]')
              ?.getAttribute("aria-expanded"),
            darkModeExpanded: document
              .querySelector('[data-node-id="dark-mode"]')
              ?.getAttribute("aria-expanded"),
            t11Present: document.querySelector('[data-node-id="t-11"]') !== null,
            t12Present: document.querySelector('[data-node-id="t-12"]') !== null,
            t14Present: document.querySelector('[data-node-id="t-14"]') !== null,
            t13Present: document.querySelector('[data-node-id="t-13"]') !== null,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
        expect(initial.cardRadius).toBeGreaterThan(0);
        expect(initial.cardShadow).not.toBe("none");
        expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
        expect(initial.fasterMapExpanded).toBe("false");
        expect(initial.darkModeExpanded).toBe("true");
        expect(initial.t13Present).toBe(true);
        expect(initial.t11Present).toBe(false);
        expect(initial.t12Present).toBe(false);
        expect(initial.t14Present).toBe(false);
        expect(initial.overflow).toBe(false);

        await page.locator("#before-fleet").focus();
        await page.keyboard.press("Tab");
        await page.waitForFunction((unfocusedShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-agent-tree-node="faster-map"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== unfocusedShadow,
          );
        }, initial.fasterMapUnfocusedShadow);

        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="faster-map"]')?.getAttribute("aria-expanded") ===
              "true" &&
            document.querySelector('[data-node-id="dark-mode"]')?.getAttribute("aria-expanded") ===
              "false",
        );

        const afterEnter = await page.evaluate((unfocusedShadow: string) => {
          const active = document.activeElement as HTMLButtonElement | null;
          return {
            activeNode: active?.getAttribute("data-agent-tree-node") ?? null,
            focusVisible: active?.matches(":focus-visible") ?? false,
            focusShadowChanged: active
              ? getComputedStyle(active).boxShadow !== unfocusedShadow
              : false,
            fasterMapExpanded: document
              .querySelector('[data-node-id="faster-map"]')
              ?.getAttribute("aria-expanded"),
            darkModeExpanded: document
              .querySelector('[data-node-id="dark-mode"]')
              ?.getAttribute("aria-expanded"),
            t11Present: document.querySelector('[data-node-id="t-11"]') !== null,
            t12Present: document.querySelector('[data-node-id="t-12"]') !== null,
            t14Present: document.querySelector('[data-node-id="t-14"]') !== null,
            t13Present: document.querySelector('[data-node-id="t-13"]') !== null,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        }, initial.fasterMapUnfocusedShadow);

        expect(afterEnter.activeNode).toBe("faster-map");
        expect(afterEnter.focusVisible).toBe(true);
        expect(afterEnter.focusShadowChanged).toBe(true);
        expect(afterEnter.fasterMapExpanded).toBe("true");
        expect(afterEnter.darkModeExpanded).toBe("false");
        expect(afterEnter.t11Present).toBe(true);
        expect(afterEnter.t12Present).toBe(true);
        expect(afterEnter.t14Present).toBe(true);
        expect(afterEnter.t13Present).toBe(false);
        expect(afterEnter.overflow).toBe(false);

        // Move to child T-14 and expand it with ArrowRight: Faster map must stay open
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        expect(
          await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
        ).toBe("t-14");

        await page.keyboard.press("ArrowRight");
        await page.waitForFunction(
          () => document.querySelector('[data-node-id="t-14-r1"]') !== null,
        );

        const afterChildExpand = await page.evaluate(() => ({
          fasterMapExpanded: document
            .querySelector('[data-node-id="faster-map"]')
            ?.getAttribute("aria-expanded"),
          t14Expanded: document
            .querySelector('[data-node-id="t-14"]')
            ?.getAttribute("aria-expanded"),
          darkModeExpanded: document
            .querySelector('[data-node-id="dark-mode"]')
            ?.getAttribute("aria-expanded"),
          t11Present: document.querySelector('[data-node-id="t-11"]') !== null,
          t14RunPresent: document.querySelector('[data-node-id="t-14-r1"]') !== null,
          t13Present: document.querySelector('[data-node-id="t-13"]') !== null,
        }));
        expect(afterChildExpand.fasterMapExpanded).toBe("true");
        expect(afterChildExpand.t14Expanded).toBe("true");
        expect(afterChildExpand.darkModeExpanded).toBe("false");
        expect(afterChildExpand.t11Present).toBe(true);
        expect(afterChildExpand.t14RunPresent).toBe(true);
        expect(afterChildExpand.t13Present).toBe(false);

        // Fold T-14 with ArrowLeft, move focus back to Faster map with ArrowLeft, then fold Faster map with ArrowLeft
        await page.keyboard.press("ArrowLeft");
        await page.waitForFunction(
          () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
        );

        await page.keyboard.press("ArrowLeft");
        expect(
          await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
        ).toBe("faster-map");

        await page.keyboard.press("ArrowLeft");
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="faster-map"]')?.getAttribute("aria-expanded") ===
            "false",
        );

        const afterLeftRoot = await page.evaluate((unfocusedShadow: string) => {
          const active = document.activeElement as HTMLButtonElement | null;
          return {
            activeNode: active?.getAttribute("data-agent-tree-node") ?? null,
            focusVisible: active?.matches(":focus-visible") ?? false,
            focusShadowChanged: active
              ? getComputedStyle(active).boxShadow !== unfocusedShadow
              : false,
            fasterMapExpanded: document
              .querySelector('[data-node-id="faster-map"]')
              ?.getAttribute("aria-expanded"),
            darkModeExpanded: document
              .querySelector('[data-node-id="dark-mode"]')
              ?.getAttribute("aria-expanded"),
            t11Present: document.querySelector('[data-node-id="t-11"]') !== null,
            t12Present: document.querySelector('[data-node-id="t-12"]') !== null,
            t14Present: document.querySelector('[data-node-id="t-14"]') !== null,
            t13Present: document.querySelector('[data-node-id="t-13"]') !== null,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        }, initial.fasterMapUnfocusedShadow);

        expect(afterLeftRoot.activeNode).toBe("faster-map");
        expect(afterLeftRoot.focusVisible).toBe(true);
        expect(afterLeftRoot.focusShadowChanged).toBe(true);
        expect(afterLeftRoot.fasterMapExpanded).toBe("false");
        expect(afterLeftRoot.darkModeExpanded).toBe("false");
        expect(afterLeftRoot.t11Present).toBe(false);
        expect(afterLeftRoot.t12Present).toBe(false);
        expect(afterLeftRoot.t14Present).toBe(false);
        expect(afterLeftRoot.t13Present).toBe(false);
        expect(afterLeftRoot.overflow).toBe(false);

        const swappedText = await page.evaluate((altRequests: AgentTreeNode[]) => {
          const fx = (window as unknown as {
            __agentFleetFixture: {
              renderFleet: (
                requests: AgentTreeNode[],
                defaultOpenRequestId?: string | null,
                title?: string,
              ) => void;
            };
          }).__agentFleetFixture;
          fx.renderFleet(altRequests, "billing-export", "Other drive");
          return document.getElementById("fleet-host")?.textContent ?? "";
        }, ALT_FLEET_FIXTURE);

        expect(swappedText).toContain("Billing export");
        expect(swappedText).toContain("B-1");
        expect(swappedText).toContain("Audit log");
        expect(swappedText).not.toContain("B-2");
        expect(swappedText).not.toContain("Faster map");
        expect(swappedText).not.toContain("Dark mode");
        expect(swappedText).not.toContain("T-13");
      });
    },
    25_000,
  );
});
