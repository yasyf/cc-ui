import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  buildPieceFixture,
  withPiecePage,
  type BuiltPieceFixture,
  type PieceViewport,
} from "../../../test/agent-piece-fixture.ts";
import { getBrowser } from "../../../test/browser.ts";
import { T14ApprovalGatesApp } from "../../demos/t14-approval-gates/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_APPROVAL_GATES,
  T14_APPROVAL_GATES_CARD_TITLE,
  T14_APPROVAL_GATES_DESCRIPTION,
  T14_APPROVAL_GATES_MODEL,
  T14_APPROVAL_GATES_SCOPE_LABEL,
  T14_APPROVAL_GATES_TIME_BASIS,
  T14_APPROVAL_GATES_TITLE,
} from "../../demos/t14-approval-gates/data.ts";
import {
  ALL_RESOLVED_HEADING_TEXT,
  ApprovalGates,
  DEFAULT_TITLE_TEXT,
  DOUBLE_TAP_GUARD_MS,
  DOUBLE_TAP_RADIUS_PX,
  EMPTY_GATES_TEXT,
  MAX_GATES,
  TIME_NOT_RECORDED_TEXT,
  buildApprovalGatesModel,
  formatDecisionLabel,
  formatGateQueueStatus,
  formatRiskSummary,
  isGuardedSameSpotRepeat,
  validateApprovalGatesProps,
  type ApprovalGatesProps,
} from "./index.tsx";

const DEMO_FIXTURE: ApprovalGatesProps = {
  title: T14_APPROVAL_GATES_CARD_TITLE,
  scopeLabel: T14_APPROVAL_GATES_SCOPE_LABEL,
  timeBasis: T14_APPROVAL_GATES_TIME_BASIS,
  description: T14_APPROVAL_GATES_DESCRIPTION,
  gates: T14_APPROVAL_GATES,
};

