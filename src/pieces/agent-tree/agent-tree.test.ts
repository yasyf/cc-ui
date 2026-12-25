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
  collectBranchIds,
  flattenVisibleNodes,
  formatNodeMetrics,
  type AgentTreeNode,
} from "./index.tsx";

const COORDINATOR_TREE_FIXTURE: AgentTreeNode[] = [
  {
    id: "coordinator",
    label: "Coordinator",
    role: "Drive lead",
    status: "running",
    runCount: 11,
    costLabel: "$8.88",
    children: [
      {
        id: "t-14",
        label: "T-14",
        role: "Fixture sync",
        status: "done",
        runCount: 5,
        costLabel: "$5.28",
        children: [
          { id: "t-14-r4", label: "T-14 run 4", status: "done", costLabel: "$2.40" },
          { id: "t-14-r5", label: "T-14 run 5", status: "done", costLabel: "$2.88" },
        ],
      },
      {
        id: "t-15",
        label: "T-15",
        role: "Test suite",
        status: "running",
        runCount: 6,
        costLabel: "$3.60",
        children: [
          { id: "t-15-s5", label: "T-15 S5", status: "running" },
          { id: "t-15-s6", label: "T-15 S6", status: "failed" },
        ],
      },
    ],
  },
];

const ALT_TREE_FIXTURE: AgentTreeNode[] = [
  {
    id: "dispatcher",
    label: "Dispatcher",
    status: "idle",
    runCount: 2,
    costLabel: "$1.10",
    children: [
      { id: "w-9", label: "W-9", status: "done", runCount: 2, costLabel: "$1.10" },
    ],
  },
];

interface TreeRenderOptions {
  mountKey?: string;
  defaultSelectedId?: string | null;
  reconcileVisibleState?: boolean;
  useReconcileSelect?: boolean;
  keepEvents?: boolean;
  showMeta?: boolean;
}

interface TreeHarnessApi {
  renderTree: (
    nodes: AgentTreeNode[],
    title?: string,
    selectedId?: string | null,
    opts?: TreeRenderOptions,
  ) => void;
  readSelectCalls: () => number;
  readEvents: () => {
    selectEvents: string[];
    reconcileEvents: string[];
    clearCount: number;
  };
}

describe("agent-tree pure helpers", () => {
  test("collects branch ids, flattens visible nodes, and formats run count and cost", () => {
    expect(collectBranchIds(COORDINATOR_TREE_FIXTURE)).toEqual(["coordinator", "t-14", "t-15"]);
    expect(
      flattenVisibleNodes(COORDINATOR_TREE_FIXTURE, new Set(["coordinator"])).map((n) => n.node.id),
    ).toEqual(["coordinator", "t-14", "t-15"]);
    expect(formatNodeMetrics({ runCount: 5, costLabel: "$5.28" })).toBe("5 runs · $5.28");
    expect(formatNodeMetrics({ runCount: 1, costLabel: "$0.90" })).toBe("1 run · $0.90");
    expect(formatNodeMetrics({})).toBe("");
  });
});

