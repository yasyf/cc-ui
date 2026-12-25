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
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { activateControl } from "../../../test/applet-browser-helpers.ts";
import {
  AgentSequence,
  NO_ARGUMENTS_TEXT,
  UNPAIRED_REPLIES_TEXT,
  formatSequenceOutcomeLine,
  formatSequenceSummary,
  getSequenceOutcomeLabel,
  summarizeSequenceCalls,
  validateAgentSequenceProps,
  type AgentSequenceCall,
  type AgentSequenceProps,
} from "./index.tsx";

const REPO_ROOT = resolve(import.meta.dir, "../../..");

const REVIEWER_V1_CALLS: readonly AgentSequenceCall[] = [
  {
    id: "call-1",
    actor: "Reviewer V1",
    tool: "read_file",
    at: "6:32 AM",
    outcome: "succeeded",
    duration: "40 ms",
    cleanedArguments: [{ name: "path", value: "site/map.js" }],
  },
  {
    id: "call-2",
    actor: "Reviewer V1",
    tool: "run_tests",
    at: "6:33 AM",
    outcome: "failed",
    duration: "12.4 s",
    cleanedArguments: [
      { name: "filter", value: "map label 390" },
      { name: "token", value: "[removed by ccu]" },
    ],
  },
  {
    id: "call-3",
    actor: "Reviewer V1",
    tool: "grep",
    at: "6:39 AM",
    outcome: "succeeded",
    duration: "0.2 s",
    cleanedArguments: [{ name: "pattern", value: "label-width" }],
  },
];

const REVIEWER_V1_FIXTURE: AgentSequenceProps = {
  title: "Reviewer V1 tool calls",
  calls: REVIEWER_V1_CALLS,
};

const NARROW_320_VIEWPORT: PieceViewport = {
  name: "narrow-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const LONG_NARROW_FIXTURE: AgentSequenceProps = {
  title: "Narrow_320_tool_call_sequence_verification_000001",
  defaultSelectedId: "long-2",
  calls: [
    {
      id: "long-1",
      actor: "Reviewer_V1_narrow_viewport_actor_identifier_001",
      tool: "read_project_source_file_narrow_check_000001",
      at: "2026-12-25T06:32:00Z",
      outcome: "succeeded",
      duration: "40 ms",
      cleanedArguments: [
        {
          name: "source_path_identifier",
          value: "site/components/map/label_width_narrow_viewport_check.js",
        },
      ],
    },
    {
      id: "long-2",
      actor: "Reviewer_V1_narrow_viewport_actor_identifier_001",
      tool: "run_verification_test_suite_narrow_check_000002",
      at: "2026-12-25T06:33:00Z",
      outcome: "failed",
      duration: "12.4 s",
      cleanedArguments: [
        {
          name: "filter_expression_key_000001",
          value: "map_label_390_unbroken_narrow_filter_token_0000000001",
        },
        {
          name: "cleaned_token_placeholder_02",
          value: "[removed by ccu]",
        },
      ],
    },
  ],
};

