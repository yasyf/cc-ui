import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14AgentActivityLogApp } from "../../demos/t14-agent-activity-log/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ACTIVITY_LOG_DESCRIPTION,
  T14_ACTIVITY_LOG_ENTRIES,
  T14_ACTIVITY_LOG_LANES,
  T14_ACTIVITY_LOG_MODEL,
  T14_ACTIVITY_LOG_RUN_LABEL,
  T14_ACTIVITY_LOG_TIME_BASIS,
  T14_ACTIVITY_LOG_TITLE,
  T14_ACTIVITY_LOG_WINDOW_LABEL,
} from "../../demos/t14-agent-activity-log/data.ts";
import {
  AGENT_ACTIVITY_ENTRY_KINDS,
  ALL_LANES_LABEL,
  ANSWER_RECORDED_STATUS_TEXT,
  AgentActivityLog,
  DEFAULT_TITLE_TEXT,
  EMPTY_LANE_TEXT,
  EMPTY_LOG_TEXT,
  MAX_ACTIVITY_LANES,
  READ_ONLY_QUESTION_TEXT,
  TIME_NOT_RECORDED_TEXT,
  buildAgentActivityLogModel,
  filterActivityEntriesByLane,
  formatLaneSelectionSummary,
  formatQuestionCountSummary,
  resolveEffectiveLaneStatus,
  validateAgentActivityLogProps,
  type AgentActivityLogProps,
} from "./index.tsx";

const DEMO_FIXTURE: AgentActivityLogProps = {
  runLabel: T14_ACTIVITY_LOG_RUN_LABEL,
  windowLabel: T14_ACTIVITY_LOG_WINDOW_LABEL,
  timeBasis: T14_ACTIVITY_LOG_TIME_BASIS,
  description: T14_ACTIVITY_LOG_DESCRIPTION,
  status: "working",
  lanes: T14_ACTIVITY_LOG_LANES,
  entries: T14_ACTIVITY_LOG_ENTRIES,
};

const LONG_NARROW_FIXTURE: AgentActivityLogProps = {
  title: "Narrow_320_agent_activity_log_header_title_000001",
  runLabel: "Unbroken_run_label_for_320px_viewport_wrapping_audit_0001",
  windowLabel: "May_9_04_10_through_04_42_unbroken_window_token_0001",
  timeBasis: "UTC_fixed_snapshot_unbroken_time_basis_token_0001",
  lanes: [
    {
      id: "lead",
      label: "Lead_worker_unbroken_identifier_0001",
      role: "Unbroken_role_description_0001",
      isPrimary: true,
      status: "working",
    },
    {
      id: "sub-narrow",
      label: "Sub_agent_unbroken_lane_identifier_for_320px_0001",
      role: "Unbroken_sub_agent_role_0001",
      parentLaneId: "lead",
      status: "waiting",
      summary:
        "https://example.invalid/extremely_long_unbroken_lane_summary_path_0001",
    },
  ],
  entries: [
    {
      id: "narrow-branch",
      laneId: "sub-narrow",
      kind: "branch",
      relatedLaneId: "lead",
      title: "Branched_off_unbroken_headline_for_320px_audit_0001",
      summary:
        "https://example.invalid/extremely_long_unbroken_entry_summary_segment_0001",
      details: [
        {
          label: "Unbroken_fact_label_0001",
          value: "Unbroken_fact_value_for_narrow_viewport_wrapping_check_0001",
        },
      ],
    },
    {
      id: "narrow-question",
      laneId: "sub-narrow",
      kind: "question",
      title: "Waiting_inline_question_unbroken_headline_0001",
      question: {
        prompt: "Approve_extremely_long_unbroken_inline_question_prompt_0001?",
        context:
          "https://example.invalid/unbroken_inline_question_context_segment_0001",
        options: [
          {
            id: "confirm",
            label: "Confirm_unbroken_option_button_label_0001",
            tone: "primary",
            resultLabel: "Confirmed_unbroken_inline_outcome_0001",
          },
        ],
      },
    },
  ],
};

