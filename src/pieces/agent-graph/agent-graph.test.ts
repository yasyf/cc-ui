import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import {
  AgentGraph,
  EMPTY_GRAPH_TEXT,
  NO_RECORDED_AGENTS_TEXT,
  NO_RECORDED_TOOLS_TEXT,
  buildAgentGraphModel,
  formatAgentNodeId,
  formatGraphAnnouncement,
  formatGraphSummary,
  formatToolNodeId,
  validateAgentGraphProps,
  type AgentGraphProps,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "../../..");
const BUILDER_WAIT_TEXT = "Task awaits approval on dec-B before applying the patch.";

const SAMPLE_GRAPH_FIXTURE: AgentGraphProps = {
  title: "Agent tool graph",
  agents: [
    { id: "builder", label: "Builder", taskWait: BUILDER_WAIT_TEXT },
    { id: "reviewer", label: "Reviewer" },
  ],
  tools: [
    { id: "read_file", label: "read_file" },
    { id: "edit_file", label: "edit_file" },
    { id: "run_tests", label: "run_tests" },
    { id: "grep", label: "grep" },
  ],
  uses: [
    { agentId: "builder", toolId: "read_file" },
    { agentId: "builder", toolId: "edit_file" },
    { agentId: "builder", toolId: "run_tests" },
    { agentId: "builder", toolId: "grep" },
    { agentId: "reviewer", toolId: "read_file" },
    { agentId: "reviewer", toolId: "run_tests" },
    { agentId: "reviewer", toolId: "grep" },
  ],
};

const PHONE_390_VIEWPORT: PieceViewport = { name: "phone-390", width: 390, height: 844, hasTouch: true };
const DESKTOP_1280_VIEWPORT: PieceViewport = { name: "desktop-1280", width: 1280, height: 800, hasTouch: false };
const NARROW_320_VIEWPORT: PieceViewport = { name: "narrow-320", width: 320, height: 568, hasTouch: true };

const LONG_NARROW_FIXTURE: AgentGraphProps = {
  title: "Narrow_320_agent_graph_verification_header_000001",
  defaultSelectedId: formatAgentNodeId("builder_narrow_000001"),
  agents: [
    {
      id: "builder_narrow_000001",
      label: "Builder_narrow_viewport_agent_identifier_000001",
      taskWait: "Awaiting_approval_decision_identifier_dec_B_narrow_wrap_check_000001",
    },
    { id: "reviewer_narrow_000002", label: "Reviewer_narrow_viewport_agent_identifier_000002" },
  ],
  tools: [
    { id: "read_project_source_file_narrow_000001", label: "read_project_source_file_narrow_000001" },
    { id: "edit_project_source_file_narrow_000002", label: "edit_project_source_file_narrow_000002" },
  ],
  uses: [
    { agentId: "builder_narrow_000001", toolId: "read_project_source_file_narrow_000001" },
    { agentId: "builder_narrow_000001", toolId: "edit_project_source_file_narrow_000002" },
    { agentId: "reviewer_narrow_000002", toolId: "read_project_source_file_narrow_000001" },
  ],
};

