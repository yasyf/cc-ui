import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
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
import { formatDurationSec } from "../agent-timing/index.tsx";
import {
  AgentMonitor,
  HIDE_FINISHED_STEPS_TEXT,
  LIMITS_NOTE_TEXT,
  NO_COST_RECORDED_TEXT,
  NO_COST_REPORTED_YET_TEXT,
  NO_CURRENT_STEP_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_FINISHED_STEPS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  buildAgentMonitorModel,
  formatMonitorClock,
  formatMonitorCost,
  formatShowFinishedLabel,
  validateAgentMonitorProps,
  type AgentMonitorFinishedStep,
  type AgentMonitorProps,
  type AgentMonitorReportedCost,
} from "./index.tsx";

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const B2_INITIAL_STEPS: readonly AgentMonitorFinishedStep[] = [
  {
    id: "b2-1",
    tool: "read_file",
    startedAtSec: secAt(6, 41),
    durationSec: 0.1,
    outcome: "succeeded",
  },
  {
    id: "b2-2",
    tool: "grep",
    startedAtSec: secAt(6, 42),
    durationSec: 0.4,
    outcome: "succeeded",
  },
  {
    id: "b2-3",
    tool: "edit_file",
    startedAtSec: secAt(6, 43),
    durationSec: 1,
    outcome: "succeeded",
  },
];

const B2_RUNNING_FIXTURE: AgentMonitorProps = {
  agent: "Builder",
  runId: "B2",
  taskId: "T-14",
  status: "working",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 45),
  currentStep: {
    tool: "run_tests",
    startedAtSec: secAt(6, 44),
  },
  cost: { dollars: 0.72 },
  finishedSteps: B2_INITIAL_STEPS,
};

const B2_ENDED_FIXTURE: AgentMonitorProps = {
  agent: "Builder",
  runId: "B2",
  taskId: "T-14",
  status: "done",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 52),
  endedAtSec: secAt(6, 52),
  cost: { dollars: 1.2 },
  finishedSteps: [
    ...B2_INITIAL_STEPS,
    {
      id: "b2-4",
      tool: "run_tests",
      startedAtSec: secAt(6, 44),
      durationSec: 190,
      outcome: "succeeded",
    },
  ],
};

const EMPTY_STEPS_FIXTURE: AgentMonitorProps = {
  agent: "Builder",
  runId: "B2",
  taskId: "T-14",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 42),
  currentStep: { tool: "read_file", startedAtSec: secAt(6, 41) },
  cost: { dollars: 0, reported: false },
  finishedSteps: [],
};

const LONG_NARROW_FIXTURE: AgentMonitorProps = {
  agent: "Builder_narrow_viewport_agent_identifier_000001",
  runId: "B2_narrow_run_id_000001",
  taskId: "T14_narrow_task_id_000001",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 45),
  currentStep: {
    tool: "run_verification_test_suite_narrow_check_000001",
    startedAtSec: secAt(6, 44),
  },
  cost: { dollars: 0.72 },
  finishedSteps: [
    {
      id: "narrow-1",
      tool: "read_project_source_file_narrow_check_000001",
      startedAtSec: secAt(6, 41),
      durationSec: 0.1,
      outcome: "succeeded",
    },
    {
      id: "narrow-2",
      tool: "edit_project_source_file_narrow_check_000002",
      startedAtSec: secAt(6, 43),
      durationSec: null,
    },
  ],
};

const B2_INITIAL_ROWS = [
  { time: "6:41 AM", tool: "read_file", duration: "0.1 s", outcome: "Succeeded" },
  { time: "6:42 AM", tool: "grep", duration: "0.4 s", outcome: "Succeeded" },
  { time: "6:43 AM", tool: "edit_file", duration: "1 s", outcome: "Succeeded" },
];

const B2_ENDED_ROWS = [
  ...B2_INITIAL_ROWS,
  { time: "6:44 AM", tool: "run_tests", duration: "3m 10s", outcome: "Succeeded" },
];

