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
import { T14InlineDiffApp } from "../../demos/t14-inline-diff/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_INLINE_DIFF_ALL_ACCEPTED_TEXT,
  T14_INLINE_DIFF_AUTHOR_LABEL,
  T14_INLINE_DIFF_CARD_TITLE,
  T14_INLINE_DIFF_DESCRIPTION,
  T14_INLINE_DIFF_DOCUMENT_LABEL,
  T14_INLINE_DIFF_INITIAL_TEXT,
  T14_INLINE_DIFF_MODEL,
  T14_INLINE_DIFF_NEW_DAEMON_BINDING_GAPS,
  T14_INLINE_DIFF_SEGMENTS,
  T14_INLINE_DIFF_SNAPSHOT_AT,
  T14_INLINE_DIFF_TITLE,
} from "../../demos/t14-inline-diff/data.ts";
import {
  DEFAULT_ACCEPT_LABEL,
  DEFAULT_REJECT_LABEL,
  DEFAULT_TITLE_TEXT,
  DEFAULT_UNDO_LABEL,
  DOUBLE_TAP_GUARD_MS,
  EMPTY_DIFF_TEXT,
  INLINE_DIFF_DECISIONS,
  INLINE_DIFF_EDIT_KINDS,
  INLINE_DIFF_SHORTCUTS,
  InlineDiff,
  RESULTING_TEXT_HEADING,
  buildInlineDiffModel,
  buildResultingText,
  findNextPendingEditId,
  formatEditProgressSummary,
  getInlineDiffEditKind,
  shouldSuppressRapidDecision,
  summarizeInlineDiffDecisions,
  validateInlineDiffProps,
  type InlineDiffProps,
} from "./index.tsx";

const DEMO_FIXTURE: InlineDiffProps = {
  title: T14_INLINE_DIFF_CARD_TITLE,
  description: T14_INLINE_DIFF_DESCRIPTION,
  documentLabel: T14_INLINE_DIFF_DOCUMENT_LABEL,
  authorLabel: T14_INLINE_DIFF_AUTHOR_LABEL,
  snapshotAt: T14_INLINE_DIFF_SNAPSHOT_AT,
  segments: T14_INLINE_DIFF_SEGMENTS,
};

