import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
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
  T14_HANDOFFS,
  T14_LANES,
  T14_STEPS,
} from "../../demos/handoff-practice/data.ts";
import {
  T14_REPLAY_AS_OF,
  T14_RUN_ROWS,
  formatDollars,
} from "../../demos/orchard-practice/data.ts";
import { UNRECORDED_REASON_TEXT } from "../agent-handoff/index.tsx";
import {
  AgentMetroMap,
  UNRECORDED_COST_TEXT,
  buildMetroInterchanges,
  formatInterchangeAction,
  formatInterchangeTime,
  formatMetroSummary,
  resolveStepCost,
  validateAgentMetroMapProps,
  type AgentMetroMapProps,
} from "./index.tsx";

const T14_COST_BY_STEP_ID: Readonly<Record<string, string>> = Object.fromEntries(
  T14_RUN_ROWS.map((row) => [row.id, formatDollars(row.costCents)]),
);

const T14_TIME_PERIOD = T14_REPLAY_AS_OF.split(/\s+/).at(-1);

const T14_METRO_FIXTURE: AgentMetroMapProps = {
  title: "T-14 agent metro map",
  lanes: T14_LANES,
  steps: T14_STEPS,
  handoffs: T14_HANDOFFS,
  costByStepId: T14_COST_BY_STEP_ID,
  timePeriod: T14_TIME_PERIOD,
};

const LONG_STEP_LABELS = ["research", "build", "review"] as const;

const LONG_METRO_FIXTURE: AgentMetroMapProps = {
  title: "Long agent metro map",
  lanes: T14_LANES,
  steps: Array.from({ length: 20 }, (_, i) => {
    const lane = T14_LANES[i % T14_LANES.length]!;
    const isSendBack = i % 6 === 2;
    const startMin = String(i * 2).padStart(2, "0");
    const endMin = String(i * 2 + 1).padStart(2, "0");
    return {
      id: `S${i + 1}`,
      laneId: lane.id,
      label: LONG_STEP_LABELS[i % LONG_STEP_LABELS.length]!,
      window: `7:${startMin}–7:${endMin}`,
      status: isSendBack ? ("failed" as const) : ("done" as const),
      ...(isSendBack ? { statusLabel: "Sent back", note: `retry step ${i + 1}` } : {}),
    };
  }),
};

function measureDesktopGeometry() {
  const mainRect = document.querySelector<HTMLElement>("main")!.getBoundingClientRect();
  const cardRect = document
    .querySelector<HTMLElement>('[data-piece="agent-metro-map"]')!
    .getBoundingClientRect();
  const map = document.querySelector<HTMLElement>('[data-slot="metro-map"]')!;
  const mapRect = map.getBoundingClientRect();

  const lines = Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="metro-line"]'),
  ).map((el) => {
    const r = el.getBoundingClientRect();
    return { id: el.dataset.laneId ?? "", centerY: r.top + r.height / 2 };
  });

  const stations = Array.from(
    document.querySelectorAll<HTMLElement>('[data-slot="metro-station"]'),
  ).map((el) => {
    const r = el.getBoundingClientRect();
    const inner = el.firstElementChild?.getBoundingClientRect();
    const label = el
      .querySelector<HTMLElement>('[data-slot="metro-station-label"]')
      ?.getBoundingClientRect();
    return {
      laneId: el.dataset.laneId ?? "",
      left: r.left,
      right: r.right,
      width: r.width,
      height: r.height,
      centerX: r.left + r.width / 2,
      centerY: r.top + r.height / 2,
      innerLeft: inner?.left ?? 0,
      innerRight: inner?.right ?? 0,
      innerWidth: inner?.width ?? 0,
      innerHeight: inner?.height ?? 0,
      labelWidth: label?.width ?? 0,
      labelHeight: label?.height ?? 0,
    };
  });

  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("button[data-metro-interchange]"),
  ).map((btn) => {
    const r = btn.getBoundingClientRect();
    return {
      left: r.left,
      right: r.right,
      width: r.width,
      height: r.height,
      centerX: r.left + r.width / 2,
      centerY: r.top + r.height / 2,
    };
  });

  const paths = Array.from(
    document.querySelectorAll<SVGPathElement>('[data-slot="metro-transfer-path"]'),
  ).map((path) => {
    const ctm = path.getScreenCTM()!;
    const project = (x: number, y: number) => ({
      x: ctm.a * x + ctm.c * y + ctm.e,
      y: ctm.b * x + ctm.d * y + ctm.f,
    });
    const startRaw = path.getPointAtLength(0);
    const endRaw = path.getPointAtLength(path.getTotalLength());
    const nums = (path.getAttribute("d") ?? "").match(/-?\d+(?:\.\d+)?/g) ?? [];
    const points: Array<{ x: number; y: number }> = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      points.push(project(Number(nums[i]), Number(nums[i + 1])));
    }
    return {
      start: project(startRaw.x, startRaw.y),
      end: project(endRaw.x, endRaw.y),
      points,
    };
  });

  return {
    mainWidth: mainRect.width,
    mainRight: mainRect.right,
    cardRight: cardRect.right,
    mapLeft: mapRect.left,
    mapRight: mapRect.right,
    mapScrollWidth: map.scrollWidth,
    mapClientWidth: map.clientWidth,
    mapScrollLeft: map.scrollLeft,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    lines,
    stations,
    buttons,
    paths,
  };
}

