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
  HandoffSwimlanes,
  formatDecisionLabel,
  formatHandoffsSummary,
  resolveChronologicalHandoffs,
  summarizeHandoffs,
  validateHandoffSwimlanesProps,
  type HandoffDecision,
  type HandoffLink,
  type HandoffStep,
  type HandoffSwimlanesProps,
  type HandoffWorkerLane,
} from "./index.tsx";

const T14_LANES: readonly HandoffWorkerLane[] = [
  { id: "researcher", label: "Researcher" },
  { id: "builder", label: "Builder" },
  { id: "reviewer", label: "Reviewer" },
];

const T14_STEPS: readonly HandoffStep[] = [
  {
    id: "R1",
    laneId: "researcher",
    label: "research",
    window: "6:02–6:11",
    status: "done",
  },
  {
    id: "B1",
    laneId: "builder",
    label: "build",
    window: "6:12–6:31",
    status: "done",
  },
  {
    id: "V1",
    laneId: "reviewer",
    label: "review",
    window: "6:32–6:40",
    status: "failed",
    statusLabel: "Sent back",
    note: "label still overlaps at 390 px",
  },
  {
    id: "B2",
    laneId: "builder",
    label: "fix",
    window: "6:41–6:52",
    status: "done",
  },
  {
    id: "V2",
    laneId: "reviewer",
    label: "review passed",
    window: "6:53–6:58",
    status: "done",
    statusLabel: "Passed",
  },
];

const T14_HANDOFFS: readonly HandoffLink[] = [
  { fromStepId: "R1", toStepId: "B1", kind: "handoff" },
  { fromStepId: "B1", toStepId: "V1", kind: "handoff" },
  {
    fromStepId: "V1",
    toStepId: "B2",
    kind: "send-back",
    reason: "label still overlaps at 390 px",
  },
  { fromStepId: "B2", toStepId: "V2", kind: "handoff" },
];

const T14_DECISION: HandoffDecision = {
  id: "merge-t14",
  action: "Merge T-14",
  file: "map.js",
  at: "6:58",
  status: "waiting",
};

const T14_FIXTURE: HandoffSwimlanesProps = {
  title: "T-14 handoff swimlanes",
  lanes: T14_LANES,
  steps: T14_STEPS,
  handoffs: T14_HANDOFFS,
  decision: T14_DECISION,
};

const ALT_FIXTURE: HandoffSwimlanesProps = {
  title: "W-9 handoff swimlanes",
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
  decision: {
    id: "publish-w9",
    action: "Publish W-9",
    file: "schedule.json",
    at: "7:12",
  },
};

