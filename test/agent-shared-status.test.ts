import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AgentBranches } from "../src/pieces/agent-branches/index.tsx";
import { AgentCrew } from "../src/pieces/agent-crew/index.tsx";
import { AgentGroup } from "../src/pieces/agent-group/index.tsx";
import { AgentLanes } from "../src/pieces/agent-lanes/index.tsx";
import { AgentStatusBadge } from "../src/pieces/agent-shared/index.tsx";
import { AgentTaskCard } from "../src/pieces/agent-task-card/index.tsx";
import { AgentTree } from "../src/pieces/agent-tree/index.tsx";
import { FanOutGrid } from "../src/pieces/fan-out-grid/index.tsx";
import { MultiAgentRun } from "../src/pieces/multi-agent-run/index.tsx";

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
  });
});
