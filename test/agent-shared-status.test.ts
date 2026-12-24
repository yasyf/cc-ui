import { beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Browser } from "playwright-core";
import { AgentBranches } from "../src/pieces/agent-branches/index.tsx";
import { AgentCrew } from "../src/pieces/agent-crew/index.tsx";
import { AgentGroup } from "../src/pieces/agent-group/index.tsx";
import { AgentLanes } from "../src/pieces/agent-lanes/index.tsx";
import {
  AgentPieceCard,
  AgentStatusBadge,
} from "../src/pieces/agent-shared/index.tsx";
import { AgentTaskCard } from "../src/pieces/agent-task-card/index.tsx";
import { AgentTree } from "../src/pieces/agent-tree/index.tsx";
import { FanOutGrid } from "../src/pieces/fan-out-grid/index.tsx";
import { MultiAgentRun } from "../src/pieces/multi-agent-run/index.tsx";
import { getAgentPiecesAssets } from "./agent-pieces-test-support.ts";
import { getBrowser } from "./browser.ts";
import { compilePieceStyles } from "./parallel-piece-fixture.ts";

const REPO_ROOT = resolve(import.meta.dir, "..");

const EIGHT_PIECE_DIRS = [
  "agent-lanes",
  "agent-task-card",
  "agent-branches",
  "fan-out-grid",
  "agent-tree",
  "agent-crew",
  "multi-agent-run",
  "agent-group",
] as const;

function extractSlotTag(html: string, slot: string): string {
  const match = html.match(
    new RegExp(`<span\\b[^>]*data-slot="${slot}"[^>]*>`),
  );
  if (!match) {
    throw new Error(`Missing data-slot="${slot}" in rendered markup`);
  }
  return match[0];
}

function extractClassList(tag: string): string[] {
  const match = tag.match(/class="([^"]*)"/);
  return match?.[1] ? match[1].split(/\s+/).filter(Boolean) : [];
}