describe("agent-tree browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-tree",
      title: "AgentTree interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-tree",
      beforeLabel: "Before tree",
      hostId: "tree-host",
      afterId: "after-tree",
      afterLabel: "After tree",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { AgentTree, type AgentTreeNode } from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_NODES: AgentTreeNode[] = ${JSON.stringify(COORDINATOR_TREE_FIXTURE)};
const host = document.getElementById("tree-host")!;
const root = createRoot(host);

let selectEvents: string[] = [];
let reconcileEvents: string[] = [];
let clearCount = 0;

function renderTree(
  nodes: AgentTreeNode[],
  title = "Agent tree",
  selectedId?: string | null,
  opts?: {
    mountKey?: string;
    defaultSelectedId?: string | null;
    reconcileVisibleState?: boolean;
    useReconcileSelect?: boolean;
    keepEvents?: boolean;
    showMeta?: boolean;
  },
) {
  if (!opts?.keepEvents) {
    selectEvents = [];
    reconcileEvents = [];
    clearCount = 0;
  }
  flushSync(() => {
    root.render(
      <AgentTree
        key={opts?.mountKey ?? title}
        title={title}
        nodes={nodes}
        defaultSelectedId={opts?.defaultSelectedId}
        selectedId={selectedId}
        reconcileVisibleState={opts?.reconcileVisibleState}
        onSelect={(node) => {
          selectEvents.push(node.id);
        }}
        onReconcileSelect={
          opts?.useReconcileSelect
            ? (node) => {
                reconcileEvents.push(node.id);
              }
            : undefined
        }
        onSelectionClear={() => {
          clearCount += 1;
        }}
        renderNodeMeta={
          opts?.showMeta
            ? (_node, state) => (
                <span data-slot="test-node-meta" data-meta-selected={String(state.selected)}>
                  {state.selected ? "selected-meta" : "idle-meta"}
                </span>
              )
            : undefined
        }
      />,
    );
  });
}

function readSelectCalls() {
  return selectEvents.length;
}

function readEvents() {
  return {
    selectEvents: [...selectEvents],
    reconcileEvents: [...reconcileEvents],
    clearCount,
  };
}

renderTree(DEFAULT_NODES);
(window as unknown as {
  __agentTreeFixture: {
    renderTree: typeof renderTree;
    readSelectCalls: typeof readSelectCalls;
    readEvents: typeof readEvents;
  };
}).__agentTreeFixture = { renderTree, readSelectCalls, readEvents };
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `collapses via tap fold and Left key while keeping count and cost visible (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const t14 = document.querySelector<HTMLElement>('button[data-agent-tree-node="t-14"]')!;
            const t15 = document.querySelector<HTMLElement>('button[data-agent-tree-node="t-15"]')!;
            const coord = document.querySelector<HTMLElement>('button[data-agent-tree-node="coordinator"]')!;
            return {
              hasCollapsible: document.querySelectorAll('[data-slot="collapsible"]').length === 3,
              hasTriggers: document.querySelectorAll('button[data-slot="collapsible-trigger"]').length === 3,
              hasButtons: document.querySelectorAll('button[data-slot="button"]').length >= 3,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              coordUnfocusedShadow: getComputedStyle(coord).boxShadow,
              t14Metrics: t14.querySelector('[data-slot="agent-tree-metrics"]')?.textContent?.trim(),
              t15Metrics: t15.querySelector('[data-slot="agent-tree-metrics"]')?.textContent?.trim(),
              hasT14Children: document.querySelector('[data-node-id="t-14-r4"]') !== null,
              hasT15Children: document.querySelector('[data-node-id="t-15-s5"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasCollapsible).toBe(true);
          expect(initial.hasTriggers).toBe(true);
          expect(initial.hasButtons).toBe(true);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.t14Metrics).toBe("5 runs · $5.28");
          expect(initial.t15Metrics).toBe("6 runs · $3.60");
          expect(initial.hasT14Children).toBe(true);
          expect(initial.hasT15Children).toBe(true);
          expect(initial.overflow).toBe(false);

          // Tap fold on T-14 collapses its children while count and cost stay visible
          await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterTapFold = await page.evaluate(() => {
            const t14Item = document.querySelector<HTMLElement>('[data-node-id="t-14"]')!;
            const t14MetricsEl = t14Item.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = t14MetricsEl.getBoundingClientRect();
            return {
              expanded: t14Item.getAttribute("aria-expanded"),
              metricsText: t14MetricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              childPresent: document.querySelector('[data-node-id="t-14-r4"]') !== null,
              t15StillOpen: document.querySelector('[data-node-id="t-15-s5"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterTapFold.expanded).toBe("false");
          expect(afterTapFold.metricsText).toBe("5 runs · $5.28");
          expect(afterTapFold.metricsVisible).toBe(true);
          expect(afterTapFold.childPresent).toBe(false);
          expect(afterTapFold.t15StillOpen).toBe(true);
          expect(afterTapFold.overflow).toBe(false);

          // Re-expand T-14 via fold tap
          await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(() => document.querySelector('[data-node-id="t-14-r4"]') !== null);

          // Keyboard: Tab into Coordinator, ArrowDown to T-14, ArrowLeft to collapse
          await page.locator("#before-tree").focus();
          await page.keyboard.press("Tab");
          await page.waitForFunction((unfocusedShadow: string) => {
            const el = document.querySelector<HTMLButtonElement>('button[data-agent-tree-node="coordinator"]');
            return Boolean(el && document.activeElement === el && getComputedStyle(el).boxShadow !== unfocusedShadow);
          }, initial.coordUnfocusedShadow);

          await page.keyboard.press("ArrowDown");
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
          ).toBe("t-14");

          await page.keyboard.press("ArrowLeft");
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterLeftT14 = await page.evaluate(() => {
            const t14Item = document.querySelector<HTMLElement>('[data-node-id="t-14"]')!;
            const metricsEl = t14Item.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = metricsEl.getBoundingClientRect();
            return {
              activeNode: document.activeElement?.getAttribute("data-agent-tree-node"),
              expanded: t14Item.getAttribute("aria-expanded"),
              metricsText: metricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              childPresent: document.querySelector('[data-node-id="t-14-r4"]') !== null,
            };
          });

          expect(afterLeftT14.activeNode).toBe("t-14");
          expect(afterLeftT14.expanded).toBe("false");
          expect(afterLeftT14.metricsText).toBe("5 runs · $5.28");
          expect(afterLeftT14.metricsVisible).toBe(true);
          expect(afterLeftT14.childPresent).toBe(false);

          // ArrowDown skips collapsed T-14 children to T-15; ArrowLeft collapses T-15 with count & cost visible
          await page.keyboard.press("ArrowDown");
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
          ).toBe("t-15");

          await page.keyboard.press("ArrowLeft");
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-15"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterLeftT15 = await page.evaluate(() => {
            const t15Item = document.querySelector<HTMLElement>('[data-node-id="t-15"]')!;
            const metricsEl = t15Item.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = metricsEl.getBoundingClientRect();
            return {
              activeNode: document.activeElement?.getAttribute("data-agent-tree-node"),
              expanded: t15Item.getAttribute("aria-expanded"),
              metricsText: metricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              childPresent: document.querySelector('[data-node-id="t-15-s5"]') !== null,
            };
          });

          expect(afterLeftT15.activeNode).toBe("t-15");
          expect(afterLeftT15.expanded).toBe("false");
          expect(afterLeftT15.metricsText).toBe("6 runs · $3.60");
          expect(afterLeftT15.metricsVisible).toBe(true);
          expect(afterLeftT15.childPresent).toBe(false);

          // Second ArrowLeft moves focus to Coordinator; ArrowLeft collapses Coordinator keeping rollup visible
          await page.keyboard.press("ArrowLeft");
          expect(
            await page.evaluate(() => document.activeElement?.getAttribute("data-agent-tree-node")),
          ).toBe("coordinator");

          await page.keyboard.press("ArrowLeft");
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="coordinator"]')?.getAttribute("aria-expanded") === "false",
          );

          const afterCollapseRoot = await page.evaluate(() => {
            const rootItem = document.querySelector<HTMLElement>('[data-node-id="coordinator"]')!;
            const metricsEl = rootItem.querySelector<HTMLElement>('[data-slot="agent-tree-metrics"]')!;
            const rect = metricsEl.getBoundingClientRect();
            return {
              activeNode: document.activeElement?.getAttribute("data-agent-tree-node"),
              metricsText: metricsEl.textContent?.trim(),
              metricsVisible: rect.width > 0 && rect.height > 0,
              t14Present: document.querySelector('[data-node-id="t-14"]') !== null,
              t15Present: document.querySelector('[data-node-id="t-15"]') !== null,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterCollapseRoot.activeNode).toBe("coordinator");
          expect(afterCollapseRoot.metricsText).toBe("11 runs · $8.88");
          expect(afterCollapseRoot.metricsVisible).toBe(true);
          expect(afterCollapseRoot.t14Present).toBe(false);
          expect(afterCollapseRoot.t15Present).toBe(false);
          expect(afterCollapseRoot.overflow).toBe(false);

          // ArrowRight re-expands Coordinator
          await page.keyboard.press("ArrowRight");
          await page.waitForFunction(() => document.querySelector('[data-node-id="t-14"]') !== null);

          // Controlled selection: folding selected child's parent must not silently highlight parent
          await page.evaluate((nodes: AgentTreeNode[]) => {
            const fx = (window as unknown as {
              __agentTreeFixture: {
                renderTree: (
                  nodes: AgentTreeNode[],
                  title?: string,
                  selectedId?: string | null,
                ) => void;
              };
            }).__agentTreeFixture;
            fx.renderTree(nodes, "Controlled fold", "t-14-r4");
          }, COORDINATOR_TREE_FIXTURE);
          await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
          );
          const controlledFoldState = await page.evaluate(() => ({
            treeItemIds: Array.from(
              document.querySelectorAll<HTMLElement>('#tree-host [data-node-id][aria-selected="true"]'),
              (el) => el.dataset.nodeId ?? "",
            ),
            buttonIds: Array.from(
              document.querySelectorAll<HTMLElement>(
                '#tree-host button[data-agent-tree-node][data-selected="true"], #tree-host button[data-agent-tree-node][aria-current="true"]',
              ),
              (el) => el.getAttribute("data-agent-tree-node") ?? "",
            ),
            selectCalls: (
              window as unknown as { __agentTreeFixture: { readSelectCalls: () => number } }
            ).__agentTreeFixture.readSelectCalls(),
          }));
          expect(controlledFoldState).toEqual({ treeItemIds: [], buttonIds: [], selectCalls: 0 });

          // Opted-in standalone controlled replacement falls back to onSelect; clearing notifies onSelectionClear once
          const readTreeEvents = () =>
            page.evaluate(() =>
              (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture.readEvents(),
            );
          const renderTree = (
            nodes: AgentTreeNode[],
            title: string,
            selectedId: string | null | undefined,
            opts: TreeRenderOptions,
          ) =>
            page.evaluate(
              (args: {
                nodes: AgentTreeNode[];
                title: string;
                selectedId: string | null | undefined;
                opts: TreeRenderOptions;
              }) => {
                (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture.renderTree(
                  args.nodes,
                  args.title,
                  args.selectedId,
                  args.opts,
                );
              },
              { nodes, title, selectedId, opts },
            );

          const fallbackOpts = { mountKey: "reconcile-fallback", reconcileVisibleState: true };
          await renderTree(COORDINATOR_TREE_FIXTURE, "Controlled fallback", "t-14-r4", fallbackOpts);
          expect(await readTreeEvents()).toEqual({ selectEvents: [], reconcileEvents: [], clearCount: 0 });
          await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
          );
          expect(await readTreeEvents()).toEqual({ selectEvents: ["t-14"], reconcileEvents: [], clearCount: 0 });

          const afterControlledEmpty = await page.evaluate(
            ({ nodes, opts }: { nodes: AgentTreeNode[]; opts: TreeRenderOptions }) => {
              const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
              fx.renderTree(nodes, "Controlled fallback", "t-14", opts);
              const afterAccept = fx.readEvents();
              fx.renderTree([], "Controlled fallback", "t-14", opts);
              const afterEmpty = fx.readEvents();
              fx.renderTree([], "Controlled fallback", "t-14", { ...opts, keepEvents: true });
              fx.renderTree([], "Controlled fallback", null, { ...opts, keepEvents: true });
              return { afterAccept, afterEmpty, afterStayEmpty: fx.readEvents() };
            },
            { nodes: COORDINATOR_TREE_FIXTURE, opts: fallbackOpts },
          );
          expect(afterControlledEmpty).toEqual({
            afterAccept: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
            afterEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
            afterStayEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
          });

          // Prefers onReconcileSelect over onSelect when both are supplied
          const preferOpts = { mountKey: "reconcile-prefer", reconcileVisibleState: true, useReconcileSelect: true };
          await renderTree(COORDINATOR_TREE_FIXTURE, "Controlled prefer", "t-14-r4", preferOpts);
          await activateControl(page.locator('button[data-agent-tree-fold="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-expanded") === "false",
          );
          const preferEvents = await page.evaluate((opts: TreeRenderOptions) => {
            const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
            const afterFold = fx.readEvents();
            fx.renderTree([], "Controlled prefer", "t-14", opts);
            return { afterFold, afterEmpty: fx.readEvents() };
          }, preferOpts);
          expect(preferEvents).toEqual({
            afterFold: { selectEvents: [], reconcileEvents: ["t-14"], clearCount: 0 },
            afterEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
          });

          // Initially empty mounts do not emit onSelectionClear
          const initiallyEmptyEvents = await page.evaluate(() => {
            const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
            fx.renderTree([], "Empty controlled", null, { mountKey: "empty-ctrl", reconcileVisibleState: true });
            const controlled = fx.readEvents();
            fx.renderTree([], "Empty selected", "t-14", { mountKey: "empty-sel", reconcileVisibleState: true });
            const controlledSelected = fx.readEvents();
            fx.renderTree([], "Empty uncontrolled", undefined, { mountKey: "empty-unctrl", reconcileVisibleState: true });
            return { controlled, controlledSelected, uncontrolled: fx.readEvents() };
          });
          expect(initiallyEmptyEvents).toEqual({
            controlled: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
            controlledSelected: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
            uncontrolled: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
          });

          // Uncontrolled opted-in selected tree notifies onSelectionClear once when emptied
          const unctrlOpts = { mountKey: "uncontrolled-empty", reconcileVisibleState: true };
          await renderTree(COORDINATOR_TREE_FIXTURE, "Uncontrolled empty", undefined, unctrlOpts);
          await activateControl(page.locator('button[data-agent-tree-node="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-selected") === "true",
          );
          const uncontrolledEmptyResult = await page.evaluate((opts: TreeRenderOptions) => {
            const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
            const afterSelect = fx.readEvents();
            fx.renderTree([], "Uncontrolled empty", undefined, opts);
            const afterEmpty = fx.readEvents();
            fx.renderTree([], "Uncontrolled empty", undefined, { ...opts, keepEvents: true });
            return {
              afterSelect,
              afterEmpty,
              afterStayEmpty: fx.readEvents(),
              remainingSelected: document.querySelectorAll('#tree-host [aria-selected="true"]').length,
            };
          }, unctrlOpts);
          expect(uncontrolledEmptyResult).toEqual({
            afterSelect: { selectEvents: ["t-14"], reconcileEvents: [], clearCount: 0 },
            afterEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
            afterStayEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
            remainingSelected: 0,
          });

          // Blank controlled selectedId="" acts as no selection on rerenders while staying controlled
          const blankOpts = { mountKey: "blank-controlled", reconcileVisibleState: true };
          const blankControlled = await page.evaluate(
            ({ nodes, opts }: { nodes: AgentTreeNode[]; opts: TreeRenderOptions }) => {
              const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
              fx.renderTree(nodes, "Blank controlled", "", opts);
              const afterMount = fx.readEvents();
              fx.renderTree(nodes, "Blank controlled", "", { ...opts, keepEvents: true });
              fx.renderTree(nodes, "Blank controlled", "", { ...opts, keepEvents: true });
              return {
                afterMount,
                afterRerenders: fx.readEvents(),
                selectedCount: document.querySelectorAll(
                  '#tree-host [aria-selected="true"], #tree-host [data-selected="true"], #tree-host [aria-current="true"]',
                ).length,
              };
            },
            { nodes: COORDINATOR_TREE_FIXTURE, opts: blankOpts },
          );
          expect(blankControlled).toEqual({
            afterMount: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
            afterRerenders: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
            selectedCount: 0,
          });
          await activateControl(page.locator('button[data-agent-tree-node="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(
            () =>
              (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture
                .readEvents()
                .selectEvents.length === 1,
          );
          const afterBlankClick = await page.evaluate((opts: TreeRenderOptions) => {
            const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
            const afterClick = fx.readEvents();
            const selectedCount = document.querySelectorAll(
              '#tree-host [aria-selected="true"], #tree-host [data-selected="true"], #tree-host [aria-current="true"]',
            ).length;
            fx.renderTree([], "Blank controlled", "", { ...opts, keepEvents: true });
            return { afterClick, selectedCount, afterEmpty: fx.readEvents() };
          }, blankOpts);
          expect(afterBlankClick).toEqual({
            afterClick: { selectEvents: ["t-14"], reconcileEvents: [], clearCount: 0 },
            selectedCount: 0,
            afterEmpty: { selectEvents: ["t-14"], reconcileEvents: [], clearCount: 0 },
          });

          // Without reconciliation, legacy selectedId="" and defaultSelectedId="" keep highlighting a row with id=""
          const legacyBlank = await page.evaluate(() => {
            const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
            const blankNodes: AgentTreeNode[] = [
              { id: "", label: "Blank root" },
              { id: "other", label: "Other root" },
            ];
            const readRow = (id: string) => {
              const item = document.querySelector<HTMLElement>(`#tree-host [data-node-id="${id}"]`);
              const btn = document.querySelector<HTMLElement>(`#tree-host button[data-agent-tree-node="${id}"]`);
              const meta = btn?.querySelector<HTMLElement>('[data-slot="test-node-meta"]');
              return {
                ariaSelected: item?.getAttribute("aria-selected") ?? null,
                dataSelected: btn?.getAttribute("data-selected") ?? null,
                ariaCurrent: btn?.getAttribute("aria-current") ?? null,
                variant: btn?.getAttribute("data-variant") ?? null,
                metaSelected: meta?.getAttribute("data-meta-selected") ?? null,
              };
            };
            fx.renderTree(blankNodes, "Legacy blank controlled", "", {
              mountKey: "legacy-blank-ctrl",
              showMeta: true,
            });
            const controlled = {
              blank: readRow(""),
              other: readRow("other"),
              events: fx.readEvents(),
            };
            fx.renderTree(blankNodes, "Legacy blank default", undefined, {
              mountKey: "legacy-blank-default",
              defaultSelectedId: "",
              showMeta: true,
            });
            const uncontrolled = {
              blank: readRow(""),
              other: readRow("other"),
              events: fx.readEvents(),
            };
            return { controlled, uncontrolled };
          });
          const expectedLegacyBlank = {
            blank: {
              ariaSelected: "true",
              dataSelected: "true",
              ariaCurrent: "true",
              variant: "secondary",
              metaSelected: "true",
            },
            other: {
              ariaSelected: "false",
              dataSelected: "false",
              ariaCurrent: null,
              variant: "ghost",
              metaSelected: "false",
            },
            events: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
          };
          expect(legacyBlank).toEqual({
            controlled: expectedLegacyBlank,
            uncontrolled: expectedLegacyBlank,
          });

          // Enabling reconciliation in the same update that empties a selected tree fires onSelectionClear once
          const enableEmptyControlled = await page.evaluate((nodes: AgentTreeNode[]) => {
            const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
            const off = { mountKey: "enable-empty-ctrl", reconcileVisibleState: false };
            const on = { mountKey: "enable-empty-ctrl", reconcileVisibleState: true };
            fx.renderTree(nodes, "Enable empty ctrl", "t-14", off);
            fx.renderTree([], "Enable empty ctrl", "t-14", on);
            const afterEnableEmpty = fx.readEvents();
            fx.renderTree([], "Enable empty ctrl", "t-14", { ...on, keepEvents: true });
            fx.renderTree([], "Enable empty ctrl", null, { ...on, keepEvents: true });
            const afterStayEmpty = fx.readEvents();
            const noneOff = { mountKey: "enable-empty-none", reconcileVisibleState: false };
            const noneOn = { mountKey: "enable-empty-none", reconcileVisibleState: true };
            fx.renderTree(nodes, "Enable empty none", null, noneOff);
            fx.renderTree([], "Enable empty none", null, noneOn);
            return { afterEnableEmpty, afterStayEmpty, afterEnableEmptyNone: fx.readEvents() };
          }, COORDINATOR_TREE_FIXTURE);
          expect(enableEmptyControlled).toEqual({
            afterEnableEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
            afterStayEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
            afterEnableEmptyNone: { selectEvents: [], reconcileEvents: [], clearCount: 0 },
          });

          const enableEmptyUnctrlOff = { mountKey: "enable-empty-unctrl", reconcileVisibleState: false };
          const enableEmptyUnctrlOn = { mountKey: "enable-empty-unctrl", reconcileVisibleState: true };
          await renderTree(COORDINATOR_TREE_FIXTURE, "Enable empty unctrl", undefined, enableEmptyUnctrlOff);
          await activateControl(page.locator('button[data-agent-tree-node="t-14"]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('[data-node-id="t-14"]')?.getAttribute("aria-selected") === "true",
          );
          const enableEmptyUncontrolled = await page.evaluate((on: TreeRenderOptions) => {
            const fx = (window as unknown as { __agentTreeFixture: TreeHarnessApi }).__agentTreeFixture;
            const afterSelect = fx.readEvents();
            fx.renderTree([], "Enable empty unctrl", undefined, on);
            const afterEnableEmpty = fx.readEvents();
            fx.renderTree([], "Enable empty unctrl", undefined, { ...on, keepEvents: true });
            return {
              afterSelect,
              afterEnableEmpty,
              afterStayEmpty: fx.readEvents(),
              remainingSelected: document.querySelectorAll('#tree-host [aria-selected="true"]').length,
            };
          }, enableEmptyUnctrlOn);
          expect(enableEmptyUncontrolled).toEqual({
            afterSelect: { selectEvents: ["t-14"], reconcileEvents: [], clearCount: 0 },
            afterEnableEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
            afterStayEmpty: { selectEvents: [], reconcileEvents: [], clearCount: 1 },
            remainingSelected: 0,
          });

          // Props-driven check: swap to completely different tree
          const swappedText = await page.evaluate((altNodes: AgentTreeNode[]) => {
            const fx = (window as unknown as {
              __agentTreeFixture: { renderTree: (nodes: AgentTreeNode[], title?: string) => void };
            }).__agentTreeFixture;
            fx.renderTree(altNodes, "Other tree");
            return document.getElementById("tree-host")?.textContent ?? "";
          }, ALT_TREE_FIXTURE);

          expect(swappedText).toContain("Dispatcher");
          expect(swappedText).toContain("W-9");
          expect(swappedText).toContain("2 runs · $1.10");
          expect(swappedText).not.toContain("Coordinator");
          expect(swappedText).not.toContain("T-14");
          expect(swappedText).not.toContain("$5.28");
        });
      },
      25_000,
    );
  }
});
