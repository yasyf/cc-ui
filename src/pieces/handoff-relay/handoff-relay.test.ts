import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import type { Page } from "playwright-core";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  PIECE_VIEWPORTS,
  withPiecePage,
  type BuiltPieceFixture,
} from "../../../test/agent-piece-fixture.ts";
import { getAgentPiecesAssets } from "../../../test/agent-pieces-test-support.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import {
  T14_DECISION,
  T14_HANDOFFS,
  T14_LANES,
  T14_STEPS,
} from "../../demos/handoff-practice/data.ts";
import {
  HandoffRelay,
  buildHandoffRelayStages,
  clampRevealedCount,
  formatRelayProgress,
  formatRelayStageAnnouncement,
  parseStepWindowBounds,
  validateHandoffRelayProps,
  type HandoffRelayProps,
} from "./index.tsx";

const T14_RELAY_FIXTURE: HandoffRelayProps = {
  title: "T-14 handoff relay",
  lanes: T14_LANES,
  steps: T14_STEPS,
  handoffs: T14_HANDOFFS,
  decision: T14_DECISION,
  stepIntervalMs: 80,
};

const ALT_RELAY_FIXTURE: HandoffRelayProps = {
  title: "W-9 handoff relay",
  lanes: [
    { id: "analyst", label: "Analyst" },
    { id: "operator", label: "Operator" },
  ],
  steps: [
    {
      id: "A1",
      laneId: "analyst",
      label: "audit",
      window: "7:01–7:06",
      status: "done",
    },
    {
      id: "O1",
      laneId: "operator",
      label: "stage",
      window: "7:07–7:12",
      status: "done",
    },
  ],
  handoffs: [{ fromStepId: "A1", toStepId: "O1", kind: "handoff" }],
  decision: {
    id: "publish-w9",
    action: "Publish W-9",
    file: "schedule.json",
    at: "7:12",
    status: "waiting",
  },
  stepIntervalMs: 80,
};

const UNBROKEN_TIME_TOKEN =
  "20261224T065800Z_unbroken_checkpoint_timestamp_00000000000000001";

interface StageHistoryEntry {
  kind: string;
  at: string | undefined;
  revealed: number;
  total: number;
}

interface PlayRevealMeasurement {
  revealed: number;
  kind: string | null;
  time: string | null;
  headingInViewport: boolean;
  focusInRevealedStage: boolean;
  focusUnchanged: boolean;
  playFocused: boolean;
}

interface HandoffRelayFixtureApi {
  renderRelay: (next: HandoffRelayProps) => void;
  updateRelay: (next: HandoffRelayProps) => void;
  clearHistory: () => void;
  stageHistory: StageHistoryEntry[];
  isStageHeadingInViewport: (stageEl: HTMLElement) => boolean;
  startRevealCapture: () => void;
  stopRevealCapture: () => void;
  revealMeasurements: PlayRevealMeasurement[];
}

declare global {
  interface Window {
    __handoffRelayFixture: HandoffRelayFixtureApi;
  }
}

async function waitForFocusRing(
  page: Page,
  selector: string,
  unfocusedShadow: string,
): Promise<void> {
  await page.waitForFunction(
    ({ sel, shadow }: { sel: string; shadow: string }) => {
      const el = document.querySelector<HTMLButtonElement>(sel);
      return Boolean(
        el &&
          document.activeElement === el &&
          el.matches(":focus-visible") &&
          getComputedStyle(el).boxShadow !== shadow,
      );
    },
    { sel: selector, shadow: unfocusedShadow },
  );
}

async function expectPlayButtonName(
  page: Page,
  active: "Play" | "Pause" | "Replay" | "Show all",
): Promise<void> {
  for (const name of ["Play", "Pause", "Replay", "Show all"] as const) {
    expect(
      await page.getByRole("button", { name, exact: true }).count(),
    ).toBe(name === active ? 1 : 0);
  }
}

