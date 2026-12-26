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
  AgentTiming,
  DEFAULT_GAP_THRESHOLD_SEC,
  MISSING_STEPS_TEXT,
  buildTimingRows,
  formatClockMinute,
  formatClockTime,
  formatClockWindow,
  formatDurationSec,
  formatGapLabel,
  formatGapThresholdNote,
  formatTimingSummary,
  summarizeTiming,
  validateAgentTimingProps,
  type AgentTimingProps,
  type AgentTimingStep,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "../../..");

const secAt = (hours: number, minutes: number, seconds = 0): number =>
  hours * 3600 + minutes * 60 + seconds;

const BUILDER_B1_RUN_START_SEC = secAt(6, 12, 0);
const BUILDER_B1_RUN_END_SEC = secAt(6, 31, 0);

const BUILDER_B1_STEPS: readonly AgentTimingStep[] = [
  {
    id: "b1-1",
    tool: "read_file",
    startSec: secAt(6, 12, 0),
    durationSec: 0.1,
    outcome: "succeeded",
  },
  {
    id: "b1-2",
    tool: "edit_file",
    startSec: secAt(6, 15, 0),
    durationSec: 0.8,
    outcome: "succeeded",
  },
  {
    id: "b1-3",
    tool: "run_tests",
    startSec: secAt(6, 19, 50),
    durationSec: 9.6,
    outcome: "succeeded",
  },
  {
    id: "b1-4",
    tool: "run_tests",
    startSec: secAt(6, 26, 0),
    durationSec: 8.1,
    outcome: "succeeded",
  },
  {
    id: "b1-5",
    tool: "grep",
    startSec: secAt(6, 28, 0),
    durationSec: 0.3,
    outcome: "succeeded",
  },
];