describe("shared worker-view status badges and style scan paths", () => {
  test("renders one consistent destructive Badge style for Failed across all worker views", () => {
    const referenceTag = extractSlotTag(
      renderToStaticMarkup(
        React.createElement(AgentStatusBadge, {
          status: "failed",
          slot: "ref-failed",
          size: "default",
        }),
      ),
      "ref-failed",
    );
    expect(referenceTag).toContain('data-variant="destructive"');
    const refClasses = extractClassList(referenceTag);
    expect(refClasses).toContain("bg-destructive");
    expect(refClasses).toContain("text-white");

    const renderedChips: Array<{ name: string; tag: string }> = [
      {
        name: "agent-branches lane",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(AgentBranches, {
              title: "Branches",
              split: { sourceId: "P1" },
              branches: [{ id: "B1", label: "Check", status: "failed" }],
            }),
          ),
          "branch-status",
        ),
      },
      {
        name: "agent-branches join",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(AgentBranches, {
              title: "Branches",
              split: { sourceId: "P1" },
              branches: [{ id: "B1", label: "Check", status: "failed" }],
            }),
          ),
          "branch-join-failed",
        ),
      },
      {
        name: "fan-out-grid tile",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(FanOutGrid, {
              title: "Grid",
              items: [{ id: "G1", label: "Check", status: "failed" }],
            }),
          ),
          "fan-out-status",
        ),
      },
      {
        name: "agent-tree node",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(AgentTree, {
              nodes: [{ id: "n1", label: "Node", status: "failed" }],
            }),
          ),
          "agent-tree-status",
        ),
      },
      {
        name: "agent-crew member",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(AgentCrew, {
              members: [{ id: "m1", label: "Member", status: "failed" }],
            }),
          ),
          "agent-crew-member-status",
        ),
      },
      {
        name: "multi-agent-run event",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(MultiAgentRun, {
              events: [{ id: "e1", title: "Step failed", status: "failed" }],
            }),
          ),
          "multi-agent-run-event-status",
        ),
      },
      {
        name: "agent-group worker",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(AgentGroup, {
              label: "Group",
              defaultOpen: true,
              workers: [{ id: "w1", label: "W1", status: "failed" }],
            }),
          ),
          "agent-group-worker-status",
        ),
      },
      {
        name: "agent-task-card failed run",
        tag: extractSlotTag(
          renderToStaticMarkup(
            React.createElement(AgentTaskCard, {
              open: true,
              task: {
                id: "K1",
                title: "Check run",
                historyAsOf: "9 AM",
                totalDuration: "5 min",
                totalCost: "$0.20",
                runs: [
                  {
                    id: "R1",
                    kind: "review",
                    window: "8:55–9:00",
                    cost: "$0.20",
                    outcome: "failed",
                  },
                ],
              },
            }),
          ),
          "task-run-outcome",
        ),
      },
    ];

    for (const { tag } of renderedChips) {
      expect(tag).toContain('data-variant="destructive"');
      const classes = extractClassList(tag);
      expect(classes).toContain("bg-destructive");
      expect(classes).toContain("text-white");
      expect(classes).not.toContain("bg-destructive/10");
    }

    const idleLaneTag = extractSlotTag(
      renderToStaticMarkup(
        React.createElement(AgentLanes, {
          lanes: [{ id: "rev", role: "Reviewer", status: "idle" }],
        }),
      ),
      "agent-lane-status",
    );
    expect(idleLaneTag).toContain('data-variant="muted"');
  });

  test("includes agent-shared and all eight piece directories in style scan configs and keeps TSX out of package exports", () => {
    const harnessCss = readFileSync(
      resolve(REPO_ROOT, "test/agent-pieces-harness.css"),
      "utf8",
    );
    const readme = readFileSync(resolve(REPO_ROOT, "README.md"), "utf8");

    for (const dir of ["agent-shared", ...EIGHT_PIECE_DIRS]) {
      expect(harnessCss).toContain(`@source "../src/pieces/${dir}";`);
      expect(readme).toContain(`@source "../src/pieces/${dir}";`);
    }

    for (const dir of ["agent-branches", "fan-out-grid"]) {
      const pieceCss = readFileSync(
        resolve(REPO_ROOT, `src/pieces/${dir}/styles.css`),
        "utf8",
      );
      expect(pieceCss).toContain('@source "../agent-shared";');
    }

    for (const dir of EIGHT_PIECE_DIRS) {
      const source = readFileSync(
        resolve(REPO_ROOT, `src/pieces/${dir}/index.tsx`),
        "utf8",
      );
      expect(source).not.toContain("STATUS_BADGE_CLASS");
      expect(source).not.toContain("bg-destructive/10");
    }

    const pkg = JSON.parse(
      readFileSync(resolve(REPO_ROOT, "package.json"), "utf8"),
    ) as { exports: Record<string, unknown> };
    expect(JSON.stringify(pkg.exports)).not.toContain(".tsx");

    const licenseNotice = readFileSync(
      resolve(REPO_ROOT, "src/shadcn/LICENSE.md"),
      "utf8",
    );
    expect(licenseNotice).toContain("src/pieces/agent-shared/badge.tsx");
    expect(licenseNotice).toContain("apps/v4/registry/new-york-v4/ui/badge.tsx");
  });

  test("renders working status alongside run ID and gives named shared cards valid group semantics", () => {
    const lanesHtml = renderToStaticMarkup(
      React.createElement(AgentLanes, {
        lanes: [
          {
            id: "builder",
            role: "Builder",
            status: "working",
            runId: "B2",
            taskId: "T-14",
          },
          { id: "reviewer", role: "Reviewer", status: "idle" },
        ],
      }),
    );
    const workingStatusTag = extractSlotTag(lanesHtml, "agent-lane-status");
    const runIdTag = extractSlotTag(lanesHtml, "agent-lane-run");
    expect(workingStatusTag).toContain('data-variant="default"');
    expect(lanesHtml).toContain(`${workingStatusTag}Working</span>`);
    expect(lanesHtml).toContain(`${runIdTag}B2</span>`);

    const namedCardHtml = renderToStaticMarkup(
      React.createElement(AgentPieceCard, {
        piece: "sample-piece",
        ariaLabel: "Worker summary",
        children: React.createElement("p", null, "Body"),
      }),
    );
    const namedCardTag = namedCardHtml.match(/<div\b[^>]*data-slot="card"[^>]*>/)?.[0] ?? "";
    expect(namedCardTag).toContain('role="group"');
    expect(namedCardTag).toContain('aria-label="Worker summary"');

    const unnamedCardHtml = renderToStaticMarkup(
      React.createElement(AgentPieceCard, {
        piece: "sample-piece",
        ariaLabel: "   ",
        children: React.createElement("p", null, "Body"),
      }),
    );
    const unnamedCardTag = unnamedCardHtml.match(/<div\b[^>]*data-slot="card"[^>]*>/)?.[0] ?? "";
    expect(unnamedCardTag).not.toContain('role="group"');
    expect(unnamedCardTag).not.toContain("aria-label=");

    for (const html of [
      renderToStaticMarkup(
        React.createElement(AgentGroup, {
          label: "Group A",
          workers: [{ id: "w1", label: "W1", status: "running" }],
        }),
      ),
      renderToStaticMarkup(
        React.createElement(AgentCrew, {
          members: [{ id: "m1", label: "M1", status: "running" }],
        }),
      ),
      renderToStaticMarkup(
        React.createElement(MultiAgentRun, {
          events: [{ id: "e1", title: "Started", status: "running" }],
        }),
      ),
    ]) {
      const cardTag = html.match(/<div\b[^>]*data-slot="card"[^>]*>/)?.[0] ?? "";
      expect(cardTag).toContain('role="group"');
      expect(cardTag).toContain("aria-label=");
    }

    const treeHtml = renderToStaticMarkup(
      React.createElement(AgentTree, {
        nodes: [{ id: "n1", label: "Root", status: "running" }],
      }),
    );
    const treeCardTag = treeHtml.match(/<div\b[^>]*data-slot="card"[^>]*>/)?.[0] ?? "";
    expect(treeCardTag).not.toContain('role="group"');
    expect(treeCardTag).not.toContain("aria-label=");
    expect(treeHtml).toContain('role="tree"');
  });
});

function safeInlineJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

const NARROW_320_SPECS = [
  {
    piece: "agent-lanes",
    props: {
      title: "Narrow_320_worker_lanes_calibration_overview_00001",
      replayAsOf: "2026-12-24T06:45:00Z-greenhouse-replay-window",
      lanes: [
        {
          id: "builder",
          role: "Builder_calibration_specialist_lane_000001",
          status: "working",
          runId: "run_20261224_greenhouse_calibration_000019",
          taskId: "task_20261224_greenhouse_layout_audit_000014",
          taskTitle: "Verify narrow viewport card wrapping across all identifiers",
          detail: "Active worker verification_checkpoint_identifier_00000042",
          reworkCount: 12,
        },
        {
          id: "reviewer",
          role: "Reviewer",
          status: "idle",
          detail: "Waiting for next reviewable calibration run",
        },
      ],
      queued: [
        {
          id: "task_20261224_queued_greenhouse_check_000016",
          title: "Follow-up narrow wrap audit",
          waitReason: "Waits on decision_greenhouse_calibration_000009 since 2:10 AM",
        },
      ],
    },
  },
  {
    piece: "agent-task-card",
    props: {
      open: true,
      replayAsOf: "2026-12-24T06:45:00Z-replay-checkpoint",
      task: {
        id: "task_20261224_greenhouse_layout_audit_000014",
        title: "Audit_narrow_phone_card_wrapping_without_clipping",
        status: "Completed_with_extended_verification_metrics",
        historyAsOf: "2026-12-24T08:00:00Z-completed-history-window",
        totalDuration: "14h 56m 42s",
        totalCost: "$1,234.56 (48 billed intervals)",
        reworkCount: 11,
        runs: [
          {
            id: "run_20261224_review_verification_attempt_00002",
            kind: "review_layout_calibration_check",
            window: "2026-12-24T06:32:00Z–2026-12-24T06:58:59Z",
            cost: "$123.45 / 4.2M tokens",
            outcome: "sent-back",
            note: "Identifier_overflow_trace_000000000000000000001 must wrap cleanly",
          },
        ],
      },
    },
  },
  {
    piece: "agent-branches",
    props: {
      title: "Parallel_branches_narrow_viewport_calibration_0001",
      split: {
        sourceId: "source_20261224_greenhouse_split_identifier_0015",
        label: "Split_into_verification_branches",
        at: "2026-12-24T03:00:00Z",
      },
      defaultSelectedId: "branch_narrow_viewport_calibration_check_00001",
      branches: [
        {
          id: "branch_narrow_viewport_calibration_check_00001",
          label: "Blocked narrow viewport calibration gate",
          status: "blocked",
          attempt: 12,
          at: "2026-12-24T03:45:00Z",
          detail: "Waiting on external_approval_token_00000000000000000001",
          details: [
            {
              label: "Checkpoint_identifier",
              value: "checkpoint_20261224_narrow_320_verification_00001",
            },
          ],
        },
        {
          id: "branch_contrast_audit_verification_step_00002",
          label: "Desktop and phone contrast audit",
          status: "failed",
          at: "2026-12-24T03:40:00Z",
        },
        { id: "branch_done_03", label: "Schema check", status: "done" },
        { id: "branch_run_04", label: "Unit suite", status: "running" },
        { id: "branch_queue_05", label: "Bundle check", status: "queued" },
      ],
      timeLeftNote:
        "Time_left_unavailable_calibration_notice_000000000000000001",
    },
  },
  {
    piece: "fan-out-grid",
    props: {
      title: "Fan_out_grid_narrow_viewport_calibration_000001",
      sourceId: "source_20261224_fan_out_calibration_identifier_01",
      splitAt: "2026-12-24T03:00:00Z",
      defaultSelectedId: "grid_check_narrow_viewport_wrap_000001",
      items: [
        {
          id: "grid_check_narrow_viewport_wrap_000001",
          label: "Phone_320_tile_wrapping_audit",
          status: "running",
          attempt: 14,
          at: "2026-12-24T03:41:00Z",
          detail: "Detail_payload_identifier_00000000000000000000001",
          details: [
            {
              label: "Artifact_digest",
              value: "sha256_0123456789abcdef0123456789abcdef01234567",
            },
          ],
        },
        {
          id: "grid_check_contrast_verification_000002",
          label: "Contrast verification",
          status: "failed",
          at: "2026-12-24T03:40:00Z",
        },
        {
          id: "grid_check_schema_000003",
          label: "Schema check",
          status: "done",
          summary: "matched_24_fields_without_clipping",
        },
        {
          id: "grid_check_gate_000004",
          label: "Approval gate",
          status: "blocked",
          at: "2026-12-24T03:42:00Z",
        },
      ],
      timeLeftNote: "Time left unavailable for fan_out_grid_calibration_run_01",
    },
  },
  {
    piece: "agent-tree",
    props: {
      title: "Agent_tree_nested_narrow_viewport_audit_000001",
      nodes: [
        {
          id: "coord-root",
          label: "coordinator_greenhouse_calibration_root_000001",
          role: "drive_coordinator_role_identifier_000001",
          status: "running",
          statusLabel: "Running_calibration_phase_000001",
          runCount: 128,
          costLabel: "$1,234.56",
          meta: "window_2026_12_24_morning_calibration_pass",
          summary: "Summary_identifier_00000000000000000000000000001",
          children: [
            {
              id: "child-branch",
              label: "worker_branch_nested_calibration_node_000002",
              status: "blocked",
              statusLabel: "Blocked_on_approval_gate_00000000002",
              runCount: 42,
              costLabel: "$345.67",
              children: [
                {
                  id: "leaf-node",
                  label: "leaf_verification_check_identifier_000003",
                  role: "narrow_leaf_checker_000003",
                  status: "failed",
                  runCount: 9,
                  costLabel: "$89.10",
                  meta: "attempt_9_checksum_0123456789abcdef",
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    piece: "agent-crew",
    props: {
      title: "Agent_crew_narrow_viewport_calibration_000001",
      defaultSelectedId: "member-1",
      lead: {
        id: "lead-1",
        label: "crew_lead_greenhouse_calibration_identifier_001",
        role: "calibration_lead_role_identifier_000001",
        status: "running",
        statusLabel: "Running_crew_coordination_pass_000001",
        runCount: 64,
        costLabel: "$2,345.67 (64 runs)",
        summary: "Coordinating_narrow_viewport_checks_0000000000001",
      },
      members: [
        {
          id: "member-1",
          label: "crew_member_verification_worker_identifier_0001",
          role: "narrow_viewport_layout_auditor_000001",
          status: "running",
          statusLabel: "Running_attempt_9_calibration_badge_0001",
          attempt: 9,
          currentStep: "verify_inner_text_boxes_at_320px_width_000001",
          summary: "Checking_badge_and_metric_wrapping_0000000000001",
          output: "artifact_digest=0123456789abcdef0123456789abcdef0123456789abcdef",
          elapsed: "14m 52s (calibration_window_00001)",
          costLabel: "$456.78 / 3.9M tokens",
          details: [
            {
              label: "Runner_host_identifier",
              value: "runner_linux_x64_greenhouse_calibration_000001",
            },
          ],
        },
      ],
    },
  },
  {
    piece: "multi-agent-run",
    props: {
      title: "Multi_agent_run_narrow_viewport_calibration_001",
      leads: [
        {
          id: "lead-a",
          label: "lead_greenhouse_map_calibration_000001",
          summary: "Metric_budget_128_runs_$1,234.56_window_00001",
          status: "running",
        },
        {
          id: "lead-b",
          label: "lead_greenhouse_chart_verification_000002",
          summary: "Waiting_on_calibration_checkpoint_000002",
          status: "blocked",
        },
      ],
      events: [
        {
          id: "ev-1",
          leadId: "lead-a",
          leadLabel: "lead_greenhouse_map_calibration_000001",
          title: "Completed_narrow_viewport_wrapping_pass_000001",
          timestamp: "2026-12-24T06:53:42Z",
          status: "done",
          leadStatus: "done",
          summary: "Verified_identifier_0123456789abcdef0123456789abcdef inside 320px card",
        },
      ],
    },
  },
  {
    piece: "agent-group",
    props: {
      id: "group-narrow-320",
      title: "Agent_group_narrow_viewport_calibration_000001",
      label: "group_greenhouse_calibration_workers_000001",
      summary: "Summary_narrow_320px_wrapping_verification_00001",
      defaultOpen: true,
      workers: [
        {
          id: "w-1",
          label: "worker_greenhouse_narrow_layout_check_000001",
          status: "running",
          attempt: 12,
          currentStep: "run_narrow_viewport_inner_text_box_audit_000001",
          timestamp: "2026-12-24T06:55:00Z",
        },
        {
          id: "w-2",
          label: "worker_greenhouse_contrast_check_000002",
          status: "failed",
          headline: "Contrast_audit_failure_identifier_0000000000002",
          timestamp: "2026-12-24T06:54:00Z",
        },
        { id: "w-3", label: "worker_done_03", status: "done", headline: "Done" },
        { id: "w-4", label: "worker_wait_04", status: "waiting", headline: "Wait" },
        { id: "w-5", label: "worker_queue_05", status: "queued", headline: "Queued" },
        { id: "w-6", label: "worker_block_06", status: "blocked", headline: "Blocked" },
      ],
    },
  },
] as const;

describe("worker-view 320 px inner text box wrapping in shadow roots", () => {
  let browser: Browser;
  let harnessJs: string;
  let shadowCss: string;

  beforeAll(async () => {
    const [b, assets] = await Promise.all([
      getBrowser(),
      getAgentPiecesAssets(),
    ]);
    browser = b;
    harnessJs = assets.js;
    shadowCss = compilePieceStyles(
      resolve(REPO_ROOT, "test/agent-pieces-harness.css"),
    ).shadowCss;
  }, 45_000);

  test(
    "wraps long identifiers, metrics, and badges inside every card at 320 px without clipping, truncation, or smaller fonts",
    async () => {
      const specsJson = safeInlineJson(NARROW_320_SPECS);
      const cssJson = safeInlineJson(shadowCss);
      const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="data:," />
    <title>Worker views 320 px inner text box audit</title>
    <style>
      body { margin: 0; padding: 16px; font-family: ui-sans-serif, system-ui, sans-serif; }
      main { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
    </style>
  </head>
  <body>
    <main id="hosts-root"></main>
    <script type="module">
      import "/harness.js";
      const specs = ${specsJson};
      const shadowCss = ${cssJson};
      const root = document.getElementById("hosts-root");
      const handles = [];
      for (const spec of specs) {
        const host = document.createElement("div");
        host.setAttribute("data-host-piece", spec.piece);
        root.appendChild(host);
        const props =
          spec.piece === "agent-lanes"
            ? { ...spec.props, onSelectTask: () => {} }
            : spec.props;
        handles.push(
          window.__agentPiecesHarness.mountShadowWorkerView(host, shadowCss, {
            piece: spec.piece,
            props,
          }),
        );
      }
      window.__narrowAudit = {
        unmountAll() {
          for (const handle of handles) handle.unmount();
        },
      };
      document.documentElement.dataset.fixtureReady = "yes";
    </script>
  </body>
</html>`;

      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const pathname = new URL(req.url).pathname;
          if (pathname === "/" || pathname === "/index.html") {
            return new Response(html, {
              headers: { "content-type": "text/html; charset=utf-8" },
            });
          }
          if (pathname === "/harness.js") {
            return new Response(harnessJs, {
              headers: { "content-type": "text/javascript; charset=utf-8" },
            });
          }
          return new Response("Not Found", { status: 404 });
        },
      });

      const context = await browser.newContext({
        viewport: { width: 320, height: 568 },
        hasTouch: true,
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
          () => document.documentElement.dataset.fixtureReady === "yes",
        );

        for (const url of requests) {
          expect(url.startsWith(`${origin}/`)).toBe(true);
        }

        const audit = await page.evaluate(() => {
          const hosts = Array.from(
            document.querySelectorAll<HTMLElement>("[data-host-piece]"),
          );
          const perPiece = hosts.map((host) => {
            const piece = host.getAttribute("data-host-piece") ?? "unknown";
            const shadow = host.shadowRoot!;
            const styleText =
              shadow.querySelector("style[data-cc-ui-piece-fixture-styles]")
                ?.textContent ?? "";
            const card = shadow.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardRect = card.getBoundingClientRect();
            const violations: string[] = [];

            if (/@property\b/.test(styleText)) {
              violations.push("shadow style contains @property");
            }
            if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
              violations.push(
                `card bounds [${cardRect.left.toFixed(1)}, ${cardRect.right.toFixed(1)}] exceed viewport ${window.innerWidth}`,
              );
            }

            const elements = [
              card,
              ...Array.from(card.querySelectorAll<Element>("*")),
            ];
            for (const el of elements) {
              if (el.namespaceURI === "http://www.w3.org/2000/svg") continue;
              if (el.closest("[hidden]")) continue;
              const style = getComputedStyle(el);
              if (style.display === "none") continue;
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) continue;

              const slot = el.getAttribute("data-slot") ?? el.tagName.toLowerCase();
              if (style.overflowX === "hidden" || style.overflowX === "clip") {
                violations.push(`concealed overflow-x=${style.overflowX} on ${slot}`);
              }
              if (style.textOverflow === "ellipsis") {
                violations.push(`text-overflow=ellipsis on ${slot}`);
              }
              const lineClamp = style
                .getPropertyValue("-webkit-line-clamp")
                .trim();
              if (lineClamp && lineClamp !== "none") {
                violations.push(`line-clamp=${lineClamp} on ${slot}`);
              }
              if (rect.left < cardRect.left - 1 || rect.right > cardRect.right + 1) {
                violations.push(
                  `element ${slot} [${rect.left.toFixed(1)}, ${rect.right.toFixed(1)}] exceeds card [${cardRect.left.toFixed(1)}, ${cardRect.right.toFixed(1)}]`,
                );
              }
              if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
                violations.push(
                  `element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
                );
              }
              if (
                el.tagName === "SPAN" &&
                el.hasAttribute("data-size") &&
                el.hasAttribute("data-variant")
              ) {
                const fontSize = parseFloat(style.fontSize);
                const minFont =
                  el.getAttribute("data-size") === "compact" ? 11 : 12;
                if (fontSize < minFont - 0.1) {
                  violations.push(
                    `badge ${slot} fontSize=${fontSize} < ${minFont}`,
                  );
                }
              }
            }

            let textNodeCount = 0;
            let wrappedTextNodes = 0;
            const walker = document.createTreeWalker(
              card,
              NodeFilter.SHOW_TEXT,
            );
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
                textNodeCount += 1;
                const range = document.createRange();
                range.selectNodeContents(current);
                const lineRects = Array.from(range.getClientRects()).filter(
                  (r) => r.width > 0.5 && r.height > 0.5,
                );
                if (lineRects.length === 0) {
                  violations.push(`unpainted text "${value.slice(0, 24)}"`);
                } else {
                  if (lineRects.length >= 2) {
                    wrappedTextNodes += 1;
                  }
                  const slotEl = parent.closest("[data-slot]");
                  const slotRect = slotEl
                    ? slotEl.getBoundingClientRect()
                    : cardRect;
                  for (const line of lineRects) {
                    if (
                      line.left < cardRect.left - 1 ||
                      line.right > cardRect.right + 1
                    ) {
                      violations.push(
                        `text "${value.slice(0, 24)}" [${line.left.toFixed(1)}, ${line.right.toFixed(1)}] exceeds card [${cardRect.left.toFixed(1)}, ${cardRect.right.toFixed(1)}]`,
                      );
                    }
                    if (
                      line.left < slotRect.left - 1 ||
                      line.right > slotRect.right + 1
                    ) {
                      violations.push(
                        `text "${value.slice(0, 24)}" [${line.left.toFixed(1)}, ${line.right.toFixed(1)}] exceeds slot [${slotRect.left.toFixed(1)}, ${slotRect.right.toFixed(1)}]`,
                      );
                    }
                  }
                }
              }
              current = walker.nextNode();
            }

            return {
              piece,
              textNodeCount,
              wrappedTextNodes,
              violations,
            };
          });

          const auditState = (
            window as unknown as { __narrowAudit: { unmountAll(): void } }
          ).__narrowAudit;
          auditState.unmountAll();
          const remainingShadowChildren = hosts.reduce(
            (sum, host) => sum + (host.shadowRoot?.childNodes.length ?? 0),
            0,
          );

          return {
            viewportWidth: window.innerWidth,
            docOverflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            hasHeadPropertyStyle:
              document.head.querySelector("style[data-cc-ui-shadcn-properties]") !==
              null,
            perPiece,
            remainingShadowChildren,
          };
        });

        expect(audit.viewportWidth).toBe(320);
        expect(audit.docOverflow).toBe(false);
        expect(audit.hasHeadPropertyStyle).toBe(false);
        expect(audit.perPiece.map((entry) => entry.piece)).toEqual([
          ...EIGHT_PIECE_DIRS,
        ]);
        for (const entry of audit.perPiece) {
          expect(entry.violations).toEqual([]);
          expect(entry.textNodeCount).toBeGreaterThan(0);
          expect(entry.wrappedTextNodes).toBeGreaterThanOrEqual(2);
        }
        expect(audit.remainingShadowChildren).toBe(0);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    25_000,
  );
});
