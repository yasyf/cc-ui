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
import { T14ApprovalCardApp } from "../../demos/t14-approval-card/app.tsx";
import {
  DEFAULT_T14_SCENARIO_ID,
  PRACTICE_BANNER_TEXT,
  T14_APPROVAL_CARD_DESCRIPTION,
  T14_APPROVAL_CARD_TITLE,
  T14_APPROVAL_DEMO_TITLE,
  T14_APPROVAL_SCENARIOS,
} from "../../demos/t14-approval-card/data.ts";
import { Badge as ShadcnBadge } from "../../shadcn/ui/badge.tsx";
import {
  AgentStatusBadge,
  Badge as SharedBadge,
} from "../agent-shared/index.tsx";
import {
  ApprovalCard,
  DEFAULT_APPROVE_LABEL,
  DEFAULT_DENY_LABEL,
  DEFAULT_TITLE_TEXT,
  DEFAULT_UNDO_LABEL,
  MAX_APPROVAL_FACTS,
  NOTE_CONTROLS_REMOVED_TEXT,
  NOTE_TABS_NORMALIZED_TEXT,
  POINTER_TRANSITION_GUARD_MS,
  RESOLVED_LOCAL_NOTE_TEXT,
  TIME_NOT_RECORDED_TEXT,
  buildApprovalCardModel,
  formatApprovalStatusAnnouncement,
  formatShortcutHint,
  isEditableKeyboardTarget,
  resolveApprovalShortcut,
  sanitizeDecisionNote,
  shouldSuppressPointerTransition,
  validateApprovalCardProps,
  type ApprovalCardProps,
  type KeyboardTargetLike,
} from "./index.tsx";

const DEMO_PROPOSAL = T14_APPROVAL_SCENARIOS[0]!.proposal;

const DEMO_FIXTURE: ApprovalCardProps = {
  title: T14_APPROVAL_CARD_TITLE,
  description: T14_APPROVAL_CARD_DESCRIPTION,
  proposal: DEMO_PROPOSAL,
  allowNote: true,
  allowUndo: true,
  shortcutsEnabled: true,
};

