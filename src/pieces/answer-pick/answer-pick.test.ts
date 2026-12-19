import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  MAX_DIGIT_FOCUS_CHOICES,
  allowsDigitFocus,
  canActivatePick,
  createPickState,
  filterChoices,
  getFocusedChoice,
  reducePick,
  shortcutHintForIndex,
  validateChoices,
  type PickChoice,
} from "./index.js";

function makeChoices(count: number): PickChoice[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `choice-${i + 1}`,
    label: `Strategy ${String.fromCharCode(65 + (i % 26))} ${i + 1}`,
    group: i < 5 ? "Early group" : "Late group",
    summary: `Summary for option ${i + 1}`,
  }));
}

const ELEVEN_CHOICES: PickChoice[] = [
  { id: "opt-1", label: "Dual-write with backfill", group: "Live" },
  { id: "opt-2", label: "Shadow-read then cut over", group: "Live" },
  { id: "opt-3", label: "Per-collection delta sync", group: "Live" },
  { id: "opt-4", label: "Split-horizon dual index", group: "Dual" },
  { id: "opt-5", label: "Read-through edge proxy", group: "Dual" },
  { id: "opt-6", label: "Clone catalog, flip DNS", group: "Batch" },
  { id: "opt-7", label: "Nightly idle batch drain", group: "Batch" },
  { id: "opt-8", label: "Migrate on first customer open", group: "Deferred" },
  { id: "opt-9", label: "Freeze writes, snapshot copy", group: "Maintenance" },
  { id: "opt-10", label: "Scheduled maintenance window", group: "Maintenance" },
  { id: "opt-11", label: "Defer until contract renewal", group: "Deferred" },
];

