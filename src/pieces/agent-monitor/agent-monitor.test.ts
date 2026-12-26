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
  formatMonitorDuration,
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
  test("derives distinct run and step elapsed times, oldest-first order, and explicit cost without real clock", () => {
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
    expect(formatMonitorDuration(running.runElapsedSec)).toBe("4 min");
    expect(running.currentStep).toEqual({
      tool: "run_tests",
      startedAtSec: secAt(6, 44),
      elapsedSec: 60,
    });
    expect(formatMonitorDuration(running.currentStep!.elapsedSec)).toBe("1 min");
    expect(running.cost).toEqual({
      isReported: true,
      dollars: 0.72,
      text: "$0.72 reported so far",
    });
    expect(running.cost.text).not.toMatch(/final|at least|estimat/i);
    expect(
      running.finishedSteps.map((s) => [
        s.tool,
        formatMonitorClock(s.startedAtSec),
        s.durationText,
        s.outcomeLabel,
      ]),
    ).toEqual([
      ["read_file", "6:41 AM", "0.1 s", "Succeeded"],
      ["grep", "6:42 AM", "0.4 s", "Succeeded"],
      ["edit_file", "6:43 AM", "1 s", "Succeeded"],
    ]);
    expect(formatShowFinishedLabel(1)).toBe("Show 1 finished step");
    expect(formatShowFinishedLabel(3)).toBe("Show 3 finished steps");

    const ended = buildAgentMonitorModel({
      ...B2_ENDED_FIXTURE,
      // Later snapshotAt still keeps run duration pinned to endedAt - startedAt.
      snapshotAtSec: secAt(7, 0),
    });
    expect(ended.isEnded).toBe(true);
    expect(ended.runElapsedSec).toBe(660);
    expect(formatMonitorDuration(ended.runElapsedSec)).toBe("11 min");
    expect(ended.currentStep).toBeNull();
    expect(ended.cost).toEqual({
      isReported: true,
      dollars: 1.2,
      text: "$1.20",
    });
    expect(
      ended.finishedSteps.map((s) => [
        s.tool,
        formatMonitorClock(s.startedAtSec),
        s.durationText,
        s.outcomeLabel,
      ]),
    ).toEqual([
      ["read_file", "6:41 AM", "0.1 s", "Succeeded"],
      ["grep", "6:42 AM", "0.4 s", "Succeeded"],
      ["edit_file", "6:43 AM", "1 s", "Succeeded"],
      ["run_tests", "6:44 AM", "3 min 10 s", "Succeeded"],
    ]);

    expect([
      formatMonitorClock(0),
      formatMonitorClock(secAt(6, 44, 15)),
      formatMonitorClock(secAt(12, 0)),
      formatMonitorClock(secAt(24, 0)),
    ]).toEqual(["12:00 AM", "6:44:15 AM", "12:00 PM", "+1d 12:00 AM"]);
    expect([
      formatMonitorDuration(0),
      formatMonitorDuration(0.012),
      formatMonitorDuration(59.999),
      formatMonitorDuration(190),
      formatMonitorDuration(3670),
    ]).toEqual(["0 s", "12 ms", "59.999 s", "3 min 10 s", "1 h 1 min 10 s"]);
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

  test("validates bounds, decimal step fit, current-step exclusivity after end, and display-safe text", () => {
    expect(() => validateAgentMonitorProps(B2_RUNNING_FIXTURE)).not.toThrow();
    expect(() => validateAgentMonitorProps(B2_ENDED_FIXTURE)).not.toThrow();
    expect(() =>
      validateAgentMonitorProps({
        agent: "Builder",
        startedAtSec: 0.1,
        snapshotAtSec: 0.3,
        endedAtSec: 0.3,
        finishedSteps: [
          { id: "exact", tool: "read_file", startedAtSec: 0.1, durationSec: 0.2 },
        ],
      }),
    ).not.toThrow();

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
        agent: "Builder",
        startedAtSec: 0.1,
        snapshotAtSec: 0.3,
        endedAtSec: 0.3,
        finishedSteps: [
          {
            id: "overflow",
            tool: "read_file",
            startedAtSec: 0.1,
            durationSec: 0.200000000001,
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

const renderSpec = (spec: AgentMonitorProps, remount = true) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(<AgentMonitor key={version} {...spec} />);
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
      const toggle = card.querySelector<HTMLButtonElement>(
        "button[data-monitor-toggle]",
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
        buttonCount: row.querySelectorAll("button").length,
      }));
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
        costText:
          card.querySelector('[data-slot="monitor-cost-value"]')?.textContent?.trim() ?? null,
        emptyText:
          card.querySelector('[data-slot="monitor-finished-empty"]')?.textContent?.trim() ?? null,
        toggleLabel:
          toggle?.querySelector('[data-slot="monitor-toggle-label"]')?.textContent?.trim() ?? null,
        toggleExpanded: toggle?.getAttribute("aria-expanded") ?? null,
        toggleSlot: toggle?.getAttribute("data-slot") ?? null,
        toggleRect: rectOf("button[data-monitor-toggle]"),
        runClockRect: rectOf('[data-slot="monitor-run-clock"]'),
        stepClockRect: rectOf('[data-slot="monitor-step-clock"]'),
        costRect: rectOf('[data-slot="monitor-cost"]'),
        buttonCount: card.querySelectorAll("button").length,
        svgCount: card.querySelectorAll("svg").length,
        rows,
        limitsNotes,
        noteIsAfterList,
      };
    });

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

  test(
    "taps disclosure, updates open card to ended snapshot, and wraps without overflow at 320x568",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        const initial = await readMonitorState(page);
        expect(initial.viewportWidth).toBe(320);
        expect(initial.viewportHeight).toBe(568);
        expect(initial.overflow).toBe(false);
        expect(initial.cardSlot).toBe("card");
        expect(initial.agent).toBe("Builder");
        expect(initial.runId).toBe("B2");
        expect(initial.taskId).toBe("T-14");
        expect(initial.status).toBe("Working");
        expect(initial.currentTool).toBe("run_tests");
        expect(initial.stepElapsed).toBe("1 min");
        expect(initial.stepSince).toBe("since 6:44 AM");
        expect(initial.runElapsed).toBe("4 min");
        expect(initial.runWindow).toBe("Started 6:41 AM · Snapshot 6:45 AM");
        expect(initial.costText).toBe("$0.72 reported so far");
        expect(initial.toggleLabel).toBe("Show 3 finished steps");
        expect(initial.toggleExpanded).toBe("false");
        expect(initial.toggleSlot).toBe("button");
        expect(initial.buttonCount).toBe(1);
        expect(initial.svgCount).toBe(1);
        expect(initial.rows).toEqual([]);
        expect(initial.limitsNotes).toEqual([]);

        expectVisibleInViewport(initial.stepClockRect, 320, 568);
        expectVisibleInViewport(initial.runClockRect, 320, 568);
        expectVisibleInViewport(initial.costRect, 320, 568);
        expectVisibleInViewport(initial.toggleRect, 320, 568);
        expect(initial.toggleRect!.width).toBeGreaterThanOrEqual(44);
        expect(initial.toggleRect!.height).toBeGreaterThanOrEqual(44);

        await activateControl(page.locator("button[data-monitor-toggle]"), true);
        await page.waitForFunction(
          () => document.querySelectorAll('[data-slot="monitor-finished-row"]').length === 3,
        );

        const opened = await readMonitorState(page);
        expect(opened.overflow).toBe(false);
        expect(opened.toggleLabel).toBe(HIDE_FINISHED_STEPS_TEXT);
        expect(opened.toggleExpanded).toBe("true");
        expect(opened.buttonCount).toBe(1);
        expect(opened.rows).toEqual([
          { time: "6:41 AM", tool: "read_file", duration: "0.1 s", outcome: "Succeeded", buttonCount: 0 },
          { time: "6:42 AM", tool: "grep", duration: "0.4 s", outcome: "Succeeded", buttonCount: 0 },
          { time: "6:43 AM", tool: "edit_file", duration: "1 s", outcome: "Succeeded", buttonCount: 0 },
        ]);
        expect(opened.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);
        expect(opened.noteIsAfterList).toBe(true);

        // Update the same open card in place to the 6:52 ended snapshot.
        await page.evaluate((spec: AgentMonitorProps) => {
          (
            window as unknown as {
              __renderMonitorSpec: (next: AgentMonitorProps, remount?: boolean) => void;
            }
          ).__renderMonitorSpec(spec, false);
        }, B2_ENDED_FIXTURE);

        const endedOpen = await readMonitorState(page);
        expect(endedOpen.overflow).toBe(false);
        expect(endedOpen.status).toBe("Done");
        expect(endedOpen.currentTool).toBeNull();
        expect(endedOpen.currentEnded).toBe("No active step · ended at 6:52 AM");
        expect(endedOpen.runElapsed).toBe("11 min");
        expect(endedOpen.runWindow).toBe("Started 6:41 AM · Ended 6:52 AM");
        expect(endedOpen.costText).toBe("$1.20");
        expect(endedOpen.toggleLabel).toBe(HIDE_FINISHED_STEPS_TEXT);
        expect(endedOpen.toggleExpanded).toBe("true");
        expect(endedOpen.buttonCount).toBe(1);
        expect(endedOpen.rows).toEqual([
          { time: "6:41 AM", tool: "read_file", duration: "0.1 s", outcome: "Succeeded", buttonCount: 0 },
          { time: "6:42 AM", tool: "grep", duration: "0.4 s", outcome: "Succeeded", buttonCount: 0 },
          { time: "6:43 AM", tool: "edit_file", duration: "1 s", outcome: "Succeeded", buttonCount: 0 },
          { time: "6:44 AM", tool: "run_tests", duration: "3 min 10 s", outcome: "Succeeded", buttonCount: 0 },
        ]);
        expect(endedOpen.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);

        await activateControl(page.locator("button[data-monitor-toggle]"), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="monitor-finished-list"]') === null,
        );
        expect((await readMonitorState(page)).toggleLabel).toBe("Show 4 finished steps");

        // Long narrow-320 strings wrap cleanly without clipping or overflow, including missing fields.
        await page.evaluate((spec: AgentMonitorProps) => {
          (
            window as unknown as {
              __renderMonitorSpec: (next: AgentMonitorProps, remount?: boolean) => void;
            }
          ).__renderMonitorSpec(spec, true);
        }, LONG_NARROW_FIXTURE);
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
        await page.evaluate((spec: AgentMonitorProps) => {
          (
            window as unknown as {
              __renderMonitorSpec: (next: AgentMonitorProps, remount?: boolean) => void;
            }
          ).__renderMonitorSpec(spec, true);
        }, EMPTY_STEPS_FIXTURE);
        const emptyState = await readMonitorState(page);
        expect(emptyState.overflow).toBe(false);
        expect(emptyState.costText).toBe(NO_COST_REPORTED_YET_TEXT);
        expect(emptyState.emptyText).toBe(NO_FINISHED_STEPS_TEXT);
        expect(emptyState.toggleLabel).toBeNull();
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
        const initial = await readMonitorState(page);
        expect(initial.viewportWidth).toBe(390);
        expect(initial.viewportHeight).toBe(844);
        expect(initial.overflow).toBe(false);
        expect(initial.runElapsed).toBe("4 min");
        expect(initial.stepElapsed).toBe("1 min");
        expect(initial.stepSince).toBe("since 6:44 AM");
        expect(initial.costText).toBe("$0.72 reported so far");
        expect(initial.toggleLabel).toBe("Show 3 finished steps");
        expectVisibleInViewport(initial.stepClockRect, 390, 844);
        expectVisibleInViewport(initial.runClockRect, 390, 844);
        expectVisibleInViewport(initial.costRect, 390, 844);
        expectVisibleInViewport(initial.toggleRect, 390, 844);
        expect(initial.toggleRect!.width).toBeGreaterThanOrEqual(44);
        expect(initial.toggleRect!.height).toBeGreaterThanOrEqual(44);

        await activateControl(page.locator("button[data-monitor-toggle]"), true);
        await page.waitForFunction(
          () => document.querySelectorAll('[data-slot="monitor-finished-row"]').length === 3,
        );
        const opened = await readMonitorState(page);
        expect(opened.overflow).toBe(false);
        expect(opened.toggleLabel).toBe(HIDE_FINISHED_STEPS_TEXT);
        expect(opened.rows.map((r) => [r.tool, r.time, r.duration, r.outcome])).toEqual([
          ["read_file", "6:41 AM", "0.1 s", "Succeeded"],
          ["grep", "6:42 AM", "0.4 s", "Succeeded"],
          ["edit_file", "6:43 AM", "1 s", "Succeeded"],
        ]);
        expect(opened.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);
        expect(opened.buttonCount).toBe(1);

        await page.evaluate((spec: AgentMonitorProps) => {
          (
            window as unknown as {
              __renderMonitorSpec: (next: AgentMonitorProps, remount?: boolean) => void;
            }
          ).__renderMonitorSpec(spec, false);
        }, B2_ENDED_FIXTURE);
        const endedOpen = await readMonitorState(page);
        expect(endedOpen.overflow).toBe(false);
        expect(endedOpen.runElapsed).toBe("11 min");
        expect(endedOpen.costText).toBe("$1.20");
        expect(endedOpen.toggleExpanded).toBe("true");
        expect(endedOpen.rows.map((r) => [r.tool, r.duration, r.outcome])).toEqual([
          ["read_file", "0.1 s", "Succeeded"],
          ["grep", "0.4 s", "Succeeded"],
          ["edit_file", "1 s", "Succeeded"],
          ["run_tests", "3 min 10 s", "Succeeded"],
        ]);

        await activateControl(page.locator("button[data-monitor-toggle]"), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="monitor-finished-list"]') === null,
        );
      });
    },
    25_000,
  );

  test(
    "operates disclosure by keyboard with single-action held keys, Escape, no extra tab stops, and visible normal/forced focus at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const baseline = await page.evaluate(() => {
          const toggle = document.querySelector<HTMLButtonElement>(
            "button[data-monitor-toggle]",
          )!;
          const rect = toggle.getBoundingClientRect();
          return {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            unfocusedShadow: getComputedStyle(toggle).boxShadow,
            toggleWidth: rect.width,
            toggleHeight: rect.height,
            overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });
        expect(baseline.viewportWidth).toBe(1280);
        expect(baseline.viewportHeight).toBe(800);
        expect(baseline.toggleWidth).toBeGreaterThanOrEqual(44);
        expect(baseline.toggleHeight).toBeGreaterThanOrEqual(44);
        expect(baseline.overflow).toBe(false);

        const initial = await readMonitorState(page);
        expectVisibleInViewport(initial.stepClockRect, 1280, 800);
        expectVisibleInViewport(initial.runClockRect, 1280, 800);
        expectVisibleInViewport(initial.costRect, 1280, 800);
        expectVisibleInViewport(initial.toggleRect, 1280, 800);

        const expectToggleNormalFocus = async (expectedExpanded: "true" | "false") => {
          const state = await page.evaluate((unfocusedShadow: string) => {
            const toggle = document.querySelector<HTMLButtonElement>(
              "button[data-monitor-toggle]",
            )!;
            return {
              isFocused: document.activeElement === toggle,
              focusVisible: toggle.matches(":focus-visible"),
              expanded: toggle.getAttribute("aria-expanded"),
              shadowChanged: getComputedStyle(toggle).boxShadow !== unfocusedShadow,
            };
          }, baseline.unfocusedShadow);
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
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");

        await expectToggleNormalFocus("true");
        await expectToggleForcedColorsOutline(true);
        const afterEnter = await readMonitorState(page);
        expect(afterEnter.toggleLabel).toBe(HIDE_FINISHED_STEPS_TEXT);
        expect(afterEnter.rows).toHaveLength(3);
        expect(afterEnter.limitsNotes).toEqual([LIMITS_NOTE_TEXT]);

        // While open, Tab still goes straight to #after-monitor (no extra tab stops).
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-monitor",
        );
        await page.keyboard.press("Shift+Tab");
        await expectToggleNormalFocus("true");

        // Held Escape closes once and keeps focus on toggle.
        await page.keyboard.down("Escape");
        await page.keyboard.down("Escape");
        await page.keyboard.down("Escape");
        await page.keyboard.up("Escape");
        await expectToggleNormalFocus("false");
        await expectToggleForcedColorsOutline(true);
        expect((await readMonitorState(page)).rows).toEqual([]);

        // Held Space opens once and keeps focus on toggle.
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");
        await expectToggleNormalFocus("true");
        expect((await readMonitorState(page)).rows).toHaveLength(3);

        // Update same open card to 6:52 ended snapshot while toggle holds focus.
        await page.evaluate((spec: AgentMonitorProps) => {
          (
            window as unknown as {
              __renderMonitorSpec: (next: AgentMonitorProps, remount?: boolean) => void;
            }
          ).__renderMonitorSpec(spec, false);
        }, B2_ENDED_FIXTURE);
        await expectToggleNormalFocus("true");
        const endedState = await readMonitorState(page);
        expect(endedState.runElapsed).toBe("11 min");
        expect(endedState.costText).toBe("$1.20");
        expect(endedState.rows).toHaveLength(4);
        expect(endedState.rows[3]).toEqual({
          time: "6:44 AM",
          tool: "run_tests",
          duration: "3 min 10 s",
          outcome: "Succeeded",
          buttonCount: 0,
        });

        // Held Space closes once and keeps focus on toggle.
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");
        await expectToggleNormalFocus("false");
        expect((await readMonitorState(page)).toggleLabel).toBe(
          "Show 4 finished steps",
        );

        // Empty list has no toggle and adds zero tab stops.
        await page.evaluate((spec: AgentMonitorProps) => {
          (
            window as unknown as {
              __renderMonitorSpec: (next: AgentMonitorProps, remount?: boolean) => void;
            }
          ).__renderMonitorSpec(spec, true);
        }, EMPTY_STEPS_FIXTURE);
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
