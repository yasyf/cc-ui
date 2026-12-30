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
import { T14ReviewCenterApp } from "../../demos/t14-review-center/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_REVIEW_CENTER_CARD_TITLE,
  T14_REVIEW_CENTER_DESCRIPTION,
  T14_REVIEW_CENTER_MODEL,
  T14_REVIEW_CENTER_RISK_SOURCE_NOTE,
  T14_REVIEW_CENTER_SCOPE_LABEL,
  T14_REVIEW_CENTER_TIME_BASIS,
  T14_REVIEW_CENTER_TITLE,
  T14_REVIEW_ITEMS,
} from "../../demos/t14-review-center/data.ts";
import {
  ALL_REVIEWED_BODY_TEXT,
  ALL_REVIEWED_HEADING_TEXT,
  DEFAULT_TITLE_TEXT,
  DOUBLE_TAP_GUARD_MS,
  EMPTY_QUEUE_TEXT,
  MAX_REVIEW_ITEMS,
  REVIEW_ACTION_META,
  ReviewCenter,
  SHORTCUT_LEGEND_TEXT,
  TIME_NOT_RECORDED_TEXT,
  buildReviewCenterModel,
  formatCompletionBody,
  formatDecisionSummary,
  formatQueuePosition,
  formatRiskSummary,
  isGuardedDuplicatePointerAction,
  resolveNextPendingItemId,
  resolveReviewShortcutAction,
  sortReviewItemsByRisk,
  validateReviewCenterProps,
  type ReviewCenterItem,
  type ReviewCenterProps,
} from "./index.tsx";

const DEMO_FIXTURE: ReviewCenterProps = {
  title: T14_REVIEW_CENTER_CARD_TITLE,
  scopeLabel: T14_REVIEW_CENTER_SCOPE_LABEL,
  timeBasis: T14_REVIEW_CENTER_TIME_BASIS,
  riskSourceNote: T14_REVIEW_CENTER_RISK_SOURCE_NOTE,
  description: T14_REVIEW_CENTER_DESCRIPTION,
  items: T14_REVIEW_ITEMS,
};

const LONG_NARROW_FIXTURE: ReviewCenterProps = {
  title: "Narrow_320_review_center_risk_sorted_queue_header_0001",
  scopeLabel: "Unbroken_scope_label_for_320px_review_audit_0001",
  timeBasis: "UTC_unbroken_time_basis_token_for_320px_review_0001",
  riskSourceNote: "Unbroken_explicit_fixture_risk_source_note_320px_0001",
  items: [
    {
      id: "long-rev-1",
      title: "Unbroken_review_item_title_for_320px_wrapping_audit_0001",
      riskLevel: "critical",
      riskReason: "Unbroken_explicit_fixture_risk_reason_token_320px_0001",
      category: "Unbroken_category_320px",
      agentLabel: "Unbroken_worker_identifier_320px_0001",
      target: "orchard/very_long_unbroken_path_segment/publish_policy_0001.json",
      submittedAt: null,
      summary:
        "Unbroken_review_summary_token_without_spaces_for_narrow_viewport_audit_0001",
      proposedChange:
        "Unbroken_proposed_change_line_without_spaces_for_320px_overflow_audit_0001",
      details: [
        {
          label: "Unbroken_fact_label_0001",
          value: "Unbroken_fact_value_for_narrow_viewport_wrapping_check_0001",
        },
      ],
    },
    {
      id: "long-rev-2",
      title: "Second narrow review item",
      riskLevel: "low",
      riskReason: "Explicit fixture tier: low.",
      summary: "Second item verifies queue advance at 320 px.",
    },
  ],
};

const PHONE_320_VIEWPORT: PieceViewport = {
  name: "phone-320",
  width: 320,
  height: 568,
  hasTouch: true,
};