const NARROW_320_VIEWPORT: PieceViewport = {
  name: "narrow-320",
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

describe("agent-monitor pure model, formatting, and validation", () => {
  test("derives distinct run and step elapsed times, stable oldest-first order, and explicit cost without real clock", () => {
    const running = buildAgentMonitorModel({
      ...B2_RUNNING_FIXTURE,
      // Out-of-order input verifies oldest-first chronological sorting.
      finishedSteps: [
        B2_INITIAL_STEPS[2]!,
        B2_INITIAL_STEPS[0]!,
        B2_INITIAL_STEPS[1]!,
      ],
    });
    expect(running.isEnded).toBe(false);
    expect(running.runElapsedSec).toBe(240);
    expect(formatDurationSec(running.runElapsedSec)).toBe("4 min");
    expect(running.currentStep).toEqual({
      tool: "run_tests",
      startedAtSec: secAt(6, 44),
      elapsedSec: 60,
    });
    expect(formatDurationSec(running.currentStep!.elapsedSec)).toBe("1 min");
    expect(running.cost).toEqual({
      isReported: true,
      dollars: 0.72,
      text: "$0.72 reported so far",
    });
    expect(running.cost.text).not.toMatch(/final|at least|estimat/i);
    expect(
      running.finishedSteps.map((s) => ({
        time: formatMonitorClock(s.startedAtSec),
        tool: s.tool,
        duration: s.durationText,
        outcome: s.outcomeLabel,
      })),
    ).toEqual(B2_INITIAL_ROWS);
    expect(formatShowFinishedLabel(1)).toBe("Show 1 finished step");
    expect(formatShowFinishedLabel(3)).toBe("Show 3 finished steps");

    const tiedOrder = buildAgentMonitorModel({
      ...B2_RUNNING_FIXTURE,
      finishedSteps: [
        { id: "t-late", tool: "edit_file", startedAtSec: secAt(6, 43) },
        { id: "t-a", tool: "read_file", startedAtSec: secAt(6, 41) },
        { id: "t-b", tool: "grep", startedAtSec: secAt(6, 41) },
      ],
    });
    expect(tiedOrder.finishedSteps.map((s) => s.id)).toEqual([
      "t-a",
      "t-b",
      "t-late",
    ]);

    const ended = buildAgentMonitorModel({
      ...B2_ENDED_FIXTURE,
      // Later snapshotAt still keeps run duration pinned to endedAt - startedAt.
      snapshotAtSec: secAt(7, 0),
    });
    expect(ended.isEnded).toBe(true);
    expect(ended.runElapsedSec).toBe(660);
    expect(formatDurationSec(ended.runElapsedSec)).toBe("11 min");
    expect(ended.currentStep).toBeNull();
    expect(ended.cost).toEqual({
      isReported: true,
      dollars: 1.2,
      text: "$1.20",
    });
    expect(
      ended.finishedSteps.map((s) => ({
        time: formatMonitorClock(s.startedAtSec),
        tool: s.tool,
        duration: s.durationText,
        outcome: s.outcomeLabel,
      })),
    ).toEqual(B2_ENDED_ROWS);

    const endedAfterHtml = renderToStaticMarkup(
      React.createElement(AgentMonitor, {
        ...B2_ENDED_FIXTURE,
        snapshotAtSec: secAt(7, 0),
      }),
    );
    expect(endedAfterHtml).toContain("Started 6:41 AM · Ended 6:52 AM");
    expect(endedAfterHtml).toContain("No active step.");
    expect(endedAfterHtml).not.toContain("Snapshot");
    expect(endedAfterHtml.match(/6:52 AM/g) ?? []).toHaveLength(1);

    expect([
      formatMonitorClock(0),
      formatMonitorClock(secAt(6, 44, 15)),
      formatMonitorClock(secAt(12, 0)),
      formatMonitorClock(secAt(24, 0)),
    ]).toEqual(["12:00 AM", "6:44:15 AM", "12:00 PM", "+1d 12:00 AM"]);
  });

  test("handles absent cost, unreported zero placeholders, missing fields, and empty finished list without false success", () => {
    const missingCosts: ReadonlyArray<AgentMonitorReportedCost | null | undefined> = [
      undefined,
      null,
      {},
      { dollars: null },
      { dollars: 0 },
      { dollars: 0, reported: false },
      { dollars: 0.72, reported: false },
      { dollars: null, reported: true },
    ];
    for (const missingCost of missingCosts) {
      expect(formatMonitorCost(missingCost, false)).toEqual({
        isReported: false,
        text: NO_COST_REPORTED_YET_TEXT,
      });
      expect(formatMonitorCost(missingCost, true)).toEqual({
        isReported: false,
        text: NO_COST_RECORDED_TEXT,
      });
    }
    expect(formatMonitorCost({ dollars: 0, reported: true }, false)).toEqual({
      isReported: true,
      dollars: 0,
      text: "$0.00 reported so far",
    });
    expect(formatMonitorCost({ dollars: 0, reported: true }, true)).toEqual({
      isReported: true,
      dollars: 0,
      text: "$0.00",
    });
    expect(formatMonitorCost({ dollars: 0.000001 }, false)).toEqual({
      isReported: true,
      dollars: 0.000001,
      text: "$0.000001 reported so far",
    });
    expect(formatMonitorCost({ dollars: 0.000001 }, true)).toEqual({
      isReported: true,
      dollars: 0.000001,
      text: "$0.000001",
    });
    expect(formatMonitorCost({ dollars: 1e-9 }, true)).toEqual({
      isReported: true,
      dollars: 1e-9,
      text: "<$0.000001",
    });

    const missingActiveModel = buildAgentMonitorModel({
      agent: "Builder",
      startedAtSec: secAt(6, 41),
      snapshotAtSec: secAt(6, 45),
      currentStep: null,
      cost: { dollars: 0 },
      finishedSteps: [
        { id: "m1", tool: "read_file", startedAtSec: secAt(6, 42) },
        {
          id: "m2",
          tool: "grep",
          startedAtSec: secAt(6, 43),
          durationSec: null,
          outcomeLabel: "   ",
        },
        {
          id: "m3",
          tool: "edit_file",
          startedAtSec: secAt(6, 44),
          outcomeLabel: "Succeeded",
        },
        {
          id: "m4",
          tool: "run_tests",
          startedAtSec: secAt(6, 45),
          outcome: "failed",
          outcomeLabel: "Timed out",
        },
      ],
    });
    expect(missingActiveModel.currentStep).toBeNull();
    expect(missingActiveModel.cost.text).toBe(NO_COST_REPORTED_YET_TEXT);
    expect(
      missingActiveModel.finishedSteps.map((s) => [
        s.durationText,
        s.outcome,
        s.outcomeLabel,
      ]),
    ).toEqual([
      [NO_DURATION_RECORDED_TEXT, undefined, NO_OUTCOME_RECORDED_TEXT],
      [NO_DURATION_RECORDED_TEXT, undefined, NO_OUTCOME_RECORDED_TEXT],
      [NO_DURATION_RECORDED_TEXT, undefined, NO_OUTCOME_RECORDED_TEXT],
      [NO_DURATION_RECORDED_TEXT, "failed", "Timed out"],
    ]);

    const missingActiveHtml = renderToStaticMarkup(
      React.createElement(AgentMonitor, {
        agent: "Builder",
        startedAtSec: secAt(6, 41),
        snapshotAtSec: secAt(6, 45),
        cost: { dollars: 0 },
        finishedSteps: [
          { id: "m1", tool: "read_file", startedAtSec: secAt(6, 42) },
        ],
      }),
    );
    expect(missingActiveHtml).toContain(NO_CURRENT_STEP_TEXT);
    expect(missingActiveHtml).toContain(NO_COST_REPORTED_YET_TEXT);
    expect(missingActiveHtml).not.toContain("Succeeded");

    const endedNoStatusHtml = renderToStaticMarkup(
      React.createElement(AgentMonitor, {
        agent: "Builder",
        startedAtSec: secAt(6, 41),
        snapshotAtSec: secAt(6, 52),
        endedAtSec: secAt(6, 52),
        cost: { dollars: 0, reported: false },
        finishedSteps: [],
      }),
    );
    expect(endedNoStatusHtml).toContain("Ended");
    expect(endedNoStatusHtml).toContain(NO_COST_RECORDED_TEXT);
    expect(endedNoStatusHtml).toContain(NO_FINISHED_STEPS_TEXT);
    expect(endedNoStatusHtml).not.toContain("data-monitor-toggle");
    expect(endedNoStatusHtml).not.toContain("<button");
    expect(endedNoStatusHtml).not.toContain("<svg");
    expect(endedNoStatusHtml).not.toContain("Done");
    expect(endedNoStatusHtml).not.toContain("Succeeded");
  });

  test("validates bounds, current-step exclusivity after end, and display-safe text", () => {
    expect(() => validateAgentMonitorProps(B2_RUNNING_FIXTURE)).not.toThrow();
    expect(() => validateAgentMonitorProps(B2_ENDED_FIXTURE)).not.toThrow();

    const fractionalModel = buildAgentMonitorModel({
      agent: "Builder",
      startedAtSec: 0,
      snapshotAtSec: 0.3,
      finishedSteps: [
        {
          id: "s1",
          tool: "read_file",
          startedAtSec: 0.1,
          durationSec: 0.2,
        },
      ],
    });
    expect(fractionalModel.finishedSteps[0]?.durationText).toBe("0.2 s");

    const invalidCases: AgentMonitorProps[] = [
      { ...B2_ENDED_FIXTURE, currentStep: { tool: "run_tests", startedAtSec: secAt(6, 44) } },
      { ...B2_ENDED_FIXTURE, status: "working" },
      { ...B2_ENDED_FIXTURE, status: "running" },
      { ...B2_RUNNING_FIXTURE, snapshotAtSec: secAt(6, 40) },
      { ...B2_ENDED_FIXTURE, endedAtSec: secAt(6, 53) },
      {
        ...B2_RUNNING_FIXTURE,
        currentStep: { tool: "run_tests", startedAtSec: secAt(6, 46) },
      },
      {
        ...B2_RUNNING_FIXTURE,
        finishedSteps: [
          B2_INITIAL_STEPS[0]!,
          { ...B2_INITIAL_STEPS[1]!, id: " b2-1 " },
        ],
      },
      {
        ...B2_RUNNING_FIXTURE,
        finishedSteps: [{ ...B2_INITIAL_STEPS[0]!, durationSec: 241 }],
      },
      {
        agent: "Builder",
        startedAtSec: 0,
        snapshotAtSec: 0.3,
        finishedSteps: [
          {
            id: "s1",
            tool: "read_file",
            startedAtSec: 0.1,
            durationSec: 0.200001,
          },
        ],
      },
      { ...B2_RUNNING_FIXTURE, cost: { dollars: -0.01 } },
      { ...B2_RUNNING_FIXTURE, agent: "   " },
      { ...B2_RUNNING_FIXTURE, agent: "Builder\nnext" },
      { ...B2_RUNNING_FIXTURE, agent: "Builder\u202Ertl" },
    ];
    for (const invalid of invalidCases) {
      expect(() => validateAgentMonitorProps(invalid)).toThrow(TypeError);
    }
  });

  test("computes exact elapsed differences across floating-point boundaries for active and ended runs", () => {
    const activeBoundaryProps: AgentMonitorProps = {
      agent: "Builder",
      startedAtSec: 4.1,
      snapshotAtSec: 64.1,
      currentStep: { tool: "run_tests", startedAtSec: 4.1 },
    };
    const activeBoundary = buildAgentMonitorModel(activeBoundaryProps);
    expect(activeBoundary.runElapsedSec).toBe(60);
    expect(activeBoundary.currentStep?.elapsedSec).toBe(60);
    const activeBoundaryHtml = renderToStaticMarkup(
      React.createElement(AgentMonitor, activeBoundaryProps),
    );
    expect(activeBoundaryHtml).toMatch(
      /data-slot="monitor-step-elapsed"[^>]*>1 min</,
    );
    expect(activeBoundaryHtml).toMatch(
      /data-slot="monitor-run-elapsed"[^>]*>1 min</,
    );
    expect(activeBoundaryHtml).not.toContain("59.999 s");

    const endedBoundaryProps: AgentMonitorProps = {
      agent: "Builder",
      status: "done",
      startedAtSec: 4.1,
      endedAtSec: 64.1,
      snapshotAtSec: 70,
    };
    const endedBoundary = buildAgentMonitorModel(endedBoundaryProps);
    expect(endedBoundary.isEnded).toBe(true);
    expect(endedBoundary.runElapsedSec).toBe(60);
    expect(endedBoundary.currentStep).toBeNull();
    const endedBoundaryHtml = renderToStaticMarkup(
      React.createElement(AgentMonitor, endedBoundaryProps),
    );
    expect(endedBoundaryHtml).toMatch(
      /data-slot="monitor-run-elapsed"[^>]*>1 min</,
    );
    expect(endedBoundaryHtml).not.toContain("59.999 s");

    const sixDecimalLarge = buildAgentMonitorModel({
      agent: "Builder",
      startedAtSec: 8_388_548.700001,
      snapshotAtSec: 8_388_608.700001,
      currentStep: { tool: "run_tests", startedAtSec: 8_388_548.700001 },
    });
    expect(sixDecimalLarge.runElapsedSec).toBe(60);
    expect(sixDecimalLarge.currentStep?.elapsedSec).toBe(60);
    expect(formatDurationSec(sixDecimalLarge.runElapsedSec)).toBe("1 min");
    expect(formatDurationSec(sixDecimalLarge.currentStep!.elapsedSec)).toBe(
      "1 min",
    );

    const maxRangeBoundary = buildAgentMonitorModel({
      agent: "Builder",
      startedAtSec: 9_999_940,
      snapshotAtSec: 10_000_000,
      currentStep: { tool: "run_tests", startedAtSec: 9_999_940.000001 },
    });
    expect(maxRangeBoundary.runElapsedSec).toBe(60);
    expect(maxRangeBoundary.currentStep?.elapsedSec).toBe(59.999999);
    expect(formatDurationSec(maxRangeBoundary.runElapsedSec)).toBe("1 min");
    expect(formatDurationSec(maxRangeBoundary.currentStep!.elapsedSec)).toBe(
      "59.999999 s",
    );
  });
});

describe("agent-monitor browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-monitor",
      title: "AgentMonitor interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-monitor",
      beforeLabel: "Before monitor",
      hostId: "monitor-host",
      afterId: "after-monitor",
      afterLabel: "After monitor",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentMonitor,
  type AgentMonitorProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentMonitorProps = ${JSON.stringify(B2_RUNNING_FIXTURE)};
const root = createRoot(document.getElementById("monitor-host")!);
let version = 0;

type SiblingInputMode = "none" | "idle" | "focus";

function SiblingInput({ mode }: { mode: SiblingInputMode }) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  React.useLayoutEffect(() => {
    if (mode === "focus") inputRef.current?.focus();
  }, [mode]);
  return mode === "none" ? null : (
    <input ref={inputRef} id="sibling-outside-input" type="text" aria-label="Outside input" />
  );
}

const renderSpec = (
  spec: AgentMonitorProps,
  remount = true,
  siblingInput: SiblingInputMode = "none",
) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(
      <>
        <SiblingInput mode={siblingInput} />
        <AgentMonitor key={version} {...spec} />
      </>,
    );
  });
};