describe("handoff-relay pure helpers", () => {
  test("parses window bounds, builds T-14 chronological stages, formats announcements, and validates props", () => {
    expect(parseStepWindowBounds("6:02–6:11")).toEqual({
      start: "6:02",
      end: "6:11",
    });
    expect(parseStepWindowBounds("7:05")).toEqual({
      start: "7:05",
      end: "7:05",
    });
    expect(parseStepWindowBounds("   ")).toEqual({});

    expect(clampRevealedCount(0, 6)).toBe(1);
    expect(clampRevealedCount(12, 6)).toBe(6);
    expect(clampRevealedCount(Number.NaN, 6)).toBe(1);
    expect(formatRelayProgress(3, 6)).toBe("Stage 3 of 6");

    const stages = buildHandoffRelayStages(T14_RELAY_FIXTURE);
    expect(stages).toHaveLength(6);
    expect(stages.map((s) => [s.kind, s.at])).toEqual([
      ["brief", "6:02"],
      ["handoff", "6:11"],
      ["handoff", "6:31"],
      ["send-back", "6:40"],
      ["handoff", "6:52"],
      ["decision", "6:58"],
    ]);

    const sendBackStage = stages[3];
    expect(sendBackStage?.kind).toBe("send-back");
    if (sendBackStage && sendBackStage.kind === "send-back") {
      expect(sendBackStage.handoff.reason).toBe(
        "label still overlaps at 390 px",
      );
      expect(formatRelayStageAnnouncement(sendBackStage, 4, 6)).toBe(
        "Stage 4 of 6: Send-back V1 → B2 (Reviewer to Builder) at 6:40 — label still overlaps at 390 px.",
      );
      expect(
        formatRelayStageAnnouncement(sendBackStage, 4, 6, "reduced-motion"),
      ).not.toContain("showing all");
    }

    const decisionStage = stages[5];
    expect(decisionStage?.kind).toBe("decision");
    if (decisionStage && decisionStage.kind === "decision") {
      expect(decisionStage.statusLabel).toBe("Waiting on you");
      expect(decisionStage.decision.action).toBe("Merge T-14");
      expect(formatRelayStageAnnouncement(decisionStage, 6, 6)).toBe(
        "Stage 6 of 6: Waiting on you — Merge T-14 · map.js at 6:58.",
      );
      expect(
        formatRelayStageAnnouncement(decisionStage, 6, 6, "reduced-motion"),
      ).toContain("Reduced motion active: showing all 6 stages");
    }

    expect(() => validateHandoffRelayProps(T14_RELAY_FIXTURE)).not.toThrow();
    expect(() =>
      validateHandoffRelayProps({ ...T14_RELAY_FIXTURE, stepIntervalMs: 0 }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRelayProps({
        ...T14_RELAY_FIXTURE,
        stepIntervalMs: Number.NaN,
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRelayProps({
        ...T14_RELAY_FIXTURE,
        steps: [{ ...T14_STEPS[0]!, laneId: "missing" }],
      }),
    ).toThrow(TypeError);
  });

  test("rejects duplicate resolved handoff IDs after trimming before render and reads only own dropped entries", () => {
    const duplicateExplicit: HandoffRelayProps = {
      ...T14_RELAY_FIXTURE,
      handoffs: [
        { id: "h1", fromStepId: "R1", toStepId: "B1", kind: "handoff" },
        { id: " h1 ", fromStepId: "B1", toStepId: "V1", kind: "handoff" },
      ],
    };
    expect(() => validateHandoffRelayProps(duplicateExplicit)).toThrow(
      TypeError,
    );
    expect(() => buildHandoffRelayStages(duplicateExplicit)).toThrow(TypeError);
    expect(() =>
      renderToStaticMarkup(React.createElement(HandoffRelay, duplicateExplicit)),
    ).toThrow(TypeError);

    const duplicateImplicit: HandoffRelayProps = {
      ...T14_RELAY_FIXTURE,
      handoffs: [
        { fromStepId: "R1", toStepId: "B1", kind: "handoff" },
        {
          id: ' ["R1","B1"] ',
          fromStepId: "B1",
          toStepId: "V1",
          kind: "handoff",
        },
      ],
    };
    expect(() => validateHandoffRelayProps(duplicateImplicit)).toThrow(
      TypeError,
    );
    expect(() =>
      renderToStaticMarkup(React.createElement(HandoffRelay, duplicateImplicit)),
    ).toThrow(TypeError);

    const protoKeyEmptyMap: HandoffRelayProps = {
      ...T14_RELAY_FIXTURE,
      handoffs: [
        { id: "toString", fromStepId: "R1", toStepId: "B1", kind: "handoff" },
      ],
      droppedByHandoffId: {},
      reducedMotion: true,
    };
    const protoStages = buildHandoffRelayStages(protoKeyEmptyMap);
    const protoHandoffStage = protoStages[1];
    expect(protoHandoffStage?.kind).toBe("handoff");
    if (protoHandoffStage && protoHandoffStage.kind === "handoff") {
      expect(protoHandoffStage.dropped).toBeUndefined();
    }

    const ownProtoEntry: HandoffRelayProps = {
      ...protoKeyEmptyMap,
      droppedByHandoffId: { toString: ["Own dropped draft"] },
    };
    const ownStages = buildHandoffRelayStages(ownProtoEntry);
    const ownHandoffStage = ownStages[1];
    if (ownHandoffStage && ownHandoffStage.kind === "handoff") {
      expect(ownHandoffStage.dropped).toEqual(["Own dropped draft"]);
    }
  });

  test("renders initial brief only by default and reveals all stages at once under reducedMotion", () => {
    const initialHtml = renderToStaticMarkup(
      React.createElement(HandoffRelay, {
        ...T14_RELAY_FIXTURE,
        reducedMotion: false,
      }),
    );
    expect(initialHtml).toContain('data-piece="handoff-relay"');
    expect(initialHtml).toContain("Initial brief");
    expect(initialHtml).toContain("6:02");
    expect(initialHtml).toContain("Stage 1 of 6");
    expect(initialHtml).not.toContain("aria-pressed");
    expect(initialHtml).not.toContain('data-piece="agent-handoff"');
    expect(initialHtml).not.toContain("Waiting on you");
    expect(initialHtml).not.toContain("Merge T-14");

    const reducedHtml = renderToStaticMarkup(
      React.createElement(HandoffRelay, {
        ...T14_RELAY_FIXTURE,
        reducedMotion: true,
      }),
    );
    expect(reducedHtml.match(/data-piece="agent-handoff"/g)?.length).toBe(4);
    expect(reducedHtml).not.toContain("aria-pressed");
    expect(reducedHtml).toContain("6:02");
    expect(reducedHtml).toContain("6:11");
    expect(reducedHtml).toContain("6:31");
    expect(reducedHtml).toContain("6:40");
    expect(reducedHtml).toContain("label still overlaps at 390 px");
    expect(reducedHtml).toContain("6:52");
    expect(reducedHtml).toContain("Waiting on you");
    expect(reducedHtml).toContain("Merge T-14");
    expect(reducedHtml).toContain("6:58");
    expect(reducedHtml).toContain("Stage 6 of 6");
    expect(reducedHtml).not.toContain("Approve");
    expect(reducedHtml).toContain(
      'aria-label="Replay decision: Waiting on you — Merge T-14 · map.js"',
    );

    const approvedHtml = renderToStaticMarkup(
      React.createElement(HandoffRelay, {
        ...T14_RELAY_FIXTURE,
        decision: { ...T14_DECISION, approved: true },
        reducedMotion: true,
      }),
    );
    expect(approvedHtml).toContain(
      'aria-label="Replay decision: Approved — Merge T-14 · map.js"',
    );
    expect(approvedHtml).not.toContain('aria-label="Approved"');
  });
});

describe("handoff-relay browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const [built, harnessAssets] = await Promise.all([
      buildPieceFixture({
        name: "handoff-relay",
        title: "HandoffRelay interaction fixture",
        pieceDir: import.meta.dir,
        beforeId: "before-relay",
        beforeLabel: "Before relay",
        hostId: "relay-host",
        afterId: "after-relay",
        afterLabel: "After relay",
        harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  HandoffRelay,
  type HandoffRelayProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: HandoffRelayProps = ${JSON.stringify(T14_RELAY_FIXTURE)};
const host = document.getElementById("relay-host")!;
const root = createRoot(host);
let version = 0;
const stageHistory: Array<{ kind: string; at: string | undefined; revealed: number; total: number }> = [];
const revealMeasurements: Array<{
  revealed: number;
  kind: string | null;
  time: string | null;
  headingInViewport: boolean;
  focusInRevealedStage: boolean;
  focusUnchanged: boolean;
  playFocused: boolean;
}> = [];
let activeObserver: MutationObserver | null = null;

function inViewport(rect: DOMRect): boolean {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= window.innerHeight &&
    rect.right <= window.innerWidth
  );
}

function isStageHeadingInViewport(stageEl: HTMLElement): boolean {
  const kind = stageEl.getAttribute("data-stage-kind");
  const targets =
    kind === "decision"
      ? [stageEl.querySelector<HTMLElement>('[data-slot="handoff-relay-decision-header"]')]
      : kind === "handoff" || kind === "send-back"
        ? [
            stageEl.querySelector<HTMLElement>('[data-slot="handoff-relay-handoff-meta"]'),
            stageEl.querySelector<HTMLElement>("button[data-agent-handoff-trigger]"),
          ]
        : [stageEl.querySelector<HTMLElement>('[data-slot="handoff-relay-brief"]')];
  return targets.every((el) => {
    const rect = el?.getBoundingClientRect();
    return Boolean(rect && inViewport(rect));
  });
}

function stopRevealCapture() {
  activeObserver?.disconnect();
  activeObserver = null;
}

function startRevealCapture() {
  stopRevealCapture();
  revealMeasurements.length = 0;
  const stageList = document.querySelector<HTMLElement>(
    '[data-slot="handoff-relay-stages"]',
  );
  const playBtn = document.querySelector<HTMLButtonElement>(
    "button[data-handoff-relay-play]",
  );
  if (!stageList || !playBtn) return;

  let focusAfterStart: Element | null = document.activeElement;
  playBtn.addEventListener(
    "click",
    () => {
      focusAfterStart = document.activeElement;
    },
    { once: true },
  );

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of Array.from(mutation.addedNodes)) {
        if (
          !(node instanceof HTMLElement) ||
          !node.matches('[data-slot="handoff-relay-stage"]')
        ) {
          continue;
        }
        const stageEl = node;
        const stageIndex = Number(stageEl.getAttribute("data-stage-index"));
        requestAnimationFrame(() => {
          revealMeasurements.push({
            revealed: stageIndex + 1,
            kind: stageEl.getAttribute("data-stage-kind"),
            time:
              stageEl
                .querySelector('[data-slot="handoff-relay-stage-time"]')
                ?.textContent?.trim() ?? null,
            headingInViewport: isStageHeadingInViewport(stageEl),
            focusInRevealedStage: stageEl.contains(document.activeElement),
            focusUnchanged: document.activeElement === focusAfterStart,
            playFocused: document.activeElement === playBtn,
          });
        });
      }
    }
  });
  observer.observe(stageList, { childList: true });
  activeObserver = observer;
}

function clearHistory() {
  stageHistory.length = 0;
}

function mountOrUpdate(spec: HandoffRelayProps, remount: boolean) {
  if (remount) {
    version += 1;
    stopRevealCapture();
    clearHistory();
  }
  flushSync(() => {
    root.render(
      <HandoffRelay
        key={version}
        {...spec}
        onStageChange={(stage, revealed, total) => {
          stageHistory.push({ kind: stage.kind, at: stage.at, revealed, total });
        }}
      />,
    );
  });
}

function renderRelay(spec: HandoffRelayProps) {
  mountOrUpdate(spec, true);
}

function updateRelay(spec: HandoffRelayProps) {
  mountOrUpdate(spec, false);
}

renderRelay(DEFAULT_SPEC);
(window as unknown as {
  __handoffRelayFixture: {
    renderRelay: typeof renderRelay;
    updateRelay: typeof updateRelay;
    clearHistory: typeof clearHistory;
    stageHistory: typeof stageHistory;
    isStageHeadingInViewport: typeof isStageHeadingInViewport;
    startRevealCapture: typeof startRevealCapture;
    stopRevealCapture: typeof stopRevealCapture;
    revealMeasurements: typeof revealMeasurements;
  };
}).__handoffRelayFixture = {
  renderRelay,
  updateRelay,
  clearHistory,
  stageHistory,
  isStageHeadingInViewport,
  startRevealCapture,
  stopRevealCapture,
  revealMeasurements,
};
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

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `steps and plays through T-14 handoffs with Space focus, announcements, 44px controls, and fit (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>(
              '[data-piece="handoff-relay"]',
            )!;
            const cardStyle = getComputedStyle(card);
            const playBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-play]",
            )!;
            const stepBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-step]",
            )!;
            const resetBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-reset]",
            )!;
            const controlRects = [playBtn, stepBtn, resetBtn].map((btn) => {
              const r = btn.getBoundingClientRect();
              return {
                slot: btn.getAttribute("data-slot"),
                text: btn.textContent?.trim(),
                width: r.width,
                height: r.height,
                left: r.left,
                right: r.right,
                bottom: r.bottom,
              };
            });
            const briefEl = document.querySelector<HTMLElement>(
              '[data-slot="handoff-relay-brief"]',
            )!;
            return {
              cardSlot: card.getAttribute("data-slot"),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              controlRects,
              playUnfocusedShadow: getComputedStyle(playBtn).boxShadow,
              stepUnfocusedShadow: getComputedStyle(stepBtn).boxShadow,
              resetUnfocusedShadow: getComputedStyle(resetBtn).boxShadow,
              playAriaPressed: playBtn.getAttribute("aria-pressed"),
              resetAriaDisabled: resetBtn.getAttribute("aria-disabled"),
              stageCount: document.querySelectorAll(
                '[data-slot="handoff-relay-stage"]',
              ).length,
              handoffCount: document.querySelectorAll(
                '[data-piece="agent-handoff"]',
              ).length,
              hasDecision:
                document.querySelector('[data-slot="handoff-relay-decision"]') !==
                null,
              briefTime: briefEl
                .querySelector('[data-slot="handoff-relay-stage-time"]')
                ?.textContent?.trim(),
              briefStep: briefEl
                .querySelector('[data-slot="handoff-relay-brief-step"]')
                ?.textContent?.trim(),
              briefLane: briefEl
                .querySelector('[data-slot="handoff-relay-brief-lane"]')
                ?.textContent?.trim(),
              briefBottom: briefEl.getBoundingClientRect().bottom,
              progress: document
                .querySelector('[data-slot="handoff-relay-progress"]')
                ?.textContent?.trim(),
              announcement: document
                .querySelector('[data-slot="handoff-relay-announcement"]')
                ?.textContent?.trim(),
              announcementLive: document
                .querySelector('[data-slot="handoff-relay-announcement"]')
                ?.getAttribute("aria-live"),
              storageCount: localStorage.length + sessionStorage.length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.cardSlot).toBe("card");
          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.controlRects.map((c) => c.text)).toEqual([
            "Play",
            "Step",
            "Reset",
          ]);
          for (const ctrl of initial.controlRects) {
            expect(ctrl.slot).toBe("button");
            expect(ctrl.width).toBeGreaterThanOrEqual(44);
            expect(ctrl.height).toBeGreaterThanOrEqual(44);
            expect(ctrl.left).toBeGreaterThanOrEqual(0);
            expect(ctrl.right).toBeLessThanOrEqual(viewport.width + 1);
            expect(ctrl.bottom).toBeLessThanOrEqual(viewport.height);
          }
          expect(initial.playAriaPressed).toBeNull();
          expect(initial.resetAriaDisabled).toBe("true");
          await expectPlayButtonName(page, "Play");
          expect(initial.stageCount).toBe(1);
          expect(initial.handoffCount).toBe(0);
          expect(initial.hasDecision).toBe(false);
          expect(initial.briefTime).toBe("6:02");
          expect(initial.briefStep).toBe("R1");
          expect(initial.briefLane).toBe("Researcher · research");
          expect(initial.briefBottom).toBeLessThanOrEqual(viewport.height);
          expect(initial.progress).toBe("Stage 1 of 6");
          expect(initial.announcementLive).toBe("polite");
          expect(initial.announcement).toContain("Stage 1 of 6");
          expect(initial.announcement).toContain("6:02");
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);

          // Step through all 5 remaining stages: 6:11 -> 6:31 -> 6:40 (send-back) -> 6:52 -> 6:58 (Waiting on you)
          if (!viewport.hasTouch) {
            await page.locator("#before-relay").focus();
            await page.keyboard.press("Tab");
            await waitForFocusRing(
              page,
              "button[data-handoff-relay-play]",
              initial.playUnfocusedShadow,
            );
            await page.keyboard.press("Tab");
            await waitForFocusRing(
              page,
              "button[data-handoff-relay-step]",
              initial.stepUnfocusedShadow,
            );
          }

          const expectedTimes = ["6:11", "6:31", "6:40", "6:52", "6:58"];
          for (let i = 0; i < expectedTimes.length; i += 1) {
            const expectedCount = i + 2;
            const expectedTime = expectedTimes[i]!;
            if (viewport.hasTouch) {
              await activateControl(
                page.getByRole("button", { name: "Step", exact: true }),
                true,
              );
            } else {
              await page.keyboard.press("Space");
            }
            await page.waitForFunction(
              (n: number) =>
                document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length === n,
              expectedCount,
            );
            await page.evaluate(
              () =>
                new Promise<void>((resolveFrame) => {
                  requestAnimationFrame(() => resolveFrame());
                }),
            );

            // Measure revealed stage heading directly in DOM before any scrolling locator action
            const stepSnapshot = await page.evaluate(() => {
              const stages = Array.from(
                document.querySelectorAll<HTMLElement>(
                  '[data-slot="handoff-relay-stage"]',
                ),
              );
              const last = stages[stages.length - 1]!;
              const stepBtn = document.querySelector<HTMLButtonElement>(
                "button[data-handoff-relay-step]",
              );
              return {
                kind: last.getAttribute("data-stage-kind"),
                time: last
                  .querySelector('[data-slot="handoff-relay-stage-time"]')
                  ?.textContent?.trim(),
                headingInViewport:
                  window.__handoffRelayFixture.isStageHeadingInViewport(last),
                focusInRevealedStage: last.contains(document.activeElement),
                stepStillFocused: document.activeElement === stepBtn,
                focusStayedOffStage:
                  document.activeElement === stepBtn ||
                  document.activeElement === document.body,
                progress: document
                  .querySelector('[data-slot="handoff-relay-progress"]')
                  ?.textContent?.trim(),
                announcement: document
                  .querySelector('[data-slot="handoff-relay-announcement"]')
                  ?.textContent?.trim(),
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
              };
            });

            expect({
              stage: expectedCount,
              time: stepSnapshot.time,
              headingInViewport: stepSnapshot.headingInViewport,
            }).toEqual({
              stage: expectedCount,
              time: expectedTime,
              headingInViewport: true,
            });
            expect(stepSnapshot.focusInRevealedStage).toBe(false);
            if (!viewport.hasTouch) {
              expect(stepSnapshot.stepStillFocused).toBe(true);
            } else {
              expect(stepSnapshot.focusStayedOffStage).toBe(true);
            }
            expect(stepSnapshot.progress).toBe(`Stage ${expectedCount} of 6`);
            expect(stepSnapshot.announcement).toContain(
              `Stage ${expectedCount} of 6`,
            );
            expect(stepSnapshot.announcement).toContain(expectedTime);
            expect(stepSnapshot.overflow).toBe(false);

            if (expectedTime === "6:40") {
              expect(stepSnapshot.kind).toBe("send-back");
              expect(stepSnapshot.announcement).toContain(
                "label still overlaps at 390 px",
              );
              const carriedText = await page.evaluate(() =>
                document
                  .querySelector('[data-slot="agent-handoff-carried-value"]')
                  ?.textContent?.trim(),
              );
              expect(carriedText).toBe("‘label still overlaps at 390 px’");
            }
          }

          const afterStepping = await page.evaluate((stepShadow: string) => {
            const playBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-play]",
            )!;
            const stepBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-step]",
            )!;
            const decision = document.querySelector<HTMLElement>(
              '[data-slot="handoff-relay-decision"]',
            )!;
            const allButtons = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                '[data-piece="handoff-relay"] button',
              ),
            ).map((btn) => {
              const r = btn.getBoundingClientRect();
              return {
                width: r.width,
                height: r.height,
                left: r.left,
                right: r.right,
              };
            });
            const stageTimes = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="handoff-relay-stage"] [data-slot="handoff-relay-stage-time"]',
              ),
            ).map((el) => el.textContent?.trim());
            const routes = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="agent-handoff-route"]',
              ),
            ).map((el) => el.textContent?.trim());
            return {
              stageTimes,
              routes,
              handoffPieceCount: document.querySelectorAll(
                '[data-piece="agent-handoff"]',
              ).length,
              decisionStatus: decision
                .querySelector('[data-slot="handoff-relay-decision-status"]')
                ?.textContent?.trim(),
              decisionAction: decision
                .querySelector('[data-slot="handoff-relay-decision-action"]')
                ?.textContent?.trim(),
              decisionFile: decision
                .querySelector('[data-slot="handoff-relay-decision-file"]')
                ?.textContent?.trim(),
              decisionTime: decision
                .querySelector('[data-slot="handoff-relay-stage-time"]')
                ?.textContent?.trim(),
              decisionAriaLabel: decision.getAttribute("aria-label"),
              decisionButtonCount: decision.querySelectorAll("button").length,
              playAriaPressed: playBtn.getAttribute("aria-pressed"),
              stepAriaDisabled: stepBtn.getAttribute("aria-disabled"),
              stepStillFocused: document.activeElement === stepBtn,
              stepFocusVisible: stepBtn.matches(":focus-visible"),
              stepFocusShadowChanged:
                getComputedStyle(stepBtn).boxShadow !== stepShadow,
              allButtons,
              storageCount: localStorage.length + sessionStorage.length,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          }, initial.stepUnfocusedShadow);

          expect(afterStepping.stageTimes).toEqual([
            "6:02",
            "6:11",
            "6:31",
            "6:40",
            "6:52",
            "6:58",
          ]);
          expect(afterStepping.routes).toEqual([
            "R1 → B1",
            "B1 → V1",
            "V1 → B2",
            "B2 → V2",
          ]);
          expect(afterStepping.handoffPieceCount).toBe(4);
          expect(afterStepping.decisionStatus).toBe("Waiting on you");
          expect(afterStepping.decisionAction).toBe("Merge T-14");
          expect(afterStepping.decisionFile).toBe("map.js");
          expect(afterStepping.decisionTime).toBe("6:58");
          expect(afterStepping.decisionAriaLabel).toBe(
            "Replay decision: Waiting on you — Merge T-14 · map.js",
          );
          expect(
            await page
              .getByRole("region", {
                name: "Replay decision: Waiting on you — Merge T-14 · map.js",
                exact: true,
              })
              .count(),
          ).toBe(1);
          expect(afterStepping.decisionButtonCount).toBe(0);
          expect(afterStepping.playAriaPressed).toBeNull();
          expect(afterStepping.stepAriaDisabled).toBe("true");
          expect(afterStepping.storageCount).toBe(0);
          expect(afterStepping.overflow).toBe(false);
          await expectPlayButtonName(page, "Replay");
          for (const btn of afterStepping.allButtons) {
            expect(btn.width).toBeGreaterThanOrEqual(44);
            expect(btn.height).toBeGreaterThanOrEqual(44);
            expect(btn.left).toBeGreaterThanOrEqual(0);
            expect(btn.right).toBeLessThanOrEqual(viewport.width + 1);
          }
          if (!viewport.hasTouch) {
            expect(afterStepping.stepStillFocused).toBe(true);
            expect(afterStepping.stepFocusVisible).toBe(true);
            expect(afterStepping.stepFocusShadowChanged).toBe(true);
            // Repeating Space on soft-disabled Step is a no-op and preserves focus
            await page.keyboard.press("Space");
            expect(
              await page.evaluate(
                () =>
                  document.activeElement ===
                    document.querySelector("button[data-handoff-relay-step]") &&
                  document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                    .length === 6,
              ),
            ).toBe(true);
          }

          // Reset to initial brief, then Play through all stages in order to Waiting on you
          if (viewport.hasTouch) {
            await activateControl(
              page.locator("button[data-handoff-relay-reset]"),
              true,
            );
          } else {
            await page.keyboard.press("Tab");
            await waitForFocusRing(
              page,
              "button[data-handoff-relay-reset]",
              initial.resetUnfocusedShadow,
            );
            await page.keyboard.press("Space");
          }

          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                .length === 1,
          );
          const afterReset = await page.evaluate((resetShadow: string) => {
            const resetBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-reset]",
            )!;
            return {
              announcement: document
                .querySelector('[data-slot="handoff-relay-announcement"]')
                ?.textContent?.trim(),
              resetAriaDisabled: resetBtn.getAttribute("aria-disabled"),
              resetFocused: document.activeElement === resetBtn,
              resetFocusVisible: resetBtn.matches(":focus-visible"),
              resetShadowChanged:
                getComputedStyle(resetBtn).boxShadow !== resetShadow,
            };
          }, initial.resetUnfocusedShadow);

          expect(afterReset.announcement).toContain("Reset to Stage 1 of 6");
          expect(afterReset.resetAriaDisabled).toBe("true");
          await expectPlayButtonName(page, "Play");
          expect(
            await page
              .getByRole("button", { name: "Play", exact: true })
              .getAttribute("aria-pressed"),
          ).toBeNull();
          if (!viewport.hasTouch) {
            expect(afterReset.resetFocused).toBe(true);
            expect(afterReset.resetFocusVisible).toBe(true);
            expect(afterReset.resetShadowChanged).toBe(true);
          }

          // Activate Play and verify full automatic playback ends at Waiting on you
          await page.evaluate(() => {
            window.__handoffRelayFixture.clearHistory();
            window.__handoffRelayFixture.startRevealCapture();
          });

          if (viewport.hasTouch) {
            await activateControl(
              page.getByRole("button", { name: "Play", exact: true }),
              true,
            );
          } else {
            await page.keyboard.press("Shift+Tab");
            await page.keyboard.press("Shift+Tab");
            await waitForFocusRing(
              page,
              "button[data-handoff-relay-play]",
              initial.playUnfocusedShadow,
            );
            await page.keyboard.press("Space");
          }

          await page.waitForFunction(
            () => {
              const playBtn = document.querySelector<HTMLButtonElement>(
                "button[data-handoff-relay-play]",
              );
              return (
                document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length === 6 &&
                window.__handoffRelayFixture.revealMeasurements.length === 5 &&
                playBtn?.getAttribute("aria-pressed") === null &&
                playBtn?.textContent?.trim() === "Replay"
              );
            },
            undefined,
            { timeout: 10_000 },
          );

          // Measure Play stage visibility directly before any scrolling locator action
          const afterPlayback = await page.evaluate((playShadow: string) => {
            const playBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-play]",
            )!;
            window.__handoffRelayFixture.stopRevealCapture();
            return {
              playedStages: [...window.__handoffRelayFixture.stageHistory],
              playReveals: [...window.__handoffRelayFixture.revealMeasurements],
              playAriaPressed: playBtn.getAttribute("aria-pressed"),
              stageTimes: Array.from(
                document.querySelectorAll<HTMLElement>(
                  '[data-slot="handoff-relay-stage"] [data-slot="handoff-relay-stage-time"]',
                ),
              ).map((el) => el.textContent?.trim()),
              announcement: document
                .querySelector('[data-slot="handoff-relay-announcement"]')
                ?.textContent?.trim(),
              playFocused: document.activeElement === playBtn,
              playFocusVisible: playBtn.matches(":focus-visible"),
              playShadowChanged:
                getComputedStyle(playBtn).boxShadow !== playShadow,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          }, initial.playUnfocusedShadow);

          expect(afterPlayback.playedStages).toEqual([
            { kind: "handoff", at: "6:11", revealed: 2, total: 6 },
            { kind: "handoff", at: "6:31", revealed: 3, total: 6 },
            { kind: "send-back", at: "6:40", revealed: 4, total: 6 },
            { kind: "handoff", at: "6:52", revealed: 5, total: 6 },
            { kind: "decision", at: "6:58", revealed: 6, total: 6 },
          ]);
          expect(
            afterPlayback.playReveals.map((r) => [r.revealed, r.kind, r.time]),
          ).toEqual([
            [2, "handoff", "6:11"],
            [3, "handoff", "6:31"],
            [4, "send-back", "6:40"],
            [5, "handoff", "6:52"],
            [6, "decision", "6:58"],
          ]);
          for (const reveal of afterPlayback.playReveals) {
            expect(reveal).toMatchObject({
              headingInViewport: true,
              focusInRevealedStage: false,
              focusUnchanged: true,
              ...(viewport.hasTouch ? {} : { playFocused: true }),
            });
          }
          expect(afterPlayback.playAriaPressed).toBeNull();
          expect(afterPlayback.stageTimes).toEqual([
            "6:02",
            "6:11",
            "6:31",
            "6:40",
            "6:52",
            "6:58",
          ]);
          expect(afterPlayback.announcement).toContain("Waiting on you");
          expect(afterPlayback.announcement).toContain("Merge T-14");
          expect(afterPlayback.announcement).toContain("6:58");
          expect(afterPlayback.overflow).toBe(false);
          await expectPlayButtonName(page, "Replay");
          if (!viewport.hasTouch) {
            expect(afterPlayback.playFocused).toBe(true);
            expect(afterPlayback.playFocusVisible).toBe(true);
            expect(afterPlayback.playShadowChanged).toBe(true);
          }

          // Pause mid-playback with slower interval to test Play -> Pause -> Play by accessible name
          await page.evaluate(
            (spec: HandoffRelayProps) => {
              window.__handoffRelayFixture.renderRelay(spec);
            },
            { ...T14_RELAY_FIXTURE, stepIntervalMs: 500 },
          );

          await expectPlayButtonName(page, "Play");
          expect(
            await page
              .getByRole("button", { name: "Play", exact: true })
              .getAttribute("aria-pressed"),
          ).toBeNull();

          if (viewport.hasTouch) {
            await activateControl(
              page.getByRole("button", { name: "Play", exact: true }),
              true,
            );
          } else {
            await page.locator("#before-relay").focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Space");
          }

          await page.waitForFunction(
            () =>
              document
                .querySelector("button[data-handoff-relay-play]")
                ?.textContent?.trim() === "Pause",
          );
          await expectPlayButtonName(page, "Pause");
          expect(
            await page
              .getByRole("button", { name: "Pause", exact: true })
              .getAttribute("aria-pressed"),
          ).toBeNull();

          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                .length >= 2,
          );

          if (viewport.hasTouch) {
            await activateControl(
              page.getByRole("button", { name: "Pause", exact: true }),
              true,
            );
          } else {
            await page.keyboard.press("Space");
          }

          const pausedState = await page.evaluate(() => ({
            count: document.querySelectorAll('[data-slot="handoff-relay-stage"]')
              .length,
            pressed: document
              .querySelector("button[data-handoff-relay-play]")
              ?.getAttribute("aria-pressed"),
            announcement: document
              .querySelector('[data-slot="handoff-relay-announcement"]')
              ?.textContent?.trim(),
          }));

          expect(pausedState.count).toBeGreaterThanOrEqual(2);
          expect(pausedState.count).toBeLessThan(6);
          expect(pausedState.pressed).toBeNull();
          expect(pausedState.announcement).toContain("Paused at Stage");
          await expectPlayButtonName(page, "Play");

          await page.waitForTimeout(650);
          expect(
            await page.evaluate(
              () =>
                document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length,
            ),
          ).toBe(pausedState.count);

          // Replay restarts from stage 1 and switches accessible name from Replay to Pause
          await page.evaluate(
            (spec: HandoffRelayProps) => {
              window.__handoffRelayFixture.renderRelay(spec);
            },
            {
              ...T14_RELAY_FIXTURE,
              defaultRevealedCount: 6,
              stepIntervalMs: 500,
            },
          );

          await expectPlayButtonName(page, "Replay");
          expect(
            await page
              .getByRole("button", { name: "Replay", exact: true })
              .getAttribute("aria-pressed"),
          ).toBeNull();

          if (viewport.hasTouch) {
            await activateControl(
              page.getByRole("button", { name: "Replay", exact: true }),
              true,
            );
          } else {
            await page.locator("#before-relay").focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Space");
          }

          await page.waitForFunction(
            () =>
              document
                .querySelector("button[data-handoff-relay-play]")
                ?.textContent?.trim() === "Pause",
          );
          const afterReplayStart = await page.evaluate(() => ({
            firstStage: window.__handoffRelayFixture.stageHistory[0],
            stageCount: document.querySelectorAll(
              '[data-slot="handoff-relay-stage"]',
            ).length,
            pressed: document
              .querySelector("button[data-handoff-relay-play]")
              ?.getAttribute("aria-pressed"),
          }));
          expect(afterReplayStart.firstStage).toEqual({
            kind: "brief",
            at: "6:02",
            revealed: 1,
            total: 6,
          });
          expect(afterReplayStart.stageCount).toBeLessThan(6);
          expect(afterReplayStart.pressed).toBeNull();
          await expectPlayButtonName(page, "Pause");

          // Props-driven reusability check
          const swappedText = await page.evaluate((alt: HandoffRelayProps) => {
            window.__handoffRelayFixture.renderRelay({
              ...alt,
              reducedMotion: true,
            });
            return document.getElementById("relay-host")?.textContent ?? "";
          }, ALT_RELAY_FIXTURE);

          expect(swappedText).toContain("W-9 handoff relay");
          expect(swappedText).toContain("Analyst");
          expect(swappedText).toContain("Operator");
          expect(swappedText).toContain("Publish W-9");
          expect(swappedText).toContain("7:12");
          expect(swappedText).not.toContain("T-14");
          expect(swappedText).not.toContain("map.js");
          expect(swappedText).not.toContain("6:02");
        });
      },
      25_000,
    );

    test(
      `reveals all stages at once under prefers-reduced-motion: reduce (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          expect(
            await page.evaluate(
              () =>
                document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length,
            ),
          ).toBe(1);

          // Dynamic transition to reduced motion reveals all stages immediately
          await page.emulateMedia({ reducedMotion: "reduce" });
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                .length === 6,
          );

          // Cold initial load with reduced motion already enabled reveals all stages immediately
          await page.reload({ waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.fixtureReady === "yes",
          );

          const reducedInitial = await page.evaluate(() => {
            const playBtn = document.querySelector<HTMLButtonElement>(
              "button[data-handoff-relay-play]",
            )!;
            const stageTimes = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="handoff-relay-stage"] [data-slot="handoff-relay-stage-time"]',
              ),
            ).map((el) => el.textContent?.trim());
            const allButtons = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                '[data-piece="handoff-relay"] button',
              ),
            ).map((btn) => {
              const r = btn.getBoundingClientRect();
              return { width: r.width, height: r.height };
            });
            return {
              stageTimes,
              carriedText: document
                .querySelector('[data-slot="agent-handoff-carried-value"]')
                ?.textContent?.trim(),
              decisionStatus: document
                .querySelector('[data-slot="handoff-relay-decision-status"]')
                ?.textContent?.trim(),
              decisionAction: document
                .querySelector('[data-slot="handoff-relay-decision-action"]')
                ?.textContent?.trim(),
              playLabel: playBtn.textContent?.trim(),
              playAriaPressed: playBtn.getAttribute("aria-pressed"),
              playAriaDisabled: playBtn.getAttribute("aria-disabled"),
              announcement: document
                .querySelector('[data-slot="handoff-relay-announcement"]')
                ?.textContent?.trim(),
              allButtons,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(reducedInitial.stageTimes).toEqual([
            "6:02",
            "6:11",
            "6:31",
            "6:40",
            "6:52",
            "6:58",
          ]);
          expect(reducedInitial.carriedText).toBe(
            "‘label still overlaps at 390 px’",
          );
          expect(reducedInitial.decisionStatus).toBe("Waiting on you");
          expect(reducedInitial.decisionAction).toBe("Merge T-14");
          expect(reducedInitial.playLabel).toBe("Show all");
          expect(reducedInitial.playAriaPressed).toBeNull();
          expect(reducedInitial.playAriaDisabled).toBe("true");
          await expectPlayButtonName(page, "Show all");
          expect(reducedInitial.announcement).toContain(
            "Reduced motion active: showing all 6 stages",
          );
          expect(reducedInitial.overflow).toBe(false);
          for (const btn of reducedInitial.allButtons) {
            expect(btn.width).toBeGreaterThanOrEqual(44);
            expect(btn.height).toBeGreaterThanOrEqual(44);
          }

          // Reset then Show all reveals all stages immediately without timed playback
          if (viewport.hasTouch) {
            await activateControl(
              page.locator("button[data-handoff-relay-reset]"),
              true,
            );
          } else {
            await page.locator("#before-relay").focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Space");
          }
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                .length === 1,
          );

          if (viewport.hasTouch) {
            await activateControl(
              page.locator("button[data-handoff-relay-play]"),
              true,
            );
          } else {
            await page.keyboard.press("Shift+Tab");
            await page.keyboard.press("Shift+Tab");
            await page.keyboard.press("Space");
          }
          await page.waitForFunction(
            () =>
              document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                .length === 6,
          );
        });
      },
      25_000,
    );

    test(
      `follows same-instance live updates, inline-prop playback, single callbacks, unbroken times, and AgentHandoff CSS (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const noLinksSpec: HandoffRelayProps = {
            ...T14_RELAY_FIXTURE,
            handoffs: [],
          };
          const oneLinkSpec: HandoffRelayProps = {
            ...T14_RELAY_FIXTURE,
            handoffs: [T14_HANDOFFS[0]!],
          };

          // 1. Reduced motion with no links then adding one on the same instance keeps decision visible and announces accurately
          const reducedGrowth = await page.evaluate(
            ({
              initialSpec,
              addedLinkSpec,
            }: {
              initialSpec: HandoffRelayProps;
              addedLinkSpec: HandoffRelayProps;
            }) => {
              const fx = window.__handoffRelayFixture;
              const readState = () => ({
                stageCount: document.querySelectorAll(
                  '[data-slot="handoff-relay-stage"]',
                ).length,
                hasDecision:
                  document.querySelector('[data-slot="handoff-relay-decision"]') !==
                  null,
                progress: document
                  .querySelector('[data-slot="handoff-relay-progress"]')
                  ?.textContent?.trim(),
                announcement: document
                  .querySelector('[data-slot="handoff-relay-announcement"]')
                  ?.textContent?.trim(),
                history: [...fx.stageHistory],
              });

              fx.renderRelay({ ...initialSpec, reducedMotion: true });
              const beforeAdd = readState();

              fx.updateRelay({ ...addedLinkSpec, reducedMotion: true });
              const afterAdd = readState();

              // Equivalent re-render must not emit another callback
              fx.updateRelay({
                ...addedLinkSpec,
                lanes: addedLinkSpec.lanes.map((lane) => ({ ...lane })),
                steps: addedLinkSpec.steps.map((step) => ({ ...step })),
                handoffs: addedLinkSpec.handoffs?.map((link) => ({ ...link })),
                decision: { ...addedLinkSpec.decision },
                reducedMotion: true,
              });
              const afterEquivalent = readState();

              return { beforeAdd, afterAdd, afterEquivalent };
            },
            { initialSpec: noLinksSpec, addedLinkSpec: oneLinkSpec },
          );

          expect(reducedGrowth.beforeAdd.stageCount).toBe(2);
          expect(reducedGrowth.beforeAdd.hasDecision).toBe(true);
          expect(reducedGrowth.beforeAdd.progress).toBe("Stage 2 of 2");
          expect(reducedGrowth.beforeAdd.announcement).toContain(
            "Reduced motion active: showing all 2 stages",
          );
          expect(reducedGrowth.beforeAdd.announcement).toContain(
            "Waiting on you",
          );
          expect(reducedGrowth.beforeAdd.history).toEqual([]);

          expect(reducedGrowth.afterAdd.stageCount).toBe(3);
          expect(reducedGrowth.afterAdd.hasDecision).toBe(true);
          expect(reducedGrowth.afterAdd.progress).toBe("Stage 3 of 3");
          expect(reducedGrowth.afterAdd.announcement).toContain(
            "Reduced motion active: showing all 3 stages",
          );
          expect(reducedGrowth.afterAdd.announcement).toContain(
            "Waiting on you",
          );
          expect(reducedGrowth.afterAdd.history).toEqual([
            { kind: "decision", at: "6:58", revealed: 3, total: 3 },
          ]);
          expect(reducedGrowth.afterEquivalent.history).toEqual(
            reducedGrowth.afterAdd.history,
          );

          // 1b. Normal motion completed via Step or Play follows live growth onto Waiting on you; Reset stops following
          const readNormalState = () =>
            page.evaluate(() => ({
              stageCount: document.querySelectorAll(
                '[data-slot="handoff-relay-stage"]',
              ).length,
              hasDecision:
                document.querySelector('[data-slot="handoff-relay-decision"]') !==
                null,
              decisionStatus: document
                .querySelector('[data-slot="handoff-relay-decision-status"]')
                ?.textContent?.trim(),
              progress: document
                .querySelector('[data-slot="handoff-relay-progress"]')
                ?.textContent?.trim(),
              announcement: document
                .querySelector('[data-slot="handoff-relay-announcement"]')
                ?.textContent?.trim(),
              playLabel: document
                .querySelector("button[data-handoff-relay-play]")
                ?.textContent?.trim(),
              history: [...window.__handoffRelayFixture.stageHistory],
            }));

          await page.evaluate((spec: HandoffRelayProps) => {
            window.__handoffRelayFixture.renderRelay({
              ...spec,
              reducedMotion: false,
            });
          }, noLinksSpec);
          await activateControl(
            page.getByRole("button", { name: "Step", exact: true }),
            viewport.hasTouch,
          );
          await expectPlayButtonName(page, "Replay");

          await page.evaluate((spec: HandoffRelayProps) => {
            window.__handoffRelayFixture.updateRelay({
              ...spec,
              reducedMotion: false,
            });
          }, oneLinkSpec);
          const afterStepGrowth = await readNormalState();
          expect(afterStepGrowth).toMatchObject({
            stageCount: 3,
            hasDecision: true,
            decisionStatus: "Waiting on you",
            progress: "Stage 3 of 3",
            playLabel: "Replay",
            history: [
              { kind: "decision", at: "6:58", revealed: 2, total: 2 },
              { kind: "decision", at: "6:58", revealed: 3, total: 3 },
            ],
          });
          expect(afterStepGrowth.announcement).toContain("Stage 3 of 3");
          expect(afterStepGrowth.announcement).toContain("Waiting on you");

          await page.evaluate((spec: HandoffRelayProps) => {
            window.__handoffRelayFixture.updateRelay({
              ...spec,
              handoffs: spec.handoffs?.map((link) => ({ ...link })),
              decision: { ...spec.decision },
              reducedMotion: false,
            });
          }, oneLinkSpec);
          expect((await readNormalState()).history).toEqual(
            afterStepGrowth.history,
          );

          await activateControl(
            page.locator("button[data-handoff-relay-reset]"),
            viewport.hasTouch,
          );
          await page.evaluate((spec: HandoffRelayProps) => {
            window.__handoffRelayFixture.updateRelay({
              ...spec,
              reducedMotion: false,
            });
          }, T14_RELAY_FIXTURE);
          expect(await readNormalState()).toMatchObject({
            stageCount: 1,
            hasDecision: false,
            progress: "Stage 1 of 6",
            playLabel: "Play",
          });

          await page.evaluate((spec: HandoffRelayProps) => {
            window.__handoffRelayFixture.renderRelay({
              ...spec,
              reducedMotion: false,
              stepIntervalMs: 50,
            });
          }, noLinksSpec);
          await activateControl(
            page.getByRole("button", { name: "Play", exact: true }),
            viewport.hasTouch,
          );
          await page.waitForFunction(
            () =>
              document
                .querySelector("button[data-handoff-relay-play]")
                ?.textContent?.trim() === "Replay",
          );
          await page.evaluate((spec: HandoffRelayProps) => {
            window.__handoffRelayFixture.updateRelay({
              ...spec,
              reducedMotion: false,
              stepIntervalMs: 50,
            });
          }, oneLinkSpec);
          expect(await readNormalState()).toMatchObject({
            stageCount: 3,
            hasDecision: true,
            decisionStatus: "Waiting on you",
            progress: "Stage 3 of 3",
            playLabel: "Replay",
          });

          // 2. Shrink then grow on the same instance must not resurrect old progress
          const shrinkGrow = await page.evaluate(
            ({
              fullSpec,
              shrunkSpec,
            }: {
              fullSpec: HandoffRelayProps;
              shrunkSpec: HandoffRelayProps;
            }) => {
              const fx = window.__handoffRelayFixture;
              const readState = () => ({
                stageCount: document.querySelectorAll(
                  '[data-slot="handoff-relay-stage"]',
                ).length,
                hasDecision:
                  document.querySelector('[data-slot="handoff-relay-decision"]') !==
                  null,
                progress: document
                  .querySelector('[data-slot="handoff-relay-progress"]')
                  ?.textContent?.trim(),
                history: [...fx.stageHistory],
              });

              fx.renderRelay({
                ...fullSpec,
                reducedMotion: false,
                defaultRevealedCount: 5,
              });
              const start = readState();

              fx.updateRelay({ ...shrunkSpec, reducedMotion: false });
              const shrunk = readState();

              fx.updateRelay({ ...fullSpec, reducedMotion: false });
              const grown = readState();

              return { start, shrunk, grown };
            },
            { fullSpec: T14_RELAY_FIXTURE, shrunkSpec: noLinksSpec },
          );

          expect(shrinkGrow.start.stageCount).toBe(5);
          expect(shrinkGrow.shrunk.stageCount).toBe(2);
          expect(shrinkGrow.shrunk.hasDecision).toBe(true);
          expect(shrinkGrow.shrunk.progress).toBe("Stage 2 of 2");
          expect(shrinkGrow.shrunk.history).toEqual([
            { kind: "decision", at: "6:58", revealed: 2, total: 2 },
          ]);

          expect(shrinkGrow.grown.stageCount).toBe(2);
          expect(shrinkGrow.grown.hasDecision).toBe(false);
          expect(shrinkGrow.grown.progress).toBe("Stage 2 of 6");
          expect(shrinkGrow.grown.history).toEqual([
            { kind: "decision", at: "6:58", revealed: 2, total: 2 },
            { kind: "handoff", at: "6:11", revealed: 2, total: 6 },
          ]);

          // 3. Play advances at 900ms even while equivalent inline props re-render every 500ms
          await page.evaluate(
            (spec: HandoffRelayProps) => {
              const fx = window.__handoffRelayFixture;
              fx.renderRelay(spec);
              const w = window as unknown as {
                __relayRerenderCount: number;
                __relayRerenderTimer: number | null;
              };
              w.__relayRerenderCount = 0;
              w.__relayRerenderTimer = window.setInterval(() => {
                w.__relayRerenderCount += 1;
                fx.updateRelay({
                  ...spec,
                  lanes: spec.lanes.map((lane) => ({ ...lane })),
                  steps: spec.steps.map((step) => ({ ...step })),
                  handoffs: spec.handoffs?.map((link) => ({ ...link })),
                  decision: { ...spec.decision },
                  brief: { label: "Initial brief" },
                  droppedByHandoffId: {},
                });
              }, 500);
            },
            {
              ...T14_RELAY_FIXTURE,
              reducedMotion: false,
              stepIntervalMs: 900,
            },
          );

          try {
            await activateControl(
              page.getByRole("button", { name: "Play", exact: true }),
              viewport.hasTouch,
            );
            await page.waitForFunction(
              () =>
                document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length >= 2,
              undefined,
              { timeout: 3_500 },
            );
          } finally {
            await page.evaluate(() => {
              const w = window as unknown as {
                __relayRerenderTimer: number | null;
              };
              if (w.__relayRerenderTimer !== null) {
                window.clearInterval(w.__relayRerenderTimer);
                w.__relayRerenderTimer = null;
              }
            });
          }

          const inlinePlayResult = await page.evaluate(() => {
            const w = window as unknown as { __relayRerenderCount: number };
            return {
              rerenderCount: w.__relayRerenderCount,
              stageCount: document.querySelectorAll(
                '[data-slot="handoff-relay-stage"]',
              ).length,
              history: [...window.__handoffRelayFixture.stageHistory],
            };
          });
          expect(inlinePlayResult.rerenderCount).toBeGreaterThanOrEqual(1);
          expect(inlinePlayResult.stageCount).toBe(2);
          expect(inlinePlayResult.history).toEqual([
            { kind: "handoff", at: "6:11", revealed: 2, total: 6 },
          ]);

          // 4. Step during Play emits callback once and cancels the pending timer; Reset while playing at stage 1 emits no callback
          await page.evaluate(
            (spec: HandoffRelayProps) => {
              window.__handoffRelayFixture.renderRelay(spec);
            },
            {
              ...T14_RELAY_FIXTURE,
              reducedMotion: false,
              stepIntervalMs: 900,
            },
          );
          await activateControl(
            page.getByRole("button", { name: "Play", exact: true }),
            viewport.hasTouch,
          );
          await expectPlayButtonName(page, "Pause");
          await activateControl(
            page.getByRole("button", { name: "Step", exact: true }),
            viewport.hasTouch,
          );
          await expectPlayButtonName(page, "Play");
          await page.waitForTimeout(1_050);

          const stepDuringPlay = await page.evaluate(() => ({
            stageCount: document.querySelectorAll(
              '[data-slot="handoff-relay-stage"]',
            ).length,
            history: [...window.__handoffRelayFixture.stageHistory],
          }));
          expect(stepDuringPlay.stageCount).toBe(2);
          expect(stepDuringPlay.history).toEqual([
            { kind: "handoff", at: "6:11", revealed: 2, total: 6 },
          ]);

          await page.evaluate(
            (spec: HandoffRelayProps) => {
              window.__handoffRelayFixture.renderRelay(spec);
            },
            {
              ...T14_RELAY_FIXTURE,
              reducedMotion: false,
              stepIntervalMs: 900,
            },
          );
          await activateControl(
            page.getByRole("button", { name: "Play", exact: true }),
            viewport.hasTouch,
          );
          await activateControl(
            page.locator("button[data-handoff-relay-reset]"),
            viewport.hasTouch,
          );
          await expectPlayButtonName(page, "Play");
          expect(
            await page.evaluate(() => [...window.__handoffRelayFixture.stageHistory]),
          ).toEqual([]);

          // 5. Unbroken stage times wrap without overflow and fixture compiles AgentHandoff CSS
          const layoutCheck = await page.evaluate(
            ({
              baseSpec,
              unbrokenTime,
            }: {
              baseSpec: HandoffRelayProps;
              unbrokenTime: string;
            }) => {
              window.__handoffRelayFixture.renderRelay({
                ...baseSpec,
                brief: { label: "Initial brief", at: unbrokenTime },
                steps: baseSpec.steps.map((step) => ({
                  ...step,
                  window: unbrokenTime,
                })),
                decision: { ...baseSpec.decision, at: unbrokenTime },
                droppedByHandoffId: {
                  '["V1","B2"]': ["Scratch trace A", "Scratch trace B"],
                },
                reducedMotion: true,
              });
              const timeRects = Array.from(
                document.querySelectorAll<HTMLElement>(
                  '[data-slot="handoff-relay-stage-time"]',
                ),
              ).map((el) => {
                const r = el.getBoundingClientRect();
                return { right: r.right, height: r.height };
              });
              const droppedList = document.querySelector<HTMLUListElement>(
                '[data-slot="agent-handoff-dropped"] ul',
              );
              const droppedListStyle = droppedList
                ? getComputedStyle(droppedList)
                : null;
              return {
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
                timeRects,
                listStyleType: droppedListStyle?.listStyleType ?? null,
                paddingLeft: droppedListStyle
                  ? parseFloat(droppedListStyle.paddingLeft)
                  : Number.NaN,
              };
            },
            {
              baseSpec: T14_RELAY_FIXTURE,
              unbrokenTime: UNBROKEN_TIME_TOKEN,
            },
          );

          expect(layoutCheck.overflow).toBe(false);
          expect(layoutCheck.timeRects).toHaveLength(6);
          for (const rect of layoutCheck.timeRects) {
            expect(rect.right).toBeLessThanOrEqual(viewport.width + 1);
            if (viewport.width <= 390) {
              expect(rect.height).toBeGreaterThan(20);
            }
          }
          expect(layoutCheck.listStyleType).toBe("disc");
          expect(layoutCheck.paddingLeft).toBeGreaterThanOrEqual(12);
        });
      },
      25_000,
    );
  }
});
