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
  getVisibleChoices,
  isChooserOpen,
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

  test("getVisibleChoices, isChooserOpen, and hasInspect reflect filter, recordState, and inspect precedence", () => {
    const base = createPickState({ choices: ELEVEN_CHOICES });
    expect(getVisibleChoices(base).map((c) => c.id)).toEqual(ELEVEN_CHOICES.map((c) => c.id));
    expect(isChooserOpen(base)).toBe(true);

    const filtered = reducePick(base, { type: "filter", query: "maintenance" }).state;
    expect(getVisibleChoices(filtered).map((c) => c.id)).toEqual(["opt-10"]);
    const byGroup = getVisibleChoices(filtered, (choice, q) => (choice.group ?? "").toLowerCase().includes(q));
    expect(byGroup.map((c) => c.id)).toEqual(["opt-9", "opt-10"]);

    const empty = reducePick(base, { type: "filter", query: "no-match" }).state;
    expect(getVisibleChoices(empty)).toEqual([]);

    const pending = createPickState({
      choices: ELEVEN_CHOICES,
      recordState: { status: "pending", id: "opt-1", label: "Dual-write with backfill" },
    });
    expect(isChooserOpen(pending)).toBe(true);

    const errored = createPickState({
      choices: ELEVEN_CHOICES,
      recordState: { status: "error", message: "Save failed" },
    });
    expect(isChooserOpen(errored)).toBe(true);

    const recordedClosed = createPickState({
      choices: ELEVEN_CHOICES,
      recordState: { status: "recorded", id: "opt-2", label: "Shadow-read then cut over" },
    });
    expect(isChooserOpen(recordedClosed)).toBe(false);

    const recordedOpen = createPickState({
      choices: ELEVEN_CHOICES,
      recordState: { status: "recorded", id: "opt-2", label: "Shadow-read then cut over" },
      openChooserWhenRecorded: true,
    });
    expect(isChooserOpen(recordedOpen)).toBe(true);

    const openedByChange = reducePick(recordedClosed, { type: "change" }).state;
    expect(isChooserOpen(openedByChange)).toBe(true);
    const closedByCancel = reducePick(openedByChange, { type: "cancelChange" }).state;
    expect(isChooserOpen(closedByCancel)).toBe(false);

    // hasInspect overrides commitOnOptionEnter on option Enter and stays silent when no choice is focused
    const inspectState = createPickState({
      choices: ELEVEN_CHOICES.slice(0, 3),
      focusedId: "opt-2",
      commitOnOptionEnter: true,
      hasInspect: true,
    });
    expect(inspectState.hasInspect).toBe(true);
    const inspectRes = reducePick(inspectState, { type: "key", key: "Enter", inInput: false, source: "option" });
    expect(inspectRes.effect).toEqual({ type: "inspect", choice: ELEVEN_CHOICES[1]! });
    expect(inspectRes.state.latchedChoiceId).toBeNull();

    const emptyInspect = reducePick(inspectState, { type: "filter", query: "no-match" }).state;
    expect(reducePick(emptyInspect, { type: "key", key: "Enter", inInput: false, source: "option" }).effect).toBeUndefined();

    const commitState = createPickState({
      choices: ELEVEN_CHOICES.slice(0, 3),
      focusedId: "opt-2",
      commitOnOptionEnter: true,
      hasInspect: false,
    });
    const commitRes = reducePick(commitState, { type: "key", key: "Enter", inInput: false, source: "option" });
    expect(commitRes.effect).toEqual({
      type: "pick",
      choice: { id: "opt-2", label: "Shadow-read then cut over" },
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
  }, 45_000);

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

        // Open Change via the advertised c shortcut, explore a replacement, then cancel with real Escape
        expect(await page.isVisible('[data-ap-action="change"]')).toBe(true);
        expect(await page.textContent('[data-ap-action="change"] kbd')).toBe("c");
        expect(await page.locator("[data-ap-list], [data-ap-commit]").count()).toBe(0);
        await page.keyboard.press("c");
        expect(await page.isVisible("[data-ap-list]")).toBe(true);
        expect(await page.isVisible("[data-ap-commit]")).toBe(true);
        expect(await page.isVisible('[data-ap-action="cancel-change"]')).toBe(true);
        expect(await page.locator('[data-ap-action="change"]').count()).toBe(0);
        expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("maintenance-window");
        expect(await page.isDisabled("[data-ap-commit]")).toBe(true);
        expect(
          await page.evaluate(() => document.activeElement?.getAttribute("data-ap-choice-id")),
        ).toBe("maintenance-window");
        expect(await page.textContent("[data-telemetry-count]")).toBe("1");
        expect(await page.textContent("[data-telemetry-status]")).toBe("recorded");
        await page.click('[data-ap-action="clear-filter"]');
        await page.click('[data-ap-choice-id="defer-renewal"]');
        expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("defer-renewal");
        expect(await page.inputValue("[data-ap-filter]")).toBe("");
        expect(await page.textContent("[data-telemetry-digits]")).toBe("0");
        expect(await page.textContent("[data-telemetry-count]")).toBe("1");
        await page.keyboard.press("Escape");
        expect(await page.locator("[data-ap-list], [data-ap-commit]").count()).toBe(0);
        expect(await page.isVisible('[data-ap-action="change"]')).toBe(true);
        expect(await page.isVisible('[data-ap-state="recorded"]')).toBe(true);
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("maintenance-window");
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-label")).toBe(
          "Scheduled maintenance window",
        );
        expect(await page.textContent('[data-ap-state="recorded"] .cc-ap-status-head')).toContain(
          "Scheduled maintenance window",
        );
        expect(await page.textContent("[data-telemetry-count]")).toBe("1");
        expect(await page.textContent("[data-telemetry-status]")).toBe("recorded");

        // Change and deliberately choose option 11 via pointer exploration + deliberate Pick tap
        await page.click('[data-ap-action="change"]');
        expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("maintenance-window");
        await page.click('[data-ap-choice-id="defer-renewal"]');
        expect(await page.textContent("[data-telemetry-count]")).toBe("1");
        await page.click("[data-ap-commit]");
        expect(await page.textContent("[data-telemetry-count]")).toBe("2");
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("defer-renewal");
        expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-label")).toBe(
          "Defer until contract renewal",
        );

        // Undo the recorded replacement via the advertised u key without recording another pick
        expect(await page.textContent("[data-telemetry-status]")).toBe("recorded");
        expect(await page.isVisible('[data-ap-action="undo"]')).toBe(true);
        expect(await page.textContent('[data-ap-action="undo"] kbd')).toBe("u");
        expect(await page.locator("[data-ap-list], [data-ap-commit]").count()).toBe(0);
        await page.keyboard.press("u");
        expect(await page.textContent("[data-telemetry-status]")).toBe("idle");
        expect(await page.textContent("[data-telemetry-count]")).toBe("2");
        expect(await page.locator('[data-ap-state="recorded"]').count()).toBe(0);
        expect(await page.locator('[data-ap-action="undo"]').count()).toBe(0);
        expect(await page.isVisible("[data-ap-list]")).toBe(true);
        expect(await page.isVisible("[data-ap-commit]")).toBe(true);
        expect(await page.locator("[data-ap-choice-id]").count()).toBe(11);
        expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("defer-renewal");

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
      const buildFocusFixtureHtml = (commitOnOptionEnter: boolean) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>
body{margin:0;padding:12px}
.spacer{height:1050px}
#host .cc-ap > div:nth-child(4){max-height:180px;overflow-y:auto}
</style>
</head><body><div class="spacer"></div><main id="host"></main><div class="spacer"></div><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const choices = ${choicesJson};
const picks = [];
const handle = mountAnswerPick(document.getElementById("host"), {
  choices,
  commitOnOptionEnter: ${commitOnOptionEnter ? "true" : "false"},
  shortcutTarget: document,
  onPick(choice) {
    picks.push(choice);
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apFixture = { choices, picks, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      const server = startRepoFileServer(repoRoot, {
        "/__test-commit-on-enter": buildFocusFixtureHtml(true),
        "/__test-no-commit-on-enter": buildFocusFixtureHtml(false),
      });

      type FocusSnapshot = {
        isBody: boolean;
        role: string | null;
        choiceId: string | null;
        choiceLabel: string | null;
        ariaSelected: string | null;
        commitTarget: string | null;
        commitTargetLabel: string | null;
        noticeCount: number;
        pickCount: number;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
      };
      type ScrollSnapshot = {
        windowY: number;
        containerTop: number;
      };

      try {
        const widthResults: Array<{
          width: number;
          afterClick: FocusSnapshot;
          beforeScroll: ScrollSnapshot & { maxContainerTop: number };
          commitSteps: Array<{ key: string; focus: FocusSnapshot; scroll: ScrollSnapshot }>;
          afterCommitEnter: FocusSnapshot;
          afterHostRedraw: FocusSnapshot;
          afterHostRedrawEnter: FocusSnapshot;
          afterHostRelabel: FocusSnapshot;
          afterHostRelabelEnter: FocusSnapshot;
          noCommitAfterClick: FocusSnapshot;
          noCommitBeforeScroll: ScrollSnapshot & { maxContainerTop: number };
          noCommitSteps: Array<{ key: string; noticeExpected: number; focus: FocusSnapshot; scroll: ScrollSnapshot }>;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          const errors: string[] = [];

          const attachErrorListeners = (p: Awaited<ReturnType<typeof context.newPage>>) => {
            p.on("pageerror", (err) => errors.push(err.message));
            p.on("console", (msg) => {
              if (msg.type() === "error") errors.push(msg.text());
            });
          };

          const readFocus = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<FocusSnapshot> =>
            p.evaluate(() => {
              const active = document.activeElement;
              const fix = (
                window as unknown as {
                  __apFixture: {
                    picks: Array<{ id: string; label: string }>;
                    handle: { getState: () => { recordState: { status: string; id?: string; label?: string } } };
                  };
                }
              ).__apFixture;
              const commitEl = document.querySelector<HTMLElement>("[data-ap-commit]");
              const rs = fix.handle.getState().recordState;
              return {
                isBody: active === document.body,
                role: active?.getAttribute("role") ?? null,
                choiceId: active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
                choiceLabel:
                  active instanceof HTMLElement && active.getAttribute("role") === "option"
                    ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                    : null,
                ariaSelected: active?.getAttribute("aria-selected") ?? null,
                commitTarget: commitEl?.dataset.apTargetId ?? null,
                commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                noticeCount: document.querySelectorAll("[data-ap-digit-notice]").length,
                pickCount: fix.picks.length,
                status: rs.status,
                recordedId: rs.id ?? null,
                recordedLabel: rs.label ?? null,
              };
            });

          const scrollAway = (
            p: Awaited<ReturnType<typeof context.newPage>>,
          ): Promise<ScrollSnapshot & { maxContainerTop: number }> =>
            p.evaluate(() => {
              const container = document.querySelector(".cc-ap-body")?.parentElement;
              if (!(container instanceof HTMLElement)) throw new Error("missing option scroll container");
              const maxContainerTop = container.scrollHeight - container.clientHeight;
              container.scrollTop = Math.floor(maxContainerTop * 0.85);
              window.scrollTo(0, 120);
              return {
                windowY: window.scrollY,
                containerTop: container.scrollTop,
                maxContainerTop,
              };
            });

          const readScroll = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<ScrollSnapshot> =>
            p.evaluate(() => {
              const container = document.querySelector(".cc-ap-body")?.parentElement;
              if (!(container instanceof HTMLElement)) throw new Error("missing option scroll container");
              return {
                windowY: window.scrollY,
                containerTop: container.scrollTop,
              };
            });

          try {
            const page = await context.newPage();
            attachErrorListeners(page);
            await page.goto(`${server.baseUrl}/__test-commit-on-enter`, { waitUntil: "load" });
            await page.waitForFunction(() => document.documentElement.dataset.ready === "1");

            await page.click('[data-ap-choice-id="opt-5"]');
            const afterClick = await readFocus(page);
            const beforeScroll = await scrollAway(page);

            const commitSteps: Array<{ key: string; focus: FocusSnapshot; scroll: ScrollSnapshot }> = [];
            for (const seq of [
              ["1", "0", "Enter", "Escape"],
              ["1", "1", "Enter", "Escape"],
            ]) {
              for (const key of seq) {
                await page.keyboard.press(key);
                commitSteps.push({
                  key,
                  focus: await readFocus(page),
                  scroll: await readScroll(page),
                });
              }
            }

            // Once Escape clears ignored digits, Enter on the still-focused option submits under commitOnOptionEnter
            await page.keyboard.press("Enter");
            const afterCommitEnter = await readFocus(page);

            // Ordinary host setChoices redraw removing the focused choice must drop focus so Enter does not commit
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
            const afterHostRedraw = await readFocus(page);
            await page.keyboard.press("Enter");
            const afterHostRedrawEnter = await readFocus(page);

            // Ordinary host setChoices same-ID relabel must also drop focus so Enter does not submit the relabeled choice
            await page.click('[data-ap-choice-id="opt-4"]');
            await page.evaluate(() => {
              const fix = (
                window as unknown as {
                  __apFixture: {
                    choices: Array<{ id: string; label: string }>;
                    handle: { setChoices: (choices: Array<{ id: string; label: string }>) => void };
                  };
                }
              ).__apFixture;
              fix.handle.setChoices(
                fix.choices
                  .filter((c) => c.id !== "opt-5")
                  .map((c) => (c.id === "opt-4" ? { ...c, label: "Updated dual index" } : c)),
              );
            });
            const afterHostRelabel = await readFocus(page);
            await page.keyboard.press("Enter");
            const afterHostRelabelEnter = await readFocus(page);
            await page.close();

            // Long list with commitOnOptionEnter: false keeps focus and scroll without committing on Enter even after Escape
            const noCommitPage = await context.newPage();
            attachErrorListeners(noCommitPage);
            await noCommitPage.goto(`${server.baseUrl}/__test-no-commit-on-enter`, { waitUntil: "load" });
            await noCommitPage.waitForFunction(() => document.documentElement.dataset.ready === "1");

            await noCommitPage.click('[data-ap-choice-id="opt-5"]');
            const noCommitAfterClick = await readFocus(noCommitPage);
            const noCommitBeforeScroll = await scrollAway(noCommitPage);

            const noCommitSteps: Array<{
              key: string;
              noticeExpected: number;
              focus: FocusSnapshot;
              scroll: ScrollSnapshot;
            }> = [];
            for (const step of [
              { key: "1", noticeExpected: 1 },
              { key: "0", noticeExpected: 1 },
              { key: "Enter", noticeExpected: 1 },
              { key: "Escape", noticeExpected: 0 },
              { key: "Enter", noticeExpected: 0 },
            ]) {
              await noCommitPage.keyboard.press(step.key);
              noCommitSteps.push({
                key: step.key,
                noticeExpected: step.noticeExpected,
                focus: await readFocus(noCommitPage),
                scroll: await readScroll(noCommitPage),
              });
            }
            await noCommitPage.close();

            widthResults.push({
              width: vp.width,
              afterClick,
              beforeScroll,
              commitSteps,
              afterCommitEnter,
              afterHostRedraw,
              afterHostRedrawEnter,
              afterHostRelabel,
              afterHostRelabelEnter,
              noCommitAfterClick,
              noCommitBeforeScroll,
              noCommitSteps,
              errors,
            });
          } finally {
            await context.close();
          }
        }

        const expectedFocusOpt5: FocusSnapshot = {
          isBody: false,
          role: "option",
          choiceId: "opt-5",
          choiceLabel: "Read-through edge proxy",
          ariaSelected: "true",
          commitTarget: "opt-5",
          commitTargetLabel: "Read-through edge proxy",
          noticeCount: 0,
          pickCount: 0,
          status: "idle",
          recordedId: null,
          recordedLabel: null,
        };
        const expectedAfterHostRedraw: FocusSnapshot = {
          isBody: true,
          role: null,
          choiceId: null,
          choiceLabel: null,
          ariaSelected: null,
          commitTarget: "opt-1",
          commitTargetLabel: "Dual-write with backfill",
          noticeCount: 0,
          pickCount: 1,
          status: "idle",
          recordedId: null,
          recordedLabel: null,
        };
        const expectedAfterHostRelabel: FocusSnapshot = {
          isBody: true,
          role: null,
          choiceId: null,
          choiceLabel: null,
          ariaSelected: null,
          commitTarget: "opt-4",
          commitTargetLabel: "Updated dual index",
          noticeCount: 0,
          pickCount: 1,
          status: "idle",
          recordedId: null,
          recordedLabel: null,
        };

        const commitKeys = ["1", "0", "Enter", "Escape", "1", "1", "Enter", "Escape"];
        const noCommitKeySpecs = [
          { key: "1", noticeExpected: 1 },
          { key: "0", noticeExpected: 1 },
          { key: "Enter", noticeExpected: 1 },
          { key: "Escape", noticeExpected: 0 },
          { key: "Enter", noticeExpected: 0 },
        ];

        expect(widthResults.map((r) => r.width)).toEqual([390, 1280]);
        expect(
          widthResults.map((r) => ({
            width: r.width,
            errors: r.errors,
            scrollPositive: {
              windowY: r.beforeScroll.windowY > 0,
              maxContainerTop: r.beforeScroll.maxContainerTop > 0,
              containerTop: r.beforeScroll.containerTop > 0,
              noCommitWindowY: r.noCommitBeforeScroll.windowY > 0,
              noCommitMaxContainerTop: r.noCommitBeforeScroll.maxContainerTop > 0,
              noCommitContainerTop: r.noCommitBeforeScroll.containerTop > 0,
            },
            afterClick: r.afterClick,
            commitSteps: r.commitSteps,
            afterCommitEnter: r.afterCommitEnter,
            afterHostRedraw: r.afterHostRedraw,
            afterHostRedrawEnter: r.afterHostRedrawEnter,
            afterHostRelabel: r.afterHostRelabel,
            afterHostRelabelEnter: r.afterHostRelabelEnter,
            noCommitAfterClick: r.noCommitAfterClick,
            noCommitSteps: r.noCommitSteps,
          })),
        ).toEqual(
          widthResults.map((r) => ({
            width: r.width,
            errors: [],
            scrollPositive: {
              windowY: true,
              maxContainerTop: true,
              containerTop: true,
              noCommitWindowY: true,
              noCommitMaxContainerTop: true,
              noCommitContainerTop: true,
            },
            afterClick: expectedFocusOpt5,
            commitSteps: commitKeys.map((key) => ({
              key,
              focus: {
                ...expectedFocusOpt5,
                noticeCount: key === "Escape" ? 0 : 1,
              },
              scroll: {
                windowY: r.beforeScroll.windowY,
                containerTop: r.beforeScroll.containerTop,
              },
            })),
            afterCommitEnter: {
              isBody: true,
              role: null,
              choiceId: null,
              choiceLabel: null,
              ariaSelected: null,
              commitTarget: null,
              commitTargetLabel: null,
              noticeCount: 0,
              pickCount: 1,
              status: "recorded",
              recordedId: "opt-5",
              recordedLabel: "Read-through edge proxy",
            },
            afterHostRedraw: expectedAfterHostRedraw,
            afterHostRedrawEnter: expectedAfterHostRedraw,
            afterHostRelabel: expectedAfterHostRelabel,
            afterHostRelabelEnter: expectedAfterHostRelabel,
            noCommitAfterClick: expectedFocusOpt5,
            noCommitSteps: noCommitKeySpecs.map((step) => ({
              key: step.key,
              noticeExpected: step.noticeExpected,
              focus: {
                ...expectedFocusOpt5,
                noticeCount: step.noticeExpected,
              },
              scroll: {
                windowY: r.noCommitBeforeScroll.windowY,
                containerTop: r.noCommitBeforeScroll.containerTop,
              },
            })),
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "reentrant handle.setChoices during copy callbacks shows current labels without stale focus, duplicate bars, or wrong commits at 390 and 1280",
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
      const baseExpected = baseChoices.map(({ id, label }) => ({ id, label }));
      const removedChoices: PickChoice[] = baseChoices.filter((c) => c.id !== "slot-5");
      const relabeledChoices: PickChoice[] = baseChoices.map((c) =>
        c.id === "slot-5" ? { ...c, label: "Overnight rail 05" } : c,
      );

      type ReentrantTrigger = "ignoredDigitText" | "countText" | "focusHintNote" | "barTargetText" | "pickButtonText";

      const buildFixtureHtml = (initial: PickChoice[], updated: PickChoice[], trigger: ReentrantTrigger) => {
        const initialJson = JSON.stringify(initial).replace(/</g, "\\u003c");
        const updatedJson = JSON.stringify(updated).replace(/</g, "\\u003c");
        const copyOverride =
          trigger === "ignoredDigitText"
            ? `ignoredDigitText(digits, choiceCount) {
      if (!updatedOnce && handle) {
        updatedOnce = true;
        handle.setChoices(updatedChoices);
      }
      return "Ignored " + digits.join("") + " with " + choiceCount + " choices.";
    }`
            : trigger === "countText"
              ? `countText(shown, total) {
      if (!updatedOnce && handle && handle.getState().ignoredDigits.length > 0) {
        updatedOnce = true;
        handle.setChoices(updatedChoices);
      }
      return shown + " of " + total;
    }`
              : trigger === "focusHintNote"
                ? `focusHintNote(choiceCount, digitFocusAllowed) {
      if (!updatedOnce && handle && handle.getState().ignoredDigits.length > 0) {
        updatedOnce = true;
        handle.setChoices(updatedChoices);
      }
      return digitFocusAllowed
        ? "Arrow keys or 1-" + choiceCount + " focus only; activate the labeled Pick button to choose."
        : choiceCount + " choices: no digit shortcuts. Use arrow keys, filter, or tap a choice, then activate the labeled Pick button.";
    }`
                : trigger === "barTargetText"
                  ? `barTargetText(choice) {
      if (!updatedOnce && handle && handle.getState().ignoredDigits.length > 0) {
        updatedOnce = true;
        handle.setChoices(updatedChoices);
      }
      return "Focused: " + choice.label;
    }`
                  : `pickButtonText(choice, recordState) {
      if (!updatedOnce && handle && handle.getState().ignoredDigits.length > 0) {
        updatedOnce = true;
        handle.setChoices(updatedChoices);
      }
      return recordState.status === "recorded" ? 'Change to "' + choice.label + '"' : 'Pick "' + choice.label + '"';
    }`;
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
    ${copyOverride},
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
        "/__test-reentrant-notice-remove": buildFixtureHtml(baseChoices, removedChoices, "ignoredDigitText"),
        "/__test-reentrant-notice-relabel": buildFixtureHtml(baseChoices, relabeledChoices, "ignoredDigitText"),
        "/__test-reentrant-count-remove": buildFixtureHtml(baseChoices, removedChoices, "countText"),
        "/__test-reentrant-count-relabel": buildFixtureHtml(baseChoices, relabeledChoices, "countText"),
        "/__test-reentrant-hint-remove": buildFixtureHtml(baseChoices, removedChoices, "focusHintNote"),
        "/__test-reentrant-hint-relabel": buildFixtureHtml(baseChoices, relabeledChoices, "focusHintNote"),
        "/__test-reentrant-bar-target-remove": buildFixtureHtml(baseChoices, removedChoices, "barTargetText"),
        "/__test-reentrant-bar-pick-relabel": buildFixtureHtml(baseChoices, relabeledChoices, "pickButtonText"),
      });

      type ReentrantSnapshot = {
        visibleOptions: Array<{ id: string; label: string }>;
        activeFocus: {
          isBody: boolean;
          role: string | null;
          choiceId: string | null;
          choiceLabel: string | null;
        };
        barCount: number;
        commitButtons: Array<{
          targetId: string | null;
          targetLabel: string | null;
          text: string;
        }>;
        barTargetTexts: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        countText: string | null;
        hintNoteText: string | null;
        noticeCount: number;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        recordState: {
          status: string;
          id: string | null;
          label: string | null;
        };
      };

      const cases: Array<{
        name: string;
        route: string;
        expected: Array<{ id: string; label: string }>;
        expectedTarget: { id: string; label: string };
      }> = [
        {
          name: "ignoredDigitText:focused-removal",
          route: "/__test-reentrant-notice-remove",
          expected: removedChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-1", label: "North route 01" },
        },
        {
          name: "ignoredDigitText:same-id-relabel",
          route: "/__test-reentrant-notice-relabel",
          expected: relabeledChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-5", label: "Overnight rail 05" },
        },
        {
          name: "countText:focused-removal",
          route: "/__test-reentrant-count-remove",
          expected: removedChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-1", label: "North route 01" },
        },
        {
          name: "countText:same-id-relabel",
          route: "/__test-reentrant-count-relabel",
          expected: relabeledChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-5", label: "Overnight rail 05" },
        },
        {
          name: "focusHintNote:focused-removal",
          route: "/__test-reentrant-hint-remove",
          expected: removedChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-1", label: "North route 01" },
        },
        {
          name: "focusHintNote:same-id-relabel",
          route: "/__test-reentrant-hint-relabel",
          expected: relabeledChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-5", label: "Overnight rail 05" },
        },
        {
          name: "barTargetText:focused-removal",
          route: "/__test-reentrant-bar-target-remove",
          expected: removedChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-1", label: "North route 01" },
        },
        {
          name: "pickButtonText:same-id-relabel",
          route: "/__test-reentrant-bar-pick-relabel",
          expected: relabeledChoices.map(({ id, label }) => ({ id, label })),
          expectedTarget: { id: "slot-5", label: "Overnight rail 05" },
        },
      ];

      try {
        const results: Array<{
          width: number;
          name: string;
          expected: Array<{ id: string; label: string }>;
          expectedTarget: { id: string; label: string };
          beforeDigit: ReentrantSnapshot;
          afterDigit: ReentrantSnapshot;
          afterEscape: ReentrantSnapshot;
          afterEnter: ReentrantSnapshot;
          afterPickClick: ReentrantSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            for (const item of cases) {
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
                    const commitButtons = Array.from(document.querySelectorAll<HTMLElement>("[data-ap-commit]"), (btn) => ({
                      targetId: btn.dataset.apTargetId ?? null,
                      targetLabel: btn.dataset.apTargetLabel ?? null,
                      text: (btn.textContent ?? "").trim(),
                    }));
                    const barTargetTexts = Array.from(
                      document.querySelectorAll<HTMLElement>(".cc-ap-bar-target"),
                      (el) => el.textContent ?? "",
                    );
                    const rs = fix.handle.getState().recordState;
                    return {
                      visibleOptions,
                      activeFocus: {
                        isBody: active === document.body,
                        role: active?.getAttribute("role") ?? null,
                        choiceId: active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
                        choiceLabel:
                          active instanceof HTMLElement && active.getAttribute("role") === "option"
                            ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                            : null,
                      },
                      barCount: document.querySelectorAll("[data-ap-bar]").length,
                      commitButtons,
                      barTargetTexts,
                      commitTargetId: document.querySelector<HTMLElement>("[data-ap-commit]")?.dataset.apTargetId ?? null,
                      commitTargetLabel:
                        document.querySelector<HTMLElement>("[data-ap-commit]")?.dataset.apTargetLabel ?? null,
                      countText: document.querySelector<HTMLElement>("[data-ap-count]")?.textContent ?? null,
                      hintNoteText: document.querySelector<HTMLElement>(".cc-ap-hint-note")?.textContent ?? null,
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
                await page.locator("[data-ap-commit]").click();
                const afterPickClick = await readSnapshot();

                results.push({
                  width: vp.width,
                  name: item.name,
                  expected: item.expected,
                  expectedTarget: item.expectedTarget,
                  beforeDigit,
                  afterDigit,
                  afterEscape,
                  afterEnter,
                  afterPickClick,
                  errors,
                });
              } finally {
                await page.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const result of results) {
          console.log("[answer-pick reentrant]", JSON.stringify(result));
        }

        const expectedBefore: ReentrantSnapshot = {
          visibleOptions: baseExpected,
          activeFocus: {
            isBody: false,
            role: "option",
            choiceId: "slot-5",
            choiceLabel: "Midday courier 05",
          },
          barCount: 1,
          commitButtons: [
            {
              targetId: "slot-5",
              targetLabel: "Midday courier 05",
              text: 'Pick "Midday courier 05"Enter',
            },
          ],
          barTargetTexts: ["Focused: Midday courier 05"],
          commitTargetId: "slot-5",
          commitTargetLabel: "Midday courier 05",
          countText: "11 of 11",
          hintNoteText:
            "11 choices: no digit shortcuts. Use arrow keys, filter, or tap a choice, then activate the labeled Pick button.",
          noticeCount: 0,
          picks: [],
          pickEvents: [],
          recordState: {
            status: "idle",
            id: null,
            label: null,
          },
        };

        expect(results.length).toBe(cases.length * 2);
        expect(
          results.map((result) => ({
            width: result.width,
            name: result.name,
            errors: result.errors,
            beforeDigit: result.beforeDigit,
            afterDigit: result.afterDigit,
            afterEscape: result.afterEscape,
            afterEnter: result.afterEnter,
            afterPickClick: result.afterPickClick,
          })),
        ).toEqual(
          results.map((result) => {
            const expectedAfter: ReentrantSnapshot = {
              visibleOptions: result.expected,
              activeFocus: {
                isBody: true,
                role: null,
                choiceId: null,
                choiceLabel: null,
              },
              barCount: 1,
              commitButtons: [
                {
                  targetId: result.expectedTarget.id,
                  targetLabel: result.expectedTarget.label,
                  text: `Pick "${result.expectedTarget.label}"Enter`,
                },
              ],
              barTargetTexts: [`Focused: ${result.expectedTarget.label}`],
              commitTargetId: result.expectedTarget.id,
              commitTargetLabel: result.expectedTarget.label,
              countText: `${result.expected.length} of ${result.expected.length}`,
              hintNoteText: `${result.expected.length} choices: no digit shortcuts. Use arrow keys, filter, or tap a choice, then activate the labeled Pick button.`,
              noticeCount: 0,
              picks: [],
              pickEvents: [],
              recordState: {
                status: "idle",
                id: null,
                label: null,
              },
            };
            const expectedAfterPick: ReentrantSnapshot = {
              visibleOptions: [],
              activeFocus: {
                isBody: true,
                role: null,
                choiceId: null,
                choiceLabel: null,
              },
              barCount: 0,
              commitButtons: [],
              barTargetTexts: [],
              commitTargetId: null,
              commitTargetLabel: null,
              countText: `${result.expected.length} of ${result.expected.length}`,
              hintNoteText: `${result.expected.length} choices: no digit shortcuts. Use arrow keys, filter, or tap a choice, then activate the labeled Pick button.`,
              noticeCount: 0,
              picks: [result.expectedTarget],
              pickEvents: [result.expectedTarget],
              recordState: {
                status: "recorded",
                id: result.expectedTarget.id,
                label: result.expectedTarget.label,
              },
            };
            return {
              width: result.width,
              name: result.name,
              errors: [],
              beforeDigit: expectedBefore,
              afterDigit: expectedAfter,
              afterEscape: expectedAfter,
              afterEnter: expectedAfter,
              afterPickClick: expectedAfterPick,
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "plain option Space is cancelled without scrolling or picking under a contenteditable=true ancestor and a contenteditable=false island inside it at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const fourCanalChoices: readonly [PickChoice, PickChoice, PickChoice, PickChoice] = [
        { id: "lock-1", label: "North lock gate" },
        { id: "lock-2", label: "Mill basin gate" },
        { id: "lock-3", label: "Stone weir gate" },
        { id: "lock-4", label: "South quay gate" },
      ];
      const [, secondChoice] = fourCanalChoices;
      const choicesJson = JSON.stringify(fourCanalChoices).replace(/</g, "\\u003c");

      const buildEditableAncestorHtml = (withFalseIsland: boolean) => {
        const wrapperHtml = withFalseIsland
          ? `<div id="editable-ancestor" contenteditable="true"><div id="noneditable-island" contenteditable="false"><main id="host"></main></div></div>`
          : `<div id="editable-ancestor" contenteditable="true"><main id="host"></main></div>`;
        return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}.spacer{height:1800px}</style>
</head><body>${wrapperHtml}<div class="spacer"></div><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const picks = [];
const pickEvents = [];
const focusEvents = [];
const keyEvents = [];
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(secondChoice.id)},
  digitFocus: true,
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onFocus(choice) { focusEvents.push({ id: choice.id, label: choice.label }); },
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.addEventListener("keydown", (ev) => {
  const target = ev.target instanceof HTMLElement ? ev.target : null;
  keyEvents.push({
    key: ev.key,
    code: ev.code,
    defaultPrevented: ev.defaultPrevented,
    targetRole: target ? target.getAttribute("role") : null,
    targetChoiceId: target ? (target.dataset.apChoiceId ?? null) : null,
  });
});
window.__apEditableAncestor = { picks, pickEvents, focusEvents, keyEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      };

      const server = startRepoFileServer(repoRoot, {
        "/__test-editable-ancestor-true": buildEditableAncestorHtml(false),
        "/__test-editable-ancestor-island": buildEditableAncestorHtml(true),
      });

      type KeyRecord = {
        key: string;
        code: string;
        defaultPrevented: boolean;
        targetRole: string | null;
        targetChoiceId: string | null;
      };

      type EditableAncestorSnapshot = {
        ancestorEditableAttr: string | null;
        islandEditableAttr: string | null;
        isBody: boolean;
        activeInOwnRoot: boolean;
        activeUnderTrueAncestor: boolean;
        activeIsContentEditable: boolean;
        activeRole: string | null;
        activeChoiceId: string | null;
        activeChoiceLabel: string | null;
        activeAriaSelected: string | null;
        selectedOptionIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        windowY: number;
        remainingScrollY: number;
        noticeCount: number;
        focusEvents: Array<{ id: string; label: string }>;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
        keyEvents: KeyRecord[];
      };

      const variants = [
        { name: "contenteditable-true-ancestor", route: "/__test-editable-ancestor-true", withFalseIsland: false },
        { name: "contenteditable-false-island", route: "/__test-editable-ancestor-island", withFalseIsland: true },
      ] as const;

      try {
        const rows: Array<{
          width: number;
          variant: string;
          withFalseIsland: boolean;
          canScrollDown: boolean;
          spaceScrollDelta: number;
          beforeSpace: EditableAncestorSnapshot;
          afterSpace: EditableAncestorSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            for (const variant of variants) {
              const page = await context.newPage();
              const errors: string[] = [];
              page.on("pageerror", (err) => errors.push(err.message));
              page.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
              });

              const readSnapshot = (): Promise<EditableAncestorSnapshot> =>
                page.evaluate(() => {
                  const host = document.getElementById("host");
                  const ancestor = document.getElementById("editable-ancestor");
                  const island = document.getElementById("noneditable-island");
                  const pickerRoot = host?.querySelector<HTMLElement>('[data-cc-answer-pick="1"]') ?? null;
                  const active = document.activeElement;
                  const activeOption =
                    active instanceof HTMLElement && active.getAttribute("role") === "option" ? active : null;
                  const commitEl = host?.querySelector<HTMLElement>("[data-ap-commit]") ?? null;
                  const fix = (
                    window as unknown as {
                      __apEditableAncestor: {
                        picks: Array<{ id: string; label: string }>;
                        pickEvents: Array<{ id: string; label: string }>;
                        focusEvents: Array<{ id: string; label: string }>;
                        keyEvents: KeyRecord[];
                        handle: {
                          getState: () => {
                            recordState: { status: string; id?: string; label?: string };
                          };
                        };
                      };
                    }
                  ).__apEditableAncestor;
                  const rs = fix.handle.getState().recordState;
                  const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                  return {
                    ancestorEditableAttr: ancestor?.getAttribute("contenteditable") ?? null,
                    islandEditableAttr: island?.getAttribute("contenteditable") ?? null,
                    isBody: active === document.body,
                    activeInOwnRoot: Boolean(pickerRoot && active instanceof Node && pickerRoot.contains(active)),
                    activeUnderTrueAncestor: Boolean(
                      ancestor && active instanceof Element && active.closest("[contenteditable='true']") === ancestor,
                    ),
                    activeIsContentEditable: active instanceof HTMLElement ? active.isContentEditable : false,
                    activeRole: active?.getAttribute("role") ?? null,
                    activeChoiceId: activeOption ? (activeOption.dataset.apChoiceId ?? null) : null,
                    activeChoiceLabel: activeOption
                      ? (activeOption.querySelector(".cc-ap-opt-label")?.textContent ??
                        activeOption.dataset.apChoiceLabel ??
                        null)
                      : null,
                    activeAriaSelected: activeOption ? (activeOption.getAttribute("aria-selected") ?? null) : null,
                    selectedOptionIds: host
                      ? Array.from(
                          host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'),
                          (el) => el.dataset.apChoiceId ?? "",
                        )
                      : [],
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    windowY: Math.round(window.scrollY),
                    remainingScrollY: Math.round(maxScrollY - window.scrollY),
                    noticeCount: host ? host.querySelectorAll("[data-ap-digit-notice]").length : 0,
                    focusEvents: fix.focusEvents.slice(),
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                    status: rs.status,
                    recordedId: rs.id ?? null,
                    recordedLabel: rs.label ?? null,
                    keyEvents: fix.keyEvents.slice(),
                  };
                });

              try {
                await page.goto(`${server.baseUrl}${variant.route}`, { waitUntil: "load" });
                await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
                await page.click(`[data-ap-choice-id="${secondChoice.id}"]`);
                const beforeSpace = await readSnapshot();
                await page.keyboard.press("Space");
                await page.evaluate(
                  () =>
                    new Promise<void>((resolveFrame) => {
                      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolveFrame, 100)));
                    }),
                );
                const afterSpace = await readSnapshot();
                rows.push({
                  width: vp.width,
                  variant: variant.name,
                  withFalseIsland: variant.withFalseIsland,
                  canScrollDown: beforeSpace.remainingScrollY > 200,
                  spaceScrollDelta: afterSpace.windowY - beforeSpace.windowY,
                  beforeSpace,
                  afterSpace,
                  errors,
                });
              } finally {
                await page.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick editable-ancestor]", JSON.stringify(row));
        }

        const stripScroll = ({
          windowY: _windowY,
          remainingScrollY: _remainingScrollY,
          ...rest
        }: EditableAncestorSnapshot) => rest;

        const expectedFocusedOption = (withFalseIsland: boolean, keyEvents: KeyRecord[]) => ({
          ancestorEditableAttr: "true",
          islandEditableAttr: withFalseIsland ? "false" : null,
          isBody: false,
          activeInOwnRoot: true,
          activeUnderTrueAncestor: true,
          activeIsContentEditable: !withFalseIsland,
          activeRole: "option",
          activeChoiceId: secondChoice.id,
          activeChoiceLabel: secondChoice.label,
          activeAriaSelected: "true",
          selectedOptionIds: [secondChoice.id],
          commitTargetId: secondChoice.id,
          commitTargetLabel: secondChoice.label,
          noticeCount: 0,
          focusEvents: [],
          picks: [],
          pickEvents: [],
          status: "idle",
          recordedId: null,
          recordedLabel: null,
          keyEvents,
        });

        expect(rows.length).toBe(variants.length * 2);
        expect(
          rows.map((r) => ({
            width: r.width,
            variant: r.variant,
            errors: r.errors,
            canScrollDown: r.canScrollDown,
            spaceScrollDelta: r.spaceScrollDelta,
            beforeSpace: stripScroll(r.beforeSpace),
            afterSpace: stripScroll(r.afterSpace),
          })),
        ).toEqual(
          rows.map((r) => ({
            width: r.width,
            variant: r.variant,
            errors: [],
            canScrollDown: true,
            spaceScrollDelta: 0,
            beforeSpace: expectedFocusedOption(r.withFalseIsland, []),
            afterSpace: expectedFocusedOption(r.withFalseIsland, [
              {
                key: " ",
                code: "Space",
                defaultPrevented: true,
                targetRole: "option",
                targetChoiceId: secondChoice.id,
              },
            ]),
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "picker wrapped in an arbitrary non-mounted element with data-cc-answer-pick=1 still handles digit 3 focus and opt-in Enter pick at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const fourCanalChoices: readonly [PickChoice, PickChoice, PickChoice, PickChoice] = [
        { id: "lock-1", label: "North lock gate" },
        { id: "lock-2", label: "Mill basin gate" },
        { id: "lock-3", label: "Stone weir gate" },
        { id: "lock-4", label: "South quay gate" },
      ];
      const [firstChoice, , thirdChoice] = fourCanalChoices;
      const choicesJson = JSON.stringify(fourCanalChoices).replace(/</g, "\\u003c");

      const outerMarkerHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body>
<div id="outer-marker" data-cc-answer-pick="1">
  <main id="host"></main>
</div>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const picks = [];
const pickEvents = [];
const focusEvents = [];
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(firstChoice.id)},
  digitFocus: true,
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onFocus(choice) { focusEvents.push({ id: choice.id, label: choice.label }); },
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apOuterMarker = { picks, pickEvents, focusEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-outer-marker": outerMarkerHtml,
      });

      type OuterMarkerSnapshot = {
        wrapperHasMarker: boolean;
        wrapperOutsidePickerRoot: boolean;
        isBody: boolean;
        activeInOwnRoot: boolean;
        activeRole: string | null;
        activeChoiceId: string | null;
        activeChoiceLabel: string | null;
        activeAriaSelected: string | null;
        selectedOptionIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        noticeCount: number;
        focusEvents: Array<{ id: string; label: string }>;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
      };

      try {
        const rows: Array<{
          width: number;
          beforeDigit: OuterMarkerSnapshot;
          afterDigit3: OuterMarkerSnapshot;
          afterEnter: OuterMarkerSnapshot;
          errors: string[];
        }> = [];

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

          const readSnapshot = (): Promise<OuterMarkerSnapshot> =>
            page.evaluate(() => {
              const wrapper = document.getElementById("outer-marker");
              const host = document.getElementById("host");
              const pickerRoot = host?.querySelector<HTMLElement>('[data-cc-answer-pick="1"]') ?? null;
              const active = document.activeElement;
              const activeOption =
                active instanceof HTMLElement && active.getAttribute("role") === "option" ? active : null;
              const commitEl = host?.querySelector<HTMLElement>("[data-ap-commit]") ?? null;
              const fix = (
                window as unknown as {
                  __apOuterMarker: {
                    picks: Array<{ id: string; label: string }>;
                    pickEvents: Array<{ id: string; label: string }>;
                    focusEvents: Array<{ id: string; label: string }>;
                    handle: {
                      getState: () => {
                        recordState: { status: string; id?: string; label?: string };
                      };
                    };
                  };
                }
              ).__apOuterMarker;
              const rs = fix.handle.getState().recordState;
              return {
                wrapperHasMarker: wrapper?.getAttribute("data-cc-answer-pick") === "1",
                wrapperOutsidePickerRoot: Boolean(
                  wrapper &&
                    pickerRoot &&
                    wrapper !== pickerRoot &&
                    !pickerRoot.contains(wrapper) &&
                    wrapper.contains(pickerRoot),
                ),
                isBody: active === document.body,
                activeInOwnRoot: Boolean(pickerRoot && active instanceof Node && pickerRoot.contains(active)),
                activeRole: active?.getAttribute("role") ?? null,
                activeChoiceId: activeOption ? (activeOption.dataset.apChoiceId ?? null) : null,
                activeChoiceLabel: activeOption
                  ? (activeOption.querySelector(".cc-ap-opt-label")?.textContent ??
                    activeOption.dataset.apChoiceLabel ??
                    null)
                  : null,
                activeAriaSelected: activeOption ? (activeOption.getAttribute("aria-selected") ?? null) : null,
                selectedOptionIds: host
                  ? Array.from(
                      host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'),
                      (el) => el.dataset.apChoiceId ?? "",
                    )
                  : [],
                commitTargetId: commitEl?.dataset.apTargetId ?? null,
                commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                noticeCount: host ? host.querySelectorAll("[data-ap-digit-notice]").length : 0,
                focusEvents: fix.focusEvents.slice(),
                picks: fix.picks.slice(),
                pickEvents: fix.pickEvents.slice(),
                status: rs.status,
                recordedId: rs.id ?? null,
                recordedLabel: rs.label ?? null,
              };
            });

          try {
            await page.goto(`${server.baseUrl}/__test-outer-marker`, { waitUntil: "load" });
            await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
            await page.click(`[data-ap-choice-id="${firstChoice.id}"]`);
            const beforeDigit = await readSnapshot();
            await page.keyboard.press("3");
            const afterDigit3 = await readSnapshot();
            await page.keyboard.press("Enter");
            const afterEnter = await readSnapshot();
            rows.push({
              width: vp.width,
              beforeDigit,
              afterDigit3,
              afterEnter,
              errors,
            });
          } finally {
            await page.close();
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick outer-marker]", JSON.stringify(row));
        }

        const expectedIdleFocused = (
          choice: PickChoice,
          focusEvents: Array<{ id: string; label: string }>,
        ): OuterMarkerSnapshot => ({
          wrapperHasMarker: true,
          wrapperOutsidePickerRoot: true,
          isBody: false,
          activeInOwnRoot: true,
          activeRole: "option",
          activeChoiceId: choice.id,
          activeChoiceLabel: choice.label,
          activeAriaSelected: "true",
          selectedOptionIds: [choice.id],
          commitTargetId: choice.id,
          commitTargetLabel: choice.label,
          noticeCount: 0,
          focusEvents,
          picks: [],
          pickEvents: [],
          status: "idle",
          recordedId: null,
          recordedLabel: null,
        });

        const thirdChoiceRecord = { id: thirdChoice.id, label: thirdChoice.label };
        expect(rows.length).toBe(2);
        expect(
          rows.map((r) => ({
            width: r.width,
            errors: r.errors,
            beforeDigit: r.beforeDigit,
            afterDigit3: r.afterDigit3,
            afterEnter: {
              wrapperHasMarker: r.afterEnter.wrapperHasMarker,
              wrapperOutsidePickerRoot: r.afterEnter.wrapperOutsidePickerRoot,
              noticeCount: r.afterEnter.noticeCount,
              focusEvents: r.afterEnter.focusEvents,
              picks: r.afterEnter.picks,
              pickEvents: r.afterEnter.pickEvents,
              status: r.afterEnter.status,
              recordedId: r.afterEnter.recordedId,
              recordedLabel: r.afterEnter.recordedLabel,
            },
          })),
        ).toEqual(
          [390, 1280].map((width) => ({
            width,
            errors: [],
            beforeDigit: expectedIdleFocused(firstChoice, []),
            afterDigit3: expectedIdleFocused(thirdChoice, [thirdChoiceRecord]),
            afterEnter: {
              wrapperHasMarker: true,
              wrapperOutsidePickerRoot: true,
              noticeCount: 0,
              focusEvents: [thirdChoiceRecord],
              picks: [thirdChoiceRecord],
              pickEvents: [thirdChoiceRecord],
              status: "recorded",
              recordedId: thirdChoice.id,
              recordedLabel: thirdChoice.label,
            },
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "gallery renders all three decisions cleanly without overflow at 390x844, 1024x768, and 1440x900 with key and touch interactions",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const server = startRepoFileServer(repoRoot);

      try {
        for (const vp of [
          { width: 390, height: 844, hasTouch: true },
          { width: 1024, height: 768, hasTouch: false },
          { width: 1440, height: 900, hasTouch: false },
        ]) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            hasTouch: vp.hasTouch,
          });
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
            const barSlot = document.querySelector<HTMLElement>(".cc-ap-bar-slot")!;
            return {
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth: window.innerWidth,
              commitH: commit.height,
              tabH: tab.height,
              barPosition: getComputedStyle(barSlot).position,
            };
          });
          expect(d1Layout.scrollWidth).toBeLessThanOrEqual(d1Layout.innerWidth + 1);
          expect(d1Layout.commitH).toBeGreaterThanOrEqual(44);
          expect(d1Layout.tabH).toBeGreaterThanOrEqual(44);
          expect(d1Layout.barPosition).toBe("sticky");

          // Decision 1: real Tab path on default Warehouse cutover keeps focused row above sticky bar and Pick visible
          if (vp.width === 390 || vp.width === 1440) {
            const checkVp = vp.width === 390 ? { width: 320, height: 568 } : { width: 1280, height: 800 };
            await page.setViewportSize(checkVp);
            await page.goto(`${server.baseUrl}/src/pieces/answer-pick/index.html`, { waitUntil: "load" });
            await page.waitForFunction(() => document.documentElement.dataset.galleryState === "ready");

            const readCutoverTabGeom = () =>
              page.evaluate(() => {
                const active = document.activeElement;
                const row = document.querySelector<HTMLElement>('[data-ap-choice-id="dual-backfill"]');
                const barSlot = document.querySelector<HTMLElement>(".cc-ap-bar-slot");
                const bar = document.querySelector<HTMLElement>("[data-ap-bar]");
                const commit = document.querySelector<HTMLButtonElement>("[data-ap-commit]");
                if (!(active instanceof HTMLElement) || !row || !barSlot || !bar || !commit) return null;
                const rowRect = row.getBoundingClientRect();
                const barRect = bar.getBoundingClientRect();
                const commitRect = commit.getBoundingClientRect();
                return {
                  activeChoiceId: active.dataset.apChoiceId ?? null,
                  activeIsCommit: active === commit,
                  commitTargetId: commit.dataset.apTargetId ?? null,
                  barPosition: getComputedStyle(barSlot).position,
                  focusVisible: active.matches(":focus-visible"),
                  rowTop: rowRect.top,
                  rowBottom: rowRect.bottom,
                  barTop: barRect.top,
                  pickInViewport:
                    commitRect.width > 0 &&
                    commitRect.height > 0 &&
                    commitRect.left >= 0 &&
                    commitRect.right <= window.innerWidth &&
                    commitRect.top >= 0 &&
                    commitRect.bottom <= window.innerHeight,
                };
              });

            const expectCutoverVisible = (
              geom: NonNullable<Awaited<ReturnType<typeof readCutoverTabGeom>>>,
              expected: { activeChoiceId: string | null; activeIsCommit: boolean },
            ) => {
              expect({
                activeChoiceId: geom.activeChoiceId,
                activeIsCommit: geom.activeIsCommit,
                commitTargetId: geom.commitTargetId,
                barPosition: geom.barPosition,
                focusVisible: geom.focusVisible,
                pickInViewport: geom.pickInViewport,
              }).toEqual({
                ...expected,
                commitTargetId: "dual-backfill",
                barPosition: "sticky",
                focusVisible: true,
                pickInViewport: true,
              });
              expect(geom.rowTop).toBeGreaterThanOrEqual(0);
              expect(geom.rowBottom).toBeLessThanOrEqual(geom.barTop);
            };

            let focusedChoiceGeom: Awaited<ReturnType<typeof readCutoverTabGeom>> = null;
            for (let step = 0; step < 20; step++) {
              await page.keyboard.press("Tab");
              const geom = await readCutoverTabGeom();
              if (geom?.activeChoiceId === "dual-backfill") {
                focusedChoiceGeom = geom;
                break;
              }
            }
            if (!focusedChoiceGeom) throw new Error("expected Tab path to reach dual-backfill");
            expectCutoverVisible(focusedChoiceGeom, { activeChoiceId: "dual-backfill", activeIsCommit: false });

            await page.keyboard.press("Tab");
            const pickGeom = await readCutoverTabGeom();
            if (!pickGeom) throw new Error("expected Tab after dual-backfill to reach Pick");
            expectCutoverVisible(pickGeom, { activeChoiceId: null, activeIsCommit: true });

            await page.setViewportSize({ width: vp.width, height: vp.height });
          }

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

          // Focus a different policy and confirm change (touch taps at 390, mouse clicks on desktop)
          const beforeD2Pick = await page.evaluate(() => {
            const sym = Symbol.for("cc.ui.galleryPickEvents");
            const doc = document as unknown as Record<
              symbol,
              Array<{ id: string | null; label: string | null }> | undefined
            >;
            let events = doc[sym];
            if (!events) {
              events = [];
              const log = events;
              document.addEventListener("cc-pick", (ev) => {
                const detail = (ev as CustomEvent<{ id?: unknown; label?: unknown } | null>).detail;
                log.push({
                  id: typeof detail?.id === "string" ? detail.id : null,
                  label: typeof detail?.label === "string" ? detail.label : null,
                });
              });
              doc[sym] = events;
            }
            return {
              pickEventsCount: events.length,
              telemetryCount: Number(document.querySelector("[data-telemetry-count]")?.textContent ?? "NaN"),
              telemetryLast: document.querySelector("[data-telemetry-last]")?.textContent ?? null,
            };
          });
          expect(Number.isInteger(beforeD2Pick.telemetryCount)).toBe(true);

          const readD2PickDelta = () =>
            page.evaluate((startCount) => {
              const doc = document as unknown as Record<
                symbol,
                Array<{ id: string | null; label: string | null }> | undefined
              >;
              const events = doc[Symbol.for("cc.ui.galleryPickEvents")] ?? [];
              return {
                newPickEvents: events.slice(startCount),
                telemetryCount: Number(document.querySelector("[data-telemetry-count]")?.textContent ?? "NaN"),
                telemetryLast: document.querySelector("[data-telemetry-last]")?.textContent ?? null,
                telemetryStatus: document.querySelector("[data-telemetry-status]")?.textContent ?? null,
              };
            }, beforeD2Pick.pickEventsCount);

          const quorumChoice = page.locator('[data-ap-choice-id="two-region-quorum"]');
          const commitButton = page.locator("[data-ap-commit]");
          if (vp.hasTouch) {
            await quorumChoice.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
            await quorumChoice.tap();
          } else {
            await quorumChoice.click();
          }
          expect(await page.isDisabled("[data-ap-commit]")).toBe(false);
          expect(await page.getAttribute("[data-ap-commit]", "data-ap-target-id")).toBe("two-region-quorum");
          const afterExplore = await readD2PickDelta();
          expect(afterExplore.newPickEvents).toEqual([]);
          expect(afterExplore.telemetryCount - beforeD2Pick.telemetryCount).toBe(0);
          expect(afterExplore.telemetryLast).toBe(beforeD2Pick.telemetryLast);
          expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("probe-two");

          if (vp.hasTouch) {
            await commitButton.evaluate((el) => el.scrollIntoView({ block: "center", inline: "nearest" }));
            await commitButton.tap();
          } else {
            await commitButton.click();
          }
          const afterCommit = await readD2PickDelta();
          expect(afterCommit.newPickEvents).toEqual([{ id: "two-region-quorum", label: "Two-region quorum page" }]);
          expect(afterCommit.telemetryCount - beforeD2Pick.telemetryCount).toBe(1);
          expect(afterCommit.telemetryLast).toBe('two-region-quorum ("Two-region quorum page")');
          expect(afterCommit.telemetryStatus).toBe("recorded");
          expect(await page.isVisible('[data-ap-state="recorded"]')).toBe(true);
          expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("two-region-quorum");
          expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-label")).toBe(
            "Two-region quorum page",
          );
          expect(await page.textContent('[data-ap-state="recorded"] .cc-ap-status-head')).toBe(
            'Recorded: "Two-region quorum page"',
          );
          expect(await page.isVisible('[data-result-panel="alerting"] .result-badge.is-recorded')).toBe(true);
          expect(await page.textContent('[data-result-panel="alerting"] .result-badge.is-recorded')).toBe(
            "Active recorded policy · id: two-region-quorum",
          );

          // Decision 3: 4 choices (<=9 focus-only digits + refusal simulation)
          await page.click('[data-decision-tab="rollout"]');
          if (vp.width === 390 || vp.width === 1440) {
            const checkVp = vp.width === 390 ? { width: 320, height: 568 } : { width: 1280, height: 800 };
            const targets = vp.width === 390 ? ["opt-in-beta", "hold-telemetry"] : ["opt-in-beta"];
            await page.setViewportSize(checkVp);
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.locator('[data-ap-choice-id="canary-5"]').focus();
            for (const targetId of targets) {
              await page.keyboard.press("Tab");
              await page.keyboard.press("Tab");
              const focusGeom = await page.evaluate(() => {
                const active = document.activeElement;
                const barSlot = document.querySelector<HTMLElement>(".cc-ap-bar-slot");
                const bar = document.querySelector<HTMLElement>("[data-ap-bar]");
                if (!(active instanceof HTMLButtonElement) || !barSlot || !bar) return null;
                const rect = active.getBoundingClientRect();
                const barRect = bar.getBoundingClientRect();
                const activeStyle = getComputedStyle(active);
                const outlineWidth =
                  activeStyle.outlineStyle === "none" ? 0 : parseFloat(activeStyle.outlineWidth) || 0;
                const outlineOffset = parseFloat(activeStyle.outlineOffset) || 0;
                const outlineExtent = outlineWidth > 0 ? Math.max(0, outlineWidth + outlineOffset) : 0;
                const cx = (rect.left + rect.right) / 2;
                const cy = (rect.top + rect.bottom) / 2;
                const hit = document.elementFromPoint(cx, cy);
                return {
                  targetId: active.dataset.apTargetId ?? null,
                  barPosition: getComputedStyle(barSlot).position,
                  focusVisible: active.matches(":focus-visible") && outlineWidth > 0,
                  inViewport:
                    rect.left - outlineExtent >= 0 &&
                    rect.right + outlineExtent <= window.innerWidth &&
                    rect.top - outlineExtent >= 0 &&
                    rect.bottom + outlineExtent <= window.innerHeight,
                  clearsBar: rect.bottom + outlineExtent <= barRect.top,
                  hitInsideButton: Boolean(hit && active.contains(hit)),
                };
              });
              expect(focusGeom).toEqual({
                targetId,
                barPosition: "static",
                focusVisible: true,
                inViewport: true,
                clearsBar: true,
                hitInsideButton: true,
              });
            }
            await page.setViewportSize({ width: vp.width, height: vp.height });
          }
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

          if (vp.width === 390 || vp.width === 1440) {
            const checkVp = vp.width === 390 ? { width: 320, height: 568 } : { width: 1280, height: 800 };
            const pickKey = vp.width === 390 ? "Enter" : "Space";
            const undoKey = vp.width === 390 ? "Space" : "Enter";
            await page.setViewportSize(checkVp);
            const readFocusedControl = () =>
              page.evaluate(() => {
                const active = document.activeElement;
                if (!(active instanceof HTMLButtonElement)) return null;
                const style = getComputedStyle(active);
                const outlineWidth = style.outlineStyle === "none" ? 0 : parseFloat(style.outlineWidth) || 0;
                const rect = active.getBoundingClientRect();
                const hit = document.elementFromPoint((rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2);
                return {
                  action: active.dataset.apAction ?? null,
                  optionPick: active.dataset.apOptionPick ?? null,
                  targetId: active.dataset.apTargetId ?? null,
                  focusVisible: active.matches(":focus-visible") && outlineWidth > 0,
                  inViewport:
                    rect.width > 0 &&
                    rect.height > 0 &&
                    rect.left >= 0 &&
                    rect.right <= window.innerWidth &&
                    rect.top >= 0 &&
                    rect.bottom <= window.innerHeight,
                  hitInsideButton: Boolean(hit && active.contains(hit)),
                };
              });

            await page.click('[data-ap-action="undo"]');
            const beforePickCount = Number((await page.textContent("[data-telemetry-count]")) ?? "NaN");
            await page.locator('[data-ap-choice-id="opt-in-beta"]').focus();
            await page.keyboard.press("Tab");
            if (pickKey === "Enter") {
              await page.keyboard.down("Enter");
              await page.keyboard.down("Enter");
              await page.keyboard.up("Enter");
            } else {
              await page.keyboard.press(pickKey);
            }
            expect(Number((await page.textContent("[data-telemetry-count]")) ?? "NaN") - beforePickCount).toBe(1);
            expect(await page.locator('[data-ap-state="recorded"]').count()).toBe(1);
            expect(await page.getAttribute('[data-ap-state="recorded"]', "data-ap-recorded-id")).toBe("opt-in-beta");
            expect(await readFocusedControl()).toEqual({
              action: "undo",
              optionPick: null,
              targetId: null,
              focusVisible: true,
              inViewport: true,
              hitInsideButton: true,
            });

            await page.keyboard.press(undoKey);
            expect(await page.locator('[data-ap-state="recorded"]').count()).toBe(0);
            expect(await readFocusedControl()).toEqual({
              action: null,
              optionPick: "1",
              targetId: "opt-in-beta",
              focusVisible: true,
              inViewport: true,
              hitInsideButton: true,
            });
            await page.keyboard.press("Tab");
            expect(await readFocusedControl()).toEqual({
              action: null,
              optionPick: "1",
              targetId: "ship-next-train",
              focusVisible: true,
              inViewport: true,
              hitInsideButton: true,
            });

            await page.click('[data-save-mode="refuse"]');
            await page.locator('[data-ap-choice-id="opt-in-beta"]').focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Tab");
            await page.keyboard.press(pickKey);
            expect(await page.isVisible('[data-ap-state="error"]')).toBe(true);
            expect(await readFocusedControl()).toEqual({
              action: null,
              optionPick: "1",
              targetId: "ship-next-train",
              focusVisible: true,
              inViewport: true,
              hitInsideButton: true,
            });
            await page.keyboard.press("Tab");
            expect(await readFocusedControl()).toEqual({
              action: null,
              optionPick: "1",
              targetId: "hold-telemetry",
              focusVisible: true,
              inViewport: true,
              hitInsideButton: true,
            });
            await page.setViewportSize({ width: vp.width, height: vp.height });
          }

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

  test(
    "clearing a nonempty filter with Escape keeps option focus and filter Escape keeps input focus at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const sixTrailChoices: readonly [
        PickChoice,
        PickChoice,
        PickChoice,
        PickChoice,
        PickChoice,
        PickChoice,
      ] = [
        { id: "trail-1", label: "Birch creek path" },
        { id: "trail-2", label: "Cedar ridge loop" },
        { id: "trail-3", label: "Maple basin climb" },
        { id: "trail-4", label: "Cedar overlook walk" },
        { id: "trail-5", label: "Alder meadow bend" },
        { id: "trail-6", label: "Spruce canyon pass" },
      ];
      const [, secondTrail, thirdTrail, fourthTrail] = sixTrailChoices;
      const allTrailIds = sixTrailChoices.map((c) => c.id);
      const subsetTrailIds = [secondTrail.id, fourthTrail.id];
      const choicesJson = JSON.stringify(sixTrailChoices).replace(/</g, "\\u003c");

      const filterFixtureHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body><main id="host"></main><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const hostKeys = [];
const picks = [];
const pickEvents = [];
host.addEventListener("cc-pick", (ev) => { pickEvents.push(ev.detail); });
host.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowDown" || ev.key === "Escape") hostKeys.push(ev.key);
});
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  onPick(choice) {
    picks.push(choice);
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apFilterEscape = { hostKeys, picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-filter-escape": filterFixtureHtml,
      });

      type FilterEscapeSnapshot = {
        isBody: boolean;
        activeInHost: boolean;
        activeIsFilter: boolean;
        activeRole: string | null;
        activeChoiceId: string | null;
        activeChoiceLabel: string | null;
        activeAriaSelected: string | null;
        filterValue: string | null;
        stateFilter: string;
        visibleChoiceIds: string[];
        countText: string | null;
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        hostKeys: string[];
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
      };

      const filterFocused = (
        query: string,
        visibleChoiceIds: string[],
        target: PickChoice,
        hostKeys: string[],
      ): FilterEscapeSnapshot => ({
        isBody: false,
        activeInHost: true,
        activeIsFilter: true,
        activeRole: null,
        activeChoiceId: null,
        activeChoiceLabel: null,
        activeAriaSelected: null,
        filterValue: query,
        stateFilter: query,
        visibleChoiceIds,
        countText: `${visibleChoiceIds.length} of 6`,
        commitTargetId: target.id,
        commitTargetLabel: target.label,
        hostKeys,
        picks: [],
        pickEvents: [],
        status: "idle",
      });

      const optionFocused = (
        query: string,
        visibleChoiceIds: string[],
        choice: PickChoice,
        hostKeys: string[],
      ): FilterEscapeSnapshot => ({
        isBody: false,
        activeInHost: true,
        activeIsFilter: false,
        activeRole: "option",
        activeChoiceId: choice.id,
        activeChoiceLabel: choice.label,
        activeAriaSelected: "true",
        filterValue: query,
        stateFilter: query,
        visibleChoiceIds,
        countText: `${visibleChoiceIds.length} of 6`,
        commitTargetId: choice.id,
        commitTargetLabel: choice.label,
        hostKeys,
        picks: [],
        pickEvents: [],
        status: "idle",
      });

      try {
        const optionRows: Array<{
          width: number;
          caseName: string;
          afterFilter: FilterEscapeSnapshot;
          afterArrowFromFilter: FilterEscapeSnapshot;
          afterEscape: FilterEscapeSnapshot;
          afterNextArrow: FilterEscapeSnapshot;
          errors: string[];
        }> = [];
        const controlRows: Array<{
          width: number;
          caseName: string;
          afterFilter: FilterEscapeSnapshot;
          afterEscape: FilterEscapeSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          const readSnapshot = (
            p: Awaited<ReturnType<typeof context.newPage>>,
          ): Promise<FilterEscapeSnapshot> =>
            p.evaluate(() => {
              const host = document.getElementById("host");
              const active = document.activeElement;
              const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
              const isFilter = active instanceof HTMLInputElement && active.dataset.apFilter === "1";
              const filterEl = document.querySelector<HTMLInputElement>("[data-ap-filter]");
              const commitEl = document.querySelector<HTMLElement>("[data-ap-commit]");
              const fix = (
                window as unknown as {
                  __apFilterEscape: {
                    hostKeys: string[];
                    picks: Array<{ id: string; label: string }>;
                    pickEvents: Array<{ id: string; label: string }>;
                    handle: {
                      getState: () => {
                        filter: string;
                        recordState: { status: string };
                      };
                    };
                  };
                }
              ).__apFilterEscape;
              const state = fix.handle.getState();
              return {
                isBody: active === document.body,
                activeInHost: Boolean(host && active instanceof Node && host.contains(active)),
                activeIsFilter: isFilter,
                activeRole: active?.getAttribute("role") ?? null,
                activeChoiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                activeChoiceLabel: isOption
                  ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                  : null,
                activeAriaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                filterValue: filterEl ? filterEl.value : null,
                stateFilter: state.filter,
                visibleChoiceIds: Array.from(
                  document.querySelectorAll<HTMLElement>("[data-ap-choice-id]"),
                  (el) => el.dataset.apChoiceId ?? "",
                ),
                countText: document.querySelector<HTMLElement>("[data-ap-count]")?.textContent ?? null,
                commitTargetId: commitEl?.dataset.apTargetId ?? null,
                commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                hostKeys: fix.hostKeys.slice(),
                picks: fix.picks.slice(),
                pickEvents: fix.pickEvents.slice(),
                status: state.recordState.status,
              };
            });

          try {
            const optionPage = await context.newPage();
            const optionErrors: string[] = [];
            optionPage.on("pageerror", (err) => optionErrors.push(err.message));
            optionPage.on("console", (msg) => {
              if (msg.type() === "error") optionErrors.push(msg.text());
            });
            try {
              await optionPage.goto(`${server.baseUrl}/__test-filter-escape`, { waitUntil: "load" });
              await optionPage.waitForFunction(() => document.documentElement.dataset.ready === "1");
              await optionPage.click("[data-ap-filter]");
              await optionPage.keyboard.type("cedar");
              const afterFilter = await readSnapshot(optionPage);
              await optionPage.keyboard.press("ArrowDown");
              const afterArrowFromFilter = await readSnapshot(optionPage);
              await optionPage.keyboard.press("Escape");
              const afterEscape = await readSnapshot(optionPage);
              await optionPage.keyboard.press("ArrowDown");
              const afterNextArrow = await readSnapshot(optionPage);
              optionRows.push({
                width: vp.width,
                caseName: "option-escape-after-filter",
                afterFilter,
                afterArrowFromFilter,
                afterEscape,
                afterNextArrow,
                errors: optionErrors,
              });
            } finally {
              await optionPage.close();
            }

            const controlPage = await context.newPage();
            const controlErrors: string[] = [];
            controlPage.on("pageerror", (err) => controlErrors.push(err.message));
            controlPage.on("console", (msg) => {
              if (msg.type() === "error") controlErrors.push(msg.text());
            });
            try {
              await controlPage.goto(`${server.baseUrl}/__test-filter-escape`, { waitUntil: "load" });
              await controlPage.waitForFunction(() => document.documentElement.dataset.ready === "1");
              await controlPage.click("[data-ap-filter]");
              await controlPage.keyboard.type("cedar");
              const afterFilter = await readSnapshot(controlPage);
              await controlPage.keyboard.press("Escape");
              const afterEscape = await readSnapshot(controlPage);
              controlRows.push({
                width: vp.width,
                caseName: "filter-input-escape-control",
                afterFilter,
                afterEscape,
                errors: controlErrors,
              });
            } finally {
              await controlPage.close();
            }
          } finally {
            await context.close();
          }
        }

        for (const row of optionRows) {
          console.log("[answer-pick filter-escape]", JSON.stringify(row));
        }
        for (const row of controlRows) {
          console.log("[answer-pick filter-escape-control]", JSON.stringify(row));
        }

        expect({ optionRows, controlRows }).toEqual({
          optionRows: [390, 1280].map((width) => ({
            width,
            caseName: "option-escape-after-filter",
            afterFilter: filterFocused("cedar", subsetTrailIds, secondTrail, []),
            afterArrowFromFilter: optionFocused("cedar", subsetTrailIds, secondTrail, ["ArrowDown"]),
            afterEscape: optionFocused("", allTrailIds, secondTrail, ["ArrowDown", "Escape"]),
            afterNextArrow: optionFocused("", allTrailIds, thirdTrail, ["ArrowDown", "Escape", "ArrowDown"]),
            errors: [],
          })),
          controlRows: [390, 1280].map((width) => ({
            width,
            caseName: "filter-input-escape-control",
            afterFilter: filterFocused("cedar", subsetTrailIds, secondTrail, []),
            afterEscape: filterFocused("", allTrailIds, secondTrail, ["Escape"]),
            errors: [],
          })),
        });
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "pressing Enter with recording-only onInspect keeps option focus without stealing focus moved to an outside panel at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const fourBoothChoices: readonly [PickChoice, PickChoice, PickChoice, PickChoice] = [
        { id: "booth-1", label: "East courtyard desk" },
        { id: "booth-2", label: "North atrium alcove" },
        { id: "booth-3", label: "South terrace bench" },
        { id: "booth-4", label: "West gallery corner" },
      ];
      const [, secondBooth] = fourBoothChoices;
      const choicesJson = JSON.stringify(fourBoothChoices).replace(/</g, "\\u003c");

      const buildInspectHtml = (moveFocusOutside: boolean) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body><main id="host"></main><aside id="outside-panel" tabindex="-1" aria-label="Inspection details"><p id="panel-copy"></p></aside><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const outsidePanel = document.getElementById("outside-panel");
const panelCopy = document.getElementById("panel-copy");
const enterEvents = [];
const inspected = [];
const picks = [];
const pickEvents = [];
host.addEventListener("cc-pick", (ev) => { pickEvents.push(ev.detail); });
host.addEventListener("keydown", (ev) => {
  if (ev.key === "Enter") {
    const opt = ev.target instanceof Element ? ev.target.closest("[data-ap-choice-id]") : null;
    enterEvents.push(opt instanceof HTMLElement ? (opt.dataset.apChoiceId ?? null) : null);
  }
});
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  commitOnOptionEnter: true,
  onPick(choice) {
    picks.push(choice);
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
  onInspect(choice) {
    inspected.push({ id: choice.id, label: choice.label });
    if (${moveFocusOutside ? "true" : "false"}) {
      panelCopy.textContent = choice.label;
      outsidePanel.focus();
    }
  },
});
window.__apInspectEnter = { enterEvents, inspected, picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-inspect-record": buildInspectHtml(false),
        "/__test-inspect-move-focus": buildInspectHtml(true),
      });

      type InspectEnterSnapshot = {
        isBody: boolean;
        activeInHost: boolean;
        activeId: string | null;
        activeRole: string | null;
        activeChoiceId: string | null;
        activeChoiceLabel: string | null;
        activeAriaSelected: string | null;
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        panelText: string;
        enterEvents: Array<string | null>;
        inspected: Array<{ id: string; label: string }>;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
      };

      const secondBoothRecord = { id: secondBooth.id, label: secondBooth.label };
      const optionTwoFocused = (
        enterEvents: Array<string | null>,
        inspected: Array<{ id: string; label: string }>,
      ): InspectEnterSnapshot => ({
        isBody: false,
        activeInHost: true,
        activeId: null,
        activeRole: "option",
        activeChoiceId: secondBooth.id,
        activeChoiceLabel: secondBooth.label,
        activeAriaSelected: "true",
        commitTargetId: secondBooth.id,
        commitTargetLabel: secondBooth.label,
        panelText: "",
        enterEvents,
        inspected,
        picks: [],
        pickEvents: [],
        status: "idle",
      });

      try {
        const recordRows: Array<{
          width: number;
          caseName: string;
          afterClick: InspectEnterSnapshot;
          afterFirstEnter: InspectEnterSnapshot;
          afterSecondEnter: InspectEnterSnapshot;
          errors: string[];
        }> = [];
        const controlRows: Array<{
          width: number;
          caseName: string;
          afterClick: InspectEnterSnapshot;
          afterEnter: InspectEnterSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          const readSnapshot = (
            p: Awaited<ReturnType<typeof context.newPage>>,
          ): Promise<InspectEnterSnapshot> =>
            p.evaluate(() => {
              const host = document.getElementById("host");
              const panelCopy = document.getElementById("panel-copy");
              const active = document.activeElement;
              const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
              const commitEl = document.querySelector<HTMLElement>("[data-ap-commit]");
              const fix = (
                window as unknown as {
                  __apInspectEnter: {
                    enterEvents: Array<string | null>;
                    inspected: Array<{ id: string; label: string }>;
                    picks: Array<{ id: string; label: string }>;
                    pickEvents: Array<{ id: string; label: string }>;
                    handle: { getState: () => { recordState: { status: string } } };
                  };
                }
              ).__apInspectEnter;
              return {
                isBody: active === document.body,
                activeInHost: Boolean(host && active instanceof Node && host.contains(active)),
                activeId: active instanceof HTMLElement && active.id ? active.id : null,
                activeRole: active?.getAttribute("role") ?? null,
                activeChoiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                activeChoiceLabel: isOption
                  ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                  : null,
                activeAriaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                commitTargetId: commitEl?.dataset.apTargetId ?? null,
                commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                panelText: panelCopy?.textContent ?? "",
                enterEvents: fix.enterEvents.slice(),
                inspected: fix.inspected.slice(),
                picks: fix.picks.slice(),
                pickEvents: fix.pickEvents.slice(),
                status: fix.handle.getState().recordState.status,
              };
            });

          try {
            const recordPage = await context.newPage();
            const recordErrors: string[] = [];
            recordPage.on("pageerror", (err) => recordErrors.push(err.message));
            recordPage.on("console", (msg) => {
              if (msg.type() === "error") recordErrors.push(msg.text());
            });
            try {
              await recordPage.goto(`${server.baseUrl}/__test-inspect-record`, { waitUntil: "load" });
              await recordPage.waitForFunction(() => document.documentElement.dataset.ready === "1");
              await recordPage.click(`[data-ap-choice-id="${secondBooth.id}"]`);
              const afterClick = await readSnapshot(recordPage);
              await recordPage.keyboard.press("Enter");
              const afterFirstEnter = await readSnapshot(recordPage);
              await recordPage.keyboard.press("Enter");
              const afterSecondEnter = await readSnapshot(recordPage);
              recordRows.push({
                width: vp.width,
                caseName: "record-only-on-inspect-enter-twice",
                afterClick,
                afterFirstEnter,
                afterSecondEnter,
                errors: recordErrors,
              });
            } finally {
              await recordPage.close();
            }

            const controlPage = await context.newPage();
            const controlErrors: string[] = [];
            controlPage.on("pageerror", (err) => controlErrors.push(err.message));
            controlPage.on("console", (msg) => {
              if (msg.type() === "error") controlErrors.push(msg.text());
            });
            try {
              await controlPage.goto(`${server.baseUrl}/__test-inspect-move-focus`, { waitUntil: "load" });
              await controlPage.waitForFunction(() => document.documentElement.dataset.ready === "1");
              await controlPage.click(`[data-ap-choice-id="${secondBooth.id}"]`);
              const afterClick = await readSnapshot(controlPage);
              await controlPage.keyboard.press("Enter");
              await controlPage.evaluate(
                () =>
                  new Promise<void>((resolveFrame) => {
                    requestAnimationFrame(() => requestAnimationFrame(() => resolveFrame()));
                  }),
              );
              const afterEnter = await readSnapshot(controlPage);
              controlRows.push({
                width: vp.width,
                caseName: "on-inspect-moves-focus-outside-control",
                afterClick,
                afterEnter,
                errors: controlErrors,
              });
            } finally {
              await controlPage.close();
            }
          } finally {
            await context.close();
          }
        }

        for (const row of recordRows) {
          console.log("[answer-pick inspect-enter]", JSON.stringify(row));
        }
        for (const row of controlRows) {
          console.log("[answer-pick inspect-enter-control]", JSON.stringify(row));
        }

        expect({ recordRows, controlRows }).toEqual({
          recordRows: [390, 1280].map((width) => ({
            width,
            caseName: "record-only-on-inspect-enter-twice",
            afterClick: optionTwoFocused([], []),
            afterFirstEnter: optionTwoFocused([secondBooth.id], [secondBoothRecord]),
            afterSecondEnter: optionTwoFocused([secondBooth.id, secondBooth.id], [secondBoothRecord, secondBoothRecord]),
            errors: [],
          })),
          controlRows: [390, 1280].map((width) => ({
            width,
            caseName: "on-inspect-moves-focus-outside-control",
            afterClick: optionTwoFocused([], []),
            afterEnter: {
              isBody: false,
              activeInHost: false,
              activeId: "outside-panel",
              activeRole: null,
              activeChoiceId: null,
              activeChoiceLabel: null,
              activeAriaSelected: null,
              commitTargetId: secondBooth.id,
              commitTargetLabel: secondBooth.label,
              panelText: secondBooth.label,
              enterEvents: [secondBooth.id],
              inspected: [secondBoothRecord],
              picks: [],
              pickEvents: [],
              status: "idle",
            },
            errors: [],
          })),
        });
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  const FOUR_FERRY_CHOICES: readonly [PickChoice, PickChoice, PickChoice, PickChoice] = [
    { id: "ferry-1", label: "Pier 1 morning ferry" },
    { id: "ferry-2", label: "Pier 2 harbor shuttle" },
    { id: "ferry-3", label: "Pier 3 island express" },
    { id: "ferry-4", label: "Pier 4 twilight barge" },
  ];
  const SINGLE_FERRY_CHOICE: PickChoice = { id: "ferry-solo", label: "Pier solo direct launch" };

  test(
    "unchanged-option boundary, matching digit, and single-choice arrow keys keep DOM focus and allow deliberate Enter at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [firstChoice, , thirdChoice, fourthChoice] = FOUR_FERRY_CHOICES;

      const buildBoundaryHtml = (choices: readonly PickChoice[]) => {
        const choicesJson = JSON.stringify(choices).replace(/</g, "\\u003c");
        return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body><main id="host"></main><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const picks = [];
const pickEvents = [];
host.addEventListener("cc-pick", (ev) => { pickEvents.push(ev.detail); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onPick(choice) {
    picks.push(choice);
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apBoundary = { picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      };

      const server = startRepoFileServer(repoRoot, {
        "/__test-boundary-four": buildBoundaryHtml(FOUR_FERRY_CHOICES),
        "/__test-boundary-single": buildBoundaryHtml([SINGLE_FERRY_CHOICE]),
      });

      type BoundarySnapshot = {
        isBody: boolean;
        role: string | null;
        choiceId: string | null;
        choiceLabel: string | null;
        ariaSelected: string | null;
        selectedOptionIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        noticeCount: number;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
      };

      const caseSpecs: Array<{
        name: string;
        route: string;
        clickChoice: PickChoice;
        key: string;
        expectedChoice: PickChoice;
        followUpEnter?: boolean;
      }> = [
        { name: "home-on-first", route: "/__test-boundary-four", clickChoice: firstChoice, key: "Home", expectedChoice: firstChoice, followUpEnter: true },
        { name: "end-on-last", route: "/__test-boundary-four", clickChoice: fourthChoice, key: "End", expectedChoice: fourthChoice },
        { name: "matching-digit-3-of-four", route: "/__test-boundary-four", clickChoice: thirdChoice, key: "3", expectedChoice: thirdChoice },
        { name: "single-arrow-down", route: "/__test-boundary-single", clickChoice: SINGLE_FERRY_CHOICE, key: "ArrowDown", expectedChoice: SINGLE_FERRY_CHOICE },
        { name: "single-arrow-up", route: "/__test-boundary-single", clickChoice: SINGLE_FERRY_CHOICE, key: "ArrowUp", expectedChoice: SINGLE_FERRY_CHOICE },
        { name: "single-arrow-left", route: "/__test-boundary-single", clickChoice: SINGLE_FERRY_CHOICE, key: "ArrowLeft", expectedChoice: SINGLE_FERRY_CHOICE },
        { name: "single-arrow-right", route: "/__test-boundary-single", clickChoice: SINGLE_FERRY_CHOICE, key: "ArrowRight", expectedChoice: SINGLE_FERRY_CHOICE },
        { name: "end-first-to-last-control", route: "/__test-boundary-four", clickChoice: firstChoice, key: "End", expectedChoice: fourthChoice },
      ];

      const idleFocusedSnapshot = (choice: PickChoice): BoundarySnapshot => ({
        isBody: false,
        role: "option",
        choiceId: choice.id,
        choiceLabel: choice.label,
        ariaSelected: "true",
        selectedOptionIds: [choice.id],
        commitTargetId: choice.id,
        commitTargetLabel: choice.label,
        noticeCount: 0,
        picks: [],
        pickEvents: [],
        status: "idle",
        recordedId: null,
        recordedLabel: null,
      });

      try {
        const results: Array<{
          width: number;
          name: string;
          clickChoice: PickChoice;
          expectedChoice: PickChoice;
          followUpEnter: boolean;
          beforeKey: BoundarySnapshot;
          afterKey: BoundarySnapshot;
          afterEnter: BoundarySnapshot | null;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            for (const spec of caseSpecs) {
              const page = await context.newPage();
              const errors: string[] = [];
              page.on("pageerror", (err) => errors.push(err.message));
              page.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
              });

              const readSnapshot = (): Promise<BoundarySnapshot> =>
                page.evaluate(() => {
                  const active = document.activeElement;
                  const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                  const fix = (
                    window as unknown as {
                      __apBoundary: {
                        picks: Array<{ id: string; label: string }>;
                        pickEvents: Array<{ id: string; label: string }>;
                        handle: { getState: () => { recordState: { status: string; id?: string; label?: string } } };
                      };
                    }
                  ).__apBoundary;
                  const commitEl = document.querySelector<HTMLElement>("[data-ap-commit]");
                  const selectedOptionIds = Array.from(
                    document.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'),
                    (el) => el.dataset.apChoiceId ?? "",
                  );
                  const rs = fix.handle.getState().recordState;
                  return {
                    isBody: active === document.body,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                    choiceLabel: isOption
                      ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                      : null,
                    ariaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                    selectedOptionIds,
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    noticeCount: document.querySelectorAll("[data-ap-digit-notice]").length,
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                    status: rs.status,
                    recordedId: rs.id ?? null,
                    recordedLabel: rs.label ?? null,
                  };
                });

              try {
                await page.goto(`${server.baseUrl}${spec.route}`, { waitUntil: "load" });
                await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
                await page.click(`[data-ap-choice-id="${spec.clickChoice.id}"]`);
                const beforeKey = await readSnapshot();
                await page.keyboard.press(spec.key);
                const afterKey = await readSnapshot();
                let afterEnter: BoundarySnapshot | null = null;
                if (spec.followUpEnter) {
                  await page.keyboard.press("Enter");
                  afterEnter = await readSnapshot();
                }
                results.push({
                  width: vp.width,
                  name: spec.name,
                  clickChoice: spec.clickChoice,
                  expectedChoice: spec.expectedChoice,
                  followUpEnter: Boolean(spec.followUpEnter),
                  beforeKey,
                  afterKey,
                  afterEnter,
                  errors,
                });
              } finally {
                await page.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const result of results) {
          console.log("[answer-pick boundary]", JSON.stringify(result));
        }

        expect(results.length).toBe(caseSpecs.length * 2);
        expect(
          results.map((r) => ({
            width: r.width,
            name: r.name,
            errors: r.errors,
            beforeKey: r.beforeKey,
            afterKey: r.afterKey,
            afterEnter: r.afterEnter
              ? {
                  picks: r.afterEnter.picks,
                  pickEvents: r.afterEnter.pickEvents,
                  status: r.afterEnter.status,
                  recordedId: r.afterEnter.recordedId,
                  recordedLabel: r.afterEnter.recordedLabel,
                  noticeCount: r.afterEnter.noticeCount,
                }
              : null,
          })),
        ).toEqual(
          results.map((r) => ({
            width: r.width,
            name: r.name,
            errors: [],
            beforeKey: idleFocusedSnapshot(r.clickChoice),
            afterKey: idleFocusedSnapshot(r.expectedChoice),
            afterEnter: r.followUpEnter
              ? {
                  picks: [{ id: r.expectedChoice.id, label: r.expectedChoice.label }],
                  pickEvents: [{ id: r.expectedChoice.id, label: r.expectedChoice.label }],
                  status: "recorded",
                  recordedId: r.expectedChoice.id,
                  recordedLabel: r.expectedChoice.label,
                  noticeCount: 0,
                }
              : null,
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "cancelled Enter keydown on a focused option does not commit while an uncancelled control picks the second option at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [, secondChoice] = FOUR_FERRY_CHOICES;
      const choicesJson = JSON.stringify(FOUR_FERRY_CHOICES).replace(/</g, "\\u003c");

      const buildCancelledEnterHtml = (cancelEnter: boolean) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body><main id="host"></main><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const captureEvents = [];
const beforePickerEvents = [];
const picks = [];
const pickEvents = [];
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter") return;
  if (${cancelEnter ? "true" : "false"}) ev.preventDefault();
  captureEvents.push({ key: ev.key, cancelable: ev.cancelable, defaultPrevented: ev.defaultPrevented });
}, true);
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "Enter") return;
  beforePickerEvents.push({
    key: ev.key,
    defaultPrevented: ev.defaultPrevented,
    targetChoiceId: ev.target instanceof HTMLElement ? (ev.target.dataset.apChoiceId ?? null) : null,
  });
});
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(secondChoice.id)},
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apCancelledEnter = { captureEvents, beforePickerEvents, picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-cancelled-enter": buildCancelledEnterHtml(true),
        "/__test-uncancelled-enter": buildCancelledEnterHtml(false),
      });

      type DomFocus = {
        isBody: boolean;
        inHost: boolean;
        role: string | null;
        choiceId: string | null;
        ariaSelected: string | null;
      };
      type EnterOutcome = {
        width: number;
        mode: "cancelled" | "control";
        beforeFocus: DomFocus;
        afterFocus: DomFocus;
        captureEvents: Array<{ key: string; cancelable: boolean; defaultPrevented: boolean }>;
        beforePickerEvents: Array<{ key: string; defaultPrevented: boolean; targetChoiceId: string | null }>;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        stateFocusedId: string | null;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
        recordedBannerId: string | null;
        commitTargetId: string | null;
        errors: string[];
      };

      const cases: ReadonlyArray<{ mode: "cancelled" | "control"; route: string }> = [
        { mode: "cancelled", route: "/__test-cancelled-enter" },
        { mode: "control", route: "/__test-uncancelled-enter" },
      ];

      try {
        const results: EnterOutcome[] = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          for (const item of cases) {
            const context = await browser.newContext({ viewport: vp });
            const page = await context.newPage();
            const errors: string[] = [];
            page.on("pageerror", (err) => errors.push(err.message));
            page.on("console", (msg) => {
              if (msg.type() === "error") errors.push(msg.text());
            });

            const readFocus = (): Promise<DomFocus> =>
              page.evaluate(() => {
                const host = document.getElementById("host")!;
                const active = document.activeElement;
                return {
                  isBody: active === document.body,
                  inHost: Boolean(active instanceof Node && host.contains(active)),
                  role: active?.getAttribute("role") ?? null,
                  choiceId: active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
                  ariaSelected: active?.getAttribute("aria-selected") ?? null,
                };
              });

            try {
              await page.goto(`${server.baseUrl}${item.route}`, { waitUntil: "load" });
              await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
              await page.locator(`#host [data-ap-choice-id="${secondChoice.id}"]`).focus();
              const beforeFocus = await readFocus();
              await page.keyboard.press("Enter");
              const afterFocus = await readFocus();
              const stateSnapshot = await page.evaluate(() => {
                const host = document.getElementById("host")!;
                const fix = (
                  window as unknown as {
                    __apCancelledEnter: {
                      captureEvents: Array<{ key: string; cancelable: boolean; defaultPrevented: boolean }>;
                      beforePickerEvents: Array<{
                        key: string;
                        defaultPrevented: boolean;
                        targetChoiceId: string | null;
                      }>;
                      picks: Array<{ id: string; label: string }>;
                      pickEvents: Array<{ id: string; label: string }>;
                      handle: {
                        getState: () => {
                          focusedId: string | null;
                          recordState: { status: string; id?: string; label?: string };
                        };
                      };
                    };
                  }
                ).__apCancelledEnter;
                const st = fix.handle.getState();
                const recordedEl = host.querySelector<HTMLElement>('[data-ap-state="recorded"]');
                const commitEl = host.querySelector<HTMLElement>("[data-ap-commit]");
                return {
                  captureEvents: fix.captureEvents.slice(),
                  beforePickerEvents: fix.beforePickerEvents.slice(),
                  picks: fix.picks.slice(),
                  pickEvents: fix.pickEvents.slice(),
                  stateFocusedId: st.focusedId,
                  status: st.recordState.status,
                  recordedId: st.recordState.id ?? null,
                  recordedLabel: st.recordState.label ?? null,
                  recordedBannerId: recordedEl?.dataset.apRecordedId ?? null,
                  commitTargetId: commitEl?.dataset.apTargetId ?? null,
                };
              });
              results.push({
                width: vp.width,
                mode: item.mode,
                beforeFocus,
                afterFocus,
                ...stateSnapshot,
                errors,
              });
            } finally {
              await page.close();
              await context.close();
            }
          }
        }

        for (const r of results) {
          console.log("[answer-pick cancelled-enter]", JSON.stringify(r));
        }

        const focusedSecond: DomFocus = {
          isBody: false,
          inHost: true,
          role: "option",
          choiceId: secondChoice.id,
          ariaSelected: "true",
        };

        expect(results.length).toBe(4);
        expect(
          results.map((r) => ({
            width: r.width,
            mode: r.mode,
            errors: r.errors,
            beforeFocus: r.beforeFocus,
            afterFocus: r.mode === "cancelled" ? r.afterFocus : null,
            captureEvents: r.captureEvents,
            beforePickerEvents: r.beforePickerEvents,
            picks: r.picks,
            pickEvents: r.pickEvents,
            stateFocusedId: r.stateFocusedId,
            status: r.status,
            recordedId: r.recordedId,
            recordedLabel: r.recordedLabel,
            recordedBannerId: r.recordedBannerId,
            commitTargetId: r.commitTargetId,
          })),
        ).toEqual(
          results.map((r) => {
            const cancelled = r.mode === "cancelled";
            return {
              width: r.width,
              mode: r.mode,
              errors: [],
              beforeFocus: focusedSecond,
              afterFocus: cancelled ? focusedSecond : null,
              captureEvents: [{ key: "Enter", cancelable: true, defaultPrevented: cancelled }],
              beforePickerEvents: [{ key: "Enter", defaultPrevented: cancelled, targetChoiceId: secondChoice.id }],
              picks: cancelled ? [] : [{ id: secondChoice.id, label: secondChoice.label }],
              pickEvents: cancelled ? [] : [{ id: secondChoice.id, label: secondChoice.label }],
              stateFocusedId: secondChoice.id,
              status: cancelled ? "idle" : "recorded",
              recordedId: cancelled ? null : secondChoice.id,
              recordedLabel: cancelled ? null : secondChoice.label,
              recordedBannerId: cancelled ? null : secondChoice.id,
              commitTargetId: cancelled ? secondChoice.id : null,
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "filterable picker with document shortcuts handles Space, Enter, and filter digits identically in light DOM and an own open shadow root at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [firstChoice, secondChoice] = FOUR_FERRY_CHOICES;
      const allChoiceIds = FOUR_FERRY_CHOICES.map((c) => c.id);

      const buildEmbeddedHtml = (inShadow: boolean) => {
        const choicesJson = JSON.stringify(FOUR_FERRY_CHOICES).replace(/</g, "\\u003c");
        const hostMarkup = inShadow ? `<div id="shadow-host"></div>` : `<main id="host"></main>`;
        const mountSetup = inShadow
          ? `const outerHost = document.getElementById("shadow-host");
const shadowRoot = outerHost.attachShadow({ mode: "open" });
const mountEl = document.createElement("div");
shadowRoot.append(mountEl);`
          : `const outerHost = document.getElementById("host");
const mountEl = outerHost;`;
        return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}.spacer{height:1800px}</style>
</head><body>${hostMarkup}<div class="spacer"></div><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
${mountSetup}
const picks = [];
const pickEvents = [];
outerHost.addEventListener("cc-pick", (ev) => { pickEvents.push(ev.detail); });
let handle = null;
handle = mountAnswerPick(mountEl, {
  choices: ${choicesJson},
  filterable: true,
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onPick(choice) {
    picks.push(choice);
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apEmbedded = { inShadow: ${inShadow ? "true" : "false"}, picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      };

      const server = startRepoFileServer(repoRoot, {
        "/__test-embedded-light": buildEmbeddedHtml(false),
        "/__test-embedded-shadow": buildEmbeddedHtml(true),
      });

      type EmbeddedSnapshot = {
        inShadow: boolean;
        isBody: boolean;
        activeInOwnRoot: boolean;
        activeRole: string | null;
        activeChoiceId: string | null;
        activeChoiceLabel: string | null;
        activeAriaSelected: string | null;
        activeIsFilter: boolean;
        filterValue: string | null;
        stateFilter: string;
        visibleChoiceIds: string[];
        countText: string | null;
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        windowY: number;
        remainingScrollY: number;
        noticeCount: number;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
      };

      const variants = [
        { name: "light-dom-control", route: "/__test-embedded-light", inShadow: false },
        { name: "own-open-shadow-root", route: "/__test-embedded-shadow", inShadow: true },
      ];

      type GuardCaseSpec = {
        name: string;
        targetKind: "filter" | "option";
        key: "Enter" | " ";
        code: "Enter" | "Space";
        isComposing: boolean;
        ctrlKey: boolean;
        metaKey: boolean;
        altKey: boolean;
      };

      type GuardEventObservation = {
        key: string;
        code: string;
        bubbles: boolean;
        cancelable: boolean;
        composed: boolean;
        isComposing: boolean;
        ctrlKey: boolean;
        metaKey: boolean;
        altKey: boolean;
        defaultPrevented: boolean;
        dispatchResult: boolean;
      };

      type GuardObservation = {
        width: number;
        variant: string;
        inShadow: boolean;
        spec: GuardCaseSpec;
        beforeScrollPositive: boolean;
        beforeOptionOffscreen: boolean;
        canScrollDown: boolean;
        before: EmbeddedSnapshot;
        event: GuardEventObservation;
        after: EmbeddedSnapshot;
        scrollDelta: number;
        errors: string[];
      };

      const guardSpecs: readonly GuardCaseSpec[] = [
        {
          name: "filter-composing-enter",
          targetKind: "filter",
          key: "Enter",
          code: "Enter",
          isComposing: true,
          ctrlKey: false,
          metaKey: false,
          altKey: false,
        },
        {
          name: "filter-ctrl-enter",
          targetKind: "filter",
          key: "Enter",
          code: "Enter",
          isComposing: false,
          ctrlKey: true,
          metaKey: false,
          altKey: false,
        },
        {
          name: "filter-meta-enter",
          targetKind: "filter",
          key: "Enter",
          code: "Enter",
          isComposing: false,
          ctrlKey: false,
          metaKey: true,
          altKey: false,
        },
        {
          name: "filter-alt-enter",
          targetKind: "filter",
          key: "Enter",
          code: "Enter",
          isComposing: false,
          ctrlKey: false,
          metaKey: false,
          altKey: true,
        },
        {
          name: "option-ctrl-space",
          targetKind: "option",
          key: " ",
          code: "Space",
          isComposing: false,
          ctrlKey: true,
          metaKey: false,
          altKey: false,
        },
        {
          name: "option-meta-space",
          targetKind: "option",
          key: " ",
          code: "Space",
          isComposing: false,
          ctrlKey: false,
          metaKey: true,
          altKey: false,
        },
        {
          name: "option-alt-space",
          targetKind: "option",
          key: " ",
          code: "Space",
          isComposing: false,
          ctrlKey: false,
          metaKey: false,
          altKey: true,
        },
      ];

      try {
        const results: Array<{
          width: number;
          name: string;
          inShadow: boolean;
          beforeSpace: EmbeddedSnapshot;
          afterSpace: EmbeddedSnapshot;
          afterEnter: EmbeddedSnapshot;
          beforeFilterType: EmbeddedSnapshot;
          afterFilterType: EmbeddedSnapshot;
          errors: string[];
        }> = [];
        const guardResults: GuardObservation[] = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            for (const variant of variants) {
              const errors: string[] = [];
              const attachErrorListeners = (p: Awaited<ReturnType<typeof context.newPage>>) => {
                p.on("pageerror", (err) => errors.push(err.message));
                p.on("console", (msg) => {
                  if (msg.type() === "error") errors.push(msg.text());
                });
              };

              const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<EmbeddedSnapshot> =>
                p.evaluate(() => {
                  const fix = (
                    window as unknown as {
                      __apEmbedded: {
                        inShadow: boolean;
                        picks: Array<{ id: string; label: string }>;
                        pickEvents: Array<{ id: string; label: string }>;
                        handle: {
                          getState: () => {
                            filter: string;
                            recordState: { status: string; id?: string; label?: string };
                          };
                        };
                      };
                    }
                  ).__apEmbedded;
                  const shadowHost = fix.inShadow ? document.getElementById("shadow-host") : null;
                  const root: Document | ShadowRoot = fix.inShadow ? shadowHost!.shadowRoot! : document;
                  const pickerRoot = root.querySelector("[data-cc-answer-pick]");
                  const active = fix.inShadow
                    ? document.activeElement === shadowHost
                      ? root.activeElement
                      : document.activeElement
                    : document.activeElement;
                  const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                  const isFilter = active instanceof HTMLInputElement && active.dataset.apFilter === "1";
                  const filterEl = root.querySelector<HTMLInputElement>("[data-ap-filter]");
                  const commitEl = root.querySelector<HTMLElement>("[data-ap-commit]");
                  const state = fix.handle.getState();
                  const rs = state.recordState;
                  const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                  return {
                    inShadow: fix.inShadow,
                    isBody: active === document.body,
                    activeInOwnRoot: Boolean(pickerRoot && active instanceof Node && pickerRoot.contains(active)),
                    activeRole: active?.getAttribute("role") ?? null,
                    activeChoiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                    activeChoiceLabel: isOption
                      ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                      : null,
                    activeAriaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                    activeIsFilter: isFilter,
                    filterValue: filterEl ? filterEl.value : null,
                    stateFilter: state.filter,
                    visibleChoiceIds: Array.from(
                      root.querySelectorAll<HTMLElement>("[data-ap-choice-id]"),
                      (el) => el.dataset.apChoiceId ?? "",
                    ),
                    countText: root.querySelector<HTMLElement>("[data-ap-count]")?.textContent ?? null,
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    windowY: Math.round(window.scrollY),
                    remainingScrollY: Math.round(maxScrollY - window.scrollY),
                    noticeCount: root.querySelectorAll("[data-ap-digit-notice]").length,
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                    status: rs.status,
                    recordedId: rs.id ?? null,
                    recordedLabel: rs.label ?? null,
                  };
                });

              const runOptionSpaceEnter = async () => {
                const optionPage = await context.newPage();
                attachErrorListeners(optionPage);
                try {
                  await optionPage.goto(`${server.baseUrl}${variant.route}`, { waitUntil: "load" });
                  await optionPage.waitForFunction(() => document.documentElement.dataset.ready === "1");
                  await optionPage.click(`[data-ap-choice-id="${secondChoice.id}"]`);
                  const beforeSpace = await readSnapshot(optionPage);
                  await optionPage.keyboard.press("Space");
                  await optionPage.evaluate(
                    () =>
                      new Promise<void>((resolveFrame) => {
                        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolveFrame, 100)));
                      }),
                  );
                  const afterSpace = await readSnapshot(optionPage);
                  await optionPage.keyboard.press("Enter");
                  const afterEnter = await readSnapshot(optionPage);
                  return { beforeSpace, afterSpace, afterEnter };
                } finally {
                  await optionPage.close();
                }
              };

              const runFilterType = async () => {
                const filterPage = await context.newPage();
                attachErrorListeners(filterPage);
                try {
                  await filterPage.goto(`${server.baseUrl}${variant.route}`, { waitUntil: "load" });
                  await filterPage.waitForFunction(() => document.documentElement.dataset.ready === "1");
                  await filterPage.click("[data-ap-filter]");
                  const beforeFilterType = await readSnapshot(filterPage);
                  await filterPage.keyboard.type("2");
                  const afterFilterType = await readSnapshot(filterPage);
                  return { beforeFilterType, afterFilterType };
                } finally {
                  await filterPage.close();
                }
              };

              const runGuardCases = async (): Promise<GuardObservation[]> => {
                const guardPage = await context.newPage();
                let caseErrors: string[] = [];
                guardPage.on("pageerror", (err) => caseErrors.push(err.message));
                guardPage.on("console", (msg) => {
                  if (msg.type() === "error") caseErrors.push(msg.text());
                });
                const observations: GuardObservation[] = [];
                try {
                  for (const spec of guardSpecs) {
                    caseErrors = [];
                    await guardPage.goto(`${server.baseUrl}${variant.route}`, { waitUntil: "load" });
                    await guardPage.waitForFunction(() => document.documentElement.dataset.ready === "1");
                    if (spec.targetKind === "filter") {
                      await guardPage.click("[data-ap-filter]");
                      await guardPage.keyboard.type("2");
                    } else {
                      await guardPage.click(`[data-ap-choice-id="${secondChoice.id}"]`);
                    }
                    const beforeOptionOffscreen = await guardPage.evaluate((choiceId) => {
                      const fix = (window as unknown as { __apEmbedded: { inShadow: boolean } }).__apEmbedded;
                      const root: Document | ShadowRoot = fix.inShadow
                        ? document.getElementById("shadow-host")!.shadowRoot!
                        : document;
                      const opt = root.querySelector<HTMLElement>(`[data-ap-choice-id="${choiceId}"]`);
                      if (!opt) return false;
                      const rect = opt.getBoundingClientRect();
                      window.scrollTo(0, Math.ceil(window.scrollY + rect.bottom + 80));
                      const afterRect = opt.getBoundingClientRect();
                      return afterRect.bottom <= 0 || afterRect.top >= window.innerHeight;
                    }, secondChoice.id);
                    const before = await readSnapshot(guardPage);
                    const event = await guardPage.evaluate((s) => {
                      const fix = (window as unknown as { __apEmbedded: { inShadow: boolean } }).__apEmbedded;
                      const shadowHost = fix.inShadow ? document.getElementById("shadow-host") : null;
                      const root: Document | ShadowRoot = fix.inShadow ? shadowHost!.shadowRoot! : document;
                      const active = fix.inShadow
                        ? document.activeElement === shadowHost
                          ? root.activeElement
                          : document.activeElement
                        : document.activeElement;
                      if (!(active instanceof HTMLElement)) {
                        throw new Error(`missing active element for ${s.name}`);
                      }
                      const ev = new KeyboardEvent("keydown", {
                        key: s.key,
                        code: s.code,
                        bubbles: true,
                        cancelable: true,
                        composed: true,
                        isComposing: s.isComposing,
                        ctrlKey: s.ctrlKey,
                        metaKey: s.metaKey,
                        altKey: s.altKey,
                      });
                      const dispatchResult = active.dispatchEvent(ev);
                      return {
                        key: ev.key,
                        code: ev.code,
                        bubbles: ev.bubbles,
                        cancelable: ev.cancelable,
                        composed: ev.composed,
                        isComposing: ev.isComposing,
                        ctrlKey: ev.ctrlKey,
                        metaKey: ev.metaKey,
                        altKey: ev.altKey,
                        defaultPrevented: ev.defaultPrevented,
                        dispatchResult,
                      };
                    }, spec);
                    await guardPage.evaluate(
                      () =>
                        new Promise<void>((resolveFrame) => {
                          requestAnimationFrame(() => requestAnimationFrame(() => resolveFrame()));
                        }),
                    );
                    const after = await readSnapshot(guardPage);
                    observations.push({
                      width: vp.width,
                      variant: variant.name,
                      inShadow: variant.inShadow,
                      spec,
                      beforeScrollPositive: before.windowY > 0,
                      beforeOptionOffscreen,
                      canScrollDown: before.remainingScrollY > 200,
                      before,
                      event,
                      after,
                      scrollDelta: after.windowY - before.windowY,
                      errors: caseErrors.slice(),
                    });
                  }
                } finally {
                  await guardPage.close();
                }
                return observations;
              };

              const optionRun = await runOptionSpaceEnter();
              const filterRun = await runFilterType();
              const guardRun = await runGuardCases();

              results.push({
                width: vp.width,
                name: variant.name,
                inShadow: variant.inShadow,
                beforeSpace: optionRun.beforeSpace,
                afterSpace: optionRun.afterSpace,
                afterEnter: optionRun.afterEnter,
                beforeFilterType: filterRun.beforeFilterType,
                afterFilterType: filterRun.afterFilterType,
                errors,
              });
              guardResults.push(...guardRun);
            }
          } finally {
            await context.close();
          }
        }

        for (const result of results) {
          console.log("[answer-pick embedded]", JSON.stringify(result));
        }
        for (const guardResult of guardResults) {
          console.log("[answer-pick embedded-guards]", JSON.stringify(guardResult));
        }

        const expectedIdleBase = (inShadow: boolean) => ({
          inShadow,
          isBody: false,
          activeInOwnRoot: true,
          noticeCount: 0,
          picks: [],
          pickEvents: [],
          status: "idle",
          recordedId: null,
          recordedLabel: null,
        });

        const expectedOption2 = (inShadow: boolean) => ({
          ...expectedIdleBase(inShadow),
          activeRole: "option",
          activeChoiceId: secondChoice.id,
          activeChoiceLabel: secondChoice.label,
          activeAriaSelected: "true",
          activeIsFilter: false,
          filterValue: "",
          stateFilter: "",
          visibleChoiceIds: allChoiceIds,
          countText: "4 of 4",
          commitTargetId: secondChoice.id,
          commitTargetLabel: secondChoice.label,
        });

        const expectedFilter = (inShadow: boolean, query: string, visible: string[], target: PickChoice) => ({
          ...expectedIdleBase(inShadow),
          activeRole: null,
          activeChoiceId: null,
          activeChoiceLabel: null,
          activeAriaSelected: null,
          activeIsFilter: true,
          filterValue: query,
          stateFilter: query,
          visibleChoiceIds: visible,
          countText: `${visible.length} of 4`,
          commitTargetId: target.id,
          commitTargetLabel: target.label,
        });

        const stripScroll = ({ windowY: _windowY, remainingScrollY: _remainingScrollY, ...rest }: EmbeddedSnapshot) =>
          rest;

        expect(results.length).toBe(variants.length * 2);
        expect(
          results.map((r) => ({
            width: r.width,
            name: r.name,
            errors: r.errors,
            canScrollDown: r.beforeSpace.remainingScrollY > 200,
            spaceScrollDelta: r.afterSpace.windowY - r.beforeSpace.windowY,
            beforeSpace: stripScroll(r.beforeSpace),
            afterSpace: stripScroll(r.afterSpace),
            afterEnter: {
              picks: r.afterEnter.picks,
              pickEvents: r.afterEnter.pickEvents,
              status: r.afterEnter.status,
              recordedId: r.afterEnter.recordedId,
              recordedLabel: r.afterEnter.recordedLabel,
              noticeCount: r.afterEnter.noticeCount,
            },
            beforeFilterType: stripScroll(r.beforeFilterType),
            afterFilterType: stripScroll(r.afterFilterType),
          })),
        ).toEqual(
          results.map((r) => ({
            width: r.width,
            name: r.name,
            errors: [],
            canScrollDown: true,
            spaceScrollDelta: 0,
            beforeSpace: expectedOption2(r.inShadow),
            afterSpace: expectedOption2(r.inShadow),
            afterEnter: {
              picks: [{ id: secondChoice.id, label: secondChoice.label }],
              pickEvents: [{ id: secondChoice.id, label: secondChoice.label }],
              status: "recorded",
              recordedId: secondChoice.id,
              recordedLabel: secondChoice.label,
              noticeCount: 0,
            },
            beforeFilterType: expectedFilter(r.inShadow, "", allChoiceIds, firstChoice),
            afterFilterType: expectedFilter(r.inShadow, "2", [secondChoice.id], secondChoice),
          })),
        );

        expect(guardResults.length).toBe(variants.length * 2 * guardSpecs.length);
        expect(
          guardResults.map((r) => ({
            width: r.width,
            variant: r.variant,
            caseName: r.spec.name,
            errors: r.errors,
            beforeScrollPositive: r.beforeScrollPositive,
            beforeOptionOffscreen: r.beforeOptionOffscreen,
            canScrollDown: r.canScrollDown,
            before: stripScroll(r.before),
            event: r.event,
            after: stripScroll(r.after),
            scrollDelta: r.scrollDelta,
          })),
        ).toEqual(
          guardResults.map((r) => {
            const expectedState =
              r.spec.targetKind === "filter"
                ? expectedFilter(r.inShadow, "2", [secondChoice.id], secondChoice)
                : expectedOption2(r.inShadow);
            return {
              width: r.width,
              variant: r.variant,
              caseName: r.spec.name,
              errors: [],
              beforeScrollPositive: true,
              beforeOptionOffscreen: true,
              canScrollDown: true,
              before: expectedState,
              event: {
                key: r.spec.key,
                code: r.spec.code,
                bubbles: true,
                cancelable: true,
                composed: true,
                isComposing: r.spec.isComposing,
                ctrlKey: r.spec.ctrlKey,
                metaKey: r.spec.metaKey,
                altKey: r.spec.altKey,
                defaultPrevented: false,
                dispatchResult: true,
              },
              after: expectedState,
              scrollDelta: 0,
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  const PICKER_A_CHOICES: readonly [PickChoice, PickChoice, PickChoice, PickChoice] = [
    { id: "bakery-1", label: "Sourdough loaf" },
    { id: "bakery-2", label: "Rye boule" },
    { id: "bakery-3", label: "Sesame batard" },
    { id: "bakery-4", label: "Oat pullman" },
  ];
  const PICKER_B_CHOICES: readonly [PickChoice, PickChoice, PickChoice, PickChoice] = [
    { id: "roast-1", label: "Citrus washed" },
    { id: "roast-2", label: "Honey process" },
    { id: "roast-3", label: "Cocoa natural" },
    { id: "roast-4", label: "Decaf swiss water" },
  ];

  test(
    "two document-bound pickers keep digit, Enter, and ArrowDown scoped to the focused picker in both mount orders at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, aSecond, aThird] = PICKER_A_CHOICES;
      const [bFirst] = PICKER_B_CHOICES;

      const buildDualPickerHtml = (mountOrder: "a-then-b" | "b-then-a") => {
        const choicesAJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");
        const choicesBJson = JSON.stringify(PICKER_B_CHOICES).replace(/</g, "\\u003c");
        return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:16px}</style>
</head><body>
<section id="host-a" aria-label="Picker A"></section>
<section id="host-b" aria-label="Picker B"></section>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const hostA = document.getElementById("host-a");
const hostB = document.getElementById("host-b");
const tracker = {
  a: { picks: [], pickEvents: [], focusEvents: [], handle: null },
  b: { picks: [], pickEvents: [], focusEvents: [], handle: null },
};
function mountOne(key, host, choices) {
  const rec = tracker[key];
  host.addEventListener("cc-pick", (ev) => { rec.pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
  rec.handle = mountAnswerPick(host, {
    choices,
    commitOnOptionEnter: true,
    shortcutTarget: document,
    onFocus(choice) { rec.focusEvents.push({ id: choice.id, label: choice.label }); },
    onPick(choice) {
      rec.picks.push({ id: choice.id, label: choice.label });
      if (rec.handle) rec.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
    },
  });
}
for (const key of ${mountOrder === "a-then-b" ? '["a", "b"]' : '["b", "a"]'}) {
  if (key === "a") mountOne("a", hostA, ${choicesAJson});
  else mountOne("b", hostB, ${choicesBJson});
}
window.__apDual = { mountOrder: ${JSON.stringify(mountOrder)}, tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      };

      const server = startRepoFileServer(repoRoot, {
        "/__test-dual-a-then-b": buildDualPickerHtml("a-then-b"),
        "/__test-dual-b-then-a": buildDualPickerHtml("b-then-a"),
      });

      type ChoiceEvent = { id: string; label: string };
      type PickerSnapshot = {
        stateFocusedId: string | null;
        selectedOptionIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        focusEvents: ChoiceEvent[];
        picks: ChoiceEvent[];
        pickEvents: ChoiceEvent[];
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
        noticeCount: number;
      };
      type DualSnapshot = {
        activeFocus: {
          owner: "a" | "b" | "body" | "other";
          role: string | null;
          choiceId: string | null;
          choiceLabel: string | null;
          ariaSelected: string | null;
        };
        pickerA: PickerSnapshot;
        pickerB: PickerSnapshot;
      };

      const mountOrders: ReadonlyArray<{ name: "a-then-b" | "b-then-a"; route: string }> = [
        { name: "a-then-b", route: "/__test-dual-a-then-b" },
        { name: "b-then-a", route: "/__test-dual-b-then-a" },
      ];
      const idlePicker = (choice: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnapshot => ({
        stateFocusedId: choice.id,
        selectedOptionIds: [choice.id],
        commitTargetId: choice.id,
        commitTargetLabel: choice.label,
        focusEvents,
        picks: [],
        pickEvents: [],
        status: "idle",
        recordedId: null,
        recordedLabel: null,
        noticeCount: 0,
      });
      const focusedOption = (owner: "a" | "b", choice: PickChoice) => ({
        owner,
        role: "option",
        choiceId: choice.id,
        choiceLabel: choice.label,
        ariaSelected: "true",
      });

      try {
        const digitResults: Array<{
          width: number;
          mountOrder: "a-then-b" | "b-then-a";
          beforeDigit: DualSnapshot;
          afterDigit: DualSnapshot;
          afterEnter: DualSnapshot;
          errors: string[];
        }> = [];
        const controlResults: Array<{
          width: number;
          mountOrder: "a-then-b" | "b-then-a";
          beforeArrowDown: DualSnapshot;
          afterArrowDown: DualSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<DualSnapshot> =>
              p.evaluate(() => {
                type TrackerEntry = {
                  picks: ChoiceEvent[];
                  pickEvents: ChoiceEvent[];
                  focusEvents: ChoiceEvent[];
                  handle: {
                    getState: () => {
                      focusedId: string | null;
                      recordState: { status: string; id?: string; label?: string };
                    };
                  };
                };
                const fix = (window as unknown as { __apDual: { tracker: { a: TrackerEntry; b: TrackerEntry } } })
                  .__apDual;
                const hostA = document.getElementById("host-a")!;
                const hostB = document.getElementById("host-b")!;
                const active = document.activeElement;
                const owner: "a" | "b" | "body" | "other" =
                  active === document.body
                    ? "body"
                    : active instanceof Node && hostA.contains(active)
                      ? "a"
                      : active instanceof Node && hostB.contains(active)
                        ? "b"
                        : "other";
                const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                const readPicker = (host: HTMLElement, rec: TrackerEntry): PickerSnapshot => {
                  const st = rec.handle.getState();
                  const commitEl = host.querySelector<HTMLElement>("[data-ap-commit]");
                  return {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(
                      host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'),
                      (el) => el.dataset.apChoiceId ?? "",
                    ),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: rec.focusEvents.slice(),
                    picks: rec.picks.slice(),
                    pickEvents: rec.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    recordedLabel: st.recordState.label ?? null,
                    noticeCount: host.querySelectorAll("[data-ap-digit-notice]").length,
                  };
                };
                return {
                  activeFocus: {
                    owner,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                    choiceLabel: isOption
                      ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                      : null,
                    ariaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                  },
                  pickerA: readPicker(hostA, fix.tracker.a),
                  pickerB: readPicker(hostB, fix.tracker.b),
                };
              });

            const withFocusedAFirst = async <T>(
              route: string,
              run: (p: Awaited<ReturnType<typeof context.newPage>>, errors: string[]) => Promise<T>,
            ): Promise<T> => {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
              });
              try {
                await p.goto(`${server.baseUrl}${route}`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                await p.click(`#host-a [data-ap-choice-id="${aFirst.id}"]`);
                return await run(p, errors);
              } finally {
                await p.close();
              }
            };

            for (const order of mountOrders) {
              digitResults.push(
                await withFocusedAFirst(order.route, async (p, errors) => {
                  const beforeDigit = await readSnapshot(p);
                  await p.keyboard.press("3");
                  const afterDigit = await readSnapshot(p);
                  await p.keyboard.press("Enter");
                  const afterEnter = await readSnapshot(p);
                  return { width: vp.width, mountOrder: order.name, beforeDigit, afterDigit, afterEnter, errors };
                }),
              );
              controlResults.push(
                await withFocusedAFirst(order.route, async (p, errors) => {
                  const beforeArrowDown = await readSnapshot(p);
                  await p.keyboard.press("ArrowDown");
                  const afterArrowDown = await readSnapshot(p);
                  return { width: vp.width, mountOrder: order.name, beforeArrowDown, afterArrowDown, errors };
                }),
              );
            }
          } finally {
            await context.close();
          }
        }

        for (const result of controlResults) {
          console.log("[answer-pick dual-arrow-control]", JSON.stringify(result));
        }
        for (const result of digitResults) {
          console.log("[answer-pick dual-digit]", JSON.stringify(result));
        }

        expect(controlResults.length).toBe(mountOrders.length * 2);
        expect(controlResults).toEqual(
          controlResults.map((r) => ({
            width: r.width,
            mountOrder: r.mountOrder,
            errors: [],
            beforeArrowDown: {
              activeFocus: focusedOption("a", aFirst),
              pickerA: idlePicker(aFirst),
              pickerB: idlePicker(bFirst),
            },
            afterArrowDown: {
              activeFocus: focusedOption("a", aSecond),
              pickerA: idlePicker(aSecond, [{ id: aSecond.id, label: aSecond.label }]),
              pickerB: idlePicker(bFirst),
            },
          })),
        );

        expect(digitResults.length).toBe(mountOrders.length * 2);
        expect(
          digitResults.map((r) => ({
            width: r.width,
            mountOrder: r.mountOrder,
            errors: r.errors,
            beforeDigit: r.beforeDigit,
            afterDigit: r.afterDigit,
            afterEnter: {
              pickerA: {
                picks: r.afterEnter.pickerA.picks,
                pickEvents: r.afterEnter.pickerA.pickEvents,
                focusEvents: r.afterEnter.pickerA.focusEvents,
                status: r.afterEnter.pickerA.status,
                recordedId: r.afterEnter.pickerA.recordedId,
                recordedLabel: r.afterEnter.pickerA.recordedLabel,
                noticeCount: r.afterEnter.pickerA.noticeCount,
              },
              pickerB: r.afterEnter.pickerB,
            },
          })),
        ).toEqual(
          digitResults.map((r) => ({
            width: r.width,
            mountOrder: r.mountOrder,
            errors: [],
            beforeDigit: {
              activeFocus: focusedOption("a", aFirst),
              pickerA: idlePicker(aFirst),
              pickerB: idlePicker(bFirst),
            },
            afterDigit: {
              activeFocus: focusedOption("a", aThird),
              pickerA: idlePicker(aThird, [{ id: aThird.id, label: aThird.label }]),
              pickerB: idlePicker(bFirst),
            },
            afterEnter: {
              pickerA: {
                picks: [{ id: aThird.id, label: aThird.label }],
                pickEvents: [{ id: aThird.id, label: aThird.label }],
                focusEvents: [{ id: aThird.id, label: aThird.label }],
                status: "recorded",
                recordedId: aThird.id,
                recordedLabel: aThird.label,
                noticeCount: 0,
              },
              pickerB: idlePicker(bFirst),
            },
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "digit 3 from verified body focus moves at most one of two sibling document-bound pickers in both mount orders while single control focuses third at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, , aThird] = PICKER_A_CHOICES;
      const [bFirst, , bThird] = PICKER_B_CHOICES;

      type Mode = "single-control" | "a-then-b" | "b-then-a";
      type ChoiceEvent = { id: string; label: string };
      type KeyTarget = { key: string; targetTag: string | null; targetIsBody: boolean; activeTag: string | null; activeIsBody: boolean };
      type FocusSnap = { owner: "a" | "b" | "body" | "other"; tagName: string | null; isBody: boolean; role: string | null; choiceId: string | null; choiceLabel: string | null; ariaSelected: string | null };
      type PickerSnap = { stateFocusedId: string | null; selectedOptionIds: string[]; commitTargetId: string | null; commitTargetLabel: string | null; focusEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; status: string; recordedId: string | null; noticeCount: number };
      type PageSnap = { originalTargets: KeyTarget[]; activeFocus: FocusSnap; pickerA: PickerSnap; pickerB: PickerSnap | null };
      type Row = { width: number; mode: Mode; originalTargets: KeyTarget[]; beforeFocus: FocusSnap; afterFocus: FocusSnap; beforePickerA: PickerSnap; beforePickerB: PickerSnap | null; afterPickerA: PickerSnap; afterPickerB: PickerSnap | null; respondedPickers: Array<"a" | "b">; errors: string[] };

      const choicesAJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");
      const choicesBJson = JSON.stringify(PICKER_B_CHOICES).replace(/</g, "\\u003c");
      const buildHtml = (mode: Mode) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:16px}</style>
</head><body>
<section id="host-a" aria-label="Picker A"></section>
${mode !== "single-control" ? '<section id="host-b" aria-label="Picker B"></section>' : ""}
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const hostA = document.getElementById("host-a");
const hostB = document.getElementById("host-b");
const keyEvents = [];
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "3") return;
  keyEvents.push({
    key: ev.key,
    targetTag: ev.target instanceof Element ? ev.target.tagName : null,
    targetIsBody: ev.target === document.body,
    activeTag: document.activeElement instanceof Element ? document.activeElement.tagName : null,
    activeIsBody: document.activeElement === document.body,
  });
}, true);
const tracker = { a: null, b: null };
function mountOne(key, host, choices) {
  const rec = { picks: [], pickEvents: [], focusEvents: [], handle: null };
  tracker[key] = rec;
  host.addEventListener("cc-pick", (ev) => { rec.pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
  rec.handle = mountAnswerPick(host, {
    choices,
    focusedId: choices[0].id,
    digitFocus: true,
    shortcutTarget: document,
    onFocus(choice) { rec.focusEvents.push({ id: choice.id, label: choice.label }); },
    onPick(choice) {
      rec.picks.push({ id: choice.id, label: choice.label });
      if (rec.handle) rec.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
    },
  });
}
for (const key of ${mode === "single-control" ? '["a"]' : mode === "a-then-b" ? '["a", "b"]' : '["b", "a"]'}) {
  if (key === "a" && hostA) mountOne("a", hostA, ${choicesAJson});
  else if (key === "b" && hostB) mountOne("b", hostB, ${choicesBJson});
}
window.__apBodyDigit = { keyEvents, tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const cases: ReadonlyArray<{ mode: Mode; route: string }> = [
        { mode: "single-control", route: "/__test-body-digit-single" },
        { mode: "a-then-b", route: "/__test-body-digit-a-then-b" },
        { mode: "b-then-a", route: "/__test-body-digit-b-then-a" },
      ];
      const server = startRepoFileServer(
        repoRoot,
        Object.fromEntries(cases.map((c) => [c.route, buildHtml(c.mode)])),
      );
      const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
      const bodyFocus: FocusSnap = { owner: "body", tagName: "BODY", isBody: true, role: null, choiceId: null, choiceLabel: null, ariaSelected: null };
      const focusedOption = (owner: "a" | "b", c: PickChoice): FocusSnap => ({ owner, tagName: "DIV", isBody: false, role: "option", choiceId: c.id, choiceLabel: c.label, ariaSelected: "true" });
      const idlePicker = (c: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnap => ({
        stateFocusedId: c.id,
        selectedOptionIds: [c.id],
        commitTargetId: c.id,
        commitTargetLabel: c.label,
        focusEvents,
        picks: [],
        pickEvents: [],
        status: "idle",
        recordedId: null,
        noticeCount: 0,
      });
      const aUntouched = idlePicker(aFirst);
      const bUntouched = idlePicker(bFirst);
      const aThirdState = idlePicker(aThird, [{ id: aThird.id, label: aThird.label }]);
      const bThirdState = idlePicker(bThird, [{ id: bThird.id, label: bThird.label }]);
      const expectedTarget: KeyTarget[] = [{ key: "3", targetTag: "BODY", targetIsBody: true, activeTag: "BODY", activeIsBody: true }];

      try {
        const rows: Row[] = [];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<PageSnap> =>
              p.evaluate(() => {
                type Entry = { picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; focusEvents: ChoiceEvent[]; handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } } } };
                const fix = (window as unknown as { __apBodyDigit: { keyEvents: KeyTarget[]; tracker: { a: Entry; b: Entry | null } } }).__apBodyDigit;
                const hostA = document.getElementById("host-a");
                const hostB = document.getElementById("host-b");
                const active = document.activeElement;
                const owner: "a" | "b" | "body" | "other" =
                  active === document.body ? "body"
                  : active instanceof Node && hostA && hostA.contains(active) ? "a"
                  : active instanceof Node && hostB && hostB.contains(active) ? "b" : "other";
                const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                const readPicker = (host: HTMLElement, rec: Entry): PickerSnap => {
                  const st = rec.handle.getState();
                  const commitEl = host.querySelector<HTMLElement>("[data-ap-commit]");
                  return {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'), (el) => el.dataset.apChoiceId ?? ""),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: rec.focusEvents.slice(),
                    picks: rec.picks.slice(),
                    pickEvents: rec.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    noticeCount: host.querySelectorAll("[data-ap-digit-notice]").length,
                  };
                };
                return {
                  originalTargets: fix.keyEvents.slice(),
                  activeFocus: {
                    owner,
                    tagName: active instanceof Element ? active.tagName : null,
                    isBody: active === document.body,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                    choiceLabel: isOption ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null) : null,
                    ariaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                  },
                  pickerA: readPicker(hostA!, fix.tracker.a),
                  pickerB: hostB && fix.tracker.b ? readPicker(hostB, fix.tracker.b) : null,
                };
              });

            for (const item of cases) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
              try {
                await p.goto(`${server.baseUrl}${item.route}`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                const before = await readSnapshot(p);
                await p.keyboard.press("3");
                const after = await readSnapshot(p);
                rows.push({
                  width: vp.width,
                  mode: item.mode,
                  originalTargets: after.originalTargets,
                  beforeFocus: before.activeFocus,
                  afterFocus: after.activeFocus,
                  beforePickerA: before.pickerA,
                  beforePickerB: before.pickerB,
                  afterPickerA: after.pickerA,
                  afterPickerB: after.pickerB,
                  respondedPickers: [
                    ...(!sameJson(after.pickerA, aUntouched) ? (["a"] as const) : []),
                    ...(after.pickerB && !sameJson(after.pickerB, bUntouched) ? (["b"] as const) : []),
                  ],
                  errors,
                });
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick body-digit]", JSON.stringify(row));
        }

        const isValidDual = (r: Row): boolean =>
          r.afterPickerB !== null &&
          ((sameJson(r.afterFocus, bodyFocus) && sameJson(r.afterPickerA, aUntouched) && sameJson(r.afterPickerB, bUntouched)) ||
            (sameJson(r.afterFocus, focusedOption("a", aThird)) && sameJson(r.afterPickerA, aThirdState) && sameJson(r.afterPickerB, bUntouched)) ||
            (sameJson(r.afterFocus, focusedOption("b", bThird)) && sameJson(r.afterPickerA, aUntouched) && sameJson(r.afterPickerB, bThirdState)));
        const hasNoPicks = (p: PickerSnap | null) =>
          p === null || (p.picks.length === 0 && p.pickEvents.length === 0 && p.status === "idle");

        expect(rows.length).toBe(6);
        expect(
          rows.map((r) => ({
            width: r.width,
            mode: r.mode,
            errors: r.errors,
            beforeFocus: r.beforeFocus,
            originalTargets: r.originalTargets,
            beforePickerA: r.beforePickerA,
            beforePickerB: r.beforePickerB,
            noPicks: hasNoPicks(r.afterPickerA) && hasNoPicks(r.afterPickerB),
            ...(r.mode === "single-control"
              ? { afterFocus: r.afterFocus, afterPickerA: r.afterPickerA, afterPickerB: r.afterPickerB }
              : {
                  respondedCountAtMostOne: r.respondedPickers.length <= 1,
                  respondedPickers: r.respondedPickers.length <= 1 ? "at-most-one" : r.respondedPickers.join("+"),
                  matchesValidDualOutcome: isValidDual(r),
                }),
          })),
        ).toEqual(
          rows.map((r) => ({
            width: r.width,
            mode: r.mode,
            errors: [],
            beforeFocus: bodyFocus,
            originalTargets: expectedTarget,
            beforePickerA: aUntouched,
            beforePickerB: r.mode === "single-control" ? null : bUntouched,
            noPicks: true,
            ...(r.mode === "single-control"
              ? { afterFocus: focusedOption("a", aThird), afterPickerA: aThirdState, afterPickerB: null }
              : { respondedCountAtMostOne: true, respondedPickers: "at-most-one", matchesValidDualOutcome: true }),
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "ArrowDown in an external two-line textarea keeps focus and moves the caret to the second line without picker action at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [, aSecond] = PICKER_A_CHOICES;
      const initialNote = "First memo line\nSecond memo line";
      const newlineIdx = initialNote.indexOf("\n");
      const choicesJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");

      const textareaHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>
body{margin:0;padding:12px;display:grid;gap:14px}
#outside-note{width:240px;max-width:100%;font:14px/1.4 monospace}
</style>
</head><body>
<textarea id="outside-note" rows="3" cols="24" aria-label="Outside note"></textarea>
<main id="host"></main>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const note = document.getElementById("outside-note");
note.value = ${JSON.stringify(initialNote)};
const host = document.getElementById("host");
const picks = [];
const pickEvents = [];
const focusEvents = [];
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(aSecond.id)},
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onFocus(choice) { focusEvents.push({ id: choice.id, label: choice.label }); },
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apTextarea = { picks, pickEvents, focusEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-outside-textarea": textareaHtml,
      });

      type TextareaSnapshot = {
        activeTag: string | null;
        activeId: string | null;
        activeRole: string | null;
        activeInPicker: boolean;
        activeChoiceId: string | null;
        textareaValue: string;
        selectionStart: number;
        selectionEnd: number;
        caretLine: number;
        selectionCollapsed: boolean;
        pickerFocusedId: string | null;
        selectedOptionIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        focusEvents: Array<{ id: string; label: string }>;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
      };

      try {
        const results: Array<{
          width: number;
          beforeArrowDown: TextareaSnapshot;
          afterArrowDown: TextareaSnapshot;
          errors: string[];
        }> = [];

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

          const readSnapshot = (): Promise<TextareaSnapshot> =>
            page.evaluate(() => {
              const note = document.getElementById("outside-note") as HTMLTextAreaElement;
              const host = document.getElementById("host")!;
              const active = document.activeElement;
              const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
              const fix = (
                window as unknown as {
                  __apTextarea: {
                    picks: Array<{ id: string; label: string }>;
                    pickEvents: Array<{ id: string; label: string }>;
                    focusEvents: Array<{ id: string; label: string }>;
                    handle: {
                      getState: () => {
                        focusedId: string | null;
                        recordState: { status: string; id?: string; label?: string };
                      };
                    };
                  };
                }
              ).__apTextarea;
              const st = fix.handle.getState();
              const commitEl = host.querySelector<HTMLElement>("[data-ap-commit]");
              const selectionStart = note.selectionStart ?? -1;
              const selectionEnd = note.selectionEnd ?? -1;
              const caretLine = selectionStart >= 0 ? note.value.slice(0, selectionStart).split("\n").length : 0;
              return {
                activeTag: active instanceof Element ? active.tagName : null,
                activeId: active instanceof Element && active.id ? active.id : null,
                activeRole: active?.getAttribute("role") ?? null,
                activeInPicker: Boolean(active instanceof Node && host.contains(active)),
                activeChoiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                textareaValue: note.value,
                selectionStart,
                selectionEnd,
                caretLine,
                selectionCollapsed: selectionStart === selectionEnd,
                pickerFocusedId: st.focusedId,
                selectedOptionIds: Array.from(
                  host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'),
                  (el) => el.dataset.apChoiceId ?? "",
                ),
                commitTargetId: commitEl?.dataset.apTargetId ?? null,
                commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                focusEvents: fix.focusEvents.slice(),
                picks: fix.picks.slice(),
                pickEvents: fix.pickEvents.slice(),
                status: st.recordState.status,
                recordedId: st.recordState.id ?? null,
                recordedLabel: st.recordState.label ?? null,
              };
            });

          try {
            await page.goto(`${server.baseUrl}/__test-outside-textarea`, { waitUntil: "load" });
            await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
            await page.click("#outside-note");
            await page.evaluate(() => {
              const note = document.getElementById("outside-note");
              if (!(note instanceof HTMLTextAreaElement)) throw new Error("missing outside textarea");
              note.setSelectionRange(4, 4);
            });
            const beforeArrowDown = await readSnapshot();
            await page.keyboard.press("ArrowDown");
            const afterArrowDown = await readSnapshot();
            results.push({ width: vp.width, beforeArrowDown, afterArrowDown, errors });
          } finally {
            await page.close();
            await context.close();
          }
        }

        for (const result of results) {
          console.log("[answer-pick outside-textarea]", JSON.stringify(result));
        }

        const expectedBase = {
          activeTag: "TEXTAREA",
          activeId: "outside-note",
          activeRole: null,
          activeInPicker: false,
          activeChoiceId: null,
          textareaValue: initialNote,
          selectionCollapsed: true,
          pickerFocusedId: aSecond.id,
          selectedOptionIds: [aSecond.id],
          commitTargetId: aSecond.id,
          commitTargetLabel: aSecond.label,
          focusEvents: [],
          picks: [],
          pickEvents: [],
          status: "idle",
          recordedId: null,
          recordedLabel: null,
        };

        expect(results.length).toBe(2);
        expect(
          results.map((r) => {
            const { selectionStart, selectionEnd: _end, caretLine, ...afterRest } = r.afterArrowDown;
            return {
              width: r.width,
              errors: r.errors,
              beforeArrowDown: r.beforeArrowDown,
              afterArrowDown: {
                ...afterRest,
                caretOnSecondLine: caretLine === 2 && selectionStart > newlineIdx && selectionStart <= initialNote.length,
              },
            };
          }),
        ).toEqual(
          results.map((r) => ({
            width: r.width,
            errors: [],
            beforeArrowDown: { ...expectedBase, selectionStart: 4, selectionEnd: 4, caretLine: 1 },
            afterArrowDown: { ...expectedBase, caretOnSecondLine: true },
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "digit 3 in focused outside empty contenteditable, plaintext-only, role=textbox, and true contenteditable editors keeps outside focus without picker action at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst] = PICKER_A_CHOICES;
      const choicesJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");

      type Mode = "empty-contenteditable" | "plaintext-only" | "role-textbox" | "true-contenteditable-control";
      type ModeSpec = { mode: Mode; id: string; role: string | null; contenteditableAttr: string | null; isContentEditable: boolean; tabindexAttr: string | null };
      type FocusOwner = Mode | "picker-option" | "body" | "other";
      type ChoiceEvent = { id: string; label: string };
      type KeyTarget = { key: string; targetTag: string | null; targetId: string | null; targetRole: string | null; targetContenteditable: string | null; targetIsContentEditable: boolean; activeTag: string | null; activeId: string | null; activeChoiceId: string | null };
      type FocusSnap = { owner: FocusOwner; tagName: string | null; id: string | null; role: string | null; contenteditableAttr: string | null; isContentEditable: boolean; tabindexAttr: string | null; isBody: boolean; inPicker: boolean; choiceId: string | null; choiceLabel: string | null; ariaSelected: string | null };
      type PickerSnap = { stateFocusedId: string | null; selectedOptionIds: string[]; commitTargetId: string | null; commitTargetLabel: string | null; focusEvents: ChoiceEvent[]; undoEvents: ChoiceEvent[]; changeEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; status: string; recordedId: string | null; noticeCount: number };
      type PageSnap = { originalTargets: KeyTarget[]; activeFocus: FocusSnap; editorText: string; picker: PickerSnap };
      type Row = { width: number; mode: Mode; originalTargets: KeyTarget[]; beforeFocus: FocusSnap; afterFocus: FocusSnap; beforeEditorText: string; afterEditorText: string; beforePicker: PickerSnap; afterPicker: PickerSnap; errors: string[] };

      const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:12px}#outside-editors{display:grid;gap:8px}.outside-editor{min-height:28px;padding:4px 8px;border:1px solid #999;font:14px/1.4 sans-serif}</style>
</head><body>
<div id="outside-editors">
  <div id="outside-empty-ce" class="outside-editor" contenteditable="" aria-label="Empty contenteditable editor"></div>
  <div id="outside-plaintext-ce" class="outside-editor" contenteditable="plaintext-only" aria-label="Plaintext-only editor"></div>
  <div id="outside-role-textbox" class="outside-editor" role="textbox" tabindex="0" aria-label="Role-only textbox"></div>
  <div id="outside-true-ce" class="outside-editor" contenteditable="true" aria-label="True contenteditable control"></div>
</div>
<main id="host"></main>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const keyEvents = [];
const focusEvents = [];
const undoEvents = [];
const changeEvents = [];
const picks = [];
const pickEvents = [];
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "3") return;
  const target = ev.target instanceof Element ? ev.target : null;
  const active = document.activeElement instanceof Element ? document.activeElement : null;
  keyEvents.push({
    key: ev.key,
    targetTag: target ? target.tagName : null,
    targetId: target ? target.id || null : null,
    targetRole: target ? target.getAttribute("role") : null,
    targetContenteditable: target ? target.getAttribute("contenteditable") : null,
    targetIsContentEditable: target instanceof HTMLElement ? target.isContentEditable : false,
    activeTag: active ? active.tagName : null,
    activeId: active ? active.id || null : null,
    activeChoiceId: active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
  });
}, true);
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(aFirst.id)},
  digitFocus: true,
  shortcutTarget: document,
  onFocus(choice) { focusEvents.push({ id: choice.id, label: choice.label }); },
  onUndo(rec) { undoEvents.push({ id: rec.id, label: rec.label }); },
  onChange(rec) { changeEvents.push({ id: rec.id, label: rec.label }); },
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apOutsideEditor = { keyEvents, focusEvents, undoEvents, changeEvents, picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, { "/__test-outside-editor": html });
      const modeSpecs: Record<Mode, ModeSpec> = {
        "empty-contenteditable": { mode: "empty-contenteditable", id: "outside-empty-ce", role: null, contenteditableAttr: "", isContentEditable: true, tabindexAttr: null },
        "plaintext-only": { mode: "plaintext-only", id: "outside-plaintext-ce", role: null, contenteditableAttr: "plaintext-only", isContentEditable: true, tabindexAttr: null },
        "role-textbox": { mode: "role-textbox", id: "outside-role-textbox", role: "textbox", contenteditableAttr: null, isContentEditable: false, tabindexAttr: "0" },
        "true-contenteditable-control": { mode: "true-contenteditable-control", id: "outside-true-ce", role: null, contenteditableAttr: "true", isContentEditable: true, tabindexAttr: null },
      };
      const modes: readonly ModeSpec[] = [
        modeSpecs["empty-contenteditable"],
        modeSpecs["plaintext-only"],
        modeSpecs["role-textbox"],
        modeSpecs["true-contenteditable-control"],
      ];
      const untouchedPicker: PickerSnap = {
        stateFocusedId: aFirst.id,
        selectedOptionIds: [aFirst.id],
        commitTargetId: aFirst.id,
        commitTargetLabel: aFirst.label,
        focusEvents: [],
        undoEvents: [],
        changeEvents: [],
        picks: [],
        pickEvents: [],
        status: "idle",
        recordedId: null,
        noticeCount: 0,
      };
      const expectedFocus = (spec: ModeSpec): FocusSnap => ({
        owner: spec.mode,
        tagName: "DIV",
        id: spec.id,
        role: spec.role,
        contenteditableAttr: spec.contenteditableAttr,
        isContentEditable: spec.isContentEditable,
        tabindexAttr: spec.tabindexAttr,
        isBody: false,
        inPicker: false,
        choiceId: null,
        choiceLabel: null,
        ariaSelected: null,
      });
      const expectedTarget = (spec: ModeSpec): KeyTarget => ({
        key: "3",
        targetTag: "DIV",
        targetId: spec.id,
        targetRole: spec.role,
        targetContenteditable: spec.contenteditableAttr,
        targetIsContentEditable: spec.isContentEditable,
        activeTag: "DIV",
        activeId: spec.id,
        activeChoiceId: null,
      });

      try {
        const rows: Row[] = [];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>, editorId: string): Promise<PageSnap> =>
              p.evaluate((id: string) => {
                const fix = (window as unknown as {
                  __apOutsideEditor: {
                    keyEvents: KeyTarget[]; focusEvents: ChoiceEvent[]; undoEvents: ChoiceEvent[]; changeEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[];
                    handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } } };
                  };
                }).__apOutsideEditor;
                const host = document.getElementById("host");
                const pickerRoot = host?.querySelector<HTMLElement>('[data-cc-answer-pick="1"]') ?? null;
                const editor = document.getElementById(id);
                const emptyCe = document.getElementById("outside-empty-ce");
                const plaintextCe = document.getElementById("outside-plaintext-ce");
                const roleTb = document.getElementById("outside-role-textbox");
                const trueCe = document.getElementById("outside-true-ce");
                const active = document.activeElement;
                const inPicker = Boolean(active instanceof Node && pickerRoot && pickerRoot.contains(active));
                const activeOption = inPicker && active instanceof HTMLElement && active.getAttribute("role") === "option" ? active : null;
                const owner: FocusOwner =
                  active === emptyCe ? "empty-contenteditable" : active === plaintextCe ? "plaintext-only" : active === roleTb ? "role-textbox" : active === trueCe ? "true-contenteditable-control" : activeOption ? "picker-option" : active === document.body ? "body" : "other";
                const st = fix.handle.getState();
                const commitEl = host?.querySelector<HTMLElement>("[data-ap-commit]") ?? null;
                return {
                  originalTargets: fix.keyEvents.slice(),
                  activeFocus: {
                    owner,
                    tagName: active instanceof Element ? active.tagName : null,
                    id: active instanceof Element ? active.id || null : null,
                    role: active?.getAttribute("role") ?? null,
                    contenteditableAttr: active?.getAttribute("contenteditable") ?? null,
                    isContentEditable: active instanceof HTMLElement ? active.isContentEditable : false,
                    tabindexAttr: active?.getAttribute("tabindex") ?? null,
                    isBody: active === document.body,
                    inPicker,
                    choiceId: activeOption ? (activeOption.dataset.apChoiceId ?? null) : null,
                    choiceLabel: activeOption ? (activeOption.querySelector(".cc-ap-opt-label")?.textContent ?? activeOption.dataset.apChoiceLabel ?? null) : null,
                    ariaSelected: activeOption ? (activeOption.getAttribute("aria-selected") ?? null) : null,
                  },
                  editorText: editor?.textContent ?? "",
                  picker: {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(host ? host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]') : [], (el) => el.dataset.apChoiceId ?? ""),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: fix.focusEvents.slice(),
                    undoEvents: fix.undoEvents.slice(),
                    changeEvents: fix.changeEvents.slice(),
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    noticeCount: host ? host.querySelectorAll("[data-ap-digit-notice]").length : 0,
                  },
                };
              }, editorId);

            for (const item of modes) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
              try {
                await p.goto(`${server.baseUrl}/__test-outside-editor`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                await p.click(`#${item.id}`);
                const before = await readSnapshot(p, item.id);
                await p.keyboard.press("3");
                const after = await readSnapshot(p, item.id);
                rows.push({
                  width: vp.width,
                  mode: item.mode,
                  originalTargets: after.originalTargets,
                  beforeFocus: before.activeFocus,
                  afterFocus: after.activeFocus,
                  beforeEditorText: before.editorText,
                  afterEditorText: after.editorText,
                  beforePicker: before.picker,
                  afterPicker: after.picker,
                  errors,
                });
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick outside-editor]", JSON.stringify(row));
        }

        expect(rows.length).toBe(8);
        expect(rows).toEqual(
          rows.map((r) => {
            const spec = modeSpecs[r.mode];
            const focus = expectedFocus(spec);
            return {
              width: r.width,
              mode: r.mode,
              originalTargets: [expectedTarget(spec)],
              beforeFocus: focus,
              afterFocus: focus,
              beforeEditorText: "",
              afterEditorText: spec.isContentEditable ? "3" : "",
              beforePicker: untouchedPicker,
              afterPicker: untouchedPicker,
              errors: [],
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "ArrowDown, Home, End, and slash on a focused inner div inside an outside open-shadow role=tab host are not cancelled and leave a document-bound picker untouched at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [, aSecond] = PICKER_A_CHOICES;
      const allAIds = PICKER_A_CHOICES.map((c) => c.id);
      const choicesJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");

      const shadowTabHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:14px}</style>
</head><body>
<div id="outside-tab-host" role="tab" aria-selected="true"></div>
<main id="host"></main>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const tabHost = document.getElementById("outside-tab-host");
const tabShadow = tabHost.attachShadow({ mode: "open" });
const tabInner = document.createElement("div");
tabInner.id = "shadow-tab-inner";
tabInner.tabIndex = 0;
tabInner.textContent = "Overview tab";
tabShadow.append(tabInner);

const host = document.getElementById("host");
const picks = [];
const pickEvents = [];
const focusEvents = [];
const keyEvents = [];
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(aSecond.id)},
  filterable: true,
  commitOnOptionEnter: true,
  shortcutTarget: document,
  onFocus(choice) { focusEvents.push({ id: choice.id, label: choice.label }); },
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.addEventListener("keydown", (ev) => {
  keyEvents.push({ key: ev.key, defaultPrevented: ev.defaultPrevented });
});
window.__apShadowTab = { picks, pickEvents, focusEvents, keyEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-outside-shadow-tab": shadowTabHtml,
      });

      const keys = ["ArrowDown", "Home", "End", "/"] as const;
      type ShadowTabKey = (typeof keys)[number];
      type ShadowTabSnapshot = {
        hostOutsidePicker: boolean;
        hostHasOpenShadow: boolean;
        hostRole: string | null;
        innerTag: string | null;
        innerRole: string | null;
        activeIsShadowHost: boolean;
        shadowActiveIsInner: boolean;
        activeInPicker: boolean;
        activeIsFilter: boolean;
        filterVisible: boolean;
        filterValue: string | null;
        stateFilter: string;
        pickerFocusedId: string | null;
        selectedOptionIds: string[];
        visibleChoiceIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        focusEvents: Array<{ id: string; label: string }>;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
        noticeCount: number;
        keyEvents: Array<{ key: string; defaultPrevented: boolean }>;
      };

      try {
        const results: Array<{
          width: number;
          key: ShadowTabKey;
          before: ShadowTabSnapshot;
          after: ShadowTabSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            for (const key of keys) {
              const page = await context.newPage();
              const errors: string[] = [];
              page.on("pageerror", (err) => errors.push(err.message));
              page.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
              });

              const readSnapshot = (): Promise<ShadowTabSnapshot> =>
                page.evaluate(() => {
                  const host = document.getElementById("host");
                  const tabHost = document.getElementById("outside-tab-host");
                  const pickerRoot = host?.querySelector<HTMLElement>('[data-cc-answer-pick="1"]') ?? null;
                  const shadowRoot = tabHost?.shadowRoot ?? null;
                  const inner = shadowRoot?.querySelector<HTMLElement>("#shadow-tab-inner") ?? null;
                  const active = document.activeElement;
                  const filterEl = host?.querySelector<HTMLInputElement>("[data-ap-filter]") ?? null;
                  const commitEl = host?.querySelector<HTMLElement>("[data-ap-commit]") ?? null;
                  const fix = (
                    window as unknown as {
                      __apShadowTab: {
                        picks: Array<{ id: string; label: string }>;
                        pickEvents: Array<{ id: string; label: string }>;
                        focusEvents: Array<{ id: string; label: string }>;
                        keyEvents: Array<{ key: string; defaultPrevented: boolean }>;
                        handle: {
                          getState: () => {
                            focusedId: string | null;
                            filter: string;
                            recordState: { status: string; id?: string; label?: string };
                          };
                        };
                      };
                    }
                  ).__apShadowTab;
                  const st = fix.handle.getState();
                  return {
                    hostOutsidePicker: Boolean(pickerRoot && tabHost && !pickerRoot.contains(tabHost)),
                    hostHasOpenShadow: Boolean(shadowRoot),
                    hostRole: tabHost?.getAttribute("role") ?? null,
                    innerTag: inner instanceof Element ? inner.tagName : null,
                    innerRole: inner?.getAttribute("role") ?? null,
                    activeIsShadowHost: Boolean(tabHost && active === tabHost),
                    shadowActiveIsInner: Boolean(shadowRoot && inner && shadowRoot.activeElement === inner),
                    activeInPicker: Boolean(pickerRoot && active instanceof Node && pickerRoot.contains(active)),
                    activeIsFilter: Boolean(filterEl && active === filterEl),
                    filterVisible: Boolean(
                      filterEl && !filterEl.closest("[hidden]") && filterEl.getBoundingClientRect().height > 0,
                    ),
                    filterValue: filterEl ? filterEl.value : null,
                    stateFilter: st.filter,
                    pickerFocusedId: st.focusedId,
                    selectedOptionIds: host
                      ? Array.from(
                          host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'),
                          (el) => el.dataset.apChoiceId ?? "",
                        )
                      : [],
                    visibleChoiceIds: host
                      ? Array.from(
                          host.querySelectorAll<HTMLElement>("[data-ap-choice-id]"),
                          (el) => el.dataset.apChoiceId ?? "",
                        )
                      : [],
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: fix.focusEvents.slice(),
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    recordedLabel: st.recordState.label ?? null,
                    noticeCount: host ? host.querySelectorAll("[data-ap-digit-notice]").length : 0,
                    keyEvents: fix.keyEvents.slice(),
                  };
                });

              try {
                await page.goto(`${server.baseUrl}/__test-outside-shadow-tab`, { waitUntil: "load" });
                await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
                await page.evaluate(() => {
                  const inner = document
                    .getElementById("outside-tab-host")
                    ?.shadowRoot?.querySelector<HTMLElement>("#shadow-tab-inner");
                  if (!(inner instanceof HTMLElement)) throw new Error("missing shadow inner div");
                  inner.focus();
                });
                const before = await readSnapshot();
                await page.keyboard.press(key);
                const after = await readSnapshot();
                results.push({ width: vp.width, key, before, after, errors });
              } finally {
                await page.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const r of results) {
          console.log(
            "[answer-pick outside-shadow-tab]",
            JSON.stringify({
              width: r.width,
              key: r.key,
              errors: r.errors,
              setupOk:
                r.before.hostOutsidePicker &&
                r.before.hostHasOpenShadow &&
                r.before.activeIsShadowHost &&
                r.before.shadowActiveIsInner &&
                r.before.filterVisible,
              keyEvents: r.after.keyEvents,
              afterFocus: {
                activeIsShadowHost: r.after.activeIsShadowHost,
                shadowActiveIsInner: r.after.shadowActiveIsInner,
                activeInPicker: r.after.activeInPicker,
                activeIsFilter: r.after.activeIsFilter,
              },
              pickerAfter: {
                focusedId: r.after.pickerFocusedId,
                filterValue: r.after.filterValue,
                stateFilter: r.after.stateFilter,
                focusEvents: r.after.focusEvents.length,
                picks: r.after.picks.length,
                status: r.after.status,
              },
            }),
          );
        }

        const expectedBase = {
          hostOutsidePicker: true,
          hostHasOpenShadow: true,
          hostRole: "tab",
          innerTag: "DIV",
          innerRole: null,
          activeIsShadowHost: true,
          shadowActiveIsInner: true,
          activeInPicker: false,
          activeIsFilter: false,
          filterVisible: true,
          filterValue: "",
          stateFilter: "",
          pickerFocusedId: aSecond.id,
          selectedOptionIds: [aSecond.id],
          visibleChoiceIds: allAIds,
          commitTargetId: aSecond.id,
          commitTargetLabel: aSecond.label,
          focusEvents: [],
          picks: [],
          pickEvents: [],
          status: "idle",
          recordedId: null,
          recordedLabel: null,
          noticeCount: 0,
        };

        expect(results.length).toBe(keys.length * 2);
        expect(results).toEqual(
          results.map((r) => ({
            width: r.width,
            key: r.key,
            errors: [],
            before: { ...expectedBase, keyEvents: [] },
            after: { ...expectedBase, keyEvents: [{ key: r.key, defaultPrevented: false }] },
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "digit 3 on a focused outside native button or href anchor keeps outside focus without picker action while focused option control moves to option 3 without picking at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, , aThird] = PICKER_A_CHOICES;
      const choicesJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");

      type Mode = "outside-button" | "outside-link" | "option-control";
      type FocusOwner = "outside-button" | "outside-link" | "picker-option" | "body" | "other";
      type ChoiceEvent = { id: string; label: string };
      type KeyTarget = { key: string; targetTag: string | null; targetId: string | null; targetHref: string | null; targetRole: string | null; targetDecisionTab: string | null; targetChoiceId: string | null; activeTag: string | null; activeId: string | null; activeChoiceId: string | null };
      type FocusSnap = { owner: FocusOwner; tagName: string | null; id: string | null; href: string | null; role: string | null; decisionTab: string | null; isBody: boolean; inPicker: boolean; choiceId: string | null; choiceLabel: string | null; ariaSelected: string | null };
      type PickerSnap = { stateFocusedId: string | null; selectedOptionIds: string[]; commitTargetId: string | null; commitTargetLabel: string | null; focusEvents: ChoiceEvent[]; undoEvents: ChoiceEvent[]; changeEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; status: string; recordedId: string | null; noticeCount: number };
      type PageSnap = { originalTargets: KeyTarget[]; activeFocus: FocusSnap; picker: PickerSnap };
      type Row = { width: number; mode: Mode; originalTargets: KeyTarget[]; beforeFocus: FocusSnap; afterFocus: FocusSnap; beforePicker: PickerSnap; afterPicker: PickerSnap; errors: string[] };

      const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:14px}#outside-controls{display:flex;gap:12px;align-items:center}</style>
</head><body>
<div id="outside-controls">
  <button type="button" id="outside-btn">Refresh summary</button>
  <a id="outside-link" href="#notes">Read notes</a>
</div>
<main id="host"></main>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const keyEvents = [];
const focusEvents = [];
const undoEvents = [];
const changeEvents = [];
const picks = [];
const pickEvents = [];
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "3") return;
  const target = ev.target instanceof Element ? ev.target : null;
  const active = document.activeElement instanceof Element ? document.activeElement : null;
  keyEvents.push({
    key: ev.key,
    targetTag: target ? target.tagName : null,
    targetId: target ? target.id || null : null,
    targetHref: target ? target.getAttribute("href") : null,
    targetRole: target ? target.getAttribute("role") : null,
    targetDecisionTab: target ? target.getAttribute("data-decision-tab") : null,
    targetChoiceId: target instanceof HTMLElement ? (target.dataset.apChoiceId ?? null) : null,
    activeTag: active ? active.tagName : null,
    activeId: active ? active.id || null : null,
    activeChoiceId: active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
  });
}, true);
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(aFirst.id)},
  digitFocus: true,
  shortcutTarget: document,
  onFocus(choice) { focusEvents.push({ id: choice.id, label: choice.label }); },
  onUndo(rec) { undoEvents.push({ id: rec.id, label: rec.label }); },
  onChange(rec) { changeEvents.push({ id: rec.id, label: rec.label }); },
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apOutsideDigit = { keyEvents, focusEvents, undoEvents, changeEvents, picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, { "/__test-outside-digit": html });
      const modes: ReadonlyArray<{ mode: Mode; selector: string }> = [
        { mode: "outside-button", selector: "#outside-btn" },
        { mode: "outside-link", selector: "#outside-link" },
        { mode: "option-control", selector: `#host [data-ap-choice-id="${aFirst.id}"]` },
      ];
      const idlePicker = (c: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnap => ({
        stateFocusedId: c.id,
        selectedOptionIds: [c.id],
        commitTargetId: c.id,
        commitTargetLabel: c.label,
        focusEvents,
        undoEvents: [],
        changeEvents: [],
        picks: [],
        pickEvents: [],
        status: "idle",
        recordedId: null,
        noticeCount: 0,
      });
      const makeFocus = (
        owner: FocusOwner,
        tagName: string,
        inPicker: boolean,
        extra: { id?: string; href?: string; role?: string; choiceId?: string; choiceLabel?: string; ariaSelected?: string } = {},
      ): FocusSnap => ({
        owner,
        tagName,
        id: extra.id ?? null,
        href: extra.href ?? null,
        role: extra.role ?? null,
        decisionTab: null,
        isBody: false,
        inPicker,
        choiceId: extra.choiceId ?? null,
        choiceLabel: extra.choiceLabel ?? null,
        ariaSelected: extra.ariaSelected ?? null,
      });
      const makeKeyTarget = (
        tag: string,
        extra: { id?: string; href?: string; role?: string; choiceId?: string } = {},
      ): KeyTarget => ({
        key: "3",
        targetTag: tag,
        targetId: extra.id ?? null,
        targetHref: extra.href ?? null,
        targetRole: extra.role ?? null,
        targetDecisionTab: null,
        targetChoiceId: extra.choiceId ?? null,
        activeTag: tag,
        activeId: extra.id ?? null,
        activeChoiceId: extra.choiceId ?? null,
      });
      const untouchedPicker = idlePicker(aFirst);
      const thirdFocusedPicker = idlePicker(aThird, [{ id: aThird.id, label: aThird.label }]);
      const outsideButtonFocus = makeFocus("outside-button", "BUTTON", false, { id: "outside-btn" });
      const outsideLinkFocus = makeFocus("outside-link", "A", false, { id: "outside-link", href: "#notes" });
      const focusedOption = (c: PickChoice): FocusSnap =>
        makeFocus("picker-option", "DIV", true, { role: "option", choiceId: c.id, choiceLabel: c.label, ariaSelected: "true" });
      const expectedTargetByMode: Record<Mode, KeyTarget> = {
        "outside-button": makeKeyTarget("BUTTON", { id: "outside-btn" }),
        "outside-link": makeKeyTarget("A", { id: "outside-link", href: "#notes" }),
        "option-control": makeKeyTarget("DIV", { role: "option", choiceId: aFirst.id }),
      };

      try {
        const rows: Row[] = [];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<PageSnap> =>
              p.evaluate(() => {
                const fix = (window as unknown as {
                  __apOutsideDigit: {
                    keyEvents: KeyTarget[]; focusEvents: ChoiceEvent[]; undoEvents: ChoiceEvent[]; changeEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[];
                    handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } } };
                  };
                }).__apOutsideDigit;
                const host = document.getElementById("host");
                const pickerRoot = host?.querySelector<HTMLElement>('[data-cc-answer-pick="1"]') ?? null;
                const btn = document.getElementById("outside-btn");
                const link = document.getElementById("outside-link");
                const active = document.activeElement;
                const inPicker = Boolean(active instanceof Node && pickerRoot && pickerRoot.contains(active));
                const activeOption = inPicker && active instanceof HTMLElement && active.getAttribute("role") === "option" ? active : null;
                const owner: FocusOwner =
                  active === btn ? "outside-button" : active === link ? "outside-link" : activeOption ? "picker-option" : active === document.body ? "body" : "other";
                const st = fix.handle.getState();
                const commitEl = host?.querySelector<HTMLElement>("[data-ap-commit]") ?? null;
                return {
                  originalTargets: fix.keyEvents.slice(),
                  activeFocus: {
                    owner,
                    tagName: active instanceof Element ? active.tagName : null,
                    id: active instanceof Element ? active.id || null : null,
                    href: active instanceof Element ? active.getAttribute("href") : null,
                    role: active?.getAttribute("role") ?? null,
                    decisionTab: active?.getAttribute("data-decision-tab") ?? null,
                    isBody: active === document.body,
                    inPicker,
                    choiceId: activeOption ? (activeOption.dataset.apChoiceId ?? null) : null,
                    choiceLabel: activeOption ? (activeOption.querySelector(".cc-ap-opt-label")?.textContent ?? activeOption.dataset.apChoiceLabel ?? null) : null,
                    ariaSelected: activeOption ? (activeOption.getAttribute("aria-selected") ?? null) : null,
                  },
                  picker: {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(host ? host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]') : [], (el) => el.dataset.apChoiceId ?? ""),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: fix.focusEvents.slice(),
                    undoEvents: fix.undoEvents.slice(),
                    changeEvents: fix.changeEvents.slice(),
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    noticeCount: host ? host.querySelectorAll("[data-ap-digit-notice]").length : 0,
                  },
                };
              });

            for (const item of modes) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
              try {
                await p.goto(`${server.baseUrl}/__test-outside-digit`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                await p.locator(item.selector).focus();
                const before = await readSnapshot(p);
                await p.keyboard.press("3");
                const after = await readSnapshot(p);
                rows.push({
                  width: vp.width,
                  mode: item.mode,
                  originalTargets: after.originalTargets,
                  beforeFocus: before.activeFocus,
                  afterFocus: after.activeFocus,
                  beforePicker: before.picker,
                  afterPicker: after.picker,
                  errors,
                });
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick outside-digit]", JSON.stringify(row));
        }

        expect(rows.length).toBe(6);
        expect(rows).toEqual(
          rows.map((r) => {
            const isControl = r.mode === "option-control";
            const expectedBeforeFocus = r.mode === "outside-button" ? outsideButtonFocus : r.mode === "outside-link" ? outsideLinkFocus : focusedOption(aFirst);
            return {
              width: r.width,
              mode: r.mode,
              originalTargets: [expectedTargetByMode[r.mode]],
              beforeFocus: expectedBeforeFocus,
              afterFocus: isControl ? focusedOption(aThird) : expectedBeforeFocus,
              beforePicker: untouchedPicker,
              afterPicker: isControl ? thirdFocusedPicker : untouchedPicker,
              errors: [],
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "nested document-bound picker B inside picker A generated section handles Space, opt-in Enter, navigation, and filter Enter alone in both listener orders at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [, aSecond] = PICKER_A_CHOICES;
      const [, bSecond, bThird] = PICKER_B_CHOICES;
      const allAIds = PICKER_A_CHOICES.map((c) => c.id);
      const allBIds = PICKER_B_CHOICES.map((c) => c.id);
      const choicesAJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");
      const choicesBJson = JSON.stringify(PICKER_B_CHOICES).replace(/</g, "\\u003c");

      type ListenerOrder = "a-then-b" | "b-then-a";
      type NestedCaseName = "option-space" | "option-enter" | "option-nav" | "filter-enter";
      type ChoiceEvent = { id: string; label: string };
      type NestedPickerSnapshot = {
        stateFocusedId: string | null;
        stateFilter: string;
        filterValue: string | null;
        visibleChoiceIds: string[];
        selectedOptionIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        focusEvents: ChoiceEvent[];
        picks: ChoiceEvent[];
        pickEvents: ChoiceEvent[];
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
        noticeCount: number;
      };
      type NestedSnapshot = {
        nestingVerified: boolean;
        listenerOrder: string[];
        activeFocus: {
          owner: "a" | "b" | "body" | "other";
          role: string | null;
          choiceId: string | null;
          choiceLabel: string | null;
          ariaSelected: string | null;
          isFilter: boolean;
        };
        windowY: number;
        remainingScrollY: number;
        keyEvents: Array<{ key: string; defaultPrevented: boolean }>;
        pickerA: NestedPickerSnapshot;
        pickerB: NestedPickerSnapshot;
      };

      const buildNestedHtml = (order: ListenerOrder) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}.spacer{height:2400px}</style>
</head><body>
<section id="host-a" aria-label="Picker A"></section>
<div class="spacer"></div>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const hostA = document.getElementById("host-a");
const hostB = document.createElement("div");
hostB.id = "host-b";
hostB.setAttribute("aria-label", "Picker B");
const listenerOrder = [];
const keyEvents = [];
const tracker = {
  a: { picks: [], pickEvents: [], focusEvents: [], handle: null, root: null },
  b: { picks: [], pickEvents: [], focusEvents: [], handle: null, root: null },
};
function mountOne(key, host, choices, focusedId) {
  const rec = tracker[key];
  listenerOrder.push(key);
  rec.handle = mountAnswerPick(host, {
    choices,
    focusedId,
    filterable: true,
    commitOnOptionEnter: true,
    shortcutTarget: document,
    onFocus(choice) { rec.focusEvents.push({ id: choice.id, label: choice.label }); },
    onPick(choice) {
      rec.picks.push({ id: choice.id, label: choice.label });
      if (rec.handle) rec.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
    },
  });
  rec.root = host.querySelector(':scope > section[data-cc-answer-pick="1"]');
  host.addEventListener("cc-pick", (ev) => {
    if (ev.target === rec.root) rec.pickEvents.push({ id: ev.detail.id, label: ev.detail.label });
  });
}
if (${JSON.stringify(order)} === "a-then-b") {
  mountOne("a", hostA, ${choicesAJson}, ${JSON.stringify(aSecond.id)});
  tracker.a.root.append(hostB);
  mountOne("b", hostB, ${choicesBJson}, ${JSON.stringify(bSecond.id)});
} else {
  document.body.append(hostB);
  mountOne("b", hostB, ${choicesBJson}, ${JSON.stringify(bSecond.id)});
  mountOne("a", hostA, ${choicesAJson}, ${JSON.stringify(aSecond.id)});
  tracker.a.root.append(hostB);
}
window.addEventListener("keydown", (ev) => {
  keyEvents.push({ key: ev.key, defaultPrevented: ev.defaultPrevented });
});
window.__apNested = { listenerOrder, keyEvents, tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-nested-a-then-b": buildNestedHtml("a-then-b"),
        "/__test-nested-b-then-a": buildNestedHtml("b-then-a"),
      });

      const orders: ReadonlyArray<{ name: ListenerOrder; expected: [string, string]; route: string }> = [
        { name: "a-then-b", expected: ["a", "b"], route: "/__test-nested-a-then-b" },
        { name: "b-then-a", expected: ["b", "a"], route: "/__test-nested-b-then-a" },
      ];
      const cases: readonly NestedCaseName[] = ["option-space", "option-enter", "option-nav", "filter-enter"];

      const idlePicker = (
        choice: PickChoice,
        visibleChoiceIds: string[],
        overrides: Partial<NestedPickerSnapshot> = {},
      ): NestedPickerSnapshot => ({
        stateFocusedId: choice.id,
        stateFilter: "",
        filterValue: "",
        visibleChoiceIds,
        selectedOptionIds: [choice.id],
        commitTargetId: choice.id,
        commitTargetLabel: choice.label,
        focusEvents: [],
        picks: [],
        pickEvents: [],
        status: "idle",
        recordedId: null,
        recordedLabel: null,
        noticeCount: 0,
        ...overrides,
      });

      const focusedOption = (choice: PickChoice) => ({
        owner: "b" as const,
        role: "option",
        choiceId: choice.id,
        choiceLabel: choice.label,
        ariaSelected: "true",
        isFilter: false,
      });

      const focusedFilter = {
        owner: "b" as const,
        role: null,
        choiceId: null,
        choiceLabel: null,
        ariaSelected: null,
        isFilter: true,
      };

      try {
        const results: Array<{
          width: number;
          listenerOrder: ListenerOrder;
          expectedOrder: [string, string];
          caseName: NestedCaseName;
          before: NestedSnapshot;
          after: NestedSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<NestedSnapshot> =>
              p.evaluate(() => {
                type TrackerEntry = {
                  picks: ChoiceEvent[];
                  pickEvents: ChoiceEvent[];
                  focusEvents: ChoiceEvent[];
                  root: HTMLElement | null;
                  handle: {
                    getState: () => {
                      focusedId: string | null;
                      filter: string;
                      recordState: { status: string; id?: string; label?: string };
                    };
                  };
                };
                const fix = (
                  window as unknown as {
                    __apNested: {
                      listenerOrder: string[];
                      keyEvents: Array<{ key: string; defaultPrevented: boolean }>;
                      tracker: { a: TrackerEntry; b: TrackerEntry };
                    };
                  }
                ).__apNested;
                const ownNodes = <T extends Element>(pickerRoot: Element, selector: string): T[] =>
                  Array.from(pickerRoot.querySelectorAll<T>(selector)).filter(
                    (el) => el.closest('[data-cc-answer-pick="1"]') === pickerRoot,
                  );
                const hostA = document.getElementById("host-a");
                const hostB = document.getElementById("host-b");
                const rootA = fix.tracker.a.root;
                const rootB = fix.tracker.b.root;
                const nestingVerified = Boolean(
                  hostA &&
                    hostB &&
                    rootA &&
                    rootB &&
                    rootA !== rootB &&
                    rootA.tagName === "SECTION" &&
                    rootB.tagName === "SECTION" &&
                    hostA.contains(rootA) &&
                    rootA.contains(hostB) &&
                    rootA.contains(rootB) &&
                    hostB.parentElement === rootA &&
                    rootB.parentElement === hostB &&
                    hostB.closest('[data-cc-answer-pick="1"]') === rootA &&
                    rootB.parentElement?.closest('[data-cc-answer-pick="1"]') === rootA,
                );
                const active = document.activeElement;
                const owner: "a" | "b" | "body" | "other" =
                  active === document.body
                    ? "body"
                    : rootB && active instanceof Node && rootB.contains(active)
                      ? "b"
                      : rootA && active instanceof Node && rootA.contains(active)
                        ? "a"
                        : "other";
                const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                const isFilter = active instanceof HTMLInputElement && active.dataset.apFilter === "1";
                const readPicker = (rec: TrackerEntry): NestedPickerSnapshot => {
                  const st = rec.handle.getState();
                  const pickerRoot = rec.root;
                  const commitEl = pickerRoot ? (ownNodes<HTMLElement>(pickerRoot, "[data-ap-commit]")[0] ?? null) : null;
                  const filterEl = pickerRoot
                    ? (ownNodes<HTMLInputElement>(pickerRoot, "[data-ap-filter]")[0] ?? null)
                    : null;
                  return {
                    stateFocusedId: st.focusedId,
                    stateFilter: st.filter,
                    filterValue: filterEl ? filterEl.value : null,
                    visibleChoiceIds: pickerRoot
                      ? ownNodes<HTMLElement>(pickerRoot, "[data-ap-choice-id]").map((el) => el.dataset.apChoiceId ?? "")
                      : [],
                    selectedOptionIds: pickerRoot
                      ? ownNodes<HTMLElement>(pickerRoot, '[role="option"][aria-selected="true"]').map(
                          (el) => el.dataset.apChoiceId ?? "",
                        )
                      : [],
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: rec.focusEvents.slice(),
                    picks: rec.picks.slice(),
                    pickEvents: rec.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    recordedLabel: st.recordState.label ?? null,
                    noticeCount: pickerRoot ? ownNodes<HTMLElement>(pickerRoot, "[data-ap-digit-notice]").length : 0,
                  };
                };
                const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                return {
                  nestingVerified,
                  listenerOrder: fix.listenerOrder.slice(),
                  activeFocus: {
                    owner,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                    choiceLabel: isOption
                      ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                      : null,
                    ariaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                    isFilter,
                  },
                  windowY: Math.round(window.scrollY),
                  remainingScrollY: Math.round(maxScrollY - window.scrollY),
                  keyEvents: fix.keyEvents.slice(),
                  pickerA: readPicker(fix.tracker.a),
                  pickerB: readPicker(fix.tracker.b),
                };
              });

            for (const order of orders) {
              for (const caseName of cases) {
                const page = await context.newPage();
                const errors: string[] = [];
                page.on("pageerror", (err) => errors.push(err.message));
                page.on("console", (msg) => {
                  if (msg.type() === "error") errors.push(msg.text());
                });
                try {
                  await page.goto(`${server.baseUrl}${order.route}`, { waitUntil: "load" });
                  await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
                  if (caseName === "filter-enter") {
                    await page.click("#host-b [data-ap-filter]");
                    await page.keyboard.type("Cocoa");
                    await page.evaluate(() => {
                      (window as unknown as { __apNested: { keyEvents: unknown[] } }).__apNested.keyEvents.length = 0;
                    });
                  } else {
                    await page.locator(`#host-b [data-ap-choice-id="${bSecond.id}"]`).focus();
                  }
                  const before = await readSnapshot(page);
                  if (caseName === "option-space") {
                    await page.keyboard.press("Space");
                    await page.evaluate(
                      () =>
                        new Promise<void>((resolveFrame) => {
                          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolveFrame, 100)));
                        }),
                    );
                  } else if (caseName === "option-nav") {
                    await page.keyboard.press("ArrowDown");
                  } else {
                    await page.keyboard.press("Enter");
                  }
                  const after = await readSnapshot(page);
                  results.push({
                    width: vp.width,
                    listenerOrder: order.name,
                    expectedOrder: order.expected,
                    caseName,
                    before,
                    after,
                    errors,
                  });
                } finally {
                  await page.close();
                }
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const r of results) {
          console.log(
            "[answer-pick nested-picker]",
            JSON.stringify({
              width: r.width,
              listenerOrder: r.listenerOrder,
              caseName: r.caseName,
              errors: r.errors,
              nestingVerified: r.before.nestingVerified && r.after.nestingVerified,
              mountedOrder: r.after.listenerOrder,
              canScrollDown: r.before.remainingScrollY > 200,
              scrollDelta: r.after.windowY - r.before.windowY,
              keyEvents: r.after.keyEvents,
              beforeFocus: r.before.activeFocus,
              afterFocus: r.after.activeFocus,
              pickerA: {
                focusedId: r.after.pickerA.stateFocusedId,
                filter: r.after.pickerA.stateFilter,
                focusEvents: r.after.pickerA.focusEvents.length,
                picks: r.after.pickerA.picks.length,
                pickEvents: r.after.pickerA.pickEvents.length,
                status: r.after.pickerA.status,
              },
              pickerB: {
                focusedId: r.after.pickerB.stateFocusedId,
                filter: r.after.pickerB.stateFilter,
                focusEvents: r.after.pickerB.focusEvents.length,
                picks: r.after.pickerB.picks.length,
                pickEvents: r.after.pickerB.pickEvents.length,
                status: r.after.pickerB.status,
                recordedId: r.after.pickerB.recordedId,
              },
            }),
          );
        }

        expect(results.length).toBe(orders.length * cases.length * 2);
        expect(
          results.map((r) => ({
            width: r.width,
            listenerOrder: r.listenerOrder,
            caseName: r.caseName,
            errors: r.errors,
            beforeNesting: r.before.nestingVerified,
            afterNesting: r.after.nestingVerified,
            mountedOrder: r.after.listenerOrder,
            beforeFocus: r.before.activeFocus,
            beforePickerA: r.before.pickerA,
            beforePickerB: r.before.pickerB,
            keyEvents: r.after.keyEvents,
            spaceScroll:
              r.caseName === "option-space"
                ? { canScrollDown: r.before.remainingScrollY > 200, scrollDelta: r.after.windowY - r.before.windowY }
                : null,
            afterFocus: r.caseName === "option-enter" ? null : r.after.activeFocus,
            afterPickerA: r.after.pickerA,
            afterPickerB:
              r.caseName === "option-enter"
                ? {
                    picks: r.after.pickerB.picks,
                    pickEvents: r.after.pickerB.pickEvents,
                    focusEvents: r.after.pickerB.focusEvents,
                    status: r.after.pickerB.status,
                    recordedId: r.after.pickerB.recordedId,
                    recordedLabel: r.after.pickerB.recordedLabel,
                    noticeCount: r.after.pickerB.noticeCount,
                  }
                : r.after.pickerB,
          })),
        ).toEqual(
          results.map((r) => {
            const untouchedA = idlePicker(aSecond, allAIds);
            const filteredB = idlePicker(bThird, [bThird.id], {
              stateFilter: "Cocoa",
              filterValue: "Cocoa",
              focusEvents: [{ id: bThird.id, label: bThird.label }],
            });
            const expectedKey =
              r.caseName === "option-space" ? " " : r.caseName === "option-nav" ? "ArrowDown" : "Enter";
            return {
              width: r.width,
              listenerOrder: r.listenerOrder,
              caseName: r.caseName,
              errors: [],
              beforeNesting: true,
              afterNesting: true,
              mountedOrder: r.expectedOrder,
              beforeFocus: r.caseName === "filter-enter" ? focusedFilter : focusedOption(bSecond),
              beforePickerA: untouchedA,
              beforePickerB: r.caseName === "filter-enter" ? filteredB : idlePicker(bSecond, allBIds),
              keyEvents: [{ key: expectedKey, defaultPrevented: true }],
              spaceScroll: r.caseName === "option-space" ? { canScrollDown: true, scrollDelta: 0 } : null,
              afterFocus:
                r.caseName === "option-enter"
                  ? null
                  : r.caseName === "option-space"
                    ? focusedOption(bSecond)
                    : focusedOption(bThird),
              afterPickerA: untouchedA,
              afterPickerB:
                r.caseName === "option-enter"
                  ? {
                      picks: [{ id: bSecond.id, label: bSecond.label }],
                      pickEvents: [{ id: bSecond.id, label: bSecond.label }],
                      focusEvents: [],
                      status: "recorded",
                      recordedId: bSecond.id,
                      recordedLabel: bSecond.label,
                      noticeCount: 0,
                    }
                  : r.caseName === "option-space"
                    ? idlePicker(bSecond, allBIds)
                    : r.caseName === "option-nav"
                      ? idlePicker(bThird, allBIds, { focusEvents: [{ id: bThird.id, label: bThird.label }] })
                      : filteredB,
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "filterable picker inside a closed shadow root compares document shortcuts against default local binding for filter digit, option Space, and opt-in option Enter at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [firstChoice, secondChoice] = FOUR_FERRY_CHOICES;
      const allChoiceIds = FOUR_FERRY_CHOICES.map((c) => c.id);
      const choicesJson = JSON.stringify(FOUR_FERRY_CHOICES).replace(/</g, "\\u003c");

      type ClosedShadowBinding = "local" | "document";
      type ClosedShadowCaseName = "filter-digit-2" | "option-space" | "option-enter";
      type ClosedShadowKeyEvent = { key: string; defaultPrevented: boolean };
      type ClosedShadowSnapshot = {
        binding: ClosedShadowBinding;
        closedRootHidden: boolean;
        activeIsShadowHost: boolean;
        isBody: boolean;
        activeInOwnRoot: boolean;
        activeRole: string | null;
        activeChoiceId: string | null;
        activeChoiceLabel: string | null;
        activeAriaSelected: string | null;
        activeIsFilter: boolean;
        filterValue: string | null;
        stateFilter: string;
        visibleChoiceIds: string[];
        countText: string | null;
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        windowY: number;
        remainingScrollY: number;
        noticeCount: number;
        picks: Array<{ id: string; label: string }>;
        pickEvents: Array<{ id: string; label: string }>;
        status: string;
        recordedId: string | null;
        recordedLabel: string | null;
        keyEvents: ClosedShadowKeyEvent[];
      };

      const buildClosedShadowHtml = (binding: ClosedShadowBinding) => {
        const shortcutLine = binding === "document" ? "\n  shortcutTarget: document," : "";
        return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}.spacer{height:1800px}</style>
</head><body><div id="shadow-host"></div><div class="spacer"></div><script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const outerHost = document.getElementById("shadow-host");
const closedRoot = outerHost.attachShadow({ mode: "closed" });
const mountEl = document.createElement("div");
closedRoot.append(mountEl);
const picks = [];
const pickEvents = [];
const keyEvents = [];
outerHost.addEventListener("cc-pick", (ev) => {
  pickEvents.push({ id: ev.detail.id, label: ev.detail.label });
});
let handle = null;
handle = mountAnswerPick(mountEl, {
  choices: ${choicesJson},
  filterable: true,
  commitOnOptionEnter: true,${shortcutLine}
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.addEventListener("keydown", (ev) => {
  keyEvents.push({ key: ev.key, defaultPrevented: ev.defaultPrevented });
});
window.__apClosedShadow = {
  binding: ${JSON.stringify(binding)},
  closedRoot,
  picks,
  pickEvents,
  keyEvents,
  handle,
};
document.documentElement.dataset.ready = "1";
</script></body></html>`;
      };

      const server = startRepoFileServer(repoRoot, {
        "/__test-closed-shadow-local": buildClosedShadowHtml("local"),
        "/__test-closed-shadow-document": buildClosedShadowHtml("document"),
      });

      const variants: ReadonlyArray<{ name: string; binding: ClosedShadowBinding; route: string }> = [
        { name: "closed-local-control", binding: "local", route: "/__test-closed-shadow-local" },
        { name: "closed-document-binding", binding: "document", route: "/__test-closed-shadow-document" },
      ];
      const cases: readonly ClosedShadowCaseName[] = ["filter-digit-2", "option-space", "option-enter"];

      try {
        const results: Array<{
          width: number;
          variant: string;
          binding: ClosedShadowBinding;
          caseName: ClosedShadowCaseName;
          before: ClosedShadowSnapshot;
          after: ClosedShadowSnapshot;
          errors: string[];
        }> = [];

        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<ClosedShadowSnapshot> =>
              p.evaluate(() => {
                const fix = (
                  window as unknown as {
                    __apClosedShadow: {
                      binding: ClosedShadowBinding;
                      closedRoot: ShadowRoot;
                      picks: Array<{ id: string; label: string }>;
                      pickEvents: Array<{ id: string; label: string }>;
                      keyEvents: ClosedShadowKeyEvent[];
                      handle: {
                        getState: () => {
                          filter: string;
                          recordState: { status: string; id?: string; label?: string };
                        };
                      };
                    };
                  }
                ).__apClosedShadow;
                const shadowHost = document.getElementById("shadow-host");
                const root = fix.closedRoot;
                const pickerRoot = root.querySelector("[data-cc-answer-pick]");
                const activeIsShadowHost = Boolean(shadowHost && document.activeElement === shadowHost);
                const active = activeIsShadowHost ? root.activeElement : document.activeElement;
                const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                const isFilter = active instanceof HTMLInputElement && active.dataset.apFilter === "1";
                const filterEl = root.querySelector<HTMLInputElement>("[data-ap-filter]");
                const commitEl = root.querySelector<HTMLElement>("[data-ap-commit]");
                const state = fix.handle.getState();
                const rs = state.recordState;
                const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                return {
                  binding: fix.binding,
                  closedRootHidden: Boolean(
                    shadowHost && shadowHost.shadowRoot === null && root.mode === "closed" && root.host === shadowHost,
                  ),
                  activeIsShadowHost,
                  isBody: active === document.body,
                  activeInOwnRoot: Boolean(pickerRoot && active instanceof Node && pickerRoot.contains(active)),
                  activeRole: active?.getAttribute("role") ?? null,
                  activeChoiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                  activeChoiceLabel: isOption
                    ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null)
                    : null,
                  activeAriaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                  activeIsFilter: isFilter,
                  filterValue: filterEl ? filterEl.value : null,
                  stateFilter: state.filter,
                  visibleChoiceIds: Array.from(
                    root.querySelectorAll<HTMLElement>("[data-ap-choice-id]"),
                    (el) => el.dataset.apChoiceId ?? "",
                  ),
                  countText: root.querySelector<HTMLElement>("[data-ap-count]")?.textContent ?? null,
                  commitTargetId: commitEl?.dataset.apTargetId ?? null,
                  commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                  windowY: Math.round(window.scrollY),
                  remainingScrollY: Math.round(maxScrollY - window.scrollY),
                  noticeCount: root.querySelectorAll("[data-ap-digit-notice]").length,
                  picks: fix.picks.slice(),
                  pickEvents: fix.pickEvents.slice(),
                  status: rs.status,
                  recordedId: rs.id ?? null,
                  recordedLabel: rs.label ?? null,
                  keyEvents: fix.keyEvents.slice(),
                };
              });

            for (const variant of variants) {
              for (const caseName of cases) {
                const page = await context.newPage();
                const errors: string[] = [];
                page.on("pageerror", (err) => errors.push(err.message));
                page.on("console", (msg) => {
                  if (msg.type() === "error") errors.push(msg.text());
                });
                try {
                  await page.goto(`${server.baseUrl}${variant.route}`, { waitUntil: "load" });
                  await page.waitForFunction(() => document.documentElement.dataset.ready === "1");
                  if (caseName === "filter-digit-2") {
                    await page.evaluate(() => {
                      const fix = (window as unknown as { __apClosedShadow: { closedRoot: ShadowRoot } }).__apClosedShadow;
                      const input = fix.closedRoot.querySelector<HTMLInputElement>("[data-ap-filter]");
                      if (!(input instanceof HTMLInputElement)) throw new Error("missing closed-root filter input");
                      input.focus();
                    });
                  } else {
                    await page.evaluate((choiceId) => {
                      const fix = (window as unknown as { __apClosedShadow: { closedRoot: ShadowRoot } }).__apClosedShadow;
                      const opt = fix.closedRoot.querySelector<HTMLElement>(`[data-ap-choice-id="${choiceId}"]`);
                      if (!(opt instanceof HTMLElement)) throw new Error(`missing closed-root option ${choiceId}`);
                      opt.click();
                    }, secondChoice.id);
                  }
                  const before = await readSnapshot(page);
                  if (caseName === "filter-digit-2") {
                    await page.keyboard.type("2");
                  } else if (caseName === "option-space") {
                    await page.keyboard.press("Space");
                    await page.evaluate(
                      () =>
                        new Promise<void>((resolveFrame) => {
                          requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolveFrame, 100)));
                        }),
                    );
                  } else {
                    await page.keyboard.press("Enter");
                  }
                  const after = await readSnapshot(page);
                  results.push({
                    width: vp.width,
                    variant: variant.name,
                    binding: variant.binding,
                    caseName,
                    before,
                    after,
                    errors,
                  });
                } finally {
                  await page.close();
                }
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const r of results) {
          console.log(
            "[answer-pick closed-shadow]",
            JSON.stringify({
              width: r.width,
              variant: r.variant,
              binding: r.binding,
              caseName: r.caseName,
              errors: r.errors,
              closedRootHidden: r.before.closedRootHidden && r.after.closedRootHidden,
              beforeFocus: {
                activeIsShadowHost: r.before.activeIsShadowHost,
                activeInOwnRoot: r.before.activeInOwnRoot,
                activeIsFilter: r.before.activeIsFilter,
                activeRole: r.before.activeRole,
                activeChoiceId: r.before.activeChoiceId,
              },
              afterFocus: {
                activeIsShadowHost: r.after.activeIsShadowHost,
                activeInOwnRoot: r.after.activeInOwnRoot,
                activeIsFilter: r.after.activeIsFilter,
                activeRole: r.after.activeRole,
                activeChoiceId: r.after.activeChoiceId,
              },
              keyEvents: r.after.keyEvents,
              canScrollDown: r.before.remainingScrollY > 200,
              scrollDelta: r.after.windowY - r.before.windowY,
              filterValue: r.after.filterValue,
              stateFilter: r.after.stateFilter,
              visibleChoiceIds: r.after.visibleChoiceIds,
              commitTargetId: r.after.commitTargetId,
              picks: r.after.picks,
              pickEvents: r.after.pickEvents,
              status: r.after.status,
              recordedId: r.after.recordedId,
            }),
          );
        }

        const expectedIdleBase = (binding: ClosedShadowBinding) => ({
          binding,
          closedRootHidden: true,
          activeIsShadowHost: true,
          isBody: false,
          activeInOwnRoot: true,
          noticeCount: 0,
          picks: [],
          pickEvents: [],
          status: "idle",
          recordedId: null,
          recordedLabel: null,
        });

        const expectedOption2 = (binding: ClosedShadowBinding, keyEvents: ClosedShadowKeyEvent[]) => ({
          ...expectedIdleBase(binding),
          activeRole: "option",
          activeChoiceId: secondChoice.id,
          activeChoiceLabel: secondChoice.label,
          activeAriaSelected: "true",
          activeIsFilter: false,
          filterValue: "",
          stateFilter: "",
          visibleChoiceIds: allChoiceIds,
          countText: "4 of 4",
          commitTargetId: secondChoice.id,
          commitTargetLabel: secondChoice.label,
          keyEvents,
        });

        const expectedFilter = (
          binding: ClosedShadowBinding,
          query: string,
          visible: string[],
          target: PickChoice,
          keyEvents: ClosedShadowKeyEvent[],
        ) => ({
          ...expectedIdleBase(binding),
          activeRole: null,
          activeChoiceId: null,
          activeChoiceLabel: null,
          activeAriaSelected: null,
          activeIsFilter: true,
          filterValue: query,
          stateFilter: query,
          visibleChoiceIds: visible,
          countText: `${visible.length} of 4`,
          commitTargetId: target.id,
          commitTargetLabel: target.label,
          keyEvents,
        });

        const stripScroll = ({
          windowY: _windowY,
          remainingScrollY: _remainingScrollY,
          ...rest
        }: ClosedShadowSnapshot) => rest;

        expect(results.length).toBe(variants.length * cases.length * 2);
        expect(
          results.map((r) => ({
            width: r.width,
            variant: r.variant,
            caseName: r.caseName,
            errors: r.errors,
            before: stripScroll(r.before),
            spaceScroll:
              r.caseName === "option-space"
                ? { canScrollDown: r.before.remainingScrollY > 200, scrollDelta: r.after.windowY - r.before.windowY }
                : null,
            after:
              r.caseName === "option-enter"
                ? {
                    binding: r.after.binding,
                    closedRootHidden: r.after.closedRootHidden,
                    keyEvents: r.after.keyEvents,
                    picks: r.after.picks,
                    pickEvents: r.after.pickEvents,
                    status: r.after.status,
                    recordedId: r.after.recordedId,
                    recordedLabel: r.after.recordedLabel,
                    noticeCount: r.after.noticeCount,
                  }
                : stripScroll(r.after),
          })),
        ).toEqual(
          results.map((r) => ({
            width: r.width,
            variant: r.variant,
            caseName: r.caseName,
            errors: [],
            before:
              r.caseName === "filter-digit-2"
                ? expectedFilter(r.binding, "", allChoiceIds, firstChoice, [])
                : expectedOption2(r.binding, []),
            spaceScroll: r.caseName === "option-space" ? { canScrollDown: true, scrollDelta: 0 } : null,
            after:
              r.caseName === "filter-digit-2"
                ? expectedFilter(r.binding, "2", [secondChoice.id], secondChoice, [
                    { key: "2", defaultPrevented: false },
                  ])
                : r.caseName === "option-space"
                  ? expectedOption2(r.binding, [{ key: " ", defaultPrevented: true }])
                  : {
                      binding: r.binding,
                      closedRootHidden: true,
                      keyEvents: [{ key: "Enter", defaultPrevented: true }],
                      picks: [{ id: secondChoice.id, label: secondChoice.label }],
                      pickEvents: [{ id: secondChoice.id, label: secondChoice.label }],
                      status: "recorded",
                      recordedId: secondChoice.id,
                      recordedLabel: secondChoice.label,
                      noticeCount: 0,
                    },
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "redispatching the same non-cancelable bubbling composed ArrowDown KeyboardEvent from picker A to picker B or an outside textarea routes only to the second target at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, aSecond] = PICKER_A_CHOICES;
      const [bFirst, bSecond] = PICKER_B_CHOICES;

      type Mode = "a-to-b" | "a-to-editor";
      type ChoiceEvent = { id: string; label: string };
      type FocusSnap = { owner: "a" | "b" | "editor" | "body" | "other"; tagName: string | null; activeId: string | null; isBody: boolean; role: string | null; choiceId: string | null; choiceLabel: string | null; ariaSelected: string | null };
      type PickerSnap = { stateFocusedId: string | null; selectedOptionIds: string[]; commitTargetId: string | null; commitTargetLabel: string | null; focusEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; status: string; recordedId: string | null; noticeCount: number };
      type BeforeSnap = { targetConnected: boolean; targetFocused: boolean; activeFocus: FocusSnap; pickerA: PickerSnap; pickerB: PickerSnap; noPicks: boolean };
      type AfterSnap = { defaultPrevented: boolean; activeFocus: FocusSnap; pickerA: PickerSnap; pickerB: PickerSnap; noPicks: boolean };
      type Row = { width: number; mode: Mode; sameEventInstance: boolean; dispatchCount: number; eventProps: { key: string; bubbles: boolean; composed: boolean; cancelable: boolean }; beforeFirst: BeforeSnap; afterFirst: AfterSnap; beforeSecond: BeforeSnap; afterSecond: AfterSnap; errors: string[] };

      const choicesAJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");
      const choicesBJson = JSON.stringify(PICKER_B_CHOICES).replace(/</g, "\\u003c");
      const pageHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:14px}#outside-editor{width:240px;max-width:100%;font:14px/1.4 monospace}</style>
</head><body>
<section id="host-a" aria-label="Picker A"></section>
<section id="host-b" aria-label="Picker B"></section>
<textarea id="outside-editor" rows="3" cols="24" aria-label="Outside editor">First note line
Second note line</textarea>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const hostA = document.getElementById("host-a");
const hostB = document.getElementById("host-b");
const tracker = { a: null, b: null };
function mountOne(key, host, choices) {
  const rec = { picks: [], pickEvents: [], focusEvents: [], handle: null };
  tracker[key] = rec;
  host.addEventListener("cc-pick", (ev) => { rec.pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
  rec.handle = mountAnswerPick(host, {
    choices,
    focusedId: choices[0].id,
    shortcutTarget: document,
    onFocus(choice) { rec.focusEvents.push({ id: choice.id, label: choice.label }); },
    onPick(choice) {
      rec.picks.push({ id: choice.id, label: choice.label });
      if (rec.handle) rec.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
    },
  });
}
mountOne("a", hostA, ${choicesAJson});
mountOne("b", hostB, ${choicesBJson});
window.__apRedispatch = { tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const modes: readonly Mode[] = ["a-to-b", "a-to-editor"];
      const server = startRepoFileServer(repoRoot, { "/__test-picker-redispatch": pageHtml });
      const focusedOption = (owner: "a" | "b", c: PickChoice): FocusSnap => ({
        owner, tagName: "DIV", activeId: null, isBody: false, role: "option", choiceId: c.id, choiceLabel: c.label, ariaSelected: "true",
      });
      const editorFocus: FocusSnap = {
        owner: "editor", tagName: "TEXTAREA", activeId: "outside-editor", isBody: false, role: null, choiceId: null, choiceLabel: null, ariaSelected: null,
      };
      const idlePicker = (c: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnap => ({
        stateFocusedId: c.id, selectedOptionIds: [c.id], commitTargetId: c.id, commitTargetLabel: c.label,
        focusEvents, picks: [], pickEvents: [], status: "idle", recordedId: null, noticeCount: 0,
      });

      try {
        const rows: Row[] = [];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            for (const mode of modes) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
              try {
                await p.goto(`${server.baseUrl}/__test-picker-redispatch`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                const run = await p.evaluate(
                  ({ mode: caseMode, aFirstId, bFirstId }: { mode: Mode; aFirstId: string; bFirstId: string }): Omit<Row, "width" | "errors"> => {
                    type Entry = { picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; focusEvents: ChoiceEvent[]; handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } } } };
                    const fix = (window as unknown as { __apRedispatch: { tracker: { a: Entry; b: Entry } } }).__apRedispatch;
                    const hostA = document.getElementById("host-a")!;
                    const hostB = document.getElementById("host-b")!;
                    const editor = document.getElementById("outside-editor") as HTMLTextAreaElement;
                    const readPicker = (host: HTMLElement, rec: Entry): PickerSnap => {
                      const st = rec.handle.getState();
                      const commitEl = host.querySelector<HTMLElement>("[data-ap-commit]");
                      return {
                        stateFocusedId: st.focusedId,
                        selectedOptionIds: Array.from(host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'), (el) => el.dataset.apChoiceId ?? ""),
                        commitTargetId: commitEl?.dataset.apTargetId ?? null,
                        commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                        focusEvents: rec.focusEvents.slice(),
                        picks: rec.picks.slice(),
                        pickEvents: rec.pickEvents.slice(),
                        status: st.recordState.status,
                        recordedId: st.recordState.id ?? null,
                        noticeCount: host.querySelectorAll("[data-ap-digit-notice]").length,
                      };
                    };
                    const readFocus = (): FocusSnap => {
                      const active = document.activeElement;
                      const owner: FocusSnap["owner"] =
                        active === document.body ? "body"
                        : active === editor ? "editor"
                        : active instanceof Node && hostA.contains(active) ? "a"
                        : active instanceof Node && hostB.contains(active) ? "b" : "other";
                      const activeOpt = active instanceof HTMLElement && active.getAttribute("role") === "option" ? active : null;
                      return {
                        owner,
                        tagName: active instanceof Element ? active.tagName : null,
                        activeId: active instanceof Element && active.id ? active.id : null,
                        isBody: active === document.body,
                        role: active?.getAttribute("role") ?? null,
                        choiceId: activeOpt ? (activeOpt.dataset.apChoiceId ?? null) : null,
                        choiceLabel: activeOpt ? (activeOpt.querySelector(".cc-ap-opt-label")?.textContent ?? activeOpt.dataset.apChoiceLabel ?? null) : null,
                        ariaSelected: activeOpt ? (activeOpt.getAttribute("aria-selected") ?? null) : null,
                      };
                    };
                    const hasNoPicks = (a: PickerSnap, b: PickerSnap) =>
                      a.picks.length === 0 && a.pickEvents.length === 0 && a.status === "idle" &&
                      b.picks.length === 0 && b.pickEvents.length === 0 && b.status === "idle";
                    const readBefore = (target: HTMLElement | null): BeforeSnap => {
                      const pickerA = readPicker(hostA, fix.tracker.a);
                      const pickerB = readPicker(hostB, fix.tracker.b);
                      return { targetConnected: Boolean(target && target.isConnected), targetFocused: Boolean(target && document.activeElement === target), activeFocus: readFocus(), pickerA, pickerB, noPicks: hasNoPicks(pickerA, pickerB) };
                    };
                    const readAfter = (ev: KeyboardEvent): AfterSnap => {
                      const pickerA = readPicker(hostA, fix.tracker.a);
                      const pickerB = readPicker(hostB, fix.tracker.b);
                      return { defaultPrevented: ev.defaultPrevented, activeFocus: readFocus(), pickerA, pickerB, noPicks: hasNoPicks(pickerA, pickerB) };
                    };

                    const seenEvents: KeyboardEvent[] = [];
                    const onCapture = (ev: KeyboardEvent) => { if (ev.key === "ArrowDown") seenEvents.push(ev); };
                    document.addEventListener("keydown", onCapture, true);
                    try {
                      const sharedEv = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, composed: true, cancelable: false });
                      const firstTarget = hostA.querySelector<HTMLElement>(`[role="option"][data-ap-choice-id="${aFirstId}"]`);
                      if (firstTarget) firstTarget.focus();
                      const beforeFirst = readBefore(firstTarget);
                      if (firstTarget) firstTarget.dispatchEvent(sharedEv);
                      const afterFirst = readAfter(sharedEv);

                      const secondTarget = caseMode === "a-to-b"
                        ? hostB.querySelector<HTMLElement>(`[role="option"][data-ap-choice-id="${bFirstId}"]`)
                        : document.getElementById("outside-editor");
                      if (secondTarget) secondTarget.focus();
                      const beforeSecond = readBefore(secondTarget);
                      if (secondTarget) secondTarget.dispatchEvent(sharedEv);
                      const afterSecond = readAfter(sharedEv);

                      return {
                        mode: caseMode,
                        sameEventInstance: seenEvents.length === 2 && seenEvents[0] !== undefined && seenEvents[0] === seenEvents[1],
                        dispatchCount: seenEvents.length,
                        eventProps: { key: sharedEv.key, bubbles: sharedEv.bubbles, composed: sharedEv.composed, cancelable: sharedEv.cancelable },
                        beforeFirst,
                        afterFirst,
                        beforeSecond,
                        afterSecond,
                      };
                    } finally {
                      document.removeEventListener("keydown", onCapture, true);
                    }
                  },
                  { mode, aFirstId: aFirst.id, bFirstId: bFirst.id },
                );
                rows.push({ width: vp.width, ...run, errors });
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick redispatch]", JSON.stringify(row));
        }

        const aInitial = idlePicker(aFirst);
        const aAdvancedOnce = idlePicker(aSecond, [{ id: aSecond.id, label: aSecond.label }]);
        const bInitial = idlePicker(bFirst);
        const bAdvancedOnce = idlePicker(bSecond, [{ id: bSecond.id, label: bSecond.label }]);

        expect(rows.length).toBe(4);
        expect(rows).toEqual(
          rows.map((r): Row => ({
            width: r.width,
            mode: r.mode,
            sameEventInstance: true,
            dispatchCount: 2,
            eventProps: { key: "ArrowDown", bubbles: true, composed: true, cancelable: false },
            beforeFirst: { targetConnected: true, targetFocused: true, activeFocus: focusedOption("a", aFirst), pickerA: aInitial, pickerB: bInitial, noPicks: true },
            afterFirst: { defaultPrevented: false, activeFocus: focusedOption("a", aSecond), pickerA: aAdvancedOnce, pickerB: bInitial, noPicks: true },
            beforeSecond: { targetConnected: true, targetFocused: true, activeFocus: r.mode === "a-to-b" ? focusedOption("b", bFirst) : editorFocus, pickerA: aAdvancedOnce, pickerB: bInitial, noPicks: true },
            afterSecond: r.mode === "a-to-b"
              ? { defaultPrevented: false, activeFocus: focusedOption("b", bSecond), pickerA: aAdvancedOnce, pickerB: bAdvancedOnce, noPicks: true }
              : { defaultPrevented: false, activeFocus: editorFocus, pickerA: aAdvancedOnce, pickerB: bInitial, noPicks: true },
            errors: [],
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "digit 3 allows outside tab buttons, tab links, no-href anchors, and open shadow tab hosts while excluding an unrelated open shadow button at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, , aThird] = PICKER_A_CHOICES;
      const choicesJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");

      type Mode = "tab-button" | "tab-link" | "no-href-anchor" | "shadow-tab-button" | "shadow-tab-link" | "shadow-unrelated-button";
      type ChoiceEvent = { id: string; label: string };
      type KeyTarget = { key: string; targetTag: string | null; targetId: string | null; targetRole: string | null; composedTag: string | null; composedId: string | null; composedHref: string | null; composedRole: string | null };
      type FocusSnap = { docActiveTag: string | null; docActiveId: string | null; docActiveRole: string | null; inShadow: boolean; shadowHostId: string | null; shadowHostRole: string | null; activeTag: string | null; activeId: string | null; activeHref: string | null; activeRole: string | null; isBody: boolean; inPicker: boolean; choiceId: string | null; choiceLabel: string | null; ariaSelected: string | null };
      type PickerSnap = { stateFocusedId: string | null; selectedOptionIds: string[]; commitTargetId: string | null; commitTargetLabel: string | null; focusEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; status: string; recordedId: string | null; noticeCount: number };
      type PageSnap = { keyTargets: KeyTarget[]; activeFocus: FocusSnap; picker: PickerSnap };
      type Row = { width: number; mode: Mode; keyTargets: KeyTarget[]; beforeFocus: FocusSnap; afterFocus: FocusSnap; beforePicker: PickerSnap; afterPicker: PickerSnap; errors: string[] };

      const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:14px}#outside-controls{display:flex;flex-wrap:wrap;gap:10px;align-items:center}</style>
</head><body>
<div id="outside-controls">
  <button type="button" id="outside-tab-btn" role="tab" aria-selected="true">Summary tab</button>
  <a id="outside-tab-link" href="#summary-panel" role="tab">Details tab</a>
  <a id="outside-plain-anchor" tabindex="0">Reference note</a>
  <div id="shadow-tab-btn-host" role="tab" aria-selected="true"></div>
  <div id="shadow-tab-link-host" role="tab"></div>
  <div id="shadow-unrelated-host"></div>
</div>
<main id="host"></main>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
function mountShadowControl(hostId, tag, id, label, href) {
  const root = document.getElementById(hostId).attachShadow({ mode: "open" });
  const el = document.createElement(tag);
  if (tag === "button") el.type = "button";
  el.id = id;
  if (href) el.setAttribute("href", href);
  el.textContent = label;
  root.append(el);
}
mountShadowControl("shadow-tab-btn-host", "button", "shadow-tab-btn", "Wrapped tab button", null);
mountShadowControl("shadow-tab-link-host", "a", "shadow-tab-link", "Wrapped tab link", "#wrapped-panel");
mountShadowControl("shadow-unrelated-host", "button", "shadow-unrelated-btn", "Refresh panel", null);
const host = document.getElementById("host");
const keyEvents = [];
const focusEvents = [];
const picks = [];
const pickEvents = [];
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "3") return;
  const target = ev.target instanceof Element ? ev.target : null;
  const path = typeof ev.composedPath === "function" ? ev.composedPath() : [];
  const first = path[0] instanceof Element ? path[0] : target;
  keyEvents.push({
    key: ev.key,
    targetTag: target ? target.tagName : null,
    targetId: target ? target.id || null : null,
    targetRole: target ? target.getAttribute("role") : null,
    composedTag: first ? first.tagName : null,
    composedId: first ? first.id || null : null,
    composedHref: first ? first.getAttribute("href") : null,
    composedRole: first ? first.getAttribute("role") : null,
  });
}, true);
host.addEventListener("cc-pick", (ev) => { pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
let handle = null;
handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  focusedId: ${JSON.stringify(aFirst.id)},
  digitFocus: true,
  shortcutTarget: document,
  onFocus(choice) { focusEvents.push({ id: choice.id, label: choice.label }); },
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    if (handle) handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apOutsideTabDigit = { keyEvents, focusEvents, picks, pickEvents, handle };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, { "/__test-outside-tab-digit": html });
      const modes: ReadonlyArray<{ mode: Mode; hostId: string | null; targetId: string }> = [
        { mode: "tab-button", hostId: null, targetId: "outside-tab-btn" },
        { mode: "tab-link", hostId: null, targetId: "outside-tab-link" },
        { mode: "no-href-anchor", hostId: null, targetId: "outside-plain-anchor" },
        { mode: "shadow-tab-button", hostId: "shadow-tab-btn-host", targetId: "shadow-tab-btn" },
        { mode: "shadow-tab-link", hostId: "shadow-tab-link-host", targetId: "shadow-tab-link" },
        { mode: "shadow-unrelated-button", hostId: "shadow-unrelated-host", targetId: "shadow-unrelated-btn" },
      ];
      const idlePicker = (c: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnap => ({
        stateFocusedId: c.id, selectedOptionIds: [c.id], commitTargetId: c.id, commitTargetLabel: c.label,
        focusEvents, picks: [], pickEvents: [], status: "idle", recordedId: null, noticeCount: 0,
      });
      const optionFocus: FocusSnap = {
        docActiveTag: "DIV", docActiveId: null, docActiveRole: "option", inShadow: false, shadowHostId: null, shadowHostRole: null,
        activeTag: "DIV", activeId: null, activeHref: null, activeRole: "option", isBody: false, inPicker: true,
        choiceId: aThird.id, choiceLabel: aThird.label, ariaSelected: "true",
      };
      const lightSpec = (tag: string, id: string, role: string | null, href: string | null = null) => ({
        allow: true,
        focus: { docActiveTag: tag, docActiveId: id, docActiveRole: role, inShadow: false, shadowHostId: null, shadowHostRole: null, activeTag: tag, activeId: id, activeHref: href, activeRole: role, isBody: false, inPicker: false, choiceId: null, choiceLabel: null, ariaSelected: null } as FocusSnap,
        keyTarget: { key: "3", targetTag: tag, targetId: id, targetRole: role, composedTag: tag, composedId: id, composedHref: href, composedRole: role } as KeyTarget,
      });
      const shadowSpec = (allow: boolean, hostId: string, hostRole: string | null, innerTag: string, innerId: string, href: string | null = null) => ({
        allow,
        focus: { docActiveTag: "DIV", docActiveId: hostId, docActiveRole: hostRole, inShadow: true, shadowHostId: hostId, shadowHostRole: hostRole, activeTag: innerTag, activeId: innerId, activeHref: href, activeRole: null, isBody: false, inPicker: false, choiceId: null, choiceLabel: null, ariaSelected: null } as FocusSnap,
        keyTarget: { key: "3", targetTag: "DIV", targetId: hostId, targetRole: hostRole, composedTag: innerTag, composedId: innerId, composedHref: href, composedRole: null } as KeyTarget,
      });
      const expectedByMode: Record<Mode, { allow: boolean; focus: FocusSnap; keyTarget: KeyTarget }> = {
        "tab-button": lightSpec("BUTTON", "outside-tab-btn", "tab"),
        "tab-link": lightSpec("A", "outside-tab-link", "tab", "#summary-panel"),
        "no-href-anchor": lightSpec("A", "outside-plain-anchor", null),
        "shadow-tab-button": shadowSpec(true, "shadow-tab-btn-host", "tab", "BUTTON", "shadow-tab-btn"),
        "shadow-tab-link": shadowSpec(true, "shadow-tab-link-host", "tab", "A", "shadow-tab-link", "#wrapped-panel"),
        "shadow-unrelated-button": shadowSpec(false, "shadow-unrelated-host", null, "BUTTON", "shadow-unrelated-btn"),
      };
      const untouchedPicker = idlePicker(aFirst);
      const thirdFocusedPicker = idlePicker(aThird, [{ id: aThird.id, label: aThird.label }]);

      try {
        const rows: Row[] = [];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnapshot = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<PageSnap> =>
              p.evaluate(() => {
                const fix = (window as unknown as {
                  __apOutsideTabDigit: {
                    keyEvents: KeyTarget[]; focusEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[];
                    handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } } };
                  };
                }).__apOutsideTabDigit;
                const host = document.getElementById("host");
                const pickerRoot = host?.querySelector<HTMLElement>('[data-cc-answer-pick="1"]') ?? null;
                const docActive = document.activeElement;
                let deepActive: Element | null = docActive;
                let shadowHost: Element | null = null;
                while (deepActive && deepActive.shadowRoot && deepActive.shadowRoot.activeElement) {
                  shadowHost = deepActive;
                  deepActive = deepActive.shadowRoot.activeElement;
                }
                const inPicker = Boolean(deepActive instanceof Node && pickerRoot && pickerRoot.contains(deepActive));
                const activeOption = inPicker && deepActive instanceof HTMLElement && deepActive.getAttribute("role") === "option" ? deepActive : null;
                const st = fix.handle.getState();
                const commitEl = host?.querySelector<HTMLElement>("[data-ap-commit]") ?? null;
                return {
                  keyTargets: fix.keyEvents.slice(),
                  activeFocus: {
                    docActiveTag: docActive instanceof Element ? docActive.tagName : null,
                    docActiveId: docActive instanceof Element ? docActive.id || null : null,
                    docActiveRole: docActive instanceof Element ? docActive.getAttribute("role") : null,
                    inShadow: Boolean(shadowHost),
                    shadowHostId: shadowHost ? shadowHost.id || null : null,
                    shadowHostRole: shadowHost ? shadowHost.getAttribute("role") : null,
                    activeTag: deepActive instanceof Element ? deepActive.tagName : null,
                    activeId: deepActive instanceof Element ? deepActive.id || null : null,
                    activeHref: deepActive instanceof Element ? deepActive.getAttribute("href") : null,
                    activeRole: deepActive instanceof Element ? deepActive.getAttribute("role") : null,
                    isBody: docActive === document.body,
                    inPicker,
                    choiceId: activeOption ? (activeOption.dataset.apChoiceId ?? null) : null,
                    choiceLabel: activeOption ? (activeOption.querySelector(".cc-ap-opt-label")?.textContent ?? activeOption.dataset.apChoiceLabel ?? null) : null,
                    ariaSelected: activeOption ? (activeOption.getAttribute("aria-selected") ?? null) : null,
                  },
                  picker: {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(host ? host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]') : [], (el) => el.dataset.apChoiceId ?? ""),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: fix.focusEvents.slice(),
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    noticeCount: host ? host.querySelectorAll("[data-ap-digit-notice]").length : 0,
                  },
                };
              });

            for (const item of modes) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
              try {
                await p.goto(`${server.baseUrl}/__test-outside-tab-digit`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                if (item.hostId) {
                  await p.evaluate(({ hostId, innerId }: { hostId: string; innerId: string }) => {
                    const inner = document.getElementById(hostId)?.shadowRoot?.querySelector<HTMLElement>(`#${innerId}`);
                    if (!(inner instanceof HTMLElement)) throw new Error(`missing shadow control ${hostId}/${innerId}`);
                    inner.focus();
                  }, { hostId: item.hostId, innerId: item.targetId });
                } else {
                  await p.locator(`#${item.targetId}`).focus();
                }
                const before = await readSnapshot(p);
                await p.keyboard.press("3");
                const after = await readSnapshot(p);
                rows.push({
                  width: vp.width,
                  mode: item.mode,
                  keyTargets: after.keyTargets,
                  beforeFocus: before.activeFocus,
                  afterFocus: after.activeFocus,
                  beforePicker: before.picker,
                  afterPicker: after.picker,
                  errors,
                });
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick outside-tab-digit]", JSON.stringify(row));
        }

        expect(rows.length).toBe(12);
        expect(rows).toEqual(
          rows.map((r): Row => {
            const spec = expectedByMode[r.mode];
            return {
              width: r.width,
              mode: r.mode,
              keyTargets: [spec.keyTarget],
              beforeFocus: spec.focus,
              afterFocus: spec.allow ? optionFocus : spec.focus,
              beforePicker: untouchedPicker,
              afterPicker: spec.allow ? thirdFocusedPicker : untouchedPicker,
              errors: [],
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "separate closed-root pickers, a closed-root picker nested inside another picker, and key after destroy prove closed-root ownership and recorder teardown at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, aSecond] = PICKER_A_CHOICES;
      const [bFirst, bSecond] = PICKER_B_CHOICES;
      const choicesAJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");
      const choicesBJson = JSON.stringify(PICKER_B_CHOICES).replace(/</g, "\\u003c");

      type CaseName =
        | "separate-focus-a"
        | "separate-focus-b"
        | "nested-focus-inner"
        | "nested-focus-outer"
        | "separate-after-destroy"
        | "nested-after-destroy";
      type ChoiceEvent = { id: string; label: string };
      type FocusSnap = {
        owner: "a" | "b" | "body" | "other";
        activeIsShadowHost: boolean;
        role: string | null;
        choiceId: string | null;
        choiceLabel: string | null;
        ariaSelected: string | null;
      };
      type PickerSnap = {
        stateFocusedId: string | null;
        selectedOptionIds: string[];
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        focusEvents: ChoiceEvent[];
        picks: ChoiceEvent[];
        pickEvents: ChoiceEvent[];
        status: string;
        recordedId: string | null;
        noticeCount: number;
      };
      type StepSnap = {
        closedRootsHidden: boolean;
        nestedInsideOuter: boolean | null;
        activeFocus: FocusSnap;
        pickerA: PickerSnap;
        pickerB: PickerSnap;
      };
      type OutcomeSnap = {
        closedRootsHidden: boolean;
        nestedInsideOuter: boolean | null;
        pickerA: PickerSnap;
        pickerB: PickerSnap;
      };
      type OwnershipRow = {
        width: number;
        caseName: CaseName;
        detachedOnDestroy: boolean | null;
        reattachedDestroyedRoot: boolean | null;
        before: StepSnap;
        afterMove: StepSnap;
        afterSecond: StepSnap | OutcomeSnap;
        errors: string[];
      };
      type TrackerEntry = {
        picks: ChoiceEvent[];
        pickEvents: ChoiceEvent[];
        focusEvents: ChoiceEvent[];
        handle: {
          getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } };
          destroy: () => void;
        };
      };
      type FixtureHandle = {
        kind: "separate" | "nested";
        hostA: HTMLElement | null;
        hostB: HTMLElement;
        rootA: ShadowRoot | null;
        rootB: ShadowRoot;
        mountA: HTMLElement | null;
        mountB: HTMLElement;
        outerRoot: HTMLElement | null;
        tracker: { a: TrackerEntry; b: TrackerEntry };
      };

      const separateHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:14px}</style>
</head><body>
<div id="shadow-host-a"></div>
<div id="shadow-host-b"></div>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const hostA = document.getElementById("shadow-host-a");
const hostB = document.getElementById("shadow-host-b");
const rootA = hostA.attachShadow({ mode: "closed" });
const rootB = hostB.attachShadow({ mode: "closed" });
const mountA = document.createElement("div");
const mountB = document.createElement("div");
rootA.append(mountA);
rootB.append(mountB);
const tracker = { a: null, b: null };
function mountClosed(key, shadowHost, mountEl, choices) {
  const rec = { picks: [], pickEvents: [], focusEvents: [], handle: null };
  tracker[key] = rec;
  shadowHost.addEventListener("cc-pick", (ev) => {
    rec.pickEvents.push({ id: ev.detail.id, label: ev.detail.label });
  });
  rec.handle = mountAnswerPick(mountEl, {
    choices,
    focusedId: choices[0].id,
    shortcutTarget: document,
    commitOnOptionEnter: true,
    onFocus(choice) { rec.focusEvents.push({ id: choice.id, label: choice.label }); },
    onPick(choice) {
      rec.picks.push({ id: choice.id, label: choice.label });
      if (rec.handle) rec.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
    },
  });
}
mountClosed("a", hostA, mountA, ${choicesAJson});
mountClosed("b", hostB, mountB, ${choicesBJson});
window.__apShadowOwnership = { kind: "separate", hostA, hostB, rootA, rootB, mountA, mountB, outerRoot: null, tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const nestedHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:14px}</style>
</head><body>
<section id="outer-host" aria-label="Outer picker"></section>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const outerHost = document.getElementById("outer-host");
const tracker = {
  a: { picks: [], pickEvents: [], focusEvents: [], handle: null },
  b: { picks: [], pickEvents: [], focusEvents: [], handle: null },
};
let outerRoot = null;
outerHost.addEventListener("cc-pick", (ev) => {
  if (outerRoot && ev.target === outerRoot) {
    tracker.a.pickEvents.push({ id: ev.detail.id, label: ev.detail.label });
  }
});
tracker.a.handle = mountAnswerPick(outerHost, {
  choices: ${choicesAJson},
  focusedId: ${JSON.stringify(aFirst.id)},
  shortcutTarget: document,
  commitOnOptionEnter: true,
  onFocus(choice) { tracker.a.focusEvents.push({ id: choice.id, label: choice.label }); },
  onPick(choice) {
    tracker.a.picks.push({ id: choice.id, label: choice.label });
    if (tracker.a.handle) tracker.a.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
outerRoot = outerHost.querySelector("[data-cc-answer-pick]");
const nestedHost = document.createElement("div");
nestedHost.id = "nested-shadow-host";
outerRoot.append(nestedHost);
const innerShadow = nestedHost.attachShadow({ mode: "closed" });
const innerMount = document.createElement("div");
innerShadow.append(innerMount);
nestedHost.addEventListener("cc-pick", (ev) => {
  tracker.b.pickEvents.push({ id: ev.detail.id, label: ev.detail.label });
});
tracker.b.handle = mountAnswerPick(innerMount, {
  choices: ${choicesBJson},
  focusedId: ${JSON.stringify(bFirst.id)},
  shortcutTarget: document,
  commitOnOptionEnter: true,
  onFocus(choice) { tracker.b.focusEvents.push({ id: choice.id, label: choice.label }); },
  onPick(choice) {
    tracker.b.picks.push({ id: choice.id, label: choice.label });
    if (tracker.b.handle) tracker.b.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apShadowOwnership = { kind: "nested", hostA: null, hostB: nestedHost, rootA: null, rootB: innerShadow, mountA: null, mountB: innerMount, outerRoot, tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, {
        "/__test-closed-shadow-separate": separateHtml,
        "/__test-closed-shadow-nested": nestedHtml,
      });

      const cases: ReadonlyArray<{ caseName: CaseName; route: string }> = [
        { caseName: "separate-focus-a", route: "/__test-closed-shadow-separate" },
        { caseName: "separate-focus-b", route: "/__test-closed-shadow-separate" },
        { caseName: "nested-focus-inner", route: "/__test-closed-shadow-nested" },
        { caseName: "nested-focus-outer", route: "/__test-closed-shadow-nested" },
        { caseName: "separate-after-destroy", route: "/__test-closed-shadow-separate" },
        { caseName: "nested-after-destroy", route: "/__test-closed-shadow-nested" },
      ];

      const optionFocus = (owner: "a" | "b", activeIsShadowHost: boolean, c: PickChoice): FocusSnap => ({
        owner,
        activeIsShadowHost,
        role: "option",
        choiceId: c.id,
        choiceLabel: c.label,
        ariaSelected: "true",
      });
      const idlePicker = (c: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnap => ({
        stateFocusedId: c.id,
        selectedOptionIds: [c.id],
        commitTargetId: c.id,
        commitTargetLabel: c.label,
        focusEvents,
        picks: [],
        pickEvents: [],
        status: "idle",
        recordedId: null,
        noticeCount: 0,
      });
      const recordedPicker = (c: PickChoice, focusEvents: ChoiceEvent[]): PickerSnap => ({
        stateFocusedId: c.id,
        selectedOptionIds: [],
        commitTargetId: null,
        commitTargetLabel: null,
        focusEvents,
        picks: [{ id: c.id, label: c.label }],
        pickEvents: [{ id: c.id, label: c.label }],
        status: "recorded",
        recordedId: c.id,
        noticeCount: 0,
      });

      try {
        const rows: OwnershipRow[] = [];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnap = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<StepSnap> =>
              p.evaluate(() => {
                const fix = (window as unknown as { __apShadowOwnership: FixtureHandle }).__apShadowOwnership;
                const readPicker = (container: ParentNode, rec: TrackerEntry): PickerSnap => {
                  const st = rec.handle.getState();
                  const commitEl = container.querySelector<HTMLElement>("[data-ap-commit]");
                  return {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(
                      container.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'),
                      (el) => el.dataset.apChoiceId ?? "",
                    ),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: rec.focusEvents.slice(),
                    picks: rec.picks.slice(),
                    pickEvents: rec.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    noticeCount: container.querySelectorAll("[data-ap-digit-notice]").length,
                  };
                };
                const docActive = document.activeElement;
                const rootAActive = fix.rootA ? fix.rootA.activeElement : null;
                const rootBActive = fix.rootB.activeElement;
                let owner: FocusSnap["owner"] = "other";
                let activeIsShadowHost = false;
                let active: Element | null = docActive;
                if (fix.kind === "separate") {
                  if (fix.hostA && docActive === fix.hostA && rootAActive instanceof Element && rootBActive === null) {
                    owner = "a";
                    activeIsShadowHost = true;
                    active = rootAActive;
                  } else if (docActive === fix.hostB && rootBActive instanceof Element && rootAActive === null) {
                    owner = "b";
                    activeIsShadowHost = true;
                    active = rootBActive;
                  } else if (docActive === document.body) {
                    owner = "body";
                  }
                } else {
                  if (docActive === fix.hostB && rootBActive instanceof Element) {
                    owner = "b";
                    activeIsShadowHost = true;
                    active = rootBActive;
                  } else if (fix.outerRoot && docActive instanceof Node && fix.outerRoot.contains(docActive) && rootBActive === null) {
                    owner = "a";
                    active = docActive instanceof Element ? docActive : null;
                  } else if (docActive === document.body) {
                    owner = "body";
                  }
                }
                const activeOpt = active instanceof HTMLElement && active.getAttribute("role") === "option" ? active : null;
                const containerA: ParentNode = fix.kind === "separate" ? fix.rootA! : fix.outerRoot!;
                const closedRootsHidden =
                  fix.kind === "separate"
                    ? Boolean(
                        fix.hostA &&
                          fix.hostA.shadowRoot === null &&
                          fix.rootA &&
                          fix.rootA.mode === "closed" &&
                          fix.rootA.host === fix.hostA &&
                          fix.hostB.shadowRoot === null &&
                          fix.rootB.mode === "closed" &&
                          fix.rootB.host === fix.hostB,
                      )
                    : Boolean(fix.hostB.shadowRoot === null && fix.rootB.mode === "closed" && fix.rootB.host === fix.hostB);
                return {
                  closedRootsHidden,
                  nestedInsideOuter: fix.kind === "nested" ? Boolean(fix.outerRoot && fix.outerRoot.contains(fix.hostB)) : null,
                  activeFocus: {
                    owner,
                    activeIsShadowHost,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: activeOpt ? (activeOpt.dataset.apChoiceId ?? null) : null,
                    choiceLabel: activeOpt
                      ? (activeOpt.querySelector(".cc-ap-opt-label")?.textContent ?? activeOpt.dataset.apChoiceLabel ?? null)
                      : null,
                    ariaSelected: activeOpt ? (activeOpt.getAttribute("aria-selected") ?? null) : null,
                  },
                  pickerA: readPicker(containerA, fix.tracker.a),
                  pickerB: readPicker(fix.rootB, fix.tracker.b),
                };
              });

            const focusOption = (p: Awaited<ReturnType<typeof context.newPage>>, which: "a" | "b", choiceId: string) =>
              p.evaluate(
                ({ which: targetWhich, choiceId: targetId }: { which: "a" | "b"; choiceId: string }) => {
                  const fix = (window as unknown as { __apShadowOwnership: FixtureHandle }).__apShadowOwnership;
                  const container: ParentNode =
                    targetWhich === "b" ? fix.rootB : fix.kind === "separate" ? fix.rootA! : fix.outerRoot!;
                  const opt = container.querySelector<HTMLElement>(`[role="option"][data-ap-choice-id="${targetId}"]`);
                  if (!(opt instanceof HTMLElement)) throw new Error(`missing option ${targetWhich}:${targetId}`);
                  opt.focus();
                },
                { which, choiceId },
              );

            for (const { caseName, route } of cases) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
              });
              try {
                await p.goto(`${server.baseUrl}${route}`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                if (caseName === "separate-after-destroy" || caseName === "nested-after-destroy") {
                  const destroyTarget: "a" | "b" = caseName === "separate-after-destroy" ? "a" : "b";
                  const initialId = destroyTarget === "a" ? aFirst.id : bFirst.id;
                  await focusOption(p, destroyTarget, initialId);
                  await p.keyboard.press("ArrowDown");
                  const whileAlive = await readSnap(p);
                  const teardown = await p.evaluate((which: "a" | "b") => {
                    const fix = (window as unknown as { __apShadowOwnership: FixtureHandle }).__apShadowOwnership;
                    const shadowRoot = which === "a" ? fix.rootA! : fix.rootB;
                    const mountEl = which === "a" ? fix.mountA! : fix.mountB;
                    const destroyedRoot = shadowRoot.querySelector<HTMLElement>("[data-cc-answer-pick]");
                    if (!(destroyedRoot instanceof HTMLElement)) throw new Error(`missing root for ${which}`);
                    fix.tracker[which].handle.destroy();
                    const detachedOnDestroy = !destroyedRoot.isConnected;
                    mountEl.append(destroyedRoot);
                    const reattachedDestroyedRoot = destroyedRoot.isConnected;
                    const staleOpt = destroyedRoot.querySelector<HTMLElement>('[role="option"][aria-selected="true"]');
                    if (!(staleOpt instanceof HTMLElement)) throw new Error(`missing stale option for ${which}`);
                    staleOpt.focus();
                    return { detachedOnDestroy, reattachedDestroyedRoot };
                  }, destroyTarget);
                  const beforeDestroyKey = await readSnap(p);
                  await p.keyboard.press("ArrowDown");
                  const afterDestroyKey = await readSnap(p);
                  rows.push({
                    width: vp.width,
                    caseName,
                    detachedOnDestroy: teardown.detachedOnDestroy,
                    reattachedDestroyedRoot: teardown.reattachedDestroyedRoot,
                    before: whileAlive,
                    afterMove: beforeDestroyKey,
                    afterSecond: afterDestroyKey,
                    errors,
                  });
                } else {
                  const focusTarget: "a" | "b" =
                    caseName === "separate-focus-a" || caseName === "nested-focus-outer" ? "a" : "b";
                  await focusOption(p, focusTarget, focusTarget === "a" ? aFirst.id : bFirst.id);
                  const before = await readSnap(p);
                  await p.keyboard.press("ArrowDown");
                  const afterMove = await readSnap(p);
                  await p.keyboard.press("Enter");
                  const afterEnterFull = await readSnap(p);
                  const afterEnter: OutcomeSnap = {
                    closedRootsHidden: afterEnterFull.closedRootsHidden,
                    nestedInsideOuter: afterEnterFull.nestedInsideOuter,
                    pickerA: afterEnterFull.pickerA,
                    pickerB: afterEnterFull.pickerB,
                  };
                  rows.push({
                    width: vp.width,
                    caseName,
                    detachedOnDestroy: null,
                    reattachedDestroyedRoot: null,
                    before,
                    afterMove,
                    afterSecond: afterEnter,
                    errors,
                  });
                }
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick closed-shadow-ownership]", JSON.stringify(row));
        }

        const aInit = idlePicker(aFirst);
        const aMoved = idlePicker(aSecond, [{ id: aSecond.id, label: aSecond.label }]);
        const aRec = recordedPicker(aSecond, [{ id: aSecond.id, label: aSecond.label }]);
        const bInit = idlePicker(bFirst);
        const bMoved = idlePicker(bSecond, [{ id: bSecond.id, label: bSecond.label }]);
        const bRec = recordedPicker(bSecond, [{ id: bSecond.id, label: bSecond.label }]);

        expect(rows.length).toBe(cases.length * 2);
        expect(rows).toEqual(
          rows.map((r): OwnershipRow => {
            const nested =
              r.caseName === "nested-focus-inner" ||
              r.caseName === "nested-focus-outer" ||
              r.caseName === "nested-after-destroy";
            const nestedInsideOuter = nested ? true : null;
            if (r.caseName === "separate-focus-a") {
              return {
                width: r.width,
                caseName: r.caseName,
                detachedOnDestroy: null,
                reattachedDestroyedRoot: null,
                before: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("a", true, aFirst), pickerA: aInit, pickerB: bInit },
                afterMove: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("a", true, aSecond), pickerA: aMoved, pickerB: bInit },
                afterSecond: { closedRootsHidden: true, nestedInsideOuter, pickerA: aRec, pickerB: bInit },
                errors: [],
              };
            }
            if (r.caseName === "separate-focus-b") {
              return {
                width: r.width,
                caseName: r.caseName,
                detachedOnDestroy: null,
                reattachedDestroyedRoot: null,
                before: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("b", true, bFirst), pickerA: aInit, pickerB: bInit },
                afterMove: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("b", true, bSecond), pickerA: aInit, pickerB: bMoved },
                afterSecond: { closedRootsHidden: true, nestedInsideOuter, pickerA: aInit, pickerB: bRec },
                errors: [],
              };
            }
            if (r.caseName === "nested-focus-inner") {
              return {
                width: r.width,
                caseName: r.caseName,
                detachedOnDestroy: null,
                reattachedDestroyedRoot: null,
                before: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("b", true, bFirst), pickerA: aInit, pickerB: bInit },
                afterMove: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("b", true, bSecond), pickerA: aInit, pickerB: bMoved },
                afterSecond: { closedRootsHidden: true, nestedInsideOuter, pickerA: aInit, pickerB: bRec },
                errors: [],
              };
            }
            if (r.caseName === "nested-focus-outer") {
              return {
                width: r.width,
                caseName: r.caseName,
                detachedOnDestroy: null,
                reattachedDestroyedRoot: null,
                before: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("a", false, aFirst), pickerA: aInit, pickerB: bInit },
                afterMove: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("a", false, aSecond), pickerA: aMoved, pickerB: bInit },
                afterSecond: { closedRootsHidden: true, nestedInsideOuter, pickerA: aRec, pickerB: bInit },
                errors: [],
              };
            }
            if (r.caseName === "separate-after-destroy") {
              return {
                width: r.width,
                caseName: r.caseName,
                detachedOnDestroy: true,
                reattachedDestroyedRoot: true,
                before: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("a", true, aSecond), pickerA: aMoved, pickerB: bInit },
                afterMove: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("a", true, aSecond), pickerA: aMoved, pickerB: bInit },
                afterSecond: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("b", true, bSecond), pickerA: aMoved, pickerB: bMoved },
                errors: [],
              };
            }
            return {
              width: r.width,
              caseName: r.caseName,
              detachedOnDestroy: true,
              reattachedDestroyedRoot: true,
              before: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("b", true, bSecond), pickerA: aInit, pickerB: bMoved },
              afterMove: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("b", true, bSecond), pickerA: aInit, pickerB: bMoved },
              afterSecond: { closedRootsHidden: true, nestedInsideOuter, activeFocus: optionFocus("a", false, aSecond), pickerA: aMoved, pickerB: bMoved },
              errors: [],
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "destroying one of two document-bound pickers restores body digit 3 focus on the surviving picker without commit at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, , aThird] = PICKER_A_CHOICES;
      const [bFirst, , bThird] = PICKER_B_CHOICES;

      type CaseName = "destroy-a" | "destroy-b";
      type ChoiceEvent = { id: string; label: string };
      type KeyOrigin = { key: string; targetTag: string | null; targetIsBody: boolean; activeTag: string | null; activeIsBody: boolean };
      type FocusSnap = { owner: "a" | "b" | "body" | "other"; tagName: string | null; isBody: boolean; role: string | null; choiceId: string | null; choiceLabel: string | null; ariaSelected: string | null };
      type PickerSnap = { stateFocusedId: string | null; selectedOptionIds: string[]; commitTargetId: string | null; commitTargetLabel: string | null; focusEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; status: string; recordedId: string | null; noticeCount: number };
      type StepSnap = { originalTargets: KeyOrigin[]; activeFocus: FocusSnap; pickerA: PickerSnap; pickerB: PickerSnap };
      type DestroyRow = { width: number; caseName: CaseName; detachedOnDestroy: boolean; afterDestroyActiveIsBody: boolean; before: StepSnap; afterDual: StepSnap; afterSurvivor: StepSnap; errors: string[] };

      const choicesAJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");
      const choicesBJson = JSON.stringify(PICKER_B_CHOICES).replace(/</g, "\\u003c");
      const pageHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:16px}</style>
</head><body>
<section id="host-a" aria-label="Picker A"></section>
<section id="host-b" aria-label="Picker B"></section>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const hostA = document.getElementById("host-a");
const hostB = document.getElementById("host-b");
const keyEvents = [];
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "3") return;
  keyEvents.push({
    key: ev.key,
    targetTag: ev.target instanceof Element ? ev.target.tagName : null,
    targetIsBody: ev.target === document.body,
    activeTag: document.activeElement instanceof Element ? document.activeElement.tagName : null,
    activeIsBody: document.activeElement === document.body,
  });
}, true);
const tracker = { a: null, b: null };
function mountOne(key, host, choices) {
  const rec = { picks: [], pickEvents: [], focusEvents: [], handle: null };
  tracker[key] = rec;
  host.addEventListener("cc-pick", (ev) => { rec.pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
  rec.handle = mountAnswerPick(host, {
    choices,
    focusedId: choices[0].id,
    digitFocus: true,
    shortcutTarget: document,
    onFocus(choice) { rec.focusEvents.push({ id: choice.id, label: choice.label }); },
    onPick(choice) {
      rec.picks.push({ id: choice.id, label: choice.label });
      if (rec.handle) rec.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
    },
  });
}
mountOne("a", hostA, ${choicesAJson});
mountOne("b", hostB, ${choicesBJson});
window.__apBodyDestroy = { keyEvents, tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, { "/__test-body-digit-destroy": pageHtml });
      const bodyFocus: FocusSnap = { owner: "body", tagName: "BODY", isBody: true, role: null, choiceId: null, choiceLabel: null, ariaSelected: null };
      const optionFocus = (owner: "a" | "b", c: PickChoice): FocusSnap => ({ owner, tagName: "DIV", isBody: false, role: "option", choiceId: c.id, choiceLabel: c.label, ariaSelected: "true" });
      const idlePicker = (c: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnap => ({
        stateFocusedId: c.id, selectedOptionIds: [c.id], commitTargetId: c.id, commitTargetLabel: c.label,
        focusEvents, picks: [], pickEvents: [], status: "idle", recordedId: null, noticeCount: 0,
      });
      const destroyedPicker = (c: PickChoice): PickerSnap => ({
        stateFocusedId: c.id, selectedOptionIds: [], commitTargetId: null, commitTargetLabel: null,
        focusEvents: [], picks: [], pickEvents: [], status: "idle", recordedId: null, noticeCount: 0,
      });
      const aUntouched = idlePicker(aFirst);
      const bUntouched = idlePicker(bFirst);
      const aThirdState = idlePicker(aThird, [{ id: aThird.id, label: aThird.label }]);
      const bThirdState = idlePicker(bThird, [{ id: bThird.id, label: bThird.label }]);
      const bodyKeyOrigin: KeyOrigin = { key: "3", targetTag: "BODY", targetIsBody: true, activeTag: "BODY", activeIsBody: true };

      try {
        const rows: DestroyRow[] = [];
        const cases: ReadonlyArray<CaseName> = ["destroy-a", "destroy-b"];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnap = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<StepSnap> =>
              p.evaluate(() => {
                type Entry = { picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; focusEvents: ChoiceEvent[]; handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } }; destroy: () => void } };
                const fix = (window as unknown as { __apBodyDestroy: { keyEvents: KeyOrigin[]; tracker: { a: Entry; b: Entry } } }).__apBodyDestroy;
                const hostA = document.getElementById("host-a");
                const hostB = document.getElementById("host-b");
                if (!hostA || !hostB) throw new Error("missing picker host");
                const active = document.activeElement;
                const owner: FocusSnap["owner"] =
                  active === document.body ? "body"
                  : active instanceof Node && hostA.contains(active) ? "a"
                  : active instanceof Node && hostB.contains(active) ? "b" : "other";
                const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                const readPicker = (host: HTMLElement, rec: Entry): PickerSnap => {
                  const st = rec.handle.getState();
                  const commitEl = host.querySelector<HTMLElement>("[data-ap-commit]");
                  return {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'), (el) => el.dataset.apChoiceId ?? ""),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: rec.focusEvents.slice(),
                    picks: rec.picks.slice(),
                    pickEvents: rec.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    noticeCount: host.querySelectorAll("[data-ap-digit-notice]").length,
                  };
                };
                return {
                  originalTargets: fix.keyEvents.slice(),
                  activeFocus: {
                    owner,
                    tagName: active instanceof Element ? active.tagName : null,
                    isBody: active === document.body,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                    choiceLabel: isOption ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null) : null,
                    ariaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                  },
                  pickerA: readPicker(hostA, fix.tracker.a),
                  pickerB: readPicker(hostB, fix.tracker.b),
                };
              });

            for (const caseName of cases) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
              try {
                await p.goto(`${server.baseUrl}/__test-body-digit-destroy`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                const before = await readSnap(p);
                await p.keyboard.press("3");
                const afterDual = await readSnap(p);
                const destroyTarget: "a" | "b" = caseName === "destroy-a" ? "a" : "b";
                const teardown = await p.evaluate((which: "a" | "b") => {
                  const fix = (window as unknown as { __apBodyDestroy: { tracker: { a: { handle: { destroy: () => void } }; b: { handle: { destroy: () => void } } } } }).__apBodyDestroy;
                  const host = document.getElementById(which === "a" ? "host-a" : "host-b");
                  const root = host?.querySelector<HTMLElement>("[data-cc-answer-pick]") ?? null;
                  if (!host || !root) throw new Error(`missing root for ${which}`);
                  fix.tracker[which].handle.destroy();
                  return {
                    detachedOnDestroy: !root.isConnected && host.querySelector("[data-cc-answer-pick]") === null,
                    afterDestroyActiveIsBody: document.activeElement === document.body,
                  };
                }, destroyTarget);
                await p.keyboard.press("3");
                const afterSurvivor = await readSnap(p);
                rows.push({
                  width: vp.width,
                  caseName,
                  detachedOnDestroy: teardown.detachedOnDestroy,
                  afterDestroyActiveIsBody: teardown.afterDestroyActiveIsBody,
                  before,
                  afterDual,
                  afterSurvivor,
                  errors,
                });
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick shortcut-destroy]", JSON.stringify(row));
        }

        expect(rows.length).toBe(4);
        expect(rows).toEqual(
          rows.map((r): DestroyRow => ({
            width: r.width,
            caseName: r.caseName,
            detachedOnDestroy: true,
            afterDestroyActiveIsBody: true,
            before: { originalTargets: [], activeFocus: bodyFocus, pickerA: aUntouched, pickerB: bUntouched },
            afterDual: { originalTargets: [bodyKeyOrigin], activeFocus: bodyFocus, pickerA: aUntouched, pickerB: bUntouched },
            afterSurvivor: r.caseName === "destroy-a"
              ? { originalTargets: [bodyKeyOrigin, bodyKeyOrigin], activeFocus: optionFocus("b", bThird), pickerA: destroyedPicker(aFirst), pickerB: bThirdState }
              : { originalTargets: [bodyKeyOrigin, bodyKeyOrigin], activeFocus: optionFocus("a", aThird), pickerA: aThirdState, pickerB: destroyedPicker(bFirst) },
            errors: [],
          })),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "two pickers on separate non-overlapping shortcut targets each respond independently to an unowned digit 3 from their own target only at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const [aFirst, , aThird] = PICKER_A_CHOICES;
      const [bFirst, , bThird] = PICKER_B_CHOICES;

      type CaseName = "target-a-then-b" | "target-b-then-a" | "outside-body";
      type ChoiceEvent = { id: string; label: string };
      type KeyOrigin = { key: string; targetTag: string | null; targetId: string | null; targetIsBody: boolean; targetInTargetA: boolean; targetInTargetB: boolean; targetInPicker: boolean; activeTag: string | null; activeId: string | null; activeIsBody: boolean };
      type FocusSnap = { owner: "a" | "b" | "target-a" | "target-b" | "body" | "other"; tagName: string | null; id: string | null; isBody: boolean; role: string | null; choiceId: string | null; choiceLabel: string | null; ariaSelected: string | null };
      type PickerSnap = { stateFocusedId: string | null; selectedOptionIds: string[]; commitTargetId: string | null; commitTargetLabel: string | null; focusEvents: ChoiceEvent[]; picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; status: string; recordedId: string | null; noticeCount: number };
      type StepSnap = { targetsNonOverlapping: boolean; originalTargets: KeyOrigin[]; activeFocus: FocusSnap; pickerA: PickerSnap; pickerB: PickerSnap };
      type TargetRow = { width: number; caseName: CaseName; beforeFirst: StepSnap; afterFirst: StepSnap; beforeSecond: StepSnap | null; afterSecond: StepSnap | null; errors: string[] };

      const choicesAJson = JSON.stringify(PICKER_A_CHOICES).replace(/</g, "\\u003c");
      const choicesBJson = JSON.stringify(PICKER_B_CHOICES).replace(/</g, "\\u003c");
      const pageHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px;display:grid;gap:16px}</style>
</head><body>
<section id="target-a" aria-label="Target A">
  <div id="unowned-a" tabindex="-1">Region A note</div>
  <div id="host-a" aria-label="Picker A"></div>
</section>
<section id="target-b" aria-label="Target B">
  <div id="unowned-b" tabindex="-1">Region B note</div>
  <div id="host-b" aria-label="Picker B"></div>
</section>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const targetA = document.getElementById("target-a");
const targetB = document.getElementById("target-b");
const hostA = document.getElementById("host-a");
const hostB = document.getElementById("host-b");
const keyEvents = [];
document.addEventListener("keydown", (ev) => {
  if (ev.key !== "3") return;
  const target = ev.target instanceof Element ? ev.target : null;
  const active = document.activeElement instanceof Element ? document.activeElement : null;
  keyEvents.push({
    key: ev.key,
    targetTag: target ? target.tagName : null,
    targetId: target && target.id ? target.id : null,
    targetIsBody: target === document.body,
    targetInTargetA: Boolean(target && targetA && targetA.contains(target)),
    targetInTargetB: Boolean(target && targetB && targetB.contains(target)),
    targetInPicker: Boolean(target && target.closest("[data-cc-answer-pick]")),
    activeTag: active ? active.tagName : null,
    activeId: active && active.id ? active.id : null,
    activeIsBody: active === document.body,
  });
}, true);
const tracker = { a: null, b: null };
function mountOne(key, host, shortcutTarget, choices) {
  const rec = { picks: [], pickEvents: [], focusEvents: [], handle: null };
  tracker[key] = rec;
  host.addEventListener("cc-pick", (ev) => { rec.pickEvents.push({ id: ev.detail.id, label: ev.detail.label }); });
  rec.handle = mountAnswerPick(host, {
    choices,
    focusedId: choices[0].id,
    digitFocus: true,
    shortcutTarget,
    onFocus(choice) { rec.focusEvents.push({ id: choice.id, label: choice.label }); },
    onPick(choice) {
      rec.picks.push({ id: choice.id, label: choice.label });
      if (rec.handle) rec.handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
    },
  });
}
mountOne("a", hostA, targetA, ${choicesAJson});
mountOne("b", hostB, targetB, ${choicesBJson});
window.__apSeparateTargets = { keyEvents, tracker };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, { "/__test-separate-shortcut-targets": pageHtml });
      const bodyFocus: FocusSnap = { owner: "body", tagName: "BODY", id: null, isBody: true, role: null, choiceId: null, choiceLabel: null, ariaSelected: null };
      const unownedFocus = (owner: "target-a" | "target-b", id: "unowned-a" | "unowned-b"): FocusSnap => ({ owner, tagName: "DIV", id, isBody: false, role: null, choiceId: null, choiceLabel: null, ariaSelected: null });
      const optionFocus = (owner: "a" | "b", c: PickChoice): FocusSnap => ({ owner, tagName: "DIV", id: null, isBody: false, role: "option", choiceId: c.id, choiceLabel: c.label, ariaSelected: "true" });
      const idlePicker = (c: PickChoice, focusEvents: ChoiceEvent[] = []): PickerSnap => ({
        stateFocusedId: c.id, selectedOptionIds: [c.id], commitTargetId: c.id, commitTargetLabel: c.label,
        focusEvents, picks: [], pickEvents: [], status: "idle", recordedId: null, noticeCount: 0,
      });
      const aUntouched = idlePicker(aFirst);
      const bUntouched = idlePicker(bFirst);
      const aThirdState = idlePicker(aThird, [{ id: aThird.id, label: aThird.label }]);
      const bThirdState = idlePicker(bThird, [{ id: bThird.id, label: bThird.label }]);
      const originA: KeyOrigin = { key: "3", targetTag: "DIV", targetId: "unowned-a", targetIsBody: false, targetInTargetA: true, targetInTargetB: false, targetInPicker: false, activeTag: "DIV", activeId: "unowned-a", activeIsBody: false };
      const originB: KeyOrigin = { key: "3", targetTag: "DIV", targetId: "unowned-b", targetIsBody: false, targetInTargetA: false, targetInTargetB: true, targetInPicker: false, activeTag: "DIV", activeId: "unowned-b", activeIsBody: false };
      const originBody: KeyOrigin = { key: "3", targetTag: "BODY", targetId: null, targetIsBody: true, targetInTargetA: false, targetInTargetB: false, targetInPicker: false, activeTag: "BODY", activeId: null, activeIsBody: true };

      try {
        const rows: TargetRow[] = [];
        const cases: ReadonlyArray<CaseName> = ["target-a-then-b", "target-b-then-a", "outside-body"];
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            const readSnap = (p: Awaited<ReturnType<typeof context.newPage>>): Promise<StepSnap> =>
              p.evaluate(() => {
                type Entry = { picks: ChoiceEvent[]; pickEvents: ChoiceEvent[]; focusEvents: ChoiceEvent[]; handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string; label?: string } } } };
                const fix = (window as unknown as { __apSeparateTargets: { keyEvents: KeyOrigin[]; tracker: { a: Entry; b: Entry } } }).__apSeparateTargets;
                const targetA = document.getElementById("target-a");
                const targetB = document.getElementById("target-b");
                const unownedA = document.getElementById("unowned-a");
                const unownedB = document.getElementById("unowned-b");
                const hostA = document.getElementById("host-a");
                const hostB = document.getElementById("host-b");
                if (!targetA || !targetB || !unownedA || !unownedB || !hostA || !hostB) throw new Error("missing separate-target fixture elements");
                const active = document.activeElement;
                const owner: FocusSnap["owner"] =
                  active === document.body ? "body"
                  : active instanceof Node && hostA.contains(active) ? "a"
                  : active instanceof Node && hostB.contains(active) ? "b"
                  : active === unownedA ? "target-a"
                  : active === unownedB ? "target-b" : "other";
                const isOption = active instanceof HTMLElement && active.getAttribute("role") === "option";
                const readPicker = (host: HTMLElement, rec: Entry): PickerSnap => {
                  const st = rec.handle.getState();
                  const commitEl = host.querySelector<HTMLElement>("[data-ap-commit]");
                  return {
                    stateFocusedId: st.focusedId,
                    selectedOptionIds: Array.from(host.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'), (el) => el.dataset.apChoiceId ?? ""),
                    commitTargetId: commitEl?.dataset.apTargetId ?? null,
                    commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                    focusEvents: rec.focusEvents.slice(),
                    picks: rec.picks.slice(),
                    pickEvents: rec.pickEvents.slice(),
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    noticeCount: host.querySelectorAll("[data-ap-digit-notice]").length,
                  };
                };
                return {
                  targetsNonOverlapping:
                    targetA !== targetB && !targetA.contains(targetB) && !targetB.contains(targetA) &&
                    targetA.contains(hostA) && targetA.contains(unownedA) && !hostA.contains(unownedA) &&
                    targetB.contains(hostB) && targetB.contains(unownedB) && !hostB.contains(unownedB),
                  originalTargets: fix.keyEvents.slice(),
                  activeFocus: {
                    owner,
                    tagName: active instanceof Element ? active.tagName : null,
                    id: active instanceof Element && active.id ? active.id : null,
                    isBody: active === document.body,
                    role: active?.getAttribute("role") ?? null,
                    choiceId: isOption ? (active.dataset.apChoiceId ?? null) : null,
                    choiceLabel: isOption ? (active.querySelector(".cc-ap-opt-label")?.textContent ?? active.dataset.apChoiceLabel ?? null) : null,
                    ariaSelected: isOption ? (active.getAttribute("aria-selected") ?? null) : null,
                  },
                  pickerA: readPicker(hostA, fix.tracker.a),
                  pickerB: readPicker(hostB, fix.tracker.b),
                };
              });

            const focusEl = (p: Awaited<ReturnType<typeof context.newPage>>, id: "unowned-a" | "unowned-b") =>
              p.evaluate((elId: string) => {
                const el = document.getElementById(elId);
                if (!(el instanceof HTMLElement)) throw new Error(`missing element ${elId}`);
                el.focus();
              }, id);

            for (const caseName of cases) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); });
              try {
                await p.goto(`${server.baseUrl}/__test-separate-shortcut-targets`, { waitUntil: "load" });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");
                if (caseName === "outside-body") {
                  const beforeFirst = await readSnap(p);
                  await p.keyboard.press("3");
                  const afterFirst = await readSnap(p);
                  rows.push({ width: vp.width, caseName, beforeFirst, afterFirst, beforeSecond: null, afterSecond: null, errors });
                } else {
                  const firstId: "unowned-a" | "unowned-b" = caseName === "target-a-then-b" ? "unowned-a" : "unowned-b";
                  const secondId: "unowned-a" | "unowned-b" = caseName === "target-a-then-b" ? "unowned-b" : "unowned-a";
                  await focusEl(p, firstId);
                  const beforeFirst = await readSnap(p);
                  await p.keyboard.press("3");
                  const afterFirst = await readSnap(p);
                  await focusEl(p, secondId);
                  const beforeSecond = await readSnap(p);
                  await p.keyboard.press("3");
                  const afterSecond = await readSnap(p);
                  rows.push({ width: vp.width, caseName, beforeFirst, afterFirst, beforeSecond, afterSecond, errors });
                }
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }

        for (const row of rows) {
          console.log("[answer-pick separate-targets]", JSON.stringify(row));
        }

        expect(rows.length).toBe(6);
        expect(rows).toEqual(
          rows.map((r): TargetRow => {
            if (r.caseName === "outside-body") {
              return {
                width: r.width,
                caseName: r.caseName,
                beforeFirst: { targetsNonOverlapping: true, originalTargets: [], activeFocus: bodyFocus, pickerA: aUntouched, pickerB: bUntouched },
                afterFirst: { targetsNonOverlapping: true, originalTargets: [originBody], activeFocus: bodyFocus, pickerA: aUntouched, pickerB: bUntouched },
                beforeSecond: null,
                afterSecond: null,
                errors: [],
              };
            }
            if (r.caseName === "target-a-then-b") {
              return {
                width: r.width,
                caseName: r.caseName,
                beforeFirst: { targetsNonOverlapping: true, originalTargets: [], activeFocus: unownedFocus("target-a", "unowned-a"), pickerA: aUntouched, pickerB: bUntouched },
                afterFirst: { targetsNonOverlapping: true, originalTargets: [originA], activeFocus: optionFocus("a", aThird), pickerA: aThirdState, pickerB: bUntouched },
                beforeSecond: { targetsNonOverlapping: true, originalTargets: [originA], activeFocus: unownedFocus("target-b", "unowned-b"), pickerA: aThirdState, pickerB: bUntouched },
                afterSecond: { targetsNonOverlapping: true, originalTargets: [originA, originB], activeFocus: optionFocus("b", bThird), pickerA: aThirdState, pickerB: bThirdState },
                errors: [],
              };
            }
            return {
              width: r.width,
              caseName: r.caseName,
              beforeFirst: { targetsNonOverlapping: true, originalTargets: [], activeFocus: unownedFocus("target-b", "unowned-b"), pickerA: aUntouched, pickerB: bUntouched },
              afterFirst: { targetsNonOverlapping: true, originalTargets: [originB], activeFocus: optionFocus("b", bThird), pickerA: aUntouched, pickerB: bThirdState },
              beforeSecond: { targetsNonOverlapping: true, originalTargets: [originB], activeFocus: unownedFocus("target-a", "unowned-a"), pickerA: aUntouched, pickerB: bThirdState },
              afterSecond: { targetsNonOverlapping: true, originalTargets: [originB, originA], activeFocus: optionFocus("a", aThird), pickerA: aThirdState, pickerB: bThirdState },
              errors: [],
            };
          }),
        );
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "mountAnswerPick forwards initial filter to createPickState and renders filtered choices at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const choices: PickChoice[] = [
        { id: "c-1", label: "Meadow path" },
        { id: "c-2", label: "Cedar trail" },
        { id: "c-3", label: "Harbor loop" },
        { id: "c-4", label: "Birch trail" },
        { id: "c-5", label: "River bridge" },
        { id: "c-6", label: "Summit ridge" },
      ];
      const choicesJson = JSON.stringify(choices).replace(/</g, "\\u003c");
      const pageHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
</head><body>
<div id="host-match"></div>
<div id="host-empty"></div>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const choices = ${choicesJson};
const matched = mountAnswerPick(document.getElementById("host-match"), {
  choices,
  filter: "trail",
});
const empty = mountAnswerPick(document.getElementById("host-empty"), {
  choices,
  filter: "unmatched",
});
window.__apInitialFilter = { matched, empty };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      type FilterSnap = {
        stateFilter: string;
        stateFocusedId: string | null;
        focusedId: string | null;
        inputValue: string;
        countText: string | null;
        clearHidden: boolean;
        visibleIds: string[];
        hintCount: number;
        commitTargetId: string | null;
        commitDisabled: boolean;
        emptyText: string | null;
      };

      const server = startRepoFileServer(repoRoot, { "/__test-initial-filter": pageHtml });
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
            await page.goto(`${server.baseUrl}/__test-initial-filter`, { waitUntil: "load" });
            await page.waitForFunction(() => document.documentElement.dataset.ready === "1");

            const readHost = (hostId: string, key: "matched" | "empty"): Promise<FilterSnap> =>
              page.evaluate(
                ({ id, handleKey }) => {
                  type Handle = {
                    getState: () => { filter: string; focusedId: string | null };
                    getFocused: () => { id: string } | null;
                  };
                  const handles = (
                    window as unknown as { __apInitialFilter: { matched: Handle; empty: Handle } }
                  ).__apInitialFilter;
                  const host = document.getElementById(id);
                  if (!host) throw new Error(`missing host ${id}`);
                  const handle = handles[handleKey];
                  const st = handle.getState();
                  const focused = handle.getFocused();
                  const input = host.querySelector<HTMLInputElement>("[data-ap-filter]");
                  const count = host.querySelector<HTMLElement>("[data-ap-count]");
                  const clearBtn = host.querySelector<HTMLButtonElement>('.cc-ap-toolbar [data-ap-action="clear-filter"]');
                  const commitBtn = host.querySelector<HTMLButtonElement>("[data-ap-commit]");
                  const emptySpan = host.querySelector<HTMLElement>(".cc-ap-empty span");
                  return {
                    stateFilter: st.filter,
                    stateFocusedId: st.focusedId,
                    focusedId: focused ? focused.id : null,
                    inputValue: input ? input.value : "",
                    countText: count?.textContent ?? null,
                    clearHidden: clearBtn ? clearBtn.hidden : true,
                    visibleIds: Array.from(
                      host.querySelectorAll<HTMLElement>("[data-ap-choice-id]"),
                      (el) => el.dataset.apChoiceId ?? "",
                    ),
                    hintCount: host.querySelectorAll("[data-ap-focus-hint]").length,
                    commitTargetId: commitBtn?.dataset.apTargetId ?? null,
                    commitDisabled: commitBtn ? commitBtn.disabled : true,
                    emptyText: emptySpan?.textContent ?? null,
                  };
                },
                { id: hostId, handleKey: key },
              );

            expect(await readHost("host-match", "matched")).toEqual({
              stateFilter: "trail",
              stateFocusedId: "c-2",
              focusedId: "c-2",
              inputValue: "trail",
              countText: "2 of 6",
              clearHidden: false,
              visibleIds: ["c-2", "c-4"],
              hintCount: 0,
              commitTargetId: "c-2",
              commitDisabled: false,
              emptyText: null,
            });

            expect(await readHost("host-empty", "empty")).toEqual({
              stateFilter: "unmatched",
              stateFocusedId: null,
              focusedId: null,
              inputValue: "unmatched",
              countText: "0 of 6",
              clearHidden: false,
              visibleIds: [],
              hintCount: 0,
              commitTargetId: null,
              commitDisabled: true,
              emptyText: 'No choice matches "unmatched".',
            });

            await page.click('#host-match .cc-ap-toolbar [data-ap-action="clear-filter"]');
            expect(await readHost("host-match", "matched")).toEqual({
              stateFilter: "",
              stateFocusedId: "c-2",
              focusedId: "c-2",
              inputValue: "",
              countText: "6 of 6",
              clearHidden: true,
              visibleIds: ["c-1", "c-2", "c-3", "c-4", "c-5", "c-6"],
              hintCount: 6,
              commitTargetId: "c-2",
              commitDisabled: false,
              emptyText: null,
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
    "updating filterFn while a filter is active reconciles focus to the first newly visible choice and keeps Pick enabled at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const choices: PickChoice[] = [
        { id: "c-1", label: "Meadow path" },
        { id: "c-2", label: "Ridge trail" },
        { id: "c-3", label: "Creek bridge" },
        { id: "c-4", label: "Pine overlook" },
        { id: "c-5", label: "Cedar shelter" },
        { id: "c-6", label: "Summit lookout" },
      ];
      const choicesJson = JSON.stringify(choices).replace(/</g, "\\u003c");
      const pageHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body>
<div id="host"></div>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const picks = [];
const pickEvents = [];
host.addEventListener("cc-pick", (ev) => {
  pickEvents.push({ id: ev.detail.id, label: ev.detail.label });
});
const handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apFilterUpdate = { handle, picks, pickEvents };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      type ChoiceEvent = { id: string; label: string };
      type Snap = {
        visibleIds: string[];
        selectedIds: string[];
        stateFocusedId: string | null;
        focusedId: string | null;
        focusedLabel: string | null;
        filterValue: string;
        countText: string | null;
        commitDisabled: boolean;
        commitTargetId: string | null;
        commitTargetLabel: string | null;
        commitText: string | null;
        status: string;
        recordedId: string | null;
        picks: ChoiceEvent[];
        pickEvents: ChoiceEvent[];
      };

      const server = startRepoFileServer(repoRoot, { "/__test-filter-update-focus": pageHtml });
      try {
        for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
          const context = await browser.newContext({ viewport: vp });
          const p = await context.newPage();
          const errors: string[] = [];
          p.on("pageerror", (err) => errors.push(err.message));
          p.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          const readSnap = (): Promise<Snap> =>
            p.evaluate(() => {
              const fix = (window as unknown as {
                __apFilterUpdate: {
                  handle: {
                    getState: () => { focusedId: string | null; recordState: { status: string; id?: string } };
                    getFocused: () => { id: string; label: string } | null;
                  };
                  picks: ChoiceEvent[];
                  pickEvents: ChoiceEvent[];
                };
              }).__apFilterUpdate;
              const st = fix.handle.getState();
              const focused = fix.handle.getFocused();
              const commitEl = document.querySelector<HTMLButtonElement>("[data-ap-commit]");
              const filterEl = document.querySelector<HTMLInputElement>("[data-ap-filter]");
              const countEl = document.querySelector<HTMLElement>("[data-ap-count]");
              return {
                visibleIds: Array.from(document.querySelectorAll<HTMLElement>("[data-ap-choice-id]"), (el) => el.dataset.apChoiceId ?? ""),
                selectedIds: Array.from(document.querySelectorAll<HTMLElement>('[role="option"][aria-selected="true"]'), (el) => el.dataset.apChoiceId ?? ""),
                stateFocusedId: st.focusedId,
                focusedId: focused ? focused.id : null,
                focusedLabel: focused ? focused.label : null,
                filterValue: filterEl ? filterEl.value : "",
                countText: countEl ? countEl.textContent : null,
                commitDisabled: commitEl ? commitEl.disabled : true,
                commitTargetId: commitEl?.dataset.apTargetId ?? null,
                commitTargetLabel: commitEl?.dataset.apTargetLabel ?? null,
                commitText: commitEl ? commitEl.textContent : null,
                status: st.recordState.status,
                recordedId: st.recordState.id ?? null,
                picks: fix.picks.slice(),
                pickEvents: fix.pickEvents.slice(),
              };
            });

          try {
            await p.goto(`${server.baseUrl}/__test-filter-update-focus`, { waitUntil: "load" });
            await p.waitForFunction(() => document.documentElement.dataset.ready === "1");

            await p.evaluate(() => {
              const fix = (window as unknown as {
                __apFilterUpdate: { handle: { setFilter: (q: string) => void } };
              }).__apFilterUpdate;
              fix.handle.setFilter("trail");
            });
            const afterFilter = await readSnap();
            expect(afterFilter).toEqual({
              visibleIds: ["c-2"],
              selectedIds: ["c-2"],
              stateFocusedId: "c-2",
              focusedId: "c-2",
              focusedLabel: "Ridge trail",
              filterValue: "trail",
              countText: "1 of 6",
              commitDisabled: false,
              commitTargetId: "c-2",
              commitTargetLabel: "Ridge trail",
              commitText: 'Pick "Ridge trail"',
              status: "idle",
              recordedId: null,
              picks: [],
              pickEvents: [],
            });

            await p.evaluate(() => {
              const fix = (window as unknown as {
                __apFilterUpdate: {
                  handle: { update: (patch: { filterFn: (choice: { id: string }) => boolean }) => void };
                };
              }).__apFilterUpdate;
              fix.handle.update({ filterFn: (choice) => choice.id === "c-4" });
            });
            const afterUpdate = await readSnap();
            expect(afterUpdate).toEqual({
              visibleIds: ["c-4"],
              selectedIds: ["c-4"],
              stateFocusedId: "c-4",
              focusedId: "c-4",
              focusedLabel: "Pine overlook",
              filterValue: "trail",
              countText: "1 of 6",
              commitDisabled: false,
              commitTargetId: "c-4",
              commitTargetLabel: "Pine overlook",
              commitText: 'Pick "Pine overlook"',
              status: "idle",
              recordedId: null,
              picks: [],
              pickEvents: [],
            });

            await p.click("[data-ap-commit]");
            const afterPick = await readSnap();
            expect(afterPick.status).toBe("recorded");
            expect(afterPick.recordedId).toBe("c-4");
            expect(afterPick.picks).toEqual([{ id: "c-4", label: "Pine overlook" }]);
            expect(afterPick.pickEvents).toEqual([{ id: "c-4", label: "Pine overlook" }]);
            expect(errors).toEqual([]);
          } finally {
            await p.close();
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
    "updating filterFn preserves ignored-digit Enter guard across reconciliation moves while same-query setFilter resets ignored digits at 390 and 1280",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const choicesJson = JSON.stringify(ELEVEN_CHOICES).replace(/</g, "\\u003c");
      const pageHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," /><style>body{margin:0;padding:12px}</style>
</head><body>
<div id="host"></div>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const host = document.getElementById("host");
const mode = new URLSearchParams(location.search).get("mode");
const picks = [];
const pickEvents = [];
host.addEventListener("cc-pick", (ev) => {
  pickEvents.push({ id: ev.detail.id, label: ev.detail.label });
});
const keepAll = () => true;
const handle = mountAnswerPick(host, {
  choices: ${choicesJson},
  ...(mode === "plain-same-query" ? {} : { commitOnOptionEnter: true }),
  ...(mode === "new-fn" || mode === "plain-same-query" ? {} : { filterFn: keepAll }),
  onPick(choice) {
    picks.push({ id: choice.id, label: choice.label });
    handle.setRecordState({ status: "recorded", id: choice.id, label: choice.label });
  },
});
window.__apGuard = { handle, keepAll, picks, pickEvents };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      type ChoiceEvent = { id: string; label: string };
      type GuardSnap = {
        visibleIds: string[];
        stateFocusedId: string | null;
        focusedId: string | null;
        ignoredDigits: string[];
        noticeCount: number;
        activeChoiceId: string | null;
        status: string;
        recordedId: string | null;
        picks: ChoiceEvent[];
        pickEvents: ChoiceEvent[];
      };
      type GuardWindow = {
        __apGuard: {
          handle: {
            getState: () => {
              focusedId: string | null;
              ignoredDigits: string[];
              recordState: { status: string; id?: string };
            };
            getFocused: () => { id: string } | null;
            setFilter: (q: string) => void;
            update: (patch: { filterFn: (choice: { id: string }) => boolean }) => void;
          };
          keepAll: (choice: { id: string }) => boolean;
          picks: ChoiceEvent[];
          pickEvents: ChoiceEvent[];
        };
      };

      const allIds = ELEVEN_CHOICES.map((c) => c.id);
      const modes: Array<
        "new-fn" | "same-fn" | "narrow-keep-focus" | "round-trip" | "plain-same-query"
      > = ["new-fn", "same-fn", "narrow-keep-focus", "round-trip", "plain-same-query"];
      const server = startRepoFileServer(repoRoot, { "/__test-filter-guard": pageHtml });
      try {
        for (const vp of [
          { width: 390, height: 844 },
          { width: 1280, height: 900 },
        ]) {
          const context = await browser.newContext({ viewport: vp });
          try {
            for (const mode of modes) {
              const p = await context.newPage();
              const errors: string[] = [];
              p.on("pageerror", (err) => errors.push(err.message));
              p.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
              });

              const readSnap = (): Promise<GuardSnap> =>
                p.evaluate(() => {
                  const fix = (window as unknown as GuardWindow).__apGuard;
                  const st = fix.handle.getState();
                  const focused = fix.handle.getFocused();
                  const active = document.activeElement;
                  return {
                    visibleIds: Array.from(
                      document.querySelectorAll<HTMLElement>("[data-ap-choice-id]"),
                      (el) => el.dataset.apChoiceId ?? "",
                    ),
                    stateFocusedId: st.focusedId,
                    focusedId: focused ? focused.id : null,
                    ignoredDigits: st.ignoredDigits.slice(),
                    noticeCount: document.querySelectorAll("[data-ap-digit-notice]").length,
                    activeChoiceId:
                      active instanceof HTMLElement ? (active.dataset.apChoiceId ?? null) : null,
                    status: st.recordState.status,
                    recordedId: st.recordState.id ?? null,
                    picks: fix.picks.slice(),
                    pickEvents: fix.pickEvents.slice(),
                  };
                });

              const tabToChoice = async (choiceId: string) => {
                let activeChoiceId: string | null = null;
                for (let tabs = 0; tabs < 6; tabs++) {
                  await p.keyboard.press("Tab");
                  activeChoiceId = await p.evaluate(() =>
                    document.activeElement instanceof HTMLElement
                      ? (document.activeElement.dataset.apChoiceId ?? null)
                      : null,
                  );
                  if (activeChoiceId === choiceId) break;
                }
                expect(activeChoiceId).toBe(choiceId);
              };

              try {
                await p.goto(`${server.baseUrl}/__test-filter-guard?mode=${mode}`, {
                  waitUntil: "load",
                });
                await p.waitForFunction(() => document.documentElement.dataset.ready === "1");

                if (mode === "plain-same-query") {
                  await p.click('[data-ap-choice-id="opt-1"]');
                  await p.keyboard.press("1");
                  await p.keyboard.press("0");
                  expect(await readSnap()).toEqual({
                    visibleIds: allIds,
                    stateFocusedId: "opt-1",
                    focusedId: "opt-1",
                    ignoredDigits: ["1", "0"],
                    noticeCount: 1,
                    activeChoiceId: "opt-1",
                    status: "idle",
                    recordedId: null,
                    picks: [],
                    pickEvents: [],
                  });

                  await p.evaluate(() => {
                    (window as unknown as GuardWindow).__apGuard.handle.setFilter("");
                  });
                  expect(await readSnap()).toEqual({
                    visibleIds: allIds,
                    stateFocusedId: "opt-1",
                    focusedId: "opt-1",
                    ignoredDigits: [],
                    noticeCount: 0,
                    activeChoiceId: null,
                    status: "idle",
                    recordedId: null,
                    picks: [],
                    pickEvents: [],
                  });

                  await p.evaluate(() => {
                    (window as unknown as GuardWindow).__apGuard.handle.setFilter("dual");
                  });
                  await p.click('[data-ap-choice-id="opt-1"]');
                  await p.keyboard.press("1");
                  await p.keyboard.press("0");
                  expect(await readSnap()).toEqual({
                    visibleIds: ["opt-1", "opt-4"],
                    stateFocusedId: "opt-1",
                    focusedId: "opt-1",
                    ignoredDigits: ["1", "0"],
                    noticeCount: 1,
                    activeChoiceId: "opt-1",
                    status: "idle",
                    recordedId: null,
                    picks: [],
                    pickEvents: [],
                  });

                  await p.evaluate(() => {
                    (window as unknown as GuardWindow).__apGuard.handle.setFilter("dual");
                  });
                  expect(await readSnap()).toEqual({
                    visibleIds: ["opt-1", "opt-4"],
                    stateFocusedId: "opt-1",
                    focusedId: "opt-1",
                    ignoredDigits: [],
                    noticeCount: 0,
                    activeChoiceId: null,
                    status: "idle",
                    recordedId: null,
                    picks: [],
                    pickEvents: [],
                  });
                  expect(errors).toEqual([]);
                  continue;
                }

                if (mode === "narrow-keep-focus" || mode === "round-trip") {
                  await p.evaluate(() => {
                    (window as unknown as GuardWindow).__apGuard.handle.setFilter("dual");
                  });
                }

                await p.click('[data-ap-choice-id="opt-1"]');
                await p.keyboard.press("1");
                await p.keyboard.press("0");

                if (mode === "round-trip") {
                  await p.evaluate(() => {
                    (window as unknown as GuardWindow).__apGuard.handle.update({
                      filterFn: (choice) => choice.id === "opt-4",
                    });
                  });
                  expect(await readSnap()).toEqual({
                    visibleIds: ["opt-4"],
                    stateFocusedId: "opt-4",
                    focusedId: "opt-4",
                    ignoredDigits: ["1", "0"],
                    noticeCount: 1,
                    activeChoiceId: null,
                    status: "idle",
                    recordedId: null,
                    picks: [],
                    pickEvents: [],
                  });

                  await tabToChoice("opt-4");
                  await p.keyboard.press("Enter");
                  expect(await readSnap()).toEqual({
                    visibleIds: ["opt-4"],
                    stateFocusedId: "opt-4",
                    focusedId: "opt-4",
                    ignoredDigits: ["1", "0"],
                    noticeCount: 1,
                    activeChoiceId: "opt-4",
                    status: "idle",
                    recordedId: null,
                    picks: [],
                    pickEvents: [],
                  });

                  await p.evaluate(() => {
                    (window as unknown as GuardWindow).__apGuard.handle.update({
                      filterFn: (choice) => choice.id === "opt-1",
                    });
                  });
                } else {
                  await p.evaluate((m) => {
                    const fix = (window as unknown as GuardWindow).__apGuard;
                    if (m === "same-fn") {
                      fix.handle.update({ filterFn: fix.keepAll });
                    } else if (m === "narrow-keep-focus") {
                      fix.handle.update({
                        filterFn: (choice) => choice.id === "opt-1" || choice.id === "opt-4",
                      });
                    } else {
                      fix.handle.update({ filterFn: () => true });
                    }
                  }, mode);
                }

                const expectedVisible =
                  mode === "narrow-keep-focus"
                    ? ["opt-1", "opt-4"]
                    : mode === "round-trip"
                      ? ["opt-1"]
                      : allIds;
                expect(await readSnap()).toEqual({
                  visibleIds: expectedVisible,
                  stateFocusedId: "opt-1",
                  focusedId: "opt-1",
                  ignoredDigits: ["1", "0"],
                  noticeCount: 1,
                  activeChoiceId: null,
                  status: "idle",
                  recordedId: null,
                  picks: [],
                  pickEvents: [],
                });

                await tabToChoice("opt-1");
                await p.keyboard.press("Enter");
                expect(await readSnap()).toEqual({
                  visibleIds: expectedVisible,
                  stateFocusedId: "opt-1",
                  focusedId: "opt-1",
                  ignoredDigits: ["1", "0"],
                  noticeCount: 1,
                  activeChoiceId: "opt-1",
                  status: "idle",
                  recordedId: null,
                  picks: [],
                  pickEvents: [],
                });

                if (mode === "round-trip") {
                  await p.evaluate(() => {
                    (window as unknown as GuardWindow).__apGuard.handle.setFilter("dual");
                  });
                  expect(await readSnap()).toEqual({
                    visibleIds: ["opt-1"],
                    stateFocusedId: "opt-1",
                    focusedId: "opt-1",
                    ignoredDigits: [],
                    noticeCount: 0,
                    activeChoiceId: null,
                    status: "idle",
                    recordedId: null,
                    picks: [],
                    pickEvents: [],
                  });
                }
                expect(errors).toEqual([]);
              } finally {
                await p.close();
              }
            }
          } finally {
            await context.close();
          }
        }
      } finally {
        server.stop();
      }
    },
    45_000,
  );

  test(
    "mounted answer-pick supports setFocus, showList, showPreview, and hasInspect toggling via update",
    async () => {
      const repoRoot = resolve(import.meta.dir, "..", "..", "..");
      const choices: PickChoice[] = [
        { id: "c-1", label: "Alpha plan", summary: "Alpha summary", detail: "Alpha detail", cost: "$0" },
        { id: "c-2", label: "Beta plan", summary: "Beta summary", detail: "Beta detail", cost: "$45" },
        { id: "c-3", label: "Gamma plan", summary: "Gamma summary", detail: "Gamma detail", cost: "$90" },
      ];
      const choicesJson = JSON.stringify(choices).replace(/</g, "\\u003c");
      const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
</head><body>
<div id="host"></div>
<script type="module">
import { mountAnswerPick } from "/src/pieces/answer-pick/index.js";
const initialChoices = ${choicesJson};
const focusedLog = [];
const pickedLog = [];
const ccPickLog = [];
const inspectedLog = [];
const eventLog = [];
const host = document.getElementById("host");
host.addEventListener("cc-pick", (ev) => { ccPickLog.push(ev.detail); });
const logFocus = (choice) => { focusedLog.push({ id: choice.id, label: choice.label }); eventLog.push("focus:" + choice.id); };
const handle = mountAnswerPick(host, {
  choices: initialChoices,
  showList: false,
  showPreview: false,
  commitOnOptionEnter: true,
  onFocus: logFocus,
  onPick(choice) { pickedLog.push(choice); eventLog.push("pick:" + choice.id); },
  onInspect(choice) { inspectedLog.push({ id: choice.id, label: choice.label }); },
});
window.__apControls = { mountAnswerPick, handle, initialChoices, logFocus, focusedLog, pickedLog, ccPickLog, inspectedLog, eventLog };
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoFileServer(repoRoot, { "/__ap-controls.html": html });
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      const readState = () =>
        page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              handle: {
                getState: () => { hasInspect: boolean; focusedId: string | null };
                getFocused: () => { id: string; label: string } | null;
              };
              focusedLog: Array<{ id: string; label: string }>;
              pickedLog: Array<{ id: string; label: string }>;
            };
          }).__apControls;
          const list = document.querySelector<HTMLElement>("[data-ap-list]");
          const preview = document.querySelector<HTMLElement>("[data-ap-preview]");
          const bar = document.querySelector<HTMLElement>("[data-ap-bar]");
          const commitBtn = document.querySelector<HTMLButtonElement>("[data-ap-commit]");
          const kbd = commitBtn?.querySelector<HTMLElement>(".cc-ap-kbd");
          const selectedOpt = document.querySelector<HTMLElement>('[role="option"][aria-selected="true"]');
          return {
            hasInspect: api.handle.getState().hasInspect,
            focusedId: api.handle.getFocused()?.id ?? null,
            hasList: Boolean(list),
            hasPreview: Boolean(preview),
            hasPreviewLayout: Boolean(document.querySelector(".cc-ap-body.has-preview")),
            previewTitle: preview?.querySelector(".cc-ap-preview-title")?.textContent ?? null,
            previewText: preview?.querySelector(".cc-ap-preview-text")?.textContent ?? null,
            previewCost: preview?.querySelector(".cc-ap-preview-cost")?.textContent ?? null,
            selectedChoiceId: selectedOpt?.dataset.apChoiceId ?? null,
            hasBar: Boolean(bar),
            commitText: commitBtn?.textContent?.trim() ?? "",
            commitEnterHint: kbd?.textContent ?? null,
            focusedLog: [...api.focusedLog],
            pickedLog: [...api.pickedLog],
          };
        });

      try {
        await page.goto(`${server.baseUrl}/__ap-controls.html`, { waitUntil: "load" });
        await page.waitForFunction(() => document.documentElement.dataset.ready === "1");

        // showList: false hides list/preview while keeping commit bar usable; hasInspect hides Enter hint
        const initial = await readState();
        expect(initial.hasInspect).toBe(true);
        expect(initial.focusedId).toBe("c-1");
        expect(initial.hasList).toBe(false);
        expect(initial.hasPreview).toBe(false);
        expect(initial.hasBar).toBe(true);
        expect(initial.commitText).toBe('Pick "Alpha plan"');
        expect(initial.commitEnterHint).toBeNull();

        // setFocus updates focused choice and commit button; duplicate or unknown id is a no-op
        await page.evaluate(() => {
          const { handle } = (window as unknown as { __apControls: { handle: { setFocus: (id: string) => void } } }).__apControls;
          handle.setFocus("c-3");
          handle.setFocus("c-3");
          handle.setFocus("missing-id");
        });
        const afterSetFocus = await readState();
        expect(afterSetFocus.focusedId).toBe("c-3");
        expect(afterSetFocus.commitText).toBe('Pick "Gamma plan"');
        expect(afterSetFocus.focusedLog).toEqual([{ id: "c-3", label: "Gamma plan" }]);

        // Enabling showList and showPreview renders both list and focused preview pane
        await page.evaluate(() => {
          const { handle } = (window as unknown as {
            __apControls: { handle: { update: (patch: Record<string, unknown>) => void } };
          }).__apControls;
          handle.update({ showList: true, showPreview: true });
        });
        const withListAndPreview = await readState();
        expect(withListAndPreview.hasList).toBe(true);
        expect(withListAndPreview.hasPreview).toBe(true);
        expect(withListAndPreview.hasPreviewLayout).toBe(true);
        expect(withListAndPreview.selectedChoiceId).toBe("c-3");
        expect(withListAndPreview.previewTitle).toBe("Gamma plan");
        expect(withListAndPreview.previewText).toBe("Gamma detail");
        expect(withListAndPreview.previewCost).toBe("$90");

        // setFocus while visible updates both option selection and preview pane
        await page.evaluate(() => {
          const { handle } = (window as unknown as { __apControls: { handle: { setFocus: (id: string) => void } } }).__apControls;
          handle.setFocus("c-2");
        });
        const afterSecondFocus = await readState();
        expect(afterSecondFocus.selectedChoiceId).toBe("c-2");
        expect(afterSecondFocus.previewTitle).toBe("Beta plan");
        expect(afterSecondFocus.previewText).toBe("Beta detail");
        expect(afterSecondFocus.previewCost).toBe("$45");
        expect(afterSecondFocus.focusedLog).toEqual([
          { id: "c-3", label: "Gamma plan" },
          { id: "c-2", label: "Beta plan" },
        ]);

        // Clearing onInspect toggles hasInspect off (exposing Enter hint); hiding showPreview removes pane
        await page.evaluate(() => {
          const { handle } = (window as unknown as {
            __apControls: { handle: { update: (patch: Record<string, unknown>) => void } };
          }).__apControls;
          handle.update({ showPreview: false, onInspect: null });
        });
        const afterUpdate = await readState();
        expect(afterUpdate.hasPreview).toBe(false);
        expect(afterUpdate.hasPreviewLayout).toBe(false);
        expect(afterUpdate.hasInspect).toBe(false);
        expect(afterUpdate.commitEnterHint).toBe("Enter");

        // Hiding showList again keeps commit bar interactive
        await page.evaluate(() => {
          const { handle } = (window as unknown as {
            __apControls: { handle: { update: (patch: Record<string, unknown>) => void } };
          }).__apControls;
          handle.update({ showList: false });
        });
        await page.click("[data-ap-commit]");
        const afterCommit = await readState();
        expect(afterCommit.hasList).toBe(false);
        expect(afterCommit.pickedLog).toEqual([{ id: "c-2", label: "Beta plan" }]);

        // Opt-in per-option Pick lets one tap on an initially unfocused choice request it once without changing row click
        await page.evaluate(() => {
          const { handle } = (window as unknown as {
            __apControls: { handle: { update: (patch: Record<string, unknown>) => void } };
          }).__apControls;
          handle.update({ showList: true, showOptionPick: true, focusedId: "c-1", recordState: { status: "idle" } });
        });
        const optionPickProbe = await page.evaluate(() => {
          const opt = document.querySelector<HTMLElement>('[data-ap-choice-id="c-3"]');
          const btn = document.querySelector<HTMLButtonElement>('[data-ap-option-pick][data-ap-target-id="c-3"]');
          return {
            optPressed: opt?.getAttribute("aria-pressed") ?? null,
            separateControl: Boolean(btn && !btn.closest("[data-ap-choice-id]") && !btn.querySelector("[data-ap-choice-id]")),
            disabledBefore: btn?.disabled ?? true,
          };
        });
        expect(optionPickProbe).toEqual({ optPressed: "false", separateControl: true, disabledBefore: false });
        await page.getByRole("button", { name: 'Pick "Gamma plan"', exact: true }).click();
        const afterOptionPick = await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              handle: { getState: () => { focusedId: string | null; recordState: { status: string } } };
              focusedLog: Array<{ id: string; label: string }>;
              pickedLog: Array<{ id: string; label: string }>;
              eventLog: string[];
            };
          }).__apControls;
          const btn = document.querySelector<HTMLButtonElement>('[data-ap-option-pick][data-ap-target-id="c-3"]');
          const commit = document.querySelector<HTMLButtonElement>("[data-ap-commit]");
          return {
            focusedId: api.handle.getState().focusedId,
            recordStatus: api.handle.getState().recordState.status,
            focusedLog: [...api.focusedLog],
            pickedLog: [...api.pickedLog],
            eventLog: [...api.eventLog],
            optionPickDisabled: btn?.disabled ?? false,
            commitDisabled: commit?.disabled ?? false,
          };
        });
        expect(afterOptionPick).toEqual({
          focusedId: "c-3",
          recordStatus: "idle",
          focusedLog: [
            { id: "c-3", label: "Gamma plan" },
            { id: "c-2", label: "Beta plan" },
            { id: "c-3", label: "Gamma plan" },
          ],
          pickedLog: [
            { id: "c-2", label: "Beta plan" },
            { id: "c-3", label: "Gamma plan" },
          ],
          eventLog: ["focus:c-3", "focus:c-2", "pick:c-2", "focus:c-3", "pick:c-3"],
          optionPickDisabled: true,
          commitDisabled: true,
        });
        await page.click('[data-ap-choice-id="c-1"]');
        const afterRowFocus = await readState();
        expect(afterRowFocus.focusedId).toBe("c-1");
        expect(afterRowFocus.pickedLog).toEqual([
          { id: "c-2", label: "Beta plan" },
          { id: "c-3", label: "Gamma plan" },
        ]);

        // Rendering per-option Pick buttons stays linear in choice count rather than rescanning choices per row
        const linearRenderCalls = await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              handle: {
                update: (patch: Record<string, unknown>) => void;
                setFilter: (q: string) => void;
              };
              initialChoices: Array<{ id: string; label: string }>;
              manyChoices?: Array<{ id: string; label: string }>;
            };
          }).__apControls;
          const { handle, initialChoices } = api;
          const manyChoices = Array.from({ length: 12 }, (_, idx) => ({
            id: `lin-${idx + 1}`,
            label: `Option ${idx + 1} plan`,
          }));
          api.manyChoices = manyChoices;
          let filterCalls = 0;
          handle.update({
            choices: manyChoices,
            showList: true,
            showOptionPick: true,
            filterable: true,
            filterFn: (choice: { label: string }, q: string) => {
              filterCalls += 1;
              return choice.label.toLowerCase().includes(q);
            },
            focusedId: "lin-1",
            recordState: { status: "idle" },
          });
          handle.setFilter("plan");
          filterCalls = 0;
          handle.update({ showPreview: true });
          const callsForRender = filterCalls;
          handle.setFilter("");
          handle.update({
            choices: initialChoices,
            showPreview: false,
            filterable: null,
            filterFn: undefined,
            focusedId: "c-1",
            recordState: { status: "idle" },
          });
          return callsForRender;
        });
        expect(linearRenderCalls).toBe(12);

        // Direct Pick revalidates after onFocus when the callback synchronously removes the target or sets pending
        await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              handle: {
                update: (patch: Record<string, unknown>) => void;
                setChoices: (choices: Array<{ id: string; label: string }>) => void;
              };
              initialChoices: Array<{ id: string; label: string }>;
              logFocus: (choice: { id: string; label: string }) => void;
            };
          }).__apControls;
          api.handle.update({
            focusedId: "c-1",
            recordState: { status: "idle" },
            onFocus(choice: { id: string; label: string }) {
              api.logFocus(choice);
              if (choice.id === "c-3") {
                api.handle.setChoices(api.initialChoices.filter((c) => c.id !== "c-3"));
              }
            },
          });
        });
        await page.click('[data-ap-option-pick][data-ap-target-id="c-3"]');
        const afterFocusRemovesTarget = await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              handle: {
                getState: () => {
                  choices: Array<{ id: string }>;
                  focusedId: string | null;
                  latchedChoiceId: string | null;
                };
              };
              pickedLog: Array<{ id: string; label: string }>;
              ccPickLog: Array<{ id: string; label: string }>;
            };
          }).__apControls;
          const st = api.handle.getState();
          return {
            choiceIds: st.choices.map((c) => c.id),
            focusedId: st.focusedId,
            latchedChoiceId: st.latchedChoiceId,
            pickedIds: api.pickedLog.map((c) => c.id),
            ccPickIds: api.ccPickLog.map((c) => c.id),
          };
        });
        expect(afterFocusRemovesTarget).toEqual({
          choiceIds: ["c-1", "c-2"],
          focusedId: "c-1",
          latchedChoiceId: null,
          pickedIds: ["c-2", "c-3"],
          ccPickIds: ["c-2", "c-3"],
        });

        await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              handle: {
                update: (patch: Record<string, unknown>) => void;
                setRecordState: (rs: Record<string, unknown>) => void;
              };
              initialChoices: Array<{ id: string; label: string }>;
              logFocus: (choice: { id: string; label: string }) => void;
            };
          }).__apControls;
          api.handle.update({
            choices: api.initialChoices,
            focusedId: "c-1",
            recordState: { status: "idle" },
            onFocus(choice: { id: string; label: string }) {
              api.logFocus(choice);
              if (choice.id === "c-2") {
                api.handle.setRecordState({ status: "pending", id: "c-1", label: "Alpha plan" });
              }
            },
          });
        });
        await page.click('[data-ap-option-pick][data-ap-target-id="c-2"]');
        const afterFocusSetsPending = await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              handle: { getState: () => { focusedId: string | null; recordState: { status: string; id?: string } } };
              pickedLog: Array<{ id: string; label: string }>;
              ccPickLog: Array<{ id: string; label: string }>;
            };
          }).__apControls;
          const st = api.handle.getState();
          return {
            focusedId: st.focusedId,
            recordStatus: st.recordState.status,
            recordId: st.recordState.id ?? null,
            pickedIds: api.pickedLog.map((c) => c.id),
            ccPickIds: api.ccPickLog.map((c) => c.id),
          };
        });
        expect(afterFocusSetsPending).toEqual({
          focusedId: "c-2",
          recordStatus: "pending",
          recordId: "c-1",
          pickedIds: ["c-2", "c-3"],
          ccPickIds: ["c-2", "c-3"],
        });

        // Nested picker Pick click with the same choice id answers only the owning inner picker
        await page.evaluate(() => {
          const { mountAnswerPick, initialChoices } = (window as unknown as {
            __apControls: {
              mountAnswerPick: (host: Element, opts: Record<string, unknown>) => {
                getState: () => { focusedId: string | null };
                destroy: () => void;
              };
              initialChoices: Array<{ id: string; label: string }>;
            };
          }).__apControls;
          const outerHost = document.createElement("div");
          outerHost.id = "nested-outer-host";
          document.body.append(outerHost);
          const outerPicks: Array<{ id: string; label: string }> = [];
          const outerCcPicks: Array<{ id: string; label: string }> = [];
          const innerPicks: Array<{ id: string; label: string }> = [];
          const innerCcPicks: Array<{ id: string; label: string }> = [];
          const outerHandle = mountAnswerPick(outerHost, {
            choices: initialChoices,
            showOptionPick: true,
            focusedId: "c-1",
            onPick(choice: { id: string; label: string }) {
              outerPicks.push(choice);
            },
          });
          const outerRoot = outerHost.querySelector(':scope > section[data-cc-answer-pick="1"]');
          outerHost.addEventListener("cc-pick", (ev) => {
            if (ev.target === outerRoot) {
              outerCcPicks.push((ev as CustomEvent<{ id: string; label: string }>).detail);
            }
          });
          const innerHost = document.createElement("div");
          innerHost.id = "nested-inner-host";
          outerRoot?.prepend(innerHost);
          const innerHandle = mountAnswerPick(innerHost, {
            choices: initialChoices,
            showOptionPick: true,
            focusedId: "c-1",
            onPick(choice: { id: string; label: string }) {
              innerPicks.push(choice);
            },
          });
          const innerRoot = innerHost.querySelector(':scope > section[data-cc-answer-pick="1"]');
          innerHost.addEventListener("cc-pick", (ev) => {
            if (ev.target === innerRoot) {
              innerCcPicks.push((ev as CustomEvent<{ id: string; label: string }>).detail);
            }
          });
          (window as unknown as Record<string, unknown>).__apNestedClick = {
            outerHost,
            outerRoot,
            innerRoot,
            outerHandle,
            innerHandle,
            outerPicks,
            outerCcPicks,
            innerPicks,
            innerCcPicks,
          };
        });
        await page.click('#nested-inner-host [data-ap-option-pick][data-ap-target-id="c-3"]');
        const nestedPickResult = await page.evaluate(() => {
          const state = (window as unknown as {
            __apNestedClick: {
              outerHost: HTMLElement;
              outerRoot: Element | null;
              innerRoot: Element | null;
              outerHandle: { getState: () => { focusedId: string | null }; destroy: () => void };
              innerHandle: { getState: () => { focusedId: string | null }; destroy: () => void };
              outerPicks: Array<{ id: string; label: string }>;
              outerCcPicks: Array<{ id: string; label: string }>;
              innerPicks: Array<{ id: string; label: string }>;
              innerCcPicks: Array<{ id: string; label: string }>;
            };
          }).__apNestedClick;
          const result = {
            nested: Boolean(state.outerRoot && state.innerRoot && state.outerRoot.contains(state.innerRoot)),
            outerFocusedId: state.outerHandle.getState().focusedId,
            innerFocusedId: state.innerHandle.getState().focusedId,
            outerPicks: [...state.outerPicks],
            outerCcPicks: [...state.outerCcPicks],
            innerPicks: [...state.innerPicks],
            innerCcPicks: [...state.innerCcPicks],
          };
          state.innerHandle.destroy();
          state.outerHandle.destroy();
          state.outerHost.remove();
          return result;
        });
        expect(nestedPickResult).toEqual({
          nested: true,
          outerFocusedId: "c-1",
          innerFocusedId: "c-3",
          outerPicks: [],
          outerCcPicks: [],
          innerPicks: [{ id: "c-3", label: "Gamma plan" }],
          innerCcPicks: [{ id: "c-3", label: "Gamma plan" }],
        });

        // Direct Pick emits once when copy.barTargetText calls handle.update({ showPreview: false }) on first latch
        type BarUpdateHandle = {
          getState: () => { latchedChoiceId: string | null };
          update: (patch: Record<string, unknown>) => void;
          destroy: () => void;
        };
        await page.evaluate(() => {
          const { mountAnswerPick } = (window as unknown as {
            __apControls: { mountAnswerPick: (host: Element, opts: Record<string, unknown>) => BarUpdateHandle };
          }).__apControls;
          const host = document.createElement("div");
          host.id = "bar-update-host";
          document.body.append(host);
          const picks: Array<{ id: string; label: string }> = [];
          const ccPicks: Array<{ id: string; label: string }> = [];
          host.addEventListener("cc-pick", (ev) => {
            ccPicks.push((ev as CustomEvent<{ id: string; label: string }>).detail);
          });
          const updates = { count: 0 };
          let handle: BarUpdateHandle | null = null;
          handle = mountAnswerPick(host, {
            choices: [{ id: "solo", label: "Solo plan", detail: "Solo detail" }],
            showOptionPick: true,
            copy: {
              barTargetText(choice: { label: string }) {
                const current = handle;
                if (updates.count === 0 && current && current.getState().latchedChoiceId === "solo") {
                  updates.count += 1;
                  current.update({ showPreview: false });
                }
                return `Focused: ${choice.label}`;
              },
            },
            onPick(choice: { id: string; label: string }) {
              picks.push(choice);
            },
          });
          (window as unknown as Record<string, unknown>).__apBarUpdate = { host, handle, updates, picks, ccPicks };
        });
        await page.click('#bar-update-host [data-ap-option-pick][data-ap-target-id="solo"]');
        const barUpdateResult = await page.evaluate(() => {
          const state = (window as unknown as {
            __apBarUpdate: {
              host: HTMLElement;
              handle: BarUpdateHandle;
              updates: { count: number };
              picks: Array<{ id: string; label: string }>;
              ccPicks: Array<{ id: string; label: string }>;
            };
          }).__apBarUpdate;
          const result = {
            updateCount: state.updates.count,
            hasPreview: Boolean(state.host.querySelector("[data-ap-preview]")),
            latchedChoiceId: state.handle.getState().latchedChoiceId,
            picks: [...state.picks],
            ccPicks: [...state.ccPicks],
          };
          state.handle.destroy();
          state.host.remove();
          return result;
        });
        expect(barUpdateResult).toEqual({
          updateCount: 1,
          hasPreview: false,
          latchedChoiceId: "solo",
          picks: [{ id: "solo", label: "Solo plan" }],
          ccPicks: [{ id: "solo", label: "Solo plan" }],
        });

        // Held Enter starting on opt-in Pick or Undo stays single-shot with shortcuts off, on document, or on an outside target
        type RepeatChoice = { id: string; label: string };
        type RepeatEnterHandle = {
          getState: () => { recordState: { status: string; id?: string } };
          setRecordState: (rs: Record<string, unknown>) => void;
          destroy: () => void;
        };
        type RepeatEnterState = {
          host: HTMLElement;
          outsideEl: HTMLElement;
          handle: RepeatEnterHandle;
          picks: RepeatChoice[];
          undos: RepeatChoice[];
          ccPicks: RepeatChoice[];
        };
        type CtrlKeydownRecord = {
          key: string;
          ctrlKey: boolean;
          repeat: boolean;
          defaultPrevented: boolean;
          button: string | null;
          targetId: string | null;
        };
        type CtrlClickRecord = {
          button: string | null;
          targetId: string | null;
        };
        type CtrlSegment = {
          keydowns: CtrlKeydownRecord[];
          clicks: CtrlClickRecord[];
          pickDelta: number;
          undoDelta: number;
          ccPickDelta: number;
          status: string;
          recordedId: string | null;
          activeInHost: boolean;
          activeButton: string | null;
          activeTargetId: string | null;
        };
        type CtrlHoldPhase = {
          start: "pick" | "undo";
          startStatus: string;
          startButton: string | null;
          initial: CtrlSegment;
          repeats: CtrlSegment;
        };
        type CtrlRepeatProbe = {
          keydowns: CtrlKeydownRecord[];
          clicks: CtrlClickRecord[];
          basePicks: number;
          baseUndos: number;
          baseCcPicks: number;
          onWindowKeydown: (ev: KeyboardEvent) => void;
          onHostClick: (ev: MouseEvent) => void;
        };
        const ctrlRepeatResults: Array<{
          mode: "null" | "document";
          fromPick: CtrlHoldPhase;
          fromUndo: CtrlHoldPhase;
        }> = [];
        for (const mode of ["null", "document", "outside"] as const) {
          await page.evaluate((targetMode) => {
            const { mountAnswerPick, initialChoices } = (window as unknown as {
              __apControls: {
                mountAnswerPick: (host: Element, opts: Record<string, unknown>) => RepeatEnterHandle;
                initialChoices: RepeatChoice[];
              };
            }).__apControls;
            const outsideEl = document.createElement("div");
            outsideEl.id = "repeat-enter-outside";
            const host = document.createElement("div");
            host.id = "repeat-enter-host";
            document.body.append(outsideEl, host);
            const picks: RepeatChoice[] = [];
            const undos: RepeatChoice[] = [];
            const ccPicks: RepeatChoice[] = [];
            host.addEventListener("cc-pick", (ev) => {
              ccPicks.push((ev as CustomEvent<RepeatChoice>).detail);
            });
            let handle: RepeatEnterHandle | null = null;
            handle = mountAnswerPick(host, {
              choices: initialChoices,
              showOptionPick: true,
              focusedId: "c-1",
              shortcutTarget: targetMode === "null" ? null : targetMode === "document" ? document : outsideEl,
              onPick(choice: RepeatChoice) {
                picks.push(choice);
                if (handle) {
                  handle.setRecordState({
                    status: "recorded",
                    id: choice.id,
                    label: choice.label,
                    canUndo: true,
                    canChange: true,
                  });
                }
              },
              onUndo(recorded: RepeatChoice) {
                undos.push(recorded);
                if (handle) handle.setRecordState({ status: "idle" });
              },
            });
            (window as unknown as Record<string, unknown>).__apRepeatEnter = {
              host,
              outsideEl,
              handle,
              picks,
              undos,
              ccPicks,
            };
          }, mode);

          const readRepeatState = () =>
            page.evaluate(() => {
              const state = (window as unknown as { __apRepeatEnter: RepeatEnterState }).__apRepeatEnter;
              const rs = state.handle.getState().recordState;
              const active = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
              return {
                outsideIsSeparate: !state.outsideEl.contains(state.host) && !state.host.contains(state.outsideEl),
                status: rs.status,
                recordedId: rs.id ?? null,
                activeInHost: Boolean(active && state.host.contains(active)),
                activeAction: active?.dataset.apAction ?? null,
                activeOptionPick: active?.dataset.apOptionPick ?? null,
                activeTargetId: active?.dataset.apTargetId ?? null,
                picks: [...state.picks],
                undos: [...state.undos],
                ccPicks: [...state.ccPicks],
              };
            });

          await page.locator('#repeat-enter-host [data-ap-option-pick][data-ap-target-id="c-2"]').focus();
          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.up("Enter");
          expect(await readRepeatState()).toEqual({
            outsideIsSeparate: true,
            status: "recorded",
            recordedId: "c-2",
            activeInHost: true,
            activeAction: "undo",
            activeOptionPick: null,
            activeTargetId: null,
            picks: [{ id: "c-2", label: "Beta plan" }],
            undos: [],
            ccPicks: [{ id: "c-2", label: "Beta plan" }],
          });

          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.down("Enter");
          await page.keyboard.up("Enter");
          expect(await readRepeatState()).toEqual({
            outsideIsSeparate: true,
            status: "idle",
            recordedId: null,
            activeInHost: true,
            activeAction: null,
            activeOptionPick: "1",
            activeTargetId: "c-2",
            picks: [{ id: "c-2", label: "Beta plan" }],
            undos: [{ id: "c-2", label: "Beta plan" }],
            ccPicks: [{ id: "c-2", label: "Beta plan" }],
          });

          if (mode === "null" || mode === "document") {
            await page.evaluate(() => {
              const win = window as unknown as {
                __apRepeatEnter: RepeatEnterState;
                __apRepeatCtrl?: CtrlRepeatProbe;
              };
              const { host, picks, undos, ccPicks } = win.__apRepeatEnter;
              const classify = (target: EventTarget | null): CtrlClickRecord => {
                const btn = target instanceof Element ? target.closest("button") : null;
                if (!btn) return { button: null, targetId: null };
                if (btn.dataset.apOptionPick === "1") {
                  return { button: "pick", targetId: btn.dataset.apTargetId ?? null };
                }
                if (btn.dataset.apAction === "undo") {
                  return { button: "undo", targetId: null };
                }
                return { button: btn.dataset.apAction ?? "other", targetId: btn.dataset.apTargetId ?? null };
              };
              const keydowns: CtrlKeydownRecord[] = [];
              const clicks: CtrlClickRecord[] = [];
              const onWindowKeydown = (ev: KeyboardEvent) => {
                if (ev.key !== "Enter") return;
                const path = typeof ev.composedPath === "function" ? ev.composedPath() : [];
                if (!path.includes(host) && !(ev.target instanceof Element && host.contains(ev.target))) return;
                const hit = classify(ev.target);
                keydowns.push({
                  key: ev.key,
                  ctrlKey: ev.ctrlKey,
                  repeat: ev.repeat,
                  defaultPrevented: ev.defaultPrevented,
                  button: hit.button,
                  targetId: hit.targetId,
                });
              };
              const onHostClick = (ev: MouseEvent) => {
                clicks.push(classify(ev.target));
              };
              window.addEventListener("keydown", onWindowKeydown);
              host.addEventListener("click", onHostClick, true);
              win.__apRepeatCtrl = {
                keydowns,
                clicks,
                basePicks: picks.length,
                baseUndos: undos.length,
                baseCcPicks: ccPicks.length,
                onWindowKeydown,
                onHostClick,
              };
            });

            const takeCtrlSegment = (): Promise<CtrlSegment> =>
              page.evaluate(() => {
                const win = window as unknown as {
                  __apRepeatEnter: RepeatEnterState;
                  __apRepeatCtrl: CtrlRepeatProbe;
                };
                const { host, handle, picks, undos, ccPicks } = win.__apRepeatEnter;
                const probe = win.__apRepeatCtrl;
                const rs = handle.getState().recordState;
                const active = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
                const activeButton =
                  active?.dataset.apOptionPick === "1"
                    ? "pick"
                    : active?.dataset.apAction === "undo"
                      ? "undo"
                      : active?.dataset.apAction ?? null;
                const segment: CtrlSegment = {
                  keydowns: probe.keydowns.splice(0),
                  clicks: probe.clicks.splice(0),
                  pickDelta: picks.length - probe.basePicks,
                  undoDelta: undos.length - probe.baseUndos,
                  ccPickDelta: ccPicks.length - probe.baseCcPicks,
                  status: rs.status,
                  recordedId: rs.id ?? null,
                  activeInHost: Boolean(active && host.contains(active)),
                  activeButton,
                  activeTargetId: active?.dataset.apTargetId ?? null,
                };
                probe.basePicks = picks.length;
                probe.baseUndos = undos.length;
                probe.baseCcPicks = ccPicks.length;
                return segment;
              });

            const runCtrlHold = async (start: "pick" | "undo"): Promise<CtrlHoldPhase> => {
              const ready = await page.evaluate((startKind) => {
                const win = window as unknown as {
                  __apRepeatEnter: RepeatEnterState;
                  __apRepeatCtrl: CtrlRepeatProbe;
                };
                const { host, handle, picks, undos, ccPicks } = win.__apRepeatEnter;
                const probe = win.__apRepeatCtrl;
                if (startKind === "pick") {
                  if (handle.getState().recordState.status !== "idle") {
                    handle.setRecordState({ status: "idle" });
                  }
                  const pickBtn = host.querySelector<HTMLButtonElement>('[data-ap-option-pick][data-ap-target-id="c-2"]');
                  if (pickBtn && document.activeElement !== pickBtn) pickBtn.focus();
                } else {
                  if (handle.getState().recordState.status !== "recorded") {
                    handle.setRecordState({
                      status: "recorded",
                      id: "c-2",
                      label: "Beta plan",
                      canUndo: true,
                      canChange: true,
                    });
                  }
                  const undoBtn = host.querySelector<HTMLButtonElement>('[data-ap-action="undo"]');
                  if (undoBtn && document.activeElement !== undoBtn) undoBtn.focus();
                }
                probe.keydowns.length = 0;
                probe.clicks.length = 0;
                probe.basePicks = picks.length;
                probe.baseUndos = undos.length;
                probe.baseCcPicks = ccPicks.length;
                const active = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
                const startButton =
                  active?.dataset.apOptionPick === "1"
                    ? "pick"
                    : active?.dataset.apAction === "undo"
                      ? "undo"
                      : active?.dataset.apAction ?? null;
                return {
                  startStatus: handle.getState().recordState.status,
                  startButton,
                };
              }, start);

              await page.keyboard.down("Control");
              try {
                await page.keyboard.down("Enter");
                const initial = await takeCtrlSegment();
                await page.keyboard.down("Enter");
                await page.keyboard.down("Enter");
                await page.keyboard.up("Enter");
                const repeats = await takeCtrlSegment();
                return {
                  start,
                  startStatus: ready.startStatus,
                  startButton: ready.startButton,
                  initial,
                  repeats,
                };
              } finally {
                await page.keyboard.up("Control");
              }
            };

            try {
              const fromPick = await runCtrlHold("pick");
              const fromUndo = await runCtrlHold("undo");
              ctrlRepeatResults.push({ mode, fromPick, fromUndo });
            } finally {
              await page.evaluate(() => {
                const win = window as unknown as {
                  __apRepeatEnter?: RepeatEnterState;
                  __apRepeatCtrl?: CtrlRepeatProbe;
                };
                const probe = win.__apRepeatCtrl;
                if (!probe) return;
                window.removeEventListener("keydown", probe.onWindowKeydown);
                win.__apRepeatEnter?.host.removeEventListener("click", probe.onHostClick, true);
                delete win.__apRepeatCtrl;
              });
            }
          }

          await page.evaluate(() => {
            const win = window as unknown as { __apRepeatEnter?: RepeatEnterState };
            const state = win.__apRepeatEnter;
            if (!state) return;
            state.handle.destroy();
            state.host.remove();
            state.outsideEl.remove();
            delete win.__apRepeatEnter;
          });
        }

        console.log("[answer-pick ctrl-enter-repeat]", JSON.stringify(ctrlRepeatResults));
        for (const entry of ctrlRepeatResults) {
          for (const phase of [entry.fromPick, entry.fromUndo]) {
            const isPickStart = phase.start === "pick";
            expect({
              startStatus: phase.startStatus,
              startButton: phase.startButton,
            }).toEqual({
              startStatus: isPickStart ? "idle" : "recorded",
              startButton: phase.start,
            });

            expect(phase.initial.keydowns).toEqual([
              {
                key: "Enter",
                ctrlKey: true,
                repeat: false,
                defaultPrevented: false,
                button: phase.start,
                targetId: isPickStart ? "c-2" : null,
              },
            ]);

            const clicked = phase.initial.clicks.length > 0;
            const expectedButtonAfterInitial = clicked ? (isPickStart ? "undo" : "pick") : phase.start;
            const expectedTargetAfterInitial = expectedButtonAfterInitial === "pick" ? "c-2" : null;
            const expectedStatusAfterInitial =
              clicked ? (isPickStart ? "recorded" : "idle") : isPickStart ? "idle" : "recorded";
            const expectedRecordedAfterInitial = expectedStatusAfterInitial === "recorded" ? "c-2" : null;

            expect({
              clicks: phase.initial.clicks,
              pickDelta: phase.initial.pickDelta,
              undoDelta: phase.initial.undoDelta,
              ccPickDelta: phase.initial.ccPickDelta,
              status: phase.initial.status,
              recordedId: phase.initial.recordedId,
              activeInHost: phase.initial.activeInHost,
              activeButton: phase.initial.activeButton,
              activeTargetId: phase.initial.activeTargetId,
            }).toEqual({
              clicks: clicked ? [{ button: phase.start, targetId: isPickStart ? "c-2" : null }] : [],
              pickDelta: clicked && isPickStart ? 1 : 0,
              undoDelta: clicked && !isPickStart ? 1 : 0,
              ccPickDelta: clicked && isPickStart ? 1 : 0,
              status: expectedStatusAfterInitial,
              recordedId: expectedRecordedAfterInitial,
              activeInHost: true,
              activeButton: expectedButtonAfterInitial,
              activeTargetId: expectedTargetAfterInitial,
            });

            expect(phase.repeats).toEqual({
              keydowns: [
                {
                  key: "Enter",
                  ctrlKey: true,
                  repeat: true,
                  defaultPrevented: true,
                  button: expectedButtonAfterInitial,
                  targetId: expectedTargetAfterInitial,
                },
                {
                  key: "Enter",
                  ctrlKey: true,
                  repeat: true,
                  defaultPrevented: true,
                  button: expectedButtonAfterInitial,
                  targetId: expectedTargetAfterInitial,
                },
              ],
              clicks: [],
              pickDelta: 0,
              undoDelta: 0,
              ccPickDelta: 0,
              status: expectedStatusAfterInitial,
              recordedId: expectedRecordedAfterInitial,
              activeInHost: true,
              activeButton: expectedButtonAfterInitial,
              activeTargetId: expectedTargetAfterInitial,
            });
          }

          const testedRepeatButtons = Array.from(
            new Set(
              [...entry.fromPick.repeats.keydowns, ...entry.fromUndo.repeats.keydowns].map((ev) => ev.button),
            ),
          ).sort();
          expect(testedRepeatButtons).toEqual(["pick", "undo"]);
        }

        // Synchronous keyboard, pointer, and host-scroll refusals of lin-12 on the 12-choice list at 320x568
        await page.setViewportSize({ width: 320, height: 568 });
        const setupLongRefusal = (mode: "inline" | "host-scroll" | "delayed" | "deferred-pending") =>
          page.evaluate((refusalMode) => {
            const api = (window as unknown as {
              __apControls: {
                handle: { update: (p: Record<string, unknown>) => void; setRecordState: (rs: Record<string, unknown>) => void };
                manyChoices: Array<{ id: string; label: string }>;
                logFocus: (choice: { id: string; label: string }) => void;
              };
            }).__apControls;
            const refusedPicks: Array<{ id: string; label: string }> = [];
            api.handle.update({
              choices: api.manyChoices,
              showList: true,
              showOptionPick: true,
              showPreview: false,
              filterable: null,
              filterFn: undefined,
              focusedId: "lin-1",
              recordState: { status: "idle" },
              onFocus: api.logFocus,
              onPick(choice: { id: string; label: string }) {
                refusedPicks.push(choice);
                if (refusalMode === "deferred-pending") return;
                if (refusalMode === "delayed") {
                  api.handle.setRecordState({
                    status: "pending",
                    id: choice.id,
                    label: choice.label,
                  });
                  return;
                }
                if (refusalMode === "host-scroll") {
                  api.handle.setRecordState({
                    status: "error",
                    message: `Caller refused "${choice.label}". Nothing was recorded.`,
                    detail: "Retry or focus another choice.",
                  });
                  document.querySelector('#host [data-ap-state="error"]')?.scrollIntoView({ block: "nearest" });
                  return;
                }
                api.handle.setRecordState({
                  status: "error",
                  id: choice.id,
                  label: choice.label,
                  message: `Caller refused "${choice.label}". Nothing was recorded.`,
                  detail: "Retry or focus another choice.",
                });
              },
            });
            (window as unknown as Record<string, unknown>).__apLongRefusal = { refusedPicks };
          }, mode);

        const deliverDelayedState = (
          status: "pending" | "error",
          via: "setRecordState" | "update" = "setRecordState",
        ) =>
          page.evaluate(
            ({ nextStatus, delivery }) => {
              const win = window as unknown as {
                __apControls: {
                  handle: {
                    setRecordState: (rs: Record<string, unknown>) => void;
                    update: (p: Record<string, unknown>) => void;
                  };
                };
                __apLongRefusal: { refusedPicks: Array<{ id: string; label: string }> };
              };
              const choice = win.__apLongRefusal.refusedPicks.at(-1);
              if (!choice) throw new Error(`Missing pick for delayed ${nextStatus}`);
              const recordState =
                nextStatus === "pending"
                  ? { status: "pending", id: choice.id, label: choice.label }
                  : {
                      status: "error",
                      id: choice.id,
                      label: choice.label,
                      message: `Caller refused "${choice.label}". Nothing was recorded.`,
                      detail: "Retry or focus another choice.",
                    };
              if (delivery === "update") win.__apControls.handle.update({ recordState });
              else win.__apControls.handle.setRecordState(recordState);
            },
            { nextStatus: status, delivery: via },
          );
        const deliverDelayedRefusal = (via: "setRecordState" | "update" = "setRecordState") =>
          deliverDelayedState("error", via);

        const positionLin12PointerTarget = () =>
          page.evaluate(() => {
            if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
            const btn = document.querySelector<HTMLButtonElement>('#host [data-ap-option-pick][data-ap-target-id="lin-12"]');
            if (!btn) return null;
            const before = btn.getBoundingClientRect();
            window.scrollBy(0, before.bottom - window.innerHeight + 6);
            const r = btn.getBoundingClientRect();
            const x = r.left + r.width / 2;
            const y = r.top + r.height / 2;
            const hit = document.elementFromPoint(x, y);
            return { x, y, hitsButton: Boolean(hit && btn.contains(hit)) };
          });

        const waitRefusalSettled = () =>
          page.evaluate(
            () =>
              new Promise<void>((resolveFrame) => {
                requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolveFrame, 100)));
              }),
          );

        const readLongRefusalSnap = () =>
          page.evaluate(() => {
            const win = window as unknown as {
              __apControls: { handle: { getState: () => { recordState: { status: string } } } };
              __apLongRefusal: { refusedPicks: Array<{ id: string; label: string }> };
            };
            const round = (n: number) => Math.round(n * 10) / 10;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const measureEl = (el: Element | null, pad = 0) => {
              if (!el) return { bounds: null, whollyVisible: false };
              const r = el.getBoundingClientRect();
              return {
                bounds: {
                  top: round(r.top),
                  right: round(r.right),
                  bottom: round(r.bottom),
                  left: round(r.left),
                  width: round(r.width),
                  height: round(r.height),
                },
                whollyVisible:
                  r.width > 0 &&
                  r.height > 0 &&
                  r.left - pad >= 0 &&
                  r.right + pad <= vw &&
                  r.top - pad >= 0 &&
                  r.bottom + pad <= vh,
              };
            };
            const host = document.getElementById("host");
            const activeEl = document.activeElement;
            const active = activeEl instanceof HTMLButtonElement ? activeEl : null;
            const style = active ? getComputedStyle(active) : null;
            const outlineWidth = style && style.outlineStyle !== "none" ? parseFloat(style.outlineWidth) || 0 : 0;
            const outlineOffset = style ? parseFloat(style.outlineOffset) || 0 : 0;
            const outlineExtent = outlineWidth > 0 ? Math.max(0, outlineWidth + outlineOffset) : 0;
            const pendingEls = document.querySelectorAll('#host [data-ap-state="pending"]');
            const errorEls = document.querySelectorAll('#host [data-ap-state="error"]');
            const alertEls = document.querySelectorAll('#host [role="alert"]');
            const noticeEl = errorEls[0] ?? null;
            const reasonEl = noticeEl?.querySelector(".cc-ap-status-detail") ?? null;
            const buttonEl = document.querySelector('#host [data-ap-option-pick][data-ap-target-id="lin-12"]');
            const buttonOutlineExtent = active && active === buttonEl ? outlineExtent : 0;
            const notice = measureEl(noticeEl);
            const reason = measureEl(reasonEl);
            const button = measureEl(buttonEl, buttonOutlineExtent);
            const noticeClearsButton = Boolean(
              noticeEl &&
                buttonEl &&
                buttonEl.getBoundingClientRect().bottom + buttonOutlineExtent <= noticeEl.getBoundingClientRect().top,
            );
            return {
              viewport: { width: vw, height: vh },
              scroll: { x: round(window.scrollX), y: round(window.scrollY) },
              overflowX: document.documentElement.scrollWidth > vw + 1,
              status: win.__apControls.handle.getState().recordState.status,
              pendingCount: pendingEls.length,
              recordedCount: document.querySelectorAll('#host [data-ap-state="recorded"]').length,
              errorCount: errorEls.length,
              alertCount: alertEls.length,
              noticeInList: Boolean(noticeEl?.closest(".cc-ap-list")),
              noticeRole: noticeEl?.getAttribute("role") ?? null,
              noticeLive: noticeEl?.getAttribute("aria-live") ?? null,
              noticeHead: noticeEl?.querySelector(".cc-ap-status-head")?.textContent ?? null,
              noticeDetail: reasonEl?.textContent ?? null,
              refusedIds: win.__apLongRefusal.refusedPicks.map((c) => c.id),
              activeTag: activeEl?.tagName ?? null,
              activeInHost: Boolean(activeEl && host && host.contains(activeEl)),
              activeOptionPick: active?.dataset.apOptionPick ?? null,
              activeTargetId: active?.dataset.apTargetId ?? null,
              activeChoiceId: active?.dataset.apChoiceId ?? null,
              activeDisabled: active?.disabled ?? null,
              focusVisible: Boolean(active && active.matches(":focus-visible") && outlineWidth > 0),
              outlineExtent: round(buttonOutlineExtent),
              notice: notice.bounds,
              reason: reason.bounds,
              button: button.bounds,
              noticeWhollyVisible: notice.whollyVisible,
              reasonWhollyVisible: reason.whollyVisible,
              buttonWhollyVisible: button.whollyVisible,
              ringWhollyVisible: Boolean(
                active && active === buttonEl && active.matches(":focus-visible") && outlineWidth > 0 && button.whollyVisible,
              ),
              activeRingWhollyVisible: Boolean(
                active && active.matches(":focus-visible") && outlineWidth > 0 && measureEl(active, outlineExtent).whollyVisible,
              ),
              bothWhollyVisible: notice.whollyVisible && button.whollyVisible,
              noticeClearsButton,
            };
          });

        type LongRefusalSnap = Awaited<ReturnType<typeof readLongRefusalSnap>>;
        const expectBeforeLongRefusal = (snap: LongRefusalSnap) => {
          expect({
            viewport: snap.viewport,
            activeInHost: snap.activeInHost,
            activeOptionPick: snap.activeOptionPick,
            activeTargetId: snap.activeTargetId,
            focusVisible: snap.focusVisible,
            buttonWhollyVisible: snap.buttonWhollyVisible,
          }).toEqual({
            viewport: { width: 320, height: 568 },
            activeInHost: true,
            activeOptionPick: "1",
            activeTargetId: "lin-12",
            focusVisible: true,
            buttonWhollyVisible: true,
          });
        };

        await setupLongRefusal("inline");
        await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
        await page.keyboard.press("Tab");
        const beforeLongRefusal = await readLongRefusalSnap();
        expectBeforeLongRefusal(beforeLongRefusal);

        await page.keyboard.press("Enter");
        const afterKeyRefusal = await readLongRefusalSnap();
        await waitRefusalSettled();
        const settledKeyRefusal = await readLongRefusalSnap();

        for (const snap of [afterKeyRefusal, settledKeyRefusal]) {
          expect({
            status: snap.status,
            recordedCount: snap.recordedCount,
            errorCount: snap.errorCount,
            alertCount: snap.alertCount,
            noticeRole: snap.noticeRole,
            noticeLive: snap.noticeLive,
            noticeHead: snap.noticeHead,
            noticeDetail: snap.noticeDetail,
            refusedIds: snap.refusedIds,
            activeInHost: snap.activeInHost,
            activeOptionPick: snap.activeOptionPick,
            activeTargetId: snap.activeTargetId,
            activeDisabled: snap.activeDisabled,
            focusVisible: snap.focusVisible,
            noticeWhollyVisible: snap.noticeWhollyVisible,
            buttonWhollyVisible: snap.buttonWhollyVisible,
            bothWhollyVisible: snap.bothWhollyVisible,
            noticeClearsButton: snap.noticeClearsButton,
            overflowX: snap.overflowX,
          }).toEqual({
            status: "error",
            recordedCount: 0,
            errorCount: 1,
            alertCount: 1,
            noticeRole: "alert",
            noticeLive: "assertive",
            noticeHead: 'Caller refused "Option 12 plan". Nothing was recorded.',
            noticeDetail: "Retry or focus another choice.",
            refusedIds: ["lin-12"],
            activeInHost: true,
            activeOptionPick: "1",
            activeTargetId: "lin-12",
            activeDisabled: false,
            focusVisible: true,
            noticeWhollyVisible: true,
            buttonWhollyVisible: true,
            bothWhollyVisible: true,
            noticeClearsButton: true,
            overflowX: false,
          });
        }

        // Pointer click on lin-12 Pick positioned near the bottom edge of 320x568 with no host scroll
        await setupLongRefusal("inline");
        const pointerTarget = await positionLin12PointerTarget();
        expect(pointerTarget?.hitsButton).toBe(true);
        if (!pointerTarget) throw new Error("Missing lin-12 Pick button for pointer refusal");
        const beforePointerRefusal = await readLongRefusalSnap();
        await page.mouse.click(pointerTarget.x, pointerTarget.y);
        const afterPointerRefusal = await readLongRefusalSnap();
        await waitRefusalSettled();
        const settledPointerRefusal = await readLongRefusalSnap();

        for (const snap of [afterPointerRefusal, settledPointerRefusal]) {
          expect({
            status: snap.status,
            recordedCount: snap.recordedCount,
            errorCount: snap.errorCount,
            alertCount: snap.alertCount,
            noticeRole: snap.noticeRole,
            noticeLive: snap.noticeLive,
            noticeHead: snap.noticeHead,
            noticeDetail: snap.noticeDetail,
            refusedIds: snap.refusedIds,
            noticeWhollyVisible: snap.noticeWhollyVisible,
            buttonWhollyVisible: snap.buttonWhollyVisible,
            bothWhollyVisible: snap.bothWhollyVisible,
            noticeClearsButton: snap.noticeClearsButton,
            overflowX: snap.overflowX,
          }).toEqual({
            status: "error",
            recordedCount: 0,
            errorCount: 1,
            alertCount: 1,
            noticeRole: "alert",
            noticeLive: "assertive",
            noticeHead: 'Caller refused "Option 12 plan". Nothing was recorded.',
            noticeDetail: "Retry or focus another choice.",
            refusedIds: ["lin-12"],
            noticeWhollyVisible: true,
            buttonWhollyVisible: true,
            bothWhollyVisible: true,
            noticeClearsButton: true,
            overflowX: false,
          });
        }

        // Restoring keyboard focus must not take a refusal the host scrolled into view back offscreen
        await setupLongRefusal("host-scroll");
        await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        const afterHostScrollRefusal = await readLongRefusalSnap();
        await waitRefusalSettled();
        const settledHostScrollRefusal = await readLongRefusalSnap();

        for (const snap of [afterHostScrollRefusal, settledHostScrollRefusal]) {
          expect({
            status: snap.status,
            recordedCount: snap.recordedCount,
            errorCount: snap.errorCount,
            alertCount: snap.alertCount,
            noticeRole: snap.noticeRole,
            noticeLive: snap.noticeLive,
            noticeHead: snap.noticeHead,
            noticeDetail: snap.noticeDetail,
            refusedIds: snap.refusedIds,
            activeInHost: snap.activeInHost,
            activeOptionPick: snap.activeOptionPick,
            activeTargetId: snap.activeTargetId,
            activeDisabled: snap.activeDisabled,
            noticeWhollyVisible: snap.noticeWhollyVisible,
            overflowX: snap.overflowX,
          }).toEqual({
            status: "error",
            recordedCount: 0,
            errorCount: 1,
            alertCount: 1,
            noticeRole: "alert",
            noticeLive: "assertive",
            noticeHead: 'Caller refused "Option 12 plan". Nothing was recorded.',
            noticeDetail: "Retry or focus another choice.",
            refusedIds: ["lin-12"],
            activeInHost: true,
            activeOptionPick: "1",
            activeTargetId: "lin-12",
            activeDisabled: false,
            noticeWhollyVisible: true,
            overflowX: false,
          });
        }

        const pickMeasure = (snap: LongRefusalSnap) => ({
          scroll: snap.scroll,
          notice: snap.notice,
          button: snap.button,
          outlineExtent: snap.outlineExtent,
          focusVisible: snap.focusVisible,
          noticeWhollyVisible: snap.noticeWhollyVisible,
          buttonWhollyVisible: snap.buttonWhollyVisible,
          bothWhollyVisible: snap.bothWhollyVisible,
          noticeClearsButton: snap.noticeClearsButton,
        });
        console.log(
          "[answer-pick long-refusal]",
          JSON.stringify({
            viewport: afterKeyRefusal.viewport,
            keyboard: {
              scrollBefore: beforeLongRefusal.scroll,
              after: pickMeasure(afterKeyRefusal),
              settled: pickMeasure(settledKeyRefusal),
            },
            pointer: {
              scrollBefore: beforePointerRefusal.scroll,
              after: pickMeasure(afterPointerRefusal),
              settled: pickMeasure(settledPointerRefusal),
            },
            hostScroll: {
              after: pickMeasure(afterHostScrollRefusal),
              settled: pickMeasure(settledHostScrollRefusal),
            },
          }),
        );

        // Delayed keyboard and pointer refusals of lin-12 at 320x568 via setRecordState
        const expectDelayedPending = (snap: LongRefusalSnap) => {
          expect({ status: snap.status, pendingCount: snap.pendingCount, errorCount: snap.errorCount }).toEqual({
            status: "pending",
            pendingCount: 1,
            errorCount: 0,
          });
        };
        const expectDelayedDelivered = (snap: LongRefusalSnap, keyboard: boolean) => {
          expect({
            status: snap.status,
            pendingCount: snap.pendingCount,
            errorCount: snap.errorCount,
            noticeInList: snap.noticeInList,
            activeTag: snap.activeTag,
            activeOptionPick: snap.activeOptionPick,
            activeTargetId: snap.activeTargetId,
            focusVisible: snap.focusVisible,
            ringWhollyVisible: snap.ringWhollyVisible,
            noticeWhollyVisible: snap.noticeWhollyVisible,
            reasonWhollyVisible: snap.reasonWhollyVisible,
            buttonWhollyVisible: snap.buttonWhollyVisible,
            bothWhollyVisible: snap.bothWhollyVisible,
            noticeClearsButton: snap.noticeClearsButton,
          }).toEqual({
            status: "error",
            pendingCount: 0,
            errorCount: 1,
            noticeInList: true,
            activeTag: keyboard ? "BUTTON" : "BODY",
            activeOptionPick: keyboard ? "1" : null,
            activeTargetId: keyboard ? "lin-12" : null,
            focusVisible: keyboard,
            ringWhollyVisible: keyboard,
            noticeWhollyVisible: true,
            reasonWhollyVisible: true,
            buttonWhollyVisible: true,
            bothWhollyVisible: true,
            noticeClearsButton: true,
          });
        };

        await setupLongRefusal("delayed");
        await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
        await page.keyboard.press("Tab");
        const beforeKeyDelayed = await readLongRefusalSnap();
        expectBeforeLongRefusal(beforeKeyDelayed);
        await page.keyboard.press("Enter");
        const pendingKeyDelayed = await readLongRefusalSnap();
        expectDelayedPending(pendingKeyDelayed);
        await deliverDelayedRefusal();
        const afterDeliveryKeyDelayed = await readLongRefusalSnap();
        await waitRefusalSettled();
        const settledKeyDelayed = await readLongRefusalSnap();
        for (const snap of [afterDeliveryKeyDelayed, settledKeyDelayed]) expectDelayedDelivered(snap, true);

        await setupLongRefusal("delayed");
        const delayedPointerTarget = await positionLin12PointerTarget();
        expect(delayedPointerTarget?.hitsButton).toBe(true);
        if (!delayedPointerTarget) throw new Error("Missing lin-12 Pick button for delayed pointer refusal");
        const beforePointerDelayed = await readLongRefusalSnap();
        await page.mouse.click(delayedPointerTarget.x, delayedPointerTarget.y);
        const pendingPointerDelayed = await readLongRefusalSnap();
        expectDelayedPending(pendingPointerDelayed);
        await deliverDelayedRefusal();
        const afterDeliveryPointerDelayed = await readLongRefusalSnap();
        await waitRefusalSettled();
        const settledPointerDelayed = await readLongRefusalSnap();
        for (const snap of [afterDeliveryPointerDelayed, settledPointerDelayed]) expectDelayedDelivered(snap, false);

        // Moving focus or scrolling elsewhere while pending prevents delayed refusal from stealing focus or scrolling back
        const expectDelayedMoved = (snap: LongRefusalSnap, activeChoiceId: string | null) => {
          expect({
            status: snap.status,
            pendingCount: snap.pendingCount,
            errorCount: snap.errorCount,
            noticeInList: snap.noticeInList,
            activeTag: snap.activeTag,
            activeChoiceId: snap.activeChoiceId,
            activeOptionPick: snap.activeOptionPick,
            activeTargetId: snap.activeTargetId,
            scrollY: snap.scroll.y,
            buttonWhollyVisible: snap.buttonWhollyVisible,
            noticeWhollyVisible: snap.noticeWhollyVisible,
          }).toEqual({
            status: "error",
            pendingCount: 0,
            errorCount: 1,
            noticeInList: true,
            activeTag: activeChoiceId ? "BUTTON" : "BODY",
            activeChoiceId,
            activeOptionPick: null,
            activeTargetId: null,
            scrollY: 0,
            buttonWhollyVisible: false,
            noticeWhollyVisible: false,
          });
        };

        await setupLongRefusal("delayed");
        await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await page.locator('#host [data-ap-choice-id="lin-1"]').focus();
        await page.evaluate(() => window.scrollTo(0, 0));
        await deliverDelayedRefusal();
        const afterMovedKeyDelayed = await readLongRefusalSnap();
        await waitRefusalSettled();
        const settledMovedKeyDelayed = await readLongRefusalSnap();
        for (const snap of [afterMovedKeyDelayed, settledMovedKeyDelayed]) expectDelayedMoved(snap, "lin-1");

        await setupLongRefusal("delayed");
        const movedPointerTarget = await positionLin12PointerTarget();
        expect(movedPointerTarget?.hitsButton).toBe(true);
        if (!movedPointerTarget) throw new Error("Missing lin-12 Pick button for moved pointer refusal");
        await page.mouse.click(movedPointerTarget.x, movedPointerTarget.y);
        await page.evaluate(() => window.scrollTo(0, 0));
        await deliverDelayedRefusal();
        const afterMovedPointerDelayed = await readLongRefusalSnap();
        await waitRefusalSettled();
        const settledMovedPointerDelayed = await readLongRefusalSnap();
        for (const snap of [afterMovedPointerDelayed, settledMovedPointerDelayed]) expectDelayedMoved(snap, null);

        const pickDelayedMeasure = (snap: LongRefusalSnap) => ({
          ...pickMeasure(snap),
          reason: snap.reason,
          activeTag: snap.activeTag,
          activeTargetId: snap.activeTargetId,
          ringWhollyVisible: snap.ringWhollyVisible,
          reasonWhollyVisible: snap.reasonWhollyVisible,
        });
        console.log(
          "[answer-pick long-refusal-delayed]",
          JSON.stringify({
            viewport: afterDeliveryKeyDelayed.viewport,
            keyboard: {
              scrollBefore: beforeKeyDelayed.scroll,
              pending: pickDelayedMeasure(pendingKeyDelayed),
              afterDelivery: pickDelayedMeasure(afterDeliveryKeyDelayed),
              settled: pickDelayedMeasure(settledKeyDelayed),
            },
            pointer: {
              scrollBefore: beforePointerDelayed.scroll,
              pending: pickDelayedMeasure(pendingPointerDelayed),
              afterDelivery: pickDelayedMeasure(afterDeliveryPointerDelayed),
              settled: pickDelayedMeasure(settledPointerDelayed),
            },
          }),
        );

        // Delayed host paths at 320x568:
        // (a) onPick returns before setRecordState(pending) then setRecordState(error)
        // (b) pending during onPick then refusal via update({ recordState })
        const expectDelayedHostDelivery = (snap: LongRefusalSnap) => {
          expect({
            status: snap.status,
            pendingCount: snap.pendingCount,
            recordedCount: snap.recordedCount,
            errorCount: snap.errorCount,
            alertCount: snap.alertCount,
            noticeInList: snap.noticeInList,
            noticeRole: snap.noticeRole,
            noticeLive: snap.noticeLive,
            noticeHead: snap.noticeHead,
            noticeDetail: snap.noticeDetail,
            refusedIds: snap.refusedIds,
          }).toEqual({
            status: "error",
            pendingCount: 0,
            recordedCount: 0,
            errorCount: 1,
            alertCount: 1,
            noticeInList: true,
            noticeRole: "alert",
            noticeLive: "assertive",
            noticeHead: 'Caller refused "Option 12 plan". Nothing was recorded.',
            noticeDetail: "Retry or focus another choice.",
            refusedIds: ["lin-12"],
          });
        };

        const measureDelayedHostPath = async (
          input: "keyboard" | "pointer",
          mode: "deferred-pending" | "delayed",
          refusalVia: "setRecordState" | "update",
        ) => {
          await setupLongRefusal(mode);
          let before: LongRefusalSnap;
          if (input === "keyboard") {
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
            await page.keyboard.press("Tab");
            before = await readLongRefusalSnap();
            expectBeforeLongRefusal(before);
            await page.keyboard.press("Enter");
          } else {
            const target = await positionLin12PointerTarget();
            expect(target?.hitsButton).toBe(true);
            if (!target) throw new Error("Missing lin-12 Pick button for delayed host path");
            before = await readLongRefusalSnap();
            await page.mouse.click(target.x, target.y);
          }
          if (mode === "deferred-pending") {
            const afterOnPick = await readLongRefusalSnap();
            expect({
              status: afterOnPick.status,
              pendingCount: afterOnPick.pendingCount,
              recordedCount: afterOnPick.recordedCount,
              errorCount: afterOnPick.errorCount,
              refusedIds: afterOnPick.refusedIds,
            }).toEqual({
              status: "idle",
              pendingCount: 0,
              recordedCount: 0,
              errorCount: 0,
              refusedIds: ["lin-12"],
            });
            await deliverDelayedState("pending");
          }
          const pending = await readLongRefusalSnap();
          expectDelayedPending(pending);
          await deliverDelayedRefusal(refusalVia);
          const immediate = await readLongRefusalSnap();
          await waitRefusalSettled();
          const settled = await readLongRefusalSnap();
          for (const snap of [immediate, settled]) {
            expectDelayedHostDelivery(snap);
            expectDelayedDelivered(snap, input === "keyboard");
          }
          return {
            scrollBefore: before.scroll,
            pending: pickDelayedMeasure(pending),
            immediate: pickDelayedMeasure(immediate),
            settled: pickDelayedMeasure(settled),
          };
        };

        const assertDelayedHostMoved = async (
          input: "keyboard" | "keyboard-other-pick" | "pointer",
          mode: "deferred-pending" | "delayed",
          refusalVia: "setRecordState" | "update",
        ) => {
          await setupLongRefusal(mode);
          if (input === "keyboard" || input === "keyboard-other-pick") {
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Enter");
            if (input === "keyboard-other-pick") {
              let movedSnap = await readLongRefusalSnap();
              for (let tabs = 0; tabs < 4; tabs++) {
                await page.keyboard.press("Tab");
                movedSnap = await readLongRefusalSnap();
                if (movedSnap.activeOptionPick === "1" && movedSnap.activeTargetId === "lin-1") break;
              }
              expect({
                activeTag: movedSnap.activeTag,
                activeOptionPick: movedSnap.activeOptionPick,
                activeTargetId: movedSnap.activeTargetId,
                focusVisible: movedSnap.focusVisible,
              }).toEqual({
                activeTag: "BUTTON",
                activeOptionPick: "1",
                activeTargetId: "lin-1",
                focusVisible: true,
              });
            } else {
              await page.locator('#host [data-ap-choice-id="lin-1"]').focus();
            }
          } else {
            const target = await positionLin12PointerTarget();
            expect(target?.hitsButton).toBe(true);
            if (!target) throw new Error("Missing lin-12 Pick button for moved delayed host path");
            await page.mouse.click(target.x, target.y);
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          if (mode === "deferred-pending") {
            await deliverDelayedState("pending", refusalVia);
            const pendingSnap = await readLongRefusalSnap();
            expectDelayedPending(pendingSnap);
            if (input === "keyboard-other-pick") {
              const otherPickDisabled = await page.evaluate(
                () =>
                  document.querySelector<HTMLButtonElement>(
                    '#host [data-ap-option-pick][data-ap-target-id="lin-1"]',
                  )?.disabled ?? false,
              );
              expect({
                otherPickDisabled,
                activeTag: pendingSnap.activeTag,
                activeChoiceId: pendingSnap.activeChoiceId,
                activeOptionPick: pendingSnap.activeOptionPick,
                activeTargetId: pendingSnap.activeTargetId,
                activeDisabled: pendingSnap.activeDisabled,
                focusVisible: pendingSnap.focusVisible,
                scrollY: pendingSnap.scroll.y,
              }).toEqual({
                otherPickDisabled: true,
                activeTag: "BUTTON",
                activeChoiceId: "lin-1",
                activeOptionPick: null,
                activeTargetId: null,
                activeDisabled: false,
                focusVisible: true,
                scrollY: 0,
              });
            }
          }
          await deliverDelayedRefusal(refusalVia);
          const immediate = await readLongRefusalSnap();
          await waitRefusalSettled();
          const settled = await readLongRefusalSnap();
          for (const snap of [immediate, settled]) {
            expectDelayedMoved(snap, input === "pointer" ? null : "lin-1");
            if (input === "keyboard-other-pick") expect(snap.focusVisible).toBe(true);
          }
        };

        const pendingAfterOnPickKeyboard = await measureDelayedHostPath("keyboard", "deferred-pending", "setRecordState");
        const pendingAfterOnPickPointer = await measureDelayedHostPath("pointer", "deferred-pending", "setRecordState");
        const refusalViaUpdateKeyboard = await measureDelayedHostPath("keyboard", "delayed", "update");
        const refusalViaUpdatePointer = await measureDelayedHostPath("pointer", "delayed", "update");
        await assertDelayedHostMoved("keyboard", "deferred-pending", "setRecordState");
        await assertDelayedHostMoved("keyboard-other-pick", "deferred-pending", "setRecordState");
        await assertDelayedHostMoved("keyboard-other-pick", "deferred-pending", "update");
        await assertDelayedHostMoved("pointer", "deferred-pending", "setRecordState");
        await assertDelayedHostMoved("keyboard", "delayed", "update");
        await assertDelayedHostMoved("pointer", "delayed", "update");
        console.log(
          "[answer-pick delayed-host-paths]",
          JSON.stringify({
            viewport: afterDeliveryKeyDelayed.viewport,
            pendingAfterOnPick: { keyboard: pendingAfterOnPickKeyboard, pointer: pendingAfterOnPickPointer },
            refusalViaUpdate: { keyboard: refusalViaUpdateKeyboard, pointer: refusalViaUpdatePointer },
          }),
        );

        // Natural Tab during pending onto refused lin-12 itself reveals a fitting alert via window scroll
        for (const [mode, refusalVia] of [
          ["delayed", "setRecordState"],
          ["deferred-pending", "setRecordState"],
          ["delayed", "update"],
        ] as const) {
          await setupLongRefusal(mode);
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
          await page.keyboard.press("Tab");
          await page.evaluate(() => {
            const btn = document.querySelector<HTMLElement>('#host [data-ap-option-pick][data-ap-target-id="lin-12"]');
            if (!btn) throw new Error("Missing lin-12 Pick button for same-row Tab refusal check");
            window.scrollBy(0, btn.getBoundingClientRect().bottom - window.innerHeight + 8);
          });
          const before = await readLongRefusalSnap();
          expectBeforeLongRefusal(before);
          await page.keyboard.press("Enter");
          if (mode === "deferred-pending") await deliverDelayedState("pending");
          const pending = await readLongRefusalSnap();
          expectDelayedPending(pending);
          await page.keyboard.press("Tab");
          const afterTab = await readLongRefusalSnap();
          expect({
            activeChoiceId: afterTab.activeChoiceId,
            activeOptionPick: afterTab.activeOptionPick,
            activeRingWhollyVisible: afterTab.activeRingWhollyVisible,
            scrollY: afterTab.scroll.y,
          }).toEqual({
            activeChoiceId: "lin-12",
            activeOptionPick: null,
            activeRingWhollyVisible: true,
            scrollY: pending.scroll.y,
          });
          await deliverDelayedRefusal(refusalVia);
          const immediate = await readLongRefusalSnap();
          await waitRefusalSettled();
          const settled = await readLongRefusalSnap();
          for (const snap of [immediate, settled]) {
            expectDelayedHostDelivery(snap);
            expect({
              activeChoiceId: snap.activeChoiceId,
              activeOptionPick: snap.activeOptionPick,
              activeRingWhollyVisible: snap.activeRingWhollyVisible,
              buttonWhollyVisible: snap.buttonWhollyVisible,
              noticeWhollyVisible: snap.noticeWhollyVisible,
              reasonWhollyVisible: snap.reasonWhollyVisible,
              noticeClearsButton: snap.noticeClearsButton,
              overflowX: snap.overflowX,
              scrolledDown: snap.scroll.y > before.scroll.y,
            }).toEqual({
              activeChoiceId: "lin-12",
              activeOptionPick: null,
              activeRingWhollyVisible: true,
              buttonWhollyVisible: true,
              noticeWhollyVisible: true,
              reasonWhollyVisible: true,
              noticeClearsButton: true,
              overflowX: false,
              scrolledDown: true,
            });
          }
        }

        // Scrolling host clipping the inline notice must not move the window on same-row Tab late refusal
        type ScrollHostHandle = {
          getState: () => { recordState: { status: string } };
          setRecordState: (rs: Record<string, unknown>) => void;
          update: (p: Record<string, unknown>) => void;
          destroy: () => void;
        };
        type ScrollHostRefusalWin = {
          __apControls: {
            mountAnswerPick: (host: Element, opts: Record<string, unknown>) => ScrollHostHandle;
            manyChoices: Array<{ id: string; label: string }>;
            logFocus: (choice: { id: string; label: string }) => void;
          };
          __apScrollHostRefusal?: {
            wrap: HTMLElement;
            panel: HTMLElement;
            prevHostHidden: boolean;
            handle: ScrollHostHandle;
            refusedPicks: Array<{ id: string; label: string }>;
          };
        };
        const readScrollHostSnap = () =>
          page.evaluate(() => {
            const st = (window as unknown as ScrollHostRefusalWin).__apScrollHostRefusal;
            if (!st) throw new Error("Missing scrolling-host refusal fixture");
            const panel = st.panel;
            const pr = panel.getBoundingClientRect();
            const innerTop = pr.top + panel.clientTop;
            const innerBottom = innerTop + panel.clientHeight;
            const vh = document.documentElement.clientHeight || window.innerHeight;
            const maxWindowY = Math.max(0, document.documentElement.scrollHeight - vh);
            const row = panel.querySelector<HTMLElement>('[data-ap-choice-id="lin-12"]');
            const pick = panel.querySelector<HTMLElement>('[data-ap-option-pick][data-ap-target-id="lin-12"]');
            const notice = panel.querySelector<HTMLElement>('.cc-ap-list > [data-ap-state="error"]');
            const reason = notice?.querySelector<HTMLElement>(".cc-ap-status-detail") ?? null;
            const active = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
            const readOutline = (el: HTMLElement | null) => {
              const style = el ? getComputedStyle(el) : null;
              const width = style && style.outlineStyle !== "none" ? parseFloat(style.outlineWidth) || 0 : 0;
              const pad = width > 0 ? Math.max(0, width + (parseFloat(style?.outlineOffset ?? "0") || 0)) : 0;
              return { width, pad };
            };
            const activeOutline = readOutline(active);
            const rowOutline = readOutline(row);
            const ar = active ? active.getBoundingClientRect() : null;
            const rr = row ? row.getBoundingClientRect() : null;
            const pkr = pick ? pick.getBoundingClientRect() : null;
            const nr = notice ? notice.getBoundingClientRect() : null;
            const dtr = reason ? reason.getBoundingClientRect() : null;
            const groupTop = rr && pkr && nr ? Math.min(rr.top - rowOutline.pad, pkr.top, nr.top) : null;
            const groupBottom = rr && pkr && nr ? Math.max(rr.bottom + rowOutline.pad, pkr.bottom, nr.bottom) : null;
            return {
              status: st.handle.getState().recordState.status,
              scrollY: window.scrollY,
              remainingWindowScroll: maxWindowY - window.scrollY,
              panelTop: pr.top,
              rowTop: rr ? rr.top : null,
              rowBottom: rr ? rr.bottom : null,
              rowInPanelTop: rr ? rr.top - innerTop : null,
              pickTop: pkr ? pkr.top : null,
              activeChoiceId: active?.dataset.apChoiceId ?? null,
              activeOptionPick: active?.dataset.apOptionPick ?? null,
              activeTargetId: active?.dataset.apTargetId ?? null,
              activeRingVisible: Boolean(
                active &&
                  ar &&
                  active.matches(":focus-visible") &&
                  activeOutline.width > 0 &&
                  ar.top - activeOutline.pad >= Math.max(0, innerTop) &&
                  ar.bottom + activeOutline.pad <= Math.min(vh, innerBottom),
              ),
              noticeInList: Boolean(notice?.closest(".cc-ap-list")),
              noticeRole: notice?.getAttribute("role") ?? null,
              noticeLive: notice?.getAttribute("aria-live") ?? null,
              noticeClippedByPanel: Boolean(nr && nr.bottom > innerBottom + 1),
              reasonClippedByPanel: Boolean(dtr && dtr.height > 0 && dtr.bottom > innerBottom + 1),
              reasonVisibleInPanel: Boolean(dtr && dtr.top < innerBottom && dtr.bottom > innerTop),
              unfixedStep: groupBottom !== null ? Math.ceil(groupBottom - vh) : null,
              groupTopFloor: groupTop !== null ? Math.floor(groupTop) : null,
            };
          });
        type ScrollHostSnap = Awaited<ReturnType<typeof readScrollHostSnap>>;
        const expectNoRenderedShift = (snap: ScrollHostSnap, ref: ScrollHostSnap) => {
          if (
            snap.rowTop === null || snap.rowBottom === null || snap.rowInPanelTop === null || snap.pickTop === null ||
            ref.rowTop === null || ref.rowBottom === null || ref.rowInPanelTop === null || ref.pickTop === null
          ) {
            throw new Error("Missing scrolling-host rendered bounds");
          }
          expect(Math.abs(snap.scrollY - ref.scrollY)).toBeLessThanOrEqual(1);
          expect(Math.abs(snap.panelTop - ref.panelTop)).toBeLessThanOrEqual(1);
          expect(Math.abs(snap.rowTop - ref.rowTop)).toBeLessThanOrEqual(1);
          expect(Math.abs(snap.rowBottom - ref.rowBottom)).toBeLessThanOrEqual(1);
          expect(Math.abs(snap.rowInPanelTop - ref.rowInPanelTop)).toBeLessThanOrEqual(1);
          expect(Math.abs(snap.pickTop - ref.pickTop)).toBeLessThanOrEqual(1);
        };
        const deliverScrollHostState = (
          status: "pending" | "error",
          delivery: "setRecordState" | "update",
          reasonText?: string,
        ) =>
          page.evaluate(
            ({ nextStatus, via, detail }) => {
              const st = (window as unknown as ScrollHostRefusalWin).__apScrollHostRefusal;
              const choice = st?.refusedPicks.at(-1);
              if (!st || !choice) throw new Error(`Missing pick for scrolling-host ${nextStatus}`);
              const recordState =
                nextStatus === "pending"
                  ? { status: "pending", id: choice.id, label: choice.label }
                  : {
                      status: "error",
                      id: choice.id,
                      label: choice.label,
                      message: `Caller refused "${choice.label}". Nothing was recorded.`,
                      detail,
                    };
              if (via === "update") st.handle.update({ recordState });
              else st.handle.setRecordState(recordState);
            },
            { nextStatus: status, via: delivery, detail: reasonText },
          );
        const longScrollHostReason =
          "Refusal reason details that wrap across several narrow lines so the inline error card extends far past both the scrolling panel and the phone viewport bottom without exceeding the space above the focused row.";
        try {
          await page.evaluate(() => {
            const win = window as unknown as ScrollHostRefusalWin;
            const mainHost = document.getElementById("host");
            const prevHostHidden = mainHost ? mainHost.hidden : false;
            if (mainHost) mainHost.hidden = true;
            const wrap = document.createElement("div");
            const topSpacer = document.createElement("div");
            topSpacer.style.height = "82px";
            const panel = document.createElement("div");
            panel.style.cssText =
              "height:460px;overflow-y:auto;border:1px solid #cbd5e1;padding:8px;box-sizing:border-box;";
            const pickerHost = document.createElement("div");
            pickerHost.id = "scroll-host-same-row-picker";
            const bottomSpacer = document.createElement("div");
            bottomSpacer.style.height = "600px";
            panel.append(pickerHost);
            wrap.append(topSpacer, panel, bottomSpacer);
            document.body.append(wrap);
            const handle = win.__apControls.mountAnswerPick(pickerHost, {
              choices: win.__apControls.manyChoices,
              showList: true,
              showOptionPick: true,
              showPreview: false,
              filterable: null,
              focusedId: "lin-1",
              recordState: { status: "idle" },
              onFocus: win.__apControls.logFocus,
            });
            win.__apScrollHostRefusal = { wrap, panel, prevHostHidden, handle, refusedPicks: [] };
          });

          for (const detail of ["Retry or focus another choice.", longScrollHostReason]) {
            for (const [mode, delivery] of [
              ["delayed", "setRecordState"],
              ["deferred-pending", "setRecordState"],
              ["delayed", "update"],
              ["deferred-pending", "update"],
            ] as const) {
              await page.evaluate((refusalMode) => {
                const win = window as unknown as ScrollHostRefusalWin;
                const st = win.__apScrollHostRefusal;
                if (!st) throw new Error("Missing scrolling-host refusal fixture");
                st.refusedPicks.length = 0;
                st.handle.update({
                  choices: win.__apControls.manyChoices,
                  focusedId: "lin-1",
                  recordState: { status: "idle" },
                  onPick(choice: { id: string; label: string }) {
                    st.refusedPicks.push(choice);
                    if (refusalMode === "delayed") {
                      st.handle.setRecordState({ status: "pending", id: choice.id, label: choice.label });
                    }
                  },
                });
                window.scrollTo(0, 0);
                st.panel.scrollTop = 0;
              }, mode);

              await page.locator('#scroll-host-same-row-picker [data-ap-choice-id="lin-12"]').focus();
              await page.keyboard.press("Tab");
              await page.evaluate(() => {
                window.scrollTo(0, 0);
                const panel = (window as unknown as ScrollHostRefusalWin).__apScrollHostRefusal?.panel ?? null;
                const btn = panel?.querySelector<HTMLElement>('[data-ap-option-pick][data-ap-target-id="lin-12"]') ?? null;
                if (!panel || !btn) throw new Error("Missing scrolling-host lin-12 Pick button");
                const innerBottom = panel.getBoundingClientRect().top + panel.clientTop + panel.clientHeight;
                panel.scrollTop += Math.round(btn.getBoundingClientRect().bottom - (innerBottom - 16));
              });

              const before = await readScrollHostSnap();
              expect([
                before.status, before.scrollY, before.activeOptionPick, before.activeTargetId, before.activeRingVisible,
              ]).toEqual(["idle", 0, "1", "lin-12", true]);
              expect(before.remainingWindowScroll).toBeGreaterThanOrEqual(400);

              await page.keyboard.press("Enter");
              if (mode === "deferred-pending") {
                await deliverScrollHostState("pending", delivery);
              }
              const pending = await readScrollHostSnap();
              expect(pending.status).toBe("pending");
              expectNoRenderedShift(pending, before);

              await page.keyboard.press("Tab");
              const afterTab = await readScrollHostSnap();
              expect([
                afterTab.status, afterTab.activeChoiceId, afterTab.activeOptionPick, afterTab.activeRingVisible,
              ]).toEqual(["pending", "lin-12", null, true]);
              expectNoRenderedShift(afterTab, pending);

              await deliverScrollHostState("error", delivery, detail);

              const immediate = await readScrollHostSnap();
              await waitRefusalSettled();
              const settled = await readScrollHostSnap();
              for (const snap of [immediate, settled]) {
                expectNoRenderedShift(snap, afterTab);
                if (snap.unfixedStep === null || snap.groupTopFloor === null) {
                  throw new Error("Missing scrolling-host refusal bounds");
                }
                expect(snap.unfixedStep).toBeGreaterThan(0);
                expect(snap.unfixedStep).toBeLessThanOrEqual(snap.groupTopFloor);
                expect(afterTab.remainingWindowScroll).toBeGreaterThanOrEqual(snap.unfixedStep);
                expect(snap.remainingWindowScroll).toBeGreaterThanOrEqual(snap.unfixedStep);
                expect([
                  snap.status,
                  snap.activeChoiceId, snap.activeOptionPick, snap.activeTargetId, snap.activeRingVisible,
                  snap.noticeInList, snap.noticeRole, snap.noticeLive,
                  snap.noticeClippedByPanel, snap.reasonClippedByPanel, snap.reasonVisibleInPanel,
                ]).toEqual([
                  "error",
                  "lin-12", null, null, true,
                  true, "alert", "assertive",
                  true, true, false,
                ]);
              }
            }
          }
        } finally {
          await page.evaluate(() => {
            const win = window as unknown as ScrollHostRefusalWin;
            const st = win.__apScrollHostRefusal;
            if (st) {
              st.handle.destroy();
              st.wrap.remove();
              const mainHost = document.getElementById("host");
              if (mainHost) mainHost.hidden = st.prevHostHidden;
              delete win.__apScrollHostRefusal;
            }
          });
        }

        // Reentrant structural update({ choices }) inside render callbacks invalidates in-flight record transitions
        type ReentrantCancelWin = {
          __apControls: {
            handle: { update: (p: Record<string, unknown>) => void; setRecordState: (rs: Record<string, unknown>) => void };
            manyChoices: Array<{ id: string; label: string }>;
            logFocus: (choice: { id: string; label: string }) => void;
          };
          __apLongRefusal?: { refusedPicks: Array<{ id: string; label: string }> };
          __apReentrantCancel?: { armPendingUpdate: boolean; updatedOnce: boolean };
        };
        const assertReentrantStructuralCancel = async (
          trigger: "pendingText" | "errorHeading",
          delivery: "setRecordState" | "update",
        ) => {
          await page.evaluate((cbTrigger) => {
            const win = window as unknown as ReentrantCancelWin;
            const api = win.__apControls;
            const refusedPicks: Array<{ id: string; label: string }> = [];
            const revisedChoices = api.manyChoices.map((c) =>
              c.id === "lin-12" ? { ...c, label: "Option 12 revised" } : c,
            );
            const state = { armPendingUpdate: false, updatedOnce: false };
            win.__apLongRefusal = { refusedPicks };
            win.__apReentrantCancel = state;
            api.handle.update({
              choices: api.manyChoices,
              showList: true,
              showOptionPick: true,
              showPreview: false,
              filterable: null,
              filterFn: undefined,
              focusedId: "lin-1",
              recordState: { status: "idle" },
              onFocus: api.logFocus,
              copy:
                cbTrigger === "pendingText"
                  ? {
                      pendingText(_id: string, label: string) {
                        if (state.armPendingUpdate && !state.updatedOnce) {
                          state.updatedOnce = true;
                          api.handle.update({ choices: revisedChoices });
                        }
                        return `Recording "${label}"...`;
                      },
                    }
                  : {
                      errorHeading(message: string) {
                        if (!state.updatedOnce) {
                          state.updatedOnce = true;
                          api.handle.update({ choices: revisedChoices });
                        }
                        return message;
                      },
                    },
              onPick(choice: { id: string; label: string }) {
                refusedPicks.push(choice);
                api.handle.setRecordState({ status: "pending", id: choice.id, label: choice.label });
              },
            });
          }, trigger);

          await page.evaluate(() => window.scrollTo(0, 0));
          await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
          await page.keyboard.press("Tab");
          await page.evaluate(() => {
            const btn = document.querySelector<HTMLElement>('#host [data-ap-option-pick][data-ap-target-id="lin-12"]');
            if (!btn) throw new Error("Missing lin-12 Pick button for reentrant structural cancel check");
            window.scrollBy(0, btn.getBoundingClientRect().bottom - window.innerHeight + 8);
          });
          const before = await readLongRefusalSnap();
          expectBeforeLongRefusal(before);
          await page.keyboard.press("Enter");
          const pending = await readLongRefusalSnap();
          expectDelayedPending(pending);
          expect({
            buttonTop: pending.button?.top ?? null,
            buttonBottom: pending.button?.bottom ?? null,
          }).toEqual({
            buttonTop: before.button?.top ?? null,
            buttonBottom: before.button?.bottom ?? null,
          });
          if (trigger === "pendingText") {
            await page.evaluate(() => {
              const st = (window as unknown as ReentrantCancelWin).__apReentrantCancel;
              if (st) st.armPendingUpdate = true;
            });
            await deliverDelayedState("pending", delivery);
            expectDelayedPending(await readLongRefusalSnap());
          }
          await deliverDelayedRefusal(delivery);
          const immediate = await readLongRefusalSnap();
          await waitRefusalSettled();
          const settled = await readLongRefusalSnap();
          const meta = await page.evaluate(() => ({
            updatedOnce: Boolean((window as unknown as ReentrantCancelWin).__apReentrantCancel?.updatedOnce),
            label: document.querySelector('#host [data-ap-choice-id="lin-12"] .cc-ap-opt-label')?.textContent ?? null,
          }));
          expect(meta).toEqual({ updatedOnce: true, label: "Option 12 revised" });
          for (const snap of [immediate, settled]) {
            expectDelayedHostDelivery(snap);
            expect({
              activeTag: snap.activeTag,
              activeOptionPick: snap.activeOptionPick,
              activeTargetId: snap.activeTargetId,
              focusVisible: snap.focusVisible,
              scrollY: snap.scroll.y,
              buttonTop: snap.button?.top ?? null,
              buttonBottom: snap.button?.bottom ?? null,
              noticeWhollyVisible: snap.noticeWhollyVisible,
            }).toEqual({
              activeTag: "BODY",
              activeOptionPick: null,
              activeTargetId: null,
              focusVisible: false,
              scrollY: before.scroll.y,
              buttonTop: pending.button?.top ?? null,
              buttonBottom: pending.button?.bottom ?? null,
              noticeWhollyVisible: false,
            });
          }
        };

        await assertReentrantStructuralCancel("pendingText", "setRecordState");
        await assertReentrantStructuralCancel("pendingText", "update");
        await assertReentrantStructuralCancel("errorHeading", "update");
        await assertReentrantStructuralCancel("errorHeading", "setRecordState");
        await page.evaluate(() => {
          const win = window as unknown as ReentrantCancelWin;
          win.__apControls.handle.update({ copy: {} });
          delete win.__apReentrantCancel;
        });

        // Existing pending-during-onPick + setRecordState route stays no worse than main under render callback re-entry
        type ReentrantExistingWin = ReentrantCancelWin & {
          __apReentrantExisting?: { armed: boolean; reentered: boolean };
        };
        const assertExistingRouteReentrantSetRecordState = async (
          scenario: "errorHeading-twice" | "pendingText-error" | "pendingText-pending" | "countText-idle",
        ) => {
          await page.evaluate((cbScenario) => {
            const win = window as unknown as ReentrantExistingWin;
            const api = win.__apControls;
            const refusedPicks: Array<{ id: string; label: string }> = [];
            const st = { armed: cbScenario === "errorHeading-twice", reentered: false };
            win.__apLongRefusal = { refusedPicks };
            win.__apReentrantExisting = st;
            const copy =
              cbScenario === "errorHeading-twice"
                ? {
                    errorHeading(message: string) {
                      if (st.armed && !st.reentered) {
                        st.reentered = true;
                        const err = {
                          status: "error",
                          id: "lin-12",
                          label: "Option 12 plan",
                          message,
                          detail: "Retry or focus another choice.",
                        };
                        api.handle.setRecordState(err);
                        api.handle.setRecordState(err);
                      }
                      return message;
                    },
                  }
                : cbScenario === "pendingText-error" || cbScenario === "pendingText-pending"
                  ? {
                      pendingText(id: string, label: string) {
                        if (st.armed && !st.reentered) {
                          st.reentered = true;
                          api.handle.setRecordState(
                            cbScenario === "pendingText-error"
                              ? {
                                  status: "error",
                                  id,
                                  label,
                                  message: `Caller refused "${label}". Nothing was recorded.`,
                                  detail: "Retry or focus another choice.",
                                }
                              : { status: "pending", id, label },
                          );
                        }
                        return `Recording "${label}"...`;
                      },
                    }
                  : {
                      countText(shown: number, total: number) {
                        if (st.armed && !st.reentered) {
                          st.reentered = true;
                          api.handle.setRecordState({ status: "idle" });
                          api.handle.setRecordState({ status: "idle" });
                        }
                        return `${shown} of ${total}`;
                      },
                    };
            api.handle.update({
              choices: api.manyChoices,
              showList: true,
              showOptionPick: true,
              showPreview: false,
              filterable: cbScenario === "countText-idle" ? true : null,
              filterFn: undefined,
              focusedId: "lin-1",
              recordState: { status: "idle" },
              onFocus: api.logFocus,
              copy,
              onPick(choice: { id: string; label: string }) {
                refusedPicks.push(choice);
                api.handle.setRecordState({ status: "pending", id: choice.id, label: choice.label });
              },
            });
          }, scenario);

          await page.evaluate(() => window.scrollTo(0, 0));
          await page.locator('#host [data-ap-choice-id="lin-12"]').focus();
          await page.keyboard.press("Tab");
          await page.evaluate(() => {
            const btn = document.querySelector<HTMLElement>('#host [data-ap-option-pick][data-ap-target-id="lin-12"]');
            if (!btn) throw new Error("Missing lin-12 Pick button for existing-route reentrant setRecordState check");
            window.scrollBy(0, btn.getBoundingClientRect().bottom - window.innerHeight + 8);
          });
          expectBeforeLongRefusal(await readLongRefusalSnap());
          await page.keyboard.press("Enter");
          expectDelayedPending(await readLongRefusalSnap());

          if (scenario === "countText-idle") {
            await page.locator('#host [data-ap-choice-id="lin-1"]').focus();
            await page.evaluate(() => {
              const win = window as unknown as ReentrantExistingWin;
              if (win.__apReentrantExisting) win.__apReentrantExisting.armed = true;
              win.__apControls.handle.setRecordState({ status: "idle" });
            });
            const immediate = await readLongRefusalSnap();
            await waitRefusalSettled();
            const settled = await readLongRefusalSnap();
            const reentered = await page.evaluate(() =>
              Boolean((window as unknown as ReentrantExistingWin).__apReentrantExisting?.reentered),
            );
            expect(reentered).toBe(true);
            for (const snap of [immediate, settled]) {
              expect({
                status: snap.status,
                pendingCount: snap.pendingCount,
                errorCount: snap.errorCount,
                activeTag: snap.activeTag,
                activeChoiceId: snap.activeChoiceId,
                activeOptionPick: snap.activeOptionPick,
              }).toEqual({
                status: "idle",
                pendingCount: 0,
                errorCount: 0,
                activeTag: "BUTTON",
                activeChoiceId: "lin-1",
                activeOptionPick: null,
              });
            }
            return;
          }

          if (scenario === "pendingText-error" || scenario === "pendingText-pending") {
            await page.evaluate(() => {
              const st = (window as unknown as ReentrantExistingWin).__apReentrantExisting;
              if (st) st.armed = true;
            });
            await deliverDelayedState("pending", "setRecordState");
            if (scenario === "pendingText-pending") {
              expectDelayedPending(await readLongRefusalSnap());
              await deliverDelayedRefusal("setRecordState");
            }
          } else {
            await deliverDelayedRefusal("setRecordState");
          }

          const immediate = await readLongRefusalSnap();
          await waitRefusalSettled();
          const settled = await readLongRefusalSnap();
          const reentered = await page.evaluate(() =>
            Boolean((window as unknown as ReentrantExistingWin).__apReentrantExisting?.reentered),
          );
          expect(reentered).toBe(true);
          for (const snap of [immediate, settled]) {
            expectDelayedHostDelivery(snap);
            expectDelayedDelivered(snap, true);
          }
        };

        await assertExistingRouteReentrantSetRecordState("errorHeading-twice");
        await assertExistingRouteReentrantSetRecordState("pendingText-error");
        await assertExistingRouteReentrantSetRecordState("pendingText-pending");
        await assertExistingRouteReentrantSetRecordState("countText-idle");
        await page.evaluate(() => {
          const win = window as unknown as ReentrantExistingWin;
          win.__apControls.handle.update({ copy: {}, filterable: null });
          delete win.__apReentrantExisting;
        });

        // Scoped status styles: default non-opt-in status cards keep fc424779 defaults
        const scopedStyleCheck = await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              mountAnswerPick: (host: Element, opts: Record<string, unknown>) => { destroy: () => void };
              initialChoices: Array<{ id: string; label: string }>;
            };
          }).__apControls;
          const defaultHost = document.createElement("div");
          document.body.append(defaultHost);
          const defaultHandle = api.mountAnswerPick(defaultHost, {
            choices: api.initialChoices,
            showList: true,
            showOptionPick: false,
            showPreview: false,
            recordState: {
              status: "error",
              id: "c-1",
              label: "Alpha plan",
              message: "Default host refusal.",
              detail: "Status slot only.",
            },
          });
          const card = defaultHost.querySelector('[data-ap-state="error"]');
          const cs = card ? getComputedStyle(card) : null;
          const styleEl = document.getElementById("cc-answer-pick-styles");
          const sheet = styleEl instanceof HTMLStyleElement ? styleEl.sheet : null;
          const statusRule = sheet
            ? Array.from(sheet.cssRules).find(
                (r): r is CSSStyleRule => r instanceof CSSStyleRule && r.selectorText === ".cc-ap-status",
              )
            : null;
          const result = {
            defaultInList: Boolean(card?.closest(".cc-ap-list")),
            defaultMaxWidth: cs?.getPropertyValue("max-width") ?? null,
            defaultScrollMargin: cs
              ? ["top", "right", "bottom", "left"].map((s) => cs.getPropertyValue(`scroll-margin-${s}`))
              : null,
            ruleProps: statusRule
              ? ["min-width", "max-width", "scroll-margin-top"].map((p) => statusRule.style.getPropertyValue(p))
              : null,
          };
          defaultHandle.destroy();
          defaultHost.remove();
          return result;
        });
        expect(scopedStyleCheck).toEqual({
          defaultInList: false,
          defaultMaxWidth: "none",
          defaultScrollMargin: ["0px", "0px", "0px", "0px"],
          ruleProps: ["", "", ""],
        });

        // Bordered scroll container: a Pick focus ring clipped by the inner border/scrollbar scrolls clear
        await page.evaluate(() => {
          const api = (window as unknown as {
            __apControls: {
              mountAnswerPick: (
                host: Element,
                opts: Record<string, unknown>,
              ) => { setRecordState: (rs: Record<string, unknown>) => void; destroy: () => void };
              manyChoices: Array<{ id: string; label: string }>;
              logFocus: (choice: { id: string; label: string }) => void;
            };
          }).__apControls;
          const scroller = document.createElement("div");
          scroller.id = "bordered-refusal-scroller";
          scroller.style.cssText =
            "width:296px;height:280px;overflow:auto;border:12px solid #888;padding:12px;box-sizing:border-box;";
          const host = document.createElement("div");
          host.id = "bordered-refusal-host";
          scroller.append(host);
          document.body.append(scroller);
          let handle: { setRecordState: (rs: Record<string, unknown>) => void; destroy: () => void } | null = null;
          handle = api.mountAnswerPick(host, {
            choices: api.manyChoices,
            showList: true,
            showOptionPick: true,
            showPreview: false,
            filterable: null,
            focusedId: "lin-1",
            recordState: { status: "idle" },
            onFocus: api.logFocus,
            onPick(choice: { id: string; label: string }) {
              handle?.setRecordState({
                status: "error",
                id: choice.id,
                label: choice.label,
                message: `Caller refused "${choice.label}". Nothing was recorded.`,
                detail: "Retry or focus another choice.",
              });
            },
          });
          (window as unknown as Record<string, unknown>).__apBorderedRefusal = { scroller, handle };
        });
        await page.locator('#bordered-refusal-host [data-ap-choice-id="lin-6"]').focus();
        await page.keyboard.press("Tab");

        const readBorderedSnap = (clipTopRing = false) =>
          page.evaluate((shouldClip) => {
            const scroller = document.getElementById("bordered-refusal-scroller");
            const btn =
              scroller?.querySelector<HTMLButtonElement>('[data-ap-option-pick][data-ap-target-id="lin-6"]') ?? null;
            if (!scroller || !btn) throw new Error("Missing bordered refusal fixture");
            if (shouldClip) {
              scroller.scrollIntoView({ block: "center" });
              const top0 = scroller.getBoundingClientRect().top + scroller.clientTop;
              scroller.scrollTop += btn.getBoundingClientRect().top - (top0 + 2);
            }
            const sr = scroller.getBoundingClientRect();
            const innerLeft = sr.left + scroller.clientLeft;
            const innerTop = sr.top + scroller.clientTop;
            const innerRight = innerLeft + scroller.clientWidth;
            const innerBottom = innerTop + scroller.clientHeight;
            const active = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
            const bst = getComputedStyle(btn);
            const ow = bst.outlineStyle !== "none" ? parseFloat(bst.outlineWidth) || 0 : 0;
            const ext = active === btn && ow > 0 ? Math.max(0, ow + (parseFloat(bst.outlineOffset) || 0)) : 0;
            const br = btn.getBoundingClientRect();
            const inInner = (el: Element | null, pad = 0) => {
              if (!el) return false;
              const r = el.getBoundingClientRect();
              return (
                r.width > 0 &&
                r.height > 0 &&
                r.left - pad >= innerLeft &&
                r.right + pad <= innerRight &&
                r.top - pad >= innerTop &&
                r.bottom + pad <= innerBottom
              );
            };
            const notice = scroller.querySelector<HTMLElement>('.cc-ap-list > [data-ap-state="error"]');
            const nst = notice ? getComputedStyle(notice) : null;
            return {
              scrollTop: Math.round(scroller.scrollTop * 10) / 10,
              activeTargetId: active?.dataset.apTargetId ?? null,
              focusVisible: Boolean(active === btn && btn.matches(":focus-visible") && ow > 0),
              ringClippedByBorder: br.top >= innerTop && br.top - ext < innerTop && br.top - ext >= sr.top,
              buttonWithRingInsideScrollport: inInner(btn, ext),
              noticeInsideScrollport: inInner(notice, 0),
              inlineStyle: nst
                ? {
                    minWidth: nst.getPropertyValue("min-width"),
                    maxWidth: nst.getPropertyValue("max-width"),
                    scrollMargin: ["top", "right", "bottom", "left"].map((s) =>
                      nst.getPropertyValue(`scroll-margin-${s}`),
                    ),
                  }
                : null,
            };
          }, clipTopRing);

        const beforeBordered = await readBorderedSnap(true);
        expect({
          activeTargetId: beforeBordered.activeTargetId,
          focusVisible: beforeBordered.focusVisible,
          ringClippedByBorder: beforeBordered.ringClippedByBorder,
        }).toEqual({
          activeTargetId: "lin-6",
          focusVisible: true,
          ringClippedByBorder: true,
        });

        await page.keyboard.press("Enter");
        const afterBordered = await readBorderedSnap();
        await waitRefusalSettled();
        const settledBordered = await readBorderedSnap();
        await page.evaluate(() => {
          const st = (window as unknown as {
            __apBorderedRefusal?: { scroller: HTMLElement; handle: { destroy: () => void } };
          }).__apBorderedRefusal;
          st?.handle.destroy();
          st?.scroller.remove();
          delete (window as unknown as Record<string, unknown>).__apBorderedRefusal;
        });

        for (const snap of [afterBordered, settledBordered]) {
          expect(snap.scrollTop).toBeLessThan(beforeBordered.scrollTop);
          expect({
            activeTargetId: snap.activeTargetId,
            focusVisible: snap.focusVisible,
            buttonWithRingInsideScrollport: snap.buttonWithRingInsideScrollport,
            noticeInsideScrollport: snap.noticeInsideScrollport,
            inlineStyle: snap.inlineStyle,
          }).toEqual({
            activeTargetId: "lin-6",
            focusVisible: true,
            buttonWithRingInsideScrollport: true,
            noticeInsideScrollport: true,
            inlineStyle: {
              minWidth: "0px",
              maxWidth: "100%",
              scrollMargin: ["8px", "8px", "8px", "8px"],
            },
          });
        }

        // Repeat click on an already-focused, fully visible choice (including ring) must not scroll; obscured ring/row still reveals
        await page.setViewportSize({ width: 1280, height: 800 });
        type RepeatHandle = { getState: () => { focusedId: string | null }; destroy: () => void };
        type RepeatClickWin = {
          __apControls: {
            mountAnswerPick: (host: Element, opts: Record<string, unknown>) => RepeatHandle;
            manyChoices: Array<{ id: string; label: string }>;
          };
          __apRepeatClick?: {
            wrap: HTMLElement;
            prevHostHidden: boolean;
            handle: RepeatHandle;
            focusCount: number;
            pickCount: number;
            ccPickCount: number;
          };
        };

        await page.evaluate(() => {
          const win = window as unknown as RepeatClickWin;
          const mainHost = document.getElementById("host");
          const prevHostHidden = mainHost ? mainHost.hidden : false;
          if (mainHost) mainHost.hidden = true;
          const wrap = document.createElement("div");
          const topSpacer = document.createElement("div");
          topSpacer.style.height = "300px";
          const fixtureHost = document.createElement("div");
          fixtureHost.id = "repeat-click-scroll-host";
          const bottomSpacer = document.createElement("div");
          bottomSpacer.style.height = "400px";
          wrap.append(topSpacer, fixtureHost, bottomSpacer);
          document.body.append(wrap);

          const st = { wrap, prevHostHidden, handle: null as unknown as RepeatHandle, focusCount: 0, pickCount: 0, ccPickCount: 0 };
          fixtureHost.addEventListener("cc-pick", () => { st.ccPickCount += 1; });
          st.handle = win.__apControls.mountAnswerPick(fixtureHost, {
            choices: win.__apControls.manyChoices,
            showList: true,
            showOptionPick: false,
            showPreview: false,
            focusedId: "lin-8",
            recordState: { status: "idle" },
            onFocus: () => { st.focusCount += 1; },
            onPick: () => { st.pickCount += 1; },
          });
          win.__apRepeatClick = st;
        });

        try {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.locator('#repeat-click-scroll-host [data-ap-choice-id="lin-8"]').focus();
          await page.keyboard.press("ArrowDown");

          const positionRow = (barOffset: number) =>
            page.evaluate(
              (offset) =>
                new Promise<void>((resolveFrame) => {
                  const row = document.querySelector<HTMLElement>('#repeat-click-scroll-host [data-ap-choice-id="lin-9"]');
                  const bar = document.querySelector<HTMLElement>("#repeat-click-scroll-host [data-ap-bar]");
                  if (row && bar) {
                    for (let i = 0; i < 2; i++) {
                      const delta = Math.round(row.getBoundingClientRect().bottom - Math.round(bar.getBoundingClientRect().top + offset));
                      if (delta === 0) break;
                      window.scrollTo(0, window.scrollY + delta);
                    }
                  }
                  requestAnimationFrame(() => requestAnimationFrame(() => resolveFrame()));
                }),
              barOffset,
            );

          const readRepeatSnap = (choiceId = "lin-9") =>
            page.evaluate((id) => {
              const st = (window as unknown as RepeatClickWin).__apRepeatClick;
              const barSlot = document.querySelector<HTMLElement>("#repeat-click-scroll-host .cc-ap-bar-slot");
              const bar = document.querySelector<HTMLElement>("#repeat-click-scroll-host [data-ap-bar]");
              const commit = document.querySelector<HTMLButtonElement>("#repeat-click-scroll-host [data-ap-commit]");
              const row = document.querySelector<HTMLElement>(`#repeat-click-scroll-host [data-ap-choice-id="${id}"]`);
              if (!st || !barSlot || !bar || !commit || !row) throw new Error("Missing repeat-click fixture");
              const round = (n: number) => Math.round(n * 10) / 10;
              const vh = window.innerHeight;
              const maxY = Math.max(0, document.documentElement.scrollHeight - vh);
              const r = row.getBoundingClientRect();
              const b = bar.getBoundingClientRect();
              const rs = getComputedStyle(row);
              const ow = rs.outlineStyle !== "none" ? parseFloat(rs.outlineWidth) || 0 : 0;
              const activeIsTarget = document.activeElement === row;
              const ringExtent = activeIsTarget && ow > 0 ? Math.max(0, ow + (parseFloat(rs.outlineOffset) || 0)) : 0;
              const cx = round(r.left + r.width / 2);
              const cy = round((r.top + Math.min(r.bottom, b.top)) / 2);
              const hit = document.elementFromPoint(cx, cy);
              return {
                scrollX: round(window.scrollX),
                scrollY: round(window.scrollY),
                remainingBelow: round(maxY - window.scrollY),
                barPosition: getComputedStyle(barSlot).position,
                barTop: round(b.top),
                rowTop: round(r.top),
                rowBottom: round(r.bottom),
                outlineStyle: rs.outlineStyle,
                ringExtent: round(ringExtent),
                marginOverflow: round(r.bottom + (parseFloat(rs.scrollMarginBottom) || 0) - vh),
                activeIsTarget,
                focusVisible: Boolean(activeIsTarget && row.matches(":focus-visible") && ow > 0),
                stateFocusedId: st.handle.getState().focusedId,
                commitTargetId: commit.dataset.apTargetId ?? null,
                focusCount: st.focusCount,
                pickCount: st.pickCount,
                ccPickCount: st.ccPickCount,
                cx,
                cy,
                hitIsTarget: Boolean(hit && (hit === row || row.contains(hit))),
              };
            }, choiceId);

          await positionRow(-6);
          const beforeRepeat = await readRepeatSnap();
          expect({
            barPosition: beforeRepeat.barPosition,
            activeIsTarget: beforeRepeat.activeIsTarget,
            focusVisible: beforeRepeat.focusVisible,
            stateFocusedId: beforeRepeat.stateFocusedId,
            commitTargetId: beforeRepeat.commitTargetId,
            hitIsTarget: beforeRepeat.hitIsTarget,
          }).toEqual({
            barPosition: "sticky",
            activeIsTarget: true,
            focusVisible: true,
            stateFocusedId: "lin-9",
            commitTargetId: "lin-9",
            hitIsTarget: true,
          });
          expect(beforeRepeat.scrollY).toBeGreaterThan(0);
          expect(beforeRepeat.remainingBelow).toBeGreaterThanOrEqual(20);
          expect(beforeRepeat.barTop).toBeLessThan(800);
          expect(beforeRepeat.ringExtent).toBeGreaterThan(0);
          expect(beforeRepeat.rowTop - beforeRepeat.ringExtent).toBeGreaterThanOrEqual(0);
          expect(beforeRepeat.rowBottom + beforeRepeat.ringExtent).toBeLessThanOrEqual(beforeRepeat.barTop);
          expect(beforeRepeat.marginOverflow).toBeGreaterThan(0);

          await page.mouse.click(beforeRepeat.cx, beforeRepeat.cy);
          const immediateRepeat = await readRepeatSnap();
          await waitRefusalSettled();
          const settledRepeat = await readRepeatSnap();
          for (const snap of [immediateRepeat, settledRepeat]) {
            expect([
              snap.scrollX, snap.scrollY, snap.rowTop, snap.rowBottom, snap.barTop,
              snap.activeIsTarget, snap.stateFocusedId, snap.commitTargetId,
              snap.focusCount, snap.pickCount, snap.ccPickCount,
            ]).toEqual([
              beforeRepeat.scrollX, beforeRepeat.scrollY, beforeRepeat.rowTop, beforeRepeat.rowBottom, beforeRepeat.barTop,
              true, "lin-9", "lin-9", beforeRepeat.focusCount, 0, 0,
            ]);
          }

          for (const offset of [-1, 8]) {
            await positionRow(offset);
            const obscured = await readRepeatSnap();
            expect(obscured.hitIsTarget).toBe(true);
            expect(obscured.rowBottom + beforeRepeat.ringExtent).toBeGreaterThan(obscured.barTop);
            await page.mouse.click(obscured.cx, obscured.cy);
            await waitRefusalSettled();
            const revealed = await readRepeatSnap();
            expect(revealed.scrollY).toBeGreaterThan(obscured.scrollY);
            expect(revealed.rowTop - beforeRepeat.ringExtent).toBeGreaterThanOrEqual(0);
            expect(revealed.rowBottom + beforeRepeat.ringExtent).toBeLessThanOrEqual(revealed.barTop);
            expect([revealed.activeIsTarget, revealed.stateFocusedId, revealed.pickCount, revealed.ccPickCount]).toEqual([
              true, "lin-9", 0, 0,
            ]);
          }

          for (const id of ["lin-8", "lin-9"]) {
            const target = await readRepeatSnap(id);
            expect(target.hitIsTarget).toBe(true);
            await page.mouse.click(target.cx, target.cy);
          }
          await positionRow(-2);
          const beforeMouseRepeat = await readRepeatSnap();
          expect({
            barPosition: beforeMouseRepeat.barPosition,
            activeIsTarget: beforeMouseRepeat.activeIsTarget,
            outlineStyle: beforeMouseRepeat.outlineStyle,
            focusVisible: beforeMouseRepeat.focusVisible,
            ringExtent: beforeMouseRepeat.ringExtent,
            stateFocusedId: beforeMouseRepeat.stateFocusedId,
            commitTargetId: beforeMouseRepeat.commitTargetId,
            hitIsTarget: beforeMouseRepeat.hitIsTarget,
          }).toEqual({
            barPosition: "sticky",
            activeIsTarget: true,
            outlineStyle: "none",
            focusVisible: false,
            ringExtent: 0,
            stateFocusedId: "lin-9",
            commitTargetId: "lin-9",
            hitIsTarget: true,
          });
          expect(beforeMouseRepeat.scrollY).toBeGreaterThan(0);
          expect(beforeMouseRepeat.remainingBelow).toBeGreaterThanOrEqual(20);
          expect(beforeMouseRepeat.barTop).toBeLessThan(800);
          expect(beforeMouseRepeat.rowTop).toBeGreaterThanOrEqual(0);
          expect(beforeMouseRepeat.rowBottom).toBeLessThanOrEqual(beforeMouseRepeat.barTop);
          expect(beforeMouseRepeat.rowBottom + beforeRepeat.ringExtent).toBeGreaterThan(beforeMouseRepeat.barTop);
          expect(beforeMouseRepeat.marginOverflow).toBeGreaterThan(0);

          await page.mouse.click(beforeMouseRepeat.cx, beforeMouseRepeat.cy);
          const immediateMouseRepeat = await readRepeatSnap();
          await waitRefusalSettled();
          const settledMouseRepeat = await readRepeatSnap();
          for (const snap of [immediateMouseRepeat, settledMouseRepeat]) {
            expect([
              snap.scrollX, snap.scrollY, snap.rowTop, snap.rowBottom, snap.barTop,
              snap.activeIsTarget, snap.outlineStyle, snap.focusVisible, snap.stateFocusedId, snap.commitTargetId,
              snap.focusCount, snap.pickCount, snap.ccPickCount,
            ]).toEqual([
              beforeMouseRepeat.scrollX, beforeMouseRepeat.scrollY, beforeMouseRepeat.rowTop, beforeMouseRepeat.rowBottom, beforeMouseRepeat.barTop,
              true, "none", false, "lin-9", "lin-9",
              beforeMouseRepeat.focusCount, 0, 0,
            ]);
          }
        } finally {
          await page.evaluate(() => {
            const win = window as unknown as RepeatClickWin;
            const st = win.__apRepeatClick;
            if (st) {
              st.handle.destroy();
              st.wrap.remove();
              const mainHost = document.getElementById("host");
              if (mainHost) mainHost.hidden = st.prevHostHidden;
              delete win.__apRepeatClick;
            }
          });
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop();
      }
    },
    30_000,
  );
});
