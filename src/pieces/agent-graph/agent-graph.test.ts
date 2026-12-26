import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { T14AgentGraphApp } from "../../demos/t14-agent-graph/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_BUILDER_WAIT_TEXT,
  T14_GRAPH_AGENTS,
  T14_GRAPH_MODEL,
  T14_GRAPH_SUMMARY_TEXT,
  T14_GRAPH_TOOLS,
  T14_GRAPH_USES,
} from "../../demos/t14-agent-graph/data.ts";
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

const SUPPORTED_SIZE_FIXTURE: AgentGraphProps = {
  title: "Supported size agent graph",
  agents: [
    { id: "planner", label: "Planner" },
    { id: "builder", label: "Builder", taskWait: BUILDER_WAIT_TEXT },
    { id: "reviewer", label: "Reviewer" },
    { id: "tester", label: "Tester" },
    { id: "auditor", label: "Auditor" },
    { id: "deployer", label: "Deployer" },
  ],
  tools: [
    { id: "read_file", label: "read_file" },
    { id: "edit_file", label: "edit_file" },
    { id: "grep", label: "grep" },
    { id: "run_tests", label: "run_tests" },
    { id: "typecheck", label: "typecheck" },
    { id: "lint", label: "lint" },
    { id: "diff_check", label: "diff_check" },
    { id: "deploy_check", label: "deploy_check" },
  ],
  uses: [
    { agentId: "planner", toolId: "read_file", count: 20 },
    { agentId: "planner", toolId: "grep" },
    { agentId: "builder", toolId: "read_file" },
    { agentId: "builder", toolId: "edit_file" },
    { agentId: "builder", toolId: "run_tests" },
    { agentId: "builder", toolId: "typecheck" },
    { agentId: "reviewer", toolId: "read_file" },
    { agentId: "reviewer", toolId: "grep" },
    { agentId: "reviewer", toolId: "diff_check" },
    { agentId: "tester", toolId: "run_tests" },
    { agentId: "tester", toolId: "typecheck" },
    { agentId: "tester", toolId: "lint" },
    { agentId: "auditor", toolId: "read_file" },
    { agentId: "auditor", toolId: "diff_check" },
    { agentId: "deployer", toolId: "lint" },
    { agentId: "deployer", toolId: "deploy_check" },
  ],
};