function expectAlignedDesktopGeometry(
  geo: ReturnType<typeof measureDesktopGeometry>,
  opts: {
    expectedSteps: number;
    expectedInterchanges: number;
    expectScrollable: boolean;
    minLabelWidth: number;
  },
): void {
  const expectNear = (actual: number, expected: number, tol = 1.5) => {
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tol);
  };
  expect(geo.overflow).toBe(false);
  expect(geo.mainWidth).toBeLessThanOrEqual(721);
  expect(geo.cardRight).toBeLessThanOrEqual(geo.mainRight + 1);
  expect(geo.mapRight).toBeLessThanOrEqual(geo.cardRight + 1);
  if (opts.expectScrollable) {
    expect(geo.mapScrollWidth).toBeGreaterThan(geo.mapClientWidth + 100);
  } else {
    expect(geo.mapScrollWidth).toBeLessThanOrEqual(geo.mapClientWidth + 1);
  }

  expect(geo.stations).toHaveLength(opts.expectedSteps);
  expect(geo.buttons).toHaveLength(opts.expectedInterchanges);
  expect(geo.paths).toHaveLength(opts.expectedInterchanges);

  const lineCenterById = new Map(geo.lines.map((l) => [l.id, l.centerY]));
  for (let i = 0; i < geo.stations.length; i += 1) {
    const station = geo.stations[i]!;
    expect(station.width).toBeGreaterThanOrEqual(68);
    expect(station.height).toBeGreaterThanOrEqual(36);
    expect(station.innerWidth).toBeGreaterThanOrEqual(32);
    expect(station.innerHeight).toBeGreaterThanOrEqual(28);
    expect(station.innerLeft).toBeGreaterThanOrEqual(station.left - 1);
    expect(station.innerRight).toBeLessThanOrEqual(station.right + 1);
    expect(station.labelWidth).toBeGreaterThanOrEqual(opts.minLabelWidth);
    expect(station.labelHeight).toBeGreaterThanOrEqual(10);
    expect(station.labelHeight).toBeLessThanOrEqual(40);
    expectNear(station.centerY, lineCenterById.get(station.laneId)!, 2);
    if (i > 0) {
      expect(station.left).toBeGreaterThanOrEqual(geo.stations[i - 1]!.right - 1);
    }
  }

  for (let i = 0; i < opts.expectedInterchanges; i += 1) {
    const btn = geo.buttons[i]!;
    const path = geo.paths[i]!;
    const from = geo.stations[i]!;
    const to = geo.stations[i + 1]!;
    expect(btn.width).toBeGreaterThanOrEqual(44);
    expect(btn.height).toBeGreaterThanOrEqual(44);
    expect(btn.left).toBeGreaterThanOrEqual(from.right - 1);
    expect(btn.right).toBeLessThanOrEqual(to.left + 1);
    expectNear(btn.centerY, (from.centerY + to.centerY) / 2, 2);

    expectNear(path.start.x, from.centerX);
    expectNear(path.start.y, from.centerY);
    expectNear(path.end.x, to.centerX);
    expectNear(path.end.y, to.centerY);

    expect(path.points).toHaveLength(4);
    const [p0, bend1, bend2, p3] = path.points;
    expectNear(p0!.x, from.centerX);
    expectNear(p0!.y, from.centerY);
    expectNear(bend1!.x, btn.centerX);
    expectNear(bend1!.y, from.centerY);
    expectNear(bend2!.x, btn.centerX);
    expectNear(bend2!.y, to.centerY);
    expectNear((bend1!.y + bend2!.y) / 2, btn.centerY);
    expectNear(p3!.x, to.centerX);
    expectNear(p3!.y, to.centerY);
  }
}

