import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Page } from "playwright-core";
import {
  buildPieceFixture,
  PIECE_VIEWPORTS,
  withPiecePage,
  type BuiltPieceFixture,
} from "../../../test/agent-piece-fixture.ts";
import { getAgentPiecesAssets } from "../../../test/agent-pieces-test-support.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import type { AgentTreeNode } from "./index.tsx";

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

const DUPLICATE_ROOT_FIXTURE: AgentTreeNode[] = [
  {
    id: "dup-request",
    label: "Duplicate alpha",
    role: "Request",
    status: "running",
    children: [{ id: "alpha-1", label: "Alpha task", status: "done" }],
  },
  {
    id: "dup-request",
    label: "Duplicate beta",
    role: "Request",
    status: "waiting",
    children: [{ id: "beta-1", label: "Beta task", status: "waiting" }],
  },
];

const PROMOTED_CHILD_FIXTURE: AgentTreeNode[] = [
  {
    id: "faster-map",
    label: "Faster map",
    role: "Request",
    status: "running",
    children: [
      { id: "t-11", label: "T-11", role: "Tile cache", status: "done" },
      { id: "t-12", label: "T-12", role: "Route index", status: "running" },
    ],
  },
  {
    id: "t-14",
    label: "T-14",
    role: "Label layout",
    status: "done",
    children: [
      { id: "t-14-r1", label: "T-14 run 1", status: "done" },
      { id: "t-14-r2", label: "T-14 run 2", status: "done" },
    ],
  },
];

interface FleetRenderOptions {
  mountKey?: string;
  requests: AgentTreeNode[];
  defaultOpenRequestId?: string | null;
  trackCallbacks?: boolean;
}

interface FleetEventsSnapshot {
  selectedEvents: { id: string; label: string; sameRef: boolean }[];
  expandedEvents: { expandedIds: string[]; changedId: string; expanded: boolean }[];
  metaEvents: { id: string; sameRef: boolean }[];
}

interface FleetHarnessApi {
  renderFleet: (opts: FleetRenderOptions) => void;
  resetEvents: () => void;
  readEvents: () => FleetEventsSnapshot;
}

function readRootExpansion(page: Page) {
  return page.evaluate(() => {
    const roots = Array.from(
      document.querySelectorAll<HTMLElement>('#fleet-host [role="tree"] > li[role="treeitem"]'),
    );
    return {
      roots: roots.map((el) => ({
        label: el.querySelector('[data-slot="agent-tree-label"]')?.textContent?.trim() ?? "",
        expanded: el.getAttribute("aria-expanded"),
      })),
      openRootCount: roots.filter((el) => el.getAttribute("aria-expanded") === "true").length,
      visibleLabels: Array.from(
        document.querySelectorAll<HTMLElement>('#fleet-host [data-slot="agent-tree-label"]'),
        (el) => el.textContent?.trim() ?? "",
      ),
    };
  });
}

function readFleetEvents(page: Page): Promise<FleetEventsSnapshot> {
  return page.evaluate(() =>
    (window as unknown as { __agentFleetFixture: FleetHarnessApi }).__agentFleetFixture.readEvents(),
  );
}

function readFleetState(page: Page) {
  return page.evaluate(() => {
    const host = document.getElementById("fleet-host")!;
    const visibleButtons = Array.from(host.querySelectorAll<HTMLButtonElement>("button")).filter(
      (btn) => {
        const rect = btn.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      },
    );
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
      fasterMapExpanded: document
        .querySelector('[data-node-id="faster-map"]')
        ?.getAttribute("aria-expanded"),
      darkModeExpanded: document
        .querySelector('[data-node-id="dark-mode"]')
        ?.getAttribute("aria-expanded"),
      t14Expanded: document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded"),
      visibleNodeIds: Array.from(
        host.querySelectorAll<HTMLElement>("[data-node-id]"),
        (el) => el.dataset.nodeId ?? "",
      ),
      visibleButtonCount: visibleButtons.length,
      undersizedButtons,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    };
  });
}