const LONG_NARROW_FIXTURE: ApprovalCardProps = {
  title: "Narrow_320_approval_card_authorization_gate_heading_0001",
  description:
    "Unbroken_description_token_for_320px_narrow_viewport_wrapping_audit_0001",
  proposal: {
    id: "narrow-proposal-1",
    actionTitle:
      "Unbroken_action_title_for_320px_touch_wrapping_and_overflow_audit_0001",
    actionSummary:
      "Unbroken_action_summary_token_without_spaces_for_narrow_phone_audit_0001",
    riskLevel: "critical",
    riskSummary:
      "Unbroken_critical_risk_explanation_token_for_320px_wrapping_audit_0001",
    toolName: "unbroken_tool_identifier_320px_0001",
    command:
      "orchard_release_publish_unbroken_command_argument_string_320px_0001 --verify=V2",
    target:
      "orchard/very_long_unbroken_target_segment/map_bundle_320px_0001.js",
    reversibility: "irreversible",
    agentLabel: "Unbroken_worker_identifier_320px_0001",
    scopeLabel: "Unbroken_scope_label_for_320px_audit_0001",
    requestedAt: null,
    impacts: [
      {
        label: "Unbroken_impact_label_0001",
        value: "Unbroken_impact_value_for_narrow_viewport_wrapping_check_0001",
      },
    ],
    details: [
      {
        label: "Unbroken_detail_label_0001",
        value: "Unbroken_detail_value_for_narrow_viewport_wrapping_check_0001",
      },
    ],
  },
  allowNote: true,
  allowUndo: true,
  shortcutsEnabled: true,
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

describe("approval-card model, shortcuts, edit protection, validation, and SSR", () => {
  test("builds model defaults, normalizes fields, ignores unknown keys, and validates TypeError cases", () => {
    const model = buildApprovalCardModel({
      proposal: {
        ...DEMO_PROPOSAL,
        requestedAt: null,
      },
      extraUnknownProp: "ignored",
    } as ApprovalCardProps);

    expect(model.title).toBe(DEFAULT_TITLE_TEXT);
    expect(model.approveLabel).toBe(DEFAULT_APPROVE_LABEL);
    expect(model.denyLabel).toBe(DEFAULT_DENY_LABEL);
    expect(model.undoLabel).toBe(DEFAULT_UNDO_LABEL);
    expect(model.defaultDecision).toBe("pending");
    expect(model.proposal.riskLabel).toBe("High risk");
    expect(model.proposal.reversibilityLabel).toBe("Partially reversible");
    expect(model.proposal.requestedAt).toBeUndefined();

    expect(() =>
      validateApprovalCardProps(null as unknown as ApprovalCardProps),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: null as unknown as ApprovalCardProps["proposal"],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: { ...DEMO_PROPOSAL, actionTitle: "   " },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: {
          ...DEMO_PROPOSAL,
          riskLevel: "extreme" as unknown as "high",
        },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: {
          ...DEMO_PROPOSAL,
          reversibility: "unknown" as unknown as "reversible",
        },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: {
          ...DEMO_PROPOSAL,
          actionTitle: "Bad\u202ebidi",
        },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: {
          ...DEMO_PROPOSAL,
          riskSummary: "Line1\nLine2",
        },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: DEMO_PROPOSAL,
        decision: "maybe" as unknown as "pending",
      }),
    ).toThrow(TypeError);
    // Prop validation remains strict for raw tabs and bidi/control characters
    expect(() =>
      validateApprovalCardProps({
        proposal: DEMO_PROPOSAL,
        resolvedNote: "col1\tcol2",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: DEMO_PROPOSAL,
        resolvedNote: "approved \u200f per lead",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: DEMO_PROPOSAL,
        defaultNote: "col1\tcol2",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateApprovalCardProps({
        proposal: {
          ...DEMO_PROPOSAL,
          impacts: Array.from({ length: MAX_APPROVAL_FACTS + 1 }, (_, i) => ({
            label: `L${i}`,
            value: `V${i}`,
          })),
        },
      }),
    ).toThrow(TypeError);
  });

  test("normalizes pasted tabs/controls while preserving multilingual text and guards duplicate pointer transitions", () => {
    expect(sanitizeDecisionNote("col1\tcol2")).toEqual({
      value: "col1 col2",
      normalizedTabs: true,
      removedControls: false,
      changed: true,
    });
    expect(sanitizeDecisionNote("approved \u200f per lead")).toEqual({
      value: "approved per lead",
      normalizedTabs: false,
      removedControls: true,
      changed: true,
    });
    expect(
      sanitizeDecisionNote("col1\tcol2\r\napproved \u200f per lead\u0007"),
    ).toEqual({
      value: "col1 col2\napproved per lead",
      normalizedTabs: true,
      removedControls: true,
      changed: true,
    });

    const multilingual = "تمت الموافقة · 承認済み · Approuvé — café\nLine 2";
    expect(sanitizeDecisionNote(multilingual)).toEqual({
      value: multilingual,
      normalizedTabs: false,
      removedControls: false,
      changed: false,
    });

    expect(
      shouldSuppressPointerTransition({
        lastTransitionAtMs: null,
        nowMs: 1000,
        isPointerClick: true,
      }),
    ).toBe(false);
    expect(
      shouldSuppressPointerTransition({
        lastTransitionAtMs: 1000,
        nowMs: 1000 + POINTER_TRANSITION_GUARD_MS - 1,
        isPointerClick: true,
      }),
    ).toBe(true);
    expect(
      shouldSuppressPointerTransition({
        lastTransitionAtMs: 1000,
        nowMs: 1000 + POINTER_TRANSITION_GUARD_MS,
        isPointerClick: true,
      }),
    ).toBe(false);
    expect(
      shouldSuppressPointerTransition({
        lastTransitionAtMs: 1000,
        nowMs: 1010,
        isPointerClick: false,
      }),
    ).toBe(false);
  });

  test("protects focused shortcuts against editable targets, modifiers, IME, and held-key repeats", () => {
    const inputTarget: KeyboardTargetLike = { tagName: "INPUT" };
    const textareaTarget: KeyboardTargetLike = { tagName: "TEXTAREA" };
    const selectTarget: KeyboardTargetLike = { tagName: "SELECT" };
    const ceTarget: KeyboardTargetLike = {
      tagName: "DIV",
      isContentEditable: true,
    };
    const cePlaintextChild: KeyboardTargetLike = {
      tagName: "SPAN",
      parentElement: {
        tagName: "DIV",
        getAttribute: (name) =>
          name === "contenteditable" ? "plaintext-only" : null,
      },
    };
    const ceFalseTarget: KeyboardTargetLike = {
      tagName: "DIV",
      isContentEditable: false,
      getAttribute: (name) => (name === "contenteditable" ? "false" : null),
    };
    const textboxRoleTarget: KeyboardTargetLike = {
      tagName: "DIV",
      getAttribute: (name) => (name === "role" ? "textbox" : null),
    };
    const buttonTarget: KeyboardTargetLike = { tagName: "BUTTON" };

    expect(isEditableKeyboardTarget(inputTarget)).toBe(true);
    expect(isEditableKeyboardTarget(textareaTarget)).toBe(true);
    expect(isEditableKeyboardTarget(selectTarget)).toBe(true);
    expect(isEditableKeyboardTarget(ceTarget)).toBe(true);
    expect(isEditableKeyboardTarget(cePlaintextChild)).toBe(true);
    expect(isEditableKeyboardTarget(textboxRoleTarget)).toBe(true);
    expect(isEditableKeyboardTarget(ceFalseTarget)).toBe(false);
    expect(isEditableKeyboardTarget(buttonTarget)).toBe(false);

    const pendingCtx = {
      status: "pending" as const,
      hasDetails: true,
      detailsOpen: false,
      allowUndo: true,
      shortcutsEnabled: true,
    };

    expect(
      resolveApprovalShortcut({ key: "a", target: buttonTarget }, pendingCtx),
    ).toBe("approve");
    expect(
      resolveApprovalShortcut({ key: "D", target: buttonTarget }, pendingCtx),
    ).toBe("deny");
    expect(
      resolveApprovalShortcut({ key: "i", target: buttonTarget }, pendingCtx),
    ).toBe("toggle-details");
    expect(
      resolveApprovalShortcut({ key: "u", target: buttonTarget }, pendingCtx),
    ).toBeNull();

    // Editable targets, modifiers, IME, defaultPrevented -> ignored
    expect(
      resolveApprovalShortcut({ key: "a", target: textareaTarget }, pendingCtx),
    ).toBeNull();
    expect(
      resolveApprovalShortcut(
        { key: "d", target: cePlaintextChild },
        pendingCtx,
      ),
    ).toBeNull();
    expect(
      resolveApprovalShortcut(
        { key: "a", ctrlKey: true, target: buttonTarget },
        pendingCtx,
      ),
    ).toBeNull();
    expect(
      resolveApprovalShortcut(
        { key: "a", metaKey: true, target: buttonTarget },
        pendingCtx,
      ),
    ).toBeNull();
    expect(
      resolveApprovalShortcut(
        { key: "a", isComposing: true, target: buttonTarget },
        pendingCtx,
      ),
    ).toBeNull();
    expect(
      resolveApprovalShortcut(
        { key: "a", defaultPrevented: true, target: buttonTarget },
        pendingCtx,
      ),
    ).toBeNull();

    // Held-key repeat suppression on non-editable targets
    expect(
      resolveApprovalShortcut(
        { key: "a", repeat: true, target: buttonTarget },
        pendingCtx,
      ),
    ).toBe("suppress-repeat");
    expect(
      resolveApprovalShortcut(
        { key: "Enter", repeat: true, target: buttonTarget },
        pendingCtx,
      ),
    ).toBe("suppress-repeat");
    expect(
      resolveApprovalShortcut(
        { key: " ", repeat: true, target: buttonTarget },
        pendingCtx,
      ),
    ).toBe("suppress-repeat");
    expect(
      resolveApprovalShortcut(
        { key: "Enter", repeat: true, target: textareaTarget },
        pendingCtx,
      ),
    ).toBeNull();

    // Resolved state allows Undo and blocks Approve/Deny
    const resolvedCtx = {
      status: "approved" as const,
      hasDetails: true,
      detailsOpen: true,
      allowUndo: true,
      shortcutsEnabled: true,
    };
    expect(
      resolveApprovalShortcut({ key: "a", target: buttonTarget }, resolvedCtx),
    ).toBeNull();
    expect(
      resolveApprovalShortcut({ key: "d", target: buttonTarget }, resolvedCtx),
    ).toBeNull();
    expect(
      resolveApprovalShortcut({ key: "u", target: buttonTarget }, resolvedCtx),
    ).toBe("undo");
    expect(
      resolveApprovalShortcut(
        { key: "Escape", target: buttonTarget },
        resolvedCtx,
      ),
    ).toBe("close-details");

    expect(
      formatApprovalStatusAnnouncement("approved", "Merge map.js", "LGTM"),
    ).toBe("Approved: Merge map.js. Note recorded.");
    expect(formatApprovalStatusAnnouncement("denied", "Merge map.js")).toBe(
      "Denied: Merge map.js.",
    );
    expect(formatApprovalStatusAnnouncement("pending", "Merge map.js")).toBe(
      "Decision cleared: Merge map.js is pending approval.",
    );
    expect(
      formatShortcutHint({
        status: "pending",
        hasDetails: true,
        allowUndo: true,
      }),
    ).toBe("Focused shortcuts: A approve · D deny · I details");
    expect(
      formatShortcutHint({
        status: "approved",
        hasDetails: true,
        allowUndo: true,
      }),
    ).toBe("Focused shortcuts: U undo · I details");
  });

  test("SSR renders shared shadcn slots, risk/action above buttons, honest missing time, and resolved states", () => {
    expect(SharedBadge).toBe(ShadcnBadge);

    const renderSharedBadge = (
      badgeProps: React.ComponentProps<typeof ShadcnBadge> & {
        "data-slot"?: string;
        "data-risk-level"?: string;
      },
      children?: React.ReactNode,
    ) =>
      renderToStaticMarkup(
        React.createElement(ShadcnBadge, badgeProps, children),
      );

    const expectedRiskBadgeOpenTag = renderSharedBadge({
      variant: "destructive",
      size: "default",
      "data-slot": "approval-risk-badge",
      "data-risk-level": "high",
    }).replace(/<\/span>$/, "");
    const expectedStatusBadgeHtml = renderToStaticMarkup(
      React.createElement(AgentStatusBadge, {
        status: "waiting",
        label: "Pending approval",
        slot: "approval-status-badge",
        size: "default",
      }),
    );
    const expectedReversibilityBadgeHtml = renderSharedBadge(
      {
        variant: "outline",
        size: "compact",
        "data-slot": "approval-reversibility-badge",
      },
      "Partially reversible",
    );

    const pendingHtml = renderToStaticMarkup(
      React.createElement(ApprovalCard, {
        ...DEMO_FIXTURE,
        proposal: { ...DEMO_PROPOSAL, requestedAt: null },
      }),
    );
    expect(pendingHtml).toContain('data-piece="approval-card"');
    expect(pendingHtml).toContain('data-slot="card"');
    expect(pendingHtml).toContain('data-slot="button"');
    expect(pendingHtml).toContain(expectedRiskBadgeOpenTag);
    expect(pendingHtml).toMatch(
      /data-slot="approval-risk-badge"[^>]*>(?:<svg[\s\S]*?<\/svg>)?High risk<\/span>/,
    );
    expect(pendingHtml).toContain(expectedStatusBadgeHtml);
    expect(pendingHtml).toContain(expectedReversibilityBadgeHtml);
    expect(pendingHtml).toContain('data-slot="textarea"');
    expect(pendingHtml).toContain(TIME_NOT_RECORDED_TEXT);
    expect(pendingHtml).toContain("Pending approval");
    expect(pendingHtml).toContain(DEMO_PROPOSAL.riskSummary);
    expect(
      pendingHtml.indexOf('data-slot="approval-risk-badge"'),
    ).toBeLessThan(pendingHtml.indexOf('data-slot="approval-risk-section"'));
    expect(
      pendingHtml.indexOf('data-slot="approval-risk-section"'),
    ).toBeLessThan(pendingHtml.indexOf('data-slot="approval-actions"'));
    expect(pendingHtml.indexOf(DEMO_PROPOSAL.riskSummary)).toBeLessThan(
      pendingHtml.indexOf('data-slot="approval-actions"'),
    );

    const approvedHtml = renderToStaticMarkup(
      React.createElement(ApprovalCard, {
        ...DEMO_FIXTURE,
        decision: "approved",
        resolvedNote: "Verified V2 phone check.",
      }),
    );
    expect(approvedHtml).toContain('data-slot="approval-resolution"');
    expect(approvedHtml).toContain("Action approved");
    expect(approvedHtml).toContain(RESOLVED_LOCAL_NOTE_TEXT);
    expect(approvedHtml).toContain("Verified V2 phone check.");
    expect(approvedHtml).not.toContain("data-approval-approve");
    expect(approvedHtml).not.toContain("data-approval-deny");

    const demoHtml = renderToStaticMarkup(
      React.createElement(T14ApprovalCardApp),
    );
    expect(demoHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoHtml).toContain(T14_APPROVAL_DEMO_TITLE);
    expect(demoHtml).toContain('data-piece="choice-group"');
    expect(demoHtml).toContain('data-piece="approval-card"');
  });
});

describe("approval-card browser piece tests (320/390 touch, 1280 keyboard, shortcuts & focus)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "approval-card",
      title: "ApprovalCard test fixture",
      pieceDir: resolve(import.meta.dir),
      beforeId: "before-btn",
      beforeLabel: "Before card",
      hostId: "approval-card-host",
      afterId: "after-btn",
      afterLabel: "After card",
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  ApprovalCard,
  type ApprovalCardProps,
  type ApprovalDecisionStatus,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: ApprovalCardProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("approval-card-host")!;
const root = createRoot(host);
let renderKey = 0;

function FixtureHarness({
  spec,
  controlled,
}: {
  spec: ApprovalCardProps;
  controlled: boolean;
}) {
  const [decision, setDecision] = React.useState<ApprovalDecisionStatus>(
    spec.decision ?? spec.defaultDecision ?? "pending",
  );
  const [resolvedNote, setResolvedNote] = React.useState<string>("");

  const win = window as unknown as {
    __decisionLog: unknown[];
    __resetLog: unknown[];
  };

  return React.createElement(
    "div",
    { className: "flex flex-col gap-3" },
    React.createElement(ApprovalCard, {
      ...spec,
      decision: controlled ? decision : spec.decision,
      resolvedNote: controlled && decision !== "pending" ? resolvedNote : spec.resolvedNote,
      onApprove: (ev) => {
        win.__decisionLog.push({ kind: "approve", ...ev });
        if (controlled) {
          setDecision("approved");
          setResolvedNote(ev.note);
        }
      },
      onDeny: (ev) => {
        win.__decisionLog.push({ kind: "deny", ...ev });
        if (controlled) {
          setDecision("denied");
          setResolvedNote(ev.note);
        }
      },
      onReset: (ev) => {
        win.__resetLog.push(ev);
        if (controlled) {
          setDecision("pending");
        }
      },
    }),
    React.createElement(
      "div",
      { id: "outside-editors", className: "flex flex-col gap-2" },
      React.createElement("input", {
        id: "outside-input",
        type: "text",
        "aria-label": "Outside input",
      }),
      React.createElement("textarea", {
        id: "outside-textarea",
        "aria-label": "Outside textarea",
      }),
      React.createElement("div", {
        id: "outside-ce",
        contentEditable: true,
        suppressContentEditableWarning: true,
        "aria-label": "Outside contenteditable",
      }),
      React.createElement("div", {
        id: "outside-role-textbox",
        role: "textbox",
        tabIndex: 0,
        "aria-label": "Outside role textbox",
      }),
    ),
  );
}

const renderSpec = (spec: ApprovalCardProps, controlled = false) => {
  renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(FixtureHarness, {
        key: renderKey,
        spec,
        controlled,
      }),
    );
  });
};

