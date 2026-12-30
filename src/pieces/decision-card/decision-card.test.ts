import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readdirSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";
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
import { T14DecisionCardApp } from "../../demos/t14-decision-card/app.tsx";
import {
  PRACTICE_BANNER_TEXT,
  T14_DECISION_CONSTRAINT,
  T14_DECISION_QUESTION,
} from "../../demos/t14-decision-card/data.ts";
import {
  DEFAULT_IRREVERSIBLE_SAVED_NOTE,
  DEFAULT_PRACTICE_SAVED_NOTE,
  DecisionCard,
  MAX_DECISION_SHORTCUT_OPTIONS,
  buildDecisionCardModel,
  formatDecisionShortcutHint,
  validateDecisionCardProps,
  type DecisionCardOption,
  type DecisionCardProps,
} from "./index.tsx";

const DEMO_VIEWPORTS: readonly PieceViewport[] = [
  { name: "phone-320", width: 320, height: 568, hasTouch: true },
  { name: "phone-390", width: 390, height: 844, hasTouch: true },
  { name: "desktop-1280", width: 1280, height: 800, hasTouch: false },
];

const PIECE_OPTIONS: readonly DecisionCardOption[] = [
  {
    id: "opt-wrap",
    label: "Wrap bay names to two lines",
    recommended: true,
    badge: "$0.18",
    recommendation: "Best fit: passes 390 px check under $0.50 cap.",
    consequence: "Full names stay legible; rows grow +12 px taller.",
    visual: {
      kind: "wrap-preview",
      tone: "positive",
      metric: "+12 px · $0.18",
      rows: [{ primary: "Bay A · North", secondary: "Orchard Bench" }],
      caption: "Two clean wrapped lines inside 390 px",
    },
  },
  {
    id: "opt-codes",
    label: "Abbreviate bays to short codes",
    badge: "$0.12",
    recommendation: "Fallback if fixed row height matters most.",
    consequence: "Zero height gain; requires reading B-A1 legend codes.",
    visual: {
      kind: "chip-preview",
      tone: "caution",
      metric: "0 px · $0.12",
      chips: ["B-A1", "B-B2"],
      caption: "Compact codes · needs legend",
    },
  },
  {
    id: "opt-rail",
    label: "Keep one line in a scroll rail",
    badge: "$0.75",
    recommendation: "Avoid: clips Bay C off-screen and exceeds $0.50 cap.",
    consequence: "Hides Bay C past 390 px and adds +$0.75 rework.",
    visual: {
      kind: "overflow-preview",
      tone: "danger",
      metric: "Clipped · $0.75",
      visibleItems: ["Bay A", "Bay B"],
      boundaryLabel: "Past 390 px",
      clippedItem: "Bay C",
      caption: "Bay C clipped beyond 390 px",
    },
  },
];

const BASE_PROPS: DecisionCardProps = {
  code: "DEC-T14",
  blockingLabel: "Blocks V2",
  question: "How should T-14 bay labels fit 390 px phones?",
  context: "Reviewer V1 returned T-14 for overlapping labels.",
  constraint: "Zero label overlap at 390 px and <= $0.50 rework.",
  options: PIECE_OPTIONS,
};

function startStaticDirServer(dir: string) {
  const mimeTypes: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
  };
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
      if (rel.includes("..")) {
        return new Response("Forbidden", { status: 403 });
      }
      const filePath = join(dir, rel);
      if (!existsSync(filePath) || !statSync(filePath).isFile()) {
        return new Response("Not Found", { status: 404 });
      }
      const contentType =
        mimeTypes[extname(filePath)] ?? "application/octet-stream";
      return new Response(Bun.file(filePath), {
        headers: { "content-type": contentType },
      });
    },
  });
}

