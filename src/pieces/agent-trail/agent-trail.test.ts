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
  AgentTrail,
  DURATION_NOT_RECORDED_TEXT,
  EMPTY_STEPS_TEXT,
  NO_OUTCOME_RECORDED_TEXT,
  OUTPUT_NOT_KEPT_TEXT,
  RECORDED_STEPS_NOTE_TEXT,
  TIME_NOT_RECORDED_TEXT,
  formatTrailStepMeta,
  formatTrailSummary,
  getTrailOutcomeLabel,
  resolveTrailSteps,
  summarizeTrailSteps,
  validateAgentTrailProps,
  type AgentTrailProps,
  type AgentTrailStep,
} from "./index.tsx";

const SNAPSHOT_645_STEPS: readonly AgentTrailStep[] = [
  {
    id: "b2-read",
    tool: "read_file",
    at: "6:41 AM",
    outcome: "succeeded",
    duration: "0.1 s",
  },
  {
    id: "b2-grep",
    tool: "grep",
    at: "6:42 AM",
    outcome: "succeeded",
    duration: "0.4 s",
  },
  {
    id: "b2-edit",
    tool: "edit_file",
    at: "6:43 AM",
    outcome: "succeeded",
    duration: "1 s",
  },
  {
    id: "b2-tests",
    tool: "run_tests",
    at: "6:44 AM",
    outcome: "running",
    duration: "1 min so far",
    current: true,
  },
];

const SNAPSHOT_645_FIXTURE: AgentTrailProps = {
  title: "Builder B2 trail",
  actor: "Builder",
  runId: "B2",
  taskId: "T-14",
  snapshotAt: "6:45 AM",
  steps: SNAPSHOT_645_STEPS,
};

const SNAPSHOT_800_STEPS: readonly AgentTrailStep[] = [
  {
    id: "b2-read",
    tool: "read_file",
    at: "6:41 AM",
    outcome: "succeeded",
    duration: "0.1 s",
  },
  {
    id: "b2-grep",
    tool: "grep",
    at: "6:42 AM",
    outcome: "succeeded",
    duration: "0.4 s",
  },
  {
    id: "b2-edit",
    tool: "edit_file",
    at: "6:43 AM",
    outcome: "succeeded",
    duration: "1 s",
  },
  {
    id: "b2-tests",
    tool: "run_tests",
    at: "6:44 AM",
    outcome: "succeeded",
    duration: "3 min 10 s",
  },
];

const SNAPSHOT_800_LATER_NOTE =
  "B2 ended 6:52 AM · V2 passed 6:58 AM (no steps recorded)";
const SNAPSHOT_800_WAIT_TEXT = "Waiting on you: dec-B Merge T-14";

