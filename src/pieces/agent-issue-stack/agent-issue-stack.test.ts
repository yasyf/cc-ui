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
import { T14AgentIssueStackApp } from "../../demos/t14-agent-issue-stack/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_ISSUE_STACK_CARD_TITLE,
  T14_ISSUE_STACK_DESCRIPTION,
  T14_ISSUE_STACK_MODEL,
  T14_ISSUE_STACK_SCOPE_LABEL,
  T14_ISSUE_STACK_TIME_BASIS,
  T14_ISSUE_STACK_TITLE,
  T14_ISSUES,
} from "../../demos/t14-agent-issue-stack/data.ts";
import {
  ALL_REVIEWED_HEADING_TEXT,
  AgentIssueStack,
  DEFAULT_TITLE_TEXT,
  EMPTY_ISSUES_TEXT,
  MAX_ISSUES,
  SWIPE_COMMIT_THRESHOLD_PX,
  TIME_NOT_RECORDED_TEXT,
  buildAgentIssueStackModel,
  evaluateSwipeGesture,
  formatSeveritySummary,
  formatStackPosition,
  resolveNextStackIndex,
  validateAgentIssueStackProps,
  type AgentIssueStackProps,
} from "./index.tsx";

const DEMO_FIXTURE: AgentIssueStackProps = {
  title: T14_ISSUE_STACK_CARD_TITLE,
  scopeLabel: T14_ISSUE_STACK_SCOPE_LABEL,
  timeBasis: T14_ISSUE_STACK_TIME_BASIS,
  description: T14_ISSUE_STACK_DESCRIPTION,
  issues: T14_ISSUES,
};

const LONG_NARROW_FIXTURE: AgentIssueStackProps = {
  title: "Narrow_320_agent_issue_stack_detected_checks_header_0001",
  scopeLabel: "Unbroken_scope_label_for_320px_viewport_audit_0001",
  timeBasis: "UTC_unbroken_time_basis_token_for_320px_audit_0001",
  issues: [
    {
      id: "long-issue-1",
      title: "Unbroken_failing_check_title_for_320px_wrapping_audit_0001",
      severity: "critical",
      checkName: "unbroken_check_name_token_320px_0001",
      agentLabel: "Unbroken_worker_identifier_320px_0001",
      location: "orchard/very_long_unbroken_path_segment/layout_check_0001.ts:142",
      detectedAt: null,
      exitCode: "Exit_1_unbroken",
      summary:
        "Unbroken_diagnostic_summary_token_without_spaces_for_narrow_viewport_audit_0001",
      remediationHint:
        "Unbroken_remediation_suggestion_token_for_narrow_viewport_audit_0001",
      details: [
        {
          label: "Unbroken_fact_label_0001",
          value: "Unbroken_fact_value_for_narrow_viewport_wrapping_check_0001",
        },
      ],
    },
    {
      id: "long-issue-2",
      title: "Second narrow issue card",
      severity: "warning",
      checkName: "narrow-check-2",
      summary: "Second card verifies stack depth layers at 320 px.",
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

async function waitAnimationFrame(page: Page, minMs = 16): Promise<void> {
  await page.evaluate(
    (ms) =>
      new Promise<void>((resolve) => {
        const start = performance.now();
        const tick = () => {
          if (performance.now() - start >= ms) {
            resolve();
          } else {
            requestAnimationFrame(tick);
          }
        };
        requestAnimationFrame(tick);
      }),
    minMs,
  );
}

interface TouchDragOptions<T = void> {
  steps?: number;
  frameDelayMs?: number;
  onBeforeRelease?: () => Promise<T>;
}

async function dispatchTouchDrag<T = void>(
  page: Page,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  options: TouchDragOptions<T> = {},
): Promise<T | undefined> {
  const steps = options.steps ?? 10;
  const frameDelayMs = options.frameDelayMs ?? 16;
  const cdp = await page.context().newCDPSession(page);
  try {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: Math.round(startX), y: Math.round(startY), id: 1 }],
    });
    await waitAnimationFrame(page, frameDelayMs);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [
          {
            x: Math.round(startX + (endX - startX) * t),
            y: Math.round(startY + (endY - startY) * t),
            id: 1,
          },
        ],
      });
      await waitAnimationFrame(page, frameDelayMs);
    }
    let beforeReleaseResult: T | undefined;
    if (options.onBeforeRelease) {
      beforeReleaseResult = await options.onBeforeRelease();
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await waitAnimationFrame(page, 32);
    return beforeReleaseResult;
  } finally {
    await cdp.detach();
  }
}