function readSiblingAlignment(page: Page) {
  return page.evaluate(() => {
    const rectOf = (selector: string) =>
      document.querySelector<HTMLElement>(selector)!.getBoundingClientRect();
    const t11Spacer = rectOf(
      '[data-node-id="t-11"] > [data-slot="agent-tree-row"] > span[aria-hidden="true"]',
    );
    const t12Spacer = rectOf(
      '[data-node-id="t-12"] > [data-slot="agent-tree-row"] > span[aria-hidden="true"]',
    );
    const t14Fold = rectOf('button[data-agent-tree-fold="t-14"]');
    return {
      t11SpacerWidth: t11Spacer.width,
      t11SpacerHeight: t11Spacer.height,
      t12SpacerWidth: t12Spacer.width,
      t12SpacerHeight: t12Spacer.height,
      t14FoldWidth: t14Fold.width,
      t14FoldHeight: t14Fold.height,
      t11LabelLeft: rectOf('button[data-agent-tree-node="t-11"] [data-slot="agent-tree-label"]').left,
      t12LabelLeft: rectOf('button[data-agent-tree-node="t-12"] [data-slot="agent-tree-label"]').left,
      t14LabelLeft: rectOf('button[data-agent-tree-node="t-14"] [data-slot="agent-tree-label"]').left,
    };
  });
}

async function expectAligned44pxSiblings(page: Page) {
  const alignment = await readSiblingAlignment(page);
  expect(alignment.t11SpacerWidth).toBeCloseTo(44, 1);
  expect(alignment.t11SpacerHeight).toBeCloseTo(44, 1);
  expect(alignment.t12SpacerWidth).toBeCloseTo(44, 1);
  expect(alignment.t12SpacerHeight).toBeCloseTo(44, 1);
  expect(alignment.t14FoldWidth).toBeCloseTo(44, 1);
  expect(alignment.t14FoldHeight).toBeCloseTo(44, 1);
  expect(Math.abs(alignment.t11LabelLeft - alignment.t14LabelLeft)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(alignment.t12LabelLeft - alignment.t14LabelLeft)).toBeLessThanOrEqual(0.5);
}

