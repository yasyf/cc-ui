import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  PIECE_VIEWPORTS,
  withPiecePage,
  type BuiltPieceFixture,
} from "../../../test/agent-piece-fixture.ts";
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

interface StageHeadingMeasurement {
  inViewport: boolean;
  top: number;
  bottom: number;
}

interface PlayRevealMeasurement {
  revealed: number;
  kind: string | null;
  time: string | null;
  headingInViewport: boolean;
  headingTop: number;
  headingBottom: number;
  viewportHeight: number;
  focusInRevealedStage: boolean;
  focusUnchanged: boolean;
  playFocused: boolean;
}

interface HandoffRelayFixtureApi {
  renderRelay: (next: HandoffRelayProps) => void;
  clearHistory: () => void;
  stageHistory: Array<{
    kind: string;
    at: string | undefined;
    revealed: number;
  }>;
  measureStageHeading: (stageEl: HTMLElement) => StageHeadingMeasurement;
  startRevealCapture: () => void;
  stopRevealCapture: () => void;
  revealMeasurements: PlayRevealMeasurement[];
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
  });
});

describe("handoff-relay browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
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
const stageHistory: Array<{ kind: string; at: string | undefined; revealed: number }> = [];
const revealMeasurements: Array<{
  revealed: number;
  kind: string | null;
  time: string | null;
  headingInViewport: boolean;
  headingTop: number;
  headingBottom: number;
  viewportHeight: number;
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

function measureStageHeading(stageEl: HTMLElement) {
  const kind = stageEl.getAttribute("data-stage-kind");
  if (kind === "decision") {
    const header = stageEl.querySelector<HTMLElement>(
      '[data-slot="handoff-relay-decision-header"]',
    );
    const rect = header?.getBoundingClientRect();
    return {
      inViewport: Boolean(rect && inViewport(rect)),
      top: rect?.top ?? Number.NaN,
      bottom: rect?.bottom ?? Number.NaN,
    };
  }
  if (kind === "handoff" || kind === "send-back") {
    const meta = stageEl.querySelector<HTMLElement>(
      '[data-slot="handoff-relay-handoff-meta"]',
    );
    const trigger = stageEl.querySelector<HTMLElement>(
      "button[data-agent-handoff-trigger]",
    );
    const metaRect = meta?.getBoundingClientRect();
    const triggerRect = trigger?.getBoundingClientRect();
    return {
      inViewport: Boolean(
        metaRect && triggerRect && inViewport(metaRect) && inViewport(triggerRect),
      ),
      top: metaRect?.top ?? Number.NaN,
      bottom: triggerRect?.bottom ?? Number.NaN,
    };
  }
  const brief = stageEl.querySelector<HTMLElement>(
    '[data-slot="handoff-relay-brief"]',
  );
  const rect = brief?.getBoundingClientRect();
  return {
    inViewport: Boolean(rect && inViewport(rect)),
    top: rect?.top ?? Number.NaN,
    bottom: rect?.bottom ?? Number.NaN,
  };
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
          const heading = measureStageHeading(stageEl);
          revealMeasurements.push({
            revealed: stageIndex + 1,
            kind: stageEl.getAttribute("data-stage-kind"),
            time:
              stageEl
                .querySelector('[data-slot="handoff-relay-stage-time"]')
                ?.textContent?.trim() ?? null,
            headingInViewport: heading.inViewport,
            headingTop: heading.top,
            headingBottom: heading.bottom,
            viewportHeight: window.innerHeight,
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

function renderRelay(spec: HandoffRelayProps) {
  version += 1;
  stopRevealCapture();
  clearHistory();
  flushSync(() => {
    root.render(
      <HandoffRelay
        key={version}
        {...spec}
        onStageChange={(stage, revealed) => {
          stageHistory.push({ kind: stage.kind, at: stage.at, revealed });
        }}
      />,
    );
  });
}

renderRelay(DEFAULT_SPEC);
(window as unknown as {
  __handoffRelayFixture: {
    renderRelay: typeof renderRelay;
    clearHistory: typeof clearHistory;
    stageHistory: typeof stageHistory;
    measureStageHeading: typeof measureStageHeading;
    startRevealCapture: typeof startRevealCapture;
    stopRevealCapture: typeof stopRevealCapture;
    revealMeasurements: typeof revealMeasurements;
  };
}).__handoffRelayFixture = {
  renderRelay,
  clearHistory,
  stageHistory,
  measureStageHeading,
  startRevealCapture,
  stopRevealCapture,
  revealMeasurements,
};
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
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
            const briefRect = briefEl.getBoundingClientRect();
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
              briefBottom: briefRect.bottom,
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
          expect(
            await page.getByRole("button", { name: "Play", exact: true }).count(),
          ).toBe(1);
          expect(
            await page
              .getByRole("button", { name: "Pause", exact: true })
              .count(),
          ).toBe(0);
          expect(
            await page
              .getByRole("button", { name: "Replay", exact: true })
              .count(),
          ).toBe(0);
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
            await page.waitForFunction((shadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                "button[data-handoff-relay-play]",
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  el.matches(":focus-visible") &&
                  getComputedStyle(el).boxShadow !== shadow,
              );
            }, initial.playUnfocusedShadow);

            await page.keyboard.press("Tab");
            await page.waitForFunction((shadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                "button[data-handoff-relay-step]",
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  el.matches(":focus-visible") &&
                  getComputedStyle(el).boxShadow !== shadow,
              );
            }, initial.stepUnfocusedShadow);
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
              const fx = (
                window as unknown as {
                  __handoffRelayFixture: HandoffRelayFixtureApi;
                }
              ).__handoffRelayFixture;
              const heading = fx.measureStageHeading(last);
              return {
                kind: last.getAttribute("data-stage-kind"),
                time: last
                  .querySelector('[data-slot="handoff-relay-stage-time"]')
                  ?.textContent?.trim(),
                headingInViewport: heading.inViewport,
                headingTop: heading.top,
                headingBottom: heading.bottom,
                viewportHeight: window.innerHeight,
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
              kind: stepSnapshot.kind,
              time: stepSnapshot.time,
              headingInViewport: stepSnapshot.headingInViewport,
              headingTop: stepSnapshot.headingTop,
              headingBottom: stepSnapshot.headingBottom,
              viewportHeight: stepSnapshot.viewportHeight,
            }).toMatchObject({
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
          expect(afterStepping.decisionButtonCount).toBe(0);
          expect(afterStepping.playAriaPressed).toBeNull();
          expect(afterStepping.stepAriaDisabled).toBe("true");
          expect(afterStepping.storageCount).toBe(0);
          expect(afterStepping.overflow).toBe(false);
          expect(
            await page
              .getByRole("button", { name: "Replay", exact: true })
              .count(),
          ).toBe(1);
          expect(
            await page.getByRole("button", { name: "Play", exact: true }).count(),
          ).toBe(0);
          expect(
            await page
              .getByRole("button", { name: "Pause", exact: true })
              .count(),
          ).toBe(0);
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
            await page.waitForFunction((shadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                "button[data-handoff-relay-reset]",
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  el.matches(":focus-visible") &&
                  getComputedStyle(el).boxShadow !== shadow,
              );
            }, initial.resetUnfocusedShadow);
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
          expect(
            await page.getByRole("button", { name: "Play", exact: true }).count(),
          ).toBe(1);
          expect(
            await page
              .getByRole("button", { name: "Replay", exact: true })
              .count(),
          ).toBe(0);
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
            const fx = (
              window as unknown as {
                __handoffRelayFixture: HandoffRelayFixtureApi;
              }
            ).__handoffRelayFixture;
            fx.clearHistory();
            fx.startRevealCapture();
          });

          if (viewport.hasTouch) {
            await activateControl(
              page.getByRole("button", { name: "Play", exact: true }),
              true,
            );
          } else {
            await page.keyboard.press("Shift+Tab");
            await page.keyboard.press("Shift+Tab");
            await page.waitForFunction((shadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                "button[data-handoff-relay-play]",
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  el.matches(":focus-visible") &&
                  getComputedStyle(el).boxShadow !== shadow,
              );
            }, initial.playUnfocusedShadow);
            await page.keyboard.press("Space");
          }

          await page.waitForFunction(
            () => {
              const playBtn = document.querySelector<HTMLButtonElement>(
                "button[data-handoff-relay-play]",
              );
              const fx = (
                window as unknown as {
                  __handoffRelayFixture: HandoffRelayFixtureApi;
                }
              ).__handoffRelayFixture;
              return (
                document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length === 6 &&
                fx.revealMeasurements.length === 5 &&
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
            const stages = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="handoff-relay-stage"]',
              ),
            );
            const decisionStage = stages[stages.length - 1]!;
            const fx = (
              window as unknown as {
                __handoffRelayFixture: HandoffRelayFixtureApi;
              }
            ).__handoffRelayFixture;
            fx.stopRevealCapture();
            const decisionHeading = fx.measureStageHeading(decisionStage);
            return {
              playedStages: [...fx.stageHistory],
              playReveals: [...fx.revealMeasurements],
              decisionHeading,
              focusInDecision: decisionStage.contains(document.activeElement),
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
            { kind: "handoff", at: "6:11", revealed: 2 },
            { kind: "handoff", at: "6:31", revealed: 3 },
            { kind: "send-back", at: "6:40", revealed: 4 },
            { kind: "handoff", at: "6:52", revealed: 5 },
            { kind: "decision", at: "6:58", revealed: 6 },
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
          expect(afterPlayback.decisionHeading).toMatchObject({
            inViewport: true,
          });
          expect(afterPlayback.focusInDecision).toBe(false);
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
          expect(
            await page
              .getByRole("button", { name: "Replay", exact: true })
              .count(),
          ).toBe(1);
          expect(
            await page.getByRole("button", { name: "Play", exact: true }).count(),
          ).toBe(0);
          expect(
            await page
              .getByRole("button", { name: "Pause", exact: true })
              .count(),
          ).toBe(0);
          if (!viewport.hasTouch) {
            expect(afterPlayback.playFocused).toBe(true);
            expect(afterPlayback.playFocusVisible).toBe(true);
            expect(afterPlayback.playShadowChanged).toBe(true);
          }

          // Pause mid-playback with slower interval to test Play -> Pause -> Play by accessible name
          await page.evaluate((spec: HandoffRelayProps) => {
            const fx = (
              window as unknown as {
                __handoffRelayFixture: HandoffRelayFixtureApi;
              }
            ).__handoffRelayFixture;
            fx.renderRelay(spec);
          }, { ...T14_RELAY_FIXTURE, stepIntervalMs: 500 });

          expect(
            await page.getByRole("button", { name: "Play", exact: true }).count(),
          ).toBe(1);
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
          expect(
            await page
              .getByRole("button", { name: "Pause", exact: true })
              .count(),
          ).toBe(1);
          expect(
            await page.getByRole("button", { name: "Play", exact: true }).count(),
          ).toBe(0);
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
          expect(
            await page.getByRole("button", { name: "Play", exact: true }).count(),
          ).toBe(1);
          expect(
            await page
              .getByRole("button", { name: "Pause", exact: true })
              .count(),
          ).toBe(0);

          await page.waitForTimeout(650);
          expect(
            await page.evaluate(
              () =>
                document.querySelectorAll('[data-slot="handoff-relay-stage"]')
                  .length,
            ),
          ).toBe(pausedState.count);

          // Replay restarts from stage 1 and switches accessible name from Replay to Pause
          await page.evaluate((spec: HandoffRelayProps) => {
            const fx = (
              window as unknown as {
                __handoffRelayFixture: HandoffRelayFixtureApi;
              }
            ).__handoffRelayFixture;
            fx.renderRelay(spec);
          }, {
            ...T14_RELAY_FIXTURE,
            defaultRevealedCount: 6,
            stepIntervalMs: 500,
          });

          expect(
            await page
              .getByRole("button", { name: "Replay", exact: true })
              .count(),
          ).toBe(1);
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
          const afterReplayStart = await page.evaluate(() => {
            const fx = (
              window as unknown as {
                __handoffRelayFixture: HandoffRelayFixtureApi;
              }
            ).__handoffRelayFixture;
            return {
              firstStage: fx.stageHistory[0],
              stageCount: document.querySelectorAll(
                '[data-slot="handoff-relay-stage"]',
              ).length,
              pressed: document
                .querySelector("button[data-handoff-relay-play]")
                ?.getAttribute("aria-pressed"),
            };
          });
          expect(afterReplayStart.firstStage).toEqual({
            kind: "brief",
            at: "6:02",
            revealed: 1,
          });
          expect(afterReplayStart.stageCount).toBeLessThan(6);
          expect(afterReplayStart.pressed).toBeNull();
          expect(
            await page
              .getByRole("button", { name: "Pause", exact: true })
              .count(),
          ).toBe(1);
          expect(
            await page
              .getByRole("button", { name: "Replay", exact: true })
              .count(),
          ).toBe(0);

          // Props-driven reusability check
          const swappedText = await page.evaluate((alt: HandoffRelayProps) => {
            const fx = (
              window as unknown as {
                __handoffRelayFixture: {
                  renderRelay: (next: HandoffRelayProps) => void;
                };
              }
            ).__handoffRelayFixture;
            fx.renderRelay({ ...alt, reducedMotion: true });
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
          expect(
            await page
              .getByRole("button", { name: "Show all", exact: true })
              .count(),
          ).toBe(1);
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
  }
});