describe("agent-issue-stack model, swipe math, validation, and asset hygiene", () => {
  test("builds summary counts, wrap-around indices, swipe decisions, and position/severity labels", () => {
    const model = buildAgentIssueStackModel(DEMO_FIXTURE);
    expect(model.title).toBe(T14_ISSUE_STACK_CARD_TITLE);
    expect(model.issues).toHaveLength(5);
    expect(model.defaultActiveIssueId).toBe("chk-label-overlap");
    expect(model.summary).toEqual({
      totalCount: 5,
      countsBySeverity: {
        critical: 1,
        error: 2,
        warning: 1,
        info: 1,
      },
    });
    expect(T14_ISSUE_STACK_MODEL.summary.totalCount).toBe(5);

    expect(resolveNextStackIndex(0, 5, 1)).toBe(1);
    expect(resolveNextStackIndex(4, 5, 1)).toBe(0);
    expect(resolveNextStackIndex(0, 5, -1)).toBe(4);
    expect(resolveNextStackIndex(0, 0, 1)).toBe(-1);

    expect(evaluateSwipeGesture(-SWIPE_COMMIT_THRESHOLD_PX, 4)).toBe("next");
    expect(evaluateSwipeGesture(SWIPE_COMMIT_THRESHOLD_PX, -6)).toBe("prev");
    expect(evaluateSwipeGesture(-20, 80)).toBe("vertical");
    expect(evaluateSwipeGesture(-24, 4)).toBe("none");

    expect(formatStackPosition(0, 5, 5)).toBe("Issue 1 of 5");
    expect(formatStackPosition(1, 4, 5)).toBe(
      "Issue 2 of 4 remaining (5 total)",
    );
    expect(formatStackPosition(-1, 0, 5)).toBe("0 remaining (5 total)");
    expect(formatStackPosition(-1, 0, 0)).toBe("0 issues");
    expect(formatSeveritySummary("critical", 1, 1)).toBe("Critical: 1");
    expect(formatSeveritySummary("error", 1, 2)).toBe("Error: 1/2");
  });

  test("SSR renders honest time basis, missing timestamp note, default title, and empty state", () => {
    const html = renderToStaticMarkup(
      React.createElement(AgentIssueStack, {
        ...DEMO_FIXTURE,
        defaultActiveIssueId: "chk-narrow-wrap",
      }),
    );
    expect(html).toContain('data-piece="agent-issue-stack"');
    expect(html).toContain('data-slot="issue-stack-position"');
    expect(html).not.toContain('data-slot="issue-card-counter"');
    expect(html).toContain(`Time basis: ${T14_ISSUE_STACK_TIME_BASIS}`);
    expect(html).toContain(TIME_NOT_RECORDED_TEXT);

    const emptyHtml = renderToStaticMarkup(
      React.createElement(AgentIssueStack, { issues: [] }),
    );
    expect(emptyHtml).toContain(DEFAULT_TITLE_TEXT);
    expect(emptyHtml).toContain(EMPTY_ISSUES_TEXT);
  });

  test("rejects invalid props, severities, duplicate IDs, unknown defaults, and unsafe text while ignoring extra keys", () => {
    expect(() =>
      validateAgentIssueStackProps(null as unknown as AgentIssueStackProps),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentIssueStackProps({
        issues: "bad" as unknown as AgentIssueStackProps["issues"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentIssueStackProps({
        issues: [
          {
            id: "i1",
            title: "Bad severity",
            severity: "blocker" as unknown as "critical",
            checkName: "chk",
            summary: "Summary",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentIssueStackProps({
        issues: [
          {
            id: "dup",
            title: "One",
            severity: "error",
            checkName: "c1",
            summary: "S1",
          },
          {
            id: "dup",
            title: "Two",
            severity: "warning",
            checkName: "c2",
            summary: "S2",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentIssueStackProps({
        issues: Array.from({ length: MAX_ISSUES + 1 }, (_, i) => ({
          id: `i-${i}`,
          title: `Issue ${i}`,
          severity: "info" as const,
          checkName: "chk",
          summary: "Summary",
        })),
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentIssueStackProps({
        ...DEMO_FIXTURE,
        defaultActiveIssueId: "missing-id",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentIssueStackProps({
        ...DEMO_FIXTURE,
        defaultReviewedIds: ["missing-id"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentIssueStackProps({
        ...DEMO_FIXTURE,
        title: "Unsafe\nnewline",
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentIssueStackProps({
        ...DEMO_FIXTURE,
        extraIgnoredKey: true,
      } as AgentIssueStackProps),
    ).not.toThrow();
  });

  test("piece source has no demo/vendor strings and standalone demo assets stay within the 400000-byte budget", () => {
    const pieceSource = readFileSync(
      resolve(import.meta.dir, "index.tsx"),
      "utf8",
    );
    expect(pieceSource).not.toMatch(/affectui|Orchard|T-14|https?:\/\//i);

    const html = renderToStaticMarkup(
      React.createElement(T14AgentIssueStackApp),
    );
    expect(html).toContain('data-t14-agent-issue-stack-app=""');
    expect(html).toContain('data-piece="agent-issue-stack"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_ISSUE_STACK_TITLE);
    expect(html).not.toContain('data-slot="issue-card-counter"');
    expect(T14_ISSUE_STACK_DESCRIPTION).not.toMatch(
      /swipe|Previous \/ Next|arrow keys/i,
    );

    const demoOutDir = resolve(
      import.meta.dir,
      "../../../demos/t14-agent-issue-stack",
    );
    const bundlePath = resolve(demoOutDir, "t14-agent-issue-stack.js");
    const indexPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-agent-issue-stack.THIRD-PARTY-NOTICES.txt",
    );

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(noticesPath)).toBe(true);

    const bundleSource = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundleSource);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14AgentIssueStack");
    expect(scan.exports).toContain("mount");

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-agent-issue-stack.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);

    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(indexPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);
  });
});

describe("agent-issue-stack browser piece interactions (320, 390, 1280)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-issue-stack",
      title: "AgentIssueStack interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before",
      hostId: "issue-stack-host",
      afterId: "after-btn",
      afterLabel: "After",
      spacers: true,
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentIssueStack,
  type AgentIssueStackProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentIssueStackProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("issue-stack-host")!;
const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: AgentIssueStackProps, remount = true) => {
  if (remount) renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(AgentIssueStack, {
        key: renderKey,
        ...spec,
        onActiveIssueChange: (event) => {
          (window as unknown as { __navLog: unknown[] }).__navLog.push({
            id: event.issue?.id ?? null,
            source: event.source,
            remaining: event.remainingCount,
          });
        },
        onIssueReviewChange: (event) => {
          (window as unknown as { __reviewLog: unknown[] }).__reviewLog.push({
            id: event.issue.id,
            reviewed: event.reviewed,
            remaining: event.remainingCount,
          });
        },
      }),
    );
  });
};

(window as unknown as { __navLog: unknown[] }).__navLog = [];
(window as unknown as { __reviewLog: unknown[] }).__reviewLog = [];
(window as unknown as { __renderStackSpec: typeof renderSpec }).__renderStackSpec =
  renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderStackSpec = (page: Page, spec: AgentIssueStackProps) =>
    page.evaluate((next: AgentIssueStackProps) => {
      const w = window as unknown as {
        __navLog: unknown[];
        __reviewLog: unknown[];
        __renderStackSpec: (s: AgentIssueStackProps, r?: boolean) => void;
      };
      w.__navLog = [];
      w.__reviewLog = [];
      w.__renderStackSpec(next, true);
    }, spec);

  test(
    "supports keyboard navigation, button alternatives, collapsible Escape focus return, and Mark reviewed / Undo / Restore all at 1280",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const readState = () =>
          page.evaluate(() => {
            const root = document.querySelector<HTMLElement>(
              '[data-slot="agent-issue-stack"]',
            )!;
            return {
              activeId: root.getAttribute("data-active-issue"),
              remaining: root.getAttribute("data-remaining-count"),
              reviewed: root.getAttribute("data-reviewed-count"),
              position: root
                .querySelector('[data-slot="issue-stack-position"]')
                ?.textContent?.trim(),
              depthCards: root.querySelectorAll(
                '[data-slot="issue-stack-depth-card"]',
              ).length,
              liveText: root
                .querySelector('[data-slot="issue-stack-live-region"]')
                ?.textContent?.trim(),
              navLog: (window as unknown as { __navLog: unknown[] }).__navLog,
              reviewLog: (window as unknown as { __reviewLog: unknown[] })
                .__reviewLog,
            };
          });

        const initial = await readState();
        expect(initial.activeId).toBe("chk-label-overlap");
        expect(initial.remaining).toBe("5");
        expect(initial.depthCards).toBe(2);
        expect(initial.position).toBe("Issue 1 of 5");

        // Keyboard navigation on the stack region: ArrowRight -> End -> Home -> ArrowLeft (wrap).
        const stage = page.locator('[data-slot="issue-stack-stage"]');
        await stage.focus();
        await page.keyboard.press("ArrowRight");
        expect((await readState()).activeId).toBe("chk-contrast-frost-tag");

        await page.keyboard.press("End");
        expect((await readState()).activeId).toBe("chk-snapshot-metadata");

        await page.keyboard.press("Home");
        expect((await readState()).activeId).toBe("chk-label-overlap");

        await page.keyboard.press("ArrowLeft");
        expect((await readState()).activeId).toBe("chk-snapshot-metadata");

        // Button alternatives: Next issue wraps to first; picker jumps directly to chk-narrow-wrap.
        await page.locator('button[data-stack-nav="next"]').click();
        expect((await readState()).activeId).toBe("chk-label-overlap");

        await page.locator('button[data-stack-pick="chk-narrow-wrap"]').click();
        const picked = await readState();
        expect(picked.activeId).toBe("chk-narrow-wrap");
        expect(
          await page
            .locator('[data-slot="issue-card-detected-at"]')
            .textContent(),
        ).toContain(TIME_NOT_RECORDED_TEXT);

        // Collapsible evidence opens and Escape returns focus to its trigger.
        const detailsTrigger = page.locator(
          'button[data-issue-details-trigger="chk-narrow-wrap"]',
        );
        await detailsTrigger.click();
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe("true");
        await page.keyboard.press("Escape");
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe(
          "false",
        );
        expect(
          await page.evaluate(
            () =>
              document.activeElement?.getAttribute(
                "data-issue-details-trigger",
              ) ?? null,
          ),
        ).toBe("chk-narrow-wrap");

        // Mark reviewed advances stack and Undo restores the reviewed issue.
        await page.locator('button[data-issue-review="chk-narrow-wrap"]').click();
        const afterReview = await readState();
        expect(afterReview.remaining).toBe("4");
        expect(afterReview.reviewed).toBe("1");
        expect(afterReview.activeId).toBe("chk-snapshot-metadata");
        expect(afterReview.liveText).toContain("Marked reviewed:");

        await page.locator("button[data-stack-undo]").click();
        const afterUndo = await readState();
        expect(afterUndo.remaining).toBe("5");
        expect(afterUndo.reviewed).toBe("0");
        expect(afterUndo.activeId).toBe("chk-narrow-wrap");

        // Review all remaining issues -> shows All detected issues reviewed -> Restore all.
        for (let i = 0; i < 5; i++) {
          await page.locator("button[data-issue-review]").click();
        }
        expect(
          await page
            .locator('[data-slot="issue-stack-all-reviewed"]')
            .textContent(),
        ).toContain(ALL_REVIEWED_HEADING_TEXT);

        await page.locator("button[data-stack-restore-all]").click();
        const afterRestore = await readState();
        expect(afterRestore.remaining).toBe("5");
        expect(afterRestore.activeId).toBe("chk-label-overlap");
      });
    },
    30_000,
  );

  test(
    "supports horizontal touch swipe with unclipped cue, short swipe snapback, button exclusion, and paced vertical touch scroll at 320 and 390",
    async () => {
      for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(fixture, vp, async (page) => {
          const cardTitle = page.locator('[data-slot="issue-card-title"]');
          await cardTitle.scrollIntoViewIfNeeded();
          const box = (await cardTitle.boundingBox())!;
          const leftStartX = box.x + box.width * 0.85;
          const midY = box.y + box.height * 0.5;

          // Short horizontal swipe (< threshold) snaps back without changing issue.
          await dispatchTouchDrag(page, leftStartX, midY, leftStartX - 28, midY, {
            steps: 5,
          });
          expect(
            await page.evaluate(() =>
              document
                .querySelector('[data-slot="agent-issue-stack"]')
                ?.getAttribute("data-active-issue"),
            ),
          ).toBe("chk-label-overlap");

          // Touch drag starting on a card button is excluded from swiping.
          const reviewBtn = page.locator('button[data-issue-review="chk-label-overlap"]');
          await reviewBtn.scrollIntoViewIfNeeded();
          const btnBox = (await reviewBtn.boundingBox())!;
          await dispatchTouchDrag(
            page,
            btnBox.x + btnBox.width * 0.5,
            btnBox.y + btnBox.height * 0.5,
            btnBox.x + btnBox.width * 0.5 + 110,
            btnBox.y + btnBox.height * 0.5,
          );
          const afterBtnDrag = await page.evaluate(() => {
            const root = document.querySelector('[data-slot="agent-issue-stack"]')!;
            return {
              activeId: root.getAttribute("data-active-issue"),
              reviewed: root.getAttribute("data-reviewed-count"),
            };
          });
          expect(afterBtnDrag.activeId).toBe("chk-label-overlap");
          expect(afterBtnDrag.reviewed).toBe("0");

          // Horizontal touch swipe left keeps "Release for next issue →" unclipped inside viewport and advances issue 1 -> 2.
          await cardTitle.scrollIntoViewIfNeeded();
          const boxForLeft = (await cardTitle.boundingBox())!;
          const midLeftCue = await dispatchTouchDrag(
            page,
            boxForLeft.x + boxForLeft.width * 0.85,
            boxForLeft.y + boxForLeft.height * 0.5,
            boxForLeft.x + boxForLeft.width * 0.85 - 110,
            boxForLeft.y + boxForLeft.height * 0.5,
            {
              onBeforeRelease: () =>
                page.evaluate(() => {
                  const badge = document.querySelector<HTMLElement>(
                    '[data-slot="issue-swipe-cue"] [data-slot="badge"]',
                  );
                  if (!badge) return null;
                  const r = badge.getBoundingClientRect();
                  return {
                    text: badge.textContent?.trim() ?? "",
                    left: r.left,
                    right: r.right,
                    width: r.width,
                    height: r.height,
                    viewportWidth: window.innerWidth,
                  };
                }),
            },
          );
          expect(midLeftCue).not.toBeNull();
          if (!midLeftCue) throw new Error("Expected swipe cue before release");
          expect(midLeftCue.text).toContain("Release for next issue");
          expect(midLeftCue.left).toBeGreaterThanOrEqual(0);
          expect(midLeftCue.right).toBeLessThanOrEqual(
            midLeftCue.viewportWidth,
          );
          expect(midLeftCue.width).toBeGreaterThan(0);
          expect(midLeftCue.height).toBeGreaterThan(0);

          const afterLeft = await page.evaluate(() => ({
            activeId: document
              .querySelector('[data-slot="agent-issue-stack"]')
              ?.getAttribute("data-active-issue"),
            navLog: (window as unknown as { __navLog: { source: string }[] })
              .__navLog,
          }));
          expect(afterLeft.activeId).toBe("chk-contrast-frost-tag");
          expect(afterLeft.navLog.at(-1)?.source).toBe("swipe-left");

          // Paced vertical touch swipe on the active card body starts with scroll room,
          // actually scrolls window.scrollY downward, and keeps the same active issue.
          const beforeVertical = await page.evaluate((targetViewportY) => {
            const summary = document.querySelector<HTMLElement>(
              '[data-slot="issue-card-summary"]',
            )!;
            const rect = summary.getBoundingClientRect();
            const docCenterY = rect.top + rect.height / 2 + window.scrollY;
            window.scrollTo(
              0,
              Math.max(0, Math.round(docCenterY - targetViewportY)),
            );
            const settled = summary.getBoundingClientRect();
            return {
              scrollY: window.scrollY,
              maxScrollY:
                document.documentElement.scrollHeight - window.innerHeight,
              cx: settled.left + settled.width / 2,
              cy: settled.top + settled.height / 2,
            };
          }, Math.round(vp.height * 0.55));
          expect(
            beforeVertical.maxScrollY - beforeVertical.scrollY,
          ).toBeGreaterThanOrEqual(150);

          await dispatchTouchDrag(
            page,
            beforeVertical.cx,
            beforeVertical.cy,
            beforeVertical.cx - 8,
            beforeVertical.cy - 180,
            { steps: 10, frameDelayMs: 16 },
          );
          const afterVertical = await page.evaluate(() => ({
            scrollY: window.scrollY,
            activeId: document
              .querySelector('[data-slot="agent-issue-stack"]')
              ?.getAttribute("data-active-issue"),
          }));
          expect(afterVertical.scrollY).toBeGreaterThan(
            beforeVertical.scrollY + 30,
          );
          expect(afterVertical.activeId).toBe("chk-contrast-frost-tag");

          // Horizontal touch swipe right returns from issue 2 -> issue 1.
          await cardTitle.scrollIntoViewIfNeeded();
          const box3 = (await cardTitle.boundingBox())!;
          await dispatchTouchDrag(
            page,
            box3.x + box3.width * 0.15,
            box3.y + box3.height * 0.5,
            box3.x + box3.width * 0.15 + 115,
            box3.y + box3.height * 0.5,
          );
          const afterRight = await page.evaluate(() => ({
            activeId: document
              .querySelector('[data-slot="agent-issue-stack"]')
              ?.getAttribute("data-active-issue"),
            navLog: (window as unknown as { __navLog: { source: string }[] })
              .__navLog,
          }));
          expect(afterRight.activeId).toBe("chk-label-overlap");
          expect(afterRight.navLog.at(-1)?.source).toBe("swipe-right");
        });
      }
    },
    45_000,
  );

  test(
    "wraps unbroken tokens with zero horizontal overflow and >=44px touch targets at 320",
    async () => {
      await withPiecePage(fixture, PHONE_320_VIEWPORT, async (page) => {
        await renderStackSpec(page, LONG_NARROW_FIXTURE);
        await page
          .locator('button[data-issue-details-trigger="long-issue-1"]')
          .click();

        const metrics = await page.evaluate(() => {
          const buttons = Array.from(
            document.querySelectorAll<HTMLElement>(
              '[data-piece="agent-issue-stack"] button',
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
          return {
            overflow:
              document.documentElement.scrollWidth > window.innerWidth + 1,
            minControl,
          };
        });
        expect(metrics.overflow).toBe(false);
        expect(metrics.minControl.width).toBeGreaterThanOrEqual(44);
        expect(metrics.minControl.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );
});

describe("t14-agent-issue-stack standalone Shadow DOM demo checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-agent-issue-stack",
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
    "loads standalone Shadow DOM demo cleanly at 320, 390, and 1280 with swipe, keyboard, Escape focus return, and reset",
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
          const requests: string[] = [];
          page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
          });
          page.on("request", (req) => requests.push(req.url()));

          try {
            const origin = `http://127.0.0.1:${server.port}`;
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset.t14AgentIssueStackReady ===
                "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-agent-issue-stack-host",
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
                  '[data-slot="agent-issue-stack"]',
                )!;
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  activeId: root.getAttribute("data-active-issue"),
                  remaining: root.getAttribute("data-remaining-count"),
                  reviewed: root.getAttribute("data-reviewed-count"),
                  duplicateCounters: shadow.querySelectorAll(
                    '[data-slot="issue-card-counter"]',
                  ).length,
                  hintCount: shadow.querySelectorAll(
                    '[data-slot="issue-stack-hint"]',
                  ).length,
                  timeBasis:
                    shadow
                      .querySelector('[data-slot="issue-stack-time-basis"]')
                      ?.textContent?.trim() ?? "",
                };
              });

            const first = await readDemo();
            expect(errors).toEqual([]);
            for (const url of requests) {
              expect(url.startsWith(`${origin}/`)).toBe(true);
            }
            expect(first.overflow).toBe(false);
            expect(first.minControl.width).toBeGreaterThanOrEqual(44);
            expect(first.minControl.height).toBeGreaterThanOrEqual(44);
            expect(first.activeId).toBe("chk-label-overlap");
            expect(first.remaining).toBe("5");
            expect(first.duplicateCounters).toBe(0);
            expect(first.hintCount).toBe(1);
            expect(first.timeBasis).toBe(
              `Time basis: ${T14_ISSUE_STACK_TIME_BASIS}`,
            );

            // On touch viewports, swipe left keeps "Release for next issue" visible inside viewport and moves to next issue;
            // on desktop, keyboard ArrowRight moves to next issue.
            if (vp.hasTouch) {
              const titleRect = await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-agent-issue-stack-host",
                )!.shadowRoot!;
                const el = shadow.querySelector(
                  '[data-slot="issue-card-title"]',
                )!;
                el.scrollIntoView({ block: "center" });
                const r = el.getBoundingClientRect();
                return { x: r.x, y: r.y, width: r.width, height: r.height };
              });
              const shadowCue = await dispatchTouchDrag(
                page,
                titleRect.x + titleRect.width * 0.85,
                titleRect.y + titleRect.height * 0.5,
                titleRect.x + titleRect.width * 0.85 - 105,
                titleRect.y + titleRect.height * 0.5,
                {
                  onBeforeRelease: () =>
                    page.evaluate(() => {
                      const shadow = document.getElementById(
                        "t14-agent-issue-stack-host",
                      )!.shadowRoot!;
                      const badge = shadow.querySelector<HTMLElement>(
                        '[data-slot="issue-swipe-cue"] [data-slot="badge"]',
                      );
                      if (!badge) return null;
                      const r = badge.getBoundingClientRect();
                      return {
                        text: badge.textContent?.trim() ?? "",
                        left: r.left,
                        right: r.right,
                        viewportWidth: window.innerWidth,
                      };
                    }),
                },
              );
              expect(shadowCue).not.toBeNull();
              if (!shadowCue)
                throw new Error("Expected shadow swipe cue before release");
              expect(shadowCue.text).toContain("Release for next issue");
              expect(shadowCue.left).toBeGreaterThanOrEqual(0);
              expect(shadowCue.right).toBeLessThanOrEqual(
                shadowCue.viewportWidth,
              );
            } else {
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-agent-issue-stack-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLElement>(
                    '[data-slot="issue-stack-stage"]',
                  )!
                  .focus();
              });
              await page.keyboard.press("ArrowRight");
            }
            expect((await readDemo()).activeId).toBe("chk-contrast-frost-tag");

            // Shadow DOM Escape regression: open check evidence, Tab to Mark reviewed, press Escape -> closes and focuses trigger.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-issue-stack-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-issue-details-trigger="chk-contrast-frost-tag"]',
              )!;
              trigger.focus();
              trigger.click();
            });
            await page.keyboard.press("Tab");
            await page.keyboard.press("Escape");
            const afterEsc = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-issue-stack-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-issue-details-trigger="chk-contrast-frost-tag"]',
              )!;
              return {
                expanded: trigger.getAttribute("aria-expanded"),
                focusedTrigger:
                  shadow.activeElement?.getAttribute(
                    "data-issue-details-trigger",
                  ) ?? null,
              };
            });
            expect(afterEsc.expanded).toBe("false");
            expect(afterEsc.focusedTrigger).toBe("chk-contrast-frost-tag");

            // Mark reviewed + Reset practice restores clean initial state.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-issue-stack-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-issue-review="chk-contrast-frost-tag"]',
                )!
                .click();
            });
            const reviewed = await readDemo();
            expect(reviewed.remaining).toBe("4");
            expect(reviewed.reviewed).toBe("1");
            expect(reviewed.overflow).toBe(false);

            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-agent-issue-stack-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const reset = await readDemo();
            expect(reset.activeId).toBe("chk-label-overlap");
            expect(reset.remaining).toBe("5");
            expect(reset.reviewed).toBe("0");
            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );
});