renderSpec(DEFAULT_SPEC);
(window as unknown as { __renderMonitorSpec: typeof renderSpec }).__renderMonitorSpec = renderSpec;
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const readMonitorState = async (page: Page) =>
    page.evaluate(() => {
      const card = document.querySelector<HTMLElement>(
        '[data-piece="agent-monitor"]',
      )!;
      const collapsibleEl = card.querySelector<HTMLElement>(
        '[data-slot="collapsible"]',
      );
      const toggle = card.querySelector<HTMLElement>("[data-monitor-toggle]");
      const contentEl = card.querySelector<HTMLElement>(
        '[data-slot="collapsible-content"]',
      );
      const panelEl = card.querySelector<HTMLElement>(
        '[data-slot="monitor-finished-panel"]',
      );
      const rectOf = (sel: string) => {
        const el = card.querySelector<HTMLElement>(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        };
      };
      const rows = Array.from(
        card.querySelectorAll<HTMLElement>('[data-slot="monitor-finished-row"]'),
      ).map((row) => ({
        time: row.querySelector('[data-slot="monitor-step-time"]')?.textContent?.trim() ?? "",
        tool: row.querySelector('[data-slot="monitor-step-tool"]')?.textContent?.trim() ?? "",
        duration:
          row.querySelector('[data-slot="monitor-step-duration"]')?.textContent?.trim() ?? "",
        outcome:
          row.querySelector('[data-slot="monitor-step-outcome"]')?.textContent?.trim() ?? "",
      }));
      const rowButtonCount = card.querySelectorAll(
        '[data-slot="monitor-finished-row"] button',
      ).length;
      const limitsNotes = Array.from(
        card.querySelectorAll('[data-slot="monitor-limits-note"]'),
      ).map((el) => el.textContent?.trim() ?? "");
      const listEl = card.querySelector('[data-slot="monitor-finished-list"]');
      const firstNote = card.querySelector('[data-slot="monitor-limits-note"]');
      const noteIsAfterList = Boolean(
        listEl &&
          firstNote &&
          listEl.nextElementSibling === firstNote,
      );
      const toggleControls = toggle?.getAttribute("aria-controls") ?? null;
      const controlledEl = toggleControls
        ? document.getElementById(toggleControls)
        : null;

      return {
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        cardSlot: card.getAttribute("data-slot"),
        agent: card.querySelector('[data-slot="monitor-agent"]')?.textContent?.trim() ?? null,
        runId: card.querySelector('[data-slot="monitor-run-id"]')?.textContent?.trim() ?? null,
        taskId: card.querySelector('[data-slot="monitor-task-id"]')?.textContent?.trim() ?? null,
        status: card.querySelector('[data-slot="monitor-status"]')?.textContent?.trim() ?? null,
        currentTool:
          card.querySelector('[data-slot="monitor-current-tool"]')?.textContent?.trim() ?? null,
        stepElapsed:
          card.querySelector('[data-slot="monitor-step-elapsed"]')?.textContent?.trim() ?? null,
        stepSince:
          card.querySelector('[data-slot="monitor-step-since"]')?.textContent?.trim() ?? null,
        currentEnded:
          card.querySelector('[data-slot="monitor-current-ended"]')?.textContent?.trim() ?? null,
        runElapsed:
          card.querySelector('[data-slot="monitor-run-elapsed"]')?.textContent?.trim() ?? null,
        runWindow:
          card.querySelector('[data-slot="monitor-run-window"]')?.textContent?.trim() ?? null,
        costLabel:
          card.querySelector('[data-slot="monitor-cost"] dt')?.textContent?.trim() ?? null,
        costText:
          card.querySelector('[data-slot="monitor-cost-value"]')?.textContent?.trim() ?? null,
        emptyText:
          card.querySelector('[data-slot="monitor-finished-empty"]')?.textContent?.trim() ?? null,
        collapsibleState: collapsibleEl?.getAttribute("data-state") ?? null,
        toggleInCollapsible: Boolean(
          collapsibleEl && toggle && collapsibleEl.contains(toggle),
        ),
        contentInCollapsible: Boolean(
          collapsibleEl && contentEl && collapsibleEl.contains(contentEl),
        ),
        toggleLabel:
          toggle?.querySelector('[data-slot="monitor-toggle-label"]')?.textContent?.trim() ?? null,
        toggleTag: toggle?.tagName ?? null,
        toggleType: toggle?.getAttribute("type") ?? null,
        toggleRole: toggle?.getAttribute("role") ?? null,
        toggleTabIndex: toggle?.getAttribute("tabindex") ?? null,
        toggleExpanded: toggle?.getAttribute("aria-expanded") ?? null,
        toggleState: toggle?.getAttribute("data-state") ?? null,
        toggleControls,
        contentId: contentEl?.getAttribute("id") ?? null,
        contentState: contentEl?.getAttribute("data-state") ?? null,
        contentHidden: contentEl ? contentEl.hidden : null,
        controlsLinksContent: Boolean(
          toggleControls &&
            contentEl &&
            controlledEl === contentEl &&
            !contentEl.hidden &&
            panelEl &&
            contentEl.contains(panelEl) &&
            listEl &&
            contentEl.contains(listEl),
        ),
        toggleSlot: toggle?.getAttribute("data-slot") ?? null,
        toggleVariant: toggle?.getAttribute("data-variant") ?? null,
        toggleSize: toggle?.getAttribute("data-size") ?? null,
        finishedLabelCount: card.querySelectorAll('[aria-label="Finished steps"]').length,
        toggleRect: rectOf("button[data-monitor-toggle]"),
        runClockRect: rectOf('[data-slot="monitor-run-clock"]'),
        stepClockRect: rectOf('[data-slot="monitor-step-clock"]'),
        costRect: rectOf('[data-slot="monitor-cost"]'),
        buttonCount: card.querySelectorAll("button").length,
        rowButtonCount,
        svgCount: card.querySelectorAll("svg").length,
        rows,
        limitsNotes,
        noteIsAfterList,
      };
    });

  type MonitorState = Awaited<ReturnType<typeof readMonitorState>>;

  const renderMonitorSpec = (
    page: Page,
    spec: AgentMonitorProps,
    remount = true,
    siblingInput: "none" | "idle" | "focus" = "none",
  ) =>
    page.evaluate(
      ({
        next,
        shouldRemount,
        siblingMode,
      }: {
        next: AgentMonitorProps;
        shouldRemount: boolean;
        siblingMode: "none" | "idle" | "focus";
      }) => {
        (
          window as unknown as {
            __renderMonitorSpec: (
              spec: AgentMonitorProps,
              remount?: boolean,
              siblingInput?: "none" | "idle" | "focus",
            ) => void;
          }
        ).__renderMonitorSpec(next, shouldRemount, siblingMode);
      },
      { next: spec, shouldRemount: remount, siblingMode: siblingInput },
    );

  const holdKey = async (page: Page, key: string) => {
    await page.keyboard.down(key);
    await page.keyboard.down(key);
    await page.keyboard.down(key);
    await page.keyboard.up(key);
  };

  const expectVisibleInViewport = (
    rect: { left: number; right: number; top: number; bottom: number; width: number; height: number } | null,
    vw: number,
    vh: number,
  ) => {
    expect(rect).not.toBeNull();
    expect(rect!.width).toBeGreaterThan(0);
    expect(rect!.height).toBeGreaterThan(0);
    expect(rect!.left).toBeGreaterThanOrEqual(-1);
    expect(rect!.right).toBeLessThanOrEqual(vw + 1);
    expect(rect!.top).toBeGreaterThanOrEqual(-1);
    expect(rect!.bottom).toBeLessThanOrEqual(vh + 1);
  };

  const expectToggleSharedButton = (state: MonitorState) => {
    expect(state.toggleInCollapsible).toBe(true);
    expect(state.contentInCollapsible).toBe(true);
    expect(state.toggleTag).toBe("BUTTON");
    expect(state.toggleType).toBe("button");
    expect(state.toggleRole).toBeNull();
    expect(state.toggleTabIndex).toBeNull();
    expect(state.toggleSlot).toBe("collapsible-trigger");
    expect(state.toggleVariant).toBe("outline");
    expect(state.toggleSize).toBe("default");
  };

  const expectClosedDisclosure = (state: MonitorState) => {
    expect(state.collapsibleState).toBe("closed");
    expect(state.toggleExpanded).toBe("false");
    expect(state.toggleState).toBe("closed");
    expect(state.toggleControls).toBeNull();
    expect(state.contentState).toBe("closed");
    expect(state.contentHidden).toBe(true);
    expect(state.controlsLinksContent).toBe(false);
    expect(state.finishedLabelCount).toBe(0);
    expect(state.rows).toEqual([]);
    expect(state.limitsNotes).toEqual([]);
  };

  const expectOpenDisclosure = (
    state: MonitorState,
    expectedContentId?: string | null,
  ) => {
    expect(state.collapsibleState).toBe("open");
    expect(state.toggleLabel).toBe(HIDE_FINISHED_STEPS_TEXT);
    expect(state.toggleExpanded).toBe("true");
    expect(state.toggleState).toBe("open");
    expect(state.contentId).toBeTruthy();
    if (expectedContentId !== undefined) {
      expect(state.contentId).toBe(expectedContentId);
    }
    expect(state.toggleControls).toBe(state.contentId);
    expect(state.contentState).toBe("open");
    expect(state.contentHidden).toBe(false);
    expect(state.controlsLinksContent).toBe(true);
    expect(state.finishedLabelCount).toBe(1);
    expect(state.noteIsAfterList).toBe(true);
  };

  const expectRunningCardInView = (
    state: MonitorState,
    viewport: PieceViewport,
  ) => {
    expect(state.viewportWidth).toBe(viewport.width);
    expect(state.viewportHeight).toBe(viewport.height);
    expect(state.overflow).toBe(false);
    expect(state.cardSlot).toBe("card");
    expect(state.agent).toBe("Builder");
    expect(state.runId).toBe("B2");
    expect(state.taskId).toBe("T-14");
    expect(state.status).toBe("Working");
    expect(state.currentTool).toBe("run_tests");
    expect(state.stepElapsed).toBe("1 min");
    expect(state.stepSince).toBe("since 6:44 AM");
    expect(state.runElapsed).toBe("4 min");
    expect(state.runWindow).toBe("Started 6:41 AM · Snapshot 6:45 AM");
    expect(state.costLabel).toBe("Cost");
    expect(state.costText).toBe("$0.72 reported so far");
    expect(state.toggleLabel).toBe("Show 3 finished steps");
    expectToggleSharedButton(state);
    expectClosedDisclosure(state);
    expect(state.buttonCount).toBe(1);
    expect(state.svgCount).toBe(1);
    expectVisibleInViewport(state.stepClockRect, viewport.width, viewport.height);
    expectVisibleInViewport(state.runClockRect, viewport.width, viewport.height);
    expectVisibleInViewport(state.costRect, viewport.width, viewport.height);
    expectVisibleInViewport(state.toggleRect, viewport.width, viewport.height);
    expect(state.toggleRect!.width).toBeGreaterThanOrEqual(44);
    expect(state.toggleRect!.height).toBeGreaterThanOrEqual(44);
  };

  const expectTouchDisclosureAndEndedUpdate = async (
    page: Page,
    viewport: PieceViewport,
  ) => {
    expectRunningCardInView(await readMonitorState(page), viewport);

    await activateControl(page.locator("button[data-monitor-toggle]"), true);
    await page.waitForFunction(
      () => document.querySelectorAll('[data-slot="monitor-finished-row"]').length === 3,
    );

    const opened = await readMonitorState(page);
    expect(opened.overflow).toBe(false);
    expectOpenDisclosure(opened);
    expect(opened.buttonCount).toBe(1);
    expect(opened.rowButtonCount).toBe(0);
    expect(opened.rows).toEqual(B2_INITIAL_ROWS);
    expect(opened.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);

    // Update the same open card in place to the 6:52 ended snapshot.
    await renderMonitorSpec(page, B2_ENDED_FIXTURE, false);

    const endedOpen = await readMonitorState(page);
    expect(endedOpen.overflow).toBe(false);
    expect(endedOpen.status).toBe("Done");
    expect(endedOpen.currentTool).toBeNull();
    expect(endedOpen.currentEnded).toBe("No active step.");
    expect(endedOpen.runElapsed).toBe("11 min");
    expect(endedOpen.runWindow).toBe("Started 6:41 AM · Ended 6:52 AM");
    expect(endedOpen.costLabel).toBe("Reported cost");
    expect(endedOpen.costText).toBe("$1.20");
    expectOpenDisclosure(endedOpen, opened.contentId);
    expect(endedOpen.buttonCount).toBe(1);
    expect(endedOpen.rowButtonCount).toBe(0);
    expect(endedOpen.rows).toEqual(B2_ENDED_ROWS);
    expect(endedOpen.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);

    await activateControl(page.locator("button[data-monitor-toggle]"), true);
    await page.waitForFunction(
      () => document.querySelector('[data-slot="monitor-finished-list"]') === null,
    );
    const closedAfterEnded = await readMonitorState(page);
    expect(closedAfterEnded.toggleLabel).toBe("Show 4 finished steps");
    expectClosedDisclosure(closedAfterEnded);
  };

  test(
    "taps disclosure, updates open card to ended snapshot, and wraps without overflow at 320x568",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        await expectTouchDisclosureAndEndedUpdate(page, NARROW_320_VIEWPORT);

        // Long narrow-320 strings wrap cleanly without clipping or overflow, including missing fields.
        await renderMonitorSpec(page, LONG_NARROW_FIXTURE, true);
        await activateControl(page.locator("button[data-monitor-toggle]"), true);
        await page.waitForFunction(
          () => document.querySelectorAll('[data-slot="monitor-finished-row"]').length === 2,
        );

        const narrowAudit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-monitor"]',
          )!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];

          if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
            violations.push(`card exceeds viewport ${window.innerWidth}`);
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
            if (style.textOverflow === "ellipsis") {
              violations.push(`text-overflow=ellipsis on ${slot}`);
            }
            const lineClamp = style.getPropertyValue("-webkit-line-clamp").trim();
            if (lineClamp && lineClamp !== "none") {
              violations.push(`line-clamp=${lineClamp} on ${slot}`);
            }
            if (rect.left < cardRect.left - 1 || rect.right > cardRect.right + 1) {
              violations.push(`element ${slot} exceeds card bounds`);
            }
            if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
              violations.push(`element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`);
            }
          }
          const rows = Array.from(
            card.querySelectorAll<HTMLElement>('[data-slot="monitor-finished-row"]'),
          ).map((row) => [
            row.querySelector('[data-slot="monitor-step-duration"]')?.textContent?.trim(),
            row.querySelector('[data-slot="monitor-step-outcome"]')?.textContent?.trim(),
          ]);
          const btn = card.querySelector<HTMLButtonElement>("button[data-monitor-toggle]")!;
          const btnRect = btn.getBoundingClientRect();
          return {
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            violations,
            rows,
            btnWidth: btnRect.width,
            btnHeight: btnRect.height,
          };
        });
        expect(narrowAudit.overflow).toBe(false);
        expect(narrowAudit.violations).toEqual([]);
        expect(narrowAudit.rows).toEqual([
          ["0.1 s", "Succeeded"],
          [NO_DURATION_RECORDED_TEXT, NO_OUTCOME_RECORDED_TEXT],
        ]);
        expect(narrowAudit.btnWidth).toBeGreaterThanOrEqual(44);
        expect(narrowAudit.btnHeight).toBeGreaterThanOrEqual(44);

        // Empty finished list omits the toggle completely.
        await renderMonitorSpec(page, EMPTY_STEPS_FIXTURE, true);
        const emptyState = await readMonitorState(page);
        expect(emptyState.overflow).toBe(false);
        expect(emptyState.costText).toBe(NO_COST_REPORTED_YET_TEXT);
        expect(emptyState.emptyText).toBe(NO_FINISHED_STEPS_TEXT);
        expect(emptyState.collapsibleState).toBeNull();
        expect(emptyState.toggleLabel).toBeNull();
        expect(emptyState.toggleControls).toBeNull();
        expect(emptyState.contentId).toBeNull();
        expect(emptyState.buttonCount).toBe(0);
        expect(emptyState.svgCount).toBe(0);
      });
    },
    25_000,
  );

  test(
    "taps disclosure and updates open card to 6:52 ended snapshot at 390x844 with >=44px target",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        await expectTouchDisclosureAndEndedUpdate(page, PHONE_390_VIEWPORT);
      });
    },
    25_000,
  );

  test(
    "operates disclosure by keyboard with single-action held keys, Escape, no extra tab stops, and visible normal/forced focus at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const unfocusedShadow = await page.evaluate(() => {
          const toggle = document.querySelector<HTMLButtonElement>(
            "button[data-monitor-toggle]",
          )!;
          return getComputedStyle(toggle).boxShadow;
        });

        expectRunningCardInView(await readMonitorState(page), DESKTOP_1280_VIEWPORT);

        const expectToggleNormalFocus = async (expectedExpanded: "true" | "false") => {
          const state = await page.evaluate((baseShadow: string) => {
            const toggle = document.querySelector<HTMLButtonElement>(
              "button[data-monitor-toggle]",
            )!;
            return {
              isFocused: document.activeElement === toggle,
              focusVisible: toggle.matches(":focus-visible"),
              expanded: toggle.getAttribute("aria-expanded"),
              shadowChanged: getComputedStyle(toggle).boxShadow !== baseShadow,
            };
          }, unfocusedShadow);
          expect(state).toEqual({
            isFocused: true,
            focusVisible: true,
            expanded: expectedExpanded,
            shadowChanged: true,
          });
        };

        const expectToggleForcedColorsOutline = async (expectFocused: boolean) => {
          await page.emulateMedia({ forcedColors: "active" });
          try {
            const state = await page.evaluate(() => {
              const card = document.querySelector<HTMLElement>(
                '[data-piece="agent-monitor"]',
              )!;
              const toggle = document.querySelector<HTMLButtonElement>(
                "button[data-monitor-toggle]",
              )!;
              const style = getComputedStyle(toggle);
              return {
                forced: window.matchMedia("(forced-colors: active)").matches,
                focusVisible: toggle.matches(":focus-visible"),
                boxShadow: style.boxShadow,
                outlineStyle: style.outlineStyle,
                outlineWidth: parseFloat(style.outlineWidth),
                outlineOffset: parseFloat(style.outlineOffset),
                outlineColor: style.outlineColor,
                cardBg: getComputedStyle(card).backgroundColor,
              };
            });
            expect(state.forced).toBe(true);
            if (expectFocused) {
              expect(state.focusVisible).toBe(true);
              expect(state.boxShadow).toBe("none");
              expect(state.outlineStyle).toBe("solid");
              expect(state.outlineWidth).toBeGreaterThanOrEqual(2);
              expect(state.outlineOffset).toBeGreaterThanOrEqual(2);
              expect(state.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
              expect(state.outlineColor).not.toBe("transparent");
              expect(state.outlineColor).not.toBe(state.cardBg);
            } else {
              expect(state.outlineStyle).toBe("none");
            }
          } finally {
            await page.emulateMedia({ forcedColors: "none" });
          }
        };

        // Tab reaches toggle with visible normal + forced focus; next Tab leaves card immediately.
        await page.locator("#before-monitor").focus();
        await page.keyboard.press("Tab");
        await expectToggleNormalFocus("false");
        await expectToggleForcedColorsOutline(true);

        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-monitor",
        );
        await expectToggleForcedColorsOutline(false);

        // Shift+Tab back to toggle; held Enter opens once and keeps focus on toggle.
        await page.keyboard.press("Shift+Tab");
        await expectToggleNormalFocus("false");
        await holdKey(page, "Enter");

        await expectToggleNormalFocus("true");
        await expectToggleForcedColorsOutline(true);
        const afterEnter = await readMonitorState(page);
        expectOpenDisclosure(afterEnter);
        expect(afterEnter.rows).toEqual(B2_INITIAL_ROWS);
        expect(afterEnter.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);

        // While open, Tab still goes straight to #after-monitor (no extra tab stops).
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-monitor",
        );
        await page.keyboard.press("Shift+Tab");
        await expectToggleNormalFocus("true");

        // Held Escape closes once and keeps focus on toggle.
        await holdKey(page, "Escape");
        await expectToggleNormalFocus("false");
        await expectToggleForcedColorsOutline(true);
        expectClosedDisclosure(await readMonitorState(page));

        // Held Space opens once and keeps focus on toggle.
        await holdKey(page, "Space");
        await expectToggleNormalFocus("true");
        const afterSpaceOpen = await readMonitorState(page);
        expectOpenDisclosure(afterSpaceOpen, afterEnter.contentId);
        expect(afterSpaceOpen.rows).toEqual(B2_INITIAL_ROWS);

        // Update same open card to 6:52 ended snapshot while toggle holds focus.
        await renderMonitorSpec(page, B2_ENDED_FIXTURE, false);
        await expectToggleNormalFocus("true");
        const endedState = await readMonitorState(page);
        expect(endedState.status).toBe("Done");
        expect(endedState.currentTool).toBeNull();
        expect(endedState.currentEnded).toBe("No active step.");
        expect(endedState.runElapsed).toBe("11 min");
        expect(endedState.runWindow).toBe("Started 6:41 AM · Ended 6:52 AM");
        expect(endedState.costLabel).toBe("Reported cost");
        expect(endedState.costText).toBe("$1.20");
        expectOpenDisclosure(endedState, afterEnter.contentId);
        expect(endedState.rows).toEqual(B2_ENDED_ROWS);
        expect(endedState.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);

        // Held Space closes once and keeps focus on toggle.
        await holdKey(page, "Space");
        await expectToggleNormalFocus("false");
        const afterSpaceClose = await readMonitorState(page);
        expect(afterSpaceClose.toggleLabel).toBe("Show 4 finished steps");
        expectClosedDisclosure(afterSpaceClose);

        // Tab + Space opens toggle; clearing finishedSteps recovers focus locally
        // and resets open so repopulation stays closed and restores toggle focus.
        await page.locator("#before-monitor").focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Space");
        await expectToggleNormalFocus("true");

        await renderMonitorSpec(page, EMPTY_STEPS_FIXTURE, false);
        expect(
          await page.evaluate(() => {
            const active = document.activeElement as HTMLElement | null;
            return {
              activeIsBody: document.activeElement === document.body,
              activeSlot: active?.getAttribute("data-slot") ?? null,
              activeTabIndex: active?.tabIndex ?? null,
            };
          }),
        ).toEqual({
          activeIsBody: false,
          activeSlot: "monitor-finished-empty",
          activeTabIndex: -1,
        });

        await renderMonitorSpec(page, B2_RUNNING_FIXTURE, false);
        await expectToggleNormalFocus("false");
        expectClosedDisclosure(await readMonitorState(page));

        // Clearing while focus is outside resets open without stealing outside focus.
        await page.keyboard.press("Space");
        await expectToggleNormalFocus("true");
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-monitor",
        );
        await renderMonitorSpec(page, EMPTY_STEPS_FIXTURE, false);
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-monitor",
        );
        await renderMonitorSpec(page, B2_RUNNING_FIXTURE, false);
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-monitor",
        );
        expectClosedDisclosure(await readMonitorState(page));

        // Earlier sibling layout effect focusing an outside input as finishedSteps empties keeps focus there.
        await renderMonitorSpec(page, B2_RUNNING_FIXTURE, false, "idle");
        await page.locator("#after-monitor").focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Space");
        await expectToggleNormalFocus("true");
        await renderMonitorSpec(page, EMPTY_STEPS_FIXTURE, false, "focus");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "sibling-outside-input",
        );
        await renderMonitorSpec(page, B2_RUNNING_FIXTURE, false, "idle");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "sibling-outside-input",
        );
        expectClosedDisclosure(await readMonitorState(page));

        // Empty list has no toggle and adds zero tab stops.
        await renderMonitorSpec(page, EMPTY_STEPS_FIXTURE, true);
        await page.locator("#before-monitor").focus();
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-monitor",
        );
      });
    },
    25_000,
  );
});