describe("handoff-swimlanes pure helpers", () => {
  test("resolves chronological handoffs, send-backs, summaries, labels, and validation", () => {
    const resolved = resolveChronologicalHandoffs(T14_STEPS, T14_HANDOFFS);
    expect(resolved).toHaveLength(4);
    expect(resolved.map((link) => `${link.fromStepId}->${link.toStepId}:${link.kind}`)).toEqual([
      "R1->B1:handoff",
      "B1->V1:handoff",
      "V1->B2:send-back",
      "B2->V2:handoff",
    ]);
    expect(resolved[2]?.reason).toBe("label still overlaps at 390 px");

    const inferred = resolveChronologicalHandoffs(T14_STEPS);
    expect(inferred[2]?.kind).toBe("send-back");
    expect(inferred[2]?.reason).toBe("label still overlaps at 390 px");

    expect(summarizeHandoffs(T14_STEPS, resolved)).toEqual({
      stepCount: 5,
      handoffCount: 4,
      sendBackCount: 1,
    });
    expect(formatHandoffsSummary(T14_STEPS, resolved)).toBe(
      "5 steps · 4 handoffs · 1 send-back",
    );
    expect(formatDecisionLabel(T14_DECISION)).toBe("Merge T-14 · map.js");
    expect(
      formatDecisionLabel({ label: "Ship map.js", action: "Merge T-14", file: "map.js" }),
    ).toBe("Ship map.js");

    expect(() => validateHandoffSwimlanesProps(T14_FIXTURE)).not.toThrow();
    expect(() =>
      validateHandoffSwimlanesProps({
        ...T14_FIXTURE,
        steps: [{ ...T14_STEPS[0]!, laneId: "missing" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffSwimlanesProps({
        ...T14_FIXTURE,
        decision: { ...T14_DECISION, file: "   " },
      }),
    ).toThrow(TypeError);

    const html = renderToStaticMarkup(React.createElement(HandoffSwimlanes, T14_FIXTURE));
    expect(html).toContain('data-slot="card"');
    expect(html).toContain('data-variant="destructive"');
    expect(html).toContain('data-variant="muted"');
    expect(html).toContain("Pending approval");
    expect(html).toContain("Merge T-14 · map.js");
    expect(html).toContain("label still overlaps at 390 px");
  });

  test("handles empty and sparse handoffs, supplied link labels, and non-colliding pair identities", () => {
    expect(resolveChronologicalHandoffs(T14_STEPS, [])).toEqual([]);
    expect(formatHandoffsSummary(T14_STEPS, [])).toBe("5 steps · 0 handoffs");
    const emptyHtml = renderToStaticMarkup(
      React.createElement(HandoffSwimlanes, { ...T14_FIXTURE, handoffs: [] }),
    );
    expect(emptyHtml).toContain("5 steps · 0 handoffs");
    expect(emptyHtml).not.toContain('data-slot="handoff-link"');

    const sparseHandoffs: readonly HandoffLink[] = [
      { fromStepId: "R1", toStepId: "B1", label: "Spec ready" },
      {
        fromStepId: "V1",
        toStepId: "B2",
        kind: "send-back",
        label: "Fix overlap",
        reason: "label still overlaps at 390 px",
      },
    ];
    const sparseResolved = resolveChronologicalHandoffs(T14_STEPS, sparseHandoffs);
    expect(sparseResolved.map((l) => `${l.fromStepId}->${l.toStepId}:${l.label}`)).toEqual([
      "R1->B1:Spec ready",
      "V1->B2:Fix overlap",
    ]);
    const sparseHtml = renderToStaticMarkup(
      React.createElement(HandoffSwimlanes, {
        ...T14_FIXTURE,
        handoffs: sparseHandoffs,
      }),
    );
    expect(sparseHtml).toContain("5 steps · 2 handoffs · 1 send-back");
    expect(sparseHtml.match(/data-slot="handoff-link"/g)?.length).toBe(2);
    expect(sparseHtml).toContain('data-from-step="R1" data-to-step="B1"');
    expect(sparseHtml).toContain('data-from-step="V1" data-to-step="B2"');
    expect(sparseHtml).not.toContain('data-from-step="B1"');
    expect(sparseHtml).not.toContain('data-from-step="B2"');
    expect(sparseHtml).toContain("Spec ready");
    expect(sparseHtml).toContain("Fix overlap");

    const delimiterSteps: readonly HandoffStep[] = [
      { id: "a", laneId: "researcher", label: "one", window: "1:00", status: "done" },
      { id: "b->c", laneId: "builder", label: "two", window: "1:01", status: "done" },
      { id: "a->b", laneId: "reviewer", label: "three", window: "1:02", status: "done" },
      { id: "c", laneId: "builder", label: "four", window: "1:03", status: "done" },
    ];
    const singlePair = resolveChronologicalHandoffs(delimiterSteps, [
      { fromStepId: "a", toStepId: "b->c", label: "First pair" },
    ]);
    expect(singlePair).toHaveLength(1);
    expect(singlePair[0]?.fromStepId).toBe("a");
    expect(singlePair[0]?.toStepId).toBe("b->c");

    const bothPairs = resolveChronologicalHandoffs(delimiterSteps, [
      { fromStepId: "a", toStepId: "b->c", label: "First pair" },
      { fromStepId: "a->b", toStepId: "c", label: "Second pair" },
    ]);
    expect(bothPairs).toHaveLength(2);
    expect(bothPairs[0]?.id).not.toBe(bothPairs[1]?.id);
    const pairHtml = renderToStaticMarkup(
      React.createElement(HandoffSwimlanes, {
        ...T14_FIXTURE,
        steps: delimiterSteps,
        handoffs: [
          { fromStepId: "a", toStepId: "b->c", label: "First pair" },
          { fromStepId: "a->b", toStepId: "c", label: "Second pair" },
        ],
      }),
    );
    expect(pairHtml).toContain("4 steps · 2 handoffs");
    expect(pairHtml).toContain("First pair");
    expect(pairHtml).toContain("Second pair");
  });

  test("validates lanes, steps, link endpoints, and single decision state at render", () => {
    const render = (props: HandoffSwimlanesProps) =>
      renderToStaticMarkup(React.createElement(HandoffSwimlanes, props));

    // Reject unsupported nonconsecutive, reversed, self, duplicate, and unknown-endpoint links
    expect(() =>
      resolveChronologicalHandoffs(T14_STEPS, [{ fromStepId: "R1", toStepId: "V1" }]),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        handoffs: [{ fromStepId: "R1", toStepId: "V1" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        handoffs: [{ fromStepId: "B1", toStepId: "R1" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        handoffs: [{ fromStepId: "R1", toStepId: "R1" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        handoffs: [
          { fromStepId: "R1", toStepId: "B1" },
          { fromStepId: "R1", toStepId: "B1" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        handoffs: [{ fromStepId: "R1", toStepId: "missing" }],
      }),
    ).toThrow(TypeError);

    // Reject duplicate/unknown lane and step IDs at render without falling back to the first lane
    expect(() =>
      render({
        ...T14_FIXTURE,
        lanes: [
          { id: "researcher", label: "Researcher" },
          { id: "researcher", label: "Duplicate" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        steps: [T14_STEPS[0]!, { ...T14_STEPS[1]!, id: "R1" }],
        handoffs: [],
      }),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        steps: [{ ...T14_STEPS[0]!, laneId: "unknown-lane" }],
        handoffs: [],
      }),
    ).toThrow(TypeError);

    // Changing only approved updates badge, heading, link, and button together
    const approvedHtml = render({
      ...T14_FIXTURE,
      defaultDecisionOpen: true,
      decision: { ...T14_DECISION, approved: true },
    });
    const approvedBadge = approvedHtml.match(
      /<span[^>]*data-slot="handoff-decision-status"[^>]*>[^<]*<\/span>/,
    )?.[0];
    expect(approvedHtml).not.toContain("Pending approval");
    expect(approvedHtml).toContain("to Approved");
    expect(approvedBadge).toContain('data-variant="secondary"');
    expect(approvedBadge).toContain(">Approved<");
    expect(approvedHtml).toContain('aria-disabled="true"');

    // Failed decision status alone cannot show pending or allow approval
    const failedHtml = render({
      ...T14_FIXTURE,
      defaultDecisionOpen: true,
      decision: { id: "merge-failed", action: "Merge T-14", file: "map.js", status: "failed" },
    });
    const failedBadge = failedHtml.match(
      /<span[^>]*data-slot="handoff-decision-status"[^>]*>[^<]*<\/span>/,
    )?.[0];
    expect(failedHtml).not.toContain("Pending approval");
    expect(failedHtml).not.toContain(">Approve<");
    expect(failedHtml).toContain("to Failed");
    expect(failedBadge).toContain('data-variant="destructive"');
    expect(failedBadge).toContain(">Failed<");
    expect(failedHtml).toContain('aria-disabled="true"');

    // Contradictory decision states throw at render
    expect(() =>
      render({
        ...T14_FIXTURE,
        decision: { ...T14_DECISION, status: "failed", approved: true },
      }),
    ).toThrow(TypeError);
    expect(() =>
      render({
        ...T14_FIXTURE,
        decision: { ...T14_DECISION, status: "done", approved: false },
      }),
    ).toThrow(TypeError);
  });
});

describe("handoff-swimlanes browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "handoff-swimlanes",
      title: "HandoffSwimlanes interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-swimlanes",
      beforeLabel: "Before swimlanes",
      hostId: "swimlanes-host",
      afterId: "after-swimlanes",
      afterLabel: "After swimlanes",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  HandoffSwimlanes,
  type HandoffDecision,
  type HandoffSwimlanesProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: HandoffSwimlanesProps = ${JSON.stringify(T14_FIXTURE)};
const host = document.getElementById("swimlanes-host")!;
const root = createRoot(host);
const approvals: HandoffDecision[] = [];

interface HarnessOptions {
  controlled?: boolean;
  closeOnApprove?: boolean;
}

interface HarnessState {
  version: number;
  spec: HandoffSwimlanesProps;
  options: HarnessOptions;
  open: boolean;
}

let updateHarnessSpec:
  | ((next: HandoffSwimlanesProps, options?: HarnessOptions) => void)
  | null = null;

function HarnessApp() {
  const [state, setState] = React.useState<HarnessState>({
    version: 0,
    spec: DEFAULT_SPEC,
    options: {},
    open: false,
  });

  React.useLayoutEffect(() => {
    updateHarnessSpec = (
      next: HandoffSwimlanesProps,
      options: HarnessOptions = {},
    ) => {
      flushSync(() => {
        setState((prev) => ({
          version: prev.version + 1,
          spec: next,
          options,
          open: Boolean(next.decisionOpen ?? next.defaultDecisionOpen),
        }));
      });
    };
    return () => {
      updateHarnessSpec = null;
    };
  }, []);

  const controlledProps = state.options.controlled
    ? {
        decisionOpen: state.open,
        onDecisionOpenChange: (nextOpen: boolean) => {
          setState((prev) => ({ ...prev, open: nextOpen }));
        },
      }
    : {};

  return (
    <HandoffSwimlanes
      key={state.version}
      {...state.spec}
      {...controlledProps}
      onApprove={(decision) => {
        approvals.push(decision);
        setState((prev) => ({
          ...prev,
          open: prev.options.closeOnApprove ? false : prev.open,
          spec: {
            ...prev.spec,
            decision: {
              ...prev.spec.decision,
              approved: true,
            },
          },
        }));
      }}
    />
  );
}

flushSync(() => {
  root.render(<HarnessApp />);
});

function renderSwimlanes(
  spec: HandoffSwimlanesProps,
  options?: HarnessOptions,
) {
  updateHarnessSpec?.(spec, options);
}

(window as unknown as {
  __handoffSwimlanesFixture: {
    renderSwimlanes: typeof renderSwimlanes;
    approvals: HandoffDecision[];
  };
}).__handoffSwimlanesFixture = { renderSwimlanes, approvals };
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `shows T-14 handoffs with V1 send-back and accessible decision approval panel (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>('[data-slot="card"]')!;
            const cardStyle = getComputedStyle(card);
            const decisionBtn = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            )!;
            const decisionRect = decisionBtn.getBoundingClientRect();
            const steps = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="handoff-step"]'),
            ).map((el) => {
              const rect = el.getBoundingClientRect();
              return {
                id: el.dataset.stepId,
                laneId: el.dataset.laneId,
                label: el.querySelector('[data-slot="handoff-step-label"]')?.textContent?.trim(),
                window: el.querySelector('[data-slot="handoff-step-window"]')?.textContent?.trim(),
                status: el.querySelector('[data-slot="handoff-step-status"]')?.textContent?.trim(),
                statusVariant: el
                  .querySelector('[data-slot="handoff-step-status"]')
                  ?.getAttribute("data-variant"),
                note: el.querySelector('[data-slot="handoff-step-note"]')?.textContent?.trim() ?? null,
                left: rect.left,
                top: rect.top,
                bottom: rect.bottom,
                width: rect.width,
              };
            });
            const links = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="handoff-link"]'),
            ).map((el) => ({
              from: el.dataset.fromStep,
              to: el.dataset.toStep,
              kind: el.dataset.handoffKind,
              badgeVariant:
                el.querySelector('[data-slot="handoff-link-badge"]')?.getAttribute("data-variant") ??
                null,
            }));
            const laneHeaders = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="handoff-lane-header"]'),
            ).map((el) => ({
              id: el.dataset.laneId,
              text: el.textContent?.trim(),
              left: el.getBoundingClientRect().left,
              width: el.getBoundingClientRect().width,
            }));

            return {
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              summary: document
                .querySelector('[data-slot="handoff-swimlanes-summary"]')
                ?.textContent?.trim(),
              steps,
              links,
              laneHeaders,
              hasDecisionDiamond:
                decisionBtn.querySelector('[data-slot="handoff-decision-diamond"]') !== null,
              decisionSlot: decisionBtn.getAttribute("data-slot"),
              decisionLabel: decisionBtn
                .querySelector('[data-slot="handoff-decision-label"]')
                ?.textContent?.trim(),
              decisionTime: decisionBtn
                .querySelector('[data-slot="handoff-decision-time"]')
                ?.textContent?.trim(),
              decisionStatus: decisionBtn
                .querySelector('[data-slot="handoff-decision-status"]')
                ?.textContent?.trim(),
              decisionStatusVariant: decisionBtn
                .querySelector('[data-slot="handoff-decision-status"]')
                ?.getAttribute("data-variant"),
              decisionExpanded: decisionBtn.getAttribute("aria-expanded"),
              decisionHeight: decisionRect.height,
              decisionWidth: decisionRect.width,
              decisionUnfocusedShadow: getComputedStyle(decisionBtn).boxShadow,
              hasPanelOpen: document.querySelector('[data-slot="handoff-decision-panel"]') !== null,
              storageCount: localStorage.length + sessionStorage.length,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(initial.cardBorderWidth).toBeGreaterThanOrEqual(1);
          expect(initial.cardRadius).toBeGreaterThan(0);
          expect(initial.cardShadow).not.toBe("none");
          expect(initial.cardBg).not.toBe("rgba(0, 0, 0, 0)");
          expect(initial.summary).toBe("5 steps · 4 handoffs · 1 send-back");
          expect(initial.steps.map((s) => [s.id, s.laneId, s.label, s.window, s.status, s.note])).toEqual([
            ["R1", "researcher", "research", "6:02–6:11", "Done", null],
            ["B1", "builder", "build", "6:12–6:31", "Done", null],
            ["V1", "reviewer", "review", "6:32–6:40", "Sent back", "label still overlaps at 390 px"],
            ["B2", "builder", "fix", "6:41–6:52", "Done", null],
            ["V2", "reviewer", "review passed", "6:53–6:58", "Passed", null],
          ]);
          expect(initial.steps[2]?.statusVariant).toBe("destructive");
          expect(initial.links).toEqual([
            { from: "R1", to: "B1", kind: "handoff", badgeVariant: null },
            { from: "B1", to: "V1", kind: "handoff", badgeVariant: null },
            { from: "V1", to: "B2", kind: "send-back", badgeVariant: "destructive" },
            { from: "B2", to: "V2", kind: "handoff", badgeVariant: null },
          ]);

          if (viewport.width < 768) {
            for (let i = 1; i < initial.steps.length; i += 1) {
              expect(initial.steps[i]!.top).toBeGreaterThanOrEqual(
                initial.steps[i - 1]!.bottom - 1,
              );
              expect(Math.abs(initial.steps[i]!.left - initial.steps[0]!.left)).toBeLessThanOrEqual(
                2,
              );
            }
          } else {
            expect(initial.laneHeaders.map((h) => h.text)).toEqual([
              "Researcher",
              "Builder",
              "Reviewer",
            ]);
            expect(initial.laneHeaders[0]!.left).toBeLessThan(initial.laneHeaders[1]!.left);
            expect(initial.laneHeaders[1]!.left).toBeLessThan(initial.laneHeaders[2]!.left);
            expect(initial.steps[0]!.left).toBeLessThan(initial.steps[1]!.left);
            expect(initial.steps[1]!.left).toBeLessThan(initial.steps[2]!.left);
            expect(initial.steps[3]!.left).toBeLessThan(initial.steps[2]!.left);
            expect(initial.steps[4]!.left).toBeGreaterThan(initial.steps[3]!.left);
          }

          expect(initial.hasDecisionDiamond).toBe(true);
          expect(initial.decisionSlot).toBe("button");
          expect(initial.decisionLabel).toBe("Merge T-14 · map.js");
          expect(initial.decisionTime).toBe("6:58");
          expect(initial.decisionStatus).toBe("Pending approval");
          expect(initial.decisionStatusVariant).toBe("muted");
          expect(initial.decisionExpanded).toBe("false");
          expect(initial.decisionHeight).toBeGreaterThanOrEqual(44);
          expect(initial.decisionWidth).toBeGreaterThanOrEqual(44);
          expect(initial.hasPanelOpen).toBe(false);
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);

          // Keyboard Tab+Enter opens the accessible inline panel
          await page.locator("#before-swimlanes").focus();
          await page.keyboard.press("Tab");
          await page.waitForFunction((unfocusedShadow: string) => {
            const el = document.querySelector<HTMLButtonElement>('button[data-handoff-decision]');
            return Boolean(
              el &&
                document.activeElement === el &&
                el.matches(":focus-visible") &&
                getComputedStyle(el).boxShadow !== unfocusedShadow,
            );
          }, initial.decisionUnfocusedShadow);

          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () => document.querySelector('[data-slot="handoff-decision-panel"]') !== null,
          );

          const panelState = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            )!;
            const panel = document.querySelector<HTMLElement>(
              '[data-slot="handoff-decision-panel"]',
            )!;
            const heading = panel.querySelector<HTMLElement>(
              '[data-slot="handoff-decision-panel-heading"]',
            )!;
            const actionEl = panel.querySelector<HTMLElement>(
              '[data-slot="handoff-decision-action"]',
            )!;
            const fileEl = panel.querySelector<HTMLElement>('[data-slot="handoff-decision-file"]')!;
            const approveButtons = Array.from(
              panel.querySelectorAll<HTMLButtonElement>('button[data-handoff-approve]'),
            );
            const approveBtn = approveButtons[0]!;
            const actionRect = actionEl.getBoundingClientRect();
            const fileRect = fileEl.getBoundingClientRect();
            const approveRect = approveBtn.getBoundingClientRect();
            const inViewport = (rect: DOMRect) =>
              rect.width > 0 &&
              rect.height > 0 &&
              rect.top >= 0 &&
              rect.left >= 0 &&
              rect.bottom <= window.innerHeight &&
              rect.right <= window.innerWidth;
            const actionBeforeApprove = Boolean(
              actionEl.compareDocumentPosition(approveBtn) & Node.DOCUMENT_POSITION_FOLLOWING,
            );
            const fileBeforeApprove = Boolean(
              fileEl.compareDocumentPosition(approveBtn) & Node.DOCUMENT_POSITION_FOLLOWING,
            );
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: { approvals: HandoffDecision[] };
            }).__handoffSwimlanesFixture;

            return {
              expanded: trigger.getAttribute("aria-expanded"),
              controls: trigger.getAttribute("aria-controls"),
              panelId: panel.id,
              panelRole: panel.getAttribute("role"),
              panelLabelledBy: panel.getAttribute("aria-labelledby"),
              headingId: heading.id,
              actionText: actionEl.textContent?.trim(),
              fileText: fileEl.textContent?.trim(),
              approveCountInPanel: approveButtons.length,
              approveSlot: approveBtn.getAttribute("data-slot"),
              approveLabel: approveBtn.textContent?.trim(),
              approveHeight: approveRect.height,
              approveWidth: approveRect.width,
              actionBeforeApprove,
              fileBeforeApprove,
              actionAboveApprove: actionRect.bottom <= approveRect.top + 1,
              fileAboveApprove: fileRect.bottom <= approveRect.top + 1,
              actionInViewport: inViewport(actionRect),
              fileInViewport: inViewport(fileRect),
              approveInViewport: inViewport(approveRect),
              approvalsSoFar: fx.approvals.length,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(panelState.expanded).toBe("true");
          expect(panelState.controls).toBe(panelState.panelId);
          expect(panelState.panelRole).toBe("region");
          expect(panelState.panelLabelledBy).toBe(panelState.headingId);
          expect(panelState.actionText).toBe("Merge T-14");
          expect(panelState.fileText).toBe("map.js");
          expect(panelState.approveCountInPanel).toBe(1);
          expect(panelState.approveSlot).toBe("button");
          expect(panelState.approveLabel).toBe("Approve");
          expect(panelState.approveHeight).toBeGreaterThanOrEqual(44);
          expect(panelState.approveWidth).toBeGreaterThanOrEqual(44);
          expect(panelState.actionBeforeApprove).toBe(true);
          expect(panelState.fileBeforeApprove).toBe(true);
          expect(panelState.actionAboveApprove).toBe(true);
          expect(panelState.fileAboveApprove).toBe(true);
          expect(panelState.actionInViewport).toBe(true);
          expect(panelState.fileInViewport).toBe(true);
          expect(panelState.approveInViewport).toBe(true);
          expect(panelState.approvalsSoFar).toBe(0);
          expect(panelState.overflow).toBe(false);

          // Tab into Approve then press Escape: closes panel and restores visible focus to decision trigger
          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () => document.activeElement?.hasAttribute("data-handoff-approve") ?? false,
            ),
          ).toBe(true);

          await page.keyboard.press("Escape");
          await page.waitForFunction((unfocusedShadow: string) => {
            const panel = document.querySelector('[data-slot="handoff-decision-panel"]');
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            );
            return Boolean(
              panel === null &&
                trigger &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== unfocusedShadow,
            );
          }, initial.decisionUnfocusedShadow);

          const afterEscape = await page.evaluate((unfocusedShadow: string) => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            )!;
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              focused: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              focusShadowChanged: getComputedStyle(trigger).boxShadow !== unfocusedShadow,
            };
          }, initial.decisionUnfocusedShadow);

          expect(afterEscape.expanded).toBe("false");
          expect(afterEscape.focused).toBe(true);
          expect(afterEscape.focusVisible).toBe(true);
          expect(afterEscape.focusShadowChanged).toBe(true);

          // Tap / click decision diamond opens panel; Approve fires controlled callback once
          await activateControl(page.locator('button[data-handoff-decision]'), viewport.hasTouch);
          await page.waitForFunction(
            () => document.querySelector('[data-slot="handoff-decision-panel"]') !== null,
          );

          const tapPanelViewport = await page.evaluate(() => {
            const panel = document.querySelector<HTMLElement>(
              '[data-slot="handoff-decision-panel"]',
            )!;
            const actionEl = panel.querySelector<HTMLElement>(
              '[data-slot="handoff-decision-action"]',
            )!;
            const fileEl = panel.querySelector<HTMLElement>(
              '[data-slot="handoff-decision-file"]',
            )!;
            const approveBtn = panel.querySelector<HTMLButtonElement>(
              'button[data-handoff-approve]',
            )!;
            const actionRect = actionEl.getBoundingClientRect();
            const fileRect = fileEl.getBoundingClientRect();
            const approveRect = approveBtn.getBoundingClientRect();
            const inViewport = (rect: DOMRect) =>
              rect.width > 0 &&
              rect.height > 0 &&
              rect.top >= 0 &&
              rect.left >= 0 &&
              rect.bottom <= window.innerHeight &&
              rect.right <= window.innerWidth;
            return {
              actionInViewport: inViewport(actionRect),
              fileInViewport: inViewport(fileRect),
              approveInViewport: inViewport(approveRect),
              actionAboveApprove: actionRect.bottom <= approveRect.top + 1,
              fileAboveApprove: fileRect.bottom <= approveRect.top + 1,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(tapPanelViewport.actionInViewport).toBe(true);
          expect(tapPanelViewport.fileInViewport).toBe(true);
          expect(tapPanelViewport.approveInViewport).toBe(true);
          expect(tapPanelViewport.actionAboveApprove).toBe(true);
          expect(tapPanelViewport.fileAboveApprove).toBe(true);
          expect(tapPanelViewport.overflow).toBe(false);

          await activateControl(page.locator('button[data-handoff-approve]'), viewport.hasTouch);
          await page.waitForFunction(
            () =>
              document
                .querySelector('button[data-handoff-approve]')
                ?.getAttribute("aria-disabled") === "true",
          );

          // Second activation after controlled approved=true is a no-op
          const approveCenter = await page.evaluate(() => {
            const btn = document.querySelector<HTMLButtonElement>('button[data-handoff-approve]');
            if (!btn) return null;
            btn.scrollIntoView({ block: "center", inline: "nearest" });
            const rect = btn.getBoundingClientRect();
            const { clientWidth: vw, clientHeight: vh } = document.documentElement;
            const visible =
              rect.width > 0 &&
              rect.height > 0 &&
              Number(getComputedStyle(btn).opacity) > 0 &&
              rect.left >= -1 &&
              rect.right <= vw + 1 &&
              rect.top >= -1 &&
              rect.bottom <= vh + 1;
            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, visible };
          });
          expect(approveCenter?.visible).toBe(true);
          if (viewport.hasTouch) {
            await page.touchscreen.tap(approveCenter!.x, approveCenter!.y);
          } else {
            await page.mouse.click(approveCenter!.x, approveCenter!.y);
          }

          const afterApprove = await page.evaluate(() => {
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: { approvals: HandoffDecision[] };
            }).__handoffSwimlanesFixture;
            return {
              approvals: fx.approvals.map((d) => ({
                id: d.id,
                action: d.action,
                file: d.file,
                at: d.at,
              })),
              status: document
                .querySelector('[data-slot="handoff-decision-status"]')
                ?.textContent?.trim(),
              statusVariant: document
                .querySelector('[data-slot="handoff-decision-status"]')
                ?.getAttribute("data-variant"),
              panelHeading: document
                .querySelector('[data-slot="handoff-decision-panel-heading"]')
                ?.textContent?.trim(),
              approveText: document
                .querySelector('button[data-handoff-approve]')
                ?.textContent?.trim(),
              storageCount: localStorage.length + sessionStorage.length,
              overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(afterApprove.approvals).toEqual([
            { id: "merge-t14", action: "Merge T-14", file: "map.js", at: "6:58" },
          ]);
          expect(afterApprove.status).toBe("Approved");
          expect(afterApprove.statusVariant).toBe("secondary");
          expect(afterApprove.panelHeading).toBe("Approved");
          expect(afterApprove.approveText).toBe("Approved");
          expect(afterApprove.storageCount).toBe(0);
          expect(afterApprove.overflow).toBe(false);

          // Props-driven reusability check
          const swappedText = await page.evaluate((altSpec: HandoffSwimlanesProps) => {
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: {
                renderSwimlanes: (spec: HandoffSwimlanesProps) => void;
              };
            }).__handoffSwimlanesFixture;
            fx.renderSwimlanes(altSpec);
            return document.getElementById("swimlanes-host")?.textContent ?? "";
          }, ALT_FIXTURE);

          expect(swappedText).toContain("W-9 handoff swimlanes");
          expect(swappedText).toContain("Analyst");
          expect(swappedText).toContain("Operator");
          expect(swappedText).toContain("Publish W-9 · schedule.json");
          expect(swappedText).not.toContain("T-14");
          expect(swappedText).not.toContain("map.js");
          expect(swappedText).not.toContain("label still overlaps at 390 px");
        });
      },
      25_000,
    );

    test(
      `restores visible trigger focus on controlled Escape and approval close, and blocks failed approval (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const unfocusedShadow = await page.evaluate((spec: HandoffSwimlanesProps) => {
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: {
                renderSwimlanes: (
                  next: HandoffSwimlanesProps,
                  options?: { controlled?: boolean; closeOnApprove?: boolean },
                ) => void;
              };
            }).__handoffSwimlanesFixture;
            fx.renderSwimlanes(spec, { controlled: true, closeOnApprove: true });
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            )!;
            return getComputedStyle(trigger).boxShadow;
          }, T14_FIXTURE);

          await page.locator("#before-swimlanes").focus();
          await page.keyboard.press("Tab");
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () => document.querySelector('[data-slot="handoff-decision-panel"]') !== null,
          );
          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () => document.activeElement?.hasAttribute("data-handoff-approve") ?? false,
            ),
          ).toBe(true);

          // Controlled Escape restores visible trigger focus inside viewport
          await page.keyboard.press("Escape");
          await page.waitForFunction((shadow: string) => {
            const panel = document.querySelector('[data-slot="handoff-decision-panel"]');
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            );
            return Boolean(
              panel === null &&
                trigger &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== shadow,
            );
          }, unfocusedShadow);

          const afterControlledEscape = await page.evaluate((shadow: string) => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            )!;
            const rect = trigger.getBoundingClientRect();
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: { approvals: HandoffDecision[] };
            }).__handoffSwimlanesFixture;
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              focused: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              focusShadowChanged: getComputedStyle(trigger).boxShadow !== shadow,
              inViewport:
                rect.width > 0 &&
                rect.height > 0 &&
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= window.innerHeight &&
                rect.right <= window.innerWidth,
              approvalsCount: fx.approvals.length,
            };
          }, unfocusedShadow);

          expect(afterControlledEscape).toEqual({
            expanded: "false",
            focused: true,
            focusVisible: true,
            focusShadowChanged: true,
            inViewport: true,
            approvalsCount: 0,
          });

          // Controlled parent closes on approval with focus inside -> restores visible trigger focus
          await page.keyboard.press("Enter");
          await page.waitForFunction(
            () => document.querySelector('[data-slot="handoff-decision-panel"]') !== null,
          );
          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () => document.activeElement?.hasAttribute("data-handoff-approve") ?? false,
            ),
          ).toBe(true);

          await page.keyboard.press("Enter");
          await page.waitForFunction((shadow: string) => {
            const panel = document.querySelector('[data-slot="handoff-decision-panel"]');
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            );
            return Boolean(
              panel === null &&
                trigger &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== shadow,
            );
          }, unfocusedShadow);

          const afterControlledApprove = await page.evaluate((shadow: string) => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-handoff-decision]',
            )!;
            const rect = trigger.getBoundingClientRect();
            const badge = trigger.querySelector('[data-slot="handoff-decision-status"]');
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: { approvals: HandoffDecision[] };
            }).__handoffSwimlanesFixture;
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              focused: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              focusShadowChanged: getComputedStyle(trigger).boxShadow !== shadow,
              inViewport:
                rect.width > 0 &&
                rect.height > 0 &&
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= window.innerHeight &&
                rect.right <= window.innerWidth,
              status: badge?.textContent?.trim(),
              statusVariant: badge?.getAttribute("data-variant"),
              approvalsCount: fx.approvals.length,
            };
          }, unfocusedShadow);

          expect(afterControlledApprove).toEqual({
            expanded: "false",
            focused: true,
            focusVisible: true,
            focusShadowChanged: true,
            inViewport: true,
            status: "Approved",
            statusVariant: "secondary",
            approvalsCount: 1,
          });

          // Failed status alone cannot show pending or fire onApprove
          const failedSpec: HandoffSwimlanesProps = {
            ...T14_FIXTURE,
            defaultDecisionOpen: true,
            decision: {
              id: "merge-failed",
              action: "Merge T-14",
              file: "map.js",
              at: "6:58",
              status: "failed",
            },
          };
          const failedInitial = await page.evaluate((spec: HandoffSwimlanesProps) => {
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: {
                renderSwimlanes: (next: HandoffSwimlanesProps) => void;
              };
            }).__handoffSwimlanesFixture;
            fx.renderSwimlanes(spec);
            const btn = document.querySelector<HTMLButtonElement>('button[data-handoff-approve]')!;
            btn.scrollIntoView({ block: "center", inline: "nearest" });
            const rect = btn.getBoundingClientRect();
            const badge = document.querySelector('[data-slot="handoff-decision-status"]');
            return {
              hostText: document.getElementById("swimlanes-host")?.textContent ?? "",
              status: badge?.textContent?.trim(),
              statusVariant: badge?.getAttribute("data-variant"),
              heading: document
                .querySelector('[data-slot="handoff-decision-panel-heading"]')
                ?.textContent?.trim(),
              buttonText: btn.textContent?.trim(),
              ariaDisabled: btn.getAttribute("aria-disabled"),
              x: rect.left + rect.width / 2,
              y: rect.top + rect.height / 2,
            };
          }, failedSpec);

          expect(failedInitial.status).toBe("Failed");
          expect(failedInitial.statusVariant).toBe("destructive");
          expect(failedInitial.heading).toBe("Failed");
          expect(failedInitial.buttonText).toBe("Failed");
          expect(failedInitial.ariaDisabled).toBe("true");
          expect(failedInitial.hostText).not.toContain("Pending");

          if (viewport.hasTouch) {
            await page.touchscreen.tap(failedInitial.x, failedInitial.y);
          } else {
            await page.mouse.click(failedInitial.x, failedInitial.y);
          }

          const approvalsAfterFailed = await page.evaluate(() => {
            const fx = (window as unknown as {
              __handoffSwimlanesFixture: { approvals: HandoffDecision[] };
            }).__handoffSwimlanesFixture;
            return fx.approvals.length;
          });
          expect(approvalsAfterFailed).toBe(1);
        });
      },
      25_000,
    );
  }
});