describe("answer-pick pure decision rules", () => {
  test("validateChoices accepts unique non-empty choices and rejects malformed inputs", () => {
    expect(validateChoices(ELEVEN_CHOICES)).toEqual([]);
    expect(validateChoices([])).toEqual(["choices must be a non-empty array"]);
    expect(validateChoices([{ id: "", label: "Missing id" }])).toContain("choice at index 0 needs a non-empty string id");
    expect(validateChoices([{ id: "a", label: "   " }])).toContain('choice "a" needs a non-empty string label');
    expect(
      validateChoices([
        { id: "dup", label: "First" },
        { id: "dup", label: "Second" },
      ]),
    ).toContain('duplicate choice id "dup"');
  });

  test("digit focus and numeric hints are strictly disabled for more than nine choices", () => {
    expect(MAX_DIGIT_FOCUS_CHOICES).toBe(9);
    expect(allowsDigitFocus(4)).toBe(true);
    expect(allowsDigitFocus(9)).toBe(true);
    expect(allowsDigitFocus(10)).toBe(false);
    expect(allowsDigitFocus(11)).toBe(false);
    expect(allowsDigitFocus(12)).toBe(false);

    expect(shortcutHintForIndex(4, 0)).toBe("1");
    expect(shortcutHintForIndex(9, 8)).toBe("9");
    expect(shortcutHintForIndex(4, 0, "canary")).toBeNull();

    for (const count of [10, 11, 12]) {
      for (let i = 0; i < count; i++) {
        expect(shortcutHintForIndex(count, i)).toBeNull();
      }
    }
  });

  test("eleven-option regression: typing 10 and 11 (with Enter) never emits or saves option 1, and deliberate late pick emits exact identity", () => {
    // Fresh state with default focus on option 1 and nothing focused in the DOM ("host")
    let state = createPickState({ choices: ELEVEN_CHOICES });
    expect(state.focusedId).toBe("opt-1");
    const emitted: Array<{ id: string; label: string }> = [];

    // Type "1", "0", Enter and "1", "1", Enter with nothing focused
    for (const seq of [
      ["1", "0", "Enter"],
      ["1", "1", "Enter"],
    ]) {
      for (const key of seq) {
        const res = reducePick(state, { type: "key", key, inInput: false, source: "host" });
        state = res.state;
        if (res.effect?.type === "pick") emitted.push(res.effect.choice);
        expect(res.effect).toBeUndefined();
        expect(state.recordState).toEqual({ status: "idle" });
        expect(state.focusedId).toBe("opt-1");
      }
    }

    // Even after clearing ignored digits (or with commitOnOptionEnter opted in), Enter with nothing focused never commits
    state = reducePick(state, { type: "clearIgnoredDigits" }).state;
    expect(reducePick(state, { type: "key", key: "Enter", inInput: false, source: "host" }).effect).toBeUndefined();
    const optIn = createPickState({ choices: ELEVEN_CHOICES, commitOnOptionEnter: true });
    expect(reducePick(optIn, { type: "key", key: "Enter", inInput: false, source: "host" }).effect).toBeUndefined();
    const optInAfter10 = reducePick(
      reducePick(optIn, { type: "key", key: "1", inInput: false, source: "option" }).state,
      { type: "key", key: "0", inInput: false, source: "option" },
    ).state;
    expect(
      reducePick(optInAfter10, { type: "key", key: "Enter", inInput: false, source: "option" }).effect,
    ).toBeUndefined();

    // Focusing away from option 1: typing 10 / 11 never jumps back to option 1 or emits
    state = reducePick(state, { type: "focus", id: "opt-5" }).state;
    for (const key of ["1", "0", "Enter", "1", "1", "Enter"]) {
      const res = reducePick(state, { type: "key", key, inInput: false, source: "option" });
      state = res.state;
      if (res.effect?.type === "pick") emitted.push(res.effect.choice);
      expect(res.effect).toBeUndefined();
      expect(state.recordState).toEqual({ status: "idle" });
      expect(state.focusedId).toBe("opt-5");
    }

    expect(emitted).toEqual([]);

    // Deliberately focus option 10 (exploring, including Enter on option, never commits by default)
    const focused10 = reducePick(state, { type: "focus", id: "opt-10" });
    state = focused10.state;
    expect(focused10.effect?.type).toBe("focus");
    expect(reducePick(state, { type: "key", key: "Enter", inInput: false, source: "option" }).effect).toBeUndefined();
    expect(state.recordState).toEqual({ status: "idle" });
    expect(emitted).toEqual([]);

    // Deliberately activate option 10 via the labeled pick control
    const picked10 = reducePick(state, { type: "key", key: "Enter", inInput: false, source: "pick-button" });
    state = picked10.state;
    expect(picked10.effect).toEqual({
      type: "pick",
      choice: { id: "opt-10", label: "Scheduled maintenance window" },
    });
    expect(picked10.effect?.type === "pick" && picked10.effect.choice.id).not.toBe("opt-1");
    // Caller still controls recorded state
    expect(state.recordState).toEqual({ status: "idle" });

    // Deliberately focus and activate option 11
    state = reducePick(state, { type: "focus", id: "opt-11" }).state;
    const picked11 = reducePick(state, { type: "activate" });
    expect(picked11.effect).toEqual({
      type: "pick",
      choice: { id: "opt-11", label: "Defer until contract renewal" },
    });
  });

  test("exploring by arrows, filter, and <=9 digit focus never commits", () => {
    const four = makeChoices(4);
    let state = createPickState({ choices: four });

    // Digit 3 focuses option 3 on a 4-choice list without committing
    const d3 = reducePick(state, { type: "key", key: "3", inInput: false, source: "host" });
    state = d3.state;
    expect(state.focusedId).toBe("choice-3");
    expect(d3.effect?.type).toBe("focus");

    // Arrow wrap moves focus without committing
    const next = reducePick(state, { type: "key", key: "ArrowDown", inInput: false, source: "option" });
    state = next.state;
    expect(state.focusedId).toBe("choice-4");
    expect(next.effect?.type).toBe("focus");

    const wrap = reducePick(state, { type: "key", key: "ArrowDown", inInput: false, source: "option" });
    state = wrap.state;
    expect(state.focusedId).toBe("choice-1");
    expect(wrap.effect?.type).toBe("focus");

    // Filtering narrows choices; 0 matches disables pick instead of falling back to option 1
    const empty = reducePick(state, { type: "filter", query: "no-such-label" });
    state = empty.state;
    expect(state.focusedId).toBeNull();
    expect(getFocusedChoice(state)).toBeNull();
    expect(canActivatePick(state)).toBe(false);
    expect(reducePick(state, { type: "activate" }).effect).toBeUndefined();

    // Clearing filter restores options without committing
    state = reducePick(state, { type: "filter", query: "" }).state;
    expect(filterChoices(four, "strategy c").map((c) => c.id)).toEqual(["choice-3"]);
    expect(state.recordState).toEqual({ status: "idle" });
  });

  test("single-emit latch and caller-controlled pending, recorded, error, undo, and change states", () => {
    let state = createPickState({ choices: ELEVEN_CHOICES, focusedId: "opt-10" });

    // First deliberate activation emits once
    const first = reducePick(state, { type: "activate" });
    state = first.state;
    expect(first.effect).toEqual({
      type: "pick",
      choice: { id: "opt-10", label: "Scheduled maintenance window" },
    });

    // Immediate duplicate click / repeated Enter is suppressed while latched
    expect(reducePick(state, { type: "activate" }).effect).toBeUndefined();
    expect(reducePick(state, { type: "key", key: "Enter", repeat: true, source: "pick-button" }).effect).toBeUndefined();

    // Caller marks pending: pick stays locked
    state = reducePick(state, {
      type: "setRecordState",
      recordState: { status: "pending", id: "opt-10", label: "Scheduled maintenance window" },
    }).state;
    expect(canActivatePick(state)).toBe(false);
    expect(reducePick(state, { type: "activate" }).effect).toBeUndefined();

    // Caller refuses with error: unlatches so user can retry deliberately
    state = reducePick(state, {
      type: "setRecordState",
      recordState: { status: "error", message: "Conflict with newer decision version" },
    }).state;
    expect(canActivatePick(state)).toBe(true);
    const retry = reducePick(state, { type: "activate" });
    state = retry.state;
    expect(retry.effect).toEqual({
      type: "pick",
      choice: { id: "opt-10", label: "Scheduled maintenance window" },
    });

    // Caller confirms recorded state
    state = reducePick(state, {
      type: "setRecordState",
      recordState: {
        status: "recorded",
        id: "opt-10",
        label: "Scheduled maintenance window",
        canUndo: true,
        canChange: true,
      },
    }).state;
    expect(canActivatePick(state)).toBe(false);

    // Undo notifies caller without mutating recorded state unilaterally
    const undoRes = reducePick(state, { type: "undo" });
    expect(undoRes.effect).toEqual({
      type: "undo",
      recorded: { id: "opt-10", label: "Scheduled maintenance window" },
    });
    expect(undoRes.state.recordState.status).toBe("recorded");

    // Change opens chooser; re-picking same recorded id is blocked, picking opt-11 emits once
    const changeRes = reducePick(state, { type: "change" });
    state = changeRes.state;
    expect(changeRes.effect?.type).toBe("change");
    expect(canActivatePick(state)).toBe(false);

    state = reducePick(state, { type: "focus", id: "opt-11" }).state;
    expect(canActivatePick(state)).toBe(true);
    const replacement = reducePick(state, { type: "activate" });
    expect(replacement.effect).toEqual({
      type: "pick",
      choice: { id: "opt-11", label: "Defer until contract renewal" },
    });
  });
});