const LONG_NARROW_FIXTURE: ApprovalGatesProps = {
  title: "Narrow_320_approval_gates_pending_stack_header_0001",
  scopeLabel: "Unbroken_scope_label_for_320px_viewport_audit_0001",
  timeBasis: "UTC_unbroken_time_basis_token_for_320px_audit_0001",
  gates: [
    {
      id: "long-gate-1",
      title: "Unbroken_approval_request_title_for_320px_wrapping_audit_0001",
      target:
        "staging://orchard-kiosk/very_long_unbroken_path_segment/label_manifest_0001.json",
      risk: "high",
      agentLabel: "Unbroken_worker_identifier_320px_0001",
      requestedAt: null,
      reversibility: "Unbroken_reversibility_note_token_320px_0001",
      actionSummary:
        "Unbroken_action_summary_token_without_spaces_for_narrow_viewport_audit_0001",
      riskReason:
        "Unbroken_risk_rationale_token_without_spaces_for_narrow_viewport_audit_0001",
      details: [
        {
          label: "Unbroken_fact_label_0001",
          value: "Unbroken_fact_value_for_narrow_viewport_wrapping_check_0001",
        },
      ],
    },
    {
      id: "long-gate-2",
      title: "Unbroken_up_next_gate_title_for_320px_wrapping_audit_0002",
      target: "orchard/very_long_up_next_target_path_segment_0002.css",
      risk: "medium",
      actionSummary: "Second narrow gate verifies stack depth and Up next wrap.",
      riskReason: "Shared token change.",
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

describe("approval-gates model, validation, SSR, and demo asset hygiene", () => {
  test("formats queue status, risk summaries, and decision labels accurately", () => {
    expect(formatGateQueueStatus(0, 0)).toBe("0 pending");
    expect(formatGateQueueStatus(4, 4)).toBe("4 pending");
    expect(formatGateQueueStatus(2, 4)).toBe("2 of 4 pending");
    expect(formatGateQueueStatus(0, 4)).toBe("0 pending (4 resolved)");

    expect(formatRiskSummary("high", 2, 2)).toBe("High risk: 2");
    expect(formatRiskSummary("high", 1, 2)).toBe("High risk: 1/2");
    expect(formatRiskSummary("medium", 0, 1)).toBe("Medium risk: 0/1");

    expect(formatDecisionLabel("approved")).toBe("Approved");
    expect(formatDecisionLabel("denied")).toBe("Denied");

    const prev = {
      decidedGateId: "gate-1",
      x: 240,
      y: 420,
      timestampMs: 1000,
    };
    expect(isGuardedSameSpotRepeat(null, "gate-1", 240, 420, 1000, 1)).toBe(
      false,
    );
    expect(isGuardedSameSpotRepeat(prev, "gate-1", 240, 420, 1010, 1)).toBe(
      false,
    );
    expect(isGuardedSameSpotRepeat(prev, "gate-2", 240, 420, 1000, 1)).toBe(
      true,
    );
    expect(isGuardedSameSpotRepeat(prev, "gate-2", 240, 420, 1080, 1)).toBe(
      true,
    );
    expect(isGuardedSameSpotRepeat(prev, "gate-2", 240, 420, 1250, 1)).toBe(
      true,
    );
    expect(
      isGuardedSameSpotRepeat(
        prev,
        "gate-2",
        240,
        420,
        1000 + DOUBLE_TAP_GUARD_MS + 10,
        2,
      ),
    ).toBe(true);
    expect(
      isGuardedSameSpotRepeat(
        prev,
        "gate-2",
        240,
        420,
        1000 + DOUBLE_TAP_GUARD_MS,
        1,
      ),
    ).toBe(false);
    expect(
      isGuardedSameSpotRepeat(
        prev,
        "gate-2",
        240 - DOUBLE_TAP_RADIUS_PX - 40,
        420,
        1080,
        1,
      ),
    ).toBe(false);
  });

  test("validates props strictly while ignoring extra unknown keys", () => {
    const model = buildApprovalGatesModel({
      ...DEMO_FIXTURE,
      ...({ extraIgnoredField: true } as Record<string, unknown>),
    });
    expect(model.title).toBe(T14_APPROVAL_GATES_CARD_TITLE);
    expect(model.gates).toHaveLength(4);
    expect(model.summary.totalCount).toBe(4);
    expect(model.summary.countsByRisk).toEqual({ high: 2, medium: 1, low: 1 });
    expect(T14_APPROVAL_GATES_MODEL.summary.totalCount).toBe(4);

    const emptyModel = validateApprovalGatesProps({ gates: [] });
    expect(emptyModel.title).toBe(DEFAULT_TITLE_TEXT);
    expect(emptyModel.gates).toEqual([]);

    expect(() =>
      validateApprovalGatesProps(null as unknown as ApprovalGatesProps),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalGatesProps({
        gates: "bad" as unknown as ApprovalGatesProps["gates"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalGatesProps({
        gates: Array.from({ length: MAX_GATES + 1 }, (_, i) => ({
          id: `g-${i}`,
          title: `Gate ${i}`,
          target: `target/${i}`,
          risk: "low" as const,
          actionSummary: "Action",
          riskReason: "Reason",
        })),
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalGatesProps({
        gates: [
          {
            id: "dup",
            title: "First",
            target: "a",
            risk: "high",
            actionSummary: "One",
            riskReason: "Risk",
          },
          {
            id: "dup",
            title: "Second",
            target: "b",
            risk: "low",
            actionSummary: "Two",
            riskReason: "Risk",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalGatesProps({
        gates: [
          {
            id: "bad-risk",
            title: "Bad risk",
            target: "a",
            risk: "critical" as unknown as "high",
            actionSummary: "One",
            riskReason: "Risk",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalGatesProps({
        gates: [
          {
            id: "unsafe",
            title: "Unsafe\nline",
            target: "a",
            risk: "high",
            actionSummary: "One",
            riskReason: "Risk",
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalGatesProps({
        gates: T14_APPROVAL_GATES,
        defaultDecisions: [{ gateId: "unknown", decision: "approved" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalGatesProps({
        gates: T14_APPROVAL_GATES,
        defaultDecisions: [
          {
            gateId: "gate-publish-staging-map",
            decision: "skip" as unknown as "approved",
          },
        ],
      }),
    ).toThrow(TypeError);
  });

  test("renders honest empty, pending, missing-time, and resolved states via SSR", () => {
    const emptyHtml = renderToStaticMarkup(
      React.createElement(ApprovalGates, { gates: [] }),
    );
    expect(emptyHtml).toContain('data-piece="approval-gates"');
    expect(emptyHtml).toContain(EMPTY_GATES_TEXT);

    const activeHtml = renderToStaticMarkup(
      React.createElement(ApprovalGates, DEMO_FIXTURE),
    );
    expect(activeHtml).toContain("staging://orchard-kiosk/t14/map-labels.json");
    expect(activeHtml).toContain("High risk");
    expect(activeHtml).toContain("Up next");
    expect(activeHtml).toContain(
      "Delete 19 unused glyph files from sprite archive",
    );

    const missingTimeHtml = renderToStaticMarkup(
      React.createElement(ApprovalGates, {
        gates: [T14_APPROVAL_GATES[2]!],
      }),
    );
    expect(missingTimeHtml).toContain(TIME_NOT_RECORDED_TEXT);

    const completeHtml = renderToStaticMarkup(
      React.createElement(ApprovalGates, {
        gates: [T14_APPROVAL_GATES[0]!],
        defaultDecisions: [
          { gateId: T14_APPROVAL_GATES[0]!.id, decision: "denied" },
        ],
      }),
    );
    expect(completeHtml).toContain(ALL_RESOLVED_HEADING_TEXT);
    expect(completeHtml).toContain('data-slot="gate-decision-log"');
    expect(completeHtml).toContain("Denied");
  });

  test("t14-approval-gates standalone demo assets exist, are self-contained, and stay under 400000 bytes", () => {
    const appHtml = renderToStaticMarkup(
      React.createElement(T14ApprovalGatesApp),
    );
    expect(appHtml).toContain('data-t14-approval-gates-app=""');
    expect(appHtml).toContain('data-piece="approval-gates"');
    expect(appHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(appHtml).toContain(T14_APPROVAL_GATES_TITLE);

    const demoOutDir = resolve(
      import.meta.dir,
      "../../../demos/t14-approval-gates",
    );
    const indexPath = resolve(demoOutDir, "index.html");
    const bundlePath = resolve(demoOutDir, "t14-approval-gates.js");
    const noticesPath = resolve(
      demoOutDir,
      "t14-approval-gates.THIRD-PARTY-NOTICES.txt",
    );

    for (const path of [indexPath, bundlePath, noticesPath]) {
      expect(existsSync(path)).toBe(true);
      expect(statSync(path).size).toBeGreaterThan(0);
    }

    const totalServedBytes =
      statSync(indexPath).size +
      statSync(bundlePath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-approval-gates.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);
  });
});

describe("approval-gates browser piece interactions (320, 390, 1280)", () => {
  let demoFixture: BuiltPieceFixture;
  let narrowFixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceDir = resolve(import.meta.dir);
    demoFixture = await buildPieceFixture({
      name: "approval-gates-demo",
      title: "ApprovalGates piece test",
      pieceDir,
      beforeId: "before-btn",
      beforeLabel: "Before stack",
      hostId: "approval-gates-host",
      afterId: "after-btn",
      afterLabel: "After stack",
      harnessCode: `
        import * as React from "react";
        import { flushSync } from "react-dom";
        import { createRoot } from "react-dom/client";
        import { ApprovalGates } from ${JSON.stringify(resolve(pieceDir, "index.tsx"))};

        const props = ${JSON.stringify(DEMO_FIXTURE)};
        const events = [];
        window.__gateEvents = events;

        const host = document.getElementById("approval-gates-host");
        const root = createRoot(host);
        flushSync(() => {
          root.render(
            React.createElement(ApprovalGates, {
              ...props,
              onDecide: (e) => events.push({ kind: "decide", gateId: e.gate.id, decision: e.decision, nextId: e.nextGate?.id ?? null, remaining: e.remainingCount }),
              onUndo: (e) => events.push({ kind: "undo", gateId: e.gate.id, undoneDecision: e.undoneDecision, remaining: e.remainingCount }),
              onReset: (e) => events.push({ kind: "reset", nextId: e.nextGate?.id ?? null, remaining: e.remainingCount }),
            }),
          );
        });
        document.documentElement.dataset.fixtureReady = "yes";
      `,
    });

    narrowFixture = await buildPieceFixture({
      name: "approval-gates-narrow",
      title: "ApprovalGates narrow 320 test",
      pieceDir,
      beforeId: "before-btn",
      beforeLabel: "Before stack",
      hostId: "approval-gates-host",
      afterId: "after-btn",
      afterLabel: "After stack",
      harnessCode: `
        import * as React from "react";
        import { flushSync } from "react-dom";
        import { createRoot } from "react-dom/client";
        import { ApprovalGates } from ${JSON.stringify(resolve(pieceDir, "index.tsx"))};

        const props = ${JSON.stringify(LONG_NARROW_FIXTURE)};
        const host = document.getElementById("approval-gates-host");
        const root = createRoot(host);
        flushSync(() => {
          root.render(React.createElement(ApprovalGates, props));
        });
        document.documentElement.dataset.fixtureReady = "yes";
      `,
    });
  }, 60_000);

  afterAll(() => {
    demoFixture?.cleanup();
    narrowFixture?.cleanup();
  });

  test(
    "touch viewports (320 and 390): clear target/risk, 44px controls, no overflow, decide -> next rises -> safe focus -> undo",
    async () => {
      for (const viewport of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(demoFixture, viewport, async (page) => {
          const readState = () =>
            page.evaluate(() => {
              const root = document.querySelector<HTMLElement>(
                '[data-slot="approval-gates"]',
              )!;
              const buttons = Array.from(
                document.querySelectorAll<HTMLElement>(
                  '[data-piece="approval-gates"] button',
                ),
              ).filter((el) => {
                if (el.closest("[hidden]")) return false;
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              });
              const minButton = buttons.reduce(
                (acc, el) => {
                  const r = el.getBoundingClientRect();
                  return {
                    width: Math.min(acc.width, r.width),
                    height: Math.min(acc.height, r.height),
                  };
                },
                { width: Infinity, height: Infinity },
              );
              const active = document.activeElement as HTMLElement | null;
              return {
                overflow:
                  document.documentElement.scrollWidth > window.innerWidth + 1,
                minButton,
                activeGate: root.getAttribute("data-active-gate"),
                nextGate: root.getAttribute("data-next-gate"),
                pending: root.getAttribute("data-pending-count"),
                approved: root.getAttribute("data-approved-count"),
                denied: root.getAttribute("data-denied-count"),
                depthCards: document.querySelectorAll(
                  '[data-slot="gate-stack-depth-card"]',
                ).length,
                targetText:
                  document
                    .querySelector('[data-slot="gate-card-target"]')
                    ?.textContent?.trim() ?? "",
                riskText:
                  document
                    .querySelector('[data-slot="gate-card-risk"]')
                    ?.textContent?.trim() ?? "",
                upNextTitle:
                  document
                    .querySelector('[data-slot="gate-up-next-title"]')
                    ?.textContent?.trim() ?? "",
                requestedAt:
                  document
                    .querySelector('[data-slot="gate-card-requested-at"]')
                    ?.textContent?.trim() ?? "",
                focusedSlot: active?.getAttribute("data-slot") ?? null,
                focusedGateId: active?.getAttribute("data-gate-id") ?? null,
                liveText:
                  document
                    .querySelector('[data-slot="gate-stack-live-region"]')
                    ?.textContent?.trim() ?? "",
              };
            });

          const initial = await readState();
          expect(initial.overflow).toBe(false);
          expect(initial.minButton.width).toBeGreaterThanOrEqual(44);
          expect(initial.minButton.height).toBeGreaterThanOrEqual(44);
          expect(initial.activeGate).toBe("gate-publish-staging-map");
          expect(initial.nextGate).toBe("gate-prune-legacy-sprites");
          expect(initial.pending).toBe("4");
          expect(initial.depthCards).toBe(2);
          expect(initial.targetText).toBe(
            "staging://orchard-kiosk/t14/map-labels.json",
          );
          expect(initial.riskText).toBe("High risk");
          expect(initial.upNextTitle).toBe(
            "Delete 19 unused glyph files from sprite archive",
          );

          // Open inline request details by tap.
          await page
            .locator('button[data-gate-details-trigger="gate-publish-staging-map"]')
            .tap();
          expect(
            await page.locator('[data-slot="gate-details-panel"]').isVisible(),
          ).toBe(true);

          // Approve top gate by tap -> gate #2 rises, details reset closed, focus moves safely to gate-focus-anchor.
          await page
            .locator(
              'button[data-gate-decision="approve"][data-gate-id="gate-publish-staging-map"]',
            )
            .tap();
          const afterApprove = await readState();
          expect(afterApprove.overflow).toBe(false);
          expect(afterApprove.minButton.width).toBeGreaterThanOrEqual(44);
          expect(afterApprove.minButton.height).toBeGreaterThanOrEqual(44);
          expect(afterApprove.activeGate).toBe("gate-prune-legacy-sprites");
          expect(afterApprove.nextGate).toBe("gate-update-frost-tokens");
          expect(afterApprove.pending).toBe("3");
          expect(afterApprove.approved).toBe("1");
          expect(afterApprove.denied).toBe("0");
          expect(afterApprove.focusedSlot).toBe("gate-focus-anchor");
          expect(afterApprove.focusedGateId).toBe("gate-prune-legacy-sprites");
          expect(afterApprove.liveText).toContain("Approved");
          expect(afterApprove.liveText).toContain(
            "Delete 19 unused glyph files from sprite archive",
          );

          // Deny gate #2 -> gate #3 rises with explicit Time not recorded.
          await page
            .locator(
              'button[data-gate-decision="deny"][data-gate-id="gate-prune-legacy-sprites"]',
            )
            .tap();
          const afterDeny = await readState();
          expect(afterDeny.activeGate).toBe("gate-update-frost-tokens");
          expect(afterDeny.pending).toBe("2");
          expect(afterDeny.denied).toBe("1");
          expect(afterDeny.requestedAt).toContain(TIME_NOT_RECORDED_TEXT);
          expect(afterDeny.focusedSlot).toBe("gate-focus-anchor");
          expect(afterDeny.focusedGateId).toBe("gate-update-frost-tokens");

          // Undo returns gate #2 to top with safe focus.
          await page.locator('button[data-gate-undo]').tap();
          const afterUndo = await readState();
          expect(afterUndo.activeGate).toBe("gate-prune-legacy-sprites");
          expect(afterUndo.pending).toBe("3");
          expect(afterUndo.denied).toBe("0");
          expect(afterUndo.focusedSlot).toBe("gate-focus-anchor");
          expect(afterUndo.focusedGateId).toBe("gate-prune-legacy-sprites");
        });
      }
    },
    45_000,
  );

  test(
    "desktop 1280 keyboard: Escape closes details, safe focus on advance, no held-key decision on next item, completion and reset",
    async () => {
      await withPiecePage(demoFixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const readKeyboardState = () =>
          page.evaluate(() => {
            const root = document.querySelector<HTMLElement>(
              '[data-slot="approval-gates"]',
            )!;
            const active = document.activeElement as HTMLElement | null;
            return {
              overflow:
                document.documentElement.scrollWidth > window.innerWidth + 1,
              activeGate: root.getAttribute("data-active-gate"),
              nextGate: root.getAttribute("data-next-gate"),
              pending: root.getAttribute("data-pending-count"),
              approved: root.getAttribute("data-approved-count"),
              denied: root.getAttribute("data-denied-count"),
              focusedSlot: active?.getAttribute("data-slot") ?? null,
              focusedGateId: active?.getAttribute("data-gate-id") ?? null,
              focusedDecision: active?.getAttribute("data-gate-decision") ?? null,
              focusedTrigger:
                active?.getAttribute("data-gate-details-trigger") ?? null,
              completeVisible: Boolean(
                document.querySelector('[data-slot="gate-stack-complete"]'),
              ),
              logCount: document.querySelectorAll(
                '[data-slot="gate-decision-entry"]',
              ).length,
            };
          });

        // Open details via keyboard, Tab inside, press Escape -> closes and focuses details trigger.
        const firstTrigger = page.locator(
          'button[data-gate-details-trigger="gate-publish-staging-map"]',
        );
        await firstTrigger.focus();
        await page.keyboard.press("Enter");
        expect(await firstTrigger.getAttribute("aria-expanded")).toBe("true");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Escape");
        expect(await firstTrigger.getAttribute("aria-expanded")).toBe("false");
        expect((await readKeyboardState()).focusedTrigger).toBe(
          "gate-publish-staging-map",
        );

        // Approve gate #1 with Enter -> gate #2 rises, focus lands on gate-focus-anchor (NOT Approve/Deny).
        await page
          .locator(
            'button[data-gate-decision="approve"][data-gate-id="gate-publish-staging-map"]',
          )
          .focus();
        await page.keyboard.press("Enter");
        const afterGate1 = await readKeyboardState();
        expect(afterGate1.activeGate).toBe("gate-prune-legacy-sprites");
        expect(afterGate1.pending).toBe("3");
        expect(afterGate1.approved).toBe("1");
        expect(afterGate1.focusedSlot).toBe("gate-focus-anchor");
        expect(afterGate1.focusedGateId).toBe("gate-prune-legacy-sprites");
        expect(afterGate1.focusedDecision).toBeNull();

        // Pressing Enter while focused on gate-focus-anchor does NOT decide gate #2.
        await page.keyboard.press("Enter");
        expect((await readKeyboardState()).activeGate).toBe(
          "gate-prune-legacy-sprites",
        );

        // Held Enter guard on gate #2 Deny: hold Enter + dispatch repeated keydowns -> only gate #2 is decided.
        await page
          .locator(
            'button[data-gate-decision="deny"][data-gate-id="gate-prune-legacy-sprites"]',
          )
          .focus();
        await page.keyboard.down("Enter");
        await page.evaluate(() => {
          const target = document.activeElement ?? document.body;
          for (let i = 0; i < 4; i++) {
            target.dispatchEvent(
              new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                repeat: true,
              }),
            );
          }
          // Even if focus were pushed onto the newly risen Approve button before keyup, held Enter must not decide it.
          const nextApprove = document.querySelector<HTMLButtonElement>(
            'button[data-gate-decision="approve"]',
          );
          if (nextApprove) {
            nextApprove.dispatchEvent(
              new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                repeat: true,
              }),
            );
          }
        });
        await page.keyboard.up("Enter");
        const afterHeldEnter = await readKeyboardState();
        expect(afterHeldEnter.activeGate).toBe("gate-update-frost-tokens");
        expect(afterHeldEnter.pending).toBe("2");
        expect(afterHeldEnter.denied).toBe("1");
        expect(afterHeldEnter.focusedSlot).toBe("gate-focus-anchor");
        expect(afterHeldEnter.focusedGateId).toBe("gate-update-frost-tokens");

        // Held Space guard on gate #3 Approve: hold Space + repeated keydowns + release -> only gate #3 is decided.
        await page
          .locator(
            'button[data-gate-decision="approve"][data-gate-id="gate-update-frost-tokens"]',
          )
          .focus();
        await page.keyboard.down(" ");
        await page.evaluate(() => {
          const target = document.activeElement ?? document.body;
          for (let i = 0; i < 3; i++) {
            target.dispatchEvent(
              new KeyboardEvent("keydown", {
                key: " ",
                bubbles: true,
                cancelable: true,
                repeat: true,
              }),
            );
          }
        });
        await page.keyboard.up(" ");
        const afterHeldSpace = await readKeyboardState();
        expect(afterHeldSpace.activeGate).toBe("gate-emit-cache-timings");
        expect(afterHeldSpace.nextGate).toBe("");
        expect(afterHeldSpace.pending).toBe("1");
        expect(afterHeldSpace.approved).toBe("2");
        expect(afterHeldSpace.focusedSlot).toBe("gate-focus-anchor");
        expect(afterHeldSpace.focusedGateId).toBe("gate-emit-cache-timings");

        // Decide final gate #4 -> completion state with safe focus on gate-complete-focus-anchor and full 4-item log.
        await page
          .locator(
            'button[data-gate-decision="deny"][data-gate-id="gate-emit-cache-timings"]',
          )
          .focus();
        await page.keyboard.press("Enter");
        const completed = await readKeyboardState();
        expect(completed.overflow).toBe(false);
        expect(completed.pending).toBe("0");
        expect(completed.approved).toBe("2");
        expect(completed.denied).toBe("2");
        expect(completed.completeVisible).toBe(true);
        expect(completed.logCount).toBe(4);
        expect(completed.focusedSlot).toBe("gate-complete-focus-anchor");

        // Reset stack restores all 4 gates and moves focus safely to gate #1's focus anchor.
        await page.locator('button[data-gate-reset-all]').focus();
        await page.keyboard.press("Enter");
        const afterReset = await readKeyboardState();
        expect(afterReset.activeGate).toBe("gate-publish-staging-map");
        expect(afterReset.pending).toBe("4");
        expect(afterReset.approved).toBe("0");
        expect(afterReset.denied).toBe("0");
        expect(afterReset.focusedSlot).toBe("gate-focus-anchor");
        expect(afterReset.focusedGateId).toBe("gate-publish-staging-map");

        const events = await page.evaluate(
          () =>
            (window as unknown as { __gateEvents: Array<{ kind: string }> })
              .__gateEvents,
        );
        expect(events.map((e) => e.kind)).toEqual([
          "decide",
          "decide",
          "decide",
          "decide",
          "reset",
        ]);
      });
    },
    45_000,
  );

  test(
    "narrow 320 viewport wraps unbroken target, risk, and Up next tokens without overflow",
    async () => {
      await withPiecePage(narrowFixture, PHONE_320_VIEWPORT, async (page) => {
        await page
          .locator('button[data-gate-details-trigger="long-gate-1"]')
          .tap();
        const layout = await page.evaluate(() => {
          const buttons = Array.from(
            document.querySelectorAll<HTMLElement>(
              '[data-piece="approval-gates"] button',
            ),
          ).filter((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0;
          });
          const minButton = buttons.reduce(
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
            minButton,
          };
        });
        expect(layout.overflow).toBe(false);
        expect(layout.minButton.width).toBeGreaterThanOrEqual(44);
        expect(layout.minButton.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );

  test(
    "same-coordinate double-tap at 320 and 390 (0, 80, 250 ms) and mouse double-click at 1280 decide only top gate, then deliberate action works",
    async () => {
      for (const viewport of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(demoFixture, viewport, async (page) => {
          const readGateState = () =>
            page.evaluate(() => {
              const root = document.querySelector<HTMLElement>(
                '[data-slot="approval-gates"]',
              )!;
              const active = document.activeElement as HTMLElement | null;
              return {
                activeGate: root.getAttribute("data-active-gate"),
                pending: root.getAttribute("data-pending-count"),
                approved: root.getAttribute("data-approved-count"),
                denied: root.getAttribute("data-denied-count"),
                focusedSlot: active?.getAttribute("data-slot") ?? null,
                focusedGateId: active?.getAttribute("data-gate-id") ?? null,
              };
            });

          const getButtonCenter = (decision: "approve" | "deny") =>
            page.evaluate((kind) => {
              const btn = document.querySelector<HTMLButtonElement>(
                `button[data-gate-decision="${kind}"]`,
              )!;
              btn.scrollIntoView({ block: "nearest" });
              const r = btn.getBoundingClientRect();
              return {
                x: Math.round(r.left + r.width / 2),
                y: Math.round(r.top + r.height / 2),
              };
            }, decision);

          const pointHitsDecisionButton = (
            pt: { x: number; y: number },
            decision: "approve" | "deny",
          ) =>
            page.evaluate(
              ({ x, y, kind }) =>
                Boolean(
                  document
                    .elementFromPoint(x, y)
                    ?.closest(`button[data-gate-decision="${kind}"]`),
                ),
              { x: pt.x, y: pt.y, kind: decision },
            );

          for (const delayMs of [0, 80, 250]) {
            const pt = await getButtonCenter("approve");
            await page.touchscreen.tap(pt.x, pt.y);
            if (delayMs > 0) {
              await page.waitForTimeout(delayMs);
            }
            await page.touchscreen.tap(pt.x, pt.y);
            await page.waitForTimeout(30);

            expect(await pointHitsDecisionButton(pt, "approve")).toBe(true);
            const afterDoubleTap = await readGateState();
            expect(afterDoubleTap.activeGate).toBe("gate-prune-legacy-sprites");
            expect(afterDoubleTap.pending).toBe("3");
            expect(afterDoubleTap.approved).toBe("1");
            expect(afterDoubleTap.denied).toBe("0");
            expect(afterDoubleTap.focusedSlot).toBe("gate-focus-anchor");
            expect(afterDoubleTap.focusedGateId).toBe(
              "gate-prune-legacy-sprites",
            );

            // Deliberate tap after guard window decides the rising gate cleanly.
            await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 100);
            const nextPt = await getButtonCenter("approve");
            await page.touchscreen.tap(nextPt.x, nextPt.y);
            const afterDeliberate = await readGateState();
            expect(afterDeliberate.activeGate).toBe("gate-update-frost-tokens");
            expect(afterDeliberate.pending).toBe("2");
            expect(afterDeliberate.approved).toBe("2");

            await page.locator("button[data-gate-reset-all]").tap();
            expect((await readGateState()).pending).toBe("4");
          }

          // Same-coordinate double-tap on Deny also decides only the first gate.
          const denyPt = await getButtonCenter("deny");
          await page.touchscreen.tap(denyPt.x, denyPt.y);
          await page.waitForTimeout(80);
          await page.touchscreen.tap(denyPt.x, denyPt.y);
          await page.waitForTimeout(30);

          expect(await pointHitsDecisionButton(denyPt, "deny")).toBe(true);
          const afterDenyDoubleTap = await readGateState();
          expect(afterDenyDoubleTap.activeGate).toBe(
            "gate-prune-legacy-sprites",
          );
          expect(afterDenyDoubleTap.pending).toBe("3");
          expect(afterDenyDoubleTap.denied).toBe("1");
          expect(afterDenyDoubleTap.focusedSlot).toBe("gate-focus-anchor");
          expect(afterDenyDoubleTap.focusedGateId).toBe(
            "gate-prune-legacy-sprites",
          );

          await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 100);
          const nextDenyPt = await getButtonCenter("deny");
          await page.touchscreen.tap(nextDenyPt.x, nextDenyPt.y);
          const afterDeliberateDeny = await readGateState();
          expect(afterDeliberateDeny.activeGate).toBe(
            "gate-update-frost-tokens",
          );
          expect(afterDeliberateDeny.pending).toBe("2");
          expect(afterDeliberateDeny.denied).toBe("2");
        });
      }

      await withPiecePage(demoFixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const readGateState = () =>
          page.evaluate(() => {
            const root = document.querySelector<HTMLElement>(
              '[data-slot="approval-gates"]',
            )!;
            const active = document.activeElement as HTMLElement | null;
            return {
              activeGate: root.getAttribute("data-active-gate"),
              pending: root.getAttribute("data-pending-count"),
              approved: root.getAttribute("data-approved-count"),
              denied: root.getAttribute("data-denied-count"),
              focusedSlot: active?.getAttribute("data-slot") ?? null,
              focusedGateId: active?.getAttribute("data-gate-id") ?? null,
            };
          });

        const getButtonCenter = (decision: "approve" | "deny") =>
          page.evaluate((kind) => {
            const btn = document.querySelector<HTMLButtonElement>(
              `button[data-gate-decision="${kind}"]`,
            )!;
            const r = btn.getBoundingClientRect();
            return {
              x: Math.round(r.left + r.width / 2),
              y: Math.round(r.top + r.height / 2),
            };
          }, decision);

        // Mouse double-click on Approve decides only gate #1; high-risk gate #2 stays pending.
        const approvePt = await getButtonCenter("approve");
        await page.mouse.dblclick(approvePt.x, approvePt.y);
        await page.waitForTimeout(30);
        const afterApproveDbl = await readGateState();
        expect(afterApproveDbl.activeGate).toBe("gate-prune-legacy-sprites");
        expect(afterApproveDbl.pending).toBe("3");
        expect(afterApproveDbl.approved).toBe("1");
        expect(afterApproveDbl.denied).toBe("0");
        expect(afterApproveDbl.focusedSlot).toBe("gate-focus-anchor");
        expect(afterApproveDbl.focusedGateId).toBe("gate-prune-legacy-sprites");

        // Deliberate mouse double-click on Deny after guard window decides only gate #2.
        await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 100);
        const denyPt = await getButtonCenter("deny");
        await page.mouse.dblclick(denyPt.x, denyPt.y);
        await page.waitForTimeout(30);
        const afterDenyDbl = await readGateState();
        expect(afterDenyDbl.activeGate).toBe("gate-update-frost-tokens");
        expect(afterDenyDbl.pending).toBe("2");
        expect(afterDenyDbl.approved).toBe("1");
        expect(afterDenyDbl.denied).toBe("1");
        expect(afterDenyDbl.focusedSlot).toBe("gate-focus-anchor");
        expect(afterDenyDbl.focusedGateId).toBe("gate-update-frost-tokens");

        // Deliberate single click after guard window decides gate #3.
        await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 100);
        const nextApprovePt = await getButtonCenter("approve");
        await page.mouse.click(nextApprovePt.x, nextApprovePt.y);
        const afterDeliberate = await readGateState();
        expect(afterDeliberate.activeGate).toBe("gate-emit-cache-timings");
        expect(afterDeliberate.pending).toBe("1");
        expect(afterDeliberate.approved).toBe("2");
      });
    },
    60_000,
  );
});

describe("t14-approval-gates standalone Shadow DOM demo checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-approval-gates",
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
    "loads standalone Shadow DOM demo cleanly at 320, 390, and 1280 with safe focus, Shadow DOM Escape, completion, and reset",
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
                document.documentElement.dataset.t14ApprovalGatesReady === "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-approval-gates-host",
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
                  '[data-slot="approval-gates"]',
                )!;
                const focused = shadow.activeElement as HTMLElement | null;
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  activeGate: root.getAttribute("data-active-gate"),
                  nextGate: root.getAttribute("data-next-gate"),
                  pending: root.getAttribute("data-pending-count"),
                  approved: root.getAttribute("data-approved-count"),
                  denied: root.getAttribute("data-denied-count"),
                  focusedSlot: focused?.getAttribute("data-slot") ?? null,
                  focusedGateId: focused?.getAttribute("data-gate-id") ?? null,
                  timeBasis:
                    shadow
                      .querySelector('[data-slot="gate-stack-time-basis"]')
                      ?.textContent?.trim() ?? "",
                  targetText:
                    shadow
                      .querySelector('[data-slot="gate-card-target"]')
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
            expect(first.activeGate).toBe("gate-publish-staging-map");
            expect(first.nextGate).toBe("gate-prune-legacy-sprites");
            expect(first.pending).toBe("4");
            expect(first.timeBasis).toBe(
              `Time basis: ${T14_APPROVAL_GATES_TIME_BASIS}`,
            );
            expect(first.targetText).toBe(
              "staging://orchard-kiosk/t14/map-labels.json",
            );

            // Shadow DOM Escape closes open details and restores focus to details trigger.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-approval-gates-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-gate-details-trigger="gate-publish-staging-map"]',
              )!;
              trigger.focus();
              trigger.click();
            });
            await page.keyboard.press("Tab");
            await page.keyboard.press("Escape");
            const afterEsc = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-approval-gates-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-gate-details-trigger="gate-publish-staging-map"]',
              )!;
              return {
                expanded: trigger.getAttribute("aria-expanded"),
                focusedTrigger:
                  shadow.activeElement?.getAttribute(
                    "data-gate-details-trigger",
                  ) ?? null,
              };
            });
            expect(afterEsc.expanded).toBe("false");
            expect(afterEsc.focusedTrigger).toBe("gate-publish-staging-map");

            // Decide top gate (keyboard on desktop, click on touch) -> next rises with safe focus on gate-focus-anchor.
            if (vp.hasTouch) {
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-approval-gates-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>(
                    'button[data-gate-decision="approve"]',
                  )!
                  .click();
              });
            } else {
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-approval-gates-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>(
                    'button[data-gate-decision="approve"]',
                  )!
                  .focus();
              });
              await page.keyboard.press("Enter");
            }
            const afterOne = await readDemo();
            expect(afterOne.overflow).toBe(false);
            expect(afterOne.activeGate).toBe("gate-prune-legacy-sprites");
            expect(afterOne.pending).toBe("3");
            expect(afterOne.approved).toBe("1");
            expect(afterOne.focusedSlot).toBe("gate-focus-anchor");
            expect(afterOne.focusedGateId).toBe("gate-prune-legacy-sprites");

            // Reset practice restores initial state cleanly.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-approval-gates-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const afterReset = await readDemo();
            expect(afterReset.activeGate).toBe("gate-publish-staging-map");
            expect(afterReset.pending).toBe("4");
            expect(afterReset.approved).toBe("0");
            expect(afterReset.denied).toBe("0");
            expect(afterReset.overflow).toBe(false);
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
