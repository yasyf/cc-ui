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
import { T14HandoffRequestApp } from "../../demos/t14-handoff-request/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_HANDOFF_AGENT_LABEL,
  T14_HANDOFF_CARD_TITLE,
  T14_HANDOFF_DESCRIPTION,
  T14_HANDOFF_DETAILS,
  T14_HANDOFF_HUMAN_LABEL,
  T14_HANDOFF_MESSAGES,
  T14_HANDOFF_MODEL,
  T14_HANDOFF_NEW_DAEMON_BINDING_GAPS,
  T14_HANDOFF_REASON,
  T14_HANDOFF_REQUESTED_AT,
  T14_HANDOFF_REQUESTER_LABEL,
  T14_HANDOFF_THREAD_LABEL,
  T14_HANDOFF_TITLE,
  T14_HANDOFF_TRIGGER_LABEL,
} from "../../demos/t14-handoff-request/data.ts";
import {
  DEFAULT_HAND_BACK_LABEL,
  DEFAULT_HUMAN_LABEL,
  DEFAULT_SEND_REPLY_LABEL,
  DEFAULT_TAKE_OVER_AGAIN_LABEL,
  DEFAULT_TAKE_OVER_LABEL,
  DEFAULT_TITLE_TEXT,
  EMPTY_CONVERSATION_TEXT,
  HANDOFF_CONTROL_STATES,
  HANDOFF_MESSAGE_ROLES,
  HandoffRequest,
  TIME_NOT_RECORDED_TEXT,
  buildHandoffRequestModel,
  formatMessageCount,
  formatRoleLabel,
  getControlOwnerSummary,
  validateHandoffRequestProps,
  type HandoffControlTransition,
  type HandoffReplyEvent,
  type HandoffRequestProps,
} from "./index.tsx";

const DEMO_FIXTURE: HandoffRequestProps = {
  title: T14_HANDOFF_CARD_TITLE,
  description: T14_HANDOFF_DESCRIPTION,
  agentLabel: T14_HANDOFF_AGENT_LABEL,
  humanLabel: T14_HANDOFF_HUMAN_LABEL,
  requesterLabel: T14_HANDOFF_REQUESTER_LABEL,
  threadLabel: T14_HANDOFF_THREAD_LABEL,
  requestedAt: T14_HANDOFF_REQUESTED_AT,
  triggerLabel: T14_HANDOFF_TRIGGER_LABEL,
  reason: T14_HANDOFF_REASON,
  details: T14_HANDOFF_DETAILS,
  messages: T14_HANDOFF_MESSAGES,
};