const BUILDER_B1_FIXTURE: AgentTimingProps = {
  title: "Builder B1 run timing",
  actor: "Builder B1",
  runStartSec: BUILDER_B1_RUN_START_SEC,
  runEndSec: BUILDER_B1_RUN_END_SEC,
  steps: BUILDER_B1_STEPS,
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

const LONG_NARROW_FIXTURE: AgentTimingProps = {
  title: "Narrow_320_agent_timing_verification_header_000001",
  actor: "Builder_B1_narrow_viewport_actor_identifier_0001",
  runStartSec: BUILDER_B1_RUN_START_SEC,
  runEndSec: BUILDER_B1_RUN_END_SEC,
  defaultSelectedId: "gap-1",
  steps: [
    {
      id: "narrow-1",
      tool: "read_project_source_file_narrow_check_000001",
      startSec: secAt(6, 12, 0),
      durationSec: 0.1,
      outcome: "succeeded",
    },
    {
      id: "narrow-2",
      tool: "run_verification_test_suite_narrow_check_000002",
      startSec: secAt(6, 19, 50),
      durationSec: 9.6,
      outcome: "succeeded",
    },
  ],
};

describe("agent-timing pure calculation and formatting", () => {
  test("computes Builder B1 chronological rows, 18.9 s step total, and all five gaps >= 60 s including trailing gap", () => {
    expect(DEFAULT_GAP_THRESHOLD_SEC).toBe(60);

    const rows = buildTimingRows({
      runStartSec: BUILDER_B1_RUN_START_SEC,
      runEndSec: BUILDER_B1_RUN_END_SEC,
      steps: BUILDER_B1_STEPS,
    });

    expect(rows).toHaveLength(10);
    expect(
      rows.map((row) =>
        row.kind === "step"
          ? [row.kind, row.id, row.tool, formatClockTime(row.startSec), row.durationSec]
          : [row.kind, row.id, row.position, row.label, row.durationSec],
      ),
    ).toEqual([
      ["step", "b1-1", "read_file", "6:12:00", 0.1],
      ["gap", "gap-1", "between", "6:12–6:15 no recorded step", 179.9],
      ["step", "b1-2", "edit_file", "6:15:00", 0.8],
      ["gap", "gap-2", "between", "6:15–6:20 no recorded step", 289.2],
      ["step", "b1-3", "run_tests", "6:19:50", 9.6],
      ["gap", "gap-3", "between", "6:20–6:26 no recorded step", 360.4],
      ["step", "b1-4", "run_tests", "6:26:00", 8.1],
      ["gap", "gap-4", "between", "6:26–6:28 no recorded step", 111.9],
      ["step", "b1-5", "grep", "6:28:00", 0.3],
      ["gap", "gap-5", "trailing", "6:28–6:31 no recorded step", 179.7],
    ]);

    const sixMinGap = rows[5];
    expect(sixMinGap?.kind).toBe("gap");
    if (sixMinGap?.kind === "gap") {
      expect(formatClockTime(sixMinGap.startSec)).toBe("6:19:59.6");
      expect(formatClockMinute(sixMinGap.startSec)).toBe("6:20");
      expect(formatClockTime(sixMinGap.endSec)).toBe("6:26:00");
      expect(sixMinGap.label).toBe("6:20–6:26 no recorded step");
      expect(formatDurationSec(sixMinGap.durationSec)).toBe("6m 0.4s");
    }

    const summary = summarizeTiming({
      runStartSec: BUILDER_B1_RUN_START_SEC,
      runEndSec: BUILDER_B1_RUN_END_SEC,
      steps: BUILDER_B1_STEPS,
    });
    expect(summary).toEqual({
      runStartSec: BUILDER_B1_RUN_START_SEC,
      runEndSec: BUILDER_B1_RUN_END_SEC,
      runDurationSec: 1140,
      stepCount: 5,
      stepsTotalSec: 18.9,
      gapCount: 5,
      gapsTotalSec: 1121.1,
      thresholdSec: 60,
      hasSteps: true,
    });
    expect(formatClockWindow(BUILDER_B1_RUN_START_SEC, BUILDER_B1_RUN_END_SEC)).toBe(
      "6:12–6:31 AM",
    );
    expect(formatTimingSummary(summary)).toBe(
      "5 steps (18.9 s) · 5 gaps · 6:12–6:31 AM (19 min)",
    );
    expect(formatGapThresholdNote(60)).toBe(
      "Gaps >= 60 s shown; no unrecorded activity inferred.",
    );
    expect(formatGapLabel(secAt(6, 19, 59.6), secAt(6, 26, 0))).toBe(
      "6:20–6:26 no recorded step",
    );
  });

  test("handles threshold boundaries, leading/trailing gaps, unsorted or overlapping steps, and missing step data", () => {
    const boundaryRows = buildTimingRows({
      runStartSec: 100,
      runEndSec: 340,
      steps: [
        { id: "s2", tool: "edit_file", startSec: 220, durationSec: 0.1 },
        { id: "s1", tool: "read_file", startSec: 160, durationSec: 0.1 },
        { id: "s3", tool: "grep", startSec: 280.1, durationSec: 0.2 },
      ],
    });
    expect(
      boundaryRows.map((row) =>
        row.kind === "step"
          ? [row.kind, row.id]
          : [row.kind, row.position, row.durationSec],
      ),
    ).toEqual([
      ["gap", "leading", 60],
      ["step", "s1"],
      ["step", "s2"],
      ["gap", "between", 60],
      ["step", "s3"],
    ]);

    const overlappingRows = buildTimingRows({
      runStartSec: 0,
      runEndSec: 120,
      steps: [
        { id: "o1", tool: "run_tests", startSec: 10, durationSec: 40 },
        { id: "o2", tool: "read_file", startSec: 20, durationSec: 5 },
      ],
    });
    expect(
      overlappingRows.map((row) =>
        row.kind === "step"
          ? [row.kind, row.id]
          : [row.kind, row.position, row.durationSec],
      ),
    ).toEqual([
      ["step", "o1"],
      ["step", "o2"],
      ["gap", "trailing", 70],
    ]);

    for (const missingSteps of [undefined, null, [] as AgentTimingStep[]]) {
      expect(
        buildTimingRows({
          runStartSec: BUILDER_B1_RUN_START_SEC,
          runEndSec: BUILDER_B1_RUN_END_SEC,
          steps: missingSteps,
        }),
      ).toEqual([]);

      const missingSummary = summarizeTiming({
        runStartSec: BUILDER_B1_RUN_START_SEC,
        runEndSec: BUILDER_B1_RUN_END_SEC,
        steps: missingSteps,
      });
      expect(missingSummary.hasSteps).toBe(false);
      expect(missingSummary.stepCount).toBe(0);
      expect(missingSummary.gapCount).toBe(0);

      const missingHtml = renderToStaticMarkup(
        React.createElement(AgentTiming, {
          title: "Builder B1 run timing",
          actor: "Builder B1",
          runStartSec: BUILDER_B1_RUN_START_SEC,
          runEndSec: BUILDER_B1_RUN_END_SEC,
          steps: missingSteps,
        }),
      );
      expect(missingHtml).toContain(MISSING_STEPS_TEXT);
      expect(missingHtml).not.toContain('data-slot="timing-rows"');
      expect(missingHtml).not.toContain("no recorded step");
      expect(missingHtml).not.toMatch(/thinking/i);
    }

    const html = renderToStaticMarkup(
      React.createElement(AgentTiming, {
        ...BUILDER_B1_FIXTURE,
        defaultSelectedId: "gap-3",
      }),
    );
    expect(html).toContain('data-piece="agent-timing"');
    expect(html).toContain('data-slot="card"');
    expect(html).toContain("6:20–6:26 no recorded step");
    expect(html).toContain("6:28–6:31 no recorded step");
    expect(html).toContain("6:19:59.6–6:26:00");
    expect(html).toContain("Gaps &gt;= 60 s shown; no unrecorded activity inferred.");
    expect(html).not.toMatch(/thinking/i);
  });

  test("rejects unsafe fields, control characters, and invalid numeric windows, and keeps fixture data out of source", () => {
    expect(() => validateAgentTimingProps(BUILDER_B1_FIXTURE)).not.toThrow();

    expect(() =>
      validateAgentTimingProps({
        ...BUILDER_B1_FIXTURE,
        runEndSec: BUILDER_B1_RUN_START_SEC - 1,
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...BUILDER_B1_FIXTURE,
        gapThresholdSec: 0,
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...BUILDER_B1_FIXTURE,
        steps: [
          BUILDER_B1_STEPS[0]!,
          { ...BUILDER_B1_STEPS[1]!, id: " b1-1 " },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...BUILDER_B1_FIXTURE,
        steps: [
          {
            id: "bad-bounds",
            tool: "grep",
            startSec: BUILDER_B1_RUN_END_SEC - 1,
            durationSec: 2,
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...BUILDER_B1_FIXTURE,
        rawOutput: "raw stdout dump",
      } as unknown as AgentTimingProps),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...BUILDER_B1_FIXTURE,
        steps: [
          {
            ...BUILDER_B1_STEPS[0]!,
            rawOutput: "raw stderr",
          } as unknown as AgentTimingStep,
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentTimingProps({
        ...BUILDER_B1_FIXTURE,
        steps: [
          {
            ...BUILDER_B1_STEPS[0]!,
            reasoning: "inferred note",
          } as unknown as AgentTimingStep,
        ],
      }),
    ).toThrow(TypeError);

    for (const unsafeText of [
      "\u001b[31mread_file\u001b[0m",
      "line 1\nline 2",
      "read_\u202Eelif",
      "tool\u2066isolate\u2069",
      "line\u2028sep",
      "para\u2029sep",
    ]) {
      expect(() =>
        validateAgentTimingProps({
          ...BUILDER_B1_FIXTURE,
          steps: [{ ...BUILDER_B1_STEPS[0]!, tool: unsafeText }],
        }),
      ).toThrow(TypeError);
    }

    const source = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(source).not.toMatch(
      /Builder|read_file|edit_file|run_tests|grep|thinking|https?:\/\//i,
    );

    const harnessCss = readFileSync(
      resolve(REPO_ROOT, "test/agent-pieces-harness.css"),
      "utf8",
    );
    const readme = readFileSync(resolve(REPO_ROOT, "README.md"), "utf8");
    expect(harnessCss).toContain('@source "../src/pieces/agent-timing";');
    expect(readme).toContain('@source "../src/pieces/agent-timing";');
  });
});

describe("agent-timing browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-timing",
      title: "AgentTiming interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-timing",
      beforeLabel: "Before timing",
      hostId: "timing-host",
      afterId: "after-timing",
      afterLabel: "After timing",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentTiming,
  type AgentTimingProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentTimingProps = ${JSON.stringify(BUILDER_B1_FIXTURE)};
const root = createRoot(document.getElementById("timing-host")!);
let version = 0;

const renderSpec = (spec: AgentTimingProps) => {
  version += 1;
  flushSync(() => {
    root.render(<AgentTiming key={version} {...spec} />);
  });
};

renderSpec(DEFAULT_SPEC);
(window as unknown as { __renderTimingSpec: (spec: AgentTimingProps) => void }).__renderTimingSpec = renderSpec;
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  test(
    "taps chronological step and gap rows at 390x844 with >=44px targets and renders missing-step sentence cleanly",
    async () => {
      await withPiecePage(fixture, PHONE_390_VIEWPORT, async (page) => {
        const initial = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-timing"]',
          )!;
          const cardStyle = getComputedStyle(card);
          const rows = Array.from(
            document.querySelectorAll<HTMLElement>('[data-slot="timing-row"]'),
          ).map((rowEl) => {
            const btn = rowEl.querySelector<HTMLButtonElement>(
              "button[data-timing-row]",
            )!;
            const btnRect = btn.getBoundingClientRect();
            const rowRect = rowEl.getBoundingClientRect();
            return {
              kind: rowEl.dataset.rowKind,
              id: rowEl.dataset.rowId,
              label:
                btn.querySelector('[data-slot="timing-tool"]')?.textContent?.trim() ??
                btn.querySelector('[data-slot="timing-gap-label"]')?.textContent?.trim(),
              duration: btn
                .querySelector('[data-slot="timing-duration"]')
                ?.textContent?.trim(),
              status: btn
                .querySelector('[data-slot="timing-status"]')
                ?.textContent?.trim(),
              expanded: btn.getAttribute("aria-expanded"),
              width: btnRect.width,
              height: btnRect.height,
              right: btnRect.right,
              top: rowRect.top,
              bottom: rowRect.bottom,
            };
          });

          return {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            cardSlot: card.getAttribute("data-slot"),
            cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
            cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
            cardBg: cardStyle.backgroundColor,
            actor: document
              .querySelector('[data-slot="timing-actor"]')
              ?.textContent?.trim(),
            summary: document
              .querySelector('[data-slot="timing-summary"]')
              ?.textContent?.trim(),
            threshold: document
              .querySelector('[data-slot="timing-threshold"]')
              ?.textContent?.trim(),
            rows,
            hasDetailOpen:
              document.querySelector('[data-slot="timing-detail"]') !== null,
            cardText: card.textContent ?? "",
            storageCount: localStorage.length + sessionStorage.length,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(initial.viewportWidth).toBe(390);
        expect(initial.viewportHeight).toBe(844);
        expect(initial.cardSlot).toBe("card");
        expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
        expect(initial.cardRadius).toBeGreaterThan(0);
        expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
        expect(initial.actor).toBe("Builder B1");
        expect(initial.summary).toBe(
          "5 steps (18.9 s) · 5 gaps · 6:12–6:31 AM (19 min)",
        );
        expect(initial.threshold).toBe(
          "Gaps >= 60 s shown; no unrecorded activity inferred.",
        );
        expect(initial.hasDetailOpen).toBe(false);
        expect(initial.cardText).not.toMatch(/thinking/i);
        expect(initial.storageCount).toBe(0);
        expect(initial.overflow).toBe(false);

        expect(
          initial.rows.map((r) => [r.kind, r.label, r.duration, r.status]),
        ).toEqual([
          ["step", "read_file", "0.1 s", "Succeeded"],
          ["gap", "6:12–6:15 no recorded step", "2m 59.9s", "Gap"],
          ["step", "edit_file", "0.8 s", "Succeeded"],
          ["gap", "6:15–6:20 no recorded step", "4m 49.2s", "Gap"],
          ["step", "run_tests", "9.6 s", "Succeeded"],
          ["gap", "6:20–6:26 no recorded step", "6m 0.4s", "Gap"],
          ["step", "run_tests", "8.1 s", "Succeeded"],
          ["gap", "6:26–6:28 no recorded step", "1m 51.9s", "Gap"],
          ["step", "grep", "0.3 s", "Succeeded"],
          ["gap", "6:28–6:31 no recorded step", "2m 59.7s", "Gap"],
        ]);

        for (let i = 0; i < initial.rows.length; i += 1) {
          const row = initial.rows[i]!;
          expect(row.expanded).toBe("false");
          expect(row.width).toBeGreaterThanOrEqual(44);
          expect(row.height).toBeGreaterThanOrEqual(44);
          expect(row.right).toBeLessThanOrEqual(PHONE_390_VIEWPORT.width + 1);
          if (i > 0) {
            expect(row.top).toBeGreaterThanOrEqual(
              initial.rows[i - 1]!.bottom - 1,
            );
          }
        }

        // Tap row 6 (6:20–6:26 no recorded step)
        await activateControl(
          page.locator('button[data-timing-row="6"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === "gap-3",
        );

        const gapDetail = await page.evaluate(() => {
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          )!;
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="timing-detail"]',
          )!;
          const closeBtn = detail.querySelector<HTMLButtonElement>(
            "button[data-timing-detail-close]",
          )!;
          const closeRect = closeBtn.getBoundingClientRect();
          return {
            expanded: trigger.getAttribute("aria-expanded"),
            detailRole: detail.getAttribute("role"),
            labelledBy: detail.getAttribute("aria-labelledby"),
            triggerId: trigger.id,
            windowText: detail
              .querySelector('[data-slot="timing-detail-window"]')
              ?.textContent?.trim(),
            durationText: detail
              .querySelector('[data-slot="timing-detail-duration"]')
              ?.textContent?.trim(),
            positionText: detail
              .querySelector('[data-slot="timing-detail-position"]')
              ?.textContent?.trim(),
            noteText: detail
              .querySelector('[data-slot="timing-detail-note"]')
              ?.textContent?.trim(),
            detailText: detail.textContent ?? "",
            closeSlot: closeBtn.getAttribute("data-slot"),
            closeWidth: closeRect.width,
            closeHeight: closeRect.height,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });

        expect(gapDetail.expanded).toBe("true");
        expect(gapDetail.detailRole).toBe("region");
        expect(gapDetail.labelledBy).toBe(gapDetail.triggerId);
        expect(gapDetail.windowText).toBe("6:19:59.6–6:26:00");
        expect(gapDetail.durationText).toBe("6m 0.4s");
        expect(gapDetail.positionText).toBe("Between run_tests and run_tests");
        expect(gapDetail.noteText).toContain(">= 60 s");
        expect(gapDetail.detailText).not.toMatch(/thinking/i);
        expect(gapDetail.closeSlot).toBe("button");
        expect(gapDetail.closeWidth).toBeGreaterThanOrEqual(44);
        expect(gapDetail.closeHeight).toBeGreaterThanOrEqual(44);
        expect(gapDetail.overflow).toBe(false);

        // Tap row 10 (trailing gap to run end)
        await activateControl(
          page.locator('button[data-timing-row="10"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === "gap-5",
        );
        const trailingDetail = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="timing-detail"]',
          )!;
          return {
            windowText: detail
              .querySelector('[data-slot="timing-detail-window"]')
              ?.textContent?.trim(),
            durationText: detail
              .querySelector('[data-slot="timing-detail-duration"]')
              ?.textContent?.trim(),
            positionText: detail
              .querySelector('[data-slot="timing-detail-position"]')
              ?.textContent?.trim(),
          };
        });
        expect(trailingDetail.windowText).toBe("6:28:00.3–6:31:00");
        expect(trailingDetail.durationText).toBe("2m 59.7s");
        expect(trailingDetail.positionText).toBe("After grep to run end");

        // Close via tap
        await activateControl(
          page.locator("button[data-timing-detail-close]"),
          true,
        );
        await page.waitForFunction(
          () => document.querySelector('[data-slot="timing-detail"]') === null,
        );

        // Tap step 3 (run_tests 6:19:50)
        await activateControl(
          page.locator('button[data-timing-row="5"]'),
          true,
        );
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === "b1-3",
        );
        const stepDetail = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="timing-detail"]',
          )!;
          return {
            stepText: detail
              .querySelector('[data-slot="timing-detail-step"]')
              ?.textContent?.trim(),
            windowText: detail
              .querySelector('[data-slot="timing-detail-window"]')
              ?.textContent?.trim(),
            durationText: detail
              .querySelector('[data-slot="timing-detail-duration"]')
              ?.textContent?.trim(),
            outcomeText: detail
              .querySelector('[data-slot="timing-detail-outcome"]')
              ?.textContent?.trim(),
          };
        });
        expect(stepDetail).toEqual({
          stepText: "#3 of 5",
          windowText: "6:19:50–6:19:59.6",
          durationText: "9.6 s",
          outcomeText: "Succeeded",
        });

        // Missing step data renders one plain sentence with no rows
        await page.evaluate((spec: AgentTimingProps) => {
          (
            window as unknown as {
              __renderTimingSpec: (next: AgentTimingProps) => void;
            }
          ).__renderTimingSpec(spec);
        }, {
          title: "Builder B1 run timing",
          actor: "Builder B1",
          runStartSec: BUILDER_B1_RUN_START_SEC,
          runEndSec: BUILDER_B1_RUN_END_SEC,
        });

        const missingState = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-timing"]',
          )!;
          return {
            emptyText: card
              .querySelector('[data-slot="timing-empty"]')
              ?.textContent?.trim(),
            rowCount: card.querySelectorAll('[data-slot="timing-row"]').length,
            cardText: card.textContent ?? "",
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });
        expect(missingState.emptyText).toBe(MISSING_STEPS_TEXT);
        expect(missingState.rowCount).toBe(0);
        expect(missingState.cardText).not.toMatch(/thinking/i);
        expect(missingState.overflow).toBe(false);
      });
    },
    25_000,
  );

  test(
    "navigates and inspects rows by Tab, Enter, Escape, and arrows at 1280x800 with visible normal and forced-colors focus",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const baseline = await page.evaluate(() => {
          const row1 = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="1"]',
          )!;
          const row6 = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          )!;
          return {
            viewportWidth: window.innerWidth,
            viewportHeight: window.innerHeight,
            row1Shadow: getComputedStyle(row1).boxShadow,
            row6Shadow: getComputedStyle(row6).boxShadow,
            row1Height: row1.getBoundingClientRect().height,
            row6Height: row6.getBoundingClientRect().height,
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
          };
        });
        expect(baseline.viewportWidth).toBe(1280);
        expect(baseline.viewportHeight).toBe(800);
        expect(baseline.row1Height).toBeGreaterThanOrEqual(44);
        expect(baseline.row6Height).toBeGreaterThanOrEqual(44);
        expect(baseline.overflow).toBe(false);

        await page.locator("#before-timing").focus();
        await page.keyboard.press("Tab");
        await page.waitForFunction((unfocusedShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="1"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== unfocusedShadow,
          );
        }, baseline.row1Shadow);

        // Tab directly across chronological rows to row 6 (6:20–6:26 no recorded step)
        for (let step = 0; step < 5; step += 1) {
          await page.keyboard.press("Tab");
        }
        await page.waitForFunction((unfocusedShadow: string) => {
          const el = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          );
          return Boolean(
            el &&
              document.activeElement === el &&
              el.matches(":focus-visible") &&
              getComputedStyle(el).boxShadow !== unfocusedShadow,
          );
        }, baseline.row6Shadow);

        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === "gap-3",
        );

        const expectForcedColorsOutline = async (
          activeSelector: string,
          idleSelector: string,
        ) => {
          await page.emulateMedia({ forcedColors: "active" });
          try {
            const state = await page.evaluate(
              ({ activeSel, idleSel }) => {
                const card = document.querySelector<HTMLElement>(
                  '[data-piece="agent-timing"]',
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

        // Tab reaches Close button inside opened gap detail and shows shared Button forced-colors outline
        await page.keyboard.press("Tab");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.hasAttribute(
                "data-timing-detail-close",
              ) ?? false,
          ),
        ).toBe(true);

        await expectForcedColorsOutline(
          "button[data-timing-detail-close]",
          'button[data-timing-row="6"]',
        );

        // Escape closes detail and returns visible focus to row 6 trigger
        await page.keyboard.press("Escape");
        await page.waitForFunction((unfocusedShadow: string) => {
          const detail = document.querySelector('[data-slot="timing-detail"]');
          const trigger = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="6"]',
          );
          return Boolean(
            detail === null &&
              trigger &&
              trigger.getAttribute("aria-expanded") === "false" &&
              document.activeElement === trigger &&
              trigger.matches(":focus-visible") &&
              getComputedStyle(trigger).boxShadow !== unfocusedShadow,
          );
        }, baseline.row6Shadow);

        await expectForcedColorsOutline(
          'button[data-timing-row="6"]',
          'button[data-timing-row="5"]',
        );

        // ArrowDown moves to row 7 (run_tests 6:26:00) and Enter opens its detail
        await page.keyboard.press("ArrowDown");
        await page.waitForFunction(() => {
          const row7 = document.querySelector<HTMLButtonElement>(
            'button[data-timing-row="7"]',
          );
          return Boolean(row7 && document.activeElement === row7);
        });
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () =>
            document
              .querySelector('[data-slot="timing-detail"]')
              ?.getAttribute("data-row-id") === "b1-4",
        );
        const step4Window = await page.evaluate(() =>
          document
            .querySelector('[data-slot="timing-detail-window"]')
            ?.textContent?.trim(),
        );
        expect(step4Window).toBe("6:26:00–6:26:08.1");
      });
    },
    25_000,
  );

  test(
    "wraps rows, badges, and open detail cleanly at 320 px without clipping or overflow",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        await page.evaluate((spec: AgentTimingProps) => {
          (
            window as unknown as {
              __renderTimingSpec: (next: AgentTimingProps) => void;
            }
          ).__renderTimingSpec(spec);
        }, LONG_NARROW_FIXTURE);

        const audit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-timing"]',
          )!;
          const cardRect = card.getBoundingClientRect();
          const violations: string[] = [];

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
              if (lineRects.length >= 2) {
                wrappedTextNodes += 1;
              }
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