describe("agent-graph pure model, formatting, and validation", () => {
  test("builds bipartite relationships, disjoint keys, non-color patterns, and explicit-only task waits", () => {
    const model = buildAgentGraphModel(SAMPLE_GRAPH_FIXTURE);
    expect(formatGraphSummary(model)).toBe("2 agents · 4 tools · 7 uses");
    expect(model.agents.map((a) => [a.id, a.label, a.linePattern])).toEqual([
      ["agent:builder", "Builder", "solid"],
      ["agent:reviewer", "Reviewer", "dashed"],
    ]);
    expect(model.agents.map((a) => [a.label, a.related.map((r) => r.label)])).toEqual([
      ["Builder", ["read_file", "edit_file", "run_tests", "grep"]],
      ["Reviewer", ["read_file", "run_tests", "grep"]],
    ]);
    expect(model.tools.map((t) => [t.label, t.related.map((r) => r.label)])).toEqual([
      ["read_file", ["Builder", "Reviewer"]],
      ["edit_file", ["Builder"]],
      ["run_tests", ["Builder", "Reviewer"]],
      ["grep", ["Builder", "Reviewer"]],
    ]);

    const builderNode = model.nodeById.get(formatAgentNodeId("builder"))!;
    const reviewerNode = model.nodeById.get(formatAgentNodeId("reviewer"))!;
    const editToolNode = model.nodeById.get(formatToolNodeId("edit_file"))!;

    expect(formatGraphAnnouncement(null)).toBe(
      "Select an agent or tool to inspect recorded tool uses.",
    );
    expect(formatGraphAnnouncement(null, "Builder")).toBe("Closed details for Builder.");
    expect(formatGraphAnnouncement(builderNode)).toContain(`Task waiting: ${BUILDER_WAIT_TEXT}`);
    expect(formatGraphAnnouncement(reviewerNode)).toBe(
      "Selected agent Reviewer: 3 recorded tools (read_file, run_tests, grep).",
    );
    expect(formatGraphAnnouncement(editToolNode)).toBe(
      "Selected tool edit_file: used by 1 agent (Builder).",
    );
    expect(formatGraphAnnouncement(editToolNode)).not.toMatch(/wait|dec-B/i);

    const colliding = buildAgentGraphModel({
      agents: [{ id: " grep ", label: "Grep Agent" }],
      tools: [{ id: "grep", label: "grep" }],
      uses: [{ agentId: "grep", toolId: "grep", count: 2, label: "Search" }],
    });
    expect(colliding.nodeById.get("agent:grep")?.label).toBe("Grep Agent");
    expect(colliding.nodeById.get("tool:grep")?.label).toBe("grep");
    expect(colliding.agents[0]?.related[0]?.count).toBe(2);
    expect(colliding.agents[0]?.related[0]?.edgeLabel).toBe("Search");

    const builderOpenHtml = renderToStaticMarkup(
      React.createElement(AgentGraph, { ...SAMPLE_GRAPH_FIXTURE, selectedId: " agent:builder " }),
    );
    expect(builderOpenHtml).toContain('data-piece="agent-graph"');
    expect(builderOpenHtml).toContain('data-slot="graph-detail-wait"');
    expect(builderOpenHtml).toContain("bg-amber-50");
    expect(builderOpenHtml).toContain("text-amber-950");
    expect(builderOpenHtml).toContain("Task waiting");
    expect(builderOpenHtml).toContain(BUILDER_WAIT_TEXT);

    for (const otherId of ["agent:reviewer", "tool:read_file", "tool:edit_file"]) {
      const html = renderToStaticMarkup(
        React.createElement(AgentGraph, { ...SAMPLE_GRAPH_FIXTURE, selectedId: otherId }),
      );
      expect(html).toContain('data-slot="graph-detail"');
      expect(html).not.toContain('data-slot="graph-detail-wait"');
      expect(html).not.toContain(BUILDER_WAIT_TEXT);
      expect(html).not.toContain("dec-B");
    }

    const noWaitHtml = renderToStaticMarkup(
      React.createElement(AgentGraph, {
        agents: [{ id: "a1", label: "Worker A", taskWait: "   " }],
        tools: [{ id: "t1", label: "lint" }],
        uses: [],
        selectedId: "agent:a1",
      }),
    );
    expect(noWaitHtml).not.toContain("amber-");
    expect(noWaitHtml).not.toContain("Task waiting");
    expect(noWaitHtml).toContain(NO_RECORDED_TOOLS_TEXT);

    const unusedToolHtml = renderToStaticMarkup(
      React.createElement(AgentGraph, {
        agents: [{ id: "a1", label: "Worker A" }],
        tools: [{ id: "t1", label: "lint" }],
        uses: [],
        selectedId: "tool:t1",
      }),
    );
    expect(unusedToolHtml).toContain(NO_RECORDED_AGENTS_TEXT);

    expect(
      renderToStaticMarkup(React.createElement(AgentGraph, { agents: [], tools: [], uses: [] })),
    ).toContain(EMPTY_GRAPH_TEXT);

    expect(
      renderToStaticMarkup(
        React.createElement(AgentGraph, { ...SAMPLE_GRAPH_FIXTURE, selectedId: "agent:missing" }),
      ),
    ).not.toContain('data-slot="graph-detail"');
  });

  test("validates props, enforces source purity, and verifies shared focus and CSS registration", () => {
    expect(() => validateAgentGraphProps(SAMPLE_GRAPH_FIXTURE)).not.toThrow();

    const invalidCases: AgentGraphProps[] = [
      {
        ...SAMPLE_GRAPH_FIXTURE,
        agents: [
          { id: "builder", label: "Builder" },
          { id: " builder ", label: "Duplicate" },
        ],
      },
      { ...SAMPLE_GRAPH_FIXTURE, uses: [{ agentId: "missing", toolId: "read_file" }] },
      { ...SAMPLE_GRAPH_FIXTURE, uses: [{ agentId: "builder", toolId: "missing" }] },
      {
        ...SAMPLE_GRAPH_FIXTURE,
        uses: [
          { agentId: "builder", toolId: "read_file" },
          { agentId: " builder ", toolId: "read_file" },
        ],
      },
      { ...SAMPLE_GRAPH_FIXTURE, uses: [{ agentId: "builder", toolId: "read_file", count: 0 }] },
    ];
    for (const invalid of invalidCases) {
      expect(() => validateAgentGraphProps(invalid)).toThrow(TypeError);
    }

    for (const unsafe of ["\u001b[31mBuilder\u001b[0m", "line1\nline2", "wait\u202Ertl", "a\u2028b"]) {
      expect(() =>
        validateAgentGraphProps({
          ...SAMPLE_GRAPH_FIXTURE,
          agents: [{ id: "b1", label: "Worker", taskWait: unsafe }],
          uses: [],
        }),
      ).toThrow(TypeError);
    }

    const source = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(source).not.toMatch(/Builder|Reviewer|read_file|edit_file|run_tests|dec-B|affectui|https?:\/\//i);
    expect(source).not.toContain("focus-visible:");
    expect(source).not.toContain("FORCED_COLORS_FOCUS_CLASS");

    const harnessCss = readFileSync(resolve(REPO_ROOT, "test/agent-pieces-harness.css"), "utf8");
    const readme = readFileSync(resolve(REPO_ROOT, "README.md"), "utf8");
    expect(harnessCss).toContain('@source "../src/pieces/agent-graph";');
    expect(readme).toContain('@source "../src/pieces/agent-graph";');
  });
});

describe("agent-graph browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-graph",
      title: "AgentGraph interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-graph",
      beforeLabel: "Before graph",
      hostId: "graph-host",
      afterId: "after-graph",
      afterLabel: "After graph",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { AgentGraph, type AgentGraphProps } from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentGraphProps = ${JSON.stringify(SAMPLE_GRAPH_FIXTURE)};
const root = createRoot(document.getElementById("graph-host")!);
let version = 0;
const selectedLog: Array<string | null> = [];

const renderSpec = (spec: AgentGraphProps, remount = true) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(
      <AgentGraph
        key={version}
        {...spec}
        onSelect={(node) => {
          selectedLog.push(node?.id ?? null);
        }}
      />,
    );
  });
};

