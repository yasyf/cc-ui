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
import { T14CollaborationStreamApp } from "../../demos/t14-collaboration-stream/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_STREAM_AGENTS,
  T14_STREAM_CARD_TITLE,
  T14_STREAM_DESCRIPTION,
  T14_STREAM_MESSAGES,
  T14_STREAM_MODEL,
  T14_STREAM_REFERENCES,
  T14_STREAM_SCOPE_LABEL,
  T14_STREAM_TIME_BASIS,
  T14_STREAM_TITLE,
  T14_STREAM_WINDOW_LABEL,
} from "../../demos/t14-collaboration-stream/data.ts";
import {
  AWAITING_ANSWER_TEXT,
  BROADCAST_RECIPIENT_TEXT,
  CollaborationStream,
  DEFAULT_TITLE_TEXT,
  EMPTY_AGENT_FILTER_TEXT,
  EMPTY_STREAM_TEXT,
  NO_CARRIED_ITEMS_TEXT,
  NO_DROPPED_ITEMS_TEXT,
  NO_STATUS_RECORDED_TEXT,
  NOTHING_DROPPED_TEXT,
  READ_ONLY_OPTIONS_NOTE_TEXT,
  TIME_NOT_RECORDED_TEXT,
  buildCollaborationStreamModel,
  filterMessagesByAgent,
  formatRefKindLabel,
  formatReferenceTagLabel,
  formatStreamFilterSummary,
  formatTagSelectionKey,
  validateCollaborationStreamProps,
  type CollaborationStreamProps,
} from "./index.tsx";

const DEMO_FIXTURE: CollaborationStreamProps = {
  title: T14_STREAM_CARD_TITLE,
  scopeLabel: T14_STREAM_SCOPE_LABEL,
  windowLabel: T14_STREAM_WINDOW_LABEL,
  timeBasis: T14_STREAM_TIME_BASIS,
  description: T14_STREAM_DESCRIPTION,
  agents: T14_STREAM_AGENTS,
  references: T14_STREAM_REFERENCES,
  messages: T14_STREAM_MESSAGES,
};

