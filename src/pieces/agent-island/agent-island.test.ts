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
import { getAgentPiecesAssets } from "../../../test/agent-pieces-test-support.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import { formatMonitorClock } from "../agent-monitor/index.tsx";
import { formatDurationSec } from "../agent-timing/index.tsx";
import {
  AgentIsland,
  ISLAND_ENDED_TEXT,
  ISLAND_NO_CURRENT_STEP_TEXT,
  MAX_ISLAND_FINISHED_STEPS,
  NO_ACTIVE_STEP_TEXT,
  NO_CURRENT_STEP_TEXT,
  NO_DURATION_RECORDED_TEXT,
  NO_FINISHED_STEPS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  buildAgentIslandModel,
  formatIslandFinishedHeading,
  formatIslandPillSummary,
  validateAgentIslandProps,
  type AgentIslandProps,
  type AgentMonitorFinishedStep,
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

const B2_FOUR_STEPS: readonly AgentMonitorFinishedStep[] = [
  ...B2_INITIAL_STEPS,
  {
    id: "b2-4",
    tool: "run_tests",
    startedAtSec: secAt(6, 44),
    durationSec: 190,
    outcome: "succeeded",
  },
];

const B2_RUNNING_645: AgentIslandProps = {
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
  finishedSteps: B2_INITIAL_STEPS,
};

const B2_BETWEEN_648: AgentIslandProps = {
  agent: "Builder",
  runId: "B2",
  taskId: "T-14",
  status: "working",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 48),
  currentStep: null,
  finishedSteps: B2_FOUR_STEPS,
};

const B2_ENDED_652: AgentIslandProps = {
  agent: "Builder",
  runId: "B2",
  taskId: "T-14",
  status: "done",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 52),
  endedAtSec: secAt(6, 52),
  finishedSteps: B2_FOUR_STEPS,
};

const MISSING_ENDED_FIXTURE: AgentIslandProps = {
  agent: "Builder",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 52),
  endedAtSec: secAt(6, 52),
  finishedSteps: [],
};

const LONG_NARROW_FIXTURE: AgentIslandProps = {
  agent: "Builder_narrow_viewport_agent_identifier_000001",
  runId: "B2_narrow_run_id_000001",
  taskId: "T14_narrow_task_id_000001",
  startedAtSec: secAt(6, 41),
  snapshotAtSec: secAt(6, 45),
  currentStep: {
    tool: "run_verification_test_suite_narrow_check_000001",
    startedAtSec: secAt(6, 44),
  },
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
  practiceNotice:
    "Practice snapshot only — caller actions do not control a live daemon.",
};

const B2_INITIAL_ROWS = [
  { time: "6:41 AM", tool: "read_file", duration: "0.1 s", outcome: "Succeeded" },
  { time: "6:42 AM", tool: "grep", duration: "0.4 s", outcome: "Succeeded" },
  { time: "6:43 AM", tool: "edit_file", duration: "1 s", outcome: "Succeeded" },
];

const B2_LAST_THREE_OF_FOUR_ROWS = [
  { time: "6:42 AM", tool: "grep", duration: "0.4 s", outcome: "Succeeded" },
  { time: "6:43 AM", tool: "edit_file", duration: "1 s", outcome: "Succeeded" },
  { time: "6:44 AM", tool: "run_tests", duration: "3m 10s", outcome: "Succeeded" },
];

const NARROW_320_VIEWPORT: PieceViewport = {
  name: "narrow-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const DESKTOP_1280_VIEWPORT: PieceViewport = {
  name: "desktop-1280",
  width: 1280,
  height: 800,
  hasTouch: false,
};