renderSpec(DEFAULT_SPEC);
const w = window as unknown as {
  __renderGraphSpec: typeof renderSpec;
  __takeSelectedLog: () => Array<string | null>;
};
w.__renderGraphSpec = renderSpec;
w.__takeSelectedLog = () => selectedLog.splice(0, selectedLog.length);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  test(
    "renders readable phone list with 44px touch targets, explicit amber wait on Builder only, and live announcements at 390x844",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        const initial = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>('[data-piece="agent-graph"]')!;
          const svg = document.querySelector<SVGSVGElement>('[data-slot="graph-edges-svg"]');
          const buttons = Array.from(
            card.querySelectorAll<HTMLButtonElement>("button[data-graph-node]"),
          ).map((btn) => {
            const rect = btn.getBoundingClientRect();
            return {
              nodeId: btn.dataset.graphNode,
              slot: btn.getAttribute("data-slot"),
              expanded: btn.getAttribute("aria-expanded"),
              hasWaitBadge: btn.querySelector('[data-slot="graph-node-wait-badge"]') !== null,
              phoneUses: btn.querySelector('[data-slot="graph-node-phone-uses"]')?.textContent?.trim(),
              width: rect.width,
              height: rect.height,
              right: rect.right,
            };
          });
          const live = document.querySelector('[data-slot="graph-announcement"]');
          return {
            cardSlot: card.getAttribute("data-slot"),
            summary: document.querySelector('[data-slot="graph-summary"]')?.textContent?.trim(),
            waitingSummary: document.querySelector('[data-slot="graph-waiting-summary"]')?.textContent?.trim(),
            svgDisplay: svg ? getComputedStyle(svg).display : "none",
            buttons,
            hasDetail: document.querySelector('[data-slot="graph-detail"]') !== null,
            liveRole: live?.getAttribute("role"),
            livePolite: live?.getAttribute("aria-live"),
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(initial.cardSlot).toBe("card");
        expect(initial.summary).toBe("2 agents · 4 tools · 7 uses");
        expect(initial.waitingSummary).toBe("1 task waiting");
        expect(initial.svgDisplay).toBe("none");
        expect(initial.hasDetail).toBe(false);
        expect(initial.liveRole).toBe("status");
        expect(initial.livePolite).toBe("polite");
        expect(initial.overflow).toBe(false);

        expect(
          initial.buttons.map((b) => [b.nodeId, b.slot, b.hasWaitBadge, b.phoneUses]),
        ).toEqual([
          ["agent:builder", "button", true, "Uses: read_file, edit_file, run_tests, grep"],
          ["agent:reviewer", "button", false, "Uses: read_file, run_tests, grep"],
          ["tool:read_file", "button", false, "Used by: Builder, Reviewer"],
          ["tool:edit_file", "button", false, "Used by: Builder"],
          ["tool:run_tests", "button", false, "Used by: Builder, Reviewer"],
          ["tool:grep", "button", false, "Used by: Builder, Reviewer"],
        ]);
        for (const btn of initial.buttons) {
          expect(btn.expanded).toBe("false");
          expect(btn.width).toBeGreaterThanOrEqual(44);
          expect(btn.height).toBeGreaterThanOrEqual(44);
          expect(btn.right).toBeLessThanOrEqual(PHONE_390_VIEWPORT.width + 1);
        }

        // Tap Builder: reveals 4 tools, amber waiting box with text, and live announcement
        await activateControl(page.locator('button[data-graph-node="agent:builder"]'), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:builder",
        );

        const builderDetail = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>('[data-piece="agent-graph"]')!;
          const trigger = document.querySelector<HTMLButtonElement>('button[data-graph-node="agent:builder"]')!;
          const detail = document.querySelector<HTMLElement>('[data-slot="graph-detail"]')!;
          const headingId = detail.querySelector('[data-slot="graph-detail-heading"]')?.id;
          if (!headingId) {
            throw new Error("Expected graph detail heading with a non-empty id");
          }
          const waitBox = detail.querySelector<HTMLElement>('[data-slot="graph-detail-wait"]')!;
          const closeBtn = detail.querySelector<HTMLButtonElement>("button[data-graph-detail-close]")!;
          const closeRect = closeBtn.getBoundingClientRect();
          return {
            expanded: trigger.getAttribute("aria-expanded"),
            controls: trigger.getAttribute("aria-controls"),
            detailId: detail.id,
            detailRole: detail.getAttribute("role"),
            labelledBy: detail.getAttribute("aria-labelledby"),
            headingId,
            related: Array.from(detail.querySelectorAll('[data-slot="graph-detail-related-item"]')).map((el) =>
              el.textContent?.trim(),
            ),
            connectedNodes: Array.from(
              card.querySelectorAll<HTMLElement>('button[data-graph-node][data-related="true"]'),
            ).map((el) => el.dataset.graphNode),
            waitLabel: waitBox.querySelector('[data-slot="graph-detail-wait-label"]')?.textContent?.trim(),
            waitText: waitBox.querySelector('[data-slot="graph-detail-wait-text"]')?.textContent?.trim(),
            waitBg: getComputedStyle(waitBox).backgroundColor,
            cardBg: getComputedStyle(card).backgroundColor,
            announcement: document.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim(),
            closeSlot: closeBtn.getAttribute("data-slot"),
            closeWidth: closeRect.width,
            closeHeight: closeRect.height,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(builderDetail.expanded).toBe("true");
        expect(builderDetail.controls).toBe(builderDetail.detailId);
        expect(builderDetail.detailRole).toBe("region");
        expect(builderDetail.labelledBy).toBe(builderDetail.headingId);
        expect(builderDetail.related).toEqual(["read_file", "edit_file", "run_tests", "grep"]);
        expect(builderDetail.connectedNodes).toEqual([
          "tool:read_file",
          "tool:edit_file",
          "tool:run_tests",
          "tool:grep",
        ]);
        expect(builderDetail.waitLabel).toBe("Task waiting");
        expect(builderDetail.waitText).toBe(BUILDER_WAIT_TEXT);
        expect(builderDetail.waitBg).not.toBe("rgba(0, 0, 0, 0)");
        expect(builderDetail.waitBg).not.toBe(builderDetail.cardBg);
        expect(builderDetail.announcement).toContain(BUILDER_WAIT_TEXT);
        expect(builderDetail.closeSlot).toBe("button");
        expect(builderDetail.closeWidth).toBeGreaterThanOrEqual(44);
        expect(builderDetail.closeHeight).toBeGreaterThanOrEqual(44);
        expect(builderDetail.overflow).toBe(false);

        // Tap edit_file: relates only to Builder and does NOT inherit Builder's wait
        await activateControl(page.locator('button[data-graph-node="tool:edit_file"]'), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "tool:edit_file",
        );
        const editDetail = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>('[data-slot="graph-detail"]')!;
          return {
            related: Array.from(detail.querySelectorAll('[data-slot="graph-detail-related-item"]')).map((el) =>
              el.textContent?.trim(),
            ),
            hasWait: detail.querySelector('[data-slot="graph-detail-wait"]') !== null,
            text: detail.textContent ?? "",
            announcement: document.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim(),
          };
        });
        expect(editDetail.related).toEqual(["Builder"]);
        expect(editDetail.hasWait).toBe(false);
        expect(editDetail.text).not.toContain("dec-B");
        expect(editDetail.announcement).toBe("Selected tool edit_file: used by 1 agent (Builder).");

        // Tap Reviewer: 3 tools, no wait
        await activateControl(page.locator('button[data-graph-node="agent:reviewer"]'), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:reviewer",
        );
        const reviewerDetail = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>('[data-slot="graph-detail"]')!;
          return {
            related: Array.from(detail.querySelectorAll('[data-slot="graph-detail-related-item"]')).map((el) =>
              el.textContent?.trim(),
            ),
            hasWait: detail.querySelector('[data-slot="graph-detail-wait"]') !== null,
            text: detail.textContent ?? "",
          };
        });
        expect(reviewerDetail.related).toEqual(["read_file", "run_tests", "grep"]);
        expect(reviewerDetail.hasWait).toBe(false);
        expect(reviewerDetail.text).not.toContain("dec-B");

        // Close via touch button and verify announcement + onSelect log
        await activateControl(page.locator("button[data-graph-detail-close]"), true);
        await page.waitForFunction(() => document.querySelector('[data-slot="graph-detail"]') === null);
        const afterClose = await page.evaluate(() => ({
          announcement: document.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim(),
          log: (window as unknown as { __takeSelectedLog: () => Array<string | null> }).__takeSelectedLog(),
        }));
        expect(afterClose.announcement).toBe("Closed details for Reviewer.");
        expect(afterClose.log).toEqual(["agent:builder", "tool:edit_file", "agent:reviewer", null]);

        // Removing selected node in place closes without firing onSelect or falling back
        await activateControl(page.locator('button[data-graph-node="agent:builder"]'), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:builder",
        );
        const afterRemoved = await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderGraphSpec: (s: AgentGraphProps, remount?: boolean) => void;
            __takeSelectedLog: () => Array<string | null>;
          };
          w.__takeSelectedLog();
          w.__renderGraphSpec(
            {
              ...base,
              agents: base.agents.filter((a) => a.id !== "builder"),
              uses: base.uses.filter((u) => u.agentId !== "builder"),
            },
            false,
          );
          return {
            hasDetail: document.querySelector('[data-slot="graph-detail"]') !== null,
            log: w.__takeSelectedLog(),
          };
        }, SAMPLE_GRAPH_FIXTURE);
        expect(afterRemoved).toEqual({ hasDetail: false, log: [] });
      });
    },
    25_000,
  );

  test(
    "draws aligned desktop connectors distinguishable without color and supports Tab, Enter, Escape focus return and forced-colors outline at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const geometry = await page.evaluate(() => {
          const canvas = document.querySelector<HTMLElement>('[data-slot="graph-canvas"]')!;
          const svg = document.querySelector<SVGSVGElement>('[data-slot="graph-edges-svg"]')!;
          const svgRect = svg.getBoundingClientRect();
          const readNode = (sel: string) => {
            const btn = document.querySelector<HTMLButtonElement>(sel)!;
            const r = btn.getBoundingClientRect();
            return {
              rawId: btn.dataset.rawId!,
              width: r.width,
              height: r.height,
              left: r.left,
              right: r.right,
              centerY: r.top + r.height / 2,
              unfocusedShadow: getComputedStyle(btn).boxShadow,
            };
          };
          const agents = [
            readNode('button[data-graph-node="agent:builder"]'),
            readNode('button[data-graph-node="agent:reviewer"]'),
          ];
          const tools = [
            readNode('button[data-graph-node="tool:read_file"]'),
            readNode('button[data-graph-node="tool:edit_file"]'),
            readNode('button[data-graph-node="tool:run_tests"]'),
            readNode('button[data-graph-node="tool:grep"]'),
          ];
          const paths = Array.from(svg.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"]')).map(
            (path) => {
              const ctm = path.getScreenCTM()!;
              const project = (x: number, y: number) => ({
                x: ctm.a * x + ctm.c * y + ctm.e,
                y: ctm.b * x + ctm.d * y + ctm.f,
              });
              const start = path.getPointAtLength(0);
              const end = path.getPointAtLength(path.getTotalLength());
              return {
                agentId: path.dataset.agentId!,
                toolId: path.dataset.toolId!,
                linePattern: path.dataset.linePattern!,
                dashArray: path.getAttribute("stroke-dasharray"),
                start: project(start.x, start.y),
                end: project(end.x, end.y),
              };
            },
          );
          return {
            canvasDisplay: getComputedStyle(canvas).display,
            svgDisplay: getComputedStyle(svg).display,
            svgWidth: svgRect.width,
            svgHeight: svgRect.height,
            agents,
            tools,
            paths,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(geometry.canvasDisplay).toBe("grid");
        expect(geometry.svgDisplay).toBe("block");
        expect(geometry.svgWidth).toBeGreaterThan(60);
        expect(geometry.svgHeight).toBeGreaterThan(150);
        expect(geometry.overflow).toBe(false);
        expect(geometry.paths).toHaveLength(7);

        for (const node of [...geometry.agents, ...geometry.tools]) {
          expect(node.width).toBeGreaterThanOrEqual(44);
          expect(node.height).toBeGreaterThanOrEqual(44);
        }
        expect(geometry.agents[0]!.right).toBeLessThan(geometry.tools[0]!.left);

        const builderPaths = geometry.paths.filter((p) => p.agentId === "builder");
        const reviewerPaths = geometry.paths.filter((p) => p.agentId === "reviewer");
        expect(builderPaths).toHaveLength(4);
        expect(reviewerPaths).toHaveLength(3);
        for (const p of builderPaths) {
          expect(p.linePattern).toBe("solid");
          expect(p.dashArray).toBeNull();
        }
        for (const p of reviewerPaths) {
          expect(p.linePattern).toBe("dashed");
          expect(p.dashArray).toBe("6 4");
        }

        const agentCenterByRawId = new Map(geometry.agents.map((a) => [a.rawId, a.centerY]));
        const toolCenterByRawId = new Map(geometry.tools.map((t) => [t.rawId, t.centerY]));
        for (const p of geometry.paths) {
          expect(Math.abs(p.start.y - agentCenterByRawId.get(p.agentId)!)).toBeLessThanOrEqual(3);
          expect(Math.abs(p.end.y - toolCenterByRawId.get(p.toolId)!)).toBeLessThanOrEqual(3);
        }

        const builderUnfocusedShadow = geometry.agents[0]!.unfocusedShadow;
        const reviewerUnfocusedShadow = geometry.agents[1]!.unfocusedShadow;

        await page.locator("#before-graph").focus();
        await page.keyboard.press("Tab");
        await page.waitForFunction((unfocusedShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>('button[data-graph-node="agent:builder"]');
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== unfocusedShadow,
          );
        }, builderUnfocusedShadow);

        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:builder",
        );

        const openState = await page.evaluate(() => ({
          highlighted: Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="true"]'),
          ).map((p) => `${p.dataset.agentId}->${p.dataset.toolId}`),
          dimmedDashes: Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="false"]'),
          ).map((p) => p.getAttribute("stroke-dasharray")),
          waitText: document.querySelector('[data-slot="graph-detail-wait-text"]')?.textContent?.trim(),
        }));
        expect(openState.highlighted).toEqual([
          "builder->read_file",
          "builder->edit_file",
          "builder->run_tests",
          "builder->grep",
        ]);
        expect(openState.dimmedDashes).toEqual(["3 4", "3 4", "3 4"]);
        expect(openState.waitText).toBe(BUILDER_WAIT_TEXT);

        const expectForcedColorsOutline = async (activeSelector: string, idleSelector: string) => {
          await page.emulateMedia({ forcedColors: "active" });
          try {
            const state = await page.evaluate(
              ({ activeSel, idleSel }) => {
                const card = document.querySelector<HTMLElement>('[data-piece="agent-graph"]')!;
                const activeEl = document.querySelector<HTMLButtonElement>(activeSel)!;
                const idleEl = document.querySelector<HTMLButtonElement>(idleSel)!;
                const style = getComputedStyle(activeEl);
                return {
                  forced: window.matchMedia("(forced-colors: active)").matches,
                  focusVisible: activeEl.matches(":focus-visible"),
                  boxShadow: style.boxShadow,
                  outlineStyle: style.outlineStyle,
                  outlineWidth: parseFloat(style.outlineWidth),
                  outlineOffset: parseFloat(style.outlineOffset),
                  outlineColor: style.outlineColor,
                  cardBg: getComputedStyle(card).backgroundColor,
                  idleOutlineStyle: getComputedStyle(idleEl).outlineStyle,
                };
              },
              { activeSel: activeSelector, idleSel: idleSelector },
            );
            expect(state.forced).toBe(true);
            expect(state.focusVisible).toBe(true);
            expect(state.boxShadow).toBe("none");
            expect(state.outlineStyle).toBe("solid");
            expect(state.outlineWidth).toBeGreaterThanOrEqual(2);
            expect(state.outlineOffset).toBeGreaterThanOrEqual(2);
            expect(state.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
            expect(state.outlineColor).not.toBe("transparent");
            expect(state.outlineColor).not.toBe(state.cardBg);
            expect(state.idleOutlineStyle).toBe("none");
          } finally {
            await page.emulateMedia({ forcedColors: "none" });
          }
        };

        // Tab past remaining 5 node buttons into detail Close button
        for (let i = 0; i < 6; i += 1) await page.keyboard.press("Tab");
        expect(
          await page.evaluate(() => document.activeElement?.hasAttribute("data-graph-detail-close") ?? false),
        ).toBe(true);
        await expectForcedColorsOutline(
          "button[data-graph-detail-close]",
          'button[data-graph-node="agent:builder"]',
        );

        // Escape closes and returns visible keyboard focus to Builder trigger
        await page.keyboard.press("Escape");
        await page.waitForFunction((unfocusedShadow: string) => {
          const detail = document.querySelector('[data-slot="graph-detail"]');
          const trigger = document.querySelector<HTMLButtonElement>('button[data-graph-node="agent:builder"]');
          return Boolean(
            detail === null &&
              trigger &&
              trigger.getAttribute("aria-expanded") === "false" &&
              document.activeElement === trigger &&
              trigger.matches(":focus-visible") &&
              getComputedStyle(trigger).boxShadow !== unfocusedShadow,
          );
        }, builderUnfocusedShadow);
        await expectForcedColorsOutline(
          'button[data-graph-node="agent:builder"]',
          'button[data-graph-node="agent:reviewer"]',
        );

        // Tab to Reviewer -> Enter opens without wait -> Escape returns focus to Reviewer
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:reviewer",
        );
        expect(
          await page.evaluate(() => document.querySelector('[data-slot="graph-detail-wait"]') === null),
        ).toBe(true);

        await page.keyboard.press("Escape");
        await page.waitForFunction((unfocusedShadow: string) => {
          const detail = document.querySelector('[data-slot="graph-detail"]');
          const trigger = document.querySelector<HTMLButtonElement>('button[data-graph-node="agent:reviewer"]');
          return Boolean(
            detail === null &&
              trigger &&
              document.activeElement === trigger &&
              trigger.matches(":focus-visible") &&
              getComputedStyle(trigger).boxShadow !== unfocusedShadow,
          );
        }, reviewerUnfocusedShadow);
      });
    },
    25_000,
  );

  test(
    "wraps long node labels, relationships, and waiting text cleanly at 320 px without clipping or overflow",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        await page.evaluate((spec: AgentGraphProps) => {
          (window as unknown as { __renderGraphSpec: (next: AgentGraphProps) => void }).__renderGraphSpec(spec);
        }, LONG_NARROW_FIXTURE);

        const audit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>('[data-piece="agent-graph"]')!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];

          if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
            violations.push(`card bounds exceed viewport ${window.innerWidth}`);
          }

          for (const el of [card, ...Array.from(card.querySelectorAll<Element>("*"))]) {
            if (el.namespaceURI === "http://www.w3.org/2000/svg" || el.closest("[hidden]")) continue;
            const style = getComputedStyle(el);
            if (style.display === "none") continue;
            const rect = el.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) continue;

            const slot = el.getAttribute("data-slot") ?? el.tagName.toLowerCase();
            if (style.overflowX === "hidden" || style.overflowX === "clip") {
              violations.push(`overflow-x=${style.overflowX} on ${slot}`);
            }
            if (style.textOverflow === "ellipsis") violations.push(`text-overflow=ellipsis on ${slot}`);
            const lineClamp = style.getPropertyValue("-webkit-line-clamp").trim();
            if (lineClamp && lineClamp !== "none") violations.push(`line-clamp=${lineClamp} on ${slot}`);
            if (rect.left < cardRect.left - 1 || rect.right > cardRect.right + 1) {
              violations.push(`element ${slot} exceeds card bounds`);
            }
            if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
              violations.push(`element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`);
            }
          }

          let wrappedTextNodes = 0;
          const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
          let current: Node | null = walker.nextNode();
          while (current) {
            const value = current.nodeValue?.trim() ?? "";
            const parent = current.parentElement;
            if (
              value.length > 0 &&
              parent &&
              parent.namespaceURI !== "http://www.w3.org/2000/svg" &&
              !parent.closest("[hidden]") &&
              getComputedStyle(parent).display !== "none"
            ) {
              const range = document.createRange();
              range.selectNodeContents(current);
              const lineRects = Array.from(range.getClientRects()).filter(
                (r) => r.width > 0.5 && r.height > 0.5,
              );
              if (lineRects.length >= 2) wrappedTextNodes += 1;
              for (const line of lineRects) {
                if (line.left < cardRect.left - 1 || line.right > cardRect.right + 1) {
                  violations.push(`text "${value.slice(0, 24)}" exceeds card bounds`);
                }
              }
            }
            current = walker.nextNode();
          }

          const buttons = Array.from(card.querySelectorAll<HTMLButtonElement>("button")).map((btn) => {
            const r = btn.getBoundingClientRect();
            return { width: r.width, height: r.height };
          });

          return {
            viewportWidth: window.innerWidth,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            violations,
            wrappedTextNodes,
            buttons,
          };
        });

        expect(audit.viewportWidth).toBe(320);
        expect(audit.overflow).toBe(false);
        expect(audit.violations).toEqual([]);
        expect(audit.wrappedTextNodes).toBeGreaterThanOrEqual(2);
        expect(audit.buttons.length).toBe(5);
        for (const btn of audit.buttons) {
          expect(btn.width).toBeGreaterThanOrEqual(44);
          expect(btn.height).toBeGreaterThanOrEqual(44);
        }
      });
    },
    25_000,
  );
});