const PHONE_320_VIEWPORT: PieceViewport = {
  name: "phone-320",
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

describe("agent-activity-log model, honest missing states, validation, and bundle", () => {
  test("summarizes lanes, branches, merges, inline questions, and filters cleanly by lane", () => {
    const model = buildAgentActivityLogModel(DEMO_FIXTURE);
    expect(model.title).toBe(DEFAULT_TITLE_TEXT);
    expect(model.lanes).toHaveLength(4);
    expect(model.entries).toHaveLength(11);
    expect(AGENT_ACTIVITY_ENTRY_KINDS).toEqual([
      "update",
      "branch",
      "merge",
      "question",
      "milestone",
    ]);
    expect(model.summary).toEqual({
      totalLanes: 4,
      subAgentLanes: 3,
      totalEntries: 11,
      branchCount: 3,
      mergeCount: 1,
      totalQuestions: 2,
      initialAnsweredQuestions: 0,
      initialOpenQuestions: 2,
    });
    expect(T14_ACTIVITY_LOG_MODEL.summary.totalEntries).toBe(11);

    const irrigationEntries = filterActivityEntriesByLane(
      model.entries,
      "sub-irrigation",
    );
    expect(irrigationEntries.map((e) => e.id)).toEqual([
      "evt-branch-irrigation",
      "evt-irrigation-reading",
      "evt-irrigation-question",
    ]);
    expect(filterActivityEntriesByLane(model.entries, null)).toHaveLength(11);

    expect(formatQuestionCountSummary(2, 2)).toBe("2 questions waiting (2 total)");
    expect(formatQuestionCountSummary(1, 2)).toBe("1 question waiting (2 total)");
    expect(formatQuestionCountSummary(0, 2)).toBe(
      "0 questions waiting (2 answered)",
    );
    expect(formatQuestionCountSummary(0, 0)).toBe("No questions");

    const irrigationLane = model.lanes.find((l) => l.id === "sub-irrigation")!;
    expect(formatLaneSelectionSummary(irrigationLane, 3, 1)).toBe(
      "Irrigation Probe P1 · 3 updates · 1 question waiting",
    );
    expect(formatLaneSelectionSummary(irrigationLane, 3, 0, 1)).toBe(
      "Irrigation Probe P1 · 3 updates · 1 question answered",
    );
    expect(formatLaneSelectionSummary(null, 11, 0)).toBe(
      `${ALL_LANES_LABEL} · 11 updates`,
    );

    // Answer-aware lane status clears waiting to neutral "Answer recorded" without claiming work resumed,
    // while preserving waiting on lanes with remaining questions or unrelated non-question waits.
    expect(resolveEffectiveLaneStatus(irrigationLane, 1)).toEqual({
      status: "waiting",
      label: undefined,
      effectiveState: "waiting",
    });
    expect(resolveEffectiveLaneStatus(irrigationLane, 0)).toEqual({
      status: undefined,
      label: ANSWER_RECORDED_STATUS_TEXT,
      effectiveState: "answered",
    });
    expect(
      resolveEffectiveLaneStatus(
        { ...irrigationLane, questionCount: 0 },
        0,
      ),
    ).toEqual({
      status: "waiting",
      label: undefined,
      effectiveState: "waiting",
    });
  });

  test("SSR renders narrative story, missing timestamp, read-only question, and empty states honestly", () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentActivityLog, DEMO_FIXTURE),
    );
    expect(html).toContain('data-piece="agent-activity-log"');
    expect(html).toContain(T14_ACTIVITY_LOG_RUN_LABEL.replaceAll("&", "&amp;"));
    expect(html).toContain(`Time basis: ${T14_ACTIVITY_LOG_TIME_BASIS}`);
    expect(html).toContain("Branched from Coordinator C1 onto Irrigation Probe P1");
    expect(html).toContain("Merged from Manifest Auditor M2 back into Coordinator C1");
    expect(html).toContain("Switch North Row 4 to the backup frost loop before dawn?");

    const missingAndReadOnly = renderToStaticMarkup(
      React.createElement(AgentActivityLog, {
        runLabel: "Run R-500",
        lanes: [
          { id: "lead", label: "Lead", isPrimary: true },
          { id: "sub", label: "Sub Worker", parentLaneId: "lead" },
        ],
        entries: [
          {
            id: "q-ro",
            laneId: "sub",
            kind: "question",
            title: "Awaiting operator guidance",
            question: { prompt: "Proceed with dry run?" },
          },
        ],
      }),
    );
    expect(missingAndReadOnly).toContain(TIME_NOT_RECORDED_TEXT);
    expect(missingAndReadOnly).toContain(READ_ONLY_QUESTION_TEXT);

    const emptyLogHtml = renderToStaticMarkup(
      React.createElement(AgentActivityLog, {
        runLabel: "Run R-empty",
        lanes: [{ id: "lead", label: "Lead", isPrimary: true }],
        entries: [],
      }),
    );
    expect(emptyLogHtml).toContain(EMPTY_LOG_TEXT);

    const emptyLaneHtml = renderToStaticMarkup(
      React.createElement(AgentActivityLog, {
        runLabel: "Run R-partial",
        lanes: [
          { id: "lead", label: "Lead", isPrimary: true },
          { id: "quiet-sub", label: "Quiet Sub", parentLaneId: "lead" },
        ],
        defaultSelectedLaneId: "quiet-sub",
        entries: [
          {
            id: "e1",
            laneId: "lead",
            kind: "update",
            title: "Lead opened run",
          },
        ],
      }),
    );
    expect(emptyLaneHtml).toContain(EMPTY_LANE_TEXT);
  });

  test("enforces strict TypeError validation, ignores unknown keys, and keeps piece source domain-free", () => {
    expect(() =>
      validateAgentActivityLogProps(null as unknown as AgentActivityLogProps),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({ ...DEMO_FIXTURE, runLabel: "   " }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        runLabel: "bad\nline",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        lanes: [
          { id: "dup", label: "One" },
          { id: "dup", label: "Two" },
        ],
        entries: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        lanes: [{ id: "self", label: "Self", parentLaneId: "self" }],
        entries: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        lanes: Array.from({ length: MAX_ACTIVITY_LANES + 1 }, (_, i) => ({
          id: `lane-${i}`,
          label: `Lane ${i}`,
        })),
        entries: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        entries: [
          {
            id: "e1",
            laneId: "unknown-lane",
            kind: "update",
            title: "Orphan update",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        entries: [
          {
            id: "q-missing",
            laneId: "sub-irrigation",
            kind: "question",
            title: "Missing question object",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        entries: [
          {
            id: "u-extra-q",
            laneId: "sub-irrigation",
            kind: "update",
            title: "Update with question",
            question: { prompt: "Not allowed here" },
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        defaultSelectedLaneId: "missing-lane",
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentActivityLogProps({
        ...DEMO_FIXTURE,
        extraIgnoredKey: true,
      } as AgentActivityLogProps),
    ).not.toThrow();

    const pieceSource = readFileSync(
      resolve(import.meta.dir, "index.tsx"),
      "utf8",
    );
    expect(pieceSource).not.toMatch(/affectui|T-14|Orchard|https?:\/\//i);
  });

  test("t14-agent-activity-log standalone demo assets exist, are self-contained, and stay within 400000 bytes", () => {
    const html = renderToStaticMarkup(
      React.createElement(T14AgentActivityLogApp),
    );
    expect(html).toContain('data-t14-agent-activity-log-app=""');
    expect(html).toContain('data-piece="agent-activity-log"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_ACTIVITY_LOG_TITLE);

    const demoOutDir = resolve(
      import.meta.dir,
      "../../../demos/t14-agent-activity-log",
    );
    const bundlePath = resolve(demoOutDir, "t14-agent-activity-log.js");
    const indexPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-agent-activity-log.THIRD-PARTY-NOTICES.txt",
    );

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(noticesPath)).toBe(true);

    const bundleSource = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundleSource);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14AgentActivityLog");
    expect(scan.exports).toContain("mount");

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-agent-activity-log.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);

    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(indexPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);
  });
});

describe("agent-activity-log browser piece interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-activity-log",
      title: "AgentActivityLog interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before",
      hostId: "activity-log-host",
      afterId: "after-btn",
      afterLabel: "After",
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentActivityLog,
  type AgentActivityLogProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentActivityLogProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("activity-log-host")!;
const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: AgentActivityLogProps, remount = true) => {
  if (remount) renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(AgentActivityLog, {
        key: renderKey,
        ...spec,
        onSelectLane: (laneId) => {
          (window as unknown as { __laneLog: unknown[] }).__laneLog.push(laneId);
        },
        onAnswerQuestion: (event) => {
          (window as unknown as { __answerLog: unknown[] }).__answerLog.push(event);
        },
      }),
    );
  });
};