describe("agent-island pure model, formatting, and validation", () => {
  test("derives run elapsed vs step elapsed across 6:45 running, 6:48 between steps, and 6:52 ended snapshots with no cost", () => {
    const running = buildAgentIslandModel({
      ...B2_RUNNING_645,
      finishedSteps: [
        B2_INITIAL_STEPS[2]!,
        B2_INITIAL_STEPS[0]!,
        B2_INITIAL_STEPS[1]!,
      ],
    });
    expect(running.isEnded).toBe(false);
    expect(running.runElapsedSec).toBe(240);
    expect(running.currentStep).toEqual({
      tool: "run_tests",
      startedAtSec: secAt(6, 44),
      elapsedSec: 60,
    });
    expect(formatDurationSec(running.currentStep!.elapsedSec)).toBe("1 min");
    expect(running.runLabel).toBe("B2");
    expect(running.activityLabel).toBe("run_tests");
    expect(running.runElapsedLabel).toBe("run 4 min");
    expect(running.pillSummary).toBe("B2 · run_tests · run 4 min");
    expect(formatIslandPillSummary(running)).toBe("B2 · run_tests · run 4 min");
    expect(running.totalFinishedSteps).toBe(3);
    expect(running.finishedHeading).toBe("3 finished steps");
    expect(
      running.recentFinishedSteps.map((s) => ({
        time: formatMonitorClock(s.startedAtSec),
        tool: s.tool,
        duration: s.durationText,
        outcome: s.outcomeLabel,
      })),
    ).toEqual(B2_INITIAL_ROWS);
    expect("cost" in running).toBe(false);

    const between = buildAgentIslandModel(B2_BETWEEN_648);
    expect(between.isEnded).toBe(false);
    expect(between.currentStep).toBeNull();
    expect(between.runElapsedSec).toBe(420);
    expect(between.activityLabel).toBe(ISLAND_NO_CURRENT_STEP_TEXT);
    expect(between.pillSummary).toBe("B2 · No current step · run 7 min");
    expect(between.totalFinishedSteps).toBe(4);
    expect(between.finishedHeading).toBe("Last 3 of 4 finished steps");
    expect(between.recentFinishedSteps).toHaveLength(MAX_ISLAND_FINISHED_STEPS);
    expect(
      between.recentFinishedSteps.map((s) => ({
        time: formatMonitorClock(s.startedAtSec),
        tool: s.tool,
        duration: s.durationText,
        outcome: s.outcomeLabel,
      })),
    ).toEqual(B2_LAST_THREE_OF_FOUR_ROWS);

    const ended = buildAgentIslandModel({
      ...B2_ENDED_652,
      // Later snapshotAt still pins run elapsed to endedAt - startedAt.
      snapshotAtSec: secAt(7, 0),
    });
    expect(ended.isEnded).toBe(true);
    expect(ended.currentStep).toBeNull();
    expect(ended.runElapsedSec).toBe(660);
    expect(ended.activityLabel).toBe(ISLAND_ENDED_TEXT);
    expect(ended.pillSummary).toBe("B2 · Ended · run 11 min");
    expect(ended.totalFinishedSteps).toBe(4);
    expect(ended.finishedHeading).toBe("Last 3 of 4 finished steps");
    expect(ended.recentFinishedSteps.map((s) => s.tool)).toEqual([
      "grep",
      "edit_file",
      "run_tests",
    ]);

    expect([
      formatIslandFinishedHeading(0),
      formatIslandFinishedHeading(1),
      formatIslandFinishedHeading(2),
      formatIslandFinishedHeading(3),
      formatIslandFinishedHeading(4),
      formatIslandFinishedHeading(5),
    ]).toEqual([
      "0 finished steps",
      "1 finished step",
      "2 finished steps",
      "3 finished steps",
      "Last 3 of 4 finished steps",
      "Last 3 of 5 finished steps",
    ]);
  });

  test("handles missing fields, empty steps, optional notice/actions, and extra cost keys without inferring success", () => {
    const missingModel = buildAgentIslandModel({
      agent: "Builder",
      startedAtSec: secAt(6, 41),
      snapshotAtSec: secAt(6, 45),
      currentStep: null,
      finishedSteps: [
        { id: "m1", tool: "read_file", startedAtSec: secAt(6, 42) },
        {
          id: "m2",
          tool: "edit_file",
          startedAtSec: secAt(6, 43),
          durationSec: null,
          outcomeLabel: "Succeeded",
        },
      ],
      practiceNotice: "   ",
      // Extra unknown key at runtime (e.g. cost) must be ignored and never rendered.
      ...({ cost: { dollars: 0.72, reported: true } } as object),
    } as AgentIslandProps);

    expect(missingModel.runLabel).toBe("Builder");
    expect(missingModel.pillSummary).toBe("Builder · No current step · run 4 min");
    expect(missingModel.finishedHeading).toBe("2 finished steps");
    expect(missingModel.practiceNotice).toBeUndefined();
    expect("cost" in missingModel).toBe(false);
    expect(
      missingModel.recentFinishedSteps.map((s) => [
        s.durationText,
        s.outcome,
        s.outcomeLabel,
      ]),
    ).toEqual([
      [NO_DURATION_RECORDED_TEXT, undefined, NO_OUTCOME_RECORDED_TEXT],
      [NO_DURATION_RECORDED_TEXT, undefined, NO_OUTCOME_RECORDED_TEXT],
    ]);

    const endedMissingHtml = renderToStaticMarkup(
      React.createElement(AgentIsland, MISSING_ENDED_FIXTURE),
    );
    expect(endedMissingHtml).toContain('data-piece="agent-island"');
    expect(endedMissingHtml).toContain("Builder");
    expect(endedMissingHtml).toContain("Ended");
    expect(endedMissingHtml).toContain("run 11 min");
    expect(endedMissingHtml).not.toContain("Done");
    expect(endedMissingHtml).not.toContain("Succeeded");
    expect(endedMissingHtml).not.toContain("$");
    expect(endedMissingHtml).not.toContain("cost");
    expect(endedMissingHtml).not.toContain("island-actions");
    expect(endedMissingHtml).not.toContain("island-practice-notice");
  });

  test("validates inherited monitor bounds and practiceNotice safety", () => {
    expect(() => validateAgentIslandProps(B2_RUNNING_645)).not.toThrow();
    expect(() => validateAgentIslandProps(B2_BETWEEN_648)).not.toThrow();
    expect(() => validateAgentIslandProps(B2_ENDED_652)).not.toThrow();

    const invalidCases: AgentIslandProps[] = [
      {
        ...B2_ENDED_652,
        currentStep: { tool: "run_tests", startedAtSec: secAt(6, 44) },
      },
      { ...B2_ENDED_652, status: "working" },
      { ...B2_RUNNING_645, snapshotAtSec: secAt(6, 40) },
      { ...B2_RUNNING_645, agent: "   " },
      { ...B2_RUNNING_645, practiceNotice: "Line 1\nLine 2" },
      { ...B2_RUNNING_645, practiceNotice: "Notice\u202Ertl" },
      {
        ...B2_RUNNING_645,
        practiceNotice: 42 as unknown as string,
      },
    ];
    for (const invalid of invalidCases) {
      expect(() => validateAgentIslandProps(invalid)).toThrow(TypeError);
    }
    expect(() => formatIslandFinishedHeading(-1)).toThrow(TypeError);
    expect(() => formatIslandFinishedHeading(1.5)).toThrow(TypeError);
  });
});