describe("agent-sequence pure helpers", () => {
  test("summarizes calls, formats outcomes, and renders unpaired-reply and display-safe markup", () => {
    expect(summarizeSequenceCalls(REVIEWER_V1_CALLS)).toEqual({
      total: 3,
      succeeded: 2,
      failed: 1,
      running: 0,
      blocked: 0,
      stopped: 0,
    });
    expect(formatSequenceSummary(REVIEWER_V1_CALLS)).toBe(
      "3 calls · 2 succeeded · 1 failed",
    );
    expect(getSequenceOutcomeLabel("succeeded")).toBe("Succeeded");
    expect(getSequenceOutcomeLabel("failed")).toBe("Failed");
    expect(formatSequenceOutcomeLine(REVIEWER_V1_CALLS[0]!)).toBe(
      "Succeeded · 40 ms",
    );
    expect(formatSequenceOutcomeLine(REVIEWER_V1_CALLS[1]!)).toBe(
      "Failed · 12.4 s",
    );
    expect(formatSequenceOutcomeLine(REVIEWER_V1_CALLS[2]!)).toBe(
      "Succeeded · 0.2 s",
    );
    expect(
      formatSequenceOutcomeLine({ outcome: "failed" }),
    ).toBe("Failed");

    const closedHtml = renderToStaticMarkup(
      React.createElement(AgentSequence, REVIEWER_V1_FIXTURE),
    );
    expect(closedHtml).toContain('data-piece="agent-sequence"');
    expect(closedHtml).toContain('data-slot="card"');
    expect(closedHtml).toContain('data-slot="collapsible"');
    expect(closedHtml).toContain('data-slot="collapsible-trigger"');
    expect(closedHtml).toContain('data-variant="destructive"');
    expect(closedHtml).toContain("bg-destructive");
    expect(closedHtml).toContain("text-white");
    expect(closedHtml).toContain(UNPAIRED_REPLIES_TEXT);
    expect(closedHtml).not.toContain('data-slot="sequence-detail"');
    expect(closedHtml).not.toContain("[removed by ccu]");
    expect(closedHtml).not.toMatch(/\bretry\b/i);

    const openStep2Html = renderToStaticMarkup(
      React.createElement(AgentSequence, {
        ...REVIEWER_V1_FIXTURE,
        defaultSelectedId: "call-2",
      }),
    );
    expect(openStep2Html).toContain('data-slot="sequence-detail"');
    expect(openStep2Html).toContain("Failed · 12.4 s");
    expect(openStep2Html).toContain("map label 390");
    expect(openStep2Html).toContain("[removed by ccu]");
    expect(openStep2Html).toContain(UNPAIRED_REPLIES_TEXT);
    expect(openStep2Html).not.toMatch(/\bretry\b/i);

    const emptyArgsHtml = renderToStaticMarkup(
      React.createElement(AgentSequence, {
        actor: "Reviewer V1",
        defaultSelectedId: "empty-1",
        title: "   ",
        ariaLabel: "   ",
        calls: [
          {
            id: "empty-1",
            tool: "read_file",
            at: "6:32 AM",
            outcome: "succeeded",
          },
        ],
      }),
    );
    expect(emptyArgsHtml).toContain('role="group"');
    expect(emptyArgsHtml).toContain('aria-label="Agent sequence"');
    expect(emptyArgsHtml).toContain(NO_ARGUMENTS_TEXT);
  });

  test("rejects raw-output fields, control characters, and invalid props, and keeps fixture data out of source", () => {
    expect(() => validateAgentSequenceProps(REVIEWER_V1_FIXTURE)).not.toThrow();

    expect(() =>
      validateAgentSequenceProps({ ...REVIEWER_V1_FIXTURE, calls: [] }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentSequenceProps({
        calls: [
          REVIEWER_V1_CALLS[0]!,
          { ...REVIEWER_V1_CALLS[1]!, id: " call-1 " },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentSequenceProps({
        calls: [
          {
            id: "no-actor",
            tool: "read_file",
            at: "6:32 AM",
            outcome: "succeeded",
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentSequenceProps({
        calls: [
          {
            ...REVIEWER_V1_CALLS[1]!,
            rawOutput: "raw stderr dump",
          } as unknown as AgentSequenceCall,
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentSequenceProps({
        calls: [
          {
            ...REVIEWER_V1_CALLS[1]!,
            reply: "paired reply payload",
          } as unknown as AgentSequenceCall,
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentSequenceProps({
        ...REVIEWER_V1_FIXTURE,
        rawOutput: "raw run stdout",
      } as unknown as AgentSequenceProps),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentSequenceProps({
        calls: [
          {
            ...REVIEWER_V1_CALLS[1]!,
            cleanedArguments: [
              { name: "filter", value: "\u001b[31mraw ansi\u001b[0m" },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateAgentSequenceProps({
        calls: [
          {
            ...REVIEWER_V1_CALLS[1]!,
            cleanedArguments: [
              { name: "log", value: "line 1\nline 2" },
            ],
          },
        ],
      }),
    ).toThrow(TypeError);

    for (const unsafeText of [
      "actor\u061Cname",
      "read\u200Efile",
      "read\u200Ffile",
      "step\u202Aembed\u202C",
      "step\u202Bembed\u202C",
      "step\u202Doverride\u202C",
      "read_\u202Eelif",
      "\u2066isolate\u2069",
      "\u2067isolate\u2069",
      "\u2068isolate\u2069",
      "line 1\u2028line 2",
      "para 1\u2029para 2",
    ]) {
      expect(() =>
        validateAgentSequenceProps({
          calls: [{ ...REVIEWER_V1_CALLS[0]!, tool: unsafeText }],
        }),
      ).toThrow(TypeError);
    }

    const source = readFileSync(resolve(import.meta.dir, "index.tsx"), "utf8");
    expect(source).not.toMatch(
      /Reviewer|read_file|run_tests|site\/map\.js|map label 390|removed by ccu|label-width|https?:\/\//i,
    );

    const harnessCss = readFileSync(
      resolve(REPO_ROOT, "test/agent-pieces-harness.css"),
      "utf8",
    );
    const readme = readFileSync(resolve(REPO_ROOT, "README.md"), "utf8");
    expect(harnessCss).toContain('@source "../src/pieces/agent-sequence";');
    expect(readme).toContain('@source "../src/pieces/agent-sequence";');
  });
});

describe("agent-sequence browser interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "agent-sequence",
      title: "AgentSequence interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-sequence",
      beforeLabel: "Before sequence",
      hostId: "sequence-host",
      afterId: "after-sequence",
      afterLabel: "After sequence",
      harnessCode: `import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AgentSequence,
  type AgentSequenceProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: AgentSequenceProps = ${JSON.stringify(REVIEWER_V1_FIXTURE)};
const root = createRoot(document.getElementById("sequence-host")!);
let version = 0;

const renderSpec = (spec: AgentSequenceProps) => {
  version += 1;
  flushSync(() => {
    root.render(<AgentSequence key={version} {...spec} />);
  });
};

renderSpec(DEFAULT_SPEC);
(window as unknown as { __renderSequenceSpec: (spec: AgentSequenceProps) => void }).__renderSequenceSpec = renderSpec;
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  for (const viewport of PIECE_VIEWPORTS) {
    test(
      `renders connected sequence and exposes step 2 cleaned arguments and Failed · 12.4 s via tap or ArrowDown + Enter (${viewport.name})`,
      async () => {
        await withPiecePage(fixture, viewport, async (page) => {
          const initial = await page.evaluate(() => {
            const card = document.querySelector<HTMLElement>(
              '[data-piece="agent-sequence"]',
            )!;
            const cardStyle = getComputedStyle(card);
            const steps = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="sequence-step"]',
              ),
            ).map((stepEl) => {
              const btn = stepEl.querySelector<HTMLButtonElement>(
                "button[data-sequence-step]",
              )!;
              const btnRect = btn.getBoundingClientRect();
              const stepRect = stepEl.getBoundingClientRect();
              const outcomeBadge = btn.querySelector<HTMLElement>(
                '[data-slot="sequence-outcome"]',
              )!;
              return {
                index: stepEl.dataset.stepIndex,
                nodeText: stepEl
                  .querySelector('[data-slot="sequence-node"]')
                  ?.textContent?.trim(),
                actor: btn
                  .querySelector('[data-slot="sequence-actor"]')
                  ?.textContent?.trim(),
                tool: btn
                  .querySelector('[data-slot="sequence-tool"]')
                  ?.textContent?.trim(),
                time: btn
                  .querySelector('[data-slot="sequence-time"]')
                  ?.textContent?.trim(),
                outcome: outcomeBadge.textContent?.trim(),
                outcomeVariant: outcomeBadge.getAttribute("data-variant"),
                triggerSlot: btn.getAttribute("data-slot"),
                expanded: btn.getAttribute("aria-expanded"),
                tabIndexAttr: btn.getAttribute("tabindex"),
                width: btnRect.width,
                height: btnRect.height,
                right: btnRect.right,
                top: stepRect.top,
                bottom: stepRect.bottom,
                unfocusedShadow: getComputedStyle(btn).boxShadow,
              };
            });

            const connectors = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-slot="sequence-connector"]',
              ),
            ).map((el) => {
              const r = el.getBoundingClientRect();
              return { width: r.width, height: r.height };
            });

            return {
              cardSlot: card.getAttribute("data-slot"),
              cardBorderWidth: parseFloat(cardStyle.borderTopWidth),
              cardRadius: parseFloat(cardStyle.borderTopLeftRadius),
              cardShadow: cardStyle.boxShadow,
              cardBg: cardStyle.backgroundColor,
              collapsibleCount: document.querySelectorAll(
                '[data-slot="collapsible"]',
              ).length,
              summary: document
                .querySelector('[data-slot="sequence-summary"]')
                ?.textContent?.trim(),
              replyNote: document
                .querySelector('[data-slot="sequence-reply-note"]')
                ?.textContent?.trim(),
              steps,
              connectors,
              hasDetailOpen:
                document.querySelector('[data-slot="sequence-detail"]') !==
                null,
              cardText: card.textContent ?? "",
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
          expect(initial.collapsibleCount).toBe(3);
          expect(initial.summary).toBe("3 calls · 2 succeeded · 1 failed");
          expect(initial.replyNote).toBe(UNPAIRED_REPLIES_TEXT);
          expect(initial.hasDetailOpen).toBe(false);
          expect(initial.cardText).not.toMatch(/\bretry\b/i);
          expect(initial.storageCount).toBe(0);
          expect(initial.overflow).toBe(false);

          expect(initial.steps).toHaveLength(3);
          expect(
            initial.steps.map((s) => [
              s.nodeText,
              s.actor,
              s.tool,
              s.time,
              s.outcome,
              s.outcomeVariant,
              s.triggerSlot,
              s.expanded,
              s.tabIndexAttr,
            ]),
          ).toEqual([
            [
              "1",
              "Reviewer V1",
              "read_file",
              "6:32 AM",
              "Succeeded",
              "secondary",
              "collapsible-trigger",
              "false",
              "0",
            ],
            [
              "2",
              "Reviewer V1",
              "run_tests",
              "6:33 AM",
              "Failed",
              "destructive",
              "collapsible-trigger",
              "false",
              "-1",
            ],
            [
              "3",
              "Reviewer V1",
              "grep",
              "6:39 AM",
              "Succeeded",
              "secondary",
              "collapsible-trigger",
              "false",
              "-1",
            ],
          ]);

          for (let i = 0; i < initial.steps.length; i += 1) {
            const step = initial.steps[i]!;
            expect(step.width).toBeGreaterThanOrEqual(44);
            expect(step.height).toBeGreaterThanOrEqual(44);
            expect(step.right).toBeLessThanOrEqual(viewport.width + 1);
            if (i > 0) {
              expect(step.top).toBeGreaterThanOrEqual(
                initial.steps[i - 1]!.bottom - 1,
              );
            }
          }

          expect(initial.connectors).toHaveLength(2);
          for (const connector of initial.connectors) {
            expect(connector.width).toBeGreaterThanOrEqual(1);
            expect(connector.height).toBeGreaterThanOrEqual(12);
          }

          const step1UnfocusedShadow = initial.steps[0]!.unfocusedShadow;
          const step2UnfocusedShadow = initial.steps[1]!.unfocusedShadow;

          const verifyStep2Open = async () => {
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="sequence-detail"]') !==
                null,
            );
            const opened = await page.evaluate(() => {
              const trigger = document.querySelector<HTMLButtonElement>(
                'button[data-sequence-step="2"]',
              )!;
              const detail = document.querySelector<HTMLElement>(
                '[data-slot="sequence-detail"]',
              )!;
              const content = detail.closest<HTMLElement>(
                '[data-slot="collapsible-content"]',
              )!;
              const argNames = Array.from(
                detail.querySelectorAll<HTMLElement>(
                  '[data-slot="sequence-arg-name"]',
                ),
              ).map((el) => el.textContent?.trim());
              const argValues = Array.from(
                detail.querySelectorAll<HTMLElement>(
                  '[data-slot="sequence-arg-value"]',
                ),
              ).map((el) => el.textContent?.trim());
              const closeBtn = detail.querySelector<HTMLButtonElement>(
                "button[data-sequence-detail-close]",
              )!;
              const closeRect = closeBtn.getBoundingClientRect();
              return {
                expanded: trigger.getAttribute("aria-expanded"),
                controls: trigger.getAttribute("aria-controls"),
                contentId: content.id,
                triggerId: trigger.id,
                detailRole: detail.getAttribute("role"),
                detailLabelledBy: detail.getAttribute("aria-labelledby"),
                outcomeLine: detail
                  .querySelector('[data-slot="sequence-detail-outcome"]')
                  ?.textContent?.trim(),
                args: argNames.map((name, idx) => [name, argValues[idx]]),
                replyNote: detail
                  .querySelector('[data-slot="sequence-detail-reply-note"]')
                  ?.textContent?.trim(),
                detailText: detail.textContent ?? "",
                closeSlot: closeBtn.getAttribute("data-slot"),
                closeWidth: closeRect.width,
                closeHeight: closeRect.height,
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
              };
            });

            expect(opened.expanded).toBe("true");
            expect(opened.controls).toBe(opened.contentId);
            expect(opened.detailRole).toBe("region");
            expect(opened.triggerId.length).toBeGreaterThan(0);
            expect(opened.detailLabelledBy).toBe(opened.triggerId);
            expect(opened.outcomeLine).toBe("Failed · 12.4 s");
            expect(opened.args).toEqual([
              ["filter", "map label 390"],
              ["token", "[removed by ccu]"],
            ]);
            expect(opened.replyNote).toBe(UNPAIRED_REPLIES_TEXT);
            expect(opened.detailText).not.toMatch(/\bretry\b/i);
            expect(opened.closeSlot).toBe("button");
            expect(opened.closeWidth).toBeGreaterThanOrEqual(44);
            expect(opened.closeHeight).toBeGreaterThanOrEqual(44);
            expect(opened.overflow).toBe(false);
          };

          if (viewport.hasTouch) {
            await activateControl(
              page.locator('button[data-sequence-step="2"]'),
              true,
            );
            await verifyStep2Open();

            await activateControl(
              page.locator("button[data-sequence-detail-close]"),
              true,
            );
            await page.waitForFunction(
              () =>
                document.querySelector('[data-slot="sequence-detail"]') ===
                null,
            );
          }

          // Keyboard flow on both viewports: Tab -> step 1 -> ArrowDown -> step 2 -> Enter
          if (viewport.hasTouch) {
            await page.evaluate((spec: AgentSequenceProps) => {
              (
                window as unknown as {
                  __renderSequenceSpec: (next: AgentSequenceProps) => void;
                }
              ).__renderSequenceSpec(spec);
            }, REVIEWER_V1_FIXTURE);
          }

          await page.locator("#before-sequence").focus();
          await page.keyboard.press("Tab");
          await page.waitForFunction((unfocusedShadow: string) => {
            const el = document.querySelector<HTMLButtonElement>(
              'button[data-sequence-step="1"]',
            );
            return Boolean(
              el &&
                document.activeElement === el &&
                el.matches(":focus-visible") &&
                getComputedStyle(el).boxShadow !== unfocusedShadow,
            );
          }, step1UnfocusedShadow);

          await page.keyboard.press("ArrowDown");
          await page.waitForFunction((unfocusedShadow: string) => {
            const step1 = document.querySelector<HTMLButtonElement>(
              'button[data-sequence-step="1"]',
            );
            const step2 = document.querySelector<HTMLButtonElement>(
              'button[data-sequence-step="2"]',
            );
            return Boolean(
              step1 &&
                step2 &&
                step1.getAttribute("tabindex") === "-1" &&
                step2.getAttribute("tabindex") === "0" &&
                document.activeElement === step2 &&
                step2.matches(":focus-visible") &&
                getComputedStyle(step2).boxShadow !== unfocusedShadow,
            );
          }, step2UnfocusedShadow);

          await page.keyboard.press("Enter");
          await verifyStep2Open();

          // Tab into Close button, then Escape closes and restores visible focus to step 2
          const expectForcedColorsOutline = async (
            activeSelector: string,
            idleSelector: string,
          ) => {
            await page.emulateMedia({ forcedColors: "active" });
            try {
              const state = await page.evaluate(
                ({ activeSel, idleSel }) => {
                  const card = document.querySelector<HTMLElement>(
                    '[data-piece="agent-sequence"]',
                  )!;
                  const activeEl =
                    document.querySelector<HTMLButtonElement>(activeSel)!;
                  const idleEl =
                    document.querySelector<HTMLButtonElement>(idleSel)!;
                  const style = getComputedStyle(activeEl);
                  return {
                    forced: window.matchMedia("(forced-colors: active)")
                      .matches,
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

          await page.keyboard.press("Tab");
          expect(
            await page.evaluate(
              () =>
                document.activeElement?.hasAttribute(
                  "data-sequence-detail-close",
                ) ?? false,
            ),
          ).toBe(true);

          if (viewport.name === "desktop-1280") {
            await expectForcedColorsOutline(
              "button[data-sequence-detail-close]",
              'button[data-sequence-step="2"]',
            );
          }

          await page.keyboard.press("Escape");
          await page.waitForFunction((unfocusedShadow: string) => {
            const detail = document.querySelector(
              '[data-slot="sequence-detail"]',
            );
            const trigger = document.querySelector<HTMLButtonElement>(
              'button[data-sequence-step="2"]',
            );
            return Boolean(
              detail === null &&
                trigger &&
                trigger.getAttribute("aria-expanded") === "false" &&
                document.activeElement === trigger &&
                trigger.matches(":focus-visible") &&
                getComputedStyle(trigger).boxShadow !== unfocusedShadow,
            );
          }, step2UnfocusedShadow);

          // ArrowUp returns focus to step 1
          await page.keyboard.press("ArrowUp");
          await page.waitForFunction(() => {
            const step1 = document.querySelector<HTMLButtonElement>(
              'button[data-sequence-step="1"]',
            );
            return Boolean(step1 && document.activeElement === step1);
          });

          if (viewport.name === "desktop-1280") {
            await expectForcedColorsOutline(
              'button[data-sequence-step="1"]',
              'button[data-sequence-step="2"]',
            );
          }
        });
      },
      25_000,
    );
  }

  test(
    "wraps calls, badges, and cleaned arguments cleanly at 320 px without clipping or overflow",
    async () => {
      await withPiecePage(fixture, NARROW_320_VIEWPORT, async (page) => {
        await page.evaluate((spec: AgentSequenceProps) => {
          (
            window as unknown as {
              __renderSequenceSpec: (next: AgentSequenceProps) => void;
            }
          ).__renderSequenceSpec(spec);
        }, LONG_NARROW_FIXTURE);

        const audit = await page.evaluate(() => {
          const card = document.querySelector<HTMLElement>(
            '[data-piece="agent-sequence"]',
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
        expect(audit.buttons.length).toBe(3);
        for (const btn of audit.buttons) {
          expect(btn.width).toBeGreaterThanOrEqual(44);
          expect(btn.height).toBeGreaterThanOrEqual(44);
        }
      });
    },
    25_000,
  );
});
