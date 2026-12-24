import { beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  compilePieceStyles,
  getPieceFixtureBundle,
  startPieceFixtureServer,
  type CompiledPieceStyles,
} from "../../../test/parallel-piece-fixture.ts";
import {
  AgentBranches,
  createJoinWaiterIndex,
  formatBranchStatusLine,
  formatBranchesSummary,
  getFailedBranches,
  getJoinWaiters,
  summarizeBranches,
  validateAgentBranchesProps,
  type AgentBranchLane,
  type AgentBranchesProps,
} from "./index.tsx";

const INVENTED_SPEC: AgentBranchesProps = {
  title: "T-15 parallel branches",
  split: { sourceId: "T-15", label: "Split", at: "3:00 AM" },
  branches: [
    { id: "S1", label: "Schema check", status: "done", at: "3:11 AM" },
    { id: "S2", label: "Type check", status: "done", at: "3:14 AM" },
    { id: "S3", label: "Unit suite", status: "done", at: "3:19 AM" },
    { id: "S4", label: "Bundle size", status: "done", at: "3:22 AM" },
    {
      id: "S5",
      label: "Phone layout",
      status: "running",
      attempt: 2,
      blocksJoin: true,
      detail: "Retrying narrow viewport audit after worker reset.",
      details: [
        { label: "Attempt", value: "2" },
        { label: "Join", value: "Waiting on S5" },
      ],
    },
    {
      id: "S6",
      label: "Desktop contrast",
      status: "failed",
      at: "3:40 AM",
      detail: "Secondary label fell below 4.5:1 on dark card.",
      details: [{ label: "Finished", value: "3:40 AM" }],
    },
  ],
  join: { label: "Join", waitingOn: ["S5"] },
  timeLeftNote: "Time left unavailable: ccu does not estimate time left.",
};