const LONG_NARROW_FIXTURE: HandoffRequestProps = {
  title: "Narrow_320_handoff_request_conversation_takeover_0001",
  description:
    "Unbroken_description_token_for_320px_viewport_wrapping_audit_0001",
  agentLabel: "Unbroken_agent_coordinator_identifier_0001",
  humanLabel: "Unbroken_human_operator_identifier_0001",
  requesterLabel: "Unbroken_requester_identifier_0001",
  threadLabel: "Unbroken_thread_identifier_T14_0001",
  requestedAt: "06:14_UTC_unbroken_timestamp_0001",
  triggerLabel: "Unbroken_policy_exception_tag_0001",
  reason:
    "https://example.invalid/extremely_long_unbroken_reason_segment_for_320px_overflow_audit_0001",
  details: [
    {
      label: "Unbroken_detail_label_0001",
      value: "Unbroken_detail_value_for_narrow_320px_wrapping_check_0001",
    },
  ],
  messages: [
    {
      id: "narrow-msg-1",
      role: "requester",
      sender: "Unbroken_requester_sender_0001",
      timestamp: "06:10_UTC_0001",
      text: "Unbroken_conversation_message_body_for_320px_narrow_viewport_overflow_audit_0001",
    },
  ],
  takeOverLabel: "Take_over_unbroken_action_button_label_0001",
  handBackLabel: "Hand_back_unbroken_action_button_label_0001",
  takeOverAgainLabel: "Take_over_again_unbroken_button_label_0001",
  sendReplyLabel: "Send_reply_unbroken_button_label_0001",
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

describe("handoff-request model, helpers, validation, and SSR", () => {
  test("builds model defaults, control-owner summaries, and formatting helpers", () => {
    const minimal = buildHandoffRequestModel({
      agentLabel: "Agent A",
      reason: "Needs approval",
      messages: [],
    });
    expect(minimal.title).toBe(DEFAULT_TITLE_TEXT);
    expect(minimal.humanLabel).toBe(DEFAULT_HUMAN_LABEL);
    expect(minimal.defaultControlState).toBe("awaiting-human");
    expect(minimal.defaultDetailsOpen).toBe(false);
    expect(minimal.allowReply).toBe(true);
    expect(minimal.takeOverLabel).toBe(DEFAULT_TAKE_OVER_LABEL);
    expect(minimal.takeOverAgainLabel).toBe(DEFAULT_TAKE_OVER_AGAIN_LABEL);
    expect(minimal.handBackLabel).toBe(DEFAULT_HAND_BACK_LABEL);
    expect(minimal.sendReplyLabel).toBe(DEFAULT_SEND_REPLY_LABEL);

    expect(HANDOFF_CONTROL_STATES).toEqual([
      "awaiting-human",
      "human-in-control",
      "handed-back",
    ]);
    expect(HANDOFF_MESSAGE_ROLES).toEqual([
      "requester",
      "agent",
      "human",
      "system",
    ]);

    expect(
      getControlOwnerSummary("awaiting-human", "Coordinator B2", "Lead"),
    ).toEqual({
      statusLabel: "Awaiting human",
      ownerLabel: "Paused · waiting for Lead",
      agentBadgeLabel: "Coordinator B2 paused",
      agentStatus: "waiting",
    });
    expect(
      getControlOwnerSummary("human-in-control", "Coordinator B2", "Lead"),
    ).toEqual({
      statusLabel: "Human in control",
      ownerLabel: "Lead in control",
      agentBadgeLabel: "Coordinator B2 paused",
      agentStatus: "stopped",
    });
    expect(
      getControlOwnerSummary("handed-back", "Coordinator B2", "Lead"),
    ).toEqual({
      statusLabel: "Agent in control",
      ownerLabel: "Coordinator B2 resumed",
      agentBadgeLabel: "Coordinator B2 active",
      agentStatus: "running",
    });

    expect(formatMessageCount(0)).toBe("0 messages");
    expect(formatMessageCount(1)).toBe("1 message");
    expect(formatMessageCount(4)).toBe("4 messages");
    expect(formatRoleLabel("requester")).toBe("Requester");
    expect(formatRoleLabel("agent")).toBe("Agent");
    expect(formatRoleLabel("human")).toBe("Human");
    expect(formatRoleLabel("system")).toBe("Control");

    expect(T14_HANDOFF_MODEL.messages).toHaveLength(4);
    expect(T14_HANDOFF_MODEL.details).toHaveLength(4);
    expect(T14_HANDOFF_NEW_DAEMON_BINDING_GAPS.length).toBeGreaterThanOrEqual(3);
  });

  test("validates props strictly and ignores unknown extra keys", () => {
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        extraIgnoredKey: 123,
      } as HandoffRequestProps),
    ).not.toThrow();

    expect(() =>
      validateHandoffRequestProps(null as unknown as HandoffRequestProps),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        agentLabel: "   ",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        reason: "Line 1\nLine 2",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        title: "Unsafe \u202E bidi",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        defaultControlState: "unknown" as never,
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        messages: [
          { id: "dup", role: "requester", sender: "A", text: "One" },
          { id: "dup", role: "agent", sender: "B", text: "Two" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        messages: [
          { id: "m1", role: "bad-role" as never, sender: "A", text: "One" },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateHandoffRequestProps({
        ...DEMO_FIXTURE,
        details: [{ label: "Scope", value: "   " }],
      }),
    ).toThrow(TypeError);
  });

  test("SSR renders control ownership, reason, messages, missing time note, and empty conversation", () => {
    const html = renderToStaticMarkup(
      React.createElement(HandoffRequest, DEMO_FIXTURE),
    );
    expect(html).toContain('data-piece="handoff-request"');
    expect(html).toContain('data-control-state="awaiting-human"');
    expect(html).toContain("Awaiting human");
    expect(html).toContain("Paused · waiting for You (Orchard Lead)");
    expect(html).toContain(T14_HANDOFF_REASON);
    expect(html).toContain("Take over conversation");

    const emptyHtml = renderToStaticMarkup(
      React.createElement(HandoffRequest, {
        agentLabel: "Worker W1",
        reason: "Waiting on confirmation",
        messages: [],
      }),
    );
    expect(emptyHtml).toContain(EMPTY_CONVERSATION_TEXT);

    const noTimeHtml = renderToStaticMarkup(
      React.createElement(HandoffRequest, {
        agentLabel: "Worker W1",
        reason: "Waiting on confirmation",
        messages: [
          { id: "m1", role: "requester", sender: "Caller", text: "Hello?" },
        ],
      }),
    );
    expect(noTimeHtml).toContain(TIME_NOT_RECORDED_TEXT);
  });

  test("t14-handoff-request standalone demo assets exist, are self-contained, and stay within 400000 bytes", () => {
    const html = renderToStaticMarkup(React.createElement(T14HandoffRequestApp));
    expect(html).toContain('data-t14-handoff-request-app=""');
    expect(html).toContain('data-piece="handoff-request"');
    expect(html).toContain(PRACTICE_BANNER_TEXT);
    expect(html).toContain(T14_HANDOFF_TITLE);

    const demoOutDir = resolve(
      import.meta.dir,
      "../../../demos/t14-handoff-request",
    );
    const files = [
      "index.html",
      "t14-handoff-request.js",
      "t14-handoff-request.THIRD-PARTY-NOTICES.txt",
    ];
    let totalBytes = 0;
    for (const file of files) {
      const fullPath = resolve(demoOutDir, file);
      expect(existsSync(fullPath)).toBe(true);
      const size = statSync(fullPath).size;
      expect(size).toBeGreaterThan(0);
      totalBytes += size;
    }
    expect(totalBytes).toBeLessThanOrEqual(400_000);

    const indexHtml = readFileSync(resolve(demoOutDir, "index.html"), "utf8");
    expect(indexHtml).toContain("./t14-handoff-request.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);
  });
});

describe("handoff-request browser piece interactions (320, 390, 1280)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const pieceIndexPath = resolve(import.meta.dir, "index.tsx");
    fixture = await buildPieceFixture({
      name: "handoff-request",
      title: "HandoffRequest piece test",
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
import { HandoffRequest, type HandoffRequestProps } from ${JSON.stringify(pieceIndexPath)};

const DEFAULT_SPEC: HandoffRequestProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("piece-host")!;
const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: HandoffRequestProps, reset = false) => {
  if (reset) renderKey += 1;
  flushSync(() => {
    root.render(
      React.createElement(HandoffRequest, {
        ...spec,
        key: renderKey,
        onControlChange: (event) => {
          (window as unknown as { __controlLog: unknown[] }).__controlLog.push(event);
        },
        onReplySend: (event) => {
          (window as unknown as { __replyLog: unknown[] }).__replyLog.push(event);
        },
      }),
    );
  });
};

(window as unknown as { __controlLog: unknown[] }).__controlLog = [];
(window as unknown as { __replyLog: unknown[] }).__replyLog = [];
(window as unknown as { __renderHandoffSpec: typeof renderSpec }).__renderHandoffSpec = renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderHandoffSpec = (page: Page, spec: HandoffRequestProps) =>
    page.evaluate((next: HandoffRequestProps) => {
      const w = window as unknown as {
        __controlLog: unknown[];
        __replyLog: unknown[];
        __renderHandoffSpec: (s: HandoffRequestProps, r?: boolean) => void;
      };
      w.__controlLog = [];
      w.__replyLog = [];
      w.__renderHandoffSpec(next, true);
    }, spec);

  const measureControlsAndOverflow = (page: Page) =>
    page.evaluate(() => {
      const controls = Array.from(
        document.querySelectorAll<HTMLElement>(
          '[data-piece="handoff-request"] button, [data-piece="handoff-request"] input, [data-piece="handoff-request"] textarea',
        ),
      ).filter((el) => {
        if (el.closest("[hidden]")) return false;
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
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        controlCount: controls.length,
        minControl,
      };
    });

  test(
    "supports 1280 keyboard takeover, held Enter across focus transfers, multiline typing, reply count agreement, hand-back, details Escape, and allowReply=false focus",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        const initial = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="handoff-request"]',
          )!;
          const takeOverRect = root
            .querySelector<HTMLElement>('button[data-handoff-action="take-over"]')!
            .getBoundingClientRect();
          const conversationRect = root
            .querySelector<HTMLElement>('[data-slot="handoff-conversation"]')!
            .getBoundingClientRect();
          return {
            controlState: root.getAttribute("data-control-state"),
            messageCount: root.getAttribute("data-message-count"),
            ownerValue: root
              .querySelector('[data-slot="handoff-owner-value"]')
              ?.textContent?.trim(),
            controlBadge: root
              .querySelector('[data-slot="handoff-control-badge"]')
              ?.textContent?.trim(),
            reasonText: root
              .querySelector('[data-slot="handoff-reason-text"]')
              ?.textContent?.trim(),
            liveStatus: root
              .querySelector('[data-slot="handoff-live-status"]')
              ?.textContent?.trim(),
            takeOverTop: takeOverRect.top,
            takeOverBottom: takeOverRect.bottom,
            conversationTop: conversationRect.top,
            innerHeight: window.innerHeight,
          };
        });
        expect(initial.controlState).toBe("awaiting-human");
        expect(initial.messageCount).toBe("4");
        expect(initial.ownerValue).toBe(
          `Paused · waiting for ${T14_HANDOFF_HUMAN_LABEL}`,
        );
        expect(initial.controlBadge).toBe("Awaiting human");
        expect(initial.reasonText).toBe(T14_HANDOFF_REASON);
        expect(initial.liveStatus).toBe(
          `Awaiting human: Paused · waiting for ${T14_HANDOFF_HUMAN_LABEL}.`,
        );
        expect(initial.liveStatus ?? "").not.toContain(T14_HANDOFF_REASON);
        expect(initial.takeOverBottom).toBeLessThanOrEqual(
          initial.conversationTop,
        );
        expect(initial.takeOverTop).toBeGreaterThanOrEqual(0);
        expect(initial.takeOverBottom).toBeLessThanOrEqual(initial.innerHeight);

        // Open details with keyboard Enter, then close with Escape -> focus remains on trigger.
        const detailsTrigger = page.locator(
          'button[data-slot="handoff-details-trigger"]',
        );
        await detailsTrigger.focus();
        await page.keyboard.press("Enter");
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe("true");
        await page.keyboard.press("Escape");
        expect(await detailsTrigger.getAttribute("aria-expanded")).toBe(
          "false",
        );
        const activeAfterEsc = await page.evaluate(() =>
          document.activeElement?.getAttribute("data-slot"),
        );
        expect(activeAfterEsc).toBe("handoff-details-trigger");

        // Held Enter on Take over conversation (initial press + 4 repeats) -> one takeover, clean reply input.
        const takeOverBtn = page.locator(
          'button[data-handoff-action="take-over"]',
        );
        await takeOverBtn.focus();
        for (let i = 0; i < 5; i++) {
          await page.keyboard.down("Enter");
        }
        await page.keyboard.up("Enter");

        const afterTakeOver = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="handoff-request"]',
          )!;
          const replyEl = root.querySelector<HTMLTextAreaElement>(
            'textarea[data-slot="handoff-reply-input"]',
          );
          return {
            controlState: root.getAttribute("data-control-state"),
            takeOverCount: root.getAttribute("data-takeover-count"),
            totalEntryCount: root.getAttribute("data-total-entry-count"),
            ownerValue: root
              .querySelector('[data-slot="handoff-owner-value"]')
              ?.textContent?.trim(),
            controlBadge: root
              .querySelector('[data-slot="handoff-control-badge"]')
              ?.textContent?.trim(),
            activeSlot: document.activeElement?.getAttribute("data-slot"),
            replyValue: replyEl?.value ?? null,
            liveStatus: root
              .querySelector('[data-slot="handoff-live-status"]')
              ?.textContent?.trim(),
            sendDisabled: root
              .querySelector<HTMLButtonElement>(
                'button[data-handoff-action="send-reply"]',
              )
              ?.disabled,
            controlLog: (
              window as unknown as { __controlLog: HandoffControlTransition[] }
            ).__controlLog,
          };
        });
        expect(afterTakeOver.controlState).toBe("human-in-control");
        expect(afterTakeOver.takeOverCount).toBe("1");
        expect(afterTakeOver.totalEntryCount).toBe("5");
        expect(afterTakeOver.ownerValue).toBe(
          `${T14_HANDOFF_HUMAN_LABEL} in control`,
        );
        expect(afterTakeOver.controlBadge).toBe("Human in control");
        expect(afterTakeOver.activeSlot).toBe("handoff-reply-input");
        expect(afterTakeOver.replyValue).toBe("");
        expect(afterTakeOver.sendDisabled).toBe(true);
        expect(afterTakeOver.liveStatus ?? "").toContain("Human in control:");
        expect(afterTakeOver.controlLog).toHaveLength(1);
        expect(afterTakeOver.controlLog[0]?.controlState).toBe(
          "human-in-control",
        );

        // Normal multiline typing in reply textarea still works after key release.
        await page.keyboard.type("Approved 15-minute supervised flush.");
        await page.keyboard.press("Enter");
        await page.keyboard.type("Keep heaters on riser C-3.");
        const multilineDraft = await page.evaluate(
          () =>
            document.querySelector<HTMLTextAreaElement>(
              'textarea[data-slot="handoff-reply-input"]',
            )?.value ?? "",
        );
        expect(multilineDraft).toBe(
          "Approved 15-minute supervised flush.\nKeep heaters on riser C-3.",
        );

        await page.keyboard.press("Tab");
        const activeOnSend = await page.evaluate(() =>
          document.activeElement?.getAttribute("data-handoff-action"),
        );
        expect(activeOnSend).toBe("send-reply");
        await page.keyboard.press("Enter");

        const afterReply = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="handoff-request"]',
          )!;
          const humanMessages = Array.from(
            root.querySelectorAll<HTMLElement>(
              '[data-slot="handoff-message"][data-message-role="human"]',
            ),
          ).map((el) => el.textContent ?? "");
          return {
            messageCount: root.getAttribute("data-message-count"),
            messageCountBadge: root
              .querySelector('[data-slot="handoff-message-count"]')
              ?.textContent?.trim(),
            humanReplyCount: root.getAttribute("data-human-reply-count"),
            liveStatus: root
              .querySelector('[data-slot="handoff-live-status"]')
              ?.textContent?.trim(),
            activeSlot: document.activeElement?.getAttribute("data-slot"),
            humanMessages,
            replyLog: (
              window as unknown as { __replyLog: HandoffReplyEvent[] }
            ).__replyLog,
          };
        });
        expect(afterReply.messageCount).toBe("5");
        expect(afterReply.messageCountBadge).toBe("5 messages");
        expect(afterReply.humanReplyCount).toBe("1");
        expect(afterReply.liveStatus ?? "").toContain(
          "5 messages in conversation.",
        );
        expect(afterReply.activeSlot).toBe("handoff-reply-input");
        expect(afterReply.humanMessages[0] ?? "").toContain(
          "Approved 15-minute supervised flush. Keep heaters on riser C-3.",
        );
        expect(afterReply.replyLog).toHaveLength(1);
        expect(afterReply.replyLog[0]?.totalMessages).toBe(5);

        // Enter optional hand-back guidance, then hold Enter on Hand back (initial press + 4 repeats):
        // must stay handed back with one takeover, no false transcript events, and focus on Take over again.
        const noteInput = page.locator('input[data-slot="handoff-note-input"]');
        await noteInput.focus();
        await page.keyboard.type("Verify pressure returns to 32 PSI after flush.");
        await page.keyboard.press("Tab");
        const activeOnHandBack = await page.evaluate(() =>
          document.activeElement?.getAttribute("data-handoff-action"),
        );
        expect(activeOnHandBack).toBe("hand-back");
        for (let i = 0; i < 5; i++) {
          await page.keyboard.down("Enter");
        }
        await page.keyboard.up("Enter");

        const afterHandBack = await page.evaluate(() => {
          const root = document.querySelector<HTMLElement>(
            '[data-slot="handoff-request"]',
          )!;
          return {
            controlState: root.getAttribute("data-control-state"),
            takeOverCount: root.getAttribute("data-takeover-count"),
            totalEntryCount: root.getAttribute("data-total-entry-count"),
            hasReplyInput:
              root.querySelector('textarea[data-slot="handoff-reply-input"]') !==
              null,
            ownerValue: root
              .querySelector('[data-slot="handoff-owner-value"]')
              ?.textContent?.trim(),
            controlBadge: root
              .querySelector('[data-slot="handoff-control-badge"]')
              ?.textContent?.trim(),
            summaryNote: root
              .querySelector('[data-slot="handoff-summary-note"]')
              ?.textContent?.trim(),
            activeAction: document.activeElement?.getAttribute(
              "data-handoff-action",
            ),
            activeText: document.activeElement?.textContent?.trim(),
            controlLog: (
              window as unknown as { __controlLog: HandoffControlTransition[] }
            ).__controlLog,
          };
        });
        expect(afterHandBack.controlState).toBe("handed-back");
        expect(afterHandBack.takeOverCount).toBe("1");
        expect(afterHandBack.totalEntryCount).toBe("7");
        expect(afterHandBack.hasReplyInput).toBe(false);
        expect(afterHandBack.ownerValue).toBe(
          `${T14_HANDOFF_AGENT_LABEL} resumed`,
        );
        expect(afterHandBack.controlBadge).toBe("Agent in control");
        expect(afterHandBack.summaryNote ?? "").toContain(
          "1 human reply added during takeover.",
        );
        expect(afterHandBack.summaryNote ?? "").toContain(
          "Verify pressure returns to 32 PSI after flush.",
        );
        expect(afterHandBack.activeAction).toBe("take-over");
        expect(afterHandBack.activeText).toBe(DEFAULT_TAKE_OVER_AGAIN_LABEL);
        expect(afterHandBack.controlLog).toHaveLength(2);
        expect(afterHandBack.controlLog[1]?.note).toBe(
          "Verify pressure returns to 32 PSI after flush.",
        );

        // Fresh Enter on focused "Take over again" -> returns to human-in-control with clean reply input.
        await page.keyboard.press("Enter");
        const afterRetake = await page.evaluate(() => ({
          controlState: document
            .querySelector('[data-slot="handoff-request"]')
            ?.getAttribute("data-control-state"),
          takeOverCount: document
            .querySelector('[data-slot="handoff-request"]')
            ?.getAttribute("data-takeover-count"),
          replyValue:
            document.querySelector<HTMLTextAreaElement>(
              'textarea[data-slot="handoff-reply-input"]',
            )?.value ?? null,
          activeSlot: document.activeElement?.getAttribute("data-slot"),
        }));
        expect(afterRetake.controlState).toBe("human-in-control");
        expect(afterRetake.takeOverCount).toBe("2");
        expect(afterRetake.replyValue).toBe("");
        expect(afterRetake.activeSlot).toBe("handoff-reply-input");

        // When allowReply=false, held Enter on Take over focuses Hand back without immediately handing back.
        await renderHandoffSpec(page, { ...DEMO_FIXTURE, allowReply: false });
        const noReplyTakeOver = page.locator(
          'button[data-handoff-action="take-over"]',
        );
        await noReplyTakeOver.focus();
        for (let i = 0; i < 5; i++) {
          await page.keyboard.down("Enter");
        }
        await page.keyboard.up("Enter");
        const focusedNoReply = await page.evaluate(() => ({
          controlState: document
            .querySelector('[data-slot="handoff-request"]')
            ?.getAttribute("data-control-state"),
          takeOverCount: document
            .querySelector('[data-slot="handoff-request"]')
            ?.getAttribute("data-takeover-count"),
          activeAction: document.activeElement?.getAttribute(
            "data-handoff-action",
          ),
        }));
        expect(focusedNoReply.controlState).toBe("human-in-control");
        expect(focusedNoReply.takeOverCount).toBe("1");
        expect(focusedNoReply.activeAction).toBe("hand-back");

        const metrics = await measureControlsAndOverflow(page);
        expect(metrics.overflow).toBe(false);
        expect(metrics.controlCount).toBeGreaterThan(0);
        expect(metrics.minControl.width).toBeGreaterThanOrEqual(44);
        expect(metrics.minControl.height).toBeGreaterThanOrEqual(44);
      });
    },
    30_000,
  );

  test(
    "preserves >= 44px touch targets and zero horizontal overflow on 320 and 390 touch viewports across all states with long unbroken tokens",
    async () => {
      for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(fixture, vp, async (page) => {
          await renderHandoffSpec(page, LONG_NARROW_FIXTURE);

          // Open details in awaiting-human state and check overflow + targets.
          await page
            .locator('button[data-slot="handoff-details-trigger"]')
            .tap();
          const awaitingMetrics = await measureControlsAndOverflow(page);
          expect(awaitingMetrics.overflow).toBe(false);
          expect(awaitingMetrics.minControl.width).toBeGreaterThanOrEqual(44);
          expect(awaitingMetrics.minControl.height).toBeGreaterThanOrEqual(44);

          // Tap Take over -> human-in-control state check.
          await page.locator('button[data-handoff-action="take-over"]').tap();
          const humanMetrics = await measureControlsAndOverflow(page);
          expect(humanMetrics.overflow).toBe(false);
          expect(humanMetrics.minControl.width).toBeGreaterThanOrEqual(44);
          expect(humanMetrics.minControl.height).toBeGreaterThanOrEqual(44);

          // Tap Hand back -> handed-back state check.
          await page.locator('button[data-handoff-action="hand-back"]').tap();
          const handedBackMetrics = await measureControlsAndOverflow(page);
          expect(handedBackMetrics.overflow).toBe(false);
          expect(handedBackMetrics.minControl.width).toBeGreaterThanOrEqual(44);
          expect(handedBackMetrics.minControl.height).toBeGreaterThanOrEqual(
            44,
          );
        });
      }
    },
    30_000,
  );
});