describe("DecisionCard model and validation", () => {
  test("resolves model, shortcut keys, defaults, and ignores unknown keys", () => {
    const withExtra = {
      ...BASE_PROPS,
      unknownTop: "ignored",
      options: PIECE_OPTIONS.map((opt) => ({ ...opt, unknownOpt: 123 })),
    } as DecisionCardProps;

    const model = buildDecisionCardModel(withExtra);
    expect(model.question).toBe(BASE_PROPS.question);
    expect(model.constraint).toBe(BASE_PROPS.constraint);
    expect(model.allowsNumberShortcuts).toBe(true);
    expect(model.allowUndo).toBe(true);
    expect(model.savedNote).toBe(DEFAULT_PRACTICE_SAVED_NOTE);
    expect(model.recommendedOption?.id).toBe("opt-wrap");
    expect(model.options.map((o) => o.shortcutKey)).toEqual(["1", "2", "3"]);
    expect(formatDecisionShortcutHint(3)).toBe(
      "Tap an option or press 1–3 to save your choice.",
    );

    const irreversible = buildDecisionCardModel({
      ...BASE_PROPS,
      allowUndo: false,
      enableNumberShortcuts: false,
      shortcutScope: "card",
    });
    expect(irreversible.allowUndo).toBe(false);
    expect(irreversible.savedNote).toBe(DEFAULT_IRREVERSIBLE_SAVED_NOTE);
    expect(irreversible.allowsNumberShortcuts).toBe(false);
    expect(irreversible.shortcutScope).toBe("card");
  });

  test("disables single-digit shortcuts when option count exceeds 9", () => {
    const tenOptions: DecisionCardOption[] = Array.from(
      { length: MAX_DECISION_SHORTCUT_OPTIONS + 1 },
      (_, idx) => ({
        id: `opt-${idx + 1}`,
        label: `Option ${idx + 1}`,
        consequence: `Consequence ${idx + 1}`,
      }),
    );
    const model = buildDecisionCardModel({
      question: "Pick one?",
      constraint: "Must fit budget.",
      options: tenOptions,
    });
    expect(model.allowsNumberShortcuts).toBe(false);
    expect(model.options.every((o) => o.shortcutKey === null)).toBe(true);
    expect(formatDecisionShortcutHint(10)).toBe(
      "Tap or press Enter on an option to save your choice.",
    );
  });

  test("throws TypeError on invalid props, duplicate ids, multiple recommended, or unsafe text", () => {
    const badCases: unknown[] = [
      null,
      { ...BASE_PROPS, question: "   " },
      { ...BASE_PROPS, constraint: "line1\nline2" },
      { ...BASE_PROPS, question: "bad\u202ebidi" },
      { ...BASE_PROPS, options: [PIECE_OPTIONS[0]] },
      { ...BASE_PROPS, options: [PIECE_OPTIONS[0], PIECE_OPTIONS[0]] },
      {
        ...BASE_PROPS,
        options: [
          { ...PIECE_OPTIONS[0], recommended: true },
          { ...PIECE_OPTIONS[1], recommended: true },
        ],
      },
      { ...BASE_PROPS, selectedId: "nonexistent" },
      { ...BASE_PROPS, defaultSelectedId: "nonexistent" },
      { ...BASE_PROPS, shortcutScope: "window" },
      { ...BASE_PROPS, allowUndo: "yes" },
      {
        ...BASE_PROPS,
        options: [
          {
            id: "a",
            label: "A",
            consequence: "C",
            visual: { kind: "metric-bars", caption: "Cap", bars: [{ label: "x", valueText: "1", pct: 120 }] },
          },
          { id: "b", label: "B", consequence: "D" },
        ],
      },
      {
        ...BASE_PROPS,
        options: [
          {
            id: "a",
            label: "A",
            consequence: "C",
            visual: { kind: "unknown", caption: "Cap" },
          },
          { id: "b", label: "B", consequence: "D" },
        ],
      },
    ];

    for (const bad of badCases) {
      expect(() =>
        validateDecisionCardProps(bad as DecisionCardProps),
      ).toThrow(TypeError);
    }
  });

  test("SSR renders constraint, recommendation, consequences, distinct visuals, and irreversible mode", () => {
    const escapeHtmlText = (text: string) =>
      text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");

    const openHtml = renderToStaticMarkup(
      React.createElement(DecisionCard, BASE_PROPS),
    );
    expect(openHtml).toContain("Key constraint");
    expect(openHtml).toContain(escapeHtmlText(BASE_PROPS.constraint));
    expect(openHtml).not.toContain(BASE_PROPS.constraint);
    expect(openHtml).toContain('data-visual-kind="wrap-preview"');
    expect(openHtml).toContain('data-visual-kind="chip-preview"');
    expect(openHtml).toContain('data-visual-kind="overflow-preview"');

    const metricHtml = renderToStaticMarkup(
      React.createElement(DecisionCard, {
        question: "Pick budget tier?",
        constraint: "Stay <= $0.50.",
        options: [
          {
            id: "a",
            label: "Lean pass",
            consequence: "$0.18 total.",
            visual: {
              kind: "metric-bars",
              caption: "Budget share",
              bars: [{ label: "Rework", valueText: "$0.18", pct: 36, tone: "positive" }],
            },
          },
          { id: "b", label: "Full rewrite", consequence: "$0.75 total." },
        ],
        selectedId: "a",
        allowUndo: false,
      }),
    );
    expect(metricHtml).toContain('data-visual-kind="metric-bars"');
    expect(metricHtml).toContain(DEFAULT_IRREVERSIBLE_SAVED_NOTE);
    expect(metricHtml).not.toContain('data-decision-undo=""');

    const demoHtml = renderToStaticMarkup(
      React.createElement(T14DecisionCardApp),
    );
    expect(demoHtml).toContain(PRACTICE_BANNER_TEXT);
    expect(demoHtml).toContain(T14_DECISION_QUESTION);
    expect(demoHtml).toContain(T14_DECISION_CONSTRAINT);
  });
});