(window as unknown as { __laneLog: unknown[] }).__laneLog = [];
(window as unknown as { __answerLog: unknown[] }).__answerLog = [];
(window as unknown as { __renderActivitySpec: typeof renderSpec }).__renderActivitySpec =
  renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderActivitySpec = (page: Page, spec: AgentActivityLogProps) =>
    page.evaluate((next: AgentActivityLogProps) => {
      const win = window as unknown as {
        __laneLog: unknown[];
        __answerLog: unknown[];
        __renderActivitySpec: (s: AgentActivityLogProps, r?: boolean) => void;
      };
      win.__laneLog = [];
      win.__answerLog = [];
      win.__renderActivitySpec(next, true);
    }, spec);

  test(
    "supports keyboard lane toolbar navigation, inline question answer/Undo focus return, Follow lane, and Collapsible Escape",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const root = page.locator('[data-slot="agent-activity-log"]');
        expect(await root.getAttribute("data-selected-lane")).toBe("all");
        expect(await root.getAttribute("data-visible-entries")).toBe("11");
        expect(await root.getAttribute("data-open-questions")).toBe("2");

        // Roving keyboard navigation across lane toolbar: All -> Lead -> Irrigation Probe P1.
        await page.locator('button[data-lane-button="all"]').focus();
        await page.keyboard.press("ArrowRight");
        expect(await root.getAttribute("data-selected-lane")).toBe(
          "lead-coordinator",
        );
        await page.keyboard.press("ArrowRight");
        expect(await root.getAttribute("data-selected-lane")).toBe(
          "sub-irrigation",
        );
        expect(await root.getAttribute("data-visible-entries")).toBe("3");

        // Verify Irrigation Probe P1 lane shows its branch, reading update, and inline question.
        const visibleIds = await page
          .locator('[data-slot="activity-log-entry"]')
          .evaluateAll((els) => els.map((el) => el.getAttribute("data-entry-id")));
        expect(visibleIds).toEqual([
          "evt-branch-irrigation",
          "evt-irrigation-reading",
          "evt-irrigation-question",
        ]);

        // Open details on reading update and close with Escape -> focus returns to trigger.
        const detailsBtn = page.locator(
          'button[data-entry-details="evt-irrigation-reading"]',
        );
        await detailsBtn.click();
        expect(await detailsBtn.getAttribute("aria-expanded")).toBe("true");
        await page.keyboard.press("Escape");
        expect(await detailsBtn.getAttribute("aria-expanded")).toBe("false");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute("data-entry-details") ?? null,
          ),
        ).toBe("evt-irrigation-reading");

        // Answer inline question with Enter -> updates counts, clears Waiting badges/banner to neutral "Answer recorded", focuses Undo.
        const optionBtn = page.locator(
          'button[data-question-entry-id="evt-irrigation-question"][data-question-option-id="switch-backup"]',
        );
        await optionBtn.focus();
        await page.keyboard.press("Enter");

        const afterAnswer = await page.evaluate(() => {
          const r = document.querySelector<HTMLElement>(
            '[data-slot="agent-activity-log"]',
          )!;
          const qEntry = r.querySelector<HTMLElement>(
            '[data-entry-id="evt-irrigation-question"]',
          )!;
          const readingEntry = r.querySelector<HTMLElement>(
            '[data-entry-id="evt-irrigation-reading"]',
          )!;
          const banner = r.querySelector<HTMLElement>(
            '[data-slot="activity-log-lane-banner"]',
          )!;
          return {
            openQuestions: r.getAttribute("data-open-questions"),
            questionBadge: r
              .querySelector('[data-slot="activity-log-question-count"]')
              ?.textContent?.trim(),
            entryKind: qEntry
              .querySelector('[data-slot="activity-entry-kind"]')
              ?.textContent?.trim(),
            entryStatusBadgeCount: qEntry.querySelectorAll(
              '[data-slot="activity-entry-status"]',
            ).length,
            readingStatus: readingEntry
              .querySelector('[data-slot="activity-entry-status"]')
              ?.textContent?.trim(),
            bannerStatus: banner
              .querySelector('[data-slot="activity-lane-banner-status"]')
              ?.textContent?.trim(),
            bannerCounts: banner
              .querySelector('[data-slot="activity-lane-banner-counts"]')
              ?.textContent?.trim(),
            focusedUndo:
              document.activeElement?.getAttribute("data-question-undo") ?? null,
            liveText: r
              .querySelector('[data-slot="activity-log-live-region"]')
              ?.textContent?.trim(),
            answerLogLength: (
              window as unknown as { __answerLog: unknown[] }
            ).__answerLog.length,
          };
        });
        expect(afterAnswer.openQuestions).toBe("1");
        expect(afterAnswer.questionBadge).toBe("1 question waiting (2 total)");
        expect(afterAnswer.entryKind).toBe("Question answered");
        expect(afterAnswer.entryStatusBadgeCount).toBe(0);
        // Unrelated blocked status on another entry stays preserved.
        expect(afterAnswer.readingStatus).toBe("Blocked");
        expect(afterAnswer.bannerStatus).toBe(ANSWER_RECORDED_STATUS_TEXT);
        expect(afterAnswer.bannerCounts).toContain("1 question answered");
        expect(afterAnswer.focusedUndo).toBe("evt-irrigation-question");
        expect(afterAnswer.liveText).toContain("Selected backup frost loop");
        expect(afterAnswer.answerLogLength).toBe(1);

        // Undo via Space -> restores waiting badge/banner and returns focus to the chosen option button.
        await page.keyboard.press("Space");
        const afterUndo = await page.evaluate(() => {
          const r = document.querySelector<HTMLElement>(
            '[data-slot="agent-activity-log"]',
          )!;
          return {
            openQuestions: r.getAttribute("data-open-questions"),
            bannerStatus: r
              .querySelector('[data-slot="activity-lane-banner-status"]')
              ?.textContent?.trim(),
            focusedOption:
              document.activeElement?.getAttribute("data-question-option-id") ??
              null,
          };
        });
        expect(afterUndo.openQuestions).toBe("2");
        expect(afterUndo.bannerStatus).toBe("Waiting");
        expect(afterUndo.focusedOption).toBe("switch-backup");

        // Show all lanes (after toolbar selection) -> returns to full 11-event story and focuses All lanes button.
        await page.locator('button[data-slot="activity-log-show-all"]').click();
        expect(await root.getAttribute("data-selected-lane")).toBe("all");
        expect(await root.getAttribute("data-visible-entries")).toBe("11");
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute("data-lane-button") ?? null,
          ),
        ).toBe("all");

        // Left-rail-only lane border & non-amber W3 normal card check.
        const railCheck = await page.evaluate(() => {
          const w3BranchCard = document.querySelector<HTMLElement>(
            '[data-entry-id="evt-branch-weather"] [data-slot="activity-entry-card"]',
          )!;
          const w3QuestionCard = document.querySelector<HTMLElement>(
            '[data-entry-id="evt-weather-question"] [data-slot="activity-entry-card"]',
          )!;
          const branchCs = getComputedStyle(w3BranchCard);
          const questionCs = getComputedStyle(w3QuestionCard);
          return {
            branchTopStyle: branchCs.borderTopStyle,
            branchRightStyle: branchCs.borderRightStyle,
            branchBottomStyle: branchCs.borderBottomStyle,
            branchLeftStyle: branchCs.borderLeftStyle,
            branchHasAmberClass: w3BranchCard.className.includes("amber"),
            branchBgEqualsQuestionBg:
              branchCs.backgroundColor === questionCs.backgroundColor,
            branchTopEqualsRight:
              branchCs.borderTopColor === branchCs.borderRightColor &&
              branchCs.borderRightColor === branchCs.borderBottomColor,
            branchLeftDiffersFromTop:
              branchCs.borderLeftColor !== branchCs.borderTopColor,
          };
        });
        expect(railCheck.branchTopStyle).toBe("solid");
        expect(railCheck.branchRightStyle).toBe("solid");
        expect(railCheck.branchBottomStyle).toBe("solid");
        expect(railCheck.branchLeftStyle).toBe("double");
        expect(railCheck.branchHasAmberClass).toBe(false);
        expect(railCheck.branchBgEqualsQuestionBg).toBe(false);
        expect(railCheck.branchTopEqualsRight).toBe(true);
        expect(railCheck.branchLeftDiffersFromTop).toBe(true);

        // Regression: Follow Irrigation Probe P1 from evt-irrigation-question, answer, then Show all lanes ->
        // restores focus and viewport to originating evt-irrigation-question entry rather than jumping to top.
        await page
          .locator(
            'button[data-follow-lane="sub-irrigation"][data-follow-entry-id="evt-irrigation-question"]',
          )
          .click();
        expect(await root.getAttribute("data-selected-lane")).toBe(
          "sub-irrigation",
        );
        expect(
          await page.evaluate(
            () => document.activeElement?.getAttribute("data-slot") ?? null,
          ),
        ).toBe("activity-log-show-all");

        await page
          .locator(
            'button[data-question-entry-id="evt-irrigation-question"][data-question-option-id="switch-backup"]',
          )
          .click();
        await page.locator('button[data-slot="activity-log-show-all"]').click();

        const afterOriginReturn = await page.evaluate(() => {
          const entry = document.querySelector<HTMLElement>(
            '[data-entry-id="evt-irrigation-question"]',
          )!;
          const card = entry.querySelector<HTMLElement>(
            '[data-slot="activity-entry-card"]',
          )!;
          const leadHoldStatus = document
            .querySelector(
              '[data-entry-id="evt-lead-hold"] [data-slot="activity-entry-status"]',
            )
            ?.textContent?.trim();
          const rect = entry.getBoundingClientRect();
          return {
            selectedLane: document
              .querySelector('[data-slot="agent-activity-log"]')
              ?.getAttribute("data-selected-lane"),
            activeFollowEntryId:
              document.activeElement?.getAttribute("data-follow-entry-id") ??
              null,
            entryTop: rect.top,
            entryBottom: rect.bottom,
            viewportHeight: window.innerHeight,
            answeredCardHasAmber: card.className.includes("amber"),
            leadHoldStatus,
          };
        });
        expect(afterOriginReturn.selectedLane).toBe("all");
        expect(afterOriginReturn.activeFollowEntryId).toBe(
          "evt-irrigation-question",
        );
        expect(afterOriginReturn.entryTop).toBeGreaterThanOrEqual(-4);
        expect(afterOriginReturn.entryTop).toBeLessThan(
          afterOriginReturn.viewportHeight,
        );
        expect(afterOriginReturn.answeredCardHasAmber).toBe(false);
        // Unrelated snapshot wait on Coordinator C1 remains preserved.
        expect(afterOriginReturn.leadHoldStatus).toBe("Waiting");
      });
    },
    30_000,
  );

  test(
    "wraps unbroken tokens with zero horizontal overflow, >=44px targets, and touch interactions at 320px",
    async () => {
      await withPiecePage(fixture, PHONE_320_VIEWPORT, async (page) => {
        await renderActivitySpec(page, LONG_NARROW_FIXTURE);
        await page.locator('button[data-lane-button="sub-narrow"]').tap();
        await page.locator('button[data-entry-details="narrow-branch"]').tap();
        await page
          .locator(
            'button[data-question-entry-id="narrow-question"][data-question-option-id="confirm"]',
          )
          .tap();

        const metrics = await page.evaluate(() => {
          const buttons = Array.from(
            document.querySelectorAll<HTMLElement>(
              '[data-piece="agent-activity-log"] button',
            ),
          ).filter((el) => {
            if (el.closest("[hidden]")) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          });
          const minControl = buttons.reduce(
            (acc, el) => {
              const r = el.getBoundingClientRect();
              return {
                width: Math.min(acc.width, r.width),
                height: Math.min(acc.height, r.height),
              };
            },
            { width: Infinity, height: Infinity },
          );
          const root = document.querySelector<HTMLElement>(
            '[data-slot="agent-activity-log"]',
          )!;
          return {
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            minControl,
            selectedLane: root.getAttribute("data-selected-lane"),
            openQuestions: root.getAttribute("data-open-questions"),
          };
        });
        expect(metrics.overflow).toBe(false);
        expect(metrics.minControl.width).toBeGreaterThanOrEqual(44);
        expect(metrics.minControl.height).toBeGreaterThanOrEqual(44);
        expect(metrics.selectedLane).toBe("sub-narrow");
        expect(metrics.openQuestions).toBe("0");
      });
    },
    30_000,
  );
});