describe("agent-branches pure helpers", () => {
  test("summarizes S1-S6, derives join waiters and failed branches, and formats S5 status line", () => {
    expect(summarizeBranches(INVENTED_SPEC.branches)).toEqual({
      total: 6,
      done: 4,
      running: 1,
      failed: 1,
      queued: 0,
      blocked: 0,
    });
    expect(formatBranchesSummary(INVENTED_SPEC.branches)).toBe(
      "4 done · 1 running · 1 failed",
    );
    const waiters = getJoinWaiters(INVENTED_SPEC.branches, INVENTED_SPEC.join);
    expect(waiters).toEqual(["S5"]);
    expect(getFailedBranches(INVENTED_SPEC.branches)).toEqual(["S6"]);
    const s5 = INVENTED_SPEC.branches[4]!;
    const s6 = INVENTED_SPEC.branches[5]!;
    expect(formatBranchStatusLine(s5, waiters)).toBe(
      "Running (attempt 2) · join waits for S5",
    );
    expect(formatBranchStatusLine(s6, waiters)).toBe("Failed · 3:40 AM");
    expect(() => validateAgentBranchesProps(INVENTED_SPEC)).not.toThrow();
  });

  test("includes blocked branches in pending join defaults while respecting explicit overrides and failure semantics", () => {
    const blockedAlone: AgentBranchLane[] = [
      { id: "B1", label: "Approval gate", status: "blocked" },
    ];
    expect(getJoinWaiters(blockedAlone)).toEqual(["B1"]);
    const blockedAloneHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "Blocked alone",
        split: { sourceId: "T-20" },
        branches: blockedAlone,
        defaultSelectedId: "B1",
      }),
    );
    expect(blockedAloneHtml).toContain("join waits for B1");
    expect(blockedAloneHtml).not.toContain("All branches joined");
    expect(blockedAloneHtml).toContain('data-slot="branch-holds-join"');
    expect(blockedAloneHtml).toContain("Blocked · join waits for B1");

    const blockedWithDone: AgentBranchLane[] = [
      { id: "D1", label: "Schema check", status: "done", at: "3:11 AM" },
      { id: "B2", label: "License gate", status: "blocked" },
    ];
    expect(getJoinWaiters(blockedWithDone)).toEqual(["B2"]);
    const blockedWithDoneHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "Blocked alongside done",
        split: { sourceId: "T-21" },
        branches: blockedWithDone,
        defaultSelectedId: "B2",
      }),
    );
    expect(blockedWithDoneHtml).toContain("join waits for B2");
    expect(blockedWithDoneHtml).not.toContain("All branches joined");
    expect(blockedWithDoneHtml).toContain("Blocked · join waits for B2");

    // Explicit join.waitingOn overrides default blocked waiter without claiming completion
    expect(getJoinWaiters(blockedWithDone, { waitingOn: [] })).toEqual([]);
    const emptyOverrideHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "Explicit empty wait list",
        split: { sourceId: "T-22" },
        branches: blockedWithDone,
        join: { waitingOn: [] },
      }),
    );
    expect(emptyOverrideHtml).toContain("No active waiters");
    expect(emptyOverrideHtml).not.toContain("All branches joined");
    expect(emptyOverrideHtml).not.toContain('data-slot="branch-holds-join"');

    const unfinishedOverride: AgentBranchLane[] = [
      { id: "D1", label: "Schema check", status: "done" },
      { id: "R1", label: "Phone layout", status: "running" },
      { id: "Q1", label: "Bundle check", status: "queued" },
    ];
    expect(getJoinWaiters(unfinishedOverride, { waitingOn: [] })).toEqual([]);
    const unfinishedOverrideHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "Unfinished with empty wait list",
        split: { sourceId: "T-22b" },
        branches: unfinishedOverride,
        join: { waitingOn: [] },
      }),
    );
    expect(unfinishedOverrideHtml).toContain("No active waiters");
    expect(unfinishedOverrideHtml).not.toContain("All branches joined");
    expect(unfinishedOverrideHtml).not.toContain('data-slot="branch-holds-join"');

    const emptyBranchesHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "Empty branches",
        split: { sourceId: "T-22c" },
        branches: [],
      }),
    );
    expect(emptyBranchesHtml).toContain("No active waiters");
    expect(emptyBranchesHtml).not.toContain("All branches joined");

    const allDone: AgentBranchLane[] = [
      { id: "D1", label: "Schema check", status: "done", at: "3:11 AM" },
      { id: "D2", label: "Type check", status: "done", at: "3:14 AM" },
    ];
    expect(getJoinWaiters(allDone)).toEqual([]);
    const allDoneHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "All done branches",
        split: { sourceId: "T-22d" },
        branches: allDone,
      }),
    );
    expect(allDoneHtml).toContain("All branches joined");
    expect(allDoneHtml).not.toContain("No active waiters");

    const allDoneExplicitEmptyHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "All done with explicit empty wait list",
        split: { sourceId: "T-22e" },
        branches: allDone,
        join: { waitingOn: [] },
      }),
    );
    expect(allDoneExplicitEmptyHtml).toContain("All branches joined");

    expect(getJoinWaiters(blockedWithDone, { waitingOn: ["D1"] })).toEqual([
      "D1",
    ]);

    // Explicit blocksJoin overrides default pending statuses
    const explicitBlocksJoin: AgentBranchLane[] = [
      { id: "D1", label: "Manual hold", status: "done", blocksJoin: true },
      { id: "B2", label: "Upstream gate", status: "blocked" },
    ];
    expect(getJoinWaiters(explicitBlocksJoin)).toEqual(["D1"]);

    // Existing failure semantics stay intact both with and without blocked branches
    const failedOnly: AgentBranchLane[] = [
      { id: "D1", label: "Lint", status: "done" },
      { id: "F1", label: "Contrast", status: "failed", at: "3:40 AM" },
    ];
    expect(getJoinWaiters(failedOnly)).toEqual([]);
    const failedOnlyHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "Failed only",
        split: { sourceId: "T-23" },
        branches: failedOnly,
      }),
    );
    expect(failedOnlyHtml).toContain("No active waiters");
    expect(failedOnlyHtml).toContain("Failed: F1");

    const blockedAndFailed: AgentBranchLane[] = [
      { id: "B1", label: "Gate", status: "blocked" },
      { id: "F1", label: "Contrast", status: "failed", at: "3:40 AM" },
    ];
    expect(getJoinWaiters(blockedAndFailed)).toEqual(["B1"]);
    const blockedAndFailedHtml = renderToStaticMarkup(
      React.createElement(AgentBranches, {
        title: "Blocked and failed",
        split: { sourceId: "T-24" },
        branches: blockedAndFailed,
      }),
    );
    expect(blockedAndFailedHtml).toContain("join waits for B1");
    expect(blockedAndFailedHtml).toContain("Failed: F1");
  });

  test("uses a single waiter membership index for linear work at N=1 and large N with deterministic operation counts", () => {
    const sampleIndex = createJoinWaiterIndex([
      { id: "S1", label: "One", status: "running" },
      { id: "S2", label: "Two", status: "blocked" },
    ]);
    expect(sampleIndex.orderedIds).toEqual(["S1", "S2"]);
    expect(sampleIndex.membership.has("S1")).toBe(true);
    expect(sampleIndex.membership.has("S2")).toBe(true);
    expect(
      formatBranchStatusLine(
        { id: "S2", label: "Two", status: "blocked" },
        sampleIndex.membership,
      ),
    ).toBe("Blocked · join waits for S2");

    const measureRender = (count: number) => {
      const statuses: readonly AgentBranchLane["status"][] = [
        "running",
        "queued",
        "blocked",
      ];
      const branches: AgentBranchLane[] = Array.from(
        { length: count },
        (_, i) => ({
          id: `branch-${i}`,
          label: `Worker ${i}`,
          status: statuses[i % statuses.length]!,
        }),
      );
      const lastId = `branch-${count - 1}`;
      let branchReads = 0;
      let setHasLookups = 0;
      let arrayIncludesCalls = 0;
      let arrayIncludesComparisons = 0;

      const proxiedBranches = new Proxy(branches, {
        get(target, prop, receiver) {
          if (typeof prop === "string" && /^\d+$/.test(prop)) {
            branchReads += 1;
          }
          return Reflect.get(target, prop, receiver);
        },
      });

      const origSetHas = Set.prototype.has;
      const origArrayIncludes = Array.prototype.includes;
      Set.prototype.has = function (
        this: Set<unknown>,
        value: unknown,
      ): boolean {
        if (typeof value === "string" && value.startsWith("branch-")) {
          setHasLookups += 1;
        }
        return origSetHas.call(this, value);
      };
      Array.prototype.includes = function (
        this: unknown[],
        searchElement: unknown,
        fromIndex?: number,
      ): boolean {
        if (
          typeof searchElement === "string" &&
          searchElement.startsWith("branch-")
        ) {
          arrayIncludesCalls += 1;
          const start = fromIndex ? Math.max(0, fromIndex) : 0;
          let steps = 0;
          for (let i = start; i < this.length; i += 1) {
            steps += 1;
            if (this[i] === searchElement) break;
          }
          arrayIncludesComparisons += steps;
        }
        return origArrayIncludes.call(this, searchElement, fromIndex);
      };

      let html = "";
      try {
        html = renderToStaticMarkup(
          React.createElement(AgentBranches, {
            title: `Scale ${count}`,
            split: { sourceId: "T-scale" },
            branches: proxiedBranches,
            defaultSelectedId: lastId,
          }),
        );
      } finally {
        Set.prototype.has = origSetHas;
        Array.prototype.includes = origArrayIncludes;
      }

      return {
        html,
        lastId,
        branchReads,
        setHasLookups,
        arrayIncludesCalls,
        arrayIncludesComparisons,
      };
    };

    const small = measureRender(1);
    const largeN = 500;
    const large = measureRender(largeN);

    expect(small.html).toContain('data-slot="branch-holds-join"');
    expect(small.html).toContain(`join waits for ${small.lastId}`);
    expect(large.html).toContain(`join waits for ${large.lastId}`);

    expect(small.arrayIncludesCalls).toBe(0);
    expect(small.arrayIncludesComparisons).toBe(0);
    expect(large.arrayIncludesCalls).toBe(0);
    expect(large.arrayIncludesComparisons).toBe(0);

    // N row lookups + 1 detail lookup = N + 1 constant-time Set.has calls
    expect(small.setHasLookups).toBe(2);
    expect(large.setHasLookups).toBe(largeN + 1);

    // Array element reads scale strictly linearly with N
    expect(small.branchReads).toBeGreaterThan(0);
    expect(large.branchReads).toBe(small.branchReads * largeN);
  });
});

