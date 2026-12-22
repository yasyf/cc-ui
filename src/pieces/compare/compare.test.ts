import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Browser } from "playwright-core";
import { getBrowser } from "../../../test/browser.ts";
import {
  createState,
  getActiveDifferences,
  narrow,
  reduceState,
  resolveComparison,
  validate,
  type CompareSpec,
} from "./compare.js";
import { GALLERY_CASES } from "./gallery-data.js";

const MIGRATION = GALLERY_CASES.find((c) => c.id === "migration")!.spec as CompareSpec;
const FRESHNESS = GALLERY_CASES.find((c) => c.id === "freshness")!.spec as CompareSpec;
const FLEET = GALLERY_CASES.find((c) => c.id === "fleet")!.spec as CompareSpec;

describe("compare spec validation", () => {
  test("accepts all three invented gallery specs", () => {
    for (const item of GALLERY_CASES) {
      expect(validate(item.spec)).toEqual([]);
    }
  });

  test("rejects missing recommendation, duplicate option ids, and invalid when references", () => {
    const bad = structuredClone(FLEET);
    bad.recommendedId = "does-not-exist";
    bad.options.push({ ...bad.options[0]! });
    bad.differences.push({
      id: "broken-branch",
      label: "Broken",
      when: { billing: "no-such-value", unknown: "x" },
      values: [{ value: "a", label: "A" }],
    });
    const problems = validate(bad);
    expect(problems.some((p) => p.includes('recommendedId "does-not-exist"'))).toBe(true);
    expect(problems.some((p) => p.includes("duplicate option id"))).toBe(true);
    expect(problems.some((p) => p.includes('unknown value "no-such-value"'))).toBe(true);
    expect(problems.some((p) => p.includes('unknown difference "unknown"'))).toBe(true);
  });
});

describe("narrowing by deciding differences", () => {
  test("reveals conditional follow-up differences, prunes stale child selections, and keeps sibling branch counts accurate", () => {
    let state = createState(MIGRATION);
    expect(getActiveDifferences(MIGRATION, state.selected).map((d) => d.id)).toEqual(["lookup"]);

    state = reduceState(MIGRATION, state, { type: "select-difference", id: "lookup", value: "header" });
    expect(getActiveDifferences(MIGRATION, state.selected).map((d) => d.id)).toEqual(["lookup", "pause"]);

    state = reduceState(MIGRATION, state, { type: "select-difference", id: "pause", value: "none" });
    expect(getActiveDifferences(MIGRATION, state.selected).map((d) => d.id)).toEqual(["lookup", "pause", "dormant"]);

    const narDeep = narrow(MIGRATION, state);
    expect(narDeep.matched.map((o) => o.id)).toEqual(["dual-write-cutover", "dual-write-on-login"]);
    const lookupDiff = narDeep.activeDifferences.find((d) => d.id === "lookup")!;
    expect(lookupDiff.valueCounts).toEqual({ header: 5, watermark: 1, miss: 1, "entry-tag": 4 });

    state = reduceState(MIGRATION, state, { type: "select-difference", id: "lookup", value: "entry-tag" });
    expect(state.selected).toEqual({ lookup: "entry-tag" });
    expect(getActiveDifferences(MIGRATION, state.selected).map((d) => d.id)).toEqual(["lookup", "copier"]);
    expect(narrow(MIGRATION, state).matched.map((o) => o.id)).toEqual([
      "retag-entries",
      "compaction-only",
      "fork-tenant-ids",
      "copy-on-first-invoice",
    ]);

    state = reduceState(MIGRATION, state, { type: "select-difference", id: "copier", value: "invoice-open" });
    expect(state.comparedId).toBe("copy-on-first-invoice");

    state = reduceState(MIGRATION, state, { type: "pop-difference" });
    expect(state.selected).toEqual({ lookup: "entry-tag" });
    expect(state.order).toEqual(["lookup"]);
  });

  test("handles clear-difference pruning, toggle-excluded, step wrapping, and reset preserving differencesOnly", () => {
    let state = createState(MIGRATION);
    state = reduceState(MIGRATION, state, { type: "select-difference", id: "lookup", value: "header" });
    state = reduceState(MIGRATION, state, { type: "select-difference", id: "pause", value: "none" });
    expect(state.selected).toEqual({ lookup: "header", pause: "none" });

    // Clearing an unselected difference is a no-op
    const unchanged = reduceState(MIGRATION, state, { type: "clear-difference", id: "copier" });
    expect(unchanged.selected).toEqual({ lookup: "header", pause: "none" });

    // Clearing parent lookup also prunes dependent child pause
    state = reduceState(MIGRATION, state, { type: "clear-difference", id: "lookup" });
    expect(state.selected).toEqual({});
    expect(state.order).toEqual([]);

    // Step advances forward and wraps backward across matched alternatives
    let fleet = createState(FLEET);
    expect(fleet.comparedId).toBe("pure-on-demand");
    fleet = reduceState(FLEET, fleet, { type: "step", delta: 1 });
    expect(fleet.comparedId).toBe("fixed-dedicated-rack");
    fleet = reduceState(FLEET, fleet, { type: "step", delta: -1 });
    expect(fleet.comparedId).toBe("pure-on-demand");
    fleet = reduceState(FLEET, fleet, { type: "step", delta: -1 });
    expect(fleet.comparedId).toBe("developer-laptop-remote");

    // Toggle excluded and reset clearing filters/query/showExcluded while keeping differencesOnly
    fleet = reduceState(FLEET, fleet, { type: "select-difference", id: "billing", value: "flat" });
    fleet = reduceState(FLEET, fleet, { type: "set-query", query: "rack" });
    fleet = reduceState(FLEET, fleet, { type: "toggle-differences-only" });
    fleet = reduceState(FLEET, fleet, { type: "toggle-excluded" });
    expect(fleet.showExcluded).toBe(true);
    expect(fleet.differencesOnly).toBe(true);

    const toggledBack = reduceState(FLEET, fleet, { type: "toggle-excluded" });
    expect(toggledBack.showExcluded).toBe(false);

    const afterReset = reduceState(FLEET, fleet, { type: "reset" });
    expect(afterReset.selected).toEqual({});
    expect(afterReset.order).toEqual([]);
    expect(afterReset.query).toBe("");
    expect(afterReset.showExcluded).toBe(false);
    expect(afterReset.differencesOnly).toBe(true);
    expect(afterReset.comparedId).toBe("pure-on-demand");
  });

  test("computes cross-faceted counts across flat axes and reports zero-match exclusions without losing options", () => {
    let state = createState(FRESHNESS);
    state = reduceState(FRESHNESS, state, { type: "select-difference", id: "ageCheck", value: "probe" });
    const nar1 = narrow(FRESHNESS, state);
    expect(nar1.matched.map((o) => o.id)).toEqual([
      "probe-forward-stale",
      "probe-forward-reject",
      "probe-reject-immediate",
    ]);
    const dropDiff = nar1.activeDifferences.find((d) => d.id === "onLinkDrop")!;
    expect(dropDiff.valueCounts).toEqual({ "serve-cache": 1, reject: 2, other: 0 });

    state = reduceState(FRESHNESS, state, { type: "select-difference", id: "onLinkDrop", value: "other" });
    const empty = narrow(FRESHNESS, state);
    expect(empty.matched).toEqual([]);
    expect(empty.excluded).toHaveLength(10);
    const probeRec = empty.excluded.find((e) => e.option.id === "probe-forward-stale")!;
    expect(probeRec.failedDifferences).toEqual(["onLinkDrop"]);
  });
});

