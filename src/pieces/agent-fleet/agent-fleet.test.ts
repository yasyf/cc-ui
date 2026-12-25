import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  PIECE_VIEWPORTS,
  withPiecePage,
  type BuiltPieceFixture,
} from "../../../test/agent-piece-fixture.ts";
import { getAgentPiecesAssets } from "../../../test/agent-pieces-test-support.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import { AgentFleet, type AgentTreeNode } from "./index.tsx";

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

const NEIGHBOR_REQUESTS_FIXTURE: AgentTreeNode[] = [
  {
    id: "req-alpha",
    label: "Request alpha",
    role: "Request",
    status: "running",
    children: [{ id: "alpha-1", label: "Alpha task", status: "done" }],
  },
  {
    id: "req-beta",
    label: "Request beta",
    role: "Request",
    status: "waiting",
    children: [{ id: "beta-1", label: "Beta task", status: "waiting" }],
  },
  {
    id: "req-gamma",
    label: "Request gamma",
    role: "Request",
    status: "done",
    children: [{ id: "gamma-1", label: "Gamma task", status: "done" }],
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
  selectedId?: string | null;
  trackCallbacks?: boolean;
  trackExpanded?: boolean;
}

interface FleetEventsSnapshot {
  selectedEvents: { id: string; label: string; sameRef: boolean }[];
  expandedEvents: { expandedIds: string[]; changedId: string; expanded: boolean }[];
  metaEvents: { id: string; sameRef: boolean }[];
  clearCount: number;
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

function readSelectedNodeIds(page: Page) {
  return page.evaluate(() => ({
    treeItemIds: Array.from(
      document.querySelectorAll<HTMLElement>('#fleet-host [data-node-id][aria-selected="true"]'),
      (el) => el.dataset.nodeId ?? "",
    ),
    buttonIds: Array.from(
      document.querySelectorAll<HTMLElement>(
        '#fleet-host button[data-agent-tree-node][data-selected="true"]',
      ),
      (el) => el.getAttribute("data-agent-tree-node") ?? "",
    ),
  }));
}

function readSwitchState(page: Page) {
  return page.evaluate(() => ({
    visibleNodeIds: Array.from(
      document.querySelectorAll<HTMLElement>("#fleet-host [data-node-id]"),
      (el) => el.dataset.nodeId ?? "",
    ),
    currentIds: Array.from(
      document.querySelectorAll<HTMLElement>(
        '#fleet-host button[data-agent-tree-node][aria-current="true"]',
      ),
      (el) => el.getAttribute("data-agent-tree-node") ?? "",
    ),
    tabStopIds: Array.from(
      document.querySelectorAll<HTMLElement>(
        '#fleet-host button[data-agent-tree-node][tabindex="0"]',
      ),
      (el) => el.getAttribute("data-agent-tree-node") ?? "",
    ),
    activeNode:
      document.activeElement?.getAttribute("data-agent-tree-node") ?? null,
  }));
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
let clearCount = 0;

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
  selectedId?: string | null;
  trackCallbacks?: boolean;
  trackExpanded?: boolean;
}) {
  currentRequests = opts.requests;
  flushSync(() => {
    root.render(
      <AgentFleet
        key={opts.mountKey ?? "default"}
        title="Drive requests"
        requests={opts.requests}
        defaultOpenRequestId={opts.defaultOpenRequestId}
        selectedId={opts.selectedId}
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
        onSelectionClear={
          opts.trackCallbacks
            ? () => {
                clearCount += 1;
              }
            : undefined
        }
        onExpandedChange={
          opts.trackCallbacks || opts.trackExpanded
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
  clearCount = 0;
}

function readEvents() {
  return { selectedEvents, expandedEvents, metaEvents, clearCount };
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

  test("rejects nonadjacent duplicate and empty node ids before rendering", () => {
    const expectRejected = (requests: AgentTreeNode[], pattern: RegExp) => {
      let caught: unknown;
      try {
        renderToStaticMarkup(React.createElement(AgentFleet, { requests }));
      } catch (err) {
        caught = err;
      }
      expect(caught).toBeInstanceOf(TypeError);
      expect((caught as Error).message).toMatch(pattern);
    };

    expectRejected(
      [
        { id: "req-a", label: "Request alpha", children: [{ id: "a-1", label: "Alpha task" }] },
        { id: "req-b", label: "Request beta", children: [{ id: "b-1", label: "Beta task" }] },
        { id: "req-a", label: "Request gamma", children: [{ id: "c-1", label: "Gamma task" }] },
      ],
      /duplicate node id "req-a"/i,
    );

    expectRejected(
      [
        { id: "req-a", label: "Request alpha", children: [{ id: "shared-task", label: "Task 1" }] },
        {
          id: "req-b",
          label: "Request beta",
          children: [
            {
              id: "b-group",
              label: "Group B",
              children: [{ id: "shared-task", label: "Task 2" }],
            },
          ],
        },
      ],
      /duplicate node id "shared-task"/i,
    );

    expectRejected(
      [
        { id: "req-a", label: "Request alpha" },
        { id: "req-b", label: "Request beta", children: [{ id: "req-a", label: "Shadowed" }] },
      ],
      /duplicate node id "req-a"/i,
    );

    expectRejected(
      [{ id: "", label: "Missing root id" }],
      /non-empty id/i,
    );

    expectRejected(
      [
        {
          id: "req-a",
          label: "Request alpha",
          children: [{ id: "   ", label: "Blank child id" }],
        },
      ],
      /non-empty id/i,
    );
  });

  test(
    `preserves the opened request and controlled public selection when neighbors are removed or reordered (${desktopViewport.name})`,
    async () => {
      await withPiecePage(fixture, desktopViewport, async (page) => {
        const renderNeighbors = (requests: AgentTreeNode[], selectedId: string) =>
          page.evaluate(
            (opts: { requests: AgentTreeNode[]; selectedId: string }) => {
              const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
                .__agentFleetFixture;
              fx.resetEvents();
              fx.renderFleet({
                mountKey: "neighbor-updates",
                requests: opts.requests,
                defaultOpenRequestId: "req-alpha",
                selectedId: opts.selectedId,
                trackCallbacks: true,
              });
            },
            { requests, selectedId },
          );

        await renderNeighbors(NEIGHBOR_REQUESTS_FIXTURE, "req-alpha");

        const initial = await readRootExpansion(page);
        expect(initial.roots).toEqual([
          { label: "Request alpha", expanded: "true" },
          { label: "Request beta", expanded: "false" },
          { label: "Request gamma", expanded: "false" },
        ]);
        expect(initial.openRootCount).toBe(1);
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["req-alpha"],
          buttonIds: ["req-alpha"],
        });

        await page.evaluate(() => {
          (window as unknown as { __agentFleetFixture: FleetHarnessApi }).__agentFleetFixture.resetEvents();
        });

        await activateControl(page.locator('button[data-agent-tree-node="req-beta"]'), false);
        await page.waitForFunction(
          () =>
            document.querySelector('[data-node-id="req-alpha"]')?.getAttribute("aria-expanded") ===
              "false" &&
            document.querySelector('[data-node-id="req-beta"]')?.getAttribute("aria-expanded") ===
              "true",
        );

        const afterSelectEvents = await readFleetEvents(page);
        expect(afterSelectEvents.expandedEvents).toEqual([
          { expandedIds: ["req-beta"], changedId: "req-beta", expanded: true },
        ]);
        expect(afterSelectEvents.selectedEvents).toEqual([
          { id: "req-beta", label: "Request beta", sameRef: true },
        ]);
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["req-alpha"],
          buttonIds: ["req-alpha"],
        });

        const selectedPublicId = afterSelectEvents.selectedEvents[0]!.id;
        await renderNeighbors(
          [NEIGHBOR_REQUESTS_FIXTURE[1]!, NEIGHBOR_REQUESTS_FIXTURE[2]!],
          selectedPublicId,
        );

        const removedState = await readRootExpansion(page);
        expect(removedState.roots).toEqual([
          { label: "Request beta", expanded: "true" },
          { label: "Request gamma", expanded: "false" },
        ]);
        expect(removedState.openRootCount).toBe(1);
        expect(removedState.visibleLabels).toEqual(["Request beta", "Beta task", "Request gamma"]);
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["req-beta"],
          buttonIds: ["req-beta"],
        });

        await renderNeighbors(
          [NEIGHBOR_REQUESTS_FIXTURE[2]!, NEIGHBOR_REQUESTS_FIXTURE[1]!],
          selectedPublicId,
        );

        const reorderedState = await readRootExpansion(page);
        expect(reorderedState.roots).toEqual([
          { label: "Request gamma", expanded: "false" },
          { label: "Request beta", expanded: "true" },
        ]);
        expect(reorderedState.openRootCount).toBe(1);
        expect(reorderedState.visibleLabels).toEqual([
          "Request gamma",
          "Request beta",
          "Beta task",
        ]);
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["req-beta"],
          buttonIds: ["req-beta"],
        });

        const reorderedEvents = await readFleetEvents(page);
        expect(reorderedEvents.metaEvents.every((entry) => entry.sameRef)).toBe(true);
        expect(new Set(reorderedEvents.metaEvents.map((entry) => entry.id))).toEqual(
          new Set(["req-gamma", "gamma-1", "req-beta", "beta-1"]),
        );
      });
    },
    25_000,
  );

  test(
    `keeps at most one root open and reconciles selection, tab stop, and focus across promoted and removed rows (${desktopViewport.name})`,
    async () => {
      await withPiecePage(fixture, desktopViewport, async (page) => {
        const renderPromoted = (requests: AgentTreeNode[]) =>
          page.evaluate((nextRequests: AgentTreeNode[]) => {
            const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
              .__agentFleetFixture;
            fx.resetEvents();
            fx.renderFleet({
              mountKey: "promote-child",
              requests: nextRequests,
              defaultOpenRequestId: "faster-map",
              trackCallbacks: true,
            });
          }, requests);

        await renderPromoted(DRIVE_FLEET_FIXTURE);

        await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), false);
        await page.waitForFunction(
          () => document.querySelector('[data-node-id="t-14-r1"]') !== null,
        );

        const t14Run1 = page.locator('button[data-agent-tree-node="t-14-r1"]');
        await activateControl(t14Run1, false);
        await t14Run1.focus();
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["t-14-r1"],
          buttonIds: ["t-14-r1"],
        });
        expect(await readSwitchState(page)).toEqual({
          visibleNodeIds: [
            "faster-map",
            "t-11",
            "t-12",
            "t-14",
            "t-14-r1",
            "t-14-r2",
            "dark-mode",
          ],
          currentIds: ["t-14-r1"],
          tabStopIds: ["t-14-r1"],
          activeNode: "t-14-r1",
        });

        await renderPromoted(PROMOTED_CHILD_FIXTURE);

        const afterReplace = await readRootExpansion(page);
        expect(afterReplace.roots).toEqual([
          { label: "Faster map", expanded: "true" },
          { label: "T-14", expanded: "false" },
        ]);
        expect(afterReplace.openRootCount).toBe(1);
        expect(afterReplace.visibleLabels).toEqual(["Faster map", "T-11", "T-12", "T-14"]);
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["t-14"],
          buttonIds: ["t-14"],
        });
        expect(await readSwitchState(page)).toEqual({
          visibleNodeIds: ["faster-map", "t-11", "t-12", "t-14"],
          currentIds: ["t-14"],
          tabStopIds: ["t-14"],
          activeNode: "t-14",
        });
        const afterReplaceEvents = await readFleetEvents(page);
        expect(afterReplaceEvents.expandedEvents).toEqual([]);
        expect(afterReplaceEvents.selectedEvents).toEqual([
          { id: "t-14", label: "T-14", sameRef: true },
        ]);

        await page.evaluate(() => {
          (
            window as unknown as { __agentFleetFixture: FleetHarnessApi }
          ).__agentFleetFixture.resetEvents();
        });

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

        const promotedFasterMap = PROMOTED_CHILD_FIXTURE[0]!;
        const promotedT14 = PROMOTED_CHILD_FIXTURE[1]!;
        const promotedRun2 = promotedT14.children![1]!;

        const openRun1 = page.locator('button[data-agent-tree-node="t-14-r1"]');
        await activateControl(openRun1, false);
        await openRun1.focus();
        await renderPromoted([
          promotedFasterMap,
          { ...promotedT14, children: [promotedRun2] },
        ]);

        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["t-14"],
          buttonIds: ["t-14"],
        });
        expect(await readSwitchState(page)).toEqual({
          visibleNodeIds: ["faster-map", "t-14", "t-14-r2"],
          currentIds: ["t-14"],
          tabStopIds: ["t-14"],
          activeNode: "t-14",
        });
        const afterRemoveFocusedEvents = await readFleetEvents(page);
        expect(afterRemoveFocusedEvents.expandedEvents).toEqual([]);
        expect(afterRemoveFocusedEvents.selectedEvents).toEqual([
          { id: "t-14", label: "T-14", sameRef: true },
        ]);

        await activateControl(page.locator('button[data-agent-tree-node="t-14-r2"]'), false);
        await page.locator("#before-fleet").focus();
        await renderPromoted([
          promotedFasterMap,
          { ...promotedT14, children: [] },
        ]);

        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["t-14"],
          buttonIds: ["t-14"],
        });
        expect(await readSwitchState(page)).toEqual({
          visibleNodeIds: ["faster-map", "t-14"],
          currentIds: ["t-14"],
          tabStopIds: ["t-14"],
          activeNode: null,
        });
        expect(
          await page.evaluate(() => document.activeElement?.id ?? null),
        ).toBe("before-fleet");
        const afterRemoveLastChildEvents = await readFleetEvents(page);
        expect(afterRemoveLastChildEvents.expandedEvents).toEqual([]);
        expect(afterRemoveLastChildEvents.selectedEvents).toEqual([
          { id: "t-14", label: "T-14", sameRef: true },
        ]);

        await renderPromoted([]);
        expect(await readSelectedNodeIds(page)).toEqual({ treeItemIds: [], buttonIds: [] });
        expect(await readSwitchState(page)).toEqual({
          visibleNodeIds: [],
          currentIds: [],
          tabStopIds: [],
          activeNode: null,
        });
        expect(await readFleetEvents(page)).toMatchObject({
          expandedEvents: [],
          selectedEvents: [],
          clearCount: 1,
        });

        await renderPromoted([]);
        expect(await readFleetEvents(page)).toMatchObject({
          expandedEvents: [],
          selectedEvents: [],
          clearCount: 0,
        });

        const emptyChecks = await page.evaluate((requests: AgentTreeNode[]) => {
          const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
            .__agentFleetFixture;
          const run = (opts: FleetRenderOptions) => {
            fx.resetEvents();
            fx.renderFleet(opts);
            const ev = fx.readEvents();
            return {
              expanded: ev.expandedEvents.length,
              selected: ev.selectedEvents.length,
              clears: ev.clearCount,
            };
          };
          const ctrlBase = {
            mountKey: "empty-controlled-selected",
            defaultOpenRequestId: "faster-map",
            trackCallbacks: true,
          };
          const initialEmptyUncontrolled = run({ mountKey: "empty-unctrl", requests: [], trackCallbacks: true });
          const initialEmptyControlled = run({ mountKey: "empty-ctrl", requests: [], selectedId: null, trackCallbacks: true });
          const initialEmptySelected = run({ mountKey: "empty-sel", requests: [], selectedId: "t-11", trackCallbacks: true });
          run({ ...ctrlBase, requests, selectedId: "t-11" });
          const controlledEmpty = run({ ...ctrlBase, requests: [], selectedId: "t-11" });
          const controlledStayEmpty = run({ ...ctrlBase, requests: [], selectedId: "t-11" });
          const controlledAfterClear = run({ ...ctrlBase, requests: [], selectedId: null });
          const blankBase = {
            mountKey: "blank-controlled",
            defaultOpenRequestId: "faster-map",
            trackCallbacks: true,
          };
          const blankInitial = run({ ...blankBase, requests, selectedId: "" });
          const blankRerender1 = run({ ...blankBase, requests, selectedId: "" });
          const blankRerender2 = run({ ...blankBase, requests, selectedId: "" });
          return {
            initialEmptyUncontrolled,
            initialEmptyControlled,
            initialEmptySelected,
            controlledEmpty,
            controlledStayEmpty,
            controlledAfterClear,
            blankInitial,
            blankRerender1,
            blankRerender2,
          };
        }, DRIVE_FLEET_FIXTURE);
        expect(emptyChecks).toEqual({
          initialEmptyUncontrolled: { expanded: 0, selected: 0, clears: 0 },
          initialEmptyControlled: { expanded: 0, selected: 0, clears: 0 },
          initialEmptySelected: { expanded: 0, selected: 0, clears: 0 },
          controlledEmpty: { expanded: 0, selected: 0, clears: 1 },
          controlledStayEmpty: { expanded: 0, selected: 0, clears: 0 },
          controlledAfterClear: { expanded: 0, selected: 0, clears: 0 },
          blankInitial: { expanded: 0, selected: 0, clears: 0 },
          blankRerender1: { expanded: 0, selected: 0, clears: 0 },
          blankRerender2: { expanded: 0, selected: 0, clears: 0 },
        });
        expect(await readSelectedNodeIds(page)).toEqual({ treeItemIds: [], buttonIds: [] });
        await activateControl(page.locator('button[data-agent-tree-node="t-11"]'), false);
        await page.waitForFunction(
          () =>
            (window as unknown as { __agentFleetFixture: FleetHarnessApi }).__agentFleetFixture
              .readEvents()
              .selectedEvents.length === 1,
        );
        expect(await readSelectedNodeIds(page)).toEqual({ treeItemIds: [], buttonIds: [] });
        expect(await readFleetEvents(page)).toMatchObject({
          expandedEvents: [],
          selectedEvents: [{ id: "t-11", label: "T-11", sameRef: true }],
          clearCount: 0,
        });
        const blankAfterEmpty = await page.evaluate(() => {
          const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
            .__agentFleetFixture;
          fx.resetEvents();
          fx.renderFleet({
            mountKey: "blank-controlled",
            requests: [],
            defaultOpenRequestId: "faster-map",
            selectedId: "",
            trackCallbacks: true,
          });
          return fx.readEvents();
        });
        expect(blankAfterEmpty).toMatchObject({
          expandedEvents: [],
          selectedEvents: [],
          clearCount: 0,
        });
      });
    },
    25_000,
  );

  test(
    `moves aria-current and roving tab stop on chevron and ArrowRight request switches (${desktopViewport.name})`,
    async () => {
      await withPiecePage(fixture, desktopViewport, async (page) => {
        const waitForOpen = (openId: "faster-map" | "dark-mode") => {
          const closedId = openId === "faster-map" ? "dark-mode" : "faster-map";
          return page.waitForFunction(
            ({ open, closed }: { open: string; closed: string }) =>
              document
                .querySelector(`[data-node-id="${open}"]`)
                ?.getAttribute("aria-expanded") === "true" &&
              document
                .querySelector(`[data-node-id="${closed}"]`)
                ?.getAttribute("aria-expanded") === "false",
            { open: openId, closed: closedId },
          );
        };

        const resetEvents = () =>
          page.evaluate(() => {
            (
              window as unknown as { __agentFleetFixture: FleetHarnessApi }
            ).__agentFleetFixture.resetEvents();
          });

        const expectTabLandsOn = async (nodeId: string) => {
          await page.locator("#before-fleet").focus();
          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () => document.activeElement?.getAttribute("data-agent-tree-node") ?? null,
            ),
          ).toBe(nodeId);
        };

        await page.evaluate((requests: AgentTreeNode[]) => {
          const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
            .__agentFleetFixture;
          fx.resetEvents();
          fx.renderFleet({
            mountKey: "switch-selection",
            requests,
            defaultOpenRequestId: "faster-map",
            trackCallbacks: true,
          });
        }, DRIVE_FLEET_FIXTURE);

        await activateControl(page.locator('button[data-agent-tree-node="faster-map"]'), false);
        await resetEvents();
        await activateControl(page.locator('button[data-agent-tree-fold="dark-mode"]'), false);
        await waitForOpen("dark-mode");

        expect(await readSwitchState(page)).toMatchObject({
          visibleNodeIds: ["faster-map", "dark-mode", "t-13"],
          currentIds: ["dark-mode"],
          tabStopIds: ["dark-mode"],
        });
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["dark-mode"],
          buttonIds: ["dark-mode"],
        });
        const chevronToDarkEvents = await readFleetEvents(page);
        expect(chevronToDarkEvents.expandedEvents).toEqual([
          { expandedIds: ["dark-mode"], changedId: "dark-mode", expanded: true },
        ]);
        expect(chevronToDarkEvents.selectedEvents).toEqual([
          { id: "dark-mode", label: "Dark mode", sameRef: true },
        ]);
        await expectTabLandsOn("dark-mode");

        await activateControl(page.locator('button[data-agent-tree-node="t-13"]'), false);
        await resetEvents();
        await activateControl(page.locator('button[data-agent-tree-fold="faster-map"]'), false);
        await waitForOpen("faster-map");

        expect(await readSwitchState(page)).toMatchObject({
          visibleNodeIds: ["faster-map", "t-11", "t-12", "t-14", "dark-mode"],
          currentIds: ["faster-map"],
          tabStopIds: ["faster-map"],
        });
        const chevronToFasterEvents = await readFleetEvents(page);
        expect(chevronToFasterEvents.expandedEvents).toEqual([
          { expandedIds: ["faster-map"], changedId: "faster-map", expanded: true },
        ]);
        expect(chevronToFasterEvents.selectedEvents).toEqual([
          { id: "faster-map", label: "Faster map", sameRef: true },
        ]);
        await expectTabLandsOn("faster-map");

        await activateControl(page.locator('button[data-agent-tree-node="t-11"]'), false);
        await resetEvents();
        await page.locator('button[data-agent-tree-node="t-11"]').focus();
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowRight");
        await waitForOpen("dark-mode");

        expect(await readSwitchState(page)).toEqual({
          visibleNodeIds: ["faster-map", "dark-mode", "t-13"],
          currentIds: ["dark-mode"],
          tabStopIds: ["dark-mode"],
          activeNode: "dark-mode",
        });
        const arrowToDarkEvents = await readFleetEvents(page);
        expect(arrowToDarkEvents.expandedEvents).toEqual([
          { expandedIds: ["dark-mode"], changedId: "dark-mode", expanded: true },
        ]);
        expect(arrowToDarkEvents.selectedEvents).toEqual([
          { id: "dark-mode", label: "Dark mode", sameRef: true },
        ]);

        await resetEvents();
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("ArrowRight");
        await waitForOpen("faster-map");

        expect(await readSwitchState(page)).toEqual({
          visibleNodeIds: ["faster-map", "t-11", "t-12", "t-14", "dark-mode"],
          currentIds: ["faster-map"],
          tabStopIds: ["faster-map"],
          activeNode: "faster-map",
        });
        const arrowToFasterEvents = await readFleetEvents(page);
        expect(arrowToFasterEvents.expandedEvents).toEqual([
          { expandedIds: ["faster-map"], changedId: "faster-map", expanded: true },
        ]);
        expect(arrowToFasterEvents.selectedEvents).toEqual([
          { id: "faster-map", label: "Faster map", sameRef: true },
        ]);

        await page.evaluate((requests: AgentTreeNode[]) => {
          const fx = (window as unknown as { __agentFleetFixture: FleetHarnessApi })
            .__agentFleetFixture;
          fx.resetEvents();
          fx.renderFleet({
            mountKey: "controlled-no-handler",
            requests,
            defaultOpenRequestId: "faster-map",
            selectedId: "t-11",
            trackExpanded: true,
          });
        }, DRIVE_FLEET_FIXTURE);

        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["t-11"],
          buttonIds: ["t-11"],
        });

        await activateControl(page.locator('button[data-agent-tree-node="dark-mode"]'), false);
        await waitForOpen("dark-mode");

        expect(await readSwitchState(page)).toMatchObject({
          visibleNodeIds: ["faster-map", "dark-mode", "t-13"],
          currentIds: [],
          tabStopIds: ["dark-mode"],
        });
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: [],
          buttonIds: [],
        });
        expect(await readFleetEvents(page)).toMatchObject({
          expandedEvents: [{ expandedIds: ["dark-mode"], changedId: "dark-mode", expanded: true }],
          selectedEvents: [],
        });

        await resetEvents();
        await activateControl(page.locator('button[data-agent-tree-fold="faster-map"]'), false);
        await waitForOpen("faster-map");
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: ["t-11"],
          buttonIds: ["t-11"],
        });

        await resetEvents();
        await activateControl(page.locator('button[data-agent-tree-fold="dark-mode"]'), false);
        await waitForOpen("dark-mode");

        expect(await readSwitchState(page)).toMatchObject({
          visibleNodeIds: ["faster-map", "dark-mode", "t-13"],
          currentIds: [],
          tabStopIds: ["dark-mode"],
        });
        expect(await readSelectedNodeIds(page)).toEqual({
          treeItemIds: [],
          buttonIds: [],
        });
        expect(await readFleetEvents(page)).toMatchObject({
          expandedEvents: [{ expandedIds: ["dark-mode"], changedId: "dark-mode", expanded: true }],
          selectedEvents: [],
        });
      });
    },
    25_000,
  );
});