describe("DecisionCard piece browser interactions (320/390 touch and 1280 keyboard)", () => {
  let fixture: BuiltPieceFixture;

  beforeAll(async () => {
    const harnessCode = `
import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { DecisionCard } from ${JSON.stringify(resolve(import.meta.dir, "index.tsx"))};

const OPTIONS = ${JSON.stringify(PIECE_OPTIONS)};

function Harness() {
  const [allowUndo, setAllowUndo] = React.useState(true);
  const [events, setEvents] = React.useState([]);
  const [cardKey, setCardKey] = React.useState(0);

  React.useEffect(() => {
    window.__setAllowUndo = (next) => {
      flushSync(() => {
        setAllowUndo(next);
        setCardKey((k) => k + 1);
      });
    };
    window.__getEvents = () => events;
  }, [events]);

  return React.createElement(
    "div",
    { style: { display: "grid", gap: "12px" } },
    React.createElement(DecisionCard, {
      key: cardKey,
      code: "DEC-T14",
      blockingLabel: "Blocks V2",
      question: "How should T-14 bay labels fit 390 px phones?",
      context: "Reviewer V1 returned T-14 for overlapping labels.",
      constraint: "Zero label overlap at 390 px and <= $0.50 rework.",
      options: OPTIONS,
      allowUndo,
      onSelect: (option, meta) => {
        setEvents((prev) => [...prev, { type: "select", id: option.id, source: meta.source }]);
      },
      onUndo: (option) => {
        setEvents((prev) => [...prev, { type: "undo", id: option.id }]);
      },
    }),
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
      id: "outside-editable",
      contentEditable: true,
      suppressContentEditableWarning: true,
      role: "textbox",
      "aria-label": "Outside editable",
      tabIndex: 0,
      style: { minHeight: "32px", border: "1px solid #ccc", padding: "4px" },
    }),
  );
}

const host = document.getElementById("decision-card-host");
const root = createRoot(host);
flushSync(() => {
  root.render(React.createElement(Harness));
});
document.documentElement.dataset.fixtureReady = "yes";
`;

    fixture = await buildPieceFixture({
      name: "decision-card",
      title: "DecisionCard piece fixture",
      pieceDir: import.meta.dir,
      harnessCode,
      beforeId: "before-btn",
      beforeLabel: "Before card",
      hostId: "decision-card-host",
      afterId: "after-btn",
      afterLabel: "After card",
    });
  }, 60_000);

  afterAll(() => {
    fixture?.cleanup();
  });

  async function inspectPiece(page: Page) {
    return page.evaluate(() => {
      const root = document.querySelector<HTMLElement>("[data-decision-card-root]")!;
      const options = Array.from(
        root.querySelectorAll<HTMLButtonElement>("[data-slot='decision-option']"),
      );
      const undo = root.querySelector<HTMLButtonElement>("[data-decision-undo]");
      const active = document.activeElement as HTMLElement | null;
      const activeRect = active?.getBoundingClientRect() ?? null;
      const minButtonSize = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { width: r.width, height: r.height };
      };
      const optionSketchSizes = options.map((opt) => {
        const svg = opt.querySelector<SVGSVGElement>("[data-slot='option-visual-svg']");
        return svg ? minButtonSize(svg) : null;
      });
      return {
        state: root.dataset.decisionState,
        selectedId: root.dataset.selectedOptionId,
        optionIds: options.map((b) => b.dataset.optionId),
        visualKinds: Array.from(
          root.querySelectorAll<HTMLElement>("[data-slot='option-visual']"),
        ).map((el) => el.dataset.visualKind),
        optionSketchSizes,
        optionSizes: options.map(minButtonSize),
        undoSize: undo ? minButtonSize(undo) : null,
        hasUndo: Boolean(undo),
        statusText:
          root.querySelector("[data-slot='decision-status']")?.textContent?.trim() ?? "",
        activeSlot: active?.dataset.slot ?? null,
        activeOptionId: active?.dataset.optionId ?? null,
        activeIsUndo: Boolean(undo && active === undo),
        activeInViewport: Boolean(
          activeRect &&
            activeRect.top >= -1 &&
            activeRect.bottom <= window.innerHeight + 1,
        ),
        overflow:
          document.documentElement.scrollWidth > window.innerWidth + 1,
        events: (window as unknown as { __getEvents(): unknown[] }).__getEvents(),
      };
    });
  }

  for (const vp of DEMO_VIEWPORTS.filter((v) => v.hasTouch)) {
    test(`touch tap select, focus, 44px targets, and local Undo at ${vp.name}`, async () => {
      await withPiecePage(fixture, vp, async (page) => {
        const initial = await inspectPiece(page);
        expect(initial.state).toBe("open");
        expect(initial.visualKinds).toEqual([
          "wrap-preview",
          "chip-preview",
          "overflow-preview",
        ]);
        expect(initial.overflow).toBe(false);
        for (const size of initial.optionSizes) {
          expect(size.width).toBeGreaterThanOrEqual(44);
          expect(size.height).toBeGreaterThanOrEqual(44);
        }
        expect(initial.optionSketchSizes).toHaveLength(3);
        for (const sketch of initial.optionSketchSizes) {
          expect(sketch).not.toBeNull();
          expect(sketch!.width).toBeGreaterThanOrEqual(80);
          expect(sketch!.height).toBeGreaterThanOrEqual(24);
        }

        await page.locator('[data-option-id="opt-wrap"]').tap();
        const saved = await inspectPiece(page);
        expect(saved.state).toBe("saved");
        expect(saved.selectedId).toBe("opt-wrap");
        expect(saved.activeIsUndo).toBe(true);
        expect(saved.activeInViewport).toBe(true);
        expect(saved.undoSize!.width).toBeGreaterThanOrEqual(44);
        expect(saved.undoSize!.height).toBeGreaterThanOrEqual(44);
        expect(saved.statusText).toContain("Saved choice: Option 1");
        expect(saved.overflow).toBe(false);

        await page.locator("[data-decision-undo]").tap();
        const undone = await inspectPiece(page);
        expect(undone.state).toBe("open");
        expect(undone.activeOptionId).toBe("opt-wrap");
        expect(undone.activeInViewport).toBe(true);
        expect(undone.statusText).toContain("Undid choice:");
        expect(undone.overflow).toBe(false);
      });
    }, 30_000);
  }

  test("desktop 1280 keyboard: number keys, no shortcut while editing, repeat guards, arrows, and irreversible mode", async () => {
    const desktop = DEMO_VIEWPORTS.find((v) => v.name === "desktop-1280")!;
    await withPiecePage(fixture, desktop, async (page) => {
      const initialDesktop = await inspectPiece(page);
      expect(initialDesktop.optionSketchSizes).toHaveLength(3);
      for (const sketch of initialDesktop.optionSketchSizes) {
        expect(sketch).not.toBeNull();
        expect(sketch!.width).toBeGreaterThanOrEqual(80);
        expect(sketch!.height).toBeGreaterThanOrEqual(24);
      }

      // Typing 1-3 in input, textarea, and contenteditable must NOT trigger shortcuts
      await page.locator("#outside-input").click();
      await page.keyboard.type("123");
      expect(await page.locator("#outside-input").inputValue()).toBe("123");
      expect((await inspectPiece(page)).state).toBe("open");

      await page.locator("#outside-textarea").click();
      await page.keyboard.type("2");
      expect(await page.locator("#outside-textarea").inputValue()).toBe("2");
      expect((await inspectPiece(page)).state).toBe("open");

      await page.locator("#outside-editable").click();
      await page.keyboard.type("3");
      expect((await page.locator("#outside-editable").textContent())?.trim()).toBe("3");
      expect((await inspectPiece(page)).state).toBe("open");

      // Held digit repeat (repeat: true) must NOT trigger commit
      await page.locator("#before-btn").focus();
      await page.evaluate(() => {
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "1", repeat: true, bubbles: true, cancelable: true }),
        );
      });
      expect((await inspectPiece(page)).state).toBe("open");

      // Fresh number key "2" commits Option 2 and focuses Undo
      await page.keyboard.press("2");
      const saved2 = await inspectPiece(page);
      expect(saved2.state).toBe("saved");
      expect(saved2.selectedId).toBe("opt-codes");
      expect(saved2.activeIsUndo).toBe(true);
      expect(saved2.overflow).toBe(false);
      expect(saved2.events).toEqual([
        { type: "select", id: "opt-codes", source: "keyboard-number" },
      ]);

      // Number key "1" while saved must NOT change saved choice
      await page.keyboard.press("1");
      expect((await inspectPiece(page)).selectedId).toBe("opt-codes");

      // Held Enter and Space repeat on Undo must be defaultPrevented and not undo
      const undoRepeatPrevented = await page.evaluate(() => {
        const undo = document.querySelector<HTMLButtonElement>("[data-decision-undo]")!;
        const enterEv = new KeyboardEvent("keydown", {
          key: "Enter",
          repeat: true,
          bubbles: true,
          cancelable: true,
        });
        const spaceEv = new KeyboardEvent("keydown", {
          key: " ",
          repeat: true,
          bubbles: true,
          cancelable: true,
        });
        undo.dispatchEvent(enterEv);
        undo.dispatchEvent(spaceEv);
        return { enter: enterEv.defaultPrevented, space: spaceEv.defaultPrevented };
      });
      expect(undoRepeatPrevented).toEqual({ enter: true, space: true });
      expect((await inspectPiece(page)).state).toBe("saved");

      // Fresh Enter on Undo restores open options and returns focus to Option 2
      await page.keyboard.press("Enter");
      const afterUndo = await inspectPiece(page);
      expect(afterUndo.state).toBe("open");
      expect(afterUndo.activeOptionId).toBe("opt-codes");

      // Held Enter repeat on an option button must be defaultPrevented and not commit
      const optionRepeatPrevented = await page.evaluate(() => {
        const opt = document.querySelector<HTMLButtonElement>(
          '[data-option-id="opt-codes"]',
        )!;
        const enterEv = new KeyboardEvent("keydown", {
          key: "Enter",
          repeat: true,
          bubbles: true,
          cancelable: true,
        });
        opt.dispatchEvent(enterEv);
        return enterEv.defaultPrevented;
      });
      expect(optionRepeatPrevented).toBe(true);
      expect((await inspectPiece(page)).state).toBe("open");

      // ArrowUp moves focus to Option 1 without committing; Enter commits Option 1
      await page.keyboard.press("ArrowUp");
      expect((await inspectPiece(page)).activeOptionId).toBe("opt-wrap");
      expect((await inspectPiece(page)).state).toBe("open");

      await page.keyboard.press("Enter");
      const saved1 = await inspectPiece(page);
      expect(saved1.state).toBe("saved");
      expect(saved1.selectedId).toBe("opt-wrap");
      expect(saved1.activeIsUndo).toBe(true);
      expect(saved1.events.at(-1)).toEqual({
        type: "select",
        id: "opt-wrap",
        source: "keyboard-option",
      });

      // Irreversible mode (allowUndo={false}): no Undo button, focus moves to saved heading
      await page.evaluate(() => {
        (window as unknown as { __setAllowUndo(v: boolean): void }).__setAllowUndo(false);
      });
      await page.keyboard.press("3");
      const irreversible = await inspectPiece(page);
      expect(irreversible.state).toBe("saved");
      expect(irreversible.selectedId).toBe("opt-rail");
      expect(irreversible.hasUndo).toBe(false);
      expect(irreversible.activeSlot).toBe("saved-option-label");
      expect(irreversible.overflow).toBe(false);
    });
  }, 30_000);
});