const PHONE_320_640_VIEWPORT: PieceViewport = {
  name: "phone-320x640",
  width: 320,
  height: 640,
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

describe("review-center model, risk sorting, validation, and asset hygiene", () => {
  test("sorts items deterministically by explicit fixture risk without mutating input", () => {
    const rawOrder = T14_REVIEW_ITEMS.map((item) => item.id);
    const model = buildReviewCenterModel(DEMO_FIXTURE);

    // Input array was not mutated.
    expect(T14_REVIEW_ITEMS.map((item) => item.id)).toEqual(rawOrder);

    // Output is strictly sorted: critical -> high #1 -> high #2 -> medium -> low.
    expect(model.items.map((item) => item.id)).toEqual([
      "rev-frost-gate-override",
      "rev-legend-contrast-tokens",
      "rev-parcel-chip-wrap",
      "rev-route-badge-offset",
      "rev-readme-snapshot-note",
    ]);
    expect(model.items.map((item) => item.riskLevel)).toEqual([
      "critical",
      "high",
      "high",
      "medium",
      "low",
    ]);
    expect(model.defaultActiveItemId).toBe("rev-frost-gate-override");
    expect(model.summary).toEqual({
      totalCount: 5,
      countsByRisk: { critical: 1, high: 2, medium: 1, low: 1 },
    });
    expect(T14_REVIEW_CENTER_MODEL.summary.totalCount).toBe(5);

    const directSorted = sortReviewItemsByRisk(T14_REVIEW_ITEMS);
    expect(directSorted.map((item) => item.id)).toEqual(
      model.items.map((item) => item.id),
    );

    expect(formatRiskSummary(model.summary.countsByRisk)).toBe(
      "1 critical · 2 high · 1 medium · 1 low",
    );
    expect(formatQueuePosition(0, 5, 5)).toBe("1 of 5 pending");
    expect(formatQueuePosition(0, 0, 5)).toBe("All 5 decided");
    expect(formatQueuePosition(0, 0, 5, 1)).toBe("4 decided · 1 skipped");
    expect(formatQueuePosition(0, 0, 5, 5)).toBe("0 decided · 5 skipped");
    expect(formatQueuePosition(0, 0, 0)).toBe("0 items");
    expect(formatCompletionBody(5, 0)).toBe(ALL_REVIEWED_BODY_TEXT);
    expect(formatCompletionBody(4, 1)).toContain(
      "4 items have a local review decision and 1 item was skipped without a decision",
    );
    expect(formatCompletionBody(4, 1)).toContain("do not return automatically");
    expect(formatCompletionBody(0, 2)).toContain(
      "skipped with no review decisions recorded",
    );
    expect(REVIEW_ACTION_META.skip.description).not.toMatch(/for now/i);
    expect(REVIEW_ACTION_META.skip.description).toContain("without a decision");

    // Duplicate pointer guard pure helper checks.
    const prev = {
      decidedItemId: "item-1",
      action: "approve" as const,
      x: 100,
      y: 420,
      timestampMs: 1000,
    };
    expect(
      isGuardedDuplicatePointerAction(null, "item-1", "approve", 100, 420, 1000, 1),
    ).toBe(false);
    expect(
      isGuardedDuplicatePointerAction(prev, "item-2", "approve", 100, 300, 1080, 1),
    ).toBe(true);
    expect(
      isGuardedDuplicatePointerAction(prev, "item-2", "approve", 100, 300, 1250, 1),
    ).toBe(true);
    expect(
      isGuardedDuplicatePointerAction(prev, "item-2", "reject", 110, 430, 1080, 1),
    ).toBe(true);
    expect(
      isGuardedDuplicatePointerAction(prev, "item-2", "approve", 100, 420, 2000, 2),
    ).toBe(true);
    expect(
      isGuardedDuplicatePointerAction(
        prev,
        "item-2",
        "approve",
        100,
        420,
        1000 + DOUBLE_TAP_GUARD_MS,
        1,
      ),
    ).toBe(false);
    expect(
      isGuardedDuplicatePointerAction(prev, "item-2", "skip", 240, 520, 1080, 1),
    ).toBe(false);
    expect(
      formatDecisionSummary({ approve: 2, edit: 1, reject: 1, skip: 1 }),
    ).toBe("2 approved · 1 edit requested · 1 rejected · 1 skipped");
    expect(resolveReviewShortcutAction("a")).toBe("approve");
    expect(resolveReviewShortcutAction("E")).toBe("edit");
    expect(resolveReviewShortcutAction("r")).toBe("reject");
    expect(resolveReviewShortcutAction("S")).toBe("skip");
    expect(resolveReviewShortcutAction("x")).toBeNull();
    expect(
      resolveNextPendingItemId(model.items, "rev-frost-gate-override"),
    ).toBe("rev-legend-contrast-tokens");
    expect(
      resolveNextPendingItemId(model.items, "rev-readme-snapshot-note"),
    ).toBe("rev-route-badge-offset");
    expect(resolveNextPendingItemId([model.items[0]!], model.items[0]!.id)).toBeNull();
  });

  test("validates explicit fixture risk and props strictly while ignoring unknown keys", () => {
    expect(() =>
      validateReviewCenterProps(null as unknown as ReviewCenterProps),
    ).toThrow(TypeError);

    expect(() =>
      validateReviewCenterProps({
        items: "not-an-array" as unknown as ReviewCenterItem[],
      }),
    ).toThrow(TypeError);

    // Explicit fixture risk is mandatory (never inferred).
    expect(() =>
      validateReviewCenterProps({
        items: [
          {
            id: "missing-risk",
            title: "No risk tier supplied",
            riskLevel: undefined as unknown as ReviewCenterItem["riskLevel"],
            riskReason: "Missing risk level",
            summary: "Should throw TypeError",
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateReviewCenterProps({
        items: [
          {
            id: "bad-risk",
            title: "Invalid risk tier",
            riskLevel: "urgent" as unknown as ReviewCenterItem["riskLevel"],
            riskReason: "Unknown risk",
            summary: "Should throw TypeError",
          },
        ],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateReviewCenterProps({
        items: [T14_REVIEW_ITEMS[0]!, T14_REVIEW_ITEMS[0]!],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateReviewCenterProps({
        ...DEMO_FIXTURE,
        defaultActiveItemId: "does-not-exist",
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateReviewCenterProps({
        ...DEMO_FIXTURE,
        shortcutScope: "window" as unknown as ReviewCenterProps["shortcutScope"],
      }),
    ).toThrow(TypeError);

    expect(() =>
      validateReviewCenterProps({
        ...DEMO_FIXTURE,
        title: "Unsafe\nnewline",
      }),
    ).toThrow(TypeError);

    const tooMany: ReviewCenterItem[] = Array.from(
      { length: MAX_REVIEW_ITEMS + 1 },
      (_, idx) => ({
        id: `item-${idx}`,
        title: `Item ${idx}`,
        riskLevel: "low",
        riskReason: "Fixture tier: low",
        summary: "Summary",
      }),
    );
    expect(() => validateReviewCenterProps({ items: tooMany })).toThrow(
      TypeError,
    );

    const emptyModel = buildReviewCenterModel({ items: [] });
    expect(emptyModel.title).toBe(DEFAULT_TITLE_TEXT);
    expect(emptyModel.defaultActiveItemId).toBeNull();

    expect(() =>
      validateReviewCenterProps({
        ...DEMO_FIXTURE,
        extraIgnoredKey: true,
      } as unknown as ReviewCenterProps),
    ).not.toThrow();
  });

  test("piece source has no demo/vendor strings, CSS harness is registered, and standalone demo stays within 400000 bytes", () => {
    const pieceSource = readFileSync(
      resolve(import.meta.dir, "index.tsx"),
      "utf8",
    );
    expect(pieceSource).not.toMatch(/affectui|Orchard|T-14|https?:\/\//i);

    const harnessCss = readFileSync(
      resolve(import.meta.dir, "../../../test/agent-pieces-harness.css"),
      "utf8",
    );
    expect(harnessCss).toContain('@source "../src/pieces/review-center";');

    const html = renderToStaticMarkup(React.createElement(T14ReviewCenterApp));
    expect(html).toContain('data-t14-review-center-app=""');
    expect(html).toContain('data-piece="review-center"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_REVIEW_CENTER_TITLE);
    expect(html).toContain(SHORTCUT_LEGEND_TEXT);
    for (const action of Object.values(REVIEW_ACTION_META)) {
      expect(html).toContain(`data-review-action="${action.action}"`);
      expect(html).toContain(`data-shortcut-key="${action.key}"`);
    }

    const demoOutDir = resolve(
      import.meta.dir,
      "../../../demos/t14-review-center",
    );
    const bundlePath = resolve(demoOutDir, "t14-review-center.js");
    const indexPath = resolve(demoOutDir, "index.html");
    const noticesPath = resolve(
      demoOutDir,
      "t14-review-center.THIRD-PARTY-NOTICES.txt",
    );

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(noticesPath)).toBe(true);

    const bundleSource = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundleSource);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14ReviewCenter");
    expect(scan.exports).toContain("mount");

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-review-center.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);

    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(indexPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);
  });
});

describe("review-center browser piece interactions (320, 390, 1280)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "review-center",
      title: "ReviewCenter interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before",
      hostId: "review-center-host",
      afterId: "after-btn",
      afterLabel: "After",
      spacers: true,
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  ReviewCenter,
  type ReviewCenterProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: ReviewCenterProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("review-center-host")!;
const outsideInput = document.createElement("input");
outsideInput.id = "outside-input";
outsideInput.type = "text";
outsideInput.setAttribute("aria-label", "Outside search input");
host.parentElement!.insertBefore(outsideInput, host);

const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: ReviewCenterProps, remount = true) => {
  if (remount) renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(ReviewCenter, {
        key: renderKey,
        ...spec,
        onDecision: (event) => {
          (window as unknown as { __decisionLog: unknown[] }).__decisionLog.push({
            id: event.decision.item.id,
            action: event.decision.action,
            note: event.decision.note ?? null,
            source: event.decision.source,
            nextId: event.nextItem?.id ?? null,
            pending: event.pendingCount,
          });
        },
        onReset: (event) => {
          (window as unknown as { __resetLog: unknown[] }).__resetLog.push({
            restored: event.restoredCount,
            activeId: event.activeItem?.id ?? null,
          });
        },
      }),
    );
  });
};

(window as unknown as { __decisionLog: unknown[] }).__decisionLog = [];
(window as unknown as { __resetLog: unknown[] }).__resetLog = [];
(window as unknown as { __renderSpec: typeof renderSpec }).__renderSpec = renderSpec;

renderSpec(DEFAULT_SPEC, true);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 45_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  test(
    "1280 keyboard: A/E/R/S shortcuts advance in risk order, guard typing & held keys, preserve focus, and support completion/reset",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const readState = () =>
          page.evaluate(() => {
            const root = document.querySelector<HTMLElement>(
              '[data-slot="review-center"]',
            )!;
            const activeEl = document.activeElement as HTMLElement | null;
            const queueOrder = Array.from(
              root.querySelectorAll<HTMLElement>("[data-queue-item]"),
            ).map((el) => ({
              id: el.getAttribute("data-queue-item"),
              risk: el.getAttribute("data-queue-risk"),
            }));
            const buttons = Array.from(
              root.querySelectorAll<HTMLElement>("button"),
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
              activeItem: root.getAttribute("data-active-item"),
              activeRisk: root.getAttribute("data-active-risk"),
              pending: root.getAttribute("data-pending-count"),
              decided: root.getAttribute("data-decided-count"),
              queueState: root.getAttribute("data-queue-state"),
              queueOrder,
              focusInside: Boolean(activeEl && root.contains(activeEl)),
              focusAction: activeEl?.getAttribute("data-review-action") ?? null,
              focusReset: activeEl?.getAttribute("data-review-reset") ?? null,
              focusDetails:
                activeEl?.getAttribute("data-review-details-trigger") ?? null,
              noteValue:
                root.querySelector<HTMLTextAreaElement>(
                  '[data-slot="review-note-input"]',
                )?.value ?? null,
              timeText:
                root
                  .querySelector('[data-slot="review-active-time"]')
                  ?.textContent?.trim() ?? "",
              riskSourceNote:
                root
                  .querySelector('[data-slot="review-risk-source-note"]')
                  ?.textContent?.trim() ?? "",
              legendText:
                root
                  .querySelector('[data-slot="review-shortcut-legend"]')
                  ?.textContent?.trim() ?? "",
            };
          });

        const initial = await readState();
        expect(initial.overflow).toBe(false);
        expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
        expect(initial.minControl.height).toBeGreaterThanOrEqual(44);
        expect(initial.activeItem).toBe("rev-frost-gate-override");
        expect(initial.activeRisk).toBe("critical");
        expect(initial.pending).toBe("5");
        expect(initial.queueState).toBe("reviewing");
        expect(initial.riskSourceNote).toBe(T14_REVIEW_CENTER_RISK_SOURCE_NOTE);
        expect(initial.legendText).toBe(SHORTCUT_LEGEND_TEXT);
        expect(initial.queueOrder).toEqual([
          { id: "rev-frost-gate-override", risk: "critical" },
          { id: "rev-legend-contrast-tokens", risk: "high" },
          { id: "rev-parcel-chip-wrap", risk: "high" },
          { id: "rev-route-badge-offset", risk: "medium" },
          { id: "rev-readme-snapshot-note", risk: "low" },
        ]);

        // Typing guard: outside <input> must not trigger A/E/R/S shortcuts.
        await page.locator("#outside-input").focus();
        await page.keyboard.type("aers");
        expect(await page.locator("#outside-input").inputValue()).toBe("aers");
        expect((await readState()).activeItem).toBe("rev-frost-gate-override");

        // Typing guard: built-in shared shadcn Textarea must not trigger A/E/R/S shortcuts.
        const noteInput = page.locator('[data-slot="review-note-input"]');
        await noteInput.focus();
        await page.keyboard.type("aers keep frost gate");
        const afterTyping = await readState();
        expect(afterTyping.noteValue).toBe("aers keep frost gate");
        expect(afterTyping.activeItem).toBe("rev-frost-gate-override");
        expect(afterTyping.pending).toBe("5");

        // Unrelated row focus guard: pressing A/E/R/S while focused on inactive row 3 must NOT act on row 1.
        await page
          .locator('button[data-queue-item="rev-parcel-chip-wrap"]')
          .focus();
        await page.keyboard.press("a");
        await page.keyboard.press("e");
        await page.keyboard.press("r");
        await page.keyboard.press("s");
        const afterUnrelatedRow = await readState();
        expect(afterUnrelatedRow.activeItem).toBe("rev-frost-gate-override");
        expect(afterUnrelatedRow.pending).toBe("5");

        // Outside button focus guard: pressing A on #before-btn must NOT act on row 1.
        await page.locator("#before-btn").focus();
        await page.keyboard.press("a");
        expect((await readState()).activeItem).toBe("rev-frost-gate-override");

        // Blur note input back to Approve button so shortcuts are active.
        await page.locator('button[data-review-action="approve"]').focus();

        // Modifier combo (Control+a) must NOT trigger Approve.
        await page.keyboard.press("Control+a");
        expect((await readState()).activeItem).toBe("rev-frost-gate-override");

        // Held-key repeat guard: repeat=true keydown on "a" must be prevented and NOT advance.
        const heldShortcutPrevented = await page.evaluate(() => {
          const ev = new KeyboardEvent("keydown", {
            key: "a",
            repeat: true,
            bubbles: true,
            cancelable: true,
          });
          document.dispatchEvent(ev);
          return ev.defaultPrevented;
        });
        expect(heldShortcutPrevented).toBe(true);
        expect((await readState()).activeItem).toBe("rev-frost-gate-override");

        // Press E (Edit): records edit + typed note, advances to high #1, keeps focus on Edit button.
        await page.keyboard.press("e");
        const afterEdit = await readState();
        expect(afterEdit.activeItem).toBe("rev-legend-contrast-tokens");
        expect(afterEdit.activeRisk).toBe("high");
        expect(afterEdit.pending).toBe("4");
        expect(afterEdit.noteValue).toBe("");
        expect(afterEdit.focusInside).toBe(true);
        expect(afterEdit.focusAction).toBe("edit");

        // Focus a queue row button that will disappear on advance, then press A -> focus stays inside ReviewCenter on Approve.
        await page
          .locator('button[data-queue-item="rev-legend-contrast-tokens"]')
          .focus();
        await page.keyboard.press("a");
        const afterApprove = await readState();
        expect(afterApprove.activeItem).toBe("rev-parcel-chip-wrap");
        expect(afterApprove.pending).toBe("3");
        expect(afterApprove.focusInside).toBe(true);
        expect(afterApprove.focusAction).toBe("approve");

        // Held Enter on Reject button must be suppressed (preventDefault on repeat).
        await page.locator('button[data-review-action="reject"]').focus();
        const heldEnterPrevented = await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            'button[data-review-action="reject"]',
          )!;
          const ev = new KeyboardEvent("keydown", {
            key: "Enter",
            repeat: true,
            bubbles: true,
            cancelable: true,
          });
          btn.dispatchEvent(ev);
          return ev.defaultPrevented;
        });
        expect(heldEnterPrevented).toBe(true);
        expect((await readState()).activeItem).toBe("rev-parcel-chip-wrap");

        // Press R (Reject): advances to medium item (which has explicit missing timestamp).
        await page.keyboard.press("r");
        const afterReject = await readState();
        expect(afterReject.activeItem).toBe("rev-route-badge-offset");
        expect(afterReject.activeRisk).toBe("medium");
        expect(afterReject.pending).toBe("2");
        expect(afterReject.timeText).toContain(TIME_NOT_RECORDED_TEXT);
        expect(afterReject.focusInside).toBe(true);
        expect(afterReject.focusAction).toBe("reject");

        // Open Collapsible proposed change & facts, press Escape -> closes and restores focus to details trigger.
        const detailsTrigger = page.locator(
          'button[data-review-details-trigger="rev-route-badge-offset"]',
        );
        await detailsTrigger.focus();
        await page.keyboard.press("Enter");
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe("true");
        await page.keyboard.press("Escape");
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe("false");
        expect((await readState()).focusDetails).toBe("rev-route-badge-offset");

        // Press S (Skip): advances to low item and preserves focus on Skip.
        await page.keyboard.press("s");
        const afterSkip = await readState();
        expect(afterSkip.activeItem).toBe("rev-readme-snapshot-note");
        expect(afterSkip.activeRisk).toBe("low");
        expect(afterSkip.pending).toBe("1");
        expect(afterSkip.focusInside).toBe(true);
        expect(afterSkip.focusAction).toBe("skip");

        // Press A (Approve) on final item -> enters completion state and focuses Reset queue.
        await page.keyboard.press("a");
        const completed = await readState();
        expect(completed.queueState).toBe("complete");
        expect(completed.pending).toBe("0");
        expect(completed.decided).toBe("5");
        expect(completed.focusInside).toBe(true);
        expect(completed.focusReset).toBe("complete");
        expect(completed.overflow).toBe(false);

        const completionSummary = await page.evaluate(() => ({
          heading:
            document
              .querySelector('[data-slot="review-complete-heading"]')
              ?.textContent?.trim() ?? "",
          body:
            document
              .querySelector('[data-slot="review-complete-body"]')
              ?.textContent?.trim() ?? "",
          position:
            document
              .querySelector('[data-slot="review-position-badge"]')
              ?.textContent?.trim() ?? "",
          approve:
            document
              .querySelector('[data-complete-action-count="approve"]')
              ?.textContent?.trim() ?? "",
          edit:
            document
              .querySelector('[data-complete-action-count="edit"]')
              ?.textContent?.trim() ?? "",
          reject:
            document
              .querySelector('[data-complete-action-count="reject"]')
              ?.textContent?.trim() ?? "",
          skip:
            document
              .querySelector('[data-complete-action-count="skip"]')
              ?.textContent?.trim() ?? "",
          noteText:
            document
              .querySelector('[data-slot="review-decision-note"]')
              ?.textContent?.trim() ?? "",
          decisions: (window as unknown as { __decisionLog: unknown[] })
            .__decisionLog,
        }));
        expect(completionSummary.heading).toBe(ALL_REVIEWED_HEADING_TEXT);
        expect(completionSummary.position).toBe("4 decided · 1 skipped");
        expect(completionSummary.body).toContain(
          "4 items have a local review decision and 1 item was skipped without a decision",
        );
        expect(completionSummary.body).toContain("do not return automatically");
        expect(completionSummary.approve).toBe("Approved: 2");
        expect(completionSummary.edit).toBe("Edit requested: 1");
        expect(completionSummary.reject).toBe("Rejected: 1");
        expect(completionSummary.skip).toBe("Skipped (no decision): 1");
        expect(completionSummary.noteText).toBe("Note: aers keep frost gate");
        expect(completionSummary.decisions).toHaveLength(5);

        // Activate Reset queue via keyboard Enter -> restores risk-sorted queue and focuses Approve.
        await page.keyboard.press("Enter");
        const afterReset = await readState();
        expect(afterReset.queueState).toBe("reviewing");
        expect(afterReset.activeItem).toBe("rev-frost-gate-override");
        expect(afterReset.pending).toBe("5");
        expect(afterReset.decided).toBe("0");
        expect(afterReset.focusInside).toBe(true);
        expect(afterReset.focusAction).toBe("approve");

        // 1280 mouse double-click regression: dblclick on Approve, Reject, and Skip decides only ONE item each,
        // while deliberate clicks after DOUBLE_TAP_GUARD_MS work immediately.
        await page.locator('button[data-review-action="approve"]').dblclick();
        expect((await readState()).activeItem).toBe(
          "rev-legend-contrast-tokens",
        );
        expect((await readState()).pending).toBe("4");

        await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 60);
        await page.locator('button[data-review-action="reject"]').dblclick();
        expect((await readState()).activeItem).toBe("rev-parcel-chip-wrap");
        expect((await readState()).pending).toBe("3");

        await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 60);
        await page.locator('button[data-review-action="skip"]').dblclick();
        expect((await readState()).activeItem).toBe("rev-route-badge-offset");
        expect((await readState()).pending).toBe("2");

        // Empty queue renders honest empty message.
        await page.evaluate(() => {
          (
            window as unknown as {
              __renderSpec: (spec: ReviewCenterProps) => void;
            }
          ).__renderSpec({ items: [] });
        });
        expect(
          await page.locator('[data-slot="review-empty"]').textContent(),
        ).toBe(EMPTY_QUEUE_TEXT);
      });
    },
    30_000,
  );

  test(
    "320 and 390 touch: 44px targets, zero overflow on unbroken narrow tokens, tap A/E/R/S advance, and reset",
    async () => {
      for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(fixture, vp, async (page) => {
          // Verify long unbroken fixture at narrow touch viewport has zero overflow and >= 44px controls.
          await page.evaluate((spec) => {
            (
              window as unknown as {
                __renderSpec: (s: ReviewCenterProps) => void;
              }
            ).__renderSpec(spec);
          }, LONG_NARROW_FIXTURE);

          const narrowMetrics = await page.evaluate(() => {
            const root = document.querySelector<HTMLElement>(
              '[data-slot="review-center"]',
            )!;
            const buttons = Array.from(
              root.querySelectorAll<HTMLElement>("button"),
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
              activeItem: root.getAttribute("data-active-item"),
            };
          });
          expect(narrowMetrics.overflow).toBe(false);
          expect(narrowMetrics.minControl.width).toBeGreaterThanOrEqual(44);
          expect(narrowMetrics.minControl.height).toBeGreaterThanOrEqual(44);
          expect(narrowMetrics.activeItem).toBe("long-rev-1");

          // Open collapsible details and verify zero overflow even with long unbroken diff/facts.
          await page
            .locator('button[data-review-details-trigger="long-rev-1"]')
            .tap();
          expect(
            await page.evaluate(
              () =>
                document.documentElement.scrollWidth > window.innerWidth + 1,
            ),
          ).toBe(false);

          // Tap Approve and Skip through both items to completion, then tap Reset queue.
          await page.locator('button[data-review-action="approve"]').tap();
          expect(
            await page
              .locator('[data-slot="review-center"]')
              .getAttribute("data-active-item"),
          ).toBe("long-rev-2");

          await page.locator('button[data-review-action="skip"]').tap();
          expect(
            await page
              .locator('[data-slot="review-center"]')
              .getAttribute("data-queue-state"),
          ).toBe("complete");
          expect(
            await page.evaluate(
              () =>
                document.documentElement.scrollWidth > window.innerWidth + 1,
            ),
          ).toBe(false);

          await page.locator('button[data-review-reset="complete"]').tap();
          expect(
            await page
              .locator('[data-slot="review-center"]')
              .getAttribute("data-active-item"),
          ).toBe("long-rev-1");
        });
      }
    },
    30_000,
  );

  test(
    "320x640 and 390x844 touch regressions: double taps at 80/250ms decide only one item and pointer advance reveals new risk, title, and reason",
    async () => {
      for (const vp of [PHONE_320_640_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(fixture, vp, async (page) => {
          const readVisibility = () =>
            page.evaluate(() => {
              const root = document.querySelector<HTMLElement>(
                '[data-slot="review-center"]',
              )!;
              const riskRect = root
                .querySelector<HTMLElement>(
                  '[data-slot="review-active-risk-badge"]',
                )!
                .getBoundingClientRect();
              const titleRect = root
                .querySelector<HTMLElement>('[data-slot="review-active-title"]')!
                .getBoundingClientRect();
              const reasonRect = root
                .querySelector<HTMLElement>(
                  '[data-slot="review-active-risk-reason"]',
                )!
                .getBoundingClientRect();
              return {
                activeItem: root.getAttribute("data-active-item"),
                pending: root.getAttribute("data-pending-count"),
                innerHeight: window.innerHeight,
                riskTop: riskRect.top,
                riskBottom: riskRect.bottom,
                titleTop: titleRect.top,
                titleBottom: titleRect.bottom,
                reasonTop: reasonRect.top,
                reasonBottom: reasonRect.bottom,
              };
            });

          // Scroll down to action buttons so the card top is offscreen before tapping Approve twice (80ms apart).
          const approveBtn = page.locator(
            'button[data-review-action="approve"]',
          );
          await approveBtn.scrollIntoViewIfNeeded();
          await approveBtn.tap();

          // Immediately after first pointer advance, new item's risk badge, title, and reason are fully visible.
          const afterFirst = await readVisibility();
          expect(afterFirst.activeItem).toBe("rev-legend-contrast-tokens");
          expect(afterFirst.pending).toBe("4");
          expect(afterFirst.riskTop).toBeGreaterThanOrEqual(0);
          expect(afterFirst.titleTop).toBeGreaterThanOrEqual(0);
          expect(afterFirst.reasonBottom).toBeLessThanOrEqual(
            afterFirst.innerHeight + 1,
          );

          // Second tap 80ms later on Approve must be guarded (does NOT decide item 2).
          await page.waitForTimeout(80);
          await approveBtn.tap();
          const after80ms = await readVisibility();
          expect(after80ms.activeItem).toBe("rev-legend-contrast-tokens");
          expect(after80ms.pending).toBe("4");

          // Wait past guard window, then double-tap Reject 250ms apart -> decides ONLY item 2, reveals item 3 top.
          await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 60);
          const rejectBtn = page.locator('button[data-review-action="reject"]');
          await rejectBtn.scrollIntoViewIfNeeded();
          await rejectBtn.tap();
          await page.waitForTimeout(250);
          await rejectBtn.tap();
          const after250ms = await readVisibility();
          expect(after250ms.activeItem).toBe("rev-parcel-chip-wrap");
          expect(after250ms.pending).toBe("3");
          expect(after250ms.riskTop).toBeGreaterThanOrEqual(0);
          expect(after250ms.titleTop).toBeGreaterThanOrEqual(0);
          expect(after250ms.reasonBottom).toBeLessThanOrEqual(
            after250ms.innerHeight + 1,
          );

          // Wait past guard window, then double-tap Skip 80ms apart -> decides ONLY item 3, reveals item 4 top.
          await page.waitForTimeout(DOUBLE_TAP_GUARD_MS + 60);
          const skipBtn = page.locator('button[data-review-action="skip"]');
          await skipBtn.scrollIntoViewIfNeeded();
          await skipBtn.tap();
          await page.waitForTimeout(80);
          await skipBtn.tap();
          const afterSkip80ms = await readVisibility();
          expect(afterSkip80ms.activeItem).toBe("rev-route-badge-offset");
          expect(afterSkip80ms.pending).toBe("2");
          expect(afterSkip80ms.riskTop).toBeGreaterThanOrEqual(0);
          expect(afterSkip80ms.titleTop).toBeGreaterThanOrEqual(0);
          expect(afterSkip80ms.reasonBottom).toBeLessThanOrEqual(
            afterSkip80ms.innerHeight + 1,
          );
        });
      }
    },
    45_000,
  );
});