describe("t14-handoff-request standalone Shadow DOM demo checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-handoff-request",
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
    "loads standalone Shadow DOM demo at 320, 390, and 1280 with takeover, reply, hand-back, focus, Escape, reset, 44px targets, and zero overflow",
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
                document.documentElement.dataset.t14HandoffRequestReady ===
                "yes",
            );

            const readShadowState = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-handoff-request-host",
                )!.shadowRoot!;
                const controls = Array.from(
                  shadow.querySelectorAll<HTMLElement>(
                    "button, input, textarea",
                  ),
                ).filter((el) => {
                  if (el.closest("[hidden]")) return false;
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
                const root = shadow.querySelector(
                  '[data-slot="handoff-request"]',
                )!;
                const active = shadow.activeElement;
                const takeOverEl = root.querySelector<HTMLElement>(
                  'button[data-handoff-action="take-over"]',
                );
                const conversationEl = root.querySelector<HTMLElement>(
                  '[data-slot="handoff-conversation"]',
                );
                const replyEl = root.querySelector<HTMLTextAreaElement>(
                  'textarea[data-slot="handoff-reply-input"]',
                );
                return {
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                  banner:
                    shadow
                      .querySelector('[data-slot="practice-banner"]')
                      ?.textContent?.trim() ?? "",
                  controlState: root.getAttribute("data-control-state"),
                  messageCount: root.getAttribute("data-message-count"),
                  totalEntryCount: root.getAttribute("data-total-entry-count"),
                  takeOverCount: root.getAttribute("data-takeover-count"),
                  humanReplyCount: root.getAttribute("data-human-reply-count"),
                  messageCountBadge:
                    root
                      .querySelector('[data-slot="handoff-message-count"]')
                      ?.textContent?.trim() ?? "",
                  ownerValue:
                    root
                      .querySelector('[data-slot="handoff-owner-value"]')
                      ?.textContent?.trim() ?? "",
                  reasonText:
                    root
                      .querySelector('[data-slot="handoff-reason-text"]')
                      ?.textContent?.trim() ?? "",
                  liveStatus:
                    root
                      .querySelector('[data-slot="handoff-live-status"]')
                      ?.textContent?.trim() ?? "",
                  replyValue: replyEl ? replyEl.value : null,
                  takeOverTop: takeOverEl
                    ? takeOverEl.getBoundingClientRect().top
                    : null,
                  takeOverBottom: takeOverEl
                    ? takeOverEl.getBoundingClientRect().bottom
                    : null,
                  conversationTop: conversationEl
                    ? conversationEl.getBoundingClientRect().top
                    : null,
                  innerHeight: window.innerHeight,
                  activeSlot: active?.getAttribute("data-slot") ?? null,
                  activeAction:
                    active?.getAttribute("data-handoff-action") ?? null,
                  activeReset: active?.hasAttribute("data-demo-reset") ?? false,
                  resetCount: shadow
                    .querySelector("[data-t14-handoff-request-app]")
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
            expect(first.controlState).toBe("awaiting-human");
            expect(first.messageCount).toBe("4");
            expect(first.ownerValue).toBe(
              `Paused · waiting for ${T14_HANDOFF_HUMAN_LABEL}`,
            );
            expect(first.reasonText).toBe(T14_HANDOFF_REASON);
            expect(first.liveStatus).toBe(
              `Awaiting human: Paused · waiting for ${T14_HANDOFF_HUMAN_LABEL}.`,
            );
            expect(first.liveStatus).not.toContain(T14_HANDOFF_REASON);
            expect(first.takeOverBottom!).toBeLessThanOrEqual(
              first.conversationTop!,
            );
            if (vp.width >= 1280) {
              expect(first.takeOverTop!).toBeGreaterThanOrEqual(0);
              expect(first.takeOverBottom!).toBeLessThanOrEqual(
                first.innerHeight,
              );
            }

            // Shadow DOM Escape regression on Handoff details collapsible.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              const btn = shadow.querySelector<HTMLButtonElement>(
                'button[data-slot="handoff-details-trigger"]',
              )!;
              btn.focus();
              btn.click();
            });
            const expandedBeforeEsc = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              return shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-slot="handoff-details-trigger"]',
                )
                ?.getAttribute("aria-expanded");
            });
            expect(expandedBeforeEsc).toBe("true");
            await page.keyboard.press("Escape");
            const afterDetailsEsc = await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              const btn = shadow.querySelector<HTMLButtonElement>(
                'button[data-slot="handoff-details-trigger"]',
              )!;
              return {
                expanded: btn.getAttribute("aria-expanded"),
                activeSlot:
                  shadow.activeElement?.getAttribute("data-slot") ?? null,
              };
            });
            expect(afterDetailsEsc.expanded).toBe("false");
            expect(afterDetailsEsc.activeSlot).toBe("handoff-details-trigger");

            // Held Enter on Take over (initial press + 4 repeats) inside Shadow DOM:
            // one takeover, clean reply textarea, focus directly on reply input.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-handoff-action="take-over"]',
                )!
                .focus();
            });
            for (let i = 0; i < 5; i++) {
              await page.keyboard.down("Enter");
            }
            await page.keyboard.up("Enter");

            const takenOver = await readShadowState();
            expect(takenOver.controlState).toBe("human-in-control");
            expect(takenOver.takeOverCount).toBe("1");
            expect(takenOver.totalEntryCount).toBe("5");
            expect(takenOver.replyValue).toBe("");
            expect(takenOver.ownerValue).toBe(
              `${T14_HANDOFF_HUMAN_LABEL} in control`,
            );
            expect(takenOver.activeSlot).toBe("handoff-reply-input");
            expect(takenOver.overflow).toBe(false);
            expect(takenOver.minControl.width).toBeGreaterThanOrEqual(44);
            expect(takenOver.minControl.height).toBeGreaterThanOrEqual(44);

            // Type multiline reply into focused Shadow DOM textarea and click Send reply.
            await page.keyboard.type(
              "Proceed with the 15-minute supervised flush now.",
            );
            await page.keyboard.press("Enter");
            await page.keyboard.type("Confirm pressure returns to 32 PSI.");
            const demoMultiline = await readShadowState();
            expect(demoMultiline.replyValue).toBe(
              "Proceed with the 15-minute supervised flush now.\nConfirm pressure returns to 32 PSI.",
            );
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-handoff-action="send-reply"]',
                )!
                .click();
            });
            const replied = await readShadowState();
            expect(replied.messageCount).toBe("5");
            expect(replied.messageCountBadge).toBe("5 messages");
            expect(replied.humanReplyCount).toBe("1");
            expect(replied.liveStatus).toContain("5 messages in conversation.");
            expect(replied.activeSlot).toBe("handoff-reply-input");
            expect(replied.overflow).toBe(false);

            // Add hand-back guidance, then hold Enter on Hand back (initial press + 4 repeats):
            // stays handed back, one takeover, no false transcript events, clean reply.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLInputElement>(
                  'input[data-slot="handoff-note-input"]',
                )!
                .focus();
            });
            await page.keyboard.type("Close Valve C-3 after 15 minutes.");
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>(
                  'button[data-handoff-action="hand-back"]',
                )!
                .focus();
            });
            for (let i = 0; i < 5; i++) {
              await page.keyboard.down("Enter");
            }
            await page.keyboard.up("Enter");

            const handedBack = await readShadowState();
            expect(handedBack.controlState).toBe("handed-back");
            expect(handedBack.takeOverCount).toBe("1");
            expect(handedBack.totalEntryCount).toBe("7");
            expect(handedBack.replyValue).toBeNull();
            expect(handedBack.ownerValue).toBe(
              `${T14_HANDOFF_AGENT_LABEL} resumed`,
            );
            expect(handedBack.activeAction).toBe("take-over");
            expect(handedBack.overflow).toBe(false);
            expect(handedBack.minControl.width).toBeGreaterThanOrEqual(44);
            expect(handedBack.minControl.height).toBeGreaterThanOrEqual(44);

            // Reset practice -> restores awaiting-human, 4 messages, keeps focus on Reset button.
            await page.evaluate(() => {
              const shadow = document.getElementById(
                "t14-handoff-request-host",
              )!.shadowRoot!;
              shadow
                .querySelector<HTMLButtonElement>("button[data-demo-reset]")!
                .click();
            });
            const reset = await readShadowState();
            expect(reset.controlState).toBe("awaiting-human");
            expect(reset.messageCount).toBe("4");
            expect(reset.humanReplyCount).toBe("0");
            expect(reset.resetCount).toBe("1");
            expect(reset.activeReset).toBe(true);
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
    30_000,
  );
});