const SNAPSHOT_800_FIXTURE: AgentTrailProps = {
  title: "Builder B2 trail",
  actor: "Builder",
  runId: "B2",
  taskId: "T-14",
  snapshotAt: "8:00 AM",
  steps: SNAPSHOT_800_STEPS,
  laterNote: SNAPSHOT_800_LATER_NOTE,
  taskWait: {
    text: SNAPSHOT_800_WAIT_TEXT,
    askedAt: "6:58 AM",
  },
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

const NARROW_320_VIEWPORT: PieceViewport = {
  name: "narrow-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

function makeDetailRevealSpec(id: string, summary: string): AgentTrailProps {
  return {
    title: "Detail reveal trail",
    snapshotAt: "6:45 AM",
    steps: [
      ...SNAPSHOT_645_STEPS.slice(0, 3),
      { id, tool: "run_check", summary, current: true },
    ],
  };
}

const LONG_NARROW_FIXTURE: AgentTrailProps = {
  title: "Narrow_320_agent_trail_verification_header_000001",
  actor: "Builder_narrow_viewport_actor_identifier_000001",
  runId: "run_B2_narrow_000001",
  taskId: "task_T14_narrow_000001",
  snapshotAt: "2026-12-26T08:00:00Z",
  defaultSelectedId: "narrow-2",
  steps: [
    {
      id: "narrow-1",
      tool: "read_project_source_file_narrow_check_000001",
      at: "6:41 AM",
      outcome: "succeeded",
      duration: "0.1 s",
    },
    {
      id: "narrow-2",
      tool: "run_verification_test_suite_narrow_check_000002",
      at: "6:44 AM",
      outcome: "running",
      duration: "1 min so far",
      current: true,
      summary: "Unbroken_summary_identifier_0000000000000000000001",
    },
  ],
  laterNote:
    "Later_run_status_note_narrow_viewport_wrapping_identifier_000000000001",
  taskWait: {
    text: "Waiting_on_you_decision_identifier_dec_B_narrow_wrap_check_0000000001",
    askedAt: "6:58 AM",
  },
};

describe("agent-trail pure helpers, snapshots, and validation", () => {
  test("renders 6:45 AM running snapshot with Current step, aria-current, and no wait, plus 8:00 AM finished snapshot with later note and dashed read-only wait", () => {
    const resolved645 = resolveTrailSteps(SNAPSHOT_645_STEPS);
    expect(summarizeTrailSteps(resolved645)).toEqual({
      total: 4,
      succeeded: 3,
      failed: 0,
      running: 1,
      blocked: 0,
      stopped: 0,
      unrecorded: 0,
      hasCurrent: true,
    });
    expect(formatTrailSummary(resolved645)).toBe(
      "4 steps · 3 succeeded · 1 running",
    );
    expect(getTrailOutcomeLabel("succeeded")).toBe("Succeeded");
    expect(getTrailOutcomeLabel("running")).toBe("Running");
    expect(formatTrailStepMeta(resolved645[3]!)).toBe("Running · 1 min so far");

    const html645 = renderToStaticMarkup(
      React.createElement(AgentTrail, SNAPSHOT_645_FIXTURE),
    );
    expect(html645).toContain('data-piece="agent-trail"');
    expect(html645).toContain('data-slot="card"');
    expect(html645).toContain('data-slot="collapsible"');
    expect(html645).toContain('data-slot="collapsible-trigger"');
    expect(html645).toContain("Builder · B2 · T-14");
    expect(html645).toContain("Snapshot 6:45 AM");
    expect(html645).toContain("4 steps · 3 succeeded · 1 running");
    expect(html645).toContain(RECORDED_STEPS_NOTE_TEXT);
    expect(html645).toContain('aria-current="step"');
    expect(html645).toContain('data-slot="trail-current"');
    expect(html645).toContain("Current");
    expect(html645).toContain("1 min so far");
    const step4BtnTag645 =
      html645.match(/<button\b[^>]*data-trail-step="4"[^>]*>/)?.[0] ?? "";
    expect(step4BtnTag645).toContain('tabindex="0"');
    expect(step4BtnTag645).toContain('aria-current="step"');
    const step1BtnTag645 =
      html645.match(/<button\b[^>]*data-trail-step="1"[^>]*>/)?.[0] ?? "";
    expect(step1BtnTag645).toContain('tabindex="-1"');
    expect(step1BtnTag645).not.toContain("aria-current");
    expect(html645).not.toContain('data-slot="trail-detail"');
    expect(html645).not.toContain('data-slot="trail-later-note"');
    expect(html645).not.toContain('data-slot="trail-task-wait"');
    expect(html645).not.toContain("Waiting on you");
    expect(html645).not.toContain("dec-B");
    expect(html645).not.toContain("amber-");

    const html645Open = renderToStaticMarkup(
      React.createElement(AgentTrail, {
        ...SNAPSHOT_645_FIXTURE,
        defaultSelectedId: "b2-tests",
      }),
    );
    expect(html645Open).toContain('data-slot="trail-detail"');
    expect(html645Open).toContain("Running · 1 min so far");
    expect(html645Open).toContain("#4 of 4 · Current");
    expect(html645Open).toContain(OUTPUT_NOT_KEPT_TEXT);
    expect(html645Open).not.toContain('data-slot="trail-detail-time"');
    expect(html645Open).not.toContain('data-slot="trail-detail-outcome"');
    expect(html645Open).not.toContain('data-slot="trail-detail-duration"');
    expect(html645Open).not.toContain('data-slot="trail-detail-snapshot"');
    expect(html645Open).not.toContain('data-slot="trail-detail-note"');

    const html645OtherOpen = renderToStaticMarkup(
      React.createElement(AgentTrail, {
        ...SNAPSHOT_645_FIXTURE,
        defaultSelectedId: "b2-read",
      }),
    );
    const otherOpenStep4 =
      html645OtherOpen.match(/<button\b[^>]*data-trail-step="4"[^>]*>/)?.[0] ??
      "";
    const otherOpenStep1 =
      html645OtherOpen.match(/<button\b[^>]*data-trail-step="1"[^>]*>/)?.[0] ??
      "";
    expect(otherOpenStep4).toContain('tabindex="0"');
    expect(otherOpenStep1).toContain('tabindex="-1"');

    const resolved800 = resolveTrailSteps(SNAPSHOT_800_STEPS);
    expect(formatTrailSummary(resolved800)).toBe("4 steps · 4 succeeded");
    expect(summarizeTrailSteps(resolved800).hasCurrent).toBe(false);

    const html800 = renderToStaticMarkup(
      React.createElement(AgentTrail, SNAPSHOT_800_FIXTURE),
    );
    expect(html800).toContain("Snapshot 8:00 AM");
    expect(html800).toContain("4 steps · 4 succeeded");
    expect(html800).toContain("3 min 10 s");
    expect(html800).not.toContain('aria-current="step"');
    expect(html800).not.toContain('data-slot="trail-current"');
    const step1BtnTag800 =
      html800.match(/<button\b[^>]*data-trail-step="1"[^>]*>/)?.[0] ?? "";
    expect(step1BtnTag800).toContain('tabindex="0"');
    expect(step1BtnTag800).not.toContain("aria-current");
    expect(html800).toContain('data-slot="trail-later-note"');
    expect(html800).toContain(SNAPSHOT_800_LATER_NOTE);
    expect(html800).toContain('data-slot="trail-task-wait"');
    expect(html800).toContain("border-dashed");
    expect(html800).toContain("Task wait");
    expect(html800).toContain("Asked 6:58 AM");
    expect(html800).toContain(`>${SNAPSHOT_800_WAIT_TEXT}</p>`);
    expect(html800).not.toContain("Waiting on you: Waiting on you:");

    const waitSection = html800.slice(
      html800.indexOf('data-slot="trail-task-wait"'),
    );
    expect(waitSection).not.toContain("<button");
    expect(waitSection).not.toContain("<a ");
  });

  test("never infers success, zero duration, time, sub-steps, or output from missing data", () => {
    const missingStepHtml = renderToStaticMarkup(
      React.createElement(AgentTrail, {
        snapshotAt: "7:05 AM",
        defaultSelectedId: " m1 ",
        laterNote: "   ",
        taskWait: null,
        steps: [
          { id: " m1 ", tool: "check_status" },
          {
            id: "m2",
            tool: "lint",
            outcomeLabel: "Succeeded",
          } as AgentTrailStep,
        ],
      }),
    );

    expect(missingStepHtml).toContain("2 steps · 2 unrecorded");
    expect(missingStepHtml).toContain('data-slot="trail-detail"');
    expect(missingStepHtml).toContain(NO_OUTCOME_RECORDED_TEXT);
    expect(missingStepHtml).toContain(DURATION_NOT_RECORDED_TEXT);
    expect(missingStepHtml).toContain(TIME_NOT_RECORDED_TEXT);
    expect(missingStepHtml).toContain(OUTPUT_NOT_KEPT_TEXT);
    expect(missingStepHtml).toContain(RECORDED_STEPS_NOTE_TEXT);
    expect(missingStepHtml).not.toContain("Succeeded");
    expect(missingStepHtml).not.toMatch(/\b0\s*(?:s|ms)\b/);
    expect(missingStepHtml).not.toContain('data-slot="trail-later-note"');
    expect(missingStepHtml).not.toContain('data-slot="trail-task-wait"');

    for (const emptySteps of [undefined, null, [] as AgentTrailStep[]]) {
      const emptyHtml = renderToStaticMarkup(
        React.createElement(AgentTrail, {
          snapshotAt: "7:10 AM",
          steps: emptySteps,
        }),
      );
      expect(emptyHtml).toContain("0 steps");
      expect(emptyHtml).toContain(EMPTY_STEPS_TEXT);
      expect(emptyHtml).not.toContain('data-slot="trail-steps"');
    }

    const absentSelectionHtml = renderToStaticMarkup(
      React.createElement(AgentTrail, {
        ...SNAPSHOT_645_FIXTURE,
        defaultSelectedId: "does-not-exist",
      }),
    );
    expect(absentSelectionHtml).not.toContain('data-slot="trail-detail"');
  });

  test("validates props, rejects unsafe control/bidi text and multiple current steps, and keeps fixture data and live clock out of source", () => {
    expect(() => validateAgentTrailProps(SNAPSHOT_645_FIXTURE)).not.toThrow();
    expect(() => validateAgentTrailProps(SNAPSHOT_800_FIXTURE)).not.toThrow();

    const invalidCases: AgentTrailProps[] = [
      { ...SNAPSHOT_645_FIXTURE, snapshotAt: "   " },
      {
        ...SNAPSHOT_645_FIXTURE,
        steps: [
          SNAPSHOT_645_STEPS[0]!,
          { ...SNAPSHOT_645_STEPS[1]!, id: " b2-read " },
        ],
      },
      {
        ...SNAPSHOT_645_FIXTURE,
        steps: [
          { ...SNAPSHOT_645_STEPS[0]!, current: true },
          { ...SNAPSHOT_645_STEPS[3]!, current: true },
        ],
      },
      {
        ...SNAPSHOT_645_FIXTURE,
        steps: [{ id: "bad", tool: "   " }],
      },
      {
        ...SNAPSHOT_645_FIXTURE,
        steps: [
          {
            id: "bad-outcome",
            tool: "grep",
            outcome: "unknown" as unknown as "succeeded",
          },
        ],
      },
      {
        ...SNAPSHOT_645_FIXTURE,
        taskWait: { text: "   " },
      },
      {
        ...SNAPSHOT_645_FIXTURE,
        taskWait: "raw-string" as unknown as { text: string },
      },
      {
        ...SNAPSHOT_645_FIXTURE,
        steps: "not-an-array" as unknown as AgentTrailStep[],
      },
    ];
    for (const invalid of invalidCases) {
      expect(() => validateAgentTrailProps(invalid)).toThrow(TypeError);
    }

    for (const unsafe of [
      "\u001b[31mrun_tests\u001b[0m",
      "line 1\nline 2",
      "read_\u202Eelif",
      "step\u2066isolate\u2069",
      "line\u2028sep",
      "para\u2029sep",
    ]) {
      expect(() =>
        validateAgentTrailProps({
          ...SNAPSHOT_645_FIXTURE,
          laterNote: unsafe,
        }),
      ).toThrow(TypeError);
      expect(() =>
        validateAgentTrailProps({
          ...SNAPSHOT_645_FIXTURE,
          steps: [{ id: "u1", tool: unsafe }],
        }),
      ).toThrow(TypeError);
    }

    const source = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(source).not.toMatch(
      /Builder|\bB2\b|\bT-14\b|\bV2\b|dec-B|read_file|run_tests|https?:\/\//i,
    );
    expect(source).not.toMatch(/\bDate\.now\b|\bnew Date\b|\bsetInterval\b/);
  });
});

describe("agent-trail browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-trail",
      title: "AgentTrail interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-trail",
      beforeLabel: "Before trail",
      hostId: "trail-host",
      afterId: "after-trail",
      afterLabel: "After trail",
      spacers: true,
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentTrail,
  type AgentTrailProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentTrailProps = ${JSON.stringify(SNAPSHOT_645_FIXTURE)};
const root = createRoot(document.getElementById("trail-host")!);
let version = 0;
const selectedLog: Array<string | null> = [];

const renderSpec = (spec: AgentTrailProps, remount = true) => {
  if (remount) version += 1;
  flushSync(() => {
    root.render(
      <AgentTrail
        key={version}
        {...spec}
        onSelect={(step) => {
          selectedLog.push(step?.id ?? null);
        }}
      />,
    );
  });
};

renderSpec(DEFAULT_SPEC);
const w = window as unknown as {
  __renderTrailSpec: typeof renderSpec;
  __takeSelectedLog: () => Array<string | null>;
};
w.__renderTrailSpec = renderSpec;
w.__takeSelectedLog = () => selectedLog.splice(0, selectedLog.length);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  test(
    "renders 6:45 AM running trail and 8:00 AM finished trail with read-only later note and dashed task wait at 390x844",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        const snap645 = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-trail"]',
          )!;
          const cardStyle = getComputedStyle(card);
          const steps = Array.from(
            card.querySelectorAll<HTMLElement>('[data-slot="trail-step"]'),
          ).map((stepEl) => {
            const btn = stepEl.querySelector<HTMLButtonElement>(
              "button[data-trail-step]",
            )!;
            const rect = btn.getBoundingClientRect();
            return {
              stepIndex: stepEl.dataset.stepIndex,
              stepId: stepEl.dataset.stepId,
              tool: btn
                .querySelector('[data-slot="trail-tool"]')
                ?.textContent?.trim(),
              time: btn
                .querySelector('[data-slot="trail-time"]')
                ?.textContent?.trim(),
              outcome: btn
                .querySelector('[data-slot="trail-outcome"]')
                ?.textContent?.trim(),
              duration: btn
                .querySelector('[data-slot="trail-duration"]')
                ?.textContent?.trim(),
              currentText:
                btn
                  .querySelector('[data-slot="trail-current"]')
                  ?.textContent?.trim() ?? null,
              ariaCurrent: btn.getAttribute("aria-current"),
              tabIndexAttr: btn.getAttribute("tabindex"),
              expanded: btn.getAttribute("aria-expanded"),
              width: rect.width,
              height: rect.height,
              right: rect.right,
            };
          });
          return {
            cardSlot: card.getAttribute("data-slot"),
            cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
            cardBg: cardStyle.backgroundColor,
            context: card
              .querySelector('[data-slot="trail-context"]')
              ?.textContent?.trim(),
            snapshot: card
              .querySelector('[data-slot="trail-snapshot"]')
              ?.textContent?.trim(),
            summary: card
              .querySelector('[data-slot="trail-summary"]')
              ?.textContent?.trim(),
            provenance: card
              .querySelector('[data-slot="trail-provenance-note"]')
              ?.textContent?.trim(),
            hasLaterNote:
              card.querySelector('[data-slot="trail-later-note"]') !== null,
            hasTaskWait:
              card.querySelector('[data-slot="trail-task-wait"]') !== null,
            steps,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(snap645.cardSlot).toBe("card");
        expect(snap645.cardBorderWidth).toBeGreaterThanOrEqual(1);
        expect(snap645.cardBg).not.toBe("rgba(0, 0, 0, 0)");
        expect(snap645.context).toBe("Builder · B2 · T-14");
        expect(snap645.snapshot).toBe("Snapshot 6:45 AM");
        expect(snap645.summary).toBe("4 steps · 3 succeeded · 1 running");
        expect(snap645.provenance).toBe(RECORDED_STEPS_NOTE_TEXT);
        expect(snap645.hasLaterNote).toBe(false);
        expect(snap645.hasTaskWait).toBe(false);
        expect(snap645.overflow).toBe(false);

        expect(
          snap645.steps.map((s) => [
            s.stepIndex,
            s.tool,
            s.time,
            s.outcome,
            s.duration,
            s.currentText,
            s.ariaCurrent,
            s.tabIndexAttr,
          ]),
        ).toEqual([
          ["1", "read_file", "6:41 AM", "Succeeded", "0.1 s", null, null, "-1"],
          ["2", "grep", "6:42 AM", "Succeeded", "0.4 s", null, null, "-1"],
          ["3", "edit_file", "6:43 AM", "Succeeded", "1 s", null, null, "-1"],
          [
            "4",
            "run_tests",
            "6:44 AM",
            "Running",
            "1 min so far",
            "Current",
            "step",
            "0",
          ],
        ]);
        for (const step of snap645.steps) {
          expect(step.expanded).toBe("false");
          expect(step.width).toBeGreaterThanOrEqual(44);
          expect(step.height).toBeGreaterThanOrEqual(44);
          expect(step.right).toBeLessThanOrEqual(PHONE_390_VIEWPORT.width + 1);
        }

        // Tap step 4 (current running step) -> opens inline detail with Close >= 44px
        await activateControl(
          page.locator('button[data-trail-step="4"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trail-detail"]')
              ?.getAttribute("data-step-id") === "b2-tests",
        );

        const detail645 = await page.evaluate(() => {
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-trail-step="4"]',
          )!;
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="trail-detail"]',
          )!;
          const content = detail.closest<HTMLElement>(
            '[data-slot="collapsible-content"]',
          )!;
          const closeBtn = detail.querySelector<HTMLButtonElement>(
            "button[data-trail-detail-close]",
          )!;
          const closeRect = closeBtn.getBoundingClientRect();
          return {
            expanded: trigger.getAttribute("aria-expanded"),
            controlsMatch: trigger.getAttribute("aria-controls") === content.id,
            detailRole: detail.getAttribute("role"),
            labelledByMatch: detail.getAttribute("aria-labelledby") === trigger.id,
            heading: detail
              .querySelector('[data-slot="trail-detail-heading"]')
              ?.textContent?.trim(),
            stepFact: detail
              .querySelector('[data-slot="trail-detail-step"]')
              ?.textContent?.trim(),
            outputFact: detail
              .querySelector('[data-slot="trail-detail-output"]')
              ?.textContent?.trim(),
            hasRepeatedFacts:
              detail.querySelector(
                '[data-slot="trail-detail-time"], [data-slot="trail-detail-outcome"], [data-slot="trail-detail-duration"], [data-slot="trail-detail-snapshot"], [data-slot="trail-detail-note"]',
              ) !== null,
            closeSlot: closeBtn.getAttribute("data-slot"),
            closeWidth: closeRect.width,
            closeHeight: closeRect.height,
          };
        });

        expect(detail645.expanded).toBe("true");
        expect(detail645.controlsMatch).toBe(true);
        expect(detail645.detailRole).toBe("region");
        expect(detail645.labelledByMatch).toBe(true);
        expect(detail645.heading).toBe("Running · 1 min so far");
        expect(detail645.stepFact).toBe("#4 of 4 · Current");
        expect(detail645.outputFact).toBe(OUTPUT_NOT_KEPT_TEXT);
        expect(detail645.hasRepeatedFacts).toBe(false);
        expect(detail645.closeSlot).toBe("button");
        expect(detail645.closeWidth).toBeGreaterThanOrEqual(44);
        expect(detail645.closeHeight).toBeGreaterThanOrEqual(44);

        await activateControl(
          page.locator("button[data-trail-detail-close]"),
          true,
        );
        await page.waitForFunction(
          () => document.querySelector('[data-slot="trail-detail"]') === null,
        );
        expect(
          await page.evaluate(() =>
            (
              window as unknown as {
                __takeSelectedLog: () => Array<string | null>;
              }
            ).__takeSelectedLog(),
          ),
        ).toEqual(["b2-tests", null]);

        // Render 8:00 AM finished snapshot with later note and dashed read-only task wait
        await page.evaluate((spec: AgentTrailProps) => {
          (
            window as unknown as {
              __renderTrailSpec: (next: AgentTrailProps) => void;
            }
          ).__renderTrailSpec(spec);
        }, SNAPSHOT_800_FIXTURE);

        const snap800 = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-trail"]',
          )!;
          const later = card.querySelector<HTMLElement>(
            '[data-slot="trail-later-note"]',
          )!;
          const wait = card.querySelector<HTMLElement>(
            '[data-slot="trail-task-wait"]',
          )!;
          const waitStyle = getComputedStyle(wait);
          const step1 = card.querySelector<HTMLButtonElement>(
            'button[data-trail-step="1"]',
          )!;
          const step4 = card.querySelector<HTMLButtonElement>(
            'button[data-trail-step="4"]',
          )!;
          return {
            snapshot: card
              .querySelector('[data-slot="trail-snapshot"]')
              ?.textContent?.trim(),
            summary: card
              .querySelector('[data-slot="trail-summary"]')
              ?.textContent?.trim(),
            step1TabIndex: step1.getAttribute("tabindex"),
            step4Outcome: step4
              .querySelector('[data-slot="trail-outcome"]')
              ?.textContent?.trim(),
            step4Duration: step4
              .querySelector('[data-slot="trail-duration"]')
              ?.textContent?.trim(),
            step4AriaCurrent: step4.getAttribute("aria-current"),
            hasCurrentBadge:
              card.querySelector('[data-slot="trail-current"]') !== null,
            laterText: later
              .querySelector('[data-slot="trail-later-note-text"]')
              ?.textContent?.trim(),
            laterInteractiveCount: later.querySelectorAll(
              "button, a, input, select, textarea, [tabindex]",
            ).length,
            waitBorderStyle: waitStyle.borderTopStyle,
            waitBadge: wait
              .querySelector('[data-slot="trail-task-wait-badge"]')
              ?.textContent?.trim(),
            waitAsked: wait
              .querySelector('[data-slot="trail-task-wait-asked"]')
              ?.textContent?.trim(),
            waitText: wait
              .querySelector('[data-slot="trail-task-wait-text"]')
              ?.textContent?.trim(),
            waitInteractiveCount: wait.querySelectorAll(
              "button, a, input, select, textarea, [tabindex]",
            ).length,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(snap800.snapshot).toBe("Snapshot 8:00 AM");
        expect(snap800.summary).toBe("4 steps · 4 succeeded");
        expect(snap800.step1TabIndex).toBe("0");
        expect(snap800.step4Outcome).toBe("Succeeded");
        expect(snap800.step4Duration).toBe("3 min 10 s");
        expect(snap800.step4AriaCurrent).toBeNull();
        expect(snap800.hasCurrentBadge).toBe(false);
        expect(snap800.laterText).toBe(SNAPSHOT_800_LATER_NOTE);
        expect(snap800.laterInteractiveCount).toBe(0);
        expect(snap800.waitBorderStyle).toBe("dashed");
        expect(snap800.waitBadge).toBe("Task wait");
        expect(snap800.waitAsked).toBe("Asked 6:58 AM");
        expect(snap800.waitText).toBe(SNAPSHOT_800_WAIT_TEXT);
        expect(snap800.waitInteractiveCount).toBe(0);
        expect(snap800.overflow).toBe(false);

        // Tapping the read-only dashed task wait triggers no action or selection
        await page.locator('[data-slot="trail-task-wait"]').tap();
        expect(
          await page.evaluate(() => ({
            hasDetail:
              document.querySelector('[data-slot="trail-detail"]') !== null,
            log: (
              window as unknown as {
                __takeSelectedLog: () => Array<string | null>;
              }
            ).__takeSelectedLog(),
          })),
        ).toEqual({ hasDetail: false, log: [] });
      });
    },
    25_000,
  );

  test(
    "starts roving focus on current step, supports Arrow/Home/End, Escape/Close focus return, forced-colors outlines, and no repeat toggles at 1280x800",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const unfocusedStep4Shadow = await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            'button[data-trail-step="4"]',
          )!;
          return getComputedStyle(btn).boxShadow;
        });

        // Tab from #before-trail lands directly on step 4 (Current step), next Tab leaves to #after-trail
        await page.locator("#before-trail").focus();
        await page.keyboard.press("Tab");
        await page.waitForFunction((unfocusedShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-trail-step="4"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== unfocusedShadow,
          );
        }, unfocusedStep4Shadow);

        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(() => document.activeElement?.id ?? null),
        ).toBe("after-trail");

        await page.keyboard.press("Shift+Tab");
        expect(
          await page.evaluate(
            () =>
              (document.activeElement as HTMLElement | null)?.dataset.stepId ??
              null,
          ),
        ).toBe("b2-tests");

        // Home -> step 1, ArrowDown -> step 2, End -> step 4, ArrowUp -> step 3, ArrowDown -> step 4
        await page.keyboard.press("Home");
        expect(
          await page.evaluate(() => ({
            active: (document.activeElement as HTMLElement | null)?.dataset
              .stepId,
            tab0: document
              .querySelector('button[data-trail-step="1"]')
              ?.getAttribute("tabindex"),
            tab4: document
              .querySelector('button[data-trail-step="4"]')
              ?.getAttribute("tabindex"),
          })),
        ).toEqual({ active: "b2-read", tab0: "0", tab4: "-1" });

        await page.keyboard.press("ArrowDown");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.stepId,
          ),
        ).toBe("b2-grep");

        await page.keyboard.press("End");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.stepId,
          ),
        ).toBe("b2-tests");

        await page.keyboard.press("ArrowUp");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.stepId,
          ),
        ).toBe("b2-edit");

        await page.keyboard.press("ArrowDown");
        expect(
          await page.evaluate(
            () => (document.activeElement as HTMLElement | null)?.dataset.stepId,
          ),
        ).toBe("b2-tests");

        const readLog = () =>
          page.evaluate(() =>
            (
              window as unknown as {
                __takeSelectedLog: () => Array<string | null>;
              }
            ).__takeSelectedLog(),
          );
        await readLog();

        // Held Enter on step 4 opens once (no repeat toggles)
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        expect(
          await page.evaluate(() => ({
            detailId:
              document
                .querySelector('[data-slot="trail-detail"]')
                ?.getAttribute("data-step-id") ?? null,
            activeStep:
              (document.activeElement as HTMLElement | null)?.dataset.stepId ??
              null,
          })),
        ).toEqual({ detailId: "b2-tests", activeStep: "b2-tests" });
        expect(await readLog()).toEqual(["b2-tests"]);

        // Tab to inline Close button and verify forced-colors outline
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.hasAttribute(
                "data-trail-detail-close",
              ) ?? false,
          ),
        ).toBe(true);

        const expectForcedColorsOutline = async (
          activeSelector: string,
          idleSelector: string,
        ) => {
          await page.emulateMedia({ forcedColors: "active" });
          try {
            const state = await page.evaluate(
              ({ activeSel, idleSel }) => {
                const card = document.querySelector<HTMLElement>(
                  '[data-piece="agent-trail"]',
                )!;
                const activeEl =
                  document.querySelector<HTMLButtonElement>(activeSel)!;
                const idleEl =
                  document.querySelector<HTMLButtonElement>(idleSel)!;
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

        await expectForcedColorsOutline(
          "button[data-trail-detail-close]",
          'button[data-trail-step="4"]',
        );

        // Held Enter on Close closes once and returns focus to step 4 without reopening
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        expect(
          await page.evaluate(() => ({
            hasDetail:
              document.querySelector('[data-slot="trail-detail"]') !== null,
            activeStep:
              (document.activeElement as HTMLElement | null)?.dataset.stepId ??
              null,
          })),
        ).toEqual({ hasDetail: false, activeStep: "b2-tests" });
        expect(await readLog()).toEqual([null]);

        // Held Space on step 4 opens once; Tab -> Close -> held Space closes once and returns focus
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");
        expect(
          await page.evaluate(
            () =>
              document
                .querySelector('[data-slot="trail-detail"]')
                ?.getAttribute("data-step-id") ?? null,
          ),
        ).toBe("b2-tests");
        expect(await readLog()).toEqual(["b2-tests"]);

        await page.keyboard.press("Tab");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.down("Space");
        await page.keyboard.up("Space");
        expect(
          await page.evaluate(() => ({
            hasDetail:
              document.querySelector('[data-slot="trail-detail"]') !== null,
            activeStep:
              (document.activeElement as HTMLElement | null)?.dataset.stepId ??
              null,
          })),
        ).toEqual({ hasDetail: false, activeStep: "b2-tests" });
        expect(await readLog()).toEqual([null]);

        // Open step 4 -> Tab to Close -> Escape closes and returns visible focus to step 4
        await page.keyboard.press("Enter");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Escape");
        await page.waitForFunction((unfocusedShadow: string) => {
          const detail = document.querySelector('[data-slot="trail-detail"]');
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-trail-step="4"]',
          );
          return Boolean(
            detail === null &&
              trigger &&
              trigger.getAttribute("aria-expanded") === "false" &&
              document.activeElement === trigger &&
              trigger.matches(":focus-visible") &&
              getComputedStyle(trigger).boxShadow !== unfocusedShadow,
          );
        }, unfocusedStep4Shadow);

        await expectForcedColorsOutline(
          'button[data-trail-step="4"]',
          'button[data-trail-step="3"]',
        );

        // Host scrollable pane: reveal whole detail + Close inside pane without scrolling page,
        // skip scrolling when already visible, and prioritize start + Close when too tall for pane
        const paneFitSpec = makeDetailRevealSpec(
          "pane-4",
          "Checked retry path and kept final count.",
        );
        const paneTallSpec = makeDetailRevealSpec(
          "pane-tall-4",
          "Detailed pane overflow summary entry ".repeat(45).trim(),
        );

        try {
          await page.evaluate((spec: AgentTrailProps) => {
            document.getElementById("trail-pane-test-style")?.remove();
            const style = document.createElement("style");
            style.id = "trail-pane-test-style";
            style.textContent =
              '#trail-host { height: 320px; overflow-y: auto; border: 1px solid #cbd5e1; padding: 8px; box-sizing: border-box; }\n#trail-host::before { content: ""; display: block; height: 120px; }\n#trail-host::after { content: ""; display: block; height: 300px; }';
            document.head.appendChild(style);
            (
              window as unknown as {
                __renderTrailSpec: (next: AgentTrailProps) => void;
              }
            ).__renderTrailSpec(spec);
            window.scrollTo(0, 0);
          }, paneFitSpec);

          const positionInPane = (align: "bottom" | "top") =>
            page.evaluate((mode: "bottom" | "top") => {
              const host = document.getElementById("trail-host")!;
              const btn = host.querySelector<HTMLButtonElement>(
                'button[data-trail-step="4"]',
              )!;
              const hostRect = host.getBoundingClientRect();
              const paneTop = hostRect.top + host.clientTop;
              const paneBottom = paneTop + host.clientHeight;
              const btnRect = btn.getBoundingClientRect();
              const targetTop =
                mode === "bottom"
                  ? paneBottom - btnRect.height - 12
                  : paneTop + 12;
              host.scrollTop += btnRect.top - targetTop;
              btn.focus({ preventScroll: true });
              return {
                paneScrollTop: host.scrollTop,
                windowScrollY: window.scrollY,
                paneTop,
                paneBottom,
              };
            }, align);

          const readPaneVisibility = () =>
            page.evaluate(() => {
              const host = document.getElementById("trail-host")!;
              const hostRect = host.getBoundingClientRect();
              const paneTop = hostRect.top + host.clientTop;
              const paneBottom = paneTop + host.clientHeight;
              const detail = host.querySelector<HTMLElement>(
                '[data-slot="trail-detail"]',
              )!;
              const activeEntry = detail.closest<HTMLElement>(
                '[data-slot="trail-entry"]',
              )!;
              const trigger = activeEntry.querySelector<HTMLButtonElement>(
                "button[data-trail-step]",
              )!;
              const closeBtn = detail.querySelector<HTMLButtonElement>(
                "button[data-trail-detail-close]",
              )!;
              const readSlot = (slot: string) => {
                const el = detail.querySelector<HTMLElement>(
                  `[data-slot="${slot}"]`,
                );
                if (!el) return null;
                const r = el.getBoundingClientRect();
                return { top: r.top, bottom: r.bottom };
              };
              const entryRect = activeEntry.getBoundingClientRect();
              const tRect = trigger.getBoundingClientRect();
              const cRect = closeBtn.getBoundingClientRect();
              const dRect = detail.getBoundingClientRect();
              return {
                paneScrollTop: host.scrollTop,
                windowScrollY: window.scrollY,
                paneTop,
                paneBottom,
                paneClientHeight: host.clientHeight,
                entryHeight: entryRect.height,
                triggerTop: tRect.top,
                triggerBottom: tRect.bottom,
                closeTop: cRect.top,
                closeBottom: cRect.bottom,
                detailBottom: dRect.bottom,
                stepFact: readSlot("trail-detail-step"),
                timeFact: readSlot("trail-detail-time"),
                durationFact: readSlot("trail-detail-duration"),
                summaryFact: readSlot("trail-detail-summary"),
                outputFact: readSlot("trail-detail-output"),
              };
            });

          const beforePaneFit = await positionInPane("bottom");
          expect(beforePaneFit.paneTop).toBeGreaterThanOrEqual(0);
          expect(beforePaneFit.paneBottom).toBeLessThanOrEqual(
            DESKTOP_1280_VIEWPORT.height,
          );
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () =>
              document
                .querySelector('[data-slot="trail-detail"]')
                ?.getAttribute("data-step-id") === "pane-4",
          );
          const afterPaneFit = await readPaneVisibility();
          expect(afterPaneFit.paneScrollTop).toBeGreaterThan(
            beforePaneFit.paneScrollTop,
          );
          expect(afterPaneFit.windowScrollY).toBe(beforePaneFit.windowScrollY);
          expect(afterPaneFit.triggerTop).toBeGreaterThanOrEqual(
            afterPaneFit.paneTop - 0.5,
          );
          expect(afterPaneFit.closeTop).toBeGreaterThanOrEqual(
            afterPaneFit.triggerBottom - 1,
          );
          expect(afterPaneFit.closeBottom).toBeLessThanOrEqual(
            afterPaneFit.paneBottom + 0.5,
          );
          expect(afterPaneFit.detailBottom).toBeLessThanOrEqual(
            afterPaneFit.paneBottom + 0.5,
          );
          for (const fact of [
            afterPaneFit.stepFact,
            afterPaneFit.timeFact,
            afterPaneFit.durationFact,
            afterPaneFit.summaryFact,
            afterPaneFit.outputFact,
          ]) {
            expect(fact).not.toBeNull();
            expect(fact!.top).toBeGreaterThanOrEqual(afterPaneFit.paneTop - 0.5);
            expect(fact!.bottom).toBeLessThanOrEqual(
              afterPaneFit.paneBottom + 0.5,
            );
          }

          // Already completely visible inside pane -> no pane or page scroll
          await page.keyboard.press("Escape");
          await page.waitForFunction(
            () => document.querySelector('[data-slot="trail-detail"]') === null,
          );
          const beforePaneSteady = await positionInPane("top");
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () =>
              document
                .querySelector('[data-slot="trail-detail"]')
                ?.getAttribute("data-step-id") === "pane-4",
          );
          const afterPaneSteady = await readPaneVisibility();
          expect(afterPaneSteady.triggerTop).toBeGreaterThanOrEqual(
            afterPaneSteady.paneTop - 0.5,
          );
          expect(afterPaneSteady.detailBottom).toBeLessThanOrEqual(
            afterPaneSteady.paneBottom + 0.5,
          );
          expect(afterPaneSteady.paneScrollTop).toBe(
            beforePaneSteady.paneScrollTop,
          );
          expect(afterPaneSteady.windowScrollY).toBe(
            beforePaneSteady.windowScrollY,
          );

          // Too tall for pane -> prioritize start + Close inside pane without scrolling page
          await page.evaluate((spec: AgentTrailProps) => {
            (
              window as unknown as {
                __renderTrailSpec: (next: AgentTrailProps) => void;
              }
            ).__renderTrailSpec(spec);
          }, paneTallSpec);
          const beforePaneTall = await positionInPane("bottom");
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () =>
              document
                .querySelector('[data-slot="trail-detail"]')
                ?.getAttribute("data-step-id") === "pane-tall-4",
          );
          const afterPaneTall = await readPaneVisibility();
          expect(afterPaneTall.entryHeight).toBeGreaterThan(
            afterPaneTall.paneClientHeight,
          );
          expect(afterPaneTall.paneScrollTop).toBeGreaterThan(
            beforePaneTall.paneScrollTop,
          );
          expect(afterPaneTall.windowScrollY).toBe(
            beforePaneTall.windowScrollY,
          );
          expect(afterPaneTall.triggerTop).toBeGreaterThanOrEqual(
            afterPaneTall.paneTop - 0.5,
          );
          expect(afterPaneTall.triggerTop).toBeLessThanOrEqual(
            afterPaneTall.paneTop + 16,
          );
          expect(afterPaneTall.closeTop).toBeGreaterThanOrEqual(
            afterPaneTall.triggerBottom - 1,
          );
          expect(afterPaneTall.closeBottom).toBeLessThanOrEqual(
            afterPaneTall.paneBottom + 0.5,
          );
          expect(afterPaneTall.stepFact).not.toBeNull();
          expect(afterPaneTall.stepFact!.top).toBeGreaterThanOrEqual(
            afterPaneTall.paneTop - 0.5,
          );
          expect(afterPaneTall.stepFact!.bottom).toBeLessThanOrEqual(
            afterPaneTall.paneBottom + 0.5,
          );
        } finally {
          await page.evaluate(() => {
            document.getElementById("trail-pane-test-style")?.remove();
          });
        }
      });
    },
    25_000,
  );

  test(
    "keeps step and Close visible together without further scrolling on tap or Enter at 320x568 and wraps long text cleanly without overflow",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        const positionStepNearBottom = () =>
          page.evaluate(() => {
            const btn = document.querySelector<HTMLButtonElement>(
              'button[data-trail-step="4"]',
            )!;
            const rect = btn.getBoundingClientRect();
            const targetTop = window.innerHeight - rect.height - 16;
            window.scrollBy(0, rect.top - targetTop);
            const after = btn.getBoundingClientRect();
            return { top: after.top, bottom: after.bottom };
          });

        const readStepAndCloseVisibility = () =>
          page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-trail-step="4"]',
            )!;
            const detail = document.querySelector<HTMLElement>(
              '[data-slot="trail-detail"]',
            )!;
            const entry = detail.closest<HTMLElement>(
              '[data-slot="trail-entry"]',
            )!;
            const closeBtn = detail.querySelector<HTMLButtonElement>(
              "button[data-trail-detail-close]",
            )!;
            const readSlot = (slot: string) => {
              const el = detail.querySelector<HTMLElement>(
                `[data-slot="${slot}"]`,
              );
              if (!el) return null;
              const r = el.getBoundingClientRect();
              return { top: r.top, bottom: r.bottom };
            };
            const entryRect = entry.getBoundingClientRect();
            const tRect = trigger.getBoundingClientRect();
            const cRect = closeBtn.getBoundingClientRect();
            const dRect = detail.getBoundingClientRect();
            return {
              viewportWidth: window.innerWidth,
              viewportHeight: window.innerHeight,
              scrollY: window.scrollY,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
              entryHeight: entryRect.height,
              triggerTop: tRect.top,
              triggerBottom: tRect.bottom,
              triggerWidth: tRect.width,
              triggerHeight: tRect.height,
              closeTop: cRect.top,
              closeBottom: cRect.bottom,
              closeWidth: cRect.width,
              closeHeight: cRect.height,
              detailBottom: dRect.bottom,
              stepFact: readSlot("trail-detail-step"),
              timeFact: readSlot("trail-detail-time"),
              durationFact: readSlot("trail-detail-duration"),
              summaryFact: readSlot("trail-detail-summary"),
              outputFact: readSlot("trail-detail-output"),
            };
          });

        // Tap step 4 when positioned near bottom of 320x568 viewport -> step, full detail & Close visible together
        const beforeTap = await positionStepNearBottom();
        expect(beforeTap.bottom).toBeGreaterThan(500);
        await page.locator('button[data-trail-step="4"]').tap();
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trail-detail"]')
              ?.getAttribute("data-step-id") === "b2-tests",
        );

        const afterTap = await readStepAndCloseVisibility();
        expect(afterTap.viewportWidth).toBe(320);
        expect(afterTap.viewportHeight).toBe(568);
        expect(afterTap.overflow).toBe(false);
        expect(afterTap.triggerTop).toBeGreaterThanOrEqual(-0.5);
        expect(afterTap.triggerBottom).toBeLessThanOrEqual(568.5);
        expect(afterTap.closeTop).toBeGreaterThanOrEqual(afterTap.triggerBottom - 1);
        expect(afterTap.closeBottom).toBeLessThanOrEqual(568.5);
        expect(afterTap.detailBottom).toBeLessThanOrEqual(568.5);
        expect(afterTap.stepFact).not.toBeNull();
        expect(afterTap.stepFact!.top).toBeGreaterThanOrEqual(-0.5);
        expect(afterTap.stepFact!.bottom).toBeLessThanOrEqual(568.5);
        expect(afterTap.outputFact).not.toBeNull();
        expect(afterTap.outputFact!.top).toBeGreaterThanOrEqual(-0.5);
        expect(afterTap.outputFact!.bottom).toBeLessThanOrEqual(568.5);
        expect(afterTap.triggerWidth).toBeGreaterThanOrEqual(44);
        expect(afterTap.triggerHeight).toBeGreaterThanOrEqual(44);
        expect(afterTap.closeWidth).toBeGreaterThanOrEqual(44);
        expect(afterTap.closeHeight).toBeGreaterThanOrEqual(44);

        // Close via tap, re-position near bottom, open via Enter -> step, full detail & Close visible together
        await page.locator("button[data-trail-detail-close]").tap();
        await page.waitForFunction(
          () => document.querySelector('[data-slot="trail-detail"]') === null,
        );
        await positionStepNearBottom();
        await page.locator('button[data-trail-step="4"]').focus();
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trail-detail"]')
              ?.getAttribute("data-step-id") === "b2-tests",
        );

        const afterEnter = await readStepAndCloseVisibility();
        expect(afterEnter.overflow).toBe(false);
        expect(afterEnter.triggerTop).toBeGreaterThanOrEqual(-0.5);
        expect(afterEnter.triggerBottom).toBeLessThanOrEqual(568.5);
        expect(afterEnter.closeTop).toBeGreaterThanOrEqual(afterEnter.triggerBottom - 1);
        expect(afterEnter.closeBottom).toBeLessThanOrEqual(568.5);
        expect(afterEnter.detailBottom).toBeLessThanOrEqual(568.5);
        expect(afterEnter.stepFact).not.toBeNull();
        expect(afterEnter.stepFact!.bottom).toBeLessThanOrEqual(568.5);
        expect(afterEnter.outputFact).not.toBeNull();
        expect(afterEnter.outputFact!.bottom).toBeLessThanOrEqual(568.5);

        // Step with omitted time/duration + summary: reveals Step/Time/Duration/Summary/Output + Close together,
        // avoids scrolling when already in view, and prioritizes start + Close when taller than viewport
        const fullDetailSpec = makeDetailRevealSpec(
          "detail-4",
          "Checked three retry paths and kept final counts.",
        );
        await page.evaluate((spec: AgentTrailProps) => {
          (
            window as unknown as {
              __renderTrailSpec: (next: AgentTrailProps) => void;
            }
          ).__renderTrailSpec(spec);
        }, fullDetailSpec);
        await positionStepNearBottom();
        await page.evaluate(() => {
          document
            .querySelector<HTMLButtonElement>('button[data-trail-step="4"]')
            ?.focus({ preventScroll: true });
        });
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trail-detail"]')
              ?.getAttribute("data-step-id") === "detail-4",
        );
        const afterFullDetail = await readStepAndCloseVisibility();
        expect(afterFullDetail.triggerTop).toBeGreaterThanOrEqual(-0.5);
        expect(afterFullDetail.closeBottom).toBeLessThanOrEqual(568.5);
        expect(afterFullDetail.detailBottom).toBeLessThanOrEqual(568.5);
        for (const fact of [
          afterFullDetail.stepFact,
          afterFullDetail.timeFact,
          afterFullDetail.durationFact,
          afterFullDetail.summaryFact,
          afterFullDetail.outputFact,
        ]) {
          expect(fact).not.toBeNull();
          expect(fact!.top).toBeGreaterThanOrEqual(-0.5);
          expect(fact!.bottom).toBeLessThanOrEqual(568.5);
        }

        // Already completely visible on page -> no unnecessary scroll
        await page.keyboard.press("Escape");
        await page.waitForFunction(
          () => document.querySelector('[data-slot="trail-detail"]') === null,
        );
        const beforeSteadyScrollY = await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            'button[data-trail-step="4"]',
          )!;
          const rect = btn.getBoundingClientRect();
          window.scrollBy(0, rect.top - 24);
          btn.focus({ preventScroll: true });
          return window.scrollY;
        });
        expect(beforeSteadyScrollY).toBeGreaterThan(0);
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trail-detail"]')
              ?.getAttribute("data-step-id") === "detail-4",
        );
        const afterSteady = await readStepAndCloseVisibility();
        expect(afterSteady.triggerTop).toBeGreaterThanOrEqual(-0.5);
        expect(afterSteady.detailBottom).toBeLessThanOrEqual(568.5);
        expect(afterSteady.scrollY).toBe(beforeSteadyScrollY);

        // Taller than viewport -> prioritize start + Close
        const tallDetailSpec = makeDetailRevealSpec(
          "tall-4",
          "Tall summary detail line for narrow viewport check. "
            .repeat(30)
            .trim(),
        );
        await page.evaluate((spec: AgentTrailProps) => {
          (
            window as unknown as {
              __renderTrailSpec: (next: AgentTrailProps) => void;
            }
          ).__renderTrailSpec(spec);
        }, tallDetailSpec);
        await positionStepNearBottom();
        await page.evaluate(() => {
          document
            .querySelector<HTMLButtonElement>('button[data-trail-step="4"]')
            ?.focus({ preventScroll: true });
        });
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="trail-detail"]')
              ?.getAttribute("data-step-id") === "tall-4",
        );
        const afterTall = await readStepAndCloseVisibility();
        expect(afterTall.entryHeight).toBeGreaterThan(568);
        expect(afterTall.triggerTop).toBeGreaterThanOrEqual(-0.5);
        expect(afterTall.triggerTop).toBeLessThanOrEqual(16);
        expect(afterTall.triggerBottom).toBeLessThanOrEqual(568.5);
        expect(afterTall.closeTop).toBeGreaterThanOrEqual(
          afterTall.triggerBottom - 1,
        );
        expect(afterTall.closeBottom).toBeLessThanOrEqual(568.5);
        expect(afterTall.stepFact).not.toBeNull();
        expect(afterTall.stepFact!.top).toBeGreaterThanOrEqual(-0.5);
        expect(afterTall.stepFact!.bottom).toBeLessThanOrEqual(568.5);

        // Narrow 320px full text-wrap & target-size audit on long unbroken identifiers + laterNote + dashed taskWait
        await page.evaluate((spec: AgentTrailProps) => {
          (
            window as unknown as {
              __renderTrailSpec: (next: AgentTrailProps) => void;
            }
          ).__renderTrailSpec(spec);
          window.scrollTo(0, 0);
        }, LONG_NARROW_FIXTURE);

        const audit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-trail"]',
          )!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];

          if (cardRect.left < -0.5 || cardRect.right > window.innerWidth + 0.5) {
            violations.push(
              `card bounds [${cardRect.left.toFixed(1)}, ${cardRect.right.toFixed(1)}] exceed viewport ${window.innerWidth}`,
            );
          }

          for (const el of [card, ...Array.from(card.querySelectorAll<Element>("*"))]) {
            if (el.namespaceURI === "http://www.w3.org/2000/svg") continue;
            if (el.closest("[hidden]")) continue;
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
                if (
                  line.left < cardRect.left - 1 ||
                  line.right > cardRect.right + 1
                ) {
                  violations.push(
                    `text "${value.slice(0, 24)}" [${line.left.toFixed(1)}, ${line.right.toFixed(1)}] exceeds card`,
                  );
                }
              }
            }
            current = walker.nextNode();
          }

          const buttons = Array.from(
            card.querySelectorAll<HTMLButtonElement>("button"),
          ).map((btn) => {
            const r = btn.getBoundingClientRect();
            return { width: r.width, height: r.height };
          });

          return {
            viewportWidth: window.innerWidth,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            violations,
            wrappedTextNodes,
            buttons,
          };
        });

        expect(audit.viewportWidth).toBe(320);
        expect(audit.overflow).toBe(false);
        expect(audit.violations).toEqual([]);
        expect(audit.wrappedTextNodes).toBeGreaterThanOrEqual(2);
        expect(audit.buttons.length).toBe(3);
        for (const btn of audit.buttons) {
          expect(btn.width).toBeGreaterThanOrEqual(44);
          expect(btn.height).toBeGreaterThanOrEqual(44);
        }
      });
    },
    25_000,
  );

  test(
    "keeps step time and duration contrast at least 4.5:1 on current and hovered open steps",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const measureStepContrast = (selector: string) =>
          page.evaluate((sel: string) => {
            const btn = document.querySelector<HTMLButtonElement>(sel)!;
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 1;
            const ctx = canvas.getContext("2d")!;
            const lum = (rgb: readonly [number, number, number]) => {
              const lin = (c: number) => {
                const v = c / 255;
                return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
              };
              return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
            };
            const readRgb = (): readonly [number, number, number] => {
              const d = ctx.getImageData(0, 0, 1, 1).data;
              return [d[0]!, d[1]!, d[2]!];
            };
            const measureSlot = (slot: string) => {
              const el = btn.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
              const stack: string[] = [];
              for (let n: HTMLElement | null = el; n; n = n.parentElement) {
                stack.push(getComputedStyle(n).backgroundColor);
              }
              ctx.clearRect(0, 0, 1, 1);
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, 1, 1);
              for (let i = stack.length - 1; i >= 0; i -= 1) {
                ctx.fillStyle = stack[i]!;
                ctx.fillRect(0, 0, 1, 1);
              }
              const bg = readRgb();
              ctx.fillStyle = getComputedStyle(el).color;
              ctx.fillRect(0, 0, 1, 1);
              const fg = readRgb();
              const [la, lb] = [lum(fg), lum(bg)];
              return { bg, contrast: (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05) };
            };
            return {
              hovered: btn.matches(":hover"),
              expanded: btn.getAttribute("aria-expanded"),
              time: measureSlot("trail-time"),
              duration: measureSlot("trail-duration"),
            };
          }, selector);

        const waitForHoverAccent = (selector: string) =>
          page.waitForFunction((sel: string) => {
            const btn = document.querySelector<HTMLButtonElement>(sel);
            if (!btn || !btn.matches(":hover")) return false;
            const accent = getComputedStyle(btn).getPropertyValue("--accent").trim();
            if (!accent) return false;
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 1;
            const ctx = canvas.getContext("2d")!;
            const sample = (color: string) => {
              ctx.clearRect(0, 0, 1, 1);
              ctx.fillStyle = color;
              ctx.fillRect(0, 0, 1, 1);
              return Array.from(ctx.getImageData(0, 0, 1, 1).data).join(",");
            };
            return sample(getComputedStyle(btn).backgroundColor) === sample(accent);
          }, selector);

        const currentClosed = await measureStepContrast('button[data-trail-step="4"]');
        expect(currentClosed.hovered).toBe(false);
        expect(currentClosed.expanded).toBe("false");
        expect(Math.max(...currentClosed.time.bg)).toBeLessThan(255);
        expect(currentClosed.time.contrast).toBeGreaterThanOrEqual(4.5);
        expect(currentClosed.duration.contrast).toBeGreaterThanOrEqual(4.5);

        for (const [stepNum, stepId] of [
          ["1", "b2-read"],
          ["4", "b2-tests"],
        ] as const) {
          const selector = `button[data-trail-step="${stepNum}"]`;
          await page.locator(selector).click();
          await page.waitForFunction(
            (id: string) =>
              document.querySelector('[data-slot="trail-detail"]')?.getAttribute("data-step-id") === id,
            stepId,
          );
          await page.locator(selector).hover();
          await waitForHoverAccent(selector);

          const hoveredOpen = await measureStepContrast(selector);
          expect(hoveredOpen.hovered).toBe(true);
          expect(hoveredOpen.expanded).toBe("true");
          expect(Math.max(...hoveredOpen.time.bg)).toBeLessThan(255);
          expect(hoveredOpen.time.contrast).toBeGreaterThanOrEqual(4.5);
          expect(hoveredOpen.duration.contrast).toBeGreaterThanOrEqual(4.5);
        }
      });
    },
    25_000,
  );
});