describe("t14-review-center standalone Shadow DOM demo checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-review-center",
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
    "loads standalone Shadow DOM demo cleanly at 320, 390, and 1280 with risk order, typing guard, shortcuts/taps, Escape focus return, and reset",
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
                document.documentElement.dataset.t14ReviewCenterReady === "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-review-center-host",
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
                  '[data-slot="review-center"]',
                )!;
                const activeEl = shadow.activeElement as HTMLElement | null;
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  activeItem: root.getAttribute("data-active-item"),
                  activeRisk: root.getAttribute("data-active-risk"),
                  pending: root.getAttribute("data-pending-count"),
                  decided: root.getAttribute("data-decided-count"),
                  focusAction:
                    activeEl?.getAttribute("data-review-action") ?? null,
                  focusDetails:
                    activeEl?.getAttribute("data-review-details-trigger") ??
                    null,
                  noteValue:
                    shadow.querySelector<HTMLTextAreaElement>(
                      '[data-slot="review-note-input"]',
                    )?.value ?? "",
                  timeBasis:
                    shadow
                      .querySelector('[data-slot="review-time-basis"]')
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
            expect(first.activeItem).toBe("rev-frost-gate-override");
            expect(first.activeRisk).toBe("critical");
            expect(first.pending).toBe("5");
            expect(first.timeBasis).toBe(
              `Time basis: ${T14_REVIEW_CENTER_TIME_BASIS}`,
            );

            // Shadow DOM typing guard: typing "aers" in Textarea must not advance.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-review-center-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLTextAreaElement>(
                  '[data-slot="review-note-input"]',
                )!
                .focus();
            });
            await page.keyboard.type("aers");
            const afterType = await readDemo();
            expect(afterType.noteValue).toBe("aers");
            expect(afterType.activeItem).toBe("rev-frost-gate-override");

            // Advance item 1 via touch tap on phones, or keyboard shortcut A on desktop.
            if (vp.hasTouch) {
              await page
                .locator(
                  '#t14-review-center-host button[data-review-action="approve"]',
                )
                .tap();
            } else {
              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-review-center-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLButtonElement>(
                    'button[data-review-action="approve"]',
                  )!
                  .focus();
              });
              await page.keyboard.press("a");
            }
            const second = await readDemo();
            expect(second.activeItem).toBe("rev-legend-contrast-tokens");
            expect(second.pending).toBe("4");
            expect(second.decided).toBe("1");
            expect(second.focusAction).toBe("approve");
            expect(second.overflow).toBe(false);

            // Shadow DOM Escape focus return on details collapsible.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-review-center-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                'button[data-review-details-trigger="rev-legend-contrast-tokens"]',
              )!;
              trigger.focus();
              trigger.click();
            });
            await page.keyboard.press("Escape");
            const afterEsc = await readDemo();
            expect(afterEsc.focusDetails).toBe("rev-legend-contrast-tokens");

            // Header Reset practice restores full 5-item risk-sorted queue cleanly.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-review-center-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const reset = await readDemo();
            expect(reset.activeItem).toBe("rev-frost-gate-override");
            expect(reset.pending).toBe("5");
            expect(reset.decided).toBe("0");
            expect(reset.overflow).toBe(false);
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