describe("agent-island browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const [built, harnessAssets] = await Promise.all([
      buildPieceFixture({
        name: "agent-island",
        title: "AgentIsland interaction fixture",
        pieceDir: import.meta.dir,
        beforeId: "before-island",
        beforeLabel: "Before island",
        hostId: "island-host",
        afterId: "after-island",
        afterLabel: "After island",
        harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Button } from ${JSON.stringify(resolve(import.meta.dir, "../../shadcn/ui/button.tsx"))};
import {
  AgentIsland,
  type AgentIslandProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentIslandProps = ${JSON.stringify(B2_RUNNING_645)};
const root = createRoot(document.getElementById("island-host")!);
let version = 0;

interface RenderOptions {
  remount?: boolean;
  callerActionLabel?: string;
}

const renderSpec = (spec: AgentIslandProps, options: RenderOptions = {}) => {
  const { remount = true, callerActionLabel } = options;
  if (remount) version += 1;
  const actions = callerActionLabel
    ? React.createElement(
        Button,
        {
          type: "button",
          variant: "secondary",
          size: "sm",
          "data-caller-action": "",
          className:
            "h-auto! min-h-11 min-w-11 max-w-full shrink! cursor-pointer px-4! py-2! whitespace-normal! [overflow-wrap:anywhere]",
        },
        callerActionLabel,
      )
    : undefined;
  flushSync(() => {
    root.render(React.createElement(AgentIsland, { key: version, ...spec, actions }));
  });
};

renderSpec(DEFAULT_SPEC);
(window as unknown as { __renderIslandSpec: typeof renderSpec }).__renderIslandSpec = renderSpec;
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

  const renderIslandSpec = (
    page: Page,
    spec: AgentIslandProps,
    options: { remount?: boolean; callerActionLabel?: string } = {},
  ) =>
    page.evaluate(
      ({
        next,
        opts,
      }: {
        next: AgentIslandProps;
        opts: { remount?: boolean; callerActionLabel?: string };
      }) => {
        (
          window as unknown as {
            __renderIslandSpec: (
              spec: AgentIslandProps,
              options?: { remount?: boolean; callerActionLabel?: string },
            ) => void;
          }
        ).__renderIslandSpec(next, opts);
      },
      { next: spec, opts: options },
    );

  const readIslandState = async (page: Page) =>
    page.evaluate(() => {
      const host = document.getElementById("island-host")!;
      const root = document.querySelector<HTMLElement>(
        '[data-piece="agent-island"]',
      )!;
      const collapsibleEl = root.querySelector<HTMLElement>(
        '[data-slot="collapsible"]',
      );
      const trigger = root.querySelector<HTMLButtonElement>(
        "button[data-island-trigger]",
      );
      const contentEl = root.querySelector<HTMLElement>(
        '[data-slot="collapsible-content"]',
      );
      const panelEl = root.querySelector<HTMLElement>(
        '[data-slot="island-panel"]',
      );
      const listEl = root.querySelector<HTMLElement>(
        '[data-slot="island-finished-list"]',
      );
      const rectOf = (el: HTMLElement | null) => {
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
        root.querySelectorAll<HTMLElement>('[data-slot="monitor-finished-row"]'),
      ).map((row) => ({
        time:
          row.querySelector('[data-slot="monitor-step-time"]')?.textContent?.trim() ??
          "",
        tool:
          row.querySelector('[data-slot="monitor-step-tool"]')?.textContent?.trim() ??
          "",
        duration:
          row
            .querySelector('[data-slot="monitor-step-duration"]')
            ?.textContent?.trim() ?? "",
        outcome:
          row
            .querySelector('[data-slot="monitor-step-outcome"]')
            ?.textContent?.trim() ?? "",
      }));
      const triggerControls = trigger?.getAttribute("aria-controls") ?? null;
      const controlledEl = triggerControls
        ? document.getElementById(triggerControls)
        : null;

      return {
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        hostWidth: host.getBoundingClientRect().width,
        status:
          trigger?.querySelector('[data-slot="island-status"]')?.textContent?.trim() ??
          null,
        summary:
          trigger?.querySelector('[data-slot="island-summary"]')?.textContent?.trim() ??
          null,
        runId:
          trigger?.querySelector('[data-slot="island-run-id"]')?.textContent?.trim() ??
          null,
        activity:
          trigger?.querySelector('[data-slot="island-activity"]')?.textContent?.trim() ??
          null,
        runElapsed:
          trigger
            ?.querySelector('[data-slot="island-run-elapsed"]')
            ?.textContent?.trim() ?? null,
        collapsibleState: collapsibleEl?.getAttribute("data-state") ?? null,
        triggerInCollapsible: Boolean(
          collapsibleEl && trigger && collapsibleEl.contains(trigger),
        ),
        contentInCollapsible: Boolean(
          collapsibleEl && contentEl && collapsibleEl.contains(contentEl),
        ),
        triggerTag: trigger?.tagName ?? null,
        triggerType: trigger?.getAttribute("type") ?? null,
        triggerRole: trigger?.getAttribute("role") ?? null,
        triggerTabIndex: trigger?.getAttribute("tabindex") ?? null,
        triggerSlot: trigger?.getAttribute("data-slot") ?? null,
        triggerVariant: trigger?.getAttribute("data-variant") ?? null,
        triggerSize: trigger?.getAttribute("data-size") ?? null,
        triggerExpanded: trigger?.getAttribute("aria-expanded") ?? null,
        triggerState: trigger?.getAttribute("data-state") ?? null,
        triggerControls,
        contentId: contentEl?.getAttribute("id") ?? null,
        contentState: contentEl?.getAttribute("data-state") ?? null,
        contentHidden: contentEl ? contentEl.hidden : null,
        controlsLinksContent: Boolean(
          triggerControls &&
            contentEl &&
            controlledEl === contentEl &&
            !contentEl.hidden &&
            panelEl &&
            contentEl.contains(panelEl),
        ),
        triggerRect: rectOf(trigger),
        panelRect: rectOf(panelEl),
        agent:
          panelEl?.querySelector('[data-slot="island-agent"]')?.textContent?.trim() ??
          null,
        runWindow:
          panelEl
            ?.querySelector('[data-slot="island-run-window"]')
            ?.textContent?.trim() ?? null,
        currentTool:
          panelEl
            ?.querySelector('[data-slot="island-current-tool"]')
            ?.textContent?.trim() ?? null,
        stepElapsed:
          panelEl
            ?.querySelector('[data-slot="island-step-elapsed"]')
            ?.textContent?.trim() ?? null,
        stepSince:
          panelEl
            ?.querySelector('[data-slot="island-step-since"]')
            ?.textContent?.trim() ?? null,
        currentEnded:
          panelEl
            ?.querySelector('[data-slot="island-current-ended"]')
            ?.textContent?.trim() ?? null,
        currentMissing:
          panelEl
            ?.querySelector('[data-slot="island-current-missing"]')
            ?.textContent?.trim() ?? null,
        finishedHeading:
          panelEl
            ?.querySelector('[data-slot="island-finished-heading"]')
            ?.textContent?.trim() ?? null,
        finishedEmpty:
          panelEl
            ?.querySelector('[data-slot="island-finished-empty"]')
            ?.textContent?.trim() ?? null,
        actionsText:
          panelEl?.querySelector('[data-slot="island-actions"]')?.textContent?.trim() ??
          null,
        practiceNotice:
          panelEl
            ?.querySelector('[data-slot="island-practice-notice"]')
            ?.textContent?.trim() ?? null,
        buttonCount: root.querySelectorAll("button").length,
        rowButtonCount: root.querySelectorAll(
          '[data-slot="monitor-finished-row"] button',
        ).length,
        svgCount: root.querySelectorAll("svg").length,
        hasList: Boolean(listEl),
        rows,
        rootText: root.textContent ?? "",
      };
    });

  type IslandState = Awaited<ReturnType<typeof readIslandState>>;

  const runNarrowAudit = async (page: Page) =>
    page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(
        '[data-piece="agent-island"]',
      )!;
      const rootRect = root.getBoundingClientRect();
      const violations: string[] = [];
      if (rootRect.left < -0.5 || rootRect.right > window.innerWidth + 0.5) {
        violations.push(`root exceeds viewport ${window.innerWidth}`);
      }
      for (const el of [root, ...Array.from(root.querySelectorAll<Element>("*"))]) {
        if (el.namespaceURI === "http://www.w3.org/2000/svg" || el.closest("[hidden]")) {
          continue;
        }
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
        if (rect.left < rootRect.left - 1 || rect.right > rootRect.right + 1) {
          violations.push(`element ${slot} exceeds island bounds`);
        }
        if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
          violations.push(
            `element ${slot} scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`,
          );
        }
      }
      const trigger = root.querySelector<HTMLButtonElement>(
        "button[data-island-trigger]",
      )!;
      const triggerRect = trigger.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        violations,
        triggerWidth: triggerRect.width,
        triggerHeight: triggerRect.height,
      };
    });

  const holdKey = async (page: Page, key: string) => {
    await page.keyboard.down(key);
    await page.keyboard.down(key);
    await page.keyboard.down(key);
    await page.keyboard.up(key);
  };

  const expectTriggerSharedButton = (state: IslandState) => {
    expect(state.triggerInCollapsible).toBe(true);
    expect(state.contentInCollapsible).toBe(true);
    expect(state.triggerTag).toBe("BUTTON");
    expect(state.triggerType).toBe("button");
    expect(state.triggerRole).toBeNull();
    expect(state.triggerTabIndex).toBeNull();
    expect(state.triggerSlot).toBe("collapsible-trigger");
    expect(state.triggerVariant).toBe("outline");
    expect(state.triggerSize).toBe("default");
    expect(state.triggerRect).not.toBeNull();
    expect(state.triggerRect!.width).toBeGreaterThanOrEqual(44);
    expect(state.triggerRect!.height).toBeGreaterThanOrEqual(44);
  };

  const expectClosedState = (state: IslandState) => {
    expect(state.collapsibleState).toBe("closed");
    expect(state.triggerExpanded).toBe("false");
    expect(state.triggerState).toBe("closed");
    expect(state.triggerControls).toBeNull();
    expect(state.contentState).toBe("closed");
    expect(state.contentHidden).toBe(true);
    expect(state.controlsLinksContent).toBe(false);
    expect(state.rows).toEqual([]);
  };

  const expectOpenState = (
    state: IslandState,
    expectedContentId?: string | null,
  ) => {
    expect(state.collapsibleState).toBe("open");
    expect(state.triggerExpanded).toBe("true");
    expect(state.triggerState).toBe("open");
    expect(state.contentId).toBeTruthy();
    if (expectedContentId !== undefined) {
      expect(state.contentId).toBe(expectedContentId);
    }
    expect(state.triggerControls).toBe(state.contentId);
    expect(state.contentState).toBe("open");
    expect(state.contentHidden).toBe(false);
    expect(state.controlsLinksContent).toBe(true);
    expect(state.panelRect).not.toBeNull();
    expect(state.panelRect!.top).toBeGreaterThanOrEqual(
      state.triggerRect!.bottom - 1,
    );
  };

  test(
    "taps disclosure across 6:45 running, 6:48 between steps, 6:52 ended, missing data, and wraps cleanly at 320x568",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        const initial = await readIslandState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.status).toBe("Working");
        expect(initial.summary).toBe("B2 · run_tests · run 4 min");
        expect(initial.buttonCount).toBe(1);
        expect(initial.svgCount).toBe(1);
        expect(initial.rootText).not.toContain("$");
        expect(initial.rootText).not.toMatch(/\bcost\b/i);
        expectTriggerSharedButton(initial);
        expectClosedState(initial);

        await activateControl(page.locator("button[data-island-trigger]"), true);
        await page.waitForFunction(
          () => document.querySelectorAll('[data-slot="monitor-finished-row"]').length === 3,
        );

        const open645 = await readIslandState(page);
        expect(open645.overflow).toBe(false);
        expectOpenState(open645);
        expect(open645.agent).toBe("Builder");
        expect(open645.runWindow).toBe("Started 6:41 AM · Snapshot 6:45 AM");
        expect(open645.currentTool).toBe("run_tests");
        expect(open645.stepElapsed).toBe("1 min");
        expect(open645.stepSince).toBe("since 6:44 AM");
        expect(open645.finishedHeading).toBe("3 finished steps");
        expect(open645.rows).toEqual(B2_INITIAL_ROWS);
        expect(open645.buttonCount).toBe(1);
        expect(open645.rowButtonCount).toBe(0);
        expect(open645.actionsText).toBeNull();
        expect(open645.practiceNotice).toBeNull();
        expect(open645.rootText).not.toContain("$");
        expect(open645.rootText).not.toMatch(/\bcost\b/i);

        // Update open island in place to 6:48 between steps.
        await renderIslandSpec(page, B2_BETWEEN_648, { remount: false });
        const open648 = await readIslandState(page);
        expect(open648.overflow).toBe(false);
        expect(open648.status).toBe("Working");
        expect(open648.summary).toBe("B2 · No current step · run 7 min");
        expect(open648.runWindow).toBe("Started 6:41 AM · Snapshot 6:48 AM");
        expect(open648.currentTool).toBeNull();
        expect(open648.currentMissing).toBe(NO_CURRENT_STEP_TEXT);
        expect(open648.finishedHeading).toBe("Last 3 of 4 finished steps");
        expect(open648.rows).toEqual(B2_LAST_THREE_OF_FOUR_ROWS);
        expectOpenState(open648, open645.contentId);

        // Update open island in place to 6:52 ended.
        await renderIslandSpec(page, B2_ENDED_652, { remount: false });
        const open652 = await readIslandState(page);
        expect(open652.overflow).toBe(false);
        expect(open652.status).toBe("Done");
        expect(open652.summary).toBe("B2 · Ended · run 11 min");
        expect(open652.runWindow).toBe("Started 6:41 AM · Ended 6:52 AM");
        expect(open652.currentTool).toBeNull();
        expect(open652.currentEnded).toBe(NO_ACTIVE_STEP_TEXT);
        expect(open652.finishedHeading).toBe("Last 3 of 4 finished steps");
        expect(open652.rows).toEqual(B2_LAST_THREE_OF_FOUR_ROWS);
        expectOpenState(open652, open645.contentId);

        // Tap trigger again to close.
        await activateControl(page.locator("button[data-island-trigger]"), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="island-panel"]') === null,
        );
        expectClosedState(await readIslandState(page));

        // Long narrow-320 strings + missing step fields + optional action and notice wrap without clipping.
        await renderIslandSpec(page, LONG_NARROW_FIXTURE, {
          remount: true,
          callerActionLabel: "Inspect practice snapshot",
        });
        const narrowCollapsed = await runNarrowAudit(page);
        expect(narrowCollapsed.overflow).toBe(false);
        expect(narrowCollapsed.violations).toEqual([]);
        expect(narrowCollapsed.triggerWidth).toBeGreaterThanOrEqual(44);
        expect(narrowCollapsed.triggerHeight).toBeGreaterThan(44);

        await activateControl(page.locator("button[data-island-trigger]"), true);
        await page.waitForFunction(
          () => document.querySelectorAll('[data-slot="monitor-finished-row"]').length === 2,
        );
        const narrowExpanded = await runNarrowAudit(page);
        expect(narrowExpanded.overflow).toBe(false);
        expect(narrowExpanded.violations).toEqual([]);

        const narrowState = await readIslandState(page);
        expect(narrowState.finishedHeading).toBe("2 finished steps");
        expect(narrowState.rows.map((r) => [r.duration, r.outcome])).toEqual([
          ["0.1 s", "Succeeded"],
          [NO_DURATION_RECORDED_TEXT, NO_OUTCOME_RECORDED_TEXT],
        ]);
        expect(narrowState.actionsText).toBe("Inspect practice snapshot");
        expect(narrowState.practiceNotice).toBe(
          LONG_NARROW_FIXTURE.practiceNotice!,
        );

        // Missing runId, omitted ended status, and empty finished steps stay honest without inferring success.
        await renderIslandSpec(page, MISSING_ENDED_FIXTURE, { remount: true });
        const missingClosed = await readIslandState(page);
        expect(missingClosed.overflow).toBe(false);
        expect(missingClosed.status).toBe("Ended");
        expect(missingClosed.summary).toBe("Builder · Ended · run 11 min");
        expect(missingClosed.rootText).not.toContain("Done");
        expect(missingClosed.rootText).not.toContain("Succeeded");

        await activateControl(page.locator("button[data-island-trigger]"), true);
        await page.waitForFunction(
          () => document.querySelector('[data-slot="island-finished-empty"]') !== null,
        );
        const missingOpen = await readIslandState(page);
        expect(missingOpen.currentEnded).toBe(NO_ACTIVE_STEP_TEXT);
        expect(missingOpen.finishedHeading).toBe("0 finished steps");
        expect(missingOpen.finishedEmpty).toBe(NO_FINISHED_STEPS_TEXT);
        expect(missingOpen.hasList).toBe(false);
        expect(missingOpen.buttonCount).toBe(1);
        expect(missingOpen.rootText).not.toContain("Done");
        expect(missingOpen.rootText).not.toContain("Succeeded");
      });
    },
    25_000,
  );

  test(
    "renders a content-sized pill with inline keyboard disclosure, focus staying on trigger, shared normal/forced ring, and caller action Escape at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const unfocusedShadow = await page.evaluate(() => {
          const trigger = document.querySelector<HTMLButtonElement>(
            "button[data-island-trigger]",
          )!;
          return getComputedStyle(trigger).boxShadow;
        });

        const initial = await readIslandState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.summary).toBe("B2 · run_tests · run 4 min");
        expectTriggerSharedButton(initial);
        expectClosedState(initial);
        // Content-sized pill is visibly narrower than its 720px host container.
        expect(initial.triggerRect!.width).toBeLessThan(initial.hostWidth - 40);

        const expectTriggerNormalFocus = async (
          expectedExpanded: "true" | "false",
        ) => {
          const state = await page.evaluate((baseShadow: string) => {
            const trigger = document.querySelector<HTMLButtonElement>(
              "button[data-island-trigger]",
            )!;
            return {
              isFocused: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              expanded: trigger.getAttribute("aria-expanded"),
              shadowChanged: getComputedStyle(trigger).boxShadow !== baseShadow,
            };
          }, unfocusedShadow);
          expect(state).toEqual({
            isFocused: true,
            focusVisible: true,
            expanded: expectedExpanded,
            shadowChanged: true,
          });
        };

        const expectTriggerForcedColorsOutline = async (
          expectFocused: boolean,
        ) => {
          await page.emulateMedia({ forcedColors: "active" });
          try {
            const state = await page.evaluate(() => {
              const trigger = document.querySelector<HTMLButtonElement>(
                "button[data-island-trigger]",
              )!;
              const style = getComputedStyle(trigger);
              return {
                forced: window.matchMedia("(forced-colors: active)").matches,
                focusVisible: trigger.matches(":focus-visible"),
                boxShadow: style.boxShadow,
                outlineStyle: style.outlineStyle,
                outlineWidth: parseFloat(style.outlineWidth),
                outlineOffset: parseFloat(style.outlineOffset),
                outlineColor: style.outlineColor,
                bodyBg: getComputedStyle(document.body).backgroundColor,
                triggerBg: style.backgroundColor,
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
              expect(state.outlineColor).not.toBe(state.bodyBg);
              expect(state.outlineColor).not.toBe(state.triggerBg);
            } else {
              expect(state.outlineStyle).toBe("none");
            }
          } finally {
            await page.emulateMedia({ forcedColors: "none" });
          }
        };

        // Tab reaches pill trigger with visible shared normal + forced focus; next Tab leaves island.
        await page.locator("#before-island").focus();
        await page.keyboard.press("Tab");
        await expectTriggerNormalFocus("false");
        await expectTriggerForcedColorsOutline(true);

        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-island",
        );
        await expectTriggerForcedColorsOutline(false);

        // Shift+Tab back to pill; held Enter opens inline once with focus staying on trigger.
        await page.keyboard.press("Shift+Tab");
        await expectTriggerNormalFocus("false");
        await holdKey(page, "Enter");
        await expectTriggerNormalFocus("true");
        await expectTriggerForcedColorsOutline(true);

        const afterEnter = await readIslandState(page);
        expectOpenState(afterEnter);
        expect(afterEnter.stepElapsed).toBe("1 min");
        expect(afterEnter.stepSince).toBe("since 6:44 AM");
        expect(afterEnter.rows).toEqual(B2_INITIAL_ROWS);

        // Plain rows add zero tab stops while open.
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => document.activeElement?.id ?? null)).toBe(
          "after-island",
        );
        await page.keyboard.press("Shift+Tab");
        await expectTriggerNormalFocus("true");

        // Held Escape closes once and keeps focus on trigger.
        await holdKey(page, "Escape");
        await expectTriggerNormalFocus("false");
        await expectTriggerForcedColorsOutline(true);
        expectClosedState(await readIslandState(page));

        // Held Space opens once and keeps focus on trigger; snapshot updates keep focus on trigger.
        await holdKey(page, "Space");
        await expectTriggerNormalFocus("true");
        await renderIslandSpec(page, B2_BETWEEN_648, { remount: false });
        await expectTriggerNormalFocus("true");
        expect((await readIslandState(page)).summary).toBe(
          "B2 · No current step · run 7 min",
        );

        await renderIslandSpec(page, B2_ENDED_652, { remount: false });
        await expectTriggerNormalFocus("true");
        const endedOpen = await readIslandState(page);
        expect(endedOpen.summary).toBe("B2 · Ended · run 11 min");
        expect(endedOpen.finishedHeading).toBe("Last 3 of 4 finished steps");
        expect(endedOpen.rows).toEqual(B2_LAST_THREE_OF_FOUR_ROWS);

        await holdKey(page, "Space");
        await expectTriggerNormalFocus("false");
        expectClosedState(await readIslandState(page));

        // Optional caller action inside panel is reachable by Tab; Escape closes and restores focus to trigger.
        await renderIslandSpec(
          page,
          {
            ...B2_RUNNING_645,
            practiceNotice: "Practice actions only — no live run control.",
          },
          { remount: true, callerActionLabel: "Inspect monitor" },
        );
        await page.locator("#before-island").focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await expectTriggerNormalFocus("true");

        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(() =>
            document.activeElement?.hasAttribute("data-caller-action") ?? false,
          ),
        ).toBe(true);

        await page.keyboard.press("Escape");
        await expectTriggerNormalFocus("false");
        expectClosedState(await readIslandState(page));
      });
    },
    25_000,
  );
});