const LONG_NARROW_FIXTURE: InlineDiffProps = {
  title: "Narrow_320_inline_diff_word_review_0001",
  description:
    "Unbroken_description_token_for_320px_viewport_wrapping_audit_0001",
  documentLabel: "Unbroken_document_identifier_T14_0001",
  authorLabel: "Unbroken_editor_identifier_0001",
  snapshotAt: "06:18_UTC_unbroken_timestamp_0001",
  segments: [
    { kind: "text", text: "Prefix_unbroken_text_segment_0001 " },
    {
      kind: "edit",
      id: "narrow-edit-1",
      original: "https://example.invalid/original_unbroken_word_segment_0001",
      proposed: "https://example.invalid/proposed_unbroken_word_segment_0002",
      reason: "Unbroken_reason_token_for_320px_overflow_audit_0001",
    },
    { kind: "text", text: " suffix_unbroken_text_segment_0001." },
  ],
  acceptLabel: "Accept_unbroken_button_label_0001",
  rejectLabel: "Reject_unbroken_button_label_0001",
  undoLabel: "Undo_unbroken_button_label_0001",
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

describe("inline-diff model, helpers, validation, and SSR", () => {
  test("builds model defaults, edit kinds, resulting text, and rapid-tap guard", () => {
    const minimal = buildInlineDiffModel({
      segments: [
        { kind: "text", text: "Run the " },
        { kind: "edit", id: "e1", original: "slow", proposed: "fast" },
        { kind: "text", text: " " },
        { kind: "edit", id: "e2", proposed: "verified" },
        { kind: "text", text: " check " },
        { kind: "edit", id: "e3", original: "overnight" },
        { kind: "text", text: "." },
      ],
    });
    expect(minimal.title).toBe(DEFAULT_TITLE_TEXT);
    expect(minimal.acceptLabel).toBe(DEFAULT_ACCEPT_LABEL);
    expect(minimal.rejectLabel).toBe(DEFAULT_REJECT_LABEL);
    expect(minimal.undoLabel).toBe(DEFAULT_UNDO_LABEL);
    expect(minimal.doubleTapGuardMs).toBe(DOUBLE_TAP_GUARD_MS);
    expect(minimal.defaultActiveEditId).toBe("e1");
    expect(minimal.edits.map((e) => e.editKind)).toEqual([
      "replace",
      "insert",
      "delete",
    ]);

    expect(INLINE_DIFF_DECISIONS).toEqual(["pending", "accepted", "rejected"]);
    expect(INLINE_DIFF_EDIT_KINDS).toEqual(["replace", "insert", "delete"]);
    expect(INLINE_DIFF_SHORTCUTS.map((s) => s.key)).toEqual([
      "A",
      "R",
      "U",
      "←/→",
    ]);
    expect(getInlineDiffEditKind("a", "b")).toBe("replace");
    expect(getInlineDiffEditKind(null, "b")).toBe("insert");
    expect(getInlineDiffEditKind("a", null)).toBe("delete");

    // Pending edits keep original wording and collapse omitted-insertion double spaces.
    expect(
      buildResultingText(minimal.segments, {
        e1: "pending",
        e2: "pending",
        e3: "pending",
      }),
    ).toBe("Run the slow check overnight.");

    // Accepting all edits replaces "slow"->"fast", inserts "verified", and removes "overnight" cleanly before period.
    expect(
      buildResultingText(minimal.segments, {
        e1: "accepted",
        e2: "accepted",
        e3: "accepted",
      }),
    ).toBe("Run the fast verified check.");

    expect(
      findNextPendingEditId(
        minimal.edits,
        { e1: "accepted", e2: "pending", e3: "accepted" },
        "e3",
      ),
    ).toBe("e2");
    expect(
      findNextPendingEditId(
        minimal.edits,
        { e1: "accepted", e2: "rejected", e3: "accepted" },
        "e1",
      ),
    ).toBeNull();

    const counts = summarizeInlineDiffDecisions(minimal.edits, {
      e1: "accepted",
      e2: "rejected",
      e3: "pending",
    });
    expect(counts).toEqual({ total: 3, pending: 1, accepted: 1, rejected: 1 });
    expect(formatEditProgressSummary(counts)).toBe(
      "1 pending · 1 accepted · 1 rejected",
    );
    expect(
      formatEditProgressSummary({
        total: 3,
        pending: 0,
        accepted: 2,
        rejected: 1,
      }),
    ).toBe("All 3 edits decided · 2 accepted · 1 rejected");

    // Rapid double-tap guard helper checks.
    expect(
      shouldSuppressRapidDecision({
        isPointerActivation: true,
        clickDetail: 2,
        nowMs: 1000,
        lastAutoAdvanceAtMs: null,
        guardMs: DOUBLE_TAP_GUARD_MS,
      }),
    ).toBe(true);
    expect(
      shouldSuppressRapidDecision({
        isPointerActivation: true,
        clickDetail: 1,
        nowMs: 1200,
        lastAutoAdvanceAtMs: 1000,
        guardMs: DOUBLE_TAP_GUARD_MS,
      }),
    ).toBe(true);
    expect(
      shouldSuppressRapidDecision({
        isPointerActivation: true,
        clickDetail: 1,
        nowMs: 1400,
        lastAutoAdvanceAtMs: 1000,
        guardMs: DOUBLE_TAP_GUARD_MS,
      }),
    ).toBe(false);
    expect(
      shouldSuppressRapidDecision({
        isPointerActivation: false,
        clickDetail: 0,
        nowMs: 1050,
        lastAutoAdvanceAtMs: 1000,
        guardMs: DOUBLE_TAP_GUARD_MS,
      }),
    ).toBe(false);

    // Demo model & documented new-daemon per-edit write gaps.
    expect(T14_INLINE_DIFF_MODEL.edits).toHaveLength(5);
    expect(T14_INLINE_DIFF_INITIAL_TEXT).toBe(
      "Open Valve C-3 at 08:00 UTC for a 45-minute flush along north drip row 4. Keep portable heaters on the riser and hold line pressure at 24 PSI before unattended hand-back to the morning shift.",
    );
    expect(T14_INLINE_DIFF_ALL_ACCEPTED_TEXT).toBe(
      "Open Valve C-3 at 06:15 UTC for a supervised 15-minute flush along north drip row 4. Keep portable heaters on the riser and hold line pressure at 32 PSI before hand-back to the morning shift.",
    );
    expect(T14_INLINE_DIFF_NEW_DAEMON_BINDING_GAPS.length).toBeGreaterThanOrEqual(
      3,
    );
  });

  test("validates props strictly and ignores unknown extra keys", () => {
    expect(() =>
      validateInlineDiffProps({
        ...DEMO_FIXTURE,
        extraIgnoredKey: "ok",
      } as InlineDiffProps),
    ).not.toThrow();

    expect(() =>
      validateInlineDiffProps(null as unknown as InlineDiffProps),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        segments: "not-an-array" as unknown as InlineDiffProps["segments"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        segments: [{ kind: "edit", id: "   ", original: "a", proposed: "b" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        segments: [
          { kind: "edit", id: "dup", original: "a", proposed: "b" },
          { kind: "edit", id: "dup", original: "c", proposed: "d" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        segments: [{ kind: "edit", id: "empty-edit" }],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        segments: [
          { kind: "edit", id: "noop", original: "same", proposed: "same" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        ...DEMO_FIXTURE,
        title: "Unsafe \u202E bidi",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        ...DEMO_FIXTURE,
        description: "Line 1\nLine 2",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        ...DEMO_FIXTURE,
        defaultDecisions: { "unknown-id": "accepted" },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        ...DEMO_FIXTURE,
        defaultActiveEditId: "unknown-id",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateInlineDiffProps({
        ...DEMO_FIXTURE,
        doubleTapGuardMs: -1,
      }),
    ).toThrow(TypeError);
  });

  test("renders SSR markup with non-color diff cues and verifies standalone demo assets under 400000 bytes", () => {
    const html = renderToStaticMarkup(
      React.createElement(InlineDiff, DEMO_FIXTURE),
    );
    expect(html).toContain('data-piece="inline-diff"');
    expect(html).toContain("<del");
    expect(html).toContain("<ins");
    expect(html).toContain("<kbd");
    expect(html).toContain(RESULTING_TEXT_HEADING);
    expect(html).toContain("Scoped shortcuts:");

    const emptyHtml = renderToStaticMarkup(
      React.createElement(InlineDiff, {
        segments: [{ kind: "text", text: "Unchanged text only." }],
      }),
    );
    expect(emptyHtml).toContain(EMPTY_DIFF_TEXT);

    const demoHtml = renderToStaticMarkup(
      React.createElement(T14InlineDiffApp),
    );
    expect(demoHtml).toContain('data-t14-inline-diff-app=""');
    expect(demoHtml).toContain('data-piece="inline-diff"');
    expect(demoHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoHtml).toContain(T14_INLINE_DIFF_TITLE);

    const demoOutDir = resolve(import.meta.dir, "../../../demos/t14-inline-diff");
    const files = [
      "index.html",
      "t14-inline-diff.js",
      "t14-inline-diff.THIRD-PARTY-NOTICES.txt",
    ];
    let totalBytes = 0;
    for (const file of files) {
      const fullPath = resolve(demoOutDir, file);
      expect(existsSync(fullPath)).toBe(true);
      const size = statSync(fullPath).size;
      expect(size).toBeGreaterThan(0);
      totalBytes += size;
    }
    expect(totalBytes).toBeLessThan(400_000);

    const indexHtml = readFileSync(resolve(demoOutDir, "index.html"), "utf8");
    expect(indexHtml).toContain("./t14-inline-diff.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);
  });
});

describe("inline-diff browser piece interactions (320, 390, 1280)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceIndexPath = resolve(import.meta.dir, "index.tsx");
    fixture = await buildPieceFixture({
      name: "inline-diff",
      title: "InlineDiff piece test",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before piece",
      hostId: "piece-host",
      afterId: "after-btn",
      afterLabel: "After piece",
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  InlineDiff,
  type InlineDiffDecisionEvent,
  type InlineDiffProps,
} from ${JSON.stringify(pieceIndexPath)};

const DEFAULT_SPEC: InlineDiffProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("piece-host")!;
const root = createRoot(host);
let renderKey = 0;
const decisionEvents: InlineDiffDecisionEvent[] = [];

const renderSpec = (spec: InlineDiffProps, reset = false) => {
  if (reset) {
    renderKey += 1;
    decisionEvents.length = 0;
  }
  flushSync(() => {
    root.render(
      React.createElement(InlineDiff, {
        ...spec,
        key: renderKey,
        onDecisionChange(ev) {
          decisionEvents.push(ev);
          spec.onDecisionChange?.(ev);
        },
      }),
    );
  });
};

renderSpec(DEFAULT_SPEC);

(window as unknown as Record<string, unknown>).__inlineDiffFixture = {
  renderSpec,
  getDecisionEvents: () => decisionEvents.slice(),
};
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  });

  afterAll(() => {
    fixture?.cleanup();
  });

  async function readPieceState(page: Page) {
    return page.evaluate(() => {
      const root = document.querySelector<HTMLElement>(
        '[data-slot="inline-diff-root"]',
      )!;
      const buttons = Array.from(
        root.querySelectorAll<HTMLButtonElement>("button"),
      );
      let minWidth = Infinity;
      let minHeight = Infinity;
      for (const btn of buttons) {
        const rect = btn.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        minWidth = Math.min(minWidth, rect.width);
        minHeight = Math.min(minHeight, rect.height);
      }
      const active = document.activeElement as HTMLElement | null;
      const editDecisions: Record<string, string> = {};
      for (const el of root.querySelectorAll<HTMLElement>(
        '[data-slot="inline-diff-edit"]',
      )) {
        editDecisions[el.dataset.editId!] = el.dataset.editDecision!;
      }
      return {
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
        minControl: { width: minWidth, height: minHeight },
        pendingCount: Number(root.dataset.pendingCount),
        acceptedCount: Number(root.dataset.acceptedCount),
        rejectedCount: Number(root.dataset.rejectedCount),
        activeEditId: root.dataset.activeEditId ?? "",
        editDecisions,
        resultingText:
          root.querySelector('[data-slot="inline-diff-resulting-text"]')
            ?.textContent ?? "",
        statusText:
          root.querySelector('[data-slot="inline-diff-status"]')?.textContent ??
          "",
        activeId: active?.id ?? "",
        activeSlot: active?.getAttribute("data-slot") ?? null,
        activeEditAttr: active?.getAttribute("data-edit-id") ?? null,
        activeAction: active?.getAttribute("data-inline-diff-action") ?? null,
        activeTag: active?.tagName ?? null,
        decisionEventsCount: (
          window as unknown as {
            __inlineDiffFixture: { getDecisionEvents: () => unknown[] };
          }
        ).__inlineDiffFixture.getDecisionEvents().length,
      };
    });
  }

  for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
    test(`${vp.name} touch: 44px targets, no overflow, tap accept/reject/undo, and rapid double-tap protection`, async () => {
      await withPiecePage(fixture, vp, async (page) => {
        const initial = await readPieceState(page);
        expect(initial.overflow).toBe(false);
        expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
        expect(initial.minControl.height).toBeGreaterThanOrEqual(44);
        expect(initial.pendingCount).toBe(5);
        expect(initial.activeEditId).toBe("edit-1");
        expect(initial.resultingText).toBe(T14_INLINE_DIFF_INITIAL_TEXT);

        const acceptBtn = page.locator(
          'button[data-inline-diff-action="accept"]',
        );
        const rejectBtn = page.locator(
          'button[data-inline-diff-action="reject"]',
        );
        const undoBtn = page.locator('button[data-inline-diff-action="undo"]');

        // Rapid double-tap on Accept: decides edit-1 ONLY; edit-2 must stay pending.
        await acceptBtn.tap();
        await acceptBtn.tap();

        const afterDoubleTap = await readPieceState(page);
        expect(afterDoubleTap.editDecisions["edit-1"]).toBe("accepted");
        expect(afterDoubleTap.editDecisions["edit-2"]).toBe("pending");
        expect(afterDoubleTap.acceptedCount).toBe(1);
        expect(afterDoubleTap.pendingCount).toBe(4);
        expect(afterDoubleTap.activeEditId).toBe("edit-2");
        expect(afterDoubleTap.resultingText).toContain("at 06:15 UTC");
        expect(afterDoubleTap.resultingText).not.toContain("supervised");
        expect(afterDoubleTap.statusText).toContain("Ignored rapid second tap");
        expect(afterDoubleTap.overflow).toBe(false);

        // Deliberately tapping edit-2 inline clears the rapid-tap guard immediately.
        await page
          .locator('button[data-slot="inline-diff-edit"][data-edit-id="edit-2"]')
          .tap();
        await acceptBtn.tap();
        const afterEdit2 = await readPieceState(page);
        expect(afterEdit2.editDecisions["edit-2"]).toBe("accepted");
        expect(afterEdit2.activeEditId).toBe("edit-3");
        expect(afterEdit2.resultingText).toContain("for a supervised 45-minute");

        // Reject edit-3 after explicitly tapping it inline, then Undo restores edit-3.
        await page
          .locator('button[data-slot="inline-diff-edit"][data-edit-id="edit-3"]')
          .tap();
        await rejectBtn.tap();
        const afterReject = await readPieceState(page);
        expect(afterReject.editDecisions["edit-3"]).toBe("rejected");
        expect(afterReject.rejectedCount).toBe(1);
        expect(afterReject.activeEditId).toBe("edit-4");

        await undoBtn.tap();
        const afterUndo = await readPieceState(page);
        expect(afterUndo.editDecisions["edit-3"]).toBe("pending");
        expect(afterUndo.rejectedCount).toBe(0);
        expect(afterUndo.activeEditId).toBe("edit-3");
        expect(afterUndo.overflow).toBe(false);

        // Long unbroken tokens at narrow touch widths still fit with >=44px controls and zero overflow.
        if (vp.width === 320) {
          await page.evaluate((narrowSpec) => {
            (
              window as unknown as {
                __inlineDiffFixture: {
                  renderSpec: (s: InlineDiffProps, reset?: boolean) => void;
                };
              }
            ).__inlineDiffFixture.renderSpec(narrowSpec, true);
          }, LONG_NARROW_FIXTURE);
          const narrow = await readPieceState(page);
          expect(narrow.overflow).toBe(false);
          expect(narrow.minControl.width).toBeGreaterThanOrEqual(44);
          expect(narrow.minControl.height).toBeGreaterThanOrEqual(44);
        }
      });
    });
  }

  test("desktop-1280 keyboard: scoped shortcuts, held-key protection, focus preservation across disabled buttons", async () => {
    await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
      const initial = await readPieceState(page);
      expect(initial.overflow).toBe(false);
      expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
      expect(initial.minControl.height).toBeGreaterThanOrEqual(44);

      // Focus outside InlineDiff on #before-btn: scoped shortcuts must NOT fire.
      await page.locator("#before-btn").focus();
      await page.keyboard.press("a");
      await page.keyboard.press("r");
      await page.keyboard.press("u");
      await page.keyboard.press("ArrowRight");
      const afterOutsideKeys = await readPieceState(page);
      expect(afterOutsideKeys.pendingCount).toBe(5);
      expect(afterOutsideKeys.activeEditId).toBe("edit-1");
      expect(afterOutsideKeys.activeId).toBe("before-btn");

      // Tab into InlineDiff -> lands on active inline edit (edit-1).
      await page.keyboard.press("Tab");
      const focusedEdit1 = await readPieceState(page);
      expect(focusedEdit1.activeSlot).toBe("inline-diff-edit");
      expect(focusedEdit1.activeEditAttr).toBe("edit-1");

      // Hold 'a' key (initial press + 4 repeats): accepts edit-1 ONLY; edit-2 stays pending; focus moves to edit-2.
      for (let i = 0; i < 5; i += 1) {
        await page.keyboard.down("a");
      }
      await page.keyboard.up("a");
      const afterHeldA = await readPieceState(page);
      expect(afterHeldA.editDecisions["edit-1"]).toBe("accepted");
      expect(afterHeldA.editDecisions["edit-2"]).toBe("pending");
      expect(afterHeldA.acceptedCount).toBe(1);
      expect(afterHeldA.activeEditId).toBe("edit-2");
      expect(afterHeldA.activeEditAttr).toBe("edit-2");

      // Reject edit-2 via 'r', then Undo via 'u' -> returns active edit and focus to edit-2.
      await page.keyboard.press("r");
      const afterR = await readPieceState(page);
      expect(afterR.editDecisions["edit-2"]).toBe("rejected");
      expect(afterR.activeEditId).toBe("edit-3");
      expect(afterR.activeEditAttr).toBe("edit-3");

      await page.keyboard.press("u");
      const afterU = await readPieceState(page);
      expect(afterU.editDecisions["edit-2"]).toBe("pending");
      expect(afterU.activeEditId).toBe("edit-2");
      expect(afterU.activeEditAttr).toBe("edit-2");

      // Arrow navigation & End/Home across inline edits preserve focus.
      await page.keyboard.press("ArrowRight");
      expect((await readPieceState(page)).activeEditAttr).toBe("edit-3");
      await page.keyboard.press("End");
      expect((await readPieceState(page)).activeEditAttr).toBe("edit-5");
      await page.keyboard.press("Home");
      expect((await readPieceState(page)).activeEditAttr).toBe("edit-1");
      await page.keyboard.press("ArrowRight");
      expect((await readPieceState(page)).activeEditAttr).toBe("edit-2");

      // Tab to Accept button, hold Enter (initial + 4 repeats): accepts edit-2 ONLY, keeps focus on Accept.
      await page.keyboard.press("Tab");
      expect((await readPieceState(page)).activeAction).toBe("accept");
      for (let i = 0; i < 5; i += 1) {
        await page.keyboard.down("Enter");
      }
      await page.keyboard.up("Enter");
      const afterHeldEnter = await readPieceState(page);
      expect(afterHeldEnter.editDecisions["edit-2"]).toBe("accepted");
      expect(afterHeldEnter.editDecisions["edit-3"]).toBe("pending");
      expect(afterHeldEnter.activeEditId).toBe("edit-3");
      expect(afterHeldEnter.activeAction).toBe("accept");

      // Accept remaining 3 edits cleanly via distinct Enter presses on Accept button.
      await page.keyboard.press("Enter"); // edit-3
      await page.keyboard.press("Enter"); // edit-4
      await page.keyboard.press("Enter"); // edit-5 (last pending edit)
      const allAccepted = await readPieceState(page);
      expect(allAccepted.pendingCount).toBe(0);
      expect(allAccepted.acceptedCount).toBe(5);
      expect(allAccepted.resultingText).toBe(T14_INLINE_DIFF_ALL_ACCEPTED_TEXT);
      // Accept became disabled on edit-5 -> focus moved synchronously to Undo (not body).
      expect(allAccepted.activeAction).toBe("undo");
      expect(allAccepted.activeTag).toBe("BUTTON");

      // Focus outside on #after-btn: scoped shortcuts must NOT undo or alter decisions.
      await page.locator("#after-btn").focus();
      await page.keyboard.press("u");
      await page.keyboard.press("r");
      const afterOutsideAfter = await readPieceState(page);
      expect(afterOutsideAfter.acceptedCount).toBe(5);
      expect(afterOutsideAfter.pendingCount).toBe(0);
      expect(afterOutsideAfter.activeId).toBe("after-btn");
    });
  });
});

describe("t14-inline-diff standalone demo (Shadow DOM, 320, 390, 1280)", () => {
  const demoDir = resolve(import.meta.dir, "../../../demos/t14-inline-diff");
  const mimeByExt: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
  };

  test("serves built demo across 320, 390, and 1280 with Shadow DOM focus, guards, and reset", async () => {
    const server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req) {
        const pathname = new URL(req.url).pathname;
        const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
        const fullPath = resolve(demoDir, rel);
        if (!fullPath.startsWith(demoDir) || !existsSync(fullPath)) {
          return new Response("Not Found", { status: 404 });
        }
        return new Response(readFileSync(fullPath), {
          headers: {
            "content-type": mimeByExt[extname(fullPath)] ?? "application/octet-stream",
          },
        });
      },
    });

    const browser = await getBrowser();
    const origin = `http://127.0.0.1:${server.port}`;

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
        page.on("pageerror", (err) => errors.push(err.message));
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });
        page.on("request", (req) => requests.push(req.url()));

        try {
          await page.goto(`${origin}/index.html`, { waitUntil: "load" });
          await page.waitForFunction(
            () => document.documentElement.dataset.t14InlineDiffReady === "yes",
          );

          const readShadowState = () =>
            page.evaluate(() => {
              const host = document.getElementById("t14-inline-diff-host")!;
              const shadow = host.shadowRoot!;
              const root = shadow.querySelector<HTMLElement>(
                '[data-slot="inline-diff-root"]',
              )!;
              const buttons = Array.from(
                shadow.querySelectorAll<HTMLButtonElement>("button"),
              );
              let minWidth = Infinity;
              let minHeight = Infinity;
              for (const btn of buttons) {
                const rect = btn.getBoundingClientRect();
                if (rect.width === 0 && rect.height === 0) continue;
                minWidth = Math.min(minWidth, rect.width);
                minHeight = Math.min(minHeight, rect.height);
              }
              const active = shadow.activeElement as HTMLElement | null;
              return {
                overflow:
                  document.documentElement.scrollWidth >
                  document.documentElement.clientWidth,
                minControl: { width: minWidth, height: minHeight },
                banner:
                  shadow.querySelector('[data-slot="practice-banner"]')
                    ?.textContent ?? "",
                pendingCount: Number(root.dataset.pendingCount),
                acceptedCount: Number(root.dataset.acceptedCount),
                rejectedCount: Number(root.dataset.rejectedCount),
                activeEditId: root.dataset.activeEditId ?? "",
                resultingText:
                  root.querySelector('[data-slot="inline-diff-resulting-text"]')
                    ?.textContent ?? "",
                statusText:
                  root.querySelector('[data-slot="inline-diff-status"]')
                    ?.textContent ?? "",
                activeEditAttr: active?.getAttribute("data-edit-id") ?? null,
                activeAction:
                  active?.getAttribute("data-inline-diff-action") ?? null,
                activeReset: active?.hasAttribute("data-demo-reset") ?? false,
                resetCount: shadow
                  .querySelector("[data-t14-inline-diff-app]")
                  ?.getAttribute("data-reset-count"),
              };
            });

          const first = await readShadowState();
          expect(errors).toEqual([]);
          for (const url of requests) {
            expect(url.startsWith(`${origin}/`)).toBe(true);
          }
          expect(first.overflow).toBe(false);
          expect(first.minControl.width).toBeGreaterThanOrEqual(44);
          expect(first.minControl.height).toBeGreaterThanOrEqual(44);
          expect(first.banner).toBe(PRACTICE_BANNER_TEXT);
          expect(first.pendingCount).toBe(5);
          expect(first.resultingText).toBe(T14_INLINE_DIFF_INITIAL_TEXT);

          // Scoped shortcuts ignored when focus is on Reset practice button outside InlineDiff.
          await page.evaluate(() => {
            const shadow = document.getElementById("t14-inline-diff-host")!
              .shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
              .focus();
          });
          await page.keyboard.press("a");
          expect((await readShadowState()).pendingCount).toBe(5);

          if (vp.hasTouch) {
            // Rapid double-tap on Accept inside Shadow DOM decides edit-1 ONLY.
            const shadowAccept = page.locator(
              'button[data-inline-diff-action="accept"]',
            );
            await shadowAccept.tap();
            await shadowAccept.tap();
            const afterTouchDoubleTap = await readShadowState();
            expect(afterTouchDoubleTap.acceptedCount).toBe(1);
            expect(afterTouchDoubleTap.pendingCount).toBe(4);
            expect(afterTouchDoubleTap.activeEditId).toBe("edit-2");
            expect(afterTouchDoubleTap.resultingText).toContain("at 06:15 UTC");
            expect(afterTouchDoubleTap.resultingText).not.toContain(
              "supervised",
            );
            expect(afterTouchDoubleTap.statusText).toContain(
              "Ignored rapid second tap",
            );
            expect(afterTouchDoubleTap.overflow).toBe(false);
          } else {
            // Held 'a' inside Shadow DOM decides edit-1 ONLY and moves Shadow DOM focus to edit-2.
            await page.evaluate(() => {
              const shadow = document.getElementById("t14-inline-diff-host")!
                .shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-slot="inline-diff-edit"][data-edit-id="edit-1"]',
                )!
                .focus();
            });
            for (let i = 0; i < 5; i += 1) {
              await page.keyboard.down("a");
            }
            await page.keyboard.up("a");
            const afterHeldA = await readShadowState();
            expect(afterHeldA.acceptedCount).toBe(1);
            expect(afterHeldA.pendingCount).toBe(4);
            expect(afterHeldA.activeEditId).toBe("edit-2");
            expect(afterHeldA.activeEditAttr).toBe("edit-2");
            expect(afterHeldA.resultingText).toContain("at 06:15 UTC");
            expect(afterHeldA.overflow).toBe(false);
          }

          // Reset practice restores all 5 edits to pending and keeps focus on Reset practice.
          await page.evaluate(() => {
            const shadow = document.getElementById("t14-inline-diff-host")!
              .shadowRoot!;
            shadow
              .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
              .click();
          });
          const afterReset = await readShadowState();
          expect(afterReset.pendingCount).toBe(5);
          expect(afterReset.acceptedCount).toBe(0);
          expect(afterReset.resultingText).toBe(T14_INLINE_DIFF_INITIAL_TEXT);
          expect(afterReset.resetCount).toBe("1");
          expect(afterReset.activeReset).toBe(true);
          expect(afterReset.overflow).toBe(false);
          expect(errors).toEqual([]);
        } finally {
          await context.close();
        }
      }
    } finally {
      server.stop(true);
    }
  });
});