describe("Standalone Orchard T-14 DecisionCard demo bundle", () => {
  const demoDir = resolve(import.meta.dir, "../../../demos/t14-decision-card");

  test("built demo assets exist and total served size stays within 400000 bytes", () => {
    const required = [
      "index.html",
      "t14-decision-card.js",
      "t14-decision-card.THIRD-PARTY-NOTICES.txt",
    ];
    for (const file of required) {
      expect(existsSync(join(demoDir, file))).toBe(true);
    }
    const entries = readdirSync(demoDir);
    let totalBytes = 0;
    for (const name of entries) {
      totalBytes += statSync(join(demoDir, name)).size;
    }
    expect(totalBytes).toBeLessThanOrEqual(400_000);
  });

  async function readDemo(page: Page) {
    return page.evaluate(() => {
      const host = document.getElementById("t14-decision-card-host")!;
      const shadow = host.shadowRoot!;
      const root = shadow.querySelector<HTMLElement>("[data-decision-card-root]")!;
      const options = Array.from(
        shadow.querySelectorAll<HTMLButtonElement>("[data-slot='decision-option']"),
      );
      const undo = shadow.querySelector<HTMLButtonElement>("[data-decision-undo]");
      const reset = shadow.querySelector<HTMLButtonElement>("[data-demo-reset]")!;
      const noteInput = shadow.querySelector<HTMLInputElement>("[data-demo-note-input]")!;
      const active = shadow.activeElement as HTMLElement | null;
      const activeRect = active?.getBoundingClientRect() ?? null;
      const rectSize = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { width: r.width, height: r.height };
      };
      const optionSketchSizes = options.map((opt) => {
        const svg = opt.querySelector<SVGSVGElement>("[data-slot='option-visual-svg']");
        return svg ? rectSize(svg) : null;
      });
      return {
        ready: document.documentElement.dataset.t14DecisionCardReady,
        banner: shadow.querySelector("[data-slot='practice-banner']")?.textContent?.trim(),
        constraint: shadow.querySelector("[data-slot='decision-constraint']")?.textContent?.trim(),
        state: root.dataset.decisionState,
        selectedId: root.dataset.selectedOptionId,
        visualKinds: Array.from(
          shadow.querySelectorAll<HTMLElement>("[data-slot='option-visual']"),
        ).map((el) => el.dataset.visualKind),
        optionSketchSizes,
        optionSizes: options.map(rectSize),
        undoSize: undo ? rectSize(undo) : null,
        resetSize: rectSize(reset),
        noteInputSize: rectSize(noteInput),
        noteValue: noteInput.value,
        activeOptionId: active?.dataset.optionId ?? null,
        activeIsUndo: Boolean(undo && active === undo),
        activeInViewport: Boolean(
          activeRect &&
            activeRect.top >= -1 &&
            activeRect.bottom <= window.innerHeight + 1,
        ),
        overflow:
          document.documentElement.scrollWidth > window.innerWidth + 1,
        storageCount: localStorage.length + sessionStorage.length,
      };
    });
  }

  for (const vp of DEMO_VIEWPORTS) {
    test(`standalone demo works at ${vp.name} (${vp.hasTouch ? "touch" : "keyboard"})`, async () => {
      const server = startStaticDirServer(demoDir);
      const browser = await getBrowser();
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
        const origin = `http://127.0.0.1:${server.port}`;
        await page.goto(`${origin}/index.html`, { waitUntil: "load" });
        await page.waitForFunction(
          () => document.documentElement.dataset.t14DecisionCardReady === "yes",
        );

        const initial = await readDemo(page);
        expect(initial.ready).toBe("yes");
        expect(initial.banner).toBe(PRACTICE_BANNER_TEXT);
        expect(initial.constraint).toContain(T14_DECISION_CONSTRAINT);
        expect(initial.state).toBe("open");
        expect(initial.visualKinds).toEqual([
          "wrap-preview",
          "chip-preview",
          "overflow-preview",
        ]);
        expect(initial.overflow).toBe(false);
        expect(initial.storageCount).toBe(0);
        expect(initial.resetSize.width).toBeGreaterThanOrEqual(44);
        expect(initial.resetSize.height).toBeGreaterThanOrEqual(44);
        expect(initial.noteInputSize.height).toBeGreaterThanOrEqual(44);
        for (const sz of initial.optionSizes) {
          expect(sz.width).toBeGreaterThanOrEqual(44);
          expect(sz.height).toBeGreaterThanOrEqual(44);
        }
        expect(initial.optionSketchSizes).toHaveLength(3);
        for (const sketch of initial.optionSketchSizes) {
          expect(sketch).not.toBeNull();
          expect(sketch!.width).toBeGreaterThanOrEqual(80);
          expect(sketch!.height).toBeGreaterThanOrEqual(24);
        }

        if (vp.hasTouch) {
          await page.locator('[data-option-id="wrap-two-line"]').tap();
          const saved = await readDemo(page);
          expect(saved.state).toBe("saved");
          expect(saved.selectedId).toBe("wrap-two-line");
          expect(saved.activeIsUndo).toBe(true);
          expect(saved.activeInViewport).toBe(true);
          expect(saved.undoSize!.width).toBeGreaterThanOrEqual(44);
          expect(saved.undoSize!.height).toBeGreaterThanOrEqual(44);
          expect(saved.overflow).toBe(false);

          await page.locator("[data-decision-undo]").tap();
          const undone = await readDemo(page);
          expect(undone.state).toBe("open");
          expect(undone.activeOptionId).toBe("wrap-two-line");
          expect(undone.activeInViewport).toBe(true);
          expect(undone.overflow).toBe(false);
        } else {
          // Typing 1-3 in shadow-DOM note input must NOT trigger card shortcut
          await page.locator("[data-demo-note-input]").click();
          await page.keyboard.type("123");
          const afterNote = await readDemo(page);
          expect(afterNote.noteValue).toBe("123");
          expect(afterNote.state).toBe("open");

          // Blur note input, press "2" to save Option 2 in one step
          await page.locator("[data-demo-reset]").focus();
          await page.keyboard.press("2");
          const saved2 = await readDemo(page);
          expect(saved2.state).toBe("saved");
          expect(saved2.selectedId).toBe("short-codes");
          expect(saved2.activeIsUndo).toBe(true);
          expect(saved2.activeInViewport).toBe(true);
          expect(saved2.overflow).toBe(false);

          // Press Enter on Undo -> returns focus to Option 2
          await page.keyboard.press("Enter");
          const undone2 = await readDemo(page);
          expect(undone2.state).toBe("open");
          expect(undone2.activeOptionId).toBe("short-codes");
          expect(undone2.activeInViewport).toBe(true);

          // Press "1" -> save Option 1 -> Reset practice clears both choice and note
          await page.keyboard.press("1");
          expect((await readDemo(page)).selectedId).toBe("wrap-two-line");
          await page.locator("[data-demo-reset]").click();
          const afterReset = await readDemo(page);
          expect(afterReset.state).toBe("open");
          expect(afterReset.noteValue).toBe("");
          expect(afterReset.overflow).toBe(false);
          expect(afterReset.storageCount).toBe(0);
        }

        for (const url of requests) {
          expect(url.startsWith(`${origin}/`)).toBe(true);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    }, 30_000);
  }
});