describe("pinned recommendation and side-by-side consequence comparison", () => {
  test("keeps the recommendation pinned when comparing late or narrowed-out alternatives and computes exact parting rows", () => {
    let state = createState(MIGRATION);
    state = reduceState(MIGRATION, state, { type: "select-difference", id: "lookup", value: "entry-tag" });
    state = reduceState(MIGRATION, state, { type: "compare", optionId: "copy-on-first-invoice" });

    const res = resolveComparison(MIGRATION, state);
    expect(res.pinned.id).toBe("dual-write-cutover");
    expect(res.compared.id).toBe("copy-on-first-invoice");
    expect(res.narrow.pinnedMatched).toBe(false);
    expect(res.narrow.pinnedExclusion?.failedDifferences).toEqual(["lookup"]);
    expect(res.comparedIsExcluded).toBe(false);
    expect(res.partCount).toBe(5);
    expect(res.firstParting?.id).toBe("write");

    state = reduceState(MIGRATION, state, { type: "compare", optionId: "maintenance-window-export" });
    const lateExcluded = resolveComparison(MIGRATION, state);
    expect(lateExcluded.pinned.id).toBe("dual-write-cutover");
    expect(lateExcluded.compared.id).toBe("maintenance-window-export");
    expect(lateExcluded.comparedIsExcluded).toBe(true);
    expect(lateExcluded.rows.find((r) => r.id === "audit")?.differs).toBe(false);
    expect(lateExcluded.partCount).toBe(4);

    const diffOnlyState = reduceState(MIGRATION, state, { type: "toggle-differences-only" });
    const diffOnlyRes = resolveComparison(MIGRATION, diffOnlyState);
    expect(diffOnlyRes.visibleRows).toHaveLength(4);
    expect(diffOnlyRes.visibleRows.every((r) => r.differs)).toBe(true);
  });

  test("falls back to showing all rows when comparing the pinned option against itself", () => {
    let state = createState(FLEET, { differencesOnly: true });
    state = reduceState(FLEET, state, { type: "compare", optionId: FLEET.recommendedId });
    const res = resolveComparison(FLEET, state);
    expect(res.sameAsPinned).toBe(true);
    expect(res.partCount).toBe(0);
    expect(res.visibleRows).toHaveLength(FLEET.consequences.length);
  });
});

function startRepoServer(inlineRoutes?: Record<string, string>) {
  const root = resolve(import.meta.dir, "..", "..", "..");
  const mime: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
  };
  return Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req) {
      const pathname = new URL(req.url).pathname;
      const inlineHtml = inlineRoutes?.[pathname];
      if (inlineHtml !== undefined) {
        return new Response(inlineHtml, { headers: { "content-type": "text/html; charset=utf-8" } });
      }
      const rel = pathname.endsWith("/") ? `${pathname.slice(1)}index.html` : pathname.replace(/^\/+/, "");
      const file = join(root, rel);
      if (!existsSync(file)) return new Response("Not Found", { status: 404 });
      return new Response(Bun.file(file), {
        headers: { "content-type": mime[extname(file)] ?? "application/octet-stream" },
      });
    },
  });
}