describe("agent-branches mounted browser checks", () => {
  let browser: Browser;
  let bundleJs: string;
  let styles: CompiledPieceStyles;

  beforeAll(async () => {
    [browser, bundleJs] = await Promise.all([
      getBrowser(),
      getPieceFixtureBundle(),
    ]);
    styles = compilePieceStyles(resolve(import.meta.dir, "styles.css"));
  }, 45_000);

  for (const viewport of [
    { name: "phone-390", width: 390, height: 844, hasTouch: true },
    { name: "desktop-1280", width: 1280, height: 900, hasTouch: false },
  ]) {
    test(
      `renders T-15 split S1-S6, inspects S5 via tap and Up/Down + Enter, and makes zero writes (${viewport.name})`,
      async () => {
        const server = startPieceFixtureServer({
          title: "Agent branches fixture",
          beforeLabel: "Before branches",
          afterLabel: "After branches",
          hostId: "branches-host",
          fixtureGlobal: "__branchesFixture",
          componentExport: "AgentBranches",
          validatorExport: "validateAgentBranchesProps",
          spec: INVENTED_SPEC,
          styles,
          bundleJs,
        });
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          hasTouch: viewport.hasTouch,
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

          const initial = await page.evaluate(() => {
            const host = document.getElementById("branches-host")!;
            const shadow = host.shadowRoot!;
            const card = shadow.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const lanes = Array.from(
              shadow.querySelectorAll<HTMLButtonElement>("button[data-branch-id]"),
            );
            const s5 = shadow.querySelector<HTMLButtonElement>(
              'button[data-branch-id="S5"]',
            )!;
            const s6 = shadow.querySelector<HTMLButtonElement>(
              'button[data-branch-id="S6"]',
            )!;
            const s6Status = s6.querySelector<HTMLElement>('[data-slot="branch-status"]')!;
            const joinFailed = shadow.querySelector<HTMLElement>('[data-slot="branch-join-failed"]')!;
            const shadowStyleText =
              shadow.querySelector("style[data-cc-ui-piece-fixture-styles]")?.textContent ?? "";
            return {
              hasHeadPropertyStyle:
                document.head.querySelector("style[data-cc-ui-shadcn-properties]") !==
                null,
              shadowHasAtProperty: /@property\b/.test(shadowStyleText),
              s6StatusVariant: s6Status.getAttribute("data-variant"),
              s6StatusBg: getComputedStyle(s6Status).backgroundColor,
              s6StatusColor: getComputedStyle(s6Status).color,
              joinFailedVariant: joinFailed.getAttribute("data-variant"),
              joinFailedBg: getComputedStyle(joinFailed).backgroundColor,
              joinFailedColor: getComputedStyle(joinFailed).color,
              laneIds: lanes.map((el) => el.dataset.branchId),
              summaryText: shadow
                .querySelector('[data-slot="branches-summary"]')
                ?.textContent?.trim(),
              splitText: shadow
                .querySelector('[data-slot="branch-split"]')
                ?.textContent?.trim(),
              joinText: shadow
                .querySelector('[data-slot="branch-join"]')
                ?.textContent?.trim(),
              joinWaitersText: shadow
                .querySelector('[data-slot="branch-join-waiters"]')
                ?.textContent?.trim(),
              joinFailedText: shadow
                .querySelector('[data-slot="branch-join-failed"]')
                ?.textContent?.trim(),
              timeLeftText: shadow
                .querySelector('[data-slot="time-left-note"]')
                ?.textContent?.trim(),
              s5AttemptText: s5
                .querySelector('[data-slot="branch-attempt"]')
                ?.textContent?.trim(),
              s5HoldsJoin:
                s5.querySelector('[data-slot="branch-holds-join"]') !== null,
              s6HoldsJoin:
                s6.querySelector('[data-slot="branch-holds-join"]') !== null,
              s5MinHeight: s5.getBoundingClientRect().height,
              hasDetailOpen:
                shadow.querySelector('[data-slot="branch-detail"]') !== null,
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              unfocusedS1Shadow: getComputedStyle(lanes[0]!).boxShadow,
              storageCount: localStorage.length + sessionStorage.length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.hasHeadPropertyStyle).toBe(false);
          expect(initial.shadowHasAtProperty).toBe(false);
          expect(initial.s6StatusVariant).toBe("destructive");
          expect(initial.joinFailedVariant).toBe("destructive");
          expect(initial.s6StatusBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.joinFailedBg).toBe(initial.s6StatusBg);
          expect(initial.joinFailedColor).toBe(initial.s6StatusColor);
          expect(initial.laneIds).toEqual(["S1", "S2", "S3", "S4", "S5", "S6"]);
          expect(initial.summaryText).toBe("4 done · 1 running · 1 failed");
          expect(initial.splitText).toContain("T-15");
          expect(initial.splitText).toContain("3:00 AM");
          expect(initial.joinText).toContain("join waits for S5");
          expect(initial.joinText).toContain("Failed: S6");
          expect(initial.joinWaitersText).toBe("join waits for S5");
          expect(initial.joinFailedText).toBe("Failed: S6");
          expect(initial.s5HoldsJoin).toBe(true);
          expect(initial.s6HoldsJoin).toBe(false);
          expect(initial.timeLeftText).toBe(
            "Time left unavailable: ccu does not estimate time left.",
          );
          expect(initial.s5AttemptText).toBe("Attempt 2");
          expect(initial.s5MinHeight).toBeGreaterThanOrEqual(44);
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);

          // Tap / click S5 lane to reveal Running (attempt 2) · join waits for S5
          const s5Locator = page
            .locator("#branches-host")
            .locator('button[data-branch-id="S5"]');
          if (viewport.hasTouch) {
            await s5Locator.tap();
          } else {
            await s5Locator.click();
          }
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return Boolean(shadow?.querySelector('[data-slot="branch-detail-status"]'));
          });

          const afterTap = await page.evaluate(() => {
            const fx = (window as unknown as {
              __branchesFixture: {
                host: HTMLElement;
                handle: { getSelectedId(): string | null };
                selections: Array<string | null>;
              };
            }).__branchesFixture;
            const shadow = fx.host.shadowRoot!;
            return {
              selectedId: fx.handle.getSelectedId(),
              detailStatus: shadow
                .querySelector('[data-slot="branch-detail-status"]')
                ?.textContent?.trim(),
              s5Pressed: shadow
                .querySelector('button[data-branch-id="S5"]')
                ?.getAttribute("aria-pressed"),
              selections: [...fx.selections],
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterTap.selectedId).toBe("S5");
          expect(afterTap.detailStatus).toBe(
            "Running (attempt 2) · join waits for S5",
          );
          expect(afterTap.s5Pressed).toBe("true");
          expect(afterTap.selections).toEqual(["S5"]);
          expect(afterTap.overflow).toBe(false);

          // Collapse detail via Hide trigger, then test keyboard Up/Down then Enter
          const hideBtn = page
            .locator("#branches-host")
            .locator("button[data-hide-detail]");
          if (viewport.hasTouch) {
            await hideBtn.tap();
          } else {
            await hideBtn.click();
          }
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return shadow?.querySelector('[data-slot="branch-detail"]') === null;
          });

          await page.locator("#before-btn").focus();
          await page.keyboard.press("Tab");
          await page.keyboard.press("Home");
          // From S1, move down to S6 then up to S5, then press Enter
          for (let i = 0; i < 5; i++) {
            await page.keyboard.press("ArrowDown");
          }
          await page.keyboard.press("ArrowUp");
          await page.waitForFunction((unfocusedShadow: string) => {
            const active = document
              .getElementById("branches-host")
              ?.shadowRoot?.activeElement as HTMLElement | null;
            return Boolean(
              active &&
                active.dataset.branchId === "S5" &&
                getComputedStyle(active).boxShadow !== unfocusedShadow,
            );
          }, initial.unfocusedS1Shadow);

          const beforeEnter = await page.evaluate(() => {
            const shadow = document.getElementById("branches-host")!.shadowRoot!;
            const active = shadow.activeElement as HTMLElement | null;
            return {
              focusedBranchId: active?.dataset.branchId ?? null,
              focusVisible: active?.matches(":focus-visible") ?? false,
              focusedShadow: active ? getComputedStyle(active).boxShadow : "none",
              hasDetailOpen:
                shadow.querySelector('[data-slot="branch-detail"]') !== null,
            };
          });
          expect(beforeEnter.focusedBranchId).toBe("S5");
          expect(beforeEnter.focusVisible).toBe(true);
          expect(beforeEnter.focusedShadow).not.toBe("none");
          expect(beforeEnter.focusedShadow).not.toBe(initial.unfocusedS1Shadow);
          expect(beforeEnter.hasDetailOpen).toBe(false);

          await page.keyboard.press("Enter");
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return Boolean(shadow?.querySelector('[data-slot="branch-detail-status"]'));
          });

          const afterEnter = await page.evaluate(() => {
            const fx = (window as unknown as {
              __branchesFixture: {
                host: HTMLElement;
                handle: { getSelectedId(): string | null };
                selections: Array<string | null>;
              };
            }).__branchesFixture;
            const shadow = fx.host.shadowRoot!;
            const active = shadow.activeElement as HTMLElement | null;
            return {
              selectedId: fx.handle.getSelectedId(),
              focusedBranchId: active?.dataset.branchId ?? null,
              detailStatus: shadow
                .querySelector('[data-slot="branch-detail-status"]')
                ?.textContent?.trim(),
              selections: [...fx.selections],
              storageCount: localStorage.length + sessionStorage.length,
            };
          });

          expect(afterEnter.selectedId).toBe("S5");
          expect(afterEnter.focusedBranchId).toBe("S5");
          expect(afterEnter.detailStatus).toBe(
            "Running (attempt 2) · join waits for S5",
          );
          expect(afterEnter.selections).toEqual(["S5", null, "S5"]);
          expect(afterEnter.storageCount).toBe(0);

          // Escape collapses detail and keeps focus on S5
          await page.keyboard.press("Escape");
          await page.waitForFunction(() => {
            const shadow = document.getElementById("branches-host")?.shadowRoot;
            return shadow?.querySelector('[data-slot="branch-detail"]') === null;
          });

          const afterEscapeAndCleanup = await page.evaluate(() => {
            const fx = (window as unknown as {
              __branchesFixture: {
                host: HTMLElement;
                handle: {
                  getSelectedId(): string | null;
                  unmount(): void;
                };
                mount: (host: HTMLElement, spec: Record<string, unknown>) => unknown;
              };
            }).__branchesFixture;
            const shadow = fx.host.shadowRoot!;
            const focusedId =
              (shadow.activeElement as HTMLElement | null)?.dataset.branchId ?? null;
            const selectedAfterEsc = fx.handle.getSelectedId();
            fx.handle.unmount();
            const childCountAfterUnmount = shadow.childNodes.length;
            let invalidError = "";
            try {
              fx.mount(fx.host, { title: "   ", split: { sourceId: "T-15" }, branches: [] });
            } catch (err) {
              invalidError = err instanceof Error ? err.name : String(err);
            }
            return {
              focusedId,
              selectedAfterEsc,
              childCountAfterUnmount,
              invalidError,
            };
          });

          expect(afterEscapeAndCleanup.focusedId).toBe("S5");
          expect(afterEscapeAndCleanup.selectedAfterEsc).toBeNull();
          expect(afterEscapeAndCleanup.childCountAfterUnmount).toBe(0);
          expect(afterEscapeAndCleanup.invalidError).toBe("TypeError");
          expect(errors).toEqual([]);
        } finally {
          await context.close();
          server.stop(true);
        }
      },
      25_000,
    );
  }
});