const win = window as unknown as {
  __decisionLog: unknown[];
  __resetLog: unknown[];
  __renderApprovalSpec: typeof renderSpec;
};
win.__decisionLog = [];
win.__resetLog = [];
win.__renderApprovalSpec = renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderApprovalSpec = (
    page: Page,
    spec: ApprovalCardProps,
    controlled = false,
  ) =>
    page.evaluate(
      ({ next, isControlled }) => {
        const win = window as unknown as {
          __decisionLog: unknown[];
          __resetLog: unknown[];
          __renderApprovalSpec: (s: ApprovalCardProps, c?: boolean) => void;
        };
        win.__decisionLog = [];
        win.__resetLog = [];
        win.__renderApprovalSpec(next, isControlled);
      },
      { next: spec, isControlled: controlled },
    );

  const inspectPiece = (page: Page) =>
    page.evaluate(() => {
      const stage = document.querySelector<HTMLElement>(
        '[data-slot="approval-card-stage"]',
      )!;
      const controls = Array.from(
        stage.querySelectorAll<HTMLElement>("button, textarea"),
      ).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      const minControl = controls.reduce(
        (acc, el) => {
          const r = el.getBoundingClientRect();
          return {
            width: Math.min(acc.width, r.width),
            height: Math.min(acc.height, r.height),
          };
        },
        { width: Infinity, height: Infinity },
      );
      const riskRect = stage
        .querySelector<HTMLElement>('[data-slot="approval-risk-section"]')
        ?.getBoundingClientRect();
      const actionsRect = stage
        .querySelector<HTMLElement>('[data-slot="approval-actions"]')
        ?.getBoundingClientRect();
      const active = document.activeElement;
      const win = window as unknown as {
        __decisionLog: Array<Record<string, unknown>>;
        __resetLog: Array<Record<string, unknown>>;
      };
      const lastDecision = win.__decisionLog[win.__decisionLog.length - 1];
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        minControl,
        decision: stage.getAttribute("data-decision"),
        riskLevel: stage.getAttribute("data-risk-level"),
        statusBadge:
          stage
            .querySelector('[data-slot="approval-status-badge"]')
            ?.textContent?.trim() ?? "",
        liveStatus:
          stage
            .querySelector('[data-slot="approval-live-status"]')
            ?.textContent?.trim() ?? "",
        detailsExpanded:
          stage
            .querySelector("button[data-approval-details-trigger]")
            ?.getAttribute("aria-expanded") ?? null,
        hasApproveButton: Boolean(
          stage.querySelector("button[data-approval-approve]"),
        ),
        hasDenyButton: Boolean(
          stage.querySelector("button[data-approval-deny]"),
        ),
        hasUndoButton: Boolean(
          stage.querySelector("button[data-approval-undo]"),
        ),
        resolutionHeading:
          stage
            .querySelector('[data-slot="approval-resolution-heading"]')
            ?.textContent?.trim() ?? null,
        resolutionNote:
          stage
            .querySelector('[data-slot="approval-resolution-note"]')
            ?.textContent?.trim() ?? null,
        noteNotice:
          stage
            .querySelector('[data-slot="approval-note-notice"]')
            ?.textContent?.trim() ?? null,
        lastSubmittedNote:
          typeof lastDecision?.note === "string" ? lastDecision.note : null,
        riskAboveActions:
          riskRect && actionsRect
            ? riskRect.bottom <= actionsRect.top + 1
            : null,
        activeAttr: active?.hasAttribute("data-approval-approve")
          ? "approve"
          : active?.hasAttribute("data-approval-deny")
            ? "deny"
            : active?.hasAttribute("data-approval-undo")
              ? "undo"
              : active?.hasAttribute("data-approval-details-trigger")
                ? "details-trigger"
                : active?.getAttribute("data-slot") === "approval-resolution"
                  ? "resolution"
                  : active?.getAttribute("data-slot") ?? active?.id ?? null,
        decisionCount: win.__decisionLog.length,
        resetCount: win.__resetLog.length,
      };
    });

  const getTapCenter = (page: Page, selector: string) =>
    page.evaluate(async (sel) => {
      const el = document.querySelector<HTMLElement>(sel)!;
      el.scrollIntoView({ block: "center" });
      await new Promise<void>((r) => requestAnimationFrame(() => r()));
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, selector);

  for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
    test(
      `supports touch inspection, same-coordinate double-tap guard, deliberate later tap, assistive click, and zero overflow (${vp.name})`,
      async () => {
        await withPiecePage(fixture, vp, async (page) => {
          const spec =
            vp.width === 320 ? LONG_NARROW_FIXTURE : DEMO_FIXTURE;
          await renderApprovalSpec(page, spec, true);

          const initial = await inspectPiece(page);
          expect(initial.overflow).toBe(false);
          expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
          expect(initial.minControl.height).toBeGreaterThanOrEqual(44);
          expect(initial.decision).toBe("pending");
          expect(initial.statusBadge).toBe("Pending approval");
          expect(initial.riskAboveActions).toBe(true);

          // Tap details trigger
          await page.locator("button[data-approval-details-trigger]").tap();
          const withDetails = await inspectPiece(page);
          expect(withDetails.detailsExpanded).toBe("true");
          expect(withDetails.overflow).toBe(false);

          // Enter optional note and same-coordinate double tap on Approve:
          // first tap approves immediately; immediate second tap at same coordinates must NOT undo.
          await page
            .locator("textarea[data-approval-note]")
            .fill("Checked V2 phone audit");
          const approveCenter = await getTapCenter(
            page,
            "button[data-approval-approve]",
          );
          await page.touchscreen.tap(approveCenter.x, approveCenter.y);
          await page.touchscreen.tap(approveCenter.x, approveCenter.y);

          const approved = await inspectPiece(page);
          expect(approved.decision).toBe("approved");
          expect(approved.statusBadge).toBe("Approved");
          expect(approved.resolutionHeading).toBe("Action approved");
          expect(approved.resolutionNote).toBe("Note: Checked V2 phone audit");
          expect(approved.lastSubmittedNote).toBe("Checked V2 phone audit");
          expect(approved.hasApproveButton).toBe(false);
          expect(approved.hasDenyButton).toBe(false);
          expect(approved.hasUndoButton).toBe(true);
          expect(approved.decisionCount).toBe(1);
          expect(approved.resetCount).toBe(0);
          expect(approved.overflow).toBe(false);
          expect(approved.minControl.width).toBeGreaterThanOrEqual(44);
          expect(approved.minControl.height).toBeGreaterThanOrEqual(44);

          // Deliberate later same-coordinate double tap on Undo:
          // first tap undoes immediately; immediate second tap at same coordinates must NOT re-approve.
          await page.waitForTimeout(POINTER_TRANSITION_GUARD_MS + 60);
          const undoCenter = await getTapCenter(
            page,
            "button[data-approval-undo]",
          );
          await page.touchscreen.tap(undoCenter.x, undoCenter.y);
          await page.touchscreen.tap(undoCenter.x, undoCenter.y);

          const afterDoubleUndo = await inspectPiece(page);
          expect(afterDoubleUndo.decision).toBe("pending");
          expect(afterDoubleUndo.decisionCount).toBe(1);
          expect(afterDoubleUndo.resetCount).toBe(1);

          // Assistive / programmatic click (detail === 0) works immediately without waiting for pointer cooldown
          await page.evaluate(() => {
            document
              .querySelector<HTMLButtonElement>("button[data-approval-deny]")!
              .click();
          });
          const denied = await inspectPiece(page);
          expect(denied.decision).toBe("denied");
          expect(denied.statusBadge).toBe("Denied");
          expect(denied.resolutionHeading).toBe("Action denied");
          expect(denied.decisionCount).toBe(2);
          expect(denied.resetCount).toBe(1);
          expect(denied.overflow).toBe(false);
        });
      },
      30_000,
    );
  }

  test(
    "normalizes pasted tabs and bidi controls before callbacks in controlled mode while preserving multilingual text at 1280",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        await renderApprovalSpec(page, DEMO_FIXTURE, true);

        // Paste tab-separated text -> normalized to spaces before Approve; no throw/blank page
        const noteBox = page.locator("textarea[data-approval-note]");
        await noteBox.click();
        await page.keyboard.insertText("col1\tcol2");
        expect(await noteBox.inputValue()).toBe("col1 col2");
        expect((await inspectPiece(page)).noteNotice).toBe(
          NOTE_TABS_NORMALIZED_TEXT,
        );

        await page.locator("button[data-approval-approve]").click();
        const afterTabApprove = await inspectPiece(page);
        expect(afterTabApprove.decision).toBe("approved");
        expect(afterTabApprove.lastSubmittedNote).toBe("col1 col2");
        expect(afterTabApprove.resolutionNote).toBe("Note: col1 col2");
        expect(afterTabApprove.decisionCount).toBe(1);

        // Immediate keyboard U undoes cleanly without pointer cooldown blocking keyboard
        await page.keyboard.press("u");
        expect((await inspectPiece(page)).decision).toBe("pending");

        // Paste RTL mark U+200F -> stripped safely before Approve; submitted & displayed agree
        await noteBox.fill("");
        await noteBox.click();
        await page.keyboard.insertText("approved \u200f per lead");
        expect(await noteBox.inputValue()).toBe("approved per lead");
        expect((await inspectPiece(page)).noteNotice).toBe(
          NOTE_CONTROLS_REMOVED_TEXT,
        );

        await page.locator('[data-slot="approval-card-stage"]').focus();
        await page.keyboard.press("a");
        const afterBidiApprove = await inspectPiece(page);
        expect(afterBidiApprove.decision).toBe("approved");
        expect(afterBidiApprove.lastSubmittedNote).toBe("approved per lead");
        expect(afterBidiApprove.resolutionNote).toBe("Note: approved per lead");
        expect(afterBidiApprove.decisionCount).toBe(2);

        // Undo and verify ordinary multilingual text is preserved verbatim
        await page.keyboard.press("u");
        const multilingual = "تمت الموافقة · 承認済み · Approuvé";
        await noteBox.fill("");
        await noteBox.click();
        await page.keyboard.insertText(multilingual);
        expect(await noteBox.inputValue()).toBe(multilingual);
        expect((await inspectPiece(page)).noteNotice).toBeNull();

        await page.locator('[data-slot="approval-card-stage"]').focus();
        await page.keyboard.press("d");
        const afterMultilingual = await inspectPiece(page);
        expect(afterMultilingual.decision).toBe("denied");
        expect(afterMultilingual.lastSubmittedNote).toBe(multilingual);
        expect(afterMultilingual.resolutionNote).toBe(`Note: ${multilingual}`);
      });
    },
    30_000,
  );

  test(
    "supports focused shortcuts, status announcements, focus movement, held-key repeat guard, edit protection, and controlled mode at 1280",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const initial = await inspectPiece(page);
        expect(initial.overflow).toBe(false);
        expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
        expect(initial.minControl.height).toBeGreaterThanOrEqual(44);
        expect(initial.riskAboveActions).toBe(true);

        // Editing protection inside internal Textarea note: typing "adui" must NOT trigger shortcuts
        const noteBox = page.locator("textarea[data-approval-note]");
        await noteBox.click();
        await page.keyboard.type("adui");
        const afterInternalType = await inspectPiece(page);
        expect(afterInternalType.decision).toBe("pending");
        expect(afterInternalType.detailsExpanded).toBe("false");
        expect(afterInternalType.decisionCount).toBe(0);
        expect(await noteBox.inputValue()).toBe("adui");

        // Editing protection in external editors: typing "adui" never triggers card shortcuts
        for (const selector of [
          "#outside-input",
          "#outside-textarea",
          "#outside-ce",
          "#outside-role-textbox",
        ]) {
          await page.locator(selector).focus();
          await page.keyboard.type("adui");
          expect((await inspectPiece(page)).decision).toBe("pending");
          expect((await inspectPiece(page)).decisionCount).toBe(0);
        }

        // Focus stage: Ctrl+A must not trigger Approve
        await page.locator('[data-slot="approval-card-stage"]').focus();
        await page.keyboard.press("Control+a");
        expect((await inspectPiece(page)).decision).toBe("pending");

        // Focused shortcut I opens details; Escape closes and returns focus to details trigger
        await page.keyboard.press("i");
        const afterI = await inspectPiece(page);
        expect(afterI.detailsExpanded).toBe("true");
        expect(afterI.liveStatus).toContain("Expanded action details");

        await page.keyboard.press("Escape");
        const afterEsc = await inspectPiece(page);
        expect(afterEsc.detailsExpanded).toBe("false");
        expect(afterEsc.activeAttr).toBe("details-trigger");

        // Focused shortcut A approves, announces status, and moves focus to Undo
        await page.keyboard.press("a");
        const afterA = await inspectPiece(page);
        expect(afterA.decision).toBe("approved");
        expect(afterA.statusBadge).toBe("Approved");
        expect(afterA.activeAttr).toBe("undo");
        expect(afterA.liveStatus).toContain("Approved:");
        expect(afterA.decisionCount).toBe(1);

        // Held-key repeat on U while focused on Undo must not fire twice or flicker
        await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            "button[data-approval-undo]",
          )!;
          btn.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: "u",
              repeat: true,
              bubbles: true,
              cancelable: true,
            }),
          );
          btn.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: "Enter",
              repeat: true,
              bubbles: true,
              cancelable: true,
            }),
          );
          btn.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: " ",
              repeat: true,
              bubbles: true,
              cancelable: true,
            }),
          );
        });
        expect((await inspectPiece(page)).decision).toBe("approved");
        expect((await inspectPiece(page)).resetCount).toBe(0);

        // Non-repeat U undoes and returns focus to Approve
        await page.keyboard.press("u");
        const afterU = await inspectPiece(page);
        expect(afterU.decision).toBe("pending");
        expect(afterU.activeAttr).toBe("approve");
        expect(afterU.liveStatus).toContain("Decision cleared:");
        expect(afterU.resetCount).toBe(1);

        // Held-key repeat on A while pending is suppressed
        await page.evaluate(() => {
          const btn = document.querySelector<HTMLButtonElement>(
            "button[data-approval-approve]",
          )!;
          btn.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: "a",
              repeat: true,
              bubbles: true,
              cancelable: true,
            }),
          );
        });
        expect((await inspectPiece(page)).decision).toBe("pending");

        // Focused shortcut D denies -> focus moves to Undo -> U returns focus to Deny
        await page.keyboard.press("d");
        const afterD = await inspectPiece(page);
        expect(afterD.decision).toBe("denied");
        expect(afterD.statusBadge).toBe("Denied");
        expect(afterD.activeAttr).toBe("undo");
        expect(afterD.liveStatus).toContain("Denied:");

        await page.keyboard.press("u");
        const afterDenyUndo = await inspectPiece(page);
        expect(afterDenyUndo.decision).toBe("pending");
        expect(afterDenyUndo.activeAttr).toBe("deny");

        // Controlled mode with allowUndo=false focuses the resolution banner
        await renderApprovalSpec(
          page,
          { ...DEMO_FIXTURE, allowUndo: false },
          true,
        );
        await page.locator('[data-slot="approval-card-stage"]').focus();
        await page.keyboard.press("a");
        const controlledApproved = await inspectPiece(page);
        expect(controlledApproved.decision).toBe("approved");
        expect(controlledApproved.hasUndoButton).toBe(false);
        expect(controlledApproved.activeAttr).toBe("resolution");
        expect(controlledApproved.decisionCount).toBe(1);
      });
    },
    30_000,
  );
});