describe("gallery browser verification and eleven-option digit regression", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await getBrowser();
  }, 45_000);

  test(
    "eleven-option fixture ignores 10 and 11 typed one digit at a time, shows no numeric hints, and compares late options 10 and 11 deliberately",
    async () => {
      const server = startRepoServer();
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      try {
        await page.goto(`http://127.0.0.1:${server.port}/src/pieces/compare/index.html#case=migration`, {
          waitUntil: "load",
        });
        await page.waitForFunction(() => document.documentElement.dataset.compareGalleryState === "ready");

        const initial = await page.evaluate(() => {
          const stage = document.getElementById("piece-stage")!;
          const shadow = stage.shadowRoot!;
          (window as unknown as { __answerEvents: unknown[] }).__answerEvents = [];
          for (const evt of ["cc-answer", "cc-answers", "answer", "pick"]) {
            window.addEventListener(evt, (e) => {
              (window as unknown as { __answerEvents: unknown[] }).__answerEvents.push(e.type);
            });
          }
          const options = Array.from(shadow.querySelectorAll<HTMLButtonElement>("[data-compare-option]"));
          const hasNumericHints = Boolean(
            shadow.querySelector("[data-key-idx], kbd") ||
              options.some((btn) => /^\s*\d+[\s.):-]/.test(btn.textContent ?? "")),
          );
          const root = shadow.querySelector<HTMLElement>("[data-compare-root]")!;
          return {
            optionCount: options.length,
            hasNumericHints,
            pinnedId: root.dataset.pinnedId,
            comparedId: root.dataset.comparedId,
            storageCount: localStorage.length + sessionStorage.length,
          };
        });

        expect(initial.optionCount).toBe(11);
        expect(initial.hasNumericHints).toBe(false);
        expect(initial.pinnedId).toBe("dual-write-cutover");
        expect(initial.comparedId).toBe("ledger-watermark");
        expect(initial.storageCount).toBe(0);

        for (const digit of ["1", "0", "1", "1"]) {
          await page.keyboard.press(digit);
          const afterDigit = await page.evaluate(() => {
            const shadow = document.getElementById("piece-stage")!.shadowRoot!;
            const root = shadow.querySelector<HTMLElement>("[data-compare-root]")!;
            return {
              comparedId: root.dataset.comparedId,
              comparedTitle: shadow.querySelector('[data-side="compared"] .cmp-side-title')?.textContent,
              answerEvents: (window as unknown as { __answerEvents: unknown[] }).__answerEvents.length,
              storageCount: localStorage.length + sessionStorage.length,
            };
          });
          expect(afterDigit.answerEvents).toBe(0);
          expect(afterDigit.storageCount).toBe(0);
          expect(afterDigit.comparedId).toBe("ledger-watermark");
          expect(afterDigit.comparedId).not.toBe("dual-write-cutover");
        }

        const readComparedState = () =>
          page.evaluate(() => {
            const stage = document.getElementById("piece-stage")!;
            const shadow = stage.shadowRoot!;
            const root = shadow.querySelector<HTMLElement>("[data-compare-root]")!;
            const titleEl = shadow.querySelector<HTMLElement>('[data-side="compared"] .cmp-side-title');
            const rect = titleEl?.getBoundingClientRect();
            const search = shadow.querySelector<HTMLInputElement>("[data-compare-search]");
            return {
              pinnedId: root.dataset.pinnedId,
              comparedId: root.dataset.comparedId,
              comparedTitle: titleEl?.textContent,
              comparedTitleVisible: Boolean(
                titleEl &&
                  rect &&
                  rect.width > 0 &&
                  rect.height > 0 &&
                  getComputedStyle(titleEl).visibility !== "hidden",
              ),
              searchFocused: Boolean(search && document.activeElement === stage && shadow.activeElement === search),
              searchValue: search?.value ?? "",
              optionIds: Array.from(
                shadow.querySelectorAll<HTMLButtonElement>("[data-compare-option]"),
                (btn) => btn.dataset.compareOption ?? "",
              ),
              alternativeIds: Array.from(
                shadow.querySelectorAll<HTMLButtonElement>(".cmp-rail > .cmp-opt-list [data-compare-option]"),
                (btn) => btn.dataset.compareOption ?? "",
              ),
              answerEvents: (window as unknown as { __answerEvents: unknown[] }).__answerEvents.length,
              storageCount: localStorage.length + sessionStorage.length,
            };
          });

        // Deliberately choose late option 10 by pointer click
        await page.evaluate(() => {
          const shadow = document.getElementById("piece-stage")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>('[data-compare-option="copy-on-first-invoice"]')!.click();
        });
        const afterOpt10 = await readComparedState();
        expect(afterOpt10.pinnedId).toBe("dual-write-cutover");
        expect(afterOpt10.comparedId).toBe("copy-on-first-invoice");
        expect(afterOpt10.comparedTitle).toBe("Copy on first invoice open");
        expect(afterOpt10.answerEvents).toBe(0);

        // Deliberately choose late option 11 by keyboard (ArrowDown from option 10)
        await page.keyboard.press("ArrowDown");
        const afterOpt11 = await readComparedState();
        expect(afterOpt11.pinnedId).toBe("dual-write-cutover");
        expect(afterOpt11.comparedId).toBe("maintenance-window-export");
        expect(afterOpt11.comparedTitle).toBe("Offline export in Sunday window");
        expect(afterOpt11.answerEvents).toBe(0);

        // Step back to late option 10 by keyboard (ArrowUp from option 11)
        await page.keyboard.press("ArrowUp");
        const afterStepBack = await readComparedState();
        expect(afterStepBack.pinnedId).toBe("dual-write-cutover");
        expect(afterStepBack.comparedId).toBe("copy-on-first-invoice");
        expect(afterStepBack.comparedTitle).toBe("Copy on first invoice open");
        expect(afterStepBack.comparedTitleVisible).toBe(true);
        expect(afterStepBack.answerEvents).toBe(0);

        // Focus search with /, filter by a distinctive option title fragment, and restore with Escape
        const allOptionIds = MIGRATION.options.map((o) => o.id);
        const allAlternativeIds = allOptionIds.filter((id) => id !== "dual-write-cutover");

        await page.keyboard.press("/");
        const afterSlash = await readComparedState();
        expect(afterSlash.searchFocused).toBe(true);
        expect(afterSlash.searchValue).toBe("");
        expect(afterSlash.optionIds).toEqual(allOptionIds);

        await page.keyboard.type("annual close");
        const afterSearch = await readComparedState();
        expect(afterSearch.searchFocused).toBe(true);
        expect(afterSearch.searchValue).toBe("annual close");
        expect(afterSearch.alternativeIds).toEqual(["compaction-only"]);
        expect(afterSearch.optionIds).toEqual(["dual-write-cutover", "compaction-only"]);
        expect(afterSearch.pinnedId).toBe("dual-write-cutover");
        expect(afterSearch.comparedId).toBe("compaction-only");
        expect(afterSearch.comparedTitle).toBe("Never drain; wait for annual close");
        expect(afterSearch.answerEvents).toBe(0);
        expect(afterSearch.storageCount).toBe(0);

        await page.keyboard.press("Escape");
        const afterEscape = await readComparedState();
        expect(afterEscape.searchFocused).toBe(true);
        expect(afterEscape.searchValue).toBe("");
        expect(afterEscape.alternativeIds).toEqual(allAlternativeIds);
        expect(afterEscape.optionIds).toEqual(allOptionIds);
        expect(afterEscape.pinnedId).toBe("dual-write-cutover");
        expect(afterEscape.answerEvents).toBe(0);
        expect(afterEscape.storageCount).toBe(0);

        await page.keyboard.press("Escape");
        const afterSecondEscape = await readComparedState();
        expect(afterSecondEscape.searchFocused).toBe(false);
        expect(afterSecondEscape.searchValue).toBe("");
        expect(afterSecondEscape.alternativeIds).toEqual(allAlternativeIds);
        expect(afterSecondEscape.optionIds).toEqual(allOptionIds);
        expect(afterSecondEscape.pinnedId).toBe("dual-write-cutover");
        expect(afterSecondEscape.answerEvents).toBe(0);
        expect(afterSecondEscape.storageCount).toBe(0);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    30_000,
  );

  test(
    "gallery renders three distinct invented decisions cleanly with zero overflow at 390x844, 1024x768, and 1440x900",
    async () => {
      const server = startRepoServer();
      const viewports = [
        { width: 390, height: 844 },
        { width: 1024, height: 768 },
        { width: 1440, height: 900 },
      ];

      try {
        for (const vp of viewports) {
          const context = await browser.newContext({ viewport: vp });
          const page = await context.newPage();
          const errors: string[] = [];
          page.on("pageerror", (err) => errors.push(err.message));
          page.on("console", (msg) => {
            if (msg.type() === "error") errors.push(msg.text());
          });

          await page.goto(`http://127.0.0.1:${server.port}/src/pieces/compare/index.html`, { waitUntil: "load" });
          await page.waitForFunction(() => document.documentElement.dataset.compareGalleryState === "ready");

          const seenSnapshots = new Set<string>();
          for (const caseId of ["migration", "freshness", "fleet"]) {
            await page.click(`[data-case-id="${caseId}"]`);
            const snap = await page.evaluate(() => {
              const stage = document.getElementById("piece-stage")!;
              const shadow = stage.shadowRoot!;
              const title = shadow.querySelector(".cmp-title")?.textContent ?? "";
              const pinnedTitle = shadow.querySelector('[data-side="pinned"] .cmp-side-title')?.textContent ?? "";
              const comparedTitle = shadow.querySelector('[data-side="compared"] .cmp-side-title')?.textContent ?? "";
              const optionCount = shadow.querySelectorAll("[data-compare-option]").length;
              const rows = shadow.querySelectorAll("[data-consequence-id]").length;
              const minTouchHeight = Math.min(
                ...Array.from(shadow.querySelectorAll<HTMLElement>(".cmp-chip, .cmp-opt, .cmp-btn")).map(
                  (el) => el.getBoundingClientRect().height,
                ),
              );
              return {
                title,
                pinnedTitle,
                comparedTitle,
                optionCount,
                rows,
                minTouchHeight,
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
              };
            });

            expect(snap.scrollWidth).toBeLessThanOrEqual(snap.innerWidth + 1);
            if (vp.width === 390) {
              expect(snap.minTouchHeight).toBeGreaterThanOrEqual(44);
            }
            seenSnapshots.add(`${snap.title}|${snap.optionCount}|${snap.pinnedTitle}|${snap.comparedTitle}`);

            // Exercise the d differences-only shortcut on migration (fleet differs on all 4 rows)
            if (caseId === "migration") {
              const readComparisonRows = () =>
                page.evaluate(() => {
                  const shadow = document.getElementById("piece-stage")!.shadowRoot!;
                  const rowEls = Array.from(shadow.querySelectorAll<HTMLElement>("[data-consequence-id]"));
                  const visibleRowIds = rowEls
                    .filter((el) => {
                      const rect = el.getBoundingClientRect();
                      return rect.width > 0 && rect.height > 0;
                    })
                    .map((el) => el.dataset.consequenceId ?? "");
                  const minTouchHeight = Math.min(
                    ...Array.from(shadow.querySelectorAll<HTMLElement>(".cmp-chip, .cmp-opt, .cmp-btn")).map(
                      (el) => el.getBoundingClientRect().height,
                    ),
                  );
                  return {
                    rowIds: rowEls.map((el) => el.dataset.consequenceId ?? ""),
                    visibleRowIds,
                    differsFlags: rowEls.map((el) => el.dataset.differs ?? ""),
                    allPressed: shadow
                      .querySelector<HTMLButtonElement>('[data-compare-action="set-diff-only"][data-val="0"]')
                      ?.getAttribute("aria-pressed"),
                    diffOnlyPressed: shadow
                      .querySelector<HTMLButtonElement>('[data-compare-action="set-diff-only"][data-val="1"]')
                      ?.getAttribute("aria-pressed"),
                    minTouchHeight,
                    scrollWidth: document.documentElement.scrollWidth,
                    innerWidth: window.innerWidth,
                  };
                });
              const focusComparedOption = () =>
                page.evaluate(() => {
                  const stage = document.getElementById("piece-stage")!;
                  const shadow = stage.shadowRoot!;
                  const opt = shadow.querySelector<HTMLButtonElement>('[data-compare-option="ledger-watermark"]')!;
                  opt.focus();
                  return document.activeElement === stage && shadow.activeElement === opt;
                });

              const beforeDiffKey = await readComparisonRows();
              expect(beforeDiffKey.rowIds).toEqual(["write", "read", "dormant", "retire", "audit"]);
              expect(beforeDiffKey.visibleRowIds).toEqual(["write", "read", "dormant", "retire", "audit"]);
              expect(beforeDiffKey.differsFlags).toEqual(["true", "true", "false", "false", "true"]);
              expect(beforeDiffKey.allPressed).toBe("true");
              expect(beforeDiffKey.diffOnlyPressed).toBe("false");

              expect(await focusComparedOption()).toBe(true);
              await page.keyboard.press("d");

              const afterDiffKey = await readComparisonRows();
              expect(afterDiffKey.rowIds).toEqual(["write", "read", "audit"]);
              expect(afterDiffKey.visibleRowIds).toEqual(["write", "read", "audit"]);
              expect(afterDiffKey.differsFlags).toEqual(["true", "true", "true"]);
              expect(afterDiffKey.allPressed).toBe("false");
              expect(afterDiffKey.diffOnlyPressed).toBe("true");
              expect(afterDiffKey.scrollWidth).toBeLessThanOrEqual(afterDiffKey.innerWidth + 1);
              if (vp.width === 390) {
                expect(afterDiffKey.minTouchHeight).toBeGreaterThanOrEqual(44);
              }

              expect(await focusComparedOption()).toBe(true);
              await page.keyboard.press("d");

              const afterRestoreDiffKey = await readComparisonRows();
              expect(afterRestoreDiffKey.rowIds).toEqual(["write", "read", "dormant", "retire", "audit"]);
              expect(afterRestoreDiffKey.visibleRowIds).toEqual(["write", "read", "dormant", "retire", "audit"]);
              expect(afterRestoreDiffKey.differsFlags).toEqual(["true", "true", "false", "false", "true"]);
              expect(afterRestoreDiffKey.allPressed).toBe("true");
              expect(afterRestoreDiffKey.diffOnlyPressed).toBe("false");
              expect(afterRestoreDiffKey.scrollWidth).toBeLessThanOrEqual(afterRestoreDiffKey.innerWidth + 1);
              if (vp.width === 390) {
                expect(afterRestoreDiffKey.minTouchHeight).toBeGreaterThanOrEqual(44);
              }
            }
          }

          expect(seenSnapshots.size).toBe(3);

          // Exercise horizontal keyboard focus across billing chips without applying a filter
          const fleetOptionIds = FLEET.options.map((o) => o.id);
          const fleetAlternativeIds = fleetOptionIds.filter((id) => id !== "reserved-plus-spot");
          const readChipFocusState = () =>
            page.evaluate(() => {
              const stage = document.getElementById("piece-stage")!;
              const shadow = stage.shadowRoot!;
              const root = shadow.querySelector<HTMLElement>("[data-compare-root]")!;
              const active = document.activeElement === stage ? shadow.activeElement : null;
              return {
                focusedDiffId: active?.getAttribute("data-diff-id") ?? null,
                focusedDiffVal: active?.getAttribute("data-diff-val") ?? null,
                pressedDiffs: Array.from(
                  shadow.querySelectorAll<HTMLButtonElement>('[data-diff-id][aria-pressed="true"]'),
                  (btn) => `${btn.dataset.diffId ?? ""}:${btn.dataset.diffVal ?? ""}`,
                ),
                crumbCount: shadow.querySelectorAll("[data-clear-diff]").length,
                pinnedId: root.dataset.pinnedId ?? "",
                comparedId: root.dataset.comparedId ?? "",
                optionIds: Array.from(
                  shadow.querySelectorAll<HTMLButtonElement>("[data-compare-option]"),
                  (btn) => btn.dataset.compareOption ?? "",
                ),
                alternativeIds: Array.from(
                  shadow.querySelectorAll<HTMLButtonElement>(".cmp-rail > .cmp-opt-list [data-compare-option]"),
                  (btn) => btn.dataset.compareOption ?? "",
                ),
              };
            });
          const expectedChipState = (focusedDiffVal: string) => ({
            focusedDiffId: "billing",
            focusedDiffVal,
            pressedDiffs: ["billing:", "burst:"],
            crumbCount: 0,
            pinnedId: "reserved-plus-spot",
            comparedId: "pure-on-demand",
            optionIds: fleetOptionIds,
            alternativeIds: fleetAlternativeIds,
          });

          await page.evaluate(() => {
            const shadow = document.getElementById("piece-stage")!.shadowRoot!;
            shadow.querySelector<HTMLButtonElement>('[data-diff-id="billing"][data-diff-val="hybrid"]')!.focus();
          });
          expect(await readChipFocusState()).toEqual(expectedChipState("hybrid"));

          await page.keyboard.press("ArrowRight");
          expect(await readChipFocusState()).toEqual(expectedChipState("per-minute"));

          await page.keyboard.press("ArrowLeft");
          expect(await readChipFocusState()).toEqual(expectedChipState("hybrid"));

          // Exercise narrowing + Backspace undo on fleet
          await page.evaluate(() => {
            const shadow = document.getElementById("piece-stage")!.shadowRoot!;
            shadow.querySelector<HTMLButtonElement>('[data-diff-id="billing"][data-diff-val="flat"]')!.click();
          });
          const narrowedCount = await page.evaluate(() => {
            const shadow = document.getElementById("piece-stage")!.shadowRoot!;
            return shadow.querySelectorAll(".cmp-rail > .cmp-opt-list [data-compare-option]").length;
          });
          expect(narrowedCount).toBe(3);

          await page.keyboard.press("Backspace");
          const restoredCount = await page.evaluate(() => {
            const shadow = document.getElementById("piece-stage")!.shadowRoot!;
            return shadow.querySelectorAll(".cmp-rail > .cmp-opt-list [data-compare-option]").length;
          });
          expect(restoredCount).toBe(5);
          expect(errors).toEqual([]);
          await context.close();
        }
      } finally {
        server.stop(true);
      }
    },
    45_000,
  );

  test(
    "mounted compare supports prev/next, clear-difference, toggle-excluded, reset, setState, update, callbacks, renderVisual, and globalKeys",
    async () => {
      const harnessHtml = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<link rel="icon" href="data:," />
</head><body>
<button id="outside-btn" type="button">Outside control</button>
<div id="host"></div>
<script type="module">
import { mount } from "/src/pieces/compare/compare.js";
import { GALLERY_CASES } from "/src/pieces/compare/gallery-data.js";

const specs = Object.fromEntries(GALLERY_CASES.map((c) => [c.id, c.spec]));
const host = document.getElementById("host");
let activeHandle = null;

window.__cmpTest = {
  specs,
  mountSpec(specId, globalKeys) {
    if (activeHandle) activeHandle.destroy();
    const stateEvents = [];
    const compareEvents = [];
    const visualCalls = [];
    activeHandle = mount(host, specs[specId], {
      globalKeys: Boolean(globalKeys),
      renderVisual(option, container, role) {
        visualCalls.push({ role, id: option.id });
        const tag = document.createElement("span");
        tag.dataset.visualTag = role + ":" + option.id;
        tag.textContent = role + ":" + option.label;
        container.replaceChildren(tag);
      },
      onStateChange(state) {
        stateEvents.push({
          comparedId: state.comparedId,
          selected: { ...state.selected },
          query: state.query,
          differencesOnly: state.differencesOnly,
          showExcluded: state.showExcluded,
        });
      },
      onCompare(result) {
        compareEvents.push({
          pinnedId: result.pinned.id,
          comparedId: result.compared.id,
          visibleRows: result.visibleRows.length,
        });
      },
    });
    window.__cmpTest.handle = activeHandle;
    window.__cmpTest.stateEvents = stateEvents;
    window.__cmpTest.compareEvents = compareEvents;
    window.__cmpTest.visualCalls = visualCalls;
  },
};
window.__cmpTest.mountSpec("fleet", false);
document.documentElement.dataset.ready = "1";
</script></body></html>`;

      const server = startRepoServer({ "/__compare-behaviors.html": harnessHtml });
      const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });

      const readDom = () =>
        page.evaluate(() => {
          const shadow = document.getElementById("host")!.shadowRoot!;
          const root = shadow.querySelector<HTMLElement>("[data-compare-root]");
          const excludedToggle = shadow.querySelector<HTMLButtonElement>('[data-compare-action="toggle-excluded"]');
          const api = (window as unknown as {
            __cmpTest: {
              handle: { problems: string[]; getState: () => Record<string, unknown>; getResult: () => { pinned: { id: string }; compared: { id: string } } | null };
              stateEvents: Array<Record<string, unknown>>;
              compareEvents: Array<Record<string, unknown>>;
              visualCalls: Array<{ role: string; id: string }>;
            };
          }).__cmpTest;
          return {
            title: shadow.querySelector(".cmp-title")?.textContent ?? "",
            pinnedId: root?.dataset.pinnedId ?? null,
            comparedId: root?.dataset.comparedId ?? null,
            pinnedVisual: shadow.querySelector('[data-visual-slot="pinned"] [data-visual-tag]')?.getAttribute("data-visual-tag") ?? null,
            comparedVisual: shadow.querySelector('[data-visual-slot="compared"] [data-visual-tag]')?.getAttribute("data-visual-tag") ?? null,
            matchedAlts: Array.from(
              shadow.querySelectorAll<HTMLButtonElement>(".cmp-rail > .cmp-opt-list [data-compare-option]"),
              (b) => b.dataset.compareOption ?? "",
            ),
            excludedExpanded: excludedToggle?.getAttribute("aria-expanded") ?? null,
            excludedItems: Array.from(
              shadow.querySelectorAll<HTMLButtonElement>(".cmp-excluded-box .cmp-opt-list [data-compare-option]"),
              (b) => b.dataset.compareOption ?? "",
            ),
            crumbs: Array.from(shadow.querySelectorAll<HTMLButtonElement>("[data-clear-diff]"), (b) => b.dataset.clearDiff ?? ""),
            hasReset: Boolean(shadow.querySelector('[data-compare-action="reset"]')),
            problemsText: shadow.querySelector(".cmp-problems")?.textContent ?? null,
            problems: api.handle.problems,
            hasResult: api.handle.getResult() !== null,
            stateCount: api.stateEvents.length,
            compareCount: api.compareEvents.length,
            lastStateEvent: api.stateEvents[api.stateEvents.length - 1] ?? null,
            lastCompareEvent: api.compareEvents[api.compareEvents.length - 1] ?? null,
            visualCallCount: api.visualCalls.length,
          };
        });

      try {
        await page.goto(`http://127.0.0.1:${server.port}/__compare-behaviors.html`, { waitUntil: "load" });
        await page.waitForFunction(() => document.documentElement.dataset.ready === "1");

        // Initial render calls renderVisual for both slots and does not fire change callbacks
        const initial = await readDom();
        expect(initial.pinnedId).toBe("reserved-plus-spot");
        expect(initial.comparedId).toBe("pure-on-demand");
        expect(initial.pinnedVisual).toBe("pinned:reserved-plus-spot");
        expect(initial.comparedVisual).toBe("compared:pure-on-demand");
        expect(initial.visualCallCount).toBe(2);
        expect(initial.stateCount).toBe(0);
        expect(initial.compareCount).toBe(0);

        // Prev / Next buttons advance and wrap alternatives, updating renderVisual and callbacks
        await page.evaluate(() => {
          document.getElementById("host")!.shadowRoot!.querySelector<HTMLButtonElement>('[data-compare-action="step-next"]')!.click();
        });
        const afterNext = await readDom();
        expect(afterNext.comparedId).toBe("fixed-dedicated-rack");
        expect(afterNext.comparedVisual).toBe("compared:fixed-dedicated-rack");
        expect(afterNext.stateCount).toBe(1);
        expect(afterNext.compareCount).toBe(1);
        expect(afterNext.lastCompareEvent).toMatchObject({
          pinnedId: "reserved-plus-spot",
          comparedId: "fixed-dedicated-rack",
        });

        await page.evaluate(() => {
          const shadow = document.getElementById("host")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>('[data-compare-action="step-prev"]')!.click();
          shadow.querySelector<HTMLButtonElement>('[data-compare-action="step-prev"]')!.click();
        });
        const afterWrapPrev = await readDom();
        expect(afterWrapPrev.comparedId).toBe("developer-laptop-remote");
        expect(afterWrapPrev.comparedVisual).toBe("compared:developer-laptop-remote");
        expect(afterWrapPrev.stateCount).toBe(3);
        expect(afterWrapPrev.compareCount).toBe(3);

        // Narrow by billing=flat, expand/collapse excluded alternatives, then clear via crumb
        await page.evaluate(() => {
          document
            .getElementById("host")!
            .shadowRoot!.querySelector<HTMLButtonElement>('[data-diff-id="billing"][data-diff-val="flat"]')!
            .click();
        });
        const narrowed = await readDom();
        expect(narrowed.matchedAlts).toEqual(["fixed-dedicated-rack", "hosted-tier-pro", "developer-laptop-remote"]);
        expect(narrowed.crumbs).toEqual(["billing"]);
        expect(narrowed.excludedExpanded).toBe("false");
        expect(narrowed.excludedItems).toEqual([]);
        expect(narrowed.hasReset).toBe(true);

        await page.evaluate(() => {
          document
            .getElementById("host")!
            .shadowRoot!.querySelector<HTMLButtonElement>('[data-compare-action="toggle-excluded"]')!
            .click();
        });
        const expandedExcluded = await readDom();
        expect(expandedExcluded.excludedExpanded).toBe("true");
        expect(expandedExcluded.excludedItems).toEqual(["pure-on-demand", "nightly-queue-cap"]);

        await page.evaluate(() => {
          document.getElementById("host")!.shadowRoot!.querySelector<HTMLButtonElement>('[data-clear-diff="billing"]')!.click();
        });
        const afterClear = await readDom();
        expect(afterClear.crumbs).toEqual([]);
        expect(afterClear.matchedAlts).toHaveLength(5);
        expect(afterClear.excludedExpanded).toBeNull();

        // Filter + setState + Reset button clears filter/query/excluded while preserving differencesOnly
        await page.evaluate(() => {
          const shadow = document.getElementById("host")!.shadowRoot!;
          shadow.querySelector<HTMLButtonElement>('[data-diff-id="billing"][data-diff-val="flat"]')!.click();
          const api = (window as unknown as {
            __cmpTest: { handle: { setState: (patch: Record<string, unknown>) => void } };
          }).__cmpTest;
          api.handle.setState({ query: "rack", differencesOnly: true, showExcluded: true });
        });
        const beforeReset = await readDom();
        expect(beforeReset.matchedAlts).toEqual(["fixed-dedicated-rack"]);
        expect(beforeReset.excludedExpanded).toBe("true");
        expect(beforeReset.lastStateEvent).toMatchObject({
          query: "rack",
          differencesOnly: true,
          showExcluded: true,
        });

        await page.evaluate(() => {
          document.getElementById("host")!.shadowRoot!.querySelector<HTMLButtonElement>('[data-compare-action="reset"]')!.click();
        });
        const afterReset = await readDom();
        expect(afterReset.matchedAlts).toHaveLength(5);
        expect(afterReset.crumbs).toEqual([]);
        expect(afterReset.hasReset).toBe(false);
        expect(afterReset.comparedId).toBe("pure-on-demand");
        expect(afterReset.lastStateEvent).toMatchObject({
          selected: {},
          query: "",
          showExcluded: false,
          differencesOnly: true,
        });

        // update() switches to a valid new spec, reports problems on an invalid spec, and recovers cleanly
        const countBeforeUpdate = afterReset.stateCount;
        await page.evaluate(() => {
          const api = (window as unknown as {
            __cmpTest: { specs: Record<string, unknown>; handle: { update: (s: unknown) => void } };
          }).__cmpTest;
          api.handle.update(api.specs.freshness);
        });
        const afterValidUpdate = await readDom();
        expect(afterValidUpdate.problems).toEqual([]);
        expect(afterValidUpdate.hasResult).toBe(true);
        expect(afterValidUpdate.pinnedId).toBe("probe-forward-stale");
        expect(afterValidUpdate.title).toBe(FRESHNESS.title ?? "");
        expect(afterValidUpdate.stateCount).toBe(countBeforeUpdate);

        await page.evaluate(() => {
          const api = (window as unknown as { __cmpTest: { handle: { update: (s: unknown) => void } } }).__cmpTest;
          api.handle.update({ options: [] });
        });
        const afterBadUpdate = await readDom();
        expect(afterBadUpdate.problems.length).toBeGreaterThan(0);
        expect(afterBadUpdate.hasResult).toBe(false);
        expect(afterBadUpdate.problemsText).toContain("Invalid comparison spec");

        await page.evaluate(() => {
          const api = (window as unknown as {
            __cmpTest: { specs: Record<string, unknown>; handle: { update: (s: unknown) => void } };
          }).__cmpTest;
          api.handle.update(api.specs.fleet);
        });
        const afterRecoverUpdate = await readDom();
        expect(afterRecoverUpdate.problems).toEqual([]);
        expect(afterRecoverUpdate.pinnedId).toBe("reserved-plus-spot");
        expect(afterRecoverUpdate.problemsText).toBeNull();

        // globalKeys: false ignores keys outside host; globalKeys: true handles keys outside host until destroy()
        await page.click("#outside-btn");
        await page.keyboard.press("ArrowDown");
        expect((await readDom()).comparedId).toBe("pure-on-demand");

        await page.evaluate(() => {
          document.getElementById("host")!.shadowRoot!.querySelector<HTMLButtonElement>('[data-compare-option="pure-on-demand"]')!.focus();
        });
        await page.keyboard.press("ArrowDown");
        expect((await readDom()).comparedId).toBe("fixed-dedicated-rack");

        await page.evaluate(() => {
          (window as unknown as { __cmpTest: { mountSpec: (id: string, gk: boolean) => void } }).__cmpTest.mountSpec(
            "fleet",
            true,
          );
        });
        await page.click("#outside-btn");
        await page.keyboard.press("ArrowDown");
        expect((await readDom()).comparedId).toBe("fixed-dedicated-rack");

        await page.evaluate(() => {
          (window as unknown as { __cmpTest: { handle: { destroy: () => void } } }).__cmpTest.handle.destroy();
        });
        await page.click("#outside-btn");
        await page.keyboard.press("ArrowDown");
        const destroyedEmpty = await page.evaluate(() => document.getElementById("host")!.shadowRoot!.innerHTML);
        expect(destroyedEmpty).toBe("");
        expect(errors).toEqual([]);
      } finally {
        await context.close();
        server.stop(true);
      }
    },
    30_000,
  );
});