const LONG_NARROW_FIXTURE: CollaborationStreamProps = {
  title: "Narrow_320_collaboration_stream_header_token_000001",
  scopeLabel: "Unbroken_scope_label_for_320px_viewport_audit_0001",
  windowLabel: "May_9_06_14_through_06_25_unbroken_window_0001",
  timeBasis: "UTC_fixed_practice_timestamps_unbroken_token_0001",
  agents: [
    {
      id: "agent-alpha",
      label: "Unbroken_sender_agent_identifier_for_320px_check",
      role: "Unbroken_sender_role_description_token_0001",
    },
    {
      id: "agent-beta",
      label: "Unbroken_recipient_agent_identifier_for_320px_check",
    },
  ],
  references: [
    {
      id: "ref-handoff-long",
      kind: "handoff",
      code: "H-99",
      title: "Unbroken_handoff_reference_title_for_320px_wrapping_check_0001",
      fromAgentId: "agent-alpha",
      toAgentId: "agent-beta",
      summary:
        "https://example.invalid/extremely_long_unbroken_handoff_summary_segment_0001",
      details: [
        {
          label: "Unbroken_fact_label_0001",
          value: "Unbroken_fact_value_for_narrow_viewport_wrapping_check_0001",
        },
      ],
    },
    {
      id: "ref-question-long",
      kind: "question",
      code: "Q-99",
      title: "Unbroken_question_reference_title_for_320px_wrapping_check_0001",
      askedByAgentId: "agent-alpha",
      askedOfAgentId: "agent-beta",
      prompt:
        "Should_unbroken_prompt_text_wrap_cleanly_at_320px_without_horizontal_overflow_0001?",
      options: ["Unbroken_option_choice_label_for_320px_check_0001"],
    },
  ],
  messages: [
    {
      id: "msg-long-1",
      fromAgentId: "agent-alpha",
      toAgentId: "agent-beta",
      body: "https://example.invalid/extremely_long_unbroken_message_body_segment_0001",
      refIds: ["ref-handoff-long", "ref-question-long"],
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

describe("collaboration-stream model, honest missing states, and validation", () => {
  test("resolves participants, message counts, reference mention counts, and filter helpers", () => {
    const model = buildCollaborationStreamModel(DEMO_FIXTURE);
    expect(model.title).toBe(T14_STREAM_CARD_TITLE);
    expect(model.scopeLabel).toBe(T14_STREAM_SCOPE_LABEL);
    expect(model.summary).toEqual({
      totalAgents: 4,
      totalMessages: 6,
      totalReferences: 4,
      handoffCount: 2,
      questionCount: 2,
      openQuestionCount: 1,
      totalTagLinks: 7,
    });
    expect(T14_STREAM_MODEL.summary).toEqual(model.summary);

    // Cross-referenced handoff/question tags track exact mention counts across messages.
    expect(model.referencesById.get("handoff-sensor-pack")?.mentionCount).toBe(
      2,
    );
    expect(model.referencesById.get("question-delay-spray")?.mentionCount).toBe(
      2,
    );
    expect(
      model.referencesById.get("handoff-wind-clearance")?.mentionCount,
    ).toBe(1);
    expect(
      model.referencesById.get("question-recheck-probe")?.mentionCount,
    ).toBe(2);

    // Broadcast message without toAgentId displays honest "All agents".
    const msg6 = model.messages.find((m) => m.id === "msg-06");
    expect(msg6?.toAgentId).toBeUndefined();
    expect(msg6?.toAgentLabel).toBe(BROADCAST_RECIPIENT_TEXT);
    expect(msg6?.replyToAgentLabel).toBe("Orchard Lead");

    // Agent filter includes both sent and addressed messages.
    const safetyMessages = filterMessagesByAgent(
      model.messages,
      "safety-checker",
    );
    expect(safetyMessages.map((m) => m.id)).toEqual(["msg-03", "msg-04"]);

    const safetyAgent = model.agents.find((a) => a.id === "safety-checker")!;
    expect(safetyAgent.messageCount).toBe(2);
    expect(formatStreamFilterSummary(safetyAgent, 2, 6)).toBe(
      "Showing 2 of 6 messages involving Safety Checker",
    );
    expect(formatStreamFilterSummary(null, 6, 6)).toBe("Showing all 6 messages");
    expect(formatRefKindLabel("handoff")).toBe("Handoff");
    expect(formatRefKindLabel("question")).toBe("Question");
    expect(
      formatReferenceTagLabel(model.referencesById.get("handoff-sensor-pack")!),
    ).toBe("Handoff H-04: Row 6 frost-sensor packet");
    expect(formatTagSelectionKey("msg-01", "handoff-sensor-pack")).toBe(
      '["msg-01","handoff-sensor-pack"]',
    );
  });

  test("renders honest empty and missing-field labels in static markup and ignores unknown extra keys", () => {
    const withExtras = {
      scopeLabel: "Orchard T-14 · Sparse",
      unknownTopLevel: "ignored",
      agents: [
        { id: "a1", label: "Scout", extra: 1 },
        { id: "a2", label: "Lead" },
      ],
      references: [
        {
          id: "h-sparse",
          kind: "handoff" as const,
          title: "Sparse handoff",
          fromAgentId: "a1",
          toAgentId: "a2",
          summary: "Passed baseline notes.",
          extraField: true,
        },
        {
          id: "q-sparse",
          kind: "question" as const,
          title: "Sparse question",
          askedByAgentId: "a1",
          prompt: "Proceed with Row 6?",
          options: ["Wait", "Proceed"],
        },
      ],
      messages: [
        {
          id: "m1",
          fromAgentId: "a1",
          toAgentId: "a2",
          body: "Sending sparse handoff.",
          refIds: ["h-sparse", "q-sparse"],
          extraMsg: "ignored",
        },
      ],
    } as unknown as CollaborationStreamProps;

    const sparseModel = buildCollaborationStreamModel(withExtras);
    expect(sparseModel.title).toBe(DEFAULT_TITLE_TEXT);

    const handoffOpenHtml = renderToStaticMarkup(
      React.createElement(CollaborationStream, {
        ...withExtras,
        defaultSelectedTag: { messageId: "m1", refId: "h-sparse" },
      }),
    );
    expect(handoffOpenHtml).toContain(TIME_NOT_RECORDED_TEXT);
    expect(handoffOpenHtml).toContain(NO_STATUS_RECORDED_TEXT);
    expect(handoffOpenHtml).toContain(NO_CARRIED_ITEMS_TEXT);
    expect(handoffOpenHtml).toContain(NO_DROPPED_ITEMS_TEXT);

    const questionOpenHtml = renderToStaticMarkup(
      React.createElement(CollaborationStream, {
        ...withExtras,
        defaultSelectedTag: { messageId: "m1", refId: "q-sparse" },
      }),
    );
    expect(questionOpenHtml).toContain(AWAITING_ANSWER_TEXT);
    expect(questionOpenHtml).toContain(READ_ONLY_OPTIONS_NOTE_TEXT);

    const emptyStreamHtml = renderToStaticMarkup(
      React.createElement(CollaborationStream, {
        scopeLabel: "Orchard T-14 · Empty",
        agents: [{ id: "a1", label: "Scout" }],
        messages: [],
      }),
    );
    expect(emptyStreamHtml).toContain(EMPTY_STREAM_TEXT);

    const demoAppHtml = renderToStaticMarkup(
      React.createElement(T14CollaborationStreamApp),
    );
    expect(demoAppHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoAppHtml).toContain(T14_STREAM_TITLE);

    // Explicit dropped: [] renders NOTHING_DROPPED_TEXT when opened.
    const windClearanceHtml = renderToStaticMarkup(
      React.createElement(CollaborationStream, {
        ...DEMO_FIXTURE,
        defaultSelectedTag: {
          messageId: "msg-04",
          refId: "handoff-wind-clearance",
        },
      }),
    );
    expect(windClearanceHtml).toContain(NOTHING_DROPPED_TEXT);
  });

  test("throws TypeError on invalid shapes, unknown references, unsafe text, or invalid defaults", () => {
    expect(() =>
      validateCollaborationStreamProps(null as unknown as CollaborationStreamProps),
    ).toThrow(TypeError);
    expect(() =>
      validateCollaborationStreamProps({
        ...DEMO_FIXTURE,
        scopeLabel: "   ",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateCollaborationStreamProps({
        ...DEMO_FIXTURE,
        scopeLabel: "Line1\nLine2",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateCollaborationStreamProps({
        ...DEMO_FIXTURE,
        messages: [
          {
            id: "bad-ref",
            fromAgentId: "sensor-scout",
            body: "Mentions unknown ref.",
            refIds: ["does-not-exist"],
          },
        ],
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateCollaborationStreamProps({
        ...DEMO_FIXTURE,
        defaultSelectedTag: {
          messageId: "msg-01",
          refId: "question-delay-spray",
        },
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateCollaborationStreamProps({
        ...DEMO_FIXTURE,
        defaultSelectedAgentId: "unknown-agent",
      }),
    ).toThrow(TypeError);
    expect(() =>
      validateCollaborationStreamProps({
        ...DEMO_FIXTURE,
        messages: [
          {
            id: "self-reply",
            fromAgentId: "sensor-scout",
            replyToMessageId: "self-reply",
            body: "Self reply",
          },
        ],
      }),
    ).toThrow(TypeError);
  });
});

describe("t14-collaboration-stream standalone demo artifact checks", () => {
  test("ships zero-import demo bundle under 400,000 total served bytes with no external URLs", () => {
    const demoDir = resolve(
      import.meta.dir,
      "../../../demos/t14-collaboration-stream",
    );
    const bundlePath = resolve(demoDir, "t14-collaboration-stream.js");
    const indexPath = resolve(demoDir, "index.html");
    const noticesPath = resolve(
      demoDir,
      "t14-collaboration-stream.THIRD-PARTY-NOTICES.txt",
    );

    expect(existsSync(bundlePath)).toBe(true);
    expect(existsSync(indexPath)).toBe(true);
    expect(existsSync(noticesPath)).toBe(true);

    const bundleSource = readFileSync(bundlePath, "utf8");
    const transpiler = new Bun.Transpiler({ loader: "js" });
    const scan = transpiler.scan(bundleSource);
    expect(scan.imports).toEqual([]);
    expect(scan.exports).toContain("mountT14CollaborationStream");
    expect(scan.exports).toContain("mount");

    const indexHtml = readFileSync(indexPath, "utf8");
    expect(indexHtml).toContain("./t14-collaboration-stream.js");
    expect(indexHtml).not.toMatch(/https?:\/\//i);

    const totalServedBytes =
      statSync(bundlePath).size +
      statSync(indexPath).size +
      statSync(noticesPath).size;
    expect(totalServedBytes).toBeLessThanOrEqual(400_000);
  });
});

describe("collaboration-stream browser piece interactions", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    fixture = await buildPieceFixture({
      name: "collaboration-stream",
      title: "CollaborationStream interaction fixture",
      pieceDir: import.meta.dir,
      beforeId: "before-btn",
      beforeLabel: "Before",
      hostId: "stream-host",
      afterId: "after-btn",
      afterLabel: "After",
      harnessCode: `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  CollaborationStream,
  type CollaborationStreamProps,
} from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const DEFAULT_SPEC: CollaborationStreamProps = ${JSON.stringify(DEMO_FIXTURE)};
const host = document.getElementById("stream-host")!;
const root = createRoot(host);
let renderKey = 0;

const renderSpec = (spec: CollaborationStreamProps, remount = true) => {
  if (remount) renderKey++;
  flushSync(() => {
    root.render(
      React.createElement(CollaborationStream, {
        key: renderKey,
        ...spec,
        onSelectAgent: (agentId) => {
          (window as unknown as { __agentLog: unknown[] }).__agentLog.push(agentId);
        },
        onSelectTag: (sel) => {
          (window as unknown as { __tagLog: unknown[] }).__tagLog.push(
            sel ? { messageId: sel.messageId, refId: sel.refId } : null,
          );
        },
      }),
    );
  });
};

(window as unknown as { __agentLog: unknown[] }).__agentLog = [];
(window as unknown as { __tagLog: unknown[] }).__tagLog = [];
(window as unknown as { __renderStreamSpec: typeof renderSpec }).__renderStreamSpec =
  renderSpec;
renderSpec(DEFAULT_SPEC, false);
document.documentElement.dataset.fixtureReady = "yes";
`,
    });
  }, 30_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  const renderStreamSpec = (page: Page, spec: CollaborationStreamProps) =>
    page.evaluate((next: CollaborationStreamProps) => {
      const win = window as unknown as {
        __agentLog: unknown[];
        __tagLog: unknown[];
        __renderStreamSpec: (s: CollaborationStreamProps, r?: boolean) => void;
      };
      win.__agentLog = [];
      win.__tagLog = [];
      win.__renderStreamSpec(next, true);
    }, spec);

  test(
    "1280 keyboard: opens handoff and question tags inline, returns focus on Escape/Close, and filters agents with roving arrows",
    async () => {
      await withPiecePage(fixture, DESKTOP_1280_VIEWPORT, async (page) => {
        expect(
          await page.evaluate(() => document.documentElement.dataset.fixtureReady),
        ).toBe("yes");

        // Open Handoff H-04 on msg-02 via Enter.
        const h04OnMsg2 = page.locator(
          'button[data-stream-tag][data-stream-message-id="msg-02"][data-stream-ref-id="handoff-sensor-pack"]',
        );
        await h04OnMsg2.focus();
        await page.keyboard.press("Enter");

        const handoffState = await page.evaluate(() => {
          const detail = document.querySelector<HTMLElement>(
            '[data-slot="stream-ref-detail"]',
          );
          const live = document
            .querySelector('[data-slot="stream-live-region"]')
            ?.textContent?.trim();
          return {
            refId: detail?.getAttribute("data-detail-ref-id"),
            refKind: detail?.getAttribute("data-detail-ref-kind"),
            text: detail?.textContent ?? "",
            live,
          };
        });
        expect(handoffState.refId).toBe("handoff-sensor-pack");
        expect(handoffState.refKind).toBe("handoff");
        expect(handoffState.text).toContain("From Sensor Scout → Spray Planner");
        expect(handoffState.text).toContain("Calibrated Row 6 low");
        expect(handoffState.text).toContain("Tagged in 2 messages in this stream.");
        expect(handoffState.live).toContain("Inspecting Handoff H-04");

        // Switch inline on the same message to Question Q-11 via Space.
        const q11OnMsg2 = page.locator(
          'button[data-stream-tag][data-stream-message-id="msg-02"][data-stream-ref-id="question-delay-spray"]',
        );
        await q11OnMsg2.focus();
        await page.keyboard.press("Space");

        expect(await h04OnMsg2.getAttribute("aria-expanded")).toBe("false");
        expect(await q11OnMsg2.getAttribute("aria-expanded")).toBe("true");
        const questionText = await page
          .locator('[data-slot="stream-ref-detail"]')
          .textContent();
        expect(questionText).toContain("Row 6 leaf temperature is 1.4 C");
        expect(questionText).toContain(READ_ONLY_OPTIONS_NOTE_TEXT);
        expect(questionText).toContain(AWAITING_ANSWER_TEXT);

        // Escape closes inline detail and returns focus to Q-11 tag button.
        await page.locator('button[data-stream-close]').focus();
        await page.keyboard.press("Escape");
        expect(
          await page.locator('[data-slot="stream-ref-detail"]').count(),
        ).toBe(0);
        expect(await q11OnMsg2.getAttribute("aria-expanded")).toBe("false");
        const focusedAfterEsc = await page.evaluate(() => ({
          msg: document.activeElement?.getAttribute("data-stream-message-id"),
          ref: document.activeElement?.getAttribute("data-stream-ref-id"),
        }));
        expect(focusedAfterEsc).toEqual({
          msg: "msg-02",
          ref: "question-delay-spray",
        });

        // Reopen Q-11 and close with Close button -> returns focus to Q-11 trigger.
        await page.keyboard.press("Enter");
        await page.locator('button[data-stream-close]').focus();
        await page.keyboard.press("Enter");
        expect(
          await page.locator('[data-slot="stream-ref-detail"]').count(),
        ).toBe(0);
        const focusedAfterClose = await page.evaluate(() => ({
          msg: document.activeElement?.getAttribute("data-stream-message-id"),
          ref: document.activeElement?.getAttribute("data-stream-ref-id"),
        }));
        expect(focusedAfterClose).toEqual({
          msg: "msg-02",
          ref: "question-delay-spray",
        });

        // Reopen Q-11 on msg-02, then filter to Safety Checker via roving toolbar arrows.
        // msg-02 does not involve Safety Checker, so Q-11 closes cleanly and focus stays on filter.
        await q11OnMsg2.click();
        const allBtn = page.locator('button[data-stream-agent-filter="all"]');
        await allBtn.focus();
        await page.keyboard.press("End");

        const filtered = await page.evaluate(() => ({
          selectedAgent: document
            .querySelector('[data-slot="collaboration-stream"]')
            ?.getAttribute("data-selected-agent"),
          visibleMessages: Array.from(
            document.querySelectorAll<HTMLElement>('[data-slot="stream-message"]'),
          ).map((el) => el.getAttribute("data-message-id")),
          detailCount: document.querySelectorAll('[data-slot="stream-ref-detail"]')
            .length,
          focusedFilter: document.activeElement?.getAttribute(
            "data-stream-agent-filter",
          ),
          overflow:
            document.documentElement.scrollWidth > window.innerWidth + 1,
        }));
        expect(filtered.selectedAgent).toBe("safety-checker");
        expect(filtered.visibleMessages).toEqual(["msg-03", "msg-04"]);
        expect(filtered.detailCount).toBe(0);
        expect(filtered.focusedFilter).toBe("safety-checker");
        expect(filtered.overflow).toBe(false);

        // Home returns to All agents without resurrecting the closed tag.
        await page.keyboard.press("Home");
        expect(
          await page.locator('[data-slot="stream-message"]').count(),
        ).toBe(6);
        expect(
          await page.locator('[data-slot="stream-ref-detail"]').count(),
        ).toBe(0);
      });
    },
    30_000,
  );

  test(
    "320 and 390 touch: wraps unbroken tokens with zero horizontal overflow, >=44px targets, and empty agent filter recovery",
    async () => {
      for (const vp of [PHONE_320_VIEWPORT, PHONE_390_VIEWPORT]) {
        await withPiecePage(fixture, vp, async (page) => {
          await renderStreamSpec(page, LONG_NARROW_FIXTURE);
          const handoffTag = page.locator(
            'button[data-stream-tag][data-stream-ref-id="ref-handoff-long"]',
          );
          await handoffTag.tap();

          const metrics = await page.evaluate(() => {
            const buttons = Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-piece="collaboration-stream"] button',
              ),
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
              detailVisible:
                document.querySelectorAll('[data-slot="stream-ref-detail"]')
                  .length === 1,
            };
          });

          expect(metrics.detailVisible).toBe(true);
          expect(metrics.overflow).toBe(false);
          expect(metrics.minControl.width).toBeGreaterThanOrEqual(44);
          expect(metrics.minControl.height).toBeGreaterThanOrEqual(44);

          // Tap Close and verify focus returns to trigger.
          await page.locator('button[data-stream-close]').tap();
          expect(
            await page.locator('[data-slot="stream-ref-detail"]').count(),
          ).toBe(0);
          expect(
            await page.evaluate(
              () =>
                document.activeElement?.getAttribute("data-stream-ref-id") ??
                null,
            ),
          ).toBe("ref-handoff-long");
        });
      }

      // Empty filter state recovery when an agent has zero messages.
      await withPiecePage(fixture, PHONE_320_VIEWPORT, async (page) => {
        await renderStreamSpec(page, {
          ...DEMO_FIXTURE,
          agents: [
            ...T14_STREAM_AGENTS,
            { id: "idle-watcher", label: "Idle Watcher" },
          ],
        });
        await page
          .locator('button[data-stream-agent-filter="idle-watcher"]')
          .tap();
        expect(
          await page.locator('[data-slot="stream-empty-filter"]').textContent(),
        ).toContain(EMPTY_AGENT_FILTER_TEXT);
        await page.locator('button[data-stream-clear-filter]').tap();
        expect(
          await page.locator('[data-slot="stream-message"]').count(),
        ).toBe(6);
      });
    },
    30_000,
  );
});

describe("t14-collaboration-stream standalone demo browser checks (320, 390, 1280)", () => {
  const demoOutDir = resolve(
    import.meta.dir,
    "../../../demos/t14-collaboration-stream",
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
    "loads standalone Shadow DOM demo cleanly at 320, 390, and 1280 with inline tag inspection, focus return, and reset",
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
          const externalRequests: string[] = [];
          const origin = `http://127.0.0.1:${server.port}`;

          page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
          });
          page.on("request", (req) => {
            const url = req.url();
            if (!url.startsWith(origin) && !url.startsWith("data:")) {
              externalRequests.push(url);
            }
          });

          try {
            await page.goto(`${origin}/index.html`, { waitUntil: "load" });
            await page.waitForFunction(
              () =>
                document.documentElement.dataset
                  .t14CollaborationStreamReady === "yes",
            );

            const inspectShadow = () =>
              page.evaluate(() => {
                const shadow = document.getElementById(
                  "t14-collaboration-stream-host",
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
                const active = shadow.activeElement;
                return {
                  banner:
                    shadow
                      .querySelector('[data-slot="practice-banner"]')
                      ?.textContent?.trim() ?? "",
                  messageCount: shadow.querySelectorAll(
                    '[data-slot="stream-message"]',
                  ).length,
                  selectedAgent:
                    shadow
                      .querySelector('[data-slot="collaboration-stream"]')
                      ?.getAttribute("data-selected-agent") ?? "",
                  detailRefId:
                    shadow
                      .querySelector('[data-slot="stream-ref-detail"]')
                      ?.getAttribute("data-detail-ref-id") ?? null,
                  detailText:
                    shadow
                      .querySelector('[data-slot="stream-ref-detail"]')
                      ?.textContent?.trim() ?? "",
                  activeRefId:
                    active?.getAttribute("data-stream-ref-id") ?? null,
                  activeMsgId:
                    active?.getAttribute("data-stream-message-id") ?? null,
                  overflow:
                    document.documentElement.scrollWidth >
                    window.innerWidth + 1,
                  minControl,
                };
              });

            const initial = await inspectShadow();
            expect(initial.banner).toBe(PRACTICE_BANNER_TEXT);
            expect(initial.messageCount).toBe(6);
            expect(initial.detailRefId).toBeNull();
            expect(initial.overflow).toBe(false);
            expect(initial.minControl.width).toBeGreaterThanOrEqual(44);
            expect(initial.minControl.height).toBeGreaterThanOrEqual(44);

            // Inspect handoff H-04 on msg-01 (touch tap on phones, keyboard Enter on desktop).
            const h04Tag = page.locator(
              '#t14-collaboration-stream-host button[data-stream-message-id="msg-01"][data-stream-ref-id="handoff-sensor-pack"]',
            );
            if (vp.hasTouch) {
              await h04Tag.tap();
            } else {
              await h04Tag.focus();
              await page.keyboard.press("Enter");
            }
            const openedHandoff = await inspectShadow();
            expect(openedHandoff.detailRefId).toBe("handoff-sensor-pack");
            expect(openedHandoff.detailText).toContain(
              "From Sensor Scout → Spray Planner",
            );
            expect(openedHandoff.overflow).toBe(false);
            expect(openedHandoff.minControl.width).toBeGreaterThanOrEqual(44);
            expect(openedHandoff.minControl.height).toBeGreaterThanOrEqual(44);

            // Close via Escape from inside the detail panel (desktop) or Close button (touch)
            // and verify Shadow DOM focus return to the exact triggering tag button.
            const closeBtn = page.locator(
              "#t14-collaboration-stream-host button[data-stream-close]",
            );
            if (vp.hasTouch) {
              await closeBtn.tap();
            } else {
              await closeBtn.focus();
              await page.keyboard.press("Escape");
            }
            const afterClose = await inspectShadow();
            expect(afterClose.detailRefId).toBeNull();
            expect(afterClose.activeMsgId).toBe("msg-01");
            expect(afterClose.activeRefId).toBe("handoff-sensor-pack");

            // Filter by Sensor Scout, open Q-12, then Reset practice.
            const scoutFilter = page.locator(
              '#t14-collaboration-stream-host button[data-stream-agent-filter="sensor-scout"]',
            );
            if (vp.hasTouch) {
              await scoutFilter.tap();
            } else {
              await scoutFilter.focus();
              await page.keyboard.press("Enter");
            }
            const filtered = await inspectShadow();
            expect(filtered.selectedAgent).toBe("sensor-scout");
            expect(filtered.messageCount).toBe(3);

            const q12Tag = page.locator(
              '#t14-collaboration-stream-host button[data-stream-message-id="msg-06"][data-stream-ref-id="question-recheck-probe"]',
            );
            if (vp.hasTouch) {
              await q12Tag.tap();
            } else {
              await q12Tag.focus();
              await page.keyboard.press("Enter");
            }
            const openedQ12 = await inspectShadow();
            expect(openedQ12.detailRefId).toBe("question-recheck-probe");
            expect(openedQ12.detailText).toContain("Confirmed: east probe S6-E");
            expect(openedQ12.overflow).toBe(false);

            const resetBtn = page.locator(
              "#t14-collaboration-stream-host button[data-demo-reset]",
            );
            if (vp.hasTouch) {
              await resetBtn.tap();
            } else {
              await resetBtn.focus();
              await page.keyboard.press("Enter");
            }
            const afterReset = await inspectShadow();
            expect(afterReset.selectedAgent).toBe("all");
            expect(afterReset.messageCount).toBe(6);
            expect(afterReset.detailRefId).toBeNull();
            expect(afterReset.overflow).toBe(false);

            expect(errors).toEqual([]);
            expect(externalRequests).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop(true);
      }
    },
    60_000,
  );
});