describe("t14-approval-card built standalone demo", () => {
  const demoDir = resolve(import.meta.dir, "../../../demos/t14-approval-card");

  test("stays under 400,000 bytes with third-party notices and no external asset URLs", () => {
    const files = [
      "index.html",
      "t14-approval-card.js",
      "t14-approval-card.THIRD-PARTY-NOTICES.txt",
    ];
    let totalBytes = 0;
    for (const name of files) {
      const fullPath = resolve(demoDir, name);
      expect(existsSync(fullPath)).toBe(true);
      totalBytes += statSync(fullPath).size;
    }
    expect(totalBytes).toBeLessThan(400_000);

    const html = readFileSync(resolve(demoDir, "index.html"), "utf8");
    expect(html).not.toMatch(/https?:\/\//i);
    expect(html).toContain('dataset.fixtureReady = "yes"');
    expect(html).toContain('dataset.t14ApprovalCardReady = "yes"');
  });

  test(
    "renders and operates cleanly across 320/390 touch and 1280 keyboard with Shadow DOM Escape, scenario switch, and local Reset practice",
    async () => {
      const mimeTypes: Record<string, string> = {
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".txt": "text/plain; charset=utf-8",
      };
      const server = Bun.serve({
        hostname: "127.0.0.1",
        port: 0,
        fetch(req) {
          const pathname = new URL(req.url).pathname;
          const rel =
            pathname === "/" || pathname === "/index.html"
              ? "index.html"
              : pathname.replace(/^\/+/, "");
          if (rel.includes("..") || rel.includes("/")) {
            return new Response("Not Found", { status: 404 });
          }
          const fullPath = resolve(demoDir, rel);
          if (!existsSync(fullPath)) {
            return new Response("Not Found", { status: 404 });
          }
          const content = readFileSync(fullPath);
          const contentType =
            mimeTypes[extname(fullPath)] ?? "application/octet-stream";
          return new Response(content, {
            headers: { "content-type": contentType },
          });
        },
      });

      const browser = await getBrowser();
      try {
        const origin = `http://127.0.0.1:${server.port}`;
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
              () =>
                document.documentElement.dataset.fixtureReady === "yes" &&
                document.documentElement.dataset.t14ApprovalCardReady === "yes",
            );

            const readDemo = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-approval-card-host",
                )!.shadowRoot!;
                const app = shadow.querySelector<HTMLElement>(
                  "[data-t14-approval-card-app]",
                )!;
                const controls = Array.from(
                  shadow.querySelectorAll<HTMLElement>("button, textarea"),
                ).filter((el) => {
                  const r = el.getBoundingClientRect();
                  return r.width > 0 && r.height > 0;
                });
                const minControl = controls.reduce(
                  (acc, el) => {
                    const r = el.getBoundingClientRect();
                    return {
                      width: Math.min(acc.width, r.width),
                      height: Math.min(acc.height, r.height),
                    };
                  },
                  { width: Infinity, height: Infinity },
                );
                const active = shadow.activeElement;
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  scenarioId: app.getAttribute("data-scenario-id"),
                  decision: app.getAttribute("data-decision"),
                  banner:
                    shadow
                      .querySelector('[data-slot="practice-banner"]')
                      ?.textContent?.trim() ?? "",
                  detailsExpanded:
                    shadow
                      .querySelector("button[data-approval-details-trigger]")
                      ?.getAttribute("aria-expanded") ?? null,
                  resolutionNote:
                    shadow
                      .querySelector('[data-slot="approval-resolution-note"]')
                      ?.textContent?.trim() ?? null,
                  activeAttr: active?.hasAttribute("data-approval-approve")
                    ? "approve"
                    : active?.hasAttribute("data-approval-deny")
                      ? "deny"
                      : active?.hasAttribute("data-approval-undo")
                        ? "undo"
                        : active?.hasAttribute("data-approval-details-trigger")
                          ? "details-trigger"
                          : null,
                };
              });

            const getShadowTapCenter = (selector: string) =>
              page.evaluate(async (sel) => {
                const shadow = document.getElementById(
                  "t14-approval-card-host",
                )!.shadowRoot!;
                const el = shadow.querySelector<HTMLElement>(sel)!;
                el.scrollIntoView({ block: "center" });
                await new Promise<void>((r) => requestAnimationFrame(() => r()));
                const r = el.getBoundingClientRect();
                return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
              }, selector);

            const initial = await readDemo();
            expect(errors).toEqual([]);
            for (const url of requests) {
              expect(url.startsWith(`${origin}/`)).toBe(true);
            }
            expect(initial.overflow).toBe(false);
            expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
            expect(initial.minControl.height).toBeGreaterThanOrEqual(44);
            expect(initial.scenarioId).toBe(DEFAULT_T14_SCENARIO_ID);
            expect(initial.decision).toBe("pending");
            expect(initial.banner).toBe(PRACTICE_BANNER_TEXT);

            // Shadow DOM Escape regression: open details, focus inside, Escape closes and focuses trigger
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-approval-card-host",
              )!.shadowRoot!;
              const trigger = shadow.querySelector<HTMLButtonElement>(
                "button[data-approval-details-trigger]",
              )!;
              trigger.focus();
              trigger.click();
            });
            expect((await readDemo()).detailsExpanded).toBe("true");
            await page.keyboard.press("Escape");
            const afterEsc = await readDemo();
            expect(afterEsc.detailsExpanded).toBe("false");
            expect(afterEsc.activeAttr).toBe("details-trigger");

            const host = page.locator("#t14-approval-card-host");
            if (vp.hasTouch) {
              // Paste col1<TAB>col2 and same-coordinate double tap Approve:
              // stays approved with sanitized note, no crash/blank, no accidental undo.
              const note = host.locator("textarea[data-approval-note]");
              await note.tap();
              await page.keyboard.insertText("col1\tcol2");
              const approveCenter = await getShadowTapCenter(
                "button[data-approval-approve]",
              );
              await page.touchscreen.tap(approveCenter.x, approveCenter.y);
              await page.touchscreen.tap(approveCenter.x, approveCenter.y);
              const afterApproveDouble = await readDemo();
              expect(afterApproveDouble.decision).toBe("approved");
              expect(afterApproveDouble.resolutionNote).toBe("Note: col1 col2");
              expect(afterApproveDouble.overflow).toBe(false);

              // Deliberate later same-coordinate double tap on Undo:
              // undoes once and does NOT re-approve.
              await page.waitForTimeout(POINTER_TRANSITION_GUARD_MS + 60);
              const undoCenter = await getShadowTapCenter(
                "button[data-approval-undo]",
              );
              await page.touchscreen.tap(undoCenter.x, undoCenter.y);
              await page.touchscreen.tap(undoCenter.x, undoCenter.y);
              expect((await readDemo()).decision).toBe("pending");

              // Scenario isolation via reused ChoiceGroup: second scenario starts pending and can Deny immediately
              await host
                .locator('button[data-val="t14-prune-v1-cache"]')
                .tap();
              expect((await readDemo()).scenarioId).toBe("t14-prune-v1-cache");
              expect((await readDemo()).decision).toBe("pending");
              await host.locator("button[data-approval-deny]").tap();
              expect((await readDemo()).decision).toBe("denied");
              expect((await readDemo()).overflow).toBe(false);

              // Switching back to scenario 1 preserves its separate pending state
              await host
                .locator(`button[data-val="${DEFAULT_T14_SCENARIO_ID}"]`)
                .tap();
              expect((await readDemo()).decision).toBe("pending");

              // Reset practice restores clean initial scenario and pending state
              await host.locator("button[data-demo-reset]").tap();
            } else {
              // Desktop keyboard: note typing protected, paste with U+200F safely sanitized before A -> U -> D
              const note = host.locator("textarea[data-approval-note]");
              await note.click();
              await page.keyboard.type("adui");
              expect((await readDemo()).decision).toBe("pending");
              await note.fill("");
              await note.click();
              await page.keyboard.insertText("approved \u200f per lead");

              await page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-approval-card-host",
                )!.shadowRoot!;
                shadow
                  .querySelector<HTMLElement>(
                    '[data-slot="approval-card-stage"]',
                  )!
                  .focus();
              });
              await page.keyboard.press("a");
              const desktopApproved = await readDemo();
              expect(desktopApproved.decision).toBe("approved");
              expect(desktopApproved.resolutionNote).toBe(
                "Note: approved per lead",
              );
              expect(desktopApproved.activeAttr).toBe("undo");

              await page.keyboard.press("u");
              const desktopUndone = await readDemo();
              expect(desktopUndone.decision).toBe("pending");
              expect(desktopUndone.activeAttr).toBe("approve");

              await page.keyboard.press("d");
              expect((await readDemo()).decision).toBe("denied");

              // Scenario isolation on desktop
              await host
                .locator('button[data-val="t14-prune-v1-cache"]')
                .click();
              expect((await readDemo()).scenarioId).toBe("t14-prune-v1-cache");
              expect((await readDemo()).decision).toBe("pending");

              await host.locator("button[data-demo-reset]").click();
            }

            const afterReset = await readDemo();
            expect(afterReset.scenarioId).toBe(DEFAULT_T14_SCENARIO_ID);
            expect(afterReset.decision).toBe("pending");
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