function startRepoFileServer(repoRoot: string, inlineRoutes?: Record<string, string>) {
  const mime: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
  };
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = decodeURIComponent(new URL(req.url).pathname);
      const inlineHtml = inlineRoutes?.[pathname];
      if (inlineHtml !== undefined) {
        return new Response(inlineHtml, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      const rel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
      const target = normalize(join(repoRoot, rel));
      if (!target.startsWith(repoRoot) || !existsSync(target)) {
        return new Response("Not Found", { status: 404 });
      }
      return new Response(Bun.file(target), {
        headers: { "content-type": mime[extname(target)] ?? "application/octet-stream" },
      });
    },
  });
  return {
    baseUrl: `http://127.0.0.1:${server.port}`,
    stop: () => server.stop(true),
  };
}

describe("answer-pick gallery and browser regression", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 20_000);

  test(
    "eleven-option gallery regression in Chromium: typing 10 and 11 never picks option 1, deliberate pick selects exact late option once",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const server = startRepoFileServer(repoRoot);
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      try {
        await page.goto(`${server.baseUrl}/src/pieces/answer-pick/index.html`, { waitUntil: "load" });
        await page.waitForFunction(() => document.documentElement.dataset.galleryState === "ready");

        // Zero numeric hints on 11-choice decision
        const initialCheck = await page.evaluate(() => ({
          optionCount: document.querySelectorAll("[data-ap-choice-id]").length,
          focusHints: document.querySelectorAll("[data-ap-focus-hint], [data-key-idx]").length,
          commitTarget: document.querySelector<HTMLElement>("[data-ap-commit]")?.dataset.apTargetId,
        }));
        expect(initialCheck.optionCount).toBe(11);
        expect(initialCheck.focusHints).toBe(0);

        // Fresh page with nothing focused: typing 1,0,Enter and 1,1,Enter must never record option 1
        expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
        for (const seq of [
          ["1", "0", "Enter"],
          ["1", "1", "Enter"],
        ]) {
          for (const key of seq) {
            await page.keyboard.press(key);
            expect(await page.textContent("[data-telemetry-count]")).toBe("0");
            expect(await page.textContent("[data-telemetry-status]")).toBe("idle");
            expect(await page.locator('[data-ap-state="recorded"]').count()).toBe(0);
          }
        }
        expect(await page.isVisible("[data-ap-digit-notice]")).toBe(true);
        await page.keyboard.press("Escape");
        await page.keyboard.press("Enter");
        expect(await page.textContent("[data-telemetry-count]")).toBe("0");
        expect(await page.textContent("[data-telemetry-status]")).toBe("idle");

        // Move focus away from option 1 so we also prove digits + Enter never jump back to option 1
        await page.click('[data-ap-choice-id="proxy-cache"]');
        expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("proxy-cache");
        expect(await page.textContent("[data-telemetry-count]")).toBe("0");

        for (const seq of [
          ["1", "0", "Enter"],
          ["1", "1", "Enter"],
        ]) {
          for (const key of seq) {
            await page.keyboard.press(key);
            expect(await page.textContent("[data-telemetry-count]")).toBe("0");
            expect(await page.textContent("[data-telemetry-status]")).toBe("idle");
            expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("proxy-cache");
          }
        }

        // Narrow via filter for option 10; pressing Enter inside input or on option never commits
        await page.keyboard.press("/");
        await page.keyboard.type("maintenance");
        await page.keyboard.press("Enter");
        expect(await page.textContent("[data-telemetry-count]")).toBe("0");
        expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("maintenance-window");
        await page.keyboard.press("Enter");
        expect(await page.textContent("[data-telemetry-count]")).toBe("0");
        expect(await page.textContent("[data-telemetry-status]")).toBe("idle");

        // Deliberate keyboard activation (Tab to labeled Pick button, then Enter) picks exact option 10 once
        await page.keyboard.press("Tab");
        expect(await page.evaluate(() => Boolean(document.activeElement?.matches("[data-ap-commit]")))).toBe(true);
        await page.keyboard.press("Enter");
        expect(await page.textContent("[data-telemetry-count]")).toBe("1");
        expect(await page.textContent("[data-telemetry-status]")).toBe("recorded");
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("maintenance-window");
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-label")).toBe(
          "Scheduled maintenance window",
        );

        // Change and deliberately choose option 11 via pointer exploration + deliberate Pick tap
        await page.click('[data-ap-action="change"]');
        await page.click('[data-ap-action="clear-filter"]');
        await page.click('[data-ap-choice-id="defer-renewal"]');
        expect(await page.textContent("[data-telemetry-count]")).toBe("1");
        await page.click("[data-ap-commit]");
        expect(await page.textContent("[data-telemetry-count]")).toBe("2");
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("defer-renewal");
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-label")).toBe(
          "Defer until contract renewal",
        );

        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop();
      }
    },
    30_000,
  );

  test(
    "eleven-option digit, Enter, and Escape sequences preserve DOM focus on the focused option at 390 and 1280 without refocusing",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const choicesJson = JSON.stringify(ELEVEN_CHOICES).replace(/</g, "\\u003c");
      const fixtureHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body><main id="host"></main><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const choices = ${choicesJson};
const picks = [];
const handle = mountAnswerPick(document.getElementById("host"), {
  choices,
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onPick(choice) {
    picks.push(choice);
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apFixture = { choices, picks, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      const server = startRepoFileServer(repoRoot, { "/__test-commit-on-enter": fixtureHtml });

      try {
        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          try {
            await page.goto(`${server.baseUrl}/__test-commit-on-enter`, { waitUntil: "load" });
            await page.waitForFunction(() => document.documentElement.dataset.ready === "1");

            const readFocus = () =>
              page.evaluate(() => {
                const active = document.activeElement;
                const fix = (
                  window as unknown as {
                    __apFixture: {
                      picks: Array<{ id: string; label: string }>;
                      handle: { getState: () => { recordState: { status: string; id?: string } } };
                    };
                  }
                ).__apFixture;
                const rs = fix.handle.getState().recordState;
                return {
                  isBody: active === document.body,
                  role: active?.getAttribute("role") ?? null,
                  choiceId: active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
                  ariaSelected: active?.getAttribute("aria-selected") ?? null,
                  commitTarget: document.querySelector<HTMLElement>("[data-ap-commit]")?.dataset.apTargetId ?? null,
                  noticeCount: document.querySelectorAll("[data-ap-digit-notice]").length,
                  pickCount: fix.picks.length,
                  status: rs.status,
                  recordedId: rs.id ?? null,
                };
              });

            await page.click('[data-ap-choice-id="opt-5"]');
            expect(await readFocus()).toEqual({
              isBody: false,
              role: "option",
              choiceId: "opt-5",
              ariaSelected: "true",
              commitTarget: "opt-5",
              noticeCount: 0,
              pickCount: 0,
              status: "idle",
              recordedId: null,
            });
            const beforeScrollY = await page.evaluate(() => window.scrollY);

            for (const seq of [
              ["1", "0", "Enter", "Escape"],
              ["1", "1", "Enter", "Escape"],
            ]) {
              for (const key of seq) {
                await page.keyboard.press(key);
                expect(await readFocus()).toEqual({
                  isBody: false,
                  role: "option",
                  choiceId: "opt-5",
                  ariaSelected: "true",
                  commitTarget: "opt-5",
                  noticeCount: key === "Escape" ? 0 : 1,
                  pickCount: 0,
                  status: "idle",
                  recordedId: null,
                });
                expect(await page.evaluate(() => window.scrollY)).toBe(beforeScrollY);
              }
            }

            // Once Escape clears ignored digits, Enter on the still-focused option submits under commitOnOptionEnter
            await page.keyboard.press("Enter");
            expect(await readFocus()).toEqual({
              isBody: true,
              role: null,
              choiceId: null,
              ariaSelected: null,
              commitTarget: null,
              noticeCount: 0,
              pickCount: 1,
              status: "recorded",
              recordedId: "opt-5",
            });

            // Host setChoices redraw replacing the focused choice must not focus the replacement
            await page.evaluate(() => {
              const fix = (
                window as unknown as {
                  __apFixture: {
                    handle: { setRecordState: (rs: { status: "idle" }) => void };
                  };
                }
              ).__apFixture;
              fix.handle.setRecordState({ status: "idle" });
            });
            await page.click('[data-ap-choice-id="opt-5"]');
            await page.evaluate(() => {
              const fix = (
                window as unknown as {
                  __apFixture: {
                    choices: Array<{ id: string; label: string }>;
                    handle: { setChoices: (choices: Array<{ id: string; label: string }>) => void };
                  };
                }
              ).__apFixture;
              fix.handle.setChoices(fix.choices.filter((c) => c.id !== "opt-5"));
            });
            expect(await readFocus()).toEqual({
              isBody: true,
              role: null,
              choiceId: null,
              ariaSelected: null,
              commitTarget: "opt-1",
              noticeCount: 0,
              pickCount: 1,
              status: "idle",
              recordedId: null,
            });

            expect(errors).toEqual([]);
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop();
      }
    },
    30_000,
  );

  test(
    "reentrant handle.setChoices during copy.ignoredDigitText shows current labels without restoring stale focus or committing a replacement",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const baseChoices: PickChoice[] = [
        { id: "slot-1", label: "North route 01" },
        { id: "slot-2", label: "North route 02" },
        { id: "slot-3", label: "North route 03" },
        { id: "slot-4", label: "North route 04" },
        { id: "slot-5", label: "Midday courier 05" },
        { id: "slot-6", label: "South route 06" },
        { id: "slot-7", label: "South route 07" },
        { id: "slot-8", label: "South route 08" },
        { id: "slot-9", label: "South route 09" },
        { id: "slot-10", label: "Evening freight 10" },
        { id: "slot-11", label: "Evening freight 11" },
      ];
      const removedChoices: PickChoice[] = baseChoices.filter((c) => c.id !== "slot-5");
      const relabeledChoices: PickChoice[] = baseChoices.map((c) =>
        c.id === "slot-5" ? { ...c, label: "Overnight rail 05" } : c,
      );

      const buildFixtureHtml = (initial: PickChoice[], updated: PickChoice[]) => {
        const initialJson = JSON.stringify(initial).replace(/</g, "\\u003c");
        const updatedJson = JSON.stringify(updated).replace(/</g, "\\u003c");
        return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body><main id="host"></main><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const initialChoices = ${initialJson};
const updatedChoices = ${updatedJson};
const host = document.getElementById("host");
const picks = [];
const pickEvents = [];
host.addEventListener("cc-pick", (ev) => {
  pickEvents.push(ev.detail);
});
let updatedOnce = false;
let handle = null;
handle = mountAnswerPick(host, {
  choices: initialChoices,
  commitOnOptionEnter: true,
  shortcutTarget: document,
  copy: {
    ignoredDigitText(digits, choiceCount) {
      if (!updatedOnce && handle) {
        updatedOnce = true;
        handle.setChoices(updatedChoices);
      }
      return "Ignored " + digits.join("") + " with " + choiceCount + " choices.";
    },
  },
  onPick(choice) {
    picks.push(choice);
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apReentrant = { picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      };

      const server = startRepoFileServer(repoRoot, {
        "/__test-reentrant-remove": buildFixtureHtml(baseChoices, removedChoices),
        "/__test-reentrant-relabel": buildFixtureHtml(baseChoices, relabeledChoices),
      });

      type ReentrantSnapshot = {
        visibleOptions: Array<{ id: string; label: string }>;
        activeFocus: {
          isBody: boolean;
          role: string | null;
          choiceId: string | null;
          choiceLabel: string | null;
        };
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        noticeCount: number;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        recordState: {
          status: string;
          id: string | null;
          label: string | null;
        };
      };

      const cases: Array<{ name: string; route: string; expected: Array<{ id: string; label: string }> }> = [
        {
          name: "focused-removal",
          route: "/__test-reentrant-remove",
          expected: removedChoices.map(({ id, label }) => ({ id, label })),
        },
        {
          name: "same-id-relabel",
          route: "/__test-reentrant-relabel",
          expected: relabeledChoices.map(({ id, label }) => ({ id, label })),
        },
      ];

      try {
        const results: Array<{
          name: string;
          expected: Array<{ id: string; label: string }>;
          beforeDigit: ReentrantSnapshot;
          afterDigit: ReentrantSnapshot;
          afterEscape: ReentrantSnapshot;
          afterEnter: ReentrantSnapshot;
          errors: string[];
        }> = [];

        for (const item of cases) {
          const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          try {
            await page.goto(`${server.baseUrl}${item.route}`, { waitUntil: "load" });
            await page.waitForFunction(() => document.documentElement.dataset.ready === "1");

            const readSnapshot = (): Promise<ReentrantSnapshot> =>
              page.evaluate(() => {
                const active = document.activeElement;
                const fix = (
                  window as unknown as {
                    __apReentrant: {
                      picks: Array<{ id: string; label: string }>;
                      pickEvents: Array<{ id: string; label: string }>;
                      handle: { getState: () => { recordState: { status: string; id?: string; label?: string } } };
                    };
                  }
                ).__apReentrant;
                const visibleOptions = Array.from(document.querySelectorAll<HTMLElement>("[data-ap-choice-id]"), (el) => ({
                  id: el.dataset.apChoiceId ?? "",
                  label: el.querySelector(".cc-ap-opt-label")?.textContent ?? "",
                }));
                const rs = fix.handle.getState().recordState;
                return {
                  visibleOptions,
                  activeFocus: {
                    isBody: active === document.body,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
                    choiceLabel:
                      active instanceof HTMLElement
                        ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                        : null,
                  },
                  commitTargetId: document.querySelector<HTMLElement>("[data-ap-commit]")?.dataset.apTargetId ?? null,
                  commitTargetLabel:
                    document.querySelector<HTMLElement>("[data-ap-commit]")?.dataset.apTargetLabel ?? null,
                  noticeCount: document.querySelectorAll("[data-ap-digit-notice]").length,
                  picks: fix.picks.slice(),
                  pickEvents: fix.pickEvents.slice(),
                  recordState: {
                    status: rs.status,
                    id: rs.id ?? null,
                    label: rs.label ?? null,
                  },
                };
              });

            await page.click('[data-ap-choice-id="slot-5"]');
            const beforeDigit = await readSnapshot();
            await page.keyboard.press("1");
            const afterDigit = await readSnapshot();
            await page.keyboard.press("Escape");
            const afterEscape = await readSnapshot();
            await page.keyboard.press("Enter");
            const afterEnter = await readSnapshot();

            results.push({
              name: item.name,
              expected: item.expected,
              beforeDigit,
              afterDigit,
              afterEscape,
              afterEnter,
              errors,
            });
          } finally {
            await context.close();
          }
        }

        for (const result of results) {
          console.log("[answer-pick reentrant]", JSON.stringify(result));
        }

        for (const result of results) {
          expect(result.errors).toEqual([]);
          expect(result.beforeDigit.activeFocus.choiceId).toBe("slot-5");
          expect(result.afterDigit.visibleOptions).toEqual(result.expected);
          expect(result.afterDigit.activeFocus.isBody).toBe(true);
          expect(result.afterDigit.activeFocus.choiceId).toBeNull();
          expect(result.afterEscape.visibleOptions).toEqual(result.expected);
          expect(result.afterEscape.activeFocus.isBody).toBe(true);
          expect(result.afterEscape.activeFocus.choiceId).toBeNull();
          expect(result.afterEnter.visibleOptions).toEqual(result.expected);
          expect(result.afterEnter.activeFocus.isBody).toBe(true);
          expect(result.afterEnter.activeFocus.choiceId).toBeNull();
          expect(result.afterEnter.picks).toEqual([]);
          expect(result.afterEnter.pickEvents).toEqual([]);
          expect(result.afterEnter.recordState.status).toBe("idle");
        }
      } finally {
        server.stop();
      }
    },
    30_000,
  );

  test(
    "gallery renders all three decisions cleanly without overflow at 390x844, 1024x768, and 1440x900 with key and touch interactions",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const server = startRepoFileServer(repoRoot);

      try {
        for (const vp of [
          { width: 390, height: 844 },
          { width: 1024, height: 768 },
          { width: 1440, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          await page.goto(`${server.baseUrl}/src/pieces/answer-pick/index.html`, { waitUntil: "load" });
          await page.waitForFunction(() => document.documentElement.dataset.galleryState === "ready");

          // Decision 1: 11 choices fresh load with nothing focused — 1,0,Enter and 1,1,Enter never record option 1
          for (const key of ["1", "0", "Enter", "1", "1", "Enter"]) {
            await page.keyboard.press(key);
          }
          expect(await page.textContent("[data-telemetry-count]")).toBe("0");
          expect(await page.textContent("[data-telemetry-status]")).toBe("idle");
          expect(await page.locator('[data-ap-state="recorded"]').count()).toBe(0);

          // Decision 1: 11 choices layout + touch target check
          const d1Layout = await page.evaluate(() => {
            const commit = document.querySelector<HTMLElement>("[data-ap-commit]")!.getBoundingClientRect();
            const tab = document.querySelector<HTMLElement>('[data-decision-tab="cutover"]')!.getBoundingClientRect();
            return {
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
              commitH: commit.height,
              tabH: tab.height,
            };
          });
          expect(d1Layout.scrollWidth).toBeLessThanOrEqual(d1Layout.innerWidth + 1);
          expect(d1Layout.commitH).toBeGreaterThanOrEqual(44);
          expect(d1Layout.tabH).toBeGreaterThanOrEqual(44);

          // Decision 2: 10 choices pre-recorded policy + threshold selector
          await page.click('[data-decision-tab="alerting"]');
          const d2Check = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            optionCount: document.querySelectorAll("[data-ap-choice-id]").length,
            focusHints: document.querySelectorAll("[data-ap-focus-hint]").length,
            recordedId: document.querySelector<HTMLElement>('[data-ap-state="recorded"]')?.dataset.apRecordedId,
            commitDisabled: document.querySelector<HTMLButtonElement>("[data-ap-commit]")?.disabled,
          }));
          expect(d2Check.scrollWidth).toBeLessThanOrEqual(d2Check.innerWidth + 1);
          expect(d2Check.optionCount).toBe(10);
          expect(d2Check.focusHints).toBe(0);
          expect(d2Check.recordedId).toBe("probe-two");
          expect(d2Check.commitDisabled).toBe(true);

          // Focus a different policy and confirm change
          await page.click('[data-ap-choice-id="two-region-quorum"]');
          expect(await page.isDisabled("[data-ap-commit]")).toBe(false);
          await page.click("[data-ap-commit]");
          expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("two-region-quorum");

          // Decision 3: 4 choices (<=9 focus-only digits + refusal simulation)
          await page.click('[data-decision-tab="rollout"]');
          await page.keyboard.press("3");
          expect(await page.textContent("[data-telemetry-count]")).toBe("0");
          expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("ship-next-train");

          // Caller refusal shows error without recorded checkmark, then instant confirm records it
          await page.click('[data-save-mode="refuse"]');
          await page.click("[data-ap-commit]");
          expect(await page.isVisible('[data-ap-state="error"]')).toBe(true);
          expect(await page.locator('[data-ap-state="recorded"]').count()).toBe(0);

          await page.click('[data-save-mode="instant"]');
          await page.click("[data-ap-commit]");
          expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("ship-next-train");

          const d3Overflow = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          }));
          expect(d3Overflow.scrollWidth).toBeLessThanOrEqual(d3Overflow.innerWidth + 1);
          expect(errors).toEqual([]);
          await context.close();
        }
      } finally {
        server.stop();
      }
    },
    45_000,
  );
});