describe("agent-graph pure model, formatting, and validation", () => {
  test("builds bipartite relationships, disjoint keys, non-color patterns, and explicit-only task waits", () => {
    const model = buildAgentGraphModel(SAMPLE_GRAPH_FIXTURE);
    expect(formatGraphSummary(model)).toBe("2 agents · 4 tools · 7 connections");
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

    const countedGraph = buildAgentGraphModel({
      agents: [{ id: "worker", label: "Worker" }],
      tools: [{ id: "search", label: "search" }],
      uses: [{ agentId: "worker", toolId: "search", count: 20 }],
    });
    expect(formatGraphSummary(countedGraph)).toBe("1 agent · 1 tool · 1 connection");
    const countedHtml = renderToStaticMarkup(
      React.createElement(AgentGraph, {
        agents: [{ id: "worker", label: "Worker" }],
        tools: [{ id: "search", label: "search" }],
        uses: [{ agentId: "worker", toolId: "search", count: 20 }],
        selectedId: "agent:worker",
      }),
    );
    expect(countedHtml).toContain("1 agent · 1 tool · 1 connection");
    expect(countedHtml).toContain("search · 20 uses");

    const supportedModel = buildAgentGraphModel(SUPPORTED_SIZE_FIXTURE);
    expect(formatGraphSummary(supportedModel)).toBe("6 agents · 8 tools · 16 connections");
    expect(supportedModel.agents.map((a) => a.linePattern)).toEqual([
      "solid",
      "dashed",
      "dotted",
      "dash-dot",
      "solid",
      "dashed",
    ]);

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

    const emptyHtml = renderToStaticMarkup(
      React.createElement(AgentGraph, { agents: [], tools: [], uses: [] }),
    );
    expect(emptyHtml).toContain(EMPTY_GRAPH_TEXT);
    expect(emptyHtml).toContain("0 agents · 0 tools · 0 connections");

    expect(
      renderToStaticMarkup(
        React.createElement(AgentGraph, { ...SAMPLE_GRAPH_FIXTURE, selectedId: "agent:missing" }),
      ),
    ).not.toContain('data-slot="graph-detail"');
  });

  test("validates props and preserves unambiguous pair identity", () => {
    expect(() => validateAgentGraphProps(SAMPLE_GRAPH_FIXTURE)).not.toThrow();

    const separatorPairs: AgentGraphProps = {
      agents: [
        { id: "a->tool:b", label: "Alpha" },
        { id: "a", label: "Beta" },
        { id: 'x","y', label: "Gamma" },
        { id: "x", label: "Delta" },
      ],
      tools: [
        { id: "c", label: "tool_c" },
        { id: "b->tool:c", label: "tool_bc" },
        { id: "z", label: "tool_z" },
        { id: 'y","z', label: "tool_yz" },
      ],
      uses: [
        { agentId: "a->tool:b", toolId: "c" },
        { agentId: "a", toolId: "b->tool:c" },
        { agentId: 'x","y', toolId: "z" },
        { agentId: "x", toolId: 'y","z' },
      ],
    };
    const separatorModel = buildAgentGraphModel(separatorPairs);
    expect(separatorModel.uses).toHaveLength(4);
    expect(new Set(separatorModel.uses.map((u) => u.id)).size).toBe(4);

    expect(() =>
      validateAgentGraphProps({
        ...separatorPairs,
        uses: [
          { agentId: "a->tool:b", toolId: "c" },
          { agentId: "a->tool:b", toolId: "c" },
        ],
      }),
    ).toThrow(TypeError);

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
  });

  test("t14-agent-graph demo renders Orchard T-14 snapshot with explicit Builder wait only and served assets under 400000 bytes", () => {
    expect(T14_GRAPH_AGENTS.map((a) => [a.id, a.label, a.role, a.taskWait])).toEqual([
      ["builder", "Builder", "Two runs combined", "Waiting on you: dec-B Merge T-14"],
      ["reviewer", "Reviewer", "First review only", undefined],
    ]);
    expect(T14_GRAPH_TOOLS.map((t) => [t.id, t.label])).toEqual([
      ["read_file", "read_file"],
      ["edit_file", "edit_file"],
      ["run_tests", "run_tests"],
      ["grep", "grep"],
    ]);
    expect(T14_GRAPH_USES).toEqual([
      { agentId: "builder", toolId: "read_file", count: 2 },
      { agentId: "builder", toolId: "edit_file", count: 2 },
      { agentId: "builder", toolId: "run_tests", count: 3 },
      { agentId: "builder", toolId: "grep", count: 2 },
      { agentId: "reviewer", toolId: "read_file", count: 1 },
      { agentId: "reviewer", toolId: "run_tests", count: 1 },
      { agentId: "reviewer", toolId: "grep", count: 1 },
    ]);
    expect(T14_GRAPH_MODEL.uses).toHaveLength(7);
    expect(T14_GRAPH_SUMMARY_TEXT).toBe("2 agents · 4 tools · 7 connections");

    const closedHtml = renderToStaticMarkup(React.createElement(T14AgentGraphApp));
    expect(closedHtml).toContain('data-piece="agent-graph"');
    expect(closedHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(closedHtml).toContain("Practice · invented data · nothing is sent");
    expect(closedHtml).toContain(
      "Read-only Orchard T-14 snapshot after second review · 8:00 AM",
    );
    expect(closedHtml).toContain("2 agents · 4 tools · 7 connections");
    expect(closedHtml).toContain("1 task waiting");
    expect(closedHtml).toContain("not inferred from tool calls");
    expect(closedHtml).not.toContain('data-slot="graph-detail"');
    expect(closedHtml).not.toContain("dec-B");
    expect(closedHtml).not.toContain("Waiting on you");

    const builderHtml = renderToStaticMarkup(
      React.createElement(T14AgentGraphApp, {
        initialSelectedId: formatAgentNodeId("builder"),
      }),
    );
    expect(builderHtml).toContain('data-slot="graph-detail-wait"');
    expect(builderHtml).toContain(T14_BUILDER_WAIT_TEXT);
    expect(builderHtml).toContain(">Waiting on you: dec-B Merge T-14</p>");
    expect(builderHtml).not.toContain("Waiting on you: Waiting on you:");
    expect(builderHtml).not.toContain("Task waiting: Task waiting");
    expect(builderHtml).toContain("read_file · 2 uses");
    expect(builderHtml).toContain("edit_file · 2 uses");
    expect(builderHtml).toContain("run_tests · 3 uses");
    expect(builderHtml).toContain("grep · 2 uses");

    const reviewerHtml = renderToStaticMarkup(
      React.createElement(T14AgentGraphApp, {
        initialSelectedId: formatAgentNodeId("reviewer"),
      }),
    );
    expect(reviewerHtml).toContain("read_file · 1 use");
    expect(reviewerHtml).toContain("run_tests · 1 use");
    expect(reviewerHtml).toContain("grep · 1 use");
    expect(reviewerHtml).not.toContain('data-slot="graph-detail-wait"');
    expect(reviewerHtml).not.toContain("dec-B");
    expect(reviewerHtml).not.toContain("Waiting on you");

    const editToolHtml = renderToStaticMarkup(
      React.createElement(T14AgentGraphApp, {
        initialSelectedId: formatToolNodeId("edit_file"),
      }),
    );
    expect(editToolHtml).toContain("Used by agents (1)");
    expect(editToolHtml).toContain("Builder · 2 uses");
    expect(editToolHtml).not.toContain('data-slot="graph-detail-wait"');
    expect(editToolHtml).not.toContain("dec-B");
    expect(editToolHtml).not.toContain("Waiting on you");

    const demoSrcDir = resolve(import.meta.dir, "../../demos/t14-agent-graph");
    const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-agent-graph");
    const bundlePath = resolve(demoOutDir, "t14-agent-graph.js");
    const htmlPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-agent-graph.THIRD-PARTY-NOTICES.txt",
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
    expect(scan.exports).toContain("mountT14AgentGraph");
    expect(scan.exports).toContain("mount");
    expect(/@property\b/.test(bundle)).toBe(false);

    const indexHtml = readFileSync(htmlPath, "utf8");
    expect(indexHtml).toContain("./t14-agent-graph.js");
    expect(indexHtml).not.toMatch(/https?:\/\//);
    expect(readFileSync(noticesPath, "utf8")).toBe(
      readFileSync(resolve(demoSrcDir, "THIRD-PARTY-NOTICES.txt"), "utf8"),
    );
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
let setHostSpec: React.Dispatch<React.SetStateAction<AgentGraphProps>> | null = null;

function ControlledGraphHost({ initialSpec }: { initialSpec: AgentGraphProps }) {
  const [spec, setSpec] = React.useState<AgentGraphProps>(initialSpec);
  setHostSpec = setSpec;
  return (
    <AgentGraph
      {...spec}
      onSelect={(node) => {
        selectedLog.push(node?.id ?? null);
        setSpec((prev) => ({ ...prev, selectedId: node?.id ?? null }));
      }}
    />
  );
}

const renderSpec = (spec: AgentGraphProps, remount = true) => {
  if (remount) version += 1;
  setHostSpec = null;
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

const renderControlledSpec = (spec: AgentGraphProps, remount = true) => {
  if (remount || !setHostSpec) {
    version += 1;
    flushSync(() => {
      root.render(<ControlledGraphHost key={version} initialSpec={spec} />);
    });
    return;
  }
  flushSync(() => {
    setHostSpec!(spec);
  });
};

let iframeRoot: ReturnType<typeof createRoot> | null = null;
const renderInContainer = (container: HTMLElement | null, spec?: AgentGraphProps) => {
  if (iframeRoot) {
    flushSync(() => {
      iframeRoot!.unmount();
    });
    iframeRoot = null;
  }
  if (!container || !spec) return;
  iframeRoot = createRoot(container);
  flushSync(() => {
    iframeRoot!.render(<AgentGraph {...spec} />);
  });
};

renderSpec(DEFAULT_SPEC);
const w = window as unknown as {
  __renderGraphSpec: typeof renderSpec;
  __renderControlledGraphSpec: typeof renderControlledSpec;
  __renderGraphInContainer: typeof renderInContainer;
  __takeSelectedLog: () => Array<string | null>;
};
w.__renderGraphSpec = renderSpec;
w.__renderControlledGraphSpec = renderControlledSpec;
w.__renderGraphInContainer = renderInContainer;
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
        expect(initial.summary).toBe("2 agents · 4 tools · 7 connections");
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
          const labelId = detail.querySelector('[data-slot="graph-detail-label"]')?.id;
          if (!headingId || !labelId) {
            throw new Error("Expected graph detail heading and label with non-empty ids");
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
            labelId,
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
        expect(builderDetail.headingId).not.toBe(builderDetail.labelId);
        expect(builderDetail.labelledBy).toBe(`${builderDetail.headingId} ${builderDetail.labelId}`);
        const builderRegion = page.getByRole("region", { name: "Agent details Builder", exact: true });
        expect(await builderRegion.count()).toBe(1);
        expect(await builderRegion.getAttribute("id")).toBe(builderDetail.detailId);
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
        const editRegion = page.getByRole("region", { name: "Tool details edit_file", exact: true });
        expect(await editRegion.count()).toBe(1);
        expect(await editRegion.getAttribute("data-node-id")).toBe("tool:edit_file");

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
            activeNodeId:
              document.activeElement instanceof HTMLElement
                ? (document.activeElement.dataset.graphNode ?? null)
                : null,
            announcement: document.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim(),
            log: w.__takeSelectedLog(),
          };
        }, SAMPLE_GRAPH_FIXTURE);
        expect(afterRemoved).toEqual({
          hasDetail: false,
          activeNodeId: "agent:reviewer",
          announcement: "Closed details for Builder.",
          log: [],
        });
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
              const strokeWidth =
                parseFloat(getComputedStyle(path).strokeWidth) ||
                Number(path.getAttribute("stroke-width") ?? 0);
              return {
                agentId: path.dataset.agentId!,
                toolId: path.dataset.toolId!,
                linePattern: path.dataset.linePattern!,
                dashArray: path.getAttribute("stroke-dasharray"),
                strokeWidth,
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
        const agentRightByRawId = new Map(geometry.agents.map((a) => [a.rawId, a.right]));
        const toolCenterByRawId = new Map(geometry.tools.map((t) => [t.rawId, t.centerY]));
        const toolLeftByRawId = new Map(geometry.tools.map((t) => [t.rawId, t.left]));
        for (const p of geometry.paths) {
          expect(Math.abs(p.start.y - agentCenterByRawId.get(p.agentId)!)).toBeLessThanOrEqual(3);
          expect(Math.abs(p.end.y - toolCenterByRawId.get(p.toolId)!)).toBeLessThanOrEqual(3);
          const startInset = p.start.x - agentRightByRawId.get(p.agentId)!;
          const endInset = toolLeftByRawId.get(p.toolId)! - p.end.x;
          expect(startInset).toBeLessThanOrEqual(8);
          expect(endInset).toBeLessThanOrEqual(8);
          expect(startInset - p.strokeWidth / 2).toBeGreaterThan(4);
          expect(endInset - p.strokeWidth / 2).toBeGreaterThan(4);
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
          ).map((p) => ({
            pair: `${p.dataset.agentId}->${p.dataset.toolId}`,
            linePattern: p.dataset.linePattern,
            dashArray: p.getAttribute("stroke-dasharray"),
          })),
          dimmed: Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="false"]'),
          ).map((p) => ({
            pair: `${p.dataset.agentId}->${p.dataset.toolId}`,
            linePattern: p.dataset.linePattern,
            dashArray: p.getAttribute("stroke-dasharray"),
          })),
          highlightedEndpoints: Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="true"]'),
          ).flatMap((p) => {
            const ctm = p.getScreenCTM()!;
            const start = p.getPointAtLength(0);
            const end = p.getPointAtLength(p.getTotalLength());
            const agentRight = document
              .querySelector<HTMLButtonElement>(`button[data-graph-node="agent:${p.dataset.agentId}"]`)!
              .getBoundingClientRect().right;
            const toolLeft = document
              .querySelector<HTMLButtonElement>(`button[data-graph-node="tool:${p.dataset.toolId}"]`)!
              .getBoundingClientRect().left;
            const halfStroke =
              (parseFloat(getComputedStyle(p).strokeWidth) ||
                Number(p.getAttribute("stroke-width") ?? 0)) / 2;
            return [
              { inset: ctm.a * start.x + ctm.c * start.y + ctm.e - agentRight, halfStroke },
              { inset: toolLeft - (ctm.a * end.x + ctm.c * end.y + ctm.e), halfStroke },
            ];
          }),
          activeIsClose: document.activeElement?.hasAttribute("data-graph-detail-close") ?? false,
          waitText: document.querySelector('[data-slot="graph-detail-wait-text"]')?.textContent?.trim(),
        }));
        expect(openState.highlighted).toEqual([
          { pair: "builder->read_file", linePattern: "solid", dashArray: null },
          { pair: "builder->edit_file", linePattern: "solid", dashArray: null },
          { pair: "builder->run_tests", linePattern: "solid", dashArray: null },
          { pair: "builder->grep", linePattern: "solid", dashArray: null },
        ]);
        expect(openState.dimmed).toEqual([
          { pair: "reviewer->read_file", linePattern: "dashed", dashArray: "6 4" },
          { pair: "reviewer->run_tests", linePattern: "dashed", dashArray: "6 4" },
          { pair: "reviewer->grep", linePattern: "dashed", dashArray: "6 4" },
        ]);
        for (const ep of openState.highlightedEndpoints) {
          expect(ep.halfStroke).toBeGreaterThanOrEqual(1.5);
          expect(ep.inset).toBeLessThanOrEqual(8);
          expect(ep.inset - ep.halfStroke).toBeGreaterThan(4);
        }
        expect(openState.activeIsClose).toBe(true);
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

        // Opening moves visible keyboard focus directly to the detail Close button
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

        // Tab to Reviewer -> Enter opens without wait, preserves dashed legend pattern while selected -> Escape returns focus
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:reviewer",
        );
        const reviewerOpenState = await page.evaluate(() => ({
          hasWait: document.querySelector('[data-slot="graph-detail-wait"]') !== null,
          activeIsClose: document.activeElement?.hasAttribute("data-graph-detail-close") ?? false,
          highlightedPatterns: Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="true"]'),
          ).map((p) => [p.dataset.linePattern, p.getAttribute("stroke-dasharray")]),
          dimmedPatterns: Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="false"]'),
          ).map((p) => [p.dataset.linePattern, p.getAttribute("stroke-dasharray")]),
        }));
        expect(reviewerOpenState.hasWait).toBe(false);
        expect(reviewerOpenState.activeIsClose).toBe(true);
        expect(reviewerOpenState.highlightedPatterns).toEqual([
          ["dashed", "6 4"],
          ["dashed", "6 4"],
          ["dashed", "6 4"],
        ]);
        expect(reviewerOpenState.dimmedPatterns).toEqual([
          ["solid", null],
          ["solid", null],
          ["solid", null],
          ["solid", null],
        ]);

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

        // Selecting a shared tool preserves distinct agent legend patterns on its highlighted edges
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "tool:read_file",
        );
        const sharedToolPatterns = await page.evaluate(() =>
          Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="true"]'),
          ).map((p) => [p.dataset.agentId, p.dataset.linePattern, p.getAttribute("stroke-dasharray")]),
        );
        expect(sharedToolPatterns).toEqual([
          ["builder", "solid", null],
          ["reviewer", "dashed", "6 4"],
        ]);

        // Small root font sizes (10px, 11px) keep desktop connector endpoints within 8px and clear of 4px focus rings
        const assertDashedVisibleEnds = async () => {
          await page.evaluate(
            () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
          );
          const dashedEdges = await page.evaluate(() => {
            const svg = document.querySelector<SVGSVGElement>('[data-slot="graph-edges-svg"]')!;
            return Array.from(
              svg.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-line-pattern="dashed"]'),
            ).map((p) => {
              const ctm = p.getScreenCTM()!;
              const totalUserLen = p.getTotalLength();
              const samples = 200;
              const pts: Array<{ s: number; x: number }> = [];
              let arcLen = 0;
              let prevX = 0;
              let prevY = 0;
              for (let i = 0; i <= samples; i += 1) {
                const pt = p.getPointAtLength((i / samples) * totalUserLen);
                const x = ctm.a * pt.x + ctm.c * pt.y + ctm.e;
                const y = ctm.b * pt.x + ctm.d * pt.y + ctm.f;
                if (i > 0) arcLen += Math.hypot(x - prevX, y - prevY);
                pts.push({ s: arcLen, x });
                prevX = x;
                prevY = y;
              }
              const xAtArc = (targetS: number) => {
                const clamped = Math.max(0, Math.min(arcLen, targetS));
                for (let i = 1; i < pts.length; i += 1) {
                  const b = pts[i]!;
                  if (b.s >= clamped) {
                    const a = pts[i - 1]!;
                    const span = b.s - a.s;
                    return span > 0 ? a.x + ((clamped - a.s) / span) * (b.x - a.x) : a.x;
                  }
                }
                return pts[pts.length - 1]!.x;
              };
              const st = getComputedStyle(p);
              const dashArray = p.getAttribute("stroke-dasharray") ?? "";
              const [dash = 0, gap = 0] = dashArray.trim().split(/[\s,]+/).map(Number);
              const period = dash + gap;
              const offset = parseFloat(st.strokeDashoffset) || 0;
              const halfStroke =
                (parseFloat(st.strokeWidth) || Number(p.getAttribute("stroke-width") ?? 0)) / 2;
              const startPhase = ((offset % period) + period) % period;
              const startGap = startPhase < dash ? 0 : period - startPhase;
              const endPhase = (((arcLen + offset) % period) + period) % period;
              const endGap = endPhase === 0 ? gap : endPhase <= dash ? 0 : endPhase - dash;
              const agentRight = document
                .querySelector<HTMLButtonElement>(`button[data-graph-node="agent:${p.dataset.agentId}"]`)!
                .getBoundingClientRect().right;
              const toolLeft = document
                .querySelector<HTMLButtonElement>(`button[data-graph-node="tool:${p.dataset.toolId}"]`)!
                .getBoundingClientRect().left;
              return {
                pair: `${p.dataset.agentId}->${p.dataset.toolId}`,
                dashArray,
                gap,
                halfStroke,
                visibleStartReach: xAtArc(startGap) - agentRight - halfStroke,
                visibleEndReach: toolLeft - xAtArc(arcLen - endGap) - halfStroke,
              };
            });
          });
          expect(dashedEdges.map((e) => e.pair)).toEqual([
            "reviewer->read_file",
            "reviewer->run_tests",
            "reviewer->grep",
          ]);
          for (const edge of dashedEdges) {
            expect(edge.dashArray).toBe("6 4");
            expect(edge.gap - 2 * edge.halfStroke).toBeGreaterThanOrEqual(1);
            expect(edge.visibleStartReach).toBeLessThanOrEqual(8);
            expect(edge.visibleEndReach).toBeLessThanOrEqual(8);
            expect(edge.visibleStartReach).toBeGreaterThanOrEqual(5);
            expect(edge.visibleEndReach).toBeGreaterThanOrEqual(5);
          }
        };

        try {
          for (const rootPx of [10, 11]) {
            const smallRoot = await page.evaluate((px: number) => {
              document.documentElement.style.fontSize = `${px}px`;
              const svg = document.querySelector<SVGSVGElement>('[data-slot="graph-edges-svg"]')!;
              const svgStyle = getComputedStyle(svg);
              const edges = Array.from(svg.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"]')).map((p) => {
                const ctm = p.getScreenCTM()!;
                const start = p.getPointAtLength(0);
                const end = p.getPointAtLength(p.getTotalLength());
                const agentRight = document
                  .querySelector<HTMLButtonElement>(`button[data-graph-node="agent:${p.dataset.agentId}"]`)!
                  .getBoundingClientRect().right;
                const toolLeft = document
                  .querySelector<HTMLButtonElement>(`button[data-graph-node="tool:${p.dataset.toolId}"]`)!
                  .getBoundingClientRect().left;
                const halfStroke =
                  (parseFloat(getComputedStyle(p).strokeWidth) ||
                    Number(p.getAttribute("stroke-width") ?? 0)) / 2;
                return {
                  highlighted: p.dataset.highlighted === "true",
                  trackWidth: toolLeft - agentRight,
                  startInset: ctm.a * start.x + ctm.c * start.y + ctm.e - agentRight,
                  endInset: toolLeft - (ctm.a * end.x + ctm.c * end.y + ctm.e),
                  halfStroke,
                };
              });
              return {
                rootFontSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
                svgWidth: svg.getBoundingClientRect().width,
                svgOverflowX: svgStyle.overflowX,
                svgOverflowY: svgStyle.overflowY,
                overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
                edges,
              };
            }, rootPx);

            expect(smallRoot.rootFontSize).toBe(rootPx);
            expect(smallRoot.svgOverflowX).toBe("visible");
            expect(smallRoot.svgOverflowY).toBe("visible");
            expect(smallRoot.overflow).toBe(false);
            expect(smallRoot.edges).toHaveLength(7);
            const highlighted = smallRoot.edges.filter((e) => e.highlighted);
            expect(highlighted).toHaveLength(2);
            for (const edge of smallRoot.edges) {
              expect(Math.abs(edge.trackWidth - 6 * rootPx)).toBeLessThanOrEqual(1);
              expect(smallRoot.svgWidth).toBeLessThan(edge.trackWidth);
              expect(edge.startInset).toBeLessThanOrEqual(8);
              expect(edge.endInset).toBeLessThanOrEqual(8);
              expect(edge.startInset - edge.halfStroke).toBeGreaterThan(4);
              expect(edge.endInset - edge.halfStroke).toBeGreaterThan(4);
            }
            for (const edge of highlighted) {
              expect(edge.halfStroke).toBeGreaterThanOrEqual(1.5);
            }
            await assertDashedVisibleEnds();
          }
        } finally {
          await page.evaluate(() => {
            document.documentElement.style.fontSize = "";
          });
        }
        await assertDashedVisibleEnds();

        // Distinct separator-containing IDs render as separate desktop edges without React key collisions
        const separatorRendered = await page.evaluate(() => {
          const w = window as unknown as { __renderGraphSpec: (next: AgentGraphProps) => void };
          w.__renderGraphSpec({
            agents: [
              { id: "a->tool:b", label: "Alpha" },
              { id: "a", label: "Beta" },
            ],
            tools: [
              { id: "c", label: "tool_c" },
              { id: "b->tool:c", label: "tool_bc" },
            ],
            uses: [
              { agentId: "a->tool:b", toolId: "c" },
              { agentId: "a", toolId: "b->tool:c" },
            ],
          });
          return Array.from(document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"]')).map(
            (p) => [p.dataset.agentId, p.dataset.toolId],
          );
        });
        expect(separatorRendered).toEqual([
          ["a->tool:b", "c"],
          ["a", "b->tool:c"],
        ]);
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

        // Very long wrapping label and role at 320x568 keep the detail start identifiable beside focused Close with no data loss
        const veryLongLabel = Array.from(
          { length: 24 },
          (_, i) => `Agent_long_wrapping_label_segment_${String(i + 1).padStart(2, "0")}`,
        ).join(" ");
        const veryLongRole = Array.from(
          { length: 28 },
          (_, i) => `Detailed_role_summary_segment_${String(i + 1).padStart(2, "0")}`,
        ).join(" ");
        const veryLongSpec: AgentGraphProps = {
          title: "Long detail text graph",
          agents: [
            {
              id: "long-agent",
              label: veryLongLabel,
              role: veryLongRole,
              taskWait: BUILDER_WAIT_TEXT,
            },
            { id: "peer", label: "Peer" },
          ],
          tools: [{ id: "read_file", label: "read_file" }],
          uses: [
            { agentId: "long-agent", toolId: "read_file" },
            { agentId: "peer", toolId: "read_file" },
          ],
        };

        await page.evaluate((spec: AgentGraphProps) => {
          (window as unknown as { __renderGraphSpec: (next: AgentGraphProps) => void }).__renderGraphSpec(spec);
          window.scrollTo(0, 0);
        }, veryLongSpec);

        await page.locator('button[data-graph-node="agent:long-agent"]').focus();
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") ===
            "agent:long-agent",
        );

        const longOpen = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>('[data-slot="graph-detail"]')!;
          const heading = detail.querySelector<HTMLElement>('[data-slot="graph-detail-heading"]')!;
          const label = detail.querySelector<HTMLElement>('[data-slot="graph-detail-label"]')!;
          const role = detail.querySelector<HTMLElement>('[data-slot="graph-detail-role"]')!;
          const closeBtn = detail.querySelector<HTMLButtonElement>("button[data-graph-detail-close]")!;
          const detailRect = detail.getBoundingClientRect();
          const headingRect = heading.getBoundingClientRect();
          const labelRect = label.getBoundingClientRect();
          const roleRect = role.getBoundingClientRect();
          const closeRect = closeBtn.getBoundingClientRect();
          return {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            activeIsClose: document.activeElement === closeBtn,
            focusVisible: closeBtn.matches(":focus-visible"),
            headingText: heading.textContent?.trim() ?? "",
            labelText: label.textContent ?? "",
            roleText: role.textContent ?? "",
            detailTop: detailRect.top,
            headingTop: headingRect.top,
            headingBottom: headingRect.bottom,
            closeLeft: closeRect.left,
            closeRight: closeRect.right,
            closeTop: closeRect.top,
            closeBottom: closeRect.bottom,
            labelTop: labelRect.top,
            labelHeight: labelRect.height,
            roleHeight: roleRect.height,
          };
        });

        expect(longOpen.viewportWidth).toBe(320);
        expect(longOpen.viewportHeight).toBe(568);
        expect(longOpen.overflow).toBe(false);
        expect(longOpen.activeIsClose).toBe(true);
        expect(longOpen.focusVisible).toBe(true);
        expect(longOpen.headingText).toBe("Agent details");
        expect(longOpen.labelText).toBe(veryLongLabel);
        expect(longOpen.roleText).toBe(veryLongRole);
        expect(longOpen.labelHeight + longOpen.roleHeight).toBeGreaterThan(568);
        expect(longOpen.detailTop).toBeGreaterThanOrEqual(-0.5);
        expect(longOpen.detailTop).toBeLessThan(568);
        expect(longOpen.headingTop).toBeGreaterThanOrEqual(-0.5);
        expect(longOpen.headingBottom).toBeLessThanOrEqual(568.5);
        expect(longOpen.closeLeft).toBeGreaterThanOrEqual(4);
        expect(longOpen.closeRight).toBeLessThanOrEqual(316);
        expect(longOpen.closeTop).toBeGreaterThanOrEqual(4);
        expect(longOpen.closeBottom).toBeLessThanOrEqual(564);
        expect(longOpen.closeBottom).toBeLessThanOrEqual(longOpen.labelTop + 1);
        expect(longOpen.labelTop).toBeLessThan(568);
      });
    },
    25_000,
  );

  test(
    "keeps detail start and focused control visible at 320 px across far-apart rows, resizes while open, and supports complete keyboard traversal at 6 agents, 8 tools, and 16 connections",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        await page.evaluate((spec: AgentGraphProps) => {
          (window as unknown as { __renderGraphSpec: (next: AgentGraphProps) => void }).__renderGraphSpec(spec);
          window.scrollTo(0, 0);
        }, SUPPORTED_SIZE_FIXTURE);

        const initial = await page.evaluate(() => {
          const buttons = Array.from(
            document.querySelectorAll<HTMLButtonElement>("button[data-graph-node]"),
          );
          const firstRect = buttons[0]!.getBoundingClientRect();
          const lastRect = buttons[buttons.length - 1]!.getBoundingClientRect();
          return {
            summary: document.querySelector('[data-slot="graph-summary"]')?.textContent?.trim(),
            waitingSummary: document.querySelector('[data-slot="graph-waiting-summary"]')?.textContent?.trim(),
            nodeCount: buttons.length,
            rowSpanPx: lastRect.top - firstRect.top,
            unfocusedShadow: getComputedStyle(buttons[0]!).boxShadow,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });
        expect(initial.summary).toBe("6 agents · 8 tools · 16 connections");
        expect(initial.waitingSummary).toBe("1 task waiting");
        expect(initial.nodeCount).toBe(14);
        expect(initial.rowSpanPx).toBeGreaterThan(568);
        expect(initial.overflow).toBe(false);

        const readOpenDetailBounds = (expectedNodeId: string) =>
          page.evaluate((nodeId: string) => {
            const detail = document.querySelector<HTMLElement>('[data-slot="graph-detail"]');
            const heading = detail?.querySelector<HTMLElement>('[data-slot="graph-detail-heading"]');
            const closeBtn = detail?.querySelector<HTMLButtonElement>("button[data-graph-detail-close]");
            const detailRect = detail?.getBoundingClientRect();
            const headingRect = heading?.getBoundingClientRect();
            const closeRect = closeBtn?.getBoundingClientRect();
            return {
              nodeId: detail?.getAttribute("data-node-id") ?? null,
              matchesExpected: detail?.getAttribute("data-node-id") === nodeId,
              viewportWidth: window.innerWidth,
              viewportHeight: window.innerHeight,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
              activeIsClose: Boolean(closeBtn && document.activeElement === closeBtn),
              focusVisible: Boolean(closeBtn && closeBtn.matches(":focus-visible")),
              closeBoxShadow: closeBtn ? getComputedStyle(closeBtn).boxShadow : null,
              detailTop: detailRect?.top ?? -999,
              headingTop: headingRect?.top ?? -999,
              headingBottom: headingRect?.bottom ?? 9999,
              closeLeft: closeRect?.left ?? -999,
              closeRight: closeRect?.right ?? 9999,
              closeTop: closeRect?.top ?? -999,
              closeBottom: closeRect?.bottom ?? 9999,
              related: Array.from(detail?.querySelectorAll('[data-slot="graph-detail-related-item"]') ?? []).map(
                (el) => el.textContent?.trim(),
              ),
            };
          }, expectedNodeId);

        const expectDetailBoundsVisible = (
          bounds: Awaited<ReturnType<typeof readOpenDetailBounds>>,
          width: number,
          height: number,
          expectKeyboardFocus: boolean,
        ) => {
          expect(bounds.matchesExpected).toBe(true);
          expect(bounds.viewportWidth).toBe(width);
          expect(bounds.viewportHeight).toBe(height);
          expect(bounds.overflow).toBe(false);
          expect(bounds.activeIsClose).toBe(true);
          expect(bounds.detailTop).toBeGreaterThanOrEqual(-0.5);
          expect(bounds.detailTop).toBeLessThan(height);
          expect(bounds.headingTop).toBeGreaterThanOrEqual(-0.5);
          expect(bounds.headingBottom).toBeLessThanOrEqual(height + 0.5);
          expect(bounds.closeLeft).toBeGreaterThanOrEqual(4);
          expect(bounds.closeRight).toBeLessThanOrEqual(width - 4);
          expect(bounds.closeTop).toBeGreaterThanOrEqual(4);
          expect(bounds.closeBottom).toBeLessThanOrEqual(height - 4);
          if (expectKeyboardFocus) {
            expect(bounds.focusVisible).toBe(true);
            expect(bounds.closeBoxShadow).not.toBe(initial.unfocusedShadow);
          }
        };

        // Tap top row at 320x568 without manual scroll
        await page.locator('button[data-graph-node="agent:planner"]').tap();
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:planner",
        );
        const tappedTop = await readOpenDetailBounds("agent:planner");
        expectDetailBoundsVisible(tappedTop, 320, 568, false);
        expect(tappedTop.related).toEqual(["read_file · 20 uses", "grep"]);

        // Close via tap, then keyboard-open top row with Enter
        await page.locator("button[data-graph-detail-close]").tap();
        await page.waitForFunction(() => document.querySelector('[data-slot="graph-detail"]') === null);
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.graphNode ?? null,
          ),
        ).toBe("agent:planner");

        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:planner",
        );
        expectDetailBoundsVisible(await readOpenDetailBounds("agent:planner"), 320, 568, true);

        // Escape to top row, Tab to far-apart bottom row (tool:deploy_check), and open via Space
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.querySelector('[data-slot="graph-detail"]') === null);
        for (let i = 0; i < 13; i += 1) await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.graphNode ?? null,
          ),
        ).toBe("tool:deploy_check");

        await page.keyboard.press("Space");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "tool:deploy_check",
        );
        expectDetailBoundsVisible(await readOpenDetailBounds("tool:deploy_check"), 320, 568, true);

        // Scroll away while detail is open at 320x568: resize and host-only switches do not pull reader back
        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.querySelector('[data-slot="graph-detail"]') === null);
        await page.evaluate((spec: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (next: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...spec, selectedId: null }, true);
          window.scrollTo(0, 0);
        }, SUPPORTED_SIZE_FIXTURE);
        await page.locator('button[data-graph-node="agent:planner"]').focus();
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:planner",
        );
        expectDetailBoundsVisible(await readOpenDetailBounds("agent:planner"), 320, 568, true);

        const scrolledAway = await page.evaluate(async () => {
          window.scrollTo(0, 0);
          await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
          const detail = document.querySelector<HTMLElement>('[data-slot="graph-detail"]')!;
          return {
            scrollY: window.scrollY,
            detailTop: detail.getBoundingClientRect().top,
            activeIsClose: document.activeElement?.hasAttribute("data-graph-detail-close") ?? false,
          };
        });
        expect(scrolledAway.scrollY).toBe(0);
        expect(scrolledAway.detailTop).toBeGreaterThan(568);
        expect(scrolledAway.activeIsClose).toBe(true);

        await page.setViewportSize({ width: 320, height: 520 });
        await page.evaluate(
          () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
        );
        expect(
          await page.evaluate(() => ({
            scrollY: window.scrollY,
            detailNodeId:
              document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") ?? null,
            activeIsClose: document.activeElement?.hasAttribute("data-graph-detail-close") ?? false,
          })),
        ).toEqual({
          scrollY: 0,
          detailNodeId: "agent:planner",
          activeIsClose: true,
        });

        await page.evaluate((spec: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (next: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...spec, selectedId: "agent:builder" }, false);
        }, SUPPORTED_SIZE_FIXTURE);
        expect(
          await page.evaluate(() => ({
            scrollY: window.scrollY,
            detailNodeId:
              document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") ?? null,
            activeIsClose: document.activeElement?.hasAttribute("data-graph-detail-close") ?? false,
          })),
        ).toEqual({
          scrollY: 0,
          detailNodeId: "agent:builder",
          activeIsClose: true,
        });

        await page.evaluate((spec: AgentGraphProps) => {
          (window as unknown as { __renderGraphSpec: (next: AgentGraphProps) => void }).__renderGraphSpec(spec);
        }, SUPPORTED_SIZE_FIXTURE);

        // Resize while open: desktop 1280x800 -> narrow 320x568 -> desktop 1280x800
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.locator("#before-graph").focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:planner",
        );
        expectDetailBoundsVisible(await readOpenDetailBounds("agent:planner"), 1280, 800, true);

        await page.setViewportSize({ width: 320, height: 568 });
        await page.evaluate(
          () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
        );
        expectDetailBoundsVisible(await readOpenDetailBounds("agent:planner"), 320, 568, true);

        await page.setViewportSize({ width: 1280, height: 800 });
        await page.evaluate(
          () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
        );
        expectDetailBoundsVisible(await readOpenDetailBounds("agent:planner"), 1280, 800, true);

        await page.keyboard.press("Escape");
        await page.waitForFunction(() => document.querySelector('[data-slot="graph-detail"]') === null);

        // Verify desktop alignment, cyclic pattern repetition beyond 4, and complete keyboard traversal across all 14 nodes
        const desktopAudit = await page.evaluate(() => {
          const svg = document.querySelector<SVGSVGElement>('[data-slot="graph-edges-svg"]')!;
          const agentNodes = Array.from(
            document.querySelectorAll<HTMLButtonElement>('button[data-graph-node][data-node-kind="agent"]'),
          ).map((btn) => {
            const r = btn.getBoundingClientRect();
            return {
              rawId: btn.dataset.rawId!,
              pattern: btn.dataset.linePattern!,
              centerY: r.top + r.height / 2,
            };
          });
          const toolNodes = Array.from(
            document.querySelectorAll<HTMLButtonElement>('button[data-graph-node][data-node-kind="tool"]'),
          ).map((btn) => {
            const r = btn.getBoundingClientRect();
            return {
              rawId: btn.dataset.rawId!,
              centerY: r.top + r.height / 2,
            };
          });
          const agentCenter = new Map(agentNodes.map((a) => [a.rawId, a.centerY]));
          const toolCenter = new Map(toolNodes.map((t) => [t.rawId, t.centerY]));
          const edges = Array.from(svg.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"]')).map((p) => {
            const ctm = p.getScreenCTM()!;
            const projectY = (x: number, y: number) => ctm.b * x + ctm.d * y + ctm.f;
            const start = p.getPointAtLength(0);
            const end = p.getPointAtLength(p.getTotalLength());
            return {
              agentId: p.dataset.agentId!,
              toolId: p.dataset.toolId!,
              linePattern: p.dataset.linePattern!,
              startDiff: Math.abs(projectY(start.x, start.y) - agentCenter.get(p.dataset.agentId!)!),
              endDiff: Math.abs(projectY(end.x, end.y) - toolCenter.get(p.dataset.toolId!)!),
            };
          });
          return {
            agentPatterns: agentNodes.map((a) => a.pattern),
            edgeCount: edges.length,
            maxStartDiff: Math.max(...edges.map((e) => e.startDiff)),
            maxEndDiff: Math.max(...edges.map((e) => e.endDiff)),
          };
        });
        expect(desktopAudit.agentPatterns).toEqual([
          "solid",
          "dashed",
          "dotted",
          "dash-dot",
          "solid",
          "dashed",
        ]);
        expect(desktopAudit.edgeCount).toBe(16);
        expect(desktopAudit.maxStartDiff).toBeLessThanOrEqual(3);
        expect(desktopAudit.maxEndDiff).toBeLessThanOrEqual(3);

        await page.locator("#before-graph").focus();
        const visitedNodes: Array<{ nodeId: string | null; text: string; expanded: string | null }> = [];
        for (let i = 0; i < 14; i += 1) {
          await page.keyboard.press("Tab");
          visitedNodes.push(
            await page.evaluate(() => {
              const el = document.activeElement as HTMLElement | null;
              return {
                nodeId: el?.dataset.graphNode ?? null,
                text: (el?.textContent ?? "").replace(/\s+/g, " ").trim(),
                expanded: el?.getAttribute("aria-expanded") ?? null,
              };
            }),
          );
        }
        expect(visitedNodes.map((v) => v.nodeId)).toEqual([
          "agent:planner",
          "agent:builder",
          "agent:reviewer",
          "agent:tester",
          "agent:auditor",
          "agent:deployer",
          "tool:read_file",
          "tool:edit_file",
          "tool:grep",
          "tool:run_tests",
          "tool:typecheck",
          "tool:lint",
          "tool:diff_check",
          "tool:deploy_check",
        ]);
        for (const v of visitedNodes) {
          expect(v.text.length).toBeGreaterThan(0);
          expect(v.expanded).toBe("false");
        }
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe("after-graph");

        // Verify accessible region, announcement, and preserved legend patterns when selecting Builder (dashed)
        await page.locator('button[data-graph-node="agent:builder"]').focus();
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") === "agent:builder",
        );
        const builderAccessible = await page.evaluate(() => {
          const trigger = document.querySelector<HTMLButtonElement>('button[data-graph-node="agent:builder"]')!;
          const detail = document.querySelector<HTMLElement>('[data-slot="graph-detail"]')!;
          const headingId = detail.querySelector('[data-slot="graph-detail-heading"]')?.id ?? "";
          const labelId = detail.querySelector('[data-slot="graph-detail-label"]')?.id ?? "";
          const highlighted = Array.from(
            document.querySelectorAll<SVGPathElement>('[data-slot="graph-edge"][data-highlighted="true"]'),
          ).map((p) => [p.dataset.linePattern, p.getAttribute("stroke-dasharray")]);
          return {
            detailId: detail.id,
            controlsMatch: trigger.getAttribute("aria-controls") === detail.id,
            regionRole: detail.getAttribute("role"),
            labelledByMatch:
              headingId.length > 0 &&
              labelId.length > 0 &&
              headingId !== labelId &&
              detail.getAttribute("aria-labelledby") === `${headingId} ${labelId}`,
            announcement: document.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim(),
            highlighted,
          };
        });
        expect(builderAccessible.controlsMatch).toBe(true);
        expect(builderAccessible.regionRole).toBe("region");
        expect(builderAccessible.labelledByMatch).toBe(true);
        const builderRegion = page.getByRole("region", { name: "Agent details Builder", exact: true });
        expect(await builderRegion.count()).toBe(1);
        expect(await builderRegion.getAttribute("id")).toBe(builderAccessible.detailId);
        expect(builderAccessible.announcement).toContain(BUILDER_WAIT_TEXT);
        expect(builderAccessible.highlighted).toEqual([
          ["dashed", "6 4"],
          ["dashed", "6 4"],
          ["dashed", "6 4"],
          ["dashed", "6 4"],
        ]);
      });
    },
    25_000,
  );

  test(
    "enforces single-action Enter/Space holds, accurate close transitions, and focus recovery without stealing outside focus in controlled mode",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (next: AgentGraphProps, remount?: boolean) => void;
            __takeSelectedLog: () => Array<string | null>;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: null }, true);
          w.__takeSelectedLog();
        }, SAMPLE_GRAPH_FIXTURE);

        const readState = () =>
          page.evaluate(() => {
            const w = window as unknown as { __takeSelectedLog: () => Array<string | null> };
            const active = document.activeElement as HTMLElement | null;
            return {
              detailNodeId:
                document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") ?? null,
              activeId: active?.id || null,
              activeNodeId: active?.dataset.graphNode ?? null,
              activeIsClose: active?.hasAttribute("data-graph-detail-close") ?? false,
              announcement: document.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim() ?? null,
              log: w.__takeSelectedLog(),
            };
          });

        // Held Enter on trigger opens once even though focus moves to Close
        await page.locator('button[data-graph-node="agent:builder"]').focus();
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        expect(await readState()).toEqual({
          detailNodeId: "agent:builder",
          activeId: null,
          activeNodeId: null,
          activeIsClose: true,
          announcement: `Selected agent Builder: 4 recorded tools (read_file, edit_file, run_tests, grep). Task waiting: ${BUILDER_WAIT_TEXT}`,
          log: ["agent:builder"],
        });

        // Held Enter on Close closes once even though focus returns to Builder trigger
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeNodeId: "agent:builder",
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: [null],
        });

        // Held Space on trigger opens once and moves focus to Close
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");
        expect(await readState()).toEqual({
          detailNodeId: "agent:builder",
          activeId: null,
          activeNodeId: null,
          activeIsClose: true,
          announcement: `Selected agent Builder: 4 recorded tools (read_file, edit_file, run_tests, grep). Task waiting: ${BUILDER_WAIT_TEXT}`,
          log: ["agent:builder"],
        });

        // Held Space on Close closes once and returns focus to Builder trigger
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeNodeId: "agent:builder",
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: [null],
        });

        // Close A (Builder above) -> host opens B (Reviewer) -> focus inside detail -> host clears B (no stale A)
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (next: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: "agent:reviewer" }, false);
        }, SAMPLE_GRAPH_FIXTURE);
        expect(await readState()).toEqual({
          detailNodeId: "agent:reviewer",
          activeId: null,
          activeNodeId: "agent:builder",
          activeIsClose: false,
          announcement: "Selected agent Reviewer: 3 recorded tools (read_file, run_tests, grep).",
          log: [],
        });

        await page.locator("button[data-graph-detail-close]").focus();
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (next: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: null }, false);
        }, SAMPLE_GRAPH_FIXTURE);
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeNodeId: "agent:reviewer",
          activeIsClose: false,
          announcement: "Closed details for Reviewer.",
          log: [],
        });

        // Data removal while focus is within detail returns focus to surviving visible trigger
        await page.locator('button[data-graph-node="agent:builder"]').focus();
        await page.keyboard.press("Enter");
        expect((await readState()).activeIsClose).toBe(true);

        const withoutBuilder: AgentGraphProps = {
          ...SAMPLE_GRAPH_FIXTURE,
          agents: SAMPLE_GRAPH_FIXTURE.agents.filter((a) => a.id !== "builder"),
          uses: SAMPLE_GRAPH_FIXTURE.uses.filter((u) => u.agentId !== "builder"),
          selectedId: "agent:builder",
        };
        await page.evaluate((next: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec(next, false);
        }, withoutBuilder);
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeNodeId: "agent:reviewer",
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: [],
        });

        // Data removal while focus is on a trigger returns focus to another surviving visible trigger
        const withoutAgents: AgentGraphProps = {
          ...SAMPLE_GRAPH_FIXTURE,
          agents: [],
          uses: [],
          selectedId: null,
        };
        await page.evaluate((next: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec(next, false);
        }, withoutAgents);
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeNodeId: "tool:read_file",
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: [],
        });

        // Re-adding removed Builder mounts a live trigger cleanly (no stale detached ref)
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: null }, false);
        }, SAMPLE_GRAPH_FIXTURE);
        await page.locator('button[data-graph-node="agent:builder"]').focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("Escape");
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeNodeId: "agent:builder",
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: ["agent:builder", null],
        });

        // Never steal outside focus on controlled open, switch, clear, or removal
        await page.locator("#before-graph").focus();
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: "agent:builder" }, false);
          w.__renderControlledGraphSpec({ ...base, selectedId: "agent:reviewer" }, false);
          w.__renderControlledGraphSpec({ ...base, selectedId: null }, false);
        }, SAMPLE_GRAPH_FIXTURE);
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: "before-graph",
          activeNodeId: null,
          activeIsClose: false,
          announcement: "Closed details for Reviewer.",
          log: [],
        });

        // Pointer Close while an outside control keeps focus closes details without stealing focus
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: "agent:builder" }, false);
          document
            .querySelector<HTMLButtonElement>("button[data-graph-detail-close]")!
            .addEventListener("mousedown", (event) => event.preventDefault(), {
              capture: true,
              once: true,
            });
        }, SAMPLE_GRAPH_FIXTURE);
        await page.locator("#before-graph").focus();
        await page.locator("button[data-graph-detail-close]").click();
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: "before-graph",
          activeNodeId: null,
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: [null],
        });

        // Pointer Close while nothing is focused (document.body) still returns focus to the trigger
        const activeIsBodyBeforeClose = await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: "agent:builder" }, false);
          if (
            document.activeElement instanceof HTMLElement &&
            document.activeElement !== document.body
          ) {
            document.activeElement.blur();
          }
          document
            .querySelector<HTMLButtonElement>("button[data-graph-detail-close]")!
            .addEventListener("mousedown", (event) => event.preventDefault(), {
              capture: true,
              once: true,
            });
          return document.activeElement === document.body;
        }, SAMPLE_GRAPH_FIXTURE);
        expect(activeIsBodyBeforeClose).toBe(true);
        await page.locator("button[data-graph-detail-close]").click();
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeNodeId: "agent:builder",
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: [null],
        });

        await page.locator("#after-graph").focus();
        await page.evaluate(
          ({ base, pruned }: { base: AgentGraphProps; pruned: AgentGraphProps }) => {
            const w = window as unknown as {
              __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
            };
            w.__renderControlledGraphSpec({ ...base, selectedId: "agent:builder" }, false);
            w.__renderControlledGraphSpec(pruned, false);
          },
          { base: SAMPLE_GRAPH_FIXTURE, pruned: withoutBuilder },
        );
        expect(await readState()).toEqual({
          detailNodeId: null,
          activeId: "after-graph",
          activeNodeId: null,
          activeIsClose: false,
          announcement: "Closed details for Builder.",
          log: [],
        });

        const emptySpec: AgentGraphProps = {
          title: SAMPLE_GRAPH_FIXTURE.title,
          agents: [],
          tools: [],
          uses: [],
          selectedId: null,
        };

        const readEmptyFocusState = () =>
          page.evaluate(() => {
            const w = window as unknown as { __takeSelectedLog: () => Array<string | null> };
            const active = document.activeElement as HTMLElement | null;
            const emptyEl = document.querySelector<HTMLElement>('[data-slot="graph-empty"]');
            const emptyRect = emptyEl?.getBoundingClientRect();
            return {
              detailNodeId:
                document.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") ?? null,
              activeId: active?.id || null,
              activeSlot: active?.getAttribute("data-slot") ?? null,
              activeTabIndex: active?.tabIndex ?? null,
              activeIsBody: document.activeElement === document.body,
              emptyVisible: Boolean(emptyRect && emptyRect.width > 0 && emptyRect.height > 0),
              emptyText: emptyEl?.textContent?.trim() ?? null,
              announcement:
                document.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim() ?? null,
              log: w.__takeSelectedLog(),
            };
          });

        // Clearing all data while focus is on Close recovers inside focus to visible empty message without adding a tab stop
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
            __takeSelectedLog: () => Array<string | null>;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: null }, true);
          w.__takeSelectedLog();
        }, SAMPLE_GRAPH_FIXTURE);
        await page.locator('button[data-graph-node="agent:builder"]').focus();
        await page.keyboard.press("Enter");
        expect((await readState()).activeIsClose).toBe(true);

        await page.evaluate(
          (next: AgentGraphProps) => {
            const w = window as unknown as {
              __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
            };
            w.__renderControlledGraphSpec(next, false);
          },
          { ...emptySpec, selectedId: "agent:builder" },
        );
        expect(await readEmptyFocusState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeSlot: "graph-empty",
          activeTabIndex: -1,
          activeIsBody: false,
          emptyVisible: true,
          emptyText: EMPTY_GRAPH_TEXT,
          announcement: "Closed details for Builder.",
          log: [],
        });

        await page.locator("#before-graph").focus();
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe("after-graph");

        // Clearing all data while focus is on a trigger recovers inside focus to visible empty message
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
            __takeSelectedLog: () => Array<string | null>;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: null }, false);
          w.__takeSelectedLog();
        }, SAMPLE_GRAPH_FIXTURE);
        await page.locator('button[data-graph-node="agent:reviewer"]').focus();
        await page.evaluate((next: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec(next, false);
        }, emptySpec);
        expect(await readEmptyFocusState()).toEqual({
          detailNodeId: null,
          activeId: null,
          activeSlot: "graph-empty",
          activeTabIndex: -1,
          activeIsBody: false,
          emptyVisible: true,
          emptyText: EMPTY_GRAPH_TEXT,
          announcement: "Closed details for Builder.",
          log: [],
        });

        // Clearing all data while focus is outside never steals outside focus
        await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
            __takeSelectedLog: () => Array<string | null>;
          };
          w.__renderControlledGraphSpec({ ...base, selectedId: "agent:builder" }, false);
          w.__takeSelectedLog();
        }, SAMPLE_GRAPH_FIXTURE);
        await page.locator("#after-graph").focus();
        await page.evaluate((next: AgentGraphProps) => {
          const w = window as unknown as {
            __renderControlledGraphSpec: (spec: AgentGraphProps, remount?: boolean) => void;
          };
          w.__renderControlledGraphSpec(next, false);
        }, emptySpec);
        expect(await readEmptyFocusState()).toEqual({
          detailNodeId: null,
          activeId: "after-graph",
          activeSlot: null,
          activeTabIndex: 0,
          activeIsBody: false,
          emptyVisible: true,
          emptyText: EMPTY_GRAPH_TEXT,
          announcement: "Closed details for Builder.",
          log: [],
        });

        // Parent-rendered same-origin iframe: keyboard Close (Enter) and Escape return focus to trigger
        const iframeCrossRealm = await page.evaluate((base: AgentGraphProps) => {
          const w = window as unknown as {
            __renderGraphInContainer: (container: HTMLElement | null, spec?: AgentGraphProps) => void;
          };
          const iframe = document.createElement("iframe");
          iframe.id = "graph-iframe";
          iframe.style.width = "640px";
          iframe.style.height = "520px";
          document.body.appendChild(iframe);
          const doc = iframe.contentDocument!;
          const host = doc.createElement("div");
          doc.body.appendChild(host);
          w.__renderGraphInContainer(host, base);
          const trigger = doc.querySelector('button[data-graph-node="agent:builder"]');
          return trigger !== null && !(trigger instanceof window.HTMLElement);
        }, SAMPLE_GRAPH_FIXTURE);
        expect(iframeCrossRealm).toBe(true);

        const readIframeState = () =>
          page.evaluate(() => {
            const iframe = document.getElementById("graph-iframe") as HTMLIFrameElement | null;
            const doc = iframe?.contentDocument ?? null;
            const active = doc?.activeElement ?? null;
            return {
              parentActiveIsIframe: document.activeElement === iframe,
              detailNodeId:
                doc?.querySelector('[data-slot="graph-detail"]')?.getAttribute("data-node-id") ?? null,
              activeNodeId: active?.getAttribute("data-graph-node") ?? null,
              activeIsClose: active?.hasAttribute("data-graph-detail-close") ?? false,
              announcement:
                doc?.querySelector('[data-slot="graph-announcement"]')?.textContent?.trim() ?? null,
            };
          });

        try {
          const iframe = page.frameLocator("#graph-iframe");
          await iframe.locator('button[data-graph-node="agent:builder"]').focus();
          await page.keyboard.press("Enter");
          expect(await readIframeState()).toEqual({
            parentActiveIsIframe: true,
            detailNodeId: "agent:builder",
            activeNodeId: null,
            activeIsClose: true,
            announcement: `Selected agent Builder: 4 recorded tools (read_file, edit_file, run_tests, grep). Task waiting: ${BUILDER_WAIT_TEXT}`,
          });

          await page.keyboard.press("Enter");
          expect(await readIframeState()).toEqual({
            parentActiveIsIframe: true,
            detailNodeId: null,
            activeNodeId: "agent:builder",
            activeIsClose: false,
            announcement: "Closed details for Builder.",
          });

          await page.keyboard.press("Enter");
          expect((await readIframeState()).activeIsClose).toBe(true);

          await page.keyboard.press("Escape");
          expect(await readIframeState()).toEqual({
            parentActiveIsIframe: true,
            detailNodeId: null,
            activeNodeId: "agent:builder",
            activeIsClose: false,
            announcement: "Closed details for Builder.",
          });
        } finally {
          await page.evaluate(() => {
            const w = window as unknown as {
              __renderGraphInContainer: (container: HTMLElement | null, spec?: AgentGraphProps) => void;
            };
            w.__renderGraphInContainer(null);
            document.getElementById("graph-iframe")?.remove();
          });
        }
      });
    },
    25_000,
  );
});