describe("agent-metro-map pure helpers", () => {
  test("derives T-14 interchange details from input without inventing costs, periods, or reasons", () => {
    const interchanges = buildMetroInterchanges(T14_METRO_FIXTURE);
    expect(interchanges).toHaveLength(4);
    expect(
      interchanges.map((item) => [
        item.index,
        `${item.fromStep.id}->${item.toStep.id}`,
        item.actionSummary,
        item.at,
        item.runCost,
      ]),
    ).toEqual([
      [1, "R1->B1", "Researcher handed off", "6:11 AM", "$0.84"],
      [2, "B1->V1", "Builder handed off", "6:31 AM", "$2.10"],
      [3, "V1->B2", "Reviewer sent back", "6:40 AM", "$0.66"],
      [4, "B2->V2", "Builder handed off", "6:52 AM", "$1.20"],
    ]);

    const third = interchanges[2];
    expect(third?.handoff.kind).toBe("send-back");
    expect(third?.reason).toBe("label still overlaps at 390 px");

    expect(formatInterchangeAction("Reviewer", "send-back")).toBe(
      "Reviewer sent back",
    );
    expect(formatInterchangeAction("Researcher", "handoff")).toBe(
      "Researcher handed off",
    );
    expect(formatInterchangeTime({ window: "6:32–6:40" }, "AM")).toBe(
      "6:40 AM",
    );
    expect(formatInterchangeTime({ window: "6:32–6:40" })).toBe("6:40");
    expect(formatInterchangeTime({ window: "6:32–6:40 PM" }, "AM")).toBe(
      "6:40 PM",
    );
    expect(formatMetroSummary(T14_STEPS, interchanges.map((i) => i.handoff))).toBe(
      "5 runs · 4 interchanges · 1 send-back",
    );
    expect(formatMetroSummary(T14_STEPS, [])).toBe("5 runs · 0 interchanges");

    const withoutCostsOrPeriod = buildMetroInterchanges({
      lanes: T14_LANES,
      steps: T14_STEPS,
      handoffs: T14_HANDOFFS,
    });
    expect(withoutCostsOrPeriod[0]?.reason).toBeUndefined();
    expect(withoutCostsOrPeriod[2]?.runCost).toBeUndefined();
    expect(withoutCostsOrPeriod[2]?.at).toBe("6:40");
    expect(resolveStepCost({ id: "toString" }, {})).toBeUndefined();

    const noCostHtml = renderToStaticMarkup(
      React.createElement(AgentMetroMap, {
        lanes: T14_LANES,
        steps: T14_STEPS,
        handoffs: T14_HANDOFFS,
        defaultSelectedInterchangeId: '["V1","B2"]',
      }),
    );
    expect(noCostHtml).toContain("Reviewer sent back");
    expect(noCostHtml).toContain("label still overlaps at 390 px");
    expect(noCostHtml).toContain("6:40");
    expect(noCostHtml).not.toContain("6:40 AM");
    expect(noCostHtml).toContain(UNRECORDED_COST_TEXT);
    expect(noCostHtml).not.toContain("$");

    const missingReasonHtml = renderToStaticMarkup(
      React.createElement(AgentMetroMap, {
        lanes: T14_LANES,
        steps: T14_STEPS,
        handoffs: T14_HANDOFFS,
        defaultSelectedInterchangeId: '["R1","B1"]',
      }),
    );
    expect(missingReasonHtml).toContain("Researcher handed off");
    expect(missingReasonHtml).toContain(UNRECORDED_REASON_TEXT);
  });

  test("validates props and keeps fixture data out of source", () => {
    expect(() => validateAgentMetroMapProps(T14_METRO_FIXTURE)).not.toThrow();
    expect(() =>
      validateAgentMetroMapProps({ ...T14_METRO_FIXTURE, lanes: [] }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        steps: [{ ...T14_STEPS[0]!, laneId: "missing" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        handoffs: [{ fromStepId: "R1", toStepId: "V1" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        handoffs: [
          { id: "dup", fromStepId: "R1", toStepId: "B1" },
          { id: " dup ", fromStepId: "B1", toStepId: "V1" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateAgentMetroMapProps({
        ...T14_METRO_FIXTURE,
        costByStepId: { V1: 66 as unknown as string },
      }),
    ).toThrow(TypeError);

    const source = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(source).not.toMatch(
      /T-14|Reviewer|label still overlaps|0\.66|6:40|affectui|https?:\/\//i,
    );
  });
});

describe("agent-metro-map browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-metro-map",
      title: "AgentMetroMap interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-metro",
      beforeLabel: "Before metro map",
      hostId: "metro-host",
      afterId: "after-metro",
      afterLabel: "After metro map",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentMetroMap,
  type AgentMetroMapProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentMetroMapProps = ${JSON.stringify(T14_METRO_FIXTURE)};
const root = createRoot(document.getElementById("metro-host")!);
const renderSpec = (spec: AgentMetroMapProps) => {
  flushSync(() => {
    root.render(<AgentMetroMap {...spec} />);
  });
};
renderSpec(DEFAULT_SPEC);
(window as unknown as { __renderMetroSpec: (spec: AgentMetroMapProps) => void }).__renderMetroSpec = renderSpec;
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `renders responsive transit map or phone list, opens interchange 3 with T-14 details, and restores focus on Escape (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>(
              '[data-piece="agent-metro-map"]',
            )!;
            const cardStyle = getComputedStyle(card);
            const cardRect = card.getBoundingClientRect();
            const map = document.querySelector<HTMLElement>(
              '[data-slot="metro-map"]',
            )!;
            const mapStyle = getComputedStyle(map);
            const mapRect = map.getBoundingClientRect();
            const tracksSvg = document.querySelector<SVGSVGElement>(
              '[data-slot="metro-tracks-svg"]',
            );
            const tracksRect = tracksSvg?.getBoundingClientRect();
            const lines = Array.from(
              document.querySelectorAll<HTMLElement>('[data-slot="metro-line"]'),
            ).map((el) => {
              const r = el.getBoundingClientRect();
              return {
                id: el.dataset.laneId,
                label: el
                  .querySelector('[data-slot="metro-line-label"]')
                  ?.textContent?.trim(),
                display: getComputedStyle(el).display,
                top: r.top,
                centerY: r.top + r.height / 2,
                width: r.width,
              };
            });
            const desktopStations = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="metro-station"]',
              ),
            ).map((el) => {
              const r = el.getBoundingClientRect();
              return {
                id: el.dataset.stepId,
                laneId: el.dataset.laneId,
                display: getComputedStyle(el).display,
                left: r.left,
                right: r.right,
                centerX: r.left + r.width / 2,
                centerY: r.top + r.height / 2,
                width: r.width,
              };
            });
            const phoneStations = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="metro-phone-station"]',
              ),
            ).map((el) => {
              const r = el.getBoundingClientRect();
              return {
                id: el.dataset.stepId,
                display: getComputedStyle(el).display,
                left: r.left,
                top: r.top,
                bottom: r.bottom,
                width: r.width,
              };
            });
            const buttons = Array.from(
              document.querySelectorAll<HTMLButtonElement>(
                "button[data-metro-interchange]",
              ),
            ).map((btn) => {
              const r = btn.getBoundingClientRect();
              return {
                index: btn.dataset.metroInterchange,
                slot: btn.getAttribute("data-slot"),
                kind: btn.dataset.handoffKind,
                expanded: btn.getAttribute("aria-expanded"),
                ariaLabel: btn.getAttribute("aria-label"),
                left: r.left,
                top: r.top,
                bottom: r.bottom,
                right: r.right,
                centerX: r.left + r.width / 2,
                centerY: r.top + r.height / 2,
                width: r.width,
                height: r.height,
                unfocusedShadow: getComputedStyle(btn).boxShadow,
              };
            });

            return {
              cardSlot: card.getAttribute("data-slot"),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              cardRight: cardRect.right,
              summary: document
                .querySelector('[data-slot="metro-summary"]')
                ?.textContent?.trim(),
              mapDisplay: mapStyle.display,
              mapRect: {
                left: mapRect.left,
                right: mapRect.right,
                top: mapRect.top,
                bottom: mapRect.bottom,
                width: mapRect.width,
              },
              tracksDisplay: tracksSvg ? getComputedStyle(tracksSvg).display : "none",
              tracksWidth: tracksRect?.width ?? 0,
              lines,
              desktopStations,
              phoneStations,
              buttons,
              hasDetailOpen:
                document.querySelector('[data-slot="metro-detail"]') !== null,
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
          expect(initial.summary).toBe("5 runs · 4 interchanges · 1 send-back");
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);
          expect(initial.buttons.map((b) => [b.index, b.kind, b.slot, b.expanded])).toEqual([
            ["1", "handoff", "button", "false"],
            ["2", "handoff", "button", "false"],
            ["3", "send-back", "button", "false"],
            ["4", "handoff", "button", "false"],
          ]);
          for (const btn of initial.buttons) {
            expect(btn.width).toBeGreaterThanOrEqual(44);
            expect(btn.height).toBeGreaterThanOrEqual(44);
            expect(btn.right).toBeLessThanOrEqual(viewport.width + 1);
            expect(btn.ariaLabel).toContain(`Interchange ${btn.index}:`);
          }

          if (viewport.width < 768) {
            // Phone: vertical list only, no wide transit map
            expect(initial.mapDisplay).toBe("flex");
            expect(initial.tracksDisplay).toBe("none");
            expect(initial.tracksWidth).toBe(0);
            for (const line of initial.lines) {
              expect(line.display).toBe("none");
              expect(line.width).toBe(0);
            }
            for (const station of initial.desktopStations) {
              expect(station.display).toBe("none");
              expect(station.width).toBe(0);
            }
            expect(initial.phoneStations).toHaveLength(5);
            for (const station of initial.phoneStations) {
              expect(station.display).not.toBe("none");
              expect(station.width).toBeGreaterThan(0);
            }
            for (let i = 1; i < initial.phoneStations.length; i += 1) {
              expect(initial.phoneStations[i]!.top).toBeGreaterThanOrEqual(
                initial.phoneStations[i - 1]!.bottom - 1,
              );
              expect(
                Math.abs(
                  initial.phoneStations[i]!.left -
                    initial.phoneStations[0]!.left,
                ),
              ).toBeLessThanOrEqual(2);
            }
            for (let i = 1; i < initial.buttons.length; i += 1) {
              expect(initial.buttons[i]!.top).toBeGreaterThanOrEqual(
                initial.buttons[i - 1]!.bottom - 1,
              );
            }
          } else {
            // Desktop: horizontal transit map with interactive interchanges on each transfer
            expect(initial.mapDisplay).toBe("grid");
            expect(initial.mapRect.width).toBeGreaterThan(0);
            expect(initial.mapRect.right).toBeLessThanOrEqual(
              initial.cardRight + 1,
            );
            expect(initial.tracksDisplay).not.toBe("none");
            expect(initial.tracksWidth).toBeGreaterThan(0);
            expect(initial.lines.map((l) => l.label)).toEqual([
              "Researcher",
              "Builder",
              "Reviewer",
            ]);
            expect(initial.lines[0]!.top).toBeLessThan(initial.lines[1]!.top);
            expect(initial.lines[1]!.top).toBeLessThan(initial.lines[2]!.top);

            const lineCenterById = new Map(
              initial.lines.map((l) => [l.id, l.centerY]),
            );
            expect(initial.desktopStations.map((s) => s.id)).toEqual([
              "R1",
              "B1",
              "V1",
              "B2",
              "V2",
            ]);
            for (let i = 1; i < initial.desktopStations.length; i += 1) {
              expect(initial.desktopStations[i]!.left).toBeGreaterThan(
                initial.desktopStations[i - 1]!.left,
              );
            }
            for (const station of initial.desktopStations) {
              const lineY = lineCenterById.get(station.laneId)!;
              expect(Math.abs(station.centerY - lineY)).toBeLessThanOrEqual(4);
            }
            for (const station of initial.phoneStations) {
              expect(station.display).toBe("none");
            }
            for (let i = 0; i < initial.buttons.length; i += 1) {
              const btn = initial.buttons[i]!;
              const fromStation = initial.desktopStations[i]!;
              const toStation = initial.desktopStations[i + 1]!;
              const expectedY =
                (lineCenterById.get(fromStation.laneId)! +
                  lineCenterById.get(toStation.laneId)!) /
                2;
              expect(btn.left).toBeGreaterThanOrEqual(initial.mapRect.left - 1);
              expect(btn.right).toBeLessThanOrEqual(initial.mapRect.right + 1);
              expect(btn.top).toBeGreaterThanOrEqual(initial.mapRect.top - 1);
              expect(btn.bottom).toBeLessThanOrEqual(initial.mapRect.bottom + 1);
              expect(btn.centerX).toBeGreaterThan(fromStation.centerX);
              expect(btn.centerX).toBeLessThan(toStation.centerX);
              expect(Math.abs(btn.centerY - expectedY)).toBeLessThanOrEqual(4);
              if (i > 0) {
                expect(btn.left).toBeGreaterThan(initial.buttons[i - 1]!.left);
              }
            }

            const initialGeo = await page.evaluate(measureDesktopGeometry);
            expectAlignedDesktopGeometry(initialGeo, {
              expectedSteps: 5,
              expectedInterchanges: 4,
              expectScrollable: false,
              minLabelWidth: 10,
            });

            await page.locator('button[data-metro-interchange="3"]').hover();
            const sendBackSurfaces = await page.evaluate(async () => {
              await new Promise<void>((done) =>
                requestAnimationFrame(() => requestAnimationFrame(() => done())),
              );
              const btn = document.querySelector<HTMLButtonElement>(
                'button[data-metro-interchange="3"]',
              )!;
              await Promise.allSettled(btn.getAnimations().map((a) => a.finished));
              const v1Card = document.querySelector<HTMLElement>(
                '[data-slot="metro-station"][data-step-id="V1"] > div',
              )!;
              const path = document.querySelector<SVGPathElement>(
                '[data-slot="metro-transfer-path"][data-interchange-index="3"]',
              )!;
              const canvas = document.createElement("canvas");
              canvas.width = 1;
              canvas.height = 1;
              const ctx = canvas.getContext("2d")!;
              const sample = (cssColor: string) => {
                ctx.clearRect(0, 0, 1, 1);
                ctx.fillStyle = "rgba(0, 0, 0, 0)";
                ctx.fillStyle = cssColor;
                ctx.fillRect(0, 0, 1, 1);
                const d = ctx.getImageData(0, 0, 1, 1).data;
                return [d[0]!, d[1]!, d[2]!, d[3]!] as const;
              };
              const lum = (rgba: readonly [number, number, number, number]) => {
                const lin = (c: number) => {
                  const v = c / 255;
                  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
                };
                return 0.2126 * lin(rgba[0]) + 0.7152 * lin(rgba[1]) + 0.0722 * lin(rgba[2]);
              };
              const v1Bg = sample(getComputedStyle(v1Card).backgroundColor);
              const btnStyle = getComputedStyle(btn);
              const btnBg = sample(btnStyle.backgroundColor);
              const btnFg = sample(btnStyle.color);
              const la = lum(btnFg);
              const lb = lum(btnBg);
              return {
                v1Bg,
                hovered: btn.matches(":hover"),
                btnBg,
                btnContrast: (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05),
                returnCueDash: path.getAttribute("stroke-dasharray"),
                returnCueGlyph: btn.querySelector('[data-slot="metro-interchange-node"]')?.textContent?.trim(),
              };
            });
            await page.mouse.move(0, 0);
            expect(sendBackSurfaces.v1Bg[3]).toBe(255);
            expect(sendBackSurfaces.v1Bg[0]).toBeGreaterThan(sendBackSurfaces.v1Bg[1]);
            expect(sendBackSurfaces.hovered).toBe(true);
            expect(sendBackSurfaces.btnBg[3]).toBe(255);
            expect(sendBackSurfaces.btnBg[0]).toBeGreaterThan(sendBackSurfaces.btnBg[1]);
            expect(sendBackSurfaces.btnContrast).toBeGreaterThanOrEqual(4.5);
            expect(sendBackSurfaces.returnCueDash).toBe("6 4");
            expect(sendBackSurfaces.returnCueGlyph).toBe("3↩");
          }

          const firstUnfocusedShadow = initial.buttons[0]!.unfocusedShadow;
          const thirdUnfocusedShadow = initial.buttons[2]!.unfocusedShadow;

          const readMapFocus = () =>
            page.evaluate(() => {
              const card = document.querySelector<HTMLElement>(
                '[data-piece="agent-metro-map"]',
              )!;
              const map = document.querySelector<HTMLElement>(
                '[data-slot="metro-map"]',
              )!;
              const idle = document.querySelector<HTMLButtonElement>(
                'button[data-metro-interchange="1"]',
              )!;
              const style = getComputedStyle(map);
              return {
                forced: window.matchMedia("(forced-colors: active)").matches,
                role: map.getAttribute("role"),
                active: document.activeElement === map,
                focusVisible: map.matches(":focus-visible"),
                boxShadow: style.boxShadow,
                outlineStyle: style.outlineStyle,
                outlineWidth: parseFloat(style.outlineWidth),
                outlineOffset: parseFloat(style.outlineOffset),
                outlineColor: style.outlineColor,
                transitionProperty: style.transitionProperty,
                cardBg: getComputedStyle(card).backgroundColor,
                mapBg: style.backgroundColor,
                idleOutlineStyle: getComputedStyle(idle).outlineStyle,
              };
            });

          const tabToInterchange3 = async () => {
            await page.locator("#before-metro").focus();
            await page.keyboard.press("Tab");
            const normalMapFocus = await readMapFocus();
            expect(normalMapFocus.forced).toBe(false);
            expect(normalMapFocus.role).toBe("group");
            expect(normalMapFocus.active).toBe(true);
            expect(normalMapFocus.focusVisible).toBe(true);
            expect(normalMapFocus.boxShadow).not.toBe("none");
            expect(normalMapFocus.outlineStyle).toBe("none");

            await page.emulateMedia({ forcedColors: "active" });
            try {
              const forcedMapFocus = await readMapFocus();
              expect(forcedMapFocus.forced).toBe(true);
              expect(forcedMapFocus.role).toBe("group");
              expect(forcedMapFocus.active).toBe(true);
              expect(forcedMapFocus.focusVisible).toBe(true);
              expect(forcedMapFocus.boxShadow).toBe("none");
              expect(forcedMapFocus.outlineStyle).toBe("solid");
              expect(forcedMapFocus.outlineWidth).toBeGreaterThanOrEqual(2);
              expect(forcedMapFocus.outlineOffset).toBeGreaterThanOrEqual(2);
              expect(forcedMapFocus.outlineColor).not.toBe("rgba(0, 0, 0, 0)");
              expect(forcedMapFocus.outlineColor).not.toBe("transparent");
              expect(forcedMapFocus.outlineColor).not.toBe(
                forcedMapFocus.cardBg,
              );
              expect(forcedMapFocus.outlineColor).not.toBe(
                forcedMapFocus.mapBg,
              );
              expect(forcedMapFocus.transitionProperty).toBe("none");
              expect(forcedMapFocus.idleOutlineStyle).toBe("none");
            } finally {
              await page.emulateMedia({ forcedColors: "none" });
            }

            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
          };

          // Tap on phone, or click then Tab+Enter on desktop to open interchange 3
          if (viewport.hasTouch) {
            await activateControl(
              page.locator('button[data-metro-interchange="3"]'),
              true,
            );
          } else {
            await activateControl(
              page.locator('button[data-metro-interchange="3"]'),
              false,
            );
            await page.waitForFunction(
              () => document.querySelector('[data-slot="metro-detail"]') !== null,
            );
            const clickedDetail = await page.evaluate(() => ({
              expanded: document
                .querySelector('button[data-metro-interchange="3"]')
                ?.getAttribute("aria-expanded"),
              action: document
                .querySelector('[data-slot="metro-detail-action"]')
                ?.textContent?.trim(),
              reason: document
                .querySelector('[data-slot="metro-detail-reason"]')
                ?.textContent?.trim(),
              time: document
                .querySelector('[data-slot="metro-detail-time"]')
                ?.textContent?.trim(),
              cost: document
                .querySelector('[data-slot="metro-detail-cost"]')
                ?.textContent?.trim(),
            }));
            expect(clickedDetail).toEqual({
              expanded: "true",
              action: "Reviewer sent back",
              reason: "label still overlaps at 390 px",
              time: "6:40 AM",
              cost: "$0.66",
            });
            await activateControl(
              page.locator("button[data-metro-detail-close]"),
              false,
            );
            await page.waitForFunction(
              () => document.querySelector('[data-slot="metro-detail"]') === null,
            );

            await tabToInterchange3();
            await page.waitForFunction((unfocusedShadow: string) => {
              const el = document.querySelector<HTMLButtonElement>(
                'button[data-metro-interchange="3"]',
              );
              return Boolean(
                el &&
                  document.activeElement === el &&
                  el.matches(":focus-visible") &&
                  getComputedStyle(el).boxShadow !== unfocusedShadow,
              );
            }, thirdUnfocusedShadow);
            await page.keyboard.press("Enter");
          }

          await page.waitForFunction(
            () => document.querySelector('[data-slot="metro-detail"]') !== null,
          );

          const opened = await page.evaluate(() => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-metro-interchange="3"]',
            )!;
            const detail = document.querySelector<HTMLElement>(
              '[data-slot="metro-detail"]',
            )!;
            const heading = detail.querySelector<HTMLElement>(
              '[data-slot="metro-detail-heading"]',
            )!;
            const closeBtn = detail.querySelector<HTMLButtonElement>(
              "button[data-metro-detail-close]",
            )!;
            const closeRect = closeBtn.getBoundingClientRect();
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              controls: trigger.getAttribute("aria-controls"),
              detailId: detail.id,
              detailRole: detail.getAttribute("role"),
              detailLabelledBy: detail.getAttribute("aria-labelledby"),
              headingId: heading.id,
              action: detail
                .querySelector('[data-slot="metro-detail-action"]')
                ?.textContent?.trim(),
              reason: detail
                .querySelector('[data-slot="metro-detail-reason"]')
                ?.textContent?.trim(),
              time: detail
                .querySelector('[data-slot="metro-detail-time"]')
                ?.textContent?.trim(),
              cost: detail
                .querySelector('[data-slot="metro-detail-cost"]')
                ?.textContent?.trim(),
              detailText: detail.textContent?.replace(/\s+/g, " ").trim(),
              closeSlot: closeBtn.getAttribute("data-slot"),
              closeWidth: closeRect.width,
              closeHeight: closeRect.height,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          });

          expect(opened.expanded).toBe("true");
          expect(opened.controls).toBe(opened.detailId);
          expect(opened.detailRole).toBe("region");
          expect(opened.detailLabelledBy).toBe(opened.headingId);
          expect(opened.action).toBe("Reviewer sent back");
          expect(opened.reason).toBe("label still overlaps at 390 px");
          expect(opened.time).toBe("6:40 AM");
          expect(opened.cost).toBe("$0.66");
          expect(opened.detailText).toMatch(/Run cost \$0\.66/);
          expect(opened.closeSlot).toBe("collapsible-trigger");
          expect(opened.closeWidth).toBeGreaterThanOrEqual(44);
          expect(opened.closeHeight).toBeGreaterThanOrEqual(44);
          expect(opened.overflow).toBe(false);

          if (viewport.hasTouch) {
            // Touch Close button closes detail cleanly on phone
            await activateControl(
              page.locator("button[data-metro-detail-close]"),
              true,
            );
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="metro-detail"]') === null,
            );

            // Keyboard Tab+Enter on interchange 3 moves focus to Close -> Escape returns focus
            await tabToInterchange3();
            await page.keyboard.press("Enter");
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="metro-detail"]') !== null,
            );
          }

          // Keyboard open moves focus directly to the detail Close button, then Escape returns focus to interchange 3
          expect(
            await page.evaluate(() => {
              const closeBtn = document.querySelector<HTMLButtonElement>(
                "button[data-metro-detail-close]",
              );
              const heading = document.querySelector<HTMLElement>(
                '[data-slot="metro-detail-heading"]',
              );
              if (!closeBtn || !heading) return false;
              const closeRect = closeBtn.getBoundingClientRect();
              const headingRect = heading.getBoundingClientRect();
              const vh =
                document.documentElement.clientHeight || window.innerHeight;
              const vw =
                document.documentElement.clientWidth || window.innerWidth;
              return Boolean(
                document.activeElement === closeBtn &&
                  closeBtn.matches(":focus-visible") &&
                  closeRect.top >= 4 &&
                  closeRect.bottom <= vh - 4 &&
                  closeRect.left >= 4 &&
                  closeRect.right <= vw - 4 &&
                  headingRect.top >= -1 &&
                  headingRect.bottom <= vh + 1,
              );
            }),
          ).toBe(true);

          await page.keyboard.press("Escape");
          await page.waitForFunction((unfocusedShadow: string) => {
            const detail = document.querySelector('[data-slot="metro-detail"]');
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-metro-interchange="3"]',
            );
            return Boolean(
              detail === null &&
                trigger &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== unfocusedShadow,
            );
          }, thirdUnfocusedShadow);

          const afterEscape = await page.evaluate((unfocusedShadow: string) => {
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-metro-interchange="3"]',
            )!;
            const rect = trigger.getBoundingClientRect();
            return {
              expanded: trigger.getAttribute("aria-expanded"),
              focused: document.activeElement === trigger,
              focusVisible: trigger.matches(":focus-visible"),
              focusShadowChanged:
                getComputedStyle(trigger).boxShadow !== unfocusedShadow,
              inViewport:
                rect.width > 0 &&
                rect.height > 0 &&
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= window.innerHeight &&
                rect.right <= window.innerWidth,
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
            };
          }, thirdUnfocusedShadow);

          expect(afterEscape).toEqual({
            expanded: "false",
            focused: true,
            focusVisible: true,
            focusShadowChanged: true,
            inViewport: true,
            overflow: false,
          });

          if (viewport.width < 768) {
            try {
              for (const phoneVp of [
                { width: 390, height: 844 },
                { width: 320, height: 568 },
              ]) {
                await page.setViewportSize(phoneVp);
                for (const forcedColors of ["none", "active"] as const) {
                  await page.emulateMedia({ forcedColors });
                  await page.evaluate(() => window.scrollTo(0, 0));
                  await page.locator("#before-metro").focus();
                  await page.keyboard.press("Tab");
                  await page.keyboard.press("Tab");
                  await page.waitForFunction(() => {
                    const el = document.querySelector<HTMLButtonElement>('button[data-metro-interchange="1"]');
                    return Boolean(el && document.activeElement === el && el.matches(":focus-visible"));
                  });

                  await page.keyboard.press("Enter");
                  await page.waitForFunction(
                    () => document.querySelector('[data-slot="metro-detail"]')?.getAttribute("data-interchange-index") === "1",
                  );

                  const afterEnter = await page.evaluate((unfocusedShadow: string) => {
                    const trigger = document.querySelector<HTMLButtonElement>('button[data-metro-interchange="1"]')!;
                    const detail = document.querySelector<HTMLElement>('[data-slot="metro-detail"]')!;
                    const heading = detail.querySelector<HTMLElement>('[data-slot="metro-detail-heading"]')!;
                    const action = detail.querySelector<HTMLElement>('[data-slot="metro-detail-action"]')!;
                    const reason = detail.querySelector<HTMLElement>(
                      '[data-slot="metro-detail-reason"], [data-slot="metro-detail-reason-missing"]',
                    )!;
                    const closeBtn = detail.querySelector<HTMLButtonElement>("button[data-metro-detail-close]")!;
                    const detailRect = detail.getBoundingClientRect();
                    const headingRect = heading.getBoundingClientRect();
                    const actionRect = action.getBoundingClientRect();
                    const reasonRect = reason.getBoundingClientRect();
                    const closeRect = closeBtn.getBoundingClientRect();
                    const style = getComputedStyle(closeBtn);
                    const vh = document.documentElement.clientHeight || window.innerHeight;
                    const vw = document.documentElement.clientWidth || window.innerWidth;
                    const inView = (rect: DOMRect) =>
                      rect.width > 0 &&
                      rect.height > 0 &&
                      rect.top >= -1 &&
                      rect.bottom <= vh + 1 &&
                      rect.left >= -1 &&
                      rect.right <= vw + 1;
                    return {
                      forced: window.matchMedia("(forced-colors: active)").matches,
                      focused: document.activeElement === closeBtn,
                      focusVisible: closeBtn.matches(":focus-visible"),
                      expanded: trigger.getAttribute("aria-expanded"),
                      closeTop: closeRect.top,
                      closeBottom: closeRect.bottom,
                      closeLeft: closeRect.left,
                      closeRight: closeRect.right,
                      vh,
                      vw,
                      detailInView: inView(detailRect),
                      headingInView: inView(headingRect),
                      actionInView: inView(actionRect),
                      reasonInView: inView(reasonRect),
                      boxShadowChanged: style.boxShadow !== unfocusedShadow && style.boxShadow !== "none",
                      outlineStyle: style.outlineStyle,
                      outlineWidth: parseFloat(style.outlineWidth),
                      outlineOffset: parseFloat(style.outlineOffset),
                      detailAction: action.textContent?.trim(),
                    };
                  }, firstUnfocusedShadow);

                  expect(afterEnter.forced).toBe(forcedColors === "active");
                  expect(afterEnter.focused).toBe(true);
                  expect(afterEnter.focusVisible).toBe(true);
                  expect(afterEnter.expanded).toBe("true");
                  expect(afterEnter.closeTop).toBeGreaterThanOrEqual(4);
                  expect(afterEnter.closeBottom).toBeLessThanOrEqual(afterEnter.vh - 4);
                  expect(afterEnter.closeLeft).toBeGreaterThanOrEqual(4);
                  expect(afterEnter.closeRight).toBeLessThanOrEqual(afterEnter.vw - 4);
                  expect(afterEnter.detailInView).toBe(true);
                  expect(afterEnter.headingInView).toBe(true);
                  expect(afterEnter.actionInView).toBe(true);
                  expect(afterEnter.reasonInView).toBe(true);
                  if (forcedColors === "active") {
                    expect(afterEnter.outlineStyle).toBe("solid");
                    expect(afterEnter.outlineWidth).toBeGreaterThanOrEqual(2);
                    expect(afterEnter.outlineOffset).toBeGreaterThanOrEqual(2);
                  } else {
                    expect(afterEnter.boxShadowChanged).toBe(true);
                  }
                  expect(afterEnter.detailAction).toBe("Researcher handed off");

                  await page.keyboard.press(forcedColors === "active" ? "Enter" : "Escape");
                  await page.waitForFunction(() => {
                    const trigger = document.querySelector<HTMLButtonElement>('button[data-metro-interchange="1"]');
                    if (!trigger) return false;
                    const rect = trigger.getBoundingClientRect();
                    const vh = document.documentElement.clientHeight || window.innerHeight;
                    return Boolean(
                      document.querySelector('[data-slot="metro-detail"]') === null &&
                        document.activeElement === trigger &&
                        trigger.matches(":focus-visible") &&
                        rect.top >= 0 &&
                        rect.bottom <= vh,
                    );
                  });
                }
              }

              await page.emulateMedia({ forcedColors: "none" });
              await page.evaluate(() => window.scrollTo(0, 0));
              await activateControl(page.locator('button[data-metro-interchange="1"]'), true);
              await page.waitForFunction(
                () => document.querySelector('[data-slot="metro-detail"]')?.getAttribute("data-interchange-index") === "1",
              );
              const afterTap = await page.evaluate(() => {
                const detail = document.querySelector<HTMLElement>('[data-slot="metro-detail"]')!;
                const closeBtn = detail.querySelector<HTMLButtonElement>("button[data-metro-detail-close]")!;
                const detailRect = detail.getBoundingClientRect();
                const closeRect = closeBtn.getBoundingClientRect();
                const vh = document.documentElement.clientHeight || window.innerHeight;
                return {
                  detailInView: detailRect.top >= -1 && detailRect.bottom <= vh + 1,
                  closeInView: closeRect.top >= -1 && closeRect.bottom <= vh + 1,
                  action: detail.querySelector('[data-slot="metro-detail-action"]')?.textContent?.trim(),
                };
              });
              expect(afterTap).toEqual({
                detailInView: true,
                closeInView: true,
                action: "Researcher handed off",
              });
              await activateControl(page.locator("button[data-metro-detail-close]"), true);
              await page.waitForFunction(() => document.querySelector('[data-slot="metro-detail"]') === null);
            } finally {
              await page.emulateMedia({ forcedColors: "none" });
              await page.setViewportSize({ width: viewport.width, height: viewport.height });
            }
          }

          if (viewport.width >= 768) {
            await page.evaluate((spec: AgentMetroMapProps) => {
              (
                window as unknown as {
                  __renderMetroSpec: (next: AgentMetroMapProps) => void;
                }
              ).__renderMetroSpec(spec);
            }, LONG_METRO_FIXTURE);
            const longGeo = await page.evaluate(measureDesktopGeometry);
            expectAlignedDesktopGeometry(longGeo, {
              expectedSteps: 20,
              expectedInterchanges: 19,
              expectScrollable: true,
              minLabelWidth: 20,
            });

            await page.evaluate(() => {
              const map = document.querySelector<HTMLElement>(
                '[data-slot="metro-map"]',
              )!;
              map.scrollLeft = map.scrollWidth;
            });
            const scrolledGeo = await page.evaluate(measureDesktopGeometry);
            expect(scrolledGeo.mapScrollLeft).toBeGreaterThan(0);
            expectAlignedDesktopGeometry(scrolledGeo, {
              expectedSteps: 20,
              expectedInterchanges: 19,
              expectScrollable: true,
              minLabelWidth: 20,
            });
            const lastStation = scrolledGeo.stations[19]!;
            const lastButton = scrolledGeo.buttons[18]!;
            expect(lastStation.right).toBeLessThanOrEqual(
              scrolledGeo.mapRight + 1,
            );
            expect(lastStation.left).toBeGreaterThanOrEqual(
              scrolledGeo.mapLeft - 1,
            );
            expect(lastButton.right).toBeLessThanOrEqual(
              scrolledGeo.mapRight + 1,
            );
            expect(lastButton.left).toBeGreaterThanOrEqual(
              scrolledGeo.mapLeft - 1,
            );

            await page.evaluate((spec: AgentMetroMapProps) => {
              (
                window as unknown as {
                  __renderMetroSpec: (next: AgentMetroMapProps) => void;
                }
              ).__renderMetroSpec(spec);
              document.querySelector<HTMLElement>(
                '[data-slot="metro-map"]',
              )!.scrollLeft = 0;
            }, { ...LONG_METRO_FIXTURE, handoffs: [] });
            await page.locator("#before-metro").focus();
            const emptyBefore = await page.evaluate(() => {
              const map = document.querySelector<HTMLElement>(
                '[data-slot="metro-map"]',
              )!;
              return {
                interchanges: document.querySelectorAll(
                  "button[data-metro-interchange]",
                ).length,
                tabIndexAttr: map.getAttribute("tabindex"),
                tabIndex: map.tabIndex,
                scrollWidth: map.scrollWidth,
                clientWidth: map.clientWidth,
                scrollLeft: map.scrollLeft,
                unfocusedShadow: getComputedStyle(map).boxShadow,
              };
            });
            expect(emptyBefore.interchanges).toBe(0);
            expect(emptyBefore.tabIndexAttr).toBe("0");
            expect(emptyBefore.tabIndex).toBe(0);
            expect(emptyBefore.scrollWidth).toBeGreaterThan(
              emptyBefore.clientWidth + 100,
            );
            expect(emptyBefore.scrollLeft).toBe(0);

            await page.keyboard.press("Tab");
            await page.waitForFunction((unfocusedShadow: string) => {
              const map = document.querySelector<HTMLElement>(
                '[data-slot="metro-map"]',
              );
              return Boolean(
                map &&
                  document.activeElement === map &&
                  map.matches(":focus-visible") &&
                  getComputedStyle(map).boxShadow !== unfocusedShadow,
              );
            }, emptyBefore.unfocusedShadow);

            await page.keyboard.press("ArrowRight");
            await page.waitForFunction(() => {
              const map = document.querySelector<HTMLElement>(
                '[data-slot="metro-map"]',
              );
              return Boolean(map && map.scrollLeft > 0);
            });
          }
        });
      },
      25_000,
    );
  }
});