describe("agent-fleet browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const [built, harnessAssets] = await Promise.all([
      buildPieceFixture({
        name: "agent-fleet",
        title: "AgentFleet interaction fixture",
        pieceDir: import.meta.dir,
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
const root = createRoot(document.getElementById("fleet-host")!);

let currentRequests: AgentTreeNode[] = DEFAULT_REQUESTS;
let selectedEvents: { id: string; label: string; sameRef: boolean }[] = [];
let expandedEvents: { expandedIds: string[]; changedId: string; expanded: boolean }[] = [];
let metaEvents: { id: string; sameRef: boolean }[] = [];

function containsRef(nodes: readonly AgentTreeNode[], target: AgentTreeNode): boolean {
  for (const node of nodes) {
    if (node === target) return true;
    if (node.children && containsRef(node.children, target)) return true;
  }
  return false;
}

function renderFleet(opts: {
  mountKey?: string;
  requests: AgentTreeNode[];
  defaultOpenRequestId?: string | null;
  trackCallbacks?: boolean;
}) {
  currentRequests = opts.requests;
  flushSync(() => {
    root.render(
      <AgentFleet
        key={opts.mountKey ?? "default"}
        title="Drive requests"
        requests={opts.requests}
        defaultOpenRequestId={opts.defaultOpenRequestId}
        onSelect={
          opts.trackCallbacks
            ? (node) => {
                selectedEvents.push({
                  id: node.id,
                  label: node.label,
                  sameRef: containsRef(currentRequests, node),
                });
              }
            : undefined
        }
        onExpandedChange={
          opts.trackCallbacks
            ? (expandedIds, changedId, expanded) => {
                expandedEvents.push({ expandedIds: [...expandedIds], changedId, expanded });
              }
            : undefined
        }
        renderNodeMeta={
          opts.trackCallbacks
            ? (node) => {
                metaEvents.push({ id: node.id, sameRef: containsRef(currentRequests, node) });
                return null;
              }
            : undefined
        }
      />,
    );
  });
}

function resetEvents() {
  selectedEvents = [];
  expandedEvents = [];
  metaEvents = [];
}

function readEvents() {
  return { selectedEvents, expandedEvents, metaEvents };
}

renderFleet({ requests: DEFAULT_REQUESTS, defaultOpenRequestId: "dark-mode" });
(window as unknown as {
  __agentFleetFixture: {
    renderFleet: typeof renderFleet;
    resetEvents: typeof resetEvents;
    readEvents: typeof readEvents;
  };
}).__agentFleetFixture = { renderFleet, resetEvents, readEvents };
document.documentElement.dataset.fixtureReady = "yes";
`,
      }),
      getAgentPiecesAssets(),
    ]);
    fixture = { ...built, css: harnessAssets.css };
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const phoneViewport = PIECE_VIEWPORTS[0]!;
  const desktopViewport = PIECE_VIEWPORTS[1]!;

  test(
    `taps Faster map to fold Dark mode, aligns 44 px sibling labels, and expands T-14 without closing parent (${phoneViewport.name})`,
    async () => {
      await withPiecePage(fixture, phoneViewport, async (page) => {
        const initial = await readFleetState(page);
        expect(initial.fasterMapExpanded).toBe("false");
        expect(initial.darkModeExpanded).toBe("true");
        expect(initial.visibleNodeIds).toEqual(["faster-map", "dark-mode", "t-13"]);
        expect(initial.visibleButtonCount).toBeGreaterThanOrEqual(5);
        expect(initial.undersizedButtons).toEqual([]);
        expect(initial.overflow).toBe(false);

        await activateControl(page.locator('button[data-agent-tree-node="faster-map"]'), true);
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="faster-map"]')?.getAttribute("aria-expanded") ===
              "true" &&
            document.querySelector('[data-node-id="dark-mode"]')?.getAttribute("aria-expanded") ===
              "false",
        );

        const afterTapFasterMap = await readFleetState(page);
        expect(afterTapFasterMap.fasterMapExpanded).toBe("true");
        expect(afterTapFasterMap.darkModeExpanded).toBe("false");
        expect(afterTapFasterMap.visibleNodeIds).toEqual([
          "faster-map",
          "t-11",
          "t-12",
          "t-14",
          "dark-mode",
        ]);
        expect(afterTapFasterMap.undersizedButtons).toEqual([]);
        expect(afterTapFasterMap.overflow).toBe(false);
        await expectAligned44pxSiblings(page);

        await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), true);
        await page.waitForFunction(
          () => document.querySelector('[data-node-id="t-14-r1"]') !== null,
        );

        const afterExpandChild = await readFleetState(page);
        expect(afterExpandChild.fasterMapExpanded).toBe("true");
        expect(afterExpandChild.t14Expanded).toBe("true");
        expect(afterExpandChild.darkModeExpanded).toBe("false");
        expect(afterExpandChild.visibleNodeIds).toEqual([
          "faster-map",
          "t-11",
          "t-12",
          "t-14",
          "t-14-r1",
          "t-14-r2",
          "dark-mode",
        ]);
        expect(afterExpandChild.undersizedButtons).toEqual([]);
        expect(afterExpandChild.overflow).toBe(false);
      });
    },
    25_000,
  );

  test(
    `opens Faster map with Tab+Enter, aligns sibling labels, keeps parent open on T-14 expand, and folds with Left (${desktopViewport.name})`,
    async () => {
      await withPiecePage(fixture, desktopViewport, async (page) => {
        const initial = await readFleetState(page);
        expect(initial.fasterMapExpanded).toBe("false");
        expect(initial.darkModeExpanded).toBe("true");
        expect(initial.visibleNodeIds).toEqual(["faster-map", "dark-mode", "t-13"]);
        expect(initial.undersizedButtons).toEqual([]);
        expect(initial.overflow).toBe(false);

        const unfocusedShadow = await page.evaluate(
          () =>
            getComputedStyle(
              document.querySelector<HTMLButtonElement>(
                'button[data-agent-tree-node="faster-map"]',
              )!,
            ).boxShadow,
        );

        await page.locator("#before-fleet").focus();
        await page.keyboard.press("Tab");
        await page.waitForFunction((shadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-agent-tree-node="faster-map"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== shadow,
          );
        }, unfocusedShadow);

        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="faster-map"]')?.getAttribute("aria-expanded") ===
              "true" &&
            document.querySelector('[data-node-id="dark-mode"]')?.getAttribute("aria-expanded") ===
              "false",
        );

        const afterEnter = await readFleetState(page);
        const focusAfterEnter = await page.evaluate((shadow: string) => {
          const active = document.activeElement as HTMLButtonElement | null;
          return {
            activeNode: active?.getAttribute("data-agent-tree-node") ?? null,
            focusVisible: active?.matches(":focus-visible") ?? false,
            focusShadowChanged: active ? getComputedStyle(active).boxShadow !== shadow : false,
          };
        }, unfocusedShadow);
        expect(focusAfterEnter).toEqual({
          activeNode: "faster-map",
          focusVisible: true,
          focusShadowChanged: true,
        });
        expect(afterEnter.visibleNodeIds).toEqual([
          "faster-map",
          "t-11",
          "t-12",
          "t-14",
          "dark-mode",
        ]);
        expect(afterEnter.undersizedButtons).toEqual([]);
        expect(afterEnter.overflow).toBe(false);
        await expectAligned44pxSiblings(page);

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

        const afterChildExpand = await readFleetState(page);
        expect(afterChildExpand.fasterMapExpanded).toBe("true");
        expect(afterChildExpand.t14Expanded).toBe("true");
        expect(afterChildExpand.darkModeExpanded).toBe("false");
        expect(afterChildExpand.visibleNodeIds).toEqual([
          "faster-map",
          "t-11",
          "t-12",
          "t-14",
          "t-14-r1",
          "t-14-r2",
          "dark-mode",
        ]);

        await page.keyboard.press("ArrowLeft");
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") ===
            "false",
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

        const afterLeftRoot = await readFleetState(page);
        const focusAfterLeft = await page.evaluate((shadow: string) => {
          const active = document.activeElement as HTMLButtonElement | null;
          return {
            activeNode: active?.getAttribute("data-agent-tree-node") ?? null,
            focusVisible: active?.matches(":focus-visible") ?? false,
            focusShadowChanged: active ? getComputedStyle(active).boxShadow !== shadow : false,
          };
        }, unfocusedShadow);
        expect(focusAfterLeft).toEqual({
          activeNode: "faster-map",
          focusVisible: true,
          focusShadowChanged: true,
        });
        expect(afterLeftRoot.fasterMapExpanded).toBe("false");
        expect(afterLeftRoot.darkModeExpanded).toBe("false");
        expect(afterLeftRoot.visibleNodeIds).toEqual(["faster-map", "dark-mode"]);
        expect(afterLeftRoot.overflow).toBe(false);
      });
    },
    25_000,
  );

  test(
    `keeps at most one duplicate-id root open without dropping requests or changing public callback identities (${desktopViewport.name})`,
    async () => {
      await withPiecePage(fixture, desktopViewport, async (page) => {
        await page.evaluate((requests: AgentTreeNode[]) => {
          const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
            .__agentFleetFixture;
          fx.resetEvents();
          fx.renderFleet({
            mountKey: "duplicate-roots",
            requests,
            defaultOpenRequestId: "dup-request",
            trackCallbacks: true,
          });
        }, DUPLICATE_ROOT_FIXTURE);

        const initial = await readRootExpansion(page);
        expect(initial.roots).toEqual([
          { label: "Duplicate alpha", expanded: "true" },
          { label: "Duplicate beta", expanded: "false" },
        ]);
        expect(initial.openRootCount).toBe(1);
        expect(initial.visibleLabels).toEqual(["Duplicate alpha", "Alpha task", "Duplicate beta"]);

        const initialEvents = await readFleetEvents(page);
        expect(initialEvents.metaEvents.length).toBeGreaterThanOrEqual(4);
        expect(initialEvents.metaEvents.every((entry) => entry.sameRef)).toBe(true);
        expect(new Set(initialEvents.metaEvents.map((entry) => entry.id))).toEqual(
          new Set(["dup-request", "alpha-1", "beta-1"]),
        );

        await page.evaluate(() => {
          (window as unknown as { __agentFleetFixture: FleetHarnessApi }).__agentFleetFixture.resetEvents();
        });

        const secondRootButton = page
          .locator('#fleet-host [role="tree"] > li[role="treeitem"]')
          .nth(1)
          .locator("button[data-agent-tree-node]")
          .first();
        await activateControl(secondRootButton, false);
        await page.waitForFunction(() => {
          const roots = document.querySelectorAll('#fleet-host [role="tree"] > li[role="treeitem"]');
          return (
            roots[0]?.getAttribute("aria-expanded") === "false" &&
            roots[1]?.getAttribute("aria-expanded") === "true"
          );
        });

        const afterSecond = await readRootExpansion(page);
        expect(afterSecond.roots).toEqual([
          { label: "Duplicate alpha", expanded: "false" },
          { label: "Duplicate beta", expanded: "true" },
        ]);
        expect(afterSecond.openRootCount).toBe(1);
        expect(afterSecond.visibleLabels).toEqual(["Duplicate alpha", "Duplicate beta", "Beta task"]);

        const afterEvents = await readFleetEvents(page);
        expect(afterEvents.expandedEvents).toEqual([
          { expandedIds: ["dup-request"], changedId: "dup-request", expanded: true },
        ]);
        expect(afterEvents.selectedEvents).toEqual([
          { id: "dup-request", label: "Duplicate beta", sameRef: true },
        ]);
        expect(afterEvents.metaEvents.every((entry) => entry.sameRef)).toBe(true);
        expect(
          afterEvents.metaEvents.every(
            (entry) =>
              entry.id === "dup-request" || entry.id === "alpha-1" || entry.id === "beta-1",
          ),
        ).toBe(true);
      });
    },
    25_000,
  );

  test(
    `keeps at most one root open when replacing requests promotes an expanded child (${desktopViewport.name})`,
    async () => {
      await withPiecePage(fixture, desktopViewport, async (page) => {
        await page.evaluate((requests: AgentTreeNode[]) => {
          const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
            .__agentFleetFixture;
          fx.resetEvents();
          fx.renderFleet({
            mountKey: "promote-child",
            requests,
            defaultOpenRequestId: "faster-map",
            trackCallbacks: true,
          });
        }, DRIVE_FLEET_FIXTURE);

        await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), false);
        await page.waitForFunction(
          () => document.querySelector('[data-node-id="t-14-r1"]') !== null,
        );

        await page.evaluate((requests: AgentTreeNode[]) => {
          const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
            .__agentFleetFixture;
          fx.resetEvents();
          fx.renderFleet({
            mountKey: "promote-child",
            requests,
            defaultOpenRequestId: "faster-map",
            trackCallbacks: true,
          });
        }, PROMOTED_CHILD_FIXTURE);

        const afterReplace = await readRootExpansion(page);
        expect(afterReplace.roots).toEqual([
          { label: "Faster map", expanded: "true" },
          { label: "T-14", expanded: "false" },
        ]);
        expect(afterReplace.openRootCount).toBe(1);
        expect(afterReplace.visibleLabels).toEqual(["Faster map", "T-11", "T-12", "T-14"]);

        await activateControl(page.locator('button[data-agent-tree-node="t-14"]'), false);
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") ===
              "true" &&
            document.querySelector('[data-node-id="faster-map"]')?.getAttribute("aria-expanded") ===
              "false",
        );

        const afterOpenPromoted = await readRootExpansion(page);
        expect(afterOpenPromoted.roots).toEqual([
          { label: "Faster map", expanded: "false" },
          { label: "T-14", expanded: "true" },
        ]);
        expect(afterOpenPromoted.openRootCount).toBe(1);
        expect(afterOpenPromoted.visibleLabels).toEqual([
          "Faster map",
          "T-14",
          "T-14 run 1",
          "T-14 run 2",
        ]);

        const afterEvents = await readFleetEvents(page);
        expect(afterEvents.expandedEvents).toEqual([
          { expandedIds: ["t-14"], changedId: "t-14", expanded: true },
        ]);
        expect(afterEvents.selectedEvents).toEqual([
          { id: "t-14", label: "T-14", sameRef: true },
        ]);
      });
    },
    25_000,
  );
});