describe("t14-agent-activity-log standalone demo browser checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-agent-activity-log",
  );

  const startDemoServer = () => {
    const mime: Record<string, string> = {
      ".html": "text/html; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".txt": "text/plain; charset=utf-8",
    };
    return Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req) {
        const pathname = new URL(req.url).pathname;
        const name =
          pathname === "/" || pathname === "/index.html"
            ? "index.html"
            : pathname.replace(/^\/+/, "");
        if (name.includes("..") || name.includes("/")) {
          return new Response("Not Found", { status: 404 });
        }
        const filePath = resolve(demoOutDir, name);
        if (!existsSync(filePath)) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(readFileSync(filePath), {
          headers: {
            "content-type": mime[extname(name)] ?? "application/octet-stream",
          },
        });
      },
    });
  };

  test(
    "loads standalone Shadow DOM demo cleanly at 320, 390, and 1280 with lane filtering, inline answers, Escape focus return, and reset",
    async () => {
      const browser = await getBrowser();
      const server = startDemoServer();

      try {
        for (const vp of [
          PHONE_320_VIEWPORT,
          PHONE_390_VIEWPORT,
          DESKTOP_1280_VIEWPORT,
        ]) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            hasTouch: vp.hasTouch,
          });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
          });

          try {
            const origin = `http://127.0.0.1:${server.port}`;
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset.t14AgentActivityLogReady ===
                "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-agent-activity-log-host",
                )!.shadowRoot!;
                const buttons = Array.from(
                  shadow.querySelectorAll<HTMLElement>("button"),
                ).filter((el) => {
                  if (el.closest("[hidden]")) return false;
                  const r = el.getBoundingClientRect();
                  return r.width > 0 && r.height > 0;
                });
                const minControl = buttons.reduce(
                  (acc, el) => {
                    const r = el.getBoundingClientRect();
                    return {
                      width: Math.min(acc.width, r.width),
                      height: Math.min(acc.height, r.height),
                    };
                  },
                  { width: Infinity, height: Infinity },
                );
                const root = shadow.querySelector(
                  '[data-slot="agent-activity-log"]',
                )!;
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  timeBasis:
                    shadow
                      .querySelector('[data-slot="activity-log-time-basis"]')
                      ?.textContent?.trim() ?? "",
                  selectedLane: root.getAttribute("data-selected-lane"),
                  openQuestions: root.getAttribute("data-open-questions"),
                  visibleEntries: root.getAttribute("data-visible-entries"),
                };
              });

            const first = await readDemo();
            expect(errors).toEqual([]);
            expect(first.overflow).toBe(false);
            expect(first.minControl.width).toBeGreaterThanOrEqual(44);
            expect(first.minControl.height).toBeGreaterThanOrEqual(44);
            expect(first.timeBasis).toBe(
              `Time basis: ${T14_ACTIVITY_LOG_TIME_BASIS}`,
            );
            expect(first.selectedLane).toBe("all");
            expect(first.openQuestions).toBe("2");
            expect(first.visibleEntries).toBe("11");

            // Select Irrigation Probe P1 sub-agent lane.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-lane-button="sub-irrigation"]',
                )!
                .click();
            });
            const laneView = await readDemo();
            expect(laneView.selectedLane).toBe("sub-irrigation");
            expect(laneView.visibleEntries).toBe("3");
            expect(laneView.overflow).toBe(false);

            // Shadow DOM Escape regression: open details, Tab to Close details, press Escape -> collapses and focuses trigger.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-entry-details="evt-irrigation-reading"]',
              )!;
              trigger.focus();
              trigger.click();
            });
            await page.keyboard.press("Tab");
            await page.keyboard.press("Escape");
            const afterEsc = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-entry-details="evt-irrigation-reading"]',
              )!;
              return {
                expanded: trigger.getAttribute("aria-expanded"),
                activeDetails:
                  shadow.activeElement?.getAttribute("data-entry-details") ??
                  null,
              };
            });
            expect(afterEsc.expanded).toBe("false");
            expect(afterEsc.activeDetails).toBe("evt-irrigation-reading");

            // Answer Irrigation Probe P1's inline question inside Shadow DOM and verify neutral lane status.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-question-entry-id="evt-irrigation-question"][data-question-option-id="switch-backup"]',
                )!
                .click();
            });
            const afterAnswer = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              const root = shadow.querySelector(
                '[data-slot="agent-activity-log"]',
              )!;
              return {
                openQuestions: root.getAttribute("data-open-questions"),
                bannerStatus: shadow
                  .querySelector('[data-slot="activity-lane-banner-status"]')
                  ?.textContent?.trim(),
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
              };
            });
            expect(afterAnswer.openQuestions).toBe("1");
            expect(afterAnswer.bannerStatus).toBe(ANSWER_RECORDED_STATUS_TEXT);
            expect(afterAnswer.overflow).toBe(false);

            // Reset practice restores initial state cleanly.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const afterReset = await readDemo();
            expect(afterReset.selectedLane).toBe("all");
            expect(afterReset.openQuestions).toBe("2");
            expect(afterReset.visibleEntries).toBe("11");

            // Regression inside Shadow DOM: Follow Irrigation Probe P1 from evt-irrigation-question,
            // answer, then Show all lanes restores focus & viewport to evt-irrigation-question.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-follow-lane="sub-irrigation"][data-follow-entry-id="evt-irrigation-question"]',
                )!
                .click();
            });
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-question-entry-id="evt-irrigation-question"][data-question-option-id="switch-backup"]',
                )!
                .click();
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-slot="activity-log-show-all"]',
                )!
                .click();
            });
            const shadowOriginReturn = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-activity-log-host",
              )!.shadowRoot!;
              const entry = shadow.querySelector<HTMLElement>(
                '[data-entry-id="evt-irrigation-question"]',
              )!;
              const active = shadow.activeElement as HTMLElement | null;
              const rect = entry.getBoundingClientRect();
              const activeRect = active?.getBoundingClientRect() ?? null;
              return {
                activeFollowEntryId:
                  active?.getAttribute("data-follow-entry-id") ?? null,
                entryTop: rect.top,
                entryBottom: rect.bottom,
                entryHeight: rect.height,
                activeTop: activeRect?.top ?? -1,
                activeBottom: activeRect?.bottom ?? -1,
                scrollY: window.scrollY,
                viewportHeight: window.innerHeight,
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
              };
            });
            expect(shadowOriginReturn.activeFollowEntryId).toBe(
              "evt-irrigation-question",
            );
            expect(shadowOriginReturn.scrollY).toBeGreaterThan(0);
            expect(shadowOriginReturn.activeTop).toBeGreaterThanOrEqual(0);
            expect(shadowOriginReturn.activeBottom).toBeLessThanOrEqual(
              shadowOriginReturn.viewportHeight + 1,
            );
            expect(shadowOriginReturn.entryBottom).toBeGreaterThan(0);
            expect(shadowOriginReturn.entryTop).toBeLessThan(
              shadowOriginReturn.viewportHeight,
            );
            if (
              shadowOriginReturn.entryHeight <=
              shadowOriginReturn.viewportHeight - 24
            ) {
              expect(shadowOriginReturn.entryTop).toBeGreaterThanOrEqual(-4);
            }
            expect(shadowOriginReturn.overflow).toBe(false);
            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});
